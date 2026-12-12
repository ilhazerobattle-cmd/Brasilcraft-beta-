import * as THREE from 'three';
import { BLOCK_IDS, ehCabecaPistao, ehFioBrasaViva, ehPistao, ehPlacaPressao, ehTelhado, infoPistao, placaPressaoBase, telhadoBase } from '../shared/types.ts';

// 16x16 grid of 16x16 pixel tiles = 256x256 texture atlas
const TILE_PX = 16;
const GRID_TILES = 16;
const ATLAS_PX = TILE_PX * GRID_TILES;

export const TILE_INDEX = {
  GRASS_TOP: 0,
  GRASS_SIDE: 1,
  DIRT: 2,
  STONE: 3,
  SAND: 4,
  LOG_PAU_SIDE: 5,
  LOG_PAU_TOP: 6,
  LEAVES_GREEN: 7,
  LEAVES_IPE_YELLOW: 8,
  LEAVES_IPE_PURPLE: 9,
  LOG_PALM_SIDE: 10,
  LOG_PALM_TOP: 11,
  CLAY_TILE: 12,
  BRICK_BAIANO: 13,
  CALCADA: 14,
  ASPHALT: 15,
  WOOD_PLANKS: 16,
  GOLD_EMERALD: 17,
  LANTERN: 18,
  CHALK_TURF: 19,
  WATER: 20,
  GLASS: 21,
  COAL_ORE: 22,
  IRON_ORE: 23,
  GOLD_ORE: 24,
  DIAMOND_ORE: 25,
  EMERALD_ORE: 26,
  SNOW_PEAK: 27,
  FURNACE_FRONT: 28,
  FURNACE_TOP: 29,
  FURNACE_SIDE: 30,
  TOPAZ_ORE: 31,
  PORTAL_TO_OVERWORLD: 32,
  PORTAL_TO_TESOURO: 33,
  PORTAL_TO_SOMBRIA: 34,
  AMETISTA_ORE: 35,
  TURMALINA_ORE: 36,
  AGUA_MARINHA_ORE: 37,
  BED: 38,
  CHEST: 39,
  GRILL: 40,
  CROP: 41,
  TOMBSTONE: 42,
  LAVA: 43,
  BASALT: 44,
  OPALA_ORE: 45,
  CITRINO_ORE: 46,
  QUARTZO_ROSA_ORE: 47,
  PLANTA_DOURADA: 48,
  COGUMELO_DOURADO: 49,
  PLANTA_SOMBRIA: 50,
  COGUMELO_SOMBRIO: 51,
  ALTAR_FINAL: 52,
  CHEST_TOP_ABERTO: 53,
  // Farm e plantação
  CERCA: 54,
  PORTAO: 55,
  TERRA_ARADA: 56,
  BROTO: 57,
  CROP_TRIGO: 58,
  CROP_CENOURA: 59,
  CROP_BATATA: 60,
  CROP_ABOBORA: 61,
  CROP_MELANCIA: 62,
  CROP_FEIJAO: 63,
  CROP_ARROZ: 64,
  CROP_TOMATE: 65,
  // Cama inteira colocada (1x2): topo do pé, topo da cabeceira
  // (travesseiro), lateral e ponta de madeira.
  BED_TOP_PE: 66,
  BED_TOP_CABECEIRA: 67,
  BED_SIDE: 68,
  BED_END: 69,
  TERRA_ARADA_SIDE: 70,
  // Molduras dos portais bonitinhos estilo Nether.
  MOLDURA_RETORNO: 71,
  MOLDURA_TESOURO: 72,
  MOLDURA_SOMBRIA: 73,
  // Mina abandonada: trilho, carrinho de ferro e teia.
  TRILHO: 74,
  CARRINHO: 75,
  TEIA: 76,
  // Mesa de Construção: tampo com grade desenhada + lateral com ferramentas.
  MESA_TOP: 77,
  MESA_SIDE: 78,
  // Baú fechado bonitinho: lateral sem fechadura e tampa fechada por
  // cima (antes a fechadura aparecia em TODOS os lados e o topo era o
  // baú aberto com tesouro — ficava muito estranho, pedido do Gilberto).
  CHEST_SIDE: 79,
  CHEST_TOP: 80,
  // Fornalha: lateral de pedra sem boca (antes a boca de fogo aparecia
  // em todos os lados). A boca fica só na frente.
  MESA_FRONT: 81,
  // Pedra quebrada (cobblestone): pedrinhas redondas com argamassa escura.
  PEDRA_QUEBRADA: 82,
  PORTA_BAIXO: 83,
  PORTA_CIMA: 84,
  // Sistema de teto de casa + blocos de construcao novos.
  TELHADO_BARRO: 85,
  TELHADO_MADEIRA: 86,
  TELHADO_PEDRA: 87,
  TELHADO_PALHA: 88,
  TIJOLO_PEDRA: 89,
  TABUA_ESCURA: 90,
  TABUA_CLARA: 91,
  BLOCO_QUARTZO: 92,
  // Energia da Brasa Viva + placa de pressao + pistao/grudento.
  PLACA_MADEIRA: 93,
  PLACA_PEDRA: 94,
  FIO_BRASA: 95,
  FIO_BRASA_LIGADO: 96,
  BRASA_VIVA_ORE: 97,
  PISTAO_LADO: 98,
  PISTAO_FRENTE: 99,
  PISTAO_GRUDENTO_FRENTE: 100,
  PISTAO_BRACO: 101,
  // Designs das mesas (imagens do Gilberto): mesa de construcao de
  // madeira com planta azul e placa com coroa; mesa de encantamento
  // roxa escura com gema e livro aberto brilhando.
  MESA_PLANTA: 102,
  MESA_PLACA: 103,
  MESA_LAMPIAO: 104,
  MESA_ROLO: 105,
  ENC_TOP: 106,
  ENC_FRONT: 107,
  ENC_SIDE: 108,
  LIVRO_ABERTO: 109,
  LIVRO_CAPA_ROXA: 110,
  OURO_TRIM: 111,
} as const;

export function getBlockFaceTile(blockId: number, faceDir: 'top' | 'bottom' | 'side'): number {
  if (ehPlacaPressao(blockId)) {
    return placaPressaoBase(blockId) === BLOCK_IDS.PLACA_PRESSAO_PEDRA
      ? TILE_INDEX.PLACA_PEDRA : TILE_INDEX.PLACA_MADEIRA;
  }
  if (ehFioBrasaViva(blockId)) {
    return blockId === BLOCK_IDS.FIO_BRASA_VIVA_LIGADO
      ? TILE_INDEX.FIO_BRASA_LIGADO : TILE_INDEX.FIO_BRASA;
  }
  if (blockId === BLOCK_IDS.BRASA_VIVA_ORE) return TILE_INDEX.BRASA_VIVA_ORE;
  if (ehPistao(blockId) || ehCabecaPistao(blockId)) {
    const grudento = infoPistao(blockId)?.grudento ??
      blockId >= BLOCK_IDS.CABECA_PISTAO_GRUDENTO_N;
    if (faceDir === 'side') {
      return grudento ? TILE_INDEX.PISTAO_GRUDENTO_FRENTE : TILE_INDEX.PISTAO_FRENTE;
    }
    return TILE_INDEX.PISTAO_LADO;
  }
  if (ehTelhado(blockId)) {
    switch (telhadoBase(blockId)) {
      case BLOCK_IDS.TELHADO_BARRO_N: return TILE_INDEX.TELHADO_BARRO;
      case BLOCK_IDS.TELHADO_MADEIRA_N: return TILE_INDEX.TELHADO_MADEIRA;
      case BLOCK_IDS.TELHADO_PEDRA_N: return TILE_INDEX.TELHADO_PEDRA;
      default: return TILE_INDEX.TELHADO_PALHA;
    }
  }
  switch (blockId) {
    case BLOCK_IDS.TIJOLO_PEDRA:
      return TILE_INDEX.TIJOLO_PEDRA;
    case BLOCK_IDS.TABUA_ESCURA:
      return TILE_INDEX.TABUA_ESCURA;
    case BLOCK_IDS.TABUA_CLARA:
      return TILE_INDEX.TABUA_CLARA;
    case BLOCK_IDS.BLOCO_QUARTZO:
      return TILE_INDEX.BLOCO_QUARTZO;
    case BLOCK_IDS.GRASS:
      if (faceDir === 'top') return TILE_INDEX.GRASS_TOP;
      if (faceDir === 'bottom') return TILE_INDEX.DIRT;
      return TILE_INDEX.GRASS_SIDE;
    case BLOCK_IDS.DIRT:
      return TILE_INDEX.DIRT;
    case BLOCK_IDS.STONE:
      return TILE_INDEX.STONE;
    case BLOCK_IDS.PEDRA_QUEBRADA:
      return TILE_INDEX.PEDRA_QUEBRADA;
    case BLOCK_IDS.PORTA:
    case BLOCK_IDS.PORTA_ABERTA:
      return TILE_INDEX.PORTA_BAIXO;
    case BLOCK_IDS.PORTA_CIMA:
    case BLOCK_IDS.PORTA_ABERTA_CIMA:
      return TILE_INDEX.PORTA_CIMA;
    case BLOCK_IDS.SAND:
      return TILE_INDEX.SAND;
    case BLOCK_IDS.LOG_PAU_BRASIL:
      return faceDir === 'side' ? TILE_INDEX.LOG_PAU_SIDE : TILE_INDEX.LOG_PAU_TOP;
    case BLOCK_IDS.LEAVES_GREEN:
      return TILE_INDEX.LEAVES_GREEN;
    case BLOCK_IDS.LEAVES_IPE_YELLOW:
      return TILE_INDEX.LEAVES_IPE_YELLOW;
    case BLOCK_IDS.LEAVES_IPE_PURPLE:
      return TILE_INDEX.LEAVES_IPE_PURPLE;
    case BLOCK_IDS.LOG_PALM:
      return faceDir === 'side' ? TILE_INDEX.LOG_PALM_SIDE : TILE_INDEX.LOG_PALM_TOP;
    case BLOCK_IDS.CLAY_TILE:
      return TILE_INDEX.CLAY_TILE;
    case BLOCK_IDS.BRICK_BAIANO:
      return TILE_INDEX.BRICK_BAIANO;
    case BLOCK_IDS.CALCADA:
      return TILE_INDEX.CALCADA;
    case BLOCK_IDS.ASPHALT:
      return TILE_INDEX.ASPHALT;
    case BLOCK_IDS.WOOD_PLANKS:
      return TILE_INDEX.WOOD_PLANKS;
    case BLOCK_IDS.GOLD_EMERALD:
      return TILE_INDEX.GOLD_EMERALD;
    case BLOCK_IDS.LANTERN:
      return TILE_INDEX.LANTERN;
    case BLOCK_IDS.CHALK_TURF:
      return faceDir === 'top' ? TILE_INDEX.CHALK_TURF : TILE_INDEX.GRASS_SIDE;
    case BLOCK_IDS.WATER:
      return TILE_INDEX.WATER;
    case BLOCK_IDS.GLASS:
      return TILE_INDEX.GLASS;
    case BLOCK_IDS.COAL_ORE:
      return TILE_INDEX.COAL_ORE;
    case BLOCK_IDS.IRON_ORE:
      return TILE_INDEX.IRON_ORE;
    case BLOCK_IDS.GOLD_ORE:
      return TILE_INDEX.GOLD_ORE;
    case BLOCK_IDS.DIAMOND_ORE:
      return TILE_INDEX.DIAMOND_ORE;
    case BLOCK_IDS.EMERALD_ORE:
      return TILE_INDEX.EMERALD_ORE;
    case BLOCK_IDS.TOPAZ_ORE:
      return TILE_INDEX.TOPAZ_ORE;
    case BLOCK_IDS.PORTAL_TO_OVERWORLD:
      return TILE_INDEX.PORTAL_TO_OVERWORLD;
    case BLOCK_IDS.PORTAL_TO_TESOURO:
      return TILE_INDEX.PORTAL_TO_TESOURO;
    case BLOCK_IDS.PORTAL_TO_SOMBRIA:
      return TILE_INDEX.PORTAL_TO_SOMBRIA;
    case BLOCK_IDS.MOLDURA_RETORNO:
      return TILE_INDEX.MOLDURA_RETORNO;
    case BLOCK_IDS.MOLDURA_TESOURO:
      return TILE_INDEX.MOLDURA_TESOURO;
    case BLOCK_IDS.MOLDURA_SOMBRIA:
      return TILE_INDEX.MOLDURA_SOMBRIA;
    case BLOCK_IDS.TRILHO:
      return TILE_INDEX.TRILHO;
    case BLOCK_IDS.CARRINHO_MINA:
    case BLOCK_IDS.CARRINHO_BAU:
      return TILE_INDEX.CARRINHO;
    case BLOCK_IDS.TEIA:
      return TILE_INDEX.TEIA;
    case BLOCK_IDS.MESA_ENCANTAMENTO:
      if (faceDir === 'top') return TILE_INDEX.ENC_TOP;
      if (faceDir === 'bottom') return TILE_INDEX.BASALT;
      return TILE_INDEX.ENC_FRONT;
    case BLOCK_IDS.MESA_FUSAO:
      if (faceDir === 'top') return TILE_INDEX.FURNACE_TOP;
      if (faceDir === 'bottom') return TILE_INDEX.BASALT;
      return TILE_INDEX.FURNACE_FRONT;
    case BLOCK_IDS.MESA_CONSTRUCAO:
      if (faceDir === 'top') return TILE_INDEX.MESA_TOP;
      if (faceDir === 'bottom') return TILE_INDEX.WOOD_PLANKS;
      return TILE_INDEX.MESA_FRONT;
    case BLOCK_IDS.AMETISTA_ORE:
      return TILE_INDEX.AMETISTA_ORE;
    case BLOCK_IDS.TURMALINA_ORE:
      return TILE_INDEX.TURMALINA_ORE;
    case BLOCK_IDS.AGUA_MARINHA_ORE:
      return TILE_INDEX.AGUA_MARINHA_ORE;
    case BLOCK_IDS.ALTAR_TESOURO:
      return TILE_INDEX.GOLD_EMERALD;
    case BLOCK_IDS.SNOW_PEAK:
      return TILE_INDEX.SNOW_PEAK;
    case BLOCK_IDS.FURNACE:
      // 'side' aqui é a FRENTE (mão/inventário); no mundo o chunkMesher
      // põe a boca só na face da frente e pedra nas laterais/costas.
      if (faceDir === 'top') return TILE_INDEX.FURNACE_TOP;
      if (faceDir === 'bottom') return TILE_INDEX.FURNACE_SIDE;
      return TILE_INDEX.FURNACE_FRONT;
    case BLOCK_IDS.BED:
      if (faceDir === 'top') return TILE_INDEX.BED_TOP_PE;
      if (faceDir === 'bottom') return TILE_INDEX.WOOD_PLANKS;
      return TILE_INDEX.BED_SIDE;
    case BLOCK_IDS.BED_CABECEIRA:
      if (faceDir === 'top') return TILE_INDEX.BED_TOP_CABECEIRA;
      if (faceDir === 'bottom') return TILE_INDEX.WOOD_PLANKS;
      return TILE_INDEX.BED_SIDE;
    case BLOCK_IDS.CHEST:
      // Baú fechado: tampa de madeira por cima, fechadura só na frente
      // ('side' aqui é a frente, para a mão/inventário). O topo aberto
      // com tesouro continua no carrinho-baú da mina.
      if (faceDir === 'top') return TILE_INDEX.CHEST_TOP;
      if (faceDir === 'bottom') return TILE_INDEX.CHEST_SIDE;
      return TILE_INDEX.CHEST;
    case BLOCK_IDS.GRILL:
      return TILE_INDEX.GRILL;
    case BLOCK_IDS.CROP_MILHO:
      return TILE_INDEX.CROP;
    case BLOCK_IDS.CROP_MANDIOCA:
      return TILE_INDEX.CROP;
    case BLOCK_IDS.CERCA:
      return TILE_INDEX.CERCA;
    case BLOCK_IDS.PORTAO:
    case BLOCK_IDS.PORTAO_ABERTO:
      return TILE_INDEX.PORTAO;
    case BLOCK_IDS.TERRA_ARADA:
      return faceDir === 'top' ? TILE_INDEX.TERRA_ARADA : TILE_INDEX.TERRA_ARADA_SIDE;
    case BLOCK_IDS.BROTO:
      return TILE_INDEX.BROTO;
    case BLOCK_IDS.CROP_TRIGO:
      return TILE_INDEX.CROP_TRIGO;
    case BLOCK_IDS.CROP_CENOURA:
      return TILE_INDEX.CROP_CENOURA;
    case BLOCK_IDS.CROP_BATATA:
      return TILE_INDEX.CROP_BATATA;
    case BLOCK_IDS.CROP_ABOBORA:
      return TILE_INDEX.CROP_ABOBORA;
    case BLOCK_IDS.CROP_MELANCIA:
      return TILE_INDEX.CROP_MELANCIA;
    case BLOCK_IDS.CROP_FEIJAO:
      return TILE_INDEX.CROP_FEIJAO;
    case BLOCK_IDS.CROP_ARROZ:
      return TILE_INDEX.CROP_ARROZ;
    case BLOCK_IDS.CROP_TOMATE:
      return TILE_INDEX.CROP_TOMATE;
    case BLOCK_IDS.TOMBSTONE:
      return TILE_INDEX.TOMBSTONE;
    case BLOCK_IDS.LAVA:
      return TILE_INDEX.LAVA;
    case BLOCK_IDS.BASALT:
      return TILE_INDEX.BASALT;
    case BLOCK_IDS.OPALA_ORE:
      return TILE_INDEX.OPALA_ORE;
    case BLOCK_IDS.CITRINO_ORE:
      return TILE_INDEX.CITRINO_ORE;
    case BLOCK_IDS.QUARTZO_ROSA_ORE:
      return TILE_INDEX.QUARTZO_ROSA_ORE;
    case BLOCK_IDS.PLANTA_DOURADA:
      return TILE_INDEX.PLANTA_DOURADA;
    case BLOCK_IDS.COGUMELO_DOURADO:
      return TILE_INDEX.COGUMELO_DOURADO;
    case BLOCK_IDS.PLANTA_SOMBRIA:
      return TILE_INDEX.PLANTA_SOMBRIA;
    case BLOCK_IDS.COGUMELO_SOMBRIO:
      return TILE_INDEX.COGUMELO_SOMBRIO;
    case BLOCK_IDS.ALTAR_FINAL:
      return TILE_INDEX.ALTAR_FINAL;
    default:
      return TILE_INDEX.STONE;
  }
}

export function getTileUVRect(tileIdx: number): [number, number, number, number] {
  const tx = tileIdx % GRID_TILES;
  const ty = Math.floor(tileIdx / GRID_TILES);
  const pad = 0.0015;
  const u0 = tx / GRID_TILES + pad;
  const u1 = (tx + 1) / GRID_TILES - pad;
  const v1 = 1 - ty / GRID_TILES - pad;
  const v0 = 1 - (ty + 1) / GRID_TILES + pad;
  return [u0, v0, u1, v1];
}

function drawTile(
  ctx: CanvasRenderingContext2D,
  tileIdx: number,
  painter: (px: number, py: number) => string,
) {
  const ox = (tileIdx % GRID_TILES) * TILE_PX;
  const oy = Math.floor(tileIdx / GRID_TILES) * TILE_PX;
  for (let py = 0; py < TILE_PX; py++) {
    for (let px = 0; px < TILE_PX; px++) {
      ctx.fillStyle = painter(px, py);
      ctx.fillRect(ox + px, oy + py, 1, 1);
    }
  }
}

function noiseByte(x: number, y: number, seed = 1): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
  return n - Math.floor(n);
}

// Bloco de minerio igual a imagem que o Gilberto mandou: pedra
// cinza de base com manchinhas pequenas da cor do minerio
// espalhadas (nucleo claro, meio vivo e sombra escura), pixel a
// pixel, desenho proprio. Vale para todos os minerios, cada um
// na sua cor; a Brasa Viva ganha nucleo amarelo de brasa.
function drawOreTile(
  ctx: CanvasRenderingContext2D,
  tileIdx: number,
  oreColor: string,
  oreHighlight: string,
  seedOffset: number,
  oreDark = '#3f3f46',
  oreCore?: string,
) {
  // Manchinhas: grupinhos irregulares de 3-6 pixels, posicoes
  // variando por minerio (seed) para nao ficar tudo igual.
  const manchas: [number, number, number][] = [];
  for (let i = 0; i < 6; i++) {
    const cx = 1 + Math.floor(noiseByte(i, seedOffset, 201) * 13);
    const cy = 1 + Math.floor(noiseByte(seedOffset, i, 202) * 13);
    manchas.push([cx, cy, i]);
  }
  drawTile(ctx, tileIdx, (x, y) => {
    for (const [cx, cy, i] of manchas) {
      const dx = x - cx;
      const dy = y - cy;
      // formato da manchinha: cruz torta de poucos pixels
      const dentro =
        (dx === 0 && dy === 0) ||
        (dx === 1 && dy === 0) ||
        (dx === 0 && dy === 1) ||
        (dx === -1 && dy === 1 && noiseByte(i, seedOffset, 203) > 0.4) ||
        (dx === 1 && dy === -1 && noiseByte(seedOffset, i, 204) > 0.5) ||
        (dx === 2 && dy === 1 && noiseByte(i, i, 205 + seedOffset) > 0.4) ||
        (dx === 2 && dy === 0 && noiseByte(i, seedOffset, 206) > 0.45) ||
        (dx === -1 && dy === 0 && noiseByte(seedOffset, i, 207) > 0.5);
      if (dentro) {
        if (dx === 0 && dy === 0) return oreCore ?? oreHighlight;
        if (dy === 1 && dx >= 0) return oreDark;
        return oreColor;
      }
    }
    // Pedra cinza igual a da imagem: tons de cinza em grupinhos.
    const r = noiseByte(Math.floor(x / 2), Math.floor(y / 2), 60);
    const r2 = noiseByte(x, y, 61);
    if (r > 0.86) return '#9c9c9c';
    if (r < 0.16) return '#6f6f6f';
    if (r2 > 0.92) return '#8f8f8f';
    if (r2 < 0.08) return '#787878';
    return '#828282';
  });
}

export interface WorldMaterials {
  atlasTexture: THREE.CanvasTexture;
  opaqueMaterial: THREE.MeshStandardMaterial;
  waterMaterial: THREE.MeshStandardMaterial;
  // Água caindo/escorrendo (cascata no buraco): azul liso, SEM as
  // listras de onda — onda é só na superfície calma (mar/rio/lagoa).
  waterFlowMaterial: THREE.MeshStandardMaterial;
  // Textura própria da água (fora do atlas): é ela que o motor desloca
  // a cada frame para as listras de onda andarem na superfície.
  waterTexture: THREE.CanvasTexture;
  // Lava bonitinha igual ao Minecraft: textura própria pixelada
  // (crosta vermelha escura, laranja vivo, veios amarelos e bolhas),
  // fora do atlas para andar devagar sem mexer nos outros blocos.
  lavaMaterial: THREE.MeshStandardMaterial;
  lavaTexture: THREE.CanvasTexture;
  glassMaterial: THREE.MeshStandardMaterial;
}

// Canvas do atlas guardado para recortar a textura de um bloco só
// (bloco na mão do personagem com a textura de verdade dele).
let atlasCanvasRef: HTMLCanvasElement | null = null;
const blockFaceTexCache = new Map<string, THREE.CanvasTexture>();

/** Textura 16x16 de uma face do bloco, recortada do atlas do mundo.
 * Devolve null se o atlas ainda não foi criado (ex.: prévia no lobby). */
export function getBlockFaceTexture(
  blockId: number,
  faceDir: 'top' | 'bottom' | 'side',
): THREE.CanvasTexture | null {
  if (!atlasCanvasRef) return null;
  const tile = getBlockFaceTile(blockId, faceDir);
  const key = `${blockId}:${faceDir}`;
  const cached = blockFaceTexCache.get(key);
  if (cached) return cached;
  const c = document.createElement('canvas');
  c.width = TILE_PX;
  c.height = TILE_PX;
  const ctx = c.getContext('2d')!;
  ctx.drawImage(
    atlasCanvasRef,
    (tile % GRID_TILES) * TILE_PX,
    Math.floor(tile / GRID_TILES) * TILE_PX,
    TILE_PX,
    TILE_PX,
    0,
    0,
    TILE_PX,
    TILE_PX,
  );
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  blockFaceTexCache.set(key, tex);
  return tex;
}

export function createWorldMaterials(renderer: THREE.WebGLRenderer): WorldMaterials {
  const canvas = document.createElement('canvas');
  atlasCanvasRef = canvas;
  canvas.width = ATLAS_PX;
  canvas.height = ATLAS_PX;
  const ctx = canvas.getContext('2d')!;

  drawTile(ctx, TILE_INDEX.GRASS_TOP, (x, y) => {
    const r = noiseByte(x, y, 1);
    if (r > 0.82) return '#6fbc5e';
    if (r < 0.2) return '#4a8f47';
    return '#5da653';
  });

  drawTile(ctx, TILE_INDEX.GRASS_SIDE, (x, y) => {
    const edge = 3 + Math.floor(noiseByte(x, 0, 2) * 2.5);
    if (y < edge) {
      return noiseByte(x, y, 3) > 0.65 ? '#68b45c' : '#4f9a4c';
    }
    const r = noiseByte(x, y, 4);
    if (r > 0.85) return '#a15636';
    if (r < 0.18) return '#6f361f';
    return '#8d482b';
  });

  drawTile(ctx, TILE_INDEX.DIRT, (x, y) => {
    const r = noiseByte(x, y, 5);
    if (r > 0.85) return '#a65938';
    if (r < 0.2) return '#6b331d';
    return '#8d482b';
  });

  drawTile(ctx, TILE_INDEX.STONE, (x, y) => {
    const r = noiseByte(x, y, 6);
    if (r > 0.82) return '#959ca3';
    if (r < 0.22) return '#5c6268';
    return '#7b8289';
  });

  // Pedra quebrada igual ao Minecraft (textura propria, sem copiar):
  // pedrinhas arredondadas de varios tons presas com argamassa escura.
  drawTile(ctx, TILE_INDEX.PEDRA_QUEBRADA, (x, y) => {
    const pedras: [number, number, number][] = [
      [3.5, 3, 3.4], [9, 2.5, 3], [13.5, 3.5, 3.2],
      [2.5, 8, 3.1], [7.5, 7.5, 3.5], [12.5, 8.5, 3.3],
      [4, 13, 3.3], [9.5, 13.5, 3.4], [14, 13, 2.8],
    ];
    let melhor = 99; let idxPedra = -1;
    pedras.forEach(([cx, cy, r], i) => {
      const d = Math.hypot(x - cx, y - cy) / r;
      if (d < melhor) { melhor = d; idxPedra = i; }
    });
    if (melhor > 1) return '#3f4349'; // argamassa escura entre as pedras
    const tons = ['#8a9097', '#767c84', '#959ca3', '#6e747c', '#848b93'];
    const base = tons[idxPedra % tons.length];
    const r = noiseByte(x, y, 82);
    if (melhor > 0.82) return '#565b62'; // sombra na borda da pedrinha
    if (r > 0.86) return '#a7adb4';
    if (r < 0.16) return '#5f656d';
    // brilho em cima de cada pedrinha
    const [, cy] = pedras[idxPedra];
    if (y < cy - 1 && r > 0.45) return '#9aa1a9';
    return base;
  });

  // Porta de madeira com textura propria: tabuas verticais, moldura,
  // janelinha em cima e macaneta dourada no meio (baixo).
  const desenharPorta = (tile: number, cima: boolean) => {
    drawTile(ctx, tile, (x, y) => {
      if (x === 0 || x === 15 || y === 0 || y === 15) return '#5c381b'; // moldura
      if (cima && x >= 4 && x <= 11 && y >= 3 && y <= 8) {
        if (x === 7 || x === 8 || y === 5) return '#5c381b'; // cruz da janela
        return '#bfe3f2'; // vidro da janelinha
      }
      if (!cima && x >= 12 && x <= 13 && y >= 2 && y <= 3) return '#facc15'; // macaneta
      if (!cima && x === 11 && y === 2) return '#a16207';
      const tabua = Math.floor(x / 4);
      const r = noiseByte(x, y, 83 + tabua);
      if (x % 4 === 0) return '#6b4423'; // junta entre tabuas
      if (r > 0.85) return '#a97c50';
      if (r < 0.18) return '#75502c';
      return tabua % 2 ? '#8b5a2b' : '#96682f';
    });
  };
  desenharPorta(TILE_INDEX.PORTA_BAIXO, false);
  desenharPorta(TILE_INDEX.PORTA_CIMA, true);

  drawTile(ctx, TILE_INDEX.SAND, (x, y) => {
    const wave = Math.sin((x + y * 0.5) * 0.8) * 0.12;
    const r = noiseByte(x, y, 7) + wave;
    if (r > 0.78) return '#f2e1a7';
    if (r < 0.25) return '#d6bd78';
    return '#e8d493';
  });

  drawTile(ctx, TILE_INDEX.LOG_PAU_SIDE, (x, y) => {
    const stripe = x % 3 === 0 ? 0.15 : 0;
    const r = noiseByte(x, Math.floor(y / 2), 8) + stripe;
    if (r > 0.7) return '#753927';
    if (r < 0.25) return '#422016';
    return '#5c3121';
  });

  drawTile(ctx, TILE_INDEX.LOG_PAU_TOP, (x, y) => {
    const d = Math.hypot(x - 7.5, y - 7.5);
    if (d > 6.5) return '#4a261a';
    return Math.floor(d) % 2 === 0 ? '#a85a3a' : '#854229';
  });

  drawTile(ctx, TILE_INDEX.LEAVES_GREEN, (x, y) => {
    const r = noiseByte(x, y, 9);
    if (r > 0.8) return '#55ad57';
    if (r < 0.25) return '#2c6b34';
    return '#3f9148';
  });

  drawTile(ctx, TILE_INDEX.LEAVES_IPE_YELLOW, (x, y) => {
    const r = noiseByte(x, y, 10);
    if (r > 0.78) return '#fde047';
    if (r < 0.16) return '#b45309';
    if (r < 0.32) return '#d99a06';
    return '#f6c314';
  });

  drawTile(ctx, TILE_INDEX.LEAVES_IPE_PURPLE, (x, y) => {
    const r = noiseByte(x, y, 11);
    if (r > 0.78) return '#f0abfc';
    if (r < 0.2) return '#701a75';
    return '#c026d3';
  });

  drawTile(ctx, TILE_INDEX.LOG_PALM_SIDE, (x, y) => {
    const ring = y % 4 === 0;
    const r = noiseByte(x, y, 12);
    if (ring) return '#59422c';
    return r > 0.6 ? '#9c7d5c' : '#826547';
  });

  drawTile(ctx, TILE_INDEX.LOG_PALM_TOP, (x, y) => {
    const d = Math.hypot(x - 7.5, y - 7.5);
    return d > 6 ? '#59422c' : '#a88867';
  });

  drawTile(ctx, TILE_INDEX.CLAY_TILE, (x, y) => {
    const arch = x % 4 === 0 || y % 4 === 0;
    if (arch) return '#8f3719';
    return noiseByte(x, y, 13) > 0.6 ? '#d9693f' : '#c4542d';
  });

  drawTile(ctx, TILE_INDEX.BRICK_BAIANO, (x, y) => {
    const mortar = y % 4 === 0 || (x + (Math.floor(y / 4) % 2) * 4) % 8 === 0;
    if (mortar) return '#d6cfc7';
    return noiseByte(x, y, 14) > 0.65 ? '#c7563a' : '#ad4228';
  });

  drawTile(ctx, TILE_INDEX.CALCADA, (x, y) => {
    const wave = Math.sin((x / 16) * Math.PI * 2) * 2.5 + 8;
    const isBlack = Math.abs(y - wave) < 2.2 || y < 2 || y > 13;
    const r = noiseByte(x, y, 15);
    if (isBlack) return r > 0.7 ? '#374151' : '#1f2937';
    return r > 0.7 ? '#f8fafc' : '#e2e8f0';
  });

  drawTile(ctx, TILE_INDEX.ASPHALT, (x, y) => {
    const r = noiseByte(x, y, 16);
    if (r > 0.88) return '#4b5563';
    if (r < 0.2) return '#1f2937';
    return '#2b303a';
  });

  drawTile(ctx, TILE_INDEX.WOOD_PLANKS, (x, y) => {
    if (y % 4 === 0) return '#593317';
    if (x === 0 && Math.floor(y / 4) % 2 === 0) return '#593317';
    if (x === 8 && Math.floor(y / 4) % 2 === 1) return '#593317';
    return noiseByte(x, y, 17) > 0.65 ? '#b37544' : '#9c6234';
  });

  drawTile(ctx, TILE_INDEX.GOLD_EMERALD, (x, y) => {
    const border = x === 0 || x === 15 || y === 0 || y === 15;
    if (border) return '#eab308';
    const d = Math.abs(x - 7.5) + Math.abs(y - 7.5);
    if (d < 4.5) return '#10b981';
    if (d < 6) return '#facc15';
    return '#15803d';
  });

  drawTile(ctx, TILE_INDEX.LANTERN, (x, y) => {
    const border = x < 2 || x > 13 || y < 2 || y > 13;
    if (border) return '#27272a';
    const d = Math.hypot(x - 7.5, y - 7.5);
    if (d < 3.5) return '#fef9c3';
    return '#facc15';
  });

  drawTile(ctx, TILE_INDEX.CHALK_TURF, (x, y) => {
    if (x >= 6 && x <= 9) return '#f8fafc';
    return noiseByte(x, y, 18) > 0.7 ? '#51a854' : '#419144';
  });

  // Água estilo Minecraft: azul #4c79d4 com listras de onda mais claras,
  // como a água do Minecraft (faixas horizontais que lembram ondas).
  drawTile(ctx, TILE_INDEX.WATER, (x, y) => {
    const wave = (y % 4 === 0 && (x + Math.floor(y / 4)) % 3 !== 2) || (y % 4 === 2 && x % 5 === 0);
    if (wave) return '#9ac2f2';
    const r = noiseByte(x, y, 19);
    return r > 0.6 ? '#577fd6' : '#4c79d4';
  });

  drawTile(ctx, TILE_INDEX.GLASS, (x, y) => {
    if (x === 0 || x === 15 || y === 0 || y === 15) return '#e0f2fe';
    if (x + y === 4 || x + y === 5) return '#ffffff';
    return '#bae6fd';
  });

  // Cave Ores & Mountain Snow Peak
  drawOreTile(ctx, TILE_INDEX.COAL_ORE, '#26262b', '#4b4b54', 1, '#101014');
  // Minérios novos do Brasil: pedra com veios da gema
  drawOreTile(ctx, TILE_INDEX.OPALA_ORE, '#c084fc', '#f0abfc', 11, '#7e57c2');
  drawOreTile(ctx, TILE_INDEX.CITRINO_ORE, '#eab308', '#fef08a', 12, '#a16207');
  drawOreTile(ctx, TILE_INDEX.QUARTZO_ROSA_ORE, '#f472b6', '#fbcfe8', 13, '#be185d');

  // Plantas e cogumelos das dimensões (desenho simples: haste + topo colorido)
  drawTile(ctx, TILE_INDEX.PLANTA_DOURADA, (x, y) => {
    if (x >= 7 && x <= 8 && y >= 6) return '#16a34a';
    if (y >= 2 && y <= 5 && x >= 4 && x <= 11) return (x + y) % 2 === 0 ? '#facc15' : '#eab308';
    if (y === 1 && x >= 6 && x <= 9) return '#fde047';
    return '#14532d';
  });
  drawTile(ctx, TILE_INDEX.COGUMELO_DOURADO, (x, y) => {
    if (x >= 7 && x <= 8 && y >= 8) return '#fef3c7';
    if (y >= 4 && y <= 7 && x >= 3 && x <= 12) return (x % 4 === 0) ? '#fde68a' : '#f59e0b';
    if (y >= 2 && y <= 3 && x >= 5 && x <= 10) return '#fbbf24';
    return '#451a03';
  });
  drawTile(ctx, TILE_INDEX.PLANTA_SOMBRIA, (x, y) => {
    if (x >= 7 && x <= 8 && y >= 6) return '#4c1d95';
    if (y >= 2 && y <= 5 && x >= 4 && x <= 11) return (x + y) % 2 === 0 ? '#c084fc' : '#a855f7';
    if (y === 1 && x >= 6 && x <= 9) return '#e9d5ff';
    return '#1e1b4b';
  });
  drawTile(ctx, TILE_INDEX.COGUMELO_SOMBRIO, (x, y) => {
    if (x >= 7 && x <= 8 && y >= 8) return '#ddd6fe';
    if (y >= 4 && y <= 7 && x >= 3 && x <= 12) return (x % 4 === 0) ? '#c4b5fd' : '#7c3aed';
    if (y >= 2 && y <= 3 && x >= 5 && x <= 10) return '#8b5cf6';
    return '#1e1b4b';
  });

  // Altar Final: pedra escura com emblema dourado do Brasil
  drawTile(ctx, TILE_INDEX.ALTAR_FINAL, (x, y) => {
    const border = x === 0 || x === 15 || y === 0 || y === 15;
    if (border) return '#facc15';
    if (x >= 6 && x <= 9 && y >= 6 && y <= 9) return '#22c55e';
    if (x >= 5 && x <= 10 && y >= 5 && y <= 10) return '#f59e0b';
    const r = noiseByte(x, y, 70);
    return r > 0.7 ? '#44403c' : '#292524';
  });
  drawOreTile(ctx, TILE_INDEX.IRON_ORE, '#d8af93', '#f5dec9', 2, '#a97c5f');
  drawOreTile(ctx, TILE_INDEX.GOLD_ORE, '#f7d038', '#fff3a0', 3, '#c9930a');
  drawOreTile(ctx, TILE_INDEX.DIAMOND_ORE, '#4fe3d0', '#b8fff4', 4, '#1a9e8f');
  drawOreTile(ctx, TILE_INDEX.EMERALD_ORE, '#17dd62', '#8affb0', 5, '#0a8a3c');
  drawOreTile(ctx, TILE_INDEX.TOPAZ_ORE, '#f59e0b', '#fde68a', 6, '#b45309');

  // Novos minerios: mesmo estilo de manchinhas na pedra cinza
  drawOreTile(ctx, TILE_INDEX.AMETISTA_ORE, '#a855f7', '#e9d5ff', 7, '#6d28d9');
  drawOreTile(ctx, TILE_INDEX.TURMALINA_ORE, '#f472b6', '#fbcfe8', 8, '#9d174d');
  drawOreTile(ctx, TILE_INDEX.AGUA_MARINHA_ORE, '#38bdf8', '#e0f7ff', 9, '#0369a1');
  // Miolo dos portais bonitinhos: espiral/redemoinho girando, igual
  // ao portal do Nether, nas cores de cada portal.
  const portalEspiral = (tile: number, escuro: string, meio: string, claro: string, brilho: string, seed: number) => {
    drawTile(ctx, tile, (x, y) => {
      const dx = x - 7.5;
      const dy = y - 7.5;
      const r = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      const espiral = Math.sin(ang * 3 + r * 1.35);
      if (r < 1.6) return brilho;
      if (espiral > 0.72) return brilho;
      if (espiral > 0.25) return claro;
      if (espiral > -0.35) return meio;
      return noiseByte(x, y, seed) > 0.82 ? meio : escuro;
    });
  };
  portalEspiral(TILE_INDEX.PORTAL_TO_OVERWORLD, '#075985', '#0284c7', '#38bdf8', '#e0f2fe', 41);
  portalEspiral(TILE_INDEX.PORTAL_TO_TESOURO, '#14532d', '#16a34a', '#4ade80', '#fde047', 43);
  portalEspiral(TILE_INDEX.PORTAL_TO_SOMBRIA, '#2e1065', '#6d28d9', '#a855f7', '#f87171', 47);
  // Molduras: bloco de pedra com veios/brilho da cor do portal.
  const molduraPortal = (tile: number, base: string, sombra: string, luz: string, veio: string, brilho: string, seed: number) => {
    drawTile(ctx, tile, (x, y) => {
      const borda = x === 0 || x === 15 || y === 0 || y === 15;
      const canto = (x <= 2 || x >= 13) && (y <= 2 || y >= 13);
      const veioPx = (x + y * 2) % 9 === 0 || (x * 2 - y) % 11 === 0;
      if (canto && (x + y) % 2 === 0) return brilho;
      if (borda) return sombra;
      if (veioPx) return veio;
      const r = noiseByte(x, y, seed);
      if (r > 0.84) return luz;
      if (r < 0.2) return sombra;
      return base;
    });
  };
  molduraPortal(TILE_INDEX.MOLDURA_RETORNO, '#cbd5e1', '#64748b', '#f8fafc', '#38bdf8', '#e0f2fe', 71);
  molduraPortal(TILE_INDEX.MOLDURA_TESOURO, '#b45309', '#713f12', '#f5c542', '#22c55e', '#fde047', 72);
  molduraPortal(TILE_INDEX.MOLDURA_SOMBRIA, '#1e1b2e', '#0b0714', '#3b2d5c', '#7e22ce', '#c084fc', 73);

  // Trilho de mina (vista de cima, trilhos correndo no eixo X):
  // dormentes de madeira e duas barras de ferro brilhando.
  drawTile(ctx, TILE_INDEX.TRILHO, (x, y) => {
    if (y === 3 || y === 12) return x % 4 === 0 ? '#cbd5e1' : '#94a3b8';
    if (y === 4 || y === 11) return '#64748b';
    if (x % 4 === 1 && y >= 1 && y <= 14) {
      return noiseByte(x, y, 74) > 0.5 ? '#7c4a21' : '#5d3413';
    }
    return 'rgba(0,0,0,0)';
  });
  // Carrinho de mina: ferro escuro com painéis, rebites e ferrugem.
  drawTile(ctx, TILE_INDEX.CARRINHO, (x, y) => {
    const borda = x === 0 || x === 15 || y === 0 || y === 15;
    if (borda) return '#1e293b';
    if ((x === 2 || x === 13) && (y === 2 || y === 13)) return '#cbd5e1';
    if (x === 7 || x === 8) return '#334155';
    const r = noiseByte(x, y, 75);
    if (r > 0.9) return '#b45309';
    if (r > 0.72) return '#7d8aa0';
    if (r < 0.2) return '#475569';
    return '#64748b';
  });
  // Teia de aranha: fios radiais e anéis, fundo transparente.
  drawTile(ctx, TILE_INDEX.TEIA, (x, y) => {
    const dx = x - 7.5;
    const dy = y - 7.5;
    const r = Math.hypot(dx, dy);
    const ang = Math.atan2(dy, dx);
    const fioRadial = Math.abs(Math.sin(ang * 4)) < 0.14;
    const anel = [2.2, 4.2, 6.2, 8.2].some((rr) => Math.abs(r - rr - Math.sin(ang * 8) * 0.35) < 0.42);
    if (r < 1.1 || fioRadial || anel) return 'rgba(226,232,240,0.92)';
    return 'rgba(0,0,0,0)';
  });

  // Mesa de Construção / bancada de trabalho, textura nova e bonita:
  // tampo de tábuas claras com a grade 3x3 bem desenhada e moldura
  // escura, frente com serrinha e martelo pendurados, lateral com
  // tábuas e pernas. Reconhecível de todos os lados, igual Minecraft.
  const tabuaMesa = (x: number, y: number, seed: number) => {
    const r = noiseByte(x, Math.floor(y / 2), seed);
    if (r > 0.85) return '#e0aa63';
    if (r < 0.16) return '#a8743a';
    return '#c08b4a';
  };
  drawTile(ctx, TILE_INDEX.MESA_TOP, (x, y) => {
    // Moldura escura da bancada.
    if (x === 0 || x === 15 || y === 0 || y === 15) return '#4a2c12';
    if (x === 1 || x === 14 || y === 1 || y === 14) return '#6b4423';
    // Grade 3x3 da receita, sulco escuro com luzinha embaixo.
    if (x === 5 || x === 10 || y === 5 || y === 10) return '#5c381b';
    if (x === 6 || x === 11 || y === 6 || y === 11) return '#8a5a2b';
    // Quadradinhos da grade um pouco mais claros que a tábua.
    const r = noiseByte(x, y, 77);
    if (r > 0.86) return '#eec27f';
    if (r < 0.16) return '#b07a3f';
    return '#d19a55';
  });
  // Frente da bancada: tampo grosso, serrinha à esquerda, martelo à
  // direita, gavetinha no meio e pernas fortes.
  drawTile(ctx, TILE_INDEX.MESA_FRONT, (x, y) => {
    if (y <= 1) return y === 0 ? '#8a5a2b' : '#c98d4b'; // tampo
    if (y === 2) return '#4a2c12'; // sombra embaixo do tampo
    // Pernas
    if ((x <= 1 || x >= 14) && y >= 11) return x === 0 || x === 15 ? '#4a2c12' : '#6b4423';
    if (y === 14 && x >= 2 && x <= 13) return '#5c381b'; // travessa
    // Serrinha pendurada (lâmina cinza dentada + cabo)
    if (x >= 3 && x <= 5 && y >= 4 && y <= 9) {
      if (y === 9) return (x % 2 === 0) ? '#cbd5e1' : '#64748b';
      if (x === 5 && y <= 6) return '#7c4a21';
      return noiseByte(x, y, 79) > 0.5 ? '#cbd5e1' : '#94a3b8';
    }
    // Martelo pendurado (cabeça de ferro + cabo de madeira)
    if (y >= 4 && y <= 5 && x >= 10 && x <= 13) return y === 4 ? '#cbd5e1' : '#64748b';
    if (x === 11 && y >= 6 && y <= 10) return '#8a5a2b';
    // Gavetinha no centro com puxador dourado
    if (x >= 7 && x <= 9 && y >= 5 && y <= 8) {
      if (x === 8 && y === 6) return '#facc15';
      if (x === 7 || x === 9 || y === 5 || y === 8) return '#5c381b';
      return '#a8743a';
    }
    if (y === 3) return '#7c4a21';
    return tabuaMesa(x, y, 78);
  });
  // Lateral da bancada: tábuas verticais, prateleira e pernas.
  drawTile(ctx, TILE_INDEX.MESA_SIDE, (x, y) => {
    if (y <= 1) return y === 0 ? '#8a5a2b' : '#c98d4b';
    if (y === 2) return '#4a2c12';
    if ((x <= 1 || x >= 14) && y >= 11) return x === 0 || x === 15 ? '#4a2c12' : '#6b4423';
    if (y === 10) return '#7c4a21'; // prateleira
    if (y === 14 && x >= 2 && x <= 13) return '#5c381b';
    // Potinhos/ferramentas na prateleira
    if (y >= 7 && y <= 9 && (x === 4 || x === 11)) return x === 4 ? '#b45309' : '#64748b';
    if (x % 4 === 0) return '#7c4a21'; // junta das tábuas
    return tabuaMesa(x, y, 80);
  });


  // ===== Designs das mesas (imagens que o Gilberto mandou) =====
  // Mesa de Construcao: tampo com a PLANTA AZUL de casa aberta (linhas
  // brancas desenhando a casa, grade da receita nos cantos), frente
  // com placa de madeira, coroa dourada e estrelinhas, lateral com
  // ferramentas penduradas e lampiao aceso. Textura propria.
  drawTile(ctx, TILE_INDEX.MESA_TOP, (x, y) => {
    if (x === 0 || x === 15 || y === 0 || y === 15) return '#4a2c12';
    if (x === 1 || x === 14 || y === 1 || y === 14) return '#8a5a2b';
    // Folha azul da planta
    const linha = '#dbeafe';
    const azul = (x + y) % 2 === 0 ? '#1d4ed8' : '#2563eb';
    // Casa desenhada na planta: telhado, paredes, porta e janelas
    const telhado = (y === 4 && x >= 6 && x <= 9) || (y === 5 && x >= 5 && x <= 10) ||
      (y === 6 && (x === 4 || x === 11));
    const parede = ((x === 5 || x === 10) && y >= 7 && y <= 12) || (y === 12 && x >= 5 && x <= 10);
    const porta = (x === 7 || x === 8) && y >= 10 && y <= 12;
    const janela = (y === 8 && (x === 6 || x === 9));
    if (telhado || parede || porta || janela) return linha;
    if (x === 3 || x === 12 || y === 3 || y === 13) return '#93c5fd'; // borda da folha
    if ((x === 2 || x === 13) && (y === 2 || y === 13)) return '#facc15'; // tachinha dourada
    return azul;
  });
  drawTile(ctx, TILE_INDEX.MESA_FRONT, (x, y) => {
    if (y <= 1) return y === 0 ? '#8a5a2b' : '#c98d4b'; // tampo grosso
    if (y === 2) return '#4a2c12';
    if ((x <= 1 || x >= 14) && y >= 12) return x === 0 || x === 15 ? '#4a2c12' : '#6b4423';
    // Placa de madeira no meio com coroa dourada e estrelas
    if (x >= 3 && x <= 12 && y >= 4 && y <= 11) {
      if (x === 3 || x === 12 || y === 4 || y === 11) return '#5c381b';
      // Coroa: tres pontas + base
      const coroa = (y === 5 && (x === 6 || x === 7 || x === 9)) ||
        (y === 6 && x >= 6 && x <= 9);
      if (coroa) return '#facc15';
      if (y === 8 && x >= 4 && x <= 11) return x % 2 === 0 ? '#fbbf24' : '#92400e'; // letras douradas
      if (y === 10 && (x === 6 || x === 8 || x === 10)) return '#fde68a'; // estrelinhas
      return '#7c4a21';
    }
    // Lampioes acesos dos lados da placa
    if ((x === 1 || x === 14) && y >= 5 && y <= 8) return y === 5 || y === 8 ? '#292524' : '#fbbf24';
    if (y === 3) return '#7c4a21';
    return tabuaMesa(x, y, 78);
  });
  drawTile(ctx, TILE_INDEX.MESA_SIDE, (x, y) => {
    if (y <= 1) return y === 0 ? '#8a5a2b' : '#c98d4b';
    if (y === 2) return '#4a2c12';
    if ((x <= 1 || x >= 14) && y >= 12) return x === 0 || x === 15 ? '#4a2c12' : '#6b4423';
    // Serrote pendurado
    if (x >= 2 && x <= 4 && y >= 4 && y <= 9) {
      if (y === 9) return x % 2 === 0 ? '#e2e8f0' : '#64748b';
      if (x === 4 && y <= 6) return '#b45309';
      return '#cbd5e1';
    }
    // Picareta pendurada
    if (y === 4 && x >= 6 && x <= 9) return '#94a3b8';
    if (x === 7 && y >= 5 && y <= 10) return '#8a5a2b';
    // Machado pendurado
    if (x >= 11 && x <= 13 && y >= 4 && y <= 6) return x === 13 ? '#e2e8f0' : '#94a3b8';
    if (x === 11 && y >= 5 && y <= 10) return '#8a5a2b';
    if (y === 11) return '#7c4a21'; // prateleira
    if (y === 14 && x >= 2 && x <= 13) return '#5c381b';
    if (x % 4 === 0) return '#7c4a21';
    return tabuaMesa(x, y, 80);
  });
  // Planta azul (folha solta no tampo) e rolo de planta
  drawTile(ctx, TILE_INDEX.MESA_PLANTA, (x, y) => {
    if (x === 0 || x === 15 || y === 0 || y === 15) return '#93c5fd';
    const casa = (y === 5 && x >= 6 && x <= 9) || (y === 6 && x >= 5 && x <= 10) ||
      ((x === 5 || x === 10) && y >= 7 && y <= 12) || (y === 12 && x >= 5 && x <= 10) ||
      ((x === 7 || x === 8) && y >= 10);
    if (casa) return '#eff6ff';
    return (x + y) % 2 === 0 ? '#1e40af' : '#1d4ed8';
  });
  drawTile(ctx, TILE_INDEX.MESA_ROLO, (x, y) => {
    const r = Math.hypot(x - 7.5, y - 7.5);
    if (r > 7) return '#1e3a8a';
    if (r > 5.4) return '#2563eb';
    if (r > 3.6) return '#dbeafe';
    if (r > 1.8) return '#3b82f6';
    return '#eff6ff';
  });
  // Lampiao aceso da mesa: moldura escura, vidro amarelo brilhando
  drawTile(ctx, TILE_INDEX.MESA_LAMPIAO, (x, y) => {
    if (y <= 1 || y >= 14 || x <= 1 || x >= 14) return '#292524';
    if (x === 2 || x === 13 || y === 2 || y === 13) return '#44403c';
    const r = Math.hypot(x - 7.5, y - 8);
    if (r < 2.6) return '#fef08a';
    if (r < 4.6) return '#facc15';
    return '#f59e0b';
  });
  drawTile(ctx, TILE_INDEX.OURO_TRIM, (x, y) => {
    if (x === 0 || x === 15 || y === 0 || y === 15) return '#92400e';
    return (x + y) % 2 === 0 ? '#f59e0b' : '#fbbf24';
  });
  // Mesa de Encantamento: pedra escura roxa, filete dourado, gema
  // roxa na frente e circulo de runas brilhando no tampo.
  const pedraRoxa = (x: number, y: number, seed: number) => {
    const junta = y % 4 === 3 || ((x + (Math.floor(y / 4) % 2) * 4) % 8) === 0;
    if (junta) return '#1e1033';
    const r = noiseByte(x, y, seed);
    if (r > 0.86) return '#4c1d95';
    if (r < 0.18) return '#241243';
    return '#31215c';
  };
  drawTile(ctx, TILE_INDEX.ENC_TOP, (x, y) => {
    if (x === 0 || x === 15 || y === 0 || y === 15) return '#b45309'; // filete dourado
    if ((x === 1 || x === 14) && (y === 1 || y === 14)) return '#facc15';
    const r = Math.hypot(x - 7.5, y - 7.5);
    if (Math.abs(r - 5.6) < 0.55) return '#c084fc'; // circulo de runas
    if (Math.abs(r - 3.4) < 0.45) return '#a855f7';
    if (r < 1.6) return '#e9d5ff'; // centro brilhando
    return pedraRoxa(x, y, 110);
  });
  drawTile(ctx, TILE_INDEX.ENC_FRONT, (x, y) => {
    if (y === 0 || y === 15) return '#b45309';
    if ((x === 1 || x === 14) && y >= 2 && y <= 13) return '#f59e0b'; // filetes dourados
    // Gema roxa em losango no meio, com moldura dourada
    const d = Math.abs(x - 7.5) + Math.abs(y - 7.5);
    if (d < 1.6) return '#e9d5ff';
    if (d < 3.1) return '#a855f7';
    if (d < 4.1) return '#7c3aed';
    if (d < 5.0) return '#f59e0b';
    if (y === 2 || y === 13) return '#6d28d9';
    return pedraRoxa(x, y, 111);
  });
  drawTile(ctx, TILE_INDEX.ENC_SIDE, (x, y) => {
    if (y === 0 || y === 15) return '#b45309';
    if (x === 0 || x === 15) return '#f59e0b';
    // Geminhas roxas nos cantos do painel
    const gema = (cx: number, cy: number) => Math.abs(x - cx) + Math.abs(y - cy) < 1.6;
    if (gema(3, 4) || gema(12, 4) || gema(3, 11) || gema(12, 11)) return '#c084fc';
    if (x >= 5 && x <= 10 && y >= 6 && y <= 9) return '#3b1470'; // painel central
    return pedraRoxa(x, y, 112);
  });
  // Livro aberto brilhando (paginas claras, runas roxas, capa dourada)
  drawTile(ctx, TILE_INDEX.LIVRO_ABERTO, (x, y) => {
    if (x === 7 || x === 8) return '#b45309'; // lombada do meio
    if (y === 0 || y === 15 || x === 0 || x === 15) return '#92400e';
    if (y === 1 || y === 14) return '#f59e0b';
    // Linhas de runa nas paginas
    if ((y === 4 || y === 7 || y === 10) && x >= 2 && x <= 6) return '#7c3aed';
    if ((y === 5 || y === 8 || y === 11) && x >= 9 && x <= 13) return '#a855f7';
    const r = noiseByte(x, y, 113);
    return r > 0.8 ? '#ffffff' : '#fef3c7';
  });
  drawTile(ctx, TILE_INDEX.LIVRO_CAPA_ROXA, (x, y) => {
    if (x === 0 || x === 15 || y === 0 || y === 15) return '#4c1d95';
    if ((x <= 2 || x >= 13) && (y <= 2 || y >= 13)) return '#f59e0b'; // cantos dourados
    const d = Math.abs(x - 7.5) + Math.abs(y - 7.5);
    if (d < 1.6) return '#e9d5ff';
    if (d < 3.1) return '#a855f7';
    return '#2e1065';
  });

  drawTile(ctx, TILE_INDEX.SNOW_PEAK, (x, y) => {
    const r = noiseByte(x, y, 27);
    if (r > 0.8) return '#ffffff';
    if (r < 0.2) return '#dbeafe';
    return '#f1f5f9';
  });

  // Fornalha de pedra, textura nova: pedras grandes com junta escura,
  // boca de fogo SÓ na frente (com brasa acesa e grade), lateral e
  // costas de pedra lisa e topo com a chaminézinha no meio.
  const pedraFornalha = (x: number, y: number, seed: number) => {
    // Juntas entre as pedras grandes (fileiras desencontradas).
    const juntaV = ((x + (Math.floor(y / 4) % 2) * 4) % 8) === 0;
    if (y % 4 === 3 || juntaV) return '#3f454d';
    const r = noiseByte(x, y, seed);
    if (r > 0.82) return '#9aa3ad';
    if (r < 0.2) return '#5b626b';
    return '#767e88';
  };
  // Fornalha classica potente / forno medieval (escolha do Gilberto,
  // referencias 1, 2 e 4): pedra cinza em blocos grandes, boca em
  // arco com fogo forte subindo, brasa viva, cinta de ferro com
  // rebite e fuligem em cima do arco. Textura propria, sem copiar
  // textura de ninguem. Boca SO na frente.
  drawTile(ctx, TILE_INDEX.FURNACE_FRONT, (x, y) => {
    if (y === 1) return (x === 2 || x === 7 || x === 8 || x === 13) ? '#9aa3ad' : '#2b2f36';
    if (y === 0) return '#3f454d';
    const meiaLargura = y <= 5 ? 3 : y === 6 ? 4 : 5;
    const naBoca = y >= 4 && y <= 13 && Math.abs(x - 7.5) <= meiaLargura - 0.5;
    const bordaArco = y >= 3 && y <= 13 && Math.abs(x - 7.5) <= meiaLargura + 0.5 && !naBoca;
    if (bordaArco) return (x + y) % 2 === 0 ? '#4b5158' : '#5b626b';
    if (naBoca) {
      if (x === 5 || x === 10) return '#1c1f24'; // grade de ferro
      if (y >= 11) {
        const centro = Math.abs(x - 7.5);
        if (centro < 1.6) return '#fff7cc';
        if (centro < 3) return noiseByte(x, y, 28) > 0.4 ? '#fde047' : '#f97316';
        return noiseByte(x, y, 29) > 0.5 ? '#ea580c' : '#991b1b';
      }
      const chama = (x === 7 || x === 8) ? 5 : (x === 6 || x === 9) ? 7 : 9;
      if (y >= chama) {
        if (x === 7 || x === 8) return y <= 7 ? '#f97316' : '#facc15';
        return noiseByte(x, y, 33) > 0.45 ? '#ea580c' : '#b91c1c';
      }
      if (y === 4 && (x === 7 || x === 8)) return '#7c2d12';
      return '#0d0f12';
    }
    if (y >= 2 && y <= 3 && x >= 5 && x <= 10 && noiseByte(x, y, 34) > 0.35) return '#23262c';
    if (y === 14 && x >= 2 && x <= 13) return '#4b5158';
    if (y === 15) return '#33383f';
    return pedraFornalha(x, y, 28);
  });
  drawTile(ctx, TILE_INDEX.FURNACE_TOP, (x, y) => {
    const d = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5));
    if (d <= 1.5) return '#0d0f12';
    if (d <= 2.5) return '#2b2f36';
    if (d <= 3.5) return (x + y) % 2 === 0 ? '#4b5158' : '#5b626b';
    if (d <= 4.5 && noiseByte(x, y, 31) > 0.5) return '#3a3f46';
    return pedraFornalha(x, y, 29);
  });
  drawTile(ctx, TILE_INDEX.FURNACE_SIDE, (x, y) => {
    if (y === 1) return (x === 2 || x === 7 || x === 8 || x === 13) ? '#9aa3ad' : '#2b2f36';
    if (y === 0) return '#3f454d';
    if (y === 15) return '#33383f';
    return pedraFornalha(x, y, 30);
  });

  // Cama inteira (1x2, igual ao Minecraft): o topo do pé é coberta
  // vermelha com a madeira do pé na ponta; o topo da cabeceira tem o
  // travesseiro branco encostado na madeira da cabeceira. Nos dois, a
  // parte de cima da imagem (y pequeno) aponta para a cabeceira — o
  // chunkMesher gira o UV conforme a direção em que a cama foi posta.
  drawTile(ctx, TILE_INDEX.BED, (x, y) => {
    if (x === 0 || x === 15 || y === 0 || y === 15) {
      return noiseByte(x, y, 38) > 0.6 ? '#7c4a21' : '#5d3413';
    }
    if (y <= 4) {
      if (y <= 2) return noiseByte(x, y, 39) > 0.6 ? '#fca5a5' : '#ffffff';
      return '#dc2626';
    }
    return noiseByte(x, y, 40) > 0.7 ? '#f1f5f9' : '#e2e8f0';
  });
  drawTile(ctx, TILE_INDEX.BED_TOP_PE, (x, y) => {
    // Madeira do pé da cama na ponta de baixo da imagem.
    if (y >= 14) return noiseByte(x, y, 90) > 0.55 ? '#8a5a2b' : '#6b4423';
    // Moldura de madeira nas laterais.
    if (x === 0 || x === 15) return '#6b4423';
    // Dobra do lençol branco perto da cabeceira.
    if (y <= 1) return noiseByte(x, y, 91) > 0.5 ? '#ffffff' : '#e2e8f0';
    // Coberta vermelha com sombra nas bordas.
    const r = noiseByte(x, y, 92);
    if (x === 1 || x === 14) return '#991b1b';
    return r > 0.72 ? '#ef4444' : r < 0.2 ? '#b91c1c' : '#dc2626';
  });
  drawTile(ctx, TILE_INDEX.BED_TOP_CABECEIRA, (x, y) => {
    // Madeira da cabeceira na ponta de cima da imagem.
    if (y <= 1) return noiseByte(x, y, 93) > 0.55 ? '#8a5a2b' : '#6b4423';
    if (x === 0 || x === 15) return '#6b4423';
    // Travesseiro branco com bordinha cinza.
    if (y <= 6) {
      if (y === 6 || x === 1 || x === 14) return '#cbd5e1';
      return noiseByte(x, y, 94) > 0.5 ? '#ffffff' : '#f1f5f9';
    }
    // Coberta vermelha no resto.
    const r = noiseByte(x, y, 95);
    if (x === 1 || x === 14) return '#991b1b';
    return r > 0.72 ? '#ef4444' : r < 0.2 ? '#b91c1c' : '#dc2626';
  });
  // Lateral da cama: coberta vermelha em cima, lençol, estrado de
  // madeira e pezinhos escuros nos cantos.
  drawTile(ctx, TILE_INDEX.BED_SIDE, (x, y) => {
    if (y <= 4) return noiseByte(x, y, 96) > 0.6 ? '#dc2626' : '#b91c1c';
    if (y <= 6) return '#f1f5f9';
    if (y >= 13 && (x <= 1 || x >= 14)) return '#3f2712';
    if (y === 12) return '#5d3413';
    return noiseByte(x, y, 97) > 0.55 ? '#8a5a2b' : '#6b4423';
  });
  // Ponta da cama (pé/cabeceira por fora): madeira com coberta em cima.
  drawTile(ctx, TILE_INDEX.BED_END, (x, y) => {
    if (y <= 3) return noiseByte(x, y, 98) > 0.6 ? '#dc2626' : '#991b1b';
    if (x % 4 === 0) return '#5d3413';
    if (y >= 13 && (x <= 1 || x >= 14)) return '#3f2712';
    return noiseByte(x, y, 99) > 0.55 ? '#8a5a2b' : '#6b4423';
  });

  // Baú de madeira FECHADO e bonitinho, igual ao Minecraft: tampa na
  // parte de cima com a linha da tampa, tábuas horizontais, cintas de
  // ferro escuro nas bordas e fechadura dourada SÓ na frente. A
  // lateral não tem fechadura e o topo é a tampa fechada (antes a
  // fechadura aparecia em todos os lados e o topo era baú aberto com
  // tesouro — muito estranho, pedido do Gilberto). O topo aberto com
  // tesouro continua no carrinho-baú da mina abandonada.
  const madeiraBau = (x: number, y: number, seed: number) => {
    if (y % 4 === 3) return '#6e451f'; // junta entre as tábuas
    const r = noiseByte(x, Math.floor(y / 2), seed);
    if (r > 0.86) return '#c98a4b';
    if (r < 0.16) return '#8a5a2b';
    return '#a8743a';
  };
  const molduraBau = (x: number, y: number) =>
    x === 0 || x === 15 || y === 0 || y === 15 ? '#3d2712'
    : x === 1 || x === 14 ? '#57534e' // cinta de ferro
    : null;
  drawTile(ctx, TILE_INDEX.CHEST, (x, y) => {
    const moldura = molduraBau(x, y);
    if (moldura) return moldura;
    // Linha da tampa fechada.
    if (y === 4) return '#3d2712';
    if (y === 5) return '#7c4a21';
    // Fechadura dourada pendurada na tampa, com buraquinho da chave.
    if (x >= 7 && x <= 8 && y >= 4 && y <= 8) {
      if (y === 4) return '#92400e';
      if ((x === 7 && y === 6) || (x === 7 && y === 7)) return '#451a03';
      return (x === 7 && y === 5) ? '#fde047' : '#eab308';
    }
    // Rebites dourados nas cintas.
    if ((x === 1 || x === 14) && (y === 2 || y === 13)) return '#d97706';
    return madeiraBau(x, y, 41);
  });
  // Lateral/costas do baú: mesma madeira e cintas, SEM fechadura.
  drawTile(ctx, TILE_INDEX.CHEST_SIDE, (x, y) => {
    const moldura = molduraBau(x, y);
    if (moldura) return moldura;
    if (y === 4) return '#3d2712';
    if (y === 5) return '#7c4a21';
    if ((x === 1 || x === 14) && (y === 2 || y === 13)) return '#d97706';
    return madeiraBau(x, y, 42);
  });
  // Topo do baú: tampa fechada de tábuas com cintas de ferro.
  drawTile(ctx, TILE_INDEX.CHEST_TOP, (x, y) => {
    if (x === 0 || x === 15 || y === 0 || y === 15) return '#3d2712';
    if (x === 1 || x === 14) return '#57534e';
    if (y % 4 === 3) return '#6e451f';
    if ((x === 1 || x === 14) && (y === 2 || y === 13)) return '#d97706';
    const r = noiseByte(x, Math.floor(y / 2), 43);
    if (r > 0.86) return '#d29a55';
    if (r < 0.16) return '#96622e';
    return '#b57f42';
  });

  // Topo do baú aberto: borda de madeira e o interior escuro com
  // moedinhas de ouro e joias brilhando dentro.
  drawTile(ctx, TILE_INDEX.CHEST_TOP_ABERTO, (x, y) => {
    // Borda de madeira do baú
    if (x <= 1 || x >= 14 || y <= 1 || y >= 14) {
      if ((x <= 1 || x >= 14) && (y <= 1 || y >= 14)) return '#d97706';
      return noiseByte(x, y, 45) > 0.55 ? '#a06a3b' : '#7c4a21';
    }
    // Moedas de ouro e joias dentro do baú
    const r = noiseByte(x, y, 46);
    if (r > 0.9) return '#fde047';
    if (r > 0.8) return '#facc15';
    if (r > 0.76) return '#34d399';
    if (r > 0.72) return '#f472b6';
    // Interior escuro do baú
    return r > 0.4 ? '#3a2410' : '#241505';
  });

  drawTile(ctx, TILE_INDEX.GRILL, (x, y) => {
    // Brasas laranja/amarelo no centro
    if (x >= 5 && x <= 10 && y >= 6 && y <= 9) {
      return (x + y) % 2 === 0 ? '#f97316' : '#facc15';
    }
    // Grade preta sobre as brasas
    if ((x === 5 || x === 10 || y === 6 || y === 9) && x >= 4 && x <= 11 && y >= 5 && y <= 10) return '#18181b';
    // Tijolos cinza com juntas
    if (y % 4 === 0 || x % 4 === 0) return '#44403c';
    return noiseByte(x, y, 42) > 0.6 ? '#78716c' : '#57534e';
  });

  // Planta da plantação como no Minecraft: desenhada com fundo
  // TRANSPARENTE — o chunkMesher desenha duas lâminas cruzadas (X) com
  // esta textura, então a planta é plantinha de verdade, não um cubo
  // verde quadradão. Caule no meio, folhas dos lados, comida no topo.
  const desenharPlanta = (tile: number, corComida: string, seed: number) => {
    drawTile(ctx, tile, (x, y) => {
      const caule = x === 7 || x === 8;
      const folhaEsq = y >= 5 && y <= 11 && x >= 7 - (y - 4) && x < 7 && (x + y) % 2 === 0;
      const folhaDir = y >= 4 && y <= 10 && x <= 8 + (y - 3) && x > 8 && (x + y) % 2 === 1;
      const folhaBaixo = y >= 11 && y <= 14 && ((x >= 3 && x < 7 && (x + y) % 2 === 0) || (x > 8 && x <= 12 && (x + y) % 2 === 1));
      const comida = y >= 2 && y <= 5 && x >= 6 && x <= 9 && noiseByte(x, y, seed) > 0.35;
      if (comida) return noiseByte(x, y, seed + 1) > 0.6 ? corComida : '#65a30d';
      if (caule && y >= 4) return y % 3 === 0 ? '#3f6212' : '#4d7c0f';
      if (folhaEsq || folhaDir || folhaBaixo) {
        return noiseByte(x, y, seed + 2) > 0.55 ? '#65a30d' : '#4d7c0f';
      }
      return 'rgba(0,0,0,0)';
    });
  };
  desenharPlanta(TILE_INDEX.CROP, '#facc15', 43);

  drawTile(ctx, TILE_INDEX.TOMBSTONE, (x, y) => {
    // Cruz mais escura no centro
    if ((x >= 7 && x <= 8 && y >= 3 && y <= 12) || (x >= 4 && x <= 11 && y >= 5 && y <= 6)) return '#4b5563';
    // Pedra cinza
    const r = noiseByte(x, y, 44);
    if (r > 0.82) return '#d1d5db';
    if (r < 0.22) return '#6b7280';
    return '#9ca3af';
  });

  // Lava estilo Minecraft: laranja vivo com veios amarelos que lembram
  // lava borbulhando, e manchas vermelhas mais escuras.
  drawTile(ctx, TILE_INDEX.LAVA, (x, y) => {
    const vein = (x * 3 + y * 5) % 7 === 0 || (x + y * 2) % 9 === 0;
    if (vein) return '#fde047';
    const r = noiseByte(x, y, 45);
    if (r > 0.75) return '#fb923c';
    if (r < 0.25) return '#dc2626';
    return '#f97316';
  });

  // Pedra vulcânica (basalto): cinza bem escuro, quase preto, com
  // pontinhos de cinza — o chão de cinzas ao redor do vulcão.
  drawTile(ctx, TILE_INDEX.BASALT, (x, y) => {
    const r = noiseByte(x, y, 46);
    if (r > 0.85) return '#78716c';
    if (r < 0.2) return '#1c1917';
    if (r > 0.6) return '#57534e';
    return '#44403c';
  });

  // Cerca da farm: textura de madeira para o mourão e as travessas
  // (o chunkMesher monta a cerca de verdade, não um cubo cheio).
  drawTile(ctx, TILE_INDEX.CERCA, (x, y) => {
    if (x % 4 === 0) return '#5d3413';
    return noiseByte(x, Math.floor(y / 2), 70) > 0.5 ? '#a06a3b' : '#8a5a2b';
  });
  // Portão da farm: moldura com X de madeira e fundo transparente.
  drawTile(ctx, TILE_INDEX.PORTAO, (x, y) => {
    if (x <= 1 || x >= 14 || y <= 1 || y >= 14) return '#854d0e';
    if (Math.abs(x - y) <= 1 || Math.abs(x + y - 15) <= 1) return '#ca8a04';
    return 'rgba(0,0,0,0)';
  });
  // Terra arada (topo): sulcos escuros em fileiras, terra úmida marrom
  // escura como a farmland do Minecraft.
  drawTile(ctx, TILE_INDEX.TERRA_ARADA, (x, y) => {
    if (y % 4 === 0) return '#2e1a0c';
    if (y % 4 === 2) return '#6b4423';
    const r = noiseByte(x, y, 73);
    return r > 0.82 ? '#7c5230' : r < 0.2 ? '#3b2110' : '#54331a';
  });
  // Terra arada (lateral): terra com a faixa escura do sulco em cima.
  drawTile(ctx, TILE_INDEX.TERRA_ARADA_SIDE, (x, y) => {
    if (y <= 2) return '#2e1a0c';
    const r = noiseByte(x, y, 75);
    return r > 0.85 ? '#a65938' : r < 0.2 ? '#6b331d' : '#8d482b';
  });
  // Broto: mudinha verde pequena, fundo transparente (lâminas cruzadas).
  drawTile(ctx, TILE_INDEX.BROTO, (x, y) => {
    const caule = (x === 7 || x === 8) && y >= 9;
    const folha = y >= 6 && y <= 9 && x >= 5 && x <= 10 && (x + y) % 2 === 0;
    if (caule) return '#4d7c0f';
    if (folha) return noiseByte(x, y, 74) > 0.5 ? '#84cc16' : '#65a30d';
    return 'rgba(0,0,0,0)';
  });
  // Plantações maduras: plantinha cruzada com a cor da comida no topo.
  const cropTiles: [number, string, number][] = [
    [TILE_INDEX.CROP_TRIGO, '#eab308', 80],
    [TILE_INDEX.CROP_CENOURA, '#f97316', 81],
    [TILE_INDEX.CROP_BATATA, '#d6a35c', 82],
    [TILE_INDEX.CROP_ABOBORA, '#ea580c', 83],
    [TILE_INDEX.CROP_MELANCIA, '#22c55e', 84],
    [TILE_INDEX.CROP_FEIJAO, '#a16207', 85],
    [TILE_INDEX.CROP_ARROZ, '#fef9c3', 86],
    [TILE_INDEX.CROP_TOMATE, '#ef4444', 87],
  ];
  for (const [tile, corComida, seed] of cropTiles) {
    desenharPlanta(tile, corComida, seed);
  }

  // --- Sistema de teto de casa: 4 materiais, textura propria ---
  // Fileiras de telha com sombra embaixo de cada fileira (a cunha do
  // chunkMesher da a inclinacao; a textura da o desenho da telha).
  const desenharTelhado = (
    tile: number, base: string, clara: string, escura: string, junta: string, seed: number,
  ) => {
    drawTile(ctx, tile, (x, y) => {
      const fileira = Math.floor(y / 4);
      const desloc = fileira % 2 === 0 ? 0 : 2;
      if (y % 4 === 3) return junta;
      if ((x + desloc) % 4 === 3) return escura;
      if (y % 4 === 0) return clara;
      const r = noiseByte(x, y, seed);
      if (r > 0.88) return clara;
      if (r < 0.14) return escura;
      return base;
    });
  };
  desenharTelhado(TILE_INDEX.TELHADO_BARRO, '#b45309', '#d97706', '#92400e', '#7c2d12', 90);
  desenharTelhado(TILE_INDEX.TELHADO_MADEIRA, '#8a5a2b', '#a9713a', '#6e451f', '#4a2c17', 91);
  desenharTelhado(TILE_INDEX.TELHADO_PEDRA, '#64748b', '#94a3b8', '#475569', '#334155', 92);
  // Palha: fios verticais amarelos com amarrado escuro.
  drawTile(ctx, TILE_INDEX.TELHADO_PALHA, (x, y) => {
    if (y % 5 === 4) return '#a16207';
    const r = noiseByte(x, Math.floor(y / 3), 93);
    if (x % 3 === 0) return '#ca8a04';
    if (r > 0.8) return '#fde047';
    if (r < 0.2) return '#eab308';
    return '#facc15';
  });
  // Tijolos de pedra: fiadas desencontradas com argamassa.
  drawTile(ctx, TILE_INDEX.TIJOLO_PEDRA, (x, y) => {
    const fileira = Math.floor(y / 4);
    const desloc = fileira % 2 === 0 ? 0 : 4;
    if (y % 4 === 3 || (x + desloc) % 8 === 7) return '#4b4f55';
    if (y % 4 === 0) return '#9aa0a6';
    const r = noiseByte(x, y, 94);
    if (r > 0.86) return '#8b9096';
    if (r < 0.16) return '#62676d';
    return '#7a7f85';
  });
  // Tabuas escura e clara: veios de madeira com junta entre tabuas.
  const desenharTabua = (tile: number, base: string, clara: string, escura: string, seed: number) => {
    drawTile(ctx, tile, (x, y) => {
      if (y % 4 === 3) return escura;
      if ((x + Math.floor(y / 4) * 5) % 11 === 0) return escura;
      const r = noiseByte(x, Math.floor(y / 2), seed);
      if (r > 0.84) return clara;
      if (r < 0.18) return escura;
      return base;
    });
  };
  desenharTabua(TILE_INDEX.TABUA_ESCURA, '#4a2c17', '#5d3a1e', '#2b180b', 95);
  desenharTabua(TILE_INDEX.TABUA_CLARA, '#e7c98a', '#f3ddab', '#b98d4f', 96);
  // Bloco de quartzo: branco com coluna e capitel, desenho proprio.
  drawTile(ctx, TILE_INDEX.BLOCO_QUARTZO, (x, y) => {
    if (y <= 1 || y >= 14) return '#e2e8f0';
    if (x <= 1 || x >= 14) return '#cbd5e1';
    if (x === 7 || x === 8) return '#f1f5f9';
    const r = noiseByte(x, y, 97);
    if (r > 0.9) return '#ffffff';
    if (r < 0.1) return '#e2e8f0';
    return '#f8fafc';
  });

  // --- Energia da Brasa Viva: mesmo bloco de minerio da imagem
  // (pedra cinza com manchinhas), verde-azulado com nucleo
  // amarelo de brasa no meio de cada manchinha.
  drawOreTile(ctx, TILE_INDEX.BRASA_VIVA_ORE, '#14b8a6', '#5eead4', 14, '#0f766e', '#facc15');
  // Placas de pressao iguais as do Minecraft: madeira clara em
  // tabuas horizontais e pedra cinza lisa, sem desenho no meio.
  drawTile(ctx, TILE_INDEX.PLACA_MADEIRA, (x, y) => {
    if (y % 4 === 3) return '#8a6a3b'; // junta entre as tabuas
    if ((x + Math.floor(y / 4) * 7) % 13 === 0) return '#8a6a3b';
    const r = noiseByte(x, Math.floor(y / 2), 134);
    if (r > 0.86) return '#d9b87c';
    if (r < 0.16) return '#b08d55';
    return '#c8a165';
  });
  drawTile(ctx, TILE_INDEX.PLACA_PEDRA, (x, y) => {
    const r = noiseByte(x, y, 135);
    if (r > 0.88) return '#9a9a9a';
    if (r < 0.14) return '#6e6e6e';
    return '#828282';
  });
  // Fio de Brasa Viva: trilha de cristalzinhos no chao. Desligado e
  // verde escuro; ligado acende verde-azulado com nucleo amarelo.
  const desenharFio = (tile: number, ligado: boolean) => {
    drawTile(ctx, tile, (x, y) => {
      const trilha = (x >= 6 && x <= 9) || (y >= 6 && y <= 9);
      const cristalzinho = trilha && ((x + y) % 3 !== 0);
      if (cristalzinho) {
        if (!ligado) return noiseByte(x, y, 136) > 0.5 ? '#0f766e' : '#115e59';
        const r = noiseByte(x, y, 137);
        if (r > 0.8) return '#facc15';
        if (r > 0.4) return '#5eead4';
        return '#2dd4bf';
      }
      if (trilha) return ligado ? '#134e4a' : '#292524';
      return 'rgba(0,0,0,0)';
    });
  };
  desenharFio(TILE_INDEX.FIO_BRASA, false);
  desenharFio(TILE_INDEX.FIO_BRASA_LIGADO, true);
  // Pistao: caixa de pedra/madeira com cinta de ferro e cristal de
  // Brasa Viva no lado; frente de madeira, grudento verde de grude.
  drawTile(ctx, TILE_INDEX.PISTAO_LADO, (x, y) => {
    if (y <= 2) return '#8a5a2b';
    if (y === 3 || y === 12) return '#64748b';
    if (x >= 6 && x <= 9 && y >= 6 && y <= 9) {
      return noiseByte(x, y, 138) > 0.55 ? '#5eead4' : '#14b8a6';
    }
    if (x === 0 || x === 15 || y === 15) return '#4b4f55';
    const r = noiseByte(x, y, 139);
    if (r > 0.86) return '#9aa0a6';
    if (r < 0.16) return '#62676d';
    return '#7a7f85';
  });
  const desenharFrentePistao = (tile: number, base: string, clara: string, escura: string, seed: number) => {
    drawTile(ctx, tile, (x, y) => {
      if (x <= 1 || x >= 14 || y <= 1 || y >= 14) return escura;
      if (x === 2 || x === 13 || y === 2 || y === 13) return clara;
      if (x >= 6 && x <= 9 && y >= 6 && y <= 9) return escura;
      const r = noiseByte(x, y, seed);
      if (r > 0.86) return clara;
      if (r < 0.16) return escura;
      return base;
    });
  };
  desenharFrentePistao(TILE_INDEX.PISTAO_FRENTE, '#b07a3f', '#c98d4e', '#5c381b', 140);
  desenharFrentePistao(TILE_INDEX.PISTAO_GRUDENTO_FRENTE, '#65a30d', '#84cc16', '#365314', 141);
  drawTile(ctx, TILE_INDEX.PISTAO_BRACO, (x, y) => {
    if (x === 0 || x === 15 || y === 0 || y === 15) return '#475569';
    if (x >= 6 && x <= 9) return '#cbd5e1';
    return noiseByte(x, y, 142) > 0.5 ? '#94a3b8' : '#7d8aa0';
  });

  const atlasTexture = new THREE.CanvasTexture(canvas);
  atlasTexture.colorSpace = THREE.SRGBColorSpace;
  atlasTexture.magFilter = THREE.NearestFilter;
  atlasTexture.minFilter = THREE.NearestMipmapLinearFilter;
  atlasTexture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  atlasTexture.needsUpdate = true;

  const opaqueMaterial = new THREE.MeshStandardMaterial({
    map: atlasTexture,
    // Recorta os pixels transparentes das plantas cruzadas e do portão.
    alphaTest: 0.5,
    vertexColors: true,
    roughness: 0.85,
    metalness: 0.05,
  });

  // Água cor do Minecraft (#3f76e4) COM ondas de verdade: textura própria
  // de 32x32 (fora do atlas, para poder repetir e deslocar sem mexer nos
  // outros blocos) com listras claras onduladas. Antes o material era só
  // a cor chapada, sem map — a listra desenhada no atlas nunca aparecia e
  // a superfície ficava parada. O motor desloca o offset desta textura a
  // cada frame (atualizarOndasAgua), então as ondinhas andam no mar, no
  // rio, nas lagoas e nos canais. Custo: uma texturinha, nada por frame
  // além de dois números — leve para o Moto G9.
  const waterCanvas = document.createElement('canvas');
  waterCanvas.width = 32;
  waterCanvas.height = 32;
  const wctx = waterCanvas.getContext('2d')!;
  for (let py = 0; py < 32; py++) {
    for (let px = 0; px < 32; px++) {
      // Faixas onduladas: a altura da listra sobe e desce com o x, e o
      // padrão fecha nas bordas (32 é múltiplo do período) para repetir
      // sem costura quando a textura anda.
      const onda = Math.sin((px / 32) * Math.PI * 4) * 1.6;
      const faixa = ((py + onda) % 8 + 8) % 8;
      let cor: string;
      if (faixa < 1.1 && noiseByte(px, py, 41) > 0.25) cor = '#bfe0ff';
      else if (faixa < 2.2) cor = '#9ac2f2';
      else if (faixa < 3.1) cor = '#5b8def';
      else cor = noiseByte(px, py, 19) > 0.6 ? '#577fd6' : '#4c79d4';
      wctx.fillStyle = cor;
      wctx.fillRect(px, py, 1, 1);
    }
  }
  const waterTexture = new THREE.CanvasTexture(waterCanvas);
  waterTexture.colorSpace = THREE.SRGBColorSpace;
  waterTexture.wrapS = THREE.RepeatWrapping;
  waterTexture.wrapT = THREE.RepeatWrapping;
  waterTexture.magFilter = THREE.NearestFilter;
  waterTexture.minFilter = THREE.NearestMipmapLinearFilter;
  waterTexture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  waterTexture.needsUpdate = true;

  const waterMaterial = new THREE.MeshStandardMaterial({
    map: waterTexture,
    roughness: 0.12,
    metalness: 0.05,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  // Água que cai no buraco / escorre: mesmo azul e transparência da
  // água calma, mas sem textura de ondas (pedido do Gilberto).
  const waterFlowMaterial = new THREE.MeshStandardMaterial({
    color: 0x4c79d4,
    roughness: 0.12,
    metalness: 0.05,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  // Lava estilo Minecraft, desenhada por nós: crosta vermelho-escura
  // rachada, laranja vivo, veios amarelos quentes e bolhinhas claras.
  // Textura própria 32x32 (fora do atlas, igual à da água) para o
  // motor deslocar o offset bem devagar — a lava parece borbulhar e
  // escorrer sem custo por frame. O padrão usa ruído em grade grossa
  // (células de 4px) para as manchas ficarem grandes e legíveis, e
  // fecha nas bordas usando coordenadas espelhadas (sem costura).
  const lavaCanvas = document.createElement('canvas');
  lavaCanvas.width = 32;
  lavaCanvas.height = 32;
  const lctx = lavaCanvas.getContext('2d')!;
  // Ruído de valor que FECHA nas bordas (grade com volta): manchas
  // orgânicas de crosta e lava quente sem costura e sem desenho
  // repetido de tapete quando a textura repete no mar de lava.
  const ruidoFechado = (px: number, py: number, celulas: number, seed: number) => {
    const gx = (px / 32) * celulas;
    const gy = (py / 32) * celulas;
    const x0 = Math.floor(gx);
    const y0 = Math.floor(gy);
    const fx = gx - x0;
    const fy = gy - y0;
    const suave = (t: number) => t * t * (3 - 2 * t);
    const canto = (cx: number, cy: number) =>
      noiseByte(((cx % celulas) + celulas) % celulas, ((cy % celulas) + celulas) % celulas, seed);
    const topo = canto(x0, y0) + (canto(x0 + 1, y0) - canto(x0, y0)) * suave(fx);
    const base = canto(x0, y0 + 1) + (canto(x0 + 1, y0 + 1) - canto(x0, y0 + 1)) * suave(fx);
    return topo + (base - topo) * suave(fy);
  };
  for (let py = 0; py < 32; py++) {
    for (let px = 0; px < 32; px++) {
      const mancha = ruidoFechado(px, py, 4, 61) * 0.65 + ruidoFechado(px, py, 8, 63) * 0.35;
      const detalhe = noiseByte(px, py, 62);
      let cor: string;
      if (mancha > 0.78) cor = detalhe > 0.35 ? '#fde047' : '#facc15'; // ponto mais quente
      else if (mancha > 0.66) cor = detalhe > 0.5 ? '#fb923c' : '#f97316';
      else if (mancha < 0.3) cor = detalhe > 0.55 ? '#991b1b' : '#7f1d1d'; // crosta escura
      else if (mancha < 0.44) cor = detalhe > 0.5 ? '#dc2626' : '#b91c1c';
      else cor = detalhe > 0.6 ? '#ea580c' : '#f97316';
      if (detalhe > 0.96 && mancha > 0.5) cor = '#fef08a'; // bolhinha clara
      lctx.fillStyle = cor;
      lctx.fillRect(px, py, 1, 1);
    }
  }
  const lavaTexture = new THREE.CanvasTexture(lavaCanvas);
  lavaTexture.colorSpace = THREE.SRGBColorSpace;
  lavaTexture.wrapS = THREE.RepeatWrapping;
  lavaTexture.wrapT = THREE.RepeatWrapping;
  lavaTexture.magFilter = THREE.NearestFilter;
  lavaTexture.minFilter = THREE.NearestMipmapLinearFilter;
  lavaTexture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  lavaTexture.needsUpdate = true;

  // Lava brilha sozinha (emissive com a própria textura): o mar de
  // lava, o lago do vulcão e os rios ficam laranja vivo mesmo no
  // escuro da caverna, igual ao Minecraft.
  const lavaMaterial = new THREE.MeshStandardMaterial({
    map: lavaTexture,
    emissive: 0xffffff,
    emissiveMap: lavaTexture,
    emissiveIntensity: 0.65,
    roughness: 0.55,
    metalness: 0,
    side: THREE.DoubleSide,
  });

  const glassMaterial = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    roughness: 0.1,
    metalness: 0.15,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
  });

  return {
    atlasTexture,
    opaqueMaterial,
    waterMaterial,
    waterFlowMaterial,
    waterTexture,
    lavaMaterial,
    lavaTexture,
    glassMaterial,
  };
}
