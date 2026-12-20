// Salas (lobby) e nicks do BrasilCraft: criar sala com código, entrar, iniciar e sair,
// e travar um nick por aparelho. Lógica de salas adaptada de "websocket-game-lobby"
// (MIT, © 2022 Scott Doxey, https://github.com/neogeek/websocket-game-lobby).
// Ver THIRD_PARTY_LICENSES.md.
//
// Roda no mesmo servidor HTTP do jogo, no caminho /lobby. As salas ficam em memória;
// os nicks travados ficam em data/nicks.json.

import { randomBytes, randomUUID, scryptSync, timingSafeEqual } from 'crypto';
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
  /** Senha do nick (15/12): só hash scrypt com sal, nunca a senha pura. */
  senhaHash?: string;
  senhaSal?: string;
}

function hashSenha(senha: string, sal: string): string {
  return scryptSync(senha, sal, 64).toString('hex');
}
function senhaConfere(rec: NickRecord, senha: string): boolean {
  if (!rec.senhaHash || !rec.senhaSal || !senha) return false;
  const a = Buffer.from(hashSenha(senha, rec.senhaSal), 'hex');
  const b = Buffer.from(rec.senhaHash, 'hex');
  return a.length === b.length && timingSafeEqual(a, b);
}
function definirSenha(rec: NickRecord, senha: string) {
  rec.senhaSal = randomBytes(16).toString('hex');
  rec.senhaHash = hashSenha(senha, rec.senhaSal);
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
      if (!rec || typeof rec.nick !== 'string') continue;
      if (typeof rec.token !== 'string') rec.token = '';
      nicksByLower.set(rec.nick.toLowerCase(), rec);
      if (rec.token) nicksByToken.set(rec.token, rec);
    }
  } catch {
    // Primeira vez ou arquivo inexistente: começa vazio.
  }
}

function saveNicks() {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(NICK_FILE, JSON.stringify([...nicksByLower.values()], null, 2));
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
/** Anti-hacker (18/12): o servidor do jogo confere aqui se o aparelho
 *  (token) tem nick travado de verdade e se é o dono. Nome digitado
 *  sozinho NÃO prova nada — qualquer um pode digitar IIBERTOX. */
export function verificarAparelho(token: string): { nick: string; owner: boolean } | null {
  const rec = nicksByToken.get((token || '').trim());
  return rec ? { nick: rec.nick, owner: rec.owner } : null;
}

function displayName(token: string, typed: unknown): { name: string; owner: boolean } {
  const rec = nicksByToken.get(token);
  if (rec) return { name: rec.nick, owner: rec.owner };
  return { name: text(typed, 16) || 'Brasuca', owner: false };
}

function handleClaim(ws: WebSocket, msg: Record<string, unknown>) {
  const token = text(msg.token, 80);
  const nick = text(msg.nick, 16);
  const senha = typeof msg.senha === 'string' ? msg.senha.slice(0, 64) : '';
  if (!token) return send(ws, { type: 'claim-error', message: 'Aparelho não identificado.' });
  if (!NICK_RE.test(nick)) {
    return send(ws, { type: 'claim-error', message: 'Use de 3 a 16 letras, números ou _.' });
  }
  const key = nick.toLowerCase();
  const isOwnerNick = key === OWNER_NICK.toLowerCase();
  if (isOwnerNick && !isValidOwnerKey(text(msg.ownerKey, 120))) {
    return send(ws, { type: 'claim-error', message: 'Esse nick é reservado.' });
  }
  const erroSenha = (code: string, message: string) =>
    send(ws, { type: 'claim-error', code, message });
  const claimed = (rec: NickRecord) =>
    send(ws, { type: 'claimed', nick: rec.nick, owner: rec.owner, temSenha: Boolean(rec.senhaHash) });

  const doAparelho = nicksByToken.get(token);
  const doNick = nicksByLower.get(key);

  // Nick já existe no servidor.
  if (doNick) {
    const mesmoAparelho = doNick.token === token;
    if (doNick.senhaHash) {
      // Tem senha: entrar (neste ou em outro aparelho) pede a senha.
      if (!senha) return erroSenha('senha-necessaria', `O nick ${doNick.nick} tem senha. Digita a senha pra entrar.`);
      if (!senhaConfere(doNick, senha)) return erroSenha('senha-errada', 'Senha errada. Tenta de novo ou pede pro dono resetar no Painel do Dono.');
      // Senha certa: este aparelho vira o aparelho do nick.
      if (doAparelho && doAparelho !== doNick) nicksByToken.delete(token);
      if (doNick.token && doNick.token !== token) nicksByToken.delete(doNick.token);
      doNick.token = token;
      nicksByToken.set(token, doNick);
      saveNicks();
      return claimed(doNick);
    }
    // Nick antigo sem senha: migra criando a senha — só no aparelho
    // que já era dele (ou se o dono resetou e soltou o aparelho).
    if (mesmoAparelho || !doNick.token) {
      if (!senha || senha.length < 4) {
        return erroSenha('criar-senha', `Cria uma senha pro nick ${doNick.nick} (mínimo 4 letras/números). É ela que protege tua conta em outro aparelho.`);
      }
      definirSenha(doNick, senha);
      if (doAparelho && doAparelho !== doNick) nicksByToken.delete(token);
      doNick.token = token;
      nicksByToken.set(token, doNick);
      saveNicks();
      return claimed(doNick);
    }
    return erroSenha('nick-em-uso', 'Esse nick já está em uso. Se é teu e tu trocou de aparelho, pede pro dono resetar a senha no Painel do Dono.');
  }

  // Nick novo neste aparelho que já tem outro nick travado.
  if (doAparelho) {
    return send(ws, { type: 'claim-error', message: `Seu nick está travado como ${doAparelho.nick}.` });
  }

  // Criar nick novo: pede pra criar senha (confirmada na tela).
  if (!senha || senha.length < 4) {
    return erroSenha('criar-senha', 'Cria uma senha pro teu nick (mínimo 4 letras/números) e confirma ela. Sem senha qualquer um entra com teu nick em outro aparelho.');
  }
  const record: NickRecord = { nick, token, owner: isOwnerNick };
  definirSenha(record, senha);
  nicksByLower.set(key, record);
  nicksByToken.set(token, record);
  saveNicks();
  return claimed(record);
}

/** Dono reseta a senha de um jogador: apaga a senha e solta o aparelho,
 *  pra pessoa criar senha nova na próxima entrada. Exige OWNER_KEY. */
function handleResetSenha(ws: WebSocket, msg: Record<string, unknown>) {
  if (!isValidOwnerKey(text(msg.ownerKey, 120))) {
    return send(ws, { type: 'claim-error', message: 'Chave do dono errada (ou OWNER_KEY não cadastrada no servidor).' });
  }
  const nick = text(msg.nick, 16);
  const rec = nicksByLower.get(nick.toLowerCase());
  if (!rec) return send(ws, { type: 'claim-error', message: `Nick ${nick} não encontrado no servidor.` });
  if (rec.token) nicksByToken.delete(rec.token);
  rec.token = '';
  delete rec.senhaHash;
  delete rec.senhaSal;
  saveNicks();
  return send(ws, { type: 'reset-ok', nick: rec.nick });
}

function handleMessage(ws: WebSocket, session: Session, msg: Record<string, unknown>) {
  const type = msg.type;

  if (type === 'claim') {
    return handleClaim(ws, msg);
  }

  if (type === 'reset-senha') {
    return handleResetSenha(ws, msg);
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
  const wss = new WebSocketServer({ noServer: true, maxPayload: 64 * 1024 });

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
