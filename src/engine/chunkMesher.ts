import * as THREE from 'three';
import { BLOCK_DEFS, BLOCK_IDS, TELHADO_PECA, direcaoFunil, direcaoTocha, ehCabecaPistao, ehFunil, ehTochaAcesa, ehFioBrasaViva, ehPistao, ehPlacaPressao, ehTelhadoNovo, ehTocha, infoPistao, infoTelhadoNovo, placaPressaoBase } from '../shared/types.ts';
import { CHUNK_SIZE, WORLD_HEIGHT, WORLD_Y_MIN } from './noise.ts';
import { getBlockFaceTile, getTileUVRect, TELHADO_TILES, TILE_INDEX, type WorldMaterials } from './textures.ts';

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
    shade: 0.62,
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
    shade: 0.76,
    corners: [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]],
  },
];

// Precomputed flat lookup tables for ultra-fast chunk meshing
const IS_TRANSPARENT = new Uint16Array(1024);
const UV_TABLE = new Float32Array(1024 * 3 * 4); // [blockId * 12 + faceKindIdx * 4]
// Indice do tile por bloco/face (atributo aTile do greedy meshing).
const TILE_TABLE = new Uint16Array(1024 * 3);
const FACE_KIND_IDX: Record<'top' | 'bottom' | 'side', number> = { top: 0, bottom: 1, side: 2 };

IS_TRANSPARENT[0] = 1;
for (let id = 1; id < 1024; id++) {
  const def = BLOCK_DEFS[id];
  if (!def || def.transparent) IS_TRANSPARENT[id] = 1;
  if (def && id !== BLOCK_IDS.AIR && id !== BLOCK_IDS.WATER && id !== BLOCK_IDS.GLASS) {
    (['top', 'bottom', 'side'] as const).forEach((fk, fIdx) => {
      const tile = getBlockFaceTile(id, fk);
      TILE_TABLE[id * 3 + fIdx] = tile;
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
  // Otimizado-live 17/12: malha opaca fatiada em secoes de altura
  // (32 blocos) p/ culling por secao: a geometria das cavernas
  // fundas nao desenha quando o jogador esta na superficie (e
  // vice-versa), sem mudar nada do visual.
  opaqueMeshes: THREE.Mesh[];
  malhasCulling: { mesh: THREE.Mesh; y0: number; y1: number }[];
  waterMesh: THREE.Mesh | null;
  // Água caindo/escorrendo, sem ondas e sem o sobe-e-desce da superfície.
  flowWaterMesh: THREE.Mesh | null;
  // Lava (malha própria, textura borbulhando que anda devagar).
  lavaMesh: THREE.Mesh | null;
  glassMesh: THREE.Mesh | null;
  cx: number;
  cz: number;
  /** LOD: 0 = perto normal, 1 = meio low poly 2x2, 2 = anel de fora low poly 4x4 (lod-mundo 19/12). */
  lod?: number;
  /** Cache da contagem de triangulos (orcamento de triangulos). */
  triangulosCache?: number;
  /** Greedy meshing: faces iguais coletadas x retangulos emitidos. */
  statsGreedy?: { faces: number; quads: number };
}

export function buildChunkMesh(
  cx: number,
  cz: number,
  chunkBlocks: Uint16Array,
  getBlockAtWorld: (wx: number, wy: number, wz: number) => number,
  materials: WorldMaterials,
  getFluidLevel?: (wx: number, wy: number, wz: number, blockId: number) => number,
): ChunkMeshGroup {
  const builder = createChunkMeshBuilder(cx, cz, chunkBlocks, getBlockAtWorld, materials, getFluidLevel);
  while (!builder.step(Number.POSITIVE_INFINITY)) { /* monta inteiro */ }
  return builder.result!;
}

/**
 * Montador de chunk em fatias (anti-congelamento): o trabalho é o
 * MESMO de buildChunkMesh, mas dividido por camadas de altura para
 * caber no orçamento de cada frame. Montar um chunk inteiro de uma
 * vez levava dezenas de ms e congelava a tela andando pelo mundo.
 * step(maxMs) monta camadas até estourar o orçamento e devolve true
 * quando terminou (result pronto). Visual idêntico.
 */
export interface ChunkMeshBuilder {
  step: (maxMs: number) => boolean;
  result: ChunkMeshGroup | null;
}

export function createChunkMeshBuilder(
  cx: number,
  cz: number,
  chunkBlocks: Uint16Array,
  getBlockAtWorld: (wx: number, wy: number, wz: number) => number,
  materials: WorldMaterials,
  // Nível do fluido escorrendo (física igual ao Minecraft): 0 = fonte,
  // 1..7 = escorrendo (superfície baixa conforme se afasta da fonte),
  // 8 = caindo em cascata (altura cheia). Sem isto toda água era cubo
  // cheio, inclusive a escorrida — parede de água parada.
  getFluidLevel?: (wx: number, wy: number, wz: number, blockId: number) => number,
): ChunkMeshBuilder {
  const gen = buildChunkMeshSteps(cx, cz, chunkBlocks, getBlockAtWorld, materials, getFluidLevel);
  const builder: ChunkMeshBuilder = {
    result: null,
    step: (maxMs: number) => {
      if (builder.result) return true;
      const inicio = performance.now();
      for (;;) {
        const passo = gen.next();
        if (passo.done) {
          builder.result = passo.value;
          return true;
        }
        if (performance.now() - inicio >= maxMs) return false;
      }
    },
  };
  return builder;
}

function* buildChunkMeshSteps(
  cx: number,
  cz: number,
  chunkBlocks: Uint16Array,
  getBlockAtWorld: (wx: number, wy: number, wz: number) => number,
  materials: WorldMaterials,
  getFluidLevel?: (wx: number, wy: number, wz: number, blockId: number) => number,
): Generator<void, ChunkMeshGroup, void> {
  // Secoes de altura da malha opaca: 4 faixas de 32 (y -64..64).
  const SECOES = 4;
  const opPosS: number[][] = Array.from({ length: SECOES }, () => []);
  const opNormS: number[][] = Array.from({ length: SECOES }, () => []);
  const opUvS: number[][] = Array.from({ length: SECOES }, () => []);
  const opColS: number[][] = Array.from({ length: SECOES }, () => []);
  const opIdxS: number[][] = Array.from({ length: SECOES }, () => []);
  const opTileS: number[][] = Array.from({ length: SECOES }, () => []);
  let secaoAtual = -1;
  let opPos = opPosS[0];
  let opNorm = opNormS[0];
  let opUv = opUvS[0];
  let opCol = opColS[0];
  let opIdx = opIdxS[0];
  let opTile = opTileS[0];

  // Greedy meshing (otimizado-minecraft 21/12, pedido do Gilberto:
  // igual a Mojang, nao desenhar o escondido): face de cubo cheio
  // com luz suave (AO) uniforme nao vira quad na hora; ela entra
  // numa mascara por plano/direcao/bloco/AO e, no fim da montagem,
  // faces iguais vizinhas viram UM retangulo grande (textura
  // repetindo por bloco no shader, ver textures.ts). Chao de
  // planicie, parede de pedra, teto de caverna: dezenas de faces
  // viram poucos triangulos, mesmo visual. Face com AO variado
  // (canto encostado) continua quad proprio, sombra igual.
  interface GrupoGreedy {
    secao: number; f: number; plane: number; blockId: number;
    aoNivel: number; boost: number; celulas: Set<number>;
  }
  const gruposGreedy = new Map<string, GrupoGreedy>();
  const statsGreedy = { faces: 0, quads: 0 };
  // Mesmo greedy p/ vidro (cor chapada) e superficie de agua/lava
  // (UV pelo mundo ja repete sozinho): lago/mar/vidro grande vira
  // poucos retangulos em vez de um quad por bloco.
  const gruposVidro = new Map<string, { f: number; plane: number; celulas: Set<number> }>();
  const gruposAgua = new Map<string, { y: number; nivel: number; escorrendo: boolean; celulas: Set<number> }>();
  const gruposLava = new Map<string, { y: number; nivel: number; celulas: Set<number> }>();
  const celulaAB = (f: number, lx: number, y: number, lz: number): [number, number, number] => {
    if (f === 0) return [lx, -lz, y + 1];
    if (f === 1) return [lx, lz, y];
    if (f === 2) return [-lz, y, lx + 1];
    if (f === 3) return [lz, y, lx];
    if (f === 4) return [lx, y, lz + 1];
    return [-lx, y, lz];
  };

  const watPos: number[] = [];
  const watNorm: number[] = [];
  const watUv: number[] = [];
  const watIdx: number[] = [];
  // Água escorrendo/caindo (nível 1..7 ou cascata 8): malha própria,
  // material azul liso sem listras de onda.
  const flowPos: number[] = [];
  const flowUv: number[] = [];
  const flowNorm: number[] = [];
  const flowIdx: number[] = [];

  const lavPos: number[] = [];
  const lavNorm: number[] = [];
  const lavUv: number[] = [];
  const lavIdx: number[] = [];

  const glsPos: number[] = [];
  const glsNorm: number[] = [];
  const glsIdx: number[] = [];

  const startX = cx * CHUNK_SIZE;
  const startZ = cz * CHUNK_SIZE;
  const sliceStride = CHUNK_SIZE * CHUNK_SIZE;

  // --- Desenhos especiais estilo Minecraft (não são cubo cheio) ---
  // Planta da plantação: duas lâminas cruzadas (X) com a textura da
  // planta; terra arada rebaixada; cerca com mourão e travessas;
  // portão em painel; cama baixinha ocupando 1x2 (pé + cabeceira).
  const blocoVizinho = (wx: number, wy: number, wz: number): number => {
    if (wy < WORLD_Y_MIN) return BLOCK_IDS.STONE;
    if (wy >= WORLD_HEIGHT) return BLOCK_IDS.AIR;
    const nlx = wx - startX;
    const nlz = wz - startZ;
    if (nlx >= 0 && nlx < CHUNK_SIZE && nlz >= 0 && nlz < CHUNK_SIZE) {
      return chunkBlocks[((wy - WORLD_Y_MIN) * CHUNK_SIZE + nlz) * CHUNK_SIZE + nlx];
    }
    return getBlockAtWorld(wx, wy, wz);
  };

  const empurrarQuad = (
    cantos: [number, number, number][],
    tile: number,
    shade: number,
    normal: [number, number, number],
    uvs?: [number, number][],
    doisLados = false,
  ) => {
    const [u0, v0, u1, v1] = getTileUVRect(tile);
    const uvPadrao: [number, number][] = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
    const uv = uvs ?? uvPadrao;
    const base = opPos.length / 3;
    for (let i = 0; i < 4; i++) {
      opPos.push(cantos[i][0], cantos[i][1], cantos[i][2]);
      opNorm.push(normal[0], normal[1], normal[2]);
      opCol.push(shade, shade, shade);
      opUv.push(uv[i][0], uv[i][1]);
      opTile.push(tile);
    }
    opIdx.push(base, base + 1, base + 2, base, base + 2, base + 3);
    if (doisLados) opIdx.push(base, base + 2, base + 1, base, base + 3, base + 2);
  };

  // Caixa (não necessariamente cubo cheio) com textura por face.
  const empurrarCaixa = (
    x0: number, y0: number, z0: number,
    x1: number, y1: number, z1: number,
    tiles: { top: number; bottom: number; side: number; end?: number; front?: number },
    opcoes?: { pularFaces?: Set<number>; uvTopo?: [number, number][]; endDirs?: Set<number>; brilho?: number },
  ) => {
    for (let f = 0; f < 6; f++) {
      if (opcoes?.pularFaces?.has(f)) continue;
      const face = FACES[f];
      // Face 4 é a frente (+z): baú com fechadura, fornalha com boca
      // de fogo e mesa com ferramentas só nela — antes a frente se
      // repetia nos 4 lados e ficava muito estranho.
      const tile = face.faceKind === 'top'
        ? tiles.top
        : face.faceKind === 'bottom'
          ? tiles.bottom
          : f === 4 && tiles.front !== undefined
            ? tiles.front
            : opcoes?.endDirs?.has(f) && tiles.end !== undefined
              ? tiles.end
              : tiles.side;
      const cantos = face.corners.map((c): [number, number, number] => [
        c[0] === 0 ? x0 : x1,
        c[1] === 0 ? y0 : y1,
        c[2] === 0 ? z0 : z1,
      ]);
      empurrarQuad(
        cantos, tile, opcoes?.brilho ?? face.shade, face.dir,
        face.faceKind === 'top' ? opcoes?.uvTopo : undefined,
      );
    }
  };

  const IDS_PLANTAS = new Set<number>([
    BLOCK_IDS.BROTO, BLOCK_IDS.CROP_MILHO, BLOCK_IDS.CROP_MANDIOCA,
    BLOCK_IDS.CROP_TRIGO, BLOCK_IDS.CROP_CENOURA, BLOCK_IDS.CROP_BATATA,
    BLOCK_IDS.CROP_ABOBORA, BLOCK_IDS.CROP_MELANCIA, BLOCK_IDS.CROP_FEIJAO,
    BLOCK_IDS.CROP_ARROZ, BLOCK_IDS.CROP_TOMATE, BLOCK_IDS.ARBUSTO_SECO,
    BLOCK_IDS.ESTALACTITE, BLOCK_IDS.ESTALAGMITE, BLOCK_IDS.FRUTA_BRILHANTE,
    BLOCK_IDS.PLANTA_DOURADA, BLOCK_IDS.COGUMELO_DOURADO,
    BLOCK_IDS.PLANTA_SOMBRIA, BLOCK_IDS.COGUMELO_SOMBRIO,
    BLOCK_IDS.CORAL, BLOCK_IDS.ALGA_MARINHA, BLOCK_IDS.ESTRELA_DO_MAR,
    BLOCK_IDS.COGUMELO_VERMELHO, BLOCK_IDS.CIPO,
  ]);

  // Planta/mato e pecinha que NAO enche o bloco (cruzada em X ou
  // baixinha): a agua encosta nela como se ela estivesse DENTRO
  // d'agua (waterlogged igual Minecraft), sem parede lateral azul
  // em volta do mato e sem folha azul por baixo da agua de cima.
  // Antes cada alga/coral/cana na margem ganhava uma caixa de
  // parede de agua em volta = "blocos de agua nos matos d'agua"
  // (pedido do Gilberto 16/12: tirar isso, planta limpa).
  const semParedeFluido = (id: number): boolean =>
    IDS_PLANTAS.has(id) ||
    id === BLOCK_IDS.CANA_ACUCAR_BLOCO || id === BLOCK_IDS.BAMBU_GRANDE ||
    id === BLOCK_IDS.TEIA ||
    id === BLOCK_IDS.TRILHO ||
    ehTocha(id) || ehPlacaPressao(id) || ehFioBrasaViva(id);



  // Find highest non-air voxel Y in this chunk to skip upper empty sky rows
  // (índice do array; Y do mundo = índice + WORLD_Y_MIN, fundo em -24)
  let maxYi = 0;
  for (let i = chunkBlocks.length - 1; i >= 0; i--) {
    if (chunkBlocks[i] !== 0) {
      maxYi = Math.floor(i / sliceStride);
      break;
    }
  }

  for (let yi = 0; yi <= maxYi; yi++) {
    const y = yi + WORLD_Y_MIN;
    const secao = Math.min(SECOES - 1, Math.floor(yi / 32));
    if (secao !== secaoAtual) {
      secaoAtual = secao;
      opPos = opPosS[secao]; opNorm = opNormS[secao]; opUv = opUvS[secao];
      opCol = opColS[secao]; opIdx = opIdxS[secao]; opTile = opTileS[secao];
    }
    // Fatia anti-congelamento: pausa entre camadas para o motor
    // montar o chunk em vários frames dentro do orçamento.
    if (yi > 0) yield;
    const yOff = yi * sliceStride;
    for (let lz = 0; lz < CHUNK_SIZE; lz++) {
      // Otimizado 15/12: fatia tambem DENTRO da camada (a camada da
      // superficie, cheia de bloco especial, estourava o orcamento
      // de uma vez e engasgava o frame).
      if (lz > 0 && lz % 4 === 0) yield;
      const wz = startZ + lz;
      const zOff = yOff + lz * CHUNK_SIZE;
      for (let lx = 0; lx < CHUNK_SIZE; lx++) {
        const blockId = chunkBlocks[zOff + lx];
        if (blockId === BLOCK_IDS.AIR) continue;

        const wx = startX + lx;

        // --- Blocos especiais estilo Minecraft ---
        if (blockId === BLOCK_IDS.BAMBU_GRANDE) {
          // Bambu igual Minecraft: talo FINO verde segmentado
          // (gomos com no), nao bloco cheio. Folhinhas cruzadas
          // nos gomos de cima do talo.
          empurrarCaixa(lx + 0.35, y, lz + 0.35, lx + 0.65, y + 1, lz + 0.65, {
            top: TILE_INDEX.BAMBU_TOPO, bottom: TILE_INDEX.BAMBU_TOPO,
            side: TILE_INDEX.BAMBU_LADO,
          }, { pularFaces: new Set([1]) });
          const acimaBambu = blocoVizinho(wx, y + 1, wz) === BLOCK_IDS.BAMBU_GRANDE;
          const acima2Bambu = blocoVizinho(wx, y + 2, wz) === BLOCK_IDS.BAMBU_GRANDE;
          if ((!acimaBambu || !acima2Bambu) && ((wx * 7 + wz * 13 + y) % 2 === 0)) {
            const m = 0.08;
            empurrarQuad(
              [[lx + m, y + 0.45, lz + m], [lx + 1 - m, y + 0.45, lz + 1 - m],
               [lx + 1 - m, y + 1.05, lz + 1 - m], [lx + m, y + 1.05, lz + m]],
              TILE_INDEX.FOLHA_SELVA, 0.95, [0, 1, 0], undefined, true,
            );
            empurrarQuad(
              [[lx + 1 - m, y + 0.45, lz + m], [lx + m, y + 0.45, lz + 1 - m],
               [lx + m, y + 1.05, lz + 1 - m], [lx + 1 - m, y + 1.05, lz + m]],
              TILE_INDEX.FOLHA_SELVA, 0.88, [0, 1, 0], undefined, true,
            );
          }
          continue;
        }
        if (blockId === BLOCK_IDS.CANA_ACUCAR_BLOCO) {
          // Cana-de-açúcar igual Minecraft: duas lâminas cruzadas (X)
          // de talos verdes com nós, altura cheia do bloco (empilha
          // até 3). O gomo do topo ganha as folhas compridas.
          const topo = blocoVizinho(wx, y + 1, wz) !== BLOCK_IDS.CANA_ACUCAR_BLOCO;
          const tile = topo ? TILE_INDEX.CANA_TOPO_LADO : TILE_INDEX.CANA_LADO;
          const m = 0.05;
          empurrarQuad(
            [[lx + m, y, lz + m], [lx + 1 - m, y, lz + 1 - m],
             [lx + 1 - m, y + 1, lz + 1 - m], [lx + m, y + 1, lz + m]],
            tile, 0.98, [0, 1, 0], undefined, true,
          );
          empurrarQuad(
            [[lx + 1 - m, y, lz + m], [lx + m, y, lz + 1 - m],
             [lx + m, y + 1, lz + 1 - m], [lx + 1 - m, y + 1, lz + m]],
            tile, 0.9, [0, 1, 0], undefined, true,
          );
          continue;
        }
        if (blockId === BLOCK_IDS.CACTO || blockId === BLOCK_IDS.MANDACARU ||
            blockId === BLOCK_IDS.XIQUE_XIQUE) {
          // Cactos encorpados (nada fininho): coluna grossa com
          // respiro nas bordas igual ao cacto do Minecraft; o
          // xique-xique e barrigudinho e mais baixo, com flor no topo.
          const margem = blockId === BLOCK_IDS.CACTO ? 0.0625
            : blockId === BLOCK_IDS.MANDACARU ? 0.1 : 0.14;
          const altura = blockId === BLOCK_IDS.XIQUE_XIQUE ? 0.74 : 1;
          const tileLado = blockId === BLOCK_IDS.CACTO ? TILE_INDEX.CACTO_LADO
            : blockId === BLOCK_IDS.MANDACARU ? TILE_INDEX.MANDACARU_LADO
            : TILE_INDEX.XIQUE_LADO;
          const tileTopo = blockId === BLOCK_IDS.CACTO ? TILE_INDEX.CACTO_TOPO
            : blockId === BLOCK_IDS.MANDACARU ? TILE_INDEX.MANDACARU_TOPO
            : TILE_INDEX.XIQUE_TOPO;
          empurrarCaixa(
            lx + margem, y, lz + margem,
            lx + 1 - margem, y + altura, lz + 1 - margem,
            { top: tileTopo, bottom: tileTopo, side: tileLado },
            { pularFaces: new Set([1]) },
          );
          continue;
        }
        if (IDS_PLANTAS.has(blockId)) {
          // Plantinha cruzada (X), não cubo verde quadradão.
          const altura = blockId === BLOCK_IDS.BROTO ? 0.45
            : blockId === BLOCK_IDS.CIPO ? 1.0
            : blockId === BLOCK_IDS.COGUMELO_DOURADO || blockId === BLOCK_IDS.COGUMELO_SOMBRIO || blockId === BLOCK_IDS.COGUMELO_VERMELHO ? 0.72
            : blockId === BLOCK_IDS.PLANTA_DOURADA || blockId === BLOCK_IDS.PLANTA_SOMBRIA ? 0.8
            : blockId === BLOCK_IDS.CROP_MILHO ? 1.0 : 0.85;
          const tile = getBlockFaceTile(blockId, 'side');
          const m = 0.1;
          empurrarQuad(
            [[lx + m, y, lz + m], [lx + 1 - m, y, lz + 1 - m],
             [lx + 1 - m, y + altura, lz + 1 - m], [lx + m, y + altura, lz + m]],
            tile, 0.98, [0, 1, 0], undefined, true,
          );
          empurrarQuad(
            [[lx + 1 - m, y, lz + m], [lx + m, y, lz + 1 - m],
             [lx + m, y + altura, lz + 1 - m], [lx + 1 - m, y + altura, lz + m]],
            tile, 0.9, [0, 1, 0], undefined, true,
          );
          // Planta aquatica (coral/alga/estrela) na celula da
          // superficie: a folha da agua passa POR CIMA dela, igual
          // Minecraft (waterlogged), sem buraco na superficie e
          // sem caixa de parede em volta. So quando tem agua do
          // lado no mesmo nivel e ar em cima.
          if ((blockId === BLOCK_IDS.CORAL ||
               blockId === BLOCK_IDS.ALGA_MARINHA ||
               blockId === BLOCK_IDS.ESTRELA_DO_MAR) &&
              blocoVizinho(wx, y + 1, wz) === BLOCK_IDS.AIR &&
              (blocoVizinho(wx + 1, y, wz) === BLOCK_IDS.WATER ||
               blocoVizinho(wx - 1, y, wz) === BLOCK_IDS.WATER ||
               blocoVizinho(wx, y, wz + 1) === BLOCK_IDS.WATER ||
               blocoVizinho(wx, y, wz - 1) === BLOCK_IDS.WATER)) {
            const baseAgua = watPos.length / 3;
            const cantosAgua: [number, number][] = [[0, 1], [1, 1], [1, 0], [0, 0]];
            for (const [cxq, czq] of cantosAgua) {
              watPos.push(lx + cxq, y + 0.86, lz + czq);
              watNorm.push(0, 1, 0);
              watUv.push((wx + cxq) * 0.5, (wz + czq) * 0.5);
            }
            watIdx.push(baseAgua, baseAgua + 1, baseAgua + 2, baseAgua, baseAgua + 2, baseAgua + 3);
          }
          continue;
        }
        if (ehTocha(blockId)) {
          // Tocha igual Minecraft, encorpada: graveto grosso, cabeca de
          // carvao maior e chama brilhando por cima. Na parede ela sai
          // inclinada em degraus da parede (base grudada, chama fora).
          const tilesGraveto = { top: TILE_INDEX.TOCHA_LADO, bottom: TILE_INDEX.TOCHA_LADO, side: TILE_INDEX.TOCHA_LADO };
          const tilesCarvao = { top: TILE_INDEX.TOCHA_TOPO, bottom: TILE_INDEX.TOCHA_LADO, side: TILE_INDEX.TOCHA_LADO };
          const tilesChama = { top: TILE_INDEX.TOCHA_TOPO, bottom: TILE_INDEX.TOCHA_CHAMA, side: TILE_INDEX.TOCHA_CHAMA, front: TILE_INDEX.TOCHA_CHAMA };
          const dir = direcaoTocha(blockId);
          const acesa = ehTochaAcesa(blockId);
          if (dir < 0) {
            // Chao: graveto no meio, carvao e chama em cima.
            empurrarCaixa(lx + 0.39, y, lz + 0.39, lx + 0.61, y + 0.52, lz + 0.61, tilesGraveto, { pularFaces: new Set([1]) });
            empurrarCaixa(lx + 0.34, y + 0.52, lz + 0.34, lx + 0.66, y + 0.68, lz + 0.66, acesa ? tilesCarvao : tilesGraveto);
            if (acesa) {
              empurrarCaixa(lx + 0.38, y + 0.68, lz + 0.38, lx + 0.62, y + 0.86, lz + 0.62, tilesChama, { brilho: 1.8 });
              empurrarCaixa(lx + 0.44, y + 0.86, lz + 0.44, lx + 0.56, y + 0.97, lz + 0.56, tilesChama, { brilho: 2.0 });
            }
          } else {
            // Parede: [dx,dz] aponta da tocha para a parede.
            const dirs: [number, number][] = [[0, -1], [0, 1], [1, 0], [-1, 0]];
            const [dx, dz] = dirs[dir];
            // Centro de cada degrau: comeca grudado na parede embaixo
            // e sobe afastando (inclinacao da tocha de parede).
            const degraus: [number, number, number, number][] = [
              // [distancia da parede, y0, y1, meia-largura]
              [0.1, 0.18, 0.42, 0.11],
              [0.24, 0.36, 0.58, 0.11],
              [0.38, 0.52, 0.7, 0.16],
            ];
            degraus.forEach(([dist, y0, y1, meia], i) => {
              // [dx,dz] aponta PARA a parede: base grudada nela.
              const cx = lx + 0.5 + dx * (0.5 - dist);
              const cz = lz + 0.5 + dz * (0.5 - dist);
              empurrarCaixa(cx - meia, y + y0, cz - meia, cx + meia, y + y1, cz + meia,
                i === 2 && acesa ? tilesCarvao : tilesGraveto);
            });
            if (acesa) {
              const cx = lx + 0.5 + dx * 0.06;
              const cz = lz + 0.5 + dz * 0.06;
              empurrarCaixa(cx - 0.13, y + 0.7, cz - 0.13, cx + 0.13, y + 0.9, cz + 0.13, tilesChama, { brilho: 1.8 });
              empurrarCaixa(cx - 0.07, y + 0.9, cz - 0.07, cx + 0.07, y + 1.0, cz + 0.07, tilesChama, { brilho: 2.0 });
            }
          }
          continue;
        }
        if (blockId === BLOCK_IDS.TRILHO) {
          // Trilho baixinho no chão; gira conforme o vizinho de
          // trilho/carrinho (galeria corre em X, ramais em Z).
          const ehTrilho = (v: number) =>
            v === BLOCK_IDS.TRILHO || v === BLOCK_IDS.CARRINHO_MINA || v === BLOCK_IDS.CARRINHO_BAU;
          const correZ = (ehTrilho(blocoVizinho(wx, y, wz + 1)) || ehTrilho(blocoVizinho(wx, y, wz - 1))) &&
            !ehTrilho(blocoVizinho(wx + 1, y, wz)) && !ehTrilho(blocoVizinho(wx - 1, y, wz));
          const [tu0, tv0, tu1, tv1] = getTileUVRect(TILE_INDEX.TRILHO);
          const uvTopo: [number, number][] = correZ
            ? [[tu0, tv0], [tu0, tv1], [tu1, tv1], [tu1, tv0]]
            : [[tu0, tv0], [tu1, tv0], [tu1, tv1], [tu0, tv1]];
          empurrarCaixa(lx, y, lz, lx + 1, y + 0.1, lz + 1, {
            top: TILE_INDEX.TRILHO, bottom: TILE_INDEX.TRILHO, side: TILE_INDEX.TRILHO,
          }, { pularFaces: new Set([1]), uvTopo });
          continue;
        }
        if (blockId === BLOCK_IDS.CARRINHO_MINA || blockId === BLOCK_IDS.CARRINHO_BAU) {
          // Carrinho de mina: caixa de ferro aberta com rodinhas;
          // o de baú leva um baú de madeira dentro.
          const tilesFerro = { top: TILE_INDEX.CARRINHO, bottom: TILE_INDEX.CARRINHO, side: TILE_INDEX.CARRINHO };
          empurrarCaixa(lx + 0.08, y + 0.12, lz + 0.08, lx + 0.92, y + 0.3, lz + 0.92, tilesFerro);
          empurrarCaixa(lx + 0.08, y + 0.3, lz + 0.08, lx + 0.92, y + 0.72, lz + 0.2, tilesFerro);
          empurrarCaixa(lx + 0.08, y + 0.3, lz + 0.8, lx + 0.92, y + 0.72, lz + 0.92, tilesFerro);
          empurrarCaixa(lx + 0.08, y + 0.3, lz + 0.2, lx + 0.2, y + 0.72, lz + 0.8, tilesFerro);
          empurrarCaixa(lx + 0.8, y + 0.3, lz + 0.2, lx + 0.92, y + 0.72, lz + 0.8, tilesFerro);
          for (const [rx, rz] of [[0.18, 0.18], [0.7, 0.18], [0.18, 0.7], [0.7, 0.7]] as [number, number][]) {
            empurrarCaixa(lx + rx, y, lz + rz, lx + rx + 0.12, y + 0.14, lz + rz + 0.12, tilesFerro);
          }
          if (blockId === BLOCK_IDS.CARRINHO_BAU) {
            empurrarCaixa(lx + 0.24, y + 0.3, lz + 0.24, lx + 0.76, y + 0.78, lz + 0.76, {
              top: TILE_INDEX.CHEST_TOP_ABERTO, bottom: TILE_INDEX.CHEST_SIDE,
              side: TILE_INDEX.CHEST_SIDE, front: TILE_INDEX.CHEST,
            });
          }
          continue;
        }
        if (blockId === BLOCK_IDS.TEIA) {
          // Teia cruzada em X, igual à plantinha, sem colisão.
          const m = 0.04;
          empurrarQuad(
            [[lx + m, y, lz + m], [lx + 1 - m, y, lz + 1 - m],
             [lx + 1 - m, y + 1, lz + 1 - m], [lx + m, y + 1, lz + m]],
            TILE_INDEX.TEIA, 0.95, [0, 1, 0], undefined, true,
          );
          empurrarQuad(
            [[lx + 1 - m, y, lz + m], [lx + m, y, lz + 1 - m],
             [lx + m, y + 1, lz + 1 - m], [lx + 1 - m, y + 1, lz + m]],
            TILE_INDEX.TEIA, 0.88, [0, 1, 0], undefined, true,
          );
          continue;
        }
        if (blockId === BLOCK_IDS.TRAVE_POSTE || blockId === BLOCK_IDS.TRAVE_TRAVESSAO ||
            blockId === BLOCK_IDS.REDE_GOL || blockId === BLOCK_IDS.REDE_GOL_TETO) {
          // Trave do campo igual da vida real (pedido do Gilberto:
          // tirar as traves de terra do campinho e botar trave
          // normal): poste branco encorpado em cruz (parece redondo),
          // travessao branco ligando os postes e rede atras do gol.
          const tilesTrave = {
            top: TILE_INDEX.TRAVE_BRANCA, bottom: TILE_INDEX.TRAVE_BRANCA,
            side: TILE_INDEX.TRAVE_BRANCA,
          };
          if (blockId === BLOCK_IDS.TRAVE_POSTE) {
            empurrarCaixa(lx + 0.34, y, lz + 0.28, lx + 0.66, y + 1, lz + 0.72, tilesTrave);
            empurrarCaixa(lx + 0.28, y, lz + 0.34, lx + 0.72, y + 1, lz + 0.66, tilesTrave);
          } else if (blockId === BLOCK_IDS.TRAVE_TRAVESSAO) {
            // Eixo do travessao: segue os postes/travessoes vizinhos.
            const ligaZ = [1, -1].some((dz) => {
              const v = blocoVizinho(wx, y, wz + dz);
              const abaixo = blocoVizinho(wx, y - 1, wz + dz);
              return v === BLOCK_IDS.TRAVE_TRAVESSAO || abaixo === BLOCK_IDS.TRAVE_POSTE;
            });
            if (ligaZ) {
              empurrarCaixa(lx + 0.34, y, lz, lx + 0.66, y + 0.44, lz + 1, tilesTrave);
              empurrarCaixa(lx + 0.28, y + 0.06, lz, lx + 0.72, y + 0.38, lz + 1, tilesTrave);
            } else {
              empurrarCaixa(lx, y, lz + 0.34, lx + 1, y + 0.44, lz + 0.66, tilesTrave);
              empurrarCaixa(lx, y + 0.06, lz + 0.28, lx + 1, y + 0.38, lz + 0.72, tilesTrave);
            }
          } else if (blockId === BLOCK_IDS.REDE_GOL) {
            // Fundo da rede atras do gol + lateral nos cantos (onde
            // o vizinho da frente e um poste), ligando poste e fundo.
            empurrarQuad(
              [[lx + 0.5, y, lz], [lx + 0.5, y, lz + 1],
               [lx + 0.5, y + 1, lz + 1], [lx + 0.5, y + 1, lz]],
              TILE_INDEX.REDE_GOL, 0.96, [1, 0, 0], undefined, true,
            );
            for (const dx of [1, -1]) {
              if (blocoVizinho(wx + dx, y, wz) !== BLOCK_IDS.TRAVE_POSTE) continue;
              empurrarQuad(
                [[lx + 0.5, y, lz + 0.5], [lx + 0.5 + dx, y, lz + 0.5],
                 [lx + 0.5 + dx, y + 1, lz + 0.5], [lx + 0.5, y + 1, lz + 0.5]],
                TILE_INDEX.REDE_GOL, 0.9, [0, 0, 1], undefined, true,
              );
            }
          } else {
            // Teto da rede: do travessao ate o fundo, na altura da
            // parte de baixo do travessao.
            let dir = 1;
            for (const dx of [1, -1]) {
              if (blocoVizinho(wx + dx, y, wz) === BLOCK_IDS.TRAVE_TRAVESSAO) dir = dx;
            }
            empurrarQuad(
              [[lx + 0.5, y + 0.02, lz], [lx + 0.5 + dir, y + 0.02, lz],
               [lx + 0.5 + dir, y + 0.02, lz + 1], [lx + 0.5, y + 0.02, lz + 1]],
              TILE_INDEX.REDE_GOL, 0.92, [0, 1, 0], undefined, true,
            );
          }
          continue;
        }
        if (blockId === BLOCK_IDS.TERRA_ARADA) {
          // Farmland rebaixada (15/16), com sulcos no topo.
          empurrarCaixa(lx, y, lz, lx + 1, y + 0.9375, lz + 1, {
            top: TILE_INDEX.TERRA_ARADA,
            bottom: TILE_INDEX.DIRT,
            side: TILE_INDEX.TERRA_ARADA_SIDE,
          }, { pularFaces: new Set([1]) });
          continue;
        }
        if (blockId === BLOCK_IDS.CERCA) {
          // Mourão no centro + travessas ligando nos vizinhos.
          const tilesCerca = { top: TILE_INDEX.CERCA, bottom: TILE_INDEX.CERCA, side: TILE_INDEX.CERCA };
          empurrarCaixa(lx + 0.375, y, lz + 0.375, lx + 0.625, y + 1, lz + 0.625, tilesCerca);
          const dirs: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1]];
          for (const [dx, dz] of dirs) {
            const viz = blocoVizinho(wx + dx, y, wz + dz);
            const liga = viz === BLOCK_IDS.CERCA || viz === BLOCK_IDS.PORTAO ||
              viz === BLOCK_IDS.PORTAO_ABERTO || !IS_TRANSPARENT[viz];
            if (!liga) continue;
            for (const [ry0, ry1] of [[0.45, 0.62], [0.8, 0.97]] as [number, number][]) {
              if (dx !== 0) {
                empurrarCaixa(
                  dx > 0 ? lx + 0.5 : lx, y + ry0, lz + 0.4375,
                  dx > 0 ? lx + 1 : lx + 0.5, y + ry1, lz + 0.5625, tilesCerca,
                );
              } else {
                empurrarCaixa(
                  lx + 0.4375, y + ry0, dz > 0 ? lz + 0.5 : lz,
                  lx + 0.5625, y + ry1, dz > 0 ? lz + 1 : lz + 0.5, tilesCerca,
                );
              }
            }
          }
          continue;
        }
        if (blockId === BLOCK_IDS.PORTAO || blockId === BLOCK_IDS.PORTAO_ABERTO) {
          // Painel do portão alinhado com a cerca vizinha; aberto, ele
          // gira para o lado, encostado na borda do vão.
          const cercaX = [blocoVizinho(wx + 1, y, wz), blocoVizinho(wx - 1, y, wz)]
            .some((v) => v === BLOCK_IDS.CERCA || v === BLOCK_IDS.PORTAO || v === BLOCK_IDS.PORTAO_ABERTO);
          const tilesPortao = { top: TILE_INDEX.CERCA, bottom: TILE_INDEX.CERCA, side: TILE_INDEX.PORTAO };
          if (blockId === BLOCK_IDS.PORTAO_ABERTO) {
            if (cercaX) {
              empurrarCaixa(lx + 0.02, y + 0.05, lz + 0.06, lx + 0.14, y + 0.95, lz + 0.94, tilesPortao);
            } else {
              empurrarCaixa(lx + 0.06, y + 0.05, lz + 0.02, lx + 0.94, y + 0.95, lz + 0.14, tilesPortao);
            }
          } else if (cercaX) {
            empurrarCaixa(lx + 0.04, y + 0.05, lz + 0.44, lx + 0.96, y + 0.95, lz + 0.56, tilesPortao);
          } else {
            empurrarCaixa(lx + 0.44, y + 0.05, lz + 0.04, lx + 0.56, y + 0.95, lz + 0.96, tilesPortao);
          }
          continue;
        }
        if (blockId === BLOCK_IDS.PORTA || blockId === BLOCK_IDS.PORTA_CIMA ||
            blockId === BLOCK_IDS.PORTA_ABERTA || blockId === BLOCK_IDS.PORTA_ABERTA_CIMA) {
          // Porta de madeira: painel fino de 2 blocos de altura.
          // Fechada tampa o vao; aberta gira e encosta na borda.
          const cima = blockId === BLOCK_IDS.PORTA_CIMA || blockId === BLOCK_IDS.PORTA_ABERTA_CIMA;
          const aberta = blockId === BLOCK_IDS.PORTA_ABERTA || blockId === BLOCK_IDS.PORTA_ABERTA_CIMA;
          const tilePorta = cima ? TILE_INDEX.PORTA_CIMA : TILE_INDEX.PORTA_BAIXO;
          const tilesPorta = { top: TILE_INDEX.WOOD_PLANKS, bottom: TILE_INDEX.WOOD_PLANKS, side: tilePorta, front: tilePorta };
          const paredeX = !IS_TRANSPARENT[blocoVizinho(wx + 1, y, wz)] ||
            !IS_TRANSPARENT[blocoVizinho(wx - 1, y, wz)];
          if (aberta) {
            if (paredeX) empurrarCaixa(lx + 0.02, y, lz + 0.06, lx + 0.16, y + 1, lz + 0.94, tilesPorta);
            else empurrarCaixa(lx + 0.06, y, lz + 0.02, lx + 0.94, y + 1, lz + 0.16, tilesPorta);
          } else if (paredeX) {
            empurrarCaixa(lx + 0.02, y, lz + 0.42, lx + 0.98, y + 1, lz + 0.58, tilesPorta);
          } else {
            empurrarCaixa(lx + 0.42, y, lz + 0.02, lx + 0.58, y + 1, lz + 0.98, tilesPorta);
          }
          continue;
        }
        if (blockId === BLOCK_IDS.BED || blockId === BLOCK_IDS.BED_CABECEIRA) {
          // Cama inteira 1x2 baixinha (0,5625 de altura): este bloco é
          // uma metade; a outra metade é o vizinho. A direção pé ->
          // cabeceira gira o topo (travesseiro fica na cabeceira).
          const ehCab = blockId === BLOCK_IDS.BED_CABECEIRA;
          const parceiro = ehCab ? BLOCK_IDS.BED : BLOCK_IDS.BED_CABECEIRA;
          let dirX = 0;
          let dirZ = -1;
          let achou = false;
          for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as [number, number][]) {
            if (blocoVizinho(wx + dx, y, wz + dz) === parceiro) {
              // No pé, o parceiro é a cabeceira (direção da cama). Na
              // cabeceira, o parceiro é o pé (direção contrária).
              dirX = ehCab ? -dx : dx;
              dirZ = ehCab ? -dz : dz;
              achou = true;
              break;
            }
          }
          const tileTopo = ehCab ? TILE_INDEX.BED_TOP_CABECEIRA : TILE_INDEX.BED_TOP_PE;
          const [u0, v0, u1, v1] = getTileUVRect(tileTopo);
          // UV do topo girado: o topo da imagem aponta para a cabeceira.
          let uvTopo: [number, number][];
          if (dirZ === -1) uvTopo = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
          else if (dirZ === 1) uvTopo = [[u1, v1], [u0, v1], [u0, v0], [u1, v0]];
          else if (dirX === 1) uvTopo = [[u0, v0], [u0, v1], [u1, v1], [u1, v0]];
          else uvTopo = [[u1, v1], [u1, v0], [u0, v0], [u0, v1]];
          // Faces: 0 topo, 1 baixo, 2 +x, 3 -x, 4 +z, 5 -z.
          const faceDir = (dx: number, dz: number) =>
            dx === 1 ? 2 : dx === -1 ? 3 : dz === 1 ? 4 : 5;
          const pular = new Set<number>([1]);
          if (achou) pular.add(faceDir(ehCab ? -dirX : dirX, ehCab ? -dirZ : dirZ));
          empurrarCaixa(lx + 0.02, y, lz + 0.02, lx + 0.98, y + 0.5625, lz + 0.98, {
            top: tileTopo,
            bottom: TILE_INDEX.WOOD_PLANKS,
            side: TILE_INDEX.BED_SIDE,
            end: TILE_INDEX.BED_END,
          }, {
            pularFaces: pular,
            uvTopo,
            endDirs: new Set([faceDir(dirX, dirZ), faceDir(-dirX, -dirZ)]),
          });
          continue;
        }
        if (blockId === BLOCK_IDS.PORTAL_TO_OVERWORLD ||
            blockId === BLOCK_IDS.PORTAL_TO_TESOURO ||
            blockId === BLOCK_IDS.PORTAL_TO_SOMBRIA) {
          // Miolo do portal bonitinho: lâmina fina no meio do bloco,
          // dois lados, brilhando — igual ao portal do Nether.
          const moldura = blockId === BLOCK_IDS.PORTAL_TO_OVERWORLD
            ? BLOCK_IDS.MOLDURA_RETORNO
            : blockId === BLOCK_IDS.PORTAL_TO_TESOURO
              ? BLOCK_IDS.MOLDURA_TESOURO
              : BLOCK_IDS.MOLDURA_SOMBRIA;
          const tileMiolo = getBlockFaceTile(blockId, 'side');
          const tileMoldura = getBlockFaceTile(moldura, 'side');
          const vizX = [blocoVizinho(wx + 1, y, wz), blocoVizinho(wx - 1, y, wz)];
          const vizZ = [blocoVizinho(wx, y, wz + 1), blocoVizinho(wx, y, wz - 1)];
          const temEstrutura = [...vizX, ...vizZ,
            blocoVizinho(wx, y + 1, wz), blocoVizinho(wx, y - 1, wz)]
            .some((v) => v === moldura || v === blockId);
          // Plano do portal: largura em X (lâmina fina em Z) ou em Z.
          const planoX = vizX.some((v) => v === moldura || v === blockId) ||
            !vizZ.some((v) => v === moldura || v === blockId);
          const brilho = 1.35;
          // Lamina DUPLA com um espacinho entre elas: o miolo ganha
          // profundidade e volume (nada fininho), igual portal de
          // verdade quando olha de lado.
          if (planoX) {
            for (const dz of [0.42, 0.58]) {
              empurrarQuad(
                [[lx, y, lz + dz], [lx + 1, y, lz + dz],
                 [lx + 1, y + 1, lz + dz], [lx, y + 1, lz + dz]],
                tileMiolo, brilho, [0, 0, 1], undefined, true,
              );
            }
          } else {
            for (const dx of [0.42, 0.58]) {
              empurrarQuad(
                [[lx + dx, y, lz + 1], [lx + dx, y, lz],
                 [lx + dx, y + 1, lz], [lx + dx, y + 1, lz + 1]],
                tileMiolo, brilho, [1, 0, 0], undefined, true,
              );
            }
          }
          if (!temEstrutura) {
            // Portal antigo de 1 bloco (mundo salvo): moldura
            // decorativa desenhada em volta, visual novo sem recolocar.
            const t = { top: tileMoldura, bottom: tileMoldura, side: tileMoldura };
            const e = 0.14;
            if (planoX) {
              empurrarCaixa(lx - e, y - e, lz + 0.5 - e, lx, y + 1 + e, lz + 0.5 + e, t);
              empurrarCaixa(lx + 1, y - e, lz + 0.5 - e, lx + 1 + e, y + 1 + e, lz + 0.5 + e, t);
              empurrarCaixa(lx - e, y + 1, lz + 0.5 - e, lx + 1 + e, y + 1 + e, lz + 0.5 + e, t);
              empurrarCaixa(lx - e, y - e, lz + 0.5 - e, lx + 1 + e, y, lz + 0.5 + e, t);
            } else {
              empurrarCaixa(lx + 0.5 - e, y - e, lz - e, lx + 0.5 + e, y + 1 + e, lz, t);
              empurrarCaixa(lx + 0.5 - e, y - e, lz + 1, lx + 0.5 + e, y + 1 + e, lz + 1 + e, t);
              empurrarCaixa(lx + 0.5 - e, y + 1, lz - e, lx + 0.5 + e, y + 1 + e, lz + 1 + e, t);
              empurrarCaixa(lx + 0.5 - e, y - e, lz - e, lx + 0.5 + e, y, lz + 1 + e, t);
            }
          }
          continue;
        }
        if (blockId === BLOCK_IDS.ALCAPAO) {
          // Alcapao: placa de madeira fina no topo, com vao embaixo.
          empurrarCaixa(lx, y + 0.8, lz, lx + 1, y + 1, lz + 1, {
            top: TILE_INDEX.WOOD_PLANKS, bottom: TILE_INDEX.WOOD_PLANKS,
            side: TILE_INDEX.WOOD_PLANKS,
          });
          continue;
        }
        if (ehFunil(blockId)) {
          // Funil igual Minecraft: boca larga aberta em cima (4
          // paredes de ferro), funil afunilando no meio e caninho
          // apontando pra direcao do bau (baixo ou lado).
          const tilesFunil = {
            top: TILE_INDEX.FUNIL_TOPO, bottom: TILE_INDEX.FUNIL_LADO,
            side: TILE_INDEX.FUNIL_LADO,
          };
          const e = 0.14;
          // Paredes da boca (altura 0.62..1)
          empurrarCaixa(lx, y + 0.62, lz, lx + 1, y + 1, lz + e, tilesFunil);
          empurrarCaixa(lx, y + 0.62, lz + 1 - e, lx + 1, y + 1, lz + 1, tilesFunil);
          empurrarCaixa(lx, y + 0.62, lz + e, lx + e, y + 1, lz + 1 - e, tilesFunil);
          empurrarCaixa(lx + 1 - e, y + 0.62, lz + e, lx + 1, y + 1, lz + 1 - e, tilesFunil);
          // Fundo escuro da boca (item cai e some pra dentro)
          empurrarCaixa(lx + e, y + 0.58, lz + e, lx + 1 - e, y + 0.64, lz + 1 - e, {
            top: TILE_INDEX.FUNIL_TOPO, bottom: TILE_INDEX.FUNIL_LADO, side: TILE_INDEX.FUNIL_LADO,
          });
          // Corpo afunilando
          empurrarCaixa(lx + 0.18, y + 0.3, lz + 0.18, lx + 0.82, y + 0.62, lz + 0.82, tilesFunil);
          // Caninho na direcao de saida
          const dirF = direcaoFunil(blockId);
          if (dirF < 0) {
            empurrarCaixa(lx + 0.36, y, lz + 0.36, lx + 0.64, y + 0.32, lz + 0.64, tilesFunil);
          } else {
            const dirsF: [number, number][] = [[0, -1], [0, 1], [1, 0], [-1, 0]];
            const [dx, dz] = dirsF[dirF];
            const cx = lx + 0.5 + dx * 0.5;
            const cz = lz + 0.5 + dz * 0.5;
            empurrarCaixa(
              Math.min(lx + 0.36, cx - 0.14), y + 0.08, Math.min(lz + 0.36, cz - 0.14),
              Math.max(lx + 0.64, cx + 0.14), y + 0.36, Math.max(lz + 0.64, cz + 0.14),
              tilesFunil,
            );
          }
          continue;
        }
        if (blockId === BLOCK_IDS.CHEST) {
          // Baú fechado um pouquinho menor que o bloco, igual ao
          // Minecraft: tampa por cima, fechadura só na frente e
          // lateral de madeira com cintas. Abrir continua igual
          // (toque/E), a colisão continua o bloco inteiro.
          // Bau duplo: bau encostado em outro bau estica ate a
          // emenda e os dois viram um bau largo so, igual Minecraft.
          const parX1 = blocoVizinho(wx + 1, y, wz) === BLOCK_IDS.CHEST;
          const parX0 = blocoVizinho(wx - 1, y, wz) === BLOCK_IDS.CHEST;
          const parZ1 = blocoVizinho(wx, y, wz + 1) === BLOCK_IDS.CHEST;
          const parZ0 = blocoVizinho(wx, y, wz - 1) === BLOCK_IDS.CHEST;
          empurrarCaixa(
            parX0 ? lx : lx + 0.04, y, parZ0 ? lz : lz + 0.04,
            parX1 ? lx + 1 : lx + 0.96, y + 0.9, parZ1 ? lz + 1 : lz + 0.96, {
            top: TILE_INDEX.CHEST_TOP,
            bottom: TILE_INDEX.CHEST_SIDE,
            side: TILE_INDEX.CHEST_SIDE,
            front: TILE_INDEX.CHEST,
          }, { pularFaces: new Set([1]) });
          continue;
        }
        if (blockId === BLOCK_IDS.FURNACE) {
          // Fornalha de pedra: boca de fogo só na frente, pedra nas
          // laterais/costas e chaminézinha no topo.
          empurrarCaixa(lx, y, lz, lx + 1, y + 1, lz + 1, {
            top: TILE_INDEX.FURNACE_TOP,
            bottom: TILE_INDEX.FURNACE_SIDE,
            side: TILE_INDEX.FURNACE_SIDE,
            front: TILE_INDEX.FURNACE_FRONT,
          }, { pularFaces: new Set([1]) });
          continue;
        }
        if (blockId === BLOCK_IDS.GRILL) {
          // Churrasqueira de tijolos: boca de fogo só na frente,
          // grelha com espetinhos por cima e tijolo nas laterais.
          empurrarCaixa(lx, y, lz, lx + 1, y + 1, lz + 1, {
            top: TILE_INDEX.GRILL_TOP,
            bottom: TILE_INDEX.GRILL_SIDE,
            side: TILE_INDEX.GRILL_SIDE,
            front: TILE_INDEX.GRILL_FRONT,
          }, { pularFaces: new Set([1]) });
          continue;
        }
        if (blockId === BLOCK_IDS.MESA_FUSAO) {
          // Mesa de Fusao = bigorna de ferro ENCORPADA de verdade:
          // base pesada com gema roxa na frente, cintura, face de
          // bater larga em cima e o bico da bigorna de lado, com um
          // martelinho descansando no topo. Colisao = bloco inteiro.
          empurrarCaixa(lx + 0.04, y, lz + 0.04, lx + 0.96, y + 0.36, lz + 0.96, {
            top: TILE_INDEX.FUSAO_SIDE,
            bottom: TILE_INDEX.BASALT,
            side: TILE_INDEX.FUSAO_SIDE,
            front: TILE_INDEX.FUSAO_FRONT,
          }, { pularFaces: new Set([1]) });
          // Cintura da bigorna
          empurrarCaixa(lx + 0.3, y + 0.36, lz + 0.3, lx + 0.7, y + 0.54, lz + 0.7, {
            top: TILE_INDEX.FUSAO_SIDE, bottom: TILE_INDEX.FUSAO_SIDE, side: TILE_INDEX.FUSAO_SIDE,
          }, { pularFaces: new Set([1]) });
          // Face de bater larga (o topo de aco claro)
          empurrarCaixa(lx + 0.06, y + 0.54, lz + 0.26, lx + 0.78, y + 0.76, lz + 0.74, {
            top: TILE_INDEX.FUSAO_TOP,
            bottom: TILE_INDEX.FUSAO_SIDE,
            side: TILE_INDEX.FUSAO_SIDE,
            front: TILE_INDEX.FUSAO_SIDE,
          }, { pularFaces: new Set([1]) });
          // Bico da bigorna afinando para o lado (+x)
          empurrarCaixa(lx + 0.78, y + 0.56, lz + 0.32, lx + 0.92, y + 0.72, lz + 0.68, {
            top: TILE_INDEX.FUSAO_TOP, bottom: TILE_INDEX.FUSAO_SIDE, side: TILE_INDEX.FUSAO_SIDE,
          }, { pularFaces: new Set([1]) });
          empurrarCaixa(lx + 0.92, y + 0.58, lz + 0.4, lx + 1.0, y + 0.68, lz + 0.6, {
            top: TILE_INDEX.FUSAO_TOP, bottom: TILE_INDEX.FUSAO_SIDE, side: TILE_INDEX.FUSAO_SIDE,
          }, { pularFaces: new Set([1]) });
          // Martelinho descansando na face de bater
          empurrarCaixa(lx + 0.16, y + 0.76, lz + 0.44, lx + 0.52, y + 0.82, lz + 0.52, {
            top: TILE_INDEX.WOOD_PLANKS, bottom: TILE_INDEX.WOOD_PLANKS, side: TILE_INDEX.WOOD_PLANKS,
          });
          empurrarCaixa(lx + 0.44, y + 0.76, lz + 0.36, lx + 0.6, y + 0.9, lz + 0.6, {
            top: TILE_INDEX.CARRINHO, bottom: TILE_INDEX.CARRINHO, side: TILE_INDEX.CARRINHO,
          });
          continue;
        }
        if (blockId === BLOCK_IDS.MESA_CONSTRUCAO) {
          // Mesa de Construcao (design da imagem do Gilberto): corpo
          // de madeira com placa e coroa na frente, tampo grosso com
          // a planta azul de casa aberta, rolo de planta, martelo e
          // lampioes acesos nos cantos de tras. Colisao = bloco todo.
          empurrarCaixa(lx + 0.03, y, lz + 0.03, lx + 0.97, y + 0.84, lz + 0.97, {
            top: TILE_INDEX.WOOD_PLANKS,
            bottom: TILE_INDEX.WOOD_PLANKS,
            side: TILE_INDEX.MESA_SIDE,
            front: TILE_INDEX.MESA_FRONT,
          }, { pularFaces: new Set([1]) });
          // Tampo grosso com a planta azul desenhada
          empurrarCaixa(lx, y + 0.84, lz, lx + 1, y + 1, lz + 1, {
            top: TILE_INDEX.MESA_TOP,
            bottom: TILE_INDEX.WOOD_PLANKS,
            side: TILE_INDEX.MESA_SIDE,
            front: TILE_INDEX.MESA_SIDE,
          }, { pularFaces: new Set([1]) });
          // Folha da planta solta por cima do tampo
          empurrarCaixa(lx + 0.14, y + 1, lz + 0.18, lx + 0.86, y + 1.035, lz + 0.9, {
            top: TILE_INDEX.MESA_PLANTA, bottom: TILE_INDEX.MESA_PLANTA, side: TILE_INDEX.MESA_PLANTA,
          }, { pularFaces: new Set([1]) });
          // Rolo de planta azul deitado no canto de tras
          empurrarCaixa(lx + 0.06, y + 1, lz + 0.05, lx + 0.52, y + 1.14, lz + 0.21, {
            top: TILE_INDEX.MESA_PLANTA, bottom: TILE_INDEX.MESA_PLANTA,
            side: TILE_INDEX.MESA_PLANTA, end: TILE_INDEX.MESA_ROLO,
          }, { endDirs: new Set([2, 3]) });
          // Martelo sobre a planta: cabo + cabeca de ferro
          empurrarCaixa(lx + 0.58, y + 1.035, lz + 0.62, lx + 0.92, y + 1.1, lz + 0.7, {
            top: TILE_INDEX.WOOD_PLANKS, bottom: TILE_INDEX.WOOD_PLANKS, side: TILE_INDEX.WOOD_PLANKS,
          });
          empurrarCaixa(lx + 0.86, y + 1.035, lz + 0.56, lx + 0.98, y + 1.16, lz + 0.76, {
            top: TILE_INDEX.CARRINHO, bottom: TILE_INDEX.CARRINHO, side: TILE_INDEX.CARRINHO,
          });
          // Lampioes acesos nos dois cantos de tras do tampo
          for (const lxp of [0.02, 0.82]) {
            empurrarCaixa(lx + lxp, y + 1, lz + 0.02, lx + lxp + 0.16, y + 1.24, lz + 0.18, {
              top: TILE_INDEX.MESA_LAMPIAO, bottom: TILE_INDEX.MESA_LAMPIAO,
              side: TILE_INDEX.MESA_LAMPIAO, front: TILE_INDEX.MESA_LAMPIAO,
            });
            empurrarCaixa(lx + lxp - 0.015, y + 1.24, lz + 0.005, lx + lxp + 0.175, y + 1.3, lz + 0.195, {
              top: TILE_INDEX.BASALT, bottom: TILE_INDEX.BASALT, side: TILE_INDEX.BASALT,
            });
          }
          continue;
        }
        if (blockId === BLOCK_IDS.MESA_ENCANTAMENTO) {
          // Mesa de Encantamento (design da imagem do Gilberto):
          // pedra escura roxa com filete dourado, gema roxa na
          // frente, circulo de runas no tampo e livro aberto
          // flutuando/brilhando por cima, com livrinhos coloridos
          // nos cantos. Colisao continua o bloco inteiro.
          empurrarCaixa(lx + 0.03, y, lz + 0.03, lx + 0.97, y + 0.82, lz + 0.97, {
            top: TILE_INDEX.ENC_SIDE,
            bottom: TILE_INDEX.BASALT,
            side: TILE_INDEX.ENC_SIDE,
            front: TILE_INDEX.ENC_FRONT,
          }, { pularFaces: new Set([1]) });
          // Tampo com circulo de runas + filete dourado
          empurrarCaixa(lx, y + 0.82, lz, lx + 1, y + 0.96, lz + 1, {
            top: TILE_INDEX.ENC_TOP,
            bottom: TILE_INDEX.ENC_SIDE,
            side: TILE_INDEX.OURO_TRIM,
            front: TILE_INDEX.OURO_TRIM,
          }, { pularFaces: new Set([1]) });
          // Pilastras douradas nos cantos
          for (const [cxp, czp] of [[0, 0], [0.9, 0], [0, 0.9], [0.9, 0.9]] as [number, number][]) {
            empurrarCaixa(lx + cxp, y + 0.82, lz + czp, lx + cxp + 0.1, y + 1.06, lz + czp + 0.1, {
              top: TILE_INDEX.OURO_TRIM, bottom: TILE_INDEX.OURO_TRIM, side: TILE_INDEX.OURO_TRIM,
            });
          }
          // Gema roxa saltando na frente
          empurrarCaixa(lx + 0.42, y + 0.34, lz + 0.95, lx + 0.58, y + 0.56, lz + 1.03, {
            top: TILE_INDEX.LIVRO_CAPA_ROXA, bottom: TILE_INDEX.LIVRO_CAPA_ROXA,
            side: TILE_INDEX.LIVRO_CAPA_ROXA, front: TILE_INDEX.LIVRO_CAPA_ROXA,
          });
          // Livro aberto flutuando: capa roxa embaixo, paginas
          // inclinadas dos dois lados brilhando
          empurrarCaixa(lx + 0.22, y + 1.1, lz + 0.3, lx + 0.78, y + 1.16, lz + 0.72, {
            top: TILE_INDEX.LIVRO_CAPA_ROXA, bottom: TILE_INDEX.LIVRO_CAPA_ROXA,
            side: TILE_INDEX.LIVRO_CAPA_ROXA,
          });
          empurrarQuad(
            [[lx + 0.5, y + 1.22, lz + 0.32], [lx + 0.5, y + 1.22, lz + 0.7],
             [lx + 0.24, y + 1.15, lz + 0.7], [lx + 0.24, y + 1.15, lz + 0.32]],
            TILE_INDEX.LIVRO_ABERTO, 1.15, [0, 1, 0], undefined, true,
          );
          empurrarQuad(
            [[lx + 0.76, y + 1.15, lz + 0.32], [lx + 0.76, y + 1.15, lz + 0.7],
             [lx + 0.5, y + 1.22, lz + 0.7], [lx + 0.5, y + 1.22, lz + 0.32]],
            TILE_INDEX.LIVRO_ABERTO, 1.15, [0, 1, 0], undefined, true,
          );
          // Livrinhos coloridos nos cantos do tampo
          const coresLivros = [TILE_INDEX.PORTAL_TO_SOMBRIA, TILE_INDEX.PORTAL_TO_TESOURO,
            TILE_INDEX.AMETISTA_ORE, TILE_INDEX.GOLD_EMERALD];
          ([[0.06, 0.06], [0.78, 0.06], [0.06, 0.78], [0.78, 0.78]] as [number, number][]).forEach(([cxp, czp], i) => {
            empurrarCaixa(lx + cxp, y + 0.96, lz + czp, lx + cxp + 0.16, y + 1.05, lz + czp + 0.2, {
              top: coresLivros[i], bottom: coresLivros[i], side: coresLivros[i],
            });
          });
          continue;
        }
        if (ehPlacaPressao(blockId)) {
          // Placa de pressao igual a do Minecraft: fina (1/16 de
          // bloco), ocupando quase o bloco inteiro (14/16), e
          // afundando um pouquinho quando pisada. Sem brilho.
          const pisada = blockId === BLOCK_IDS.PLACA_PRESSAO_MADEIRA_PISADA ||
            blockId === BLOCK_IDS.PLACA_PRESSAO_PEDRA_PISADA;
          const tile = placaPressaoBase(blockId) === BLOCK_IDS.PLACA_PRESSAO_PEDRA
            ? TILE_INDEX.PLACA_PEDRA : TILE_INDEX.PLACA_MADEIRA;
          const altura = pisada ? 0.03125 : 0.0625;
          empurrarCaixa(lx + 0.0625, y, lz + 0.0625, lx + 0.9375, y + altura, lz + 0.9375, {
            top: tile, bottom: tile, side: tile,
          }, { pularFaces: new Set([1]) });
          continue;
        }
        if (ehFioBrasaViva(blockId)) {
          // Fio de Brasa Viva: trilha de cristalzinhos ligando nos
          // vizinhos (placa, fio, pistao, porta, portao). No chao e
          // baixinho; sem chao embaixo e com parede do lado, vira
          // painel na parede, para o circuito subir a parede.
          const tile = blockId === BLOCK_IDS.FIO_BRASA_VIVA_LIGADO
            ? TILE_INDEX.FIO_BRASA_LIGADO : TILE_INDEX.FIO_BRASA;
          const tiles = { top: tile, bottom: tile, side: tile };
          const ligaCom = (v: number) => ehFioBrasaViva(v) || ehPlacaPressao(v) ||
            ehPistao(v) || v === BLOCK_IDS.PORTA || v === BLOCK_IDS.PORTA_ABERTA ||
            v === BLOCK_IDS.PORTAO || v === BLOCK_IDS.PORTAO_ABERTO;
          const dirs: [number, number][] = [[0, -1], [0, 1], [1, 0], [-1, 0]];
          const ligacoes = dirs.map(([dx, dz]) => ligaCom(blocoVizinho(wx + dx, y, wz + dz)));
          const chaoEmbaixo = IS_TRANSPARENT[blocoVizinho(wx, y - 1, wz)] === 0;
          // Parede vizinha: fio encosta nela (painel vertical).
          let parede = -1;
          if (!chaoEmbaixo) {
            for (let i = 0; i < 4; i++) {
              const [dx, dz] = dirs[i];
              if (IS_TRANSPARENT[blocoVizinho(wx + dx, y, wz + dz)] === 0) { parede = i; break; }
            }
          }
          if (parede >= 0) {
            const [dx, dz] = dirs[parede];
            // Painel fino encostado na parede, com cruz de cristal.
            if (dx === 1) empurrarCaixa(lx + 0.9, y + 0.06, lz + 0.06, lx + 1, y + 0.94, lz + 0.94, tiles);
            else if (dx === -1) empurrarCaixa(lx, y + 0.06, lz + 0.06, lx + 0.1, y + 0.94, lz + 0.94, tiles);
            else if (dz === 1) empurrarCaixa(lx + 0.06, y + 0.06, lz + 0.9, lx + 0.94, y + 0.94, lz + 1, tiles);
            else empurrarCaixa(lx + 0.06, y + 0.06, lz, lx + 0.94, y + 0.94, lz + 0.1, tiles);
          } else {
            // Centro + bracos ate as bordas ligadas (isolado: cruz cheia).
            const alguma = ligacoes.some(Boolean);
            empurrarCaixa(lx + 0.34, y + 0.01, lz + 0.34, lx + 0.66, y + 0.07, lz + 0.66, tiles, { pularFaces: new Set([1]) });
            dirs.forEach(([dx, dz], i) => {
              if (alguma && !ligacoes[i]) return;
              if (dx === 1) empurrarCaixa(lx + 0.5, y + 0.01, lz + 0.38, lx + 1, y + 0.07, lz + 0.62, tiles, { pularFaces: new Set([1]) });
              else if (dx === -1) empurrarCaixa(lx, y + 0.01, lz + 0.38, lx + 0.5, y + 0.07, lz + 0.62, tiles, { pularFaces: new Set([1]) });
              else if (dz === 1) empurrarCaixa(lx + 0.38, y + 0.01, lz + 0.5, lx + 0.62, y + 0.07, lz + 1, tiles, { pularFaces: new Set([1]) });
              else empurrarCaixa(lx + 0.38, y + 0.01, lz, lx + 0.62, y + 0.07, lz + 0.5, tiles, { pularFaces: new Set([1]) });
            });
            // Sobe para o fio da parede de cima, se houver.
            if (ehFioBrasaViva(blocoVizinho(wx, y + 1, wz))) {
              empurrarCaixa(lx + 0.38, y + 0.05, lz + 0.38, lx + 0.62, y + 1, lz + 0.62, tiles);
            }
          }
          continue;
        }
        if (ehPistao(blockId) || ehCabecaPistao(blockId)) {
          // Pistao: caixa com frente na direcao dele. Recolhido e o
          // bloco inteiro; esticado a caixa encurta e o braco de
          // ferro sai ate a cabeca, que mora na celula da frente.
          const info = infoPistao(blockId);
          const grudento = info ? info.grudento : blockId >= BLOCK_IDS.CABECA_PISTAO_GRUDENTO_N;
          const direcao = info ? info.direcao : (blockId - BLOCK_IDS.CABECA_PISTAO_N) % 4;
          const tileFrente = grudento ? TILE_INDEX.PISTAO_GRUDENTO_FRENTE : TILE_INDEX.PISTAO_FRENTE;
          const tilesLado = { top: TILE_INDEX.PISTAO_LADO, bottom: TILE_INDEX.PISTAO_LADO, side: TILE_INDEX.PISTAO_LADO };
          const tilesFrente = { top: tileFrente, bottom: tileFrente, side: tileFrente };
          const tilesBraco = { top: TILE_INDEX.PISTAO_BRACO, bottom: TILE_INDEX.PISTAO_BRACO, side: TILE_INDEX.PISTAO_BRACO };
          // Caixa recortada: [x0,y0,z0,x1,y1,z1] conforme a direcao
          // (0 norte -z, 1 sul +z, 2 leste +x, 3 oeste -x) e quanto
          // da frente foi cortado (0 = inteiro, 0.28 = esticado).
          const caixaDirecao = (corteFrente: number, margem = 0): [number, number, number, number, number, number] => {
            let x0 = lx + margem, x1 = lx + 1 - margem;
            let z0 = lz + margem, z1 = lz + 1 - margem;
            if (direcao === 0) z0 = lz + corteFrente;
            else if (direcao === 1) z1 = lz + 1 - corteFrente;
            else if (direcao === 2) x1 = lx + 1 - corteFrente;
            else x0 = lx + corteFrente;
            return [x0, y + margem, z0, x1, y + 1 - margem, z1];
          };
          const frenteFina = (espessura: number): [number, number, number, number, number, number] => {
            // Painel da frente encostado na borda da direcao.
            if (direcao === 0) return [lx, y, lz, lx + 1, y + 1, lz + espessura];
            if (direcao === 1) return [lx, y, lz + 1 - espessura, lx + 1, y + 1, lz + 1];
            if (direcao === 2) return [lx + 1 - espessura, y, lz, lx + 1, y + 1, lz + 1];
            return [lx, y, lz, lx + espessura, y + 1, lz + 1];
          };
          if (!info) {
            // Cabeca: painel na ponta + braco ligando de volta ao pistao.
            const [hx0, hy0, hz0, hx1, hy1, hz1] = frenteFina(0.22);
            empurrarCaixa(hx0, hy0, hz0, hx1, hy1, hz1, tilesFrente);
            const braco = caixaDirecao(0.22, 0.34);
            empurrarCaixa(braco[0], braco[1], braco[2], braco[3], braco[4], braco[5], tilesBraco);
          } else if (info.esticado) {
            const [bx0, by0, bz0, bx1, by1, bz1] = caixaDirecao(0.28);
            empurrarCaixa(bx0, by0, bz0, bx1, by1, bz1, tilesLado);
            const braco = caixaDirecao(0, 0.34);
            // Braco so no trecho que saiu da caixa.
            if (direcao === 0) empurrarCaixa(braco[0], braco[1], lz, braco[3], braco[4], lz + 0.28, tilesBraco);
            else if (direcao === 1) empurrarCaixa(braco[0], braco[1], lz + 0.72, braco[3], braco[4], lz + 1, tilesBraco);
            else if (direcao === 2) empurrarCaixa(lx + 0.72, braco[1], braco[2], lx + 1, braco[4], braco[5], tilesBraco);
            else empurrarCaixa(lx, braco[1], braco[2], lx + 0.28, braco[4], braco[5], tilesBraco);
          } else {
            empurrarCaixa(lx, y, lz, lx + 1, y + 1, lz + 1, tilesLado);
            const [fx0, fy0, fz0, fx1, fy1, fz1] = frenteFina(0.06);
            empurrarCaixa(fx0, fy0, fz0, fx1, fy1, fz1, tilesFrente);
          }
          continue;
        }
        if (ehTelhadoNovo(blockId)) {
          // Telhado novo estilo Hytale: peca grossa de verdade, com
          // superficie inclinada em fileiras, forro por baixo e
          // laterais fechadas. Nada fininho: a espessura e de quase
          // meio bloco e o beiral tem faixa pendurada fazendo sombra.
          const info = infoTelhadoNovo(blockId)!;
          const tileTopo = TELHADO_TILES.superficie[info.material];
          const tileBorda = TELHADO_TILES.borda[info.material];
          const tileCumeeira = TELHADO_TILES.cumeeira[info.material];
          const espessura = [0.5, 0.48, 0.52, 0.6][info.material];
          // Perfis [baixo, alto] com o topo ALINHADO (1.06) em todas
          // as inclinacoes: a fileira de cima comeca exatamente onde
          // a de baixo termina (y+1 + 0.06 = 1.06), entao suave ->
          // 45 -> ingreme le como um plano continuo com a inclinacao
          // mudando, sem degrau. Antes cada inclinacao tinha um topo
          // diferente e as camadas empilhadas viravam piramide.
          const perfis: Record<number, [number, number][]> = {
            // Reta suave e meia altura com paridade (ver dyParidade):
            // fileiras alternam +0/+0.5 e a inclinacao de 0.5 por
            // bloco le continua, sem laje flutuando.
            [TELHADO_PECA.RETA]: [[0.06, 0.56], [0.06, 1.06], [-0.19, 1.06]],
            [TELHADO_PECA.CANTO_EXTERNO]: [[0.56, 1.06], [0.06, 1.06], [-0.19, 1.06]],
            [TELHADO_PECA.CANTO_INTERNO]: [[0.56, 1.06], [0.06, 1.06], [-0.19, 1.06]],
            [TELHADO_PECA.BEIRAL]: [[0.56, 1.06], [0.06, 1.06], [-0.19, 1.06]],
            [TELHADO_PECA.CUMEEIRA]: [[0.06, 0.52], [0.06, 0.72], [0.06, 0.88]],
            [TELHADO_PECA.TOPO_PLANO]: [[0.16, 0.16], [0.16, 0.16], [0.16, 0.16]],
          };
          const [baixo, alto] = perfis[info.peca][info.inclinacao];
          const coordInclinacao = info.direcao === 0 || info.direcao === 1 ? wz : wx;
          const dyParidade = info.peca === TELHADO_PECA.RETA && info.inclinacao === 0
            ? (((coordInclinacao % 2) + 2) % 2) * 0.5
            : 0;
          // t = 0 no lado baixo (beiral), 1 no lado alto/cumeeira.
          const tEm = (x: number, z: number): number => {
            if (info.peca === TELHADO_PECA.CANTO_EXTERNO ||
                info.peca === TELHADO_PECA.CANTO_INTERNO) {
              const altoX = info.direcao === 1 || info.direcao === 2;
              const altoZ = info.direcao === 2 || info.direcao === 3;
              const a = altoX ? x : 1 - x;
              const b = altoZ ? z : 1 - z;
              // Canto externo (quatro aguas): as duas aguas se
              // encontram na diagonal e a superficie e a MENOR das
              // duas subidas (senao vira barbatana). Vale e o
              // contrario: a MAIOR, descendo para a calha diagonal.
              return info.peca === TELHADO_PECA.CANTO_EXTERNO
                ? Math.min(a, b) : Math.max(a, b);
            }
            if (info.peca === TELHADO_PECA.CUMEEIRA) {
              const c = info.direcao % 2 === 0 ? x : z;
              return Math.min(1, (1 - Math.abs(2 * c - 1)) * 1.18);
            }
            if (info.peca === TELHADO_PECA.TOPO_PLANO) return 1;
            return info.direcao === 0 ? 1 - z
              : info.direcao === 1 ? z
              : info.direcao === 2 ? x : 1 - x;
          };
          const alturaEm = (x: number, z: number): number => {
            const t = tEm(x, z);
            let h = baixo + (alto - baixo) * t + dyParidade;
            // Fileiras de telha em relevo bem sutil (relevo forte
            // marcava faixas horizontais e lia como degrau).
            if (info.peca !== TELHADO_PECA.TOPO_PLANO && t < 0.999) {
              const fileiras = info.peca === TELHADO_PECA.CUMEEIRA ? 2 : 3;
              h += 0.018 * (1 - ((t * fileiras) % 1));
            }
            if (info.peca === TELHADO_PECA.CANTO_EXTERNO) {
              // Rolo grosso na quina diagonal.
              const altoX = info.direcao === 1 || info.direcao === 2;
              const altoZ = info.direcao === 2 || info.direcao === 3;
              const a = altoX ? x : 1 - x;
              const b = altoZ ? z : 1 - z;
              const perto = Math.max(0, 1 - Math.abs(a - b) / 0.2);
              h += 0.04 * perto * t;
            }
            if (info.peca === TELHADO_PECA.CANTO_INTERNO) {
              // Calha do vale um pouco mais funda na diagonal.
              const altoX = info.direcao === 1 || info.direcao === 2;
              const altoZ = info.direcao === 2 || info.direcao === 3;
              const a = altoX ? x : 1 - x;
              const b = altoZ ? z : 1 - z;
              const perto = Math.max(0, 1 - Math.abs(a - b) / 0.18);
              h -= 0.05 * perto;
            }
            if (info.peca === TELHADO_PECA.TOPO_PLANO) {
              // Borda levantada discreta em volta do topo plano.
              const distBorda = Math.min(x, 1 - x, z, 1 - z);
              if (distBorda < 0.18) h += 0.07 * (1 - distBorda / 0.18);
            }
            return h;
          };
          const uvTopo = (x: number, z: number, tile: number): [number, number] => {
            const [u0, v0, u1, v1] = getTileUVRect(tile);
            let fu = x;
            let fv = 1 - z;
            if (info.peca === TELHADO_PECA.RETA || info.peca === TELHADO_PECA.BEIRAL) {
              fu = info.direcao === 0 || info.direcao === 1 ? x : z;
              fv = tEm(x, z);
            } else if (info.peca === TELHADO_PECA.CUMEEIRA) {
              fu = info.direcao % 2 === 0 ? x : z;
              fv = info.direcao % 2 === 0 ? z : x;
            }
            return [u0 + (u1 - u0) * fu, v0 + (v1 - v0) * fv];
          };
          const ponto = (x: number, z: number, dy = 0): [number, number, number] =>
            [lx + x, y + alturaEm(x, z) + dy, lz + z];
          const divX = info.peca === TELHADO_PECA.CANTO_EXTERNO ||
            info.peca === TELHADO_PECA.CANTO_INTERNO || info.peca === TELHADO_PECA.TOPO_PLANO
            ? 4 : info.direcao === 2 || info.direcao === 3 ||
              (info.peca === TELHADO_PECA.CUMEEIRA && info.direcao % 2 === 0) ? 6 : 2;
          const divZ = info.peca === TELHADO_PECA.CANTO_EXTERNO ||
            info.peca === TELHADO_PECA.CANTO_INTERNO || info.peca === TELHADO_PECA.TOPO_PLANO
            ? 4 : info.direcao === 0 || info.direcao === 1 ||
              (info.peca === TELHADO_PECA.CUMEEIRA && info.direcao % 2 === 1) ? 6 : 2;
          // Superficie de cima.
          for (let iz = 0; iz < divZ; iz++) {
            for (let ix = 0; ix < divX; ix++) {
              const x0 = ix / divX;
              const x1 = (ix + 1) / divX;
              const z0 = iz / divZ;
              const z1 = (iz + 1) / divZ;
              const centroT = tEm((x0 + x1) / 2, (z0 + z1) / 2);
              const tile = info.peca === TELHADO_PECA.CUMEEIRA && centroT > 0.72
                ? tileCumeeira : tileTopo;
              // Sombra conforme a inclinacao da face.
              const dhx = alturaEm(x1, (z0 + z1) / 2) - alturaEm(x0, (z0 + z1) / 2);
              const dhz = alturaEm((x0 + x1) / 2, z1) - alturaEm((x0 + x1) / 2, z0);
              const normal: [number, number, number] = [-dhx * divX, 1, -dhz * divZ];
              const nl = Math.hypot(normal[0], normal[1], normal[2]) || 1;
              normal[0] /= nl; normal[1] /= nl; normal[2] /= nl;
              const shade = 0.72 + 0.28 * Math.max(0, normal[1]);
              empurrarQuad(
                [ponto(x0, z1), ponto(x1, z1), ponto(x1, z0), ponto(x0, z0)],
                tile, shade, normal,
                [uvTopo(x0, z1, tile), uvTopo(x1, z1, tile),
                 uvTopo(x1, z0, tile), uvTopo(x0, z0, tile)],
              );
            }
          }
          // Forro por baixo (o que se ve do beiral, em sombra).
          empurrarQuad(
            [ponto(0, 0, -espessura), ponto(1, 0, -espessura),
             ponto(1, 1, -espessura), ponto(0, 1, -espessura)],
            tileBorda, 0.55, [0, -1, 0], undefined, true,
          );
          // Laterais fechadas entre a superficie e o forro.
          const lateral = (
            a: [number, number], b: [number, number],
            normal: [number, number, number], shade: number,
          ) => {
            const [u0, v0, u1, v1] = getTileUVRect(tileBorda);
            empurrarQuad(
              [ponto(a[0], a[1], -espessura), ponto(b[0], b[1], -espessura),
               ponto(b[0], b[1]), ponto(a[0], a[1])],
              tileBorda, shade, normal,
              [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], true,
            );
          };
          const seg = 4;
          for (let i = 0; i < seg; i++) {
            const a = i / seg;
            const b = (i + 1) / seg;
            lateral([a, 0], [b, 0], [0, 0, -1], 0.72);
            lateral([b, 1], [a, 1], [0, 0, 1], 0.88);
            lateral([0, b], [0, a], [-1, 0, 0], 0.76);
            lateral([1, a], [1, b], [1, 0, 0], 0.82);
          }
          // Faixa do beiral: tabua grossa pendurada na borda baixa,
          // avancando um pouquinho alem do bloco (sombra na parede).
          if (info.peca === TELHADO_PECA.BEIRAL) {
            const avanco = 0.1;
            const queda = espessura + 0.16;
            const [u0, v0, u1, v1] = getTileUVRect(tileBorda);
            const uvFaixa: [number, number][] = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
            const faixa = (
              cantos: [number, number, number][],
              normal: [number, number, number],
            ) => empurrarQuad(cantos, tileBorda, 0.8, normal, uvFaixa, true);
            const hBaixo = alturaEm(
              info.direcao === 2 ? 0 : info.direcao === 3 ? 1 : 0.5,
              info.direcao === 0 ? 1 : info.direcao === 1 ? 0 : 0.5,
            );
            if (info.direcao === 0) { // beiral para o sul
              faixa([[lx, y + hBaixo - queda, lz + 1 + avanco],
                     [lx + 1, y + hBaixo - queda, lz + 1 + avanco],
                     [lx + 1, y + hBaixo + 0.04, lz + 1 + avanco],
                     [lx, y + hBaixo + 0.04, lz + 1 + avanco]], [0, 0, 1]);
            } else if (info.direcao === 1) { // beiral para o norte
              faixa([[lx + 1, y + hBaixo - queda, lz - avanco],
                     [lx, y + hBaixo - queda, lz - avanco],
                     [lx, y + hBaixo + 0.04, lz - avanco],
                     [lx + 1, y + hBaixo + 0.04, lz - avanco]], [0, 0, -1]);
            } else if (info.direcao === 2) { // beiral para o oeste
              faixa([[lx - avanco, y + hBaixo - queda, lz + 1],
                     [lx - avanco, y + hBaixo - queda, lz],
                     [lx - avanco, y + hBaixo + 0.04, lz],
                     [lx - avanco, y + hBaixo + 0.04, lz + 1]], [-1, 0, 0]);
            } else { // beiral para o leste
              faixa([[lx + 1 + avanco, y + hBaixo - queda, lz],
                     [lx + 1 + avanco, y + hBaixo - queda, lz + 1],
                     [lx + 1 + avanco, y + hBaixo + 0.04, lz + 1],
                     [lx + 1 + avanco, y + hBaixo + 0.04, lz]], [1, 0, 0]);
            }
          }
          continue;
        }
        const isWater = blockId === BLOCK_IDS.WATER;
        const isLava = blockId === BLOCK_IDS.LAVA;
        const isGlass = blockId === BLOCK_IDS.GLASS;
        // Altura da superfície do fluido pelo nível: fonte quase cheia,
        // escorrendo cada vez mais baixinha, cascata cheia.
        const alturaFluido = (nivel: number) =>
          nivel >= 8 ? 1 : 0.86 - Math.min(7, Math.max(0, nivel)) * 0.107;
        const nivelFluido = (isWater || isLava)
          ? (getFluidLevel?.(wx, y, wz, blockId) ?? 0)
          : 0;
        const alturaPropria = alturaFluido(nivelFluido);

        for (let f = 0; f < 6; f++) {
          const face = FACES[f];
          const nx = wx + face.dir[0];
          const ny = y + face.dir[1];
          const nz = wz + face.dir[2];

          let neighbor: number;
          if (ny < WORLD_Y_MIN) {
            neighbor = BLOCK_IDS.STONE;
          } else if (ny >= WORLD_HEIGHT) {
            neighbor = BLOCK_IDS.AIR;
          } else {
            const nlx = lx + face.dir[0];
            const nlz = lz + face.dir[2];
            if (nlx >= 0 && nlx < CHUNK_SIZE && nlz >= 0 && nlz < CHUNK_SIZE) {
              neighbor = chunkBlocks[((ny - WORLD_Y_MIN) * CHUNK_SIZE + nlz) * CHUNK_SIZE + nlx];
            } else {
              neighbor = getBlockAtWorld(nx, ny, nz);
            }
          }

          if (isWater || isLava) {
            // Vizinho desconhecido (-1 = chunk do lado ainda nao
            // gerado): NAO desenha face. Antes o motor devolvia ar
            // e a agua da borda ganhava parede falsa que aparecia
            // atraves da superficie como degrau/camada (print do
            // Gilberto 15/12, rio da Mata & Amazonia). Sem parede
            // falsa a superficie fica lisa e continua, igual
            // Minecraft; a face de verdade nasce quando o vizinho
            // existir e o chunk remontar.
            if (neighbor === -1) continue;
            // Face aparece para o ar e também para o mesmo fluido mais
            // baixo do lado (o degrauzinho da água escorrendo). A base da
            // face lateral começa na altura do vizinho, sem parede dupla.
            const vizMesmoFluido = neighbor === blockId;
            const alturaViz = vizMesmoFluido
              ? alturaFluido(getFluidLevel?.(nx, ny, nz, blockId) ?? 0)
              : 0;
            // Mato/planta d'agua vizinha: sem parede lateral e sem
            // folha por baixo (a planta esta dentro da agua, nao e
            // parede). A superficie de cima continua aparecendo.
            if (semParedeFluido(neighbor) && face.dir[1] !== 1) continue;
            if (face.dir[1] !== 0) {
              // Superfície do fluido aparece para o ar E para bloco
              // transparente (vidro/folha/teia/planta): antes só
              // aparecia para o ar, então lava embaixo de bloco
              // transparente ficava INVISÍVEL (pedido do Gilberto).
              // Contra o mesmo fluido ou bloco sólido, não desenha.
              if (vizMesmoFluido || IS_TRANSPARENT[neighbor] === 0) continue;
            } else if (vizMesmoFluido) {
              if (alturaViz >= alturaPropria - 0.01) continue;
            } else if (neighbor !== BLOCK_IDS.AIR && IS_TRANSPARENT[neighbor] === 0) {
              continue;
            }
            const baseY = face.dir[1] === 0 && vizMesmoFluido ? alturaViz : 0;
            // Greedy da superficie: topo do fluido junta com vizinhos
            // do mesmo nivel (UV pelo mundo repete igual).
            if (f === 0) {
              const cel = (lx + 64) * 512 + (-lz + 256);
              if (isWater) {
                const escorrendo = nivelFluido > 0;
                const chave = `${y}|${nivelFluido}|${escorrendo ? 1 : 0}`;
                let g = gruposAgua.get(chave);
                if (!g) { g = { y, nivel: nivelFluido, escorrendo, celulas: new Set() }; gruposAgua.set(chave, g); }
                g.celulas.add(cel);
              } else {
                const chave = `${y}|${nivelFluido}`;
                let g = gruposLava.get(chave);
                if (!g) { g = { y, nivel: nivelFluido, celulas: new Set() }; gruposLava.set(chave, g); }
                g.celulas.add(cel);
              }
              statsGreedy.faces++;
              continue;
            }
            if (isWater) {
              // Fonte (nível 0) = superfície calma, com ondas. Escorrendo
              // ou caindo no buraco (nível > 0) = sem ondas, azul liso.
              const escorrendo = nivelFluido > 0;
              const posArr = escorrendo ? flowPos : watPos;
              const normArr = escorrendo ? flowNorm : watNorm;
              const base = posArr.length / 3;
              for (let cIdx = 0; cIdx < 4; cIdx++) {
                const c = face.corners[cIdx];
                const cy = c[1] === 1 ? alturaPropria : baseY;
                posArr.push(lx + c[0], y + cy, lz + c[2]);
                normArr.push(face.dir[0], face.dir[1], face.dir[2]);
                // UV pela posição no mundo (1 textura de ondas a cada 2
                // blocos): o desenho das ondas fica contínuo entre blocos e
                // chunks, sem esticar, e anda junto quando o motor desloca
                // o offset da textura. Sem UV a água era só cor chapada.
                // UV nas duas aguas: calma e escorrendo tem textura
                // animada propria (Minetest CC BY-SA 3.0).
                const uvArr = escorrendo ? flowUv : watUv;
                if (face.dir[1] !== 0) uvArr.push((wx + c[0]) * 0.5, (wz + c[2]) * 0.5);
                else if (face.dir[0] !== 0) uvArr.push((wz + c[2]) * 0.5, (y + cy) * 0.5);
                else uvArr.push((wx + c[0]) * 0.5, (y + cy) * 0.5);
              }
              (escorrendo ? flowIdx : watIdx).push(base, base + 1, base + 2, base, base + 2, base + 3);
            } else {
              // Lava em malha própria, igual à água: superfície baixa
              // conforme o nível escorrendo, UV pela posição no mundo
              // (1 textura por bloco, igual Minecraft — antes era 1 a
              // cada 4 blocos e a mancha virava um borrão gigante) e
              // textura borbulhando que o motor desloca bem devagar.
              const base = lavPos.length / 3;
              for (let cIdx = 0; cIdx < 4; cIdx++) {
                const c = face.corners[cIdx];
                const cy = c[1] === 1 ? alturaPropria : baseY;
                lavPos.push(lx + c[0], y + cy, lz + c[2]);
                lavNorm.push(face.dir[0], face.dir[1], face.dir[2]);
                if (face.dir[1] !== 0) lavUv.push(wx + c[0], wz + c[2]);
                else if (face.dir[0] !== 0) lavUv.push(wz + c[2], y + cy);
                else lavUv.push(wx + c[0], y + cy);
              }
              lavIdx.push(base, base + 1, base + 2, base, base + 2, base + 3);
            }
            continue;
          }

          if (isGlass) {
            if (neighbor === BLOCK_IDS.GLASS || !IS_TRANSPARENT[neighbor]) continue;
            const [a, b, plane] = celulaAB(f, lx, y, lz);
            const chave = `${f}|${plane}`;
            let g = gruposVidro.get(chave);
            if (!g) { g = { f, plane, celulas: new Set() }; gruposVidro.set(chave, g); }
            g.celulas.add((a + 64) * 512 + (b + 256));
            statsGreedy.faces++;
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
          const boost = blockId === BLOCK_IDS.LANTERN ? 1.25 : blockId === BLOCK_IDS.LAVA ? 1.12 : face.shade;

          // Luz suave (AO por vertice) igual ao Minecraft: o canto
          // encostado em outro bloco escurece de leve, dando
          // profundidade sem custo por frame (so na montagem do chunk).
          const eixo = face.dir[0] !== 0 ? 0 : face.dir[1] !== 0 ? 1 : 2;
          const tang = eixo === 0 ? [1, 2] : eixo === 1 ? [0, 2] : [0, 1];
          const opacoEm = (dx: number, dy: number, dz: number) =>
            IS_TRANSPARENT[blocoVizinho(nx + dx, ny + dy, nz + dz)] === 0 ? 1 : 0;
          const niveisAO = [0.6, 0.75, 0.88, 1];
          const aos: number[] = [];
          const niveis: number[] = [];
          for (let cIdx = 0; cIdx < 4; cIdx++) {
            const c = face.corners[cIdx];
            const s1 = c[tang[0]] === 1 ? 1 : -1;
            const s2 = c[tang[1]] === 1 ? 1 : -1;
            const d1 = [0, 0, 0]; d1[tang[0]] = s1;
            const d2 = [0, 0, 0]; d2[tang[1]] = s2;
            const lado1 = opacoEm(d1[0], d1[1], d1[2]);
            const lado2 = opacoEm(d2[0], d2[1], d2[2]);
            const canto = opacoEm(d1[0] + d2[0], d1[1] + d2[1], d1[2] + d2[2]);
            const nivel = lado1 && lado2 ? 0 : 3 - (lado1 + lado2 + canto);
            niveis.push(nivel);
            aos.push(niveisAO[nivel]);
          }
          // Greedy: AO uniforme nos 4 cantos = face pode juntar com
          // as vizinhas iguais do mesmo plano. (a,b) sao os eixos da
          // mascara na orientacao da textura da face; plane e a
          // coordenada fixa da face. Ver emissao apos o laco.
          if (niveis[0] === niveis[1] && niveis[0] === niveis[2] && niveis[0] === niveis[3]) {
            let a = 0; let b = 0; let plane = 0;
            if (f === 0) { a = lx; b = -lz; plane = y + 1; }
            else if (f === 1) { a = lx; b = lz; plane = y; }
            else if (f === 2) { a = -lz; b = y; plane = lx + 1; }
            else if (f === 3) { a = lz; b = y; plane = lx; }
            else if (f === 4) { a = lx; b = y; plane = lz + 1; }
            else { a = -lx; b = y; plane = lz; }
            const chave = `${secaoAtual}|${f}|${plane}|${blockId}|${niveis[0]}`;
            let grupo = gruposGreedy.get(chave);
            if (!grupo) {
              grupo = { secao: secaoAtual, f, plane, blockId, aoNivel: niveis[0], boost, celulas: new Set() };
              gruposGreedy.set(chave, grupo);
            }
            grupo.celulas.add((a + 64) * 512 + (b + 256));
            statsGreedy.faces++;
            continue;
          }
          const tileFace = TILE_TABLE[blockId * 3 + FACE_KIND_IDX[face.faceKind]];
          for (let cIdx = 0; cIdx < 4; cIdx++) {
            const c = face.corners[cIdx];
            opPos.push(lx + c[0], y + c[1], lz + c[2]);
            opNorm.push(face.dir[0], face.dir[1], face.dir[2]);
            const brilho = boost * aos[cIdx];
            opCol.push(brilho, brilho, brilho);
            opTile.push(tileFace);
          }
          opUv.push(u0, v0, u1, v0, u1, v1, u0, v1);
          // Diagonal virada para a luz suave nao borrar o canto.
          if (aos[0] + aos[2] >= aos[1] + aos[3]) {
            opIdx.push(base, base + 1, base + 2, base, base + 2, base + 3);
          } else {
            opIdx.push(base + 1, base + 2, base + 3, base + 1, base + 3, base);
          }
        }
      }
    }
  }

  // Emissao greedy: cada grupo vira retangulos maximos de faces
  // iguais. Fatiado por grupo pra nao estourar o orcamento do frame.
  {
    let gruposFeitos = 0;
    for (const grupo of gruposGreedy.values()) {
      if (++gruposFeitos % 32 === 0) yield;
      const face = FACES[grupo.f];
      const tile = TILE_TABLE[grupo.blockId * 3 + FACE_KIND_IDX[face.faceKind]];
      const uvOff = (grupo.blockId * 3 + FACE_KIND_IDX[face.faceKind]) * 4;
      const gu0 = UV_TABLE[uvOff];
      const gv0 = UV_TABLE[uvOff + 1];
      const gu1 = UV_TABLE[uvOff + 2];
      const gv1 = UV_TABLE[uvOff + 3];
      const brilho = grupo.boost * [0.6, 0.75, 0.88, 1][grupo.aoNivel];
      const pos = opPosS[grupo.secao];
      const norm = opNormS[grupo.secao];
      const uv = opUvS[grupo.secao];
      const col = opColS[grupo.secao];
      const idx = opIdxS[grupo.secao];
      const tileArr = opTileS[grupo.secao];
      const celulas = grupo.celulas;
      const chaveCel = (a: number, b: number) => (a + 64) * 512 + (b + 256);
      // Ordena por b depois a: retangulos largos primeiro.
      const ordenadas = [...celulas].sort((p, q) => {
        const pa = Math.floor(p / 512) - 64; const pb = (p % 512) - 256;
        const qa = Math.floor(q / 512) - 64; const qb = (q % 512) - 256;
        return pb - qb || pa - qa;
      });
      for (const cel of ordenadas) {
        if (!celulas.has(cel)) continue;
        const a0 = Math.floor(cel / 512) - 64;
        const b0 = (cel % 512) - 256;
        let w = 1;
        while (celulas.has(chaveCel(a0 + w, b0))) w++;
        let h = 1;
        for (;;) {
          let linhaCheia = true;
          for (let da = 0; da < w; da++) {
            if (!celulas.has(chaveCel(a0 + da, b0 + h))) { linhaCheia = false; break; }
          }
          if (!linhaCheia) break;
          h++;
        }
        for (let db = 0; db < h; db++) {
          for (let da = 0; da < w; da++) celulas.delete(chaveCel(a0 + da, b0 + db));
        }
        const p = grupo.plane;
        let cantos: [number, number, number][];
        if (grupo.f === 0) cantos = [[a0, p, 1 - b0], [a0 + w, p, 1 - b0], [a0 + w, p, 1 - b0 - h], [a0, p, 1 - b0 - h]];
        else if (grupo.f === 1) cantos = [[a0, p, b0], [a0 + w, p, b0], [a0 + w, p, b0 + h], [a0, p, b0 + h]];
        else if (grupo.f === 2) cantos = [[p, b0, 1 - a0], [p, b0, 1 - a0 - w], [p, b0 + h, 1 - a0 - w], [p, b0 + h, 1 - a0]];
        else if (grupo.f === 3) cantos = [[p, b0, a0], [p, b0, a0 + w], [p, b0 + h, a0 + w], [p, b0 + h, a0]];
        else if (grupo.f === 4) cantos = [[a0, b0, p], [a0 + w, b0, p], [a0 + w, b0 + h, p], [a0, b0 + h, p]];
        else cantos = [[1 - a0, b0, p], [1 - a0 - w, b0, p], [1 - a0 - w, b0 + h, p], [1 - a0, b0 + h, p]];
        const base = pos.length / 3;
        const uvLocais: [number, number][] = [[0, 0], [w, 0], [w, h], [0, h]];
        for (let i = 0; i < 4; i++) {
          pos.push(cantos[i][0], cantos[i][1], cantos[i][2]);
          norm.push(face.dir[0], face.dir[1], face.dir[2]);
          col.push(brilho, brilho, brilho);
          uv.push(gu0 + uvLocais[i][0] * (gu1 - gu0), gv0 + uvLocais[i][1] * (gv1 - gv0));
          tileArr.push(tile);
        }
        idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
        statsGreedy.quads++;
      }
    }
    gruposGreedy.clear();
    // Retangulos de uma mascara (a,b), chamando emitir por retangulo.
    const retangulos = (celulas: Set<number>, emitir: (a0: number, b0: number, w: number, h: number) => void) => {
      const chaveCel = (a: number, b: number) => (a + 64) * 512 + (b + 256);
      const ordenadas = [...celulas].sort((p, q) => {
        const pa = Math.floor(p / 512) - 64; const pb = (p % 512) - 256;
        const qa = Math.floor(q / 512) - 64; const qb = (q % 512) - 256;
        return pb - qb || pa - qa;
      });
      for (const cel of ordenadas) {
        if (!celulas.has(cel)) continue;
        const a0 = Math.floor(cel / 512) - 64;
        const b0 = (cel % 512) - 256;
        let w = 1;
        while (celulas.has(chaveCel(a0 + w, b0))) w++;
        let h = 1;
        for (;;) {
          let cheia = true;
          for (let da = 0; da < w; da++) if (!celulas.has(chaveCel(a0 + da, b0 + h))) { cheia = false; break; }
          if (!cheia) break;
          h++;
        }
        for (let db = 0; db < h; db++) for (let da = 0; da < w; da++) celulas.delete(chaveCel(a0 + da, b0 + db));
        emitir(a0, b0, w, h);
        statsGreedy.quads++;
      }
    };
    const cantosRet = (f: number, plane: number, a0: number, b0: number, w: number, h: number): [number, number, number][] => {
      if (f === 0) return [[a0, plane, 1 - b0], [a0 + w, plane, 1 - b0], [a0 + w, plane, 1 - b0 - h], [a0, plane, 1 - b0 - h]];
      if (f === 1) return [[a0, plane, b0], [a0 + w, plane, b0], [a0 + w, plane, b0 + h], [a0, plane, b0 + h]];
      if (f === 2) return [[plane, b0, 1 - a0], [plane, b0, 1 - a0 - w], [plane, b0 + h, 1 - a0 - w], [plane, b0 + h, 1 - a0]];
      if (f === 3) return [[plane, b0, a0], [plane, b0, a0 + w], [plane, b0 + h, a0 + w], [plane, b0 + h, a0]];
      if (f === 4) return [[a0, b0, plane], [a0 + w, b0, plane], [a0 + w, b0 + h, plane], [a0, b0 + h, plane]];
      return [[1 - a0, b0, plane], [1 - a0 - w, b0, plane], [1 - a0 - w, b0 + h, plane], [1 - a0, b0 + h, plane]];
    };
    for (const g of gruposVidro.values()) {
      const face = FACES[g.f];
      retangulos(g.celulas, (a0, b0, w, h) => {
        const base = glsPos.length / 3;
        for (const c of cantosRet(g.f, g.plane, a0, b0, w, h)) {
          glsPos.push(c[0], c[1], c[2]);
          glsNorm.push(face.dir[0], face.dir[1], face.dir[2]);
        }
        glsIdx.push(base, base + 1, base + 2, base, base + 2, base + 3);
      });
    }
    gruposVidro.clear();
    const alturaDe = (nivel: number) => nivel >= 8 ? 1 : 0.86 - Math.min(7, Math.max(0, nivel)) * 0.107;
    for (const g of gruposAgua.values()) {
      const posArr = g.escorrendo ? flowPos : watPos;
      const normArr = g.escorrendo ? flowNorm : watNorm;
      const uvArr = g.escorrendo ? flowUv : watUv;
      const idxArr = g.escorrendo ? flowIdx : watIdx;
      retangulos(g.celulas, (a0, b0, w, h) => {
        const base = posArr.length / 3;
        for (const c of cantosRet(0, g.y + alturaDe(g.nivel), a0, b0, w, h)) {
          posArr.push(c[0], c[1], c[2]);
          normArr.push(0, 1, 0);
          uvArr.push((startX + c[0]) * 0.5, (startZ + c[2]) * 0.5);
        }
        idxArr.push(base, base + 1, base + 2, base, base + 2, base + 3);
      });
    }
    gruposAgua.clear();
    for (const g of gruposLava.values()) {
      retangulos(g.celulas, (a0, b0, w, h) => {
        const base = lavPos.length / 3;
        for (const c of cantosRet(0, g.y + alturaDe(g.nivel), a0, b0, w, h)) {
          lavPos.push(c[0], c[1], c[2]);
          lavNorm.push(0, 1, 0);
          lavUv.push(startX + c[0], startZ + c[2]);
        }
        lavIdx.push(base, base + 1, base + 2, base, base + 2, base + 3);
      });
    }
    gruposLava.clear();
  }

  // Otimizado-live 17/12: a montagem final (arrays -> geometria +
  // bounding sphere de ate 5 malhas) tambem e fatiada: era um passo
  // unico depois da ultima camada e estourava o orcamento do frame
  // (pico andando pelo mundo). Cada malha vira uma fatia.
  yield;
  const group = new THREE.Group();
  group.position.set(startX, 0, startZ);
  // Chunk parado: matriz calculada uma vez, sem custo por frame.
  group.matrixAutoUpdate = false;
  group.updateMatrix();

  const opaqueMeshes: THREE.Mesh[] = [];
  const malhasCulling: { mesh: THREE.Mesh; y0: number; y1: number }[] = [];
  for (let s = 0; s < SECOES; s++) {
    if (opPosS[s].length === 0) continue;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(opPosS[s], 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(opNormS[s], 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(opUvS[s], 2));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(opColS[s], 3));
    geo.setAttribute('aTile', new THREE.Float32BufferAttribute(opTileS[s], 1));
    geo.setIndex(opIdxS[s]);
    geo.computeBoundingSphere();
    const mesh = new THREE.Mesh(geo, materials.opaqueMaterial);
    mesh.customDepthMaterial = materials.opaqueDepthMaterial;
    // Corte manual por secao no motor (frustumCulled do Three ja
    // fez chunk sumir no aparelho do Gilberto; o manual e
    // conservador, com margem).
    mesh.frustumCulled = false;
    mesh.matrixAutoUpdate = false;
    // Sombra so das secoes da superficie pra cima: caverna funda
    // nao projeta sombra na tela e so pesava a passada de sombra.
    mesh.userData.__y0 = WORLD_Y_MIN + s * 32;
    mesh.castShadow = WORLD_Y_MIN + s * 32 >= 0;
    mesh.receiveShadow = true;
    group.add(mesh);
    opaqueMeshes.push(mesh);
    malhasCulling.push({ mesh, y0: WORLD_Y_MIN + s * 32, y1: WORLD_Y_MIN + (s + 1) * 32 });
    yield;
  }
  const opaqueMesh = opaqueMeshes[opaqueMeshes.length - 1] ?? null;

  yield;
  let waterMesh: THREE.Mesh | null = null;
  if (watPos.length > 0) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(watPos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(watNorm, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(watUv, 2));
    geo.setIndex(watIdx);
    geo.computeBoundingSphere();

    waterMesh = new THREE.Mesh(geo, materials.waterMaterial);
    waterMesh.frustumCulled = false;
    waterMesh.matrixAutoUpdate = false;
    // Agua nao recebe sombra: transparente recebendo sombra custava
    // amostragem do mapa em toda a superficie e quase nao se via.
    waterMesh.renderOrder = 2;
    group.add(waterMesh);
  }

  yield;
  let flowWaterMesh: THREE.Mesh | null = null;
  if (flowPos.length > 0) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(flowPos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(flowNorm, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(flowUv, 2));
    geo.setIndex(flowIdx);
    geo.computeBoundingSphere();

    flowWaterMesh = new THREE.Mesh(geo, materials.waterFlowMaterial);
    flowWaterMesh.frustumCulled = false;
    flowWaterMesh.matrixAutoUpdate = false;
    flowWaterMesh.renderOrder = 2;
    group.add(flowWaterMesh);
  }

  yield;
  let lavaMesh: THREE.Mesh | null = null;
  if (lavPos.length > 0) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(lavPos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(lavNorm, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(lavUv, 2));
    geo.setIndex(lavIdx);
    geo.computeBoundingSphere();

    lavaMesh = new THREE.Mesh(geo, materials.lavaMaterial);
    // Lava nunca some da tela por corte de frustum: são poucos
    // chunks com lava e ela tem que ficar sempre visível brilhando.
    lavaMesh.frustumCulled = false;
    lavaMesh.matrixAutoUpdate = false;
    group.add(lavaMesh);
  }

  yield;
  let glassMesh: THREE.Mesh | null = null;
  if (glsPos.length > 0) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(glsPos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(glsNorm, 3));
    geo.setIndex(glsIdx);
    geo.computeBoundingSphere();

    glassMesh = new THREE.Mesh(geo, materials.glassMaterial);
    glassMesh.frustumCulled = false;
    glassMesh.matrixAutoUpdate = false;
    glassMesh.renderOrder = 3;
    group.add(glassMesh);
  }

  // Chunk é estático: congela as matrizes (menos CPU por frame em
  // qualquer celular). Água calma e lava ficam de fora porque a
  // superfície delas sobe/desce devagar (ondas/borbulha).
  group.matrixAutoUpdate = false;
  group.updateMatrix();
  for (const m of [...opaqueMeshes, flowWaterMesh, glassMesh]) {
    if (m) { m.matrixAutoUpdate = false; m.updateMatrix(); }
  }

  for (const m of [waterMesh, flowWaterMesh, lavaMesh, glassMesh]) {
    if (m) malhasCulling.push({ mesh: m, y0: WORLD_Y_MIN, y1: WORLD_HEIGHT });
  }
  return { group, opaqueMesh, opaqueMeshes, malhasCulling, waterMesh, flowWaterMesh, lavaMesh, glassMesh, cx, cz, statsGreedy };
}

export function disposeChunkMesh(cm: ChunkMeshGroup) {
  for (const m of cm.opaqueMeshes ?? []) m.geometry.dispose();
  if (cm.waterMesh) cm.waterMesh.geometry.dispose();
  if (cm.flowWaterMesh) cm.flowWaterMesh.geometry.dispose();
  if (cm.lavaMesh) cm.lavaMesh.geometry.dispose();
  if (cm.glassMesh) cm.glassMesh.geometry.dispose();
}
