// Lista de amigos salva por nome, no próprio aparelho (não precisa de conta nem de servidor).

const STORAGE_KEY = 'brasilcraft.friends.v1';
export const MAX_FRIENDS = 30;
export const MAX_FRIEND_NAME = 16;

export function loadFriends(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((n): n is string => typeof n === 'string').slice(0, MAX_FRIENDS);
  } catch {
    return [];
  }
}

export function saveFriends(list: string[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, MAX_FRIENDS)));
  } catch {
    // Armazenamento indisponível: a lista vale só enquanto a tela estiver aberta.
  }
}
