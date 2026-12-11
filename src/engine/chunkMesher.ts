import * as THREE from 'three';
import { BLOCK_DEFS, BLOCK_IDS } from '../shared/types.ts';
import { CHUNK_SIZE, WORLD_HEIGHT } from './noise.ts';
import { getBlockFaceTile, getTileUVRect, type WorldMaterials } from './textures.ts';

interface FaceDef {
  dir: [number, number, number];
  faceKind: 'top' | 'bottom' | 'side';
  shade: number;
  corners: [number, number, number][];
}

const FACES: FaceDef[] = [
  {
    dir: [0, 1, 0],
    faceKind: 'top',
    shade: 1.0,
    corners: [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]],
  },
  {
    dir: [0, -1, 0],
    faceKind: 'bottom',
    shade: 0.55,
    corners: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]],
  },
  {
    dir: [1, 0, 0],
    faceKind: 'side',
    shade: 0.84,
    corners: [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]],
  },
  {
    dir: [-1, 0, 0],
    faceKind: 'side',
    shade: 0.78,
    corners: [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]],
  },
  {
    dir: [0, 0, 1],
    faceKind: 'side',
    shade: 0.9,
    corners: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]],
  },
  {
    dir: [0, 0, -1],
    faceKind: 'side',
    shade: 0.72,
    corners: [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]],
  },
];

// Precomputed flat lookup tables for ultra-fast chunk meshing
const IS_TRANSPARENT = new Uint8Array(256);
const UV_TABLE = new Float32Array(256 * 3 * 4); // [blockId * 12 + faceKindIdx * 4]
const FACE_KIND_IDX: Record<'top' | 'bottom' | 'side', number> = { top: 0, bottom: 1, side: 2 };

IS_TRANSPARENT[0] = 1;
for (let id = 1; id < 256; id++) {
  const def = BLOCK_DEFS[id];
  if (!def || def.transparent) IS_TRANSPARENT[id] = 1;
  if (def && id !== BLOCK_IDS.AIR && id !== BLOCK_IDS.WATER && id !== BLOCK_IDS.GLASS) {
    (['top', 'bottom', 'side'] as const).forEach((fk, fIdx) => {
      const tile = getBlockFaceTile(id, fk);
      const [u0, v0, u1, v1] = getTileUVRect(tile);
      const off = (id * 3 + fIdx) * 4;
      UV_TABLE[off] = u0;
      UV_TABLE[off + 1] = v0;
      UV_TABLE[off + 2] = u1;
      UV_TABLE[off + 3] = v1;
    });
  }
}

export interface ChunkMeshGroup {
  group: THREE.Group;
  opaqueMesh: THREE.Mesh | null;
  waterMesh: THREE.Mesh | null;
  glassMesh: THREE.Mesh | null;
}

export function buildChunkMesh(
  cx: number,
  cz: number,
  chunkBlocks: Uint8Array,
  getBlockAtWorld: (wx: number, wy: number, wz: number) => number,
  materials: WorldMaterials,
): ChunkMeshGroup {
  const opPos: number[] = [];
  const opNorm: number[] = [];
  const opUv: number[] = [];
  const opCol: number[] = [];
  const opIdx: number[] = [];

  const watPos: number[] = [];
  const watNorm: number[] = [];
  const watIdx: number[] = [];

  const glsPos: number[] = [];
  const glsNorm: number[] = [];
  const glsIdx: number[] = [];

  const startX = cx * CHUNK_SIZE;
  const startZ = cz * CHUNK_SIZE;
  const sliceStride = CHUNK_SIZE * CHUNK_SIZE;

  // Find highest non-air voxel Y in this chunk to skip upper empty sky rows
  let maxY = 0;
  for (let i = chunkBlocks.length - 1; i >= 0; i--) {
    if (chunkBlocks[i] !== 0) {
      maxY = Math.floor(i / sliceStride);
      break;
    }
  }

  for (let y = 0; y <= maxY; y++) {
    const yOff = y * sliceStride;
    for (let lz = 0; lz < CHUNK_SIZE; lz++) {
      const wz = startZ + lz;
      const zOff = yOff + lz * CHUNK_SIZE;
      for (let lx = 0; lx < CHUNK_SIZE; lx++) {
        const blockId = chunkBlocks[zOff + lx];
        if (blockId === BLOCK_IDS.AIR) continue;

        const wx = startX + lx;
        const isWater = blockId === BLOCK_IDS.WATER;
        const isGlass = blockId === BLOCK_IDS.GLASS;

        for (let f = 0; f < 6; f++) {
          const face = FACES[f];
          const nx = wx + face.dir[0];
          const ny = y + face.dir[1];
          const nz = wz + face.dir[2];

          let neighbor: number;
          if (ny < 0) {
            neighbor = BLOCK_IDS.STONE;
          } else if (ny >= WORLD_HEIGHT) {
            neighbor = BLOCK_IDS.AIR;
          } else {
            const nlx = lx + face.dir[0];
            const nlz = lz + face.dir[2];
            if (nlx >= 0 && nlx < CHUNK_SIZE && nlz >= 0 && nlz < CHUNK_SIZE) {
              neighbor = chunkBlocks[(ny * CHUNK_SIZE + nlz) * CHUNK_SIZE + nlx];
            } else {
              neighbor = getBlockAtWorld(nx, ny, nz);
            }
          }

          if (isWater) {
            if (neighbor !== BLOCK_IDS.AIR) continue;
            const base = watPos.length / 3;
            const topDrop = face.dir[1] === 1 ? -0.14 : 0;
            for (let cIdx = 0; cIdx < 4; cIdx++) {
              const c = face.corners[cIdx];
              watPos.push(lx + c[0], y + c[1] + (c[1] === 1 ? topDrop : 0), lz + c[2]);
              watNorm.push(face.dir[0], face.dir[1], face.dir[2]);
            }
            watIdx.push(base, base + 1, base + 2, base, base + 2, base + 3);
            continue;
          }

          if (isGlass) {
            if (neighbor === BLOCK_IDS.GLASS || !IS_TRANSPARENT[neighbor]) continue;
            const base = glsPos.length / 3;
            for (let cIdx = 0; cIdx < 4; cIdx++) {
              const c = face.corners[cIdx];
              glsPos.push(lx + c[0], y + c[1], lz + c[2]);
              glsNorm.push(face.dir[0], face.dir[1], face.dir[2]);
            }
            glsIdx.push(base, base + 1, base + 2, base, base + 2, base + 3);
            continue;
          }

          if (!IS_TRANSPARENT[neighbor]) continue;

          const uvOff = (blockId * 3 + FACE_KIND_IDX[face.faceKind]) * 4;
          const u0 = UV_TABLE[uvOff];
          const v0 = UV_TABLE[uvOff + 1];
          const u1 = UV_TABLE[uvOff + 2];
          const v1 = UV_TABLE[uvOff + 3];
          const base = opPos.length / 3;
          // Lava brilha forte (como a lanterna, mas mais): o lago de lava
          // e os rios do vulcão ficam laranja vivo mesmo dentro da caverna.
          const boost = blockId === BLOCK_IDS.LANTERN ? 1.25 : blockId === BLOCK_IDS.LAVA ? 1.5 : face.shade;

          for (let cIdx = 0; cIdx < 4; cIdx++) {
            const c = face.corners[cIdx];
            opPos.push(lx + c[0], y + c[1], lz + c[2]);
            opNorm.push(face.dir[0], face.dir[1], face.dir[2]);
            opCol.push(boost, boost, boost);
          }

          opUv.push(u0, v0, u1, v0, u1, v1, u0, v1);
          opIdx.push(base, base + 1, base + 2, base, base + 2, base + 3);
        }
      }
    }
  }

  const group = new THREE.Group();
  group.position.set(startX, 0, startZ);

  let opaqueMesh: THREE.Mesh | null = null;
  if (opPos.length > 0) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(opPos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(opNorm, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(opUv, 2));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(opCol, 3));
    geo.setIndex(opIdx);
    geo.computeBoundingSphere();

    opaqueMesh = new THREE.Mesh(geo, materials.opaqueMaterial);
    opaqueMesh.castShadow = true;
    opaqueMesh.receiveShadow = true;
    group.add(opaqueMesh);
  }

  let waterMesh: THREE.Mesh | null = null;
  if (watPos.length > 0) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(watPos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(watNorm, 3));
    geo.setIndex(watIdx);
    geo.computeBoundingSphere();

    waterMesh = new THREE.Mesh(geo, materials.waterMaterial);
    waterMesh.receiveShadow = true;
    waterMesh.renderOrder = 2;
    group.add(waterMesh);
  }

  let glassMesh: THREE.Mesh | null = null;
  if (glsPos.length > 0) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(glsPos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(glsNorm, 3));
    geo.setIndex(glsIdx);
    geo.computeBoundingSphere();

    glassMesh = new THREE.Mesh(geo, materials.glassMaterial);
    glassMesh.renderOrder = 3;
    group.add(glassMesh);
  }

  return { group, opaqueMesh, waterMesh, glassMesh };
}

export function disposeChunkMesh(cm: ChunkMeshGroup) {
  if (cm.opaqueMesh) cm.opaqueMesh.geometry.dispose();
  if (cm.waterMesh) cm.waterMesh.geometry.dispose();
  if (cm.glassMesh) cm.glassMesh.geometry.dispose();
}
