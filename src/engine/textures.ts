import * as THREE from 'three';
import { criarAguaAnimada, criarAguaEscorrendoAnimada, criarLavaAnimada } from './aguaLavaTexturas.ts';
import { BLOCK_IDS, ITEM_IDS, ehCabecaPistao, ehFunil, ehFioBrasaViva, ehPistao, ehPlacaPressao, ehTelhado, ehTelhadoNovo, infoPistao, infoTelhadoNovo, placaPressaoBase, telhadoBase } from '../shared/types.ts';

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
  // Churrasqueira de tijolos com boca de fogo e grelha com
  // espetinhos; Mesa de Fusao = bigorna de ferro de verdade
  // (antes reusava a textura da fornalha); Altar do Tesouro
  // com desenho proprio (antes reusava o bloco ouro-esmeralda).
  GRILL_FRONT: 112,
  GRILL_TOP: 113,
  GRILL_SIDE: 114,
  FUSAO_FRONT: 115,
  FUSAO_TOP: 116,
  FUSAO_SIDE: 117,
  ALTAR_TESOURO: 118,
  CHALK_SIDE: 119,
  // Telhado novo estilo Hytale: superficie, borda/forro e cumeeira
  // de cada material (barro, madeira, pedra, palha).
  TELHADO_NOVO_BARRO: 120,
  TELHADO_NOVO_MADEIRA: 121,
  TELHADO_NOVO_PEDRA: 122,
  TELHADO_NOVO_PALHA: 123,
  TELHADO_BORDA_BARRO: 124,
  TELHADO_BORDA_MADEIRA: 125,
  TELHADO_BORDA_PEDRA: 126,
  TELHADO_BORDA_PALHA: 127,
  TELHADO_CUMEEIRA_BARRO: 128,
  TELHADO_CUMEEIRA_MADEIRA: 129,
  TELHADO_CUMEEIRA_PEDRA: 130,
  TELHADO_CUMEEIRA_PALHA: 131,
  // Sertao/deserto/cana (pedido do Gilberto).
  CANA_LADO: 132,
  CANA_TOPO_LADO: 133,
  CANA_TOPO: 134,
  CACTO_LADO: 135,
  CACTO_TOPO: 136,
  MANDACARU_LADO: 137,
  MANDACARU_TOPO: 138,
  XIQUE_LADO: 139,
  XIQUE_TOPO: 140,
  ARBUSTO_SECO: 141,
  ARENITO: 142,
  ARENITO_TOPO: 143,
  TERRA_RACHADA: 144,
  TERRA_VERMELHA: 145,
  FOLHA_SECA: 146,
  PAREDE_TAIPA: 147,
  // Cavernas profundas igual Minecraft.
  PEDRA_PROFUNDA: 148,
  ROCHA_MAE: 149,
  ESTALACTITE: 150,
  ESTALAGMITE: 151,
  MUSGO_CAVERNA: 152,
  FRUTA_BRILHANTE: 153,
  GERADOR_MONSTROS: 154,
  // Tocha: lateral do graveto com carvao, topo da chama e chama.
  TOCHA_LADO: 155,
  TOCHA_TOPO: 156,
  TOCHA_CHAMA: 157,
  PEDRA_CLARA: 158,
  TELHA_AZUL: 159,
  BANDEIRA_BRASIL: 160,
  TAPETE_VERMELHO: 161,
  TRONO_REI: 162,
  CROP_MILHO: 163,
  CROP_MANDIOCA: 164,
  // Trave do campo igual da vida real: branco da trave e rede do gol.
  TRAVE_BRANCA: 165,
  REDE_GOL: 166,
  // Vitrola de forro: caixa de madeira com corneta dourada (lado)
  // e prato com disco em cima (topo).
  VITROLA_LADO: 167,
  VITROLA_TOPO: 168,
  // Funil de ferro: lateral com rebite e boca escura por cima.
  FUNIL_LADO: 169,
  FUNIL_TOPO: 170,
  // La colocavel (ponte do Bed Wars): uma textura por cor.
  LA_BRANCA: 171, LA_PRETA: 172, LA_MARROM: 173,
  LA_CINZA: 174, LA_ROSA: 175, LA_DOURADA: 176,
  MINERIO_CAIPIRA: 177,
  CRISTAL_LUMINOSO: 178,
  MINERIO_ESTRELA: 179,
  PURIFICADOR_LADO: 180,
  PURIFICADOR_TOPO: 181,
  CORAL: 182,
  ALGA_MARINHA: 183,
  ESTRELA_DO_MAR: 184,
  // Biomas novos (17/12): troncos/folhas proprios de cada bioma.
  LOG_ESCURO_LADO: 185, LOG_ESCURO_TOPO: 186, FOLHA_ESCURA: 187,
  LOG_BETULA_LADO: 188, LOG_BETULA_TOPO: 189, FOLHA_BETULA: 190,
  LOG_CEREJEIRA_LADO: 191, LOG_CEREJEIRA_TOPO: 192, FOLHA_CEREJEIRA: 193,
  BAMBU_LADO: 194, BAMBU_TOPO: 195, FOLHA_SELVA: 196,
  LOG_MANGUE_LADO: 197, FOLHA_MANGUE: 198, FLOR_CAMPO: 199,
  LOG_PINHEIRO_LADO: 200, FOLHA_PINHEIRO: 201,
  GRAMA_FLORIDA_TOPO: 202, GRAMA_FLORIDA_LADO: 203,
  // Pantanal Brasileiro: madeira exclusiva, folha e flor.
  LOG_PANTANAL_LADO: 204, LOG_PANTANAL_TOPO: 205, FOLHA_PANTANAL: 206,
  FLOR_PANTANAL: 207, TABUA_PANTANAL: 208, BLOCO_CRISTAL_PANTANAL: 209,
  // Gruta Gelada: gelo inteiro, 2 estagios de rachadura e cristal.
  GELO_QUEBRADICO: 210, GELO_RACHADO_1: 211, GELO_RACHADO_2: 212,
  CRISTAL_GELO: 213,
  // TNT media/forte: lado com faixa, topo com pavio, acesa piscando.
  TNT_MEDIA_LADO: 214, TNT_MEDIA_TOPO: 215, TNT_FORTE_LADO: 216,
  TNT_FORTE_TOPO: 217, TNT_ACESA_LADO: 218, TNT_ACESA_TOPO: 219,
  // Biomas novos 25/12: outono + cogumelo + cipo.
  FOLHA_OUTONO: 220, FOLHA_OUTONO_VERMELHA: 221,
  COGUMELO_VERMELHO: 222, CIPO: 223,
  // Minério do Portal (28/12): cristal roxo com brilho dourado.
  MINERIO_PORTAL: 224,
} as const;

export const TELHADO_TILES = {
  superficie: [
    TILE_INDEX.TELHADO_NOVO_BARRO, TILE_INDEX.TELHADO_NOVO_MADEIRA,
    TILE_INDEX.TELHADO_NOVO_PEDRA, TILE_INDEX.TELHADO_NOVO_PALHA,
  ],
  borda: [
    TILE_INDEX.TELHADO_BORDA_BARRO, TILE_INDEX.TELHADO_BORDA_MADEIRA,
    TILE_INDEX.TELHADO_BORDA_PEDRA, TILE_INDEX.TELHADO_BORDA_PALHA,
  ],
  cumeeira: [
    TILE_INDEX.TELHADO_CUMEEIRA_BARRO, TILE_INDEX.TELHADO_CUMEEIRA_MADEIRA,
    TILE_INDEX.TELHADO_CUMEEIRA_PEDRA, TILE_INDEX.TELHADO_CUMEEIRA_PALHA,
  ],
} as const;

export function getBlockFaceTile(blockId: number, faceDir: 'top' | 'bottom' | 'side'): number {
  if (blockId === ITEM_IDS.LA_BRANCA) return TILE_INDEX.LA_BRANCA;
  if (blockId === ITEM_IDS.LA_PRETA) return TILE_INDEX.LA_PRETA;
  if (blockId === ITEM_IDS.LA_MARROM) return TILE_INDEX.LA_MARROM;
  if (blockId === ITEM_IDS.LA_CINZA) return TILE_INDEX.LA_CINZA;
  if (blockId === ITEM_IDS.LA_ROSA) return TILE_INDEX.LA_ROSA;
  if (blockId === ITEM_IDS.LA_DOURADA) return TILE_INDEX.LA_DOURADA;
  if (ehPlacaPressao(blockId)) {
    return placaPressaoBase(blockId) === BLOCK_IDS.PLACA_PRESSAO_PEDRA
      ? TILE_INDEX.PLACA_PEDRA : TILE_INDEX.PLACA_MADEIRA;
  }
  if (ehFioBrasaViva(blockId)) {
    return blockId === BLOCK_IDS.FIO_BRASA_VIVA_LIGADO
      ? TILE_INDEX.FIO_BRASA_LIGADO : TILE_INDEX.FIO_BRASA;
  }
  if (blockId === BLOCK_IDS.BRASA_VIVA_ORE) return TILE_INDEX.BRASA_VIVA_ORE;
  if (blockId === BLOCK_IDS.MINERIO_CAIPIRA_ORE) return TILE_INDEX.MINERIO_CAIPIRA;
  if (blockId === BLOCK_IDS.CRISTAL_LUMINOSO) return TILE_INDEX.CRISTAL_LUMINOSO;
  if (blockId === BLOCK_IDS.MINERIO_ESTRELA_ORE) return TILE_INDEX.MINERIO_ESTRELA;
  if (blockId === BLOCK_IDS.MINERIO_PORTAL_ORE) return TILE_INDEX.MINERIO_PORTAL;
  if (blockId === BLOCK_IDS.PURIFICADOR_AGUA) {
    return faceDir === 'side' ? TILE_INDEX.PURIFICADOR_LADO : TILE_INDEX.PURIFICADOR_TOPO;
  }
  if (blockId === BLOCK_IDS.CORAL) return TILE_INDEX.CORAL;
  if (blockId === BLOCK_IDS.ALGA_MARINHA) return TILE_INDEX.ALGA_MARINHA;
  if (blockId === BLOCK_IDS.ESTRELA_DO_MAR) return TILE_INDEX.ESTRELA_DO_MAR;
  // Biomas novos: tronco com lado/topo proprios, folha com a cor dela.
  if (blockId === BLOCK_IDS.LOG_CARVALHO_ESCURO) return faceDir === 'side' ? TILE_INDEX.LOG_ESCURO_LADO : TILE_INDEX.LOG_ESCURO_TOPO;
  if (blockId === BLOCK_IDS.FOLHA_CARVALHO_ESCURO) return TILE_INDEX.FOLHA_ESCURA;
  if (blockId === BLOCK_IDS.LOG_BETULA) return faceDir === 'side' ? TILE_INDEX.LOG_BETULA_LADO : TILE_INDEX.LOG_BETULA_TOPO;
  if (blockId === BLOCK_IDS.FOLHA_BETULA) return TILE_INDEX.FOLHA_BETULA;
  if (blockId === BLOCK_IDS.LOG_CEREJEIRA) return faceDir === 'side' ? TILE_INDEX.LOG_CEREJEIRA_LADO : TILE_INDEX.LOG_CEREJEIRA_TOPO;
  if (blockId === BLOCK_IDS.FOLHA_CEREJEIRA) return TILE_INDEX.FOLHA_CEREJEIRA;
  if (blockId === BLOCK_IDS.BAMBU_GRANDE) return faceDir === 'side' ? TILE_INDEX.BAMBU_LADO : TILE_INDEX.BAMBU_TOPO;
  if (blockId === BLOCK_IDS.FOLHA_SELVA) return TILE_INDEX.FOLHA_SELVA;
  if (blockId === BLOCK_IDS.LOG_MANGUE) return TILE_INDEX.LOG_MANGUE_LADO;
  if (blockId === BLOCK_IDS.FOLHA_MANGUE) return TILE_INDEX.FOLHA_MANGUE;
  if (blockId === BLOCK_IDS.FLOR_CAMPO) return TILE_INDEX.FLOR_CAMPO;
  if (blockId === BLOCK_IDS.LOG_PINHEIRO) return TILE_INDEX.LOG_PINHEIRO_LADO;
  if (blockId === BLOCK_IDS.FOLHA_PINHEIRO) return TILE_INDEX.FOLHA_PINHEIRO;
  if (blockId === BLOCK_IDS.GRAMA_FLORIDA) return faceDir === 'top' ? TILE_INDEX.GRAMA_FLORIDA_TOPO : faceDir === 'bottom' ? TILE_INDEX.DIRT : TILE_INDEX.GRAMA_FLORIDA_LADO;
  if (blockId === BLOCK_IDS.LOG_PANTANAL) return faceDir === 'side' ? TILE_INDEX.LOG_PANTANAL_LADO : TILE_INDEX.LOG_PANTANAL_TOPO;
  if (blockId === BLOCK_IDS.FOLHA_PANTANAL) return TILE_INDEX.FOLHA_PANTANAL;
  if (blockId === BLOCK_IDS.FLOR_PANTANAL) return TILE_INDEX.FLOR_PANTANAL;
  if (blockId === BLOCK_IDS.TABUA_PANTANAL) return TILE_INDEX.TABUA_PANTANAL;
  if (blockId === BLOCK_IDS.BLOCO_CRISTAL_PANTANAL) return TILE_INDEX.BLOCO_CRISTAL_PANTANAL;
  if (blockId === BLOCK_IDS.GELO_QUEBRADICO) return TILE_INDEX.GELO_QUEBRADICO;
  if (blockId === BLOCK_IDS.GELO_RACHADO_1) return TILE_INDEX.GELO_RACHADO_1;
  if (blockId === BLOCK_IDS.GELO_RACHADO_2) return TILE_INDEX.GELO_RACHADO_2;
  if (blockId === BLOCK_IDS.CRISTAL_GELO_BLOCO) return TILE_INDEX.CRISTAL_GELO;
  if (blockId === BLOCK_IDS.FOLHA_OUTONO) return TILE_INDEX.FOLHA_OUTONO;
  if (blockId === BLOCK_IDS.FOLHA_OUTONO_VERMELHA) return TILE_INDEX.FOLHA_OUTONO_VERMELHA;
  if (blockId === BLOCK_IDS.COGUMELO_VERMELHO) return TILE_INDEX.COGUMELO_VERMELHO;
  if (blockId === BLOCK_IDS.CIPO) return TILE_INDEX.CIPO;
  if (blockId === BLOCK_IDS.TNT_MEDIA) return faceDir === 'side' ? TILE_INDEX.TNT_MEDIA_LADO : TILE_INDEX.TNT_MEDIA_TOPO;
  if (blockId === BLOCK_IDS.TNT_FORTE) return faceDir === 'side' ? TILE_INDEX.TNT_FORTE_LADO : TILE_INDEX.TNT_FORTE_TOPO;
  if (blockId === BLOCK_IDS.TNT_MEDIA_ACESA || blockId === BLOCK_IDS.TNT_FORTE_ACESA) {
    return faceDir === 'side' ? TILE_INDEX.TNT_ACESA_LADO : TILE_INDEX.TNT_ACESA_TOPO;
  }
  if (ehPistao(blockId) || ehCabecaPistao(blockId)) {
    const grudento = infoPistao(blockId)?.grudento ??
      blockId >= BLOCK_IDS.CABECA_PISTAO_GRUDENTO_N;
    if (faceDir === 'side') {
      return grudento ? TILE_INDEX.PISTAO_GRUDENTO_FRENTE : TILE_INDEX.PISTAO_FRENTE;
    }
    return TILE_INDEX.PISTAO_LADO;
  }
  if (ehTelhadoNovo(blockId)) {
    const info = infoTelhadoNovo(blockId)!;
    return faceDir === 'bottom'
      ? TELHADO_TILES.borda[info.material]
      : TELHADO_TILES.superficie[info.material];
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
      if (faceDir === 'top') return TILE_INDEX.CHALK_TURF;
      if (faceDir === 'bottom') return TILE_INDEX.DIRT;
      return TILE_INDEX.CHALK_SIDE;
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
      // Bigorna de ferro com desenho proprio (antes era a fornalha).
      if (faceDir === 'top') return TILE_INDEX.FUSAO_TOP;
      if (faceDir === 'bottom') return TILE_INDEX.BASALT;
      return TILE_INDEX.FUSAO_FRONT;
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
      return TILE_INDEX.ALTAR_TESOURO;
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
      // Churrasqueira: grelha com espetinhos por cima, boca de fogo
      // na frente ('side' aqui é a frente, mão/inventário) e tijolo
      // nas laterais/costas — o chunkMesher põe a boca só na frente.
      if (faceDir === 'top') return TILE_INDEX.GRILL_TOP;
      if (faceDir === 'bottom') return TILE_INDEX.GRILL_SIDE;
      return TILE_INDEX.GRILL_FRONT;
    case BLOCK_IDS.CROP_MILHO:
      return TILE_INDEX.CROP_MILHO;
    case BLOCK_IDS.CROP_MANDIOCA:
      return TILE_INDEX.CROP_MANDIOCA;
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
    case BLOCK_IDS.CANA_ACUCAR_BLOCO:
      return faceDir === 'top' ? TILE_INDEX.CANA_TOPO : TILE_INDEX.CANA_LADO;
    case BLOCK_IDS.CACTO:
      return faceDir === 'side' ? TILE_INDEX.CACTO_LADO : TILE_INDEX.CACTO_TOPO;
    case BLOCK_IDS.MANDACARU:
      return faceDir === 'side' ? TILE_INDEX.MANDACARU_LADO : TILE_INDEX.MANDACARU_TOPO;
    case BLOCK_IDS.XIQUE_XIQUE:
      return faceDir === 'side' ? TILE_INDEX.XIQUE_LADO : TILE_INDEX.XIQUE_TOPO;
    case BLOCK_IDS.ARBUSTO_SECO:
      return TILE_INDEX.ARBUSTO_SECO;
    case BLOCK_IDS.ARENITO:
      return faceDir === 'side' ? TILE_INDEX.ARENITO : TILE_INDEX.ARENITO_TOPO;
    case BLOCK_IDS.TERRA_RACHADA:
      return TILE_INDEX.TERRA_RACHADA;
    case BLOCK_IDS.TERRA_VERMELHA:
      return TILE_INDEX.TERRA_VERMELHA;
    case BLOCK_IDS.FOLHA_SECA:
      return TILE_INDEX.FOLHA_SECA;
    case BLOCK_IDS.PAREDE_TAIPA:
      return TILE_INDEX.PAREDE_TAIPA;
    case BLOCK_IDS.PEDRA_PROFUNDA:
      return TILE_INDEX.PEDRA_PROFUNDA;
    case BLOCK_IDS.ROCHA_MAE:
      return TILE_INDEX.ROCHA_MAE;
    case BLOCK_IDS.ESTALACTITE:
      return TILE_INDEX.ESTALACTITE;
    case BLOCK_IDS.ESTALAGMITE:
      return TILE_INDEX.ESTALAGMITE;
    case BLOCK_IDS.MUSGO_CAVERNA:
      return TILE_INDEX.MUSGO_CAVERNA;
    case BLOCK_IDS.FRUTA_BRILHANTE:
      return TILE_INDEX.FRUTA_BRILHANTE;
    case BLOCK_IDS.GERADOR_MONSTROS:
      return TILE_INDEX.GERADOR_MONSTROS;
    case BLOCK_IDS.TOCHA:
    case BLOCK_IDS.TOCHA_PAREDE_N:
    case BLOCK_IDS.TOCHA_PAREDE_S:
    case BLOCK_IDS.TOCHA_PAREDE_L:
    case BLOCK_IDS.TOCHA_PAREDE_O:
    case BLOCK_IDS.TOCHA_APAGADA:
    case BLOCK_IDS.TOCHA_APAGADA_PAREDE_N:
    case BLOCK_IDS.TOCHA_APAGADA_PAREDE_S:
    case BLOCK_IDS.TOCHA_APAGADA_PAREDE_L:
    case BLOCK_IDS.TOCHA_APAGADA_PAREDE_O:
      return faceDir === 'top' ? TILE_INDEX.TOCHA_TOPO : TILE_INDEX.TOCHA_LADO;
    case BLOCK_IDS.PEDRA_CLARA: return TILE_INDEX.PEDRA_CLARA;
    case BLOCK_IDS.TELHA_AZUL: return TILE_INDEX.TELHA_AZUL;
    case BLOCK_IDS.BANDEIRA_BRASIL: return TILE_INDEX.BANDEIRA_BRASIL;
    case BLOCK_IDS.TAPETE_VERMELHO: return TILE_INDEX.TAPETE_VERMELHO;
    case BLOCK_IDS.TRONO_REI: return TILE_INDEX.TRONO_REI;
    case BLOCK_IDS.TRAVE_POSTE:
    case BLOCK_IDS.TRAVE_TRAVESSAO:
      return TILE_INDEX.TRAVE_BRANCA;
    case BLOCK_IDS.REDE_GOL:
    case BLOCK_IDS.REDE_GOL_TETO:
      return TILE_INDEX.REDE_GOL;
    case BLOCK_IDS.VITROLA:
      return faceDir === 'top' ? TILE_INDEX.VITROLA_TOPO : TILE_INDEX.VITROLA_LADO;
    case BLOCK_IDS.FUNIL:
    case BLOCK_IDS.FUNIL_N:
    case BLOCK_IDS.FUNIL_S:
    case BLOCK_IDS.FUNIL_L:
    case BLOCK_IDS.FUNIL_O:
      return faceDir === 'top' ? TILE_INDEX.FUNIL_TOPO : TILE_INDEX.FUNIL_LADO;
    case BLOCK_IDS.ALCAPAO:
      return TILE_INDEX.WOOD_PLANKS;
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

/**
 * Otimizado estilo Minecraft (21/12): faces iguais vizinhas do chunk
 * viram UM retangulo grande (greedy meshing, igual aos otimizadores
 * do Minecraft). Para a textura continuar repetindo bloco a bloco
 * dentro do retangulo (sem esticar), cada vertice carrega o indice
 * do tile (atributo aTile) e o fragmento repete o tile com fract().
 * textureGrad com a derivada do UV continuo evita a linha borrada
 * de mipmap na emenda entre blocos. Face comum (1 bloco) sai igual
 * a antes: localUv entre 0 e 1, fract nao muda nada.
 */
export function injetarRepeticaoTile(shader: { vertexShader: string; fragmentShader: string }) {
  shader.vertexShader = 'attribute float aTile;\nvarying float vTile;\n' + shader.vertexShader.replace(
    '#include <begin_vertex>',
    '#include <begin_vertex>\n vTile = aTile;',
  );
  shader.fragmentShader = 'varying float vTile;\n' + shader.fragmentShader.replace(
    '#include <map_fragment>',
    `{
      float tileIdx = floor(vTile + 0.5);
      float tx = mod(tileIdx, 16.0);
      float ty = floor(tileIdx / 16.0);
      float padTile = 0.0015;
      vec2 tileOrigin = vec2(tx / 16.0 + padTile, 1.0 - (ty + 1.0) / 16.0 + padTile);
      vec2 tileSize = vec2(1.0 / 16.0 - 2.0 * padTile);
      vec2 localUv = (vMapUv - tileOrigin) / tileSize;
      vec2 tileUv = tileOrigin + fract(localUv) * tileSize;
      vec4 sampledDiffuseColor = textureGrad(map, tileUv, dFdx(vMapUv), dFdy(vMapUv));
      diffuseColor *= sampledDiffuseColor;
    }`,
  );
}

export interface WorldMaterials {
  atlasTexture: THREE.CanvasTexture;
  opaqueMaterial: THREE.MeshLambertMaterial;
  /** Profundidade p/ sombra do chunk com a mesma repeticao de tile
   * (planta recortada continua projetando sombra recortada). */
  opaqueDepthMaterial: THREE.MeshDepthMaterial;
  waterMaterial: THREE.MeshLambertMaterial;
  // Água caindo/escorrendo (cascata no buraco): azul liso, SEM as
  // listras de onda — onda é só na superfície calma (mar/rio/lagoa).
  waterFlowMaterial: THREE.MeshLambertMaterial;
  // Textura própria da água (fora do atlas): é ela que o motor desloca
  // a cada frame para as listras de onda andarem na superfície.
  waterTexture: THREE.CanvasTexture;
  // Lava bonitinha igual ao Minecraft: textura própria pixelada
  // (crosta vermelha escura, laranja vivo, veios amarelos e bolhas),
  // fora do atlas para andar devagar sem mexer nos outros blocos.
  lavaMaterial: THREE.MeshLambertMaterial;
  lavaTexture: THREE.CanvasTexture;
  /** Anima agua/lava por quadros (texturas Minetest CC BY-SA 3.0). */
  animarAguaLava: (elapsed: number, velocidade: number) => void;
  glassMaterial: THREE.MeshLambertMaterial;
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

/** Canvas do atlas do mundo (para o ícone do inventário desenhar a
 * textura de verdade do bloco). Null se o atlas ainda não foi criado. */
export function getAtlasCanvas(): HTMLCanvasElement | null {
  return atlasCanvasRef;
}
export const ATLAS_TILE_PX = TILE_PX;
export const ATLAS_GRID_TILES = GRID_TILES;

export function createWorldMaterials(
  renderer: THREE.WebGLRenderer,
  pacoteTextura: string = 'padrao',
): WorldMaterials {
  const oceano = pacoteTextura === 'oceano';
  blockFaceTexCache.clear();
  const canvas = document.createElement('canvas');
  atlasCanvasRef = canvas;
  canvas.width = ATLAS_PX;
  canvas.height = ATLAS_PX;
  const ctx = canvas.getContext('2d')!;

  // Visual bonito (17/12, foto do Gilberto: mundo de blocos bright):
  // grama verde VIVA e limpa, tufos grandes e macios igual a foto,
  // sem estourar pra neon e sem ficar lavada/apagada.
  drawTile(ctx, TILE_INDEX.GRASS_TOP, (x, y) => {
    const tufo = noiseByte(Math.floor(x / 2), Math.floor(y / 2), 1);
    const detalhe = noiseByte(x, y, 101);
    if (detalhe > 0.95) return '#a8e063'; // pontinha da folha no sol
    if (tufo > 0.78) return detalhe > 0.5 ? '#7ed957' : '#6fca4a';
    if (tufo < 0.16) return detalhe > 0.5 ? '#4a9e3f' : '#418f38'; // sombra macia entre tufos
    if (tufo < 0.34) return '#57ad46';
    return detalhe > 0.72 ? '#74c94f' : '#67bc47';
  });

  const terraTorrao = (x: number, y: number, seed: number) => {
    const torrao = noiseByte(Math.floor(x / 2), Math.floor(y / 2), seed);
    const detalhe = noiseByte(x, y, seed + 50);
    if (detalhe > 0.95) return '#c9b8a6'; // pedrinha
    if (torrao > 0.82) return detalhe > 0.5 ? '#a65938' : '#9c5130';
    if (torrao < 0.18) return detalhe > 0.5 ? '#5e2c17' : '#6b331d';
    if (torrao < 0.34) return '#7a3e24';
    return detalhe > 0.78 ? '#97522f' : '#8d482b';
  };
  drawTile(ctx, TILE_INDEX.GRASS_SIDE, (x, y) => {
    const edge = 3 + Math.floor(noiseByte(Math.floor(x / 2), 0, 2) * 3.4);
    if (y < edge) {
      if (y === edge - 1) return '#418f38'; // sombra da franja
      if (y === 0) return noiseByte(x, y, 3) > 0.55 ? '#8fe06a' : '#74c94f';
      return noiseByte(Math.floor(x / 2), y, 3) > 0.6 ? '#74c94f' : '#57ad46';
    }
    // Raizinha pendendo logo abaixo da franja.
    if (y === edge && noiseByte(x, 0, 102) > 0.72) return '#57ad46';
    return terraTorrao(x, y, 4);
  });

  drawTile(ctx, TILE_INDEX.DIRT, (x, y) => terraTorrao(x, y, 5));

  // Pedra lisa: MESMA pedra cinza dos blocos de minerio (grupinhos
  // de cinza), para a caverna ficar toda combinando, com umas
  // rachadurinhas e manchas grandes para nao ficar chapada.
  drawTile(ctx, TILE_INDEX.STONE, (x, y) => {
    // Rachadura fina descendo em diagonal, com sombra do lado.
    const rachadura = (x === 3 && y >= 2 && y <= 6) || (x === 4 && y >= 6 && y <= 9) ||
      (x === 11 && y >= 9 && y <= 13) || (x === 12 && y >= 12 && y <= 15);
    if (rachadura) return '#5f5f5f';
    const r = noiseByte(Math.floor(x / 2), Math.floor(y / 2), 60);
    const r2 = noiseByte(x, y, 61);
    if (r > 0.86) return '#9c9c9c';
    if (r < 0.16) return '#6f6f6f';
    if (r2 > 0.92) return '#8f8f8f';
    if (r2 < 0.08) return '#787878';
    return '#828282';
  });

  // Pedra quebrada igual ao Minecraft (textura propria, sem copiar):
  // pedras GRANDES e redondas, bem encorpadas, com brilho em cima,
  // sombra embaixo e argamassa escura entre elas.
  drawTile(ctx, TILE_INDEX.PEDRA_QUEBRADA, (x, y) => {
    const pedras: [number, number, number][] = [
      [3.5, 3.5, 3.9], [10, 3, 3.6], [14.5, 4, 3.2],
      [2, 9.5, 3.6], [8, 8.5, 4.1], [13.5, 10, 3.8],
      [4.5, 14.5, 3.8], [11, 14.5, 3.9],
    ];
    let melhor = 99; let idxPedra = -1;
    pedras.forEach(([cx, cy, r], i) => {
      const d = Math.hypot(x - cx, y - cy) / r;
      if (d < melhor) { melhor = d; idxPedra = i; }
    });
    if (melhor > 1) return '#36393f'; // argamassa escura entre as pedras
    const tons = ['#8f959d', '#7a8089', '#9aa1a9', '#72787f', '#878e96'];
    const base = tons[idxPedra % tons.length];
    const r = noiseByte(x, y, 82);
    const [, cy] = pedras[idxPedra];
    if (melhor > 0.86) return y > cy ? '#4c5158' : '#5f656d'; // borda com sombra
    if (y < cy - 1.4 && melhor < 0.62) return r > 0.4 ? '#b4bac1' : '#a7adb4'; // brilho no topo
    if (r > 0.88) return '#a7adb4';
    if (r < 0.14) return '#5f656d';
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
    const duna = Math.sin((y + Math.sin(x * 0.55) * 1.6) * 0.85);
    const grao = noiseByte(Math.floor(x / 2), Math.floor(y / 2), 7);
    if (noiseByte(x, y, 103) > 0.97) return '#fff7e0'; // conchinha
    if (duna > 0.72) return grao > 0.5 ? '#f6e7b4' : '#f2e1a7'; // crista da duna
    if (duna < -0.72) return grao > 0.5 ? '#d6bd78' : '#cdb26e'; // sombra da duna
    if (grao > 0.86) return '#f2e1a7';
    if (grao < 0.16) return '#d9c27f';
    return '#e8d493';
  });

  const cascaTronco = (x: number, y: number, seed: number,
    clara: string, base: string, escura: string, sulco: string) => {
    const coluna = Math.floor(x / 2);
    if (x % 4 === 3) return sulco; // sulco fundo da casca
    if (x % 4 === 0) return clara; // brilho da costela
    const r = noiseByte(coluna, Math.floor(y / 3), seed);
    if (r > 0.84) return clara;
    if (r < 0.18) return escura;
    return base;
  };
  drawTile(ctx, TILE_INDEX.LOG_PAU_SIDE, (x, y) => {
    // No do tronco: anel escuro com centro claro.
    const dNo = Math.hypot(x - 4, y - 10);
    if (dNo < 1.4) return '#2e150c';
    if (dNo < 2.4) return '#7a4630';
    return cascaTronco(x, y, 8, '#7a4630', '#5c3121', '#47241a', '#331a10');
  });

  drawTile(ctx, TILE_INDEX.LOG_PAU_TOP, (x, y) => {
    const d = Math.hypot(x - 7.5, y - 7.5);
    if (d > 7.2) return '#331a10'; // casca
    if (d > 6.2) return '#5c3121';
    if (d < 1.4) return '#c47a4e'; // miolo
    const anel = Math.floor(d * 1.35) % 2 === 0;
    const detalhe = noiseByte(x, y, 104);
    if (anel) return detalhe > 0.6 ? '#b56a42' : '#a85a3a';
    return detalhe > 0.6 ? '#8f4c2f' : '#854229';
  });

  const copaFolhas = (tile: number, cores: [string, string, string, string], seed: number) => {
    drawTile(ctx, tile, (x, y) => {
      const cacho = noiseByte(Math.floor(x / 3), Math.floor(y / 3), seed);
      const detalhe = noiseByte(x, y, seed + 40);
      const [brilho, clara, base, sombra] = cores;
      if (detalhe > 0.95) return brilho; // folhinha no sol
      if (cacho > 0.8) return detalhe > 0.45 ? clara : base;
      if (cacho < 0.10) return sombra; // sombra funda da copa (pouca: copa cheia)
      if (cacho < 0.34) return detalhe > 0.5 ? base : sombra;
      return detalhe > 0.74 ? clara : base;
    });
  };
  copaFolhas(TILE_INDEX.LEAVES_GREEN, ['#9be15d', '#4caf3f', '#37913a', '#22612c'], 9);
  copaFolhas(TILE_INDEX.LEAVES_IPE_YELLOW, ['#fef9c3', '#fde047', '#f6c314', '#b45309'], 10);
  copaFolhas(TILE_INDEX.LEAVES_IPE_PURPLE, ['#fae8ff', '#f0abfc', '#c026d3', '#701a75'], 11);

  drawTile(ctx, TILE_INDEX.LOG_PALM_SIDE, (x, y) => {
    if (y % 4 === 3) return '#4a3823'; // sombra do anel
    if (y % 4 === 0) return '#b08f66'; // brilho do anel
    if (x <= 1 || x >= 14) return '#6b5138'; // sombra da borda
    const r = noiseByte(Math.floor(x / 2), y, 12);
    return r > 0.72 ? '#9c7d5c' : r < 0.22 ? '#75593d' : '#826547';
  });

  drawTile(ctx, TILE_INDEX.LOG_PALM_TOP, (x, y) => {
    const d = Math.hypot(x - 7.5, y - 7.5);
    if (d > 7.2) return '#4a3823';
    if (d > 5.8) return '#6b5138';
    if (d < 1.6) return '#c4a67e';
    return noiseByte(x, y, 105) > 0.55 ? '#a88867' : '#96754f';
  });

  // Telha de barro: telhas grandes de terracota com brilho em cima
  // e sombra embaixo de cada uma (relevo de verdade, nada fininho).
  drawTile(ctx, TILE_INDEX.CLAY_TILE, (x, y) => {
    const fileira = Math.floor(y / 4);
    const desloc = fileira % 2 === 0 ? 0 : 2;
    if (y % 4 === 3) return '#7c2d12'; // sombra embaixo da fileira
    if ((x + desloc) % 4 === 3) return '#8f3719'; // junta entre telhas
    if (y % 4 === 0) return '#e07a4a'; // brilho no topo da telha
    const r = noiseByte(x, y, 13);
    if (r > 0.86) return '#d9693f';
    if (r < 0.16) return '#a8431f';
    return '#c4542d';
  });

  // Tijolo baiano: tijolos vermelhos grandes com argamassa clara,
  // brilho no topo e sombra na base de cada tijolo.
  drawTile(ctx, TILE_INDEX.BRICK_BAIANO, (x, y) => {
    const fileira = Math.floor(y / 4);
    const desloc = fileira % 2 === 0 ? 0 : 4;
    if (y % 4 === 3 || (x + desloc) % 8 === 7) return '#e7ded2'; // argamassa
    if (y % 4 === 0) return '#d96a4a'; // brilho do topo
    if (y % 4 === 2) return '#9c3a20'; // sombra da base
    const r = noiseByte(x, y, 14 + fileira * 3 + Math.floor((x + desloc) / 8));
    if (r > 0.8) return '#c7563a';
    if (r < 0.2) return '#ad4228';
    return '#ba4c30';
  });

  // Calcada estilo Copacabana: onda preta e branca de pedrinhas,
  // com pontinhos de pedra portuguesa para nao ficar chapada.
  drawTile(ctx, TILE_INDEX.CALCADA, (x, y) => {
    const wave = Math.sin((x / 16) * Math.PI * 2) * 2.5 + 8;
    const isBlack = Math.abs(y - wave) < 2.2 || y < 2 || y > 13;
    const r = noiseByte(x, y, 15);
    const pedrinha = noiseByte(Math.floor(x / 2), Math.floor(y / 2), 151);
    if (isBlack) {
      if (pedrinha > 0.86) return '#4b5563';
      return r > 0.7 ? '#374151' : '#1f2937';
    }
    if (pedrinha > 0.86) return '#cbd5e1';
    if (pedrinha < 0.12) return '#e2e8f0';
    return r > 0.7 ? '#ffffff' : '#f1f5f9';
  });

  // Asfalto: cinza bem escuro com pedrinhas claras misturadas
  // (agregado) e uma rachadurinha, igual rua de verdade.
  drawTile(ctx, TILE_INDEX.ASPHALT, (x, y) => {
    const rachadura = (x === 12 && y >= 1 && y <= 5) || (x === 11 && y >= 5 && y <= 8) ||
      (x === 3 && y >= 10 && y <= 14);
    if (rachadura) return '#171a20';
    const r = noiseByte(x, y, 16);
    const pedra = noiseByte(Math.floor(x / 2), Math.floor(y / 2), 152);
    if (pedra > 0.9) return '#6b7280'; // pedrinha clara
    if (r > 0.9) return '#4b5563';
    if (r < 0.18) return '#1f232b';
    return '#2e333d';
  });

  const tabuasMadeira = (tile: number, base: string, clara: string, escura: string, junta: string, seed: number) => {
    drawTile(ctx, tile, (x, y) => {
      const fileira = Math.floor(y / 4);
      const emenda = fileira % 2 === 0 ? 0 : 8;
      if (y % 4 === 3) return junta; // sombra embaixo da tábua
      if (x === emenda) return junta; // emenda da tábua
      if (y % 4 === 0) return clara; // brilho do topo
      // Preguinho perto das pontas de cada tábua.
      if (y % 4 === 1 && (x === (emenda + 2) % 16 || x === (emenda + 13) % 16)) return '#4b3a28';
      // Veio da madeira correndo na horizontal.
      const veio = noiseByte(Math.floor(x / 3), y, seed + fileira * 7);
      if (veio > 0.86) return clara;
      if (veio < 0.16) return escura;
      return noiseByte(x, y, seed + 30) > 0.8 ? clara : base;
    });
  };
  tabuasMadeira(TILE_INDEX.WOOD_PLANKS, '#9c6234', '#b9834f', '#7c4d29', '#593317', 17);

  // Bloco de ouro e esmeralda: moldura de ouro com relevo e a
  // esmeralda lapidada no meio, com facetas e brilho.
  drawTile(ctx, TILE_INDEX.GOLD_EMERALD, (x, y) => {
    if (x === 0 || x === 15 || y === 0 || y === 15) return '#92400e';
    if (x === 1 || x === 14 || y === 1 || y === 14) {
      return (y === 1 || x === 1) ? '#fde047' : '#b45309'; // relevo da moldura
    }
    const d = Math.abs(x - 7.5) + Math.abs(y - 7.5);
    if (d < 2.2) return x < 8 ? '#6ee7b7' : '#34d399'; // faceta clara
    if (d < 4.2) return x < 8 ? '#10b981' : '#059669';
    if (d < 5.4) return '#facc15'; // anel de ouro em volta da gema
    const r = noiseByte(x, y, 153);
    return r > 0.6 ? '#15803d' : '#166534';
  });

  // Lampiao: moldura de ferro com barrinhas, vidro quente e a
  // chama brilhando no meio.
  drawTile(ctx, TILE_INDEX.LANTERN, (x, y) => {
    if (x <= 1 || x >= 14 || y <= 1 || y >= 14) return '#1c1f24';
    if (x === 2 || x === 13 || y === 2 || y === 13) return '#3f454d';
    if (x === 7 || x === 8) return '#2b2f36'; // barrinha do meio
    const d = Math.hypot(x - 7.5, y - 8);
    if (d < 2.2) return '#fff7cc'; // chama
    if (d < 3.8) return '#fde047';
    if (d < 5.6) return '#facc15';
    return '#d97706'; // vidro quente nas bordas
  });

  // Grama do campo com a faixa branca pintada (linha do campo).
  drawTile(ctx, TILE_INDEX.CHALK_TURF, (x, y) => {
    if (x >= 6 && x <= 9) {
      const r = noiseByte(x, y, 154);
      return r > 0.85 ? '#cbd5e1' : '#f8fafc';
    }
    if (x === 5 || x === 10) return '#3f7d3a'; // sombra ao lado da faixa
    const r = noiseByte(Math.floor(x / 2), Math.floor(y / 2), 18);
    if (r > 0.78) return '#5cb85c';
    if (r < 0.2) return '#3c7a3f';
    return '#4c9a4e';
  });
  // Lateral do campo: terra com a grama em cima e a faixa branca
  // descendo no meio, continuando a linha pintada do topo.
  drawTile(ctx, TILE_INDEX.CHALK_SIDE, (x, y) => {
    const edge = 3 + Math.floor(noiseByte(x, 0, 2) * 2.5);
    if (x >= 6 && x <= 9) {
      if (y < edge) return '#f8fafc';
      return noiseByte(x, y, 170) > 0.85 ? '#cbd5e1' : '#eef2f5';
    }
    if (y < edge) return noiseByte(x, y, 3) > 0.65 ? '#68b45c' : '#4f9a4c';
    const r = noiseByte(x, y, 4);
    if (r > 0.85) return '#a15636';
    if (r < 0.18) return '#6f361f';
    return '#8d482b';
  });

  // Trave do campo igual da vida real: branco de trave de verdade,
  // com brilho no meio e sombra nas bordas pra parecer poste redondo.
  drawTile(ctx, TILE_INDEX.TRAVE_BRANCA, (x, y) => {
    if (x <= 1 || x >= 14) return '#cbd5e1'; // sombra da borda
    if (x <= 3 || x >= 12) return '#e2e8f0';
    if (x >= 6 && x <= 9) return '#ffffff'; // brilho do meio
    return noiseByte(x, y, 171) > 0.9 ? '#eef2f5' : '#f8fafc';
  });
  // Rede do gol: malha branca quadradinha com os buracos
  // transparentes (o alphaTest recorta), igual rede de verdade.
  drawTile(ctx, TILE_INDEX.REDE_GOL, (x, y) => {
    if (x % 4 === 0 || y % 4 === 0) return '#f8fafc';
    if (x % 4 === 1 && y % 4 === 1) return '#e2e8f0'; // nozinho da malha
    return 'rgba(0,0,0,0)';
  });

  // Água igual Minecraft (15/12, pedido do Gilberto: nada de agua
  // quebrada/listra feia em lugar nenhum): azul calmo com ondinhas
  // claras ESPARSAS e quebradas pelo ruido, sem faixa branca repetida
  // de tapete. Mesmo desenho da textura da superficie (32x32 abaixo).
  drawTile(ctx, TILE_INDEX.WATER, (x, y) => {
    const bx = Math.floor(x / 2) * 2;
    const by = Math.floor(y / 2) * 2;
    const mancha = noiseByte(Math.floor(bx / 4), Math.floor(by / 4), 19);
    const onda = Math.sin((x / 16) * Math.PI * 2 + mancha * 3.2) * 1.1;
    const faixa = ((y + onda) % 8 + 8) % 8;
    const quebra = noiseByte(bx, by, 41);
    if (faixa < 1 && quebra > 0.62) return '#a8c8f4'; // crista rara
    if (faixa < 2 && quebra > 0.45) return '#7aa8ec'; // ondina clara
    if (mancha > 0.72) return '#4a82e0';
    if (mancha < 0.28) return '#3868cc';
    return '#4078dc';
  });

  drawTile(ctx, TILE_INDEX.GLASS, (x, y) => {
    // Moldura grossa de vidro com brilho, miolo clarinho e duas
    // faixas de reflexo em diagonal.
    if (x === 0 || x === 15 || y === 0 || y === 15) return '#f0f9ff';
    if (x === 1 || x === 14 || y === 1 || y === 14) return '#bae6fd';
    if (x + y === 7 || x + y === 8) return '#ffffff';
    if (x + y === 17) return '#e0f2fe';
    return '#d8f1fd';
  });

  // Cave Ores & Mountain Snow Peak
  drawOreTile(ctx, TILE_INDEX.COAL_ORE, '#26262b', '#4b4b54', 1, '#101014');
  // Minérios novos do Brasil: pedra com veios da gema
  drawOreTile(ctx, TILE_INDEX.OPALA_ORE, '#c084fc', '#f0abfc', 11, '#7e57c2');
  drawOreTile(ctx, TILE_INDEX.CITRINO_ORE, '#eab308', '#fef08a', 12, '#a16207');
  drawOreTile(ctx, TILE_INDEX.QUARTZO_ROSA_ORE, '#f472b6', '#fbcfe8', 13, '#be185d');

  // Plantas e cogumelos das dimensões: laminas cruzadas (X) com
  // fundo TRANSPARENTE (alphaTest recorta) — antes o fundo opaco
  // transformava o cogumelo num bloco/placa colorida gigante.
  // Cogumelo de verdade: chapeu arredondado com pintas claras,
  // parte de baixo do chapeu mais escura e tronco grosso claro.
  const cogumelo = (chapeu: string, chapeuClaro: string, pinta: string, tronco: string, troncoSombra: string) =>
    (x: number, y: number): string => {
      // Tronco grosso no meio, da base ate o chapeu.
      if (y >= 9 && x >= 6 && x <= 9) return x <= 7 ? tronco : troncoSombra;
      if (y >= 8 && x >= 6 && x <= 9) return troncoSombra;
      // Chapeu arredondado: largura cresce e depois fecha embaixo.
      const larguras: Record<number, [number, number]> = {
        1: [6, 9], 2: [4, 11], 3: [3, 12], 4: [2, 13],
        5: [2, 13], 6: [3, 12], 7: [4, 11],
      };
      const faixa = larguras[y];
      if (!faixa || x < faixa[0] || x > faixa[1]) return 'rgba(0,0,0,0)';
      if (y === 7) return troncoSombra; // embaixo do chapeu
      // Pintas claras espalhadas no chapeu.
      const pintas: [number, number][] = [[5,3],[10,3],[7,4],[12,5],[4,5],[9,6],[6,2]];
      if (pintas.some(([px, py]) => Math.abs(px - x) + Math.abs(py - y) <= 1)) return pinta;
      return y <= 3 ? chapeuClaro : chapeu;
    };
  const florDimensao = (petala: string, petalaClara: string, miolo: string, haste: string) =>
    (x: number, y: number): string => {
      if (x >= 7 && x <= 8 && y >= 7) return haste;
      if (y === 10 && (x === 5 || x === 10)) return haste; // folhinhas
      const d = Math.hypot(x - 7.5, y - 4);
      if (d <= 1.6) return miolo;
      if (d <= 3.6 && y >= 1 && y <= 7) return (x + y) % 2 === 0 ? petalaClara : petala;
      return 'rgba(0,0,0,0)';
    };
  drawTile(ctx, TILE_INDEX.PLANTA_DOURADA, florDimensao('#eab308', '#facc15', '#fef08a', '#16a34a'));
  drawTile(ctx, TILE_INDEX.COGUMELO_DOURADO, cogumelo('#d97706', '#f59e0b', '#fef3c7', '#fef3c7', '#d6c39a'));
  drawTile(ctx, TILE_INDEX.PLANTA_SOMBRIA, florDimensao('#a855f7', '#c084fc', '#e9d5ff', '#4c1d95'));
  drawTile(ctx, TILE_INDEX.COGUMELO_SOMBRIO, cogumelo('#7c3aed', '#8b5cf6', '#ede9fe', '#ddd6fe', '#b7a8e0'));

  // Altar Final: pedra escura em blocos grandes com filete dourado
  // e o emblema verde-e-amarelo do Brasil bem no meio, brilhando.
  drawTile(ctx, TILE_INDEX.ALTAR_FINAL, (x, y) => {
    if (x === 0 || x === 15 || y === 0 || y === 15) return '#92400e';
    if (x === 1 || x === 14 || y === 1 || y === 14) {
      return (y === 1 || x === 1) ? '#fde047' : '#b45309';
    }
    const d = Math.abs(x - 7.5) + Math.abs(y - 7.5);
    if (d < 1.8) return '#fef08a'; // centro do emblema
    if (d < 3.4) return x < 8 ? '#4ade80' : '#22c55e'; // losango verde
    if (d < 4.6) return '#f59e0b'; // anel dourado
    // Blocos de pedra escura com junta e relevo.
    const fileira = Math.floor(y / 4);
    if (y % 4 === 3 || ((x + (fileira % 2) * 4) % 8) === 7) return '#1c1917';
    if (y % 4 === 0) return '#57534e';
    const r = noiseByte(x, y, 70);
    return r > 0.72 ? '#44403c' : '#292524';
  });
  // Altar do Tesouro: pedra clara com filete de ouro e esmeralda
  // lapidada no meio — desenho proprio, diferente do bloco
  // ouro-esmeralda comum.
  drawTile(ctx, TILE_INDEX.ALTAR_TESOURO, (x, y) => {
    if (x === 0 || x === 15 || y === 0 || y === 15) return '#78716c';
    if (x === 1 || x === 14 || y === 1 || y === 14) {
      return (y === 1 || x === 1) ? '#fde047' : '#b45309'; // filete de ouro
    }
    const d = Math.abs(x - 7.5) + Math.abs(y - 7.5);
    if (d < 2.0) return x < 8 ? '#a7f3d0' : '#6ee7b7';
    if (d < 3.8) return x < 8 ? '#10b981' : '#047857'; // esmeralda
    if (d < 4.8) return '#facc15';
    // Pedra clara em blocos com junta.
    const fileira = Math.floor(y / 4);
    if (y % 4 === 3 || ((x + (fileira % 2) * 4) % 8) === 7) return '#a8a29e';
    if (y % 4 === 0) return '#fafaf9';
    const r = noiseByte(x, y, 155);
    return r > 0.7 ? '#e7e5e4' : '#d6d3d1';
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
  // Miolo dos portais bonitinhos: redemoinho GROSSO girando, igual
  // ao portal do Nether, nas cores de cada portal, com estrelinhas
  // brilhando e o centro bem aceso.
  const portalEspiral = (tile: number, escuro: string, meio: string, claro: string, brilho: string, seed: number) => {
    drawTile(ctx, tile, (x, y) => {
      const dx = x - 7.5;
      const dy = y - 7.5;
      const r = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      const espiral = Math.sin(ang * 3 + r * 1.15);
      if (r < 2.0) return brilho; // centro bem aceso
      if (noiseByte(x, y, seed + 50) > 0.94) return brilho; // estrelinha
      if (espiral > 0.55) return brilho;
      if (espiral > 0.05) return claro;
      if (espiral > -0.55) return meio;
      return noiseByte(x, y, seed) > 0.8 ? meio : escuro;
    });
  };
  portalEspiral(TILE_INDEX.PORTAL_TO_OVERWORLD, '#075985', '#0284c7', '#38bdf8', '#e0f2fe', 41);
  portalEspiral(TILE_INDEX.PORTAL_TO_TESOURO, '#14532d', '#16a34a', '#4ade80', '#fde047', 43);
  portalEspiral(TILE_INDEX.PORTAL_TO_SOMBRIA, '#2e1065', '#6d28d9', '#a855f7', '#f87171', 47);
  // Molduras: blocos GRANDES de pedra esculpida com relevo, runas
  // brilhando na cor do portal e gemas nos cantos.
  const molduraPortal = (tile: number, base: string, sombra: string, luz: string, veio: string, brilho: string, seed: number) => {
    drawTile(ctx, tile, (x, y) => {
      // Gemas grandes nos quatro cantos
      const canto = (x <= 2 || x >= 13) && (y <= 2 || y >= 13);
      if (canto) {
        const d = Math.abs((x <= 2 ? x : 15 - x) - 1) + Math.abs((y <= 2 ? y : 15 - y) - 1);
        return d < 1.6 ? brilho : veio;
      }
      // Runas brilhando: cruzinhas e losangos espalhados
      const runa = ((x === 7 || x === 8) && (y === 3 || y === 12)) ||
        ((y === 7 || y === 8) && (x === 3 || x === 12)) ||
        (Math.abs(x - 7.5) + Math.abs(y - 7.5) < 1.6);
      if (runa) return brilho;
      // Blocos grandes com junta, brilho no topo e sombra na base
      const fileira = Math.floor(y / 5);
      if (y % 5 === 4 || ((x + (fileira % 2) * 4) % 8) === 7) return sombra;
      if (y % 5 === 0) return luz;
      if (y % 5 === 3) return sombra;
      const r = noiseByte(Math.floor(x / 2), y, seed);
      if (r > 0.84) return luz;
      if (r < 0.18) return sombra;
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

  // Neve do pico: montinhos de neve fofa com sombra azulada e
  // brilhinhos de gelo, bem encorpada.
  drawTile(ctx, TILE_INDEX.SNOW_PEAK, (x, y) => {
    const r = noiseByte(Math.floor(x / 3), Math.floor(y / 3), 27);
    const r2 = noiseByte(x, y, 156);
    if (r2 > 0.96) return '#ffffff'; // brilhinho de gelo
    if (r > 0.78) return '#ffffff';
    if (r < 0.2) return '#bfdbfe'; // sombra azulada
    if (r2 < 0.1) return '#dbeafe';
    return '#eef4fb';
  });

  // Fornalha de pedra, textura nova: pedras grandes com junta escura,
  // boca de fogo SÓ na frente (com brasa acesa e grade), lateral e
  // costas de pedra lisa e topo com a chaminézinha no meio.
  const pedraFornalha = (x: number, y: number, seed: number) => {
    // Pedras GRANDES com junta escura, brilho no topo de cada
    // fileira e sombra na base (relevo encorpado).
    const fileira = Math.floor(y / 5);
    const juntaV = ((x + (fileira % 2) * 4) % 8) === 7;
    if (y % 5 === 4 || juntaV) return '#363b42';
    if (y % 5 === 0) return '#a7b0ba';
    if (y % 5 === 3) return '#5b626b';
    const r = noiseByte(Math.floor(x / 2), y, seed);
    if (r > 0.84) return '#99a2ac';
    if (r < 0.18) return '#646b74';
    return '#7d858f';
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
    // Pedras do arco aquecidas pelo fogo: brilho laranja perto da boca.
    if (bordaArco) return y >= 8 ? '#8a5a3a' : (x + y) % 2 === 0 ? '#4b5158' : '#5b626b';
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

  // Churrasqueira brasileira de tijolos: corpo de tijolo vermelho
  // com faixa de concreto, boca de fogo na frente e grelha com
  // espetinhos por cima. Boca SO na frente.
  const tijoloChurrasqueira = (x: number, y: number, seed: number) => {
    const fileira = Math.floor(y / 4);
    const desloc = fileira % 2 === 0 ? 0 : 4;
    if (y % 4 === 3 || (x + desloc) % 8 === 7) return '#d8cfc2'; // argamassa
    if (y % 4 === 0) return '#c95f3d'; // brilho do topo
    if (y % 4 === 2) return '#8a3a20'; // sombra da base
    const r = noiseByte(Math.floor(x / 2), y, seed + fileira);
    if (r > 0.82) return '#b5502f';
    if (r < 0.18) return '#96401f';
    return '#a84826';
  };
  drawTile(ctx, TILE_INDEX.GRILL_SIDE, (x, y) => {
    if (y <= 1) return y === 0 ? '#9aa1a9' : '#6e747c'; // faixa de concreto
    if (y === 2) return '#3f4349';
    if (y >= 14) return y === 15 ? '#33383f' : '#565b62'; // base de concreto
    // Fuligem perto do topo
    if (y <= 4 && noiseByte(x, y, 160) > 0.55) return '#4a3428';
    return tijoloChurrasqueira(x, y, 161);
  });
  drawTile(ctx, TILE_INDEX.GRILL_FRONT, (x, y) => {
    if (y <= 1) return y === 0 ? '#9aa1a9' : '#6e747c';
    if (y === 2) return '#3f4349';
    if (y >= 14) return y === 15 ? '#33383f' : '#565b62';
    // Boca de fogo em arco, bem larga
    const meiaLargura = y <= 6 ? 3 : y === 7 ? 4 : 5;
    const naBoca = y >= 5 && y <= 13 && Math.abs(x - 7.5) <= meiaLargura - 0.5;
    const bordaArco = y >= 4 && y <= 13 && Math.abs(x - 7.5) <= meiaLargura + 0.5 && !naBoca;
    if (bordaArco) return y >= 9 ? '#7c4a2d' : '#5d3413';
    if (naBoca) {
      if (y === 5) return '#1c1f24'; // grade de ferro no topo da boca
      if (y >= 11) {
        const centro = Math.abs(x - 7.5);
        if (centro < 1.6) return '#fff7cc';
        if (centro < 3.2) return noiseByte(x, y, 162) > 0.4 ? '#fde047' : '#f97316';
        return noiseByte(x, y, 163) > 0.5 ? '#ea580c' : '#991b1b';
      }
      const chama = (x === 7 || x === 8) ? 7 : (x === 6 || x === 9) ? 8 : 10;
      if (y >= chama) return (x === 7 || x === 8) ? '#facc15' : '#ea580c';
      return '#0d0f12';
    }
    if (y >= 3 && y <= 4 && x >= 5 && x <= 10 && noiseByte(x, y, 164) > 0.4) return '#3a2a20';
    return tijoloChurrasqueira(x, y, 165);
  });
  // Topo da churrasqueira: grelha de ferro sobre brasa acesa, com
  // tres espetinhos de carne atravessados.
  drawTile(ctx, TILE_INDEX.GRILL_TOP, (x, y) => {
    if (x === 0 || x === 15 || y === 0 || y === 15) return '#565b62'; // borda de concreto
    if (x === 1 || x === 14 || y === 1 || y === 14) return '#787e87';
    // Espetinhos: haste diagonal com cubinhos de carne
    for (const base of [3, 7, 11]) {
      const dy = y - (base - 2);
      if (dy >= 0 && dy <= 4 && x >= 3 + dy && x <= 5 + dy) {
        if (x === 4 + dy) return '#d6d3d1'; // haste do espeto
        return (dy % 2 === 0) ? '#b45309' : '#dc2626'; // carne assando
      }
      if (y === base + 3 && x >= 8 && x <= 12) return '#8a5a2b'; // cabinho de madeira
    }
    // Barras da grelha
    if (y % 3 === 0) return '#26262b';
    // Brasa acesa embaixo da grelha
    const r = noiseByte(Math.floor(x / 2), Math.floor(y / 2), 166);
    if (r > 0.82) return '#fde047';
    if (r > 0.55) return '#f97316';
    if (r < 0.2) return '#7f1d1d';
    return '#dc2626';
  });
  // Mesa de Fusao = bigorna de ferro de verdade: ferro escuro com
  // rebite, filete dourado e gema roxa na frente (funde o livro
  // encantado no equipamento); topo e a face de bater, aco claro.
  const ferroBigorna = (x: number, y: number, seed: number) => {
    if (x === 0 || x === 15 || y === 0 || y === 15) return '#1c1f24';
    const r = noiseByte(Math.floor(x / 2), y, seed);
    if (r > 0.86) return '#6e7681';
    if (r < 0.18) return '#33383f';
    return '#4b5158';
  };
  drawTile(ctx, TILE_INDEX.FUSAO_SIDE, (x, y) => {
    if (y === 1) return '#8a939e'; // brilho da quina
    if (y >= 13) return y === 15 ? '#1c1f24' : '#33383f'; // base pesada
    if ((x === 2 || x === 13) && (y === 4 || y === 10)) return '#cbd5e1'; // rebite
    if (y === 7) return '#262b31'; // junta das placas
    return ferroBigorna(x, y, 167);
  });
  drawTile(ctx, TILE_INDEX.FUSAO_FRONT, (x, y) => {
    if (y === 1) return '#8a939e';
    if (y >= 13) return y === 15 ? '#1c1f24' : '#33383f';
    if ((x === 2 || x === 13) && (y === 4 || y === 10)) return '#cbd5e1';
    // Gema roxa em losango com moldura dourada (a fusao do livro)
    const d = Math.abs(x - 7.5) + Math.abs(y - 7.5);
    if (d < 1.6) return '#e9d5ff';
    if (d < 3.0) return '#a855f7';
    if (d < 4.0) return '#7c3aed';
    if (d < 4.9) return '#f59e0b';
    if (y === 7 && (x <= 3 || x >= 12)) return '#262b31';
    return ferroBigorna(x, y, 168);
  });
  drawTile(ctx, TILE_INDEX.FUSAO_TOP, (x, y) => {
    if (x <= 1 || x >= 14 || y <= 1 || y >= 14) return '#262b31';
    if (x === 2 || x === 13 || y === 2 || y === 13) return '#565e68';
    // Face de bater: aco claro com risquinhos de uso
    const risco = (x + y * 2) % 11 === 0 || (x * 2 - y) % 13 === 0;
    if (risco) return '#8a939e';
    const r = noiseByte(Math.floor(x / 2), Math.floor(y / 2), 169);
    if (r > 0.8) return '#d7dde5';
    if (r < 0.2) return '#9aa3ad';
    return '#b9c1ca';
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
    // Lapide de pedra com topo arredondado, cruz gravada, letrinhas
    // e musgo verdinho na base.
    const topoRedondo = y <= 2 && (x <= 2 || x >= 13) && (x + y <= 3 || x - y >= 12);
    if (topoRedondo) return '#4b5563';
    if (x === 0 || x === 15) return '#6b7280'; // borda da lapide
    if (y === 0) return '#d1d5db'; // brilho no topo
    // Cruz gravada com sombra
    if ((x >= 7 && x <= 8 && y >= 3 && y <= 9) || (x >= 5 && x <= 10 && y >= 5 && y <= 6)) {
      return x === 7 || y === 5 ? '#374151' : '#4b5563';
    }
    // Letrinhas gravadas embaixo da cruz
    if ((y === 11 || y === 13) && x >= 4 && x <= 11 && x % 2 === 0) return '#6b7280';
    // Musgo na base
    if (y >= 14 && noiseByte(x, y, 157) > 0.45) return '#4d7c0f';
    const r = noiseByte(Math.floor(x / 2), Math.floor(y / 2), 44);
    if (r > 0.82) return '#d1d5db';
    if (r < 0.2) return '#8b939e';
    return '#aeb6bf';
  });

  // Lava estilo Minecraft (tile do atlas, mao/inventario): manchas
  // GRANDES pixeladas de crosta vermelha escura, laranja vivo e so um
  // pouquinho de amarelo quente — nada de degradê liso nem branco.
  drawTile(ctx, TILE_INDEX.LAVA, (x, y) => {
    const cx = Math.floor(x / 2);
    const cy = Math.floor(y / 2);
    const mancha = noiseByte(cx, cy, 45) * 0.7 + noiseByte(Math.floor(x / 4), Math.floor(y / 4), 46) * 0.3;
    const detalhe = noiseByte(x, y, 47);
    if (mancha > 0.86) return detalhe > 0.4 ? '#facc15' : '#fb923c';
    if (mancha > 0.68) return detalhe > 0.5 ? '#fb923c' : '#f97316';
    if (mancha < 0.24) return detalhe > 0.5 ? '#7f1d1d' : '#991b1b';
    if (mancha < 0.42) return detalhe > 0.5 ? '#b91c1c' : '#dc2626';
    return detalhe > 0.55 ? '#ea580c' : '#f97316';
  });

  // Pedra vulcânica (basalto): cinza bem escuro, quase preto, com
  // pontinhos de cinza — o chão de cinzas ao redor do vulcão.
  // Basalto vulcanico colunar, igual ao do Minecraft: colunas
  // verticais escuras com brilho de um lado e sombra do outro,
  // o chao de cinzas ao redor do vulcao.
  drawTile(ctx, TILE_INDEX.BASALT, (x, y) => {
    const coluna = Math.floor(x / 4);
    const dentro = x % 4;
    if (dentro === 3) return '#1c1917'; // junta entre colunas
    if (dentro === 0) return '#6b6660'; // brilho da coluna
    if (y % 5 === 4 && noiseByte(coluna, y, 158) > 0.4) return '#292524'; // quebra da coluna
    const r = noiseByte(x, Math.floor(y / 2), 46);
    if (r > 0.86) return '#78716c';
    if (r < 0.18) return '#33302c';
    return coluna % 2 ? '#4a4642' : '#403d39';
  });

  // Cerca da farm: textura de madeira para o mourão e as travessas
  // (o chunkMesher monta a cerca de verdade, não um cubo cheio).
  drawTile(ctx, TILE_INDEX.CERCA, (x, y) => {
    if (x % 4 === 3) return '#5d3413'; // sombra da tábua
    if (x % 4 === 0) return '#b9834f'; // brilho da quina
    const veio = noiseByte(x, Math.floor(y / 3), 70);
    return veio > 0.78 ? '#a9713a' : veio < 0.2 ? '#7c4d29' : '#8a5a2b';
  });
  // Portão da farm: moldura com X de madeira e fundo transparente.
  drawTile(ctx, TILE_INDEX.PORTAO, (x, y) => {
    if (x <= 1 || x >= 14 || y <= 1 || y >= 14) {
      return (x === 0 || y === 0) ? '#a9713a' : '#6e451f'; // moldura com luz/sombra
    }
    if (Math.abs(x - y) <= 1 || Math.abs(x + y - 15) <= 1) {
      return noiseByte(x, y, 107) > 0.5 ? '#a9713a' : '#8a5a2b'; // X de madeira
    }
    return 'rgba(0,0,0,0)';
  });
  // Terra arada (topo): sulcos escuros em fileiras, terra úmida marrom
  // escura como a farmland do Minecraft.
  drawTile(ctx, TILE_INDEX.TERRA_ARADA, (x, y) => {
    if (y % 4 === 3) return '#241207'; // fundo do sulco
    if (y % 4 === 0) return '#7c5230'; // crista do canteiro
    const torrao = noiseByte(Math.floor(x / 2), Math.floor(y / 2), 73);
    if (noiseByte(x, y, 108) > 0.96) return '#8a5a2b'; // torrãozinho seco
    return torrao > 0.8 ? '#63401f' : torrao < 0.2 ? '#3b2110' : '#54331a';
  });
  // Terra arada (lateral): terra com a faixa escura do sulco em cima.
  drawTile(ctx, TILE_INDEX.TERRA_ARADA_SIDE, (x, y) => {
    if (y <= 2) return '#2e1a0c';
    const r = noiseByte(x, y, 75);
    return r > 0.85 ? '#a65938' : r < 0.2 ? '#6b331d' : '#8d482b';
  });
  // Broto: mudinha verde pequena, fundo transparente (lâminas cruzadas).
  drawTile(ctx, TILE_INDEX.BROTO, (x, y) => {
    const caule = (x === 7 || x === 8) && y >= 8;
    // Duas folhinhas grandes abertas + brotinho no meio.
    const folhaEsq = y >= 6 && y <= 9 && x >= 2 && x <= 6 && y >= 12 - x;
    const folhaDir = y >= 6 && y <= 9 && x >= 9 && x <= 13 && y >= x - 4;
    const brotinho = y >= 4 && y <= 7 && x >= 6 && x <= 9 && Math.abs(x - 7.5) <= (y - 3) / 2;
    if (brotinho) return noiseByte(x, y, 74) > 0.45 ? '#a3e635' : '#84cc16';
    if (folhaEsq || folhaDir) return noiseByte(x, y, 75) > 0.5 ? '#84cc16' : '#65a30d';
    if (caule) return x === 7 ? '#65a30d' : '#4d7c0f';
    return 'rgba(0,0,0,0)';
  });
  // Plantações maduras: cada cultura com o desenho dela, igual as
  // imagens do Gilberto — espiga de milho, raiz de mandioca, trigo
  // dourado, ombro de cenoura, flor da batata, abóbora e melancia
  // grandes no chão, vagens de feijão, cacho de arroz e tomates.
  const folhaPlanta = (x: number, y: number, seed: number) =>
    noiseByte(x, y, seed) > 0.55 ? '#65a30d' : '#4d7c0f';
  // Milho: pé alto com folhas compridas e espiga amarela de palha.
  drawTile(ctx, TILE_INDEX.CROP_MILHO, (x, y) => {
    const espiga = x >= 9 && x <= 12 && y >= 4 && y <= 10;
    if (espiga) {
      if (x === 12 || y === 10) return '#65a30d'; // palha da espiga
      return (x + y) % 2 === 0 ? '#fde047' : '#facc15'; // grãos
    }
    if ((x === 7 || x === 8) && y >= 2) return x === 7 ? '#65a30d' : '#4d7c0f';
    const folhaEsq = y >= 4 && y <= 12 && x >= 7 - (y - 3) && x < 7;
    const folhaDir = y >= 8 && y <= 14 && x <= 8 + (y - 7) && x > 8;
    if (folhaEsq || folhaDir) return folhaPlanta(x, y, 401);
    if (y <= 3 && x >= 6 && x <= 9) return '#d9c27f'; // pendão
    return 'rgba(0,0,0,0)';
  });
  // Mandioca: folhas em leque no topo e raízes marrons na base.
  drawTile(ctx, TILE_INDEX.CROP_MANDIOCA, (x, y) => {
    const raiz = y >= 12 && ((x >= 3 && x <= 6) || (x >= 9 && x <= 12));
    if (raiz) return (x + y) % 3 === 0 ? '#6e451f' : '#96622e';
    if ((x === 7 || x === 8) && y >= 5) return x === 7 ? '#7c4d29' : '#5d3413';
    const leque = y >= 1 && y <= 7 && Math.abs(x - 7.5) <= 1 + y * 0.95 && (x + y) % 2 === 0;
    const folhaBaixo = y >= 8 && y <= 11 && ((x >= 2 && x < 7) || (x > 8 && x <= 13)) && (x + y) % 2 === 1;
    if (leque || folhaBaixo) return folhaPlanta(x, y, 402);
    return 'rgba(0,0,0,0)';
  });
  // Trigo: três hastes douradas com espigas cheias.
  drawTile(ctx, TILE_INDEX.CROP_TRIGO, (x, y) => {
    for (const hx of [3, 7, 11]) {
      if (x === hx && y >= 6) return '#ca8a04';
      if (Math.abs(x - (hx + 0.5)) <= 1.5 && y >= 1 && y <= 7) {
        return (x + y) % 2 === 0 ? '#fde047' : '#eab308';
      }
    }
    if (y >= 12 && (x + y) % 2 === 0) return '#a16207';
    return 'rgba(0,0,0,0)';
  });
  // Cenoura: folhas verdes em leque e ombro laranja saindo da terra.
  drawTile(ctx, TILE_INDEX.CROP_CENOURA, (x, y) => {
    if (y >= 12 && x >= 5 && x <= 10) return (x + y) % 2 === 0 ? '#fb923c' : '#f97316';
    const leque = y >= 2 && y <= 11 && Math.abs(x - 7.5) <= 0.8 + (11 - y) * 0.55 && (x + y) % 2 === 0;
    if (leque) return folhaPlanta(x, y, 403);
    return 'rgba(0,0,0,0)';
  });
  // Batata: moita verde com florzinhas brancas e batatinhas na base.
  drawTile(ctx, TILE_INDEX.CROP_BATATA, (x, y) => {
    if (y >= 13 && ((x >= 3 && x <= 5) || (x >= 10 && x <= 12))) return '#d6a35c';
    const flor = (Math.abs(x - 4) <= 1 && Math.abs(y - 4) <= 1) ||
      (Math.abs(x - 11) <= 1 && Math.abs(y - 6) <= 1) ||
      (Math.abs(x - 7) <= 1 && Math.abs(y - 2) <= 1);
    if (flor) return (x + y) % 2 === 0 ? '#ffffff' : '#fde047';
    const moita = y >= 3 && y <= 13 && Math.abs(x - 7.5) <= 2 + (y - 3) * 0.45 && (x + y) % 2 === 0;
    if (moita) return folhaPlanta(x, y, 404);
    return 'rgba(0,0,0,0)';
  });
  // Abóbora: fruta grande laranja com gomos e cabinho verde.
  drawTile(ctx, TILE_INDEX.CROP_ABOBORA, (x, y) => {
    if (x >= 7 && x <= 8 && y >= 3 && y <= 5) return '#365314'; // cabinho
    const fruta = Math.hypot((x - 7.5) / 6.4, (y - 10.5) / 5.2) < 1;
    if (fruta) {
      if (x % 3 === 0) return '#c2410c'; // gomo
      return noiseByte(x, y, 405) > 0.6 ? '#fb923c' : '#ea580c';
    }
    const folha = y >= 5 && y <= 8 && ((x >= 1 && x <= 4) || (x >= 11 && x <= 14)) && (x + y) % 2 === 0;
    if (folha) return folhaPlanta(x, y, 406);
    return 'rgba(0,0,0,0)';
  });
  // Melancia: fruta verde listrada grande com rama.
  drawTile(ctx, TILE_INDEX.CROP_MELANCIA, (x, y) => {
    const fruta = Math.hypot((x - 7.5) / 6.8, (y - 10.5) / 5.2) < 1;
    if (fruta) {
      if (x % 3 === 0) return '#14532d'; // listra escura
      return noiseByte(x, y, 407) > 0.6 ? '#4ade80' : '#22c55e';
    }
    const rama = y >= 3 && y <= 6 && ((x >= 2 && x <= 6 && y >= 8 - x) || (x >= 9 && x <= 13 && y >= x - 7));
    if (rama) return folhaPlanta(x, y, 408);
    return 'rgba(0,0,0,0)';
  });
  // Feijão: trepadeira com vagens compridas penduradas.
  drawTile(ctx, TILE_INDEX.CROP_FEIJAO, (x, y) => {
    const vagem = (x >= 3 && x <= 4 && y >= 6 && y <= 13) ||
      (x >= 11 && x <= 12 && y >= 5 && y <= 12) ||
      (x >= 7 && x <= 8 && y >= 9 && y <= 15);
    if (vagem) return (x + y) % 3 === 0 ? '#65a30d' : '#84cc16';
    if ((x === 7 || x === 8) && y >= 2) return '#4d7c0f';
    const folha = y >= 2 && y <= 10 && Math.abs(x - 7.5) <= 1 + y * 0.7 && (x + y) % 2 === 0;
    if (folha) return folhaPlanta(x, y, 409);
    return 'rgba(0,0,0,0)';
  });
  // Arroz: hastes finas com cacho de grãos clarinhos pendendo.
  drawTile(ctx, TILE_INDEX.CROP_ARROZ, (x, y) => {
    for (const hx of [3, 7, 11]) {
      if (x === hx && y >= 7) return '#65a30d';
      if (Math.abs(x - (hx + 0.5)) <= 1.5 && y >= 2 && y <= 8 && (x + y) % 2 === 0) {
        return noiseByte(x, y, 410) > 0.5 ? '#fef9c3' : '#e7e5b8';
      }
    }
    const folha = y >= 9 && y <= 14 && ((x >= 1 && x < 7 && (x + y) % 2 === 0) || (x > 8 && x <= 14 && (x + y) % 2 === 1));
    if (folha) return folhaPlanta(x, y, 411);
    return 'rgba(0,0,0,0)';
  });
  // Tomate: pé com tomates vermelhos redondos e brilhantes.
  drawTile(ctx, TILE_INDEX.CROP_TOMATE, (x, y) => {
    const tomate = (cx: number, cy: number) => Math.hypot(x - cx, y - cy) <= 2.3;
    if (tomate(4, 8) || tomate(11, 10) || tomate(7.5, 13)) {
      if (noiseByte(x, y, 412) > 0.82) return '#fca5a5'; // brilho
      return (x + y) % 2 === 0 ? '#ef4444' : '#dc2626';
    }
    if ((x === 7 || x === 8) && y >= 3) return '#365314';
    const folha = y >= 2 && y <= 12 && Math.abs(x - 7.5) <= 1.5 + y * 0.5 && (x + y) % 2 === 0;
    if (folha) return folhaPlanta(x, y, 413);
    return 'rgba(0,0,0,0)';
  });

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
  // Telhado de pedra na mesma familia de cinza da pedra lisa.
  desenharTelhado(TILE_INDEX.TELHADO_PEDRA, '#828282', '#9c9c9c', '#6f6f6f', '#4c5158', 92);
  // Palha: fios verticais amarelos com amarrado escuro.
  drawTile(ctx, TILE_INDEX.TELHADO_PALHA, (x, y) => {
    if (y % 5 === 4) return '#a16207';
    const r = noiseByte(x, Math.floor(y / 3), 93);
    if (x % 3 === 0) return '#ca8a04';
    if (r > 0.8) return '#fde047';
    if (r < 0.2) return '#eab308';
    return '#facc15';
  });
  // --- Telhado novo estilo Hytale: fileiras grossas com relevo ---
  // Superficie com telhas/shingles grandes, brilho em cima de cada
  // fileira e sombra grossa embaixo (nada fininho).
  const paletasTelhado: [string, string, string, string][] = [
    ['#ea8a3c', '#c2410c', '#9a3412', '#5f2108'], // barro
    ['#c08a4e', '#8a5a2b', '#6e451f', '#3a2110'], // madeira
    ['#a8b6c4', '#64748b', '#475569', '#232f3d'], // pedra
    ['#f3d27a', '#dfae4a', '#b57f26', '#6e4a12'], // palha (cor de palha de verdade, nao ouro)
  ];
  const desenharSuperficieTelhado = (tile: number, material: number) => {
    const [clara, base, escura, junta] = paletasTelhado[material];
    drawTile(ctx, tile, (x, y) => {
      if (material === 3) {
        // Palha: feixes verticais grossos amarrados em duas faixas.
        if (y === 3 || y === 11) return junta;
        if (y === 4 || y === 12) return escura;
        const feixe = Math.floor(x / 2);
        if (x % 2 === 1 && noiseByte(feixe, Math.floor(y / 3), 210) > 0.35) return escura;
        const r = noiseByte(feixe, Math.floor(y / 2), 211);
        if (r > 0.78) return clara;
        if (r < 0.16) return escura;
        return base;
      }
      const fileira = Math.floor(y / 4);
      const larguraTelha = material === 2 ? 8 : 4;
      const desloc = fileira % 2 === 0 ? 0 : larguraTelha / 2;
      // Sombra da fileira suave: junta grossa marcava faixas
      // horizontais e o telhado lia como degraus empilhados.
      if (y % 4 === 3) return escura;
      if ((x + desloc) % larguraTelha === larguraTelha - 1) return escura;
      if (y % 4 === 0 && noiseByte(x, fileira, 205 + material) > 0.35) return clara;
      if (material === 1 && x % 4 === 1) return escura; // veio da madeira
      const r = noiseByte(Math.floor(x / 2), y, 200 + material * 7 + fileira);
      if (r > 0.86) return clara;
      if (r < 0.12) return escura;
      return base;
    });
  };
  const desenharBordaTelhado = (tile: number, material: number) => {
    const [clara, base, escura, junta] = paletasTelhado[material];
    drawTile(ctx, tile, (x, y) => {
      // Borda/forro: faixa grossa com pontas das telhas aparecendo.
      if (y <= 1) return clara;
      if (y >= 13) return junta;
      if (y === 12) return escura;
      if (x % 4 === 3) return junta;
      if (material === 3 && x % 2 === 0) return escura;
      const r = noiseByte(x, Math.floor(y / 3), 220 + material);
      if (r > 0.84) return clara;
      if (r < 0.18) return escura;
      return base;
    });
  };
  const desenharCumeeiraTelhado = (tile: number, material: number) => {
    const [clara, base, escura, junta] = paletasTelhado[material];
    drawTile(ctx, tile, (x, y) => {
      // Rolo da cumeeira: meio claro, lados em sombra, juntas a cada
      // 4 pixels ao longo do rolo.
      if (y % 4 === 3) return junta;
      if (x >= 6 && x <= 9) return y % 4 === 0 ? clara : base;
      if (x === 5 || x === 10) return escura;
      if (x < 5) return noiseByte(x, y, 230 + material) > 0.5 ? base : escura;
      return escura;
    });
  };
  for (let material = 0; material < 4; material++) {
    desenharSuperficieTelhado(TELHADO_TILES.superficie[material], material);
    desenharBordaTelhado(TELHADO_TILES.borda[material], material);
    desenharCumeeiraTelhado(TELHADO_TILES.cumeeira[material], material);
  }
  // Tijolos de pedra: blocos grandes desencontrados com argamassa
  // escura, brilho no topo e sombra na base de cada tijolo.
  drawTile(ctx, TILE_INDEX.TIJOLO_PEDRA, (x, y) => {
    const fileira = Math.floor(y / 4);
    const desloc = fileira % 2 === 0 ? 0 : 4;
    if (y % 4 === 3 || (x + desloc) % 8 === 7) return '#43474d'; // argamassa
    if (y % 4 === 0) return '#a7adb4'; // brilho do topo
    if (y % 4 === 2) return '#646a71'; // sombra da base
    const r = noiseByte(Math.floor(x / 2), y, 94 + fileira * 3 + Math.floor((x + desloc) / 8));
    if (r > 0.82) return '#9298a0';
    if (r < 0.18) return '#747a81';
    return '#83898f';
  });
  // Tabuas escura e clara: veios de madeira com junta entre tabuas.
  tabuasMadeira(TILE_INDEX.TABUA_ESCURA, '#4a2c17', '#5d3a1e', '#38200f', '#241207', 95);
  tabuasMadeira(TILE_INDEX.TABUA_CLARA, '#e7c98a', '#f3ddab', '#cfa963', '#a87f42', 96);
  // Bloco de quartzo: coluna branca com capitel e base bem
  // marcados e sulcos verticais com sombra — desenho proprio.
  drawTile(ctx, TILE_INDEX.BLOCO_QUARTZO, (x, y) => {
    if (y <= 1 || y >= 14) return y === 0 || y === 15 ? '#cbd5e1' : '#f8fafc';
    if (y === 2 || y === 13) return '#e2e8f0'; // sombra do capitel/base
    if (x <= 1 || x >= 14) return x === 0 || x === 15 ? '#cbd5e1' : '#e8edf3';
    // Sulcos da coluna: sombra, brilho, meio
    const sulco = x % 4;
    if (sulco === 0) return '#dbe3ec';
    if (sulco === 1) return '#ffffff';
    const r = noiseByte(x, y, 97);
    if (r > 0.92) return '#ffffff';
    if (r < 0.08) return '#e2e8f0';
    return '#f4f7fa';
  });

  // --- Energia da Brasa Viva: mesmo bloco de minerio da imagem
  // (pedra cinza com manchinhas), VERDE NEON brilhante com nucleo
  // clarinho no meio de cada manchinha (pedido do Gilberto: nada
  // de vermelho tipo redstone).
  drawOreTile(ctx, TILE_INDEX.BRASA_VIVA_ORE, '#39ff14', '#8aff5a', 14, '#15803d', '#eaffb0');
  // Minerio Caipira: pedra cinza-marrom com dourado brilhando.
  drawOreTile(ctx, TILE_INDEX.MINERIO_CAIPIRA, '#facc15', '#fde68a', 21, '#92400e', '#fff7cc');
  // Minério Estrela: pedra profunda escura com estrela ciano/rosa.
  drawOreTile(ctx, TILE_INDEX.MINERIO_ESTRELA, '#22d3ee', '#a5f3fc', 23, '#f0abfc', '#ffffff');
  drawOreTile(ctx, TILE_INDEX.MINERIO_PORTAL, '#a855f7', '#e9d5ff', 29, '#facc15', '#ffffff');
  // Cristal Luminoso: pontas de cristal ciano/rosa brilhando sobre
  // pedra profunda, fundo escuro pra destacar na caverna.
  drawTile(ctx, TILE_INDEX.CRISTAL_LUMINOSO, (x, y) => {
    const pontas: [number, number, number][] = [
      [3, 2, 9], [8, 0, 12], [12, 3, 8], [5, 6, 6], [10, 7, 5],
    ];
    for (const [px, topo, altura] of pontas) {
      const larg = Math.max(1, Math.round((y - topo) / 4));
      if (y >= topo && y < topo + altura && Math.abs(x - px) <= larg) {
        if (x === px) return '#ffffff';
        return (x + y) % 3 === 0 ? '#f0abfc' : '#22d3ee';
      }
    }
    const r = noiseByte(x, y, 181);
    if (r > 0.9) return '#155e75';
    return y > 12 ? '#334155' : '#1e293b';
  });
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
  // verde escuro; ligado acende VERDE NEON com nucleo clarinho.
  const desenharFio = (tile: number, ligado: boolean) => {
    drawTile(ctx, tile, (x, y) => {
      const trilha = (x >= 6 && x <= 9) || (y >= 6 && y <= 9);
      const cristalzinho = trilha && ((x + y) % 3 !== 0);
      if (cristalzinho) {
        if (!ligado) return noiseByte(x, y, 136) > 0.5 ? '#16a34a' : '#15803d';
        const r = noiseByte(x, y, 137);
        if (r > 0.8) return '#eaffb0';
        if (r > 0.4) return '#8aff5a';
        return '#39ff14';
      }
      if (trilha) return ligado ? '#052e16' : '#292524';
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
      return noiseByte(x, y, 138) > 0.55 ? '#8aff5a' : '#39ff14';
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

  // --- Cana-de-açúcar igual Minecraft (pedido do Gilberto) ---
  // Talos verdes claros em lâminas cruzadas (chunkMesher desenha o X):
  // fundo transparente, três talos encorpados com nós/gomos marcados
  // (anel escuro + risquinho claro) e folhinhas saindo dos nós. O
  // gomo do topo ganha folhas compridas apontando para cima/lados.
  const desenharCana = (tile: number, comFolhas: boolean) => {
    const talos: [number, number][] = [[1, 3], [6, 8], [11, 13]];
    drawTile(ctx, tile, (x, y) => {
      // Folhas compridas do topo: lâminas diagonais dos talos.
      if (comFolhas) {
        const folhaEsq = x <= 6 && y <= 7 && Math.abs(y - (7 - x)) <= 1;
        const folhaDir = x >= 9 && y <= 7 && Math.abs(y - (x - 8)) <= 1;
        const folhaMeio = (x === 6 || x === 8) && y <= 4;
        if (folhaEsq || folhaDir || folhaMeio) {
          return noiseByte(x, y, 301) > 0.5 ? '#5da83a' : '#478c2b';
        }
      }
      for (const [x0, x1] of talos) {
        if (x < x0 || x > x1) continue;
        // Nó do gomo: anel escuro com luzinha embaixo, a cada 5px.
        if (y % 5 === 4) return x === x0 ? '#3f7423' : '#4e8f2e';
        if (y % 5 === 0 && y > 0) return '#c4e88f';
        if (x === x0) return '#558f31'; // sombra da borda do talo
        if (x === x1) return '#a8dc72'; // brilho do outro lado
        const r = noiseByte(x, y, 302);
        return r > 0.82 ? '#93d65c' : r < 0.18 ? '#6fb53f' : '#82c74c';
      }
      // Folhinha curta saindo do nó do talo do meio.
      if ((y === 8 && (x === 4 || x === 5)) || (y === 13 && (x === 9 || x === 10))
        || (y === 3 && (x === 4 || x === 10))) {
        return '#5da83a';
      }
      return 'rgba(0,0,0,0)';
    });
  };
  desenharCana(TILE_INDEX.CANA_LADO, false);
  desenharCana(TILE_INDEX.CANA_TOPO_LADO, true);
  drawTile(ctx, TILE_INDEX.CANA_TOPO, (x, y) => {
    const d = Math.hypot(x - 7.5, y - 7.5);
    if (d > 4.2) return 'rgba(0,0,0,0)';
    if (d > 3.2) return '#4e8f2e';
    return noiseByte(x, y, 303) > 0.5 ? '#d7e69a' : '#c9d66b';
  });
  // Cactos: costelas verticais com espinhos clarinhos nas quinas.
  const desenharCacto = (
    tile: number, base: string, clara: string, escura: string, seed: number,
  ) => {
    drawTile(ctx, tile, (x, y) => {
      const costela = x % 4;
      if (costela === 0) return escura; // sulco entre costelas
      // Espinhos: pontinhos claros alinhados no sulco.
      if (costela === 1 && y % 4 === 1) return '#e7f0c8';
      if (costela === 2 && noiseByte(x, y, seed) > 0.35) return clara;
      const r = noiseByte(x, y, seed + 1);
      return r > 0.86 ? clara : r < 0.14 ? escura : base;
    });
  };
  desenharCacto(TILE_INDEX.CACTO_LADO, '#2f7d32', '#43a047', '#1b4d1e', 310);
  desenharCacto(TILE_INDEX.MANDACARU_LADO, '#3d8b4f', '#55a866', '#20512e', 312);
  // Xique-xique: barrigudinho, costelas mais juntas e espinhos amarelos.
  drawTile(ctx, TILE_INDEX.XIQUE_LADO, (x, y) => {
    const costela = x % 3;
    if (costela === 0) return '#2c6e3a';
    if (costela === 1 && y % 3 === 1) return '#f2d24b'; // espinho amarelo
    const r = noiseByte(x, y, 314);
    return r > 0.8 ? '#63b56e' : r < 0.16 ? '#357a42' : '#4c9a57';
  });
  const desenharTopoCacto = (tile: number, base: string, escura: string, flor?: string) => {
    drawTile(ctx, tile, (x, y) => {
      const d = Math.hypot(x - 7.5, y - 7.5);
      if (flor && d <= 2.6) return noiseByte(x, y, 315) > 0.4 ? flor : '#f6e27a';
      if (Math.floor(d) % 2 === 0) return escura;
      return noiseByte(x, y, 316) > 0.6 ? base : escura;
    });
  };
  desenharTopoCacto(TILE_INDEX.CACTO_TOPO, '#43a047', '#1b4d1e');
  desenharTopoCacto(TILE_INDEX.MANDACARU_TOPO, '#55a866', '#20512e', '#f8fafc');
  desenharTopoCacto(TILE_INDEX.XIQUE_TOPO, '#63b56e', '#2c6e3a', '#f2c230');
  // Arbusto seco: galhinhos marrons cruzados, fundo transparente.
  drawTile(ctx, TILE_INDEX.ARBUSTO_SECO, (x, y) => {
    const galho =
      (Math.abs(x - 7.5) <= 1 && y >= 7) ||
      (y >= 15 - Math.abs(x - 7.5) * 1.4 && y <= 16 - Math.abs(x - 7.5) * 1.4) ||
      (y >= 11 - Math.abs(x - 4) && y <= 12 - Math.abs(x - 4) && x <= 8) ||
      (y >= 11 - Math.abs(x - 11) && y <= 12 - Math.abs(x - 11) && x >= 7);
    if (!galho) return 'rgba(0,0,0,0)';
    return noiseByte(x, y, 320) > 0.55 ? '#9a7b4f' : '#6b532f';
  });
  // Mar vivo: coral rosa ramificado, alga verde ondulada e
  // estrela-do-mar laranja, fundo transparente (cruz de planta).
  drawTile(ctx, TILE_INDEX.CORAL, (x, y) => {
    const tronco = Math.abs(x - 7.5) <= 1.2 && y >= 6;
    const galhoE = y >= 12 - Math.abs(x - 3.5) * 1.2 && y <= 13.5 - Math.abs(x - 3.5) * 1.2 && x <= 8;
    const galhoD = y >= 10 - Math.abs(x - 11.5) * 1.2 && y <= 11.5 - Math.abs(x - 11.5) * 1.2 && x >= 7;
    const ponta = (Math.hypot(x - 3.5, y - 11) <= 1.6) || (Math.hypot(x - 11.5, y - 9) <= 1.6) || (Math.hypot(x - 7.5, y - 5) <= 1.8);
    if (!tronco && !galhoE && !galhoD && !ponta) return 'rgba(0,0,0,0)';
    return noiseByte(x, y, 410) > 0.5 ? '#fb7185' : '#f43f5e';
  });
  drawTile(ctx, TILE_INDEX.ALGA_MARINHA, (x, y) => {
    const onda = 7.5 + Math.sin(y * 0.55) * 2.2;
    const folha = Math.abs(x - onda) <= 1.1 || Math.abs(x - (onda - 4.5)) <= 0.8 || Math.abs(x - (onda + 4.5)) <= 0.8;
    if (!folha) return 'rgba(0,0,0,0)';
    return noiseByte(x, y, 411) > 0.5 ? '#22c55e' : '#16a34a';
  });
  drawTile(ctx, TILE_INDEX.ESTRELA_DO_MAR, (x, y) => {
    const dx = x - 7.5, dy = y - 8;
    const d = Math.hypot(dx, dy);
    const ang = Math.atan2(dy, dx);
    const braco = d <= 3.2 + Math.max(0, Math.cos(ang * 5 + Math.PI / 2)) * 3.4;
    if (!braco) return 'rgba(0,0,0,0)';
    return noiseByte(x, y, 412) > 0.72 ? '#fdba74' : '#f97316';
  });
  // Biomas novos (17/12): desenho proprio de cada tronco/folha.
  const troncoTile = (tile: number, base: string, escuro: string, claro: string, seed: number, manchas?: string) => {
    drawTile(ctx, tile, (x, y) => {
      if (manchas && noiseByte(Math.floor(x / 3), Math.floor(y / 2), seed + 9) > 0.78) return manchas;
      if (x % 4 === 0) return escuro;
      const r = noiseByte(x, y, seed);
      return r > 0.85 ? claro : r < 0.15 ? escuro : base;
    });
  };
  const topoTile = (tile: number, base: string, anel: string, seed: number) => {
    drawTile(ctx, tile, (x, y) => {
      const d = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5));
      if (d > 6.5) return anel;
      if (Math.floor(d) % 2 === 0) return anel;
      return noiseByte(x, y, seed) > 0.8 ? base : '#c9a86a';
    });
  };
  troncoTile(TILE_INDEX.LOG_ESCURO_LADO, '#3a2a1c', '#241a10', '#54402c', 420);
  topoTile(TILE_INDEX.LOG_ESCURO_TOPO, '#8a6c4a', '#3a2a1c', 421);
  copaFolhas(TILE_INDEX.FOLHA_ESCURA, ['#4a7a3a', '#2d5a27', '#1f4420', '#122b14'], 422);
  troncoTile(TILE_INDEX.LOG_BETULA_LADO, '#e8e3d5', '#cfc7b2', '#f7f3e8', 423, '#3a3a3a');
  topoTile(TILE_INDEX.LOG_BETULA_TOPO, '#e8dcc0', '#e8e3d5', 424);
  copaFolhas(TILE_INDEX.FOLHA_BETULA, ['#b8e29a', '#86bd5e', '#649c4c', '#447034'], 425);
  troncoTile(TILE_INDEX.LOG_CEREJEIRA_LADO, '#5a3a3a', '#3a2424', '#7a5252', 426);
  topoTile(TILE_INDEX.LOG_CEREJEIRA_TOPO, '#d9a8a8', '#5a3a3a', 427);
  copaFolhas(TILE_INDEX.FOLHA_CEREJEIRA, ['#fcd3e4', '#f9a8c9', '#f07fae', '#d6538a'], 428);
  // Bambu grande: gomos verdes com no amarelado a cada 5 pixels.
  drawTile(ctx, TILE_INDEX.BAMBU_LADO, (x, y) => {
    if (y % 5 === 4) return '#c9b458';
    if (x <= 2 || x >= 13) return '#4e7a28';
    if (x >= 6 && x <= 8) return '#9ccc65';
    return noiseByte(x, y, 429) > 0.8 ? '#8bc34a' : '#7cb342';
  });
  drawTile(ctx, TILE_INDEX.BAMBU_TOPO, (x, y) => {
    const d = Math.hypot(x - 7.5, y - 7.5);
    if (d > 6.5) return '#4e7a28';
    if (d < 3) return '#d7e8b0';
    return '#7cb342';
  });
  copaFolhas(TILE_INDEX.FOLHA_SELVA, ['#6fce62', '#35a03c', '#268032', '#175424'], 430);
  troncoTile(TILE_INDEX.LOG_MANGUE_LADO, '#4a3626', '#2e2015', '#66503a', 431);
  copaFolhas(TILE_INDEX.FOLHA_MANGUE, ['#7cbf7a', '#49914f', '#34703c', '#22522c'], 432);
  // Flor do campo: haste verde com flor rosa/amarela/branca.
  drawTile(ctx, TILE_INDEX.FLOR_CAMPO, (x, y) => {
    const flor = (cx: number, cy: number) => Math.hypot(x - cx, y - cy) <= 2.2;
    if (flor(7.5, 4)) return Math.hypot(x - 7.5, y - 4) <= 0.9 ? '#eab308' : '#f472b6';
    if (flor(3, 7)) return Math.hypot(x - 3, y - 7) <= 0.9 ? '#f97316' : '#facc15';
    if (flor(12, 8)) return Math.hypot(x - 12, y - 8) <= 0.9 ? '#eab308' : '#ffffff';
    if (Math.abs(x - 7.5) <= 0.6 && y >= 6) return '#3e7a44';
    if ((Math.abs(x - 3) <= 0.6 && y >= 9) || (Math.abs(x - 12) <= 0.6 && y >= 10)) return '#3e7a44';
    if (y >= 12 && Math.abs(x - 5.5) <= 1.6) return '#55ad57';
    return 'rgba(0,0,0,0)';
  });
  troncoTile(TILE_INDEX.LOG_PINHEIRO_LADO, '#4e3421', '#2f1f12', '#6b4a2f', 433);
  copaFolhas(TILE_INDEX.FOLHA_PINHEIRO, ['#2e7a4a', '#1e5631', '#16402a', '#0d2b1a'], 434);
  // Grama florida: topo verde com florzinhas coloridas.
  drawTile(ctx, TILE_INDEX.GRAMA_FLORIDA_TOPO, (x, y) => {
    const r = noiseByte(x, y, 435);
    if (r > 0.93) return '#f472b6';
    if (r > 0.88) return '#facc15';
    if (r > 0.84) return '#ffffff';
    if (r > 0.8) return '#c084fc';
    return noiseByte(x, y, 436) > 0.6 ? '#74c94f' : '#63b845';
  });
  // Pantanal Brasileiro: tronco dourado, folha verde-viva de
  // alagado, vitoria-regia com flor rosa e tabua exclusiva.
  troncoTile(TILE_INDEX.LOG_PANTANAL_LADO, '#8a5a2b', '#5d3a17', '#b07a3f', 441);
  topoTile(TILE_INDEX.LOG_PANTANAL_TOPO, '#d9b47c', '#8a5a2b', 442);
  copaFolhas(TILE_INDEX.FOLHA_PANTANAL, ['#7ed957', '#2f8f4e', '#1f6e3a', '#14522a'], 443);
  // Floresta de Outono: copa laranja/dourada e copa vermelha.
  copaFolhas(TILE_INDEX.FOLHA_OUTONO, ['#f5a83d', '#e8762a', '#c75a16', '#8f3c0d'], 460);
  copaFolhas(TILE_INDEX.FOLHA_OUTONO_VERMELHA, ['#e86a4a', '#c23a22', '#9c2818', '#641708'], 461);
  // Cogumelo vermelho de chapeu com bolinha branca e pe claro.
  drawTile(ctx, TILE_INDEX.COGUMELO_VERMELHO, (x, y) => {
    const chapeu = y >= 2 && y <= 7 && Math.abs(x - 7.5) <= 3 + (y - 2) * 0.8;
    if (chapeu) {
      const bolinha = Math.hypot(x - 5, y - 4) <= 1 || Math.hypot(x - 10, y - 5) <= 1.1 || Math.hypot(x - 7.5, y - 3) <= 0.8;
      return bolinha ? '#ffffff' : (y >= 6 ? '#b91c1c' : '#dc2626');
    }
    if (x >= 6 && x <= 9 && y >= 8) return x === 6 || x === 9 ? '#d8c9a8' : '#f3ead2';
    if (y >= 13 && Math.abs(x - 7.5) <= 4) return '#5d7a35';
    return 'rgba(0,0,0,0)';
  });
  // Cipo: fios verdes pendurados com folhinha, fundo transparente.
  drawTile(ctx, TILE_INDEX.CIPO, (x, y) => {
    const fio = x === 3 || x === 7 || x === 11 || (x === 5 && y > 5) || (x === 13 && y > 8);
    if (fio) return noiseByte(x, y, 462) > 0.6 ? '#3f9e46' : '#2e7d32';
    const folha = (Math.abs(x - 4) <= 1 && y % 6 === 2) || (Math.abs(x - 9) <= 1 && y % 7 === 4) || (Math.abs(x - 12) <= 1 && y % 5 === 1);
    if (folha) return '#57b84f';
    return 'rgba(0,0,0,0)';
  });
  drawTile(ctx, TILE_INDEX.FLOR_PANTANAL, (x, y) => {
    const d = Math.hypot(x - 7.5, y - 9.5);
    if (Math.hypot(x - 7.5, y - 5.5) <= 2.6) {
      return Math.hypot(x - 7.5, y - 5.5) <= 1 ? '#fde68a' : '#f472b6';
    }
    if (d <= 6.2 && !(x >= 12 && y >= 11)) {
      return noiseByte(x, y, 444) > 0.75 ? '#35a852' : '#237a3d';
    }
    return 'rgba(0,0,0,0)';
  });
  drawTile(ctx, TILE_INDEX.TABUA_PANTANAL, (x, y) => {
    if (y % 4 === 3) return '#7c4f22';
    if ((x + (Math.floor(y / 4) % 2) * 8) % 16 === 15) return '#8a5a2b';
    return noiseByte(x, y, 445) > 0.72 ? '#b07a3f' : '#a9713a';
  });
  // Bloco de Cristal do Pantanal: bem diferente de tudo — cristal
  // verde-agua com veios rosa do boto, so no bau da cachoeira.
  drawTile(ctx, TILE_INDEX.BLOCO_CRISTAL_PANTANAL, (x, y) => {
    const veio = Math.abs(((x + y * 2) % 9) - 4);
    if (veio === 0) return '#f472b6';
    if (veio === 1) return '#5eead4';
    const r = noiseByte(x, y, 446);
    if (r > 0.9) return '#ccfbf1';
    return r > 0.55 ? '#14b8a6' : '#0f766e';
  });
  // Gruta Gelada: gelo azul-claro brilhante; rachaduras brancas/
  // azuis-escuras crescendo nos estagios 1 e 2 (aviso visual).
  const geloBase = (x: number, y: number, seed: number) => {
    const r = noiseByte(x, y, seed);
    if (r > 0.92) return '#f0f9ff';
    if (r > 0.75) return '#bae6fd';
    return r > 0.4 ? '#7dd3fc' : '#38bdf8';
  };
  drawTile(ctx, TILE_INDEX.GELO_QUEBRADICO, (x, y) => {
    if ((x + y * 3) % 11 === 0) return '#e0f2fe';
    return geloBase(x, y, 447);
  });
  const rachadura = (x: number, y: number, forte: boolean) => {
    const d1 = Math.abs(x - y);
    const d2 = Math.abs(x + y - 15);
    const d3 = Math.abs(x - 7);
    if (d1 === 0 || d2 === 0) return forte ? '#1e3a8a' : '#0369a1';
    if (forte && (d1 === 1 || d2 === 1 || d3 === 0 || Math.abs(y - 8) === 0)) return '#0284c7';
    if (!forte && d3 === 0 && y > 3 && y < 12) return '#0284c7';
    return geloBase(x, y, 448);
  };
  drawTile(ctx, TILE_INDEX.GELO_RACHADO_1, (x, y) => rachadura(x, y, false));
  drawTile(ctx, TILE_INDEX.GELO_RACHADO_2, (x, y) => rachadura(x, y, true));
  // Cristal de gelo: pontas ciano/brancas saindo da pedra clara.
  drawTile(ctx, TILE_INDEX.CRISTAL_GELO, (x, y) => {
    const pontas = [2, 6, 10, 13];
    for (const px of pontas) {
      const topo = 2 + ((px * 7) % 5);
      if (Math.abs(x - px) <= (y - topo) / 3 && y >= topo) {
        return x === px ? '#ffffff' : (x < px ? '#a5f3fc' : '#22d3ee');
      }
    }
    const r = noiseByte(x, y, 449);
    return r > 0.6 ? '#e2e8f0' : '#cbd5e1';
  });
  // TNT (19/12): caixa vermelha com faixa branca escrita TNT no
  // meio (media) / faixa amarela e vermelho escuro (forte, mais
  // perigosa); topo com pavio no centro. Acesa = branca piscando.
  const letraTnt = (x: number, y: number) => {
    // Letras T N T em pixel 3x5 dentro da faixa (y 6..10).
    if (y < 6 || y > 10) return false;
    const ly = y - 6;
    const letra = (lx: number, tipo: number) => {
      if (lx < 0 || lx > 2) return false;
      if (tipo === 0) return ly === 0 || lx === 1; // T
      return lx === 0 || lx === 2 || (ly >= 1 && ly <= 3 && lx === 1); // N
    };
    return letra(x - 1, 0) || letra(x - 6, 1) || letra(x - 11, 0);
  };
  const tntLado = (forte: boolean, acesa: boolean) => (x: number, y: number) => {
    if (acesa && (x + y) % 2 === 0) return '#f8fafc';
    if (y >= 5 && y <= 11) {
      if (letraTnt(x, y)) return forte ? '#7f1d1d' : '#111827';
      return forte ? '#facc15' : '#f8fafc';
    }
    const r = noiseByte(x, y, forte ? 461 : 460);
    if (forte) return r > 0.7 ? '#991b1b' : '#7f1d1d';
    return r > 0.7 ? '#ef4444' : '#dc2626';
  };
  const tntTopo = (forte: boolean, acesa: boolean) => (x: number, y: number) => {
    const d = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5));
    if (d <= 1.5) return acesa ? '#fde047' : '#1f2937'; // pavio
    if (d > 6.5) return forte ? '#450a0a' : '#991b1b';
    const r = noiseByte(x, y, forte ? 463 : 462);
    if (acesa && r > 0.5) return '#f8fafc';
    return forte ? (r > 0.6 ? '#991b1b' : '#7f1d1d') : (r > 0.6 ? '#ef4444' : '#dc2626');
  };
  drawTile(ctx, TILE_INDEX.TNT_MEDIA_LADO, tntLado(false, false));
  drawTile(ctx, TILE_INDEX.TNT_MEDIA_TOPO, tntTopo(false, false));
  drawTile(ctx, TILE_INDEX.TNT_FORTE_LADO, tntLado(true, false));
  drawTile(ctx, TILE_INDEX.TNT_FORTE_TOPO, tntTopo(true, false));
  drawTile(ctx, TILE_INDEX.TNT_ACESA_LADO, tntLado(false, true));
  drawTile(ctx, TILE_INDEX.TNT_ACESA_TOPO, tntTopo(false, true));
  drawTile(ctx, TILE_INDEX.GRAMA_FLORIDA_LADO, (x, y) => {
    if (y <= 3) return noiseByte(x, y, 437) > 0.85 ? '#f472b6' : '#63b845';
    if (y === 4 && noiseByte(x, y, 438) > 0.5) return '#63b845';
    return noiseByte(x, y, 439) > 0.7 ? '#8a5a33' : '#75502c';
  });
  // Arenito: camadas de areia prensada com faixa esculpida no meio.
  drawTile(ctx, TILE_INDEX.ARENITO, (x, y) => {
    if (y <= 1) return '#e8d493';
    if (y === 2 || y === 13) return '#b89a5e';
    if (y >= 6 && y <= 9 && (x % 4 === 0 || y === 6 || y === 9)) return '#c4a76b';
    const r = noiseByte(x, y, 321);
    return r > 0.82 ? '#e6cc96' : r < 0.18 ? '#c9ab72' : '#dcc08a';
  });
  drawTile(ctx, TILE_INDEX.ARENITO_TOPO, (x, y) => {
    const d = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5));
    if (d > 6.5) return '#b89a5e';
    if (d > 4.5 && d <= 5.5) return '#c4a76b';
    const r = noiseByte(x, y, 322);
    return r > 0.8 ? '#e6cc96' : '#dcc08a';
  });
  // Terra rachada do sertao: placas de barro seco separadas por
  // rachaduras escuras, igual leito de acude seco.
  drawTile(ctx, TILE_INDEX.TERRA_RACHADA, (x, y) => {
    const placaX = Math.floor((x + (Math.floor(y / 5) % 2) * 3) / 5);
    const placaY = Math.floor(y / 5);
    const borda =
      (x + (placaY % 2) * 3) % 5 === 4 || y % 5 === 4 ||
      (noiseByte(placaX, placaY, 330) > 0.6 && (x + y) % 7 === 0);
    if (borda) return '#5e3418'; // rachadura
    const r = noiseByte(placaX * 3 + Math.floor(x / 2), placaY * 3 + Math.floor(y / 2), 331);
    if (r > 0.78) return '#c07c46';
    if (r < 0.2) return '#96562c';
    return '#b06a3b';
  });
  // Terra vermelha: barro avermelhado com pedrinhas.
  drawTile(ctx, TILE_INDEX.TERRA_VERMELHA, (x, y) => {
    const torrao = noiseByte(Math.floor(x / 2), Math.floor(y / 2), 332);
    if (noiseByte(x, y, 382) > 0.95) return '#c9b8a6'; // pedrinha
    if (torrao > 0.8) return '#b85c33';
    if (torrao < 0.18) return '#7c3519';
    if (torrao < 0.34) return '#93431f';
    return noiseByte(x, y, 383) > 0.8 ? '#ad552e' : '#a34d2a';
  });
  // Folha seca da caatinga: copa rala verde-amarelada com falhas.
  copaFolhas(TILE_INDEX.FOLHA_SECA, ['#c2cf7d', '#a8b85c', '#7a8c3f', '#4c5a24'], 333);
  // Parede de taipa: barro amassado com varas de madeira aparecendo.
  drawTile(ctx, TILE_INDEX.PAREDE_TAIPA, (x, y) => {
    if (x % 5 === 2 && noiseByte(x, Math.floor(y / 3), 334) > 0.25) return '#6b4a2a'; // vara
    if (y % 6 === 5) return '#8f6a40'; // junta do barro
    const r = noiseByte(Math.floor(x / 2), Math.floor(y / 2), 335);
    if (r > 0.8) return '#c69a68';
    if (r < 0.18) return '#9c7447';
    return '#b98a5a';
  });

  // Pedra profunda (deepslate): cinza bem escuro com faixas verticais.
  drawTile(ctx, TILE_INDEX.PEDRA_PROFUNDA, (x, y) => {
    const faixa = Math.floor(x / 4);
    const r = noiseByte(faixa * 3 + Math.floor(y / 3), y, 340);
    if (x % 4 === 3) return '#24282e';
    if (r > 0.82) return '#565e68';
    if (r < 0.2) return '#30353d';
    return faixa % 2 ? '#3f444b' : '#454b54';
  });
  // Rocha-mae (bedrock): manchas pretas e cinzas bem contrastadas.
  drawTile(ctx, TILE_INDEX.ROCHA_MAE, (x, y) => {
    const r = noiseByte(Math.floor(x / 3), Math.floor(y / 3), 341);
    if (r > 0.72) return '#55565c';
    if (r > 0.45) return '#333338';
    if (r > 0.22) return '#1d1d21';
    return '#0d0d10';
  });
  // Estalactite: cone marrom pendurado, fundo transparente.
  drawTile(ctx, TILE_INDEX.ESTALACTITE, (x, y) => {
    const largura = Math.max(0, 7 - y * 0.55);
    if (Math.abs(x - 7.5) > largura) return 'rgba(0,0,0,0)';
    const r = noiseByte(x, y, 342);
    return r > 0.75 ? '#b08d6b' : r < 0.25 ? '#6d543d' : '#8a6c4f';
  });
  // Estalagmite: cone marrom subindo do chao.
  drawTile(ctx, TILE_INDEX.ESTALAGMITE, (x, y) => {
    const largura = Math.max(0, 7 - (15 - y) * 0.55);
    if (Math.abs(x - 7.5) > largura) return 'rgba(0,0,0,0)';
    const r = noiseByte(x, y, 343);
    return r > 0.75 ? '#b08d6b' : r < 0.25 ? '#6d543d' : '#8a6c4f';
  });
  // Musgo da caverna: verde vivo com manchas claras.
  copaFolhas(TILE_INDEX.MUSGO_CAVERNA, ['#a3d165', '#86b84a', '#4d7c2a', '#2f5218'], 344);
  // Fruta brilhante pendurada: cacho laranja aceso com folha verde.
  drawTile(ctx, TILE_INDEX.FRUTA_BRILHANTE, (x, y) => {
    const cacho = (Math.abs(x - 7.5) <= 2.5 && y >= 4 && y <= 13) ||
      (Math.abs(x - 4) <= 1.5 && y >= 7 && y <= 11) ||
      (Math.abs(x - 11) <= 1.5 && y >= 7 && y <= 11);
    if (y <= 3 && Math.abs(x - 7.5) <= 4) return noiseByte(x, y, 345) > 0.5 ? '#4d7c2a' : '#355c1d';
    if (!cacho) return 'rgba(0,0,0,0)';
    const r = noiseByte(x, y, 346);
    return r > 0.8 ? '#fde68a' : r > 0.45 ? '#f59e0b' : '#d97706';
  });
  // Gerador de monstros: grade escura com fogo dentro.
  drawTile(ctx, TILE_INDEX.GERADOR_MONSTROS, (x, y) => {
    const grade = x % 4 === 0 || y % 4 === 0 || x === 15 || y === 15;
    if (grade) return noiseByte(x, y, 347) > 0.5 ? '#475569' : '#263241';
    const r = noiseByte(x, y, 348);
    return r > 0.78 ? '#fde047' : r > 0.45 ? '#f97316' : '#7c2d12';
  });
  // Tocha (lateral): graveto grosso de madeira com a ponta de carvao
  // escura em cima e brasa laranja — desenho encorpado, nada fininho.

  // Castelo da Capital: pedra clara de tijolos grandes, telha azul
  // escura, estandarte verde-amarelo, tapete vermelho e trono dourado.
  drawTile(ctx, TILE_INDEX.PEDRA_CLARA, (x, y) => {
    const junta = y % 4 === 3 || (x + (Math.floor(y / 4) % 2) * 4) % 8 === 7;
    if (junta) return '#8a867e';
    return (x * 7 + y * 13) % 11 === 0 ? '#c4c0b8' : '#dcd8d0';
  });
  drawTile(ctx, TILE_INDEX.TELHA_AZUL, (x, y) => {
    if (y % 4 === 3) return '#172554';
    if ((x + Math.floor(y / 4) * 2) % 4 === 3) return '#1e40af';
    return (x + y) % 7 === 0 ? '#2563eb' : '#1e3a8a';
  });
  drawTile(ctx, TILE_INDEX.BANDEIRA_BRASIL, (x, y) => {
    if (x === 0 || x === 15 || y === 0 || y === 15) return '#a16207';
    const dx = Math.abs(x - 7.5), dy = Math.abs(y - 7.5);
    if (dx / 6 + dy / 4.5 < 1) {
      if (Math.hypot(x - 7.5, y - 7.5) < 2.2) return '#1d4ed8';
      return '#facc15';
    }
    return '#16a34a';
  });
  drawTile(ctx, TILE_INDEX.TAPETE_VERMELHO, (x, y) => {
    if (x < 2 || x > 13) return '#facc15';
    if (x === 2 || x === 13) return '#7f1d1d';
    return (x * 3 + y * 5) % 9 === 0 ? '#991b1b' : '#b91c1c';
  });
  drawTile(ctx, TILE_INDEX.TRONO_REI, (x, y) => {
    if (y < 3) return '#facc15';
    if (x < 3 || x > 12) return '#ca8a04';
    if (Math.hypot(x - 7.5, y - 8) < 2.4) return '#facc15';
    return '#b91c1c';
  });
  drawTile(ctx, TILE_INDEX.TOCHA_LADO, (x, y) => {
    if (y <= 3) {
      const r = noiseByte(x, y, 349);
      return r > 0.55 ? '#ff7a00' : r > 0.3 ? '#7c2d12' : '#292524';
    }
    if (y === 4) return noiseByte(x, y, 350) > 0.5 ? '#b45309' : '#78350f';
    const r = noiseByte(Math.floor(x / 2), Math.floor(y / 2), 351);
    if (x <= 2) return '#5c381b';
    if (x >= 13) return '#6b4423';
    return r > 0.7 ? '#a97c50' : r < 0.25 ? '#7c4d29' : '#8a5a2b';
  });
  // Tocha (topo/chama): nucleo amarelo quente com borda laranja.
  drawTile(ctx, TILE_INDEX.TOCHA_TOPO, (x, y) => {
    const d = Math.hypot(x - 7.5, y - 7.5);
    if (d < 3.2) return noiseByte(x, y, 352) > 0.4 ? '#fff8c9' : '#ffe14d';
    if (d < 5.6) return noiseByte(x, y, 353) > 0.5 ? '#ffb020' : '#ff7a00';
    if (d < 7.4) return '#ea580c';
    return '#7c2d12';
  });
  drawTile(ctx, TILE_INDEX.TOCHA_CHAMA, (x, y) => {
    const d = Math.hypot(x - 7.5, y - 8.5);
    if (d < 2.6) return '#fff8c9';
    if (d < 4.8) return noiseByte(x, y, 354) > 0.45 ? '#ffe14d' : '#ffb020';
    if (d < 7) return noiseByte(x, y, 355) > 0.5 ? '#ff8a1e' : '#ff6a00';
    return '#c2410c';
  });

  // Vitrola de forro (lado): caixa de madeira encorpada com corneta
  // dourada grande no meio, botoes e pezinhos.
  drawTile(ctx, TILE_INDEX.VITROLA_LADO, (x, y) => {
    if (y >= 14) return x < 3 || x > 12 ? '#451a03' : '#5c381b';
    if (x === 0 || x === 15 || y === 0) return '#5c381b';
    if (y === 13) return '#78350f';
    const d = Math.hypot(x - 7.5, y - 6.5);
    if (d < 1.6) return '#451a03';
    if (d < 3.2) return '#b45309';
    if (d < 4.6) return (x + y) % 2 === 0 ? '#f59e0b' : '#d97706';
    if (d < 5.4) return '#92400e';
    if (y >= 11 && (x === 3 || x === 12)) return '#facc15';
    const r = noiseByte(Math.floor(x / 2), y, 410);
    return r > 0.72 ? '#a97c50' : r < 0.22 ? '#7c4d29' : '#92400e';
  });
  // Vitrola de forro (topo): prato preto com disco e rotulo verde,
  // braco com agulha no canto.
  drawTile(ctx, TILE_INDEX.VITROLA_TOPO, (x, y) => {
    if (x === 0 || x === 15 || y === 0 || y === 15) return '#5c381b';
    const d = Math.hypot(x - 6.5, y - 7.5);
    if (d < 1.4) return '#f8fafc';
    if (d < 2.8) return '#16a34a';
    if (d < 6.2) return Math.floor(d * 2) % 2 === 0 ? '#1c1917' : '#292524';
    if (d < 6.9) return '#44403c';
    if (x >= 12 && y <= 3) return '#facc15';
    if (x + y >= 16 && x >= 10 && y <= 6) return '#a8a29e';
    const r = noiseByte(Math.floor(x / 2), Math.floor(y / 2), 411);
    return r > 0.7 ? '#a97c50' : '#8a5a2b';
  });

  // Funil de ferro (lado): chapa cinza com rebite nos cantos e
  // faixa escura embaixo, igual ao hopper do Minecraft.
  drawTile(ctx, TILE_INDEX.FUNIL_LADO, (x, y) => {
    if (y >= 13) return '#374151';
    if (x === 0 || x === 15 || y === 0) return '#4b5563';
    if ((x === 2 || x === 13) && (y === 2 || y === 10)) return '#d1d5db';
    if (y === 11) return '#4b5563';
    const r = noiseByte(x, y, 420);
    return r > 0.75 ? '#9ca3af' : r < 0.2 ? '#5b6470' : '#6b7280';
  });
  // Funil (topo): boca quadrada escura no meio com borda de ferro.
  drawTile(ctx, TILE_INDEX.FUNIL_TOPO, (x, y) => {
    const borda = Math.min(x, y, 15 - x, 15 - y);
    if (borda === 0) return '#4b5563';
    if (borda === 1) return '#9ca3af';
    if (borda === 2) return '#5b6470';
    return noiseByte(x, y, 421) > 0.5 ? '#111827' : '#1f2937';
  });

  // La: cachinhos macios (ruido em blocos 2x2) na cor de cada la.
  const coresLa: [number, string, string][] = [
    [TILE_INDEX.LA_BRANCA, '#f8fafc', '#cbd5e1'],
    [TILE_INDEX.LA_PRETA, '#27272a', '#52525b'],
    [TILE_INDEX.LA_MARROM, '#8a5a2b', '#5c381b'],
    [TILE_INDEX.LA_CINZA, '#9ca3af', '#6b7280'],
    [TILE_INDEX.LA_ROSA, '#f9a8d4', '#ec4899'],
    [TILE_INDEX.LA_DOURADA, '#facc15', '#b45309'],
  ];
  for (const [tile, clara, escura] of coresLa) {
    drawTile(ctx, tile, (x, y) => {
      const r = noiseByte(Math.floor(x / 2), Math.floor(y / 2), 430 + tile);
      return r > 0.55 ? clara : escura;
    });
  }

  // Purificador de Água (addon Oceano): destilador de pedra com tanque
  // de vidro azul, caninho e foguinho embaixo.
  drawTile(ctx, TILE_INDEX.PURIFICADOR_LADO, (x, y) => {
    if (y >= 13) return (x + y) % 3 === 0 ? '#f97316' : '#7c2d12'; // fogo
    if (y >= 11) return '#57534e'; // base de pedra
    if (x >= 4 && x <= 11 && y >= 3 && y <= 9) {
      if (x === 4 || x === 11 || y === 3) return '#e0f2fe'; // vidro
      return y >= 6 ? '#0284c7' : '#bae6fd'; // água dentro
    }
    if (x === 12 && y >= 2 && y <= 6) return '#94a3b8'; // caninho
    const r = noiseByte(x, y, 601);
    return r > 0.6 ? '#78716c' : '#57534e';
  });
  drawTile(ctx, TILE_INDEX.PURIFICADOR_TOPO, (x, y) => {
    const d = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5));
    if (d < 2.5) return '#38bdf8';
    if (d < 4) return '#e0f2fe';
    const r = noiseByte(x, y, 602);
    return r > 0.6 ? '#78716c' : '#57534e';
  });

  // Pacote de textura Oceano Tropical: redesenha os MESMOS tiles com
  // paleta de praia (água turquesa, areia clarinha, madeira de jangada
  // mais clara) — UV/mesher não mudam, jogo continua claro e natural.
  if (oceano) {
    drawTile(ctx, TILE_INDEX.WATER, (x, y) => {
      const bx = Math.floor(x / 2) * 2;
      const by = Math.floor(y / 2) * 2;
      const mancha = noiseByte(Math.floor(bx / 4), Math.floor(by / 4), 19);
      const onda = Math.sin((x / 16) * Math.PI * 2 + mancha * 3.2) * 1.1;
      const faixa = ((y + onda) % 8 + 8) % 8;
      const quebra = noiseByte(bx, by, 41);
      if (faixa < 1 && quebra > 0.62) return '#c8f7fb';
      if (faixa < 2 && quebra > 0.45) return '#6fe0ee';
      if (mancha > 0.72) return '#17c2d8';
      if (mancha < 0.28) return '#0a9db8';
      return '#0fb5cf';
    });
    drawTile(ctx, TILE_INDEX.SAND, (x, y) => {
      const r = noiseByte(x, y, 603);
      if (r > 0.92) return '#ffffff';
      if (r < 0.1) return '#fde68a';
      return r > 0.5 ? '#fef3c7' : '#fdeec9';
    });
    drawTile(ctx, TILE_INDEX.WOOD_PLANKS, (x, y) => {
      if (y % 4 === 3) return '#a16207';
      const r = noiseByte(x, Math.floor(y / 2), 604);
      if (r > 0.86) return '#fde68a';
      if (r < 0.16) return '#d9b87c';
      return '#e7c98a';
    });
  }

  const atlasTexture = new THREE.CanvasTexture(canvas);
  atlasTexture.colorSpace = THREE.SRGBColorSpace;
  atlasTexture.magFilter = THREE.NearestFilter;
  atlasTexture.minFilter = THREE.NearestMipmapLinearFilter;
  atlasTexture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  atlasTexture.needsUpdate = true;

  // Render leve: material do mundo e Lambert (difuso simples), nao o
  // PBR caro do MeshStandardMaterial — no Adreno 610 do Moto G9 o
  // fragmento PBR em tela cheia era o maior custo da renderizacao.
  // Visual: mesma textura/cor natural, sem brilho especular de plastico.
  const opaqueMaterial = new THREE.MeshLambertMaterial({
    map: atlasTexture,
    // Recorta os pixels transparentes das plantas cruzadas e do portão.
    alphaTest: 0.5,
    vertexColors: true,
  });
  // Repeticao de tile do greedy meshing (ver injetarRepeticaoTile).
  // As causticas do fundo (aguaSol.ts) compoem por cima deste patch,
  // sem apagar ele.
  opaqueMaterial.onBeforeCompile = (shader) => injetarRepeticaoTile(shader);
  opaqueMaterial.customProgramCacheKey = () => 'tile-greedy-21-12';
  const opaqueDepthMaterial = new THREE.MeshDepthMaterial({
    depthPacking: THREE.RGBADepthPacking,
    map: atlasTexture,
    alphaTest: 0.5,
  });
  opaqueDepthMaterial.onBeforeCompile = (shader) => injetarRepeticaoTile(shader);
  opaqueDepthMaterial.customProgramCacheKey = () => 'tile-greedy-depth-21-12';

  // Agua e lava ANIMADAS estilo Minecraft (15/12, pedido do Gilberto:
  // procurar textura no GitHub e botar no jogo + lava tambem).
  // Fonte: Minetest Game (luanti-org/minetest_game), midias CC BY-SA
  // 3.0 — agua de RealBadAngel, lava de BlockMen. Credito completo em
  // THIRD_PARTY_LICENSES.md e em aguaLavaTexturas.ts. Oceano Tropical
  // recolore a mesma agua pra turquesa claro. Animacao por quadros
  // 16x16 igual Minecraft, sem emenda e leve pro Moto G9.
  const aguaAnimada = criarAguaAnimada(oceano);
  const aguaEscorrendoAnimada = criarAguaEscorrendoAnimada(oceano);
  const lavaAnimada = criarLavaAnimada();
  const waterTexture = aguaAnimada.texture;
  waterTexture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  const lavaTexture = lavaAnimada.texture;
  lavaTexture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());

  // Superficie clara e transparente igual Minecraft (16/12): por
  // cima da pra ver fundo de areia, coral e peixe atraves dela.
  const waterMaterial = new THREE.MeshLambertMaterial({
    map: waterTexture,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  // Agua caindo/escorrendo (cachoeira, buraco): textura animada
  // propria de agua escorrendo, igual Minecraft — nada de azul liso
  // quebrado.
  const waterFlowMaterial = new THREE.MeshLambertMaterial({
    map: aguaEscorrendoAnimada.texture,
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  // Lava brilha sozinha (emissive com a própria textura): o mar de
  // lava, o lago do vulcão e os rios ficam laranja vivo mesmo no
  // escuro da caverna, igual ao Minecraft.
  const lavaMaterial = new THREE.MeshLambertMaterial({
    map: lavaTexture,
    emissive: 0xffffff,
    emissiveMap: lavaTexture,
    emissiveIntensity: 0.34,
    side: THREE.DoubleSide,
  });

  const glassMaterial = new THREE.MeshLambertMaterial({
    color: 0xbae6fd,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
  });

  return {
    atlasTexture,
    opaqueMaterial,
    opaqueDepthMaterial,
    waterMaterial,
    waterFlowMaterial,
    waterTexture,
    lavaMaterial,
    lavaTexture,
    animarAguaLava: (elapsed: number, velocidade: number) => {
      aguaAnimada.animar(elapsed, velocidade);
      aguaEscorrendoAnimada.animar(elapsed, velocidade);
      lavaAnimada.animar(elapsed, velocidade);
    },
    glassMaterial,
  };
}
