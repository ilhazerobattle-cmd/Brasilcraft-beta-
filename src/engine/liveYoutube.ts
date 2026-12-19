// LIVE DO YOUTUBE DENTRO DO JOGO Brasilcraft (pedido do Gilberto
// 17/12: 'dentro do jogo, nao na tela'): os mobs nascem de verdade
// no mundo, perto do jogador, com o nome da pessoa na cabeca.
// Inscricao = personagem INSCRITO + 2 zumbis com o nome; like =
// 3 esqueletos (o YouTube nao entrega o nome de quem deu like);
// compartilhamento = 4 faraos com o nome de quem compartilhou;
// mensagem no chat = 4 mobs pela palavra escrita (zumbi, esqueleto,
// mumia ou farao) com o nome de quem mandou. Sem presente ('no
// YouTube nao tem presente'), sem mob inventado.
//
// A chave do YouTube NUNCA fica no jogo: quem consulta o YouTube e
// o servidor do Brasilcraft (brasilcraft-servidor.onrender.com), com a
// chave guardada na variavel YOUTUBE_API_KEY do Render. O jogo so
// pergunta os eventos prontos pro servidor, de tempos em tempos.

import { LINK_SERVIDOR } from './serverUrl.ts';

export type TipoEventoLive = 'inscricao' | 'like' | 'chat' | 'compartilhar';

/** Quantidades/tipos que o Gilberto definiu (17/12). Facil de
 * trocar aqui se ele quiser 1 mob por evento depois. */
export const QUANTIDADES_LIVE = {
  inscricao: { quantidade: 2, mob: 'zombie' as const },
  like: { quantidade: 3, mob: 'skeleton' as const },
  compartilhar: { quantidade: 4, mob: 'farao' as const },
  chat: { quantidade: 4 },
};
/** Plaquinha honesta do like: o YouTube nao entrega o nome. */
export const PLACA_LIKE = 'Novo like! ❤️';

export interface EventoLive {
  id: number;
  tipo: TipoEventoLive;
  /** Nome de quem fez, quando o YouTube entrega. Pode vir null. */
  nome: string | null;
  /** Mensagem escrita no chat (evento 'chat'). */
  valor?: number;
  texto?: string;
  em: number;
}

export interface EstadoLiveYoutube {
  configurado: boolean;
  canal: string;
  aoVivo: boolean;
  chatConectado?: boolean;
  tituloLive?: string;
  inscritos: number | null;
  likes: number | null;
  espectadores: number | null;
  eventos: EventoLive[];
  ultimoId: number;
  topSemanal: { nome: string; total: number }[];
  aviso?: string;
}

const CHAVE_LIGADO = 'brasilcraft_live_youtube_ligado';
const CHAVE_CANAL = 'brasilcraft_live_youtube_canal';

export function liveYoutubeLigado(): boolean {
  try { return localStorage.getItem(CHAVE_LIGADO) === '1'; } catch { return false; }
}

export function salvarLiveYoutubeLigado(on: boolean) {
  try { localStorage.setItem(CHAVE_LIGADO, on ? '1' : '0'); } catch { /* sem storage */ }
}

export function canalLiveYoutube(): string {
  try { return localStorage.getItem(CHAVE_CANAL) || '@IIBERTOX'; } catch { return '@IIBERTOX'; }
}

export function salvarCanalLiveYoutube(canal: string) {
  try { localStorage.setItem(CHAVE_CANAL, canal.trim() || '@IIBERTOX'); } catch { /* sem storage */ }
}

/** Pergunta os eventos novos pro servidor do jogo. Leve: o servidor
 * guarda cache e so consulta o YouTube de tempos em tempos. */
export async function buscarEventosLiveYoutube(
  desdeId: number,
  canal: string,
): Promise<EstadoLiveYoutube> {
  const url = `${LINK_SERVIDOR}/api/live-youtube?desde=${desdeId}&canal=${encodeURIComponent(canal)}`;
  const resp = await fetch(url, { cache: 'no-store' });
  if (!resp.ok) throw new Error(`servidor respondeu ${resp.status}`);
  return (await resp.json()) as EstadoLiveYoutube;
}

/** Texto pronto pra espalhar o nome do jogo ao compartilhar. */
export function textoCompartilharLive(linkLive?: string): string {
  const link = linkLive || 'https://www.youtube.com/@IIBERTOX/live';
  return `🔴 TÔ AO VIVO jogando BRASILCRAFT! 🇧🇷🧱\n` +
    `Vem pra live do IIBERTOX: quem se inscreve aparece DENTRO do jogo ` +
    `com 2 zumbis com o nome, like chama 3 esqueletos e escrever ` +
    `zumbi, esqueleto, múmia ou faraó no chat chama 4 mobs! 😱\n` +
    `👉 ${link}\n` +
    `Joga também: ${LINK_SERVIDOR}\n` +
    `#BRASILCRAFT #IIBERTOX #MinecraftBrasil`;
}

/** Compartilha de verdade: menu do celular (Web Share) quando tem;
 * senao copia o texto pronto pra colar onde quiser. */
export async function compartilharLiveBrasilcraft(): Promise<'compartilhou' | 'copiou' | 'cancelou'> {
  const texto = textoCompartilharLive();
  const nav = navigator as Navigator & {
    share?: (dados: { title: string; text: string; url?: string }) => Promise<void>;
  };
  if (typeof nav.share === 'function') {
    try {
      await nav.share({ title: 'BRASILCRAFT ao vivo — IIBERTOX', text: texto });
      return 'compartilhou';
    } catch (err) {
      if ((err as { name?: string })?.name === 'AbortError') return 'cancelou';
      // Cai pra copia abaixo.
    }
  }
  try {
    await navigator.clipboard.writeText(texto);
    return 'copiou';
  } catch {
    return 'cancelou';
  }
}

const NOMES_TESTE = [
  'Maria Gamer', 'JoaozinhoBR', 'Ana Clara', 'PedroCraft', 'Luana Play',
  'Rafael Silva', 'Biazinha', 'Carlos Eduardo', 'Fernanda Lima', 'Thiago BR',
];

export function nomeTesteLive(): string {
  return NOMES_TESTE[Math.floor(Math.random() * NOMES_TESTE.length)];
}

const CHAVE_META_INSCRITOS = 'brasilcraft_live_meta_inscritos';
const CHAVE_META_LIKES = 'brasilcraft_live_meta_likes';

/** Meta de inscritos que o Gilberto digita no painel (salva no
 * aparelho e continua ao reabrir). Padrao 5.000. */
export function metaInscritosLive(): number {
  try {
    const v = Math.floor(Number(localStorage.getItem(CHAVE_META_INSCRITOS)));
    return Number.isFinite(v) && v > 0 ? v : 5000;
  } catch { return 5000; }
}
export function salvarMetaInscritosLive(v: number) {
  try { localStorage.setItem(CHAVE_META_INSCRITOS, String(Math.max(1, Math.floor(v) || 5000))); } catch { /* sem storage */ }
}
/** Meta de likes da live, personalizavel e salva. Padrao 100. */
export function metaLikesLive(): number {
  try {
    const v = Math.floor(Number(localStorage.getItem(CHAVE_META_LIKES)));
    return Number.isFinite(v) && v > 0 ? v : 100;
  } catch { return 100; }
}
export function salvarMetaLikesLive(v: number) {
  try { localStorage.setItem(CHAVE_META_LIKES, String(Math.max(1, Math.floor(v) || 100))); } catch { /* sem storage */ }
}
