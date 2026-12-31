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
  SNOW_PEAK: 25,
  FURNACE: 26,
  BED: 35,
  CHEST: 36,
  GRILL: 37,
  CROP_MILHO: 38,
  CROP_MANDIOCA: 39,
  TOMBSTONE: 40,
  LAVA: 41,
  BASALT: 42,
  // Minérios novos do Brasil (mina abandonada, cavernas fundas)
  OPALA_ORE: 43,
  CITRINO_ORE: 44,
  QUARTZO_ROSA_ORE: 45,
  // Plantas e cogumelos das dimensões (para poções)
  PLANTA_DOURADA: 46,
  COGUMELO_DOURADO: 47,
  PLANTA_SOMBRIA: 48,
  COGUMELO_SOMBRIO: 49,
  // Altar Final do Brasil Quest (Dimensão Sombria)
  ALTAR_FINAL: 50,
  // Farm e plantação (pedido do Gilberto): cercado, portão, terra arada,
  // broto e as plantações de comida.
  CERCA: 51,
  PORTAO: 52,
  PORTAO_ABERTO: 53,
  TERRA_ARADA: 54,
  BROTO: 55,
  CROP_TRIGO: 56,
  CROP_CENOURA: 57,
  CROP_BATATA: 58,
  CROP_ABOBORA: 59,
  CROP_MELANCIA: 60,
  CROP_FEIJAO: 61,
  CROP_ARROZ: 62,
  CROP_TOMATE: 63,
  // Cabeceira da cama colocada pelo jogador: a cama inteira ocupa 2
  // blocos (pé = BED, cabeceira = BED_CABECEIRA), igual ao Minecraft.
  BED_CABECEIRA: 64,
  // Molduras dos portais bonitinhos estilo Nether: estrutura 4x5
  // (moldura em volta, miolo 2x3). Não vão para a mão sozinhas.
  MOLDURA_RETORNO: 65,
  MOLDURA_TESOURO: 66,
  MOLDURA_SOMBRIA: 67,
  // Mina abandonada explorável (pedido do Gilberto): trilhos,
  // carrinhos de mina (um com baú de loot) e teia de aranha.
  TRILHO: 68,
  CARRINHO_MINA: 69,
  CARRINHO_BAU: 70,
  TEIA: 71,
  // Mesa de Construção (pedido do Gilberto): 4 madeiras fazem a mesa,
  // colocável no mundo; abrir mostra a grade 3x3 de montar receita.
  MESA_CONSTRUCAO: 72,
  // Mesa de Encantamento (pedido do Gilberto): feita na grade 3x3,
  // colocavel no mundo; abrir encanta (forca+velocidade) por topazio.
  MESA_ENCANTAMENTO: 73,
  // Pedra quebrada (cobblestone) igual ao Minecraft: quebrar a Pedra
  // Lisa da caverna/montanha dropa ela; coloca de volta e usa nas
  // receitas de pedra. Textura propria pixelada.
  PEDRA_QUEBRADA: 74,
  // Porta de madeira igual ao Minecraft: ocupa 2 blocos de altura
  // (baixo + cima), abre/fecha com E/direito/toque. Fechada e solida
  // (mob nao atravessa); aberta nao tem colisao.
  PORTA: 75,
  PORTA_CIMA: 76,
  PORTA_ABERTA: 77,
  PORTA_ABERTA_CIMA: 78,
  // Mesa de Fusao (bigorna): funde livro encantado no equipamento.
  MESA_FUSAO: 79,
  // Sistema de teto de casa (pedido do Gilberto): telhado inclinado
  // em 4 materiais x 4 direcoes. O item na mao e o primeiro de cada
  // material; ao colocar, o motor troca para a variante virada para
  // onde o jogador esta olhando. Quebrar devolve o item do material.
  TELHADO_BARRO_N: 80,
  TELHADO_BARRO_S: 81,
  TELHADO_BARRO_L: 82,
  TELHADO_BARRO_O: 83,
  TELHADO_MADEIRA_N: 84,
  TELHADO_MADEIRA_S: 85,
  TELHADO_MADEIRA_L: 86,
  TELHADO_MADEIRA_O: 87,
  TELHADO_PEDRA_N: 88,
  TELHADO_PEDRA_S: 89,
  TELHADO_PEDRA_L: 90,
  TELHADO_PEDRA_O: 91,
  TELHADO_PALHA_N: 92,
  TELHADO_PALHA_S: 93,
  TELHADO_PALHA_L: 94,
  TELHADO_PALHA_O: 95,
  // Blocos de construcao estilo Minecraft que faltavam.
  TIJOLO_PEDRA: 96,
  TABUA_ESCURA: 97,
  TABUA_CLARA: 98,
  BLOCO_QUARTZO: 99,
  // Energia da Brasa Viva (pedido do Gilberto): placa de pressao,
  // fio de energia, minerio novo bem diferente do redstone, pistao
  // e pistao grudento. IDs acima dos itens: o chunk guarda bloco em
  // 16 bits (Uint16Array), entao nao colide com item nenhum.
  // Direcoes do pistao: 0 norte (-z), 1 sul (+z), 2 leste (+x), 3 oeste (-x).
  PLACA_PRESSAO_MADEIRA: 282,
  PLACA_PRESSAO_PEDRA: 283,
  PLACA_PRESSAO_MADEIRA_PISADA: 312,
  PLACA_PRESSAO_PEDRA_PISADA: 313,
  FIO_BRASA_VIVA: 284,
  FIO_BRASA_VIVA_LIGADO: 285,
  BRASA_VIVA_ORE: 286,
  PISTAO_N: 287,
  PISTAO_S: 288,
  PISTAO_L: 289,
  PISTAO_O: 290,
  PISTAO_ESTICADO_N: 291,
  PISTAO_ESTICADO_S: 292,
  PISTAO_ESTICADO_L: 293,
  PISTAO_ESTICADO_O: 294,
  PISTAO_GRUDENTO_N: 295,
  PISTAO_GRUDENTO_S: 296,
  PISTAO_GRUDENTO_L: 297,
  PISTAO_GRUDENTO_O: 298,
  PISTAO_GRUDENTO_ESTICADO_N: 299,
  PISTAO_GRUDENTO_ESTICADO_S: 300,
  PISTAO_GRUDENTO_ESTICADO_L: 301,
  PISTAO_GRUDENTO_ESTICADO_O: 302,
  CABECA_PISTAO_N: 303,
  CABECA_PISTAO_S: 304,
  CABECA_PISTAO_L: 305,
  CABECA_PISTAO_O: 306,
  CABECA_PISTAO_GRUDENTO_N: 307,
  CABECA_PISTAO_GRUDENTO_S: 308,
  CABECA_PISTAO_GRUDENTO_L: 309,
  CABECA_PISTAO_GRUDENTO_O: 310,
  // Telhado novo estilo Hytale: 4 materiais x 6 pecas x 3 inclinacoes
  // x 4 direcoes = 288 variantes, IDs 320..607 (chunk guarda 16 bits).
  TELHADO_HYTALE_BASE: 320,
  // Sertao, deserto e cana (pedido do Gilberto): planta de cana na
  // margem da agua, cactos que espetam, blocos do chao seco.
  CANA_ACUCAR_BLOCO: 608,
  CACTO: 609,
  MANDACARU: 610,
  XIQUE_XIQUE: 611,
  ARBUSTO_SECO: 612,
  ARENITO: 613,
  TERRA_RACHADA: 614,
  TERRA_VERMELHA: 615,
  FOLHA_SECA: 616,
  PAREDE_TAIPA: 617,
  // Cavernas igual Minecraft, profundas (pedido do Gilberto):
  // pedra profunda escura nas profundezas, rocha-mae inquebravel
  // no fundo, estalactite/estalagmite, musgo e fruta brilhante
  // dos bolsoes exuberantes (secos, sem agua) e gerador da masmorra.
  PEDRA_PROFUNDA: 618,
  ROCHA_MAE: 619,
  ESTALACTITE: 620,
  ESTALAGMITE: 621,
  MUSGO_CAVERNA: 622,
  FRUTA_BRILHANTE: 623,
  GERADOR_MONSTROS: 624,
  // Tocha igual Minecraft: item/base no chao e variantes de parede
  // (a parede onde ela esta grudada: N=-z, S=+z, L=+x, O=-x).
  // Quebrar qualquer variante devolve a tocha base.
  TOCHA: 625,
  TOCHA_PAREDE_N: 626,
  TOCHA_PAREDE_S: 627,
  TOCHA_PAREDE_L: 628,
  TOCHA_PAREDE_O: 629,
  // Mesmas 5 posicoes, apagadas pelo VULTROX (sem chama; reacendem).
  TOCHA_APAGADA: 630,
  TOCHA_APAGADA_PAREDE_N: 631,
  TOCHA_APAGADA_PAREDE_S: 632,
  TOCHA_APAGADA_PAREDE_L: 633,
  TOCHA_APAGADA_PAREDE_O: 634,
  PEDRA_CLARA: 635,
  TELHA_AZUL: 636,
  BANDEIRA_BRASIL: 637,
  TAPETE_VERMELHO: 638,
  TRONO_REI: 639,
  // Trave do campo igual da vida real (pedido do Gilberto: "Tira as
  // traves de terra bota normal igual da vida real" — eram as traves
  // do campinho feitas de bloco de terra/grama): poste branco,
  // travessao branco e rede atras do gol (fundo/laterais e teto).
  TRAVE_POSTE: 640,
  TRAVE_TRAVESSAO: 641,
  REDE_GOL: 642,
  REDE_GOL_TETO: 643,
  // Vitrola de forro (pedido do Gilberto): bloco colocavel em casa
  // que toca em sequencia os discos do bau encostado nela.
  VITROLA: 644,
  // Funil (hopper) igual Minecraft: item/base apontando pra baixo e
  // variantes apontando pro lado (N=-z, S=+z, L=+x, O=-x), que e a
  // direcao do bau onde ele despeja. Quebrar devolve o funil base.
  FUNIL: 645,
  FUNIL_N: 646,
  FUNIL_S: 647,
  FUNIL_L: 648,
  FUNIL_O: 649,
  // Alcapao da mob-trap: piso de madeira que segura o jogador, mas
  // mob noturno pisa e cai direto (armadilha classica da farm).
  ALCAPAO: 650,
  // Minerio Caipira (imagem do Gilberto): pedra com dourado, usado
  // pra criar/melhorar o Guardiao Caipira e o Escudo Caipira.
  MINERIO_CAIPIRA_ORE: 651,
  // Pirata e Cristal (pedido do Gilberto): cristal luminoso da
  // Caverna de Cristal (ilumina e segura spawn) e Minério Estrela,
  // que nasce na caverna e cai do céu na Chuva de Meteoros.
  CRISTAL_LUMINOSO: 652,
  MINERIO_ESTRELA_ORE: 653,
  // Addon Sobrevivência no Oceano (addon-oceano · 15/12): purificador
  // de água do mar, bloco colocável que destila água potável.
  PURIFICADOR_AGUA: 654,
  // Mar vivo (pedido do Gilberto 16/12): fundo do mar bonito.
  CORAL: 655,
  ALGA_MARINHA: 656,
  ESTRELA_DO_MAR: 657,
  // Biomas novos igual Minecraft + brasileiros (pedido do Gilberto
  // 17/12): carvalho escuro, betula, cerejeira, selva de bambu,
  // manguezal, campo de flores e mata de pinheiros.
  LOG_CARVALHO_ESCURO: 658,
  FOLHA_CARVALHO_ESCURO: 659,
  LOG_BETULA: 660,
  FOLHA_BETULA: 661,
  LOG_CEREJEIRA: 662,
  FOLHA_CEREJEIRA: 663,
  BAMBU_GRANDE: 664,
  FOLHA_SELVA: 665,
  LOG_MANGUE: 666,
  FOLHA_MANGUE: 667,
  FLOR_CAMPO: 668,
  LOG_PINHEIRO: 669,
  FOLHA_PINHEIRO: 670,
  GRAMA_FLORIDA: 671,
  // Pantanal Brasileiro (pedido do Gilberto 17/12, capa dele):
  // madeira exclusiva, folha e flor-do-pantanal (vitoria-regia).
  LOG_PANTANAL: 672,
  FOLHA_PANTANAL: 673,
  FLOR_PANTANAL: 674,
  TABUA_PANTANAL: 675,
  // Bau escondido da cachoeira do Pantanal: bloco bem diferente,
  // exclusivo, nao craftavel (so achando o bau raro).
  BLOCO_CRISTAL_PANTANAL: 676,
  // Minério do Portal (28/12): pedra com cristal roxo/dourado nas
  // cavernas. Quebrar dropa o Cristal do Portal, que abre os
  // portais na Mesa de Construção — nada de bloco de portal
  // pronto nascendo no mundo.
  MINERIO_PORTAL_ORE: 769,
  // Gruta Gelada (18/12): gelo quebradico do lago da gruta na
  // montanha — ficar PARADO em cima racha em 2 estagios visiveis
  // e quebra (cai na agua gelada embaixo); fora dele, recongela.
  // Cristal de gelo coletavel nas paredes da gruta.
  GELO_QUEBRADICO: 683,
  GELO_RACHADO_1: 684,
  GELO_RACHADO_2: 685,
  CRISTAL_GELO_BLOCO: 686,
  // TNT media e forte (19/12): blocos explosivos acendidos com o
  // isqueiro; as versoes ACESA sao o pavio queimando (pisca e explode).
  TNT_MEDIA: 688,
  TNT_FORTE: 689,
  TNT_MEDIA_ACESA: 690,
  TNT_FORTE_ACESA: 691,
  // Conjuntos novos 19/12 (print do Gilberto): couro/esmeralda/ametista/
  // rubi negro/sombrio/gelo/real azul&ouro/demonio — ids novos, save intacto.
  CAPACETE_COURO: 692,
  PEITORAL_COURO: 693,
  CALCA_COURO: 694,
  BOTAS_COURO: 695,
  ESPADA_COURO: 696,
  PICARETA_COURO: 697,
  MACHADO_COURO: 698,
  PA_COURO: 699,
  ARCO_COURO: 700,
  CAPACETE_ESMERALDA: 701,
  PEITORAL_ESMERALDA: 702,
  CALCA_ESMERALDA: 703,
  BOTAS_ESMERALDA: 704,
  ESPADA_ESMERALDA: 705,
  PICARETA_ESMERALDA: 706,
  MACHADO_ESMERALDA: 707,
  PA_ESMERALDA: 708,
  ARCO_ESMERALDA: 709,
  CAPACETE_AMETISTA: 710,
  PEITORAL_AMETISTA: 711,
  CALCA_AMETISTA: 712,
  BOTAS_AMETISTA: 713,
  ESPADA_AMETISTA: 714,
  PICARETA_AMETISTA: 715,
  MACHADO_AMETISTA: 716,
  PA_AMETISTA: 717,
  ARCO_AMETISTA: 718,
  CAPACETE_RUBI_NEGRO: 719,
  PEITORAL_RUBI_NEGRO: 720,
  CALCA_RUBI_NEGRO: 721,
  BOTAS_RUBI_NEGRO: 722,
  ESPADA_RUBI_NEGRO: 723,
  PICARETA_RUBI_NEGRO: 724,
  MACHADO_RUBI_NEGRO: 725,
  PA_RUBI_NEGRO: 726,
  ARCO_RUBI_NEGRO: 727,
  CAPACETE_SOMBRIO: 728,
  PEITORAL_SOMBRIO: 729,
  CALCA_SOMBRIO: 730,
  BOTAS_SOMBRIO: 731,
  ESPADA_SOMBRIO: 732,
  PICARETA_SOMBRIO: 733,
  MACHADO_SOMBRIO: 734,
  PA_SOMBRIO: 735,
  ARCO_SOMBRIO: 736,
  CAPACETE_GELO: 737,
  PEITORAL_GELO: 738,
  CALCA_GELO: 739,
  BOTAS_GELO: 740,
  ESPADA_GELO: 741,
  PICARETA_GELO: 742,
  MACHADO_GELO: 743,
  PA_GELO: 744,
  ARCO_GELO: 745,
  CAPACETE_REAL_AZUL_OURO: 746,
  PEITORAL_REAL_AZUL_OURO: 747,
  CALCA_REAL_AZUL_OURO: 748,
  BOTAS_REAL_AZUL_OURO: 749,
  ESPADA_REAL_AZUL_OURO: 750,
  PICARETA_REAL_AZUL_OURO: 751,
  MACHADO_REAL_AZUL_OURO: 752,
  PA_REAL_AZUL_OURO: 753,
  ARCO_REAL_AZUL_OURO: 754,
  CAPACETE_DEMONIO: 755,
  PEITORAL_DEMONIO: 756,
  CALCA_DEMONIO: 757,
  BOTAS_DEMONIO: 758,
  ESPADA_DEMONIO: 759,
  PICARETA_DEMONIO: 760,
  MACHADO_DEMONIO: 761,
  PA_DEMONIO: 762,
  ARCO_DEMONIO: 763,
  // Guerra de Bolas de Gelo (evento do dono, 19/12)
  BOLA_GELO: 764,
  // Biomas novos 25/12: Floresta de Outono + Floresta Tropical Profunda.
  FOLHA_OUTONO: 765,
  FOLHA_OUTONO_VERMELHA: 766,
  COGUMELO_VERMELHO: 767,
  CIPO: 768,
} as const;

/** TNT colocada (media ou forte, acesa ou nao)? */
export function ehTnt(id: number): boolean {
  return id >= BLOCK_IDS.TNT_MEDIA && id <= BLOCK_IDS.TNT_FORTE_ACESA;
}
/** TNT com o pavio queimando? */
export function ehTntAcesa(id: number): boolean {
  return id === BLOCK_IDS.TNT_MEDIA_ACESA || id === BLOCK_IDS.TNT_FORTE_ACESA;
}
/** Tronco de arvore natural (quebrar um derruba a arvore inteira)? */
export function ehTroncoArvore(id: number): boolean {
  return id === BLOCK_IDS.LOG_PAU_BRASIL || id === BLOCK_IDS.LOG_PALM ||
    id === BLOCK_IDS.LOG_CARVALHO_ESCURO || id === BLOCK_IDS.LOG_BETULA ||
    id === BLOCK_IDS.LOG_CEREJEIRA || id === BLOCK_IDS.LOG_MANGUE ||
    id === BLOCK_IDS.LOG_PINHEIRO || id === BLOCK_IDS.LOG_PANTANAL;
}
/** Folha de arvore (some sozinha sem tronco por perto, dropa muda)? */
export function ehFolhaArvore(id: number): boolean {
  return id === BLOCK_IDS.LEAVES_GREEN || id === BLOCK_IDS.LEAVES_IPE_YELLOW ||
    id === BLOCK_IDS.LEAVES_IPE_PURPLE || id === BLOCK_IDS.FOLHA_SECA ||
    id === BLOCK_IDS.FOLHA_CARVALHO_ESCURO || id === BLOCK_IDS.FOLHA_BETULA ||
    id === BLOCK_IDS.FOLHA_CEREJEIRA || id === BLOCK_IDS.FOLHA_SELVA ||
    id === BLOCK_IDS.FOLHA_MANGUE || id === BLOCK_IDS.FOLHA_PINHEIRO ||
    id === BLOCK_IDS.FOLHA_PANTANAL || id === BLOCK_IDS.FOLHA_OUTONO ||
    id === BLOCK_IDS.FOLHA_OUTONO_VERMELHA;
}

/** Gelo da Gruta Gelada (inteiro ou rachado)? */
export function ehGeloQuebradico(id: number): boolean {
  return id >= BLOCK_IDS.GELO_QUEBRADICO && id <= BLOCK_IDS.GELO_RACHADO_2;
}

/** Funil colocado (qualquer direcao)? */
export function ehFunil(id: number): boolean {
  return id >= BLOCK_IDS.FUNIL && id <= BLOCK_IDS.FUNIL_O;
}
/** Direcao do funil: -1 baixo, 0 N, 1 S, 2 L, 3 O. */
export function direcaoFunil(id: number): number {
  return ehFunil(id) ? id - BLOCK_IDS.FUNIL - 1 : -1;
}
/** Vetor da direcao do funil (para onde ele despeja). */
export function vetorFunil(id: number): [number, number, number] {
  switch (direcaoFunil(id)) {
    case 0: return [0, 0, -1];
    case 1: return [0, 0, 1];
    case 2: return [1, 0, 0];
    case 3: return [-1, 0, 0];
    default: return [0, -1, 0];
  }
}

/** Peca da trave do campo (poste/travessao/rede)? */
export function ehTraveGol(id: number): boolean {
  return id >= BLOCK_IDS.TRAVE_POSTE && id <= BLOCK_IDS.REDE_GOL_TETO;
}

/** Tocha colocada (chao ou parede)? */
export function ehTocha(id: number): boolean {
  return id >= BLOCK_IDS.TOCHA && id <= BLOCK_IDS.TOCHA_APAGADA_PAREDE_O;
}
export function ehTochaAcesa(id: number): boolean {
  return id >= BLOCK_IDS.TOCHA && id <= BLOCK_IDS.TOCHA_PAREDE_O;
}
export function ehTochaApagada(id: number): boolean {
  return id >= BLOCK_IDS.TOCHA_APAGADA && id <= BLOCK_IDS.TOCHA_APAGADA_PAREDE_O;
}
/** Direcao da parede da tocha: -1 chao, 0 N, 1 S, 2 L, 3 O. */
export function direcaoTocha(id: number): number {
  return ehTocha(id) ? ((id - BLOCK_IDS.TOCHA) % 5) - 1 : -1;
}

/** Cactos que espetam quem encosta (igual Minecraft). */
export function ehCacto(id: number): boolean {
  return id === BLOCK_IDS.CACTO || id === BLOCK_IDS.MANDACARU ||
    id === BLOCK_IDS.XIQUE_XIQUE;
}

/** Direcao do telhado ANTIGO: 0 norte (-z), 1 sul (+z), 2 leste (+x), 3 oeste (-x).
 *  Os IDs 80..95 sao so para converter mundo/inventario antigos: o
 *  telhado inclinado velho saiu do jogo a pedido do Gilberto. */
export const TELHADO_BASES = [
] as const;
export function ehTelhado(id: number): boolean {
  return id >= BLOCK_IDS.TELHADO_BARRO_N && id <= BLOCK_IDS.TELHADO_PALHA_O;
}
export function telhadoBase(id: number): number {
  return ehTelhado(id) ? BLOCK_IDS.TELHADO_BARRO_N + Math.floor((id - BLOCK_IDS.TELHADO_BARRO_N) / 4) * 4 : id;
}
export function telhadoNaDirecao(baseOuVariante: number, direcao: number): number {
  return telhadoBase(baseOuVariante) + ((direcao % 4) + 4) % 4;
}
export function direcaoTelhado(id: number): number {
  return ehTelhado(id) ? (id - BLOCK_IDS.TELHADO_BARRO_N) % 4 : 0;
}
/** Bloco cheio do mesmo material para telhado antigo ja colocado:
 *  a casa nao fica com buraco quando o mundo antigo abre. */
export function telhadoEquivalente(id: number): number {
  if (!ehTelhado(id)) return id;
  const material = Math.floor((id - BLOCK_IDS.TELHADO_BARRO_N) / 4);
  return [
    BLOCK_IDS.CLAY_TILE,
    BLOCK_IDS.WOOD_PLANKS,
    BLOCK_IDS.TIJOLO_PEDRA,
    BLOCK_IDS.TABUA_CLARA,
  ][material];
}
export const converterTelhadoAntigo = telhadoEquivalente;

// =====================================================================
// Telhado novo estilo Hytale (pedido do Gilberto): pecas grossas
// dedicadas, nada fininho. Um item por material; a peca colocada
// guarda material + forma + inclinacao + direcao no ID do bloco.
// Pecas: 0 reta, 1 canto externo, 2 canto interno (vale),
//        3 cumeeira, 4 topo plano, 5 acabamento de beiral.
// Inclinacoes: 0 suave, 1 45 graus, 2 ingreme (combinam em camadas).
// Direcao: reta/beiral = lado alto (0 N, 1 S, 2 L, 3 O);
//          cantos = canto alto (0 NO, 1 NE, 2 SE, 3 SO);
//          cumeeira = eixo (0 norte-sul, 1 leste-oeste); plano = 0.
// =====================================================================
export const TELHADO_MATERIAIS = ['Barro', 'Madeira', 'Pedra', 'Palha'] as const;
export const TELHADO_PECAS = [
  'Reta', 'Canto externo', 'Canto interno', 'Cumeeira', 'Topo plano', 'Beiral',
] as const;
export const TELHADO_INCLINACOES = ['Suave', '45°', 'Íngreme'] as const;
export const TELHADO_PECA = {
  RETA: 0, CANTO_EXTERNO: 1, CANTO_INTERNO: 2,
  CUMEEIRA: 3, TOPO_PLANO: 4, BEIRAL: 5,
} as const;
export const TELHADO_HYTALE_TOTAL = 4 * 6 * 3 * 4;

export interface InfoTelhadoNovo {
  material: number;
  peca: number;
  inclinacao: number;
  direcao: number;
}
export function ehTelhadoNovo(id: number): boolean {
  return id >= BLOCK_IDS.TELHADO_HYTALE_BASE &&
    id < BLOCK_IDS.TELHADO_HYTALE_BASE + TELHADO_HYTALE_TOTAL;
}
export function infoTelhadoNovo(id: number): InfoTelhadoNovo | null {
  if (!ehTelhadoNovo(id)) return null;
  const n = id - BLOCK_IDS.TELHADO_HYTALE_BASE;
  return {
    direcao: n % 4,
    inclinacao: Math.floor(n / 4) % 3,
    peca: Math.floor(n / 12) % 6,
    material: Math.floor(n / 72),
  };
}
export function telhadoNovoId(
  material: number, peca: number, inclinacao: number, direcao: number,
): number {
  const m = ((material % 4) + 4) % 4;
  const p = ((peca % 6) + 6) % 6;
  const i = ((inclinacao % 3) + 3) % 3;
  const d = ((direcao % 4) + 4) % 4;
  return BLOCK_IDS.TELHADO_HYTALE_BASE + ((m * 6 + p) * 3 + i) * 4 + d;
}
/** Gira uma peca do telhado novo junto com a planta do livro. */
export function girarTelhadoNovo(id: number, rotacao: number): number {
  const info = infoTelhadoNovo(id);
  if (!info) return id;
  const r = ((rotacao % 4) + 4) % 4;
  if (r === 0 || info.peca === TELHADO_PECA.TOPO_PLANO) return id;
  let direcao = info.direcao;
  if (info.peca === TELHADO_PECA.CANTO_EXTERNO || info.peca === TELHADO_PECA.CANTO_INTERNO) {
    direcao = (info.direcao + r) % 4; // NO -> NE -> SE -> SO
  } else if (info.peca === TELHADO_PECA.CUMEEIRA) {
    direcao = (info.direcao + r) % 2; // eixo N-S <-> L-O
  } else {
    const ordem = [0, 2, 1, 3]; // N -> L -> S -> O
    direcao = ordem[(ordem.indexOf(info.direcao) + r) % 4];
  }
  return telhadoNovoId(info.material, info.peca, info.inclinacao, direcao);
}

export function ehPlacaPressao(id: number): boolean {
  return id === BLOCK_IDS.PLACA_PRESSAO_MADEIRA || id === BLOCK_IDS.PLACA_PRESSAO_PEDRA ||
    id === BLOCK_IDS.PLACA_PRESSAO_MADEIRA_PISADA || id === BLOCK_IDS.PLACA_PRESSAO_PEDRA_PISADA;
}
export function placaPressaoBase(id: number): number {
  if (id === BLOCK_IDS.PLACA_PRESSAO_MADEIRA_PISADA) return BLOCK_IDS.PLACA_PRESSAO_MADEIRA;
  if (id === BLOCK_IDS.PLACA_PRESSAO_PEDRA_PISADA) return BLOCK_IDS.PLACA_PRESSAO_PEDRA;
  return id;
}
export function placaPressaoPisada(id: number): number {
  return placaPressaoBase(id) === BLOCK_IDS.PLACA_PRESSAO_PEDRA
    ? BLOCK_IDS.PLACA_PRESSAO_PEDRA_PISADA
    : BLOCK_IDS.PLACA_PRESSAO_MADEIRA_PISADA;
}
export function ehFioBrasaViva(id: number): boolean {
  return id === BLOCK_IDS.FIO_BRASA_VIVA || id === BLOCK_IDS.FIO_BRASA_VIVA_LIGADO;
}
export interface InfoPistao { grudento: boolean; esticado: boolean; direcao: number; base: number }
export function infoPistao(id: number): InfoPistao | null {
  if (id >= BLOCK_IDS.PISTAO_N && id <= BLOCK_IDS.PISTAO_GRUDENTO_ESTICADO_O) {
    const faixa = Math.floor((id - BLOCK_IDS.PISTAO_N) / 4);
    return {
      grudento: faixa >= 2,
      esticado: faixa % 2 === 1,
      direcao: (id - BLOCK_IDS.PISTAO_N) % 4,
      base: faixa >= 2 ? BLOCK_IDS.PISTAO_GRUDENTO_N : BLOCK_IDS.PISTAO_N,
    };
  }
  return null;
}
export function ehPistao(id: number): boolean { return infoPistao(id) !== null; }
export function pistaoNaDirecao(grudento: boolean, esticado: boolean, direcao: number): number {
  const base = grudento
    ? (esticado ? BLOCK_IDS.PISTAO_GRUDENTO_ESTICADO_N : BLOCK_IDS.PISTAO_GRUDENTO_N)
    : (esticado ? BLOCK_IDS.PISTAO_ESTICADO_N : BLOCK_IDS.PISTAO_N);
  return base + ((direcao % 4) + 4) % 4;
}
export function ehCabecaPistao(id: number): boolean {
  return id >= BLOCK_IDS.CABECA_PISTAO_N && id <= BLOCK_IDS.CABECA_PISTAO_GRUDENTO_O;
}
export function cabecaPistao(grudento: boolean, direcao: number): number {
  return (grudento ? BLOCK_IDS.CABECA_PISTAO_GRUDENTO_N : BLOCK_IDS.CABECA_PISTAO_N) +
    ((direcao % 4) + 4) % 4;
}
export function ehComponenteEnergia(id: number): boolean {
  return ehPlacaPressao(id) || ehFioBrasaViva(id) || ehPistao(id) || ehCabecaPistao(id);
}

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
  CHAVE_SOMBRIA: 143,
  AMETISTA: 144,
  TURMALINA: 145,
  AGUA_MARINHA: 146,
  IRON_LEGGINGS: 147,
  GOLD_LEGGINGS: 148,
  WOOD_LEGGINGS: 149,
  // Gemas novas do Brasil (mina abandonada)
  OPALA: 150,
  CITRINO: 151,
  QUARTZO_ROSA: 152,
  // Plantas e cogumelos das dimensões
  ERVA_DOURADA: 153,
  COGUMELO_DOURADO_ITEM: 154,
  FLOR_SOMBRIA: 155,
  COGUMELO_SOMBRIO_ITEM: 156,
  // Poções (feitas com as plantas das dimensões)
  POCAO_CURAR: 157,
  POCAO_FORCA: 158,
  POCAO_VELOCIDADE: 159,
  // Recompensas lendárias de zerar o Brasil Quest
  COROA_DO_BRASIL: 160,
  ESPADA_LENDARIA_BRASIL: 161,
  PEITORAL_LENDARIO_BRASIL: 162,
  // Ferramentas e armaduras das gemas novas
  PICARETA_CITRINO: 163,
  ESPADA_OPALA: 164,
  PEITORAL_QUARTZO_ROSA: 165,
  CAPACETE_QUARTZO_ROSA: 166,
  // Chave para invocar o Rei Boitatá no Altar Final
  CHAVE_DO_BRASIL: 167,
  // Baldes (ids altos para não colidir com farms/pás/baú em andamento)
  BUCKET: 195,
  WATER_BUCKET: 196,
  LAVA_BUCKET: 197,
  // Pás para cavar o chão (pedra/ferro/ouro/diamante; a de madeira é a 105).
  // IDs 209+ para não colidir com lã/comidas/sementes da farm (168-208).
  STONE_SHOVEL: 209,
  IRON_SHOVEL: 210,
  GOLD_SHOVEL: 211,
  DIAMOND_SHOVEL: 212,
  // Lã das ovelhas (uma de cada cor; a dourada é a rara)
  LA_BRANCA: 168,
  LA_PRETA: 169,
  LA_MARROM: 170,
  LA_CINZA: 171,
  LA_ROSA: 172,
  LA_DOURADA: 173,
  // Comidas e drops dos animais da farm
  BIFE_CRU: 174,
  BIFE_ASSADO: 175,
  PORCO_CRU: 176,
  PORCO_ASSADO: 177,
  FRANGO_CRU: 178,
  FRANGO_ASSADO: 179,
  OVO: 180,
  LEITE: 181,
  COURO: 182,
  PENA: 183,
  CARNEIRO_CRU: 184,
  CARNEIRO_ASSADO: 185,
  ENXADA: 186,
  // Sementes de todas as comidas plantáveis
  SEMENTE_MILHO: 187,
  SEMENTE_MANDIOCA: 188,
  SEMENTE_TRIGO: 189,
  SEMENTE_CENOURA: 190,
  SEMENTE_BATATA: 191,
  SEMENTE_ABOBORA: 192,
  SEMENTE_MELANCIA: 193,
  SEMENTE_FEIJAO: 194,
  SEMENTE_ARROZ: 213, // 195-197 são os baldes
  SEMENTE_TOMATE: 214,
  // Comidas colhidas na plantação
  MILHO: 215,
  MANDIOCA: 198,
  TRIGO: 199,
  CENOURA: 200,
  BATATA: 201,
  ABOBORA: 202,
  MELANCIA: 203,
  FEIJAO: 204,
  ARROZ: 205,
  TOMATE: 206,
  PAO: 207,
  BATATA_ASSADA: 208,
  // Máquina de cortar árvores (motosserra), pedido do Gilberto.
  MOTOSSERRA: 216,
  // Livro Guia dos Portais (pedido do Gilberto): ensina os dois portais.
  LIVRO_PORTAIS: 217,
  // Lendário da Dimensão Dourada (Guardião Dourado, pedido do Gilberto)
  CORACAO_DOURADO: 218,
  ESPADA_DOURADA_LENDARIA: 219,
  PEITORAL_DOURADO_LENDARIO: 220,
  COROA_DOURADA: 221,
  // Arco e flecha do esqueleto arqueiro (pedido do Gilberto)
  ARCO: 222,
  FLECHA: 223,
  // Pets, montaria e itens estilo Minecraft (pedido do Gilberto)
  SELA_COURO: 224,
  COLEIRA: 225,
  CENOURA_NO_PALITO: 226,
  // Lendários bem raros, escondidos em lugar difícil (mina/vulcão/dimensões)
  PICARETA_LENDARIA_MINA: 227,
  ESPADA_LENDARIA_TROVAO: 228,
  BOTAS_LENDARIAS_VENTO: 229,
  // Mudas de árvore e farinha de osso (pedido do Gilberto): plantar a
  // muda na terra/grama e ela cresce virando árvore igual ao Minecraft.
  MUDA_PAU_BRASIL: 230,
  MUDA_COQUEIRO: 231,
  FARINHA_OSSO: 232,
  // Livros encantados (troca com o aldeao bibliotecario; funde na
  // Mesa de Fusao para encantar espada, picareta e armadura).
  LIVRO_DANO: 233,
  LIVRO_PROTECAO: 234,
  LIVRO_VELOCIDADE: 235,
  LIVRO_DURABILIDADE: 236,
  // Encantamentos do Minecraft em livro (pedido do Gilberto):
  // troca com aldeao e funde no equipamento certo na mesa.
  LIVRO_EFICIENCIA: 237,
  LIVRO_FORTUNA: 238,
  LIVRO_TOQUE_SUAVE: 239,
  LIVRO_CHAMA: 240,
  LIVRO_INFINIDADE: 241,
  LIVRO_PODER: 242,
  LIVRO_REPULSAO: 243,
  LIVRO_ASPECTO_FLAMEJANTE: 244,
  LIVRO_SAQUE: 245,
  LIVRO_RESPIRACAO: 246,
  LIVRO_AGILIDADE_AQUATICA: 247,
  LIVRO_PASSOS_GELADOS: 248,
  LIVRO_ESPINHOS: 249,
  LIVRO_REMENDO: 250,
  LIVRO_QUEDA_SUAVE: 251,
  LIVRO_PROTECAO_FOGO: 252,
  LIVRO_PROTECAO_PROJETEIS: 253,
  LIVRO_IMPACTO: 254,
  LIVRO_JULGAMENTO: 255,
  LIVRO_RUINA_ARTROPODES: 256,
  // Livros de construcao e de farms (pedido do Gilberto): todo mundo
  // ganha os dois ao entrar no mundo e escolhe a estrutura para fazer.
  LIVRO_CONSTRUCAO: 257,
  LIVRO_FARMS: 258,
  // Itens estilo Minecraft que faltavam (textura propria).
  PAPEL: 259,
  LIVRO_COMUM: 260,
  CANA_ACUCAR: 261,
  ACUCAR: 262,
  ARGILA: 263,
  TIJOLO_ITEM: 264,
  TESOURA: 265,
  ISQUEIRO: 266,
  BUSSOLA: 267,
  RELOGIO: 268,
  MAPA_ITEM: 269,
  MACA_DOURADA: 270,
  BOLO: 271,
  BISCOITO: 272,
  TORTA_ABOBORA: 273,
  ENSOPADO_COGUMELO: 274,
  FRASCO_VIDRO: 275,
  POLVORA: 276,
  REDSTONE: 277,
  OLHO_ARANHA: 278,
  QUARTZO: 279,
  PLACA_MADEIRA: 280,
  MACA: 281,
  // Cristal do minerio de energia proprio do Brasilcraft: verde-azulado
  // brilhante, nada de po vermelho igual ao redstone.
  CRISTAL_BRASA_VIVA: 311,
  // Telhado novo estilo Hytale: um item por material (a peca certa
  // e detectada ao colocar) + ferramenta que monta o telhado inteiro.
  TELHADO_BARRO_ITEM: 314,
  TELHADO_MADEIRA_ITEM: 315,
  TELHADO_PEDRA_ITEM: 316,
  TELHADO_PALHA_ITEM: 317,
  MONTADOR_TELHADO: 318,
  // Drop do VULTROX, o mob noturno roxo: essencia colecionavel que
  // tambem vira Pocao de Velocidade no craft (ver crafting.ts).
  ESSENCIA_VULTROX: 319,
  FRAGMENTO_SOMBRIO: 319,
  ESPETINHO: 320,
  FEIJOADA: 321,
  HAMBURGUER: 322,
  PIZZA: 323,
  PASTEL: 324,
  COXINHA: 325,
  ACAI: 326,
  GUARANA: 327,
  SUCO_LARANJA: 328,
  BRIGADEIRO: 329,
  QUEIJO: 330,
  SORVETE: 331,
  BANANA: 332,
  ESCUDO_BRASIL: 333,
  ESCUDO_ROXO_REAL: 334,
  CAPACETE_BRASIL: 335,
  CALCA_BRASIL: 336,
  BOTAS_BRASIL: 337,
  CALCA_DOURADA_LENDARIA: 338,
  BOTAS_DOURADAS_LENDARIAS: 339,
  // Discos colecionaveis da vitrola: premios de exploracao (vila,
  // sertao, Capital, mina/masmorra, navio e VULTROX), nunca da Loja.
  DISCO_FORRO_VILA: 340,
  DISCO_BAIAO_SERTAO: 341,
  DISCO_XOTE_CAPITAL: 342,
  DISCO_FREVO_FESTA: 343,
  DISCO_SAMBA_RIO: 344,
  DISCO_BOSSA_PRAIA: 345,
  // Drop do VULTROX: segura na mão principal ou esquerda; ao morrer
  // ele é consumido e salva o jogador, igual ao Minecraft.
  TOTEM_IMORTALIDADE: 346,
  // Mudas de cada bioma (pedido do Gilberto): folha da arvore do
  // bioma dropa a muda dela, planta e cresce igual Minecraft.
  MUDA_IPE_AMARELO: 347,
  MUDA_IPE_ROXO: 348,
  MUDA_MANGUEIRA: 349,
  MUDA_JATOBA: 350,
  MUDA_ARAUCARIA: 351,
  MUDA_UMBUZEIRO: 352,
  MINERIO_CAIPIRA: 353,
  ESCUDO_CAIPIRA: 354,
  CRISTAL_ESTELAR: 355,
  ESPADA_CAPITAO: 356,
  CHAVE_GUARDIAO: 357,
  // Mumie e Piramide (imagem do Gilberto 16/12): drops da mumia,
  // chave da tumba e recompensas do Farao Supremo.
  TECIDO_ANTIGO: 358,
  FRAGMENTO_MAGICO: 359,
  CHAVE_DOURADA_TUMBA: 360,
  ESPADA_ANCESTRAL: 361,
  CAPACETE_FARAO: 362,
  PEITORAL_FARAO: 363,
  CALCA_FARAO: 364,
  BOTAS_FARAO: 365,
  // Itens do addon Sobrevivência no Oceano. IDs 655+ porque item e
  // bloco dividem o mesmo espaço numérico (chunk guarda 16 bits).
  VARA_PESCA: 655,
  GARRAFA_VAZIA: 656,
  GARRAFA_AGUA_MAR: 657,
  GARRAFA_AGUA_POTAVEL: 658,
  // TESOUROS DAS CACHOEIRAS (foto que o Gilberto trouxe do
  // ChatGPT, 17/12): 5 itens lendarios, dourado + azul agua,
  // NAO craftaveis — so no bau escondido da cachoeira do Pantanal.
  COROA_CACHOEIRAS: 677,
  CETRO_CACHOEIRAS: 678,
  VARA_LENDARIA_PESCA: 679,
  POCAO_VIDA_DIVINA: 680,
  CRISTAL_CACHOEIRA: 681,
  // Drop do Guarda-Chuva do Brejo (mob do Pantanal, foto do
  // Gilberto 17/12): lama com raio, usada pra deixar lento.
  LAMA_CONDUTORA: 682,
  // Cristal do Portal (28/12): sai do Minério do Portal minerado
  // na caverna e abre o Portal do Tesouro/Sombrio na mesa.
  CRISTAL_PORTAL: 770,
  // Cristal de Gelo da Gruta Gelada (18/12): coletado quebrando os
  // cristais da gruta; material raro de exploracao.
  CRISTAL_GELO: 687,

  // Conjuntos 692-763 + Bola de Gelo 764: itens no mesmo espaco numerico.
  CAPACETE_COURO: 692,
  PEITORAL_COURO: 693,
  CALCA_COURO: 694,
  BOTAS_COURO: 695,
  ESPADA_COURO: 696,
  PICARETA_COURO: 697,
  MACHADO_COURO: 698,
  PA_COURO: 699,
  ARCO_COURO: 700,
  CAPACETE_ESMERALDA: 701,
  PEITORAL_ESMERALDA: 702,
  CALCA_ESMERALDA: 703,
  BOTAS_ESMERALDA: 704,
  ESPADA_ESMERALDA: 705,
  PICARETA_ESMERALDA: 706,
  MACHADO_ESMERALDA: 707,
  PA_ESMERALDA: 708,
  ARCO_ESMERALDA: 709,
  CAPACETE_AMETISTA: 710,
  PEITORAL_AMETISTA: 711,
  CALCA_AMETISTA: 712,
  BOTAS_AMETISTA: 713,
  ESPADA_AMETISTA: 714,
  PICARETA_AMETISTA: 715,
  MACHADO_AMETISTA: 716,
  PA_AMETISTA: 717,
  ARCO_AMETISTA: 718,
  CAPACETE_RUBI_NEGRO: 719,
  PEITORAL_RUBI_NEGRO: 720,
  CALCA_RUBI_NEGRO: 721,
  BOTAS_RUBI_NEGRO: 722,
  ESPADA_RUBI_NEGRO: 723,
  PICARETA_RUBI_NEGRO: 724,
  MACHADO_RUBI_NEGRO: 725,
  PA_RUBI_NEGRO: 726,
  ARCO_RUBI_NEGRO: 727,
  CAPACETE_SOMBRIO: 728,
  PEITORAL_SOMBRIO: 729,
  CALCA_SOMBRIO: 730,
  BOTAS_SOMBRIO: 731,
  ESPADA_SOMBRIO: 732,
  PICARETA_SOMBRIO: 733,
  MACHADO_SOMBRIO: 734,
  PA_SOMBRIO: 735,
  ARCO_SOMBRIO: 736,
  CAPACETE_GELO: 737,
  PEITORAL_GELO: 738,
  CALCA_GELO: 739,
  BOTAS_GELO: 740,
  ESPADA_GELO: 741,
  PICARETA_GELO: 742,
  MACHADO_GELO: 743,
  PA_GELO: 744,
  ARCO_GELO: 745,
  CAPACETE_REAL_AZUL_OURO: 746,
  PEITORAL_REAL_AZUL_OURO: 747,
  CALCA_REAL_AZUL_OURO: 748,
  BOTAS_REAL_AZUL_OURO: 749,
  ESPADA_REAL_AZUL_OURO: 750,
  PICARETA_REAL_AZUL_OURO: 751,
  MACHADO_REAL_AZUL_OURO: 752,
  PA_REAL_AZUL_OURO: 753,
  ARCO_REAL_AZUL_OURO: 754,
  CAPACETE_DEMONIO: 755,
  PEITORAL_DEMONIO: 756,
  CALCA_DEMONIO: 757,
  BOTAS_DEMONIO: 758,
  ESPADA_DEMONIO: 759,
  PICARETA_DEMONIO: 760,
  MACHADO_DEMONIO: 761,
  PA_DEMONIO: 762,
  ARCO_DEMONIO: 763,
  BOLA_GELO: 764,
} as const;

export const ITENS_TELHADO = [
  ITEM_IDS.TELHADO_BARRO_ITEM,
  ITEM_IDS.TELHADO_MADEIRA_ITEM,
  ITEM_IDS.TELHADO_PEDRA_ITEM,
  ITEM_IDS.TELHADO_PALHA_ITEM,
] as const;
export function itemTelhadoPorMaterial(material: number): number {
  return ITENS_TELHADO[((material % 4) + 4) % 4];
}
export function materialPorItemTelhado(id: number): number {
  return (ITENS_TELHADO as readonly number[]).indexOf(id);
}
export function ehItemTelhado(id: number): boolean {
  return materialPorItemTelhado(id) >= 0;
}
/** Item de telhado antigo no inventario/bau vira o item novo do
 *  mesmo material, sem perder a quantidade. */
export function normalizarItemTelhadoAntigo(id: number): number {
  // Igual a remocao (sem-telhado): item antigo vira bloco cheio
  // equivalente, nao o item do telhado novo.
  return telhadoEquivalente(id);
}
export function normalizarItensTelhadoAntigo(
  itens: Record<number, number>,
): Record<number, number> {
  const saida: Record<number, number> = {};
  for (const [idTexto, qtd] of Object.entries(itens)) {
    const id = normalizarItemTelhadoAntigo(Number(idTexto));
    if (qtd > 0) saida[id] = (saida[id] || 0) + qtd;
  }
  return saida;
}

export type ItemKind =
  | 'block'
  | 'material'
  | 'pickaxe'
  | 'axe'
  | 'shovel'
  | 'sword'
  | 'shield'
  | 'armor'
  | 'food'
  | 'potion'
  | 'bucket';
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
  healAmount?: number;
  potionEffect?: 'forca' | 'velocidade';
  potionSeconds?: number;
  /** Semente: bloco da plantação que nasce ao plantar na terra arada. */
  seedCropBlock?: number;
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
  [ITEM_IDS.CHAVE_SOMBRIA]: {
    id: ITEM_IDS.CHAVE_SOMBRIA,
    name: 'Chave Sombria',
    kind: 'material',
    tier: 0,
    materialTier: 'diamond',
    miningSpeed: 1,
    placeable: false,
    previewColor: '#a855f7',
    accentColor: '#581c87',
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

  // --- Gemas novas do Brasil (Opala do Piauí, Citrino do Sul, Quartzo Rosa de Minas) ---
  [ITEM_IDS.OPALA]: {
    id: ITEM_IDS.OPALA,
    name: 'Opala',
    kind: 'material',
    tier: 5,
    miningSpeed: 1,
    placeable: false,
    previewColor: '#f0abfc',
    accentColor: '#c026d3',
  },
  [ITEM_IDS.CITRINO]: {
    id: ITEM_IDS.CITRINO,
    name: 'Citrino',
    kind: 'material',
    tier: 5,
    miningSpeed: 1,
    placeable: false,
    previewColor: '#fde047',
    accentColor: '#ca8a04',
  },
  [ITEM_IDS.QUARTZO_ROSA]: {
    id: ITEM_IDS.QUARTZO_ROSA,
    name: 'Quartzo Rosa',
    kind: 'material',
    tier: 5,
    miningSpeed: 1,
    placeable: false,
    previewColor: '#f9a8d4',
    accentColor: '#be185d',
  },

  // --- Plantas e cogumelos das dimensões ---
  [ITEM_IDS.ERVA_DOURADA]: {
    id: ITEM_IDS.ERVA_DOURADA,
    name: 'Erva Dourada',
    kind: 'material',
    tier: 0,
    miningSpeed: 1,
    placeable: false,
    previewColor: '#facc15',
    accentColor: '#a16207',
  },
  [ITEM_IDS.COGUMELO_DOURADO_ITEM]: {
    id: ITEM_IDS.COGUMELO_DOURADO_ITEM,
    name: 'Cogumelo Dourado',
    kind: 'material',
    tier: 0,
    miningSpeed: 1,
    placeable: false,
    previewColor: '#fbbf24',
    accentColor: '#92400e',
  },
  [ITEM_IDS.FLOR_SOMBRIA]: {
    id: ITEM_IDS.FLOR_SOMBRIA,
    name: 'Flor da Sombra',
    kind: 'material',
    tier: 0,
    miningSpeed: 1,
    placeable: false,
    previewColor: '#c084fc',
    accentColor: '#6b21a8',
  },
  [ITEM_IDS.COGUMELO_SOMBRIO_ITEM]: {
    id: ITEM_IDS.COGUMELO_SOMBRIO_ITEM,
    name: 'Cogumelo Sombrio',
    kind: 'material',
    tier: 0,
    miningSpeed: 1,
    placeable: false,
    previewColor: '#a78bfa',
    accentColor: '#4c1d95',
  },

  // --- Poções ---
  [ITEM_IDS.POCAO_CURAR]: {
    id: ITEM_IDS.POCAO_CURAR,
    name: 'Poção de Cura',
    kind: 'potion',
    tier: 2,
    healAmount: 10,
    miningSpeed: 1,
    placeable: false,
    previewColor: '#f87171',
    accentColor: '#dc2626',
  },
  [ITEM_IDS.POCAO_FORCA]: {
    id: ITEM_IDS.POCAO_FORCA,
    name: 'Poção de Força',
    kind: 'potion',
    tier: 2,
    potionEffect: 'forca',
    potionSeconds: 60,
    miningSpeed: 1,
    placeable: false,
    previewColor: '#fb923c',
    accentColor: '#c2410c',
  },
  [ITEM_IDS.POCAO_VELOCIDADE]: {
    id: ITEM_IDS.POCAO_VELOCIDADE,
    name: 'Poção de Velocidade',
    kind: 'potion',
    tier: 2,
    potionEffect: 'velocidade',
    potionSeconds: 60,
    miningSpeed: 1,
    placeable: false,
    previewColor: '#38bdf8',
    accentColor: '#0369a1',
  },

  // --- Recompensas lendárias do Brasil Quest ---
  [ITEM_IDS.COROA_DO_BRASIL]: {
    id: ITEM_IDS.COROA_DO_BRASIL,
    name: 'Coroa do Brasil',
    kind: 'armor',
    tier: 6,
    materialTier: 'gold',
    armorSlot: 'helmet',
    defense: 10,
    miningSpeed: 1,
    placeable: false,
    previewColor: '#facc15',
    accentColor: '#b45309',
  },
  [ITEM_IDS.ESPADA_LENDARIA_BRASIL]: {
    id: ITEM_IDS.ESPADA_LENDARIA_BRASIL,
    name: 'Espada Lendária do Brasil',
    kind: 'sword',
    tier: 6,
    materialTier: 'gold',
    damage: 30,
    miningSpeed: 2.5,
    placeable: false,
    previewColor: '#facc15',
    accentColor: '#14532d',
  },
  [ITEM_IDS.PEITORAL_LENDARIO_BRASIL]: {
    id: ITEM_IDS.PEITORAL_LENDARIO_BRASIL,
    name: 'Peitoral Lendário do Brasil',
    kind: 'armor',
    tier: 6,
    materialTier: 'gold',
    armorSlot: 'chestplate',
    defense: 12,
    miningSpeed: 1,
    placeable: false,
    previewColor: '#22c55e',
    accentColor: '#14532d',
  },

  // --- Lendário da Dimensão Dourada (drop do Guardião Dourado) ---
  // Acima de opala/citrino/quartzo rosa (nível 5), um degrau abaixo
  // dos lendários do Brasil Quest (espada 30 / peitoral 12 / coroa 10).
  [ITEM_IDS.CORACAO_DOURADO]: {
    id: ITEM_IDS.CORACAO_DOURADO,
    name: 'Coração Dourado',
    kind: 'material',
    tier: 6,
    miningSpeed: 1,
    placeable: false,
    previewColor: '#facc15',
    accentColor: '#b45309',
  },
  [ITEM_IDS.ESPADA_DOURADA_LENDARIA]: {
    id: ITEM_IDS.ESPADA_DOURADA_LENDARIA,
    name: 'Espada Dourada Lendária',
    kind: 'sword',
    tier: 6,
    materialTier: 'gold',
    damage: 26,
    miningSpeed: 2.4,
    placeable: false,
    previewColor: '#fde047',
    accentColor: '#b45309',
  },
  [ITEM_IDS.PEITORAL_DOURADO_LENDARIO]: {
    id: ITEM_IDS.PEITORAL_DOURADO_LENDARIO,
    name: 'Peitoral Dourado Lendário',
    kind: 'armor',
    tier: 6,
    materialTier: 'gold',
    armorSlot: 'chestplate',
    defense: 11,
    miningSpeed: 1,
    placeable: false,
    previewColor: '#facc15',
    accentColor: '#92400e',
  },
  [ITEM_IDS.COROA_DOURADA]: {
    id: ITEM_IDS.COROA_DOURADA,
    name: 'Coroa Dourada',
    kind: 'armor',
    tier: 6,
    materialTier: 'gold',
    armorSlot: 'helmet',
    defense: 9,
    miningSpeed: 1,
    placeable: false,
    previewColor: '#fde047',
    accentColor: '#b45309',
  },

  // --- Ferramentas e armaduras das gemas novas (nível 5, acima do diamante) ---
  [ITEM_IDS.PICARETA_CITRINO]: {
    id: ITEM_IDS.PICARETA_CITRINO,
    name: 'Picareta de Citrino',
    kind: 'pickaxe',
    tier: 5,
    materialTier: 'diamond',
    damage: 8,
    miningSpeed: 14,
    placeable: false,
    previewColor: '#fde047',
    accentColor: '#a16207',
  },
  [ITEM_IDS.ESPADA_OPALA]: {
    id: ITEM_IDS.ESPADA_OPALA,
    name: 'Espada de Opala',
    kind: 'sword',
    tier: 5,
    materialTier: 'diamond',
    damage: 22,
    miningSpeed: 2.2,
    placeable: false,
    previewColor: '#e879f9',
    accentColor: '#a21caf',
  },
  [ITEM_IDS.PEITORAL_QUARTZO_ROSA]: {
    id: ITEM_IDS.PEITORAL_QUARTZO_ROSA,
    name: 'Peitoral de Quartzo Rosa',
    kind: 'armor',
    tier: 5,
    materialTier: 'diamond',
    armorSlot: 'chestplate',
    defense: 9,
    miningSpeed: 1,
    placeable: false,
    previewColor: '#f9a8d4',
    accentColor: '#be185d',
  },
  [ITEM_IDS.CAPACETE_QUARTZO_ROSA]: {
    id: ITEM_IDS.CAPACETE_QUARTZO_ROSA,
    name: 'Capacete de Quartzo Rosa',
    kind: 'armor',
    tier: 5,
    materialTier: 'diamond',
    armorSlot: 'helmet',
    defense: 6,
    miningSpeed: 1,
    placeable: false,
    previewColor: '#f9a8d4',
    accentColor: '#9d174d',
  },
  [ITEM_IDS.CHAVE_DO_BRASIL]: {
    id: ITEM_IDS.CHAVE_DO_BRASIL,
    name: 'Chave do Brasil',
    kind: 'material',
    tier: 5,
    miningSpeed: 1,
    placeable: false,
    previewColor: '#facc15',
    accentColor: '#854d0e',
  },
  [ITEM_IDS.BUCKET]: {
    id: ITEM_IDS.BUCKET,
    name: 'Balde',
    kind: 'bucket',
    tier: 2,
    materialTier: 'iron',
    miningSpeed: 1,
    placeable: false,
    previewColor: '#b6c2cf',
    accentColor: '#64748b',
  },
  [ITEM_IDS.WATER_BUCKET]: {
    id: ITEM_IDS.WATER_BUCKET,
    name: 'Balde de Água',
    kind: 'bucket',
    tier: 2,
    materialTier: 'iron',
    miningSpeed: 1,
    placeable: false,
    previewColor: '#b6c2cf',
    accentColor: '#3f76e4',
  },
  [ITEM_IDS.LAVA_BUCKET]: {
    id: ITEM_IDS.LAVA_BUCKET,
    name: 'Balde de Lava',
    kind: 'bucket',
    tier: 2,
    materialTier: 'iron',
    miningSpeed: 1,
    placeable: false,
    previewColor: '#b6c2cf',
    accentColor: '#f97316',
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
  [ITEM_IDS.STONE_SHOVEL]: {
    id: ITEM_IDS.STONE_SHOVEL,
    name: 'Pá de Pedra',
    kind: 'shovel',
    tier: 2,
    materialTier: 'stone',
    damage: 3,
    miningSpeed: 5.4,
    placeable: false,
    previewColor: '#94a3b8',
    accentColor: '#475569',
  },
  [ITEM_IDS.IRON_SHOVEL]: {
    id: ITEM_IDS.IRON_SHOVEL,
    name: 'Pá de Ferro',
    kind: 'shovel',
    tier: 3,
    materialTier: 'iron',
    damage: 4,
    miningSpeed: 7.6,
    placeable: false,
    previewColor: '#e2e8f0',
    accentColor: '#64748b',
  },
  [ITEM_IDS.GOLD_SHOVEL]: {
    id: ITEM_IDS.GOLD_SHOVEL,
    name: 'Pá de Ouro',
    kind: 'shovel',
    tier: 3,
    materialTier: 'gold',
    damage: 4,
    miningSpeed: 9.4,
    placeable: false,
    previewColor: '#facc15',
    accentColor: '#a16207',
  },
  [ITEM_IDS.DIAMOND_SHOVEL]: {
    id: ITEM_IDS.DIAMOND_SHOVEL,
    name: 'Pá de Diamante',
    kind: 'shovel',
    tier: 4,
    materialTier: 'diamond',
    damage: 5,
    miningSpeed: 11.8,
    placeable: false,
    previewColor: '#38bdf8',
    accentColor: '#0284c7',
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
  [ITEM_IDS.IRON_LEGGINGS]: {
    id: ITEM_IDS.IRON_LEGGINGS,
    name: 'Calça de Ferro',
    kind: 'armor',
    tier: 3,
    materialTier: 'iron',
    armorSlot: 'leggings',
    defense: 4,
    miningSpeed: 1,
    placeable: false,
    previewColor: '#cbd5e1',
    accentColor: '#334155',
  },
  [ITEM_IDS.GOLD_LEGGINGS]: {
    id: ITEM_IDS.GOLD_LEGGINGS,
    name: 'Calça de Ouro',
    kind: 'armor',
    tier: 3,
    materialTier: 'gold',
    armorSlot: 'leggings',
    defense: 4,
    miningSpeed: 1,
    placeable: false,
    previewColor: '#eab308',
    accentColor: '#15803d',
  },
  [ITEM_IDS.WOOD_LEGGINGS]: {
    id: ITEM_IDS.WOOD_LEGGINGS,
    name: 'Calça de Couro',
    kind: 'armor',
    tier: 1,
    materialTier: 'wood',
    armorSlot: 'leggings',
    defense: 2,
    miningSpeed: 1,
    placeable: false,
    previewColor: '#925b33',
    accentColor: '#5c381b',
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

// =====================================================================// Farm e plantação — lã, carnes, sementes e comidas plantáveis
// =====================================================================
/** Lã de cada cor de ovelha (a dourada é a rara, 2% das ovelhas). */
export const LA_POR_COR: Record<string, number> = {
  branca: ITEM_IDS.LA_BRANCA,
  preta: ITEM_IDS.LA_PRETA,
  marrom: ITEM_IDS.LA_MARROM,
  cinza: ITEM_IDS.LA_CINZA,
  rosa: ITEM_IDS.LA_ROSA,
  'dourada rara': ITEM_IDS.LA_DOURADA,
};

export interface CropDef {
  /** Nome da comida (Milho, Mandioca, Trigo...). */
  name: string;
  cropBlock: number;
  seedId: number;
  foodId: number;
  /** Segundos do broto até ficar pronta para colher. */
  growSeconds: number;
  /** Quantas comidas a colheita madura dá (além das sementes). */
  foodCount: number;
  hungerRestore: number;
  previewColor: string;
  accentColor: string;
}

/** Todas as comidas que dá para plantar na plantação / terra arada. */
export const CROPS: CropDef[] = [
  { name: 'Milho', cropBlock: BLOCK_IDS.CROP_MILHO, seedId: ITEM_IDS.SEMENTE_MILHO, foodId: ITEM_IDS.MILHO, growSeconds: 75, foodCount: 2, hungerRestore: 4, previewColor: '#facc15', accentColor: '#65a30d' },
  { name: 'Mandioca', cropBlock: BLOCK_IDS.CROP_MANDIOCA, seedId: ITEM_IDS.SEMENTE_MANDIOCA, foodId: ITEM_IDS.MANDIOCA, growSeconds: 75, foodCount: 2, hungerRestore: 4, previewColor: '#a3e635', accentColor: '#365314' },
  { name: 'Trigo', cropBlock: BLOCK_IDS.CROP_TRIGO, seedId: ITEM_IDS.SEMENTE_TRIGO, foodId: ITEM_IDS.TRIGO, growSeconds: 60, foodCount: 2, hungerRestore: 2, previewColor: '#eab308', accentColor: '#a16207' },
  { name: 'Cenoura', cropBlock: BLOCK_IDS.CROP_CENOURA, seedId: ITEM_IDS.SEMENTE_CENOURA, foodId: ITEM_IDS.CENOURA, growSeconds: 60, foodCount: 3, hungerRestore: 3, previewColor: '#f97316', accentColor: '#15803d' },
  { name: 'Batata', cropBlock: BLOCK_IDS.CROP_BATATA, seedId: ITEM_IDS.SEMENTE_BATATA, foodId: ITEM_IDS.BATATA, growSeconds: 60, foodCount: 3, hungerRestore: 1, previewColor: '#d6a35c', accentColor: '#92400e' },
  { name: 'Abóbora', cropBlock: BLOCK_IDS.CROP_ABOBORA, seedId: ITEM_IDS.SEMENTE_ABOBORA, foodId: ITEM_IDS.ABOBORA, growSeconds: 110, foodCount: 1, hungerRestore: 6, previewColor: '#ea580c', accentColor: '#365314' },
  { name: 'Melancia', cropBlock: BLOCK_IDS.CROP_MELANCIA, seedId: ITEM_IDS.SEMENTE_MELANCIA, foodId: ITEM_IDS.MELANCIA, growSeconds: 110, foodCount: 2, hungerRestore: 2, previewColor: '#22c55e', accentColor: '#dc2626' },
  { name: 'Feijão', cropBlock: BLOCK_IDS.CROP_FEIJAO, seedId: ITEM_IDS.SEMENTE_FEIJAO, foodId: ITEM_IDS.FEIJAO, growSeconds: 70, foodCount: 3, hungerRestore: 4, previewColor: '#7c2d12', accentColor: '#451a03' },
  { name: 'Arroz', cropBlock: BLOCK_IDS.CROP_ARROZ, seedId: ITEM_IDS.SEMENTE_ARROZ, foodId: ITEM_IDS.ARROZ, growSeconds: 70, foodCount: 3, hungerRestore: 4, previewColor: '#fef9c3', accentColor: '#a3a380' },
  { name: 'Tomate', cropBlock: BLOCK_IDS.CROP_TOMATE, seedId: ITEM_IDS.SEMENTE_TOMATE, foodId: ITEM_IDS.TOMATE, growSeconds: 65, foodCount: 3, hungerRestore: 3, previewColor: '#ef4444', accentColor: '#15803d' },
];

export const CROP_BY_BLOCK: Record<number, CropDef> = Object.fromEntries(
  CROPS.map((c) => [c.cropBlock, c]),
);
export const CROP_BY_SEED: Record<number, CropDef> = Object.fromEntries(
  CROPS.map((c) => [c.seedId, c]),
);

const LA_DEFS: [number, string, string, string][] = [
  [ITEM_IDS.LA_BRANCA, 'Lã Branca', '#f8fafc', '#cbd5e1'],
  [ITEM_IDS.LA_PRETA, 'Lã Preta', '#27272a', '#52525b'],
  [ITEM_IDS.LA_MARROM, 'Lã Marrom', '#8a5a2b', '#5c381b'],
  [ITEM_IDS.LA_CINZA, 'Lã Cinza', '#9ca3af', '#6b7280'],
  [ITEM_IDS.LA_ROSA, 'Lã Rosa', '#f9a8d4', '#ec4899'],
  [ITEM_IDS.LA_DOURADA, 'Lã Dourada Rara', '#facc15', '#b45309'],
];
for (const [id, name, previewColor, accentColor] of LA_DEFS) {
  ITEM_DEFS[id] = {
    id, name, kind: 'block', tier: 0, miningSpeed: 1, placeable: true,
    previewColor, accentColor,
  };
}

const FARM_FOODS: [number, string, number, string, string][] = [
  [ITEM_IDS.BIFE_CRU, 'Bife Cru', 3, '#dc2626', '#7f1d1d'],
  [ITEM_IDS.BIFE_ASSADO, 'Bife Assado', 8, '#92400e', '#451a03'],
  [ITEM_IDS.PORCO_CRU, 'Carne de Porco Crua', 3, '#f9a8d4', '#be185d'],
  [ITEM_IDS.PORCO_ASSADO, 'Carne de Porco Assada', 8, '#b45309', '#78350f'],
  [ITEM_IDS.FRANGO_CRU, 'Frango Cru', 2, '#fde68a', '#d97706'],
  [ITEM_IDS.FRANGO_ASSADO, 'Frango Assado', 6, '#d97706', '#92400e'],
  [ITEM_IDS.OVO, 'Ovo', 2, '#fef3c7', '#f59e0b'],
  [ITEM_IDS.LEITE, 'Leite', 4, '#ffffff', '#cbd5e1'],
  [ITEM_IDS.CARNEIRO_CRU, 'Carne de Carneiro Crua', 2, '#fca5a5', '#991b1b'],
  [ITEM_IDS.CARNEIRO_ASSADO, 'Carne de Carneiro Assada', 6, '#78350f', '#451a03'],
  [ITEM_IDS.PAO, 'Pão', 6, '#fcd34d', '#b45309'],
  [ITEM_IDS.BATATA_ASSADA, 'Batata Assada', 5, '#d6a35c', '#92400e'],
];
for (const [id, name, hungerRestore, previewColor, accentColor] of FARM_FOODS) {
  ITEM_DEFS[id] = {
    id, name, kind: 'food', tier: 0, hungerRestore,
    saturationRestore: hungerRestore * 1.1, miningSpeed: 1, placeable: false,
    previewColor, accentColor,
  };
}

const ARMADURAS_NOVAS: [number, string, ItemKind, ArmorSlotType | undefined, number, number, string, string][] = [
  [ITEM_IDS.ESCUDO_BRASIL, 'Escudo do Brasil', 'shield', undefined, 6, 6, '#16a34a', '#facc15'],
  [ITEM_IDS.ESCUDO_ROXO_REAL, 'Escudo Roxo Real', 'shield', undefined, 6, 8, '#7c3aed', '#facc15'],
  [ITEM_IDS.CAPACETE_BRASIL, 'Capacete do Brasil', 'armor', 'helmet', 6, 8, '#22c55e', '#14532d'],
  [ITEM_IDS.CALCA_BRASIL, 'Calça do Brasil', 'armor', 'leggings', 6, 9, '#22c55e', '#14532d'],
  [ITEM_IDS.BOTAS_BRASIL, 'Botas do Brasil', 'armor', 'boots', 6, 6, '#22c55e', '#14532d'],
  [ITEM_IDS.CALCA_DOURADA_LENDARIA, 'Calça Dourada Lendária', 'armor', 'leggings', 6, 10, '#facc15', '#92400e'],
  [ITEM_IDS.BOTAS_DOURADAS_LENDARIAS, 'Botas Douradas Lendárias', 'armor', 'boots', 6, 7, '#facc15', '#92400e'],
];
for (const [id, name, kind, armorSlot, tier, defense, previewColor, accentColor] of ARMADURAS_NOVAS) {
  ITEM_DEFS[id] = {
    id, name, kind, tier, materialTier: 'gold', armorSlot, defense,
    miningSpeed: 1, placeable: false, previewColor, accentColor,
  };
}

const COMIDAS_BR: [number, string, number, string, string][] = [
  [ITEM_IDS.ESPETINHO, 'Espetinho de Churrasco', 7, '#b45309', '#451a03'],
  [ITEM_IDS.FEIJOADA, 'Feijoada', 10, '#292524', '#7c2d12'],
  [ITEM_IDS.HAMBURGUER, 'Hambúrguer', 9, '#d97706', '#65a30d'],
  [ITEM_IDS.PIZZA, 'Pizza', 8, '#f59e0b', '#dc2626'],
  [ITEM_IDS.PASTEL, 'Pastel', 6, '#fbbf24', '#b45309'],
  [ITEM_IDS.COXINHA, 'Coxinha', 6, '#f59e0b', '#92400e'],
  [ITEM_IDS.ACAI, 'Açaí', 6, '#6d28d9', '#3b0764'],
  [ITEM_IDS.GUARANA, 'Guaraná', 3, '#16a34a', '#dc2626'],
  [ITEM_IDS.SUCO_LARANJA, 'Suco de Laranja', 4, '#fb923c', '#ea580c'],
  [ITEM_IDS.BRIGADEIRO, 'Brigadeiro', 4, '#451a03', '#facc15'],
  [ITEM_IDS.QUEIJO, 'Queijo', 5, '#fde047', '#ca8a04'],
  [ITEM_IDS.SORVETE, 'Sorvete', 4, '#f9a8d4', '#92400e'],
  [ITEM_IDS.BANANA, 'Banana', 4, '#fde047', '#65a30d'],
];
for (const [id, name, hungerRestore, previewColor, accentColor] of COMIDAS_BR) {
  ITEM_DEFS[id] = {
    id, name, kind: 'food', tier: 0, hungerRestore,
    saturationRestore: hungerRestore * 1.15, miningSpeed: 1, placeable: false,
    previewColor, accentColor,
  };
}

const DISCOS_COLECIONAVEIS: [number, string, string, string][] = [
  [ITEM_IDS.DISCO_FORRO_VILA, 'Disco: Forró da Vila', '#16a34a', '#14532d'],
  [ITEM_IDS.DISCO_BAIAO_SERTAO, 'Disco: Baião do Sertão', '#d97706', '#78350f'],
  [ITEM_IDS.DISCO_XOTE_CAPITAL, 'Disco: Xote da Capital', '#2563eb', '#1e3a8a'],
  [ITEM_IDS.DISCO_FREVO_FESTA, 'Disco: Frevo da Festa', '#dc2626', '#7f1d1d'],
  [ITEM_IDS.DISCO_SAMBA_RIO, 'Disco: Samba do Rio', '#7c3aed', '#4c1d95'],
  [ITEM_IDS.DISCO_BOSSA_PRAIA, 'Disco: Bossa da Praia', '#0891b2', '#164e63'],
];
for (const [id, name, previewColor, accentColor] of DISCOS_COLECIONAVEIS) {
  ITEM_DEFS[id] = {
    id, name, kind: 'material', tier: 0, miningSpeed: 1, placeable: false,
    previewColor, accentColor,
  };
}

ITEM_DEFS[ITEM_IDS.COURO] = {
  id: ITEM_IDS.COURO, name: 'Couro', kind: 'material', tier: 0, miningSpeed: 1,
  placeable: false, previewColor: '#b45309', accentColor: '#78350f',
};
ITEM_DEFS[ITEM_IDS.PENA] = {
  id: ITEM_IDS.PENA, name: 'Pena', kind: 'material', tier: 0, miningSpeed: 1,
  placeable: false, previewColor: '#f8fafc', accentColor: '#94a3b8',
};
ITEM_DEFS[ITEM_IDS.MOTOSSERRA] = {
  id: ITEM_IDS.MOTOSSERRA, name: 'Motosserra', kind: 'axe', tier: 3, materialTier: 'iron',
  damage: 6, miningSpeed: 16, placeable: false, previewColor: '#f97316', accentColor: '#334155',
};
ITEM_DEFS[ITEM_IDS.LIVRO_PORTAIS] = {
  id: ITEM_IDS.LIVRO_PORTAIS, name: 'Guia dos Portais e das Dimensões', kind: 'material', tier: 0,
  miningSpeed: 1, placeable: false, previewColor: '#7c2d12', accentColor: '#facc15',
};
ITEM_DEFS[ITEM_IDS.LIVRO_DANO] = {
  id: ITEM_IDS.LIVRO_DANO, name: 'Livro Encantado: Afiação', kind: 'material', tier: 0,
  miningSpeed: 1, placeable: false, previewColor: '#7c2d12', accentColor: '#ef4444',
};
ITEM_DEFS[ITEM_IDS.LIVRO_PROTECAO] = {
  id: ITEM_IDS.LIVRO_PROTECAO, name: 'Livro Encantado: Proteção', kind: 'material', tier: 0,
  miningSpeed: 1, placeable: false, previewColor: '#1e3a8a', accentColor: '#38bdf8',
};
ITEM_DEFS[ITEM_IDS.LIVRO_VELOCIDADE] = {
  id: ITEM_IDS.LIVRO_VELOCIDADE, name: 'Livro Encantado: Velocidade', kind: 'material', tier: 0,
  miningSpeed: 1, placeable: false, previewColor: '#14532d', accentColor: '#4ade80',
};
ITEM_DEFS[ITEM_IDS.LIVRO_DURABILIDADE] = {
  id: ITEM_IDS.LIVRO_DURABILIDADE, name: 'Livro Encantado: Inquebrável', kind: 'material', tier: 0,
  miningSpeed: 1, placeable: false, previewColor: '#581c87', accentColor: '#c084fc',
};
ITEM_DEFS[ITEM_IDS.LIVRO_EFICIENCIA] = {
  id: ITEM_IDS.LIVRO_EFICIENCIA, name: 'Livro Encantado: Eficiência', kind: 'material', tier: 0,
  miningSpeed: 1, placeable: false, previewColor: '#164e63', accentColor: '#22d3ee',
};
ITEM_DEFS[ITEM_IDS.LIVRO_FORTUNA] = {
  id: ITEM_IDS.LIVRO_FORTUNA, name: 'Livro Encantado: Fortuna', kind: 'material', tier: 0,
  miningSpeed: 1, placeable: false, previewColor: '#713f12', accentColor: '#facc15',
};
ITEM_DEFS[ITEM_IDS.LIVRO_TOQUE_SUAVE] = {
  id: ITEM_IDS.LIVRO_TOQUE_SUAVE, name: 'Livro Encantado: Toque Suave', kind: 'material', tier: 0,
  miningSpeed: 1, placeable: false, previewColor: '#134e4a', accentColor: '#2dd4bf',
};
ITEM_DEFS[ITEM_IDS.LIVRO_CHAMA] = {
  id: ITEM_IDS.LIVRO_CHAMA, name: 'Livro Encantado: Chama', kind: 'material', tier: 0,
  miningSpeed: 1, placeable: false, previewColor: '#7c2d12', accentColor: '#fb923c',
};
ITEM_DEFS[ITEM_IDS.LIVRO_INFINIDADE] = {
  id: ITEM_IDS.LIVRO_INFINIDADE, name: 'Livro Encantado: Infinidade', kind: 'material', tier: 0,
  miningSpeed: 1, placeable: false, previewColor: '#312e81', accentColor: '#a5b4fc',
};
ITEM_DEFS[ITEM_IDS.LIVRO_PODER] = {
  id: ITEM_IDS.LIVRO_PODER, name: 'Livro Encantado: Força', kind: 'material', tier: 0,
  miningSpeed: 1, placeable: false, previewColor: '#7f1d1d', accentColor: '#f87171',
};
ITEM_DEFS[ITEM_IDS.LIVRO_REPULSAO] = {
  id: ITEM_IDS.LIVRO_REPULSAO, name: 'Livro Encantado: Repulsão', kind: 'material', tier: 0,
  miningSpeed: 1, placeable: false, previewColor: '#3b0764', accentColor: '#c084fc',
};
ITEM_DEFS[ITEM_IDS.LIVRO_ASPECTO_FLAMEJANTE] = {
  id: ITEM_IDS.LIVRO_ASPECTO_FLAMEJANTE, name: 'Livro Encantado: Aspecto Flamejante', kind: 'material', tier: 0,
  miningSpeed: 1, placeable: false, previewColor: '#831843', accentColor: '#fb7185',
};
ITEM_DEFS[ITEM_IDS.LIVRO_SAQUE] = {
  id: ITEM_IDS.LIVRO_SAQUE, name: 'Livro Encantado: Saque', kind: 'material', tier: 0,
  miningSpeed: 1, placeable: false, previewColor: '#14532d', accentColor: '#86efac',
};
ITEM_DEFS[ITEM_IDS.LIVRO_RESPIRACAO] = {
  id: ITEM_IDS.LIVRO_RESPIRACAO, name: 'Livro Encantado: Respiração', kind: 'material', tier: 0,
  miningSpeed: 1, placeable: false, previewColor: '#0c4a6e', accentColor: '#38bdf8',
};
ITEM_DEFS[ITEM_IDS.LIVRO_AGILIDADE_AQUATICA] = {
  id: ITEM_IDS.LIVRO_AGILIDADE_AQUATICA, name: 'Livro Encantado: Agilidade Aquática', kind: 'material', tier: 0,
  miningSpeed: 1, placeable: false, previewColor: '#155e75', accentColor: '#67e8f9',
};
ITEM_DEFS[ITEM_IDS.LIVRO_PASSOS_GELADOS] = {
  id: ITEM_IDS.LIVRO_PASSOS_GELADOS, name: 'Livro Encantado: Passos Gelados', kind: 'material', tier: 0,
  miningSpeed: 1, placeable: false, previewColor: '#164e63', accentColor: '#a5f3fc',
};
ITEM_DEFS[ITEM_IDS.LIVRO_ESPINHOS] = {
  id: ITEM_IDS.LIVRO_ESPINHOS, name: 'Livro Encantado: Espinhos', kind: 'material', tier: 0,
  miningSpeed: 1, placeable: false, previewColor: '#365314', accentColor: '#a3e635',
};
ITEM_DEFS[ITEM_IDS.LIVRO_REMENDO] = {
  id: ITEM_IDS.LIVRO_REMENDO, name: 'Livro Encantado: Remendo', kind: 'material', tier: 0,
  miningSpeed: 1, placeable: false, previewColor: '#500724', accentColor: '#f9a8d4',
};
ITEM_DEFS[ITEM_IDS.LIVRO_QUEDA_SUAVE] = {
  id: ITEM_IDS.LIVRO_QUEDA_SUAVE, name: 'Livro Encantado: Queda Suave', kind: 'material', tier: 0,
  miningSpeed: 1, placeable: false, previewColor: '#334155', accentColor: '#e2e8f0',
};
ITEM_DEFS[ITEM_IDS.LIVRO_PROTECAO_FOGO] = {
  id: ITEM_IDS.LIVRO_PROTECAO_FOGO, name: 'Livro Encantado: Proteção contra Fogo', kind: 'material', tier: 0,
  miningSpeed: 1, placeable: false, previewColor: '#7c2d12', accentColor: '#fdba74',
};
ITEM_DEFS[ITEM_IDS.LIVRO_PROTECAO_PROJETEIS] = {
  id: ITEM_IDS.LIVRO_PROTECAO_PROJETEIS, name: 'Livro Encantado: Proteção contra Projéteis', kind: 'material', tier: 0,
  miningSpeed: 1, placeable: false, previewColor: '#1e3a8a', accentColor: '#93c5fd',
};
ITEM_DEFS[ITEM_IDS.LIVRO_IMPACTO] = {
  id: ITEM_IDS.LIVRO_IMPACTO, name: 'Livro Encantado: Impacto', kind: 'material', tier: 0,
  miningSpeed: 1, placeable: false, previewColor: '#4a044e', accentColor: '#e879f9',
};
ITEM_DEFS[ITEM_IDS.LIVRO_JULGAMENTO] = {
  id: ITEM_IDS.LIVRO_JULGAMENTO, name: 'Livro Encantado: Julgamento', kind: 'material', tier: 0,
  miningSpeed: 1, placeable: false, previewColor: '#713f12', accentColor: '#fde68a',
};
ITEM_DEFS[ITEM_IDS.LIVRO_RUINA_ARTROPODES] = {
  id: ITEM_IDS.LIVRO_RUINA_ARTROPODES, name: 'Livro Encantado: Ruína dos Artrópodes', kind: 'material', tier: 0,
  miningSpeed: 1, placeable: false, previewColor: '#1a2e05', accentColor: '#84cc16',
};

ITEM_DEFS[ITEM_IDS.ARCO] = {
  id: ITEM_IDS.ARCO, name: 'Arco', kind: 'sword', tier: 2, materialTier: 'wood',
  damage: 3, miningSpeed: 1, placeable: false, previewColor: '#8b5a2b', accentColor: '#f8fafc',
};
ITEM_DEFS[ITEM_IDS.FLECHA] = {
  id: ITEM_IDS.FLECHA, name: 'Flecha', kind: 'material', tier: 0, miningSpeed: 1,
  placeable: false, previewColor: '#d6c7a8', accentColor: '#f8fafc',
};
ITEM_DEFS[ITEM_IDS.SELA_COURO] = {
  id: ITEM_IDS.SELA_COURO, name: 'Sela de Couro', kind: 'material', tier: 0,
  miningSpeed: 1, placeable: false, previewColor: '#92400e', accentColor: '#facc15',
};
ITEM_DEFS[ITEM_IDS.COLEIRA] = {
  id: ITEM_IDS.COLEIRA, name: 'Coleira Vermelha', kind: 'material', tier: 0,
  miningSpeed: 1, placeable: false, previewColor: '#dc2626', accentColor: '#facc15',
};
ITEM_DEFS[ITEM_IDS.CENOURA_NO_PALITO] = {
  id: ITEM_IDS.CENOURA_NO_PALITO, name: 'Cenoura no Palito', kind: 'material', tier: 0,
  miningSpeed: 1, placeable: false, previewColor: '#f97316', accentColor: '#16a34a',
};
ITEM_DEFS[ITEM_IDS.MUDA_PAU_BRASIL] = {
  id: ITEM_IDS.MUDA_PAU_BRASIL, name: 'Muda de Pau-Brasil', kind: 'material', tier: 0,
  miningSpeed: 1, placeable: false, previewColor: '#22c55e', accentColor: '#7c2d12',
};
ITEM_DEFS[ITEM_IDS.MUDA_COQUEIRO] = {
  id: ITEM_IDS.MUDA_COQUEIRO, name: 'Muda de Coqueiro', kind: 'material', tier: 0,
  miningSpeed: 1, placeable: false, previewColor: '#4ade80', accentColor: '#a16207',
};
ITEM_DEFS[ITEM_IDS.MUDA_IPE_AMARELO] = {
  id: ITEM_IDS.MUDA_IPE_AMARELO, name: 'Muda de Ipê Amarelo', kind: 'material', tier: 0,
  miningSpeed: 1, placeable: false, previewColor: '#facc15', accentColor: '#16a34a',
};
ITEM_DEFS[ITEM_IDS.MUDA_IPE_ROXO] = {
  id: ITEM_IDS.MUDA_IPE_ROXO, name: 'Muda de Ipê Roxo', kind: 'material', tier: 0,
  miningSpeed: 1, placeable: false, previewColor: '#a855f7', accentColor: '#16a34a',
};
ITEM_DEFS[ITEM_IDS.MUDA_MANGUEIRA] = {
  id: ITEM_IDS.MUDA_MANGUEIRA, name: 'Muda de Mangueira', kind: 'material', tier: 0,
  miningSpeed: 1, placeable: false, previewColor: '#15803d', accentColor: '#f97316',
};
ITEM_DEFS[ITEM_IDS.MUDA_JATOBA] = {
  id: ITEM_IDS.MUDA_JATOBA, name: 'Muda de Jatobá', kind: 'material', tier: 0,
  miningSpeed: 1, placeable: false, previewColor: '#166534', accentColor: '#92400e',
};
ITEM_DEFS[ITEM_IDS.MUDA_ARAUCARIA] = {
  id: ITEM_IDS.MUDA_ARAUCARIA, name: 'Muda de Araucária', kind: 'material', tier: 0,
  miningSpeed: 1, placeable: false, previewColor: '#14532d', accentColor: '#78350f',
};
ITEM_DEFS[ITEM_IDS.MUDA_UMBUZEIRO] = {
  id: ITEM_IDS.MUDA_UMBUZEIRO, name: 'Muda de Umbuzeiro', kind: 'material', tier: 0,
  miningSpeed: 1, placeable: false, previewColor: '#84cc16', accentColor: '#a16207',
};
ITEM_DEFS[ITEM_IDS.MINERIO_CAIPIRA] = {
  id: ITEM_IDS.MINERIO_CAIPIRA, name: 'Minério Caipira', kind: 'material', tier: 0,
  miningSpeed: 1, placeable: false, previewColor: '#78716c', accentColor: '#facc15',
};
ITEM_DEFS[ITEM_IDS.ESCUDO_CAIPIRA] = {
  id: ITEM_IDS.ESCUDO_CAIPIRA, name: 'Escudo Caipira', kind: 'shield', tier: 3,
  miningSpeed: 1, placeable: false, previewColor: '#92400e', accentColor: '#facc15',
};
ITEM_DEFS[ITEM_IDS.CRISTAL_ESTELAR] = {
  id: ITEM_IDS.CRISTAL_ESTELAR, name: 'Cristal Estelar', kind: 'material', tier: 0,
  miningSpeed: 1, placeable: false, previewColor: '#67e8f9', accentColor: '#f0abfc',
};
ITEM_DEFS[ITEM_IDS.ESPADA_CAPITAO] = {
  id: ITEM_IDS.ESPADA_CAPITAO, name: 'Espada do Capitão Fantasma', kind: 'sword', tier: 5,
  materialTier: 'diamond', damage: 8, miningSpeed: 1, placeable: false,
  previewColor: '#164e63', accentColor: '#67e8f9',
};
ITEM_DEFS[ITEM_IDS.CHAVE_GUARDIAO] = {
  id: ITEM_IDS.CHAVE_GUARDIAO, name: 'Chave do Baú Guardião', kind: 'material', tier: 0,
  miningSpeed: 1, placeable: false, previewColor: '#f59e0b', accentColor: '#22d3ee',
};
ITEM_DEFS[ITEM_IDS.TECIDO_ANTIGO] = {
  id: ITEM_IDS.TECIDO_ANTIGO, name: 'Tecido Antigo', kind: 'material', tier: 0,
  miningSpeed: 1, placeable: false, previewColor: '#d6c7a8', accentColor: '#8a6d3b',
};
ITEM_DEFS[ITEM_IDS.FRAGMENTO_MAGICO] = {
  id: ITEM_IDS.FRAGMENTO_MAGICO, name: 'Fragmento Mágico', kind: 'material', tier: 0,
  miningSpeed: 1, placeable: false, previewColor: '#a855f7', accentColor: '#facc15',
};
ITEM_DEFS[ITEM_IDS.CHAVE_DOURADA_TUMBA] = {
  id: ITEM_IDS.CHAVE_DOURADA_TUMBA, name: 'Chave Dourada da Tumba', kind: 'material', tier: 0,
  miningSpeed: 1, placeable: false, previewColor: '#facc15', accentColor: '#1d4ed8',
};
ITEM_DEFS[ITEM_IDS.ESPADA_ANCESTRAL] = {
  id: ITEM_IDS.ESPADA_ANCESTRAL, name: 'Espada Ancestral do Faraó', kind: 'sword', tier: 6,
  materialTier: 'gold', damage: 24, miningSpeed: 1, placeable: false,
  previewColor: '#facc15', accentColor: '#1d4ed8',
};
ITEM_DEFS[ITEM_IDS.CAPACETE_FARAO] = {
  id: ITEM_IDS.CAPACETE_FARAO, name: 'Capacete do Faraó', kind: 'armor', tier: 6,
  materialTier: 'gold', armorSlot: 'helmet', defense: 9,
  miningSpeed: 1, placeable: false, previewColor: '#facc15', accentColor: '#1d4ed8',
};
ITEM_DEFS[ITEM_IDS.PEITORAL_FARAO] = {
  id: ITEM_IDS.PEITORAL_FARAO, name: 'Peitoral do Faraó', kind: 'armor', tier: 6,
  materialTier: 'gold', armorSlot: 'chestplate', defense: 13,
  miningSpeed: 1, placeable: false, previewColor: '#f59e0b', accentColor: '#1d4ed8',
};
ITEM_DEFS[ITEM_IDS.CALCA_FARAO] = {
  id: ITEM_IDS.CALCA_FARAO, name: 'Calça do Faraó', kind: 'armor', tier: 6,
  materialTier: 'gold', armorSlot: 'leggings', defense: 11,
  miningSpeed: 1, placeable: false, previewColor: '#facc15', accentColor: '#92400e',
};
ITEM_DEFS[ITEM_IDS.BOTAS_FARAO] = {
  id: ITEM_IDS.BOTAS_FARAO, name: 'Botas do Faraó', kind: 'armor', tier: 6,
  materialTier: 'gold', armorSlot: 'boots', defense: 8,
  miningSpeed: 1, placeable: false, previewColor: '#f59e0b', accentColor: '#1d4ed8',
};
// Tesouros das Cachoeiras: lendarios, sem receita, so no bau
// escondido atras da cachoeira do Pantanal Brasileiro.
ITEM_DEFS[ITEM_IDS.COROA_CACHOEIRAS] = {
  id: ITEM_IDS.COROA_CACHOEIRAS, name: 'Coroa das Cachoeiras', kind: 'armor', tier: 7,
  materialTier: 'gold', armorSlot: 'helmet', defense: 9,
  miningSpeed: 1, placeable: false, previewColor: '#facc15', accentColor: '#38bdf8',
};
ITEM_DEFS[ITEM_IDS.CETRO_CACHOEIRAS] = {
  id: ITEM_IDS.CETRO_CACHOEIRAS, name: 'Cetro das Cachoeiras', kind: 'sword', tier: 7,
  materialTier: 'gold', damage: 11, miningSpeed: 1, placeable: false,
  previewColor: '#facc15', accentColor: '#0284c7',
};
ITEM_DEFS[ITEM_IDS.VARA_LENDARIA_PESCA] = {
  id: ITEM_IDS.VARA_LENDARIA_PESCA, name: 'Vara Lendária de Pesca', kind: 'material', tier: 7,
  miningSpeed: 1, placeable: false, previewColor: '#b45309', accentColor: '#38bdf8',
};
ITEM_DEFS[ITEM_IDS.POCAO_VIDA_DIVINA] = {
  id: ITEM_IDS.POCAO_VIDA_DIVINA, name: 'Poção da Vida Divina', kind: 'potion', tier: 7,
  healAmount: 20, miningSpeed: 1, placeable: false,
  previewColor: '#38bdf8', accentColor: '#facc15',
};
ITEM_DEFS[ITEM_IDS.CRISTAL_CACHOEIRA] = {
  id: ITEM_IDS.CRISTAL_CACHOEIRA, name: 'Cristal da Cachoeira', kind: 'material', tier: 7,
  miningSpeed: 1, placeable: false, previewColor: '#38bdf8', accentColor: '#facc15',
};
ITEM_DEFS[ITEM_IDS.CRISTAL_PORTAL] = {
  id: ITEM_IDS.CRISTAL_PORTAL, name: 'Cristal do Portal', kind: 'material', tier: 6,
  miningSpeed: 1, placeable: false, previewColor: '#7c3aed', accentColor: '#facc15',
};
ITEM_DEFS[ITEM_IDS.LAMA_CONDUTORA] = {
  id: ITEM_IDS.LAMA_CONDUTORA, name: 'Lama Condutora', kind: 'material', tier: 5,
  miningSpeed: 1, placeable: false, previewColor: '#6b4423', accentColor: '#facc15',
};
ITEM_DEFS[ITEM_IDS.CRISTAL_GELO] = {
  id: ITEM_IDS.CRISTAL_GELO, name: 'Cristal de Gelo', kind: 'material', tier: 5,
  miningSpeed: 1, placeable: false, previewColor: '#a5f3fc', accentColor: '#0284c7',
};
ITEM_DEFS[ITEM_IDS.BOLA_GELO] = {
  id: ITEM_IDS.BOLA_GELO, name: 'Bola de Gelo', kind: 'material', tier: 0,
  miningSpeed: 1, placeable: false, previewColor: '#e0f2fe', accentColor: '#38bdf8',
};
ITEM_DEFS[ITEM_IDS.VARA_PESCA] = {
  id: ITEM_IDS.VARA_PESCA, name: 'Vara de Pesca', kind: 'material', tier: 0,
  miningSpeed: 1, placeable: false, previewColor: '#92400e', accentColor: '#38bdf8',
};
ITEM_DEFS[ITEM_IDS.GARRAFA_VAZIA] = {
  id: ITEM_IDS.GARRAFA_VAZIA, name: 'Garrafa Vazia', kind: 'material', tier: 0,
  miningSpeed: 1, placeable: false, previewColor: '#bae6fd', accentColor: '#7dd3fc',
};
ITEM_DEFS[ITEM_IDS.GARRAFA_AGUA_MAR] = {
  id: ITEM_IDS.GARRAFA_AGUA_MAR, name: 'Garrafa de Água do Mar', kind: 'food', tier: 0,
  hungerRestore: 0, saturationRestore: 0, miningSpeed: 1, placeable: false,
  previewColor: '#0284c7', accentColor: '#7dd3fc',
};
ITEM_DEFS[ITEM_IDS.GARRAFA_AGUA_POTAVEL] = {
  id: ITEM_IDS.GARRAFA_AGUA_POTAVEL, name: 'Garrafa de Água Potável', kind: 'food', tier: 0,
  hungerRestore: 0, saturationRestore: 0, miningSpeed: 1, placeable: false,
  previewColor: '#38bdf8', accentColor: '#e0f2fe',
};
ITEM_DEFS[ITEM_IDS.FARINHA_OSSO] = {
  id: ITEM_IDS.FARINHA_OSSO, name: 'Farinha de Osso', kind: 'material', tier: 0,
  miningSpeed: 1, placeable: false, previewColor: '#f8fafc', accentColor: '#cbd5e1',
};
ITEM_DEFS[ITEM_IDS.PICARETA_LENDARIA_MINA] = {
  id: ITEM_IDS.PICARETA_LENDARIA_MINA, name: 'Picareta Lendária da Mina', kind: 'pickaxe', tier: 6,
  materialTier: 'emerald', damage: 9, miningSpeed: 26, placeable: false,
  previewColor: '#22d3ee', accentColor: '#facc15',
};
ITEM_DEFS[ITEM_IDS.ESPADA_LENDARIA_TROVAO] = {
  id: ITEM_IDS.ESPADA_LENDARIA_TROVAO, name: 'Espada Lendária do Trovão', kind: 'sword', tier: 6,
  materialTier: 'emerald', damage: 28, miningSpeed: 1, placeable: false,
  previewColor: '#facc15', accentColor: '#38bdf8',
};
ITEM_DEFS[ITEM_IDS.BOTAS_LENDARIAS_VENTO] = {
  id: ITEM_IDS.BOTAS_LENDARIAS_VENTO, name: 'Botas Lendárias do Vento', kind: 'armor', tier: 6,
  materialTier: 'emerald', armorSlot: 'boots', defense: 6, miningSpeed: 1, placeable: false,
  previewColor: '#a5f3fc', accentColor: '#facc15',
};
ITEM_DEFS[ITEM_IDS.ENXADA] = {
  id: ITEM_IDS.ENXADA, name: 'Enxada', kind: 'shovel', tier: 1, materialTier: 'wood',
  miningSpeed: 2.2, placeable: false, previewColor: '#a16207', accentColor: '#5c381b',
};

// Livros novos + itens estilo Minecraft que faltavam.
const ITENS_NOVOS: [number, string, ItemKind, number, string, string, number?][] = [
  [ITEM_IDS.LIVRO_CONSTRUCAO, 'Livro de Construção', 'material', 0, '#92400e', '#facc15'],
  [ITEM_IDS.LIVRO_FARMS, 'Livro de Farms', 'material', 0, '#166534', '#facc15'],
  [ITEM_IDS.PAPEL, 'Papel', 'material', 0, '#f8fafc', '#cbd5e1'],
  [ITEM_IDS.LIVRO_COMUM, 'Livro', 'material', 0, '#7c2d12', '#facc15'],
  [ITEM_IDS.CANA_ACUCAR, 'Cana-de-Açúcar', 'material', 0, '#65a30d', '#365314'],
  [ITEM_IDS.ACUCAR, 'Açúcar', 'material', 0, '#ffffff', '#e2e8f0'],
  [ITEM_IDS.ARGILA, 'Argila', 'material', 0, '#a8a29e', '#78716c'],
  [ITEM_IDS.TIJOLO_ITEM, 'Tijolo', 'material', 0, '#b45309', '#7c2d12'],
  [ITEM_IDS.TESOURA, 'Tesoura', 'shovel', 2, '#cbd5e1', '#64748b'],
  [ITEM_IDS.ISQUEIRO, 'Isqueiro', 'material', 0, '#94a3b8', '#f97316'],
  [ITEM_IDS.BUSSOLA, 'Bússola', 'material', 0, '#334155', '#ef4444'],
  [ITEM_IDS.RELOGIO, 'Relógio', 'material', 0, '#facc15', '#92400e'],
  [ITEM_IDS.MAPA_ITEM, 'Mapa', 'material', 0, '#fef3c7', '#65a30d'],
  [ITEM_IDS.MACA_DOURADA, 'Maçã Dourada', 'food', 0, '#facc15', '#b45309', 4],
  [ITEM_IDS.BOLO, 'Bolo', 'food', 0, '#f8fafc', '#dc2626', 10],
  [ITEM_IDS.BISCOITO, 'Biscoito', 'food', 0, '#d6a35c', '#78350f', 2],
  [ITEM_IDS.TORTA_ABOBORA, 'Torta de Abóbora', 'food', 0, '#ea580c', '#facc15', 8],
  [ITEM_IDS.ENSOPADO_COGUMELO, 'Ensopado de Cogumelo', 'food', 0, '#b45309', '#dc2626', 6],
  [ITEM_IDS.FRASCO_VIDRO, 'Frasco de Vidro', 'material', 0, '#bae6fd', '#38bdf8'],
  [ITEM_IDS.POLVORA, 'Pólvora', 'material', 0, '#57534e', '#1c1917'],
  [ITEM_IDS.REDSTONE, 'Pó de Redstone', 'material', 0, '#dc2626', '#7f1d1d'],
  [ITEM_IDS.OLHO_ARANHA, 'Olho de Aranha', 'material', 0, '#7c2d12', '#ef4444'],
  [ITEM_IDS.QUARTZO, 'Quartzo', 'material', 0, '#f8fafc', '#cbd5e1'],
  [ITEM_IDS.PLACA_MADEIRA, 'Placa de Madeira', 'material', 0, '#b07a3f', '#5c381b'],
  [ITEM_IDS.MACA, 'Maçã', 'food', 0, '#dc2626', '#65a30d', 4],
  [ITEM_IDS.CRISTAL_BRASA_VIVA, 'Pó de Brasa Viva', 'material', 0, '#39ff14', '#eaffb0'],
  [ITEM_IDS.ESSENCIA_VULTROX, 'Fragmento Sombrio', 'material', 0, '#a855f7', '#3b0764'],
  [ITEM_IDS.TOTEM_IMORTALIDADE, 'Totem da Imortalidade', 'material', 0, '#facc15', '#a855f7'],
];
for (const [id, name, kind, tier, previewColor, accentColor, hungerRestore] of ITENS_NOVOS) {
  ITEM_DEFS[id] = {
    id, name, kind, tier, hungerRestore,
    saturationRestore: hungerRestore ? hungerRestore * 1.2 : undefined,
    miningSpeed: id === ITEM_IDS.TESOURA ? 5 : 1,
    placeable: false, previewColor, accentColor,
  };
}
// Cana-de-acucar planta de verdade: mira no chao do ladinho da agua
// e ela cresce em gomos ate 3 de altura, igual Minecraft.
ITEM_DEFS[ITEM_IDS.CANA_ACUCAR].placeable = true;

// Telhado novo estilo Hytale: item unico por material + Montador.
{
  const telhados: [number, string, string, string][] = [
    [ITEM_IDS.TELHADO_BARRO_ITEM, 'Telhado de Barro', '#c2410c', '#7c2d12'],
    [ITEM_IDS.TELHADO_MADEIRA_ITEM, 'Telhado de Madeira', '#92400e', '#451a03'],
    [ITEM_IDS.TELHADO_PEDRA_ITEM, 'Telhado de Pedra', '#64748b', '#1e293b'],
    [ITEM_IDS.TELHADO_PALHA_ITEM, 'Telhado de Palha', '#eab308', '#854d0e'],
  ];
  for (const [id, name, previewColor, accentColor] of telhados) {
    ITEM_DEFS[id] = {
      id, name, kind: 'block', tier: 0, miningSpeed: 1,
      placeable: true, previewColor, accentColor,
    };
  }
  ITEM_DEFS[ITEM_IDS.MONTADOR_TELHADO] = {
    id: ITEM_IDS.MONTADOR_TELHADO, name: 'Montador de Telhado',
    kind: 'material', tier: 0, miningSpeed: 1, placeable: true,
    previewColor: '#f59e0b', accentColor: '#78350f',
  };
}

for (const crop of CROPS) {
  ITEM_DEFS[crop.seedId] = {
    id: crop.seedId,
    name: `Semente de ${crop.name}`,
    kind: 'material',
    tier: 0,
    miningSpeed: 1,
    placeable: true,
    seedCropBlock: crop.cropBlock,
    previewColor: crop.previewColor,
    accentColor: crop.accentColor,
  };
  ITEM_DEFS[crop.foodId] = {
    id: crop.foodId,
    name: crop.name,
    kind: 'food',
    tier: 0,
    hungerRestore: crop.hungerRestore,
    saturationRestore: crop.hungerRestore * 1.1,
    miningSpeed: 1,
    placeable: false,
    previewColor: crop.previewColor,
    accentColor: crop.accentColor,
  };
}


// Saturação das comidas igual ao Minecraft: comida boa (carne assada)
// segura a fome por muito mais tempo que comida fraca (biscoito).
{
  const saturacaoMinecraft: Record<number, number> = {
    [ITEM_IDS.BIFE_ASSADO]: 12.8,
    [ITEM_IDS.PORCO_ASSADO]: 12.8,
    [ITEM_IDS.COOKED_MEAT]: 12.8,
    [ITEM_IDS.CARNEIRO_ASSADO]: 9.6,
    [ITEM_IDS.MACA_DOURADA]: 9.6,
    [ITEM_IDS.FRANGO_ASSADO]: 7.2,
    [ITEM_IDS.PAO]: 7.2,
    [ITEM_IDS.ENSOPADO_COGUMELO]: 7.2,
    [ITEM_IDS.BATATA_ASSADA]: 6.0,
    [ITEM_IDS.TORTA_ABOBORA]: 4.8,
    [ITEM_IDS.CENOURA]: 3.6,
    [ITEM_IDS.MACA]: 2.4,
    [ITEM_IDS.BIFE_CRU]: 1.8,
    [ITEM_IDS.PORCO_CRU]: 1.8,
    [ITEM_IDS.RAW_MEAT]: 1.8,
    [ITEM_IDS.FRANGO_CRU]: 1.2,
    [ITEM_IDS.CARNEIRO_CRU]: 1.2,
    [ITEM_IDS.MELANCIA]: 1.2,
    [ITEM_IDS.BATATA]: 0.6,
    [ITEM_IDS.RAW_FISH]: 0.4,
    [ITEM_IDS.BISCOITO]: 0.4,
  };
  for (const [id, sat] of Object.entries(saturacaoMinecraft)) {
    if (ITEM_DEFS[Number(id)]) ITEM_DEFS[Number(id)].saturationRestore = sat;
  }
}


export interface BlockMiningSpec {
  hardness: number;
  preferredTool: 'pickaxe' | 'axe' | 'shovel' | 'any';
  minPickaxeTier: number; // 0 = mão, 1 = Madeira+, 2 = Pedra+, 3 = Ferro+, 4 = Diamante+ (picareta fraca quebra sem dropar, igual Minecraft)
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
  [BLOCK_IDS.STONE]: { hardness: 1.65, preferredTool: 'pickaxe', minPickaxeTier: 1, dropItemId: BLOCK_IDS.PEDRA_QUEBRADA },
  [BLOCK_IDS.PEDRA_QUEBRADA]: { hardness: 1.5, preferredTool: 'pickaxe', minPickaxeTier: 1 },
  [BLOCK_IDS.PORTA]: { hardness: 0.9, preferredTool: 'axe', minPickaxeTier: 0 },
  [BLOCK_IDS.PORTA_CIMA]: { hardness: 0.9, preferredTool: 'axe', minPickaxeTier: 0 },
  [BLOCK_IDS.PORTA_ABERTA]: { hardness: 0.9, preferredTool: 'axe', minPickaxeTier: 0 },
  [BLOCK_IDS.PORTA_ABERTA_CIMA]: { hardness: 0.9, preferredTool: 'axe', minPickaxeTier: 0 },
  [BLOCK_IDS.CALCADA]: { hardness: 1.6, preferredTool: 'pickaxe', minPickaxeTier: 1 },
  [BLOCK_IDS.ASPHALT]: { hardness: 1.8, preferredTool: 'pickaxe', minPickaxeTier: 1 },
  // Regra de picareta igual ao Minecraft (pedido do Gilberto): carvão e
  // ferro com picareta de pedra+, ouro com picareta de ferro+, diamante,
  // topázio, opala, citrino, quartzo rosa e as outras gemas só com
  // picareta de diamante+. Picareta fraca quebra devagar e NÃO dropa.
  [BLOCK_IDS.COAL_ORE]: { hardness: 1.8, preferredTool: 'pickaxe', minPickaxeTier: 2, dropItemId: ITEM_IDS.COAL },
  [BLOCK_IDS.IRON_ORE]: { hardness: 2.1, preferredTool: 'pickaxe', minPickaxeTier: 2, dropItemId: ITEM_IDS.IRON_INGOT },
  [BLOCK_IDS.GOLD_ORE]: { hardness: 2.35, preferredTool: 'pickaxe', minPickaxeTier: 3, dropItemId: ITEM_IDS.GOLD_INGOT },
  [BLOCK_IDS.DIAMOND_ORE]: { hardness: 2.8, preferredTool: 'pickaxe', minPickaxeTier: 4, dropItemId: ITEM_IDS.DIAMOND },
  [BLOCK_IDS.EMERALD_ORE]: { hardness: 2.6, preferredTool: 'pickaxe', minPickaxeTier: 4, dropItemId: ITEM_IDS.EMERALD },
  [BLOCK_IDS.TOPAZ_ORE]: { hardness: 3.2, preferredTool: 'pickaxe', minPickaxeTier: 4, dropItemId: ITEM_IDS.TOPAZ },
  [BLOCK_IDS.AMETISTA_ORE]: { hardness: 3.0, preferredTool: 'pickaxe', minPickaxeTier: 4, dropItemId: ITEM_IDS.AMETISTA },
  [BLOCK_IDS.TURMALINA_ORE]: { hardness: 3.3, preferredTool: 'pickaxe', minPickaxeTier: 4, dropItemId: ITEM_IDS.TURMALINA },
  [BLOCK_IDS.AGUA_MARINHA_ORE]: { hardness: 3.4, preferredTool: 'pickaxe', minPickaxeTier: 4, dropItemId: ITEM_IDS.AGUA_MARINHA },
  // Minérios raros do Brasil: só dropam com picareta de diamante ou melhor (pedido do Gilberto)
  [BLOCK_IDS.OPALA_ORE]: { hardness: 3.6, preferredTool: 'pickaxe', minPickaxeTier: 4, dropItemId: ITEM_IDS.OPALA },
  [BLOCK_IDS.CITRINO_ORE]: { hardness: 3.6, preferredTool: 'pickaxe', minPickaxeTier: 4, dropItemId: ITEM_IDS.CITRINO },
  [BLOCK_IDS.QUARTZO_ROSA_ORE]: { hardness: 3.6, preferredTool: 'pickaxe', minPickaxeTier: 4, dropItemId: ITEM_IDS.QUARTZO_ROSA },
  // Plantas e cogumelos das dimensões: quebram com a mão
  [BLOCK_IDS.PLANTA_DOURADA]: { hardness: 0.2, preferredTool: 'any', minPickaxeTier: 0, dropItemId: ITEM_IDS.ERVA_DOURADA },
  [BLOCK_IDS.COGUMELO_DOURADO]: { hardness: 0.2, preferredTool: 'any', minPickaxeTier: 0, dropItemId: ITEM_IDS.COGUMELO_DOURADO_ITEM },
  [BLOCK_IDS.PLANTA_SOMBRIA]: { hardness: 0.2, preferredTool: 'any', minPickaxeTier: 0, dropItemId: ITEM_IDS.FLOR_SOMBRIA },
  [BLOCK_IDS.COGUMELO_SOMBRIO]: { hardness: 0.2, preferredTool: 'any', minPickaxeTier: 0, dropItemId: ITEM_IDS.COGUMELO_SOMBRIO_ITEM },
  // O Altar Final não quebra
  [BLOCK_IDS.ALTAR_FINAL]: { hardness: 99, preferredTool: 'any', minPickaxeTier: 99 },
  [BLOCK_IDS.ALTAR_TESOURO]: { hardness: 2.2, preferredTool: 'pickaxe', minPickaxeTier: 1, dropItemId: ITEM_IDS.CHAVE_SOMBRIA },
  [BLOCK_IDS.GOLD_EMERALD]: { hardness: 2.3, preferredTool: 'pickaxe', minPickaxeTier: 1 },
  [BLOCK_IDS.FURNACE]: { hardness: 1.75, preferredTool: 'pickaxe', minPickaxeTier: 1 },
  [BLOCK_IDS.BED]: { hardness: 1.0, preferredTool: 'axe', minPickaxeTier: 0 },
  [BLOCK_IDS.PORTAL_TO_OVERWORLD]: { hardness: 0.7, preferredTool: 'any', minPickaxeTier: 0 },
  [BLOCK_IDS.PORTAL_TO_TESOURO]: { hardness: 0.7, preferredTool: 'any', minPickaxeTier: 0 },
  [BLOCK_IDS.PORTAL_TO_SOMBRIA]: { hardness: 0.7, preferredTool: 'any', minPickaxeTier: 0 },
  [BLOCK_IDS.MOLDURA_RETORNO]: { hardness: 1.8, preferredTool: 'pickaxe', minPickaxeTier: 1 },
  [BLOCK_IDS.MOLDURA_TESOURO]: { hardness: 1.8, preferredTool: 'pickaxe', minPickaxeTier: 1 },
  [BLOCK_IDS.MOLDURA_SOMBRIA]: { hardness: 1.8, preferredTool: 'pickaxe', minPickaxeTier: 1 },
  [BLOCK_IDS.TRILHO]: { hardness: 0.4, preferredTool: 'pickaxe', minPickaxeTier: 0 },
  [BLOCK_IDS.CARRINHO_MINA]: { hardness: 1.0, preferredTool: 'pickaxe', minPickaxeTier: 0 },
  [BLOCK_IDS.CARRINHO_BAU]: { hardness: 1.2, preferredTool: 'pickaxe', minPickaxeTier: 0 },
  [BLOCK_IDS.TEIA]: { hardness: 0.15, preferredTool: 'any', minPickaxeTier: 0, dropItemId: ITEM_IDS.STRING },
  [BLOCK_IDS.BED_CABECEIRA]: { hardness: 1.0, preferredTool: 'axe', minPickaxeTier: 0, dropItemId: BLOCK_IDS.BED },
  [BLOCK_IDS.CHEST]: { hardness: 1.2, preferredTool: 'axe', minPickaxeTier: 0 },
  [BLOCK_IDS.MESA_CONSTRUCAO]: { hardness: 1.1, preferredTool: 'axe', minPickaxeTier: 0 },
  [BLOCK_IDS.MESA_ENCANTAMENTO]: { hardness: 1.4, preferredTool: 'pickaxe', minPickaxeTier: 0 },
  [BLOCK_IDS.MESA_FUSAO]: { hardness: 1.6, preferredTool: 'pickaxe', minPickaxeTier: 1 },
  [BLOCK_IDS.GRILL]: { hardness: 1.5, preferredTool: 'pickaxe', minPickaxeTier: 1 },
  [BLOCK_IDS.CROP_MILHO]: { hardness: 0.5, preferredTool: 'any', minPickaxeTier: 0 },
  [BLOCK_IDS.CROP_MANDIOCA]: { hardness: 0.5, preferredTool: 'any', minPickaxeTier: 0 },
  [BLOCK_IDS.TOMBSTONE]: { hardness: 1.6, preferredTool: 'pickaxe', minPickaxeTier: 1 },
  [BLOCK_IDS.LAVA]: { hardness: 99, preferredTool: 'any', minPickaxeTier: 99 },
  [BLOCK_IDS.BASALT]: { hardness: 1.7, preferredTool: 'pickaxe', minPickaxeTier: 1 },
  // Farm e plantação
  [BLOCK_IDS.CERCA]: { hardness: 0.7, preferredTool: 'axe', minPickaxeTier: 0 },
  [BLOCK_IDS.PORTAO]: { hardness: 0.7, preferredTool: 'axe', minPickaxeTier: 0 },
  [BLOCK_IDS.PORTAO_ABERTO]: { hardness: 0.7, preferredTool: 'axe', minPickaxeTier: 0, dropItemId: BLOCK_IDS.PORTAO },
  [BLOCK_IDS.TERRA_ARADA]: { hardness: 0.4, preferredTool: 'shovel', minPickaxeTier: 0, dropItemId: BLOCK_IDS.DIRT },
  [BLOCK_IDS.BROTO]: { hardness: 0.15, preferredTool: 'any', minPickaxeTier: 0 },
  [BLOCK_IDS.TIJOLO_PEDRA]: { hardness: 1.7, preferredTool: 'pickaxe', minPickaxeTier: 1 },
  [BLOCK_IDS.TABUA_ESCURA]: { hardness: 0.9, preferredTool: 'axe', minPickaxeTier: 0 },
  [BLOCK_IDS.TABUA_CLARA]: { hardness: 0.9, preferredTool: 'axe', minPickaxeTier: 0 },
  [BLOCK_IDS.BLOCO_QUARTZO]: { hardness: 1.5, preferredTool: 'pickaxe', minPickaxeTier: 1 },
  [BLOCK_IDS.PLACA_PRESSAO_MADEIRA]: { hardness: 0.35, preferredTool: 'axe', minPickaxeTier: 0 },
  [BLOCK_IDS.PLACA_PRESSAO_PEDRA]: { hardness: 0.55, preferredTool: 'pickaxe', minPickaxeTier: 0 },
  [BLOCK_IDS.PLACA_PRESSAO_MADEIRA_PISADA]: { hardness: 0.35, preferredTool: 'axe', minPickaxeTier: 0, dropItemId: BLOCK_IDS.PLACA_PRESSAO_MADEIRA },
  [BLOCK_IDS.PLACA_PRESSAO_PEDRA_PISADA]: { hardness: 0.55, preferredTool: 'pickaxe', minPickaxeTier: 0, dropItemId: BLOCK_IDS.PLACA_PRESSAO_PEDRA },
  [BLOCK_IDS.FIO_BRASA_VIVA]: { hardness: 0.15, preferredTool: 'any', minPickaxeTier: 0 },
  [BLOCK_IDS.FIO_BRASA_VIVA_LIGADO]: { hardness: 0.15, preferredTool: 'any', minPickaxeTier: 0, dropItemId: BLOCK_IDS.FIO_BRASA_VIVA },
  // Brasa Viva: bem fundo na caverna, so com picareta de ferro ou melhor.
  [BLOCK_IDS.BRASA_VIVA_ORE]: { hardness: 2.7, preferredTool: 'pickaxe', minPickaxeTier: 3, dropItemId: ITEM_IDS.CRISTAL_BRASA_VIVA },
};
for (let id = BLOCK_IDS.TELHADO_BARRO_N; id <= BLOCK_IDS.TELHADO_PALHA_O; id++) {
  const material = Math.floor((id - BLOCK_IDS.TELHADO_BARRO_N) / 4);
  BLOCK_MINING[id] = {
    hardness: material === 3 ? 0.55 : material === 1 ? 0.85 : 1.25,
    preferredTool: material === 1 || material === 3 ? 'axe' : 'pickaxe',
    minPickaxeTier: 0,
    // Telhado antigo que sobrar em algum lugar devolve o item NOVO.
    dropItemId: telhadoEquivalente(id),
  };
}
for (let id = BLOCK_IDS.TELHADO_HYTALE_BASE;
     id < BLOCK_IDS.TELHADO_HYTALE_BASE + TELHADO_HYTALE_TOTAL; id++) {
  const info = infoTelhadoNovo(id)!;
  BLOCK_MINING[id] = {
    hardness: info.material === 3 ? 0.55 : info.material === 1 ? 0.85 : 1.25,
    preferredTool: info.material === 1 || info.material === 3 ? 'axe' : 'pickaxe',
    minPickaxeTier: 0,
    dropItemId: itemTelhadoPorMaterial(info.material),
  };
}
for (let id = BLOCK_IDS.PISTAO_N; id <= BLOCK_IDS.CABECA_PISTAO_GRUDENTO_O; id++) {
  const info = infoPistao(id);
  BLOCK_MINING[id] = {
    hardness: 1.1, preferredTool: 'axe', minPickaxeTier: 0,
    dropItemId: info ? info.base : (id >= BLOCK_IDS.CABECA_PISTAO_GRUDENTO_N
      ? BLOCK_IDS.PISTAO_GRUDENTO_N : BLOCK_IDS.PISTAO_N),
  };
}
for (const crop of CROPS) {
  BLOCK_MINING[crop.cropBlock] = { hardness: 0.35, preferredTool: 'any', minPickaxeTier: 0 };
}
// Sertao/deserto/cana: planta quebra na mao; cacto dropa ele mesmo
// para replantar na areia; arenito e terra rachada saem na pa/picareta.
BLOCK_MINING[BLOCK_IDS.CANA_ACUCAR_BLOCO] = { hardness: 0.2, preferredTool: 'any', minPickaxeTier: 0, dropItemId: ITEM_IDS.CANA_ACUCAR };
BLOCK_MINING[BLOCK_IDS.CACTO] = { hardness: 0.4, preferredTool: 'any', minPickaxeTier: 0 };
BLOCK_MINING[BLOCK_IDS.MANDACARU] = { hardness: 0.4, preferredTool: 'any', minPickaxeTier: 0 };
BLOCK_MINING[BLOCK_IDS.XIQUE_XIQUE] = { hardness: 0.35, preferredTool: 'any', minPickaxeTier: 0 };
BLOCK_MINING[BLOCK_IDS.ARBUSTO_SECO] = { hardness: 0.15, preferredTool: 'any', minPickaxeTier: 0, dropItemId: ITEM_IDS.STICK };
BLOCK_MINING[BLOCK_IDS.CORAL] = { hardness: 0.2, preferredTool: 'any', minPickaxeTier: 0, dropItemId: BLOCK_IDS.CORAL };
BLOCK_MINING[BLOCK_IDS.ALGA_MARINHA] = { hardness: 0.1, preferredTool: 'any', minPickaxeTier: 0, dropItemId: BLOCK_IDS.ALGA_MARINHA };
BLOCK_MINING[BLOCK_IDS.ESTRELA_DO_MAR] = { hardness: 0.1, preferredTool: 'any', minPickaxeTier: 0, dropItemId: BLOCK_IDS.ESTRELA_DO_MAR };
// Biomas novos: tronco no machado, folha/flor na mao, bambu rapido.
for (const id of [BLOCK_IDS.LOG_CARVALHO_ESCURO, BLOCK_IDS.LOG_BETULA, BLOCK_IDS.LOG_CEREJEIRA, BLOCK_IDS.LOG_MANGUE, BLOCK_IDS.LOG_PINHEIRO, BLOCK_IDS.LOG_PANTANAL, BLOCK_IDS.TABUA_PANTANAL]) {
  BLOCK_MINING[id] = { hardness: 1.05, preferredTool: 'axe', minPickaxeTier: 0 };
}
for (const id of [BLOCK_IDS.FOLHA_CARVALHO_ESCURO, BLOCK_IDS.FOLHA_BETULA, BLOCK_IDS.FOLHA_CEREJEIRA, BLOCK_IDS.FOLHA_SELVA, BLOCK_IDS.FOLHA_MANGUE, BLOCK_IDS.FOLHA_PINHEIRO, BLOCK_IDS.FOLHA_PANTANAL, BLOCK_IDS.FOLHA_OUTONO, BLOCK_IDS.FOLHA_OUTONO_VERMELHA]) {
  BLOCK_MINING[id] = { hardness: 0.22, preferredTool: 'any', minPickaxeTier: 0 };
}
BLOCK_MINING[BLOCK_IDS.BAMBU_GRANDE] = { hardness: 0.15, preferredTool: 'any', minPickaxeTier: 0, dropItemId: BLOCK_IDS.BAMBU_GRANDE };
BLOCK_MINING[BLOCK_IDS.FLOR_CAMPO] = { hardness: 0.1, preferredTool: 'any', minPickaxeTier: 0, dropItemId: BLOCK_IDS.FLOR_CAMPO };
BLOCK_MINING[BLOCK_IDS.FLOR_PANTANAL] = { hardness: 0.1, preferredTool: 'any', minPickaxeTier: 0, dropItemId: BLOCK_IDS.FLOR_PANTANAL };
BLOCK_MINING[BLOCK_IDS.BLOCO_CRISTAL_PANTANAL] = { hardness: 1.4, preferredTool: 'pickaxe', minPickaxeTier: 0, dropItemId: BLOCK_IDS.BLOCO_CRISTAL_PANTANAL };
// Gruta Gelada: gelo quebra na mao/picareta e devolve o gelo
// inteiro; cristal de gelo dropa o item Cristal de Gelo.
for (const id of [BLOCK_IDS.GELO_QUEBRADICO, BLOCK_IDS.GELO_RACHADO_1, BLOCK_IDS.GELO_RACHADO_2]) {
  BLOCK_MINING[id] = { hardness: 0.5, preferredTool: 'pickaxe', minPickaxeTier: 0, dropItemId: BLOCK_IDS.GELO_QUEBRADICO };
}
BLOCK_MINING[BLOCK_IDS.CRISTAL_GELO_BLOCO] = { hardness: 0.9, preferredTool: 'pickaxe', minPickaxeTier: 0, dropItemId: ITEM_IDS.CRISTAL_GELO };
// TNT quebra na mao e volta pra mochila (acesa nao quebra: ja vai explodir).
BLOCK_MINING[BLOCK_IDS.TNT_MEDIA] = { hardness: 0.25, preferredTool: 'any', minPickaxeTier: 0, dropItemId: BLOCK_IDS.TNT_MEDIA };
BLOCK_MINING[BLOCK_IDS.TNT_FORTE] = { hardness: 0.25, preferredTool: 'any', minPickaxeTier: 0, dropItemId: BLOCK_IDS.TNT_FORTE };
BLOCK_MINING[BLOCK_IDS.GRAMA_FLORIDA] = { hardness: 0.55, preferredTool: 'shovel', minPickaxeTier: 0 };
BLOCK_MINING[BLOCK_IDS.ARENITO] = { hardness: 0.9, preferredTool: 'pickaxe', minPickaxeTier: 0 };
BLOCK_MINING[BLOCK_IDS.TERRA_RACHADA] = { hardness: 0.55, preferredTool: 'shovel', minPickaxeTier: 0 };
BLOCK_MINING[BLOCK_IDS.TERRA_VERMELHA] = { hardness: 0.5, preferredTool: 'shovel', minPickaxeTier: 0 };
BLOCK_MINING[BLOCK_IDS.FOLHA_SECA] = { hardness: 0.25, preferredTool: 'any', minPickaxeTier: 0 };
BLOCK_MINING[BLOCK_IDS.PAREDE_TAIPA] = { hardness: 0.8, preferredTool: 'shovel', minPickaxeTier: 0 };
// Cavernas profundas: pedra profunda e mais dura que a pedra comum,
// rocha-mae nao quebra de jeito nenhum (igual bedrock), gerador da
// masmorra quebra com picareta e para de nascer monstro.
BLOCK_MINING[BLOCK_IDS.PEDRA_PROFUNDA] = { hardness: 2.4, preferredTool: 'pickaxe', minPickaxeTier: 1 };
BLOCK_MINING[BLOCK_IDS.ROCHA_MAE] = { hardness: 99, preferredTool: 'any', minPickaxeTier: 99 };
BLOCK_MINING[BLOCK_IDS.ESTALACTITE] = { hardness: 0.7, preferredTool: 'pickaxe', minPickaxeTier: 0 };
BLOCK_MINING[BLOCK_IDS.ESTALAGMITE] = { hardness: 0.7, preferredTool: 'pickaxe', minPickaxeTier: 0 };
BLOCK_MINING[BLOCK_IDS.MUSGO_CAVERNA] = { hardness: 0.35, preferredTool: 'shovel', minPickaxeTier: 0 };
BLOCK_MINING[BLOCK_IDS.FRUTA_BRILHANTE] = { hardness: 0.2, preferredTool: 'any', minPickaxeTier: 0 };
BLOCK_MINING[BLOCK_IDS.GERADOR_MONSTROS] = { hardness: 2.2, preferredTool: 'pickaxe', minPickaxeTier: 1 };
// Tocha quebra rapidinho com a mao, igual Minecraft; parede devolve a base.
for (let id = BLOCK_IDS.TOCHA; id <= BLOCK_IDS.TOCHA_APAGADA_PAREDE_O; id++) {
  BLOCK_MINING[id] = { hardness: 0.08, preferredTool: 'any', minPickaxeTier: 0, dropItemId: BLOCK_IDS.TOCHA };
}

/** Durabilidade máxima igual ao Minecraft (pedido do Gilberto):
 *  madeira 59, pedra 131, ferro 250, ouro 32 (pouca!), diamante 1561,
 *  gemas brasileiras mais ainda. Arco 384, escudo 336. Armadura
 *  escala pela peça. 0 = item sem durabilidade. */
export function durabilidadeMaxima(itemId: number): number {
  const info = ITEM_DEFS[itemId];
  if (!info) return 0;
  if (itemId === ITEM_IDS.ARCO) return 384;
  if (itemId === ITEM_IDS.MOTOSSERRA) return 500;
  const porMaterial: Record<string, number> = {
    wood: 59, stone: 131, iron: 250, gold: 32, diamond: 1561,
    emerald: 2031, explorer: 250,
  };
  const porTier = [0, 59, 131, 250, 1561, 2031, 3000];
  if (info.kind === 'shield') {
    return info.materialTier === 'diamond' ? 800 : info.materialTier === 'iron' ? 500 : 336;
  }
  if (info.kind === 'armor') {
    const base = porMaterial[info.materialTier || ''] ?? porTier[Math.min(6, info.tier)] ?? 0;
    const fator = info.armorSlot === 'helmet' ? 0.7 : info.armorSlot === 'leggings' ? 0.9
      : info.armorSlot === 'boots' ? 0.65 : 1;
    return Math.round(base * fator);
  }
  if (['pickaxe', 'axe', 'shovel', 'sword'].includes(info.kind)) {
    return porMaterial[info.materialTier || ''] ?? porTier[Math.min(6, info.tier)] ?? 0;
  }
  return 0;
}


// Conjuntos de armadura/equipamento 19/12 (desenho proprio, pixel brilhante
// igual a referencia): capacete/peitoral/calca/bota + espada/picareta/
// machado/pa/arco por material. Aparecem no criativo/inventario; defesa e
// dano sobem com o material. Arco novo atira igual ao arco comum (ehArco).
ITEM_DEFS[ITEM_IDS.CAPACETE_COURO] = { id: ITEM_IDS.CAPACETE_COURO, name: 'Capacete de Couro', kind: 'armor', tier: 1, materialTier: 'wood', armorSlot: 'helmet', defense: 2, miningSpeed: 1, placeable: false, previewColor: '#b45309', accentColor: '#78350f' };
ITEM_DEFS[ITEM_IDS.PEITORAL_COURO] = { id: ITEM_IDS.PEITORAL_COURO, name: 'Peitoral de Couro', kind: 'armor', tier: 1, materialTier: 'wood', armorSlot: 'chestplate', defense: 3, miningSpeed: 1, placeable: false, previewColor: '#b45309', accentColor: '#78350f' };
ITEM_DEFS[ITEM_IDS.CALCA_COURO] = { id: ITEM_IDS.CALCA_COURO, name: 'Calça de Couro', kind: 'armor', tier: 1, materialTier: 'wood', armorSlot: 'leggings', defense: 2, miningSpeed: 1, placeable: false, previewColor: '#b45309', accentColor: '#78350f' };
ITEM_DEFS[ITEM_IDS.BOTAS_COURO] = { id: ITEM_IDS.BOTAS_COURO, name: 'Botas de Couro', kind: 'armor', tier: 1, materialTier: 'wood', armorSlot: 'boots', defense: 1, miningSpeed: 1, placeable: false, previewColor: '#b45309', accentColor: '#78350f' };
ITEM_DEFS[ITEM_IDS.ESPADA_COURO] = { id: ITEM_IDS.ESPADA_COURO, name: 'Espada de Couro', kind: 'sword', tier: 1, materialTier: 'wood', damage: 4, miningSpeed: 1, placeable: false, previewColor: '#b45309', accentColor: '#78350f' };
ITEM_DEFS[ITEM_IDS.PICARETA_COURO] = { id: ITEM_IDS.PICARETA_COURO, name: 'Picareta de Couro', kind: 'pickaxe', tier: 1, materialTier: 'wood', miningSpeed: 1.2, placeable: false, previewColor: '#b45309', accentColor: '#78350f' };
ITEM_DEFS[ITEM_IDS.MACHADO_COURO] = { id: ITEM_IDS.MACHADO_COURO, name: 'Machado de Couro', kind: 'axe', tier: 1, materialTier: 'wood', damage: 2, miningSpeed: 1.2, placeable: false, previewColor: '#b45309', accentColor: '#78350f' };
ITEM_DEFS[ITEM_IDS.PA_COURO] = { id: ITEM_IDS.PA_COURO, name: 'Pá de Couro', kind: 'shovel', tier: 1, materialTier: 'wood', miningSpeed: 1.2, placeable: false, previewColor: '#b45309', accentColor: '#78350f' };
ITEM_DEFS[ITEM_IDS.ARCO_COURO] = { id: ITEM_IDS.ARCO_COURO, name: 'Arco de Couro', kind: 'sword', tier: 1, materialTier: 'wood', damage: 3, miningSpeed: 1, placeable: false, previewColor: '#b45309', accentColor: '#78350f' };
ITEM_DEFS[ITEM_IDS.CAPACETE_ESMERALDA] = { id: ITEM_IDS.CAPACETE_ESMERALDA, name: 'Capacete de Esmeralda', kind: 'armor', tier: 5, materialTier: 'emerald', armorSlot: 'helmet', defense: 5, miningSpeed: 1, placeable: false, previewColor: '#22c55e', accentColor: '#14532d' };
ITEM_DEFS[ITEM_IDS.PEITORAL_ESMERALDA] = { id: ITEM_IDS.PEITORAL_ESMERALDA, name: 'Peitoral de Esmeralda', kind: 'armor', tier: 5, materialTier: 'emerald', armorSlot: 'chestplate', defense: 7, miningSpeed: 1, placeable: false, previewColor: '#22c55e', accentColor: '#14532d' };
ITEM_DEFS[ITEM_IDS.CALCA_ESMERALDA] = { id: ITEM_IDS.CALCA_ESMERALDA, name: 'Calça de Esmeralda', kind: 'armor', tier: 5, materialTier: 'emerald', armorSlot: 'leggings', defense: 6, miningSpeed: 1, placeable: false, previewColor: '#22c55e', accentColor: '#14532d' };
ITEM_DEFS[ITEM_IDS.BOTAS_ESMERALDA] = { id: ITEM_IDS.BOTAS_ESMERALDA, name: 'Botas de Esmeralda', kind: 'armor', tier: 5, materialTier: 'emerald', armorSlot: 'boots', defense: 4, miningSpeed: 1, placeable: false, previewColor: '#22c55e', accentColor: '#14532d' };
ITEM_DEFS[ITEM_IDS.ESPADA_ESMERALDA] = { id: ITEM_IDS.ESPADA_ESMERALDA, name: 'Espada de Esmeralda', kind: 'sword', tier: 5, materialTier: 'emerald', damage: 9, miningSpeed: 1, placeable: false, previewColor: '#22c55e', accentColor: '#14532d' };
ITEM_DEFS[ITEM_IDS.PICARETA_ESMERALDA] = { id: ITEM_IDS.PICARETA_ESMERALDA, name: 'Picareta de Esmeralda', kind: 'pickaxe', tier: 5, materialTier: 'emerald', miningSpeed: 7, placeable: false, previewColor: '#22c55e', accentColor: '#14532d' };
ITEM_DEFS[ITEM_IDS.MACHADO_ESMERALDA] = { id: ITEM_IDS.MACHADO_ESMERALDA, name: 'Machado de Esmeralda', kind: 'axe', tier: 5, materialTier: 'emerald', damage: 7, miningSpeed: 7, placeable: false, previewColor: '#22c55e', accentColor: '#14532d' };
ITEM_DEFS[ITEM_IDS.PA_ESMERALDA] = { id: ITEM_IDS.PA_ESMERALDA, name: 'Pá de Esmeralda', kind: 'shovel', tier: 5, materialTier: 'emerald', miningSpeed: 7, placeable: false, previewColor: '#22c55e', accentColor: '#14532d' };
ITEM_DEFS[ITEM_IDS.ARCO_ESMERALDA] = { id: ITEM_IDS.ARCO_ESMERALDA, name: 'Arco de Esmeralda', kind: 'sword', tier: 5, materialTier: 'emerald', damage: 8, miningSpeed: 1, placeable: false, previewColor: '#22c55e', accentColor: '#14532d' };
ITEM_DEFS[ITEM_IDS.CAPACETE_AMETISTA] = { id: ITEM_IDS.CAPACETE_AMETISTA, name: 'Capacete de Ametista', kind: 'armor', tier: 5, materialTier: 'diamond', armorSlot: 'helmet', defense: 5, miningSpeed: 1, placeable: false, previewColor: '#a855f7', accentColor: '#581c87' };
ITEM_DEFS[ITEM_IDS.PEITORAL_AMETISTA] = { id: ITEM_IDS.PEITORAL_AMETISTA, name: 'Peitoral de Ametista', kind: 'armor', tier: 5, materialTier: 'diamond', armorSlot: 'chestplate', defense: 7, miningSpeed: 1, placeable: false, previewColor: '#a855f7', accentColor: '#581c87' };
ITEM_DEFS[ITEM_IDS.CALCA_AMETISTA] = { id: ITEM_IDS.CALCA_AMETISTA, name: 'Calça de Ametista', kind: 'armor', tier: 5, materialTier: 'diamond', armorSlot: 'leggings', defense: 6, miningSpeed: 1, placeable: false, previewColor: '#a855f7', accentColor: '#581c87' };
ITEM_DEFS[ITEM_IDS.BOTAS_AMETISTA] = { id: ITEM_IDS.BOTAS_AMETISTA, name: 'Botas de Ametista', kind: 'armor', tier: 5, materialTier: 'diamond', armorSlot: 'boots', defense: 4, miningSpeed: 1, placeable: false, previewColor: '#a855f7', accentColor: '#581c87' };
ITEM_DEFS[ITEM_IDS.ESPADA_AMETISTA] = { id: ITEM_IDS.ESPADA_AMETISTA, name: 'Espada de Ametista', kind: 'sword', tier: 5, materialTier: 'diamond', damage: 9, miningSpeed: 1, placeable: false, previewColor: '#a855f7', accentColor: '#581c87' };
ITEM_DEFS[ITEM_IDS.PICARETA_AMETISTA] = { id: ITEM_IDS.PICARETA_AMETISTA, name: 'Picareta de Ametista', kind: 'pickaxe', tier: 5, materialTier: 'diamond', miningSpeed: 7, placeable: false, previewColor: '#a855f7', accentColor: '#581c87' };
ITEM_DEFS[ITEM_IDS.MACHADO_AMETISTA] = { id: ITEM_IDS.MACHADO_AMETISTA, name: 'Machado de Ametista', kind: 'axe', tier: 5, materialTier: 'diamond', damage: 7, miningSpeed: 7, placeable: false, previewColor: '#a855f7', accentColor: '#581c87' };
ITEM_DEFS[ITEM_IDS.PA_AMETISTA] = { id: ITEM_IDS.PA_AMETISTA, name: 'Pá de Ametista', kind: 'shovel', tier: 5, materialTier: 'diamond', miningSpeed: 7, placeable: false, previewColor: '#a855f7', accentColor: '#581c87' };
ITEM_DEFS[ITEM_IDS.ARCO_AMETISTA] = { id: ITEM_IDS.ARCO_AMETISTA, name: 'Arco de Ametista', kind: 'sword', tier: 5, materialTier: 'diamond', damage: 8, miningSpeed: 1, placeable: false, previewColor: '#a855f7', accentColor: '#581c87' };
ITEM_DEFS[ITEM_IDS.CAPACETE_RUBI_NEGRO] = { id: ITEM_IDS.CAPACETE_RUBI_NEGRO, name: 'Capacete de Rubi Negro', kind: 'armor', tier: 6, materialTier: 'diamond', armorSlot: 'helmet', defense: 6, miningSpeed: 1, placeable: false, previewColor: '#dc2626', accentColor: '#111827' };
ITEM_DEFS[ITEM_IDS.PEITORAL_RUBI_NEGRO] = { id: ITEM_IDS.PEITORAL_RUBI_NEGRO, name: 'Peitoral de Rubi Negro', kind: 'armor', tier: 6, materialTier: 'diamond', armorSlot: 'chestplate', defense: 8, miningSpeed: 1, placeable: false, previewColor: '#dc2626', accentColor: '#111827' };
ITEM_DEFS[ITEM_IDS.CALCA_RUBI_NEGRO] = { id: ITEM_IDS.CALCA_RUBI_NEGRO, name: 'Calça de Rubi Negro', kind: 'armor', tier: 6, materialTier: 'diamond', armorSlot: 'leggings', defense: 7, miningSpeed: 1, placeable: false, previewColor: '#dc2626', accentColor: '#111827' };
ITEM_DEFS[ITEM_IDS.BOTAS_RUBI_NEGRO] = { id: ITEM_IDS.BOTAS_RUBI_NEGRO, name: 'Botas de Rubi Negro', kind: 'armor', tier: 6, materialTier: 'diamond', armorSlot: 'boots', defense: 5, miningSpeed: 1, placeable: false, previewColor: '#dc2626', accentColor: '#111827' };
ITEM_DEFS[ITEM_IDS.ESPADA_RUBI_NEGRO] = { id: ITEM_IDS.ESPADA_RUBI_NEGRO, name: 'Espada de Rubi Negro', kind: 'sword', tier: 6, materialTier: 'diamond', damage: 11, miningSpeed: 1, placeable: false, previewColor: '#dc2626', accentColor: '#111827' };
ITEM_DEFS[ITEM_IDS.PICARETA_RUBI_NEGRO] = { id: ITEM_IDS.PICARETA_RUBI_NEGRO, name: 'Picareta de Rubi Negro', kind: 'pickaxe', tier: 6, materialTier: 'diamond', miningSpeed: 8, placeable: false, previewColor: '#dc2626', accentColor: '#111827' };
ITEM_DEFS[ITEM_IDS.MACHADO_RUBI_NEGRO] = { id: ITEM_IDS.MACHADO_RUBI_NEGRO, name: 'Machado de Rubi Negro', kind: 'axe', tier: 6, materialTier: 'diamond', damage: 9, miningSpeed: 8, placeable: false, previewColor: '#dc2626', accentColor: '#111827' };
ITEM_DEFS[ITEM_IDS.PA_RUBI_NEGRO] = { id: ITEM_IDS.PA_RUBI_NEGRO, name: 'Pá de Rubi Negro', kind: 'shovel', tier: 6, materialTier: 'diamond', miningSpeed: 8, placeable: false, previewColor: '#dc2626', accentColor: '#111827' };
ITEM_DEFS[ITEM_IDS.ARCO_RUBI_NEGRO] = { id: ITEM_IDS.ARCO_RUBI_NEGRO, name: 'Arco de Rubi Negro', kind: 'sword', tier: 6, materialTier: 'diamond', damage: 10, miningSpeed: 1, placeable: false, previewColor: '#dc2626', accentColor: '#111827' };
ITEM_DEFS[ITEM_IDS.CAPACETE_SOMBRIO] = { id: ITEM_IDS.CAPACETE_SOMBRIO, name: 'Capacete de Sombrio', kind: 'armor', tier: 6, materialTier: 'diamond', armorSlot: 'helmet', defense: 6, miningSpeed: 1, placeable: false, previewColor: '#6d28d9', accentColor: '#1e1b4b' };
ITEM_DEFS[ITEM_IDS.PEITORAL_SOMBRIO] = { id: ITEM_IDS.PEITORAL_SOMBRIO, name: 'Peitoral de Sombrio', kind: 'armor', tier: 6, materialTier: 'diamond', armorSlot: 'chestplate', defense: 8, miningSpeed: 1, placeable: false, previewColor: '#6d28d9', accentColor: '#1e1b4b' };
ITEM_DEFS[ITEM_IDS.CALCA_SOMBRIO] = { id: ITEM_IDS.CALCA_SOMBRIO, name: 'Calça de Sombrio', kind: 'armor', tier: 6, materialTier: 'diamond', armorSlot: 'leggings', defense: 7, miningSpeed: 1, placeable: false, previewColor: '#6d28d9', accentColor: '#1e1b4b' };
ITEM_DEFS[ITEM_IDS.BOTAS_SOMBRIO] = { id: ITEM_IDS.BOTAS_SOMBRIO, name: 'Botas de Sombrio', kind: 'armor', tier: 6, materialTier: 'diamond', armorSlot: 'boots', defense: 5, miningSpeed: 1, placeable: false, previewColor: '#6d28d9', accentColor: '#1e1b4b' };
ITEM_DEFS[ITEM_IDS.ESPADA_SOMBRIO] = { id: ITEM_IDS.ESPADA_SOMBRIO, name: 'Espada de Sombrio', kind: 'sword', tier: 6, materialTier: 'diamond', damage: 11, miningSpeed: 1, placeable: false, previewColor: '#6d28d9', accentColor: '#1e1b4b' };
ITEM_DEFS[ITEM_IDS.PICARETA_SOMBRIO] = { id: ITEM_IDS.PICARETA_SOMBRIO, name: 'Picareta de Sombrio', kind: 'pickaxe', tier: 6, materialTier: 'diamond', miningSpeed: 8, placeable: false, previewColor: '#6d28d9', accentColor: '#1e1b4b' };
ITEM_DEFS[ITEM_IDS.MACHADO_SOMBRIO] = { id: ITEM_IDS.MACHADO_SOMBRIO, name: 'Machado de Sombrio', kind: 'axe', tier: 6, materialTier: 'diamond', damage: 9, miningSpeed: 8, placeable: false, previewColor: '#6d28d9', accentColor: '#1e1b4b' };
ITEM_DEFS[ITEM_IDS.PA_SOMBRIO] = { id: ITEM_IDS.PA_SOMBRIO, name: 'Pá de Sombrio', kind: 'shovel', tier: 6, materialTier: 'diamond', miningSpeed: 8, placeable: false, previewColor: '#6d28d9', accentColor: '#1e1b4b' };
ITEM_DEFS[ITEM_IDS.ARCO_SOMBRIO] = { id: ITEM_IDS.ARCO_SOMBRIO, name: 'Arco de Sombrio', kind: 'sword', tier: 6, materialTier: 'diamond', damage: 10, miningSpeed: 1, placeable: false, previewColor: '#6d28d9', accentColor: '#1e1b4b' };
ITEM_DEFS[ITEM_IDS.CAPACETE_GELO] = { id: ITEM_IDS.CAPACETE_GELO, name: 'Capacete de Gelo', kind: 'armor', tier: 5, materialTier: 'diamond', armorSlot: 'helmet', defense: 5, miningSpeed: 1, placeable: false, previewColor: '#7dd3fc', accentColor: '#e0f2fe' };
ITEM_DEFS[ITEM_IDS.PEITORAL_GELO] = { id: ITEM_IDS.PEITORAL_GELO, name: 'Peitoral de Gelo', kind: 'armor', tier: 5, materialTier: 'diamond', armorSlot: 'chestplate', defense: 7, miningSpeed: 1, placeable: false, previewColor: '#7dd3fc', accentColor: '#e0f2fe' };
ITEM_DEFS[ITEM_IDS.CALCA_GELO] = { id: ITEM_IDS.CALCA_GELO, name: 'Calça de Gelo', kind: 'armor', tier: 5, materialTier: 'diamond', armorSlot: 'leggings', defense: 6, miningSpeed: 1, placeable: false, previewColor: '#7dd3fc', accentColor: '#e0f2fe' };
ITEM_DEFS[ITEM_IDS.BOTAS_GELO] = { id: ITEM_IDS.BOTAS_GELO, name: 'Botas de Gelo', kind: 'armor', tier: 5, materialTier: 'diamond', armorSlot: 'boots', defense: 4, miningSpeed: 1, placeable: false, previewColor: '#7dd3fc', accentColor: '#e0f2fe' };
ITEM_DEFS[ITEM_IDS.ESPADA_GELO] = { id: ITEM_IDS.ESPADA_GELO, name: 'Espada de Gelo', kind: 'sword', tier: 5, materialTier: 'diamond', damage: 9, miningSpeed: 1, placeable: false, previewColor: '#7dd3fc', accentColor: '#e0f2fe' };
ITEM_DEFS[ITEM_IDS.PICARETA_GELO] = { id: ITEM_IDS.PICARETA_GELO, name: 'Picareta de Gelo', kind: 'pickaxe', tier: 5, materialTier: 'diamond', miningSpeed: 7, placeable: false, previewColor: '#7dd3fc', accentColor: '#e0f2fe' };
ITEM_DEFS[ITEM_IDS.MACHADO_GELO] = { id: ITEM_IDS.MACHADO_GELO, name: 'Machado de Gelo', kind: 'axe', tier: 5, materialTier: 'diamond', damage: 7, miningSpeed: 7, placeable: false, previewColor: '#7dd3fc', accentColor: '#e0f2fe' };
ITEM_DEFS[ITEM_IDS.PA_GELO] = { id: ITEM_IDS.PA_GELO, name: 'Pá de Gelo', kind: 'shovel', tier: 5, materialTier: 'diamond', miningSpeed: 7, placeable: false, previewColor: '#7dd3fc', accentColor: '#e0f2fe' };
ITEM_DEFS[ITEM_IDS.ARCO_GELO] = { id: ITEM_IDS.ARCO_GELO, name: 'Arco de Gelo', kind: 'sword', tier: 5, materialTier: 'diamond', damage: 8, miningSpeed: 1, placeable: false, previewColor: '#7dd3fc', accentColor: '#e0f2fe' };
ITEM_DEFS[ITEM_IDS.CAPACETE_REAL_AZUL_OURO] = { id: ITEM_IDS.CAPACETE_REAL_AZUL_OURO, name: 'Capacete de Real Azul & Ouro', kind: 'armor', tier: 7, materialTier: 'gold', armorSlot: 'helmet', defense: 7, miningSpeed: 1, placeable: false, previewColor: '#2563eb', accentColor: '#facc15' };
ITEM_DEFS[ITEM_IDS.PEITORAL_REAL_AZUL_OURO] = { id: ITEM_IDS.PEITORAL_REAL_AZUL_OURO, name: 'Peitoral de Real Azul & Ouro', kind: 'armor', tier: 7, materialTier: 'gold', armorSlot: 'chestplate', defense: 9, miningSpeed: 1, placeable: false, previewColor: '#2563eb', accentColor: '#facc15' };
ITEM_DEFS[ITEM_IDS.CALCA_REAL_AZUL_OURO] = { id: ITEM_IDS.CALCA_REAL_AZUL_OURO, name: 'Calça de Real Azul & Ouro', kind: 'armor', tier: 7, materialTier: 'gold', armorSlot: 'leggings', defense: 8, miningSpeed: 1, placeable: false, previewColor: '#2563eb', accentColor: '#facc15' };
ITEM_DEFS[ITEM_IDS.BOTAS_REAL_AZUL_OURO] = { id: ITEM_IDS.BOTAS_REAL_AZUL_OURO, name: 'Botas de Real Azul & Ouro', kind: 'armor', tier: 7, materialTier: 'gold', armorSlot: 'boots', defense: 6, miningSpeed: 1, placeable: false, previewColor: '#2563eb', accentColor: '#facc15' };
ITEM_DEFS[ITEM_IDS.ESPADA_REAL_AZUL_OURO] = { id: ITEM_IDS.ESPADA_REAL_AZUL_OURO, name: 'Espada de Real Azul & Ouro', kind: 'sword', tier: 7, materialTier: 'gold', damage: 12, miningSpeed: 1, placeable: false, previewColor: '#2563eb', accentColor: '#facc15' };
ITEM_DEFS[ITEM_IDS.PICARETA_REAL_AZUL_OURO] = { id: ITEM_IDS.PICARETA_REAL_AZUL_OURO, name: 'Picareta de Real Azul & Ouro', kind: 'pickaxe', tier: 7, materialTier: 'gold', miningSpeed: 9, placeable: false, previewColor: '#2563eb', accentColor: '#facc15' };
ITEM_DEFS[ITEM_IDS.MACHADO_REAL_AZUL_OURO] = { id: ITEM_IDS.MACHADO_REAL_AZUL_OURO, name: 'Machado de Real Azul & Ouro', kind: 'axe', tier: 7, materialTier: 'gold', damage: 10, miningSpeed: 9, placeable: false, previewColor: '#2563eb', accentColor: '#facc15' };
ITEM_DEFS[ITEM_IDS.PA_REAL_AZUL_OURO] = { id: ITEM_IDS.PA_REAL_AZUL_OURO, name: 'Pá de Real Azul & Ouro', kind: 'shovel', tier: 7, materialTier: 'gold', miningSpeed: 9, placeable: false, previewColor: '#2563eb', accentColor: '#facc15' };
ITEM_DEFS[ITEM_IDS.ARCO_REAL_AZUL_OURO] = { id: ITEM_IDS.ARCO_REAL_AZUL_OURO, name: 'Arco de Real Azul & Ouro', kind: 'sword', tier: 7, materialTier: 'gold', damage: 11, miningSpeed: 1, placeable: false, previewColor: '#2563eb', accentColor: '#facc15' };
ITEM_DEFS[ITEM_IDS.CAPACETE_DEMONIO] = { id: ITEM_IDS.CAPACETE_DEMONIO, name: 'Capacete de Demônio', kind: 'armor', tier: 7, materialTier: 'diamond', armorSlot: 'helmet', defense: 8, miningSpeed: 1, placeable: false, previewColor: '#ef4444', accentColor: '#450a0a' };
ITEM_DEFS[ITEM_IDS.PEITORAL_DEMONIO] = { id: ITEM_IDS.PEITORAL_DEMONIO, name: 'Peitoral de Demônio', kind: 'armor', tier: 7, materialTier: 'diamond', armorSlot: 'chestplate', defense: 10, miningSpeed: 1, placeable: false, previewColor: '#ef4444', accentColor: '#450a0a' };
ITEM_DEFS[ITEM_IDS.CALCA_DEMONIO] = { id: ITEM_IDS.CALCA_DEMONIO, name: 'Calça de Demônio', kind: 'armor', tier: 7, materialTier: 'diamond', armorSlot: 'leggings', defense: 9, miningSpeed: 1, placeable: false, previewColor: '#ef4444', accentColor: '#450a0a' };
ITEM_DEFS[ITEM_IDS.BOTAS_DEMONIO] = { id: ITEM_IDS.BOTAS_DEMONIO, name: 'Botas de Demônio', kind: 'armor', tier: 7, materialTier: 'diamond', armorSlot: 'boots', defense: 7, miningSpeed: 1, placeable: false, previewColor: '#ef4444', accentColor: '#450a0a' };
ITEM_DEFS[ITEM_IDS.ESPADA_DEMONIO] = { id: ITEM_IDS.ESPADA_DEMONIO, name: 'Espada de Demônio', kind: 'sword', tier: 7, materialTier: 'diamond', damage: 14, miningSpeed: 1, placeable: false, previewColor: '#ef4444', accentColor: '#450a0a' };
ITEM_DEFS[ITEM_IDS.PICARETA_DEMONIO] = { id: ITEM_IDS.PICARETA_DEMONIO, name: 'Picareta de Demônio', kind: 'pickaxe', tier: 7, materialTier: 'diamond', miningSpeed: 10, placeable: false, previewColor: '#ef4444', accentColor: '#450a0a' };
ITEM_DEFS[ITEM_IDS.MACHADO_DEMONIO] = { id: ITEM_IDS.MACHADO_DEMONIO, name: 'Machado de Demônio', kind: 'axe', tier: 7, materialTier: 'diamond', damage: 12, miningSpeed: 10, placeable: false, previewColor: '#ef4444', accentColor: '#450a0a' };
ITEM_DEFS[ITEM_IDS.PA_DEMONIO] = { id: ITEM_IDS.PA_DEMONIO, name: 'Pá de Demônio', kind: 'shovel', tier: 7, materialTier: 'diamond', miningSpeed: 10, placeable: false, previewColor: '#ef4444', accentColor: '#450a0a' };
ITEM_DEFS[ITEM_IDS.ARCO_DEMONIO] = { id: ITEM_IDS.ARCO_DEMONIO, name: 'Arco de Demônio', kind: 'sword', tier: 7, materialTier: 'diamond', damage: 13, miningSpeed: 1, placeable: false, previewColor: '#ef4444', accentColor: '#450a0a' };

/** Arco comum ou arco de conjunto novo (atira flecha igual). */
export function ehArco(itemId: number): boolean {
  return itemId === ITEM_IDS.ARCO || (getItemInfo(itemId)?.name.startsWith('Arco de ') ?? false);
}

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


// Pilha igual ao Minecraft (pedido do Gilberto): no maximo 64 por
// quadradinho, nada de item infinito. Passou de 64, abre outra pilha
// noutro quadradinho. Ferramenta/armadura/escudo/balde: 1 por
// quadradinho. Mochila + barra = 36 quadradinhos no total.
export const PILHA_MAXIMA = 64;
export const QUADRADINHOS_TOTAL = 36;
export function tamanhoDaPilha(itemId: number): number {
  const info = getItemInfo(itemId);
  if (!info) return PILHA_MAXIMA;
  if (['pickaxe', 'axe', 'shovel', 'sword', 'shield', 'armor', 'bucket'].includes(info.kind)) return 1;
  return PILHA_MAXIMA;
}
/** Quantos quadradinhos um inventario ocupa (pilhas de ate 64). */
export function quadradinhosUsados(inventory: Record<number, number>): number {
  let total = 0;
  for (const [id, qtd] of Object.entries(inventory)) {
    const n = Math.floor(Number(qtd));
    if (n > 0) total += Math.ceil(n / tamanhoDaPilha(Number(id)));
  }
  return total;
}
/** Quantos deste item ainda cabem (pilha de 64 + quadradinhos livres). */
export function quantoCabe(inventory: Record<number, number>, itemId: number): number {
  const pilha = tamanhoDaPilha(itemId);
  const tenho = Math.max(0, Math.floor(inventory[itemId] || 0));
  const restoNaPilha = tenho % pilha === 0 ? 0 : pilha - (tenho % pilha);
  const livres = Math.max(0, QUADRADINHOS_TOTAL - quadradinhosUsados(inventory));
  return restoNaPilha + livres * pilha;
}

export const BLOCK_DEFS: Record<number, BlockDef> = {
  // Lã colocável (ponte do Bed Wars, igual Minecraft)
  [ITEM_IDS.LA_BRANCA]: { id: ITEM_IDS.LA_BRANCA as BlockId, name: 'Lã Branca', category: 'construcao', transparent: false, solid: true, previewColor: '#f8fafc', accentColor: '#cbd5e1' },
  [ITEM_IDS.LA_PRETA]: { id: ITEM_IDS.LA_PRETA as BlockId, name: 'Lã Preta', category: 'construcao', transparent: false, solid: true, previewColor: '#27272a', accentColor: '#52525b' },
  [ITEM_IDS.LA_MARROM]: { id: ITEM_IDS.LA_MARROM as BlockId, name: 'Lã Marrom', category: 'construcao', transparent: false, solid: true, previewColor: '#8a5a2b', accentColor: '#5c381b' },
  [ITEM_IDS.LA_CINZA]: { id: ITEM_IDS.LA_CINZA as BlockId, name: 'Lã Cinza', category: 'construcao', transparent: false, solid: true, previewColor: '#9ca3af', accentColor: '#6b7280' },
  [ITEM_IDS.LA_ROSA]: { id: ITEM_IDS.LA_ROSA as BlockId, name: 'Lã Rosa', category: 'construcao', transparent: false, solid: true, previewColor: '#f9a8d4', accentColor: '#ec4899' },
  [ITEM_IDS.LA_DOURADA]: { id: ITEM_IDS.LA_DOURADA as BlockId, name: 'Lã Dourada Rara', category: 'construcao', transparent: false, solid: true, previewColor: '#facc15', accentColor: '#b45309' },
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
    name: 'Pedra Lisa',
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
    previewColor: '#3f76e4',
    accentColor: '#2f66d0',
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
    name: 'Portal do Tesouro',
    category: 'especial',
    transparent: true,
    solid: false,
    previewColor: '#22c55e',
    accentColor: '#facc15',
  },
  [BLOCK_IDS.PORTAL_TO_SOMBRIA]: {
    id: 30,
    name: 'Portal Sombrio',
    category: 'especial',
    transparent: true,
    solid: false,
    previewColor: '#7e22ce',
    accentColor: '#dc2626',
  },
  [BLOCK_IDS.ALTAR_TESOURO]: {
    id: 31,
    name: 'Altar do Tesouro',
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
  [BLOCK_IDS.FURNACE]: {
    id: 26,
    name: 'Fornalha de Pedra',
    category: 'especial',
    transparent: false,
    solid: true,
    previewColor: '#64748b',
    accentColor: '#f97316',
  },
  [BLOCK_IDS.BED]: {
    id: 35,
    name: 'Cama Brasileira',
    category: 'construcao',
    // Não é cubo cheio: é metade (o pé) da cama inteira 1x2, desenhada
    // baixinha pelo chunkMesher, igual ao Minecraft.
    transparent: true,
    solid: true,
    previewColor: '#dc2626',
    accentColor: '#7f1d1d',
  },
  [BLOCK_IDS.BED_CABECEIRA]: {
    id: 64,
    name: 'Cama Brasileira',
    category: 'construcao',
    transparent: true,
    solid: true,
    previewColor: '#dc2626',
    accentColor: '#7f1d1d',
  },
  [BLOCK_IDS.MESA_CONSTRUCAO]: {
    id: 72,
    name: 'Mesa de Construção',
    category: 'construcao',
    // Modelo menor que o cubo: transparente aqui = nao apaga a face
    // do bloco vizinho (senao sobra o vao do "bloco invisivel"/limbo).
    transparent: true,
    solid: true,
    previewColor: '#b07a3f',
    accentColor: '#5c381b',
  },
  [BLOCK_IDS.MESA_ENCANTAMENTO]: {
    id: 73,
    name: 'Mesa de Encantamento',
    category: 'especial',
    transparent: true,
    solid: true,
    previewColor: '#7c3aed',
    accentColor: '#facc15',
  },
  [BLOCK_IDS.MESA_FUSAO]: {
    id: 79,
    name: 'Mesa de Fusão',
    category: 'especial',
    transparent: true,
    solid: true,
    previewColor: '#334155',
    accentColor: '#f59e0b',
  },
  [BLOCK_IDS.CHEST]: {
    id: 36,
    name: 'Baú de Madeira',
    category: 'construcao',
    transparent: true,
    solid: true,
    previewColor: '#8d5b32',
    accentColor: '#5c381b',
  },
  [BLOCK_IDS.GRILL]: {
    id: 37,
    name: 'Churrasqueira',
    category: 'construcao',
    transparent: false,
    solid: true,
    previewColor: '#57534e',
    accentColor: '#f97316',
  },
  [BLOCK_IDS.CROP_MILHO]: {
    id: 38,
    name: 'Milho Plantado',
    category: 'natural',
    transparent: true,
    solid: false,
    previewColor: '#facc15',
    accentColor: '#65a30d',
  },
  [BLOCK_IDS.CROP_MANDIOCA]: {
    id: 39,
    name: 'Mandioca Plantada',
    category: 'natural',
    transparent: true,
    solid: false,
    previewColor: '#a3e635',
    accentColor: '#365314',
  },
  [BLOCK_IDS.TOMBSTONE]: {
    id: 40,
    name: 'Lápide de Pedra',
    category: 'construcao',
    transparent: false,
    solid: true,
    previewColor: '#9ca3af',
    accentColor: '#4b5563',
  },
  [BLOCK_IDS.LAVA]: {
    id: 41,
    name: 'Lava',
    category: 'natural',
    // Superficie rebaixada (0,86): se fosse "opaca" para a malha, a
    // pedra do lado nao desenhava a face e aparecia o LIMBO (vao pro
    // vazio) na borda da poca. Transparente aqui so afeta a malha.
    transparent: true,
    solid: false,
    liquid: true,
    emissive: true,
    previewColor: '#f97316',
    accentColor: '#ea580c',
  },
  [BLOCK_IDS.BASALT]: {
    id: 42,
    name: 'Pedra Vulcânica',
    category: 'natural',
    transparent: false,
    solid: true,
    previewColor: '#44403c',
    accentColor: '#292524',
  },
  [BLOCK_IDS.OPALA_ORE]: {
    id: 43,
    name: 'Minério de Opala',
    category: 'minerio',
    transparent: false,
    solid: true,
    previewColor: '#e9d5ff',
    accentColor: '#c084fc',
  },
  [BLOCK_IDS.CITRINO_ORE]: {
    id: 44,
    name: 'Minério de Citrino',
    category: 'minerio',
    transparent: false,
    solid: true,
    previewColor: '#fde047',
    accentColor: '#eab308',
  },
  [BLOCK_IDS.QUARTZO_ROSA_ORE]: {
    id: 45,
    name: 'Minério de Quartzo Rosa',
    category: 'minerio',
    transparent: false,
    solid: true,
    previewColor: '#f9a8d4',
    accentColor: '#f472b6',
  },
  [BLOCK_IDS.PLANTA_DOURADA]: {
    id: 46,
    name: 'Erva Dourada',
    category: 'natural',
    transparent: true,
    solid: false,
    previewColor: '#facc15',
    accentColor: '#a16207',
  },
  [BLOCK_IDS.COGUMELO_DOURADO]: {
    id: 47,
    name: 'Cogumelo Dourado',
    category: 'natural',
    transparent: true,
    solid: false,
    previewColor: '#fbbf24',
    accentColor: '#b45309',
  },
  [BLOCK_IDS.PLANTA_SOMBRIA]: {
    id: 48,
    name: 'Flor da Sombra',
    category: 'natural',
    transparent: true,
    solid: false,
    previewColor: '#c084fc',
    accentColor: '#7e22ce',
  },
  [BLOCK_IDS.COGUMELO_SOMBRIO]: {
    id: 49,
    name: 'Cogumelo Sombrio',
    category: 'natural',
    transparent: true,
    solid: false,
    previewColor: '#a78bfa',
    accentColor: '#6d28d9',
  },
  [BLOCK_IDS.ALTAR_FINAL]: {
    id: 50,
    name: 'Altar Final do Brasil',
    category: 'especial',
    transparent: false,
    solid: true,
    previewColor: '#facc15',
    accentColor: '#dc2626',
  },
};

// Blocos da farm e das plantações novas
Object.assign(BLOCK_DEFS, {
  [BLOCK_IDS.MOLDURA_RETORNO]: { id: BLOCK_IDS.MOLDURA_RETORNO, name: 'Moldura do Portal de Retorno', category: 'especial', transparent: false, solid: true, previewColor: '#dbeafe', accentColor: '#0ea5e9' },
  [BLOCK_IDS.MOLDURA_TESOURO]: { id: BLOCK_IDS.MOLDURA_TESOURO, name: 'Moldura do Portal do Tesouro', category: 'especial', transparent: false, solid: true, previewColor: '#f5c542', accentColor: '#22c55e' },
  [BLOCK_IDS.MOLDURA_SOMBRIA]: { id: BLOCK_IDS.MOLDURA_SOMBRIA, name: 'Moldura do Portal Sombrio', category: 'especial', transparent: false, solid: true, previewColor: '#2e1065', accentColor: '#a855f7' },
  [BLOCK_IDS.CERCA]: { id: BLOCK_IDS.CERCA, name: 'Cerca de Madeira', category: 'construcao', transparent: true, solid: true, previewColor: '#a16207', accentColor: '#5c381b' },
  [BLOCK_IDS.PORTAO]: { id: BLOCK_IDS.PORTAO, name: 'Portão da Farm', category: 'construcao', transparent: true, solid: true, previewColor: '#ca8a04', accentColor: '#713f12' },
  [BLOCK_IDS.PORTAO_ABERTO]: { id: BLOCK_IDS.PORTAO_ABERTO, name: 'Portão da Farm (aberto)', category: 'construcao', transparent: true, solid: false, previewColor: '#eab308', accentColor: '#713f12' },
  [BLOCK_IDS.TERRA_ARADA]: { id: BLOCK_IDS.TERRA_ARADA, name: 'Terra Arada', category: 'natural', transparent: true, solid: true, previewColor: '#5b3418', accentColor: '#3b2110' },
  [BLOCK_IDS.BROTO]: { id: BLOCK_IDS.BROTO, name: 'Broto', category: 'natural', transparent: true, solid: false, previewColor: '#84cc16', accentColor: '#3f6212' },
  [BLOCK_IDS.TRILHO]: { id: BLOCK_IDS.TRILHO, name: 'Trilho de Mina', category: 'especial', transparent: true, solid: false, previewColor: '#94a3b8', accentColor: '#6b4423' },
  [BLOCK_IDS.CARRINHO_MINA]: { id: BLOCK_IDS.CARRINHO_MINA, name: 'Carrinho de Mina', category: 'especial', transparent: true, solid: true, previewColor: '#64748b', accentColor: '#334155' },
  [BLOCK_IDS.CARRINHO_BAU]: { id: BLOCK_IDS.CARRINHO_BAU, name: 'Carrinho de Mina com Baú', category: 'especial', transparent: true, solid: true, previewColor: '#92400e', accentColor: '#f59e0b' },
  [BLOCK_IDS.PORTA]: { id: BLOCK_IDS.PORTA, name: 'Porta de Madeira', category: 'construcao', transparent: true, solid: true, previewColor: '#8b5a2b', accentColor: '#5c381b' },
  [BLOCK_IDS.PORTA_CIMA]: { id: BLOCK_IDS.PORTA_CIMA, name: 'Porta de Madeira', category: 'construcao', transparent: true, solid: true, previewColor: '#8b5a2b', accentColor: '#5c381b' },
  [BLOCK_IDS.PORTA_ABERTA]: { id: BLOCK_IDS.PORTA_ABERTA, name: 'Porta de Madeira', category: 'construcao', transparent: true, solid: false, previewColor: '#8b5a2b', accentColor: '#5c381b' },
  [BLOCK_IDS.PORTA_ABERTA_CIMA]: { id: BLOCK_IDS.PORTA_ABERTA_CIMA, name: 'Porta de Madeira', category: 'construcao', transparent: true, solid: false, previewColor: '#8b5a2b', accentColor: '#5c381b' },
  [BLOCK_IDS.PEDRA_QUEBRADA]: { id: BLOCK_IDS.PEDRA_QUEBRADA, name: 'Pedra', category: 'natural', transparent: false, solid: true, previewColor: '#7a7f85', accentColor: '#4b4f55' },
  [BLOCK_IDS.TEIA]: { id: BLOCK_IDS.TEIA, name: 'Teia de Aranha', category: 'natural', transparent: true, solid: false, previewColor: '#e2e8f0', accentColor: '#94a3b8' },
});
Object.assign(BLOCK_DEFS, {
  [BLOCK_IDS.TIJOLO_PEDRA]: { id: BLOCK_IDS.TIJOLO_PEDRA, name: 'Tijolos de Pedra', category: 'construcao', transparent: false, solid: true, previewColor: '#7a7f85', accentColor: '#4b4f55' },
  [BLOCK_IDS.TABUA_ESCURA]: { id: BLOCK_IDS.TABUA_ESCURA, name: 'Tábuas Escuras', category: 'construcao', transparent: false, solid: true, previewColor: '#4a2c17', accentColor: '#2b180b' },
  [BLOCK_IDS.TABUA_CLARA]: { id: BLOCK_IDS.TABUA_CLARA, name: 'Tábuas Claras', category: 'construcao', transparent: false, solid: true, previewColor: '#e7c98a', accentColor: '#b98d4f' },
  [BLOCK_IDS.BLOCO_QUARTZO]: { id: BLOCK_IDS.BLOCO_QUARTZO, name: 'Bloco de Quartzo', category: 'construcao', transparent: false, solid: true, previewColor: '#f8fafc', accentColor: '#cbd5e1' },
  [BLOCK_IDS.PLACA_PRESSAO_MADEIRA]: { id: BLOCK_IDS.PLACA_PRESSAO_MADEIRA, name: 'Placa de Pressão de Madeira', category: 'especial', transparent: true, solid: false, previewColor: '#c8a165', accentColor: '#8a6a3b' },
  [BLOCK_IDS.PLACA_PRESSAO_PEDRA]: { id: BLOCK_IDS.PLACA_PRESSAO_PEDRA, name: 'Placa de Pressão de Pedra', category: 'especial', transparent: true, solid: false, previewColor: '#828282', accentColor: '#5c5c5c' },
  [BLOCK_IDS.PLACA_PRESSAO_MADEIRA_PISADA]: { id: BLOCK_IDS.PLACA_PRESSAO_MADEIRA_PISADA, name: 'Placa de Pressão de Madeira', category: 'especial', transparent: true, solid: false, previewColor: '#b08d55', accentColor: '#8a6a3b' },
  [BLOCK_IDS.PLACA_PRESSAO_PEDRA_PISADA]: { id: BLOCK_IDS.PLACA_PRESSAO_PEDRA_PISADA, name: 'Placa de Pressão de Pedra', category: 'especial', transparent: true, solid: false, previewColor: '#6e6e6e', accentColor: '#5c5c5c' },
  [BLOCK_IDS.FIO_BRASA_VIVA]: { id: BLOCK_IDS.FIO_BRASA_VIVA, name: 'Fio de Brasa Viva', category: 'especial', transparent: true, solid: false, previewColor: '#39ff14', accentColor: '#eaffb0' },
  [BLOCK_IDS.FIO_BRASA_VIVA_LIGADO]: { id: BLOCK_IDS.FIO_BRASA_VIVA_LIGADO, name: 'Fio de Brasa Viva', category: 'especial', transparent: true, solid: false, emissive: true, previewColor: '#39ff14', accentColor: '#eaffb0' },
  [BLOCK_IDS.BRASA_VIVA_ORE]: { id: BLOCK_IDS.BRASA_VIVA_ORE, name: 'Minério de Brasa Viva', category: 'minerio', transparent: false, solid: true, emissive: true, previewColor: '#39ff14', accentColor: '#eaffb0' },
});
for (let id = BLOCK_IDS.PISTAO_N; id <= BLOCK_IDS.CABECA_PISTAO_GRUDENTO_O; id++) {
  const info = infoPistao(id);
  const grudento = info ? info.grudento : id >= BLOCK_IDS.CABECA_PISTAO_GRUDENTO_N;
  BLOCK_DEFS[id] = {
    id: id as BlockId,
    name: grudento ? 'Pistão Grudento' : 'Pistão',
    category: 'especial', transparent: true, solid: true,
    previewColor: grudento ? '#65a30d' : '#b07a3f',
    accentColor: grudento ? '#365314' : '#64748b',
  };
}
{
  const telhados: [string, string, string][] = [
    ['Telhado de Barro', '#c2410c', '#7c2d12'],
    ['Telhado de Madeira', '#92400e', '#451a03'],
    ['Telhado de Pedra', '#64748b', '#1e293b'],
    ['Telhado de Palha', '#eab308', '#854d0e'],
  ];
  // IDs antigos: so para o mundo velho nao quebrar (viram bloco cheio
  // na carga; se algum escapar, desenha cubo cheio, nunca a cunha feia).
  telhados.forEach(([name, previewColor, accentColor], material) => {
    for (let direcao = 0; direcao < 4; direcao++) {
      const id = BLOCK_IDS.TELHADO_BARRO_N + material * 4 + direcao;
      BLOCK_DEFS[id] = {
        id: id as BlockId, name, category: 'construcao',
        transparent: false, solid: true, previewColor, accentColor,
      };
    }
  });
  // Pecas novas estilo Hytale: solidas (colisao e chuva nao atravessa)
  // e transparentes para a malha desenhar as laterais de fechamento.
  for (let id = BLOCK_IDS.TELHADO_HYTALE_BASE;
       id < BLOCK_IDS.TELHADO_HYTALE_BASE + TELHADO_HYTALE_TOTAL; id++) {
    const info = infoTelhadoNovo(id)!;
    const [name, previewColor, accentColor] = telhados[info.material];
    BLOCK_DEFS[id] = {
      id: id as BlockId,
      name: `${name} · ${TELHADO_PECAS[info.peca]} ${TELHADO_INCLINACOES[info.inclinacao]}`,
      category: 'construcao',
      transparent: true, solid: true, previewColor, accentColor,
    };
  }
}
for (const crop of CROPS) {
  BLOCK_DEFS[crop.cropBlock] = {
    id: crop.cropBlock as BlockId,
    name: `${crop.name} Plantado`,
    category: 'natural',
    transparent: true,
    solid: false,
    previewColor: crop.previewColor,
    accentColor: crop.accentColor,
  };
}
// Sertao/deserto/cana (pedido do Gilberto).
{
  const novos: [number, string, boolean, boolean, string, string][] = [
    // id, nome, transparente, solido, cor, destaque
    [BLOCK_IDS.CANA_ACUCAR_BLOCO, 'Cana-de-Açúcar', true, false, '#65a30d', '#365314'],
    [BLOCK_IDS.CACTO, 'Cacto do Deserto', true, true, '#2f7d32', '#1b4d1e'],
    [BLOCK_IDS.MANDACARU, 'Mandacaru', true, true, '#3d8b4f', '#20512e'],
    [BLOCK_IDS.XIQUE_XIQUE, 'Xique-Xique', true, true, '#4c9a57', '#e8c832'],
    [BLOCK_IDS.ARBUSTO_SECO, 'Arbusto Seco', true, false, '#9a7b4f', '#6b532f'],
    [BLOCK_IDS.ARENITO, 'Arenito', false, true, '#dcc08a', '#b89a5e'],
    [BLOCK_IDS.TERRA_RACHADA, 'Terra Rachada do Sertão', false, true, '#b06a3b', '#7c4522'],
    [BLOCK_IDS.TERRA_VERMELHA, 'Terra Vermelha', false, true, '#a34d2a', '#77331a'],
    [BLOCK_IDS.FOLHA_SECA, 'Folha Seca da Caatinga', true, true, '#7a8c3f', '#55652a'],
    [BLOCK_IDS.PAREDE_TAIPA, 'Parede de Taipa', false, true, '#b98a5a', '#7c5a36'],
    [BLOCK_IDS.CORAL, 'Coral', true, false, '#fb7185', '#e11d48'],
    [BLOCK_IDS.ALGA_MARINHA, 'Alga Marinha', true, false, '#22c55e', '#15803d'],
    [BLOCK_IDS.ESTRELA_DO_MAR, 'Estrela-do-Mar', true, false, '#f97316', '#c2410c'],
    [BLOCK_IDS.LOG_CARVALHO_ESCURO, 'Tronco de Carvalho Escuro', false, true, '#3a2a1c', '#241a10'],
    [BLOCK_IDS.FOLHA_CARVALHO_ESCURO, 'Folha de Carvalho Escuro', true, true, '#2d5a27', '#1a3d17'],
    [BLOCK_IDS.LOG_BETULA, 'Tronco de Bétula', false, true, '#e8e3d5', '#3a3a3a'],
    [BLOCK_IDS.FOLHA_BETULA, 'Folha de Bétula', true, true, '#7fb069', '#4c7a3f'],
    [BLOCK_IDS.LOG_CEREJEIRA, 'Tronco de Cerejeira', false, true, '#5a3a3a', '#3a2424'],
    [BLOCK_IDS.FOLHA_CEREJEIRA, 'Folha de Cerejeira Rosa', true, true, '#f9a8c9', '#e56b9f'],
    [BLOCK_IDS.BAMBU_GRANDE, 'Bambu', true, false, '#7cb342', '#4e7a28'],
    [BLOCK_IDS.FOLHA_SELVA, 'Folha da Selva', true, true, '#2e7d32', '#1b4d1e'],
    [BLOCK_IDS.LOG_MANGUE, 'Tronco de Mangue', false, true, '#4a3626', '#2e2015'],
    [BLOCK_IDS.FOLHA_MANGUE, 'Folha de Mangue', true, true, '#3e7a44', '#26502c'],
    [BLOCK_IDS.FLOR_CAMPO, 'Flor do Campo', true, false, '#f472b6', '#eab308'],
    [BLOCK_IDS.LOG_PINHEIRO, 'Tronco de Pinheiro', false, true, '#4e3421', '#2f1f12'],
    [BLOCK_IDS.FOLHA_PINHEIRO, 'Folha de Pinheiro', true, true, '#1e5631', '#123a20'],
    [BLOCK_IDS.GRAMA_FLORIDA, 'Grama Florida', false, true, '#66bb4a', '#f472b6'],
    [BLOCK_IDS.LOG_PANTANAL, 'Madeira do Pantanal', false, true, '#8a5a2b', '#5d3a17'],
    [BLOCK_IDS.FOLHA_PANTANAL, 'Folha do Pantanal', true, true, '#2f8f4e', '#1c5c30'],
    [BLOCK_IDS.FLOR_PANTANAL, 'Flor-do-Pantanal', true, false, '#f9a8d4', '#ec4899'],
    [BLOCK_IDS.TABUA_PANTANAL, 'Tábuas do Pantanal', false, true, '#a9713a', '#7c4f22'],
    [BLOCK_IDS.BLOCO_CRISTAL_PANTANAL, 'Bloco de Cristal do Pantanal', false, true, '#14b8a6', '#f472b6'],
    [BLOCK_IDS.GELO_QUEBRADICO, 'Gelo Quebradiço', true, true, '#bae6fd', '#38bdf8'],
    [BLOCK_IDS.GELO_RACHADO_1, 'Gelo Rachado', true, true, '#a5d8f5', '#0284c7'],
    [BLOCK_IDS.GELO_RACHADO_2, 'Gelo Quase Quebrando', true, true, '#93c5fd', '#1d4ed8'],
    [BLOCK_IDS.CRISTAL_GELO_BLOCO, 'Cristal de Gelo', true, true, '#cffafe', '#0891b2'],
    [BLOCK_IDS.TNT_MEDIA, 'TNT Média', false, true, '#dc2626', '#f8fafc'],
    [BLOCK_IDS.TNT_FORTE, 'TNT Forte', false, true, '#7f1d1d', '#facc15'],
    [BLOCK_IDS.TNT_MEDIA_ACESA, 'TNT Média Acesa', false, true, '#f8fafc', '#dc2626'],
    [BLOCK_IDS.TNT_FORTE_ACESA, 'TNT Forte Acesa', false, true, '#fef08a', '#7f1d1d'],
    [BLOCK_IDS.FOLHA_OUTONO, 'Folha de Outono Laranja', true, true, '#e8762a', '#b34a12'],
    [BLOCK_IDS.FOLHA_OUTONO_VERMELHA, 'Folha de Outono Vermelha', true, true, '#c23a22', '#7e1f12'],
    [BLOCK_IDS.COGUMELO_VERMELHO, 'Cogumelo Vermelho', true, false, '#dc2626', '#f8fafc'],
    [BLOCK_IDS.CIPO, 'Cipó da Floresta Tropical', true, false, '#2e7d32', '#1b4d1e'],
  ];
  for (const [id, name, transparent, solid, previewColor, accentColor] of novos) {
    BLOCK_DEFS[id] = {
      id: id as BlockId, name, category: 'natural',
      transparent, solid, previewColor, accentColor,
    };
  }
}
// Cavernas profundas igual Minecraft.
{
  const novos: [number, string, boolean, boolean, string, string, boolean?][] = [
    [BLOCK_IDS.PEDRA_PROFUNDA, 'Pedra Profunda', false, true, '#3f444b', '#24282e'],
    [BLOCK_IDS.ROCHA_MAE, 'Rocha-Mãe', false, true, '#2b2b30', '#111114'],
    [BLOCK_IDS.ESTALACTITE, 'Estalactite', true, true, '#9a7d63', '#6d543d'],
    [BLOCK_IDS.ESTALAGMITE, 'Estalagmite', true, true, '#9a7d63', '#6d543d'],
    [BLOCK_IDS.MUSGO_CAVERNA, 'Musgo da Caverna', false, true, '#4d7c2a', '#2f5218'],
    [BLOCK_IDS.FRUTA_BRILHANTE, 'Fruta Brilhante', true, false, '#f59e0b', '#b45309', true],
    [BLOCK_IDS.GERADOR_MONSTROS, 'Gerador de Monstros', true, true, '#334155', '#f97316', true],
  ];
  for (const [id, name, transparent, solid, previewColor, accentColor, emissive] of novos) {
    BLOCK_DEFS[id] = {
      id: id as BlockId, name, category: 'natural',
      transparent, solid, emissive, previewColor, accentColor,
    };
  }
}
// Tocha igual Minecraft (chao + 4 paredes): nao solida, brilha e
// segura spawn de monstro perto. So a base vai para a mochila.
for (let id = BLOCK_IDS.TOCHA; id <= BLOCK_IDS.TOCHA_APAGADA_PAREDE_O; id++) {
  const acesa = id <= BLOCK_IDS.TOCHA_PAREDE_O;
  BLOCK_DEFS[id] = {
    id: id as BlockId, name: acesa ? 'Tocha' : 'Tocha Apagada', category: 'especial',
    transparent: true, solid: false, emissive: acesa,
    previewColor: acesa ? '#f59e0b' : '#57534e', accentColor: '#78350f',
  };
}

for (const [id, name, previewColor, accentColor] of [
  [BLOCK_IDS.PEDRA_CLARA, 'Pedra Clara do Castelo', '#d6d3cd', '#8a867e'],
  [BLOCK_IDS.TELHA_AZUL, 'Telha Azul Real', '#1e3a8a', '#172554'],
  [BLOCK_IDS.BANDEIRA_BRASIL, 'Estandarte do Brasil', '#16a34a', '#facc15'],
  [BLOCK_IDS.TAPETE_VERMELHO, 'Tapete Vermelho Real', '#b91c1c', '#7f1d1d'],
  [BLOCK_IDS.TRONO_REI, 'Trono do Rei', '#facc15', '#b91c1c'],
] as [number, string, string, string][]) {
  BLOCK_DEFS[id] = {
    id, name, category: 'construcao', transparent: false, solid: true,
    previewColor, accentColor,
  };
  BLOCK_MINING[id] = { hardness: 1.2, preferredTool: 'pickaxe', minPickaxeTier: 0 };
}

// Trave do campo igual da vida real: poste e travessao brancos
// encorpados (solidos, mas transparentes pro mesher desenhar os
// vizinhos) e rede do gol sem colisao, so o desenho da rede.
for (const [id, name, solid] of [
  [BLOCK_IDS.TRAVE_POSTE, 'Trave do Campo', true],
  [BLOCK_IDS.TRAVE_TRAVESSAO, 'Travessão do Gol', true],
  [BLOCK_IDS.REDE_GOL, 'Rede do Gol', false],
  [BLOCK_IDS.REDE_GOL_TETO, 'Rede do Gol', false],
] as [number, string, boolean][]) {
  BLOCK_DEFS[id] = {
    id: id as BlockId, name, category: 'construcao', transparent: true, solid,
    previewColor: '#f8fafc', accentColor: '#94a3b8',
  };
  BLOCK_MINING[id] = {
    hardness: 0.6, preferredTool: 'any', minPickaxeTier: 0,
    dropItemId: id === BLOCK_IDS.REDE_GOL_TETO ? BLOCK_IDS.REDE_GOL : id,
  };
}

// Minerio Caipira: pedra com dourado (imagem do Gilberto).
BLOCK_DEFS[BLOCK_IDS.MINERIO_CAIPIRA_ORE] = {
  id: BLOCK_IDS.MINERIO_CAIPIRA_ORE, name: 'Minério Caipira', category: 'minerio',
  transparent: false, solid: true, emissive: true,
  previewColor: '#78716c', accentColor: '#facc15',
};
BLOCK_MINING[BLOCK_IDS.MINERIO_CAIPIRA_ORE] = {
  hardness: 2.6, preferredTool: 'pickaxe', minPickaxeTier: 2,
  dropItemId: ITEM_IDS.MINERIO_CAIPIRA,
};

// Cristal Luminoso: cluster brilhante da Caverna de Cristal. Solido,
// emissivo, ilumina em volta e segura spawn de mob (worldEngine).
BLOCK_DEFS[BLOCK_IDS.CRISTAL_LUMINOSO] = {
  id: BLOCK_IDS.CRISTAL_LUMINOSO, name: 'Cristal Luminoso', category: 'minerio',
  transparent: true, solid: true, emissive: true,
  previewColor: '#67e8f9', accentColor: '#f0abfc',
};
BLOCK_MINING[BLOCK_IDS.CRISTAL_LUMINOSO] = {
  hardness: 1.4, preferredTool: 'pickaxe', minPickaxeTier: 1,
  dropItemId: ITEM_IDS.CRISTAL_ESTELAR,
};
// Minério Estrela: pedra profunda com estrela ciano/rosa brilhando.
// Nasce na Caverna de Cristal e cai do céu na Chuva de Meteoros.
BLOCK_DEFS[BLOCK_IDS.MINERIO_ESTRELA_ORE] = {
  id: BLOCK_IDS.MINERIO_ESTRELA_ORE, name: 'Minério Estrela', category: 'minerio',
  transparent: false, solid: true, emissive: true,
  previewColor: '#334155', accentColor: '#67e8f9',
};
BLOCK_MINING[BLOCK_IDS.MINERIO_ESTRELA_ORE] = {
  hardness: 3.0, preferredTool: 'pickaxe', minPickaxeTier: 2,
  dropItemId: ITEM_IDS.CRISTAL_ESTELAR,
};

// Minério do Portal (28/12): pedra com cristal roxo/dourado das
// cavernas fundas. Quebrar com picareta dropa o Cristal do Portal,
// que abre os portais na Mesa de Construção.
BLOCK_DEFS[BLOCK_IDS.MINERIO_PORTAL_ORE] = {
  id: BLOCK_IDS.MINERIO_PORTAL_ORE, name: 'Minério do Portal', category: 'minerio',
  transparent: false, solid: true, emissive: true,
  previewColor: '#44403c', accentColor: '#a855f7',
};
BLOCK_MINING[BLOCK_IDS.MINERIO_PORTAL_ORE] = {
  hardness: 2.8, preferredTool: 'pickaxe', minPickaxeTier: 2,
  dropItemId: ITEM_IDS.CRISTAL_PORTAL,
};

// Purificador de Água (addon Sobrevivência no Oceano): destilador de
// pedra/vidro/carvão. Tocar nele com garrafa de água do mar + carvão
// no inventário destila 1 garrafa de água potável (worldEngine).
BLOCK_DEFS[BLOCK_IDS.PURIFICADOR_AGUA] = {
  id: BLOCK_IDS.PURIFICADOR_AGUA, name: 'Purificador de Água', category: 'especial',
  transparent: false, solid: true,
  previewColor: '#0e7490', accentColor: '#a5f3fc',
};
BLOCK_MINING[BLOCK_IDS.PURIFICADOR_AGUA] = {
  hardness: 1.6, preferredTool: 'pickaxe', minPickaxeTier: 0,
};

// Vitrola de forro: caixa de madeira encorpada, solida; tocar nela
// liga/desliga a sequencia de discos do bau encostado (worldEngine).
BLOCK_DEFS[BLOCK_IDS.VITROLA] = {
  id: BLOCK_IDS.VITROLA, name: 'Vitrola de Forró', category: 'especial',
  transparent: false, solid: true,
  previewColor: '#92400e', accentColor: '#f59e0b',
};
BLOCK_MINING[BLOCK_IDS.VITROLA] = {
  hardness: 1.0, preferredTool: 'axe', minPickaxeTier: 0,
};

// Funil (hopper): boca larga de ferro em cima e caninho apontando
// pro bau. Transparente pro mesher desenhar a forma; solido pra
// andar em cima e pra segurar item caido na boca.
for (const id of [BLOCK_IDS.FUNIL, BLOCK_IDS.FUNIL_N, BLOCK_IDS.FUNIL_S,
  BLOCK_IDS.FUNIL_L, BLOCK_IDS.FUNIL_O]) {
  BLOCK_DEFS[id] = {
    id: id as BlockId, name: 'Funil', category: 'especial',
    transparent: true, solid: true,
    previewColor: '#6b7280', accentColor: '#374151',
  };
  BLOCK_MINING[id] = {
    hardness: 1.2, preferredTool: 'pickaxe', minPickaxeTier: 0,
    dropItemId: BLOCK_IDS.FUNIL,
  };
}
BLOCK_DEFS[BLOCK_IDS.ALCAPAO] = {
  id: BLOCK_IDS.ALCAPAO as BlockId, name: 'Alçapão da Mob-Trap', category: 'especial',
  transparent: true, solid: true,
  previewColor: '#a16207', accentColor: '#713f12',
};
BLOCK_MINING[BLOCK_IDS.ALCAPAO] = {
  hardness: 0.8, preferredTool: 'axe', minPickaxeTier: 0,
};

// ---------------------------------------------------------------------------
// Conferência do dono (vc335): aparência x colisão.
// Caixa local [x0,y0,z0,x1,y1,z1] das formas que NÃO ocupam o cubo
// inteiro no desenho (chunkMesher). Antes a colisão do jogador era o
// cubo cheio: cama/baú/porta/alçapão/cacto etc. barravam onde não há
// desenho — o "bloco invisível" que o Gilberto relatou. Bloco sem
// caixa aqui continua cubo cheio. Atravessável de propósito (planta,
// tocha, portal, placa, fio, rede, água/lava...) NÃO entra: continua
// sem colisão, igual Minecraft.
// ---------------------------------------------------------------------------
export type CaixaColisaoBloco = [number, number, number, number, number, number];
export function caixasColisaoBloco(id: number): CaixaColisaoBloco[] | null {
  switch (id) {
    case BLOCK_IDS.CACTO: return [[0.0625, 0, 0.0625, 0.9375, 1, 0.9375]];
    case BLOCK_IDS.MANDACARU: return [[0.1, 0, 0.1, 0.9, 1, 0.9]];
    case BLOCK_IDS.XIQUE_XIQUE: return [[0.14, 0, 0.14, 0.86, 0.74, 0.86]];
    case BLOCK_IDS.CARRINHO_MINA:
    case BLOCK_IDS.CARRINHO_BAU: return [[0.08, 0, 0.08, 0.92, 0.72, 0.92]];
    case BLOCK_IDS.TRAVE_POSTE: return [[0.28, 0, 0.28, 0.72, 1, 0.72]];
    case BLOCK_IDS.TRAVE_TRAVESSAO: return [[0.28, 0, 0.28, 0.72, 0.44, 0.72]];
    case BLOCK_IDS.TERRA_ARADA: return [[0, 0, 0, 1, 0.9375, 1]];
    // Cerca: mourão + travessas; 1,5 de altura igual Minecraft
    // (não pula por cima), mas sem parede invisível nos cantos.
    case BLOCK_IDS.CERCA: return [
      [0.375, 0, 0.375, 0.625, 1.5, 0.625],
      [0, 0.45, 0.4375, 1, 0.62, 0.5625],
      [0, 0.8, 0.4375, 1, 1.5, 0.5625],
      [0.4375, 0.45, 0, 0.5625, 0.62, 1],
      [0.4375, 0.8, 0, 0.5625, 1.5, 1],
    ];
    case BLOCK_IDS.BED:
    case BLOCK_IDS.BED_CABECEIRA: return [[0.02, 0, 0.02, 0.98, 0.5625, 0.98]];
    case BLOCK_IDS.ALCAPAO: return [[0, 0.8, 0, 1, 1, 1]];
    case BLOCK_IDS.CHEST: return [[0.04, 0, 0.04, 0.96, 0.9, 0.96]];
    case BLOCK_IDS.MESA_FUSAO: return [[0.04, 0, 0.04, 0.96, 0.9, 0.96]];
    default: break;
  }
  if (ehFunil(id)) {
    // Boca (paredes) + corpo + caninho: o miolo oco não barra.
    return [
      [0, 0.62, 0, 1, 1, 0.14], [0, 0.62, 0.86, 1, 1, 1],
      [0, 0.62, 0.14, 0.14, 1, 0.86], [0.86, 0.62, 0.14, 1, 1, 0.86],
      [0.18, 0.3, 0.18, 0.82, 0.64, 0.82],
      [0.36, 0, 0.36, 0.64, 0.32, 0.64],
    ];
  }
  if (ehCabecaPistao(id)) {
    const dir = (id - BLOCK_IDS.CABECA_PISTAO_N) % 4;
    // Painel na ponta + braço (mesma forma do desenho).
    if (dir === 0) return [[0, 0, 0, 1, 1, 0.22], [0.34, 0.34, 0.22, 0.66, 0.66, 1]];
    if (dir === 1) return [[0, 0, 0.78, 1, 1, 1], [0.34, 0.34, 0, 0.66, 0.66, 0.78]];
    if (dir === 2) return [[0.78, 0, 0, 1, 1, 1], [0, 0.34, 0.34, 0.78, 0.66, 0.66]];
    return [[0, 0, 0, 0.22, 1, 1], [0.22, 0.34, 0.34, 1, 0.66, 0.66]];
  }
  const pistao = infoPistao(id);
  if (pistao?.esticado) {
    // Caixa encurtada + braço saindo (cubo cheio barrava o vazio).
    const d = pistao.direcao;
    if (d === 0) return [[0, 0, 0.28, 1, 1, 1], [0.34, 0.34, 0, 0.66, 0.66, 0.28]];
    if (d === 1) return [[0, 0, 0, 1, 1, 0.72], [0.34, 0.34, 0.72, 0.66, 0.66, 1]];
    if (d === 2) return [[0, 0, 0, 0.72, 1, 1], [0.72, 0.34, 0.34, 1, 0.66, 0.66]];
    return [[0.28, 0, 0, 1, 1, 1], [0, 0.34, 0.34, 0.28, 0.66, 0.66]];
  }
  return null;
}

/** Topo real da forma (pra pisar na cama/baú/alçapão na altura certa). */
export function topoColisaoBloco(id: number): number {
  const caixas = caixasColisaoBloco(id);
  if (!caixas) return 1;
  return Math.max(...caixas.map((c) => c[4]));
}

/** Sem colisão DE PROPÓSITO (decorativo/atravessável igual Minecraft). */
export function atravessavelDeProposito(id: number): boolean {
  const def = BLOCK_DEFS[id];
  if (!def) return false;
  if (def.liquid) return true;
  return ([
    BLOCK_IDS.AIR, BLOCK_IDS.PORTAL_TO_OVERWORLD, BLOCK_IDS.PORTAL_TO_TESOURO,
    BLOCK_IDS.PORTAL_TO_SOMBRIA, BLOCK_IDS.PORTAO_ABERTO, BLOCK_IDS.BROTO,
    BLOCK_IDS.TRILHO, BLOCK_IDS.TEIA, BLOCK_IDS.PORTA_ABERTA,
    BLOCK_IDS.PORTA_ABERTA_CIMA, BLOCK_IDS.CANA_ACUCAR_BLOCO,
    BLOCK_IDS.ARBUSTO_SECO, BLOCK_IDS.FRUTA_BRILHANTE, BLOCK_IDS.REDE_GOL,
    BLOCK_IDS.REDE_GOL_TETO, BLOCK_IDS.CORAL, BLOCK_IDS.ALGA_MARINHA,
    BLOCK_IDS.ESTRELA_DO_MAR, BLOCK_IDS.BAMBU_GRANDE, BLOCK_IDS.FLOR_CAMPO,
    BLOCK_IDS.FLOR_PANTANAL, BLOCK_IDS.COGUMELO_VERMELHO, BLOCK_IDS.CIPO,
    BLOCK_IDS.PLANTA_DOURADA, BLOCK_IDS.COGUMELO_DOURADO,
    BLOCK_IDS.PLANTA_SOMBRIA, BLOCK_IDS.COGUMELO_SOMBRIO,
  ] as number[]).includes(id) || ehTocha(id) || ehPlacaPressao(id) ||
    ehFioBrasaViva(id) || Boolean(CROP_BY_BLOCK[id]);
}

export type ConferenciaBloco = 'ok' | 'invisivel' | 'sem-colisao';
/**
 * Classifica o desencontro aparência x colisão:
 * - 'invisivel': sólido sem definição (não desenha, mas barra) ou
 *   forma menor que o cubo cuja colisão ainda fosse o cubo cheio.
 *   Com as caixas por forma da vc335, forma conhecida vira 'ok'.
 * - 'sem-colisao': desenhado, não sólido e fora da lista de propósito.
 */
export function classificarConferenciaBloco(id: number): ConferenciaBloco {
  if (id === BLOCK_IDS.AIR) return 'ok';
  const def = BLOCK_DEFS[id];
  if (!def) return 'invisivel';
  if (!def.solid) return atravessavelDeProposito(id) ? 'ok' : 'sem-colisao';
  return 'ok';
}

export const PLACEABLE_BLOCKS: BlockId[] = [
  BLOCK_IDS.GRASS,
  BLOCK_IDS.DIRT,
  BLOCK_IDS.STONE,
  BLOCK_IDS.PEDRA_QUEBRADA,
  BLOCK_IDS.PORTA,
  BLOCK_IDS.SAND,
  BLOCK_IDS.SNOW_PEAK,
  BLOCK_IDS.WOOD_PLANKS,
  BLOCK_IDS.BRICK_BAIANO,
  BLOCK_IDS.CLAY_TILE,
  BLOCK_IDS.CALCADA,
  BLOCK_IDS.ASPHALT,
  BLOCK_IDS.GLASS,
  BLOCK_IDS.FURNACE,
  BLOCK_IDS.TOCHA,
  BLOCK_IDS.PEDRA_CLARA,
  BLOCK_IDS.TELHA_AZUL,
  BLOCK_IDS.BANDEIRA_BRASIL,
  BLOCK_IDS.TAPETE_VERMELHO,
  BLOCK_IDS.TRONO_REI,
  BLOCK_IDS.VITROLA,
  BLOCK_IDS.PURIFICADOR_AGUA,
  BLOCK_IDS.FUNIL,
  BLOCK_IDS.ALCAPAO,
  BLOCK_IDS.TRAVE_POSTE,
  BLOCK_IDS.TRAVE_TRAVESSAO,
  BLOCK_IDS.REDE_GOL,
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
  BLOCK_IDS.OPALA_ORE,
  BLOCK_IDS.CITRINO_ORE,
  BLOCK_IDS.QUARTZO_ROSA_ORE,
  BLOCK_IDS.ALTAR_FINAL,
  BLOCK_IDS.PORTAL_TO_TESOURO,
  BLOCK_IDS.PORTAL_TO_SOMBRIA,
  BLOCK_IDS.PORTAL_TO_OVERWORLD,
  BLOCK_IDS.LOG_PAU_BRASIL,
  BLOCK_IDS.LEAVES_GREEN,
  BLOCK_IDS.LEAVES_IPE_YELLOW,
  BLOCK_IDS.LEAVES_IPE_PURPLE,
  BLOCK_IDS.LOG_PALM,
  BLOCK_IDS.CHALK_TURF,
  BLOCK_IDS.CERCA,
  BLOCK_IDS.PORTAO,
  BLOCK_IDS.TERRA_ARADA,
  BLOCK_IDS.BED,
  BLOCK_IDS.CHEST,
  BLOCK_IDS.MESA_CONSTRUCAO,
  BLOCK_IDS.MESA_ENCANTAMENTO,
  BLOCK_IDS.GRILL,
  BLOCK_IDS.TELHADO_BARRO_N,
  BLOCK_IDS.TELHADO_MADEIRA_N,
  BLOCK_IDS.TELHADO_PEDRA_N,
  BLOCK_IDS.TELHADO_PALHA_N,
  BLOCK_IDS.TIJOLO_PEDRA,
  BLOCK_IDS.TABUA_ESCURA,
  BLOCK_IDS.TABUA_CLARA,
  BLOCK_IDS.BLOCO_QUARTZO,
  BLOCK_IDS.PLACA_PRESSAO_MADEIRA,
  BLOCK_IDS.PLACA_PRESSAO_PEDRA,
  BLOCK_IDS.FIO_BRASA_VIVA,
  BLOCK_IDS.PISTAO_N,
  BLOCK_IDS.PISTAO_GRUDENTO_N,
  BLOCK_IDS.BRASA_VIVA_ORE,
  BLOCK_IDS.CACTO,
  BLOCK_IDS.MANDACARU,
  BLOCK_IDS.XIQUE_XIQUE,
  BLOCK_IDS.ARENITO,
  BLOCK_IDS.TERRA_RACHADA,
  BLOCK_IDS.TERRA_VERMELHA,
  BLOCK_IDS.FOLHA_SECA,
  BLOCK_IDS.PAREDE_TAIPA,
  // Sem estes, o item existia na mochila mas não aparecia na lista
  // (basalto é ingrediente da Mesa de Encantamento; mesa de fusão
  // fabricada sumia da tela e não voltava pra barra).
  BLOCK_IDS.BASALT,
  BLOCK_IDS.MESA_FUSAO,
  BLOCK_IDS.TRILHO,
  BLOCK_IDS.CARRINHO_MINA,
  BLOCK_IDS.CARRINHO_BAU,
  BLOCK_IDS.TOMBSTONE,
  BLOCK_IDS.MOLDURA_RETORNO,
  BLOCK_IDS.MOLDURA_TESOURO,
  BLOCK_IDS.MOLDURA_SOMBRIA,
  BLOCK_IDS.PEDRA_PROFUNDA,
  BLOCK_IDS.ESTALACTITE,
  BLOCK_IDS.ESTALAGMITE,
  BLOCK_IDS.MUSGO_CAVERNA,
  BLOCK_IDS.FRUTA_BRILHANTE,
  BLOCK_IDS.LOG_CARVALHO_ESCURO,
  BLOCK_IDS.FOLHA_CARVALHO_ESCURO,
  BLOCK_IDS.LOG_BETULA,
  BLOCK_IDS.FOLHA_BETULA,
  BLOCK_IDS.LOG_CEREJEIRA,
  BLOCK_IDS.FOLHA_CEREJEIRA,
  BLOCK_IDS.BAMBU_GRANDE,
  BLOCK_IDS.FOLHA_SELVA,
  BLOCK_IDS.LOG_MANGUE,
  BLOCK_IDS.FOLHA_MANGUE,
  BLOCK_IDS.FLOR_CAMPO,
  BLOCK_IDS.LOG_PINHEIRO,
  BLOCK_IDS.FOLHA_PINHEIRO,
  BLOCK_IDS.GRAMA_FLORIDA,
  BLOCK_IDS.LOG_PANTANAL,
  BLOCK_IDS.FOLHA_PANTANAL,
  BLOCK_IDS.FLOR_PANTANAL,
  BLOCK_IDS.TABUA_PANTANAL,
  BLOCK_IDS.BLOCO_CRISTAL_PANTANAL,
  BLOCK_IDS.GELO_QUEBRADICO,
  BLOCK_IDS.CRISTAL_GELO_BLOCO,
  BLOCK_IDS.TNT_MEDIA,
  BLOCK_IDS.TNT_FORTE,
  BLOCK_IDS.FOLHA_OUTONO,
  BLOCK_IDS.FOLHA_OUTONO_VERMELHA,
  BLOCK_IDS.COGUMELO_VERMELHO,
  BLOCK_IDS.CIPO,
];

export type WeatherKind = 'sol' | 'chuva' | 'tempestade';

export interface ArmorLoadout {
  helmet: number;
  chestplate: number;
  leggings: number;
  boots: number;
}

export interface ConfigMundo {
  dificuldade: 'pacifico' | 'facil' | 'normal' | 'dificil';
  manterInventario: boolean;
  cicloDia: boolean;
  clima: boolean;
  bauBonus: boolean;
  coordenadas?: boolean;
  dias?: boolean;
  comandos?: boolean;
  criadoEm?: number;
}
export const CONFIG_MUNDO_PADRAO: ConfigMundo = {
  dificuldade: 'normal', manterInventario: false, cicloDia: true, clima: true, bauBonus: false, coordenadas: true, dias: true, comandos: true,
};
export interface SavedWorldMeta {
  id: string;
  name: string;
  seed: string;
  mode: 'offline' | 'online';
  gameMode?: GameMode;
  createdAt: number;
  /** Addons ligados NESTE mundo (ids do catálogo em engine/addons.ts). */
  addons?: string[];
  /** Pacote de textura deste mundo ('padrao' | 'oceano'). */
  textura?: string;
  /** Mundo criado com semente aleatoria (16/12): nasce num bioma
   *  da semente. Mundo antigo sem a marca mantem o spawn de sempre. */
  sementeV2?: boolean;
  /** Configuração do mundo igual Minecraft (vc332). */
  config?: ConfigMundo;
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

export type HatStyle = 'none' | 'bone' | 'palha' | 'cangaceiro' | 'piloto' | 'gorro_natal' | 'chef' | 'capacete' | 'coroa' | 'touca_aventureiro' | 'bone_ano_novo';
export type ShirtStyle = 'selecao' | 'floral' | 'rubronegro' | 'explorador' | 'aviador' | 'branca' | 'papai_noel' | 'mamae_noel' | 'blusa_verde' | 'vestido_floral' | 'jaqueta_vaqueira' | 'blusa_saia' | 'blusa_rosa' | 'camiseta_azul' | 'camisa_xadrez' | 'moletom_verde' | 'aventureiro' | 'inscrito' | 'ano_novo';
export type HairStyle = 'curto' | 'longo' | 'cacheado' | 'coque';

export interface SkinConfig {
  skinTone: string;
  hairColor: string;
  hatStyle: HatStyle;
  shirtStyle: ShirtStyle;
  pantsColor: string;
  presetName: string;
  /** Personagem feminina (rosto, cabelo e roupa próprios). */
  genero?: 'masculino' | 'feminino';
  cabelo?: HairStyle;
}

export const SKIN_PRESETS: SkinConfig[] = [
  {
    // Skin personalizada pedida pelo Gilberto (imagem dele 15/12):
    // aventureiro de touca branca com orelhinhas, camisa azul,
    // shorts azul escuro, mochila verde nas costas, meia branca e
    // sapato preto. A touca, a mochila, as alcas, o shorts e a meia
    // sao desenhados no modelo em src/engine/models.ts quando a
    // camisa e 'aventureiro' e o chapeu e 'touca_aventureiro' | 'bone_ano_novo'.
    presetName: 'Aventureiro da Touca Branca',
    skinTone: '#f2c49b',
    hairColor: '#f8fafc',
    hatStyle: 'touca_aventureiro' | 'bone_ano_novo',
    shirtStyle: 'aventureiro',
    pantsColor: '#1e40af',
  },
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
  // Skins femininas (pedido do Gilberto: só tinha masculino).
  {
    presetName: 'Aventureira da Vila',
    skinTone: '#c68652',
    hairColor: '#2a1a12',
    hatStyle: 'none',
    shirtStyle: 'blusa_verde',
    pantsColor: '#1d4ed8',
    genero: 'feminino',
    cabelo: 'longo',
  },
  {
    presetName: 'Praieira Carioca',
    skinTone: '#8a5a3b',
    hairColor: '#17100c',
    hatStyle: 'none',
    shirtStyle: 'vestido_floral',
    pantsColor: '#e11d63',
    genero: 'feminino',
    cabelo: 'cacheado',
  },
  {
    presetName: 'Vaqueira do Sertão',
    skinTone: '#e0aa7e',
    hairColor: '#4a2c17',
    hatStyle: 'cangaceiro',
    shirtStyle: 'jaqueta_vaqueira',
    pantsColor: '#5c4028',
    genero: 'feminino',
    cabelo: 'coque',
  },
  {
    presetName: 'Menina da Vila',
    skinTone: '#d99e6c',
    hairColor: '#3b281c',
    hatStyle: 'none',
    shirtStyle: 'blusa_saia',
    pantsColor: '#2563eb',
    genero: 'feminino',
    cabelo: 'longo',
  },
  {
    presetName: 'Flor do Campo',
    skinTone: '#7d4d31',
    hairColor: '#17100c',
    hatStyle: 'palha',
    shirtStyle: 'blusa_rosa',
    pantsColor: '#334155',
    genero: 'feminino',
    cabelo: 'cacheado',
  },
  // Mais roupas masculinas.
  {
    presetName: 'Camiseta e Bermuda',
    skinTone: '#c68652',
    hairColor: '#1f1916',
    hatStyle: 'bone',
    shirtStyle: 'camiseta_azul',
    pantsColor: '#d6c48f',
  },
  {
    presetName: 'Camisa Xadrez',
    skinTone: '#b07246',
    hairColor: '#221712',
    hatStyle: 'palha',
    shirtStyle: 'camisa_xadrez',
    pantsColor: '#1e3a5f',
  },
  {
    presetName: 'Moletom da Cidade',
    skinTone: '#e8b68c',
    hairColor: '#111111',
    hatStyle: 'none',
    shirtStyle: 'moletom_verde',
    pantsColor: '#1f2937',
  },
  // Skins novas vc332 (Ano Novo 2027 + Brasil), grátis no lobby.
  { presetName: '🎆 FELIZ ANO NOVO 2027', skinTone: '#f2c49b', hairColor: '#2b1a12', hatStyle: 'bone_ano_novo', shirtStyle: 'ano_novo', pantsColor: '#f8fafc' },
  { presetName: '🎇 FELIZ ANO NOVO 2027 (Ela)', skinTone: '#f2c49b', hairColor: '#2b1a12', hatStyle: 'none', shirtStyle: 'ano_novo', pantsColor: '#f8fafc', genero: 'feminino', cabelo: 'longo' },
  { presetName: '👨‍🍳 Chef da Vila', skinTone: '#d99e6c', hairColor: '#221712', hatStyle: 'chef', shirtStyle: 'branca', pantsColor: '#374151' },
  { presetName: '⛏️ Minerador Raiz', skinTone: '#b07246', hairColor: '#1f1916', hatStyle: 'capacete', shirtStyle: 'camisa_xadrez', pantsColor: '#78350f' },
  { presetName: '🌴 Jangadeiro do Ceará', skinTone: '#a9713f', hairColor: '#111111', hatStyle: 'palha', shirtStyle: 'floral', pantsColor: '#0ea5e9' },
  { presetName: '💃 Festa Junina', skinTone: '#e8b68c', hairColor: '#221712', hatStyle: 'palha', shirtStyle: 'vestido_floral', pantsColor: '#dc2626', genero: 'feminino', cabelo: 'cacheado' },
];

/**
 * Skins de Natal — NÃO são grátis como as de SKIN_PRESETS: só vestem
 * depois de comprar na Loja por 50 moedas de ouro cada (ver
 * src/engine/loja.ts: 'skin-papai-noel' e 'skin-mamae-noel', e o
 * desbloqueio em src/engine/loja.ts: desbloquearSkin).
 * Papai Noel: roupa vermelha, gorro de Natal e barba branca (a barba é
 * desenhada no modelo em src/engine/models.ts quando a camisa é
 * 'papai_noel'). Mamãe Noel: roupa vermelha com gorro, sem barba.
 */
export const SKINS_NATAL: SkinConfig[] = [
  {
    presetName: 'Papai Noel',
    skinTone: '#e8b68c',
    hairColor: '#f8fafc',
    hatStyle: 'gorro_natal',
    shirtStyle: 'papai_noel',
    pantsColor: '#b91c1c',
  },
  {
    presetName: 'Mamãe Noel',
    skinTone: '#e8b68c',
    hairColor: '#e5e7eb',
    hatStyle: 'gorro_natal',
    shirtStyle: 'mamae_noel',
    pantsColor: '#b91c1c',
    genero: 'feminino',
    cabelo: 'longo',
  },
];

export type VehicleType =
  | 'barquinho'
  | 'lancha'
  | 'navio_explorador';

export interface VehicleMeta {
  type: VehicleType;
  label: string;
  category: 'barco';
  maxSpeed: number;
  defaultColor: string;
  description: string;
}

export const VEHICLE_CATALOG: Record<VehicleType, VehicleMeta> = {
  barquinho: {
    type: 'barquinho',
    label: 'Barquinho de Madeira',
    category: 'barco',
    maxSpeed: 17,
    defaultColor: '#a16207',
    description: 'Barquinho simples de tabuas pra atravessar o oceano entre os biomas. Crafta com 5 tabuas.',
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
  modo?: 'mundo' | 'bedwars' | 'oneblock';
  timeBedWars?: number;
  /** Dono em modo espectador: invisível pros outros (15/12). */
  espectador?: boolean;
  /** Dono autenticado pelo servidor (token do aparelho confere). */
  owner?: boolean;
}

export interface EstadoServidorOnline {
  modo: 'bedwars' | 'oneblock';
  meuTime: number;
  camas: boolean[];
  quebradosOneBlock: number;
  jogadores: { id: string; name: string; time: number }[];
  /** Bed Wars online: ids eliminados e vencedor (quando resta 1). */
  eliminados?: string[];
  vencedor?: { nome: string; time: number } | null;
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
  | { type: 'join'; name: string; skin: SkinConfig; token?: string; modo?: 'mundo' | 'bedwars' | 'oneblock'; mundoAddons?: string[]; mundoTextura?: string; mundoSeed?: string }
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
      espectador?: boolean;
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
  | { type: 'chat:send'; text: string }
  | { type: 'servidor:cama'; time: number }
  | { type: 'servidor:oneblock' }
  | { type: 'servidor:dano'; alvoId: string; dano: number; tipo?: 'gelo'; kx: number; kz: number; ky?: number; deX?: number; deZ?: number }
  | { type: 'servidor:bola-gelo'; x: number; y: number; z: number; vx: number; vy: number; vz: number }
  | { type: 'servidor:eliminado' }
  | { type: 'servidor:nova-partida' };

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
      servidor?: EstadoServidorOnline;
      /** Addons/textura do mundo aberto (quem entra aplica os mesmos). */
      mundoConfig?: { addons: string[]; textura: string };
    }
  | { type: 'mundo:config'; addons: string[]; textura: string }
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
  | { type: 'chat:message'; message: ChatMessage }
  | { type: 'servidor:estado'; estado: EstadoServidorOnline }
  | { type: 'servidor:dano'; deId: string; deNome: string; dano: number; kx: number; kz: number; ky?: number; deX?: number; deZ?: number }
  | { type: 'servidor:bola-gelo'; x: number; y: number; z: number; vx: number; vy: number; vz: number };

// ---------------------------------------------------------------------------
// Encantamentos do Minecraft em forma de livro (pedido do Gilberto).
// Cada livro funde no equipamento certo (Mesa de Encantamento ou Mesa
// de Fusão); fundir o mesmo livro de novo sobe o nível até o máximo
// (I-V). O save guarda "tipo:nivel" por item; tipo antigo sem nível
// (dano/durabilidade) vale como nível I dos nomes novos.
// ---------------------------------------------------------------------------
export interface EncantamentoDef {
  tipo: string;
  nome: string;
  livroId: number;
  maxNivel: number;
  /** Tipos de item que aceitam (kind) e/ou slots de armadura. */
  kinds: string[];
  slots?: string[];
  ondeEntra: string;
  efeito: string;
  /** Preço em moedas de ouro na troca com o aldeão. */
  preco: number;
  /** Tipos que não combinam (igual ao Minecraft). */
  conflitos?: string[];
}

export const ENCANTAMENTOS: EncantamentoDef[] = [
  { tipo: 'afiacao', nome: 'Afiação', livroId: ITEM_IDS.LIVRO_DANO, maxNivel: 5, kinds: ['sword', 'axe'], ondeEntra: 'Espada e machado', efeito: 'Mais dano no corpo a corpo', preco: 10, conflitos: ['julgamento', 'ruina'] },
  { tipo: 'julgamento', nome: 'Julgamento', livroId: ITEM_IDS.LIVRO_JULGAMENTO, maxNivel: 5, kinds: ['sword', 'axe'], ondeEntra: 'Espada e machado', efeito: 'Dano extra em zumbi e esqueleto', preco: 9, conflitos: ['afiacao', 'ruina'] },
  { tipo: 'ruina', nome: 'Ruína dos Artrópodes', livroId: ITEM_IDS.LIVRO_RUINA_ARTROPODES, maxNivel: 5, kinds: ['sword', 'axe'], ondeEntra: 'Espada e machado', efeito: 'Dano extra em aranha', preco: 8, conflitos: ['afiacao', 'julgamento'] },
  { tipo: 'repulsao', nome: 'Repulsão', livroId: ITEM_IDS.LIVRO_REPULSAO, maxNivel: 2, kinds: ['sword'], ondeEntra: 'Espada', efeito: 'Empurra o mob bem longe', preco: 8 },
  { tipo: 'aspecto_flamejante', nome: 'Aspecto Flamejante', livroId: ITEM_IDS.LIVRO_ASPECTO_FLAMEJANTE, maxNivel: 2, kinds: ['sword'], ondeEntra: 'Espada', efeito: 'Mob pega fogo ao apanhar', preco: 12 },
  { tipo: 'saque', nome: 'Saque', livroId: ITEM_IDS.LIVRO_SAQUE, maxNivel: 3, kinds: ['sword'], ondeEntra: 'Espada', efeito: 'Mob dropa mais itens', preco: 12 },
  { tipo: 'eficiencia', nome: 'Eficiência', livroId: ITEM_IDS.LIVRO_EFICIENCIA, maxNivel: 5, kinds: ['pickaxe', 'axe', 'shovel'], ondeEntra: 'Picareta, machado e pá', efeito: 'Quebra bloco bem mais rápido', preco: 10 },
  { tipo: 'fortuna', nome: 'Fortuna', livroId: ITEM_IDS.LIVRO_FORTUNA, maxNivel: 3, kinds: ['pickaxe', 'axe', 'shovel'], ondeEntra: 'Picareta, machado e pá', efeito: 'Minério dropa mais', preco: 14, conflitos: ['toque_suave'] },
  { tipo: 'toque_suave', nome: 'Toque Suave', livroId: ITEM_IDS.LIVRO_TOQUE_SUAVE, maxNivel: 1, kinds: ['pickaxe', 'axe', 'shovel'], ondeEntra: 'Picareta, machado e pá', efeito: 'Bloco dropa ele mesmo', preco: 14, conflitos: ['fortuna'] },
  { tipo: 'poder', nome: 'Força', livroId: ITEM_IDS.LIVRO_PODER, maxNivel: 5, kinds: ['bow'], ondeEntra: 'Arco', efeito: 'Flecha com mais dano', preco: 10 },
  { tipo: 'impacto', nome: 'Impacto', livroId: ITEM_IDS.LIVRO_IMPACTO, maxNivel: 2, kinds: ['bow'], ondeEntra: 'Arco', efeito: 'Flecha empurra o mob longe', preco: 8 },
  { tipo: 'chama', nome: 'Chama', livroId: ITEM_IDS.LIVRO_CHAMA, maxNivel: 1, kinds: ['bow'], ondeEntra: 'Arco', efeito: 'Flecha de fogo incendeia o mob', preco: 12 },
  { tipo: 'infinidade', nome: 'Infinidade', livroId: ITEM_IDS.LIVRO_INFINIDADE, maxNivel: 1, kinds: ['bow'], ondeEntra: 'Arco', efeito: 'Atirar não gasta flecha', preco: 16, conflitos: ['remendo'] },
  { tipo: 'protecao', nome: 'Proteção', livroId: ITEM_IDS.LIVRO_PROTECAO, maxNivel: 4, kinds: ['armor'], ondeEntra: 'Armadura', efeito: 'Mais defesa em cada peça', preco: 8, conflitos: ['protecao_fogo', 'protecao_projeteis'] },
  { tipo: 'protecao_fogo', nome: 'Proteção contra Fogo', livroId: ITEM_IDS.LIVRO_PROTECAO_FOGO, maxNivel: 4, kinds: ['armor'], ondeEntra: 'Armadura', efeito: 'Lava e fogo machucam menos', preco: 9, conflitos: ['protecao', 'protecao_projeteis'] },
  { tipo: 'protecao_projeteis', nome: 'Proteção contra Projéteis', livroId: ITEM_IDS.LIVRO_PROTECAO_PROJETEIS, maxNivel: 4, kinds: ['armor'], ondeEntra: 'Armadura', efeito: 'Flecha machuca menos', preco: 9, conflitos: ['protecao', 'protecao_fogo'] },
  { tipo: 'espinhos', nome: 'Espinhos', livroId: ITEM_IDS.LIVRO_ESPINHOS, maxNivel: 3, kinds: ['armor'], ondeEntra: 'Armadura', efeito: 'Quem te bate apanha de volta', preco: 11 },
  { tipo: 'respiracao', nome: 'Respiração', livroId: ITEM_IDS.LIVRO_RESPIRACAO, maxNivel: 3, kinds: ['armor'], slots: ['helmet'], ondeEntra: 'Capacete', efeito: 'Fôlego dura mais embaixo d\'água', preco: 9 },
  { tipo: 'agilidade_aquatica', nome: 'Agilidade Aquática', livroId: ITEM_IDS.LIVRO_AGILIDADE_AQUATICA, maxNivel: 3, kinds: ['armor'], slots: ['boots'], ondeEntra: 'Botas', efeito: 'Nada bem mais rápido', preco: 9 },
  { tipo: 'passos_gelados', nome: 'Passos Gelados', livroId: ITEM_IDS.LIVRO_PASSOS_GELADOS, maxNivel: 2, kinds: ['armor'], slots: ['boots'], ondeEntra: 'Botas', efeito: 'Anda sobre a água congelando', preco: 13 },
  { tipo: 'queda_suave', nome: 'Queda Suave', livroId: ITEM_IDS.LIVRO_QUEDA_SUAVE, maxNivel: 4, kinds: ['armor'], slots: ['boots'], ondeEntra: 'Botas', efeito: 'Queda machuca bem menos', preco: 9 },
  { tipo: 'velocidade', nome: 'Velocidade', livroId: ITEM_IDS.LIVRO_VELOCIDADE, maxNivel: 3, kinds: ['armor', 'sword', 'pickaxe', 'axe', 'shovel'], slots: ['boots'], ondeEntra: 'Botas e ferramenta', efeito: 'Anda e corre mais rápido', preco: 6 },
  { tipo: 'inquebravel', nome: 'Inquebrável', livroId: ITEM_IDS.LIVRO_DURABILIDADE, maxNivel: 3, kinds: ['sword', 'pickaxe', 'axe', 'shovel', 'armor', 'shield', 'bow'], ondeEntra: 'Arma, ferramenta, armadura, escudo e arco', efeito: 'Durabilidade gasta bem menos', preco: 5 },
  { tipo: 'forca_cachoeira', nome: 'Força da Cachoeira', livroId: ITEM_IDS.CRISTAL_CACHOEIRA, maxNivel: 3, kinds: ['sword', 'pickaxe', 'axe', 'shovel', 'armor', 'shield', 'bow'], ondeEntra: 'Qualquer equipamento', efeito: 'Cristal da Cachoeira fundido: equipamento um pouco mais forte (dano, defesa e quebra)', preco: 999 },
  { tipo: 'remendo', nome: 'Remendo', livroId: ITEM_IDS.LIVRO_REMENDO, maxNivel: 1, kinds: ['sword', 'pickaxe', 'axe', 'shovel', 'armor', 'shield', 'bow'], ondeEntra: 'Arma, ferramenta, armadura, escudo e arco', efeito: 'Derrotar mob e minerar conserta o item', preco: 16, conflitos: ['infinidade'] },
];

/** Nomes antigos do save que viraram encantamento do Minecraft. */
export const ENCANTAMENTO_ALIAS: Record<string, string> = {
  dano: 'afiacao',
  durabilidade: 'inquebravel',
};

/** Nível de um encantamento na lista salva ("tipo:nivel" ou "tipo"). */
export function nivelEncantamento(lista: string[] | undefined, tipo: string): number {
  if (!lista) return 0;
  let nivel = 0;
  for (const entrada of lista) {
    const [t, n] = entrada.split(':');
    const canonico = ENCANTAMENTO_ALIAS[t] || t;
    if (canonico === tipo) nivel = Math.max(nivel, Math.max(1, parseInt(n || '1', 10) || 1));
  }
  return nivel;
}

export function encantamentoAceitaItem(def: EncantamentoDef, itemId: number): boolean {
  const info = getItemInfo(itemId);
  if (!info) return false;
  // Conjunto completo (armorSet) não é peça vestida: encantar nele
  // consumia o livro sem efeito nenhum.
  if (info.armorSet) return false;
  // Arco tem kind 'sword' no catálogo antigo; separa pelo id.
  // Inquebrável/Remendo entram em tudo (inclusive arco) — o retorno
  // antecipado por 'bow' recusava espada/ferramenta/armadura/escudo.
  if (itemId === ITEM_IDS.ARCO) {
    return def.kinds.includes('bow') || def.tipo === 'remendo' || def.tipo === 'inquebravel';
  }
  if (!def.kinds.includes(info.kind)) return false;
  if (def.slots && info.kind === 'armor') return def.slots.includes(info.armorSlot || '');
  return true;
}

const ROMANOS = ['', 'I', 'II', 'III', 'IV', 'V'];
export function rotuloEncantamentos(lista: string[] | undefined): string {
  if (!lista || !lista.length) return '';
  const partes: string[] = [];
  for (const def of ENCANTAMENTOS) {
    const nivel = nivelEncantamento(lista, def.tipo);
    if (nivel > 0) partes.push(def.maxNivel > 1 ? `${def.nome} ${ROMANOS[Math.min(5, nivel)]}` : def.nome);
  }
  return partes.join(', ');
}
