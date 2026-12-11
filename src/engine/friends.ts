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

// ---------------------------------------------------------------------------
// Pedidos de amizade (botão ADICIONAR do lobby, só para amizade).
//   • Enviar pedido: cria um pedido pendente para o jogador com esse nome.
//   • Aceitar pedido: quem recebeu aceita e os dois viram amigos.
//   • Recusar pedido: o pedido some, sem virar amizade.
// Os pedidos ficam no localStorage DESTE aparelho — num servidor online,
// o pedido de verdade precisa ir para o servidor.
// ---------------------------------------------------------------------------

export type FriendRequestStatus = 'pendente' | 'aceito' | 'recusado';

export interface FriendRequest {
  id: string;
  /** Quem enviou o pedido. */
  de: string;
  /** Para quem o pedido foi enviado. */
  para: string;
  status: FriendRequestStatus;
  criadoEm: number;
}

const REQUESTS_KEY = 'brasilcraft.friendRequests.v1';

export function loadFriendRequests(): FriendRequest[] {
  try {
    const raw = localStorage.getItem(REQUESTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (r): r is FriendRequest =>
        r && typeof r.id === 'string' && typeof r.de === 'string' && typeof r.para === 'string',
    );
  } catch {
    return [];
  }
}

export function saveFriendRequests(list: FriendRequest[]) {
  try {
    localStorage.setItem(REQUESTS_KEY, JSON.stringify(list));
  } catch {
    // Armazenamento indisponível: a lista vale só enquanto a tela estiver aberta.
  }
}

export function enviarPedidoAmizade(de: string, para: string): { ok: boolean; erro?: string } {
  const from = de.trim();
  const to = para.trim();
  if (!to) return { ok: false, erro: 'Digite o nome do jogador.' };
  if (to.toLowerCase() === from.toLowerCase()) {
    return { ok: false, erro: 'Esse é o seu próprio nome.' };
  }
  if (loadFriends().some((f) => f.toLowerCase() === to.toLowerCase())) {
    return { ok: false, erro: `"${to}" já é seu amigo.` };
  }
  const requests = loadFriendRequests();
  if (
    requests.some(
      (r) =>
        r.status === 'pendente' &&
        ((r.de.toLowerCase() === from.toLowerCase() && r.para.toLowerCase() === to.toLowerCase()) ||
          (r.de.toLowerCase() === to.toLowerCase() && r.para.toLowerCase() === from.toLowerCase())),
    )
  ) {
    return { ok: false, erro: 'Já tem um pedido pendente entre vocês.' };
  }
  requests.push({
    id: `ped-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    de: from,
    para: to,
    status: 'pendente',
    criadoEm: Date.now(),
  });
  saveFriendRequests(requests);
  return { ok: true };
}

/** Pedidos pendentes que chegaram PARA este jogador (ele aceita ou recusa). */
export function listarPedidosRecebidos(playerName: string): FriendRequest[] {
  const me = playerName.trim().toLowerCase();
  return loadFriendRequests().filter(
    (r) => r.status === 'pendente' && r.para.toLowerCase() === me,
  );
}

/** Pedidos pendentes que este jogador enviou (esperando o outro aceitar). */
export function listarPedidosEnviados(playerName: string): FriendRequest[] {
  const me = playerName.trim().toLowerCase();
  return loadFriendRequests().filter(
    (r) => r.status === 'pendente' && r.de.toLowerCase() === me,
  );
}

export function aceitarPedidoAmizade(id: string, playerName: string): boolean {
  const requests = loadFriendRequests();
  const req = requests.find((r) => r.id === id);
  if (!req || req.status !== 'pendente') return false;
  if (req.para.toLowerCase() !== playerName.trim().toLowerCase()) return false;
  req.status = 'aceito';
  saveFriendRequests(requests);
  const friends = loadFriends();
  if (!friends.some((f) => f.toLowerCase() === req.de.toLowerCase())) {
    saveFriends([...friends, req.de]);
  }
  return true;
}

export function recusarPedidoAmizade(id: string, playerName: string): boolean {
  const requests = loadFriendRequests();
  const req = requests.find((r) => r.id === id);
  if (!req || req.status !== 'pendente') return false;
  if (req.para.toLowerCase() !== playerName.trim().toLowerCase()) return false;
  req.status = 'recusado';
  saveFriendRequests(requests);
  return true;
}

export function cancelarPedidoAmizade(id: string, playerName: string): boolean {
  const before = loadFriendRequests();
  const next = before.filter(
    (r) =>
      !(
        r.id === id &&
        r.status === 'pendente' &&
        r.de.toLowerCase() === playerName.trim().toLowerCase()
      ),
  );
  if (next.length === before.length) return false;
  saveFriendRequests(next);
  return true;
}

