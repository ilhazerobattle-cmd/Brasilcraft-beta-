// Atualização automática dentro do jogo (pedido do Gilberto:
// "Bota sistema de atualização automático em vez de sair do jogo e entrar").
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

export const VERSAO_ATUAL_CODIGO = 2026121233;
export const VERSAO_ATUAL_MARCA = 'instala-sem-fechar · 14/12';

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
  'https://brasilcraft-beta.onrender.com/atualizacao.json',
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
  novidades?: string;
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

/** True dentro do APK (ponte nativa presente): so ai o download
 *  comeca SOZINHO em segundo plano. No navegador nao abre link
 *  sozinho - fica o botao manual nas Configuracoes. */
export function temPonteNativaAtualizacao(): boolean {
  const w = window as unknown as { BrasilcraftAndroid?: Record<string, unknown>; BrasilCraftAndroid?: Record<string, unknown> };
  const ponte = w.BrasilcraftAndroid ?? w.BrasilCraftAndroid;
  return !!ponte && ponte.baixarEInstalarApk2 != null;
}

/** Baixa o APK novo e abre a instalação por cima. No APK usa a ponte
 *  nativa (DownloadManager + instalador do Android); no navegador só
 *  abre o link de download. Retorna true se conseguiu começar. */
export function baixarEInstalarAtualizacao(apkUrl: string, versionCodeEsperado = 0): boolean {
  const ponte = ((window as unknown as { BrasilcraftAndroid?: unknown; BrasilCraftAndroid?: unknown })
    .BrasilcraftAndroid ?? (window as unknown as { BrasilCraftAndroid?: unknown }).BrasilCraftAndroid) as Record<string, unknown> | undefined;
  // Método de objeto Java injetado nem sempre tem typeof 'function'
  // (lição do print do diagnóstico do mouse): basta existir.
  if (ponte && ponte.baixarEInstalarApk2 != null) {
    try {
      const reserva = apkUrl === URL_APK_RESERVA ? URL_APK_PADRAO : URL_APK_RESERVA;
      const ok = (ponte.baixarEInstalarApk2 as (u: string, r: string, v: number) => boolean)(
        apkUrl, reserva, versionCodeEsperado);
      if (ok) return true;
    } catch {
      // tenta o método antigo abaixo
    }
  }
  if (ponte && ponte.baixarEInstalarApk != null) {
    try {
      const ok = (ponte.baixarEInstalarApk as (url: string) => boolean)(apkUrl);
      if (ok) return true;
    } catch {
      // cai para o link direto abaixo
    }
  }
  try {
    window.open(apkUrl, '_blank');
    return true;
  } catch {
    return false;
  }
}
