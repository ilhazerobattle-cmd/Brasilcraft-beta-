import { useEffect, useRef } from 'react';
import { getBiomeAt } from '../engine/noise.ts';
import { BIOME_TROPHIES, type PlayerState, type VehicleState } from '../shared/types.ts';

interface MinimapProps {
  playerX: number;
  playerZ: number;
  playerYaw: number;
  players: PlayerState[];
  vehicles: VehicleState[];
  localPlayerId: string | null;
  collectedTrophies: string[];
}

const BIOME_COLORS: Record<string, string> = {
  vila: '#4d7c0f',
  praia: '#e2c478',
  amazonia: '#15803d',
  sertao: '#9a4c28',
  serra: '#166534',
};

export function Minimap({
  playerX,
  playerZ,
  playerYaw,
  players,
  vehicles,
  localPlayerId,
  collectedTrophies,
}: MinimapProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = 128;
    const range = 130;
    const scale = size / (range * 2);

    ctx.clearRect(0, 0, size, size);

    const step = 6;
    for (let dx = -range; dx < range; dx += step) {
      for (let dz = -range; dz < range; dz += step) {
        const wx = Math.round(playerX + dx);
        const wz = Math.round(playerZ + dz);
        const biome = getBiomeAt(wx, wz);
        let col = BIOME_COLORS[biome] || '#3b82f6';
        if (wx >= 16 && wx <= 52 && wz >= -33 && wz <= -19) {
          col = '#334155';
        } else if (wx >= -5 && wx <= 5 && wz >= -5 && wz <= 5) {
          col = '#cbd5e1';
        } else if (wx >= 120 && wx <= 138 && wz >= -6 && wz <= 14) {
          col = '#facc15';
        } else if (wx >= 52 && wx <= 72 && wz >= 5 && wz <= 10) {
          col = '#a16207';
        } else if (wz >= 6 && wz <= 9 && wx >= -118 && wx <= 36) {
          col = '#475569';
        } else if (wx >= -2 && wx <= 1 && wz >= -110 && wz <= 122) {
          col = wz <= -56 && wz >= -88 ? '#a16207' : '#475569';
        } else if (biome === 'praia' && wx > 54) {
          col = '#0284c7';
        }
        ctx.fillStyle = col;
        const sx = (dx + range) * scale;
        const sy = (dz + range) * scale;
        ctx.fillRect(sx, sy, step * scale + 0.9, step * scale + 0.9);
      }
    }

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
      ctx.fillStyle =
        v.type === 'teco' || v.type === 'tucano'
          ? '#38bdf8'
          : v.type === 'lancha'
            ? '#22d3ee'
            : '#facc15';
      ctx.fillRect(rx - 2.5, rz - 2.5, 5, 5);
    }

    // Other Players
    for (const p of players) {
      if (p.id === localPlayerId || p.id === 'local') continue;
      const rx = (p.x - playerX + range) * scale;
      const rz = (p.z - playerZ + range) * scale;
      if (rx < 2 || rx > size - 2 || rz < 2 || rz > size - 2) continue;
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.arc(rx, rz, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.stroke();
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
  }, [playerX, playerZ, playerYaw, players, vehicles, localPlayerId, collectedTrophies]);

  return (
    <div className="rounded-lg border border-white/15 bg-slate-950/90 p-1.5 shadow-lg">
      <canvas
        ref={canvasRef}
        width={128}
        height={128}
        className="block h-28 w-28 rounded border border-white/10"
      />
      <div className="mt-1 flex items-center justify-between px-0.5 text-[10px] font-medium text-slate-300">
        <span>Troféus: {collectedTrophies.length}/5</span>
        <span className="font-mono-hud text-emerald-400">
          {vehicles.length} veíc.
        </span>
      </div>
    </div>
  );
}
