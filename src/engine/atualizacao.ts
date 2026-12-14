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

export const VERSAO_ATUAL_CODIGO = 2026121218;
export const VERSAO_ATUAL_MARCA = 'agachado-guardiao-caipira · 14/12';

const URL_VERSAO =
  'https://raw.githubusercontent.com/ilhazerobattle-cmd/Brasilcraft-beta-/main/atualizacao.json';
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
  // Ate 3 tentativas com timeout folgado: o limite antigo de 4 s
  // estourava com a thread ocupada carregando o jogo (Moto G9) e a
  // versao nova nunca aparecia / aparecia muito depois.
  for (let tentativa = 0; tentativa < 3; tentativa++) {
    try {
      const controle = new AbortController();
      const relogio = window.setTimeout(() => controle.abort(), 10000);
      const resp = await fetch(`${URL_VERSAO}?t=${Date.now()}`, {
        cache: 'no-store',
        signal: controle.signal,
      });
      if (!resp.ok) { window.clearTimeout(relogio); throw new Error('http'); }
      const dados = (await resp.json()) as Partial<InfoAtualizacao>;
      window.clearTimeout(relogio);
      const codigo = Number(dados.versionCode);
      if (!Number.isFinite(codigo)) return { tipo: 'sem-internet' };
      if (codigo > VERSAO_ATUAL_CODIGO) {
        return {
          tipo: 'nova',
          info: {
            versionCode: codigo,
            marca: typeof dados.marca === 'string' ? dados.marca : 'nova versão',
            apkUrl:
              typeof dados.apkUrl === 'string' && dados.apkUrl.startsWith('https://')
                ? dados.apkUrl
                : URL_APK_PADRAO,
            novidades: typeof dados.novidades === 'string' ? dados.novidades : undefined,
          },
        };
      }
      return { tipo: 'atualizado' };
    } catch {
      if (tentativa < 2) await new Promise((r) => window.setTimeout(r, 1200));
    }
  }
  return { tipo: 'sem-internet' };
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
