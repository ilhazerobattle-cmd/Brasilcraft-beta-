package com.brasilcraft.app;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.net.Uri;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;
import android.app.PendingIntent;
import android.content.pm.ActivityInfo;
import android.content.pm.PackageManager;
import android.content.pm.PackageInfo;
import android.content.pm.Signature;
import java.security.MessageDigest;
import android.widget.TextView;
import android.graphics.Color;
import java.net.HttpURLConnection;
import java.net.URL;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.MotionEvent;
import android.view.KeyEvent;
import android.view.InputDevice;
import android.hardware.input.InputManager;
import android.graphics.Bitmap;
import android.view.PointerIcon;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.content.SharedPreferences;
import java.io.ByteArrayOutputStream;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

public class MainActivity extends Activity {
    private WebView webView;
    // Referencia FORTE da ponte: print do Gilberto (14/12 01:17) mostrou
    // "ponte Android NAO encontrada" dentro do jogo - o JS nao enxergava
    // o objeto injetado e nenhuma captura era pedida. A ponte agora fica
    // guardada num campo da Activity (nunca so na mao do WebView), e
    // registrada com dois nomes e o nativo ainda empurra um sinal
    // window.__brasilcraftPonteNativa='SIM' pra pagina ao terminar de
    // carregar, pra diagnostico nao depender de chute.
    private MouseBridge ponteMouse;
    private static final int MIC_PERMISSION_REQUEST = 1001;

    // ===== ATUALIZACAO AUTOMATICA igual Fortaleza (vc327, 29/12) =====
    // Ao abrir: confere atualizacao.json hospedado, baixa o CONTEUDO
    // novo (zip do jogo web) sozinho e carrega sem fechar o app.
    // Offline/falha: abre a ultima versao baixada ou a do APK.
    // O endereco carregado e SEMPRE file:///android_asset/public/...
    // e o conteudo baixado entra por interceptacao: a origem nao
    // muda, entao o mundo salvo (localStorage) fica intacto.
    private static final long CONTEUDO_EMBUTIDO = 2026121333L;
    private volatile boolean conteudoTrocouNaConferencia = false;
    private volatile File conteudoDir = null;
    private volatile boolean atualizandoConteudo = false;

    private SharedPreferences prefsAtualizacao() {
        return getSharedPreferences("brasilcraft-atualizacao", MODE_PRIVATE);
    }
    private long conteudoBaixadoCodigo() {
        return prefsAtualizacao().getLong("conteudoCodigo", 0);
    }
    private File dirConteudo(long codigo) {
        return new File(getFilesDir(), "conteudo-" + codigo);
    }
    private void prepararConteudoBaixado() {
        long codigo = conteudoBaixadoCodigo();
        if (codigo > CONTEUDO_EMBUTIDO) {
            File d = dirConteudo(codigo);
            if (new File(d, "index.html").exists()) conteudoDir = d;
        }
    }
    private String baixarTexto(String url, int timeoutMs) throws Exception {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setConnectTimeout(timeoutMs); c.setReadTimeout(timeoutMs);
        c.setRequestProperty("Cache-Control", "no-cache");
        try (InputStream in = c.getInputStream()) {
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            byte[] buf = new byte[8192]; int n;
            while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
            return out.toString("UTF-8");
        } finally { c.disconnect(); }
    }
    private static long extrairLong(String json, String chave) {
        try {
            java.util.regex.Matcher m = java.util.regex.Pattern
                .compile("\"" + chave + "\"\\s*:\\s*(\\d+)").matcher(json);
            return m.find() ? Long.parseLong(m.group(1)) : 0;
        } catch (Exception e) { return 0; }
    }
    private static String extrairTexto(String json, String chave) {
        try {
            java.util.regex.Matcher m = java.util.regex.Pattern
                .compile("\"" + chave + "\"\\s*:\\s*\"([^\"]+)\"").matcher(json);
            return m.find() ? m.group(1) : null;
        } catch (Exception e) { return null; }
    }
    private boolean baixarEExtrairConteudo(String url, long codigo) {
        File tmp = new File(getCacheDir(), "conteudo-novo.zip");
        File destino = new File(getFilesDir(), "conteudo-novo-tmp");
        try {
            HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
            c.setConnectTimeout(10000); c.setReadTimeout(60000);
            c.setInstanceFollowRedirects(true);
            try (InputStream in = c.getInputStream();
                 OutputStream out = new FileOutputStream(tmp)) {
                byte[] buf = new byte[65536]; int n;
                while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
            } finally { c.disconnect(); }
            apagarRecursivo(destino); destino.mkdirs();
            String base = destino.getCanonicalPath();
            try (ZipInputStream zip = new ZipInputStream(new FileInputStream(tmp))) {
                ZipEntry e;
                while ((e = zip.getNextEntry()) != null) {
                    File f = new File(destino, e.getName());
                    if (!f.getCanonicalPath().startsWith(base)) continue;
                    if (e.isDirectory()) { f.mkdirs(); continue; }
                    f.getParentFile().mkdirs();
                    try (OutputStream out = new FileOutputStream(f)) {
                        byte[] buf = new byte[65536]; int n;
                        while ((n = zip.read(buf)) > 0) out.write(buf, 0, n);
                    }
                }
            }
            // Artefato do Actions e o APK: conteudo fica em
            // assets/public dentro dele. Extrai essa parte.
            if (!new File(destino, "index.html").exists()) {
                File[] filhos = destino.listFiles();
                if (filhos != null) for (File filho : filhos) {
                    if (filho.getName().endsWith(".apk")) {
                        try (ZipInputStream zipApk = new ZipInputStream(new FileInputStream(filho))) {
                            ZipEntry e2;
                            while ((e2 = zipApk.getNextEntry()) != null) {
                                if (!e2.getName().startsWith("assets/public/") || e2.isDirectory()) continue;
                                File f2 = new File(destino, e2.getName().substring("assets/public/".length()));
                                if (!f2.getCanonicalPath().startsWith(base)) continue;
                                f2.getParentFile().mkdirs();
                                try (OutputStream out = new FileOutputStream(f2)) {
                                    byte[] buf = new byte[65536]; int n;
                                    while ((n = zipApk.read(buf)) > 0) out.write(buf, 0, n);
                                }
                            }
                        }
                    }
                }
            }
            // Artefato pode vir com pasta dist/ dentro: normaliza.
            File raiz = destino;
            if (!new File(raiz, "index.html").exists()
                    && new File(raiz, "dist/index.html").exists()) {
                raiz = new File(destino, "dist");
            }
            if (!new File(raiz, "index.html").exists()) return false;
            // vc333 tela-preta: conteudo baixado so vale se o JS que o
            // index.html pede existir de verdade na pasta extraida.
            try {
                String html = new String(java.nio.file.Files.readAllBytes(
                    new File(raiz, "index.html").toPath()), "UTF-8");
                java.util.regex.Matcher mm = java.util.regex.Pattern
                    .compile("src=\"\\./(assets/[^\"]+\\.js)\"").matcher(html);
                if (!mm.find() || !new File(raiz, mm.group(1)).isFile()) return false;
            } catch (Exception e) { return false; }
            File novo = dirConteudo(codigo);
            apagarRecursivo(novo);
            if (!raiz.renameTo(novo)) return false;
            long antigo = conteudoBaixadoCodigo();
            prefsAtualizacao().edit().putLong("conteudoCodigo", codigo).apply();
            conteudoDir = novo;
            if (antigo > 0 && antigo != codigo) apagarRecursivo(dirConteudo(antigo));
            return true;
        } catch (Exception e) {
            return false;
        } finally {
            try { tmp.delete(); } catch (Exception ignored) {}
            apagarRecursivo(destino);
        }
    }
    private void apagarRecursivo(File f) {
        try {
            if (f == null || !f.exists()) return;
            File[] filhos = f.listFiles();
            if (filhos != null) for (File filho : filhos) apagarRecursivo(filho);
            f.delete();
        } catch (Exception ignored) {}
    }
    /** Confere e baixa sozinho; chama aoTerminar na thread de UI. */
    private void conferirAtualizacaoAutomatica(Runnable aoTerminar) {
        if (atualizandoConteudo) { if (aoTerminar != null) aoTerminar.run(); return; }
        atualizandoConteudo = true;
        new Thread(() -> {
            try {
                String[] urls = {
                    "https://raw.githubusercontent.com/ilhazerobattle-cmd/Brasilcraft-beta-/main/atualizacao.json",
                    "https://brasilcraft-servidor.onrender.com/atualizacao.json"
                };
                long melhorCodigo = 0; String melhorUrl = null;
                for (String u : urls) {
                    try {
                        String json = baixarTexto(u + "?t=" + System.currentTimeMillis(), 5000);
                        long codigo = extrairLong(json, "versionCode");
                        String conteudo = extrairTexto(json, "conteudoUrl");
                        if (codigo > melhorCodigo) {
                            melhorCodigo = codigo;
                            melhorUrl = conteudo != null && conteudo.startsWith("https://")
                                ? conteudo
                                : "https://nightly.link/ilhazerobattle-cmd/Brasilcraft-beta-/workflows/build-apk.yml/main/BrasilCraft-APK.zip";
                        }
                        if (melhorCodigo > 0) break;
                    } catch (Exception ignored) { /* tenta a proxima / offline */ }
                }
                long atual = Math.max(CONTEUDO_EMBUTIDO, conteudoBaixadoCodigo());
                if (melhorCodigo > atual && melhorUrl != null) {
                    conteudoTrocouNaConferencia =
                        baixarEExtrairConteudo(melhorUrl, melhorCodigo);
                }
            } catch (Exception ignored) {
            } finally {
                atualizandoConteudo = false;
                if (aoTerminar != null) runOnUiThread(aoTerminar);
            }
        }).start();
    }


    // Mouse igual ao Minecraft no APK: o WebView nao prende o mouse como
    // o Chrome (pointer lock falha em silencio) e o cursor e desenhado
    // pelo SISTEMA, entao cursor:none na pagina nao escondia a setinha.
    // Aqui usamos a captura nativa do Android (requestPointerCapture):
    // um clique captura, o cursor some de verdade e o movimento
    // relativo acumula neste lado; o jogo le UMA vez por frame pela
    // ponte (sem chamada JS a cada movimento, que daria lag na camera).
    private volatile boolean mouseCapturado = false;
    private volatile boolean cursorEscondido = false;
    private double mouseDxAcumulado = 0;
    private double mouseDyAcumulado = 0;
    private final StringBuilder mouseEventos = new StringBuilder();
    // Detector de mouse de verdade (4a rodada): o hover do mouse
    // Bluetooth pode NUNCA virar mousemove/pointermove dentro do
    // WebView, entao o JS nem sabia que havia mouse. Agora o nativo
    // intercepta TODO evento de mouse (hover, movimento, botao,
    // rodinha) antes do WebView, acumula o delta e o jogo le pela
    // ponte. Contadores de diagnostico vao junto para a tela de
    // Configuracoes mostrar onde quebrou, sem chute.
    private volatile boolean desejoCaptura = false;
    // Dedo na tela pausa a captura do mouse (14/12): com a captura de
    // ponteiro ligada por cima do toque, os eventos do dedo chegavam
    // convertidos/cancelados no WebView do Moto G9 - analogico so
    // registrava frente e Quebrar/atacar nao chegavam. Desejo continua
    // SIM e cursor escondido; mouse/tecla despausa e recaptura.
    private volatile boolean capturaPausadaToque = false;
    // CURSOR-INVENTARIO (18/12): vigia nativo de recaptura. Abrir/
    // fechar o inventario repetido dessincronizava JS e nativo: o
    // pedido de captura concedido ATRASADO (depois de reabrir o
    // inventario) prendia o cursor dentro da tela e ninguem soltava;
    // e se a captura falhava em silencio, so o frame do JS tentava
    // de novo. Agora: concedeu com tela aberta = solta na hora, e
    // enquanto o desejo estiver ligado sem captura o vigia tenta
    // sozinho a cada 700 ms, sem depender do JS.
    private final Handler vigiaCapturaHandler = new Handler(Looper.getMainLooper());
    private boolean vigiaCapturaAtivo = false;
    private final Runnable vigiaCaptura = new Runnable() {
        @Override public void run() {
            if (desejoCaptura && !mouseCapturado && !capturaPausadaToque) {
                aplicarCursorNativo();
                tentarCapturarMouse();
                vigiaCapturaHandler.postDelayed(this, 700);
            } else {
                vigiaCapturaAtivo = false;
            }
        }
    };
    private void ligarVigiaCaptura() {
        if (vigiaCapturaAtivo) return;
        vigiaCapturaAtivo = true;
        vigiaCapturaHandler.postDelayed(vigiaCaptura, 700);
    }
    private float ultimoMouseX = -1;
    private float ultimoMouseY = -1;
    private volatile long diagEventosMouse = 0;
    private volatile long diagHoverMouse = 0;
    private volatile long diagBotoesMouse = 0;
    private volatile long diagTentativasCaptura = 0;
    private volatile int diagUltimoDx = 0;
    private volatile int diagUltimoDy = 0;
    private volatile String diagUltimaFonte = "nenhuma";
    // Print do Gilberto (21:19): detector ve o mouse, captura NAO pega
    // no Moto G9. Diagnostico completo para o proximo print fechar:
    // quantas vezes pegou, em qual view tentou, foco e ultimo erro.
    private volatile long diagCapturasOk = 0;
    private volatile long diagCapturasPerdidas = 0;
    private volatile String diagUltimaView = "nenhuma";
    // Cursor invisivel de verdade: icone customizado de bitmap
    // transparente. O TYPE_NULL do sistema nao escondeu no Moto G9
    // do Gilberto ("cursor continua aparecendo") e o WebView ainda
    // sobrescreve o icone a cada hover conforme o CSS - por isso
    // reaplicamos a CADA evento de mouse dentro do mundo.
    private PointerIcon iconeCursorInvisivel = null;
    private long ultimaTentativaCapturaMs = 0;
    private int alvoCaptura = 0;
    private volatile String diagUltimoErro = "nenhum";
    // Detector de mobilador igual Minecraft (pesquisa 14/12): o
    // Android enumera os aparelhos de verdade (InputDevice com
    // SOURCE_MOUSE / SOURCE_KEYBOARD alfabetico) e avisa quando
    // ligam/desligam (InputManager.InputDeviceListener). Antes o
    // jogo so "descobria" o mouse quando um evento chegava ao JS -
    // se o hover nao virava evento web, nada capturava e a setinha
    // ficava. Agora conectado ja conta: entrou no mundo, captura.
    private volatile boolean mouseConectado = false;
    private volatile boolean tecladoConectado = false;
    // Controle Bluetooth/USB igual Minecraft: detector nativo por
    // SOURCE_GAMEPAD/SOURCE_JOYSTICK + listener. O WebView nem sempre
    // expoe o controle na Gamepad API; aqui os eixos/botoes ficam
    // guardados e o jogo le o estado padrao pela ponte.
    private volatile boolean controleConectado = false;
    private volatile String controleNome = "";
    private volatile int controleId = -1;
    private final float[] controleEixos = new float[4];
    private final float[] controleBotoes = new float[17];
    private volatile boolean ltDigital = false;
    private volatile boolean rtDigital = false;
    private volatile String diagAparelhos = "nenhum";
    private InputManager inputManager = null;
    private final InputManager.InputDeviceListener ouvinteAparelhos =
        new InputManager.InputDeviceListener() {
            @Override public void onInputDeviceAdded(int id) { atualizarAparelhos(); }
            @Override public void onInputDeviceRemoved(int id) { atualizarAparelhos(); }
            @Override public void onInputDeviceChanged(int id) { atualizarAparelhos(); }
        };

    /** Varre os aparelhos conectados: mouse de verdade e teclado
     *  alfabetico (o teclado virtual e os botoes do aparelho nao
     *  contam). Chamado ao abrir e a cada ligar/desligar USB/BT. */
    private void atualizarAparelhos() {
        boolean mouse = false;
        boolean teclado = false;
        boolean controle = false;
        boolean controleEhGamepad = false;
        String nomeControle = "";
        int idControle = -1;
        StringBuilder nomes = new StringBuilder();
        try {
            for (int id : InputDevice.getDeviceIds()) {
                InputDevice dev = InputDevice.getDevice(id);
                if (dev == null || dev.isVirtual()) continue;
                int fontes = dev.getSources();
                boolean ehMouseDev = (fontes & InputDevice.SOURCE_MOUSE) == InputDevice.SOURCE_MOUSE
                    || (fontes & InputDevice.SOURCE_MOUSE_RELATIVE) == InputDevice.SOURCE_MOUSE_RELATIVE;
                boolean temGamepad = (fontes & InputDevice.SOURCE_GAMEPAD) == InputDevice.SOURCE_GAMEPAD;
                boolean temJoystick = (fontes & InputDevice.SOURCE_JOYSTICK) == InputDevice.SOURCE_JOYSTICK
                    && (dev.getMotionRange(MotionEvent.AXIS_X) != null || dev.getMotionRange(MotionEvent.AXIS_Y) != null);
                boolean ehControleDev = temGamepad || temJoystick;
                // Controles Bluetooth costumam anunciar SOURCE_KEYBOARD junto;
                // nunca marcar controle como teclado fisico.
                boolean ehTecladoDev = !ehControleDev
                    && (fontes & InputDevice.SOURCE_KEYBOARD) == InputDevice.SOURCE_KEYBOARD
                    && dev.getKeyboardType() == InputDevice.KEYBOARD_TYPE_ALPHABETIC;
                if (ehMouseDev) mouse = true;
                if (ehTecladoDev) teclado = true;
                if (ehControleDev && (!controle || (temGamepad && !controleEhGamepad))) {
                    controle = true;
                    controleEhGamepad = temGamepad;
                    idControle = id;
                    nomeControle = dev.getName() == null ? "Controle Bluetooth" : dev.getName();
                }
                if ((ehMouseDev || ehTecladoDev || ehControleDev) && nomes.length() < 60) {
                    if (nomes.length() > 0) nomes.append("+");
                    nomes.append(dev.getName() == null ? "?" :
                        dev.getName().replace(':', ' ').replace(',', ' ').replace('#', ' '));
                }
            }
        } catch (Exception e) {
            diagUltimoErro = "detector-" + e.getClass().getSimpleName();
        }
        mouseConectado = mouse;
        tecladoConectado = teclado;
        controleConectado = controle;
        controleId = idControle;
        controleNome = nomeControle;
        if (!controle) {
            ltDigital = false;
            rtDigital = false;
            java.util.Arrays.fill(controleEixos, 0f);
            java.util.Arrays.fill(controleBotoes, 0f);
        }
        diagAparelhos = nomes.length() == 0 ? "nenhum" : nomes.toString();
        // Ligou o mouse com o jogo ja no mundo: captura na hora,
        // sem esperar o JS perceber pelo proximo evento.
        if (mouse && desejoCaptura) {
            runOnUiThread(() -> { aplicarCursorNativo(); tentarCapturarMouse(); });
        }
    }
    // Tela de manutencao/atualizando: progresso real do download
    // para a barra dentro do jogo (sem zip/site para o jogador).

    public class MouseBridge {
        /** Prova viva da ponte: o JS chama e recebe "SIM". */
        @JavascriptInterface
        public String pingPonte() { return "SIM"; }

        /** Estado do controle no formato padrao do Gamepad API:
         *  "1;Nome;lx,ly,rx,ry;b0,...,b16" ou "0;;0,0,0,0;0,...". */
        @JavascriptInterface
        public String getGamepadState() {
            StringBuilder sb = new StringBuilder();
            sb.append(controleConectado ? "1" : "0").append(';');
            sb.append(controleNome == null ? "" : controleNome
                .replace(';', ' ').replace(',', ' ').replace('#', ' ').replace(':', ' '));
            sb.append(';');
            for (int i = 0; i < controleEixos.length; i++) {
                if (i > 0) sb.append(',');
                sb.append(String.format(java.util.Locale.US, "%.3f", controleEixos[i]));
            }
            sb.append(';');
            for (int i = 0; i < controleBotoes.length; i++) {
                if (i > 0) sb.append(',');
                sb.append(String.format(java.util.Locale.US, "%.3f", controleBotoes[i]));
            }
            return sb.toString();
        }

        @JavascriptInterface
        public boolean setMouseCapture(boolean on) {
            if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return false;
            desejoCaptura = on;
            if (on) {
                capturaPausadaToque = false;
                ultimaTentativaCapturaMs = 0;
            } else {
                // Soltou (menu/bau/morte/lobby): cursor volta na hora,
                // sem depender da segunda chamada setCursorHidden do JS.
                cursorEscondido = false;
            }
            runOnUiThread(() -> {
                if (webView == null) return;
                if (desejoCaptura && !capturaPausadaToque) {
                    tentarCapturarMouse();
                    ligarVigiaCaptura();
                } else {
                    liberarCapturaMouse();
                }
                aplicarCursorNativo();
            });
            return true;
        }

        /** Pausa/retoma a captura sem desligar o desejo (dedo na tela). */
        @JavascriptInterface
        public boolean setMouseCapturePausada(boolean on) {
            capturaPausadaToque = on;
            if (!on) ultimaTentativaCapturaMs = 0;
            runOnUiThread(() -> {
                if (webView == null) return;
                if (capturaPausadaToque) liberarCapturaMouse();
                else if (desejoCaptura) { tentarCapturarMouse(); ligarVigiaCaptura(); }
                aplicarCursorNativo();
            });
            return true;
        }

        /** Diagnostico legivel para a tela de Configuracoes do jogo. */
        @JavascriptInterface
        public String getMouseDiag() {
            return diagUltimaFonte + ":" + diagEventosMouse + ":" + diagHoverMouse
                + ":" + diagBotoesMouse + ":" + diagTentativasCaptura
                + ":" + diagUltimoDx + ":" + diagUltimoDy
                + ":" + (mouseCapturado ? "1" : "0")
                + ":" + Build.VERSION.SDK_INT + ":" + focoTxt()
                + ":" + diagCapturasOk + ":" + diagUltimaView + ":" + diagUltimoErro
                + ":" + (desejoCaptura ? "1" : "0") + ":" + (cursorEscondido ? "1" : "0")
                + ":" + diagCapturasPerdidas
                + ":" + (mouseConectado ? "1" : "0") + ":" + (tecladoConectado ? "1" : "0")
                + ":" + diagAparelhos;
        }


        /** versionCode REAL instalado (PackageManager). O JS usa o
         *  maior entre isto e a constante dele: nunca oferece
         *  atualizar pra versao que ja esta no aparelho. */
        @JavascriptInterface
        public long getVersionCodeAtual() {
            try {
                PackageInfo info = getPackageManager().getPackageInfo(getPackageName(), 0);
                return Build.VERSION.SDK_INT >= 28 ? info.getLongVersionCode() : info.versionCode;
            } catch (Exception e) { return 0; }
        }

        /** Abre URL no navegador do celular (download do APK novo).
         *  window.open no WebView nao faz nada - era o bug do botao
         *  Atualizar. So https. */
        @JavascriptInterface
        public void abrirUrlExterna(String url) {
            if (url == null || !url.startsWith("https://")) return;
            runOnUiThread(() -> {
                try {
                    android.content.Intent i = new android.content.Intent(
                        android.content.Intent.ACTION_VIEW, android.net.Uri.parse(url));
                    startActivity(i);
                } catch (Exception ignored) { }
            });
        }

        /** JS achou versao nova com o jogo aberto: baixa o conteudo
         *  e recarrega sozinho (sem fechar o app, mundo fica). */
        @JavascriptInterface
        public void atualizarConteudoAgora(String url, long codigo) {
            if (url == null || !url.startsWith("https://") || codigo <= 0) return;
            if (codigo <= Math.max(CONTEUDO_EMBUTIDO, conteudoBaixadoCodigo())) return;
            if (atualizandoConteudo) return;
            atualizandoConteudo = true;
            new Thread(() -> {
                boolean ok = baixarEExtrairConteudo(url, codigo);
                atualizandoConteudo = false;
                if (ok) runOnUiThread(() -> {
                    if (webView != null) webView.loadUrl("file:///android_asset/public/index.html");
                });
            }).start();
        }

        @JavascriptInterface
        public void setCursorHidden(boolean on) {
            cursorEscondido = on;
            // CURSOR-FIXO (16/12): cursor escondido SO e pedido jogando
            // no mundo com mouse real - entao ele MANDA no desejo de
            // captura. Antes eram duas flags separadas e o desejo
            // podia ficar desligado com o cursor devendo sumir (fechar
            // inventario pelo toque): setinha aparecendo fora do
            // inventario e ninguem recapturava. Agora um estado so:
            // esconder = capturar e fixar; mostrar = soltar.
            desejoCaptura = on;
            runOnUiThread(() -> {
                aplicarCursorNativo();
                if (desejoCaptura && !capturaPausadaToque) { tentarCapturarMouse(); ligarVigiaCaptura(); }
                else if (!desejoCaptura) liberarCapturaMouse();
            });
        }

        /** "capturado,dx,dy,eventos" - eventos: "0:1;2:0;w:1;" (botao:apertou). */
        @JavascriptInterface
        public String consumeMouseDelta() {
            synchronized (mouseEventos) {
                long inteiroDx = Math.round(mouseDxAcumulado);
                long inteiroDy = Math.round(mouseDyAcumulado);
                String r = (mouseCapturado ? "1" : "0") + ","
                    + inteiroDx + ","
                    + inteiroDy + ","
                    + mouseEventos.toString()
                    + "#" + diagUltimaFonte + ":" + diagEventosMouse + ":" + diagHoverMouse
                    + ":" + diagBotoesMouse + ":" + diagTentativasCaptura
                    + ":" + diagUltimoDx + ":" + diagUltimoDy
                    + ":" + Build.VERSION.SDK_INT + ":" + focoTxt()
                    + ":" + diagCapturasOk + ":" + diagUltimaView + ":" + diagUltimoErro
                    + ":" + (desejoCaptura ? "1" : "0") + ":" + (cursorEscondido ? "1" : "0")
                    + ":" + diagCapturasPerdidas
                + ":" + (mouseConectado ? "1" : "0") + ":" + (tecladoConectado ? "1" : "0")
                + ":" + diagAparelhos;
                // Resto fracionario fica para o proximo frame: movimento
                // devagarinho nao some no arredondamento.
                mouseDxAcumulado -= inteiroDx;
                mouseDyAcumulado -= inteiroDy;
                mouseEventos.setLength(0);
                return r;
            }
        }
    }

    /** Pede a captura com foco garantido; chamado ao entrar no mundo,
     *  a cada hover/botao do mouse e quando a janela volta o foco -
     *  requestPointerCapture sem foco falha em silencio. */
    private String focoTxt() {
        boolean janela = hasWindowFocus();
        boolean view = webView != null && webView.isFocused();
        return (janela ? "janela" : "sem-janela") + "+" + (view ? "view" : "sem-view");
    }

    private void liberarCapturaMouse() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        try { if (webView != null) webView.releasePointerCapture(); } catch (Exception ignored) {}
        try { getWindow().getDecorView().releasePointerCapture(); } catch (Exception ignored) {}
    }

    /** Captura de verdade: foco na view E na janela, tenta no WebView
     *  e, se em 350 ms nao pegar, tenta na decorView (em alguns
     *  aparelhos o WebView filho nunca recebe a captura). O listener
     *  de movimento capturado esta nas duas views. */
    private void tentarCapturarMouse() {
        if (webView == null || Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        if (!desejoCaptura || capturaPausadaToque) {
            // Captura velha com tela aberta (inventario/baú/menu):
            // solta, nunca deixa o cursor preso dentro da tela.
            if (mouseCapturado) liberarCapturaMouse();
            return;
        }
        if (mouseCapturado) return;
        // Jeito da documentacao do Android (pesquisa 14/12): pointer
        // capture so pega com a hierarquia da view COM FOCO, pedido
        // numa acao do usuario ou no onWindowFocusChanged, na view
        // focada - que aqui e o WebView (tela cheia). Alternar alvo
        // decor/WebView e pedir sem foco falhava em silencio no
        // Moto G9: setinha visivel, mouse livre batendo na borda.
        long agora = android.os.SystemClock.uptimeMillis();
        if (agora - ultimaTentativaCapturaMs < 300) {
            aplicarCursorNativo();
            return;
        }
        ultimaTentativaCapturaMs = agora;
        aplicarCursorNativo();
        if (!hasWindowFocus()) {
            diagUltimaView = "sem-foco-janela";
            return;
        }
        diagTentativasCaptura++;
        try {
            diagUltimaView = "webview-focado";
            if (!webView.isFocused()) webView.requestFocus();
            webView.requestPointerCapture();
        } catch (Exception e) {
            diagUltimoErro = e.getClass().getSimpleName();
        }
    }

    private boolean ehMouse(MotionEvent e) {
        int src = e.getSource();
        // Mobilador: mouse Bluetooth/USB nem sempre vem classificado
        // como SOURCE_MOUSE/tool mouse no Android do aparelho - alguns
        // vem como SOURCE_MOUSE_RELATIVE, touchpad ou ferramenta
        // desconhecida, e o delta nunca acumulava (visao nao girava).
        if ((src & android.view.InputDevice.SOURCE_MOUSE) == android.view.InputDevice.SOURCE_MOUSE) return true;
        if ((src & android.view.InputDevice.SOURCE_MOUSE_RELATIVE) == android.view.InputDevice.SOURCE_MOUSE_RELATIVE) return true;
        if (e.getToolType(0) == MotionEvent.TOOL_TYPE_MOUSE) return true;
        // Hover/scroll/botao em generic motion so mouse/caneta geram:
        // dedo na tela nao gera hover.
        int acao = e.getActionMasked();
        if (acao == MotionEvent.ACTION_HOVER_ENTER || acao == MotionEvent.ACTION_HOVER_MOVE
            || acao == MotionEvent.ACTION_HOVER_EXIT || acao == MotionEvent.ACTION_SCROLL
            || acao == MotionEvent.ACTION_BUTTON_PRESS || acao == MotionEvent.ACTION_BUTTON_RELEASE) return true;
        // Eixo relativo presente = mouse relativo, qualquer rotulo.
        if (e.getAxisValue(MotionEvent.AXIS_RELATIVE_X) != 0
            || e.getAxisValue(MotionEvent.AXIS_RELATIVE_Y) != 0) return true;
        // Toque com botao apertado e mouse (dedo nao tem botao).
        return e.getButtonState() != 0
            && (src & android.view.InputDevice.SOURCE_TOUCHSCREEN) == 0;
    }

    /** Registra delta/botao do mouse sem captura (hover livre): o jogo
     *  gira a visao com esse delta mesmo se a captura nunca pegar. */
    private void registrarMouseLivre(MotionEvent e) {
        // Autocura nativa: mouse mexendo com cursor devendo sumir =
        // desejo de captura ligado, sem depender do JS religar.
        if (cursorEscondido && !desejoCaptura) desejoCaptura = true;
        diagEventosMouse++;
        diagUltimaFonte = "mouse";
        int acao = e.getActionMasked();
        float x = e.getX();
        float y = e.getY();
        if (acao == MotionEvent.ACTION_HOVER_ENTER || acao == MotionEvent.ACTION_HOVER_EXIT) {
            // Entrar/sair do hover e quando o WebView troca o icone
            // do cursor conforme o CSS: reaplica o invisivel no ato
            // (sem isso a setinha voltava ate o proximo movimento).
            if (desejoCaptura) aplicarCursorNativo();
            ultimoMouseX = x;
            ultimoMouseY = y;
        } else if (acao == MotionEvent.ACTION_HOVER_MOVE || acao == MotionEvent.ACTION_MOVE) {
            diagHoverMouse++;
            float relX = e.getAxisValue(MotionEvent.AXIS_RELATIVE_X);
            float relY = e.getAxisValue(MotionEvent.AXIS_RELATIVE_Y);
            if (relX != 0 || relY != 0) {
                synchronized (mouseEventos) {
                    mouseDxAcumulado += relX;
                    mouseDyAcumulado += relY;
                }
                diagUltimoDx = Math.round(relX);
                diagUltimoDy = Math.round(relY);
                ultimoMouseX = x;
                ultimoMouseY = y;
                if (desejoCaptura) {
                    aplicarCursorNativo();
                    if (!mouseCapturado) tentarCapturarMouse();
                }
                return;
            }
            if (ultimoMouseX >= 0) {
                // Soma TODOS os pontos do historico do evento, segmento
                // a segmento: movimento rapido entre frames nao se
                // perde nem e descartado pelo anti-salto (o teto de
                // 400 vale por segmento, nao pelo total do frame).
                float px = ultimoMouseX;
                float py = ultimoMouseY;
                float somaDx = 0;
                float somaDy = 0;
                int hist = e.getHistorySize();
                for (int i = 0; i <= hist; i++) {
                    float hx = i < hist ? e.getHistoricalX(i) : x;
                    float hy = i < hist ? e.getHistoricalY(i) : y;
                    float dx = hx - px;
                    float dy = hy - py;
                    // Salto gigante = cursor recentralizou/teleportou: ignora o segmento.
                    if (Math.abs(dx) <= 400 && Math.abs(dy) <= 400) {
                        somaDx += dx;
                        somaDy += dy;
                    }
                    px = hx;
                    py = hy;
                }
                if (somaDx != 0 || somaDy != 0) {
                    synchronized (mouseEventos) {
                        mouseDxAcumulado += somaDx;
                        mouseDyAcumulado += somaDy;
                    }
                    diagUltimoDx = Math.round(somaDx);
                    diagUltimoDy = Math.round(somaDy);
                }
            }
            ultimoMouseX = x;
            ultimoMouseY = y;
        } else if (acao == MotionEvent.ACTION_SCROLL) {
            float scroll = e.getAxisValue(MotionEvent.AXIS_VSCROLL);
            if (scroll != 0) {
                synchronized (mouseEventos) {
                    mouseEventos.append("w:").append(scroll > 0 ? "-1" : "1").append(';');
                }
            }
            ultimoMouseX = x;
            ultimoMouseY = y;
        } else if (acao == MotionEvent.ACTION_BUTTON_PRESS || acao == MotionEvent.ACTION_BUTTON_RELEASE) {
            int botao = botaoWeb(e.getActionButton());
            if (botao >= 0) {
                diagBotoesMouse++;
                synchronized (mouseEventos) {
                    mouseEventos.append(botao).append(':')
                        .append(acao == MotionEvent.ACTION_BUTTON_PRESS ? '1' : '0').append(';');
                }
            }
            ultimoMouseX = x;
            ultimoMouseY = y;
        }
        // Qualquer sinal do mouse com desejo de captura: tenta fixar
        // de novo (com freio de 700 ms) e REAPLICA o cursor invisivel,
        // porque o WebView sobrescreve o icone a cada hover.
        if (desejoCaptura) {
            aplicarCursorNativo();
            if (!mouseCapturado) tentarCapturarMouse();
        }
    }

    private boolean ehControle(MotionEvent e) {
        int src = e.getSource();
        return (src & InputDevice.SOURCE_GAMEPAD) == InputDevice.SOURCE_GAMEPAD
            || (src & InputDevice.SOURCE_JOYSTICK) == InputDevice.SOURCE_JOYSTICK
            || (controleConectado && e.getDeviceId() == controleId);
    }

    private float eixoControle(MotionEvent e, int eixo) {
        try { return e.getAxisValue(eixo); } catch (Exception ex) { return 0f; }
    }

    private boolean registrarControleMovimento(MotionEvent e) {
        if (!ehControle(e)) return false;
        controleConectado = true;
        controleId = e.getDeviceId();
        InputDevice dev = e.getDevice();
        if (dev != null && dev.getName() != null && (controleNome == null || controleNome.isEmpty())) {
            controleNome = dev.getName();
        }
        controleEixos[0] = eixoControle(e, MotionEvent.AXIS_X);
        controleEixos[1] = eixoControle(e, MotionEvent.AXIS_Y);
        boolean usaRxRy = dev != null && dev.getMotionRange(MotionEvent.AXIS_Z) == null
            && dev.getMotionRange(MotionEvent.AXIS_RX) != null;
        controleEixos[2] = eixoControle(e, usaRxRy ? MotionEvent.AXIS_RX : MotionEvent.AXIS_Z);
        controleEixos[3] = eixoControle(e, usaRxRy ? MotionEvent.AXIS_RY : MotionEvent.AXIS_RZ);
        float lt = Math.max(eixoControle(e, MotionEvent.AXIS_LTRIGGER),
            eixoControle(e, MotionEvent.AXIS_BRAKE));
        float rt = Math.max(eixoControle(e, MotionEvent.AXIS_RTRIGGER),
            eixoControle(e, MotionEvent.AXIS_GAS));
        if (!ltDigital || lt > 0.1f) {
            controleBotoes[6] = Math.max(0f, Math.min(1f, lt));
        }
        if (!rtDigital || rt > 0.1f) {
            controleBotoes[7] = Math.max(0f, Math.min(1f, rt));
        }
        float hatX = eixoControle(e, MotionEvent.AXIS_HAT_X);
        float hatY = eixoControle(e, MotionEvent.AXIS_HAT_Y);
        controleBotoes[12] = hatY < -0.5f ? 1f : 0f;
        controleBotoes[13] = hatY > 0.5f ? 1f : 0f;
        controleBotoes[14] = hatX < -0.5f ? 1f : 0f;
        controleBotoes[15] = hatX > 0.5f ? 1f : 0f;
        return true;
    }

    private int botaoControle(int keyCode) {
        switch (keyCode) {
            case KeyEvent.KEYCODE_BUTTON_A: return 0;
            case KeyEvent.KEYCODE_BUTTON_B: return 1;
            case KeyEvent.KEYCODE_BUTTON_X: return 2;
            case KeyEvent.KEYCODE_BUTTON_Y: return 3;
            case KeyEvent.KEYCODE_BUTTON_L1: return 4;
            case KeyEvent.KEYCODE_BUTTON_R1: return 5;
            case KeyEvent.KEYCODE_BUTTON_L2: return 6;
            case KeyEvent.KEYCODE_BUTTON_R2: return 7;
            case KeyEvent.KEYCODE_BUTTON_SELECT: return 8;
            case KeyEvent.KEYCODE_BUTTON_START: return 9;
            case KeyEvent.KEYCODE_BUTTON_THUMBL: return 10;
            case KeyEvent.KEYCODE_BUTTON_THUMBR: return 11;
            case KeyEvent.KEYCODE_DPAD_UP: return 12;
            case KeyEvent.KEYCODE_DPAD_DOWN: return 13;
            case KeyEvent.KEYCODE_DPAD_LEFT: return 14;
            case KeyEvent.KEYCODE_DPAD_RIGHT: return 15;
            case KeyEvent.KEYCODE_BUTTON_MODE: return 16;
            default: return -1;
        }
    }

    @Override
    public boolean dispatchKeyEvent(KeyEvent e) {
        int keyCode = e.getKeyCode();
        int botao = botaoControle(keyCode);
        int src = e.getSource();
        InputDevice dev = e.getDevice();
        boolean tecladoAlfabetico = dev != null
            && (src & InputDevice.SOURCE_KEYBOARD) == InputDevice.SOURCE_KEYBOARD
            && dev.getKeyboardType() == InputDevice.KEYBOARD_TYPE_ALPHABETIC
            && (src & InputDevice.SOURCE_GAMEPAD) == 0
            && (src & InputDevice.SOURCE_JOYSTICK) == 0;
        boolean ehBotaoGamepad = KeyEvent.isGamepadButton(keyCode);
        boolean fonteControle =
            (src & InputDevice.SOURCE_GAMEPAD) == InputDevice.SOURCE_GAMEPAD
            || (src & InputDevice.SOURCE_JOYSTICK) == InputDevice.SOURCE_JOYSTICK
            || ((src & InputDevice.SOURCE_DPAD) == InputDevice.SOURCE_DPAD && !tecladoAlfabetico)
            || (controleConectado && e.getDeviceId() == controleId && !tecladoAlfabetico)
            || ehBotaoGamepad;
        if (botao >= 0 && fonteControle) {
            controleConectado = true;
            controleId = e.getDeviceId();
            if (dev != null && dev.getName() != null && (controleNome == null || controleNome.isEmpty())) {
                controleNome = dev.getName();
            }
            boolean down = e.getAction() == KeyEvent.ACTION_DOWN;
            if (down || e.getAction() == KeyEvent.ACTION_UP) {
                controleBotoes[botao] = down ? 1f : 0f;
                if (botao == 6) ltDigital = down;
                if (botao == 7) rtDigital = down;
            }
            return true; // nativo manda; WebView nao duplica o aperto
        }
        capturaPausadaToque = false;
        return super.dispatchKeyEvent(e);
    }

    @Override
    public boolean dispatchGenericMotionEvent(MotionEvent e) {
        if (registrarControleMovimento(e)) return true;
        if (ehMouse(e)) capturaPausadaToque = false;
        if (ehMouse(e) && !mouseCapturado) {
            registrarMouseLivre(e);
            // Dentro do mundo (desejo de captura) o nativo e a fonte do
            // mouse: consome para o WebView nao duplicar o giro. Nos
            // menus o evento segue normal para clicar nos botoes.
            if (desejoCaptura) return true;
        }
        boolean tratado = super.dispatchGenericMotionEvent(e);
        // Depois do WebView processar o hover (e tentar por a
        // setinha dele), reaplica o invisivel no fim da fila.
        if (desejoCaptura && webView != null) {
            webView.post(() -> aplicarCursorNativo());
        }
        return tratado;
    }

    @Override
    public boolean dispatchTouchEvent(MotionEvent e) {
        // Dedo de verdade na tela: pausa e solta a captura do mouse
        // NA HORA, antes do WebView receber o toque - captura ligada
        // por cima convertia/roubava os eventos do dedo.
        if (!ehMouse(e) && (e.getSource() & InputDevice.SOURCE_TOUCHSCREEN) != 0
                && e.getActionMasked() == MotionEvent.ACTION_DOWN) {
            capturaPausadaToque = true;
            liberarCapturaMouse();
        }
        if (ehMouse(e)) capturaPausadaToque = false;
        if (ehMouse(e) && !mouseCapturado) {
            int acao = e.getActionMasked();
            if (acao == MotionEvent.ACTION_DOWN || acao == MotionEvent.ACTION_UP
                    || acao == MotionEvent.ACTION_MOVE) {
                diagEventosMouse++;
                diagUltimaFonte = "mouse";
                if (acao == MotionEvent.ACTION_MOVE) {
                    registrarMouseLivre(e);
                } else {
                    int botao = botaoWeb(e.getActionButton() != 0
                        ? e.getActionButton() : e.getButtonState());
                    if (botao < 0) botao = 0;
                    diagBotoesMouse++;
                    synchronized (mouseEventos) {
                        mouseEventos.append(botao).append(':')
                            .append(acao == MotionEvent.ACTION_DOWN ? '1' : '0').append(';');
                    }
                    ultimoMouseX = e.getX();
                    ultimoMouseY = e.getY();
                    if (desejoCaptura) tentarCapturarMouse();
                }
                if (desejoCaptura) return true;
            }
        }
        return super.dispatchTouchEvent(e);
    }

    /** Icone transparente reutilizavel (24x24: bitmap transparente esconde
     *  o cursor mesmo em aparelhos onde TYPE_NULL desenha setinha). */
    private PointerIcon iconeInvisivel() {
        if (iconeCursorInvisivel == null) {
            try {
                Bitmap transparente = Bitmap.createBitmap(24, 24, Bitmap.Config.ARGB_8888);
                iconeCursorInvisivel = PointerIcon.create(transparente, 0, 0);
            } catch (Exception ignored) {
                try {
                    iconeCursorInvisivel = PointerIcon.getSystemIcon(this, PointerIcon.TYPE_NULL);
                } catch (Exception ignored2) {}
            }
        }
        return iconeCursorInvisivel;
    }

    private boolean deveEsconderCursorSistema() {
        return cursorEscondido || desejoCaptura;
    }

    /** WebView que NAO deixa a setinha voltar: o Chromium chama
     *  setPointerIcon a cada hover conforme o CSS, DEPOIS do nosso
     *  dispatch - reaplicar o invisivel antes era uma corrida perdida
     *  (video do Gilberto: setinha andando na hotbar). Aqui a trava e
     *  na origem: jogando, qualquer icone que tentem por vira o
     *  transparente; em menu/lobby o cursor normal passa. */
    private class WebViewBrasilcraft extends WebView {
        WebViewBrasilcraft(Context contexto) { super(contexto); }

        @Override
        public void setPointerIcon(PointerIcon icone) {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N
                    && deveEsconderCursorSistema()) {
                super.setPointerIcon(iconeInvisivel());
            } else {
                super.setPointerIcon(icone);
            }
        }

        /** A TRAVA QUE FALTAVA (video 00:18, "mesma coisa"): quem
         *  decide o icone do ponteiro no Android nao e setPointerIcon
         *  - e onResolvePointerIcon, que o Chromium do WebView
         *  sobrescreve para devolver a setinha conforme o CSS,
         *  ignorando tudo que pusemos via setPointerIcon. Por isso
         *  quatro rodadas de "esconder cursor" nao esconderam nada
         *  no Moto G9. Sobrescrevendo AQUI, jogando o sistema recebe
         *  o icone transparente direto da fonte; em menu/lobby o
         *  Chromium resolve normal e o cursor aparece pra clicar. */
        @Override
        public PointerIcon onResolvePointerIcon(MotionEvent evento, int indice) {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N
                    && deveEsconderCursorSistema()) {
                return iconeInvisivel();
            }
            return super.onResolvePointerIcon(evento, indice);
        }
    }

    private void aplicarCursorNativo() {
        if (webView == null || Build.VERSION.SDK_INT < Build.VERSION_CODES.N) return;
        // Dentro do mundo (desejo de captura) o cursor some MESMO se a
        // captura nunca pegar. Icone customizado transparente (o
        // TYPE_NULL nao escondeu no aparelho dele), aplicado no
        // WebView, na decorView e na content view, e reaplicado a
        // cada evento de mouse porque o WebView sobrescreve o icone
        // conforme o CSS a cada hover. Menu/lobby: cursor volta.
        // Esconde pelo DESEJO atual, nao por captura velha: soltou
        // para menu/bau/morte, o cursor volta mesmo se a captura
        // ainda nao confirmou a saida; jogando, some mesmo se a
        // captura nunca pegar neste aparelho.
        boolean esconder = deveEsconderCursorSistema();
        PointerIcon icone = esconder ? iconeInvisivel() : null;
        try { webView.setPointerIcon(icone); } catch (Exception ignored) {}
        try { getWindow().getDecorView().setPointerIcon(icone); } catch (Exception ignored) {}
        try {
            View conteudo = findViewById(android.R.id.content);
            if (conteudo != null) conteudo.setPointerIcon(icone);
        } catch (Exception ignored) {}
    }

    private int botaoWeb(int botaoAndroid) {
        if (botaoAndroid == MotionEvent.BUTTON_PRIMARY) return 0;
        if (botaoAndroid == MotionEvent.BUTTON_SECONDARY) return 2;
        if (botaoAndroid == MotionEvent.BUTTON_TERTIARY) return 1;
        return -1;
    }

    private boolean assinaturaOficial() {
        final String oficial =
            "1afa64db96240002e41aa9e76837fdbe41eaa0c641f8cc8b80cb551cbc4d4c3e";
        try {
            Signature[] assinaturas;
            if (Build.VERSION.SDK_INT >= 28) {
                PackageInfo info = getPackageManager().getPackageInfo(
                    getPackageName(), PackageManager.GET_SIGNING_CERTIFICATES);
                assinaturas = info.signingInfo.getApkContentsSigners();
            } else {
                @SuppressWarnings("deprecation")
                PackageInfo info = getPackageManager().getPackageInfo(
                    getPackageName(), PackageManager.GET_SIGNATURES);
                @SuppressWarnings("deprecation")
                Signature[] antigas = info.signatures;
                assinaturas = antigas;
            }
            if (assinaturas == null || assinaturas.length == 0) return false;
            for (Signature s : assinaturas) {
                byte[] hash = MessageDigest.getInstance("SHA-256").digest(s.toByteArray());
                StringBuilder hex = new StringBuilder();
                for (byte b : hash) hex.append(String.format("%02x", b));
                if (oficial.equals(hex.toString())) return true;
            }
            return false;
        } catch (Exception e) {
            return false;
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        // Protecao de codigo (20/12): APK adulterado e reassinado com
        // outra chave nao abre. A assinatura oficial e a fixa do
        // projeto (mesma no APK Mobile/PC e no do repositorio).
        if (!assinaturaOficial()) {
            TextView aviso = new TextView(this);
            aviso.setText("BrasilCraft\n\nEsta copia nao e oficial e foi bloqueada.\nJogue a versao oficial do IIBERTOX.");
            aviso.setTextColor(Color.WHITE);
            aviso.setBackgroundColor(Color.rgb(16, 24, 32));
            aviso.setTextSize(20);
            aviso.setGravity(android.view.Gravity.CENTER);
            aviso.setPadding(48, 48, 48, 48);
            setContentView(aviso);
            return;
        }

        setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        hideSystemUI();

        webView = new WebViewBrasilcraft(this);
        setContentView(webView);
        webView.requestFocus();
        // Detector de mobilador: enumera mouse/teclado conectados e
        // escuta ligar/desligar (USB OTG e Bluetooth) a sessao toda.
        try {
            inputManager = (InputManager) getSystemService(Context.INPUT_SERVICE);
            if (inputManager != null) {
                inputManager.registerInputDeviceListener(ouvinteAparelhos, null);
            }
        } catch (Exception ignored) {}
        atualizarAparelhos();

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setAllowFileAccess(true);
        settings.setAllowContentAccess(true);
        settings.setAllowFileAccessFromFileURLs(true);
        settings.setAllowUniversalAccessFromFileURLs(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        // Fonte grande do aparelho nao pode inflar o jogo: o lobby
        // ficava com botoes gigantes sobrepostos no celular.
        settings.setTextZoom(100);
        settings.setUseWideViewPort(true);
        settings.setLoadWithOverviewMode(true);

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            settings.setSafeBrowsingEnabled(false);
        }

        webView.setLayerType(View.LAYER_TYPE_HARDWARE, null);
        webView.setFocusable(true);
        webView.setFocusableInTouchMode(true);
        ponteMouse = new MouseBridge();
        webView.addJavascriptInterface(ponteMouse, "BrasilcraftAndroid");
        webView.addJavascriptInterface(ponteMouse, "BrasilCraftAndroid");

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            View.OnCapturedPointerListener listenerCapturado = (view, event) -> {
                synchronized (mouseEventos) {
                    // Contrato documentado do Android (pesquisa
                    // 14/12): mouse CAPTURADO entrega o delta
                    // relativo em getX()/getY() com fonte
                    // SOURCE_MOUSE_RELATIVE; AXIS_RELATIVE_X/Y e o
                    // caminho do TOUCHPAD e vem ZERADO para mouse -
                    // ler so o eixo era mouse morto com captura
                    // pegando ("nao da pra mexer a visao"). Le os
                    // dois: getX/getY primeiro, eixo como reserva,
                    // somando o historico do evento.
                    float dx = 0;
                    float dy = 0;
                    int hist = event.getHistorySize();
                    for (int i = 0; i <= hist; i++) {
                        float hx = i < hist ? event.getHistoricalX(i) : event.getX();
                        float hy = i < hist ? event.getHistoricalY(i) : event.getY();
                        float ax = i < hist
                            ? event.getHistoricalAxisValue(MotionEvent.AXIS_RELATIVE_X, i)
                            : event.getAxisValue(MotionEvent.AXIS_RELATIVE_X);
                        float ay = i < hist
                            ? event.getHistoricalAxisValue(MotionEvent.AXIS_RELATIVE_Y, i)
                            : event.getAxisValue(MotionEvent.AXIS_RELATIVE_Y);
                        dx += (hx != 0 || hy != 0) ? hx : ax;
                        dy += (hx != 0 || hy != 0) ? hy : ay;
                    }
                    mouseDxAcumulado += dx;
                    mouseDyAcumulado += dy;
                    diagEventosMouse++;
                    diagUltimaFonte = "mouse-capturado";
                    if (dx != 0 || dy != 0) {
                        diagUltimoDx = Math.round(dx);
                        diagUltimoDy = Math.round(dy);
                    }
                    int acao = event.getActionMasked();
                    if (acao == MotionEvent.ACTION_BUTTON_PRESS || acao == MotionEvent.ACTION_BUTTON_RELEASE) {
                        int botao = botaoWeb(event.getActionButton());
                        if (botao >= 0) {
                            diagBotoesMouse++;
                            mouseEventos.append(botao).append(':')
                                .append(acao == MotionEvent.ACTION_BUTTON_PRESS ? '1' : '0').append(';');
                        }
                    } else if (acao == MotionEvent.ACTION_SCROLL) {
                        float scroll = event.getAxisValue(MotionEvent.AXIS_VSCROLL);
                        if (scroll != 0) {
                            mouseEventos.append("w:").append(scroll > 0 ? "-1" : "1").append(';');
                        }
                    }
                }
                return true;
            };
            webView.setOnCapturedPointerListener(listenerCapturado);
            getWindow().getDecorView().setOnCapturedPointerListener(listenerCapturado);
        }

        prepararConteudoBaixado();
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return false;
            }

            // Conteudo baixado entra no MESMO endereco do asset:
            // origem igual, mundo salvo intacto.
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                try {
                    File dir = conteudoDir;
                    String url = request.getUrl().toString();
                    String prefixo = "file:///android_asset/public/";
                    if (dir != null && url.startsWith(prefixo)) {
                        String rel = android.net.Uri.decode(url.substring(prefixo.length()).split("[?#]")[0]);
                        File f = new File(dir, rel);
                        if (f.isFile() && f.getCanonicalPath().startsWith(dir.getCanonicalPath())) {
                            String mime = "application/octet-stream";
                            if (rel.endsWith(".html")) mime = "text/html";
                            else if (rel.endsWith(".js")) mime = "text/javascript";
                            else if (rel.endsWith(".css")) mime = "text/css";
                            else if (rel.endsWith(".json")) mime = "application/json";
                            else if (rel.endsWith(".png")) mime = "image/png";
                            else if (rel.endsWith(".txt")) mime = "text/plain";
                            else if (rel.endsWith(".svg")) mime = "image/svg+xml";
                            return new WebResourceResponse(mime, "UTF-8", new FileInputStream(f));
                        }
                    }
                } catch (Exception ignored) {}
                return super.shouldInterceptRequest(view, request);
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                super.onPageFinished(view, url);
                sinalizarPonteNativa();
            }
        });

        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onPermissionRequest(final PermissionRequest request) {
                runOnUiThread(() -> request.grant(request.getResources()));
            }
        });

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
                requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, MIC_PERMISSION_REQUEST);
            }
        }

        // AUTOMATICA ao abrir (vc333 tela-preta): carrega NA HORA o
        // conteudo do APK/ultimo baixado e confere por tras. Antes
        // esperava baixar pra carregar: internet lenta = tela preta
        // por ate um minuto no celular. Se baixar conteudo novo,
        // recarrega uma vez so, sem fechar o app.
        webView.loadUrl("file:///android_asset/public/index.html");
        conferirAtualizacaoAutomatica(() -> {
            if (conteudoTrocouNaConferencia && webView != null) {
                conteudoTrocouNaConferencia = false;
                webView.loadUrl("file:///android_asset/public/index.html");
            }
        });
    }

    @Override
    public void onPointerCaptureChanged(boolean hasCapture) {
        super.onPointerCaptureChanged(hasCapture);
        if (hasCapture && !mouseCapturado) diagCapturasOk++;
        if (!hasCapture && mouseCapturado) diagCapturasPerdidas++;
        mouseCapturado = hasCapture;
        ultimoMouseX = -1;
        ultimoMouseY = -1;
        synchronized (mouseEventos) {
            mouseDxAcumulado = 0;
            mouseDyAcumulado = 0;
            if (!hasCapture) mouseEventos.setLength(0);
        }
        aplicarCursorNativo();
        if (hasCapture && (!desejoCaptura || capturaPausadaToque)) {
            // Concedeu ATRASADO: o jogador fechou e reabriu o
            // inventario rapido e a captura do fechamento chegou com
            // a tela aberta - era o cursor preso/bugado no inventario.
            liberarCapturaMouse();
            aplicarCursorNativo();
            return;
        }
        if (!hasCapture && desejoCaptura && !capturaPausadaToque && webView != null) {
            ligarVigiaCaptura();
            for (int delayMs : new int[]{120, 450}) {
                webView.postDelayed(() -> {
                    if (desejoCaptura && !mouseCapturado && !capturaPausadaToque) {
                        ultimaTentativaCapturaMs = 0;
                        aplicarCursorNativo();
                        tentarCapturarMouse();
                    }
                }, delayMs);
            }
        }
    }

    /** Empurra o sinal da ponte pra pagina: se o objeto injetado nao
     *  aparecer pro JS por qualquer motivo, a caixinha de diagnostico
     *  ainda sabe que esta dentro do APK (e nao no navegador). */
    private void sinalizarPonteNativa() {
        if (webView == null) return;
        try {
            webView.evaluateJavascript(
                "window.__brasilcraftPonteNativa='SIM';"
                + "window.__brasilcraftOrigemNativa='APK';", null);
        } catch (Exception ignored) {}
    }

    @Override
    protected void onResume() {
        super.onResume();
        hideSystemUI();
        sinalizarPonteNativa();
        atualizarAparelhos();
        if (desejoCaptura) {
            aplicarCursorNativo();
            tentarCapturarMouse();
            // A janela pode ainda não ter foco neste instante (volta
            // de permissão): tenta de novo já com foco, cursor some.
            if (webView != null) webView.postDelayed(() -> {
                if (desejoCaptura) { aplicarCursorNativo(); tentarCapturarMouse(); }
            }, 400);
        }
    }

    @Override
    protected void onPause() {
        super.onPause();
        liberarCapturaMouse();
        mouseCapturado = false;
        ultimoMouseX = -1;
        ultimoMouseY = -1;
        // NÃO zera cursorEscondido/desejoCaptura: voltar da permissão
        // ou de outro app tem que continuar sem cursor dentro do jogo.
        aplicarCursorNativo();
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) {
            hideSystemUI();
            if (desejoCaptura && !capturaPausadaToque) {
                ultimaTentativaCapturaMs = 0;
                aplicarCursorNativo();
                tentarCapturarMouse();
                if (webView != null) webView.postDelayed(() -> {
                    if (desejoCaptura && !capturaPausadaToque) {
                        ultimaTentativaCapturaMs = 0;
                        aplicarCursorNativo();
                        tentarCapturarMouse();
                    }
                }, 400);
            }
        } else {
            liberarCapturaMouse();
        }
    }

    // Tela cheia + paisagem (pedido do Gilberto 14/12): barras do
    // sistema somem, jogo usa a tela inteira inclusive atras do
    // notch (shortEdges) e a orientacao fica travada deitada
    // (sensorLandscape no manifest + onCreate). Reaplicado no
    // onResume/onWindowFocusChanged: voltar de permissao/outro app
    // nao traz a barra de volta.
    private void hideSystemUI() {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                WindowManager.LayoutParams lp = getWindow().getAttributes();
                lp.layoutInDisplayCutoutMode =
                    WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
                getWindow().setAttributes(lp);
            }
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                getWindow().setDecorFitsSystemWindows(false);
                WindowInsetsController c = getWindow().getInsetsController();
                if (c != null) {
                    c.hide(WindowInsets.Type.statusBars() | WindowInsets.Type.navigationBars());
                    c.setSystemBarsBehavior(
                        WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                }
            }
        } catch (Exception ignored) { }
        View decorView = getWindow().getDecorView();
        decorView.setSystemUiVisibility(
            View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_FULLSCREEN
        );
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
    }
}
