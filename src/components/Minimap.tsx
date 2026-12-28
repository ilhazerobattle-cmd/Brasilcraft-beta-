import { useEffect, useRef } from 'react';
import { getBiomeAt, getTerrainHeight, vilasPertoDe, WATER_LEVEL } from '../engine/noise.ts';
import { BIOME_TROPHIES, type PlayerState, type VehicleState } from '../shared/types.ts';

interface MinimapProps {
  playerX: number;
  playerZ: number;
  playerYaw: number;
  players: PlayerState[];
  vehicles: VehicleState[];
  localPlayerId: string | null;
  collectedTrophies: string[];
  /** Lado do canvas em px (medio no celular, grande ao tocar). */
  tamanho?: number;
  /** Alcance em blocos para cada lado. */
  alcance?: number;
  /** Marca de local do jogador (📍 no mapa, presa na borda se longe). */
  marca?: { x: number; z: number } | null;
  onClick?: () => void;
}

const BIOME_COLORS: Record<string, string> = {
  vila: '#4d7c0f',
  praia: '#e2c478',
  amazonia: '#15803d',
  sertao: '#9a4c28',
  serra: '#166534',
  pantanal: '#0d9488',
  'pantanal-brasileiro': '#0f766e',
  pampa: '#65a30d',
  cerrado: '#ca8a04',
  'mata-atlantica': '#15803d',
  caatinga: '#b45309',
  deserto: '#e8d493',
  vulcao: '#57534e',
};

export function Minimap({
  playerX,
  playerZ,
  playerYaw,
  players,
  vehicles,
  localPlayerId,
  collectedTrophies,
  tamanho = 128,
  alcance = 130,
  marca = null,
  onClick,
}: MinimapProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  // Cache da camada de biomas: desenhar 1.800 quadradinhos a cada
  // atualizacao do HUD pesava no celular. O fundo so redesenha
  // quando o jogador anda um passo do mapa; marcadores vao por cima.
  const fundoRef = useRef<{ canvas: HTMLCanvasElement; cx: number; cz: number; size: number; range: number } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = tamanho;
    const range = alcance;
    const scale = size / (range * 2);
    const step = range > 200 ? 10 : 6;
    const cx = Math.round(playerX / step) * step;
    const cz = Math.round(playerZ / step) * step;
    let fundo = fundoRef.current;
    if (!fundo || fundo.cx !== cx || fundo.cz !== cz || fundo.size !== size || fundo.range !== range) {
      const fc = fundo?.canvas ?? document.createElement('canvas');
      fc.width = size; fc.height = size;
      const fctx = fc.getContext('2d');
      if (!fctx) return;
      desenharFundo(fctx, cx, cz, size, range, scale, step);
      fundo = { canvas: fc, cx, cz, size, range };
      fundoRef.current = fundo;
    }
    ctx.clearRect(0, 0, size, size);
    // Fundo deslocado pelo resto do passo, para o mapa andar suave.
    ctx.drawImage(fundo.canvas, (cx - playerX) * scale, (cz - playerZ) * scale);
    // Lugares conhecidos + norte
    const lugares: { nome: string; x: number; z: number; cor: string }[] = [
      { nome: 'Vila', x: 0, z: 0, cor: '#fde68a' },
      { nome: 'Amazônia', x: -70, z: -70, cor: '#86efac' },
      { nome: 'Vulcão', x: -170, z: 150, cor: '#fca5a5' },
    ];
    ctx.font = `bold ${Math.max(9, size / 14)}px sans-serif`;
    ctx.textAlign = 'center';
    for (const l of lugares) {
      const rx = (l.x - playerX + range) * scale;
      const rz = (l.z - playerZ + range) * scale;
      if (rx < 4 || rx > size - 4 || rz < 4 || rz > size - 4) continue;
      ctx.fillStyle = l.cor;
      ctx.beginPath(); ctx.arc(rx, rz, 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(2,6,23,0.85)';
      ctx.fillText(l.nome, rx + 1, rz - 5);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(l.nome, rx, rz - 6);
    }
    // Sinal da vilinha do bioma: casinha no minimapa (28/12).
    for (const vila of vilasPertoDe(playerX, playerZ, range + 40)) {
      const rx = (vila.x - playerX + range) * scale;
      const rz = (vila.z - playerZ + range) * scale;
      if (rx < 6 || rx > size - 6 || rz < 10 || rz > size - 4) continue;
      ctx.font = `bold ${Math.max(10, size / 11)}px sans-serif`;
      ctx.fillText('🏠', rx, rz + 4);
      if (size >= 200) {
        ctx.font = 'bold 10px sans-serif';
        ctx.fillStyle = 'rgba(2,6,23,0.85)';
        ctx.fillText('Vila', rx + 1, rz - 7);
        ctx.fillStyle = '#fde68a';
        ctx.fillText('Vila', rx, rz - 8);
      }
    }
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold ${Math.max(9, size / 14)}px sans-serif`;
    ctx.fillText('N', size / 2, 12);
    ctx.beginPath();
    ctx.moveTo(size / 2, 14); ctx.lineTo(size / 2 - 4, 21); ctx.lineTo(size / 2 + 4, 21);
    ctx.closePath(); ctx.fill();

    // Uncollected Trophies (glowing gold diamonds on radar!)
    for (const tr of BIOME_TROPHIES) {
      if (collectedTrophies.includes(tr.id)) continue;
      const rx = Math.max(5, Math.min(size - 5, (tr.x - playerX + range) * scale));
      const rz = Math.max(5, Math.min(size - 5, (tr.z - playerZ + range) * scale));
      ctx.save();
      ctx.translate(rx, rz);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = tr.color;
      ctx.fillRect(-3.2, -3.2, 6.4, 6.4);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.strokeRect(-3.2, -3.2, 6.4, 6.4);
      ctx.restore();
    }

    // Vehicles
    for (const v of vehicles) {
      const rx = (v.x - playerX + range) * scale;
      const rz = (v.z - playerZ + range) * scale;
      if (rx < 2 || rx > size - 2 || rz < 2 || rz > size - 2) continue;
      ctx.fillStyle = v.type === 'lancha' ? '#22d3ee' : v.type === 'barquinho' ? '#d97706' : '#facc15';
      ctx.fillRect(rx - 2.5, rz - 2.5, 5, 5);
    }

    // Amigos online: ponto verde com nome; longe, fica preso na
    // borda do mapa apontando a direcao (ponto do amigo).
    for (const p of players) {
      if (p.id === localPlayerId || p.id === 'local') continue;
      const rx = Math.max(7, Math.min(size - 7, (p.x - playerX + range) * scale));
      const rz = Math.max(7, Math.min(size - 7, (p.z - playerZ + range) * scale));
      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.arc(rx, rz, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      if (size >= 200 && p.name) {
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(2,6,23,0.85)';
        ctx.fillText(p.name, rx + 1, rz - 7);
        ctx.fillStyle = '#bbf7d0';
        ctx.fillText(p.name, rx, rz - 8);
      }
    }

    // Marca de local (28/12): pin 📍 com a distância; longe, fica
    // preso na borda apontando a direção.
    if (marca) {
      const rx = Math.max(9, Math.min(size - 9, (marca.x - playerX + range) * scale));
      const rz = Math.max(11, Math.min(size - 9, (marca.z - playerZ + range) * scale));
      ctx.font = `bold ${Math.max(12, size / 9)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('📍', rx, rz + 4);
      if (size >= 100) {
        const dist = Math.round(Math.hypot(marca.x - playerX, marca.z - playerZ));
        ctx.font = 'bold 10px sans-serif';
        ctx.fillStyle = 'rgba(2,6,23,0.85)';
        ctx.fillText(`${dist}m`, rx + 1, rz + 15);
        ctx.fillStyle = '#fda4af';
        ctx.fillText(`${dist}m`, rx, rz + 14);
      }
    }

    // Local Player Arrow
    ctx.save();
    ctx.translate(size / 2, size / 2);
    ctx.rotate(-playerYaw);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(4.5, 5);
    ctx.lineTo(0, 2.5);
    ctx.lineTo(-4.5, 5);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
  }, [playerX, playerZ, playerYaw, players, vehicles, localPlayerId, collectedTrophies, tamanho, alcance, marca]);

  // Tocar abre o mapa grande; ARRASTAR nao abre (e o toque fica so
  // no minimapa mesmo, sem roubar a area de girar a visao).
  const toqueInicio = useRef<{ x: number; y: number } | null>(null);
  return (
    <div
      className="rounded-xl border-2 border-sky-400 bg-slate-950/90 p-0.5 shadow-[0_0_12px_rgba(56,189,248,0.65)]"
      onPointerDown={(e) => { toqueInicio.current = { x: e.clientX, y: e.clientY }; }}
      onClick={(e) => {
        const ini = toqueInicio.current;
        toqueInicio.current = null;
        if (ini && Math.hypot(e.clientX - ini.x, e.clientY - ini.y) > 8) return;
        onClick?.();
      }}
      role={onClick ? 'button' : undefined}
      aria-label={onClick ? 'Minimapa — tocar para abrir o mapa grande' : undefined}
      title={onClick ? 'Tocar para abrir o mapa grande' : undefined}
      style={onClick ? { cursor: 'pointer' } : undefined}
    >
      <canvas
        ref={canvasRef}
        width={tamanho}
        height={tamanho}
        className="block rounded-lg"
        style={{ width: tamanho, height: tamanho, maxWidth: '42vw', maxHeight: '42vw' }}
      />
      {tamanho >= 100 && (
      <div className="mt-1 flex items-center justify-between px-0.5 text-[10px] font-medium text-slate-300">
        <span>Troféus: {collectedTrophies.length}/5</span>
        <span className="font-mono-hud text-emerald-400">
          {vehicles.length} veíc.
        </span>
      </div>
      )}
    </div>
  );
}


/** Camada de biomas do minimapa (cacheada; so redesenha ao andar). */
function desenharFundo(
  ctx: CanvasRenderingContext2D,
  cx: number, cz: number, size: number, range: number, scale: number, step: number,
) {
  ctx.clearRect(0, 0, size, size);
  for (let dx = -range - step; dx < range + step; dx += step) {
    for (let dz = -range - step; dz < range + step; dz += step) {
      const wx = Math.round(cx + dx);
      const wz = Math.round(cz + dz);
      const biome = getBiomeAt(wx, wz);
      let col = BIOME_COLORS[biome] || '#3b82f6';
      if (wx >= 16 && wx <= 52 && wz >= -33 && wz <= -19) col = '#334155';
      else if (wx >= -5 && wx <= 5 && wz >= -5 && wz <= 5) col = '#cbd5e1';
      else if (wx >= 120 && wx <= 138 && wz >= -6 && wz <= 14) col = '#facc15';
      else if (wx >= 52 && wx <= 72 && wz >= 5 && wz <= 10) col = '#a16207';
      else if (wz >= 6 && wz <= 9 && wx >= -118 && wx <= 36) col = '#475569';
      else if (wx >= -2 && wx <= 1 && wz >= -110 && wz <= 122) col = wz <= -56 && wz >= -88 ? '#a16207' : '#475569';
      else if (biome === 'praia' && wx > 54) col = '#0284c7';
      // Oceano entre biomas azul no mapa (28/12): onde o terreno
      // esta debaixo da agua, o mapa mostra mar, nao areia.
      if (getTerrainHeight(wx, wz) <= WATER_LEVEL) col = '#0284c7';
      ctx.fillStyle = col;
      ctx.fillRect((dx + range) * scale, (dz + range) * scale, step * scale + 0.9, step * scale + 0.9);
    }
  }
}
