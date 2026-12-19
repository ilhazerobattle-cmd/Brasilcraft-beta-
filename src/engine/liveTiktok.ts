// LIVE INTERATIVA DO TIKTOK DENTRO DO BRASILCRAFT — SÓ PRO DONO
// (pedido do Gilberto 19/12: "meu jogo que conecta na Live do
// TikTok com sistema de ganhar presente, live interativa, só para
// mim, só para dono").
//
// Como funciona, sem fingir nada:
// - O TikTok NÃO tem API oficial pública pra isso. Quem lê a live
//   é um servidor separado (pasta servidor-tiktok/ deste repo,
//   biblioteca não-oficial tiktok-live-connector), conectando só
//   pelo nick público @iibertox, SEM senha. Risco de ban baixo,
//   não zero — o Gilberto já sabe e aceitou no app separado.
// - O jogo (só no aparelho do dono autenticado IIBERTOX) abre um
//   EventSource no servidor e recebe presente/curtida/comentário/
//   compartilhamento/republicar, nascendo mob de verdade no mundo
//   com o nome de quem mandou.
// - Jogador comum não vê painel, não conecta, nada muda pra ele.
// - Sem o servidor no ar, o painel avisa e só o botão TESTAR
//   funciona (evento de mentirinha pra conferir os mobs).

export type TipoEventoTiktok =
  | 'presente' | 'curtida' | 'comentario' | 'compartilhamento' | 'republicar';

export interface EventoTiktok {
  tipo: TipoEventoTiktok;
  nome: string;
  quantidade: number;
  presente?: string;
  texto?: string;
}

export interface ConfigLiveTiktok {
  ligado: boolean;
  /** Endereço do servidor de eventos (Render), sem barra no fim. */
  servidor: string;
  /** Mobs por evento (ajustável pelo dono, 0 desliga o evento). */
  qtdPresente: number;
  qtdCurtida: number;
  /** Quantas curtidas juntam pra disparar uma vez. */
  curtidasPorDisparo: number;
  qtdComentario: number;
  qtdCompartilhar: number;
}

export const NICK_TIKTOK_DONO = 'iibertox';
export const SERVIDOR_TIKTOK_PADRAO = 'https://live-tiktok-eventos.onrender.com';

const CHAVE = 'brasilcraft_live_tiktok_dono_v1';

export const CONFIG_TIKTOK_PADRAO: ConfigLiveTiktok = {
  ligado: false,
  servidor: SERVIDOR_TIKTOK_PADRAO,
  qtdPresente: 3,
  qtdCurtida: 2,
  curtidasPorDisparo: 10,
  qtdComentario: 1,
  qtdCompartilhar: 4,
};

export function carregarConfigTiktok(): ConfigLiveTiktok {
  try {
    const cru = localStorage.getItem(CHAVE);
    if (!cru) return { ...CONFIG_TIKTOK_PADRAO };
    return { ...CONFIG_TIKTOK_PADRAO, ...(JSON.parse(cru) as Partial<ConfigLiveTiktok>) };
  } catch {
    return { ...CONFIG_TIKTOK_PADRAO };
  }
}

export function salvarConfigTiktok(cfg: ConfigLiveTiktok) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(cfg));
  } catch {
    // sem localStorage: vale só nesta sessão
  }
}
