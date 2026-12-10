import express from 'express';
import fs from 'fs';
import http from 'http';
import JSZip from 'jszip';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';
import { createLobbyServer } from './lobby-server.ts';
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
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, players: players.size, vehicles: vehicles.size, edits: blockEdits.size });
});

const ZIP_SKIP_DIRS = new Set(['node_modules', '.git', '.aistudio', '.vite', 'tmp']);

function addAllWorkspaceFilesToZip(zip: JSZip, dirPath: string, zipFolder: string) {
  if (!fs.existsSync(dirPath)) return;
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  for (const entry of entries) {
    if (ZIP_SKIP_DIRS.has(entry.name)) continue;
    const full = path.join(dirPath, entry.name);
    const rel = zipFolder ? `${zipFolder}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      addAllWorkspaceFilesToZip(zip, full, rel);
    } else if (!entry.name.endsWith('.zip')) {
      zip.file(rel, fs.readFileSync(full));
    }
  }
}

export async function buildCompleteProjectZip(): Promise<{ buffer: Buffer; fileCount: number }> {
  const zip = new JSZip();
  // Walk the entire workspace preserving every original folder, subfolder, and file
  addAllWorkspaceFilesToZip(zip, __dirname, '');

  // Also mirror compiled dist/ into android/app/src/main/assets/public/ if not already copied on disk
  const distDir = path.join(__dirname, 'dist');
  if (fs.existsSync(distDir)) {
    addAllWorkspaceFilesToZip(zip, distDir, 'android/app/src/main/assets/public');
  }

  const fileCount = Object.values(zip.files).filter((f) => !f.dir).length;
  const buffer = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
  return { buffer, fileCount };
}

app.get('/api/download-zip', async (_req, res) => {
  try {
    const { buffer, fileCount } = await buildCompleteProjectZip();
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', 'attachment; filename="BRASIL_CRAFT_COMPLETO.zip"');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Zip-File-Count', String(fileCount));
    res.send(buffer);
  } catch {
    res.status(500).json({ error: 'Falha ao gerar arquivo ZIP do jogo.' });
  }
});

const server = http.createServer(app);
// Um único tratador de upgrade: o ws não aceita dois servidores no mesmo HTTP sem caminho próprio.
const wss = new WebSocketServer({ noServer: true });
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
const blockEdits = new Map<string, BlockEdit>();
const vehicles = new Map<string, VehicleState>();
let currentWeather: WeatherKind = 'sol';
const WEATHER_CYCLE: WeatherKind[] = ['sol', 'chuva', 'tempestade', 'sol', 'chuva'];
let weatherStep = 0;
const chatHistory: ChatMessage[] = [
  {
    id: 'sys-welcome',
    senderId: 'system',
    senderName: 'BrasilCraft',
    text: 'Bem-vindo ao BrasilCraft! Explore a Vila, Praia, Amazônia, Sertão e Serra. Use E perto de carros e aviões para pilotar!',
    timestamp: Date.now(),
    system: true,
  },
];

function seedStarterVehicles() {
  const starters: VehicleState[] = [
    {
      id: 'veh-fusca-vila',
      type: 'fusca',
      x: 6,
      y: 19.2,
      z: 10,
      yaw: Math.PI * 0.25,
      pitch: 0,
      roll: 0,
      speed: 0,
      color: '#eab308',
      driverId: null,
    },
    {
      id: 'veh-fusca-tunado-vila',
      type: 'fusca_tunado',
      x: 11,
      y: 19.2,
      z: 7,
      yaw: -Math.PI * 0.5,
      pitch: 0,
      roll: 0,
      speed: 0,
      color: '#dc2626',
      driverId: null,
    },
    {
      id: 'veh-pickup-vila',
      type: 'pickup',
      x: -10,
      y: 19.2,
      z: 12,
      yaw: -Math.PI * 0.4,
      pitch: 0,
      roll: 0,
      speed: 0,
      color: '#15803d',
      driverId: null,
    },
    {
      id: 'veh-buggy-praia',
      type: 'buggy',
      x: 48,
      y: 16.2,
      z: 6,
      yaw: Math.PI * 0.8,
      pitch: 0,
      roll: 0,
      speed: 0,
      color: '#f97316',
      driverId: null,
    },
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
    {
      id: 'veh-buggy-sertao',
      type: 'buggy',
      x: -104,
      y: 20.5,
      z: 8,
      yaw: -Math.PI * 0.5,
      pitch: 0,
      roll: 0,
      speed: 0,
      color: '#dc2626',
      driverId: null,
    },
    {
      id: 'veh-teco-pista',
      type: 'teco',
      x: 20,
      y: 19.4,
      z: -22,
      yaw: Math.PI / 2,
      pitch: 0,
      roll: 0,
      speed: 0,
      color: '#f8fafc',
      driverId: null,
    },
    {
      id: 'veh-tucano-pista',
      type: 'tucano',
      x: 20,
      y: 19.4,
      z: -30,
      yaw: Math.PI / 2,
      pitch: 0,
      roll: 0,
      speed: 0,
      color: '#16a34a',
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

function pushChat(msg: ChatMessage) {
  chatHistory.push(msg);
  if (chatHistory.length > 60) {
    chatHistory.shift();
  }
  broadcast({ type: 'chat:message', message: msg });
}

wss.on('connection', (ws) => {
  const playerId = makeId('pl');
  let joined = false;

  ws.on('message', (raw) => {
    let msg: ClientMessage;
    try {
      msg = JSON.parse(String(raw)) as ClientMessage;
    } catch {
      return;
    }

    if (msg.type === 'join') {
      const cleanName = (msg.name || 'Brasileiro').trim().slice(0, 18) || 'Brasileiro';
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
        armor: { helmet: 0, chestplate: 0, boots: 0 },
        voiceActive: false,
        speaking: false,
      };
      players.set(playerId, newPlayer);
      sockets.set(playerId, ws);
      joined = true;

      sendTo(ws, {
        type: 'init',
        playerId,
        worldSeed: 'BRASIL2026',
        players: Array.from(players.values()),
        vehicles: Array.from(vehicles.values()),
        blockEdits: Array.from(blockEdits.values()),
        chat: chatHistory,
        serverTimeOffset: Date.now(),
        weather: currentWeather,
      });

      broadcast({ type: 'player:joined', player: newPlayer }, playerId);
      pushChat({
        id: makeId('chat'),
        senderId: 'system',
        senderName: 'Servidor',
        text: `${cleanName} entrou no mundo aberto.`,
        timestamp: Date.now(),
        system: true,
      });
      return;
    }

    if (!joined) return;
    const player = players.get(playerId);
    if (!player) return;

    if (msg.type === 'player:move') {
      player.x = msg.x;
      player.y = msg.y;
      player.z = msg.z;
      player.yaw = msg.yaw;
      player.pitch = msg.pitch;
      player.walking = msg.walking;
      player.swimming = msg.swimming;
      player.heldBlock = msg.heldBlock;
      player.offhandItem = msg.offhandItem || 0;
      if (msg.armor) player.armor = msg.armor;
      broadcast({ type: 'player:moved', player }, playerId);
      return;
    }

    if (msg.type === 'item:drop') {
      broadcast(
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
      broadcast({ type: 'item:picked', id: msg.id, actorId: playerId }, playerId);
      return;
    }

    if (msg.type === 'voice:status') {
      player.voiceActive = Boolean(msg.active);
      player.speaking = Boolean(msg.speaking);
      broadcast({ type: 'voice:status', playerId, active: player.voiceActive, speaking: player.speaking }, playerId);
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
      player.name = (msg.name || player.name).trim().slice(0, 18) || player.name;
      player.skin = msg.skin;
      broadcast({ type: 'player:moved', player });
      return;
    }

    if (msg.type === 'block:set') {
      const bx = Math.floor(msg.x);
      const by = Math.floor(msg.y);
      const bz = Math.floor(msg.z);
      if (by < 1 || by > 62) return;
      const key = `${bx},${by},${bz}`;
      const edit: BlockEdit = { x: bx, y: by, z: bz, blockId: msg.blockId };
      blockEdits.set(key, edit);
      // Cap total stored edits to prevent unbounded memory in long runs
      if (blockEdits.size > 20000) {
        const firstKey = blockEdits.keys().next().value;
        if (firstKey) blockEdits.delete(firstKey);
      }
      broadcast({ type: 'block:updated', edit, actorId: playerId });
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

    if (msg.type === 'chat:send') {
      const text = (msg.text || '').trim().slice(0, 180);
      if (!text) return;
      pushChat({
        id: makeId('chat'),
        senderId: playerId,
        senderName: player.name,
        text,
        timestamp: Date.now(),
      });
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
    broadcast({ type: 'player:left', playerId });
    if (player) {
      pushChat({
        id: makeId('chat'),
        senderId: 'system',
        senderName: 'Servidor',
        text: `${player.name} saiu do mundo.`,
        timestamp: Date.now(),
        system: true,
      });
    }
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

  setInterval(() => {
    weatherStep = (weatherStep + 1) % WEATHER_CYCLE.length;
    currentWeather = WEATHER_CYCLE[weatherStep];
    broadcast({ type: 'weather:updated', weather: currentWeather });
  }, 85000);

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`BrasilCraft server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
