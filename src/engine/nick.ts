// Identidade do aparelho e nick travado.
//
// O servidor continua sendo quem registra o nick para todo mundo, mas a
// trava NÃO depende mais dele: sem conexão (servidor fora do ar), o nick
// trava neste aparelho na hora — com a senha guardada só como hash, nunca
// pura — e fica marcado como pendente para sincronizar quando o servidor
// voltar. Se o servidor recusar depois, o aparelho NÃO destrava sozinho:
// guarda o aviso (syncErro) para mostrar na tela do nick.

const TOKEN_KEY = 'brasilcraft.device.v1';
const NICK_KEY = 'brasilcraft.nick.v1';

export interface LockedNick {
  nick: string;
  owner: boolean;
  /** Travado sem servidor: ainda falta registrar no servidor. */
  pendenteSync?: boolean;
  /** Hash da senha/chave do dono (nunca a senha pura). */
  senhaHash?: string;
  /** Nick já tem senha criada (entrar em outro aparelho pede a senha). */
  temSenha?: boolean;
  /** Aviso do servidor quando a sincronização foi recusada. */
  syncErro?: string;
}

export function getDeviceToken(): string {
  try {
    const saved = localStorage.getItem(TOKEN_KEY);
    if (saved) return saved;
    const fresh = crypto.randomUUID();
    localStorage.setItem(TOKEN_KEY, fresh);
    return fresh;
  } catch {
    // Sem armazenamento: um identificador temporário nesta sessão.
    return `temp-${Math.random().toString(36).slice(2)}`;
  }
}

export function loadLockedNick(): LockedNick | null {
  try {
    const raw = localStorage.getItem(NICK_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (typeof parsed?.nick !== 'string') return null;
    return {
      nick: parsed.nick,
      owner: Boolean(parsed.owner),
      pendenteSync: Boolean(parsed.pendenteSync) || undefined,
      senhaHash: typeof parsed.senhaHash === 'string' ? parsed.senhaHash : undefined,
      temSenha: Boolean(parsed.temSenha) || undefined,
      syncErro: typeof parsed.syncErro === 'string' ? parsed.syncErro : undefined,
    };
  } catch {
    return null;
  }
}

export function saveLockedNick(value: LockedNick) {
  try {
    localStorage.setItem(NICK_KEY, JSON.stringify(value));
  } catch {
    // ignore: o servidor continua travando pelo aparelho
  }
}

/**
 * Hash da senha com sal do aparelho (SHA-256 quando o WebView oferece;
 * senão um hash iterado simples). A senha pura nunca é salva.
 */
export async function hashSenhaNick(senha: string): Promise<string> {
  const texto = `brasilcraft-nick:${getDeviceToken()}:${senha}`;
  try {
    if (crypto?.subtle?.digest) {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texto));
      return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
    }
  } catch {
    // cai para o hash simples abaixo
  }
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let rodada = 0; rodada < 64; rodada++) {
    for (let i = 0; i < texto.length; i++) {
      h1 = Math.imul(h1 ^ texto.charCodeAt(i), 0x01000193) >>> 0;
      h2 = Math.imul(h2 + h1 + i, 0x85ebca6b) >>> 0;
    }
  }
  return `simples-${h1.toString(16).padStart(8, '0')}${h2.toString(16).padStart(8, '0')}`;
}

/** Erro de conexão (servidor fora do ar), e não recusa do servidor. */
export function ehErroDeConexaoNick(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err ?? '');
  return /sem conexão|não respondeu|não foi possível conectar/i.test(msg);
}
