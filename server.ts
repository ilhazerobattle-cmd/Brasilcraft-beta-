import express from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';
import { createLobbyServer, verificarAparelho } from './lobby-server.ts';
import {
  type BlockEdit,
  type ChatMessage,
  type ClientMessage,
  type PlayerState,
  type ServerMessage,
  SKIN_PRESETS,
  VEHICLE_CATALOG,
  type VehicleState,
  type WeatherKind,
} from './src/shared/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const app = express();
app.use(express.json({ limit: '64kb' }));
// Protecao (20/12): cabecalhos de seguranca e nada de vazar stack.
app.disable('x-powered-by');
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'no-referrer');
  next();
});

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, players: players.size, vehicles: vehicles.size, edits: blockEdits.size });
});

const server = http.createServer(app);
// Um único tratador de upgrade: o ws não aceita dois servidores no mesmo HTTP sem caminho próprio.
const wss = new WebSocketServer({ noServer: true, maxPayload: 64 * 1024 });
const lobbyWss = createLobbyServer();
server.on('upgrade', (req, socket, head) => {
  const pathname = new URL(req.url || '/', 'http://localhost').pathname;
  if (pathname === '/ws') {
    wss.handleUpgrade(req, socket, head, (ws) => wss.emit('connection', ws, req));
  } else if (pathname === '/lobby') {
    lobbyWss.handleUpgrade(req, socket, head, (ws) => lobbyWss.emit('connection', ws, req));
  } else {
    socket.destroy();
  }
});

const players = new Map<string, PlayerState>();
const sockets = new Map<string, WebSocket>();
// Salas online (pedido do Gilberto): mundo aberto, Bed Wars e One
// Block sao salas separadas no MESMO servidor - jogador real de uma
// sala nao ve nem recebe bloco/chat da outra.
type ModoSala = 'mundo' | 'bedwars' | 'oneblock';
const editsPorSala: Record<ModoSala, Map<string, BlockEdit>> = {
  mundo: new Map(), bedwars: new Map(), oneblock: new Map(),
};
const blockEdits = editsPorSala.mundo;
let camasBedWars = [true, true, true, true];
let eliminadosBedWars = new Set<string>();
let vencedorBedWars: { nome: string; time: number } | null = null;
let quebradosOneBlock = 0;
// Evento do dono + ouro pendente (15/12): /evento e /darouro viajam
// pelo chat com sinal especial (§EVENTO§/§OURO§). O servidor guarda o
// evento ativo (quem entra depois fica sabendo) e o ouro de quem está
// offline (recebe ao entrar). Só aceita sinal do nick IIBERTOX.
let eventoAtivoServidor: string | null = null;
const OURO_FILE = path.join(process.cwd(), 'data', 'ouro-pendente.json');
const ouroPendente = new Map<string, number>();
try {
  const raw = JSON.parse(fs.readFileSync(OURO_FILE, 'utf-8'));
  if (raw && typeof raw === 'object') {
    for (const [k, v] of Object.entries(raw)) {
      const n = Math.floor(Number(v));
      if (n > 0) ouroPendente.set(k.toLowerCase(), n);
    }
  }
} catch { /* primeira vez: começa vazio */ }
function salvarOuroPendente() {
  try {
    fs.mkdirSync(path.dirname(OURO_FILE), { recursive: true });
    fs.writeFileSync(OURO_FILE, JSON.stringify(Object.fromEntries(ouroPendente)));
  } catch (err) {
    console.error('Não foi possível salvar ouro-pendente.json:', err);
  }
}
function jogadoresDaSala(modo: ModoSala) {
  return Array.from(players.values()).filter((pl) => (pl.modo || 'mundo') === modo);
}
function estadoServidor(modo: 'bedwars' | 'oneblock', meuId: string) {
  const eu = players.get(meuId);
  return {
    modo,
    meuTime: eu?.timeBedWars ?? 0,
    camas: [...camasBedWars],
    quebradosOneBlock,
    jogadores: jogadoresDaSala(modo).map((pl) => ({
      id: pl.id, name: pl.name, time: pl.timeBedWars ?? -1,
    })),
    eliminados: Array.from(eliminadosBedWars),
    vencedor: vencedorBedWars,
  };
}
function broadcastSala(modo: ModoSala, msg: ServerMessage, excludePlayerId?: string) {
  const payload = JSON.stringify(msg);
  for (const pl of jogadoresDaSala(modo)) {
    if (pl.id === excludePlayerId) continue;
    const sock = sockets.get(pl.id);
    if (sock && sock.readyState === WebSocket.OPEN) sock.send(payload);
  }
}
function broadcastEstado(modo: 'bedwars' | 'oneblock') {
  for (const pl of jogadoresDaSala(modo)) {
    const sock = sockets.get(pl.id);
    if (sock) sendTo(sock, { type: 'servidor:estado', estado: estadoServidor(modo, pl.id) });
  }
}
const vehicles = new Map<string, VehicleState>();
// Addons/textura do mundo aberto (addon-oceano · 15/12): quem entra
// primeiro com o mundo vazio define a config; quem entra depois recebe
// a mesma no init e joga com os mesmos sistemas/textura. Sala vazia
// reseta, pra próximo dono do mundo definir de novo. Bed Wars/One
// Block não usam isto.
let mundoConfig: { addons: string[]; textura: string } = { addons: [], textura: 'padrao' };
// Semente do mundo aberto (16/12): quem entra primeiro com a sala
// vazia define (igual addons/textura); quem entra depois recebe a
// mesma no init e gera o mesmo mundo, nascendo no bioma dela.
// Sala vazia reseta pra padrao historica BRASIL2026.
let mundoSeed = 'BRASIL2026';
function sanitizarMundoSeed(seed: unknown): string {
  if (typeof seed !== 'string') return 'BRASIL2026';
  const limpa = seed.trim().toUpperCase().slice(0, 24).replace(/[^A-Z0-9\-]/g, '');
  return limpa || 'BRASIL2026';
}
const ADDONS_CONHECIDOS = new Set(['sobrevivencia-oceano']);
function sanitizarMundoConfig(addons: unknown, textura: unknown) {
  const lista = Array.isArray(addons)
    ? [...new Set(addons.filter((a): a is string => typeof a === 'string' && ADDONS_CONHECIDOS.has(a)))]
    : [];
  return { addons: lista, textura: textura === 'oceano' ? 'oceano' : 'padrao' };
}
let currentWeather: WeatherKind = 'sol';
// Chuva RARA no online (pedido do Gilberto: "não deixa a chuva
// aparecendo direto no mundo"). Antes o ciclo era sol->chuva->
// tempestade->sol->chuva a cada 85s: chovia 60% do tempo. Agora:
// sol longo de 8-14 min, só 20% de chance de chuva curta de
// 60-100s depois, tempestade raríssima. Começa sempre com sol.
function agendarClima() {
  const esperaSol = (480 + Math.random() * 360) * 1000;
  setTimeout(() => {
    if (Math.random() >= 0.2) { agendarClima(); return; }
    currentWeather = Math.random() < 0.15 ? 'tempestade' : 'chuva';
    broadcast({ type: 'weather:updated', weather: currentWeather });
    setTimeout(() => {
      currentWeather = 'sol';
      broadcast({ type: 'weather:updated', weather: currentWeather });
      agendarClima();
    }, (60 + Math.random() * 40) * 1000);
  }, esperaSol);
}
const chatHistory: ChatMessage[] = [
  {
    id: 'sys-welcome',
    senderId: 'system',
    senderName: 'BrasilCraft',
    text: 'Bem-vindo ao BrasilCraft! Explore a Vila, Praia, Amazônia, Sertão e Serra. Use E perto de barcos e lanchas para navegar!',
    timestamp: Date.now(),
    system: true,
  },
];

function seedStarterVehicles() {
  const starters: VehicleState[] = [
    {
      id: 'veh-lancha-praia',
      type: 'lancha',
      x: 75,
      y: 14.1,
      z: 7,
      yaw: Math.PI * 0.5,
      pitch: 0,
      roll: 0,
      speed: 0,
      color: '#0ea5e9',
      driverId: null,
    },
    {
      id: 'veh-navio-praia',
      type: 'navio_explorador',
      x: 79,
      y: 14.1,
      z: -3,
      yaw: Math.PI * 0.45,
      pitch: 0,
      roll: 0,
      speed: 0,
      color: '#92400e',
      driverId: null,
    },
    {
      id: 'veh-lancha-amazonia',
      type: 'lancha',
      x: 18,
      y: 14.1,
      z: -65,
      yaw: Math.PI * 0.5,
      pitch: 0,
      roll: 0,
      speed: 0,
      color: '#eab308',
      driverId: null,
    },
  ];
  for (const v of starters) {
    vehicles.set(v.id, v);
  }
}

seedStarterVehicles();

function makeId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

function sendTo(ws: WebSocket, msg: ServerMessage) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(msg));
  }
}

function broadcast(msg: ServerMessage, excludePlayerId?: string) {
  const payload = JSON.stringify(msg);
  for (const [pid, sock] of sockets.entries()) {
    if (pid === excludePlayerId) continue;
    if (sock.readyState === WebSocket.OPEN) {
      sock.send(payload);
    }
  }
}

function pushChat(msg: ChatMessage, modo: ModoSala = 'mundo') {
  if (modo === 'mundo') {
    chatHistory.push(msg);
    if (chatHistory.length > 60) chatHistory.shift();
  }
  broadcastSala(modo, { type: 'chat:message', message: msg });
}

wss.on('connection', (ws) => {
  const playerId = makeId('pl');
  let joined = false;
  (ws as any).__vivo = true;
  ws.on('pong', () => { (ws as any).__vivo = true; });

  // Anti-flood (20/12): pacote gigante ou enxurrada derruba so a
  // conexao abusiva; jogo normal manda movimento bem abaixo disto.
  let janelaInicio = Date.now();
  let mensagensNaJanela = 0;
  ws.on('message', (raw) => {
    const agora = Date.now();
    if (agora - janelaInicio > 10000) { janelaInicio = agora; mensagensNaJanela = 0; }
    if (++mensagensNaJanela > 900 || String(raw).length > 65536) {
      try { ws.terminate(); } catch { /* ja caiu */ }
      return;
    }
    let msg: ClientMessage;
    try {
      msg = JSON.parse(String(raw)) as ClientMessage;
    } catch {
      return;
    }

    if (msg.type === 'join') {
      if (joined) return; // join repetido na mesma conexão não duplica
      // Anti-hacker (18/12): dono de verdade é quem o SERVIDOR
      // reconhece pelo token do aparelho com nick travado — digitar
      // IIBERTOX não dá poder nenhum. Quem tenta entrar com o nick
      // do dono sem ser ele entra com nome comum, sem painel/comando.
      const aparelho = verificarAparelho(typeof msg.token === 'string' ? msg.token : '');
      const souDonoServidor = Boolean(aparelho?.owner);
      let cleanName = (msg.name || 'Brasileiro').trim().slice(0, 18) || 'Brasileiro';
      if (cleanName.toLowerCase() === 'iibertox' && !souDonoServidor) {
        cleanName = `Brasuca${Math.floor(100 + Math.random() * 900)}`;
      }
      // Nick travado manda: aparelho com nick registrado entra com ele.
      if (aparelho && aparelho.nick.toLowerCase() !== cleanName.toLowerCase()) {
        cleanName = aparelho.nick;
      }
      const modoSala: ModoSala = msg.modo === 'bedwars' || msg.modo === 'oneblock' ? msg.modo : 'mundo';
      // Mesmo nick já conectado (reconexão com a conexão antiga ainda
      // aberta no celular): derruba a antiga na hora, para o nick
      // aparecer UMA vez só e quem saiu não ficar como fantasma.
      for (const [outroId, outro] of players.entries()) {
        if (outroId !== playerId && (outro.modo || 'mundo') === modoSala && outro.name.trim().toLowerCase() === cleanName.toLowerCase()) {
          const sockAntigo = sockets.get(outroId);
          sockets.delete(outroId);
          players.delete(outroId);
          broadcast({ type: 'player:left', playerId: outroId });
          try { sockAntigo?.terminate(); } catch { /* já caiu */ }
        }
      }
      // Bed Wars: vaga de time livre (0 verde, 1 vermelho, 2 azul,
      // 3 amarelo); sala vazia = partida nova (camas de volta,
      // pontes da partida anterior somem). One Block: ilha
      // compartilhada, contagem de quebrados e da sala toda.
      let timeBedWars = -1;
      if (modoSala === 'bedwars') {
        if (jogadoresDaSala('bedwars').length === 0) {
          camasBedWars = [true, true, true, true];
          eliminadosBedWars = new Set();
          vencedorBedWars = null;
          editsPorSala.bedwars.clear();
        }
        const ocupados = new Set(jogadoresDaSala('bedwars').map((pl) => pl.timeBedWars));
        for (let t = 0; t < 4; t++) if (!ocupados.has(t)) { timeBedWars = t; break; }
      }
      // Mundo aberto vazio: a config de addons/textura de quem entra
      // primeiro vira a config do mundo pra todo mundo.
      if (modoSala === 'mundo' && jogadoresDaSala('mundo').length === 0) {
        mundoConfig = sanitizarMundoConfig(msg.mundoAddons, msg.mundoTextura);
        mundoSeed = sanitizarMundoSeed(msg.mundoSeed);
      }
      const skin = msg.skin || SKIN_PRESETS[0];
      const spawnOffset = (players.size % 5) * 2.2;
      const newPlayer: PlayerState = {
        id: playerId,
        name: cleanName,
        x: 2 + spawnOffset,
        y: 21,
        z: 2 + spawnOffset,
        yaw: 0,
        pitch: 0,
        skin,
        vehicleId: null,
        walking: false,
        swimming: false,
        heldBlock: 0,
        offhandItem: 0,
        armor: { helmet: 0, chestplate: 0, leggings: 0, boots: 0 },
        voiceActive: false,
        speaking: false,
        modo: modoSala,
        timeBedWars,
        owner: souDonoServidor,
      };
      players.set(playerId, newPlayer);
      sockets.set(playerId, ws);
      joined = true;

      sendTo(ws, {
        type: 'init',
        playerId,
        worldSeed: modoSala === 'mundo' ? mundoSeed : 'BRASIL2026',
        players: jogadoresDaSala(modoSala),
        vehicles: modoSala === 'mundo' ? Array.from(vehicles.values()) : [],
        blockEdits: Array.from(editsPorSala[modoSala].values()),
        servidor: modoSala === 'mundo' ? undefined : estadoServidor(modoSala, playerId),
        mundoConfig: modoSala === 'mundo' ? mundoConfig : undefined,
        chat: chatHistory,
        serverTimeOffset: Date.now(),
        weather: currentWeather,
      });

      broadcastSala(modoSala, { type: 'player:joined', player: newPlayer }, playerId);
      // Evento ativo + ouro pendente: quem entra fica sabendo/recebe.
      if (eventoAtivoServidor) {
        sendTo(ws, { type: 'chat:message', message: { id: makeId('chat'), senderId: 'system', senderName: 'Servidor', text: eventoAtivoServidor, timestamp: Date.now(), system: true } });
      }
      const ouroDele = ouroPendente.get(cleanName.toLowerCase()) || 0;
      if (ouroDele > 0) {
        ouroPendente.delete(cleanName.toLowerCase());
        salvarOuroPendente();
        sendTo(ws, { type: 'chat:message', message: { id: makeId('chat'), senderId: 'system', senderName: 'Servidor', text: `§OURO§${cleanName}§${ouroDele}§IIBERTOX`, timestamp: Date.now(), system: true } });
      }
      if (modoSala !== 'mundo') broadcastEstado(modoSala);
      pushChat({
        id: makeId('chat'),
        senderId: 'system',
        senderName: 'Servidor',
        text: modoSala === 'bedwars' ? `${cleanName} entrou na partida Bed Wars online!` : modoSala === 'oneblock' ? `${cleanName} entrou na ilha One Block online!` : `${cleanName} entrou no mundo aberto.`,
        timestamp: Date.now(),
        system: true,
      }, modoSala);
      return;
    }

    if (!joined) return;
    const player = players.get(playerId);
    if (!player) return;

    if (msg.type === 'player:move') {
      // Anti-trapaça óbvia: posição tem que ser número finito e não
      // pode pular centenas de blocos num envio só (teleporte hack).
      // Dono autenticado e respawn/veículo têm folga; pulo absurdo é
      // ignorado e o jogador continua onde estava pros outros.
      const nx = Number(msg.x), ny = Number(msg.y), nz = Number(msg.z);
      if (![nx, ny, nz].every(Number.isFinite) || Math.abs(nx) > 200000 || Math.abs(nz) > 200000 || ny < -80 || ny > 400) return;
      const salto = Math.hypot(nx - player.x, nz - player.z);
      const agoraMove = Date.now();
      const dtMove = Math.max(1, agoraMove - ((player as any).__ultimoMove || agoraMove));
      (player as any).__ultimoMove = agoraMove;
      if (!player.owner && salto > 60 && salto / (dtMove / 1000) > 120) return;
      player.x = nx;
      player.y = ny;
      player.z = nz;
      player.yaw = msg.yaw;
      player.pitch = msg.pitch;
      player.walking = msg.walking;
      player.swimming = msg.swimming;
      player.heldBlock = msg.heldBlock;
      player.offhandItem = msg.offhandItem || 0;
      if (msg.armor) player.armor = msg.armor;
      player.espectador = Boolean(msg.espectador) && Boolean(player.owner);
      broadcastSala(player.modo || 'mundo', { type: 'player:moved', player }, playerId);
      return;
    }

    if (msg.type === 'item:drop') {
      if (!Number.isFinite(msg.count) || msg.count < 1 || msg.count > 64) return;
      broadcastSala(player.modo || 'mundo',
        {
          type: 'item:dropped',
          item: {
            id: msg.id,
            itemId: msg.itemId,
            count: msg.count,
            x: msg.x,
            y: msg.y,
            z: msg.z,
            vx: msg.vx,
            vy: msg.vy,
            vz: msg.vz,
          },
          actorId: playerId,
        },
        playerId,
      );
      return;
    }

    if (msg.type === 'item:pickup') {
      broadcastSala(player.modo || 'mundo', { type: 'item:picked', id: msg.id, actorId: playerId }, playerId);
      return;
    }

    if (msg.type === 'voice:status') {
      player.voiceActive = Boolean(msg.active);
      player.speaking = Boolean(msg.speaking);
      broadcastSala(player.modo || 'mundo', { type: 'voice:status', playerId, active: player.voiceActive, speaking: player.speaking }, playerId);
      return;
    }

    if (msg.type === 'voice:signal') {
      const targetSock = sockets.get(msg.targetId);
      if (targetSock) {
        sendTo(targetSock, { type: 'voice:signal', fromId: playerId, signal: msg.signal });
      }
      return;
    }

    if (msg.type === 'weather:set') {
      if (msg.weather === 'sol' || msg.weather === 'chuva' || msg.weather === 'tempestade') {
        currentWeather = msg.weather;
        broadcast({ type: 'weather:updated', weather: currentWeather });
      }
      return;
    }

    if (msg.type === 'player:skin') {
      const nomePedido = (msg.name || player.name).trim().slice(0, 18) || player.name;
      // Anti-hacker: trocar o nome no meio do jogo não vira dono.
      player.name = nomePedido.toLowerCase() === 'iibertox' && !player.owner ? player.name : nomePedido;
      player.skin = msg.skin;
      broadcastSala(player.modo || 'mundo', { type: 'player:moved', player });
      return;
    }

    if (msg.type === 'block:set') {
      const bx = Math.floor(msg.x);
      const by = Math.floor(msg.y);
      const bz = Math.floor(msg.z);
      if (by < 1 || by > 62) return;
      // Anti-trapaça: bloco só perto do jogador (alcance Minecraft)
      // e id dentro da faixa do jogo. Dono autenticado tem folga.
      if (!Number.isInteger(msg.blockId) || msg.blockId < 0 || msg.blockId > 400) return;
      if (!player.owner && Math.hypot(bx - player.x, by - player.y, bz - player.z) > 12) return;
      const key = `${bx},${by},${bz}`;
      const edit: BlockEdit = { x: bx, y: by, z: bz, blockId: msg.blockId };
      const editsSala = editsPorSala[player.modo || 'mundo'];
      editsSala.set(key, edit);
      if (editsSala.size > 100000) {
        const firstKey = editsSala.keys().next().value;
        if (firstKey) editsSala.delete(firstKey);
      }
      broadcastSala(player.modo || 'mundo', { type: 'block:updated', edit, actorId: playerId });
      return;
    }

    if (msg.type === 'vehicle:spawn') {
      const meta = VEHICLE_CATALOG[msg.vehicleType];
      if (!meta) return;
      // Keep max 28 vehicles in open world
      if (vehicles.size >= 28) {
        for (const [vid, veh] of vehicles.entries()) {
          if (!veh.driverId && !vid.startsWith('veh-')) {
            vehicles.delete(vid);
            break;
          }
        }
      }
      const veh: VehicleState = {
        id: makeId('v'),
        type: msg.vehicleType,
        x: msg.x,
        y: msg.y,
        z: msg.z,
        yaw: msg.yaw,
        pitch: 0,
        roll: 0,
        speed: 0,
        color: msg.color || meta.defaultColor,
        driverId: null,
      };
      vehicles.set(veh.id, veh);
      broadcast({ type: 'vehicle:spawned', vehicle: veh });
      return;
    }

    if (msg.type === 'vehicle:enter') {
      const veh = vehicles.get(msg.vehicleId);
      if (!veh || (veh.driverId && veh.driverId !== playerId)) return;
      // Exit previous vehicle if any
      if (player.vehicleId && player.vehicleId !== veh.id) {
        const prev = vehicles.get(player.vehicleId);
        if (prev && prev.driverId === playerId) {
          prev.driverId = null;
          prev.speed = 0;
          broadcast({ type: 'vehicle:updated', vehicle: prev });
        }
      }
      veh.driverId = playerId;
      player.vehicleId = veh.id;
      broadcast({ type: 'vehicle:updated', vehicle: veh });
      broadcast({ type: 'player:moved', player });
      return;
    }

    if (msg.type === 'vehicle:exit') {
      const veh = vehicles.get(msg.vehicleId);
      if (veh && veh.driverId === playerId) {
        veh.driverId = null;
        veh.speed = 0;
        veh.pitch = 0;
        veh.roll = 0;
        broadcast({ type: 'vehicle:updated', vehicle: veh });
      }
      player.vehicleId = null;
      player.x = msg.x;
      player.y = msg.y;
      player.z = msg.z;
      broadcast({ type: 'player:moved', player });
      return;
    }

    if (msg.type === 'vehicle:update') {
      const veh = vehicles.get(msg.vehicleId);
      if (!veh || veh.driverId !== playerId) return;
      veh.x = msg.x;
      veh.y = msg.y;
      veh.z = msg.z;
      veh.yaw = msg.yaw;
      veh.pitch = msg.pitch;
      veh.roll = msg.roll;
      veh.speed = msg.speed;
      player.x = msg.x;
      player.y = msg.y + 0.6;
      player.z = msg.z;
      player.yaw = msg.yaw;
      broadcast({ type: 'vehicle:updated', vehicle: veh }, playerId);
      return;
    }

    if (msg.type === 'servidor:cama' && player.modo === 'bedwars') {
      const t = Math.floor(msg.time);
      if (t >= 0 && t < 4 && camasBedWars[t] && t !== player.timeBedWars) {
        camasBedWars[t] = false;
        broadcastEstado('bedwars');
        pushChat({
          id: makeId('chat'), senderId: 'system', senderName: 'Bed Wars',
          text: `💥 ${player.name} quebrou a cama do time ${['Verde', 'Vermelho', 'Azul', 'Amarelo'][t]}!`,
          timestamp: Date.now(), system: true,
        }, 'bedwars');
      }
      return;
    }
    if (msg.type === 'servidor:oneblock' && player.modo === 'oneblock') {
      quebradosOneBlock++;
      broadcastEstado('oneblock');
      return;
    }
    if (msg.type === 'servidor:bola-gelo') {
      // Bola de gelo voando: repassa o visual pra mesma sala.
      const tetoB = (v: number | undefined, max: number) => Math.max(-max, Math.min(max, Number(v) || 0));
      for (const [pid, pl] of players) {
        if (pid === playerId || (pl.modo || 'mundo') !== (player.modo || 'mundo')) continue;
        const sock = sockets.get(pid);
        if (sock) sendTo(sock, {
          type: 'servidor:bola-gelo',
          x: tetoB(msg.x, 100000), y: tetoB(msg.y, 1000), z: tetoB(msg.z, 100000),
          vx: tetoB(msg.vx, 30), vy: tetoB(msg.vy, 30), vz: tetoB(msg.vz, 30),
        });
      }
      return;
    }
    if (msg.type === 'servidor:dano') {
      // PvP igual Minecraft em qualquer sala (mundo, Bed Wars, One
      // Block), so entre jogadores da MESMA sala, com tetos.
      // Bola de gelo (tipo 'gelo') acerta de longe: alcance maior,
      // dano pequeno (teto 3).
      const alvo = players.get(msg.alvoId);
      const sockAlvo = sockets.get(msg.alvoId);
      const ehGelo = msg.tipo === 'gelo';
      if (alvo && (alvo.modo || 'mundo') === (player.modo || 'mundo') && sockAlvo
        && Math.hypot(alvo.x - player.x, alvo.y - player.y, alvo.z - player.z) <= (ehGelo ? 42 : 8)) {
        const teto = (v: number | undefined, max: number) => Math.max(-max, Math.min(max, Number(v) || 0));
        sendTo(sockAlvo, {
          type: 'servidor:dano', deId: playerId, deNome: player.name,
          dano: Math.max(0, Math.min(ehGelo ? 3 : 12, msg.dano || 0)),
          kx: teto(msg.kx, 8), kz: teto(msg.kz, 8), ky: teto(msg.ky, 6),
          deX: teto(msg.deX, 100000), deZ: teto(msg.deZ, 100000),
        });
      }
      return;
    }
    if (msg.type === 'servidor:eliminado' && player.modo === 'bedwars') {
      eliminadosBedWars.add(playerId);
      const vivos = jogadoresDaSala('bedwars').filter((pl) => !eliminadosBedWars.has(pl.id));
      if (vivos.length === 1 && eliminadosBedWars.size > 0) {
        vencedorBedWars = { nome: vivos[0].name, time: vivos[0].timeBedWars ?? -1 };
        pushChat({
          id: makeId('chat'), senderId: 'system', senderName: 'Bed Wars',
          text: `👑🎉 ${vivos[0].name} VENCEU a partida Bed Wars!`,
          timestamp: Date.now(), system: true,
        }, 'bedwars');
      }
      broadcastEstado('bedwars');
      return;
    }
    if (msg.type === 'servidor:nova-partida' && player.modo === 'bedwars'
      && (player.owner || vencedorBedWars || eliminadosBedWars.has(playerId))) {
      // Partida nova limpa pra sala toda: camas de volta, ninguem
      // eliminado, pontes da partida anterior somem.
      camasBedWars = [true, true, true, true];
      eliminadosBedWars = new Set();
      vencedorBedWars = null;
      editsPorSala.bedwars.clear();
      broadcastEstado('bedwars');
      pushChat({
        id: makeId('chat'), senderId: 'system', senderName: 'Bed Wars',
        text: `🛏️⚔️ ${player.name} comecou uma partida nova de Bed Wars!`,
        timestamp: Date.now(), system: true,
      }, 'bedwars');
      return;
    }
    if (msg.type === 'chat:send') {
      const text = (msg.text || '').trim().slice(0, 180);
      if (!text) return;
      // Sinais do dono: evento ativo e ouro pendente de quem está offline.
      if (player.owner) {
        if (text.startsWith('§EVENTO§criar§')) eventoAtivoServidor = text;
        else if (text.startsWith('§EVENTO§encerrar§') || text.startsWith('§EVENTO§cancelar§')) eventoAtivoServidor = null;
        else if (text.startsWith('§OURO§')) {
          const partes = text.slice('§OURO§'.length).split('§');
          const alvo = (partes[0] || '').trim();
          const qtd = Math.floor(Number(partes[1]));
          const alvoOnline = [...players.values()].some(
            (pl) => pl.name.toLowerCase() === alvo.toLowerCase(),
          );
          if (alvo && qtd >= 1 && qtd <= 100000 && !alvoOnline) {
            ouroPendente.set(alvo.toLowerCase(), (ouroPendente.get(alvo.toLowerCase()) || 0) + qtd);
            salvarOuroPendente();
          }
        }
      }
      pushChat({
        id: makeId('chat'),
        senderId: playerId,
        senderName: player.name,
        text,
        timestamp: Date.now(),
      }, player.modo || 'mundo');
    }
  });

  ws.on('close', () => {
    if (!joined) return;
    const player = players.get(playerId);
    sockets.delete(playerId);
    players.delete(playerId);
    if (player?.vehicleId) {
      const veh = vehicles.get(player.vehicleId);
      if (veh && veh.driverId === playerId) {
        veh.driverId = null;
        veh.speed = 0;
        broadcast({ type: 'vehicle:updated', vehicle: veh });
      }
    }
    broadcastSala(player?.modo || 'mundo', { type: 'player:left', playerId });
    // Mundo aberto esvaziou: config de addons/textura reseta pro
    // próximo que entrar definir a dele.
    if ((player?.modo || 'mundo') === 'mundo' && jogadoresDaSala('mundo').length === 0) {
      mundoConfig = { addons: [], textura: 'padrao' };
    }
    if (player && player.modo && player.modo !== 'mundo') broadcastEstado(player.modo);
    if (player) {
      pushChat({
        id: makeId('chat'),
        senderId: 'system',
        senderName: 'Servidor',
        text: `${player.name} saiu do mundo.`,
        timestamp: Date.now(),
        system: true,
      }, player.modo || 'mundo');
    }
  });
});

// ------------------------------------------------------------------
// LIVE DO YOUTUBE (pedido do Gilberto, 17/12): o servidor consulta
// a YouTube Data API com a chave guardada SOMENTE na variavel
// YOUTUBE_API_KEY do Render (nunca no codigo, no chat ou no jogo) e
// entrega os eventos prontos pro Brasilcraft em /api/live-youtube:
// inscricao (contador subiu; nome quando o chat entrega novo
// membro), like (contador subiu; o YouTube nao entrega o nome de
// quem deu like) e mensagem do chat ao vivo com nome + texto
// (a palavra escrita chama o mob no jogo). No YouTube nao tem
// presente: so inscricao, like, compartilhamento e chat.
// Sem a chave, responde configurado:false com o passo que falta e
// o jogo continua funcionando com os botoes de teste.
// ------------------------------------------------------------------
type EventoLiveServidor = {
  id: number; tipo: 'inscricao' | 'like' | 'chat';
  nome: string | null; valor?: number; texto?: string; em: number;
};
const liveYt = {
  canalHandle: '',
  canalId: process.env.YOUTUBE_CHANNEL_ID || '',
  inscritos: null as number | null,
  likes: null as number | null,
  espectadores: null as number | null,
  aoVivo: false,
  tituloLive: '',
  videoId: '',
  chatId: '',
  chatPageToken: '',
  eventos: [] as EventoLiveServidor[],
  proximoId: 1,
  topSemanal: new Map<string, number>(),
  ultimaConsulta: 0,
  ultimaBuscaLive: 0,
  consultando: false,
  erro: '',
};
function empurrarEventoLive(tipo: EventoLiveServidor['tipo'], nome: string | null, valor?: number, texto?: string) {
  liveYt.eventos.push({ id: liveYt.proximoId++, tipo, nome, valor, texto, em: Date.now() });
  if (liveYt.eventos.length > 120) liveYt.eventos.splice(0, liveYt.eventos.length - 120);
  if (nome && tipo === 'chat') {
    // TOP SEMANAL = quem mais participa no chat da live.
    liveYt.topSemanal.set(nome, (liveYt.topSemanal.get(nome) || 0) + 1);
  }
}
async function ytGet(caminho: string, params: Record<string, string>): Promise<any> {
  const chave = process.env.YOUTUBE_API_KEY || '';
  const qs = new URLSearchParams({ ...params, key: chave });
  const resp = await fetch(`https://www.googleapis.com/youtube/v3/${caminho}?${qs}`);
  if (!resp.ok) throw new Error(`YouTube respondeu ${resp.status}`);
  return resp.json();
}
async function consultarLiveYoutube(canalPedido: string) {
  const chave = process.env.YOUTUBE_API_KEY || '';
  if (!chave || liveYt.consultando) return;
  const agora = Date.now();
  // Cache leve: no maximo 1 consulta a cada 15s, seja quantos
  // jogadores perguntarem (segura a cota da API e o Render free).
  if (agora - liveYt.ultimaConsulta < 15000 && canalPedido === liveYt.canalHandle) return;
  liveYt.consultando = true;
  liveYt.ultimaConsulta = agora;
  try {
    const handle = (canalPedido || process.env.YOUTUBE_CHANNEL_HANDLE || '@IIBERTOX').trim();
    if (handle !== liveYt.canalHandle) {
      liveYt.canalHandle = handle;
      if (!process.env.YOUTUBE_CHANNEL_ID) liveYt.canalId = '';
      liveYt.inscritos = null; liveYt.likes = null; liveYt.aoVivo = false;
      liveYt.videoId = ''; liveYt.chatId = ''; liveYt.chatPageToken = '';
      liveYt.ultimaBuscaLive = 0;
    }
    if (!liveYt.canalId) {
      const dados = await ytGet('channels', { part: 'id,statistics', forHandle: handle.replace(/^@/, '') });
      const canal = dados?.items?.[0];
      if (!canal) { liveYt.erro = `Canal ${handle} nao encontrado no YouTube.`; return; }
      liveYt.canalId = canal.id;
      const subs = Number(canal.statistics?.subscriberCount);
      if (Number.isFinite(subs)) liveYt.inscritos = subs;
    } else {
      const dados = await ytGet('channels', { part: 'statistics', id: liveYt.canalId });
      const subs = Number(dados?.items?.[0]?.statistics?.subscriberCount);
      if (Number.isFinite(subs)) {
        if (liveYt.inscritos !== null && subs > liveYt.inscritos) {
          // Inscricao nova: o YouTube nao entrega o nome na hora;
          // o jogo mostra o contador subindo e chama o Inscrito.
          for (let i = 0; i < Math.min(5, subs - liveYt.inscritos); i++) {
            empurrarEventoLive('inscricao', null);
          }
        }
        liveYt.inscritos = subs;
      }
    }
    // Procurar a live ativa no maximo 1x por minuto (search e caro).
    if (agora - liveYt.ultimaBuscaLive > 60000) {
      liveYt.ultimaBuscaLive = agora;
      const busca = await ytGet('search', {
        part: 'id,snippet', channelId: liveYt.canalId,
        eventType: 'live', type: 'video', maxResults: '1',
      });
      const item = busca?.items?.[0];
      const videoId = item?.id?.videoId || '';
      if (videoId !== liveYt.videoId) {
        liveYt.videoId = videoId;
        liveYt.chatId = ''; liveYt.chatPageToken = ''; liveYt.likes = null;
      }
      liveYt.aoVivo = Boolean(videoId);
      liveYt.tituloLive = item?.snippet?.title || '';
      if (!videoId) { liveYt.espectadores = null; }
    }
    if (liveYt.videoId) {
      const dados = await ytGet('videos', {
        part: 'statistics,liveStreamingDetails', id: liveYt.videoId,
      });
      const video = dados?.items?.[0];
      const likes = Number(video?.statistics?.likeCount);
      if (Number.isFinite(likes)) {
        if (liveYt.likes !== null && likes > liveYt.likes) {
          for (let i = 0; i < Math.min(5, likes - liveYt.likes); i++) {
            empurrarEventoLive('like', null);
          }
        }
        liveYt.likes = likes;
      }
      const esp = Number(video?.liveStreamingDetails?.concurrentViewers);
      liveYt.espectadores = Number.isFinite(esp) ? esp : liveYt.espectadores;
      const chatId = video?.liveStreamingDetails?.activeLiveChatId || '';
      if (chatId && chatId !== liveYt.chatId) { liveYt.chatId = chatId; liveYt.chatPageToken = ''; }
      if (liveYt.chatId) {
        const chat = await ytGet('liveChat/messages', {
          liveChatId: liveYt.chatId, part: 'snippet,authorDetails', maxResults: '200',
          ...(liveYt.chatPageToken ? { pageToken: liveYt.chatPageToken } : {}),
        });
        const primeiraLeitura = !liveYt.chatPageToken;
        liveYt.chatPageToken = chat?.nextPageToken || liveYt.chatPageToken;
        // Na primeira leitura so marca a posicao (nao repete o
        // passado); depois, cada evento novo vira efeito no jogo.
        if (!primeiraLeitura) {
          for (const msg of chat?.items || []) {
            const tipo = msg?.snippet?.type;
            const nome = msg?.authorDetails?.displayName || null;
            if (tipo === 'textMessageEvent') {
              // Mensagem no chat: nome + texto vao pro jogo, e a
              // palavra escrita chama o mob (zumbi/esqueleto/
              // mumia/farao). Mensagem comum so mostra o balao.
              const texto = String(msg.snippet.displayMessage || '').slice(0, 120);
              if (texto) empurrarEventoLive('chat', nome, undefined, texto);
            } else if (tipo === 'newSponsorEvent') {
              // Novo membro: aqui o YouTube entrega o nome.
              empurrarEventoLive('inscricao', nome);
            }
          }
        }
      }
    }
    liveYt.erro = '';
  } catch (err) {
    liveYt.erro = `Nao consegui falar com o YouTube agora (${(err as Error).message}).`;
  } finally {
    liveYt.consultando = false;
  }
}
app.get('/api/live-youtube', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Access-Control-Allow-Origin', '*');
  const desde = Math.max(0, Math.floor(Number(req.query.desde) || 0));
  const canal = String(req.query.canal || '').slice(0, 60);
  const configurado = Boolean(process.env.YOUTUBE_API_KEY);
  if (configurado) await consultarLiveYoutube(canal);
  res.json({
    configurado,
    canal: canal || process.env.YOUTUBE_CHANNEL_HANDLE || '@IIBERTOX',
    aoVivo: liveYt.aoVivo,
    chatConectado: Boolean(liveYt.aoVivo && liveYt.chatId),
    tituloLive: liveYt.tituloLive,
    inscritos: liveYt.inscritos,
    likes: liveYt.likes,
    espectadores: liveYt.espectadores,
    eventos: liveYt.eventos.filter((e) => e.id > desde),
    ultimoId: liveYt.proximoId - 1,
    topSemanal: Array.from(liveYt.topSemanal.entries())
      .map(([nome, total]) => ({ nome, total }))
      .sort((a, b) => b.total - a.total).slice(0, 5),
    aviso: !configurado
      ? 'Falta a chave do YouTube no servidor: no Render, em Environment, adiciona YOUTUBE_API_KEY com a chave da YouTube Data API (nunca cola a chave no chat nem no jogo). Os botoes de teste funcionam sem ela.'
      : liveYt.erro || (liveYt.aoVivo ? '' : 'Nenhuma live ao vivo agora neste canal.'),
  });
});

// Atualizacao automatica: o APK confere a versao nova aqui no
// servidor do Gilberto (e no repositorio como reserva), baixa
// sozinho em segundo plano e instala por cima - sem site, sem zip
// pra ele, so o toque final que o Android exige.
app.get('/atualizacao.json', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.sendFile(path.resolve(__dirname, 'atualizacao.json'), (erro) => {
    if (erro && !res.headersSent) res.status(404).json({ erro: 'sem atualizacao.json' });
  });
});

async function startServer() {
  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'custom',
    });
    app.use(vite.middlewares);
    app.use('*', async (req, res, next) => {
      if (req.originalUrl.startsWith('/api') || req.originalUrl.startsWith('/ws')) {
        return next();
      }
      try {
        const fs = await import('fs');
        const templatePath = path.resolve(__dirname, 'index.html');
        let template = fs.readFileSync(templatePath, 'utf-8');
        template = await vite.transformIndexHtml(req.originalUrl, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(template);
      } catch (e) {
        next(e);
      }
    });
  }

  agendarClima();
  // Heartbeat: conexão morta (celular que caiu sem fechar) é
  // encerrada e o jogador some para os outros — nada de nick
  // fantasma/offline aparecendo no mundo online.
  setInterval(() => {
    for (const [pid, sock] of sockets.entries()) {
      const vivo = (sock as any).__vivo !== false;
      if (!vivo) { sock.terminate(); continue; }
      (sock as any).__vivo = false;
      try { sock.ping(); } catch { sock.terminate(); }
      void pid;
    }
  }, 30000);

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`BrasilCraft server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
