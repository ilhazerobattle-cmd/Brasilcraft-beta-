import { BLOCK_IDS, CROPS, ITEM_IDS, type VehicleType } from './types.ts';

export interface CraftingIngredient {
  blockId: number;
  count: number;
}

export interface CraftingRecipe {
  id: string;
  name: string;
  description: string;
  category: 'equipamentos' | 'armaduras' | 'materiais' | 'especiais' | 'veiculos';
  ingredients: CraftingIngredient[];
  outputBlockId?: number;
  outputCount?: number;
  spawnVehicle?: VehicleType;
  specialEffect?: 'turbo_boots';
  /** Forma na grade (igual Minecraft) para receitas com os mesmos
   *  ingredientes de outra: linhas com digito = ingrediente (1..n),
   *  '.' = vazio, 1 item por quadradinho. Sem forma, vale qualquer
   *  posicao (so a quantidade conta). */
  formaGrade?: string[];
}

// Empty starting inventory — gather wood, mine caves & craft armor/tools just like Minecraft!
export const INITIAL_INVENTORY: Record<number, number> = {};

export const CRAFTING_RECIPES: CraftingRecipe[] = [
  // --- Materiais básicos ---
  {
    id: 'rec-madeira',
    name: 'Madeira de Lei (x4)',
    description: '1 Tronco Pau-Brasil = 4 Madeiras de Lei, na grade 2x2. Pilha de 64 troncos na grade faz 256 madeiras de uma vez!',
    category: 'materiais',
    ingredients: [{ blockId: BLOCK_IDS.LOG_PAU_BRASIL, count: 1 }],
    outputBlockId: BLOCK_IDS.WOOD_PLANKS,
    outputCount: 4,
  },
  {
    id: 'rec-madeira-coqueiro',
    name: 'Madeira de Coqueiro (x4)',
    description: '1 Tronco de Coqueiro = 4 Madeiras de Lei, na grade 2x2. Pilha de 64 troncos na grade faz 256 madeiras de uma vez!',
    category: 'materiais',
    ingredients: [{ blockId: BLOCK_IDS.LOG_PALM, count: 1 }],
    outputBlockId: BLOCK_IDS.WOOD_PLANKS,
    outputCount: 4,
  },
  {
    id: 'rec-farinha-osso',
    name: 'Farinha de Osso (x3)',
    description: '1 Osso = 3 Farinhas de Osso. Usa na muda plantada para a árvore crescer mais rápido, igual ao Minecraft.',
    category: 'materiais',
    ingredients: [{ blockId: ITEM_IDS.BONE, count: 1 }],
    outputBlockId: ITEM_IDS.FARINHA_OSSO,
    outputCount: 3,
  },
  {
    id: 'rec-graveto',
    name: 'Gravetos (x4)',
    description: 'Cabos de madeira essenciais para picaretas, machados e espadas.',
    category: 'equipamentos',
    ingredients: [{ blockId: BLOCK_IDS.WOOD_PLANKS, count: 2 }],
    outputBlockId: ITEM_IDS.STICK,
    outputCount: 4,
  },

  {
    id: 'rec-mesa-construcao',
    name: 'Mesa de Construção',
    description: '4 madeiras (Madeira de Lei) fazem a mesa: coloque no mundo e abra para montar receitas na grade 3x3, com os mesmos itens do jogo.',
    category: 'materiais',
    ingredients: [{ blockId: BLOCK_IDS.WOOD_PLANKS, count: 4 }],
    outputBlockId: BLOCK_IDS.MESA_CONSTRUCAO,
    outputCount: 1,
  },
  {
    id: 'rec-mesa-encantamento',
    name: 'Mesa de Encantamento',
    description: 'Na grade 3x3 da Mesa de Construção: 4 basaltos, 2 diamantes e 1 topázio. Coloque no mundo e abra para encantar (força e velocidade) gastando 1 topázio.',
    category: 'especiais',
    ingredients: [
      { blockId: BLOCK_IDS.BASALT, count: 4 },
      { blockId: ITEM_IDS.DIAMOND, count: 2 },
      { blockId: ITEM_IDS.TOPAZ, count: 1 },
    ],
    outputBlockId: BLOCK_IDS.MESA_ENCANTAMENTO,
    outputCount: 1,
  },

  {
    id: 'rec-mesa-fusao',
    name: 'Mesa de Fusão',
    description: 'Bigorna para fundir livro encantado no equipamento: na grade 3x3, 3 barras de ferro em cima e 2 pedras quebradas embaixo. Coloque no mundo, abra e escolha o equipamento e o livro.',
    category: 'especiais',
    ingredients: [
      { blockId: ITEM_IDS.IRON_INGOT, count: 3 },
      { blockId: BLOCK_IDS.PEDRA_QUEBRADA, count: 2 },
    ],
    outputBlockId: BLOCK_IDS.MESA_FUSAO,
    outputCount: 1,
    formaGrade: ['111', '.2.', '.2.'],
  },

  // --- Ferramentas & Armas (Madeira -> Pedra -> Ferro -> Ouro -> Diamante) ---
  {
    id: 'rec-picareta-madeira',
    name: 'Picareta de Madeira',
    description: 'Necessária para minerar Granito, Carvão e Ferro nas cavernas.',
    category: 'equipamentos',
    ingredients: [
      { blockId: BLOCK_IDS.WOOD_PLANKS, count: 3 },
      { blockId: ITEM_IDS.STICK, count: 2 },
    ],
    outputBlockId: ITEM_IDS.WOOD_PICKAXE,
    outputCount: 1,
    formaGrade: ['111', '.2.', '.2.'],
  },
  {
    id: 'rec-picareta-pedra',
    name: 'Picareta de Pedra',
    description: 'Quebra pedra, carvão e ferro nas cavernas.',
    category: 'equipamentos',
    ingredients: [
      { blockId: BLOCK_IDS.PEDRA_QUEBRADA, count: 3 },
      { blockId: ITEM_IDS.STICK, count: 2 },
    ],
    outputBlockId: ITEM_IDS.STONE_PICKAXE,
    outputCount: 1,
  },
  {
    id: 'rec-picareta-ferro',
    name: 'Picareta de Ferro',
    description: 'Quebra ouro, diamante e esmeralda nas cavernas profundas.',
    category: 'equipamentos',
    ingredients: [
      { blockId: ITEM_IDS.IRON_INGOT, count: 3 },
      { blockId: ITEM_IDS.STICK, count: 2 },
    ],
    outputBlockId: ITEM_IDS.IRON_PICKAXE,
    outputCount: 1,
  },
  {
    id: 'rec-balde',
    name: 'Balde',
    description: 'Balde de ferro: mire na água ou na lava e clique para encher; clique num bloco para despejar.',
    category: 'equipamentos',
    ingredients: [{ blockId: ITEM_IDS.IRON_INGOT, count: 3 }],
    outputBlockId: ITEM_IDS.BUCKET,
    outputCount: 1,
  },
  {
    id: 'rec-picareta-diamante',
    name: 'Picareta de Diamante',
    description: 'Quebra o topázio e os minérios raros das cavernas mais fundas.',
    category: 'equipamentos',
    ingredients: [
      { blockId: ITEM_IDS.DIAMOND, count: 3 },
      { blockId: ITEM_IDS.STICK, count: 2 },
    ],
    outputBlockId: ITEM_IDS.DIAMOND_PICKAXE,
    outputCount: 1,
  },
  {
    id: 'rec-picareta-ouro',
    name: 'Picareta Ouro & Esmeralda',
    description: 'Ferramenta lendária brasileira com brilho especial.',
    category: 'equipamentos',
    ingredients: [
      { blockId: ITEM_IDS.GOLD_INGOT, count: 2 },
      { blockId: ITEM_IDS.EMERALD, count: 1 },
      { blockId: ITEM_IDS.STICK, count: 2 },
    ],
    outputBlockId: ITEM_IDS.GOLD_PICKAXE,
    outputCount: 1,
  },
  {
    id: 'rec-machado-madeira',
    name: 'Machado de Madeira',
    description: 'Corta troncos de Pau-Brasil e coqueiros rapidamente.',
    category: 'equipamentos',
    ingredients: [
      { blockId: BLOCK_IDS.WOOD_PLANKS, count: 3 },
      { blockId: ITEM_IDS.STICK, count: 2 },
    ],
    outputBlockId: ITEM_IDS.WOOD_AXE,
    outputCount: 1,
    formaGrade: ['11', '12', '.2'],
  },
  {
    id: 'rec-motosserra',
    name: 'Motosserra',
    description: 'Máquina de cortar árvores: segure o botão de quebrar no tronco e a árvore inteira tomba rapidinho, igual na vida real.',
    category: 'equipamentos',
    ingredients: [
      { blockId: ITEM_IDS.IRON_INGOT, count: 3 },
      { blockId: BLOCK_IDS.WOOD_PLANKS, count: 2 },
    ],
    outputBlockId: ITEM_IDS.MOTOSSERRA,
    outputCount: 1,
    formaGrade: ['11', '12', '2.'],
  },
  {
    id: 'rec-arco',
    name: 'Arco 🏹',
    description: 'O arco do esqueleto arqueiro: 3 gravetos e 3 fios de teia. O esqueleto também dropa arco de vez em quando.',
    category: 'equipamentos',
    ingredients: [
      { blockId: ITEM_IDS.STICK, count: 3 },
      { blockId: ITEM_IDS.STRING, count: 3 },
    ],
    outputBlockId: ITEM_IDS.ARCO,
    outputCount: 1,
  },
  {
    id: 'rec-flechas',
    name: 'Flechas (x4)',
    description: 'Flechas para o arco: pedra na ponta, graveto no meio e pena atrás.',
    category: 'equipamentos',
    ingredients: [
      { blockId: BLOCK_IDS.PEDRA_QUEBRADA, count: 1 },
      { blockId: ITEM_IDS.STICK, count: 1 },
      { blockId: ITEM_IDS.PENA, count: 1 },
    ],
    outputBlockId: ITEM_IDS.FLECHA,
    outputCount: 4,
  },
  {
    id: 'rec-sela-couro',
    name: 'Sela de Couro 🐴',
    description: 'Para montar no cavalo ou burro DOMADO: dome alimentando com cenoura/milho e subindo nele, depois aperte E com a sela na mão para selar, e E de novo para montar e controlar. Receita: 5 couros, 2 barras de ferro e 1 fio de teia.',
    category: 'equipamentos',
    ingredients: [
      { blockId: ITEM_IDS.COURO, count: 5 },
      { blockId: ITEM_IDS.IRON_INGOT, count: 2 },
      { blockId: ITEM_IDS.STRING, count: 1 },
    ],
    outputBlockId: ITEM_IDS.SELA_COURO,
    outputCount: 1,
  },
  {
    id: 'rec-coleira',
    name: 'Coleira Vermelha 🐶',
    description: 'Coleira para o teu pet domado (cachorro ou gato): aperte E perto dele com a coleira na mão. Receita: 2 couros e 1 fio de teia.',
    category: 'equipamentos',
    ingredients: [
      { blockId: ITEM_IDS.COURO, count: 2 },
      { blockId: ITEM_IDS.STRING, count: 1 },
    ],
    outputBlockId: ITEM_IDS.COLEIRA,
    outputCount: 1,
  },
  {
    id: 'rec-cenoura-palito',
    name: 'Cenoura no Palito 🥕',
    description: 'Segura na mão montado no cavalo/burro selado para ele correr mais rápido, igual ao Minecraft. Receita: 1 cenoura, 1 graveto e 1 fio de teia.',
    category: 'equipamentos',
    ingredients: [
      { blockId: ITEM_IDS.CENOURA, count: 1 },
      { blockId: ITEM_IDS.STICK, count: 1 },
      { blockId: ITEM_IDS.STRING, count: 1 },
    ],
    outputBlockId: ITEM_IDS.CENOURA_NO_PALITO,
    outputCount: 1,
  },
  {
    id: 'rec-pa-madeira',
    name: 'Pá de Madeira',
    description: 'Cava o chão (terra, grama, areia e neve) bem mais rápido que a mão.',
    category: 'equipamentos',
    ingredients: [
      { blockId: BLOCK_IDS.WOOD_PLANKS, count: 1 },
      { blockId: ITEM_IDS.STICK, count: 2 },
    ],
    outputBlockId: ITEM_IDS.WOOD_SHOVEL,
    outputCount: 1,
  },
  {
    id: 'rec-pa-pedra',
    name: 'Pá de Pedra',
    description: 'Cava terra, grama, areia e neve mais rápido que a pá de madeira.',
    category: 'equipamentos',
    ingredients: [
      { blockId: BLOCK_IDS.PEDRA_QUEBRADA, count: 1 },
      { blockId: ITEM_IDS.STICK, count: 2 },
    ],
    outputBlockId: ITEM_IDS.STONE_SHOVEL,
    outputCount: 1,
  },
  {
    id: 'rec-pa-ferro',
    name: 'Pá de Ferro',
    description: 'Cava o chão muito rápido: terra, grama, areia e neve num instante.',
    category: 'equipamentos',
    ingredients: [
      { blockId: ITEM_IDS.IRON_INGOT, count: 1 },
      { blockId: ITEM_IDS.STICK, count: 2 },
    ],
    outputBlockId: ITEM_IDS.IRON_SHOVEL,
    outputCount: 1,
  },
  {
    id: 'rec-pa-ouro',
    name: 'Pá de Ouro',
    description: 'Pá dourada que cava o chão rapidíssimo.',
    category: 'equipamentos',
    ingredients: [
      { blockId: ITEM_IDS.GOLD_INGOT, count: 1 },
      { blockId: ITEM_IDS.STICK, count: 2 },
    ],
    outputBlockId: ITEM_IDS.GOLD_SHOVEL,
    outputCount: 1,
  },
  {
    id: 'rec-pa-diamante',
    name: 'Pá de Diamante',
    description: 'A pá mais rápida do jogo para cavar terra, grama, areia e neve.',
    category: 'equipamentos',
    ingredients: [
      { blockId: ITEM_IDS.DIAMOND, count: 1 },
      { blockId: ITEM_IDS.STICK, count: 2 },
    ],
    outputBlockId: ITEM_IDS.DIAMOND_SHOVEL,
    outputCount: 1,
  },
  {
    id: 'rec-espada-madeira',
    name: 'Espada de Madeira',
    description: 'Arma inicial para enfrentar mobs noturnos.',
    category: 'equipamentos',
    ingredients: [
      { blockId: BLOCK_IDS.WOOD_PLANKS, count: 2 },
      { blockId: ITEM_IDS.STICK, count: 1 },
    ],
    outputBlockId: ITEM_IDS.WOOD_SWORD,
    outputCount: 1,
  },
  {
    id: 'rec-espada-pedra',
    name: 'Espada de Pedra',
    description: 'Lâmina firme de granito para combater Zumbis e Esqueletos.',
    category: 'equipamentos',
    ingredients: [
      { blockId: BLOCK_IDS.PEDRA_QUEBRADA, count: 2 },
      { blockId: ITEM_IDS.STICK, count: 1 },
    ],
    outputBlockId: ITEM_IDS.STONE_SWORD,
    outputCount: 1,
  },
  {
    id: 'rec-espada-ferro',
    name: 'Espada de Ferro',
    description: 'Espada forjada com ferro das cavernas (10 de dano).',
    category: 'equipamentos',
    ingredients: [
      { blockId: ITEM_IDS.IRON_INGOT, count: 2 },
      { blockId: ITEM_IDS.STICK, count: 1 },
    ],
    outputBlockId: ITEM_IDS.IRON_SWORD,
    outputCount: 1,
  },
  {
    id: 'rec-espada-diamante',
    name: 'Espada de Diamante',
    description: 'Lâmina suprema de cristal azul das profundezas (15 de dano).',
    category: 'equipamentos',
    ingredients: [
      { blockId: ITEM_IDS.DIAMOND, count: 2 },
      { blockId: ITEM_IDS.STICK, count: 1 },
    ],
    outputBlockId: ITEM_IDS.DIAMOND_SWORD,
    outputCount: 1,
  },

  // --- Escudos & Armaduras 3D ---
  {
    id: 'rec-escudo',
    name: 'Escudo Colonial',
    description: 'Segura o botão direito/Colocar para levantar e bloquear flechas de frente, igual ao Minecraft.',
    category: 'armaduras',
    ingredients: [
      { blockId: BLOCK_IDS.WOOD_PLANKS, count: 6 },
      { blockId: ITEM_IDS.IRON_INGOT, count: 1 },
    ],
    outputBlockId: ITEM_IDS.SHIELD,
    outputCount: 1,
    formaGrade: ['121', '111', '.1.'],
  },
  {
    id: 'rec-escudo-ferro',
    name: 'Escudo de Ferro',
    description: 'Escudo metálico reforçado que reduz muito o dano recebido.',
    category: 'armaduras',
    ingredients: [
      { blockId: BLOCK_IDS.WOOD_PLANKS, count: 2 },
      { blockId: ITEM_IDS.IRON_INGOT, count: 3 },
    ],
    outputBlockId: ITEM_IDS.IRON_SHIELD,
    outputCount: 1,
    formaGrade: ['21', '21', '2.'],
  },
  {
    id: 'rec-escudo-diamante',
    name: 'Escudo de Diamante',
    description: 'Escudo lendário de diamante com emblema esmeralda. Levanta para bloquear flechas.',
    category: 'armaduras',
    ingredients: [
      { blockId: ITEM_IDS.IRON_INGOT, count: 2 },
      { blockId: ITEM_IDS.DIAMOND, count: 3 },
    ],
    outputBlockId: ITEM_IDS.DIAMOND_SHIELD,
    outputCount: 1,
    formaGrade: ['21', '21', '2.'],
  },
  {
    id: 'rec-capacete',
    name: 'Capacete Explorador',
    description: 'Capacete leve inicial visível no personagem 3D.',
    category: 'armaduras',
    ingredients: [
      { blockId: BLOCK_IDS.PEDRA_QUEBRADA, count: 3 },
      { blockId: BLOCK_IDS.WOOD_PLANKS, count: 2 },
    ],
    outputBlockId: ITEM_IDS.HELMET_EXPLORER,
    outputCount: 1,
  },
  {
    id: 'rec-peitoral-madeira',
    name: 'Peitoral Reforçado',
    description: 'Armadura inicial de madeira e pedra para o tronco.',
    category: 'armaduras',
    ingredients: [
      { blockId: BLOCK_IDS.WOOD_PLANKS, count: 5 },
      { blockId: BLOCK_IDS.PEDRA_QUEBRADA, count: 2 },
    ],
    outputBlockId: ITEM_IDS.WOOD_CHESTPLATE,
    outputCount: 1,
    formaGrade: ['1.1', '121', '12.'],
  },
  {
    id: 'rec-botas',
    name: 'Botas do Explorador',
    description: 'Concede +35% de velocidade e proteção extra nas pernas.',
    category: 'armaduras',
    ingredients: [
      { blockId: BLOCK_IDS.WOOD_PLANKS, count: 3 },
      { blockId: BLOCK_IDS.LEAVES_IPE_YELLOW, count: 2 },
    ],
    outputBlockId: ITEM_IDS.BOOTS_TURBO,
    outputCount: 1,
  },
  {
    id: 'rec-elmo-ferro',
    name: 'Elmo de Ferro',
    description: 'Capacete de aço forjado das cavernas (+3 Defesa).',
    category: 'armaduras',
    ingredients: [{ blockId: ITEM_IDS.IRON_INGOT, count: 5 }],
    outputBlockId: ITEM_IDS.IRON_HELMET,
    outputCount: 1,
  },
  {
    id: 'rec-peitoral-ferro',
    name: 'Peitoral de Ferro',
    description: 'Armadura peitoral de ferro completa (+5 Defesa).',
    category: 'armaduras',
    ingredients: [{ blockId: ITEM_IDS.IRON_INGOT, count: 8 }],
    outputBlockId: ITEM_IDS.IRON_CHESTPLATE,
    outputCount: 1,
  },
  {
    id: 'rec-botas-ferro',
    name: 'Botas de Ferro',
    description: 'Botas blindadas de ferro (+3 Defesa).',
    category: 'armaduras',
    ingredients: [{ blockId: ITEM_IDS.IRON_INGOT, count: 4 }],
    outputBlockId: ITEM_IDS.IRON_BOOTS,
    outputCount: 1,
  },
  {
    id: 'rec-elmo-ouro',
    name: 'Elmo de Ouro',
    description: 'Coroa protetora dourada (+3 Defesa).',
    category: 'armaduras',
    ingredients: [{ blockId: ITEM_IDS.GOLD_INGOT, count: 5 }],
    outputBlockId: ITEM_IDS.GOLD_HELMET,
    outputCount: 1,
  },
  {
    id: 'rec-peitoral-ouro',
    name: 'Peitoral de Ouro',
    description: 'Peitoral dourado de alta proteção (+5 Defesa).',
    category: 'armaduras',
    ingredients: [{ blockId: ITEM_IDS.GOLD_INGOT, count: 8 }],
    outputBlockId: ITEM_IDS.GOLD_CHESTPLATE,
    outputCount: 1,
  },
  {
    id: 'rec-elmo-diamante',
    name: 'Elmo de Diamante',
    description: 'Elmo cristalino de proteção máxima (+4 Defesa).',
    category: 'armaduras',
    ingredients: [{ blockId: ITEM_IDS.DIAMOND, count: 5 }],
    outputBlockId: ITEM_IDS.DIAMOND_HELMET,
    outputCount: 1,
  },
  {
    id: 'rec-peitoral-diamante',
    name: 'Peitoral de Diamante',
    description: 'A armadura mais forte do jogo (+7 Defesa).',
    category: 'armaduras',
    ingredients: [{ blockId: ITEM_IDS.DIAMOND, count: 8 }],
    outputBlockId: ITEM_IDS.DIAMOND_CHESTPLATE,
    outputCount: 1,
  },
  {
    id: 'rec-botas-diamante',
    name: 'Botas de Diamante',
    description: 'Botas de diamante com agilidade (+4 Defesa + Velocidade).',
    category: 'armaduras',
    ingredients: [{ blockId: ITEM_IDS.DIAMOND, count: 4 }],
    outputBlockId: ITEM_IDS.DIAMOND_BOOTS,
    outputCount: 1,
  },
  {
    id: 'rec-calca-diamante',
    name: 'Calça de Diamante',
    description: 'Calça de diamante reforçada (+6 Defesa).',
    category: 'armaduras',
    ingredients: [{ blockId: ITEM_IDS.DIAMOND, count: 7 }],
    outputBlockId: ITEM_IDS.DIAMOND_LEGGINGS,
    outputCount: 1,
  },
  {
    id: 'rec-calca-ferro',
    name: 'Calça de Ferro',
    description: 'Calça blindada de ferro (+4 Defesa).',
    category: 'armaduras',
    ingredients: [{ blockId: ITEM_IDS.IRON_INGOT, count: 7 }],
    outputBlockId: ITEM_IDS.IRON_LEGGINGS,
    outputCount: 1,
  },
  {
    id: 'rec-calca-ouro',
    name: 'Calça de Ouro',
    description: 'Calça dourada de alta proteção (+4 Defesa).',
    category: 'armaduras',
    ingredients: [{ blockId: ITEM_IDS.GOLD_INGOT, count: 7 }],
    outputBlockId: ITEM_IDS.GOLD_LEGGINGS,
    outputCount: 1,
  },
  {
    id: 'rec-calca-madeira',
    name: 'Calça de Madeira',
    description: 'Calça reforçada de madeira e pedra para as pernas.',
    category: 'armaduras',
    ingredients: [
      { blockId: BLOCK_IDS.WOOD_PLANKS, count: 5 },
      { blockId: BLOCK_IDS.PEDRA_QUEBRADA, count: 2 },
    ],
    outputBlockId: ITEM_IDS.WOOD_LEGGINGS,
    outputCount: 1,
    formaGrade: ['111', '2.2', '1..'],
  },
  {
    id: 'rec-armadura-completa-diamante',
    name: 'Armadura Completa de Diamante',
    description: 'Capacete, peitoral, calça, botas e escudo num item só. Veste tudo de uma vez (+29 Defesa).',
    category: 'armaduras',
    ingredients: [
      { blockId: ITEM_IDS.DIAMOND, count: 27 },
      { blockId: ITEM_IDS.IRON_INGOT, count: 2 },
    ],
    outputBlockId: ITEM_IDS.ARMOR_SET_DIAMOND,
    outputCount: 1,
  },
  {
    id: 'rec-livro-portais',
    name: 'Guia dos Portais e das Dimensões (livro)',
    description: 'Livro que ensina tudo sobre os dois portais: como abrir, para onde levam e como voltar. Pegue na mão e toque em Ler.',
    category: 'especiais',
    ingredients: [
      { blockId: BLOCK_IDS.WOOD_PLANKS, count: 3 },
      { blockId: ITEM_IDS.COURO, count: 1 },
    ],
    outputBlockId: ITEM_IDS.LIVRO_PORTAIS,
    outputCount: 1,
  },
  {
    id: 'rec-portal-tesouro',
    name: 'Portal do Tesouro',
    description: 'Leva à Dimensão do Tesouro, cheia de ilhas, minérios e perigos. Coloque no chão para entrar.',
    category: 'especiais',
    ingredients: [
      { blockId: ITEM_IDS.TOPAZ, count: 4 },
      { blockId: ITEM_IDS.GOLD_INGOT, count: 4 },
    ],
    outputBlockId: BLOCK_IDS.PORTAL_TO_TESOURO,
    outputCount: 1,
  },
  {
    id: 'rec-portal-sombria',
    name: 'Portal Sombrio',
    description: 'Feito com a Chave Sombria do altar. Leva à Dimensão Sombria, com o Boitatá.',
    category: 'especiais',
    ingredients: [
      { blockId: ITEM_IDS.CHAVE_SOMBRIA, count: 1 },
      { blockId: ITEM_IDS.TOPAZ, count: 8 },
    ],
    outputBlockId: BLOCK_IDS.PORTAL_TO_SOMBRIA,
    outputCount: 1,
  },

  // --- Gemas novas do Brasil: ferramentas e armaduras nível 5 ---
  {
    id: 'rec-picareta-citrino',
    name: 'Picareta de Citrino',
    description: 'A picareta mais forte do jogo: quebra Opala, Citrino e Quartzo Rosa. Feita com Citrino da mina abandonada.',
    category: 'equipamentos',
    ingredients: [
      { blockId: ITEM_IDS.CITRINO, count: 3 },
      { blockId: ITEM_IDS.STICK, count: 2 },
    ],
    outputBlockId: ITEM_IDS.PICARETA_CITRINO,
    outputCount: 1,
  },
  {
    id: 'rec-espada-opala',
    name: 'Espada de Opala',
    description: 'Espada brilhante de Opala do Piauí: 22 de dano, mais forte que a de diamante.',
    category: 'equipamentos',
    ingredients: [
      { blockId: ITEM_IDS.OPALA, count: 2 },
      { blockId: ITEM_IDS.STICK, count: 1 },
    ],
    outputBlockId: ITEM_IDS.ESPADA_OPALA,
    outputCount: 1,
  },
  {
    id: 'rec-peitoral-quartzo-rosa',
    name: 'Peitoral de Quartzo Rosa',
    description: 'Peitoral de Quartzo Rosa de Minas: 9 de defesa, mais forte que o de diamante.',
    category: 'armaduras',
    ingredients: [{ blockId: ITEM_IDS.QUARTZO_ROSA, count: 6 }],
    outputBlockId: ITEM_IDS.PEITORAL_QUARTZO_ROSA,
    outputCount: 1,
  },
  {
    id: 'rec-capacete-quartzo-rosa',
    name: 'Capacete de Quartzo Rosa',
    description: 'Capacete de Quartzo Rosa de Minas: 6 de defesa.',
    category: 'armaduras',
    ingredients: [{ blockId: ITEM_IDS.QUARTZO_ROSA, count: 4 }],
    outputBlockId: ITEM_IDS.CAPACETE_QUARTZO_ROSA,
    outputCount: 1,
  },

  // --- Lendário da Dimensão Dourada: a coroa se forja com o coração ---
  {
    id: 'rec-coroa-dourada',
    name: 'Coroa Dourada',
    description: 'Coroa lendária da Dimensão Dourada: 9 de defesa. Forjada com o Coração Dourado do Guardião Dourado + 4 topázios.',
    category: 'armaduras',
    ingredients: [
      { blockId: ITEM_IDS.CORACAO_DOURADO, count: 1 },
      { blockId: ITEM_IDS.TOPAZ, count: 4 },
    ],
    outputBlockId: ITEM_IDS.COROA_DOURADA,
    outputCount: 1,
  },

  // --- Poções das dimensões ---
  {
    id: 'rec-pocao-curar',
    name: 'Poção de Cura',
    description: 'Cura 10 de vida na hora. Flor da Sombra + Cogumelo Sombrio da Dimensão Sombria.',
    category: 'especiais',
    ingredients: [
      { blockId: ITEM_IDS.FLOR_SOMBRIA, count: 2 },
      { blockId: ITEM_IDS.COGUMELO_SOMBRIO_ITEM, count: 1 },
    ],
    outputBlockId: ITEM_IDS.POCAO_CURAR,
    outputCount: 1,
  },
  {
    id: 'rec-pocao-forca',
    name: 'Poção de Força',
    description: 'Dobra o seu dano por 60 segundos. Erva Dourada + Cogumelo Dourado da Dimensão do Tesouro.',
    category: 'especiais',
    ingredients: [
      { blockId: ITEM_IDS.ERVA_DOURADA, count: 2 },
      { blockId: ITEM_IDS.COGUMELO_DOURADO_ITEM, count: 1 },
    ],
    outputBlockId: ITEM_IDS.POCAO_FORCA,
    outputCount: 1,
  },
  {
    id: 'rec-pocao-velocidade',
    name: 'Poção de Velocidade',
    description: 'Você corre 50% mais rápido por 60 segundos. Cogumelo Dourado + Flor da Sombra + Erva Dourada.',
    category: 'especiais',
    ingredients: [
      { blockId: ITEM_IDS.COGUMELO_DOURADO_ITEM, count: 1 },
      { blockId: ITEM_IDS.FLOR_SOMBRIA, count: 1 },
      { blockId: ITEM_IDS.ERVA_DOURADA, count: 1 },
    ],
    outputBlockId: ITEM_IDS.POCAO_VELOCIDADE,
    outputCount: 1,
  },

  // --- Brasil Quest: a Chave do Brasil abre o Altar Final ---
  {
    id: 'rec-chave-do-brasil',
    name: 'Chave do Brasil',
    description: 'Forjada com as 3 gemas novas do Brasil + ouro. Leve ao Altar Final na Dimensão Sombria para invocar o Rei Boitatá.',
    category: 'especiais',
    ingredients: [
      { blockId: ITEM_IDS.OPALA, count: 1 },
      { blockId: ITEM_IDS.CITRINO, count: 1 },
      { blockId: ITEM_IDS.QUARTZO_ROSA, count: 1 },
      { blockId: ITEM_IDS.GOLD_INGOT, count: 4 },
    ],
    outputBlockId: ITEM_IDS.CHAVE_DO_BRASIL,
    outputCount: 1,
  },

  // --- Materiais de Construção ---
  {
    id: 'rec-tijolo',
    name: 'Tijolo Baiano (x4)',
    description: 'Combina Terra Roxa úmida com Areia da Praia.',
    category: 'materiais',
    ingredients: [
      { blockId: BLOCK_IDS.DIRT, count: 2 },
      { blockId: BLOCK_IDS.SAND, count: 1 },
    ],
    outputBlockId: BLOCK_IDS.BRICK_BAIANO,
    outputCount: 4,
  },
  {
    id: 'rec-telha',
    name: 'Telha Colonial (x4)',
    description: 'Telhas de barro tradicionais das vilas brasileiras.',
    category: 'materiais',
    ingredients: [
      { blockId: BLOCK_IDS.DIRT, count: 2 },
      { blockId: BLOCK_IDS.BRICK_BAIANO, count: 1 },
    ],
    outputBlockId: BLOCK_IDS.CLAY_TILE,
    outputCount: 4,
  },
  {
    id: 'rec-calcada',
    name: 'Calçada Portuguesa (x4)',
    description: 'Mosaico clássico preto e branco de Copacabana.',
    category: 'materiais',
    ingredients: [
      { blockId: BLOCK_IDS.PEDRA_QUEBRADA, count: 2 },
      { blockId: BLOCK_IDS.SAND, count: 1 },
    ],
    outputBlockId: BLOCK_IDS.CALCADA,
    outputCount: 4,
  },
  {
    id: 'rec-asfalto',
    name: 'Asfalto de Rodovia (x4)',
    description: 'Pavimento resistente para pistas e avenidas.',
    category: 'materiais',
    ingredients: [
      { blockId: BLOCK_IDS.PEDRA_QUEBRADA, count: 2 },
      { blockId: BLOCK_IDS.DIRT, count: 1 },
    ],
    outputBlockId: BLOCK_IDS.ASPHALT,
    outputCount: 4,
  },
  {
    id: 'rec-vidro',
    name: 'Vidro Temperado (x2)',
    description: 'Areia da praia fundida em painéis cristalinos.',
    category: 'materiais',
    ingredients: [{ blockId: BLOCK_IDS.SAND, count: 2 }],
    outputBlockId: BLOCK_IDS.GLASS,
    outputCount: 2,
  },
  {
    id: 'rec-campo',
    name: 'Linha de Campinho (x4)',
    description: 'Grama marcada com cal para seu estádio.',
    category: 'materiais',
    ingredients: [
      { blockId: BLOCK_IDS.GRASS, count: 2 },
      { blockId: BLOCK_IDS.SAND, count: 1 },
    ],
    outputBlockId: BLOCK_IDS.CHALK_TURF,
    outputCount: 4,
  },

  // --- Especiais ---
  {
    id: 'rec-fornalha',
    name: 'Fornalha de Pedra',
    description: 'Coloque no mundo ou use no menu para assar carnes, peixes e fundir minérios.',
    category: 'especiais',
    ingredients: [{ blockId: BLOCK_IDS.PEDRA_QUEBRADA, count: 8 }],
    outputBlockId: BLOCK_IDS.FURNACE,
    outputCount: 1,
  },
  {
    id: 'rec-pao-queijo',
    name: 'Pão de Queijo (x2)',
    description: 'Receita mineira rápida feita com Coco Verde e flores de Ipê para recuperar fome.',
    category: 'especiais',
    ingredients: [
      { blockId: ITEM_IDS.COCO_VERDE, count: 1 },
      { blockId: BLOCK_IDS.LEAVES_IPE_YELLOW, count: 1 },
    ],
    outputBlockId: ITEM_IDS.PAO_DE_QUEIJO,
    outputCount: 2,
  },
  {
    id: 'rec-lampiao',
    name: 'Lampião das Cavernas (x4)',
    description: 'Usa Carvão + Graveto para iluminar cavernas profundas e a noite.',
    category: 'especiais',
    ingredients: [
      { blockId: ITEM_IDS.COAL, count: 1 },
      { blockId: ITEM_IDS.STICK, count: 1 },
    ],
    outputBlockId: BLOCK_IDS.LANTERN,
    outputCount: 4,
  },
  {
    id: 'rec-lampiao-madeira',
    name: 'Lampião da Vila (x2)',
    description: 'Alternativa sem carvão usando Madeira e Graveto.',
    category: 'especiais',
    ingredients: [
      { blockId: BLOCK_IDS.WOOD_PLANKS, count: 1 },
      { blockId: ITEM_IDS.STICK, count: 1 },
    ],
    outputBlockId: BLOCK_IDS.LANTERN,
    outputCount: 2,
  },
  {
    id: 'rec-ouro-esmeralda',
    name: 'Bloco Ouro & Esmeralda (x2)',
    description: 'Combina Ouro e Esmeralda das cavernas.',
    category: 'especiais',
    ingredients: [
      { blockId: ITEM_IDS.GOLD_INGOT, count: 1 },
      { blockId: ITEM_IDS.EMERALD, count: 1 },
    ],
    outputBlockId: BLOCK_IDS.GOLD_EMERALD,
    outputCount: 2,
  },
  {
    id: 'rec-elixir',
    name: 'Elixir do Explorador (Super Salto)',
    description: 'Aumenta velocidade e impulso por 60 segundos.',
    category: 'especiais',
    ingredients: [
      { blockId: BLOCK_IDS.LEAVES_IPE_PURPLE, count: 2 },
      { blockId: BLOCK_IDS.LEAVES_IPE_YELLOW, count: 2 },
    ],
    specialEffect: 'turbo_boots',
  },

  // --- Móveis & Plantação ---
  {
    id: 'rec-cama',
    name: 'Cama',
    description: 'Cama de madeira com colchão de folhas verdes para descansar e passar a noite.',
    category: 'materiais',
    ingredients: [
      { blockId: BLOCK_IDS.WOOD_PLANKS, count: 3 },
      { blockId: BLOCK_IDS.LEAVES_GREEN, count: 3 },
    ],
    outputBlockId: BLOCK_IDS.BED,
    outputCount: 1,
  },
  {
    id: 'rec-bau',
    name: 'Baú de Madeira',
    description: '8 tábuas viram um baú: coloca ele no mundo onde quiser e clica nele para abrir e guardar/tirar itens.',
    category: 'materiais',
    ingredients: [{ blockId: BLOCK_IDS.WOOD_PLANKS, count: 8 }],
    outputBlockId: BLOCK_IDS.CHEST,
    outputCount: 1,
  },
  {
    id: 'rec-churrasqueira',
    name: 'Churrasqueira',
    description: 'Churrasqueira de pedra com grelha de ferro para assar carnes no quintal.',
    category: 'especiais',
    ingredients: [
      { blockId: BLOCK_IDS.PEDRA_QUEBRADA, count: 8 },
      { blockId: ITEM_IDS.IRON_INGOT, count: 2 },
    ],
    outputBlockId: BLOCK_IDS.GRILL,
    outputCount: 1,
  },
  {
    id: 'rec-milho',
    name: 'Sementes de Milho (x2)',
    description: 'Sementes para plantar milho na terra arada (enxada na terra/grama).',
    category: 'materiais',
    ingredients: [
      { blockId: BLOCK_IDS.DIRT, count: 1 },
      { blockId: ITEM_IDS.STICK, count: 1 },
    ],
    outputBlockId: ITEM_IDS.SEMENTE_MILHO,
    outputCount: 2,
    formaGrade: ['1', '2'],
  },
  {
    id: 'rec-mandioca',
    name: 'Sementes de Mandioca (x2)',
    description: 'Sementes para plantar mandioca na terra arada (enxada na terra/grama).',
    category: 'materiais',
    ingredients: [
      { blockId: BLOCK_IDS.DIRT, count: 1 },
      { blockId: ITEM_IDS.STICK, count: 1 },
    ],
    outputBlockId: ITEM_IDS.SEMENTE_MANDIOCA,
    outputCount: 2,
    formaGrade: ['12'],
  },

  // --- Farm: cerca, portão, enxada e cama de lã ---
  {
    id: 'rec-cerca',
    name: 'Cerca de Madeira (x4)',
    description: 'Cerca para montar o cercado da farm e manter os animais dentro.',
    category: 'materiais',
    ingredients: [
      { blockId: BLOCK_IDS.WOOD_PLANKS, count: 4 },
      { blockId: ITEM_IDS.STICK, count: 2 },
    ],
    outputBlockId: BLOCK_IDS.CERCA,
    outputCount: 4,
  },
  {
    id: 'rec-porta',
    name: 'Porta de Madeira (x3)',
    description: 'Porta igual ao Minecraft: 6 tábuas fazem 3 portas. Coloca ocupando 2 blocos de altura e abre/fecha com E, botão direito ou toque. Mob não atravessa porta fechada.',
    category: 'materiais',
    ingredients: [{ blockId: BLOCK_IDS.WOOD_PLANKS, count: 6 }],
    outputBlockId: BLOCK_IDS.PORTA,
    outputCount: 3,
  },
  {
    id: 'rec-portao',
    name: 'Portão da Farm',
    description: 'Portão do cercado: aperte E (Entrar/Usar) perto dele para abrir e fechar. Animal não passa pelo portão.',
    category: 'materiais',
    ingredients: [
      { blockId: BLOCK_IDS.WOOD_PLANKS, count: 2 },
      { blockId: ITEM_IDS.STICK, count: 4 },
    ],
    outputBlockId: BLOCK_IDS.PORTAO,
    outputCount: 1,
  },
  {
    id: 'rec-enxada',
    name: 'Enxada',
    description: 'Use na grama ou na terra para arar a terra e plantar sementes.',
    category: 'equipamentos',
    ingredients: [
      { blockId: BLOCK_IDS.WOOD_PLANKS, count: 2 },
      { blockId: ITEM_IDS.STICK, count: 2 },
    ],
    outputBlockId: ITEM_IDS.ENXADA,
    outputCount: 1,
  },
  {
    id: 'rec-cama-la-branca',
    name: 'Cama de Lã Branca',
    description: 'Cama feita com 3 lãs brancas de ovelha e 3 tábuas, igual ao Minecraft.',
    category: 'materiais',
    ingredients: [
      { blockId: ITEM_IDS.LA_BRANCA, count: 3 },
      { blockId: BLOCK_IDS.WOOD_PLANKS, count: 3 },
    ],
    outputBlockId: BLOCK_IDS.BED,
    outputCount: 1,
  },
  {
    id: 'rec-cama-la-preta',
    name: 'Cama de Lã Preta',
    description: 'Cama feita com 3 lãs pretas de ovelha e 3 tábuas.',
    category: 'materiais',
    ingredients: [
      { blockId: ITEM_IDS.LA_PRETA, count: 3 },
      { blockId: BLOCK_IDS.WOOD_PLANKS, count: 3 },
    ],
    outputBlockId: BLOCK_IDS.BED,
    outputCount: 1,
  },
  {
    id: 'rec-cama-la-marrom',
    name: 'Cama de Lã Marrom',
    description: 'Cama feita com 3 lãs marrons de ovelha e 3 tábuas.',
    category: 'materiais',
    ingredients: [
      { blockId: ITEM_IDS.LA_MARROM, count: 3 },
      { blockId: BLOCK_IDS.WOOD_PLANKS, count: 3 },
    ],
    outputBlockId: BLOCK_IDS.BED,
    outputCount: 1,
  },
  {
    id: 'rec-cama-la-cinza',
    name: 'Cama de Lã Cinza',
    description: 'Cama feita com 3 lãs cinzas de ovelha e 3 tábuas.',
    category: 'materiais',
    ingredients: [
      { blockId: ITEM_IDS.LA_CINZA, count: 3 },
      { blockId: BLOCK_IDS.WOOD_PLANKS, count: 3 },
    ],
    outputBlockId: BLOCK_IDS.BED,
    outputCount: 1,
  },
  {
    id: 'rec-cama-la-rosa',
    name: 'Cama de Lã Rosa',
    description: 'Cama feita com 3 lãs rosas de ovelha e 3 tábuas.',
    category: 'materiais',
    ingredients: [
      { blockId: ITEM_IDS.LA_ROSA, count: 3 },
      { blockId: BLOCK_IDS.WOOD_PLANKS, count: 3 },
    ],
    outputBlockId: BLOCK_IDS.BED,
    outputCount: 1,
  },
  {
    id: 'rec-cama-la-dourada',
    name: 'Cama de Lã Dourada Rara',
    description: 'Cama lendária feita com 3 lãs douradas raras e 3 tábuas.',
    category: 'especiais',
    ingredients: [
      { blockId: ITEM_IDS.LA_DOURADA, count: 3 },
      { blockId: BLOCK_IDS.WOOD_PLANKS, count: 3 },
    ],
    outputBlockId: BLOCK_IDS.BED,
    outputCount: 1,
  },
  {
    id: 'rec-pao',
    name: 'Pão',
    description: 'Pão assado com 3 trigos colhidos na plantação.',
    category: 'materiais',
    ingredients: [{ blockId: ITEM_IDS.TRIGO, count: 3 }],
    outputBlockId: ITEM_IDS.PAO,
    outputCount: 1,
  },

  // --- Veículos ---
  {
    id: 'rec-fusca',
    name: 'Montar Fusca Clássico',
    description: 'Constrói um Fusca pronto para dirigir na sua frente.',
    category: 'veiculos',
    ingredients: [
      { blockId: ITEM_IDS.IRON_INGOT, count: 2 },
      { blockId: BLOCK_IDS.PEDRA_QUEBRADA, count: 3 },
      { blockId: BLOCK_IDS.GLASS, count: 1 },
    ],
    spawnVehicle: 'fusca',
  },
  {
    id: 'rec-fusca-tunado',
    name: 'Montar Fusca Tunado Turbo',
    description: 'Fusca rebaixado com aerofólio, motor turbo e super velocidade.',
    category: 'veiculos',
    ingredients: [
      { blockId: ITEM_IDS.IRON_INGOT, count: 4 },
      { blockId: ITEM_IDS.GOLD_INGOT, count: 2 },
      { blockId: BLOCK_IDS.GLASS, count: 2 },
    ],
    spawnVehicle: 'fusca_tunado',
  },
  {
    id: 'rec-lancha',
    name: 'Montar Lancha Copacabana',
    description: 'Constrói uma lancha esportiva para navegar pelos mares e rios.',
    category: 'veiculos',
    ingredients: [
      { blockId: BLOCK_IDS.WOOD_PLANKS, count: 4 },
      { blockId: ITEM_IDS.IRON_INGOT, count: 2 },
      { blockId: BLOCK_IDS.GLASS, count: 2 },
    ],
    spawnVehicle: 'lancha',
  },
  {
    id: 'rec-navio-explorador',
    name: 'Montar Navio Explorador',
    description: 'Caravela brasileira resistente para expedições oceânicas e naufrágios.',
    category: 'veiculos',
    ingredients: [
      { blockId: BLOCK_IDS.WOOD_PLANKS, count: 10 },
      { blockId: ITEM_IDS.IRON_INGOT, count: 3 },
    ],
    spawnVehicle: 'navio_explorador',
  },
  {
    id: 'rec-tucano',
    name: 'Montar Caça Tucano',
    description: 'Constrói um avião Tucano na sua frente para voar.',
    category: 'veiculos',
    ingredients: [
      { blockId: ITEM_IDS.IRON_INGOT, count: 4 },
      { blockId: ITEM_IDS.DIAMOND, count: 1 },
      { blockId: BLOCK_IDS.GLASS, count: 2 },
    ],
    spawnVehicle: 'tucano',
  },
];

// Sementes de todas as comidas: 1 comida colhida vira 2 sementes para replantar.
for (const crop of CROPS) {
  CRAFTING_RECIPES.push({
    id: `rec-semente-${crop.name.toLowerCase()}`,
    name: `Sementes de ${crop.name} (x2)`,
    description: `Tira as sementes de ${crop.name} para plantar na terra arada.`,
    category: 'materiais',
    ingredients: [{ blockId: crop.foodId, count: 1 }],
    outputBlockId: crop.seedId,
    outputCount: 2,
  });
}

export interface FurnaceRecipe {
  inputId: number;
  outputId: number;
  outputCount: number;
  label: string;
}

export const FURNACE_SMELT_SECONDS = 4.5;

export const FURNACE_RECIPES: FurnaceRecipe[] = [
  { inputId: ITEM_IDS.RAW_FISH, outputId: ITEM_IDS.COOKED_FISH, outputCount: 1, label: 'Peixe Assado' },
  { inputId: ITEM_IDS.RAW_MEAT, outputId: ITEM_IDS.COOKED_MEAT, outputCount: 1, label: 'Churrasco Assado' },
  { inputId: ITEM_IDS.BIFE_CRU, outputId: ITEM_IDS.BIFE_ASSADO, outputCount: 1, label: 'Bife Assado' },
  { inputId: ITEM_IDS.PORCO_CRU, outputId: ITEM_IDS.PORCO_ASSADO, outputCount: 1, label: 'Carne de Porco Assada' },
  { inputId: ITEM_IDS.FRANGO_CRU, outputId: ITEM_IDS.FRANGO_ASSADO, outputCount: 1, label: 'Frango Assado' },
  { inputId: ITEM_IDS.CARNEIRO_CRU, outputId: ITEM_IDS.CARNEIRO_ASSADO, outputCount: 1, label: 'Carne de Carneiro Assada' },
  { inputId: ITEM_IDS.BATATA, outputId: ITEM_IDS.BATATA_ASSADA, outputCount: 1, label: 'Batata Assada' },
  // Minerios esquentam/fundem na fornalha virando barra/gema
  // (pedido do Gilberto), igual ao Minecraft.
  { inputId: BLOCK_IDS.IRON_ORE, outputId: ITEM_IDS.IRON_INGOT, outputCount: 1, label: 'Barra de Ferro' },
  { inputId: BLOCK_IDS.GOLD_ORE, outputId: ITEM_IDS.GOLD_INGOT, outputCount: 1, label: 'Barra de Ouro' },
  { inputId: BLOCK_IDS.COAL_ORE, outputId: ITEM_IDS.COAL, outputCount: 1, label: 'Carvão' },
  { inputId: BLOCK_IDS.DIAMOND_ORE, outputId: ITEM_IDS.DIAMOND, outputCount: 1, label: 'Diamante' },
  { inputId: BLOCK_IDS.EMERALD_ORE, outputId: ITEM_IDS.EMERALD, outputCount: 1, label: 'Esmeralda' },
  { inputId: BLOCK_IDS.TOPAZ_ORE, outputId: ITEM_IDS.TOPAZ, outputCount: 1, label: 'Topázio' },
  { inputId: BLOCK_IDS.OPALA_ORE, outputId: ITEM_IDS.OPALA, outputCount: 1, label: 'Opala' },
  { inputId: BLOCK_IDS.CITRINO_ORE, outputId: ITEM_IDS.CITRINO, outputCount: 1, label: 'Citrino' },
  { inputId: BLOCK_IDS.QUARTZO_ROSA_ORE, outputId: ITEM_IDS.QUARTZO_ROSA, outputCount: 1, label: 'Quartzo Rosa' },
  { inputId: BLOCK_IDS.AMETISTA_ORE, outputId: ITEM_IDS.AMETISTA, outputCount: 1, label: 'Ametista' },
  { inputId: BLOCK_IDS.TURMALINA_ORE, outputId: ITEM_IDS.TURMALINA, outputCount: 1, label: 'Turmalina' },
  { inputId: BLOCK_IDS.AGUA_MARINHA_ORE, outputId: ITEM_IDS.AGUA_MARINHA, outputCount: 1, label: 'Água-Marinha' },
  { inputId: BLOCK_IDS.SAND, outputId: BLOCK_IDS.GLASS, outputCount: 1, label: 'Vidro Temperado' },
  { inputId: BLOCK_IDS.PEDRA_QUEBRADA, outputId: BLOCK_IDS.STONE, outputCount: 1, label: 'Pedra Lisa' },
  { inputId: BLOCK_IDS.LOG_PAU_BRASIL, outputId: ITEM_IDS.COAL, outputCount: 1, label: 'Carvão Vegetal' },
  { inputId: BLOCK_IDS.LOG_PALM, outputId: ITEM_IDS.COAL, outputCount: 1, label: 'Carvão Vegetal' },
];

export const FURNACE_FUELS: Record<number, number> = {
  [ITEM_IDS.COAL]: 36,
  [BLOCK_IDS.LOG_PAU_BRASIL]: 18,
  [BLOCK_IDS.LOG_PALM]: 18,
  [BLOCK_IDS.WOOD_PLANKS]: 13.5,
  [ITEM_IDS.STICK]: 5,
};

