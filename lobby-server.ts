// Salas (lobby) do BrasilCraft: criar sala com código, entrar, ver quem está na sala,
// iniciar e sair. Lógica adaptada de "websocket-game-lobby" (MIT, © 2022 Scott Doxey,
// https://github.com/neogeek/websocket-game-lobby). Ver THIRD_PARTY_LICENSES.md.
//
// Roda no mesmo servidor HTTP do jogo, no caminho /lobby. Tudo fica em memória:
// as salas somem quando o servidor reinicia.

import { randomUUID } from 'crypto';
import { WebSocket, WebSocketServer } from 'ws';

const MAX_PLAYERS = 8;
const MAX_NAME = 16;
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

interface LobbyPlayer {
  playerId: string;
  name: string;
  avatar: string;
}

interface LobbyGame {
  gameId: string;
  gameCode: string;
  hostId: string;
  players: LobbyPlayer[];
  started: boolean;
  ended: boolean;
}

interface Session {
  gameId?: string;
  playerId?: string;
}

const games = new Map<string, LobbyGame>();
const sessions = new Map<WebSocket, Session>();

function makeCode(): string {
  for (let attempt = 0; attempt < 100; attempt++) {
    let code = '';
    for (let i = 0; i < 5; i++) code += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
    if (![...games.values()].some((g) => g.gameCode === code && !g.ended)) return code;
  }
  return randomUUID().slice(0, 5).toUpperCase();
}

function cleanName(raw: unknown): string {
  const name = typeof raw === 'string' ? raw.trim().slice(0, MAX_NAME) : '';
  return name || 'Brasuca';
}

function cleanAvatar(raw: unknown): string {
  return typeof raw === 'string' ? raw.slice(0, 60) : '';
}

function send(ws: WebSocket, payload: Record<string, unknown>) {
  if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(payload));
}

function publicGame(game: LobbyGame) {
  return {
    gameId: game.gameId,
    gameCode: game.gameCode,
    hostId: game.hostId,
    started: game.started,
    ended: game.ended,
    players: game.players,
  };
}

/** Manda o estado atual da sala para todos que estão nela. */
function broadcast(game: LobbyGame) {
  for (const [ws, session] of sessions) {
    if (session.gameId === game.gameId) {
      send(ws, { type: 'update', game: publicGame(game), you: session.playerId });
    }
  }
}

/** Tira o jogador da sala. Se o host saiu, passa a vez para o próximo; sala vazia é apagada. */
function removePlayer(session: Session) {
  const game = session.gameId ? games.get(session.gameId) : undefined;
  if (!game || !session.playerId) return;
  game.players = game.players.filter((p) => p.playerId !== session.playerId);
  if (game.players.length === 0) {
    games.delete(game.gameId);
  } else {
    if (game.hostId === session.playerId) game.hostId = game.players[0].playerId;
    broadcast(game);
  }
  session.gameId = undefined;
  session.playerId = undefined;
}

function handleMessage(ws: WebSocket, session: Session, msg: Record<string, unknown>) {
  const type = msg.type;

  if (type === 'create') {
    removePlayer(session);
    const playerId = randomUUID();
    const game: LobbyGame = {
      gameId: randomUUID(),
      gameCode: makeCode(),
      hostId: playerId,
      players: [{ playerId, name: cleanName(msg.name), avatar: cleanAvatar(msg.avatar) }],
      started: false,
      ended: false,
    };
    games.set(game.gameId, game);
    session.gameId = game.gameId;
    session.playerId = playerId;
    broadcast(game);
    return;
  }

  if (type === 'join') {
    const code = typeof msg.gameCode === 'string' ? msg.gameCode.trim().toUpperCase() : '';
    const game = [...games.values()].find((g) => g.gameCode === code && !g.ended);
    if (!game) return send(ws, { type: 'error', message: 'Sala não encontrada.' });
    if (game.started) return send(ws, { type: 'error', message: 'Essa sala já começou.' });
    if (game.players.length >= MAX_PLAYERS) return send(ws, { type: 'error', message: 'Sala cheia.' });

    removePlayer(session);
    const playerId = randomUUID();
    game.players.push({ playerId, name: cleanName(msg.name), avatar: cleanAvatar(msg.avatar) });
    session.gameId = game.gameId;
    session.playerId = playerId;
    broadcast(game);
    return;
  }

  const game = session.gameId ? games.get(session.gameId) : undefined;
  if (!game) return send(ws, { type: 'error', message: 'Você não está em uma sala.' });

  if (type === 'start') {
    if (game.hostId !== session.playerId) return send(ws, { type: 'error', message: 'Só o criador da sala inicia.' });
    game.started = true;
    broadcast(game);
    return;
  }

  if (type === 'leave') {
    removePlayer(session);
    return;
  }

  if (type === 'end') {
    if (game.hostId !== session.playerId) return send(ws, { type: 'error', message: 'Só o criador da sala encerra.' });
    game.ended = true;
    broadcast(game);
    games.delete(game.gameId);
    return;
  }
}

/** Cria o servidor de salas. O servidor HTTP do jogo roteia o caminho /lobby para cá. */
export function createLobbyServer(): WebSocketServer {
  const wss = new WebSocketServer({ noServer: true });

  wss.on('connection', (ws) => {
    const session: Session = {};
    sessions.set(ws, session);

    ws.on('message', (raw) => {
      let msg: Record<string, unknown>;
      try {
        msg = JSON.parse(raw.toString());
      } catch {
        return;
      }
      if (!msg || typeof msg !== 'object') return;
      handleMessage(ws, session, msg);
    });

    ws.on('close', () => {
      removePlayer(session);
      sessions.delete(ws);
    });
  });

  return wss;
}
