export const BLOCK_IDS = {
  AIR: 0,
  GRASS: 1,
  DIRT: 2,
  STONE: 3,
  SAND: 4,
  WATER: 5,
  LOG_PAU_BRASIL: 6,
  LEAVES_GREEN: 7,
  LEAVES_IPE_YELLOW: 8,
  LEAVES_IPE_PURPLE: 9,
  LOG_PALM: 10,
  CLAY_TILE: 11,
  BRICK_BAIANO: 12,
  CALCADA: 13,
  ASPHALT: 14,
  WOOD_PLANKS: 15,
  GLASS: 16,
  GOLD_EMERALD: 17,
  LANTERN: 18,
  CHALK_TURF: 19,
  COAL_ORE: 20,
  IRON_ORE: 21,
  GOLD_ORE: 22,
  DIAMOND_ORE: 23,
  EMERALD_ORE: 24,
  TOPAZ_ORE: 27,
  PORTAL_TO_OVERWORLD: 28,
  PORTAL_TO_TESOURO: 29,
  PORTAL_TO_SOMBRIA: 30,
  ALTAR_TESOURO: 31,
  AMETISTA_ORE: 32,
  TURMALINA_ORE: 33,
  AGUA_MARINHA_ORE: 34,
  MATA_CRISTAL_ORE: 51,
  ALTAR_MATA: 52,
  SNOW_PEAK: 25,
  FURNACE: 26,
  BED: 40,
  CHEST: 41,
  BOOKSHELF: 42,
  ENCHANT_TABLE: 43,
  CROP_MILHO: 44,
  CROP_MANDIOCA: 45,
  CROP_FEIJAO: 46,
  CROP_CAFE: 47,
  CROP_CANA: 48,
} as const;

export type BlockId = (typeof BLOCK_IDS)[keyof typeof BLOCK_IDS];

export const ITEM_IDS = {
  STICK: 100,
  WOOD_PICKAXE: 101,
  STONE_PICKAXE: 102,
  GOLD_PICKAXE: 103,
  WOOD_AXE: 104,
  WOOD_SHOVEL: 105,
  WOOD_SWORD: 106,
  STONE_SWORD: 107,
  SHIELD: 108,
  HELMET_EXPLORER: 109,
  BOOTS_TURBO: 110,
  // Minérios e drops de cavernas / mobs
  COAL: 111,
  IRON_INGOT: 112,
  GOLD_INGOT: 113,
  DIAMOND: 114,
  EMERALD: 115,
  BONE: 116,
  STRING: 117,
  // Ferramentas & Armas avançadas
  IRON_PICKAXE: 118,
  DIAMOND_PICKAXE: 119,
  IRON_SWORD: 120,
  DIAMOND_SWORD: 121,
  IRON_SHIELD: 122,
  DIAMOND_SHIELD: 123,
  // Armaduras 3D completas
  IRON_HELMET: 124,
  IRON_CHESTPLATE: 125,
  IRON_BOOTS: 126,
  GOLD_HELMET: 127,
  GOLD_CHESTPLATE: 128,
  DIAMOND_HELMET: 129,
  DIAMOND_CHESTPLATE: 130,
  DIAMOND_BOOTS: 131,
  WOOD_CHESTPLATE: 132,
  // Tesouros de Navios Naufragados & Comidas
  GOLD_COIN: 133,
  RAW_FISH: 134,
  COOKED_FISH: 135,
  RAW_MEAT: 136,
  COOKED_MEAT: 137,
  PAO_DE_QUEIJO: 138,
  COCO_VERDE: 139,
  // Equipamento completo (capacete + peitoral + botas + escudo)
  ARMOR_SET_DIAMOND: 140,
  DIAMOND_LEGGINGS: 141,
  TOPAZ: 142,
  FOGO_FATUO: 143,
  PEGADA_INVERTIDA: 200,
  CRISTAL_MATA: 201,
  AMETISTA: 144,
  TURMALINA: 145,
  AGUA_MARINHA: 146,
} as const;

export type ItemKind =
  | 'block'
  | 'material'
  | 'pickaxe'
  | 'axe'
  | 'shovel'
  | 'sword'
  | 'shield'
  | 'armor'
  | 'food';
export type ArmorSlotType = 'helmet' | 'chestplate' | 'leggings' | 'boots';
export type EquipmentTier = 'wood' | 'stone' | 'iron' | 'gold' | 'diamond' | 'emerald' | 'explorer';
export type GameMode = 'survival' | 'creative';

export interface ItemDef {
  id: number;
  name: string;
  kind: ItemKind;
  tier: number;
  materialTier?: EquipmentTier;
  armorSlot?: ArmorSlotType;
  defense?: number;
  armorSet?: { helmet: number; chestplate: number; leggings: number; boots: number; shield: number };
  damage?: number;
  hungerRestore?: number;
  saturationRestore?: number;
  miningSpeed: number;
  placeable: boolean;
  previewColor: string;
  accentColor: string;
}

export const ITEM_DEFS: Record<number, ItemDef> = {
  [ITEM_IDS.STICK]: {
    id: ITEM_IDS.STICK,
    name: 'Graveto',
    kind: 'material',
    tier: 0,
    materialTier: 'wood',
    miningSpeed: 1,
    placeable: false,
    previewColor: '#8d5b32',
    accentColor: '#5c381b',
  },
  [ITEM_IDS.GOLD_COIN]: {
    id: ITEM_IDS.GOLD_COIN,
    name: 'Moeda de Ouro',
    kind: 'material',
    tier: 0,
    materialTier: 'gold',
    miningSpeed: 1,
    placeable: false,
    previewColor: '#facc15',
    accentColor: '#b45309',
  },
  [ITEM_IDS.COAL]: {
    id: ITEM_IDS.COAL,
    name: 'Carvão Mineral',
    kind: 'material',
    tier: 0,
    miningSpeed: 1,
    placeable: false,
    previewColor: '#27272a',
    accentColor: '#52525b',
  },
  [ITEM_IDS.IRON_INGOT]: {
    id: ITEM_IDS.IRON_INGOT,
    name: 'Barra de Ferro',
    kind: 'material',
    tier: 0,
    materialTier: 'iron',
    miningSpeed: 1,
    placeable: false,
    previewColor: '#cbd5e1',
    accentColor: '#64748b',
  },
  [ITEM_IDS.GOLD_INGOT]: {
    id: ITEM_IDS.GOLD_INGOT,
    name: 'Barra de Ouro',
    kind: 'material',
    tier: 0,
    materialTier: 'gold',
    miningSpeed: 1,
    placeable: false,
    previewColor: '#facc15',
    accentColor: '#ca8a04',
  },
  [ITEM_IDS.DIAMOND]: {
    id: ITEM_IDS.DIAMOND,
    name: 'Diamante Azul',
    kind: 'material',
    tier: 0,
    materialTier: 'diamond',
    miningSpeed: 1,
    placeable: false,
    previewColor: '#38bdf8',
    accentColor: '#0284c7',
  },
  [ITEM_IDS.AMETISTA]: {
    id: ITEM_IDS.AMETISTA,
    name: 'Ametista Bruta',
    kind: 'material',
    tier: 0,
    materialTier: 'diamond',
    miningSpeed: 1,
    placeable: false,
    previewColor: '#a855f7',
    accentColor: '#581c87',
  },
  [ITEM_IDS.TURMALINA]: {
    id: ITEM_IDS.TURMALINA,
    name: 'Turmalina Bruta',
    kind: 'material',
    tier: 0,
    materialTier: 'diamond',
    miningSpeed: 1,
    placeable: false,
    previewColor: '#f472b6',
    accentColor: '#0f172a',
  },
  [ITEM_IDS.AGUA_MARINHA]: {
    id: ITEM_IDS.AGUA_MARINHA,
    name: 'Água-marinha Bruta',
    kind: 'material',
    tier: 0,
    materialTier: 'diamond',
    miningSpeed: 1,
    placeable: false,
    previewColor: '#7dd3fc',
    accentColor: '#0c4a6e',
  },
  [ITEM_IDS.FOGO_FATUO]: {
    id: ITEM_IDS.FOGO_FATUO,
    name: 'Fogo Fátuo',
    kind: 'material',
    tier: 0,
    materialTier: 'diamond',
    miningSpeed: 1,
    placeable: false,
    previewColor: '#fb923c',
    accentColor: '#7c2d12',
  },
  [ITEM_IDS.PEGADA_INVERTIDA]: {
    id: ITEM_IDS.PEGADA_INVERTIDA,
    name: 'Pegada Invertida',
    kind: 'material',
    tier: 0,
    materialTier: 'diamond',
    miningSpeed: 1,
    placeable: false,
    previewColor: '#16a34a',
    accentColor: '#14532d',
  },
  [ITEM_IDS.CRISTAL_MATA]: {
    id: ITEM_IDS.CRISTAL_MATA,
    name: 'Cristal da Mata',
    kind: 'material',
    tier: 0,
    materialTier: 'diamond',
    miningSpeed: 1,
    placeable: false,
    previewColor: '#22d3ee',
    accentColor: '#155e75',
  },
  [ITEM_IDS.TOPAZ]: {
    id: ITEM_IDS.TOPAZ,
    name: 'Topázio Bruto',
    kind: 'material',
    tier: 0,
    materialTier: 'emerald',
    miningSpeed: 1,
    placeable: false,
    previewColor: '#f59e0b',
    accentColor: '#b45309',
  },
  [ITEM_IDS.EMERALD]: {
    id: ITEM_IDS.EMERALD,
    name: 'Esmeralda Pura',
    kind: 'material',
    tier: 0,
    materialTier: 'emerald',
    miningSpeed: 1,
    placeable: false,
    previewColor: '#10b981',
    accentColor: '#047857',
  },
  [ITEM_IDS.BONE]: {
    id: ITEM_IDS.BONE,
    name: 'Osso',
    kind: 'material',
    tier: 0,
    miningSpeed: 1,
    placeable: false,
    previewColor: '#f1f5f9',
    accentColor: '#cbd5e1',
  },
  [ITEM_IDS.STRING]: {
    id: ITEM_IDS.STRING,
    name: 'Fio de Teia',
    kind: 'material',
    tier: 0,
    miningSpeed: 1,
    placeable: false,
    previewColor: '#e2e8f0',
    accentColor: '#94a3b8',
  },

  // --- Picaretas ---
  [ITEM_IDS.WOOD_PICKAXE]: {
    id: ITEM_IDS.WOOD_PICKAXE,
    name: 'Picareta de Madeira',
    kind: 'pickaxe',
    tier: 1,
    materialTier: 'wood',
    damage: 3,
    miningSpeed: 3.0,
    placeable: false,
    previewColor: '#b47b44',
    accentColor: '#6d4420',
  },
  [ITEM_IDS.STONE_PICKAXE]: {
    id: ITEM_IDS.STONE_PICKAXE,
    name: 'Picareta de Pedra',
    kind: 'pickaxe',
    tier: 2,
    materialTier: 'stone',
    damage: 4,
    miningSpeed: 5.2,
    placeable: false,
    previewColor: '#94a3b8',
    accentColor: '#6d4420',
  },
  [ITEM_IDS.IRON_PICKAXE]: {
    id: ITEM_IDS.IRON_PICKAXE,
    name: 'Picareta de Ferro',
    kind: 'pickaxe',
    tier: 3,
    materialTier: 'iron',
    damage: 5,
    miningSpeed: 7.4,
    placeable: false,
    previewColor: '#e2e8f0',
    accentColor: '#64748b',
  },
  [ITEM_IDS.GOLD_PICKAXE]: {
    id: ITEM_IDS.GOLD_PICKAXE,
    name: 'Picareta Ouro & Esmeralda',
    kind: 'pickaxe',
    tier: 3,
    materialTier: 'gold',
    damage: 5,
    miningSpeed: 9.2,
    placeable: false,
    previewColor: '#facc15',
    accentColor: '#10b981',
  },
  [ITEM_IDS.DIAMOND_PICKAXE]: {
    id: ITEM_IDS.DIAMOND_PICKAXE,
    name: 'Picareta de Diamante',
    kind: 'pickaxe',
    tier: 4,
    materialTier: 'diamond',
    damage: 6,
    miningSpeed: 11.5,
    placeable: false,
    previewColor: '#38bdf8',
    accentColor: '#0284c7',
  },

  // --- Machados e Pás ---
  [ITEM_IDS.WOOD_AXE]: {
    id: ITEM_IDS.WOOD_AXE,
    name: 'Machado de Madeira',
    kind: 'axe',
    tier: 1,
    materialTier: 'wood',
    damage: 4,
    miningSpeed: 3.4,
    placeable: false,
    previewColor: '#a4693a',
    accentColor: '#5c381b',
  },
  [ITEM_IDS.WOOD_SHOVEL]: {
    id: ITEM_IDS.WOOD_SHOVEL,
    name: 'Pá de Madeira',
    kind: 'shovel',
    tier: 1,
    materialTier: 'wood',
    damage: 2,
    miningSpeed: 3.6,
    placeable: false,
    previewColor: '#c0844d',
    accentColor: '#6d4420',
  },

  // --- Espadas ---
  [ITEM_IDS.WOOD_SWORD]: {
    id: ITEM_IDS.WOOD_SWORD,
    name: 'Espada de Madeira',
    kind: 'sword',
    tier: 1,
    materialTier: 'wood',
    damage: 5,
    miningSpeed: 1.4,
    placeable: false,
    previewColor: '#b47b44',
    accentColor: '#78350f',
  },
  [ITEM_IDS.STONE_SWORD]: {
    id: ITEM_IDS.STONE_SWORD,
    name: 'Espada de Pedra',
    kind: 'sword',
    tier: 2,
    materialTier: 'stone',
    damage: 7,
    miningSpeed: 1.6,
    placeable: false,
    previewColor: '#94a3b8',
    accentColor: '#475569',
  },
  [ITEM_IDS.IRON_SWORD]: {
    id: ITEM_IDS.IRON_SWORD,
    name: 'Espada de Ferro',
    kind: 'sword',
    tier: 3,
    materialTier: 'iron',
    damage: 10,
    miningSpeed: 1.8,
    placeable: false,
    previewColor: '#e2e8f0',
    accentColor: '#475569',
  },
  [ITEM_IDS.DIAMOND_SWORD]: {
    id: ITEM_IDS.DIAMOND_SWORD,
    name: 'Espada de Diamante',
    kind: 'sword',
    tier: 4,
    materialTier: 'diamond',
    damage: 15,
    miningSpeed: 2.0,
    placeable: false,
    previewColor: '#38bdf8',
    accentColor: '#0369a1',
  },

  // --- Escudos (Mão Esquerda) ---
  [ITEM_IDS.SHIELD]: {
    id: ITEM_IDS.SHIELD,
    name: 'Escudo Colonial',
    kind: 'shield',
    tier: 1,
    materialTier: 'wood',
    defense: 3,
    miningSpeed: 1,
    placeable: false,
    previewColor: '#16a34a',
    accentColor: '#eab308',
  },
  [ITEM_IDS.IRON_SHIELD]: {
    id: ITEM_IDS.IRON_SHIELD,
    name: 'Escudo de Ferro',
    kind: 'shield',
    tier: 3,
    materialTier: 'iron',
    defense: 5,
    miningSpeed: 1,
    placeable: false,
    previewColor: '#cbd5e1',
    accentColor: '#475569',
  },
  [ITEM_IDS.DIAMOND_SHIELD]: {
    id: ITEM_IDS.DIAMOND_SHIELD,
    name: 'Escudo de Diamante',
    kind: 'shield',
    tier: 4,
    materialTier: 'diamond',
    defense: 8,
    miningSpeed: 1,
    placeable: false,
    previewColor: '#38bdf8',
    accentColor: '#10b981',
  },

  // --- Armaduras 3D (Capacete, Peitoral, Botas) ---
  [ITEM_IDS.HELMET_EXPLORER]: {
    id: ITEM_IDS.HELMET_EXPLORER,
    name: 'Capacete Explorador',
    kind: 'armor',
    tier: 1,
    materialTier: 'explorer',
    armorSlot: 'helmet',
    defense: 2,
    miningSpeed: 1,
    placeable: false,
    previewColor: '#eab308',
    accentColor: '#0284c7',
  },
  [ITEM_IDS.WOOD_CHESTPLATE]: {
    id: ITEM_IDS.WOOD_CHESTPLATE,
    name: 'Peitoral Reforçado',
    kind: 'armor',
    tier: 1,
    materialTier: 'wood',
    armorSlot: 'chestplate',
    defense: 3,
    miningSpeed: 1,
    placeable: false,
    previewColor: '#925b33',
    accentColor: '#5c381b',
  },
  [ITEM_IDS.BOOTS_TURBO]: {
    id: ITEM_IDS.BOOTS_TURBO,
    name: 'Botas do Explorador',
    kind: 'armor',
    tier: 1,
    materialTier: 'explorer',
    armorSlot: 'boots',
    defense: 2,
    miningSpeed: 1,
    placeable: false,
    previewColor: '#10b981',
    accentColor: '#facc15',
  },
  [ITEM_IDS.IRON_HELMET]: {
    id: ITEM_IDS.IRON_HELMET,
    name: 'Elmo de Ferro',
    kind: 'armor',
    tier: 3,
    materialTier: 'iron',
    armorSlot: 'helmet',
    defense: 3,
    miningSpeed: 1,
    placeable: false,
    previewColor: '#e2e8f0',
    accentColor: '#64748b',
  },
  [ITEM_IDS.IRON_CHESTPLATE]: {
    id: ITEM_IDS.IRON_CHESTPLATE,
    name: 'Peitoral de Ferro',
    kind: 'armor',
    tier: 3,
    materialTier: 'iron',
    armorSlot: 'chestplate',
    defense: 5,
    miningSpeed: 1,
    placeable: false,
    previewColor: '#cbd5e1',
    accentColor: '#475569',
  },
  [ITEM_IDS.IRON_BOOTS]: {
    id: ITEM_IDS.IRON_BOOTS,
    name: 'Botas de Ferro',
    kind: 'armor',
    tier: 3,
    materialTier: 'iron',
    armorSlot: 'boots',
    defense: 3,
    miningSpeed: 1,
    placeable: false,
    previewColor: '#cbd5e1',
    accentColor: '#334155',
  },
  [ITEM_IDS.GOLD_HELMET]: {
    id: ITEM_IDS.GOLD_HELMET,
    name: 'Elmo de Ouro',
    kind: 'armor',
    tier: 3,
    materialTier: 'gold',
    armorSlot: 'helmet',
    defense: 3,
    miningSpeed: 1,
    placeable: false,
    previewColor: '#facc15',
    accentColor: '#ca8a04',
  },
  [ITEM_IDS.GOLD_CHESTPLATE]: {
    id: ITEM_IDS.GOLD_CHESTPLATE,
    name: 'Peitoral de Ouro',
    kind: 'armor',
    tier: 3,
    materialTier: 'gold',
    armorSlot: 'chestplate',
    defense: 5,
    miningSpeed: 1,
    placeable: false,
    previewColor: '#eab308',
    accentColor: '#15803d',
  },
  [ITEM_IDS.DIAMOND_HELMET]: {
    id: ITEM_IDS.DIAMOND_HELMET,
    name: 'Elmo de Diamante',
    kind: 'armor',
    tier: 4,
    materialTier: 'diamond',
    armorSlot: 'helmet',
    defense: 4,
    miningSpeed: 1,
    placeable: false,
    previewColor: '#38bdf8',
    accentColor: '#0284c7',
  },
  [ITEM_IDS.DIAMOND_CHESTPLATE]: {
    id: ITEM_IDS.DIAMOND_CHESTPLATE,
    name: 'Peitoral de Diamante',
    kind: 'armor',
    tier: 4,
    materialTier: 'diamond',
    armorSlot: 'chestplate',
    defense: 7,
    miningSpeed: 1,
    placeable: false,
    previewColor: '#38bdf8',
    accentColor: '#0369a1',
  },
  [ITEM_IDS.DIAMOND_BOOTS]: {
    id: ITEM_IDS.DIAMOND_BOOTS,
    name: 'Botas de Diamante',
    kind: 'armor',
    tier: 4,
    materialTier: 'diamond',
    armorSlot: 'boots',
    defense: 4,
    miningSpeed: 1,
    placeable: false,
    previewColor: '#38bdf8',
    accentColor: '#075985',
  },

  [ITEM_IDS.DIAMOND_LEGGINGS]: {
    id: ITEM_IDS.DIAMOND_LEGGINGS,
    name: 'Calça de Diamante',
    kind: 'armor',
    tier: 4,
    materialTier: 'diamond',
    armorSlot: 'leggings',
    defense: 6,
    miningSpeed: 1,
    placeable: false,
    previewColor: '#38bdf8',
    accentColor: '#075985',
  },
  [ITEM_IDS.ARMOR_SET_DIAMOND]: {
    id: ITEM_IDS.ARMOR_SET_DIAMOND,
    name: 'Armadura Completa de Diamante',
    kind: 'armor',
    tier: 4,
    materialTier: 'diamond',
    defense: 29,
    armorSet: {
      helmet: ITEM_IDS.DIAMOND_HELMET,
      chestplate: ITEM_IDS.DIAMOND_CHESTPLATE,
      leggings: ITEM_IDS.DIAMOND_LEGGINGS,
      boots: ITEM_IDS.DIAMOND_BOOTS,
      shield: ITEM_IDS.DIAMOND_SHIELD,
    },
    miningSpeed: 1,
    placeable: false,
    previewColor: '#38bdf8',
    accentColor: '#075985',
  },

  // --- Comidas & Assados (Sobrevivência / Fornalha) ---
  [ITEM_IDS.RAW_FISH]: {
    id: ITEM_IDS.RAW_FISH,
    name: 'Peixe Cru',
    kind: 'food',
    tier: 0,
    hungerRestore: 2,
    saturationRestore: 1.2,
    miningSpeed: 1,
    placeable: false,
    previewColor: '#60a5fa',
    accentColor: '#1e3a8a',
  },
  [ITEM_IDS.COOKED_FISH]: {
    id: ITEM_IDS.COOKED_FISH,
    name: 'Peixe Assado',
    kind: 'food',
    tier: 0,
    hungerRestore: 6,
    saturationRestore: 7.2,
    miningSpeed: 1,
    placeable: false,
    previewColor: '#d97706',
    accentColor: '#78350f',
  },
  [ITEM_IDS.RAW_MEAT]: {
    id: ITEM_IDS.RAW_MEAT,
    name: 'Carne Crua',
    kind: 'food',
    tier: 0,
    hungerRestore: 3,
    saturationRestore: 1.8,
    miningSpeed: 1,
    placeable: false,
    previewColor: '#ef4444',
    accentColor: '#991b1b',
  },
  [ITEM_IDS.COOKED_MEAT]: {
    id: ITEM_IDS.COOKED_MEAT,
    name: 'Churrasco Assado',
    kind: 'food',
    tier: 0,
    hungerRestore: 8,
    saturationRestore: 9.6,
    miningSpeed: 1,
    placeable: false,
    previewColor: '#92400e',
    accentColor: '#451a03',
  },
  [ITEM_IDS.PAO_DE_QUEIJO]: {
    id: ITEM_IDS.PAO_DE_QUEIJO,
    name: 'Pão de Queijo',
    kind: 'food',
    tier: 0,
    hungerRestore: 5,
    saturationRestore: 6.0,
    miningSpeed: 1,
    placeable: false,
    previewColor: '#fcd34d',
    accentColor: '#d97706',
  },
  [ITEM_IDS.COCO_VERDE]: {
    id: ITEM_IDS.COCO_VERDE,
    name: 'Coco Verde',
    kind: 'food',
    tier: 0,
    hungerRestore: 4,
    saturationRestore: 3.5,
    miningSpeed: 1,
    placeable: false,
    previewColor: '#22c55e',
    accentColor: '#14532d',
  },
};

export interface BlockMiningSpec {
  hardness: number;
  preferredTool: 'pickaxe' | 'axe' | 'shovel' | 'any';
  minPickaxeTier: number; // 0 = mão, 1 = Madeira+, 2 = Pedra+, 3 = Ferro+
  dropItemId?: number;
}

export const BLOCK_MINING: Record<number, BlockMiningSpec> = {
  [BLOCK_IDS.GRASS]: { hardness: 0.45, preferredTool: 'shovel', minPickaxeTier: 0 },
  [BLOCK_IDS.DIRT]: { hardness: 0.42, preferredTool: 'shovel', minPickaxeTier: 0 },
  [BLOCK_IDS.SAND]: { hardness: 0.38, preferredTool: 'shovel', minPickaxeTier: 0 },
  [BLOCK_IDS.SNOW_PEAK]: { hardness: 0.35, preferredTool: 'shovel', minPickaxeTier: 0 },
  [BLOCK_IDS.CHALK_TURF]: { hardness: 0.45, preferredTool: 'shovel', minPickaxeTier: 0 },
  [BLOCK_IDS.LEAVES_GREEN]: { hardness: 0.22, preferredTool: 'any', minPickaxeTier: 0 },
  [BLOCK_IDS.LEAVES_IPE_YELLOW]: { hardness: 0.22, preferredTool: 'any', minPickaxeTier: 0 },
  [BLOCK_IDS.LEAVES_IPE_PURPLE]: { hardness: 0.22, preferredTool: 'any', minPickaxeTier: 0 },
  [BLOCK_IDS.GLASS]: { hardness: 0.28, preferredTool: 'any', minPickaxeTier: 0 },
  [BLOCK_IDS.LANTERN]: { hardness: 0.45, preferredTool: 'pickaxe', minPickaxeTier: 0 },
  [BLOCK_IDS.LOG_PAU_BRASIL]: { hardness: 1.05, preferredTool: 'axe', minPickaxeTier: 0 },
  [BLOCK_IDS.LOG_PALM]: { hardness: 0.95, preferredTool: 'axe', minPickaxeTier: 0 },
  [BLOCK_IDS.WOOD_PLANKS]: { hardness: 0.9, preferredTool: 'axe', minPickaxeTier: 0 },
  [BLOCK_IDS.BRICK_BAIANO]: { hardness: 1.55, preferredTool: 'pickaxe', minPickaxeTier: 1 },
  [BLOCK_IDS.CLAY_TILE]: { hardness: 1.35, preferredTool: 'pickaxe', minPickaxeTier: 1 },
  [BLOCK_IDS.STONE]: { hardness: 1.65, preferredTool: 'pickaxe', minPickaxeTier: 1 },
  [BLOCK_IDS.CALCADA]: { hardness: 1.6, preferredTool: 'pickaxe', minPickaxeTier: 1 },
  [BLOCK_IDS.ASPHALT]: { hardness: 1.8, preferredTool: 'pickaxe', minPickaxeTier: 1 },
  [BLOCK_IDS.COAL_ORE]: { hardness: 1.8, preferredTool: 'pickaxe', minPickaxeTier: 1, dropItemId: ITEM_IDS.COAL },
  [BLOCK_IDS.IRON_ORE]: { hardness: 2.1, preferredTool: 'pickaxe', minPickaxeTier: 1, dropItemId: ITEM_IDS.IRON_INGOT },
  [BLOCK_IDS.GOLD_ORE]: { hardness: 2.35, preferredTool: 'pickaxe', minPickaxeTier: 3, dropItemId: ITEM_IDS.GOLD_INGOT },
  [BLOCK_IDS.DIAMOND_ORE]: { hardness: 2.8, preferredTool: 'pickaxe', minPickaxeTier: 3, dropItemId: ITEM_IDS.DIAMOND },
  [BLOCK_IDS.EMERALD_ORE]: { hardness: 2.6, preferredTool: 'pickaxe', minPickaxeTier: 3, dropItemId: ITEM_IDS.EMERALD },
  [BLOCK_IDS.TOPAZ_ORE]: { hardness: 3.2, preferredTool: 'pickaxe', minPickaxeTier: 4, dropItemId: ITEM_IDS.TOPAZ },
  [BLOCK_IDS.AMETISTA_ORE]: { hardness: 3.0, preferredTool: 'pickaxe', minPickaxeTier: 4, dropItemId: ITEM_IDS.AMETISTA },
  [BLOCK_IDS.TURMALINA_ORE]: { hardness: 3.3, preferredTool: 'pickaxe', minPickaxeTier: 4, dropItemId: ITEM_IDS.TURMALINA },
  [BLOCK_IDS.AGUA_MARINHA_ORE]: { hardness: 3.4, preferredTool: 'pickaxe', minPickaxeTier: 4, dropItemId: ITEM_IDS.AGUA_MARINHA },
  [BLOCK_IDS.ALTAR_TESOURO]: { hardness: 2.2, preferredTool: 'pickaxe', minPickaxeTier: 1, dropItemId: ITEM_IDS.FOGO_FATUO },
  [BLOCK_IDS.MATA_CRISTAL_ORE]: { hardness: 3.0, preferredTool: 'pickaxe', minPickaxeTier: 2, dropItemId: ITEM_IDS.CRISTAL_MATA },
  [BLOCK_IDS.ALTAR_MATA]: { hardness: 2.5, preferredTool: 'pickaxe', minPickaxeTier: 1, dropItemId: ITEM_IDS.PEGADA_INVERTIDA },
  [BLOCK_IDS.GOLD_EMERALD]: { hardness: 2.3, preferredTool: 'pickaxe', minPickaxeTier: 1 },
  [BLOCK_IDS.FURNACE]: { hardness: 1.75, preferredTool: 'pickaxe', minPickaxeTier: 1 },
  [BLOCK_IDS.BED]: { hardness: 0.9, preferredTool: 'axe', minPickaxeTier: 0 },
  [BLOCK_IDS.CHEST]: { hardness: 1.2, preferredTool: 'axe', minPickaxeTier: 0 },
  [BLOCK_IDS.BOOKSHELF]: { hardness: 1.2, preferredTool: 'axe', minPickaxeTier: 0 },
  [BLOCK_IDS.ENCHANT_TABLE]: { hardness: 3.0, preferredTool: 'pickaxe', minPickaxeTier: 1 },
  [BLOCK_IDS.CROP_MILHO]: { hardness: 0.45, preferredTool: 'shovel', minPickaxeTier: 0 },
  [BLOCK_IDS.CROP_MANDIOCA]: { hardness: 0.45, preferredTool: 'shovel', minPickaxeTier: 0 },
  [BLOCK_IDS.CROP_FEIJAO]: { hardness: 0.45, preferredTool: 'shovel', minPickaxeTier: 0 },
  [BLOCK_IDS.CROP_CAFE]: { hardness: 0.45, preferredTool: 'shovel', minPickaxeTier: 0 },
  [BLOCK_IDS.CROP_CANA]: { hardness: 0.45, preferredTool: 'shovel', minPickaxeTier: 0 },
};

export function getItemInfo(id: number): ItemDef | null {
  if (!id) return null;
  if (ITEM_DEFS[id]) return ITEM_DEFS[id];
  const b = BLOCK_DEFS[id];
  if (!b) return null;
  return {
    id: b.id,
    name: b.name,
    kind: 'block',
    tier: 0,
    miningSpeed: 1,
    placeable: true,
    previewColor: b.previewColor,
    accentColor: b.accentColor,
  };
}

export interface BlockDef {
  id: BlockId;
  name: string;
  category: 'natural' | 'construcao' | 'especial' | 'minerio';
  transparent: boolean;
  solid: boolean;
  liquid?: boolean;
  emissive?: boolean;
  previewColor: string;
  accentColor: string;
}

export const BLOCK_DEFS: Record<number, BlockDef> = {
  [BLOCK_IDS.AIR]: {
    id: 0,
    name: 'Ar',
    category: 'natural',
    transparent: true,
    solid: false,
    previewColor: 'transparent',
    accentColor: 'transparent',
  },
  [BLOCK_IDS.GRASS]: {
    id: 1,
    name: 'Grama Tropical',
    category: 'natural',
    transparent: false,
    solid: true,
    previewColor: '#3b9c3f',
    accentColor: '#7b4f2c',
  },
  [BLOCK_IDS.DIRT]: {
    id: 2,
    name: 'Terra Roxa',
    category: 'natural',
    transparent: false,
    solid: true,
    previewColor: '#8d482b',
    accentColor: '#69341e',
  },
  [BLOCK_IDS.STONE]: {
    id: 3,
    name: 'Granito',
    category: 'natural',
    transparent: false,
    solid: true,
    previewColor: '#7d848b',
    accentColor: '#5c6268',
  },
  [BLOCK_IDS.SAND]: {
    id: 4,
    name: 'Areia da Praia',
    category: 'natural',
    transparent: false,
    solid: true,
    previewColor: '#e8d493',
    accentColor: '#cbb26b',
  },
  [BLOCK_IDS.WATER]: {
    id: 5,
    name: 'Água Cristalina',
    category: 'natural',
    transparent: true,
    solid: false,
    liquid: true,
    previewColor: '#1ca3cc',
    accentColor: '#0e7490',
  },
  [BLOCK_IDS.LOG_PAU_BRASIL]: {
    id: 6,
    name: 'Tronco Pau-Brasil',
    category: 'natural',
    transparent: false,
    solid: true,
    previewColor: '#5c3322',
    accentColor: '#9e4733',
  },
  [BLOCK_IDS.LEAVES_GREEN]: {
    id: 7,
    name: 'Folhagem Amazônica',
    category: 'natural',
    transparent: false,
    solid: true,
    previewColor: '#277935',
    accentColor: '#1a5624',
  },
  [BLOCK_IDS.LEAVES_IPE_YELLOW]: {
    id: 8,
    name: 'Flor de Ipê-Amarelo',
    category: 'natural',
    transparent: false,
    solid: true,
    previewColor: '#f6c314',
    accentColor: '#d99a06',
  },
  [BLOCK_IDS.LEAVES_IPE_PURPLE]: {
    id: 9,
    name: 'Flor de Ipê-Roxo',
    category: 'natural',
    transparent: false,
    solid: true,
    previewColor: '#b83ea6',
    accentColor: '#852478',
  },
  [BLOCK_IDS.LOG_PALM]: {
    id: 10,
    name: 'Tronco de Coqueiro',
    category: 'natural',
    transparent: false,
    solid: true,
    previewColor: '#8d6e4f',
    accentColor: '#5d4732',
  },
  [BLOCK_IDS.CLAY_TILE]: {
    id: 11,
    name: 'Telha Colonial',
    category: 'construcao',
    transparent: false,
    solid: true,
    previewColor: '#c95c34',
    accentColor: '#993d1c',
  },
  [BLOCK_IDS.BRICK_BAIANO]: {
    id: 12,
    name: 'Tijolo Baiano',
    category: 'construcao',
    transparent: false,
    solid: true,
    previewColor: '#b84b31',
    accentColor: '#d9cfc5',
  },
  [BLOCK_IDS.CALCADA]: {
    id: 13,
    name: 'Calçada Portuguesa',
    category: 'construcao',
    transparent: false,
    solid: true,
    previewColor: '#e2e5e9',
    accentColor: '#2c3138',
  },
  [BLOCK_IDS.ASPHALT]: {
    id: 14,
    name: 'Asfalto',
    category: 'construcao',
    transparent: false,
    solid: true,
    previewColor: '#2b2f36',
    accentColor: '#e5b822',
  },
  [BLOCK_IDS.WOOD_PLANKS]: {
    id: 15,
    name: 'Madeira de Lei',
    category: 'construcao',
    transparent: false,
    solid: true,
    previewColor: '#a4693a',
    accentColor: '#764721',
  },
  [BLOCK_IDS.GLASS]: {
    id: 16,
    name: 'Vidro Temperado',
    category: 'construcao',
    transparent: true,
    solid: true,
    previewColor: '#9ee0f5',
    accentColor: '#ffffff',
  },
  [BLOCK_IDS.GOLD_EMERALD]: {
    id: 17,
    name: 'Bloco Ouro & Esmeralda',
    category: 'especial',
    transparent: false,
    solid: true,
    previewColor: '#eab308',
    accentColor: '#10b981',
  },
  [BLOCK_IDS.LANTERN]: {
    id: 18,
    name: 'Lampião da Vila',
    category: 'especial',
    transparent: false,
    solid: true,
    emissive: true,
    previewColor: '#fef08a',
    accentColor: '#d97706',
  },
  [BLOCK_IDS.CHALK_TURF]: {
    id: 19,
    name: 'Linha de Campo',
    category: 'construcao',
    transparent: false,
    solid: true,
    previewColor: '#f1f5f9',
    accentColor: '#2d8a3e',
  },
  [BLOCK_IDS.COAL_ORE]: {
    id: 20,
    name: 'Minério de Carvão',
    category: 'minerio',
    transparent: false,
    solid: true,
    previewColor: '#52525b',
    accentColor: '#18181b',
  },
  [BLOCK_IDS.IRON_ORE]: {
    id: 21,
    name: 'Minério de Ferro',
    category: 'minerio',
    transparent: false,
    solid: true,
    previewColor: '#7b8289',
    accentColor: '#e2c4a8',
  },
  [BLOCK_IDS.GOLD_ORE]: {
    id: 22,
    name: 'Minério de Ouro',
    category: 'minerio',
    transparent: false,
    solid: true,
    previewColor: '#7b8289',
    accentColor: '#facc15',
  },
  [BLOCK_IDS.DIAMOND_ORE]: {
    id: 23,
    name: 'Minério de Diamante',
    category: 'minerio',
    transparent: false,
    solid: true,
    previewColor: '#7b8289',
    accentColor: '#38bdf8',
  },
  [BLOCK_IDS.EMERALD_ORE]: {
    id: 24,
    name: 'Minério de Esmeralda',
    category: 'minerio',
    transparent: false,
    solid: true,
    previewColor: '#7b8289',
    accentColor: '#10b981',
  },
  [BLOCK_IDS.TOPAZ_ORE]: {
    id: 27,
    name: 'Veio de Topázio',
    category: 'minerio',
    transparent: false,
    solid: true,
    previewColor: '#7b8289',
    accentColor: '#f59e0b',
  },
  [BLOCK_IDS.AMETISTA_ORE]: {
    id: 32,
    name: 'Veio de Ametista',
    category: 'minerio',
    transparent: false,
    solid: true,
    previewColor: '#7b8289',
    accentColor: '#a855f7',
  },
  [BLOCK_IDS.TURMALINA_ORE]: {
    id: 33,
    name: 'Veio de Turmalina',
    category: 'minerio',
    transparent: false,
    solid: true,
    previewColor: '#7b8289',
    accentColor: '#f472b6',
  },
  [BLOCK_IDS.AGUA_MARINHA_ORE]: {
    id: 34,
    name: 'Veio de Água-marinha',
    category: 'minerio',
    transparent: false,
    solid: true,
    previewColor: '#7b8289',
    accentColor: '#7dd3fc',
  },
  [BLOCK_IDS.PORTAL_TO_OVERWORLD]: {
    id: 28,
    name: 'Portal de Retorno',
    category: 'especial',
    transparent: true,
    solid: false,
    previewColor: '#0ea5e9',
    accentColor: '#e0f2fe',
  },
  [BLOCK_IDS.PORTAL_TO_TESOURO]: {
    id: 29,
    name: 'Portal da Mata',
    category: 'especial',
    transparent: true,
    solid: false,
    previewColor: '#22c55e',
    accentColor: '#facc15',
  },
  [BLOCK_IDS.PORTAL_TO_SOMBRIA]: {
    id: 30,
    name: 'Portal do Curupira',
    category: 'especial',
    transparent: true,
    solid: false,
    previewColor: '#7e22ce',
    accentColor: '#dc2626',
  },
  [BLOCK_IDS.ALTAR_TESOURO]: {
    id: 31,
    name: 'Altar Antigo',
    category: 'especial',
    transparent: false,
    solid: true,
    previewColor: '#f5c542',
    accentColor: '#7c2d12',
  },
  [BLOCK_IDS.MATA_CRISTAL_ORE]: {
    id: 51,
    name: 'Minério de Cristal',
    category: 'minerio',
    transparent: false,
    solid: true,
    previewColor: '#22d3ee',
    accentColor: '#a5f3fc',
  },
  [BLOCK_IDS.ALTAR_MATA]: {
    id: 52,
    name: 'Totem da Mata',
    category: 'especial',
    transparent: false,
    solid: true,
    previewColor: '#f5c542',
    accentColor: '#7c2d12',
  },
  [BLOCK_IDS.SNOW_PEAK]: {
    id: 25,
    name: 'Neve da Cordilheira',
    category: 'natural',
    transparent: false,
    solid: true,
    previewColor: '#f8fafc',
    accentColor: '#cbd5e1',
  },
  [BLOCK_IDS.BED]: {
    id: 40,
    name: 'Cama',
    category: 'construcao',
    transparent: false,
    solid: true,
    previewColor: '#b91c1c',
    accentColor: '#f8fafc',
  },
  [BLOCK_IDS.CHEST]: {
    id: 41,
    name: 'Baú',
    category: 'construcao',
    transparent: false,
    solid: true,
    previewColor: '#92400e',
    accentColor: '#facc15',
  },
  [BLOCK_IDS.BOOKSHELF]: {
    id: 42,
    name: 'Estante de Livros',
    category: 'construcao',
    transparent: false,
    solid: true,
    previewColor: '#78350f',
    accentColor: '#7c3aed',
  },
  [BLOCK_IDS.ENCHANT_TABLE]: {
    id: 43,
    name: 'Mesa dos Saberes',
    category: 'especial',
    transparent: false,
    solid: true,
    previewColor: '#1e1b4b',
    accentColor: '#facc15',
  },
  [BLOCK_IDS.CROP_MILHO]: {
    id: 44,
    name: 'Plantação de Milho',
    category: 'natural',
    transparent: false,
    solid: true,
    previewColor: '#eab308',
    accentColor: '#166534',
  },
  [BLOCK_IDS.CROP_MANDIOCA]: {
    id: 45,
    name: 'Plantação de Mandioca',
    category: 'natural',
    transparent: false,
    solid: true,
    previewColor: '#a16207',
    accentColor: '#4d7c0f',
  },
  [BLOCK_IDS.CROP_FEIJAO]: {
    id: 46,
    name: 'Plantação de Feijão',
    category: 'natural',
    transparent: false,
    solid: true,
    previewColor: '#7f1d1d',
    accentColor: '#166534',
  },
  [BLOCK_IDS.CROP_CAFE]: {
    id: 47,
    name: 'Plantação de Café',
    category: 'natural',
    transparent: false,
    solid: true,
    previewColor: '#422006',
    accentColor: '#15803d',
  },
  [BLOCK_IDS.CROP_CANA]: {
    id: 48,
    name: 'Plantação de Cana',
    category: 'natural',
    transparent: false,
    solid: true,
    previewColor: '#65a30d',
    accentColor: '#bef264',
  },
  [BLOCK_IDS.FURNACE]: {
    id: 26,
    name: 'Fornalha de Pedra',
    category: 'especial',
    transparent: false,
    solid: true,
    previewColor: '#64748b',
    accentColor: '#f97316',
  },
};

export const PLACEABLE_BLOCKS: BlockId[] = [
  BLOCK_IDS.BED,
  BLOCK_IDS.CHEST,
  BLOCK_IDS.BOOKSHELF,
  BLOCK_IDS.ENCHANT_TABLE,
  BLOCK_IDS.CROP_MILHO,
  BLOCK_IDS.CROP_MANDIOCA,
  BLOCK_IDS.CROP_FEIJAO,
  BLOCK_IDS.CROP_CAFE,
  BLOCK_IDS.CROP_CANA,
  BLOCK_IDS.GRASS,
  BLOCK_IDS.DIRT,
  BLOCK_IDS.STONE,
  BLOCK_IDS.SAND,
  BLOCK_IDS.SNOW_PEAK,
  BLOCK_IDS.WOOD_PLANKS,
  BLOCK_IDS.BRICK_BAIANO,
  BLOCK_IDS.CLAY_TILE,
  BLOCK_IDS.CALCADA,
  BLOCK_IDS.ASPHALT,
  BLOCK_IDS.GLASS,
  BLOCK_IDS.FURNACE,
  BLOCK_IDS.LANTERN,
  BLOCK_IDS.GOLD_EMERALD,
  BLOCK_IDS.COAL_ORE,
  BLOCK_IDS.IRON_ORE,
  BLOCK_IDS.GOLD_ORE,
  BLOCK_IDS.DIAMOND_ORE,
  BLOCK_IDS.EMERALD_ORE,
  BLOCK_IDS.TOPAZ_ORE,
  BLOCK_IDS.AMETISTA_ORE,
  BLOCK_IDS.TURMALINA_ORE,
  BLOCK_IDS.AGUA_MARINHA_ORE,
  BLOCK_IDS.PORTAL_TO_TESOURO,
  BLOCK_IDS.PORTAL_TO_SOMBRIA,
  BLOCK_IDS.MATA_CRISTAL_ORE,
  BLOCK_IDS.ALTAR_MATA,
  BLOCK_IDS.LOG_PAU_BRASIL,
  BLOCK_IDS.LEAVES_GREEN,
  BLOCK_IDS.LEAVES_IPE_YELLOW,
  BLOCK_IDS.LEAVES_IPE_PURPLE,
  BLOCK_IDS.LOG_PALM,
  BLOCK_IDS.CHALK_TURF,
];

export type WeatherKind = 'sol' | 'chuva' | 'tempestade';

export interface ArmorLoadout {
  helmet: number;
  chestplate: number;
  leggings: number;
  boots: number;
}

export interface SavedWorldMeta {
  id: string;
  name: string;
  seed: string;
  mode: 'offline' | 'online';
  gameMode?: GameMode;
  createdAt: number;
}

export interface ShipwreckChestLoot {
  itemId: number;
  count: number;
}

export interface ShipwreckInfo {
  id: string;
  name: string;
  x: number;
  y: number;
  z: number;
  loot: ShipwreckChestLoot[];
  looted: boolean;
}

export interface FurnaceState {
  key: string;
  inputItem: number;
  inputCount: number;
  fuelItem: number;
  fuelCount: number;
  outputItem: number;
  outputCount: number;
  burnLeft: number;
  burnTotal: number;
  smeltProgress: number;
}

export type HatStyle = 'none' | 'bone' | 'palha' | 'cangaceiro' | 'piloto';
export type ShirtStyle = 'selecao' | 'floral' | 'rubronegro' | 'explorador' | 'aviador' | 'branca';

export interface SkinConfig {
  skinTone: string;
  hairColor: string;
  hatStyle: HatStyle;
  shirtStyle: ShirtStyle;
  pantsColor: string;
  presetName: string;
}

export const SKIN_PRESETS: SkinConfig[] = [
  {
    presetName: 'Camisa 10 da Vila',
    skinTone: '#c68652',
    hairColor: '#1f1916',
    hatStyle: 'bone',
    shirtStyle: 'selecao',
    pantsColor: '#1d4ed8',
  },
  {
    presetName: 'Praieiro Carioca',
    skinTone: '#d99e6c',
    hairColor: '#3b281c',
    hatStyle: 'palha',
    shirtStyle: 'floral',
    pantsColor: '#f8fafc',
  },
  {
    presetName: 'Vaqueiro do Sertão',
    skinTone: '#b07246',
    hairColor: '#1b1512',
    hatStyle: 'cangaceiro',
    shirtStyle: 'explorador',
    pantsColor: '#5c4028',
  },
  {
    presetName: 'Piloto da Esquadrilha',
    skinTone: '#e8b68c',
    hairColor: '#29211d',
    hatStyle: 'piloto',
    shirtStyle: 'aviador',
    pantsColor: '#334155',
  },
  {
    presetName: 'Torcedor Raiz',
    skinTone: '#7d4d31',
    hairColor: '#111111',
    hatStyle: 'none',
    shirtStyle: 'rubronegro',
    pantsColor: '#1e293b',
  },
  {
    presetName: 'Explorador Amazônico',
    skinTone: '#c28354',
    hairColor: '#221712',
    hatStyle: 'palha',
    shirtStyle: 'explorador',
    pantsColor: '#365314',
  },
];

export type VehicleType =
  | 'fusca'
  | 'fusca_tunado'
  | 'buggy'
  | 'pickup'
  | 'lancha'
  | 'navio_explorador'
  | 'teco'
  | 'tucano';

export interface VehicleMeta {
  type: VehicleType;
  label: string;
  category: 'carro' | 'barco' | 'aviao';
  maxSpeed: number;
  defaultColor: string;
  description: string;
}

export const VEHICLE_CATALOG: Record<VehicleType, VehicleMeta> = {
  fusca: {
    type: 'fusca',
    label: 'Fusca Clássico',
    category: 'carro',
    maxSpeed: 28,
    defaultColor: '#eab308',
    description: 'Ícone das ruas brasileiras, ágil e resistente.',
  },
  fusca_tunado: {
    type: 'fusca_tunado',
    label: 'Fusca Tunado Turbo',
    category: 'carro',
    maxSpeed: 42,
    defaultColor: '#dc2626',
    description: 'Rebaixado com aerofólio, motor turbo aparente, neon e escapamento duplo.',
  },
  buggy: {
    type: 'buggy',
    label: 'Buggy das Dunas',
    category: 'carro',
    maxSpeed: 34,
    defaultColor: '#f97316',
    description: 'Perfeito para acelerar nas praias e dunas.',
  },
  pickup: {
    type: 'pickup',
    label: 'Picape Sertão 4x4',
    category: 'carro',
    maxSpeed: 30,
    defaultColor: '#15803d',
    description: 'Força bruta para encarar serras e terra roxa.',
  },
  lancha: {
    type: 'lancha',
    label: 'Lancha Copacabana',
    category: 'barco',
    maxSpeed: 36,
    defaultColor: '#0ea5e9',
    description: 'Lancha esportiva brasileira para navegar em alta velocidade pelo mar e rios.',
  },
  navio_explorador: {
    type: 'navio_explorador',
    label: 'Navio Explorador',
    category: 'barco',
    maxSpeed: 28,
    defaultColor: '#92400e',
    description: 'Caravela brasileira com mastro e bandeira ideal para explorar navios naufragados no oceano.',
  },
  teco: {
    type: 'teco',
    label: 'Avião Teco-Teco',
    category: 'aviao',
    maxSpeed: 48,
    defaultColor: '#f8fafc',
    description: 'Monomotor versátil para explorar os biomas.',
  },
  tucano: {
    type: 'tucano',
    label: 'Caça Tucano Brasil',
    category: 'aviao',
    maxSpeed: 68,
    defaultColor: '#16a34a',
    description: 'Veloz, manobrável e com fumaça acrobática.',
  },
};

export interface VehicleState {
  id: string;
  type: VehicleType;
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
  roll: number;
  speed: number;
  color: string;
  driverId: string | null;
}

export interface PlayerState {
  id: string;
  name: string;
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
  skin: SkinConfig;
  vehicleId: string | null;
  walking: boolean;
  swimming: boolean;
  heldBlock: number;
  offhandItem: number;
  armor?: ArmorLoadout;
  voiceActive?: boolean;
  speaking?: boolean;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: number;
  system?: boolean;
}

export interface BlockEdit {
  x: number;
  y: number;
  z: number;
  blockId: number;
}

export interface TrophyDef {
  id: string;
  name: string;
  biomeName: string;
  x: number;
  z: number;
  color: string;
}

export const BIOME_TROPHIES: TrophyDef[] = [
  { id: 'tr-vila', name: 'Taça da Vila Brasilis', biomeName: 'Vila Brasilis', x: -12, z: -10, color: '#eab308' },
  { id: 'tr-praia', name: 'Pérola da Ilha do Farol', biomeName: 'Praia & Arquipélago', x: 129, z: 4, color: '#06b6d4' },
  { id: 'tr-amazonia', name: 'Esmeralda Amazônica', biomeName: 'Mata & Amazônia', x: 12, z: -92, color: '#22c55e' },
  { id: 'tr-sertao', name: 'Sol da Chapada', biomeName: 'Sertão & Cerrado', x: -115, z: 16, color: '#f97316' },
  { id: 'tr-serra', name: 'Cristal do Mirante', biomeName: 'Serra das Araucárias', x: 2, z: 130, color: '#a855f7' },
];

export interface DroppedItemState {
  id: string;
  itemId: number;
  count: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
}

export type ClientMessage =
  | { type: 'join'; name: string; skin: SkinConfig }
  | {
      type: 'player:move';
      x: number;
      y: number;
      z: number;
      yaw: number;
      pitch: number;
      walking: boolean;
      swimming: boolean;
      heldBlock: number;
      offhandItem: number;
      armor?: ArmorLoadout;
    }
  | { type: 'player:skin'; name: string; skin: SkinConfig }
  | { type: 'block:set'; x: number; y: number; z: number; blockId: number }
  | { type: 'item:drop'; id: string; itemId: number; count: number; x: number; y: number; z: number; vx: number; vy: number; vz: number }
  | { type: 'item:pickup'; id: string }
  | { type: 'voice:status'; active: boolean; speaking: boolean }
  | { type: 'voice:signal'; targetId: string; signal: { sdp?: unknown; candidate?: unknown } }
  | { type: 'vehicle:spawn'; vehicleType: VehicleType; x: number; y: number; z: number; yaw: number; color: string }
  | { type: 'vehicle:enter'; vehicleId: string }
  | { type: 'vehicle:exit'; vehicleId: string; x: number; y: number; z: number }
  | {
      type: 'vehicle:update';
      vehicleId: string;
      x: number;
      y: number;
      z: number;
      yaw: number;
      pitch: number;
      roll: number;
      speed: number;
    }
  | { type: 'weather:set'; weather: WeatherKind }
  | { type: 'chat:send'; text: string };

export type ServerMessage =
  | {
      type: 'init';
      playerId: string;
      worldSeed?: string;
      players: PlayerState[];
      vehicles: VehicleState[];
      blockEdits: BlockEdit[];
      chat: ChatMessage[];
      serverTimeOffset: number;
      weather: WeatherKind;
    }
  | { type: 'player:joined'; player: PlayerState }
  | { type: 'player:left'; playerId: string }
  | { type: 'player:moved'; player: PlayerState }
  | { type: 'block:updated'; edit: BlockEdit; actorId: string }
  | { type: 'item:dropped'; item: DroppedItemState; actorId: string }
  | { type: 'item:picked'; id: string; actorId: string }
  | { type: 'voice:status'; playerId: string; active: boolean; speaking: boolean }
  | { type: 'voice:signal'; fromId: string; signal: { sdp?: unknown; candidate?: unknown } }
  | { type: 'vehicle:spawned'; vehicle: VehicleState }
  | { type: 'vehicle:updated'; vehicle: VehicleState }
  | { type: 'weather:updated'; weather: WeatherKind }
  | { type: 'chat:message'; message: ChatMessage };
