import { BLOCK_IDS, type BlockId } from '../shared/types.ts';

export const CHUNK_SIZE = 16;
/** Quanto o mundo foi afundado: a superfície sobe 48 blocos e sobra espaço para minérios e cavernas fundas. */
const DEEP = 48;
export const WORLD_HEIGHT = 64 + DEEP;
export const WATER_LEVEL = 14 + DEEP;
export const BASE_GROUND_Y = 18 + DEEP;
/** Minérios só aparecem até esta altura: 50 blocos ou mais abaixo da superfície nas planícies. */
const ORE_TOP = 12;

export type BiomeId =
  | 'vila'
  | 'praia'
  | 'amazonia'
  | 'sertao'
  | 'serra'
  | 'pantanal'
  | 'pampa'
  | 'cerrado'
  | 'mata-atlantica'
  | 'caatinga'
  | 'manguezal'
  | 'restinga'
  | 'campos-rupestres';

export interface BiomeInfo {
  id: BiomeId;
  name: string;
  subtitle: string;
  accent: string;
}

export const BIOME_CATALOG: Record<BiomeId, BiomeInfo> = {
  vila: {
    id: 'vila',
    name: 'Vila Brasilis',
    subtitle: 'Praça, campinho e pista de pouso',
    accent: '#22c55e',
  },
  praia: {
    id: 'praia',
    name: 'Praia dos Coqueiros',
    subtitle: 'Areia dourada, mar azul e coqueirais',
    accent: '#06b6d4',
  },
  amazonia: {
    id: 'amazonia',
    name: 'Mata & Amazônia',
    subtitle: 'Ipês floridos, pau-brasil e rios',
    accent: '#eab308',
  },
  sertao: {
    id: 'sertao',
    name: 'Sertão & Cerrado',
    subtitle: 'Terra roxa, platôs e cavernas minerais',
    accent: '#ea580c',
  },
  serra: {
    id: 'serra',
    name: 'Serra & Cordilheira',
    subtitle: 'Montanhas altas, picos nevados e araucárias',
    accent: '#10b981',
  },
  pantanal: {
    id: 'pantanal',
    name: 'Pantanal',
    subtitle: 'Planície alagada e rios de águas calmas',
    accent: '#0d9488',
  },
  pampa: {
    id: 'pampa',
    name: 'Pampa',
    subtitle: 'Campos do Sul e coxilhas',
    accent: '#65a30d',
  },
  cerrado: {
    id: 'cerrado',
    name: 'Cerrado',
    subtitle: 'Savana com chapadas e buritis',
    accent: '#ca8a04',
  },
  'mata-atlantica': {
    id: 'mata-atlantica',
    name: 'Mata Atlântica',
    subtitle: 'Floresta costeira de morros verdes',
    accent: '#15803d',
  },
  caatinga: {
    id: 'caatinga',
    name: 'Caatinga',
    subtitle: 'Sertão nordestino de terra seca',
    accent: '#b45309',
  },
  manguezal: {
    id: 'manguezal',
    name: 'Manguezal',
    subtitle: 'Lama, raízes e canais de água salgada',
    accent: '#65a30d',
  },
  restinga: {
    id: 'restinga',
    name: 'Restinga',
    subtitle: 'Dunas, vegetação baixa e vento do mar',
    accent: '#fbbf24',
  },
  'campos-rupestres': {
    id: 'campos-rupestres',
    name: 'Campos Rupestres',
    subtitle: 'Rochas, flores pequenas e platôs de altitude',
    accent: '#c084fc',
  },
};

let worldSeedText = 'BRASIL2026';
let seedHash = 0x51a7b3c9;
let seedOffsetX = 0;
let seedOffsetZ = 0;

export function hashSeedString(input: string): number {
  const clean = (input || 'BRASIL2026').trim().toUpperCase();
  let h = 2166136261;
  for (let i = 0; i < clean.length; i++) {
    h ^= clean.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function setWorldSeed(seed: string) {
  const clean = (seed || 'BRASIL2026').trim().slice(0, 24) || 'BRASIL2026';
  worldSeedText = clean;
  seedHash = hashSeedString(clean);
  // Deterministic macro offsets so each random seed generates fresh mountains, caves & ores
  seedOffsetX = ((seedHash & 0xffff) / 65535 - 0.5) * 420;
  seedOffsetZ = (((seedHash >>> 16) & 0xffff) / 65535 - 0.5) * 420;
}

export function getWorldSeed(): string {
  return worldSeedText;
}

export function generateRandomSeed(): string {
  const prefixes = ['BRASIL', 'AMAZONIA', 'SERRA', 'SERTAO', 'IPÊ', 'CARNAVAL', 'TUCANO', 'COPA'];
  const p = prefixes[Math.floor(Math.random() * prefixes.length)];
  const num = Math.floor(1000 + Math.random() * 8999);
  return `${p}-${num}`;
}

setWorldSeed('BRASIL2026');

export function hash2D(x: number, z: number): number {
  let n = Math.imul(x + (seedHash & 0xfff), 374761393) + Math.imul(z + ((seedHash >>> 12) & 0xfff), 668265263) ^ seedHash;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

export function hash3D(x: number, y: number, z: number): number {
  let n =
    Math.imul(x, 374761393) +
    Math.imul(y, 1442695041) +
    Math.imul(z, 668265263) ^
    seedHash;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(t: number): number {
  return t * t * (3 - 2 * t);
}

export function valueNoise2D(x: number, z: number): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = smoothstep(x - ix);
  const fz = smoothstep(z - iz);

  const a = hash2D(ix, iz);
  const b = hash2D(ix + 1, iz);
  const c = hash2D(ix, iz + 1);
  const d = hash2D(ix + 1, iz + 1);

  return lerp(lerp(a, b, fx), lerp(c, d, fx), fz);
}

export function fbm2D(x: number, z: number, octaves = 3): number {
  let val = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    val += amp * valueNoise2D(x * freq, z * freq);
    norm += amp;
    amp *= 0.5;
    freq *= 2.02;
  }
  return val / norm;
}

export function valueNoise3D(x: number, y: number, z: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);
  const fx = smoothstep(x - ix);
  const fy = smoothstep(y - iy);
  const fz = smoothstep(z - iz);

  const c000 = hash3D(ix, iy, iz);
  const c100 = hash3D(ix + 1, iy, iz);
  const c010 = hash3D(ix, iy + 1, iz);
  const c110 = hash3D(ix + 1, iy + 1, iz);
  const c001 = hash3D(ix, iy, iz + 1);
  const c101 = hash3D(ix + 1, iy, iz + 1);
  const c011 = hash3D(ix, iy + 1, iz + 1);
  const c111 = hash3D(ix + 1, iy + 1, iz + 1);

  const x00 = lerp(c000, c100, fx);
  const x10 = lerp(c010, c110, fx);
  const x01 = lerp(c001, c101, fx);
  const x11 = lerp(c011, c111, fx);

  return lerp(lerp(x00, x10, fy), lerp(x01, x11, fy), fz);
}

export function fbm3D(x: number, y: number, z: number): number {
  return valueNoise3D(x, y, z) * 0.68 + valueNoise3D(x * 2.05, y * 2.05, z * 2.05) * 0.32;
}

export function getBiomeAt(x: number, z: number): BiomeId {
  // Vila central + pista de pouso
  if (x >= -22 && x <= 54 && z >= -36 && z <= 22) {
    if (x > 34 && z > -14) return 'praia';
    return 'vila';
  }
  // Keep main trophy & road landmarks predictable while adding seeded macro variation further out
  const distCore = Math.hypot(x, z);
  const warp = distCore > 145 ? (fbm2D((x + seedOffsetX) * 0.008, (z + seedOffsetZ) * 0.008, 2) - 0.5) * 40 : 0;
  let base: BiomeId = 'vila';
  if (x + warp > 34) base = 'praia';
  else if (z + warp < -26) base = 'amazonia';
  else if (x - warp < -28) base = 'sertao';
  else if (z - warp > 26) base = 'serra';

  // Costa: restinga nas dunas e manguezal nas margens baixas
  if (base === 'praia') {
    const coast = fbm2D(x * 0.03 + 70, z * 0.03 - 40, 2);
    if (coast > 0.62) return 'restinga';
    if (coast < 0.3) return 'manguezal';
  }
  // Serra: campos rupestres nas áreas de rocha
  if (base === 'serra' && fbm2D(x * 0.02 - 90, z * 0.02 + 60, 2) < 0.35) return 'campos-rupestres';

  // Longe do spawn, manchas de biomas brasileiros cortam as regiões externas (costa fica como praia)
  if (distCore > 150 && base !== 'praia') {
    const patch = fbm2D((x + seedOffsetX) * 0.012 + 500, (z + seedOffsetZ) * 0.012 - 300, 2);
    if (patch < 0.27) return 'pantanal';
    if (patch < 0.33) return 'cerrado';
    if (patch < 0.37) return 'caatinga';
    if (patch >= 0.62 && patch <= 0.7) return 'mata-atlantica';
    if (patch > 0.72) return 'pampa';
  }
  return base;
}

export function getTerrainHeight(x: number, z: number): number {
  // Flat Vila Plaza & Campinho (y = 18)
  if (x >= -22 && x <= 20 && z >= -20 && z <= 20) {
    return BASE_GROUND_Y;
  }
  // Flat Airstrip (Pista de Pouso)
  if (x >= 14 && x <= 54 && z >= -36 && z <= -16) {
    return BASE_GROUND_Y;
  }
  // Flat Chapada do Sertão Outpost (-124..-102, 5..25)
  if (x >= -124 && x <= -102 && z >= 5 && z <= 25) {
    return BASE_GROUND_Y + 1;
  }
  // Flat Mirante da Serra (-10..10, 120..138)
  if (x >= -10 && x <= 10 && z >= 120 && z <= 138) {
    return 34;
  }
  // Flat Ilha do Farol (120..138, -6..14)
  if (x >= 120 && x <= 138 && z >= -6 && z <= 14) {
    const dx = x - 129;
    const dz = z - 4;
    if (dx * dx + dz * dz <= 72) return 17;
  }

  // Smooth blend distance outside flat vila zone
  const distVilaX = Math.max(0, Math.max(-22 - x, x - 20));
  const distVilaZ = Math.max(0, Math.max(-20 - z, z - 20));
  const distAirstripX = Math.max(0, Math.max(14 - x, x - 54));
  const distAirstripZ = Math.max(0, Math.max(-36 - z, z + 16));
  const distOutpostX = Math.max(0, Math.max(-124 - x, x + 102));
  const distOutpostZ = Math.max(0, Math.max(5 - z, z - 25));
  const distMiranteX = Math.max(0, Math.max(-10 - x, x - 10));
  const distMiranteZ = Math.max(0, Math.max(120 - z, z - 138));
  const distFlat = Math.min(
    Math.hypot(distVilaX, distVilaZ),
    Math.hypot(distAirstripX, distAirstripZ),
    Math.hypot(distOutpostX, distOutpostZ) + 2,
    Math.hypot(distMiranteX, distMiranteZ) + 4,
  );
  const blend = Math.min(1, distFlat / 15);

  const sx = x + seedOffsetX;
  const sz = z + seedOffsetZ;
  const biome = getBiomeAt(x, z);
  const n1 = fbm2D(sx * 0.017 + 13.7, sz * 0.017 - 7.3, 3);
  const n2 = fbm2D(sx * 0.052 - 4.1, sz * 0.052 + 9.2, 2);
  const macro = fbm2D(sx * 0.0075 + 41.2, sz * 0.0075 - 19.5, 2);
  // Seeded mountain ridge factor across biomes (strongest in Serra & outer peaks)
  const ridgeSignal = Math.max(0, 1 - Math.abs(fbm2D(sx * 0.011 - 22.1, sz * 0.011 + 31.4, 2) - 0.5) * 5.2);

  let targetH = BASE_GROUND_Y + (n1 - 0.5) * 8;

  if (biome === 'praia') {
    const shoreDist = x - 34;
    const slope = Math.max(8, BASE_GROUND_Y - shoreDist * 0.24 + (n2 - 0.5) * 2.4);
    const islandNoise = Math.max(0, macro - 0.43) * 28 + Math.max(0, n1 - 0.52) * 16;
    const island = shoreDist > 36 ? islandNoise : 0;
    targetH = slope + island;
  } else if (biome === 'amazonia') {
    const riverWave = Math.sin(x * 0.035) * 12 - 72;
    const riverDist = Math.abs(z - riverWave);
    const riverDip = riverDist < 8.5 ? (1 - riverDist / 8.5) * 9.5 : 0;
    const farRiverWave = Math.cos((x + seedOffsetX * 0.2) * 0.03) * 14 - 145;
    const farRiverDist = Math.abs(z - farRiverWave);
    const farDip = farRiverDist < 7 ? (1 - farRiverDist / 7) * 8.5 : 0;
    const hillPeak = ridgeSignal * 14;
    targetH = BASE_GROUND_Y + (n1 - 0.38) * 13 + (n2 - 0.5) * 4 + (macro - 0.5) * 8 + hillPeak - Math.max(riverDip, farDip);
  } else if (biome === 'sertao') {
    const raw = BASE_GROUND_Y + 1 + (n1 - 0.32) * 20 + (macro - 0.5) * 10 + ridgeSignal * 16;
    targetH = raw > 25 ? Math.floor(raw / 3) * 3 + 2 : raw;
    const oasisDist = Math.hypot(x + 106, z - 22);
    if (oasisDist < 7.5) {
      targetH = Math.min(targetH, WATER_LEVEL - 1.5 + oasisDist * 0.45);
    }
  } else if (biome === 'serra') {
    // Tall dramatic cordilheira mountains up to Y ~ 56!
    const ridge = Math.pow(n1, 1.25) * 26 + Math.max(0, macro - 0.36) * 22 + ridgeSignal * 18;
    targetH = BASE_GROUND_Y + 2 + ridge + (n2 - 0.5) * 5;
    // Keep southern Serra highway passable around x = -3..2
    if (x >= -4 && x <= 3 && z >= 20 && z <= 122) {
      const roadH = BASE_GROUND_Y + Math.min(1, (z - 20) / 100) * 16;
      targetH = lerp(roadH, targetH, Math.min(1, Math.abs(x + 0.5) / 4));
    }
  } else if (biome === 'pantanal') {
    // Planície quase no nível da água: o alagamento acontece naturalmente abaixo de WATER_LEVEL
    targetH = WATER_LEVEL + 0.6 + (n1 - 0.5) * 2.6 + (macro - 0.5) * 1.5;
  } else if (biome === 'manguezal') {
    targetH = WATER_LEVEL + 1.2 + (n1 - 0.5) * 1.4;
  } else if (biome === 'restinga') {
    targetH = BASE_GROUND_Y - 2 + Math.sin(x * 0.25) * 1.5 + (n1 - 0.5) * 4;
  } else if (biome === 'campos-rupestres') {
    targetH = BASE_GROUND_Y + 6 + (n1 - 0.5) * 10 + Math.abs(n2 - 0.5) * 12;
  } else if (biome === 'pampa') {
    // Coxilhas suaves de campo aberto
    targetH = BASE_GROUND_Y + (n1 - 0.5) * 4 + (n2 - 0.5) * 1.5;
  } else if (biome === 'cerrado') {
    // Chapadas: platôs com degraus
    const plateau = macro > 0.55 ? 3 : 0;
    targetH = BASE_GROUND_Y + (n1 - 0.5) * 6 + plateau;
  } else if (biome === 'mata-atlantica') {
    // Morros verdes e florestados
    targetH = BASE_GROUND_Y + (n1 - 0.45) * 14 + ridgeSignal * 10;
  } else if (biome === 'caatinga') {
    // Chão seco e irregular do sertão nordestino
    targetH = BASE_GROUND_Y + 1 + (n1 - 0.4) * 9 + ridgeSignal * 5;
  }

  return Math.max(BASE_GROUND_Y - 11, Math.min(WORLD_HEIGHT - 8, Math.round(lerp(BASE_GROUND_Y, targetH, blend))));
}

export function getTreeTypeForBiome(biome: BiomeId, rx: number, rz: number): 'ipe_yellow' | 'ipe_purple' | 'pau_brasil' | 'coqueiro' | 'araucaria' | null {
  const r = hash2D(rx * 17 + 3, rz * 31 + 9);
  if (biome === 'vila') {
    if (rx >= -20 && rx <= 20 && rz >= -20 && rz <= 20) return null;
    if (r < 0.5) return 'ipe_yellow';
    return 'ipe_purple';
  }
  if (biome === 'praia') {
    return r < 0.86 ? 'coqueiro' : 'ipe_yellow';
  }
  if (biome === 'manguezal') {
    return r < 0.55 ? 'coqueiro' : null;
  }
  if (biome === 'restinga') {
    return r < 0.12 ? 'coqueiro' : null;
  }
  if (biome === 'campos-rupestres') {
    return r < 0.08 ? 'araucaria' : null;
  }
  if (biome === 'amazonia') {
    if (r < 0.22) return 'ipe_yellow';
    if (r < 0.36) return 'ipe_purple';
    return 'pau_brasil';
  }
  if (biome === 'sertao') {
    return r < 0.65 ? 'ipe_purple' : 'ipe_yellow';
  }
  if (biome === 'serra') {
    return r < 0.8 ? 'araucaria' : 'ipe_yellow';
  }
  if (biome === 'mata-atlantica') {
    return r < 0.6 ? 'pau_brasil' : 'ipe_purple';
  }
  if (biome === 'cerrado') {
    return r < 0.5 ? 'ipe_yellow' : 'ipe_purple';
  }
  if (biome === 'pantanal') {
    return 'ipe_yellow';
  }
  if (biome === 'caatinga') {
    return 'ipe_purple';
  }
  // Pampa: campo aberto, sem árvores
  return null;
}

function isProtectedFromCaves(wx: number, wz: number): boolean {
  if (wx >= -22 && wx <= 54 && wz >= -36 && wz <= 22) return true;
  if (wx >= -124 && wx <= -102 && wz >= 5 && wz <= 25) return true;
  if (wx >= -10 && wx <= 10 && wz >= 120 && wz <= 138) return true;
  if (wx >= 120 && wx <= 138 && wz >= -6 && wz <= 14) return true;
  if (wx >= -4 && wx <= 3 && wz >= -112 && wz <= 122) return true;
  if (wz >= 5 && wz <= 10 && wx >= -120 && wx <= 73) return true;
  return false;
}

function setLocal(
  blocks: Uint8Array,
  cx: number,
  cz: number,
  wx: number,
  wy: number,
  wz: number,
  id: BlockId,
  overwrite = true,
) {
  const lx = wx - cx * CHUNK_SIZE;
  const lz = wz - cz * CHUNK_SIZE;
  if (lx < 0 || lx >= CHUNK_SIZE || lz < 0 || lz >= CHUNK_SIZE || wy < 0 || wy >= WORLD_HEIGHT) {
    return;
  }
  const idx = (wy * CHUNK_SIZE + lz) * CHUNK_SIZE + lx;
  if (!overwrite && blocks[idx] !== BLOCK_IDS.AIR) return;
  blocks[idx] = id;
}

function stampTree(
  blocks: Uint8Array,
  cx: number,
  cz: number,
  tx: number,
  baseY: number,
  tz: number,
  kind: 'ipe_yellow' | 'ipe_purple' | 'pau_brasil' | 'coqueiro' | 'araucaria',
) {
  if (kind === 'coqueiro') {
    const height = 6 + Math.floor(hash2D(tx, tz) * 3);
    const leanX = hash2D(tx + 5, tz) > 0.5 ? 1 : -1;
    let curX = tx;
    for (let i = 1; i <= height; i++) {
      if (i === 3 || i === 6) curX += leanX;
      setLocal(blocks, cx, cz, curX, baseY + i, tz, BLOCK_IDS.LOG_PALM);
    }
    const topY = baseY + height;
    setLocal(blocks, cx, cz, curX, topY + 1, tz, BLOCK_IDS.LEAVES_GREEN);
    const dirs = [
      [1, 0], [-1, 0], [0, 1], [0, -1],
      [1, 1], [-1, 1], [1, -1], [-1, -1],
    ];
    for (const [dx, dz] of dirs) {
      setLocal(blocks, cx, cz, curX + dx, topY + 1, tz + dz, BLOCK_IDS.LEAVES_GREEN);
      setLocal(blocks, cx, cz, curX + dx * 2, topY, tz + dz * 2, BLOCK_IDS.LEAVES_GREEN);
    }
    setLocal(blocks, cx, cz, curX + 1, topY, tz, BLOCK_IDS.LOG_PAU_BRASIL, false);
    setLocal(blocks, cx, cz, curX, topY, tz + 1, BLOCK_IDS.LOG_PAU_BRASIL, false);
    return;
  }

  if (kind === 'araucaria') {
    const height = 10 + Math.floor(hash2D(tx, tz) * 4);
    for (let i = 1; i <= height; i++) {
      setLocal(blocks, cx, cz, tx, baseY + i, tz, BLOCK_IDS.LOG_PAU_BRASIL);
    }
    const topY = baseY + height;
    for (let dx = -3; dx <= 3; dx++) {
      for (let dz = -3; dz <= 3; dz++) {
        const d = Math.abs(dx) + Math.abs(dz);
        if (d <= 4 && !(Math.abs(dx) === 3 && Math.abs(dz) === 3)) {
          setLocal(blocks, cx, cz, tx + dx, topY, tz + dz, BLOCK_IDS.LEAVES_GREEN, false);
        }
        if (d <= 2) {
          setLocal(blocks, cx, cz, tx + dx, topY + 1, tz + dz, BLOCK_IDS.LEAVES_GREEN, false);
        }
      }
    }
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        if (Math.abs(dx) + Math.abs(dz) <= 3 && (dx !== 0 || dz !== 0)) {
          setLocal(blocks, cx, cz, tx + dx, topY - 2, tz + dz, BLOCK_IDS.LEAVES_GREEN, false);
        }
      }
    }
    return;
  }

  const leafBlock =
    kind === 'ipe_yellow'
      ? BLOCK_IDS.LEAVES_IPE_YELLOW
      : kind === 'ipe_purple'
        ? BLOCK_IDS.LEAVES_IPE_PURPLE
        : BLOCK_IDS.LEAVES_GREEN;
  const height = kind === 'pau_brasil' ? 6 : 5;
  for (let i = 1; i <= height; i++) {
    setLocal(blocks, cx, cz, tx, baseY + i, tz, BLOCK_IDS.LOG_PAU_BRASIL);
  }
  const cy = baseY + height;
  for (let dy = -1; dy <= 2; dy++) {
    const radius = dy === 2 ? 1 : 2;
    for (let dx = -radius; dx <= radius; dx++) {
      for (let dz = -radius; dz <= radius; dz++) {
        if (Math.abs(dx) === radius && Math.abs(dz) === radius && dy !== 0) continue;
        setLocal(blocks, cx, cz, tx + dx, cy + dy, tz + dz, leafBlock, false);
      }
    }
  }
}

/** Plantações da vila: milho, mandioca e feijão na roça da praça; café e cana na roça do oeste. */
function cropAt(wx: number, wz: number): BlockId | null {
  if (wx >= 3 && wx <= 10 && wz >= -19 && wz <= -14) {
    if (wz <= -18) return BLOCK_IDS.CROP_MILHO;
    if (wz <= -16) return BLOCK_IDS.CROP_MANDIOCA;
    return BLOCK_IDS.CROP_FEIJAO;
  }
  if (wx >= -22 && wx <= -19 && wz >= 10 && wz <= 19) {
    return wz <= 13 ? BLOCK_IDS.CROP_CAFE : BLOCK_IDS.CROP_CANA;
  }
  return null;
}

function stampHouse(
  blocks: Uint8Array,
  cx: number,
  cz: number,
  hx: number,
  hz: number,
  w: number,
  d: number,
  wallBlock: BlockId,
  baseY = BASE_GROUND_Y + 1,
) {
  const h = 4;
  for (let y = 0; y < h; y++) {
    for (let dx = 0; dx < w; dx++) {
      for (let dz = 0; dz < d; dz++) {
        const isEdge = dx === 0 || dx === w - 1 || dz === 0 || dz === d - 1;
        if (!isEdge) {
          setLocal(blocks, cx, cz, hx + dx, baseY + y, hz + dz, BLOCK_IDS.AIR);
          continue;
        }
        if (dz === d - 1 && dx === Math.floor(w / 2) && (y === 0 || y === 1)) {
          setLocal(blocks, cx, cz, hx + dx, baseY + y, hz + dz, BLOCK_IDS.AIR);
          continue;
        }
        if (y === 1 && (dx === 1 || dx === w - 2) && (dz === 0 || dz === d - 1)) {
          setLocal(blocks, cx, cz, hx + dx, baseY + y, hz + dz, BLOCK_IDS.GLASS);
          continue;
        }
        setLocal(blocks, cx, cz, hx + dx, baseY + y, hz + dz, wallBlock);
      }
    }
  }
  for (let dx = 0; dx < w; dx++) {
    for (let dz = 0; dz < d; dz++) {
      setLocal(blocks, cx, cz, hx + dx, baseY - 1, hz + dz, BLOCK_IDS.WOOD_PLANKS);
    }
  }
  for (let layer = 0; layer <= 2; layer++) {
    for (let dx = -1 + layer; dx <= w - layer; dx++) {
      for (let dz = -1 + layer; dz <= d - layer; dz++) {
        setLocal(blocks, cx, cz, hx + dx, baseY + h + layer, hz + dz, BLOCK_IDS.CLAY_TILE);
      }
    }
  }
  setLocal(blocks, cx, cz, hx + Math.floor(w / 2), baseY + h - 1, hz + Math.floor(d / 2), BLOCK_IDS.LANTERN);
}

export function generateChunkVoxels(cx: number, cz: number): Uint8Array {
  const blocks = new Uint8Array(CHUNK_SIZE * WORLD_HEIGHT * CHUNK_SIZE);
  const startX = cx * CHUNK_SIZE;
  const startZ = cz * CHUNK_SIZE;

  // 1. Base terrain, tall mountains, deep 3D caves & underground minerals
  for (let lx = 0; lx < CHUNK_SIZE; lx++) {
    const wx = startX + lx;
    for (let lz = 0; lz < CHUNK_SIZE; lz++) {
      const wz = startZ + lz;
      const biome = getBiomeAt(wx, wz);
      const h = getTerrainHeight(wx, wz);
      const protectedZone = isProtectedFromCaves(wx, wz);

      // Estimate local slope for exposed mountain cliffs
      const hEast = getTerrainHeight(wx + 1, wz);
      const hSouth = getTerrainHeight(wx, wz + 1);
      const steepCliff = Math.max(Math.abs(h - hEast), Math.abs(h - hSouth)) >= 2;

      for (let y = 0; y < WORLD_HEIGHT; y++) {
        let block: BlockId = BLOCK_IDS.AIR;
        if (y === 0) {
          block = BLOCK_IDS.STONE;
        } else if (y < h - 3) {
          block = BLOCK_IDS.STONE;
        } else if (y < h) {
          if (h >= BASE_GROUND_Y + 19 || steepCliff) {
            // Três camadas de terra sob a grama; o miolo continua de pedra
            block = y >= h - 3 ? BLOCK_IDS.DIRT : BLOCK_IDS.STONE;
          } else {
            block = biome === 'praia' ? BLOCK_IDS.SAND : BLOCK_IDS.DIRT;
          }
        } else if (y === h) {
          if (h >= BASE_GROUND_Y + 23) {
            block = BLOCK_IDS.SNOW_PEAK;
          } else if (h >= BASE_GROUND_Y + 17 && steepCliff) {
            block = BLOCK_IDS.GRASS;
          } else if (h <= WATER_LEVEL + 1 && biome === 'praia') {
            block = BLOCK_IDS.SAND;
          } else if (biome === 'praia') {
            block = xIslandGrass(wx, wz, h) ? BLOCK_IDS.GRASS : BLOCK_IDS.SAND;
          } else if (biome === 'pantanal' && h < WATER_LEVEL) {
            block = BLOCK_IDS.DIRT;
          } else if (biome === 'manguezal') {
            block = BLOCK_IDS.DIRT;
          } else if (biome === 'restinga') {
            block = BLOCK_IDS.SAND;
          } else if (biome === 'campos-rupestres') {
            block = BLOCK_IDS.CHALK_TURF;
          } else if (biome === 'sertao' || biome === 'caatinga') {
            block = hash2D(wx, wz) > 0.72 ? BLOCK_IDS.SAND : BLOCK_IDS.DIRT;
          } else {
            block = BLOCK_IDS.GRASS;
          }
        } else if (y <= WATER_LEVEL) {
          block = BLOCK_IDS.WATER;
        }

        // Deep 3D Caves & Underground Minerals (y = 2..h-2)
        if (block === BLOCK_IDS.STONE || block === BLOCK_IDS.DIRT) {
          const canCarveDepth = protectedZone ? y >= 2 && y <= 11 : y >= 2 && y <= h - 1;
          const avoidOceanFlood = biome === 'praia' && y > WATER_LEVEL - 5 && y >= h - 4;
          if (canCarveDepth && !avoidOceanFlood) {
            const c1 = Math.abs(fbm3D(wx * 0.058, y * 0.088, wz * 0.058) - 0.5);
            const c2 = Math.abs(fbm3D(wx * 0.042 + 71.3, y * 0.072 - 19.1, wz * 0.042 + 12.7) - 0.5);
            // Túneis e câmaras fundas, de y = 3 até y = 30
            const cavernBoost = y >= 3 && y <= 30 ? 0.018 : 0;
            const carveSurface = !protectedZone && y >= h - 3 && Math.abs(wx) > 26 && Math.abs(wz) > 26;
            if ((c1 < 0.055 + cavernBoost && c2 < 0.14) || (carveSurface && c1 < 0.045 && c2 < 0.08)) {
              block = BLOCK_IDS.AIR;
            }
          }

          // Depth-tiered Mineral Veins inside Stone
          if (block === BLOCK_IDS.STONE && y >= 2 && y <= h - 3) {
            const oreCluster = valueNoise3D(wx * 0.24 + 17.5, y * 0.24 - 9.2, wz * 0.24 + 33.1);
            const oreRoll = hash3D(wx * 7, y * 13, wz * 11);
            // Rare topaz veins: only in the deep cave band (y = 3..9)
            const veinNoise = valueNoise3D(wx * 0.3 + 91.7, y * 0.3 + 12.3, wz * 0.3 - 40.2);
            const veinRoll = hash3D(wx * 17, y * 19, wz * 23);
            if (y >= 3 && y <= 9 && veinNoise > 0.88 && veinRoll > 0.5) {
              block = BLOCK_IDS.TOPAZ_ORE;
            } else if (y >= 2 && y <= 5 && oreCluster > 0.76 && oreRoll > 0.62) {
              block = BLOCK_IDS.DIAMOND_ORE;
            } else if (y >= 4 && y <= ORE_TOP && (biome === 'amazonia' || biome === 'serra') && oreCluster > 0.74 && oreRoll > 0.55) {
              block = BLOCK_IDS.EMERALD_ORE;
            } else if (y >= 6 && y <= ORE_TOP && oreCluster > 0.71 && oreRoll > 0.52) {
              block = BLOCK_IDS.GOLD_ORE;
            } else if (y >= 6 && y <= ORE_TOP && oreCluster > 0.66 && oreRoll > 0.48) {
              block = BLOCK_IDS.IRON_ORE;
            } else if (y >= 8 && y <= ORE_TOP && oreCluster > 0.61 && oreRoll > 0.42) {
              block = BLOCK_IDS.COAL_ORE;
            }
            // Novos veios raros, cada um em uma faixa de profundidade própria
            if (block === BLOCK_IDS.STONE) {
              if (y >= 2 && y <= 12 && valueNoise3D(wx * 0.3 + 51.2, y * 0.3 - 77.9, wz * 0.3 - 14.6) > 0.87 && hash3D(wx * 29, y * 31, wz * 37) > 0.5) {
                block = BLOCK_IDS.AMETISTA_ORE;
              } else if (y >= 5 && y <= ORE_TOP && valueNoise3D(wx * 0.3 + 203.4, y * 0.3 - 61.7, wz * 0.3 + 88.8) > 0.87 && hash3D(wx * 41, y * 43, wz * 47) > 0.5) {
                block = BLOCK_IDS.TURMALINA_ORE;
              } else if (y >= 8 && y <= ORE_TOP && valueNoise3D(wx * 0.3 - 130.5, y * 0.3 + 40.1, wz * 0.3 + 217.3) > 0.88 && hash3D(wx * 53, y * 59, wz * 61) > 0.5) {
                block = BLOCK_IDS.AGUA_MARINHA_ORE;
              }
            }
          }
        }

        if (block !== BLOCK_IDS.AIR) {
          blocks[(y * CHUNK_SIZE + lz) * CHUNK_SIZE + lx] = block;
        }
      }
    }
  }

  // Altar Antigo: raro, escondido na pedra funda; ao quebrar, solta o Fogo Fátuo
  if (hash2D(cx * 3.7 + 11, cz * 5.3 - 7) > 0.9) {
    const ax = 4 + Math.floor(hash2D(cx, cz + 2) * 8);
    const az = 4 + Math.floor(hash2D(cx + 2, cz) * 8);
    const idx = (9 * CHUNK_SIZE + az) * CHUNK_SIZE + ax;
    if (blocks[idx] === BLOCK_IDS.STONE) blocks[idx] = BLOCK_IDS.ALTAR_TESOURO;
  }

  // 2. Vila Brasilis, Campinho, Roads, and Airstrip (y = BASE_GROUND_Y = 18)
  if (startX + CHUNK_SIZE >= -24 && startX <= 56 && startZ + CHUNK_SIZE >= -38 && startZ <= 24) {
    for (let lx = 0; lx < CHUNK_SIZE; lx++) {
      const wx = startX + lx;
      for (let lz = 0; lz < CHUNK_SIZE; lz++) {
        const wz = startZ + lz;

        if (wx >= -5 && wx <= 5 && wz >= -5 && wz <= 5) {
          setLocal(blocks, cx, cz, wx, BASE_GROUND_Y, wz, BLOCK_IDS.CALCADA);
        }

        if (wz >= 6 && wz <= 9 && wx >= -18 && wx <= 36) {
          setLocal(blocks, cx, cz, wx, BASE_GROUND_Y, wz, BLOCK_IDS.ASPHALT);
          if ((wz === 7 || wz === 8) && Math.abs(wx) % 4 < 2) {
            setLocal(blocks, cx, cz, wx, BASE_GROUND_Y, wz, BLOCK_IDS.GOLD_EMERALD);
          }
        }

        if (wx >= 14 && wx <= 17 && wz >= -22 && wz <= 6) {
          setLocal(blocks, cx, cz, wx, BASE_GROUND_Y, wz, BLOCK_IDS.ASPHALT);
        }

        if (wx >= 16 && wx <= 52 && wz >= -33 && wz <= -19) {
          setLocal(blocks, cx, cz, wx, BASE_GROUND_Y, wz, BLOCK_IDS.ASPHALT);
          if (wz === -26 && wx >= 18 && wx <= 50 && wx % 4 < 2) {
            setLocal(blocks, cx, cz, wx, BASE_GROUND_Y, wz, BLOCK_IDS.CHALK_TURF);
          }
          if ((wz === -33 || wz === -19) && wx % 8 === 0) {
            setLocal(blocks, cx, cz, wx, BASE_GROUND_Y + 1, wz, BLOCK_IDS.LANTERN);
          }
        }

        const crop = cropAt(wx, wz);
        if (crop !== null) setLocal(blocks, cx, cz, wx, BASE_GROUND_Y, wz, crop);

        if (wx >= -18 && wx <= -6 && wz >= -15 && wz <= -5) {
          const isBorder = wx === -18 || wx === -6 || wz === -15 || wz === -5 || wx === -12;
          setLocal(blocks, cx, cz, wx, BASE_GROUND_Y, wz, isBorder ? BLOCK_IDS.CHALK_TURF : BLOCK_IDS.GRASS);
        }
      }
    }

    // Praça central totem & corner lampiões
    setLocal(blocks, cx, cz, 0, BASE_GROUND_Y + 1, 0, BLOCK_IDS.CALCADA);
    setLocal(blocks, cx, cz, 0, BASE_GROUND_Y + 2, 0, BLOCK_IDS.GOLD_EMERALD);
    setLocal(blocks, cx, cz, 0, BASE_GROUND_Y + 3, 0, BLOCK_IDS.LANTERN);
    for (const [lx, lz] of [[-5, -5], [5, -5], [-5, 5], [5, 5]]) {
      setLocal(blocks, cx, cz, lx, BASE_GROUND_Y + 1, lz, BLOCK_IDS.STONE);
      setLocal(blocks, cx, cz, lx, BASE_GROUND_Y + 2, lz, BLOCK_IDS.LANTERN);
    }

    // Goalposts on Campinho
    for (const gx of [-18, -6]) {
      for (const gz of [-12, -8]) {
        setLocal(blocks, cx, cz, gx, BASE_GROUND_Y + 1, gz, BLOCK_IDS.CHALK_TURF);
        setLocal(blocks, cx, cz, gx, BASE_GROUND_Y + 2, gz, BLOCK_IDS.CHALK_TURF);
      }
      for (let gz = -12; gz <= -8; gz++) {
        setLocal(blocks, cx, cz, gx, BASE_GROUND_Y + 3, gz, BLOCK_IDS.CHALK_TURF);
      }
    }

    // Casinhas Brasileiras in Vila
    stampHouse(blocks, cx, cz, -16, 12, 6, 5, BLOCK_IDS.BRICK_BAIANO, BASE_GROUND_Y + 1);
    stampHouse(blocks, cx, cz, -7, 12, 6, 5, BLOCK_IDS.WOOD_PLANKS, BASE_GROUND_Y + 1);
    stampHouse(blocks, cx, cz, 6, -12, 6, 6, BLOCK_IDS.BRICK_BAIANO, BASE_GROUND_Y + 1);

    // Mobília das casas: biblioteca com estantes e Mesa dos Saberes; casas com cama, baú e fornalha
    const mob = BASE_GROUND_Y + 1;
    const furniture: [number, number, number, BlockId][] = [
      [-15, mob, 13, BLOCK_IDS.BOOKSHELF],
      [-14, mob, 13, BLOCK_IDS.BOOKSHELF],
      [-13, mob, 13, BLOCK_IDS.BOOKSHELF],
      [-12, mob, 13, BLOCK_IDS.BOOKSHELF],
      [-14, mob, 15, BLOCK_IDS.ENCHANT_TABLE],
      [-6, mob, 13, BLOCK_IDS.BED],
      [-3, mob, 13, BLOCK_IDS.CHEST],
      [-6, mob, 15, BLOCK_IDS.CHEST],
      [-3, mob, 15, BLOCK_IDS.FURNACE],
      [7, mob, -11, BLOCK_IDS.BED],
      [7, mob, -8, BLOCK_IDS.CHEST],
      [10, mob, -8, BLOCK_IDS.CHEST],
      [10, mob, -11, BLOCK_IDS.FURNACE],
    ];
    for (const [fx, fy, fz, fb] of furniture) setLocal(blocks, cx, cz, fx, fy, fz, fb);

    // Decorative Ipê-Amarelo trees at Praça entrance
    stampTree(blocks, cx, cz, -8, BASE_GROUND_Y, 2, 'ipe_yellow');
    stampTree(blocks, cx, cz, 9, BASE_GROUND_Y, 2, 'ipe_purple');
  }

  // 2b. Expanded Highways, Pier Copacabana, Amazonia Bridge, Sertão Outpost, Serra Mirante & Farol Island
  if (startX + CHUNK_SIZE >= -126 && startX <= -18 && startZ + CHUNK_SIZE >= 5 && startZ <= 25) {
    for (let lx = 0; lx < CHUNK_SIZE; lx++) {
      const wx = startX + lx;
      if (wx < -124 || wx > -18) continue;
      for (let lz = 0; lz < CHUNK_SIZE; lz++) {
        const wz = startZ + lz;
        if (wz >= 6 && wz <= 9 && wx >= -118) {
          const h = getTerrainHeight(wx, wz);
          setLocal(blocks, cx, cz, wx, h, wz, BLOCK_IDS.ASPHALT);
          setLocal(blocks, cx, cz, wx, h + 1, wz, BLOCK_IDS.AIR);
          setLocal(blocks, cx, cz, wx, h + 2, wz, BLOCK_IDS.AIR);
          if ((wz === 7 || wz === 8) && Math.abs(wx) % 6 < 2) {
            setLocal(blocks, cx, cz, wx, h, wz, BLOCK_IDS.CHALK_TURF);
          }
          if (wz === 6 && Math.abs(wx) % 16 === 0) {
            setLocal(blocks, cx, cz, wx, h + 1, wz, BLOCK_IDS.STONE);
            setLocal(blocks, cx, cz, wx, h + 2, wz, BLOCK_IDS.LANTERN);
          }
        }
        if (wx >= -122 && wx <= -106 && wz >= 10 && wz <= 20) {
          setLocal(blocks, cx, cz, wx, BASE_GROUND_Y + 1, wz, BLOCK_IDS.CALCADA);
        }
      }
    }
    stampHouse(blocks, cx, cz, -120, 12, 6, 5, BLOCK_IDS.BRICK_BAIANO, BASE_GROUND_Y + 2);
  }

  // East Pier Copacabana (x = 52..72, z = 6..9)
  if (startX + CHUNK_SIZE >= 50 && startX <= 74 && startZ + CHUNK_SIZE >= 4 && startZ <= 12) {
    for (let lx = 0; lx < CHUNK_SIZE; lx++) {
      const wx = startX + lx;
      if (wx < 52 || wx > 72) continue;
      for (let lz = 0; lz < CHUNK_SIZE; lz++) {
        const wz = startZ + lz;
        if (wz >= 6 && wz <= 9) {
          const pierY = WATER_LEVEL + 1;
          setLocal(blocks, cx, cz, wx, pierY, wz, BLOCK_IDS.WOOD_PLANKS);
          setLocal(blocks, cx, cz, wx, pierY + 1, wz, BLOCK_IDS.AIR);
          if ((wz === 6 || wz === 9) && wx % 5 === 0) {
            setLocal(blocks, cx, cz, wx, pierY + 1, wz, BLOCK_IDS.LOG_PALM);
            if (wx % 10 === 0) setLocal(blocks, cx, cz, wx, pierY + 2, wz, BLOCK_IDS.LANTERN);
          }
          if (wx % 6 === 0 && (wz === 6 || wz === 9)) {
            for (let py = 10; py < pierY; py++) {
              setLocal(blocks, cx, cz, wx, py, wz, BLOCK_IDS.LOG_PAU_BRASIL);
            }
          }
        }
      }
    }
  }

  // Ilha do Farol (x = 120..138, z = -6..14) + Lighthouse Tower
  if (startX + CHUNK_SIZE >= 118 && startX <= 140 && startZ + CHUNK_SIZE >= -8 && startZ <= 16) {
    for (let lx = 0; lx < CHUNK_SIZE; lx++) {
      const wx = startX + lx;
      for (let lz = 0; lz < CHUNK_SIZE; lz++) {
        const wz = startZ + lz;
        if (wx >= 127 && wx <= 131 && wz >= 2 && wz <= 6) {
          setLocal(blocks, cx, cz, wx, BASE_GROUND_Y - 1, wz, BLOCK_IDS.CALCADA);
        }
        if (wx >= 128 && wx <= 130 && wz >= 3 && wz <= 5) {
          for (let y = BASE_GROUND_Y; y <= BASE_GROUND_Y + 12; y++) {
            const isBand = Math.floor((y - BASE_GROUND_Y) / 3) % 2 === 0;
            const isTop = y >= BASE_GROUND_Y + 10;
            const bId = isTop
              ? y === BASE_GROUND_Y + 11
                ? BLOCK_IDS.LANTERN
                : BLOCK_IDS.GOLD_EMERALD
              : isBand
                ? BLOCK_IDS.BRICK_BAIANO
                : BLOCK_IDS.CALCADA;
            setLocal(blocks, cx, cz, wx, y, wz, bId);
          }
        }
      }
    }
    stampTree(blocks, cx, cz, 123, BASE_GROUND_Y - 1, 0, 'coqueiro');
    stampTree(blocks, cx, cz, 134, BASE_GROUND_Y - 1, 9, 'coqueiro');
  }

  // North Road & Ponte do Rio Amazonas (x = -2..1, z = -112..-5)
  if (startX + CHUNK_SIZE >= -4 && startX <= 20 && startZ + CHUNK_SIZE >= -114 && startZ <= -4) {
    for (let lx = 0; lx < CHUNK_SIZE; lx++) {
      const wx = startX + lx;
      for (let lz = 0; lz < CHUNK_SIZE; lz++) {
        const wz = startZ + lz;
        if (wx >= -2 && wx <= 1 && wz >= -110 && wz <= -6) {
          const isBridgeZone = wz <= -56 && wz >= -88;
          if (isBridgeZone) {
            setLocal(blocks, cx, cz, wx, BASE_GROUND_Y, wz, BLOCK_IDS.WOOD_PLANKS);
            setLocal(blocks, cx, cz, wx, BASE_GROUND_Y + 1, wz, BLOCK_IDS.AIR);
            setLocal(blocks, cx, cz, wx, BASE_GROUND_Y + 2, wz, BLOCK_IDS.AIR);
            if ((wx === -2 || wx === 1) && Math.abs(wz) % 6 === 0) {
              for (let py = 11; py < BASE_GROUND_Y; py++) {
                setLocal(blocks, cx, cz, wx, py, wz, BLOCK_IDS.LOG_PAU_BRASIL);
              }
              setLocal(blocks, cx, cz, wx, BASE_GROUND_Y + 1, wz, BLOCK_IDS.LANTERN);
            }
          } else {
            const h = getTerrainHeight(wx, wz);
            setLocal(blocks, cx, cz, wx, h, wz, BLOCK_IDS.ASPHALT);
            setLocal(blocks, cx, cz, wx, h + 1, wz, BLOCK_IDS.AIR);
            setLocal(blocks, cx, cz, wx, h + 2, wz, BLOCK_IDS.AIR);
          }
        }
        if (wx >= 8 && wx <= 16 && wz >= -70 && wz <= -64) {
          setLocal(blocks, cx, cz, wx, WATER_LEVEL + 1, wz, BLOCK_IDS.WOOD_PLANKS);
          setLocal(blocks, cx, cz, wx, WATER_LEVEL + 2, wz, BLOCK_IDS.AIR);
          if (wx === 8 && wz === -64) {
            setLocal(blocks, cx, cz, wx, WATER_LEVEL + 2, wz, BLOCK_IDS.LANTERN);
          }
        }
      }
    }
    stampHouse(blocks, cx, cz, 4, -96, 6, 5, BLOCK_IDS.WOOD_PLANKS, BASE_GROUND_Y + 1);
  }

  // South Road & Mirante da Serra (x = -10..10, z = 10..138)
  if (startX + CHUNK_SIZE >= -12 && startX <= 12 && startZ + CHUNK_SIZE >= 10 && startZ <= 140) {
    for (let lx = 0; lx < CHUNK_SIZE; lx++) {
      const wx = startX + lx;
      for (let lz = 0; lz < CHUNK_SIZE; lz++) {
        const wz = startZ + lz;
        if (wx >= -2 && wx <= 1 && wz >= 10 && wz <= 122) {
          const h = getTerrainHeight(wx, wz);
          setLocal(blocks, cx, cz, wx, h, wz, BLOCK_IDS.ASPHALT);
          setLocal(blocks, cx, cz, wx, h + 1, wz, BLOCK_IDS.AIR);
          setLocal(blocks, cx, cz, wx, h + 2, wz, BLOCK_IDS.AIR);
          if (wx === -2 && wz % 14 === 0) {
            setLocal(blocks, cx, cz, wx, h + 1, wz, BLOCK_IDS.LANTERN);
          }
        }
        if (wx >= -8 && wx <= 8 && wz >= 122 && wz <= 136) {
          setLocal(blocks, cx, cz, wx, BASE_GROUND_Y + 16, wz, BLOCK_IDS.CALCADA);
        }
      }
    }
    setLocal(blocks, cx, cz, 2, BASE_GROUND_Y + 17, 134, BLOCK_IDS.STONE);
    setLocal(blocks, cx, cz, 2, BASE_GROUND_Y + 18, 134, BLOCK_IDS.GOLD_EMERALD);
    setLocal(blocks, cx, cz, 2, BASE_GROUND_Y + 19, 134, BLOCK_IDS.LANTERN);
    stampHouse(blocks, cx, cz, -8, 126, 6, 5, BLOCK_IDS.WOOD_PLANKS, BASE_GROUND_Y + 17);
  }

  // 3. Procedural Trees across chunks (skip snowy peaks above y = 39)
  for (let wx = startX - 4; wx < startX + CHUNK_SIZE + 4; wx++) {
    for (let wz = startZ - 4; wz < startZ + CHUNK_SIZE + 4; wz++) {
      if (Math.abs(wx) % 5 !== 2 || Math.abs(wz) % 5 !== 2) continue;
      if (wx >= -21 && wx <= 55 && wz >= -37 && wz <= 21) continue;
      if (wz >= 4 && wz <= 11 && wx >= -122 && wx <= 74) continue;
      if (wx >= -4 && wx <= 3 && wz >= -112 && wz <= 124) continue;
      if (wx >= -125 && wx <= -100 && wz >= 4 && wz <= 26) continue;
      if (wx >= -11 && wx <= 11 && wz >= 119 && wz <= 139) continue;
      if (wx >= 119 && wx <= 139 && wz >= -7 && wz <= 15) continue;

      const biome = getBiomeAt(wx, wz);
      const density =
        biome === 'amazonia' ? 0.56
        : biome === 'mata-atlantica' ? 0.52
        : biome === 'serra' ? 0.44
        : biome === 'praia' ? 0.38
        : biome === 'cerrado' ? 0.16
        : biome === 'pantanal' ? 0.12
        : biome === 'caatinga' ? 0.06
        : biome === 'pampa' ? 0.02
        : 0.24;
      const r = hash2D(wx * 13 + 7, wz * 29 - 11);
      if (r > density) continue;

      const jx = wx + Math.floor((hash2D(wx, wz + 1) - 0.5) * 3);
      const jz = wz + Math.floor((hash2D(wx + 1, wz) - 0.5) * 3);
      const h = getTerrainHeight(jx, jz);
      if (h <= WATER_LEVEL + 1 || h >= BASE_GROUND_Y + 21) continue;

      const treeType = getTreeTypeForBiome(biome, jx, jz);
      if (treeType) {
        stampTree(blocks, cx, cz, jx, h, jz, treeType);
      }
    }
  }

  return blocks;
}

function xIslandGrass(wx: number, _wz: number, h: number): boolean {
  return wx > 85 && h >= WATER_LEVEL + 4;
}

/** Onde o jogador nasce: na Amazônia, longe da Vila Brasilis (cerca de 230 blocos). */
export const PLAYER_SPAWN = { x: -224, z: -56 };

export const TELEPORT_LOCATIONS = [
  { name: 'Vila Brasilis', x: 2, z: 2, desc: 'Praça central e casinhas' },
  { name: 'Pista de Pouso', x: 24, z: -26, desc: 'Hangar com Teco-Teco e Tucano' },
  { name: 'Pier da Praia', x: 56, z: 4, desc: 'Areia, Buggy e Lancha Copacabana' },
  { name: 'Ilha do Farol', x: 124, z: 4, desc: 'Arquipélago no Oceano Atlântico' },
  { name: 'Rio Amazonas & Ponte', x: 4, z: -74, desc: 'Ponte amazônica, porto e floresta' },
  { name: 'Chapada do Sertão', x: -112, z: 12, desc: 'Terra roxa, cânions e cavernas' },
  { name: 'Mirante da Serra', x: 2, z: 122, desc: 'Montanhas nevadas e araucárias' },
];


// ---------- Dimensões: Mata Encantada e Arena do Curupira ----------
export type DimensionId = 'overworld' | 'mata' | 'arena';

export const DIM_NAMES: Record<DimensionId, string> = {
  overworld: 'Mundo Aberto',
  mata: 'Mata Encantada',
  arena: 'Arena do Curupira',
};

export const DIM_SPAWN: Record<DimensionId, { x: number; z: number }> = {
  overworld: { x: 0, z: 0 },
  mata: { x: -1.5, z: 0.5 },
  arena: { x: -15.5, z: 0.5 },
};

export const PORTAL_TARGETS: Record<number, DimensionId> = {
  [BLOCK_IDS.PORTAL_TO_OVERWORLD]: 'overworld',
  [BLOCK_IDS.PORTAL_TO_TESOURO]: 'mata',
  [BLOCK_IDS.PORTAL_TO_SOMBRIA]: 'arena',
};

/** Totem da Mata: onde a Pegada Invertida aparece, longe do portal de entrada. */
export const MATA_TOTEM = { x: 40, z: 40 };

type MataZone = 'pantano' | 'cerrado' | 'caatinga' | 'floresta';

/** Quatro biomas da Mata Encantada: cada um com terreno e árvores próprios. */
function mataZone(wx: number, wz: number): MataZone {
  const n = fbm2D(wx * 0.024 + 900, wz * 0.024 - 400, 2);
  // Limites nos quartis do ruído: cada bioma ocupa cerca de um quarto da Mata
  if (n < 0.371) return 'pantano';
  if (n < 0.489) return 'cerrado';
  if (n < 0.601) return 'caatinga';
  return 'floresta';
}

function mataHeight(wx: number, wz: number): number {
  return BASE_GROUND_Y + Math.round((fbm2D(wx * 0.035 + 130, wz * 0.035 - 70, 3) - 0.5) * 18);
}

function generateMataChunk(cx: number, cz: number): Uint8Array {
  const blocks = new Uint8Array(CHUNK_SIZE * WORLD_HEIGHT * CHUNK_SIZE);
  const startX = cx * CHUNK_SIZE;
  const startZ = cz * CHUNK_SIZE;
  const put = (lx: number, y: number, lz: number, block: number) => {
    if (y < 1 || y >= WORLD_HEIGHT) return;
    blocks[(y * CHUNK_SIZE + lz) * CHUNK_SIZE + lx] = block;
  };

  for (let lx = 0; lx < CHUNK_SIZE; lx++) {
    const wx = startX + lx;
    for (let lz = 0; lz < CHUNK_SIZE; lz++) {
      const wz = startZ + lz;
      const zone = mataZone(wx, wz);
      const nearSpawn = Math.hypot(wx + 1.5, wz - 0.5) < 14;
      const nearTotem = Math.hypot(wx - MATA_TOTEM.x, wz - MATA_TOTEM.z) < 6;

      // Poços sem fundo: o perigo da Mata. Longe do ponto de entrada e do totem.
      const pit = !nearSpawn && !nearTotem && fbm2D(wx * 0.09 - 50, wz * 0.09 + 80, 2) > 0.74;
      const h = pit ? BASE_GROUND_Y - 14 : mataHeight(wx, wz);
      const top =
        zone === 'pantano' ? BLOCK_IDS.DIRT :
        zone === 'cerrado' ? BLOCK_IDS.SAND :
        zone === 'caatinga' ? BLOCK_IDS.CHALK_TURF :
        BLOCK_IDS.GRASS;

      for (let y = 1; y <= h; y++) {
        let block: number = BLOCK_IDS.STONE;
        if (y === h) block = top;
        else if (y >= h - 3) block = zone === 'cerrado' ? BLOCK_IDS.SAND : BLOCK_IDS.DIRT;

        // Cavernas fundas (sem tocar a superfície)
        if (block === BLOCK_IDS.STONE && y >= 2 && y <= h - 4) {
          const c1 = Math.abs(fbm3D(wx * 0.06 + 33, y * 0.09, wz * 0.06 - 21) - 0.5);
          if (c1 < 0.06) block = BLOCK_IDS.AIR;
        }
        // Cristais: minério da Mata, espalhado pela pedra funda
        if (block === BLOCK_IDS.STONE && y >= 2 && y <= 30) {
          const cluster = valueNoise3D(wx * 0.25 + 11, y * 0.25 + 5, wz * 0.25 - 9);
          if (cluster > 0.8 && hash3D(wx * 31, y * 37, wz * 41) > 0.45) block = BLOCK_IDS.MATA_CRISTAL_ORE;
        }
        put(lx, y, lz, block);
      }

      // Pântano: poças d'água escura nos pontos baixos
      if (zone === 'pantano' && !pit && h < BASE_GROUND_Y - 2) {
        for (let y = h + 1; y <= BASE_GROUND_Y - 3; y++) put(lx, y, lz, BLOCK_IDS.WATER);
      }

      // Árvores do biome floresta
      if (zone === 'floresta' && !pit && !nearSpawn && hash2D(wx * 7, wz * 13) > 0.93) {
        stampTree(blocks, cx, cz, wx, h, wz, 'ipe_purple');
      }

      // Portal de retorno ao Mundo Aberto e o Totem da Mata
      if (wx === -3 && wz === 0) put(lx, h + 1, lz, BLOCK_IDS.PORTAL_TO_OVERWORLD);
      if (wx === MATA_TOTEM.x && wz === MATA_TOTEM.z) {
        put(lx, h, lz, BLOCK_IDS.STONE);
        put(lx, h + 1, lz, BLOCK_IDS.ALTAR_MATA);
      }
    }
  }
  return blocks;
}

function generateArenaChunk(cx: number, cz: number): Uint8Array {
  const blocks = new Uint8Array(CHUNK_SIZE * WORLD_HEIGHT * CHUNK_SIZE);
  const startX = cx * CHUNK_SIZE;
  const startZ = cz * CHUNK_SIZE;
  const put = (lx: number, y: number, lz: number, block: number) => {
    if (y < 1 || y >= WORLD_HEIGHT) return;
    blocks[(y * CHUNK_SIZE + lz) * CHUNK_SIZE + lx] = block;
  };
  for (let lx = 0; lx < CHUNK_SIZE; lx++) {
    const wx = startX + lx;
    for (let lz = 0; lz < CHUNK_SIZE; lz++) {
      const wz = startZ + lz;
      // Arena fechada com piso acima da água; o Curupira fica lá dentro
      const ring = Math.max(Math.abs(wx), Math.abs(wz));
      if (ring <= 20) {
        for (let y = 1; y <= 21; y++) put(lx, y, lz, BLOCK_IDS.STONE);
        put(lx, 22, lz, BLOCK_IDS.ASPHALT);
      } else if (ring <= 22) {
        for (let y = 1; y <= 30; y++) put(lx, y, lz, BLOCK_IDS.STONE);
      }
      // Portal de retorno ao Mundo Aberto, perto de onde se nasce na arena
      if (wx === -18 && wz === 0) put(lx, 23, lz, BLOCK_IDS.PORTAL_TO_OVERWORLD);
    }
  }
  return blocks;
}

export function generateDimensionChunk(cx: number, cz: number, dim: DimensionId): Uint8Array {
  if (dim === 'overworld') return generateChunkVoxels(cx, cz);
  if (dim === 'mata') return generateMataChunk(cx, cz);
  return generateArenaChunk(cx, cz);
}
