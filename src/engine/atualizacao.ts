// Atualizacao AUTOMATICA igual Fortaleza Royale (pedido do
// Gilberto 29/12: "Bota atualizacao automatico igual do Fortaleza
// Royale" - supera o manual de 15/12). Ao abrir, o app confere a
// versao hospedada, baixa o CONTEUDO novo (o jogo web) sozinho e
// carrega sem fechar e sem pontinho/botao. Offline abre a ultima
// versao baixada (ou a que veio no APK). O mundo salvo fica: o
// endereco carregado e sempre o mesmo, so o conteudo troca por
// baixo (ponte nativa intercepta). Limite honesto: o APK nativo
// (icone/permissoes/codigo Android) nao se troca sozinho - isso
// so muda instalando APK novo por cima, raro.
//
// Como funciona: o jogo lê o arquivo atualizacao.json do repositório
// (pela internet) e compara o versionCode de lá com o desta versão.
// Se o de lá for maior, mostra o aviso "Nova versão disponível" com o
// botão Atualizar agora, que baixa o APK da release e abre a instalação
// por cima (o mundo salvo fica). O Android ainda pede um toque para
// confirmar a instalação — isso nenhum app pula.
//
// REGRA DE CADA RELEASE (documentado também no README do pacote):
// subir o versionCode no build.gradle, trocar a marca do lobby E
// atualizar o atualizacao.json na raiz do repositório com o mesmo
// versionCode/marca. O APK baixa do artefato do GitHub Actions pelo
// nightly.link (zip com o app-debug.apk dentro; a ponte nativa
// extrai e instala dentro do jogo). A release fixa "atualizacao"
// NÃO existe (o passo do workflow nunca entrou no GitHub e o link
// dava 404 — bug relatado pelo Gilberto); não voltar para ela.

export const VERSAO_ATUAL_CODIGO = 2026121327;
export const VERSAO_ATUAL_MARCA = 'atualizacao-automatica · 29/12';

// Codigo REAL instalado, lido do Android pela ponte. Na quebrar-de-vez
// a constante ficou 2026121231 com o APK/json em 2026121232: o jogo
// oferecia atualizar pra MESMA versao ja instalada, em loop, e ao
// tocar Instalar o Android substituia o pacote e fechava o app.
// Vale o MAIOR entre a constante e o instalado: nunca oferece a
// mesma versao (nem uma mais velha) de novo.
export function codigoInstalado(): number {
  try {
    const w = window as unknown as { BrasilcraftAndroid?: Record<string, unknown>; BrasilCraftAndroid?: Record<string, unknown> };
    const ponte = w.BrasilcraftAndroid ?? w.BrasilCraftAndroid;
    if (ponte && ponte.getVersionCodeAtual != null) {
      const n = Number((ponte.getVersionCodeAtual as () => number)());
      if (Number.isFinite(n) && n > 0) return Math.max(VERSAO_ATUAL_CODIGO, n);
    }
  } catch { /* navegador sem ponte: vale a constante */ }
  return VERSAO_ATUAL_CODIGO;
}

// O jogo confere a versao nova SOZINHO, primeiro no servidor do
// Gilberto e depois no repositorio. Vale a maior versao que
// responder (o servidor pode estar acordando ou um deploy atras).
const URLS_VERSAO = [
  'https://brasilcraft-servidor.onrender.com/atualizacao.json',
  'https://raw.githubusercontent.com/ilhazerobattle-cmd/Brasilcraft-beta-/main/atualizacao.json',
];
// Artefato do Actions pelo nightly.link (zip com o APK dentro; a
// ponte extrai). Ele so fica pronto minutos DEPOIS do push que
// anuncia a versao no atualizacao.json - por isso a ponte nativa
// tenta de novo sozinha (estado "preparando") em vez de dar erro 0%,
// e confere o versionCode baixado pra nao instalar a versao anterior.
export const URL_APK_PADRAO =
  'https://nightly.link/ilhazerobattle-cmd/Brasilcraft-beta-/workflows/build-apk.yml/main/BrasilCraft-APK.zip';
export const URL_APK_RESERVA =
  'https://github.com/ilhazerobattle-cmd/Brasilcraft-beta-/releases/download/atualizacao/app-debug.apk';

export interface InfoAtualizacao {
  versionCode: number;
  marca: string;
  apkUrl: string;
  conteudoUrl?: string;
  novidades?: string;
}

export const URL_CONTEUDO_PADRAO =
  'https://nightly.link/ilhazerobattle-cmd/Brasilcraft-beta-/workflows/build-apk.yml/main/BrasilCraft-Conteudo.zip';

/** Pede pra ponte nativa baixar o conteudo novo e recarregar o
 *  jogo sozinha (uma vez por sessao e por versao: sem loop). */
export function aplicarAtualizacaoAutomatica(info: InfoAtualizacao): boolean {
  try {
    const chave = `bc-auto-atualizou-${info.versionCode}`;
    if (sessionStorage.getItem(chave)) return false;
    const w = window as unknown as { BrasilcraftAndroid?: Record<string, unknown>; BrasilCraftAndroid?: Record<string, unknown> };
    const ponte = w.BrasilcraftAndroid ?? w.BrasilCraftAndroid;
    if (ponte && ponte.atualizarConteudoAgora != null) {
      sessionStorage.setItem(chave, '1');
      (ponte.atualizarConteudoAgora as (u: string, c: number) => void)(
        info.conteudoUrl || URL_CONTEUDO_PADRAO, info.versionCode);
      return true;
    }
  } catch { /* navegador comum: sem ponte, segue na versao atual */ }
  return false;
}

export type EstadoAtualizacao =
  | { tipo: 'verificando' }
  | { tipo: 'atualizado' }
  | { tipo: 'nova'; info: InfoAtualizacao }
  | { tipo: 'sem-internet' };

/** Confere a última versão publicada. Sem internet não trava nada:
 *  devolve 'sem-internet' e o jogo segue normal, sem aviso. */
export async function verificarAtualizacao(): Promise<EstadoAtualizacao> {
  // Modo offline de verdade: sem internet, nem tenta esperar rede —
  // o jogo abre e joga direto no mundo salvo.
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return { tipo: 'sem-internet' };
  }
  let respondeu = false;
  let melhor: InfoAtualizacao | null = null;
  for (const url of URLS_VERSAO) {
    try {
      const controle = new AbortController();
      // Servidor do Gilberto primeiro, com espera curta (Render free
      // dorme parado; se demorar, o repositorio responde e na
      // proxima conferencia de 60 s o servidor ja acordou).
      const relogio = window.setTimeout(() => controle.abort(), 7000);
      const resp = await fetch(`${url}?t=${Date.now()}`, {
        cache: 'no-store',
        signal: controle.signal,
      });
      window.clearTimeout(relogio);
      if (!resp.ok) continue;
      const dados = (await resp.json()) as Partial<InfoAtualizacao>;
      const codigo = Number(dados.versionCode);
      if (!Number.isFinite(codigo)) continue;
      respondeu = true;
      if (codigo > codigoInstalado() && (!melhor || codigo > melhor.versionCode)) {
        melhor = {
          versionCode: codigo,
          marca: typeof dados.marca === 'string' ? dados.marca : 'nova versão',
          apkUrl:
            typeof dados.apkUrl === 'string' && dados.apkUrl.startsWith('https://')
              ? dados.apkUrl
              : URL_APK_PADRAO,
          conteudoUrl:
            typeof dados.conteudoUrl === 'string' && dados.conteudoUrl.startsWith('https://')
              ? dados.conteudoUrl
              : URL_CONTEUDO_PADRAO,
          novidades: typeof dados.novidades === 'string' ? dados.novidades : undefined,
        };
      }
    } catch {
      // tenta a proxima fonte; sem internet nas duas, sem aviso
    }
  }
  if (melhor) return { tipo: 'nova', info: melhor };
  return respondeu ? { tipo: 'atualizado' } : { tipo: 'sem-internet' };
}

/** Atualizacao SO MANUAL (reforcado 20/12, Play Protect marcou o
 *  app): o jogo NUNCA baixa nem instala sozinho e nao pede a
 *  permissao de instalar apps. Quando ELE aperta o botao, abre o
 *  download no navegador; ele instala por cima pelos Downloads,
 *  sem desinstalar (o mundo fica). */
export function baixarEInstalarAtualizacao(apkUrl: string, _versionCodeEsperado = 0): boolean {
  // BUG vc320: window.open dentro do WebView do APK nao fazia NADA
  // (sem onCreateWindow) - apertava Atualizar e nao acontecia nada.
  // Agora a ponte nativa abre o navegador de verdade; no navegador
  // comum, link <a> clicado (window.open pode ser bloqueado).
  try {
    const w = window as unknown as { BrasilcraftAndroid?: Record<string, unknown>; BrasilCraftAndroid?: Record<string, unknown> };
    const ponte = w.BrasilcraftAndroid ?? w.BrasilCraftAndroid;
    if (ponte && ponte.abrirUrlExterna != null) {
      (ponte.abrirUrlExterna as (u: string) => void)(apkUrl);
      return true;
    }
    const a = document.createElement('a');
    a.href = apkUrl; a.target = '_blank'; a.rel = 'noopener';
    document.body.appendChild(a); a.click(); a.remove();
    return true;
  } catch {
    try { window.location.href = apkUrl; return true; } catch { return false; }
  }
}
