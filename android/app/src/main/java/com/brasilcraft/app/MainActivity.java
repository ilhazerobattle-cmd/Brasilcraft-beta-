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
import android.content.pm.PackageInstaller;
import android.content.pm.ActivityInfo;
import android.content.pm.PackageManager;
import android.content.pm.PackageInfo;
import java.net.HttpURLConnection;
import java.net.URL;
import android.os.Build;
import android.os.Bundle;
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
    private volatile String atualizacaoEstado = "parado";
    private volatile long atualizacaoBaixado = 0;
    private volatile long atualizacaoTotal = 0;
    private volatile String atualizacaoMotivo = "";
    private volatile int atualizacaoGeracao = 0;

    public class MouseBridge {
        /** Prova viva da ponte: o JS chama e recebe "SIM". */
        @JavascriptInterface
        public String pingPonte() { return "SIM"; }

        /** GRAVAR A TELA do celular (17/12): pede a permissao do
         * Android e grava a tela do jogo; video vai pra galeria. */
        @JavascriptInterface
        public boolean gravarTela() {
            runOnUiThread(() -> pedirGravacaoTela());
            return true;
        }

        @JavascriptInterface
        public boolean pararGravacaoTela() {
            Intent parar = new Intent(MainActivity.this, GravacaoService.class).setAction("PARAR");
            startService(parar);
            return true;
        }

        /** "gravando|parado;mensagem" pro painel da live mostrar. */
        @JavascriptInterface
        public String estadoGravacaoTela() {
            return (gravandoTela ? "gravando" : "parado") + ";" + gravacaoMensagem;
        }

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
                else if (desejoCaptura) tentarCapturarMouse();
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


        /** Atualizacao automatica: baixa o APK novo e abre a instalacao
         *  por cima (o mundo salvo fica). Download NATIVO proprio, sem
         *  DownloadManager: o caminho antigo nao lia status/motivo,
         *  tratava download FALHADO como pronto e tentava descompactar
         *  arquivo vazio -> "erro ao baixar 0%" na tela do Gilberto.
         *  Causa real da falha: o atualizacao.json anuncia a versao no
         *  push, mas o APK do Actions so existe minutos depois; tocar
         *  Atualizar nessa janela dava 404 (ou baixava o APK da versao
         *  anterior). Agora: 404/versao antiga = estado "preparando"
         *  com nova tentativa automatica, alternando a URL principal
         *  (release direta) e a reserva (nightly.link), conferindo o
         *  versionCode do APK baixado antes de instalar. */
        @JavascriptInterface
        public boolean baixarEInstalarApk(String url) {
            return baixarEInstalarApk2(url, "", 0);
        }

        @JavascriptInterface
        public boolean baixarEInstalarApk2(String url, String reserva, int versionCodeEsperado) {
            if (url == null || !url.startsWith("https://")) return false;
            // Nunca instalar a MESMA versao (nem mais velha): foi o
            // loop da quebrar-de-vez - oferecia a versao ja instalada,
            // ele tocava Instalar, o Android substituia o pacote e
            // fechava o app pra tela inicial.
            if (versionCodeEsperado > 0 && versionCodeEsperado <= getVersionCodeAtual()) {
                atualizacaoEstado = "atualizado";
                atualizacaoMotivo = "";
                return false;
            }
            final int geracao = ++atualizacaoGeracao;
            atualizacaoEstado = "baixando";
            atualizacaoBaixado = 0;
            atualizacaoTotal = 0;
            atualizacaoMotivo = "";
            new Thread(() -> baixarAtualizacao(url, reserva, versionCodeEsperado, geracao)).start();
            return true;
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

        /** "estado,baixado,total,motivo" para a tela de atualizacao. */
        @JavascriptInterface
        public String getProgressoAtualizacao() {
            return atualizacaoEstado + "," + atualizacaoBaixado + ","
                + atualizacaoTotal + "," + atualizacaoMotivo;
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
                if (desejoCaptura && !capturaPausadaToque) tentarCapturarMouse();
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
    private void baixarAtualizacao(String url, String reserva, int esperado, int geracao) {
        File dir = getExternalFilesDir(null);
        if (dir == null) dir = getFilesDir();
        // Cache: APK desta versao ja baixado e conferido nao baixa de novo.
        File cacheApk = new File(dir, "brasilcraft-atualizacao-" + esperado + ".apk");
        if (esperado > 0 && cacheApk.exists() && versaoDoApk(cacheApk) >= esperado) {
            atualizacaoBaixado = cacheApk.length();
            atualizacaoTotal = cacheApk.length();
            instalarApk(cacheApk, geracao);
            return;
        }
        String ultimoMotivo = "sem-internet";
        for (int tentativa = 0; tentativa < 30; tentativa++) {
            if (geracao != atualizacaoGeracao) return;
            String alvo = (tentativa % 2 == 1 && reserva != null && reserva.startsWith("https://"))
                ? reserva : url;
            boolean ehZip = alvo.toLowerCase().contains(".zip");
            File destino = new File(dir, ehZip
                ? "brasilcraft-atualizacao.zip" : "brasilcraft-atualizacao-baixando.apk");
            try {
                atualizacaoEstado = tentativa == 0 ? "baixando" : "preparando";
                atualizacaoBaixado = 0;
                baixarArquivo(alvo, destino, geracao);
                if (geracao != atualizacaoGeracao) return;
                File apk = ehZip ? extrairApkDoZip(destino, dir) : destino;
                if (apk == null || apk.length() == 0) throw new Exception("arquivo-invalido");
                long versao = versaoDoApk(apk);
                if (versao <= 0) throw new Exception("arquivo-invalido");
                if (esperado > 0 && versao < esperado) {
                    // Artefato ainda e o da versao anterior: o build novo
                    // nao terminou. Espera e tenta de novo sozinho.
                    ultimoMotivo = "preparando";
                    atualizacaoEstado = "preparando";
                    atualizacaoMotivo = "preparando";
                    dormir(12000, geracao);
                    continue;
                }
                if (esperado > 0 && !apk.equals(cacheApk)) {
                    if (cacheApk.exists()) cacheApk.delete();
                    if (!apk.renameTo(cacheApk)) cacheApk = apk;
                }
                instalarApk(cacheApk.exists() ? cacheApk : apk, geracao);
                return;
            } catch (Exception e) {
                if (geracao != atualizacaoGeracao) return;
                String msg = e.getMessage() == null ? "" : e.getMessage();
                if (msg.startsWith("http-404") || msg.startsWith("http-410")) {
                    ultimoMotivo = "preparando";
                    atualizacaoEstado = "preparando";
                    atualizacaoMotivo = "preparando";
                    dormir(12000, geracao);
                } else if (msg.startsWith("http-")) {
                    ultimoMotivo = msg;
                    atualizacaoEstado = "preparando";
                    atualizacaoMotivo = msg;
                    dormir(6000, geracao);
                } else if (msg.equals("arquivo-invalido")) {
                    ultimoMotivo = msg;
                    atualizacaoEstado = "preparando";
                    atualizacaoMotivo = msg;
                    dormir(6000, geracao);
                } else {
                    ultimoMotivo = "sem-internet";
                    atualizacaoEstado = "preparando";
                    atualizacaoMotivo = "sem-internet";
                    dormir(5000, geracao);
                }
            }
        }
        if (geracao == atualizacaoGeracao) {
            atualizacaoEstado = "erro";
            atualizacaoMotivo = ultimoMotivo;
            diagUltimoErro = ultimoMotivo;
        }
    }

    private void dormir(long ms, int geracao) {
        long fim = System.currentTimeMillis() + ms;
        while (System.currentTimeMillis() < fim && geracao == atualizacaoGeracao) {
            try { Thread.sleep(250); } catch (InterruptedException ignored) { return; }
        }
    }

    private void baixarArquivo(String url, File destino, int geracao) throws Exception {
        String atual = url;
        for (int redirec = 0; redirec < 6; redirec++) {
            HttpURLConnection con = (HttpURLConnection) new URL(atual).openConnection();
            con.setInstanceFollowRedirects(false);
            con.setConnectTimeout(10000);
            con.setReadTimeout(20000);
            con.setRequestProperty("User-Agent", "BrasilCraft-Atualizacao");
            int codigo = con.getResponseCode();
            if (codigo >= 300 && codigo < 400) {
                String loc = con.getHeaderField("Location");
                con.disconnect();
                if (loc == null) throw new Exception("http-" + codigo);
                atual = new URL(new URL(atual), loc).toString();
                continue;
            }
            if (codigo != 200) {
                con.disconnect();
                throw new Exception("http-" + codigo);
            }
            atualizacaoTotal = con.getContentLengthLong();
            atualizacaoEstado = "baixando";
            atualizacaoMotivo = "";
            try (InputStream entrada = con.getInputStream();
                 FileOutputStream saida = new FileOutputStream(destino)) {
                byte[] buffer = new byte[65536];
                long baixado = 0;
                int lidos;
                while ((lidos = entrada.read(buffer)) > 0) {
                    if (geracao != atualizacaoGeracao) throw new Exception("cancelado");
                    saida.write(buffer, 0, lidos);
                    baixado += lidos;
                    atualizacaoBaixado = baixado;
                }
            } finally {
                con.disconnect();
            }
            if (atualizacaoTotal > 0 && atualizacaoBaixado < atualizacaoTotal) {
                throw new Exception("sem-internet");
            }
            return;
        }
        throw new Exception("http-310");
    }

    private long versaoDoApk(File apk) {
        try {
            PackageInfo info = getPackageManager().getPackageArchiveInfo(apk.getAbsolutePath(), 0);
            if (info == null) return -1;
            return Build.VERSION.SDK_INT >= 28 ? info.getLongVersionCode() : info.versionCode;
        } catch (Exception e) {
            return -1;
        }
    }

    private File extrairApkDoZip(File zipBaixado, File dir) throws Exception {
        File apk = new File(dir, "brasilcraft-atualizacao-extraido.apk");
        if (apk.exists()) apk.delete();
        try (ZipInputStream zis = new ZipInputStream(new FileInputStream(zipBaixado))) {
            ZipEntry entrada;
            byte[] buffer = new byte[65536];
            while ((entrada = zis.getNextEntry()) != null) {
                if (!entrada.getName().toLowerCase().endsWith(".apk")) continue;
                try (FileOutputStream fos = new FileOutputStream(apk)) {
                    int lidos;
                    while ((lidos = zis.read(buffer)) > 0) fos.write(buffer, 0, lidos);
                }
                return apk;
            }
        }
        return null;
    }

    /** Instala por cima pelo PackageInstaller (mundo salvo fica). O
     *  Android pede um toque de confirmacao - nenhum app pula. */
    private void instalarApk(File apk, int geracao) {
        try {
            atualizacaoEstado = "instalando";
            atualizacaoMotivo = "";
            // Sem a permissao "instalar apps desconhecidos" o
            // PackageInstaller falha; abre a tela de permissao do
            // Android (com tratamento: nunca fecha calado).
            if (Build.VERSION.SDK_INT >= 26 && !getPackageManager().canRequestPackageInstalls()) {
                atualizacaoEstado = "erro";
                atualizacaoMotivo = "permissao-instalar";
                runOnUiThread(() -> {
                    try {
                        Intent perm = new Intent(android.provider.Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                            android.net.Uri.parse("package:" + getPackageName()));
                        perm.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                        startActivity(perm);
                    } catch (Exception e) { diagUltimoErro = e.getClass().getSimpleName(); }
                });
                return;
            }
            PackageInstaller instalador = getPackageManager().getPackageInstaller();
            PackageInstaller.SessionParams params = new PackageInstaller.SessionParams(
                PackageInstaller.SessionParams.MODE_FULL_INSTALL);
            params.setAppPackageName(getPackageName());
            if (Build.VERSION.SDK_INT >= 31) {
                params.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_REQUIRED);
            }
            int sessaoId = instalador.createSession(params);
            try (PackageInstaller.Session sessao = instalador.openSession(sessaoId)) {
                try (OutputStream saida = sessao.openWrite("brasilcraft.apk", 0, apk.length());
                     InputStream entrada = new FileInputStream(apk)) {
                    byte[] buffer = new byte[65536];
                    int lidos;
                    while ((lidos = entrada.read(buffer)) > 0) saida.write(buffer, 0, lidos);
                    sessao.fsync(saida);
                }
                Intent confirmacao = new Intent("com.brasilcraft.app.INSTALAR_ATUALIZACAO");
                confirmacao.setPackage(getPackageName());
                int flags = PendingIntent.FLAG_UPDATE_CURRENT
                    | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);
                PendingIntent pendente = PendingIntent.getBroadcast(
                    MainActivity.this, sessaoId, confirmacao, flags);
                sessao.commit(pendente.getIntentSender());
            }
        } catch (Exception e) {
            if (geracao == atualizacaoGeracao) {
                atualizacaoEstado = "erro";
                atualizacaoMotivo = "instalacao";
                diagUltimoErro = e.getClass().getSimpleName();
            }
        }
    }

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
        if (mouseCapturado || !desejoCaptura || capturaPausadaToque) return;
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

    // --------------------------------------------------------------
    // GRAVAR A TELA DO CELULAR (pedido do Gilberto, 17/12):
    // captura de verdade do Android (MediaProjection) gravando a
    // tela do jogo com alertas/mobs/metas, microfone dele junto
    // (sem mutar o som do jogo), bolinha flutuante pra parar sem
    // sair do jogo e video salvo na galeria (Movies/Brasilcraft).
    // --------------------------------------------------------------
    private static final int GRAVACAO_REQUEST = 2001;
    private static volatile boolean gravandoTela = false;
    private static volatile String gravacaoMensagem = "parado";
    private static volatile String gravacaoArquivo = "";

    public static class GravacaoService extends android.app.Service {
        private android.media.projection.MediaProjection projecao;
        private android.hardware.display.VirtualDisplay telaVirtual;
        private android.media.MediaRecorder gravador;
        private android.view.View bolinha;
        private android.view.WindowManager janela;
        private android.net.Uri videoUri;
        private java.io.File videoArquivo;
        private boolean parando = false;

        @Override public android.os.IBinder onBind(Intent intent) { return null; }

        @Override public int onStartCommand(Intent intent, int flags, int startId) {
            if (intent != null && "PARAR".equals(intent.getAction())) {
                pararGravacao();
                return START_NOT_STICKY;
            }
            try {
                int codigo = intent.getIntExtra("codigo", 0);
                Intent dados = intent.getParcelableExtra("dados");
                boolean comMic = intent.getBooleanExtra("mic", false);
                // Servico em primeiro plano ANTES de pegar a projecao
                // (exigencia do Android novo pra captura de tela).
                String canalId = "brasilcraft_gravacao";
                if (Build.VERSION.SDK_INT >= 26) {
                    android.app.NotificationChannel canal = new android.app.NotificationChannel(
                        canalId, "Gravação de tela do Brasilcraft",
                        android.app.NotificationManager.IMPORTANCE_LOW);
                    android.app.NotificationManager nm =
                        (android.app.NotificationManager) getSystemService(NOTIFICATION_SERVICE);
                    if (nm != null) nm.createNotificationChannel(canal);
                }
                Intent pararIntent = new Intent(this, GravacaoService.class).setAction("PARAR");
                PendingIntent pararPendente = PendingIntent.getService(this, 7, pararIntent,
                    PendingIntent.FLAG_UPDATE_CURRENT |
                    (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0));
                android.app.Notification.Builder nb = Build.VERSION.SDK_INT >= 26
                    ? new android.app.Notification.Builder(this, canalId)
                    : new android.app.Notification.Builder(this);
                android.app.Notification notificacao = nb
                    .setContentTitle("🔴 Gravando a tela do Brasilcraft")
                    .setContentText("Toca aqui ou na bolinha pra parar e salvar na galeria")
                    .setSmallIcon(android.R.drawable.presence_video_online)
                    .setContentIntent(pararPendente)
                    .setOngoing(true)
                    .build();
                if (Build.VERSION.SDK_INT >= 29) {
                    startForeground(42, notificacao,
                        android.content.pm.ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PROJECTION |
                        (comMic ? android.content.pm.ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE : 0));
                } else {
                    startForeground(42, notificacao);
                }
                android.media.projection.MediaProjectionManager mpm =
                    (android.media.projection.MediaProjectionManager)
                        getSystemService(Context.MEDIA_PROJECTION_SERVICE);
                projecao = mpm.getMediaProjection(codigo, dados);
                if (projecao == null) throw new Exception("projecao nula");
                projecao.registerCallback(new android.media.projection.MediaProjection.Callback() {
                    @Override public void onStop() { pararGravacao(); }
                }, null);

                android.util.DisplayMetrics dm = getResources().getDisplayMetrics();
                int largura = dm.widthPixels;
                int altura = dm.heightPixels;
                // Grava em no maximo 1280 de largura (Moto G9 leve),
                // sempre numero par (exigencia do codificador).
                double escala = Math.min(1.0, 1280.0 / Math.max(largura, altura));
                int w = Math.max(320, (int) (largura * escala) / 2 * 2);
                int h = Math.max(240, (int) (altura * escala) / 2 * 2);

                String nome = "Brasilcraft-Live-" +
                    new java.text.SimpleDateFormat("yyyyMMdd-HHmmss", java.util.Locale.US)
                        .format(new java.util.Date()) + ".mp4";
                gravador = Build.VERSION.SDK_INT >= 31
                    ? new android.media.MediaRecorder(this)
                    : new android.media.MediaRecorder();
                if (comMic) {
                    gravador.setAudioSource(android.media.MediaRecorder.AudioSource.MIC);
                }
                gravador.setVideoSource(android.media.MediaRecorder.VideoSource.SURFACE);
                gravador.setOutputFormat(android.media.MediaRecorder.OutputFormat.MPEG_4);
                if (Build.VERSION.SDK_INT >= 29) {
                    android.content.ContentValues valores = new android.content.ContentValues();
                    valores.put(android.provider.MediaStore.Video.Media.DISPLAY_NAME, nome);
                    valores.put(android.provider.MediaStore.Video.Media.MIME_TYPE, "video/mp4");
                    valores.put(android.provider.MediaStore.Video.Media.RELATIVE_PATH,
                        android.os.Environment.DIRECTORY_MOVIES + "/Brasilcraft");
                    valores.put(android.provider.MediaStore.Video.Media.IS_PENDING, 1);
                    videoUri = getContentResolver().insert(
                        android.provider.MediaStore.Video.Media.EXTERNAL_CONTENT_URI, valores);
                    if (videoUri == null) throw new Exception("galeria recusou");
                    android.os.ParcelFileDescriptor pfd =
                        getContentResolver().openFileDescriptor(videoUri, "w");
                    gravador.setOutputFile(pfd.getFileDescriptor());
                } else {
                    java.io.File pasta = new java.io.File(
                        android.os.Environment.getExternalStoragePublicDirectory(
                            android.os.Environment.DIRECTORY_MOVIES), "Brasilcraft");
                    pasta.mkdirs();
                    videoArquivo = new java.io.File(pasta, nome);
                    gravador.setOutputFile(videoArquivo.getAbsolutePath());
                }
                gravador.setVideoSize(w, h);
                gravador.setVideoEncoder(android.media.MediaRecorder.VideoEncoder.H264);
                gravador.setVideoEncodingBitRate(6000000);
                gravador.setVideoFrameRate(30);
                if (comMic) {
                    gravador.setAudioEncoder(android.media.MediaRecorder.AudioEncoder.AAC);
                    gravador.setAudioEncodingBitRate(128000);
                    gravador.setAudioSamplingRate(44100);
                }
                gravador.prepare();
                telaVirtual = projecao.createVirtualDisplay(
                    "BrasilcraftLive", w, h, dm.densityDpi,
                    android.hardware.display.DisplayManager.VIRTUAL_DISPLAY_FLAG_AUTO_MIRROR,
                    gravador.getSurface(), null, null);
                gravador.start();
                gravandoTela = true;
                gravacaoArquivo = nome;
                gravacaoMensagem = "gravando";
                mostrarBolinha();
            } catch (Exception e) {
                gravandoTela = false;
                gravacaoMensagem = "erro: nao consegui gravar (" + e.getMessage() + ")";
                limpar();
                stopSelf();
            }
            return START_NOT_STICKY;
        }

        private void mostrarBolinha() {
            try {
                if (Build.VERSION.SDK_INT >= 23 &&
                        !android.provider.Settings.canDrawOverlays(this)) return;
                janela = (android.view.WindowManager) getSystemService(WINDOW_SERVICE);
                android.widget.TextView texto = new android.widget.TextView(this);
                texto.setText("🔴⏹");
                texto.setTextSize(20);
                texto.setPadding(26, 18, 26, 18);
                texto.setTextColor(0xFFFFFFFF);
                android.graphics.drawable.GradientDrawable fundo =
                    new android.graphics.drawable.GradientDrawable();
                fundo.setShape(android.graphics.drawable.GradientDrawable.OVAL);
                fundo.setColor(0xCCDC2626);
                texto.setBackground(fundo);
                int tipo = Build.VERSION.SDK_INT >= 26
                    ? android.view.WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
                    : android.view.WindowManager.LayoutParams.TYPE_PHONE;
                final android.view.WindowManager.LayoutParams lp =
                    new android.view.WindowManager.LayoutParams(
                        android.view.WindowManager.LayoutParams.WRAP_CONTENT,
                        android.view.WindowManager.LayoutParams.WRAP_CONTENT,
                        tipo,
                        android.view.WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE,
                        android.graphics.PixelFormat.TRANSLUCENT);
                lp.gravity = android.view.Gravity.TOP | android.view.Gravity.END;
                lp.x = 24; lp.y = 140;
                final float[] toque = new float[4];
                final boolean[] arrastou = new boolean[1];
                texto.setOnTouchListener((v, ev) -> {
                    if (ev.getAction() == MotionEvent.ACTION_DOWN) {
                        toque[0] = ev.getRawX(); toque[1] = ev.getRawY();
                        toque[2] = lp.x; toque[3] = lp.y; arrastou[0] = false;
                        return true;
                    }
                    if (ev.getAction() == MotionEvent.ACTION_MOVE) {
                        float dx = ev.getRawX() - toque[0];
                        float dy = ev.getRawY() - toque[1];
                        if (Math.abs(dx) + Math.abs(dy) > 24) arrastou[0] = true;
                        lp.x = Math.max(0, (int) (toque[2] - dx));
                        lp.y = Math.max(0, (int) (toque[3] + dy));
                        try { janela.updateViewLayout(texto, lp); } catch (Exception ignored) {}
                        return true;
                    }
                    if (ev.getAction() == MotionEvent.ACTION_UP && !arrastou[0]) {
                        pararGravacao();
                        return true;
                    }
                    return false;
                });
                bolinha = texto;
                janela.addView(bolinha, lp);
            } catch (Exception ignored) {
                // Sem bolinha, para pela notificacao ou pelo botao no jogo.
            }
        }

        private synchronized void pararGravacao() {
            if (parando) return;
            parando = true;
            boolean salvou = false;
            try {
                if (gravador != null) { gravador.stop(); salvou = true; }
            } catch (Exception ignored) {}
            limpar();
            if (salvou) {
                try {
                    if (videoUri != null && Build.VERSION.SDK_INT >= 29) {
                        android.content.ContentValues valores = new android.content.ContentValues();
                        valores.put(android.provider.MediaStore.Video.Media.IS_PENDING, 0);
                        getContentResolver().update(videoUri, valores, null, null);
                    } else if (videoArquivo != null) {
                        android.media.MediaScannerConnection.scanFile(this,
                            new String[]{videoArquivo.getAbsolutePath()},
                            new String[]{"video/mp4"}, null);
                    }
                } catch (Exception ignored) {}
                gravacaoMensagem = "salvo: Galeria > Filmes > Brasilcraft > " + gravacaoArquivo;
            } else {
                gravacaoMensagem = "parado";
            }
            gravandoTela = false;
            stopForeground(true);
            stopSelf();
        }

        private void limpar() {
            try { if (bolinha != null && janela != null) janela.removeView(bolinha); } catch (Exception ignored) {}
            bolinha = null;
            try { if (telaVirtual != null) telaVirtual.release(); } catch (Exception ignored) {}
            telaVirtual = null;
            try { if (gravador != null) { gravador.reset(); gravador.release(); } } catch (Exception ignored) {}
            gravador = null;
            try { if (projecao != null) projecao.stop(); } catch (Exception ignored) {}
            projecao = null;
        }

        @Override public void onDestroy() {
            if (gravandoTela) pararGravacao();
            super.onDestroy();
        }
    }

    private void pedirGravacaoTela() {
        if (gravandoTela) return;
        // Microfone: pede se ainda nao tiver (a voz dele entra na
        // gravacao). Se negar, grava so a tela, sem travar nada.
        boolean comMic = checkSelfPermission(Manifest.permission.RECORD_AUDIO)
            == PackageManager.PERMISSION_GRANTED;
        if (!comMic && Build.VERSION.SDK_INT >= 23) {
            requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, MIC_PERMISSION_REQUEST);
        }
        if (Build.VERSION.SDK_INT >= 33 &&
                checkSelfPermission("android.permission.POST_NOTIFICATIONS")
                    != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 2002);
        }
        // Bolinha flutuante precisa da permissao de sobrepor; pede
        // uma vez, explicando na tela do Android. Sem ela, para
        // pela notificacao ou pelo botao dentro do jogo.
        if (Build.VERSION.SDK_INT >= 23 &&
                !android.provider.Settings.canDrawOverlays(this)) {
            try {
                Intent sobrepor = new Intent(
                    android.provider.Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                    Uri.parse("package:" + getPackageName()));
                startActivity(sobrepor);
                gravacaoMensagem = "permissao: permite a bolinha por cima dos apps e toca em Gravar de novo";
                return;
            } catch (Exception ignored) {}
        }
        android.media.projection.MediaProjectionManager mpm =
            (android.media.projection.MediaProjectionManager)
                getSystemService(Context.MEDIA_PROJECTION_SERVICE);
        if (mpm == null) { gravacaoMensagem = "erro: este aparelho nao grava tela"; return; }
        gravacaoMensagem = "pedindo permissao de gravar a tela";
        startActivityForResult(mpm.createScreenCaptureIntent(), GRAVACAO_REQUEST);
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode != GRAVACAO_REQUEST) return;
        if (resultCode != RESULT_OK || data == null) {
            gravacaoMensagem = "parado: permissao de gravar negada";
            return;
        }
        boolean comMic = checkSelfPermission(Manifest.permission.RECORD_AUDIO)
            == PackageManager.PERMISSION_GRANTED;
        Intent servico = new Intent(this, GravacaoService.class);
        servico.putExtra("codigo", resultCode);
        servico.putExtra("dados", data);
        servico.putExtra("mic", comMic);
        if (Build.VERSION.SDK_INT >= 26) startForegroundService(servico);
        else startService(servico);
    }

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

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        // Confirmacao da atualizacao automatica: o PackageInstaller
        // avisa aqui e a gente abre a tela de instalar por cima.
        BroadcastReceiver receptorInstalacao = new BroadcastReceiver() {
            @Override
            public void onReceive(Context contexto, Intent intent) {
                // NUNCA fechar calado: qualquer excecao aqui derrubava
                // o app ao tocar Instalar. Todo status vira estado
                // visivel pra barrinha sumir ou mostrar o erro.
                try {
                    int status = intent.getIntExtra(PackageInstaller.EXTRA_STATUS, -1);
                    if (status == PackageInstaller.STATUS_PENDING_USER_ACTION) {
                        Intent confirmar = intent.getParcelableExtra(Intent.EXTRA_INTENT);
                        if (confirmar != null) {
                            confirmar.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                            startActivity(confirmar);
                        } else {
                            atualizacaoEstado = "erro";
                            atualizacaoMotivo = "instalacao";
                        }
                    } else if (status == PackageInstaller.STATUS_SUCCESS) {
                        atualizacaoEstado = "concluida";
                        atualizacaoMotivo = "";
                    } else if (status == PackageInstaller.STATUS_FAILURE_ABORTED) {
                        atualizacaoEstado = "cancelada";
                        atualizacaoMotivo = "";
                    } else if (status != -1) {
                        atualizacaoEstado = "erro";
                        atualizacaoMotivo = "instalacao-" + status;
                        diagUltimoErro = "status-" + status;
                    }
                } catch (Exception e) {
                    atualizacaoEstado = "erro";
                    atualizacaoMotivo = "instalacao";
                    diagUltimoErro = e.getClass().getSimpleName();
                }
            }
        };
        if (Build.VERSION.SDK_INT >= 33) {
            registerReceiver(receptorInstalacao,
                new IntentFilter("com.brasilcraft.app.INSTALAR_ATUALIZACAO"),
                Context.RECEIVER_NOT_EXPORTED);
        } else {
            registerReceiver(receptorInstalacao,
                new IntentFilter("com.brasilcraft.app.INSTALAR_ATUALIZACAO"));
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

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return false;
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

        webView.loadUrl("file:///android_asset/public/index.html");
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
        if (!hasCapture && desejoCaptura && !capturaPausadaToque && webView != null) {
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
