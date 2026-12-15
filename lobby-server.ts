// Salas (lobby) e nicks do BrasilCraft: criar sala com código, entrar, iniciar e sair,
// e travar um nick por aparelho. Lógica de salas adaptada de "websocket-game-lobby"
// (MIT, © 2022 Scott Doxey, https://github.com/neogeek/websocket-game-lobby).
// Ver THIRD_PARTY_LICENSES.md.
//
// Roda no mesmo servidor HTTP do jogo, no caminho /lobby. As salas ficam em memória;
// os nicks travados ficam em data/nicks.json.

import { randomUUID, timingSafeEqual } from 'crypto';
import fs from 'fs';
import path from 'path';
import { WebSocket, WebSocketServer } from 'ws';

const MAX_PLAYERS = 8;
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const NICK_RE = /^[\p{L}\p{N}_]{3,16}$/u;

/** Nick reservado ao dono do jogo. Só é travado com a chave OWNER_KEY (variável de ambiente do servidor). */
export const OWNER_NICK = 'IIBERTOX';
function getOwnerKey(): string {
  return (process.env.OWNER_KEY || '').trim();
}
function isValidOwnerKey(provided: string): boolean {
  const expected = getOwnerKey();
  if (!expected || !provided) return false;
  const a = Buffer.from(provided, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  return a.length === b.length && timingSafeEqual(a, b);
}

const DATA_DIR = path.join(process.cwd(), 'data');
const NICK_FILE = path.join(DATA_DIR, 'nicks.json');

interface NickRecord {
  nick: string;
  token: string;
  owner: boolean;
}

interface LobbyPlayer {
  playerId: string;
  name: string;
  owner: boolean;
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

// Registro de nicks: por nick (sem diferenciar maiúsculas) e por aparelho (token).
const nicksByLower = new Map<string, NickRecord>();
const nicksByToken = new Map<string, NickRecord>();

function loadNicks() {
  try {
    const raw = JSON.parse(fs.readFileSync(NICK_FILE, 'utf-8'));
    if (!Array.isArray(raw)) return;
    for (const rec of raw as NickRecord[]) {
      if (!rec || typeof rec.nick !== 'string' || typeof rec.token !== 'string') continue;
      nicksByLower.set(rec.nick.toLowerCase(), rec);
      nicksByToken.set(rec.token, rec);
    }
  } catch {
    // Primeira vez ou arquivo inexistente: começa vazio.
  }
}

function saveNicks() {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(NICK_FILE, JSON.stringify([...nicksByToken.values()], null, 2));
  } catch (err) {
    console.error('Não foi possível salvar nicks.json:', err);
  }
}

loadNicks();

function makeCode(): string {
  for (let attempt = 0; attempt < 100; attempt++) {
    let code = '';
    for (let i = 0; i < 5; i++) code += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
    if (![...games.values()].some((g) => g.gameCode === code && !g.ended)) return code;
  }
  return randomUUID().slice(0, 5).toUpperCase();
}

function text(raw: unknown, max: number): string {
  return typeof raw === 'string' ? raw.trim().slice(0, max) : '';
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

/** Nome que aparece na sala: o nick travado do aparelho, ou o nome digitado se não houver. */
function displayName(token: string, typed: unknown): { name: string; owner: boolean } {
  const rec = nicksByToken.get(token);
  if (rec) return { name: rec.nick, owner: rec.owner };
  return { name: text(typed, 16) || 'Brasuca', owner: false };
}

function handleClaim(ws: WebSocket, msg: Record<string, unknown>) {
  const token = text(msg.token, 80);
  const nick = text(msg.nick, 16);
  if (!token) return send(ws, { type: 'claim-error', message: 'Aparelho não identificado.' });

  const existing = nicksByToken.get(token);
  if (existing) {
    if (existing.nick.toLowerCase() === nick.toLowerCase()) {
      return send(ws, { type: 'claimed', nick: existing.nick, owner: existing.owner });
    }
    return send(ws, { type: 'claim-error', message: `Seu nick está travado como ${existing.nick}.` });
  }

  if (!NICK_RE.test(nick)) {
    return send(ws, { type: 'claim-error', message: 'Use de 3 a 16 letras, números ou _.' });
  }

  const key = nick.toLowerCase();
  if (nicksByLower.has(key)) {
    return send(ws, { type: 'claim-error', message: 'Esse nick já está em uso.' });
  }

  const isOwnerNick = key === OWNER_NICK.toLowerCase();
  if (isOwnerNick && !isValidOwnerKey(text(msg.ownerKey, 120))) {
    return send(ws, { type: 'claim-error', message: 'Esse nick é reservado.' });
  }

  const record: NickRecord = { nick, token, owner: isOwnerNick };
  nicksByLower.set(key, record);
  nicksByToken.set(token, record);
  saveNicks();
  send(ws, { type: 'claimed', nick, owner: isOwnerNick });
}

function handleMessage(ws: WebSocket, session: Session, msg: Record<string, unknown>) {
  const type = msg.type;

  if (type === 'claim') {
    return handleClaim(ws, msg);
  }

  if (type === 'create') {
    removePlayer(session);
    const playerId = randomUUID();
    const token = text(msg.token, 80);
    const me = displayName(token, msg.name);
    const game: LobbyGame = {
      gameId: randomUUID(),
      gameCode: makeCode(),
      hostId: playerId,
      players: [{ playerId, name: me.name, owner: me.owner }],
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
    const code = text(msg.gameCode, 5).toUpperCase();
    const game = [...games.values()].find((g) => g.gameCode === code && !g.ended);
    if (!game) return send(ws, { type: 'error', message: 'Sala não encontrada.' });
    if (game.started) return send(ws, { type: 'error', message: 'Essa sala já começou.' });
    if (game.players.length >= MAX_PLAYERS) return send(ws, { type: 'error', message: 'Sala cheia.' });

    removePlayer(session);
    const playerId = randomUUID();
    const me = displayName(text(msg.token, 80), msg.name);
    game.players.push({ playerId, name: me.name, owner: me.owner });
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
