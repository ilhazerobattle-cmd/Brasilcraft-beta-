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
// versionCode/marca. O workflow publica o APK na release "atualizacao".

export const VERSAO_ATUAL_CODIGO = 2026121146;
export const VERSAO_ATUAL_MARCA = 'escudo-flecha · 12/12';

const URL_VERSAO =
  'https://raw.githubusercontent.com/ilhazerobattle-cmd/Brasilcraft-beta-/main/atualizacao.json';
export const URL_APK_PADRAO =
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
  try {
    // Cache-buster: o raw do GitHub guarda cache de alguns minutos.
    const resp = await fetch(`${URL_VERSAO}?t=${Date.now()}`, {
      cache: 'no-store',
    });
    if (!resp.ok) return { tipo: 'sem-internet' };
    const dados = (await resp.json()) as Partial<InfoAtualizacao>;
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
    return { tipo: 'sem-internet' };
  }
}

/** Baixa o APK novo e abre a instalação por cima. No APK usa a ponte
 *  nativa (DownloadManager + instalador do Android); no navegador só
 *  abre o link de download. Retorna true se conseguiu começar. */
export function baixarEInstalarAtualizacao(apkUrl: string): boolean {
  const ponte = (window as unknown as { BrasilcraftAndroid?: unknown })
    .BrasilcraftAndroid as Record<string, unknown> | undefined;
  // Método de objeto Java injetado nem sempre tem typeof 'function'
  // (lição do print do diagnóstico do mouse): basta existir.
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
