// Identidade do aparelho e nick travado. O servidor é quem manda: este cache só
// evita pedir de novo e mostra o nick certo ao abrir o jogo.

const TOKEN_KEY = 'brasilcraft.device.v1';
const NICK_KEY = 'brasilcraft.nick.v1';

export interface LockedNick {
  nick: string;
  owner: boolean;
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
    return { nick: parsed.nick, owner: Boolean(parsed.owner) };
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
