import * as THREE from 'three';
import { BLOCK_IDS, ehFolhaArvore } from '../shared/types.ts';
import { CHUNK_SIZE, WATER_LEVEL, WORLD_HEIGHT, WORLD_Y_MIN, getBiomeAt, getTerrainHeight, type BiomeId } from './noise.ts';
import { getBlockFaceTile, getTileUVRect, type WorldMaterials } from './textures.ts';
import type { ChunkMeshGroup } from './chunkMesher.ts';

/**
 * LOD de 3 niveis (pedido do Gilberto 17/12: "perto carrega normal,
 * no meio fica lowpoly e longe sao imagens 2D", igual Minecraft):
 *
 *  - Nivel 0 (perto): malha completa de sempre (chunkMesher).
 *  - Nivel 1 (meio): LOW POLY — so a casca da superficie, celulas
 *    de 2x2 blocos com a textura do bloco do topo e saia lateral
 *    ate a altura do vizinho. Sem caverna/interior/detalhe miudo:
 *    uma fracao dos triangulos, mesma silhueta e cor natural.
 *  - Nivel 2 (anel de fora, lod-mundo 19/12): a mesma casca em
 *    celulas de 4x4 — um quarto dos triangulos do nivel 1. A essa
 *    distancia (48+ blocos, dentro da nevoa) a silhueta e a cor
 *    continuam as mesmas; so o detalhe miudo some, igual Minecraft.
 *  - Nivel 2 (longe): IMAGEM 2D (impostor) — dois planos cruzados
 *    com a silhueta do terreno desenhada num canvas a partir da
 *    altura/bioma (sem gerar o chunk). Custa 4 triangulos por
 *    chunk e estende a vista bem alem do raio de chunks de
 *    verdade, aparecendo chunk a chunk na frente igual Minecraft.
 */

export type NivelLod = 0 | 1 | 2;

/** Topo (y do bloco mais alto nao-ar) de cada coluna do chunk. */
function toposDoChunk(data: Uint16Array): { y: Int16Array; bloco: Uint16Array } {
  const y = new Int16Array(CHUNK_SIZE * CHUNK_SIZE).fill(WORLD_Y_MIN);
  const bloco = new Uint16Array(CHUNK_SIZE * CHUNK_SIZE).fill(BLOCK_IDS.STONE);
  // Varre por camada de cima pra baixo e para quando toda coluna
  // achou o topo: leitura sequencial na memoria (a varredura coluna
  // a coluna pulava de camada em camada) e sem descer ate a
  // rocha-mae em chunk de superficie. Montar o anel low poly andando
  // pelo mundo fica bem mais barato no CPU fraco.
  let faltam = CHUNK_SIZE * CHUNK_SIZE;
  for (let wy = WORLD_HEIGHT - 1; wy >= WORLD_Y_MIN && faltam > 0; wy--) {
    const base = (wy - WORLD_Y_MIN) * CHUNK_SIZE * CHUNK_SIZE;
    for (let i = 0; i < CHUNK_SIZE * CHUNK_SIZE; i++) {
      if (y[i] !== WORLD_Y_MIN) continue;
      const b = data[base + i];
      if (b !== BLOCK_IDS.AIR) { y[i] = wy; bloco[i] = b; faltam--; }
    }
  }
  return { y, bloco };
}

/**
 * Malha LOW POLY do chunk (nivel 1). `alturaVizinho` devolve o topo
 * de uma coluna fora do chunk (para a saia da borda nao abrir vao);
 * sem ele usa a propria borda.
 */
export function buildLowPolyChunkMesh(
  cx: number,
  cz: number,
  data: Uint16Array,
  materials: WorldMaterials,
  alturaVizinho?: (wx: number, wz: number) => number,
  passo = 2,
): ChunkMeshGroup {
  const { y: topo, bloco } = toposDoChunk(data);
  const startX = cx * CHUNK_SIZE;
  const startZ = cz * CHUNK_SIZE;
  const PASSO = passo >= 4 ? 4 : 2;
  const CEL = CHUNK_SIZE / PASSO;

  // Altura/bloco representativos de cada celula 2x2: o mais alto
  // (telhado/copa continuam aparecendo na silhueta).
  const celY = new Int16Array(CEL * CEL);
  const celBloco = new Uint16Array(CEL * CEL);
  for (let cz2 = 0; cz2 < CEL; cz2++) {
    for (let cx2 = 0; cx2 < CEL; cx2++) {
      let melhor = WORLD_Y_MIN;
      let id: number = BLOCK_IDS.STONE;
      for (let dz = 0; dz < PASSO; dz++) {
        for (let dx = 0; dx < PASSO; dx++) {
          const i = (cz2 * PASSO + dz) * CHUNK_SIZE + (cx2 * PASSO + dx);
          if (topo[i] > melhor) { melhor = topo[i]; id = bloco[i]; }
        }
      }
      celY[cz2 * CEL + cx2] = melhor;
      celBloco[cz2 * CEL + cx2] = id;
    }
  }
  const alturaCelula = (cx2: number, cz2: number): number => {
    if (cx2 >= 0 && cx2 < CEL && cz2 >= 0 && cz2 < CEL) return celY[cz2 * CEL + cx2];
    if (alturaVizinho) {
      return alturaVizinho(startX + cx2 * PASSO + 1, startZ + cz2 * PASSO + 1);
    }
    const bx = Math.max(0, Math.min(CEL - 1, cx2));
    const bz = Math.max(0, Math.min(CEL - 1, cz2));
    return celY[bz * CEL + bx];
  };

  const pos: number[] = [];
  const norm: number[] = [];
  const col: number[] = [];
  const uv: number[] = [];
  const tileArr: number[] = [];
  const idx: number[] = [];
  const quad = (
    cantos: [number, number, number][],
    tile: number,
    shade: number,
    normal: [number, number, number],
  ) => {
    const [u0, v0, u1, v1] = getTileUVRect(tile);
    const uvs: [number, number][] = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
    const base = pos.length / 3;
    for (let i = 0; i < 4; i++) {
      pos.push(cantos[i][0], cantos[i][1], cantos[i][2]);
      norm.push(normal[0], normal[1], normal[2]);
      col.push(shade, shade, shade);
      uv.push(uvs[i][0], uvs[i][1]);
      tileArr.push(tile);
    }
    idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  };

  for (let cz2 = 0; cz2 < CEL; cz2++) {
    for (let cx2 = 0; cx2 < CEL; cx2++) {
      const yTopo = celY[cz2 * CEL + cx2];
      const id = celBloco[cz2 * CEL + cx2];
      const x0 = startX + cx2 * PASSO;
      const z0 = startZ + cz2 * PASSO;
      const x1 = x0 + PASSO;
      const z1 = z0 + PASSO;
      const y = yTopo + 1;
      // IMPOSTOR DE ARVORE (27/12, truque foto-longe p/ FPS): celula
      // cuja copa e o topo vira 2 planos cruzados com a textura da
      // folha + tronco cruzado estreito, em vez da caixa da copa
      // (topo + 4 saias). De longe a silhueta continua arvore e sao
      // menos triangulos/pixels que a caixa; de perto o chunk cheio
      // (nivel 0) nao muda nada.
      if (ehFolhaArvore(id)) {
        const cxm = (x0 + x1) / 2; const czm = (z0 + z1) / 2;
        const larg = PASSO * 0.85; // meia-largura da copa-foto
        const yCopaBaixo = y - PASSO * 1.6;
        const yChao = y - PASSO * 2.6;
        const tileFolha = getBlockFaceTile(id, 'side');
        // Chao sob a arvore (fecha o buraco visto de cima).
        quad([[x0, yChao, z1], [x1, yChao, z1], [x1, yChao, z0], [x0, yChao, z0]],
          getBlockFaceTile(BLOCK_IDS.GRASS, 'top'), 0.92, [0, 1, 0]);
        // Copa: planos cruzados em X (encara a camera de qualquer lado).
        quad([[cxm - larg, yCopaBaixo, czm - larg], [cxm + larg, yCopaBaixo, czm + larg],
              [cxm + larg, y, czm + larg], [cxm - larg, y, czm - larg]],
          tileFolha, 0.96, [0.7, 0, -0.7]);
        quad([[cxm + larg, yCopaBaixo, czm - larg], [cxm - larg, yCopaBaixo, czm + larg],
              [cxm - larg, y, czm + larg], [cxm + larg, y, czm - larg]],
          tileFolha, 0.88, [-0.7, 0, -0.7]);
        // Tronco: cruz estreito do chao ate a copa.
        const t = 0.22;
        const tileTronco = getBlockFaceTile(BLOCK_IDS.LOG_PAU_BRASIL, 'side');
        quad([[cxm - t, yChao, czm], [cxm + t, yChao, czm], [cxm + t, yCopaBaixo + 0.4, czm], [cxm - t, yCopaBaixo + 0.4, czm]],
          tileTronco, 0.85, [0, 0, 1]);
        quad([[cxm, yChao, czm - t], [cxm, yChao, czm + t], [cxm, yCopaBaixo + 0.4, czm + t], [cxm, yCopaBaixo + 0.4, czm - t]],
          tileTronco, 0.78, [1, 0, 0]);
        continue;
      }
      // Topo da celula.
      quad(
        [[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]],
        getBlockFaceTile(id, 'top'), 1.0, [0, 1, 0],
      );
      // Saias laterais ate a altura da celula vizinha (so onde cai).
      const tileLado = getBlockFaceTile(id, 'side');
      const viz: { dx: number; dz: number; shade: number; normal: [number, number, number]; cantos: (yb: number) => [number, number, number][] }[] = [
        { dx: 1, dz: 0, shade: 0.84, normal: [1, 0, 0], cantos: (yb) => [[x1, yb, z1], [x1, yb, z0], [x1, y, z0], [x1, y, z1]] },
        { dx: -1, dz: 0, shade: 0.78, normal: [-1, 0, 0], cantos: (yb) => [[x0, yb, z0], [x0, yb, z1], [x0, y, z1], [x0, y, z0]] },
        { dx: 0, dz: 1, shade: 0.9, normal: [0, 0, 1], cantos: (yb) => [[x0, yb, z1], [x1, yb, z1], [x1, y, z1], [x0, y, z1]] },
        { dx: 0, dz: -1, shade: 0.76, normal: [0, 0, -1], cantos: (yb) => [[x1, yb, z0], [x0, yb, z0], [x0, y, z0], [x1, y, z0]] },
      ];
      for (const v of viz) {
        const yViz = alturaCelula(cx2 + v.dx, cz2 + v.dz) + 1;
        if (yViz < y) quad(v.cantos(yViz), tileLado, v.shade, v.normal);
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(norm, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setAttribute('aTile', new THREE.Float32BufferAttribute(tileArr, 1));
  geo.setIndex(idx);
  geo.computeBoundingSphere();
  const mesh = new THREE.Mesh(geo, materials.opaqueMaterial);
  mesh.frustumCulled = false;
  mesh.castShadow = false;
  // Nao recebe sombra: o low poly comeca alem do alcance da camera
  // de sombra (~34 blocos), entao amostrar o mapa de sombra em cada
  // pixel dele era custo sem nenhum efeito visivel.
  mesh.receiveShadow = false;
  mesh.matrixAutoUpdate = false;
  mesh.updateMatrix();
  const group = new THREE.Group();
  group.add(mesh);
  group.matrixAutoUpdate = false;
  group.updateMatrix();
  return {
    group,
    opaqueMesh: mesh,
    opaqueMeshes: [mesh],
    // Caixa vertical REAL da superficie (antes era o mundo inteiro,
    // 0..64): o corte de frustum do motor consegue esconder o chunk
    // low poly fora da tela tambem na vertical (olhando pra cima/
    // pra baixo), sem risco de sumir chunk visivel (margem no motor).
    malhasCulling: [{ mesh, y0: Math.min(...celY), y1: Math.max(...celY) + 1 }],
    waterMesh: null,
    flowWaterMesh: null,
    lavaMesh: null,
    glassMesh: null,
    cx,
    cz,
    lod: PASSO >= 4 ? 2 : 1,
  };
}

// Cor de superficie por bioma para a imagem 2D de longe (natural,
// sem saturacao estourada — mesma cara clara do jogo).
const COR_SUPERFICIE: Partial<Record<BiomeId, string>> = {
  vila: '#5da653', praia: '#e3d29b', amazonia: '#3f7d3a', sertao: '#c98d54',
  caatinga: '#b5a05e', cerrado: '#8aa653', pantanal: '#5d8a4e', 'pantanal-brasileiro': '#3e7a4e', pampa: '#7fae56',
  'mata-atlantica': '#4c8a45', serra: '#5f7a52', deserto: '#e8d49a', vulcao: '#6b5548',
  'floresta-escura': '#33512e', betula: '#6fae57', cerejeira: '#d9a7bd',
  'selva-bambu': '#4e9a44', manguezal: '#4a7a52', 'campo-flores': '#86b85c',
  'mata-pinheiros': '#46684a', 'ilha-tropical': '#e6d69e',
  'floresta-outono': '#c97a35', 'floresta-tropical-profunda': '#2e6b34',
};

export interface ImpostorLonge {
  group: THREE.Group;
  materiais: THREE.MeshBasicMaterial[];
  texturas: THREE.CanvasTexture[];
  cx: number;
  cz: number;
  /** Topo dos planos (caixa do corte de frustum no motor). */
  topoY: number;
}

/**
 * IMAGEM 2D do chunk longe (nivel 2): silhueta do terreno (perfil
 * X e perfil Z) desenhada num canvas so com altura+bioma — nao
 * gera o chunk, nao guarda dado, 4 triangulos no total.
 */
export function buildImpostorLonge(cx: number, cz: number): ImpostorLonge {
  // Um impostor cobre 2x2 chunks (32x32): 1/4 das imagens e dos
  // desenhos de um por chunk, mesma silhueta de longe.
  const LARGURA = CHUNK_SIZE * 2;
  const startX = cx * CHUNK_SIZE;
  const startZ = cz * CHUNK_SIZE;
  // Perfil: altura maxima por coluna de cada eixo + cor do bioma.
  const perfil = (eixoX: boolean) => {
    const alturas: number[] = [];
    const cores: string[] = [];
    let maxY = 0;
    for (let i = 0; i < LARGURA; i++) {
      // Percentil alto (nao o maximo): o maximo virava parede
      // continua vista de cima; o percentil segue a silhueta real.
      const hs: number[] = [];
      let cor = '#5da653';
      for (let j = 0; j < LARGURA; j++) {
        const wx = eixoX ? startX + i : startX + j;
        const wz = eixoX ? startZ + j : startZ + i;
        hs.push(getTerrainHeight(wx, wz));
        if (j === 8) {
          const bioma = getBiomeAt(wx, wz);
          cor = hs[hs.length - 1] <= WATER_LEVEL ? '#4d94c4' : (COR_SUPERFICIE[bioma] ?? '#5da653');
        }
      }
      hs.sort((a2, b2) => a2 - b2);
      const h = hs[Math.floor(LARGURA * 0.72)] + 2; // + copa/relieve
      // Copa de arvore por cima do terreno nos biomas de mata:
      // a silhueta longe continua parecendo floresta, nao gramado.
      alturas.push(h);
      cores.push(cor);
      if (h > maxY) maxY = h;
    }
    return { alturas, cores, maxY };
  };

  const Y_BASE = 6; // pe da imagem, escondido atras do anel low poly
  let topoY = WATER_LEVEL + 3;
  const group = new THREE.Group();
  const materiais: THREE.MeshBasicMaterial[] = [];
  const texturas: THREE.CanvasTexture[] = [];

  for (const eixoX of [true, false]) {
    const { alturas, cores, maxY } = perfil(eixoX);
    const topo = Math.max(maxY + 4, WATER_LEVEL + 3);
    if (topo > topoY) topoY = topo;
    const alturaPlano = topo - Y_BASE;
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 64;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, 128, 64);
    const pxPorBlocoY = 64 / alturaPlano;
    for (let i = 0; i < LARGURA; i++) {
      const h = Math.max(alturas[i], WATER_LEVEL);
      const yPx = 64 - (h + 1 - Y_BASE) * pxPorBlocoY;
      // Corpo da silhueta: cor do bioma escurecendo pra baixo.
      const grad = ctx.createLinearGradient(0, yPx, 0, 64);
      grad.addColorStop(0, cores[i]);
      grad.addColorStop(1, '#4a3d2c');
      ctx.fillStyle = grad;
      ctx.fillRect(i * 4, yPx, 4, 64 - yPx);
      // Faixa clara do topo (grama/areia pegando sol).
      ctx.fillStyle = 'rgba(255,255,255,0.10)';
      ctx.fillRect(i * 4, yPx, 4, Math.max(2, pxPorBlocoY));
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.magFilter = THREE.NearestFilter;
    tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.MeshBasicMaterial({
      map: tex, transparent: true, alphaTest: 0.5,
      side: THREE.DoubleSide, fog: true,
    });
    const plano = new THREE.Mesh(new THREE.PlaneGeometry(LARGURA, alturaPlano), mat);
    plano.position.set(startX + LARGURA / 2, Y_BASE + alturaPlano / 2, startZ + LARGURA / 2);
    if (!eixoX) plano.rotation.y = Math.PI / 2;
    plano.frustumCulled = false;
    plano.matrixAutoUpdate = false;
    plano.updateMatrix();
    group.add(plano);
    materiais.push(mat);
    texturas.push(tex);
  }
  group.matrixAutoUpdate = false;
  group.updateMatrix();
  return { group, materiais, texturas, cx, cz, topoY };
}

export function disposeImpostorLonge(imp: ImpostorLonge) {
  for (const filho of imp.group.children) {
    (filho as THREE.Mesh).geometry.dispose();
  }
  for (const m of imp.materiais) m.dispose();
  for (const t of imp.texturas) t.dispose();
}
