import { BLOCK_IDS, ITEM_IDS, ehTroncoArvore, type BlockId } from '../shared/types.ts';

export const CHUNK_SIZE = 16;
/** Teto do mundo (Y máximo, exclusivo). A superfície continua onde
 *  sempre esteve (BASE_GROUND_Y = 18) — nenhuma coordenada salva muda. */
export const WORLD_HEIGHT = 64;
/** Fundo do mundo: a rocha-mãe desceu pra Y -24 (pedido do Gilberto,
 *  2026-12-13: "bota a rocha-mãe mais pra baixo pra caverna ficar mais
 *  funda, sem apagar meu mundo salvo"). O mundo foi estendido SÓ pra
 *  baixo, igual ao Minecraft: construções, baús, inventário e posição
 *  salvos continuam nas mesmas coordenadas; a parte funda nova
 *  (Y -23..-1) nasce na geração determinística, inclusive em caverna
 *  já explorada. Profundidade total: superfície ~18 até -24 = 42
 *  blocos (antes eram 18). */
// Mundo igual Minecraft (17/12, pedido do Gilberto: profundidade
// das cavernas e cavar pra baixo): rocha-mae desceu pra Y -64,
// igual ao Minecraft. Superficie ~18 ate -64 = 82 blocos pra cavar.
// Extensao SO pra baixo: save/coordenadas intactos, a parte nova
// (Y -63..-41) nasce na geracao; diamante/Brasa Viva moram la
// embaixo (pico Y -58), ouro Y -30, carvao/ferro rasos.
export const WORLD_Y_MIN = -64;
/** Altura do array de voxels do chunk (índice = y - WORLD_Y_MIN). */
export const CHUNK_HEIGHT = WORLD_HEIGHT - WORLD_Y_MIN;
export const WATER_LEVEL = 14;
export const BASE_GROUND_Y = 18;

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
  | 'deserto'
  | 'vulcao'
  // Biomas novos (17/12): igual Minecraft + brasileiros originais.
  | 'floresta-escura'
  | 'betula'
  | 'cerejeira'
  | 'selva-bambu'
  | 'manguezal'
  | 'campo-flores'
  | 'mata-pinheiros'
  | 'ilha-tropical'
  | 'polo-norte'
  | 'pantanal-brasileiro'
  // Biomas novos 25/12 (pedido do Gilberto).
  | 'floresta-outono'
  | 'floresta-tropical-profunda';

// Vulcão do Sertão: bioma vulcânico fixo no sudoeste do mapa.
// Centro (-170, 150), raio 30, pico em y ~48 com cratera e lago de lava.
// POLO NORTE (pedido do Gilberto 17/12): regiao separada de gelo e
// neve bem longe ao norte (1.500 blocos), com iglu, icebergs, mar
// congelado e os animais reais do artico so la. Viajar Rapido leva.
export const POLO_NORTE = { x: 0, z: -1500, raio: 340, y: 19 } as const;
// PANTANAL BRASILEIRO (pedido do Gilberto 17/12, capa dele):
// bioma NOVO bem longe e raro, a ~2.200 blocos do spawn, no
// sudeste do mundo. Nao nasce perto de vila nem do spawn: so
// explorando muito longe ou pelo Viajar Rapido. Pantano, rios,
// floresta alagada, casas de palafita, onca-pintada, boto-cor-
// de-rosa, jacare-do-pantanal e a cheia nas noites determinadas.
export const PANTANAL_BRASILEIRO = { x: 1750, z: 1350, raio: 330 } as const;
// FLORESTA DE OUTONO (25/12): regiao fixa a sudoeste, arvores
// alaranjadas/vermelhas, folhas caindo e cogumelos. Viajar Rapido leva.
export const FLORESTA_OUTONO = { x: -1050, z: 850, raio: 300 } as const;
// FLORESTA TROPICAL PROFUNDA (25/12): regiao fixa a nordeste,
// cachoeiras, arvores gigantes, cipos e animais exoticos.
export const FLORESTA_TROPICAL = { x: 1050, z: -950, raio: 320 } as const;
export const CACHOEIRA_TROPICAL = { x: 1050, z: -985 } as const;
export const CACHOEIRA_TROPICAL_2 = { x: 1145, z: -875 } as const;
// Cachoeira do Pantanal (pedido do Gilberto 17/12): paredao de
// pedra com queda d'agua e, ESCONDIDO atras da cortina de agua,
// um bau bem raro com o tesouro escondido.
export const BAU_CACHOEIRA_PANTANAL = { x: 1870, y: 16, z: 1253 } as const;
// Gruta Gelada (18/12): gruta original na montanha a oeste do
// Mirante da Serra (plato y=34). Entrada virada pro mirante,
// lago de gelo quebradico dentro, cristais de gelo nas paredes
// e bau escondido no fundo. Bau em BAU_GRUTA_GELADA.
export const GRUTA_GELADA = { x: -21, y: 34, z: 129, entradaX: -9 } as const;
export const BAU_GRUTA_GELADA = { x: -28, y: 35, z: 122 } as const;
export const VOLCANO_CENTER = { x: -170, z: 150 };
export const VOLCANO_RADIUS = 30;
export const VOLCANO_PEAK_Y = 48;

// Vila do Deserto (pedido do Gilberto 16/12): vila de arenito dentro
// do deserto fixo, a oeste do oasis. Centro da pracinha/poço:
export const VILA_DESERTO = { x: -292, z: -24, y: 20 } as const;

// Piramide Grande e Tumba do Farao (imagem/missao do Gilberto
// 16/12): piramide escalonada de arenito com corredores, salas
// secretas, salao dos guardioes, sala do trono do Farao Supremo
// e tumba secreta atras do trono.
// SEPARADA DAS VILAS (17/12, pedido dele por voz: "eu nao quero a
// piramide junto com vilas, quero separadas"): saiu de perto da
// Vila do Deserto (era 60 blocos) e foi sozinha pro meio do
// Deserto Sem Fim, a ~685 blocos da Vila do Deserto e longe de
// qualquer vila/estrutura. Viajar Rapido aponta pro lugar novo.
export const PIRAMIDE_FARAO = {
  x: -820, z: -460, y: 20, meiaBase: 21,
  entrada: { x: -820, y: 21, z: -436 },
  salaoGuardioes: { x: -820, y: 21, z: -458 },
  trono: { x: -820, y: 21, z: -474 },
  farao: { x: -820, y: 21, z: -472 },
  tumba: { x: -820, y: 21, z: -481 },
  bausSecretos: [
    { x: -833, y: 21, z: -459 },
    { x: -807, y: 21, z: -459 },
  ],
  mumias: [
    { x: -826, y: 21, z: -456 }, { x: -814, y: 21, z: -456 },
    { x: -826, y: 21, z: -461 }, { x: -814, y: 21, z: -461 },
    { x: -828, y: 21, z: -471 }, { x: -812, y: 21, z: -471 },
  ],
} as const;

export interface BiomeInfo {
  id: BiomeId;
  name: string;
  subtitle: string;
  accent: string;
  /** Clima proprio do bioma (pedido do Gilberto): temperatura tipica
   *  de dia em graus, rotulo curto para o HUD, quanto chove em
   *  relacao ao normal (1 = normal, 2 = chove o dobro, 0.1 = quase
   *  nunca) e quantos graus esfria a noite. */
  temperatura: number;
  climaRotulo: string;
  chanceChuva: number;
  quedaNoite: number;
  /** Reforma dos biomas (14/12): cor do ceu de dia, neblina e
   *  particula ambiente do clima real de cada bioma. Cores naturais,
   *  sem saturacao exagerada (qualidade tipo Minecraft). */
  corCeu: string;
  neblina: number;
  particula: 'folhas' | 'folhas-outono' | 'poeira' | 'neve' | 'vagalumes' | 'cinzas' | 'nenhuma';
}

export const BIOME_CATALOG: Record<BiomeId, BiomeInfo> = {
  vila: {
    id: 'vila',
    name: 'Vila Brasilis',
    subtitle: 'Praça, campinho e pista de pouso',
    accent: '#22c55e',
    temperatura: 28, climaRotulo: 'Morno', chanceChuva: 1, quedaNoite: 6,
    corCeu: '#8fc8f5', neblina: 0.0026, particula: 'nenhuma',
  },
  praia: {
    id: 'praia',
    name: 'Praia dos Coqueiros',
    subtitle: 'Areia dourada, mar azul e coqueirais',
    accent: '#06b6d4',
    temperatura: 30, climaRotulo: 'Quente', chanceChuva: 0.8, quedaNoite: 4,
    corCeu: '#93d4f7', neblina: 0.0024, particula: 'nenhuma',
  },
  amazonia: {
    id: 'amazonia',
    name: 'Mata & Amazônia',
    subtitle: 'Ipês floridos, pau-brasil e rios',
    accent: '#eab308',
    temperatura: 31, climaRotulo: 'Quente e úmido', chanceChuva: 2.2, quedaNoite: 4,
    corCeu: '#bfe3d8', neblina: 0.0052, particula: 'folhas',
  },
  sertao: {
    id: 'sertao',
    name: 'Sertão',
    subtitle: 'Caatinga, mandacaru e terra rachada',
    accent: '#ea580c',
    temperatura: 36, climaRotulo: 'Quente e seco', chanceChuva: 0.12, quedaNoite: 10,
    corCeu: '#f2e3c2', neblina: 0.0044, particula: 'poeira',
  },
  serra: {
    id: 'serra',
    name: 'Serra & Cordilheira',
    subtitle: 'Montanhas altas, picos nevados e araucárias',
    accent: '#10b981',
    temperatura: 16, climaRotulo: 'Frio', chanceChuva: 0.9, quedaNoite: 7,
    corCeu: '#c7dcf2', neblina: 0.0048, particula: 'neve',
  },
  pantanal: {
    id: 'pantanal',
    name: 'Pantanal',
    subtitle: 'Planície alagada e rios de águas calmas',
    accent: '#0d9488',
    temperatura: 30, climaRotulo: 'Quente e úmido', chanceChuva: 1.5, quedaNoite: 5,
    corCeu: '#c4e6da', neblina: 0.0058, particula: 'vagalumes',
  },
  pampa: {
    id: 'pampa',
    name: 'Planície',
    subtitle: 'Campo aberto de 500 metros, depois outro bioma',
    accent: '#65a30d',
    temperatura: 20, climaRotulo: 'Fresco', chanceChuva: 0.9, quedaNoite: 6,
    corCeu: '#9fd2f2', neblina: 0.0027, particula: 'nenhuma',
  },
  cerrado: {
    id: 'cerrado',
    name: 'Cerrado',
    subtitle: 'Savana com chapadas e buritis',
    accent: '#ca8a04',
    temperatura: 29, climaRotulo: 'Quente e seco', chanceChuva: 0.45, quedaNoite: 8,
    corCeu: '#eeddba', neblina: 0.0039, particula: 'poeira',
  },
  'mata-atlantica': {
    id: 'mata-atlantica',
    name: 'Mata Atlântica',
    subtitle: 'Floresta costeira de morros verdes',
    accent: '#15803d',
    temperatura: 24, climaRotulo: 'Morno e úmido', chanceChuva: 1.6, quedaNoite: 5,
    corCeu: '#b8e0d2', neblina: 0.005, particula: 'folhas',
  },
  caatinga: {
    id: 'caatinga',
    name: 'Caatinga',
    subtitle: 'Sertão nordestino de terra seca',
    accent: '#b45309',
    temperatura: 35, climaRotulo: 'Quente e seco', chanceChuva: 0.15, quedaNoite: 10,
    corCeu: '#f0dfbc', neblina: 0.0044, particula: 'poeira',
  },
  deserto: {
    id: 'deserto',
    name: 'Deserto de Areia',
    subtitle: 'Dunas, cactos e um oásis escondido',
    accent: '#eab308',
    temperatura: 42, climaRotulo: 'Calorão seco', chanceChuva: 0.02, quedaNoite: 15,
    corCeu: '#f5e3b8', neblina: 0.0048, particula: 'poeira',
  },
  vulcao: {
    id: 'vulcao',
    name: 'Vulcão do Sertão',
    subtitle: 'Bioma vulcânico com lava, cinzas e cratera',
    accent: '#ea580c',
    temperatura: 40, climaRotulo: 'Calor de vulcão', chanceChuva: 0.05, quedaNoite: 6,
    corCeu: '#d8c9bd', neblina: 0.0055, particula: 'cinzas',
  },
  // Biomas novos (17/12, pedido dele: bioma de tudo, ate os novos).
  'floresta-escura': {
    id: 'floresta-escura',
    name: 'Floresta Escura',
    subtitle: 'Carvalho escuro de copa fechada, sombra de dia',
    accent: '#1f4420',
    temperatura: 22, climaRotulo: 'Fresco e sombrio', chanceChuva: 1.1, quedaNoite: 6,
    corCeu: '#a8c4b8', neblina: 0.0062, particula: 'folhas',
  },
  betula: {
    id: 'betula',
    name: 'Floresta de Bétula',
    subtitle: 'Tronco branco com mancha preta, mata clara',
    accent: '#7fb069',
    temperatura: 19, climaRotulo: 'Fresco', chanceChuva: 1.0, quedaNoite: 7,
    corCeu: '#c2e2f2', neblina: 0.0036, particula: 'folhas',
  },
  cerejeira: {
    id: 'cerejeira',
    name: 'Bosque de Cerejeira',
    subtitle: 'Copa rosa de flor de cerejeira nos morros',
    accent: '#f07fae',
    temperatura: 21, climaRotulo: 'Morno e florido', chanceChuva: 0.9, quedaNoite: 6,
    corCeu: '#f2d7e8', neblina: 0.0038, particula: 'folhas',
  },
  'selva-bambu': {
    id: 'selva-bambu',
    name: 'Selva de Bambu',
    subtitle: 'Bambu gigante e mata fechada quente',
    accent: '#2e7d32',
    temperatura: 33, climaRotulo: 'Quente e úmido', chanceChuva: 2.4, quedaNoite: 4,
    corCeu: '#bfe3c8', neblina: 0.006, particula: 'folhas',
  },
  manguezal: {
    id: 'manguezal',
    name: 'Manguezal',
    subtitle: 'Mangue de raiz na lama, beira de rio e mar',
    accent: '#3e7a44',
    temperatura: 31, climaRotulo: 'Quente e úmido', chanceChuva: 1.8, quedaNoite: 4,
    corCeu: '#c4e0d4', neblina: 0.0056, particula: 'vagalumes',
  },
  'campo-flores': {
    id: 'campo-flores',
    name: 'Campo de Flores',
    subtitle: 'Gramado florido de todas as cores',
    accent: '#f472b6',
    temperatura: 25, climaRotulo: 'Morno', chanceChuva: 0.9, quedaNoite: 6,
    corCeu: '#9cd4f7', neblina: 0.0026, particula: 'nenhuma',
  },
  'mata-pinheiros': {
    id: 'mata-pinheiros',
    name: 'Mata de Pinheiros',
    subtitle: 'Pinheiro alto de folha escura no frio',
    accent: '#1e5631',
    temperatura: 14, climaRotulo: 'Frio', chanceChuva: 0.8, quedaNoite: 8,
    corCeu: '#bdd6ea', neblina: 0.0046, particula: 'neve',
  },
  'ilha-tropical': {
    id: 'ilha-tropical',
    name: 'Ilha Tropical',
    subtitle: 'Areia branca, coqueiro e mar em volta',
    accent: '#06b6d4',
    temperatura: 30, climaRotulo: 'Quente', chanceChuva: 0.8, quedaNoite: 4,
    corCeu: '#a8dcf5', neblina: 0.0028, particula: 'nenhuma',
  },
  'polo-norte': {
    id: 'polo-norte',
    name: 'Polo Norte',
    subtitle: 'Gelo, neve, iglu, icebergs e aurora no ceu da noite',
    accent: '#7dd3fc',
    temperatura: -18, climaRotulo: 'Gelado', chanceChuva: 0.7, quedaNoite: 3,
    corCeu: '#d7ecf7', neblina: 0.0042, particula: 'neve',
  },
  'floresta-outono': {
    id: 'floresta-outono',
    name: 'Floresta de Outono',
    subtitle: 'Árvores alaranjadas, folhas caindo e cogumelos',
    accent: '#e8762a',
    temperatura: 18, climaRotulo: 'Fresco de outono', chanceChuva: 0.9, quedaNoite: 7,
    corCeu: '#f2ddba', neblina: 0.0038, particula: 'folhas-outono',
  },
  'floresta-tropical-profunda': {
    id: 'floresta-tropical-profunda',
    name: 'Floresta Tropical Profunda',
    subtitle: 'Cachoeiras, árvores gigantes, cipós e animais exóticos',
    accent: '#1e7a34',
    temperatura: 32, climaRotulo: 'Quente e úmido', chanceChuva: 2.4, quedaNoite: 4,
    corCeu: '#bfe8cf', neblina: 0.0062, particula: 'folhas',
  },
  'pantanal-brasileiro': {
    id: 'pantanal-brasileiro',
    name: 'Pantanal Brasileiro',
    subtitle: 'Bioma raro bem longe: rios, palafitas, onça-pintada e boto-cor-de-rosa',
    accent: '#0d9488',
    temperatura: 31, climaRotulo: 'Quente e úmido', chanceChuva: 1.7, quedaNoite: 5,
    corCeu: '#bfe8d8', neblina: 0.0056, particula: 'vagalumes',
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
  limparCacheTerreno();
}

export function getWorldSeed(): string {
  return worldSeedText;
}

export function generateRandomSeed(): string {
  // Semente SO COM NUMEROS igual Minecraft (17/12, ele: "eu nao
  // quero sementes com nomes, so com numeros"): numero grande de
  // 16 digitos sorteado. Semente RARA e bem dificil de cair: so
  // a terminada em 777 (1 em 1000 no sorteio) nasce em bioma raro
  // (cerejeira/floresta escura/selva de bambu/manguezal) — ver
  // spawnDaSementeAtual. Mundo antigo com semente nomeada
  // continua abrindo intacto (setWorldSeed aceita qualquer texto).
  let s = String(1 + Math.floor(Math.random() * 9));
  for (let i = 0; i < 15; i++) s += String(Math.floor(Math.random() * 10));
  return s;
}
export function sementeRara(seed: string): boolean {
  return /^-?\d*777$/.test(seed.trim());
}

/**
 * Spawn do mundo pela semente (pedido do Gilberto 16/12: semente
 * aleatoria igual Minecraft, cai num bioma daquela semente).
 * LONGE DAS VILAS (17/12, ele reforcou por voz: "eu nao quero
 * spawnar na vila, quero spawnar longe das vilas, longe,
 * distancia"): nasce num anel de 550-880 blocos do centro e a
 * NO MINIMO 300 blocos de qualquer vila/estrutura com nome
 * (Vila Brasilis, Capital, Vila do Deserto, Piramide, Cidade
 * Fantasma, vulcao, navio, caverna de cristal etc.). Vilinha
 * longe so nasce alem de 900 blocos, entao o anel tambem fica
 * livre dela; casinha de taipa sorteada fica a 120+ blocos.
 * Mesma semente = mesmo ponto, sempre. Vale pra toda semente,
 * inclusive a antiga BRASIL2026 (posicao salva do mundo antigo
 * continua mandando na entrada; so nascimento/renascimento sem
 * cama vai pro ponto longe). Cama continua mandando no respawn.
 */
export const SPAWN_DIST_MIN_VILA = 300;
const ESTRUTURAS_LONGE_DO_SPAWN: [number, number][] = [
  [2, 2], [0, -128], [-292, -24], [-820, -460], [-160, 58],
  [-170, 150], [168, -64], [38, 83], [-112, 12], [2, 122],
  [195, 175], [129, 4], [-50, 52], [-48, -48], [56, 4],
  [-230, -16], [24, -26], [4, -74], [-34, 31],
];
function longeDeEstrutura(x: number, z: number): boolean {
  for (const [ex, ez] of ESTRUTURAS_LONGE_DO_SPAWN) {
    if (Math.hypot(x - ex, z - ez) < SPAWN_DIST_MIN_VILA) return false;
  }
  // Casinha de taipa sorteada (sertao/caatinga, celula 48): a
  // mesma conta da geracao, pra nao nascer colado numa casinha.
  const CEL = 48;
  for (let celX = Math.floor((x - 140) / CEL); celX <= Math.floor((x + 140) / CEL); celX++) {
    for (let celZ = Math.floor((z - 140) / CEL); celZ <= Math.floor((z + 140) / CEL); celZ++) {
      if (hash2D(celX * 31 + 7, celZ * 17 - 3) > 0.72) continue;
      const hx = celX * CEL + 10 + Math.floor(hash2D(celX, celZ + 1) * 24);
      const hz = celZ * CEL + 10 + Math.floor(hash2D(celX + 1, celZ) * 24);
      const b = getBiomeAt(hx + 2, hz + 2);
      if (b !== 'sertao' && b !== 'caatinga') continue;
      if (Math.hypot(x - hx, z - hz) < 120) return false;
    }
  }
  // Vilinha de bioma (celula 176): mesma conta da geracao. Nasce
  // um pouco distante do spawn, igual Minecraft (nunca colada).
  const CELV = 176;
  for (let celX = Math.floor((x - 220) / CELV); celX <= Math.floor((x + 220) / CELV); celX++) {
    for (let celZ = Math.floor((z - 220) / CELV); celZ <= Math.floor((z + 220) / CELV); celZ++) {
      const vila = centroVilinhaBioma(celX, celZ);
      if (!vila) continue;
      if (Math.hypot(x - vila.x, z - vila.z) < 160) return false;
    }
  }
  return true;
}
export function spawnDaSementeAtual(): { x: number; z: number; biome: BiomeId } {
  let estado = seedHash >>> 0;
  const sorteio = () => {
    estado ^= estado << 13; estado ^= estado >>> 17; estado ^= estado << 5;
    return (estado >>> 0) / 4294967296;
  };
  const rara = sementeRara(worldSeedText);
  const biomasRaros: BiomeId[] = ['cerejeira', 'floresta-escura', 'selva-bambu', 'manguezal'];
  let melhor: { x: number; z: number; biome: BiomeId; nota: number } | null = null;
  let melhorRaro: { x: number; z: number; biome: BiomeId; nota: number } | null = null;
  for (let i = 0; i < (rara ? 30000 : 900); i++) {
    const angulo = sorteio() * Math.PI * 2;
    const raio = rara ? 550 + sorteio() * 3950 : 550 + sorteio() * 330;
    const x = Math.round(Math.cos(angulo) * raio);
    const z = Math.round(Math.sin(angulo) * raio);
    const biome = getBiomeAt(x, z);
    if (biome === 'vulcao' || biome === 'vila') continue;
    // Semente rara procura bioma raro longe: descarta o resto
    // antes das contas caras de distancia.
    if (rara && !biomasRaros.includes(biome)) {
      if (!melhor && i > 25000) { /* guarda um reserva no fim */ }
      else continue;
    }
    if (!longeDeEstrutura(x, z)) continue;
    const h = getTerrainHeight(x, z);
    if (h < WATER_LEVEL + 1 || h > 42) continue;
    const inclinacao = Math.max(
      Math.abs(getTerrainHeight(x + 3, z) - h),
      Math.abs(getTerrainHeight(x - 3, z) - h),
      Math.abs(getTerrainHeight(x, z + 3) - h),
      Math.abs(getTerrainHeight(x, z - 3) - h),
    );
    const nota = inclinacao * 10 + Math.abs(h - (BASE_GROUND_Y + 2));
    if (!melhor || nota < melhor.nota) melhor = { x, z, biome, nota };
    if (rara && biomasRaros.includes(biome)) {
      if (!melhorRaro || nota < melhorRaro.nota) melhorRaro = { x, z, biome, nota };
      if (inclinacao <= 2) return { x, z, biome };
      continue;
    }
    if (!rara && inclinacao <= 2) return { x, z, biome };
  }
  if (melhorRaro) return { x: melhorRaro.x, z: melhorRaro.z, biome: melhorRaro.biome };
  if (melhor) return { x: melhor.x, z: melhor.z, biome: melhor.biome };
  // Ultimo recurso deterministico, tambem longe de vila.
  return { x: 640, z: 420, biome: getBiomeAt(640, 420) };
}

function limparCacheTerreno() {
  // Os caches sao declarados mais abaixo; na primeira chamada
  // (inicializacao) ainda nao existem.
  try {
    cacheAltura.clear();
    cacheBioma.clear();
  } catch { /* inicializacao */ }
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

// Cache por coluna (anti-lag): altura/bioma sao noise caro chamado
// toda hora (geracao, mob, animal, caverna, HUD). Mesmo resultado,
// so nao recalcula. Limpa quando a seed muda.
const cacheAltura = new Map<number, number>();
const cacheBioma = new Map<number, BiomeId>();
// Coordenada float (posicao do jogador) vira coluna inteira: sem o
// floor, cada posicao virava entrada nova e o cache nao servia.
// Mundo infinito (16/12): a chave antiga (+4096 / *8192) COLIDIA
// longe do centro — coluna (x+1, z-8192) tinha a mesma chave de
// (x, z), entao altura/bioma de um lugar vazavam pra outro a
// milhares de blocos. Agora a faixa e +-1.048.575 blocos sem
// colisao (inteiro seguro), muito alem do que da pra andar.
const chaveColuna = (x: number, z: number) =>
  (Math.floor(x) + 1048576) * 2097152 + (Math.floor(z) + 1048576);

/**
 * OCEANO ENTRE BIOMAS (28/12, pedido do Gilberto: "Oceano bioma
 * separados... a pessoa vai ter que pegar um barquinho ou craftar
 * e ir pro bioma que ele quiser"): canais de oceano de verdade
 * cortam a terra firme longe do centro, igual ilhas/continentes
 * do Minecraft — pra trocar de bioma, atravessa de barco.
 * O canal e o contorno (nivel 0.5) de um ruido bem largo: ele
 * fecha em volta das massas de terra, entao o oceano SEPARA de
 * verdade, nao e so um riozinho. Perto do centro (mapa antigo,
 * vilas, construcoes) nada muda: o canal so nasce alem de 430
 * blocos e entra suave ate 560. Regioes fixas nomeadas (Polo
 * Norte, Pantanal Brasileiro, Outono, Tropical, terras longes,
 * Piramide, Vila do Deserto) ficam protegidas dentro delas.
 * Devolve 0 = terra, 1 = fundo do oceano.
 */
const REGIOES_PROTEGIDAS_OCEANO: [number, number, number][] = [
  [POLO_NORTE.x, POLO_NORTE.z, POLO_NORTE.raio + 30],
  [PANTANAL_BRASILEIRO.x, PANTANAL_BRASILEIRO.z, PANTANAL_BRASILEIRO.raio + 30],
  [FLORESTA_OUTONO.x, FLORESTA_OUTONO.z, FLORESTA_OUTONO.raio + 30],
  [FLORESTA_TROPICAL.x, FLORESTA_TROPICAL.z, FLORESTA_TROPICAL.raio + 30],
  [520, 640, 300], [-650, 520, 300], [-720, -380, 350], [680, -520, 300],
  [PIRAMIDE_FARAO.x, PIRAMIDE_FARAO.z, 130],
  [VILA_DESERTO.x, VILA_DESERTO.z, 90],
];
export function oceanoEntreBiomas(x: number, z: number): number {
  const distCentro = Math.hypot(x, z);
  if (distCentro < 430) return 0;
  for (const [px, pz, raio] of REGIOES_PROTEGIDAS_OCEANO) {
    if (Math.hypot(x - px, z - pz) < raio) return 0;
  }
  const canal = Math.abs(
    fbm2D((x + seedOffsetX) * 0.0013 + 733.7, (z + seedOffsetZ) * 0.0013 - 411.3, 2) - 0.5,
  );
  // Miolo do canal fundo (canal < 0.022), margem suave ate 0.055:
  // praia de areia encostando na agua dos dois lados.
  let forca = canal >= 0.055 ? 0 : canal <= 0.022 ? 1 : 1 - (canal - 0.022) / 0.033;
  forca = forca * forca * (3 - 2 * forca);
  // Entra suave longe do centro (430 -> 560): sem paredao de agua
  // colado no mapa antigo.
  const entrada = Math.min(1, (distCentro - 430) / 130);
  return forca * entrada * entrada * (3 - 2 * entrada);
}

export function getBiomeAt(x: number, z: number): BiomeId {
  x = Math.floor(x); z = Math.floor(z);
  const ck = chaveColuna(x, z);
  const emCache = cacheBioma.get(ck);
  if (emCache !== undefined) return emCache;
  const resultado = getBiomeAtSemCache(x, z);
  if (cacheBioma.size > 60000) cacheBioma.clear();
  cacheBioma.set(ck, resultado);
  return resultado;
}

function getBiomeAtSemCache(x: number, z: number): BiomeId {
  // Capital do Brasil (cidade + castelo ao norte)
  if (x >= -58 && x <= 58 && z >= -228 && z <= -112) return 'vila';
  // Vila central + pista de pouso
  if (x >= -22 && x <= 54 && z >= -36 && z <= 22) {
    if (x > 34 && z > -14) return 'praia';
    return 'vila';
  }
  // Bioma do vulcão (zona fixa): cone vulcânico com lava, independente do patch/noise
  if (Math.hypot(x - VOLCANO_CENTER.x, z - VOLCANO_CENTER.z) < VOLCANO_RADIUS + 4) return 'vulcao';
  // Deserto de Areia (zona fixa, pedido do Gilberto): bem a oeste,
  // depois do sertao. Dunas, cactos e o oasis em (-238,-24).
  if (x <= -208 && z >= -190 && z <= 64) return 'deserto';
  // Polo Norte: regiao fixa de gelo bem longe ao norte, separada
  // de todos os outros biomas (pedido do Gilberto 17/12).
  if (Math.hypot(x - POLO_NORTE.x, z - POLO_NORTE.z) < POLO_NORTE.raio) return 'polo-norte';
  // Pantanal Brasileiro: regiao fixa bem longe e rara (so la).
  if (Math.hypot(x - PANTANAL_BRASILEIRO.x, z - PANTANAL_BRASILEIRO.z) < PANTANAL_BRASILEIRO.raio) return 'pantanal-brasileiro';
  // Biomas novos 25/12: regioes fixas proprias, longe do centro.
  if (Math.hypot(x - FLORESTA_OUTONO.x, z - FLORESTA_OUTONO.z) < FLORESTA_OUTONO.raio) return 'floresta-outono';
  if (Math.hypot(x - FLORESTA_TROPICAL.x, z - FLORESTA_TROPICAL.z) < FLORESTA_TROPICAL.raio) return 'floresta-tropical-profunda';
  // Fundo do canal do oceano entre biomas: mar de verdade (praia
  // e o bioma do mar: coral, alga, peixe). A margem continua no
  // bioma da terra, com areia na beira pela altura.
  if (oceanoEntreBiomas(x, z) > 0.55) return 'praia';
  // PLANÍCIE INICIAL DE 500 METROS (28/12, pedido dele): campo
  // aberto de planície até 500 blocos do centro; passou de 500,
  // aparece bioma diferente (clima macro abaixo, com pântano,
  // manguezal e todos os outros). Vila/Capital/vulcão/deserto
  // fixo/pântano fixo e a costa de praia continuam como estavam
  // (retornaram acima); o canal do oceano também continua.
  if (Math.hypot(x, z) <= 500 && !(x > 34 && Math.abs(z) < 430)) return 'pampa';
  // Keep main trophy & road landmarks predictable while adding seeded macro variation further out
  const distCore = Math.hypot(x, z);
  const warp = distCore > 145 ? (fbm2D((x + seedOffsetX) * 0.008, (z + seedOffsetZ) * 0.008, 2) - 0.5) * 40 : 0;
  let base: BiomeId = 'vila';
  if (x + warp > 34) base = 'praia';
  else if (z + warp < -26) base = 'amazonia';
  else if (x - warp < -28) base = 'sertao';
  else if (z - warp > 26) base = 'serra';

  // TERRAS LONGES (mapa maior, pedido do Gilberto 15/12): regioes
  // novas bem longe do centro, cada uma com bioma proprio, no
  // Viajar Rapido. Nada perto do spawn muda (save seguro).
  if (Math.hypot(x - 520, z - 640) < 270) return 'amazonia';
  if (Math.hypot(x + 650, z - 520) < 270) return 'serra';
  if (Math.hypot(x + 720, z + 380) < 320) return 'deserto';
  // Faixa seca em volta dos desertos fixos: a transicao e caatinga,
  // nunca mata/pantanal colado na areia.
  if (Math.hypot(x + 720, z + 380) < 420) return 'caatinga';
  if (x <= -188 && z >= -242 && z <= 116 && distCore > 150) return x <= -200 ? 'caatinga' : 'sertao';
  if (Math.hypot(x - 680, z + 520) < 270) return 'cerrado';
  // Pantano dedicado (zona fixa): sempre pantanal.
  if (x >= 160 && x <= 230 && z >= 140 && z <= 210) return 'pantanal';
  // Cidade Fantasma continua no sertao dela (local com nome nao muda).
  if (Math.hypot(x + 160, z - 58) < 42) return 'sertao';
  // BIOMAS SEPARADOS (pedido do Gilberto 16/12: "biomas separados
  // separados nao juntos"): alem de 150 blocos do centro, nada de
  // manchinha de noise misturando tudo. O bioma vem de CLIMA macro
  // (temperatura x umidade em escala bem grande, ~500 blocos por
  // regiao): cada bioma mora numa regiao propria enorme e so
  // encosta em vizinho de clima parecido (deserto encosta em
  // caatinga/cerrado, nunca no meio da Amazonia). A costa leste
  // continua praia/mar. So geracao nova muda: construcao salva do
  // jogador continua por cima na carga, como sempre.
  if (distCore > 150) {
    // Costa leste e praia/mar, mas so na faixa da costa: longe
    // pra norte/sul/leste o clima macro manda (terra firme).
    // Alem da costa, no mar quente, ilha tropical de areia branca.
    if (base === 'praia' && x > 34 && x < 430 && Math.abs(z) < 430) return 'praia';
    const temperatura = fbm2D((x + seedOffsetX) * 0.00032 + 310.7, (z + seedOffsetZ) * 0.00032 - 129.3, 2);
    const umidade = fbm2D((x + seedOffsetX) * 0.00038 - 517.1, (z + seedOffsetZ) * 0.00038 + 263.9, 2);
    if (base === 'praia' && x >= 430 && Math.abs(z) < 700 && temperatura > 0.46) return 'ilha-tropical';
    // BIOMAS GRANDES (17/12, pedido dele por voz: distancia de
    // todos os biomas, tamanho do mapa/terreno igual Minecraft):
    // o clima macro ficou ~3,4x mais espalhado (escala 0.0011 ->
    // 0.00032), entao cada regiao de bioma tem centenas de blocos
    // de largura: anda bastante dentro de um bioma antes de
    // trocar, igual Minecraft. Os biomas novos entram no clima:
    // frio umido = pinheiros, morno umido = cerejeira/floresta
    // escura, quente muito umido = selva de bambu/manguezal.
    if (temperatura < 0.27) return 'serra';
    if (temperatura < 0.35) return umidade > 0.52 ? 'mata-pinheiros' : 'serra';
    if (umidade < 0.3) return temperatura > 0.6 ? 'deserto' : 'caatinga';
    if (umidade < 0.42) return temperatura > 0.6 ? 'sertao' : temperatura > 0.5 ? 'caatinga' : 'cerrado';
    if (umidade < 0.54) {
      if (temperatura > 0.62) return 'sertao';
      if (temperatura > 0.53) return 'campo-flores';
      return temperatura > 0.46 ? 'cerrado' : 'pampa';
    }
    if (umidade < 0.67) {
      if (temperatura > 0.66) return 'selva-bambu';
      if (temperatura > 0.58) return 'amazonia';
      if (temperatura > 0.52) return 'floresta-escura';
      if (temperatura > 0.47) return 'cerejeira';
      return 'betula';
    }
    if (temperatura > 0.6) return 'selva-bambu';
    if (temperatura > 0.54) return 'manguezal';
    if (temperatura > 0.48) return 'mata-atlantica';
    return 'pantanal';
  }
  return base;
}

export function getTerrainHeight(x: number, z: number): number {
  x = Math.floor(x); z = Math.floor(z);
  const ck = chaveColuna(x, z);
  const emCache = cacheAltura.get(ck);
  if (emCache !== undefined) return emCache;
  const resultado = getTerrainHeightSemCache(x, z);
  if (cacheAltura.size > 60000) cacheAltura.clear();
  cacheAltura.set(ck, resultado);
  return resultado;
}

function getTerrainHeightSemCache(x: number, z: number): number {
  // Capital plana (y = 18)
  if (x >= -58 && x <= 58 && z >= -228 && z <= -112) {
    return BASE_GROUND_Y;
  }
  // Flat Vila Plaza & Campinho (y = 18)
  if (x >= -22 && x <= 20 && z >= -20 && z <= 20) {
    return BASE_GROUND_Y;
  }
  // Flat Airstrip (Pista de Pouso)
  if (x >= 14 && x <= 54 && z >= -36 && z <= -16) {
    return BASE_GROUND_Y;
  }
  // Flat Chapada do Sertão Outpost (-124..-102, 5..25), menos o
  // acude: a depressao da agua em (-106,22) nao pode ser achatada.
  if (x >= -124 && x <= -102 && z >= 5 && z <= 25 &&
      Math.hypot(x + 106, z - 22) >= 9) {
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

  // Plato da Vila do Deserto: chao plano de arenito/areia (y=20)
  // com rampa suave de duna em volta, pra casa nao nascer torta.
  {
    const dxV = Math.max(-318 - x, 0, x + 266);
    const dzV = Math.max(-52 - z, 0, z - 4);
    const distVilaDeserto = Math.hypot(dxV, dzV);
    if (distVilaDeserto === 0) return VILA_DESERTO.y;
    if (distVilaDeserto < 10) {
      const duna = BASE_GROUND_Y + 1.5
        + Math.sin(x * 0.055 + Math.sin(z * 0.021) * 2.4) * 2.6
        + Math.sin(z * 0.037 + x * 0.012) * 1.7;
      const t = distVilaDeserto / 10;
      return Math.round(lerp(VILA_DESERTO.y, duna, t * t * (3 - 2 * t)));
    }
  }

  // Plato do iglu do Polo Norte: chao plano de neve y=19 no centro.
  if (Math.hypot(x - POLO_NORTE.x, z - POLO_NORTE.z) < 16) return POLO_NORTE.y;

  // Plato da Piramide Grande: chao plano y=20 com rampa de duna,
  // pra piramide nao nascer torta nem flutuando.
  {
    const dxP = Math.max(PIRAMIDE_FARAO.x - 28 - x, 0, x - (PIRAMIDE_FARAO.x + 28));
    const dzP = Math.max(PIRAMIDE_FARAO.z - 28 - z, 0, z - (PIRAMIDE_FARAO.z + 28));
    const distPiramide = Math.hypot(dxP, dzP);
    if (distPiramide === 0) return PIRAMIDE_FARAO.y;
    if (distPiramide < 10) {
      const duna = BASE_GROUND_Y + 1.5
        + Math.sin(x * 0.055 + Math.sin(z * 0.021) * 2.4) * 2.6
        + Math.sin(z * 0.037 + x * 0.012) * 1.7;
      const t = distPiramide / 10;
      return Math.round(lerp(PIRAMIDE_FARAO.y, duna, t * t * (3 - 2 * t)));
    }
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
  let blend = Math.min(1, distFlat / 15);
  // O acude do sertao fica dentro do retangulo do posto, mas a
  // agua dele nao pode ser achatada pelo plato: perto do acude o
  // terreno natural (com a depressao da agua) manda.
  if (Math.hypot(x + 106, z - 22) < 11) blend = 1;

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
    // Mundo infinito: mancha de praia MUITO longe (>900, alem das
    // terras do mapa-grande) nao pode usar a distancia da costa
    // original — a oeste/norte/sul ela virava montanha de areia
    // ate o teto e a leste so fundo de oceano. Longe, praia e
    // beira de verdade: areia encostada na agua, duna baixa e
    // ilha de vez em quando, em qualquer direcao. Perto (<=900)
    // nada muda: costa, ilhas e construcoes ficam iguais.
    const distCentro = Math.hypot(x, z);
    if (distCentro > 900) {
      const beira = WATER_LEVEL + 1 + Math.max(0, n1 - 0.42) * 9 + (n2 - 0.5) * 1.6;
      const ilhaLonge = Math.max(0, macro - 0.55) * 22;
      const praiaLonge = Math.max(9, beira + ilhaLonge);
      const t = Math.min(1, (distCentro - 900) / 200);
      targetH = lerp(targetH, praiaLonge, t * t * (3 - 2 * t));
    }
  } else if (biome === 'amazonia') {
    const riverWave = Math.sin(x * 0.035) * 12 - 72;
    const riverDist = Math.abs(z - riverWave);
    const riverDip = riverDist < 8.5 ? (1 - riverDist / 8.5) * 9.5 : 0;
    const farRiverWave = Math.cos((x + seedOffsetX * 0.2) * 0.03) * 14 - 145;
    const farRiverDist = Math.abs(z - farRiverWave);
    const farDip = farRiverDist < 7 ? (1 - farRiverDist / 7) * 8.5 : 0;
    const hillPeak = ridgeSignal * 14;
    targetH = BASE_GROUND_Y + (n1 - 0.38) * 13 + (n2 - 0.5) * 4 + (macro - 0.5) * 8 + hillPeak - Math.max(riverDip, farDip);
    // Rio Amazonas de verdade: o canal do rio é escavado até abaixo do
    // nível da água, para o rio ter água (e peixe) de verdade — antes o
    // rio era só um vale seco e a ponte e o píer ficavam sobre terra.
    if (riverDist < 5 || farRiverDist < 5) targetH = Math.min(targetH, WATER_LEVEL - 3);
    else if (riverDist < 6.5 || farRiverDist < 6.5) {
      // Beira baixa do rio (margem de areia/grama encostada na agua):
      // e nela que a cana-de-acucar nasce, igual Minecraft.
      targetH = Math.max(WATER_LEVEL + 0.5, Math.min(targetH, WATER_LEVEL + 1.5));
    } else if (riverDist < 8.5 || farRiverDist < 8.5) {
      targetH = Math.min(targetH, WATER_LEVEL + 3);
    }
    // Rio longe (mundo infinito): os rios fixos acima moram perto
    // do centro; a floresta a >900 blocos ganhava mata sem rio.
    // Canal serpenteante por ruido (contorno do fbm), com margem
    // baixa de areia/grama igual ao rio de perto. So >900: o mapa
    // ja explorado nao muda.
    if (Math.hypot(x, z) > 900) {
      const canal = Math.abs(fbm2D(sx * 0.006 + 211.3, sz * 0.006 - 97.7, 2) - 0.5);
      if (canal < 0.016) targetH = Math.min(targetH, WATER_LEVEL - 3);
      else if (canal < 0.03) targetH = Math.max(WATER_LEVEL + 0.5, Math.min(targetH, WATER_LEVEL + 1.5));
    }
  } else if (biome === 'mata-atlantica' && Math.hypot(x, z) > 900) {
    const morro = BASE_GROUND_Y + (n1 - 0.45) * 14 + ridgeSignal * 10;
    const canal = Math.abs(fbm2D(sx * 0.007 - 151.9, sz * 0.007 + 63.1, 2) - 0.5);
    targetH = canal < 0.014 ? Math.min(morro, WATER_LEVEL - 3)
      : canal < 0.026 ? Math.max(WATER_LEVEL + 0.5, Math.min(morro, WATER_LEVEL + 1.5))
      : morro;
  } else if (biome === 'sertao') {
    const raw = BASE_GROUND_Y + 1 + (n1 - 0.32) * 20 + (macro - 0.5) * 10 + ridgeSignal * 16;
    targetH = raw > 25 ? Math.floor(raw / 3) * 3 + 2 : raw;
    // Leito de rio seco: canal serpenteando pelo sertao, fundo de
    // terra rachada (a agua so aparece quando chove de verdade).
    if (x < -36) {
      const leitoZ = 46 + Math.sin(x * 0.024) * 13;
      const leitoDist = Math.abs(z - leitoZ);
      if (leitoDist < 5) {
        targetH = Math.min(targetH, BASE_GROUND_Y - 1 + leitoDist * 0.55);
      }
    }
    // Acude do sertao: agua represada com verde em volta.
    const oasisDist = Math.hypot(x + 106, z - 22);
    if (oasisDist < 11) {
      targetH = Math.min(targetH, WATER_LEVEL - 2 + oasisDist * 0.38);
    }
  } else if (biome === 'deserto') {
    // Dunas: ondas largas de areia com crista suave, sem montanha.
    const duna = Math.sin(x * 0.055 + Math.sin(z * 0.021) * 2.4) * 2.6
      + Math.sin(z * 0.037 + x * 0.012) * 1.7
      + (n1 - 0.5) * 3.2;
    targetH = BASE_GROUND_Y + 1.5 + duna;
    // Perto da borda leste a duna abaixa para encontrar o sertao
    // sem paredao (so na zona fixa; mancha de deserto longe daqui
    // mantem a duna inteira).
    if (x > -224 && z >= -190 && z <= 64) {
      const t = Math.min(1, Math.max(0, (x + 224) / 16));
      targetH = lerp(targetH, BASE_GROUND_Y + 1, t * 0.75);
    }
    // Oasis escondido: depressao com agua e palmeiras em (-238,-24).
    const oasisDist = Math.hypot(x + 238, z + 24);
    if (oasisDist < 13) {
      targetH = Math.min(targetH, WATER_LEVEL - 2 + oasisDist * 0.32);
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
    // Lagoas do Pantanal: manchas de água rasa no meio do alagado, para
    // os peixes do pantanal (piranha, dourado, tucunaré, peixe-boi).
    // Máscara com coordenadas cruas (sem o deslocamento da semente), para
    // as lagoas ficarem fixas e longe dos jacarés, dos patos e do
    // Seu Pantaneiro, que andam na terra.
    const pond = fbm2D(x * 0.045 + 150.2, z * 0.045 + 60.6, 2);
    if (pond > 0.7) targetH = Math.min(targetH, WATER_LEVEL - 2);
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
  } else if (biome === 'floresta-escura') {
    targetH = BASE_GROUND_Y + (n1 - 0.45) * 8 + (n2 - 0.5) * 3;
  } else if (biome === 'betula') {
    targetH = BASE_GROUND_Y + (n1 - 0.5) * 6 + (n2 - 0.5) * 2;
  } else if (biome === 'cerejeira') {
    targetH = BASE_GROUND_Y + 2 + (n1 - 0.4) * 10 + ridgeSignal * 6;
  } else if (biome === 'selva-bambu') {
    targetH = BASE_GROUND_Y + (n1 - 0.42) * 10 + (macro - 0.5) * 5;
  } else if (biome === 'manguezal') {
    // Lama baixa encostada na agua, com canais rasos.
    targetH = WATER_LEVEL + 0.9 + (n1 - 0.5) * 2.2 + (macro - 0.5) * 1.2;
    const canalMangue = Math.abs(fbm2D(sx * 0.008 + 91.7, sz * 0.008 - 47.3, 2) - 0.5);
    if (canalMangue < 0.02) targetH = Math.min(targetH, WATER_LEVEL - 2);
  } else if (biome === 'campo-flores') {
    targetH = BASE_GROUND_Y + (n1 - 0.5) * 4 + (n2 - 0.5) * 1.5;
  } else if (biome === 'mata-pinheiros') {
    targetH = BASE_GROUND_Y + 3 + (n1 - 0.4) * 12 + ridgeSignal * 8;
  } else if (biome === 'ilha-tropical') {
    // Ilha de areia no mar: sobe da agua com duna baixa no meio.
    const ilha = Math.max(0, macro - 0.5) * 26 + Math.max(0, n1 - 0.45) * 14;
    targetH = Math.max(9, WATER_LEVEL + 0.5 + ilha + (n2 - 0.5) * 1.6);
  } else if (biome === 'floresta-outono') {
    // Colinas suaves de outono, sem montanha.
    targetH = BASE_GROUND_Y + 1 + (n1 - 0.45) * 8 + (n2 - 0.5) * 2.5 + ridgeSignal * 3;
  } else if (biome === 'floresta-tropical-profunda') {
    // Morros de mata fechada + rio serpenteante de agua de verdade.
    targetH = BASE_GROUND_Y + (n1 - 0.4) * 12 + (macro - 0.5) * 6 + ridgeSignal * 8;
    const canal = Math.abs(fbm2D(sx * 0.006 + 733.1, sz * 0.006 - 411.7, 2) - 0.5);
    if (canal < 0.016) targetH = Math.min(targetH, WATER_LEVEL - 3);
    else if (canal < 0.03) targetH = Math.max(WATER_LEVEL + 0.5, Math.min(targetH, WATER_LEVEL + 1.5));
    // Clareira plana na frente da cachoeira grande (Viajar Rapido pousa aqui).
    const dClareira = Math.hypot(x - FLORESTA_TROPICAL.x, z - (FLORESTA_TROPICAL.z + 28));
    if (dClareira < 26) {
      const t = Math.max(0, (dClareira - 14) / 12);
      targetH = lerp(BASE_GROUND_Y, targetH, t * t);
    }
  } else if (biome === 'pantanal-brasileiro') {
    // Planicie alagada: solo umido colado no nivel da agua, lagoas
    // e um rio sinuoso cortando o bioma. No centro, a lagoa das
    // palafitas (agua de verdade embaixo das casas).
    targetH = WATER_LEVEL + 0.8 + (n1 - 0.5) * 2.8 + (macro - 0.5) * 1.6;
    const lagoa = fbm2D(x * 0.04 + 812.4, z * 0.04 - 377.9, 2);
    if (lagoa > 0.68) targetH = Math.min(targetH, WATER_LEVEL - 2);
    const rioPantanal = Math.abs(fbm2D(sx * 0.006 + 517.3, sz * 0.006 + 208.6, 2) - 0.5);
    if (rioPantanal < 0.02) targetH = Math.min(targetH, WATER_LEVEL - 3);
    else if (rioPantanal < 0.035) targetH = Math.min(targetH, WATER_LEVEL - 1);
    const distCentro = Math.hypot(x - PANTANAL_BRASILEIRO.x, z - PANTANAL_BRASILEIRO.z);
    if (distCentro < 44) {
      // Lagoa central das palafitas: fundo a 12, agua 13-14, com
      // ilhotas de terra molhada na beira (rampa suave ate 64).
      const t = Math.max(0, (distCentro - 30) / 14);
      targetH = lerp(WATER_LEVEL - 2, targetH, t * t);
    }
  } else if (biome === 'polo-norte') {
    // Planicie de neve com icebergs (morros de gelo) e canais de
    // mar congelado: o canal desce abaixo da agua e ganha capa
    // de gelo por cima na geracao da coluna.
    const iceberg = Math.max(0, macro - 0.64) * 20 + Math.max(0, n1 - 0.6) * 8;
    targetH = POLO_NORTE.y + (n1 - 0.5) * 2.4 + iceberg;
    // Perto do iglu o gelo e plano (sem paredao): mistura suave
    // do plato ate 80 blocos do centro.
    const distCentro = Math.hypot(x - POLO_NORTE.x, z - POLO_NORTE.z);
    if (distCentro < 80) {
      const t = Math.max(0, (distCentro - 16) / 64);
      targetH = POLO_NORTE.y + (targetH - POLO_NORTE.y) * t * t;
    }
    const canalGelo = Math.abs(fbm2D(sx * 0.005 + 331.7, sz * 0.005 - 187.3, 2) - 0.5);
    if (canalGelo < 0.018) targetH = Math.min(targetH, WATER_LEVEL - 3);
    else if (canalGelo < 0.032) targetH = Math.max(WATER_LEVEL + 0.5, Math.min(targetH, WATER_LEVEL + 1.5));
  } else if (biome === 'vulcao') {
    // Cone do vulcão: sobe do chão (y 18) até o pico (y ~48) no centro,
    // com a encosta levemente irregular.
    const d = Math.hypot(x - VOLCANO_CENTER.x, z - VOLCANO_CENTER.z);
    const cone = Math.max(0, 1 - d / VOLCANO_RADIUS);
    targetH = BASE_GROUND_Y + cone * (VOLCANO_PEAK_Y - BASE_GROUND_Y) + (n2 - 0.5) * 2;
  }

  let altura = lerp(BASE_GROUND_Y, targetH, blend);
  // Oceano entre biomas: o canal desce pra baixo da agua (fundo
  // ~9-11, agua ate 14 = 3-5 blocos de profundidade pra navegar).
  const oceano = oceanoEntreBiomas(x, z);
  if (oceano > 0) {
    const fundo = WATER_LEVEL - 4 - oceano * 2 + (n2 - 0.5) * 1.6;
    altura = lerp(altura, Math.min(altura, fundo), oceano);
  }
  return Math.max(7, Math.min(WORLD_HEIGHT - 8, Math.round(altura)));
}

/**
 * VILINHA EM CADA BIOMA (28/12, pedido do Gilberto: "cada bioma
 * vai ter uma vila... quando eu nascer em um bioma a vila ser um
 * pouco distante igual Minecraft, nao muito perto, e umas
 * coisinhas de sinais onde tem vila").
 * Uma vilinha por celula grande de 176 (sorteada), em qualquer
 * bioma de terra firme alem de 380 blocos do centro — inclusive
 * pantanal, manguezal, selva e floresta escura, que antes ficavam
 * sem vila. Se o ponto sorteado cair no oceano entre biomas, ela
 * procura terra firme em volta (deterministico: mesma celula,
 * mesma vila, em qualquer chunk). Devolve null se nao tem vila
 * na celula. O spawn fica a 160+ blocos dela (longeDeEstrutura).
 */
export function centroVilinhaBioma(
  celX: number, celZ: number,
): { x: number; z: number; biome: BiomeId } | null {
  if (hash2D(celX * 41 + 101, celZ * 37 - 53) > 0.42) return null;
  const bx = celX * 176 + 40 + Math.floor(hash2D(celX * 3 + 7, celZ * 5 + 11) * 96);
  const bz = celZ * 176 + 40 + Math.floor(hash2D(celX * 5 + 13, celZ * 3 + 17) * 96);
  const tentativas: [number, number][] = [
    [0, 0], [28, 0], [-28, 0], [0, 28], [0, -28],
    [28, 28], [-28, 28], [28, -28], [-28, -28], [52, 0], [-52, 0], [0, 52], [0, -52],
  ];
  for (const [ox, oz] of tentativas) {
    const vx = bx + ox;
    const vz = bz + oz;
    if (Math.hypot(vx, vz) <= 380) continue;
    if (Math.hypot(vx - PIRAMIDE_FARAO.x, vz - PIRAMIDE_FARAO.z) < 260) continue;
    const biome = getBiomeAt(vx, vz);
    if (biome === 'praia' || biome === 'deserto' || biome === 'vulcao' ||
        biome === 'vila' || biome === 'polo-norte' || biome === 'ilha-tropical') continue;
    const hv = getTerrainHeight(vx, vz);
    if (hv <= WATER_LEVEL + 1 || hv > 30) continue;
    return { x: vx, z: vz, biome };
  }
  return null;
}

/** Vilinhas perto de um ponto (sinal no minimapa). */
export function vilasPertoDe(
  x: number, z: number, raio: number,
): { x: number; z: number; biome: BiomeId }[] {
  const CEL = 176;
  const achadas: { x: number; z: number; biome: BiomeId }[] = [];
  for (let celX = Math.floor((x - raio) / CEL); celX <= Math.floor((x + raio) / CEL); celX++) {
    for (let celZ = Math.floor((z - raio) / CEL); celZ <= Math.floor((z + raio) / CEL); celZ++) {
      const vila = centroVilinhaBioma(celX, celZ);
      if (vila && Math.hypot(vila.x - x, vila.z - z) <= raio) achadas.push(vila);
    }
  }
  return achadas;
}

export type TreeKind = 'ipe_yellow' | 'ipe_purple' | 'pau_brasil' | 'coqueiro' | 'araucaria' | 'mangueira' | 'jatoba' | 'umbuzeiro' | 'carvalho_escuro' | 'betula' | 'cerejeira' | 'selva' | 'mangue' | 'pinheiro' | 'pantanal' | 'outono' | 'outono_vermelho' | 'tropical_gigante';
export function getTreeTypeForBiome(biome: BiomeId, rx: number, rz: number): TreeKind | null {
  // No vulcão não nasce árvore: só pedra vulcânica, cinzas e lava.
  // No deserto tambem nao: so cacto e arbusto seco (oasis tem palmeira fixa).
  if (biome === 'vulcao' || biome === 'deserto') return null;
  const r = hash2D(rx * 17 + 3, rz * 31 + 9);
  if (biome === 'vila') {
    if (rx >= -20 && rx <= 20 && rz >= -20 && rz <= 20) return null;
    if (r < 0.5) return 'ipe_yellow';
    return 'ipe_purple';
  }
  if (biome === 'praia') {
    // Antes o coqueiro era 86% da praia — por isso tinha coqueiro demais
    // repetindo. Agora é menos da metade, misturado com mangueira e ipê.
    if (r < 0.45) return 'coqueiro';
    if (r < 0.7) return 'mangueira';
    return 'ipe_yellow';
  }
  if (biome === 'amazonia') {
    if (r < 0.2) return 'ipe_yellow';
    if (r < 0.32) return 'ipe_purple';
    if (r < 0.55) return 'pau_brasil';
    if (r < 0.78) return 'mangueira';
    return 'jatoba';
  }
  if (biome === 'sertao') {
    // Sertao de verdade: umbuzeiro/juazeiro retorcido de copa rala,
    // ipe florido so de vez em quando.
    if (r < 0.78) return 'umbuzeiro';
    return r < 0.9 ? 'ipe_yellow' : 'ipe_purple';
  }
  if (biome === 'serra') {
    return r < 0.8 ? 'araucaria' : 'ipe_yellow';
  }
  if (biome === 'mata-atlantica') {
    if (r < 0.4) return 'pau_brasil';
    if (r < 0.65) return 'mangueira';
    if (r < 0.85) return 'ipe_purple';
    return 'jatoba';
  }
  if (biome === 'cerrado') {
    if (r < 0.4) return 'ipe_yellow';
    if (r < 0.7) return 'jatoba';
    return 'ipe_purple';
  }
  if (biome === 'pantanal') {
    return r < 0.7 ? 'ipe_yellow' : 'mangueira';
  }
  if (biome === 'caatinga') {
    return r < 0.85 ? 'umbuzeiro' : 'ipe_yellow';
  }
  // Biomas novos: cada um com a arvore dele.
  if (biome === 'floresta-escura') return 'carvalho_escuro';
  if (biome === 'betula') return r < 0.85 ? 'betula' : 'ipe_yellow';
  if (biome === 'cerejeira') return 'cerejeira';
  if (biome === 'selva-bambu') return r < 0.7 ? 'selva' : 'jatoba';
  if (biome === 'manguezal') return 'mangue';
  if (biome === 'mata-pinheiros') return r < 0.85 ? 'pinheiro' : 'araucaria';
  if (biome === 'ilha-tropical') return r < 0.75 ? 'coqueiro' : 'mangueira';
  if (biome === 'campo-flores') return r < 0.6 ? 'ipe_yellow' : 'ipe_purple';
  if (biome === 'polo-norte') return 'pinheiro'; // pinheiro raro na beira do gelo
  if (biome === 'pantanal-brasileiro') return r < 0.78 ? 'pantanal' : 'ipe_yellow';
  if (biome === 'floresta-outono') return r < 0.55 ? 'outono' : r < 0.85 ? 'outono_vermelho' : 'betula';
  if (biome === 'floresta-tropical-profunda') return r < 0.5 ? 'tropical_gigante' : r < 0.8 ? 'selva' : 'jatoba';
  // Pampa: campo aberto, sem árvores
  return null;
}

function isProtectedFromCaves(wx: number, wz: number): boolean {
  // Cone do vulcão fica maciço (sem cavernas furando a cratera)
  if (Math.hypot(wx - VOLCANO_CENTER.x, wz - VOLCANO_CENTER.z) < 12) return true;
  if (wx >= -22 && wx <= 54 && wz >= -36 && wz <= 22) return true;
  if (wx >= -58 && wx <= 58 && wz >= -228 && wz <= -112) return true;
  if (wx >= -124 && wx <= -102 && wz >= 5 && wz <= 25) return true;
  if (wx >= -10 && wx <= 10 && wz >= 120 && wz <= 138) return true;
  if (wx >= 120 && wx <= 138 && wz >= -6 && wz <= 14) return true;
  if (wx >= -4 && wx <= 3 && wz >= -112 && wz <= 122) return true;
  if (wz >= 5 && wz <= 10 && wx >= -120 && wx <= 73) return true;
  // Vila do Deserto: caverna/ravina nao fura as casas nem o poco.
  if (wx >= -322 && wx <= -262 && wz >= -56 && wz <= 8) return true;
  return false;
}

function setLocal(
  blocks: Uint16Array,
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
  if (lx < 0 || lx >= CHUNK_SIZE || lz < 0 || lz >= CHUNK_SIZE || wy < WORLD_Y_MIN || wy >= WORLD_HEIGHT) {
    return;
  }
  const idx = ((wy - WORLD_Y_MIN) * CHUNK_SIZE + lz) * CHUNK_SIZE + lx;
  if (!overwrite && blocks[idx] !== BLOCK_IDS.AIR) return;
  blocks[idx] = id;
}

function stampTree(
  blocks: Uint16Array,
  cx: number,
  cz: number,
  tx: number,
  baseY: number,
  tz: number,
  kind: TreeKind,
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

  // Mangueira: tronco curto e copa REDONDA e cheia igual a foto do
  // Gilberto (17/12: visual assim so que bem bonito) — esfera de
  // folhas bloco a bloco, quebra normal igual Minecraft.
  if (kind === 'mangueira') {
    const height = 4 + Math.floor(hash2D(tx, tz) * 2);
    for (let i = 1; i <= height; i++) {
      setLocal(blocks, cx, cz, tx, baseY + i, tz, BLOCK_IDS.LOG_PAU_BRASIL);
    }
    const topY = baseY + height;
    for (let dx = -3; dx <= 3; dx++) {
      for (let dz = -3; dz <= 3; dz++) {
        for (let dy = -1; dy <= 3; dy++) {
          const d = Math.hypot(dx, (dy - 1) * 1.25, dz);
          if (d <= 2.6) {
            setLocal(blocks, cx, cz, tx + dx, topY + dy, tz + dz, BLOCK_IDS.LEAVES_GREEN, false);
          }
        }
      }
    }
    return;
  }

  // Jatobá: árvore alta do Cerrado, tronco comprido e copa redonda cheia no topo.
  if (kind === 'jatoba') {
    const height = 8 + Math.floor(hash2D(tx, tz) * 3);
    for (let i = 1; i <= height; i++) {
      setLocal(blocks, cx, cz, tx, baseY + i, tz, BLOCK_IDS.LOG_PAU_BRASIL);
    }
    const topY = baseY + height;
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        for (let dy = 0; dy <= 3; dy++) {
          if (Math.hypot(dx, (dy - 1.5) * 1.3, dz) <= 2.1) {
            setLocal(blocks, cx, cz, tx + dx, topY + dy, tz + dz, BLOCK_IDS.LEAVES_GREEN, false);
          }
        }
      }
    }
    return;
  }

  // Umbuzeiro/juazeiro do sertao: tronco curto e retorcido (desvia
  // para o lado no meio), copa rala e espalhada de folha seca.
  if (kind === 'umbuzeiro') {
    const desvio = hash2D(tx + 7, tz) > 0.5 ? 1 : -1;
    let cx2 = tx;
    const altura = 3 + Math.floor(hash2D(tx, tz + 3) * 2);
    for (let i = 1; i <= altura; i++) {
      if (i === altura) cx2 += desvio;
      setLocal(blocks, cx, cz, cx2, baseY + i, tz, BLOCK_IDS.LOG_PAU_BRASIL);
    }
    const topY = baseY + altura;
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        const d = Math.abs(dx) + Math.abs(dz);
        if (d > 3) continue;
        // Copa rala: buracos no meio, igual caatinga na seca.
        if (hash2D(cx2 + dx * 3, tz + dz * 3) < 0.32) continue;
        setLocal(blocks, cx, cz, cx2 + dx, topY + 1, tz + dz, BLOCK_IDS.FOLHA_SECA, false);
        if (d <= 1 && hash2D(cx2 + dx, tz + dz) > 0.4) {
          setLocal(blocks, cx, cz, cx2 + dx, topY + 2, tz + dz, BLOCK_IDS.FOLHA_SECA, false);
        }
      }
    }
    return;
  }

  // Arvores dos biomas novos (17/12): tronco/folha proprios.
  const copa = (cx2: number, topY: number, cz2: number, raio: number, folha: BlockId, alturaCopa = 2) => {
    // Copa redonda e cheia (foto do Gilberto): esfera de folhas com
    // cantos cortados em toda camada, nao caixa quadrada.
    for (let dy = 0; dy <= alturaCopa; dy++) {
      const r2 = dy === alturaCopa ? Math.max(1, raio - 1) : raio;
      for (let dx = -r2; dx <= r2; dx++) {
        for (let dz = -r2; dz <= r2; dz++) {
          if (Math.hypot(dx, dz) > r2 + 0.35) continue;
          setLocal(blocks, cx, cz, cx2 + dx, topY + dy, cz2 + dz, folha, false);
        }
      }
    }
  };
  if (kind === 'carvalho_escuro') {
    // Tronco grosso 2x2 e copa larga e escura, igual Minecraft.
    const altura = 6 + Math.floor(hash2D(tx, tz) * 3);
    for (let i = 1; i <= altura; i++) {
      for (const [ox, oz] of [[0, 0], [1, 0], [0, 1], [1, 1]] as const) {
        setLocal(blocks, cx, cz, tx + ox, baseY + i, tz + oz, BLOCK_IDS.LOG_CARVALHO_ESCURO);
      }
    }
    copa(tx, baseY + altura, tz, 3, BLOCK_IDS.FOLHA_CARVALHO_ESCURO, 2);
    copa(tx + 1, baseY + altura + 1, tz + 1, 2, BLOCK_IDS.FOLHA_CARVALHO_ESCURO, 1);
    return;
  }
  if (kind === 'betula') {
    const altura = 7 + Math.floor(hash2D(tx, tz) * 3);
    for (let i = 1; i <= altura; i++) setLocal(blocks, cx, cz, tx, baseY + i, tz, BLOCK_IDS.LOG_BETULA);
    copa(tx, baseY + altura - 1, tz, 2, BLOCK_IDS.FOLHA_BETULA, 2);
    return;
  }
  if (kind === 'cerejeira') {
    const altura = 5 + Math.floor(hash2D(tx, tz) * 2);
    for (let i = 1; i <= altura; i++) setLocal(blocks, cx, cz, tx, baseY + i, tz, BLOCK_IDS.LOG_CEREJEIRA);
    // Galhos pro lado com copa rosa larga e caida nas pontas.
    setLocal(blocks, cx, cz, tx + 1, baseY + altura, tz, BLOCK_IDS.LOG_CEREJEIRA);
    setLocal(blocks, cx, cz, tx - 1, baseY + altura - 1, tz + 1, BLOCK_IDS.LOG_CEREJEIRA);
    copa(tx, baseY + altura, tz, 3, BLOCK_IDS.FOLHA_CEREJEIRA, 2);
    for (const [ox, oz] of [[3, 0], [-3, 0], [0, 3], [0, -3]] as const) {
      setLocal(blocks, cx, cz, tx + ox, baseY + altura - 1, tz + oz, BLOCK_IDS.FOLHA_CEREJEIRA, false);
    }
    return;
  }
  if (kind === 'selva') {
    const altura = 11 + Math.floor(hash2D(tx, tz) * 4);
    for (let i = 1; i <= altura; i++) setLocal(blocks, cx, cz, tx, baseY + i, tz, BLOCK_IDS.LOG_MANGUE);
    copa(tx, baseY + altura, tz, 3, BLOCK_IDS.FOLHA_SELVA, 2);
    copa(tx, baseY + altura - 4, tz, 2, BLOCK_IDS.FOLHA_SELVA, 1);
    return;
  }
  if (kind === 'mangue') {
    // Raiz de mangue: pernas de tronco saindo da lama/agua.
    for (const [ox, oz] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      setLocal(blocks, cx, cz, tx + ox, baseY + 1, tz + oz, BLOCK_IDS.LOG_MANGUE);
      setLocal(blocks, cx, cz, tx + ox * 2, baseY, tz + oz * 2, BLOCK_IDS.LOG_MANGUE, false);
    }
    const altura = 5 + Math.floor(hash2D(tx, tz) * 2);
    for (let i = 1; i <= altura; i++) setLocal(blocks, cx, cz, tx, baseY + i, tz, BLOCK_IDS.LOG_MANGUE);
    copa(tx, baseY + altura, tz, 2, BLOCK_IDS.FOLHA_MANGUE, 2);
    return;
  }
  if (kind === 'pantanal') {
    // Arvore do Pantanal: raizes expostas saindo da agua/lama
    // (pernas de madeira exclusiva) e copa redonda e cheia.
    for (const [ox, oz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1]] as const) {
      setLocal(blocks, cx, cz, tx + ox, baseY + 1, tz + oz, BLOCK_IDS.LOG_PANTANAL);
      setLocal(blocks, cx, cz, tx + ox * 2, baseY, tz + oz * 2, BLOCK_IDS.LOG_PANTANAL, false);
      setLocal(blocks, cx, cz, tx + ox, baseY + 2, tz + oz, BLOCK_IDS.LOG_PANTANAL, false);
    }
    const altura = 6 + Math.floor(hash2D(tx, tz) * 3);
    for (let i = 1; i <= altura; i++) setLocal(blocks, cx, cz, tx, baseY + i, tz, BLOCK_IDS.LOG_PANTANAL);
    copa(tx, baseY + altura, tz, 3, BLOCK_IDS.FOLHA_PANTANAL, 2);
    return;
  }
  if (kind === 'pinheiro') {
    const altura = 10 + Math.floor(hash2D(tx, tz) * 4);
    for (let i = 1; i <= altura; i++) setLocal(blocks, cx, cz, tx, baseY + i, tz, BLOCK_IDS.LOG_PINHEIRO);
    // Copa em cone: aneis de folha escura encolhendo pra cima.
    for (let camada = 0; camada < 5; camada++) {
      const y = baseY + altura - 6 + camada * 2;
      const raio = Math.max(1, 3 - Math.floor(camada / 2));
      for (let dx = -raio; dx <= raio; dx++) {
        for (let dz = -raio; dz <= raio; dz++) {
          if (Math.abs(dx) + Math.abs(dz) > raio + 1) continue;
          if (dx === 0 && dz === 0) continue;
          setLocal(blocks, cx, cz, tx + dx, y, tz + dz, BLOCK_IDS.FOLHA_PINHEIRO, false);
        }
      }
    }
    setLocal(blocks, cx, cz, tx, baseY + altura + 1, tz, BLOCK_IDS.FOLHA_PINHEIRO, false);
    return;
  }

  if (kind === 'outono' || kind === 'outono_vermelho') {
    // Arvore de outono: tronco marrom, copa redonda laranja ou
    // vermelha com pitada da outra cor, igual floresta de outono.
    const altura = 6 + Math.floor(hash2D(tx, tz) * 3);
    for (let i = 1; i <= altura; i++) setLocal(blocks, cx, cz, tx, baseY + i, tz, BLOCK_IDS.LOG_PAU_BRASIL);
    setLocal(blocks, cx, cz, tx + 1, baseY + altura - 1, tz, BLOCK_IDS.LOG_PAU_BRASIL, false);
    const folha = kind === 'outono' ? BLOCK_IDS.FOLHA_OUTONO : BLOCK_IDS.FOLHA_OUTONO_VERMELHA;
    const outra = kind === 'outono' ? BLOCK_IDS.FOLHA_OUTONO_VERMELHA : BLOCK_IDS.FOLHA_OUTONO;
    for (let dy = -1; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        for (let dz = -3; dz <= 3; dz++) {
          if (Math.hypot(dx, (dy - 1) * 1.3, dz) > 2.5) continue;
          const mistura = hash2D(tx + dx * 3 + dy, tz + dz * 3) > 0.82;
          setLocal(blocks, cx, cz, tx + dx, baseY + altura + dy, tz + dz, mistura ? outra : folha, false);
        }
      }
    }
    return;
  }
  if (kind === 'tropical_gigante') {
    // Arvore gigante da floresta tropical: tronco grosso 2x2 bem
    // alto, raizes expostas, copa larga no topo e CIPOS pendurados
    // caindo da copa (bloco leve, nasce na geracao).
    for (const [ox, oz] of [[2, 0], [-1, 0], [0, 2], [0, -1], [2, 1], [1, 2]] as const) {
      setLocal(blocks, cx, cz, tx + ox, baseY + 1, tz + oz, BLOCK_IDS.LOG_MANGUE, false);
    }
    const altura = 15 + Math.floor(hash2D(tx, tz) * 5);
    for (let i = 1; i <= altura; i++) {
      for (const [ox, oz] of [[0, 0], [1, 0], [0, 1], [1, 1]] as const) {
        setLocal(blocks, cx, cz, tx + ox, baseY + i, tz + oz, BLOCK_IDS.LOG_MANGUE);
      }
    }
    const topY = baseY + altura;
    copa(tx, topY, tz, 4, BLOCK_IDS.FOLHA_SELVA, 2);
    copa(tx + 1, topY + 1, tz + 1, 3, BLOCK_IDS.FOLHA_SELVA, 1);
    copa(tx, topY - 5, tz, 2, BLOCK_IDS.FOLHA_MANGUE, 1);
    // Cipos pendurados nas bordas da copa.
    for (const [ox, oz] of [[4, 0], [-3, 1], [1, 4], [0, -3], [3, 3], [-2, -2]] as const) {
      if (hash2D(tx + ox * 7, tz + oz * 7) < 0.25) continue;
      const queda = 4 + Math.floor(hash2D(tx + ox, tz + oz) * 5);
      for (let i = 1; i <= queda; i++) {
        setLocal(blocks, cx, cz, tx + ox, topY - i, tz + oz, BLOCK_IDS.CIPO, false);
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
  // Copa esferica redonda e cheia igual a foto (ipe/pau-brasil).
  for (let dy = -1; dy <= 3; dy++) {
    for (let dx = -3; dx <= 3; dx++) {
      for (let dz = -3; dz <= 3; dz++) {
        if (Math.hypot(dx, (dy - 1) * 1.3, dz) <= 2.45) {
          setLocal(blocks, cx, cz, tx + dx, cy + dy, tz + dz, leafBlock, false);
        }
      }
    }
  }
}

function stampHouse(
  blocks: Uint16Array,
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
          // Porta de verdade na entrada da casa (2 blocos de altura):
          // abre/fecha com E, direito ou toque; mob nao atravessa.
          setLocal(blocks, cx, cz, hx + dx, baseY + y, hz + dz,
            y === 0 ? BLOCK_IDS.PORTA : BLOCK_IDS.PORTA_CIMA);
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

  // Mobília do interior (baseY é o piso; interior vai de baseY a baseY+3)
  const doorX = hx + Math.floor(w / 2);
  // 1 cama encostada na parede do fundo (dz = 0) — NÃO é mais um bloco:
  // a cama agora é o modelo 3D do Gilberto ("Bed Minecraft", JDanielHE),
  // criado em bedModel.ts e colocado pelo motor em cima do piso, uma de
  // cada cor por casa. O bloco BED sólido aqui fazia o jogador tremer
  // ao encostar na cama dentro da casa, então o lugar fica vazio (ar).
  // 1 fornalha num canto do fundo
  setLocal(blocks, cx, cz, hx + w - 2, baseY, hz + 1, BLOCK_IDS.FURNACE);
  // 1 baú no canto oposto (fundo da frente, longe da fornalha)
  setLocal(blocks, cx, cz, hx + 1, baseY, hz + d - 2, BLOCK_IDS.CHEST);
  // 1 churrasqueira do lado de fora, junto à porta (1 bloco fora da parede da porta)
  setLocal(blocks, cx, cz, doorX + 1, baseY, hz + d, BLOCK_IDS.GRILL);
}


// ============================================================================
// Proteção da Vila Brasilis (pedido do Gilberto: "falta a proteção na
// cidade na vila"): muralha de pedra e madeira ao redor das casas, da
// praça e do campinho, com portões nas estradas/caminhos e lampiões nos
// postes. Mobs hostis não nascem nem entram aqui dentro (o motor usa
// dentroDaVilaProtegida para barrar eles — ver worldEngine.ts).
// Retângulo x -24..28, z -24..21: a parede leste (x=28) é a própria
// borda da segunda plantação, e os portões ficam nos caminhos que já
// existiam (plantação ao sul, plantação a leste, estrada a oeste/leste
// e pista de pouso ao norte), para ninguém ficar preso.
// ============================================================================
export const VILA_PROTEGIDA = { xMin: -24, xMax: 28, zMin: -24, zMax: 21 } as const;

/** O ponto (x,z) está dentro da muralha da Vila Brasilis? */
export function dentroDaVilaProtegida(x: number, z: number): boolean {
  return (
    x >= VILA_PROTEGIDA.xMin &&
    x <= VILA_PROTEGIDA.xMax &&
    z >= VILA_PROTEGIDA.zMin &&
    z <= VILA_PROTEGIDA.zMax
  );
}

interface BlocoMuralha {
  x: number;
  y: number;
  z: number;
  bloco: number;
}

/** Portões da muralha: vãos de 3 blocos nos caminhos/estradas da vila. */
function ehPortaoDaVila(wx: number, wz: number): boolean {
  const { xMin, xMax, zMin, zMax } = VILA_PROTEGIDA;
  if (wz === zMax && wx >= -1 && wx <= 1) return true; // sul: caminho da plantação
  if (wz === zMin && wx >= 14 && wx <= 16) return true; // norte: estrada da pista
  if (wx === xMin && wz >= 6 && wz <= 8) return true; // oeste: estrada
  if (wx === xMax && wz >= 6 && wz <= 8) return true; // leste: estrada do píer
  if (wx === xMax && wz >= -11 && wz <= -9) return true; // leste: caminho da 2ª plantação
  return false;
}

/**
 * Lista todos os blocos da muralha (para o "Arrumar o mundo" recolocar a
 * proteção se alguém quebrar um pedaço dela). Parede de 3 blocos de
 * altura: base de pedra, meio de tábuas e topo de telha; a cada 8
 * blocos um poste de pedra com lampião em cima. Nos portões sobra só o
 * arco de telha por cima (dá para passar andando e de veículo baixo).
 */
export function blocosMuralhaVila(): BlocoMuralha[] {
  const { xMin, xMax, zMin, zMax } = VILA_PROTEGIDA;
  const blocos: BlocoMuralha[] = [];
  const por = (wx: number, wz: number) => {
    const h = Math.max(BASE_GROUND_Y, getTerrainHeight(wx, wz));
    if (ehPortaoDaVila(wx, wz)) {
      // Portão aberto: limpa a passagem e deixa o arco por cima.
      for (let y = h + 1; y <= h + 3; y++) blocos.push({ x: wx, y, z: wz, bloco: BLOCK_IDS.AIR });
      blocos.push({ x: wx, y: h + 4, z: wz, bloco: BLOCK_IDS.CLAY_TILE });
      return;
    }
    const ehPoste = (wx + wz) % 8 === 0;
    blocos.push({ x: wx, y: h + 1, z: wz, bloco: BLOCK_IDS.STONE });
    blocos.push({ x: wx, y: h + 2, z: wz, bloco: ehPoste ? BLOCK_IDS.STONE : BLOCK_IDS.WOOD_PLANKS });
    blocos.push({ x: wx, y: h + 3, z: wz, bloco: ehPoste ? BLOCK_IDS.LANTERN : BLOCK_IDS.CLAY_TILE });
  };
  for (let wx = xMin; wx <= xMax; wx++) {
    por(wx, zMin);
    por(wx, zMax);
  }
  for (let wz = zMin + 1; wz <= zMax - 1; wz++) {
    por(xMin, wz);
    por(xMax, wz);
  }
  return blocos;
}

// Casa de farinha agro (vc334): galpão aberto leve na Vila Brasilis —
// postes de tronco, telhado de telha, forno, baú e plantio de mandioca
// do lado. Sem modelo pesado: só blocos que o jogo já tem.
function stampCasaFarinha(blocks: Uint16Array, cx: number, cz: number) {
  const hx = 13, hz = -21, w = 8, d = 6, y0 = BASE_GROUND_Y + 1;
  for (let dx = 0; dx < w; dx++) for (let dz = 0; dz < d; dz++) {
    setLocal(blocks, cx, cz, hx + dx, y0 - 1, hz + dz, BLOCK_IDS.WOOD_PLANKS);
    for (let y = 0; y < 4; y++) setLocal(blocks, cx, cz, hx + dx, y0 + y, hz + dz, BLOCK_IDS.AIR);
  }
  for (const [px, pz] of [[0,0],[w-1,0],[0,d-1],[w-1,d-1],[3,0],[3,d-1]]) {
    for (let y = 0; y < 3; y++) setLocal(blocks, cx, cz, hx + px, y0 + y, hz + pz, BLOCK_IDS.LOG_PAU_BRASIL);
  }
  // parede do fundo (norte) de tábuas, frente aberta igual casa de farinha
  for (let dx = 0; dx < w; dx++) for (let y = 0; y < 3; y++) {
    if (!(y === 1 && (dx === 2 || dx === 5))) setLocal(blocks, cx, cz, hx + dx, y0 + y, hz, BLOCK_IDS.WOOD_PLANKS);
    else setLocal(blocks, cx, cz, hx + dx, y0 + y, hz, BLOCK_IDS.GLASS);
  }
  for (let layer = 0; layer <= 1; layer++) {
    for (let dx = -1 + layer; dx <= w - layer; dx++) {
      for (let dz = -1 + layer; dz <= d - layer; dz++) {
        setLocal(blocks, cx, cz, hx + dx, y0 + 3 + layer, hz + dz, BLOCK_IDS.CLAY_TILE);
      }
    }
  }
  setLocal(blocks, cx, cz, hx + 1, y0, hz + 1, BLOCK_IDS.FURNACE); // forno de torrar
  setLocal(blocks, cx, cz, hx + 2, y0, hz + 1, BLOCK_IDS.GRILL);
  setLocal(blocks, cx, cz, hx + w - 2, y0, hz + 1, BLOCK_IDS.CHEST); // baú da farinha
  setLocal(blocks, cx, cz, hx + w - 2, y0, hz + d - 2, BLOCK_IDS.MESA_CONSTRUCAO);
  setLocal(blocks, cx, cz, hx + 3, y0 + 2, hz + 2, BLOCK_IDS.LANTERN);
  // roça de mandioca do lado (agro)
  for (let dx = 0; dx < 4; dx++) for (let dz = 0; dz < 3; dz++) {
    setLocal(blocks, cx, cz, hx - 5 + dx, y0 - 1, hz + dz, BLOCK_IDS.TERRA_ARADA);
    setLocal(blocks, cx, cz, hx - 5 + dx, y0, hz + dz, BLOCK_IDS.CROP_MANDIOCA);
  }
}

function stampMuralhaVila(blocks: Uint16Array, cx: number, cz: number) {
  const startX = cx * CHUNK_SIZE;
  const startZ = cz * CHUNK_SIZE;
  const { xMin, xMax, zMin, zMax } = VILA_PROTEGIDA;
  if (startX + CHUNK_SIZE < xMin || startX > xMax || startZ + CHUNK_SIZE < zMin || startZ > zMax) return;
  for (const b of blocosMuralhaVila()) {
    setLocal(blocks, cx, cz, b.x, b.y, b.z, b.bloco as BlockId);
  }
}

// Cemitério subterrâneo: sala escavada DEBAIXO da superfície (y 4..8), nunca na terra.
// Retângulo x -54..-42, z -54..-42, com poço de entrada 2x2 em (-48,-54).
function stampCemiterioSubterraneo(blocks: Uint16Array, cx: number, cz: number) {
  const startX = cx * CHUNK_SIZE;
  const startZ = cz * CHUNK_SIZE;
  // Só trabalha nos chunks que tocam o retângulo do cemitério
  if (startX + CHUNK_SIZE < -54 || startX > -42 || startZ + CHUNK_SIZE < -54 || startZ > -42) return;
  // Sala subterrânea: ar em y 4..8, piso de STONE em y 3
  for (let wx = -54; wx <= -42; wx++) {
    for (let wz = -54; wz <= -42; wz++) {
      setLocal(blocks, cx, cz, wx, 3, wz, BLOCK_IDS.STONE);
      for (let y = 4; y <= 8; y++) {
        setLocal(blocks, cx, cz, wx, y, wz, BLOCK_IDS.AIR);
      }
    }
  }
  // Lápides de STONE (1x2) em fileiras, sem cobrir o túmulo central (-48,-48)
  for (const gz of [-52, -49, -46]) {
    for (const gx of [-52, -49, -46, -44]) {
      setLocal(blocks, cx, cz, gx, 4, gz, BLOCK_IDS.STONE);
      setLocal(blocks, cx, cz, gx, 5, gz, BLOCK_IDS.STONE);
    }
  }
  // Túmulo central de GOLD_EMERALD
  setLocal(blocks, cx, cz, -48, 4, -48, BLOCK_IDS.GOLD_EMERALD);
  setLocal(blocks, cx, cz, -47, 4, -48, BLOCK_IDS.GOLD_EMERALD);
  // 2 lanternas nas paredes da sala
  setLocal(blocks, cx, cz, -53, 6, -48, BLOCK_IDS.LANTERN);
  setLocal(blocks, cx, cz, -43, 6, -48, BLOCK_IDS.LANTERN);
  // Poço de entrada 2x2 em (-48,-54): do topo do terreno até y 8, com degraus de STONE
  const topY = getTerrainHeight(-48, -54);
  for (let wx = -48; wx <= -47; wx++) {
    for (let wz = -54; wz <= -53; wz++) {
      for (let y = 4; y <= topY; y++) {
        setLocal(blocks, cx, cz, wx, y, wz, BLOCK_IDS.AIR);
      }
    }
  }
  let step = 0;
  for (let y = 9; y < topY; y += 2) {
    const sx = step % 2 === 0 ? -48 : -47;
    const sz = step % 2 === 0 ? -54 : -53;
    setLocal(blocks, cx, cz, sx, y, sz, BLOCK_IDS.STONE);
    step++;
  }
}

// Plantação ao sul da vila (x -24..24, z 24..42), com o chão nivelado
// em y = 18 (mesma altura da praça) para os canteiros ficarem retos e
// bem visíveis: CROP_MILHO (id 38) com 2 blocos de altura e CROP_MANDIOCA
// (id 39) com 1 bloco, alternados por fileira, com canais de WATER a cada
// 4 fileiras, cerca de madeira na borda e um caminho de terra ligando a
// praça (z 18) até a plantação (z 24).
function stampPlantacao(blocks: Uint16Array, cx: number, cz: number) {
  const CROP_MILHO = 38 as BlockId;
  // Todas as comidas plantáveis, uma por fileira: milho, mandioca,
  // trigo, cenoura, batata, abóbora, melancia, feijão, arroz e tomate.
  const TODAS_PLANTACOES = [
    BLOCK_IDS.CROP_MILHO, BLOCK_IDS.CROP_MANDIOCA, BLOCK_IDS.CROP_TRIGO,
    BLOCK_IDS.CROP_CENOURA, BLOCK_IDS.CROP_BATATA, BLOCK_IDS.CROP_ABOBORA,
    BLOCK_IDS.CROP_MELANCIA, BLOCK_IDS.CROP_FEIJAO, BLOCK_IDS.CROP_ARROZ,
    BLOCK_IDS.CROP_TOMATE,
  ] as BlockId[];
  const startX = cx * CHUNK_SIZE;
  const startZ = cz * CHUNK_SIZE;
  const H = BASE_GROUND_Y; // 18 — chão nivelado da plantação

  // Caminho de terra da praça até a plantação (x -2..2, z 18..23).
  if (startX + CHUNK_SIZE >= -2 && startX <= 2 && startZ + CHUNK_SIZE >= 18 && startZ <= 23) {
    for (let wz = 18; wz <= 23; wz++) {
      for (let wx = -2; wx <= 2; wx++) {
        setLocal(blocks, cx, cz, wx, H, wz, BLOCK_IDS.DIRT);
        setLocal(blocks, cx, cz, wx, H + 1, wz, BLOCK_IDS.AIR);
      }
    }
  }

  if (startX + CHUNK_SIZE < -24 || startX > 24 || startZ + CHUNK_SIZE < 24 || startZ > 42) return;
  for (let wz = 24; wz <= 42; wz++) {
    const row = wz - 24;
    const isWaterRow = row % 4 === 3;
    const crop = TODAS_PLANTACOES[row % TODAS_PLANTACOES.length];
    const isBorderRow = wz === 24 || wz === 42;
    for (let wx = -24; wx <= 24; wx++) {
      const isBorderCol = wx === -24 || wx === 24;
      const h = getTerrainHeight(wx, wz);
      // Nivela o terreno: levanta o chão onde é baixo e corta onde é alto.
      if (h < H) {
        for (let y = h + 1; y <= H; y++) setLocal(blocks, cx, cz, wx, y, wz, BLOCK_IDS.DIRT);
      } else if (h > H) {
        for (let y = H + 1; y <= h + 2; y++) setLocal(blocks, cx, cz, wx, y, wz, BLOCK_IDS.AIR);
      }
      // Cerca de tábuas na borda do campo (1 bloco de altura).
      if (isBorderRow || isBorderCol) {
        // Borda de troncos como nas fazendas das vilas do Minecraft,
        // com cerca de verdade por cima e portão na entrada do caminho.
        setLocal(blocks, cx, cz, wx, H, wz, BLOCK_IDS.LOG_PAU_BRASIL);
        const ehPortao = (wz === 24 && wx === 2) || (wx === 28 && wz === -10);
        setLocal(blocks, cx, cz, wx, H + 1, wz, ehPortao ? BLOCK_IDS.PORTAO : BLOCK_IDS.CERCA);
        setLocal(blocks, cx, cz, wx, H + 2, wz, BLOCK_IDS.AIR);
        continue;
      }
      if (isWaterRow) {
        setLocal(blocks, cx, cz, wx, H, wz, BLOCK_IDS.WATER);
        setLocal(blocks, cx, cz, wx, H + 1, wz, BLOCK_IDS.AIR);
        setLocal(blocks, cx, cz, wx, H + 2, wz, BLOCK_IDS.AIR);
      } else {
        setLocal(blocks, cx, cz, wx, H, wz, BLOCK_IDS.TERRA_ARADA);
        setLocal(blocks, cx, cz, wx, H + 1, wz, crop);
        // Milho com 2 blocos de altura, para aparecer de longe.
        setLocal(blocks, cx, cz, wx, H + 2, wz, crop === CROP_MILHO ? crop : BLOCK_IDS.AIR);
      }
    }
  }

  // Segunda plantação, a leste da vila (x 28..52, z -20..-2), mesmo
  // padrão da primeira: milho e mandioca, água a cada 4 fileiras, cerca
  // e caminho de terra ligando a vila (x 20..27, z -12..-8).
  if (startX + CHUNK_SIZE >= 20 && startX <= 27 && startZ + CHUNK_SIZE >= -12 && startZ <= -8) {
    for (let wz = -12; wz <= -8; wz++) {
      for (let wx = 20; wx <= 27; wx++) {
        setLocal(blocks, cx, cz, wx, H, wz, BLOCK_IDS.DIRT);
        setLocal(blocks, cx, cz, wx, H + 1, wz, BLOCK_IDS.AIR);
      }
    }
  }
  if (!(startX + CHUNK_SIZE < 28 || startX > 52 || startZ + CHUNK_SIZE < -20 || startZ > -2)) {
    for (let wz = -20; wz <= -2; wz++) {
      const row = wz + 20;
      const isWaterRow = row % 4 === 3;
      const crop = TODAS_PLANTACOES[row % TODAS_PLANTACOES.length];
      const isBorderRow = wz === -20 || wz === -2;
      for (let wx = 28; wx <= 52; wx++) {
        const isBorderCol = wx === 28 || wx === 52;
        const h = getTerrainHeight(wx, wz);
        if (h < H) {
          for (let y = h + 1; y <= H; y++) setLocal(blocks, cx, cz, wx, y, wz, BLOCK_IDS.DIRT);
        } else if (h > H) {
          for (let y = H + 1; y <= h + 2; y++) setLocal(blocks, cx, cz, wx, y, wz, BLOCK_IDS.AIR);
        }
        if (isBorderRow || isBorderCol) {
          // Borda de troncos estilo vila do Minecraft, cerca por cima.
          setLocal(blocks, cx, cz, wx, H, wz, BLOCK_IDS.LOG_PAU_BRASIL);
          // x=28 é a muralha da vila; o portão fica na borda norte.
          const ehPortao = wz === -20 && wx === 30;
          setLocal(blocks, cx, cz, wx, H + 1, wz, ehPortao ? BLOCK_IDS.PORTAO : BLOCK_IDS.CERCA);
          setLocal(blocks, cx, cz, wx, H + 2, wz, BLOCK_IDS.AIR);
          continue;
        }
        if (isWaterRow) {
          setLocal(blocks, cx, cz, wx, H, wz, BLOCK_IDS.WATER);
          setLocal(blocks, cx, cz, wx, H + 1, wz, BLOCK_IDS.AIR);
          setLocal(blocks, cx, cz, wx, H + 2, wz, BLOCK_IDS.AIR);
        } else {
          setLocal(blocks, cx, cz, wx, H, wz, BLOCK_IDS.TERRA_ARADA);
          setLocal(blocks, cx, cz, wx, H + 1, wz, crop);
          setLocal(blocks, cx, cz, wx, H + 2, wz, crop === CROP_MILHO ? crop : BLOCK_IDS.AIR);
        }
      }
    }
  }
}

// Farm da Vila Brasilis: cercado a oeste da plantação (x -40..-28,
// z 24..38), com cerca, portão na parede leste (virado para a
// plantação), cocho de água, lampião e caminho de terra até a
// plantação. Os animais da farm moram dentro (ver animais.ts).
function stampFarm(blocks: Uint16Array, cx: number, cz: number) {
  const startX = cx * CHUNK_SIZE;
  const startZ = cz * CHUNK_SIZE;
  const H = BASE_GROUND_Y;
  // Caminho de terra da farm até a plantação (x -27..-25, z 30..32).
  if (startX + CHUNK_SIZE >= -27 && startX <= -25 && startZ + CHUNK_SIZE >= 30 && startZ <= 32) {
    for (let wz = 30; wz <= 32; wz++) {
      for (let wx = -27; wx <= -25; wx++) {
        setLocal(blocks, cx, cz, wx, H, wz, BLOCK_IDS.DIRT);
        setLocal(blocks, cx, cz, wx, H + 1, wz, BLOCK_IDS.AIR);
        setLocal(blocks, cx, cz, wx, H + 2, wz, BLOCK_IDS.AIR);
      }
    }
  }
  if (startX + CHUNK_SIZE < -40 || startX > -28 || startZ + CHUNK_SIZE < 24 || startZ > 38) return;
  for (let wz = 24; wz <= 38; wz++) {
    for (let wx = -40; wx <= -28; wx++) {
      const h = getTerrainHeight(wx, wz);
      if (h < H) {
        for (let y = h + 1; y <= H; y++) setLocal(blocks, cx, cz, wx, y, wz, BLOCK_IDS.DIRT);
      } else if (h > H) {
        for (let y = H + 1; y <= h + 2; y++) setLocal(blocks, cx, cz, wx, y, wz, BLOCK_IDS.AIR);
      }
      const borda = wx === -40 || wx === -28 || wz === 24 || wz === 38;
      setLocal(blocks, cx, cz, wx, H, wz, BLOCK_IDS.GRASS);
      setLocal(blocks, cx, cz, wx, H + 2, wz, BLOCK_IDS.AIR);
      if (borda) {
        // Portão na parede leste, no caminho para a plantação.
        const ehPortao = wx === -28 && wz === 31;
        setLocal(blocks, cx, cz, wx, H + 1, wz, ehPortao ? BLOCK_IDS.PORTAO : BLOCK_IDS.CERCA);
      } else if (wx >= -39 && wx <= -37 && wz >= 25 && wz <= 26) {
        // Cocho de água no canto do cercado.
        setLocal(blocks, cx, cz, wx, H, wz, BLOCK_IDS.WATER);
        setLocal(blocks, cx, cz, wx, H + 1, wz, BLOCK_IDS.AIR);
      } else if (wx === -29 && wz === 37) {
        setLocal(blocks, cx, cz, wx, H + 1, wz, BLOCK_IDS.LANTERN);
      } else {
        setLocal(blocks, cx, cz, wx, H + 1, wz, BLOCK_IDS.AIR);
      }
    }
  }
}


// O bloco natural gerado em (wx,y,wz) é sólido? Réplica determinística
// da base + escavação da caverna + fundo de pedra, para a limpeza de
// blocos bugados enxergar o vizinho do chunk ao lado sem gerar o chunk
// vizinho (antes a borda do chunk ficava sem limpeza e com remendo).

/** Poça de lava da caverna igual Minecraft (pedido do Gilberto,
 *  2026-12-13: "Troca esse mar de lava por pedras pra caminhar na
 *  caverna" + "faz uma poça de lava igual do Minecraft"): poça
 *  pequena de raio limitado (mediana ~12 blocos, maior ~25),
 *  embutida no chão de pedra — dá pra contornar andando e a lava
 *  não escorre porque a borda é pedra no mesmo nível. Uma poça na
 *  maioria das células de 18x18, determinística por coordenada do
 *  mundo (sem costura entre chunks). */
function pocaLavaCavernaEm(wx: number, wz: number): boolean {
  const CEL = 18;
  const celX0 = Math.floor(wx / CEL);
  const celZ0 = Math.floor(wz / CEL);
  for (let celX = celX0 - 1; celX <= celX0 + 1; celX++) {
    for (let celZ = celZ0 - 1; celZ <= celZ0 + 1; celZ++) {
      if (hash2D(celX * 7 + 401, celZ * 7 + 197) > 0.75) continue;
      const cx = celX * CEL + 4 + hash2D(celX * 13 + 71, celZ * 13 + 37) * (CEL - 8);
      const cz = celZ * CEL + 4 + hash2D(celX * 17 + 19, celZ * 17 + 83) * (CEL - 8);
      const raio = 1.4 + hash2D(celX * 23 + 53, celZ * 23 + 29) * 1.2; // 1.4..2.6
      const d = Math.hypot(wx + 0.5 - cx, wz + 0.5 - cz);
      if (d < raio + (hash2D(wx * 3 + 9, wz * 3 + 4) - 0.5) * 1.1) return true;
    }
  }
  return false;
}

// ---- Sertao/deserto/cana (pedido do Gilberto) ----

/** Mandacaru alto com bracos em L, igual o do sertao de verdade. */
function stampMandacaru(blocks: Uint16Array, cx: number, cz: number, tx: number, baseY: number, tz: number) {
  const altura = 3 + Math.floor(hash2D(tx * 3 + 1, tz * 5 + 2) * 3); // 3..5
  for (let i = 1; i <= altura; i++) {
    setLocal(blocks, cx, cz, tx, baseY + i, tz, BLOCK_IDS.MANDACARU);
  }
  // 1 ou 2 bracos: sai para o lado no meio e sobe.
  const bracos = hash2D(tx + 11, tz + 7) > 0.45 ? 2 : 1;
  const dirs: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (let b = 0; b < bracos; b++) {
    const [dx, dz] = dirs[Math.floor(hash2D(tx + b * 7, tz + b * 13) * 4) % 4];
    const saiY = baseY + 2 + b;
    if (saiY >= baseY + altura) continue;
    setLocal(blocks, cx, cz, tx + dx, saiY, tz + dz, BLOCK_IDS.MANDACARU, false);
    const sobe = 1 + Math.floor(hash2D(tx + dx, tz + dz) * 2);
    for (let i = 1; i <= sobe; i++) {
      setLocal(blocks, cx, cz, tx + dx, saiY + i, tz + dz, BLOCK_IDS.MANDACARU, false);
    }
  }
}

/** Cacto do deserto: coluna de 1 a 3, as vezes com bracinho. */
function stampCactoDeserto(blocks: Uint16Array, cx: number, cz: number, tx: number, baseY: number, tz: number) {
  const altura = 1 + Math.floor(hash2D(tx * 7 + 3, tz * 3 + 5) * 3); // 1..3
  for (let i = 1; i <= altura; i++) {
    setLocal(blocks, cx, cz, tx, baseY + i, tz, BLOCK_IDS.CACTO);
  }
  if (altura >= 3 && hash2D(tx + 5, tz + 9) > 0.5) {
    const dx = hash2D(tx, tz + 1) > 0.5 ? 1 : -1;
    setLocal(blocks, cx, cz, tx + dx, baseY + 2, tz, BLOCK_IDS.CACTO, false);
    setLocal(blocks, cx, cz, tx + dx, baseY + 3, tz, BLOCK_IDS.CACTO, false);
  }
}

/** Casinha de taipa do sertao: parede de barro, telha de barro,
 *  cerca torta em volta e mandacaru do lado. */
function stampCasinhaTaipa(blocks: Uint16Array, cx: number, cz: number, hx: number, hz: number) {
  const baseY = getTerrainHeight(hx + 2, hz + 2) + 1;
  const w = 5;
  const d = 4;
  const h = 3;
  // Terreiro de terra rachada em volta da casa.
  for (let dx = -2; dx <= w + 1; dx++) {
    for (let dz = -2; dz <= d + 1; dz++) {
      setLocal(blocks, cx, cz, hx + dx, baseY - 1, hz + dz, BLOCK_IDS.TERRA_RACHADA);
      for (let y = 0; y < h + 4; y++) {
        if (dx >= 0 && dx < w && dz >= 0 && dz < d) continue;
        setLocal(blocks, cx, cz, hx + dx, baseY + y, hz + dz, BLOCK_IDS.AIR);
      }
    }
  }
  for (let y = 0; y < h; y++) {
    for (let dx = 0; dx < w; dx++) {
      for (let dz = 0; dz < d; dz++) {
        const borda = dx === 0 || dx === w - 1 || dz === 0 || dz === d - 1;
        if (!borda) {
          setLocal(blocks, cx, cz, hx + dx, baseY + y, hz + dz, BLOCK_IDS.AIR);
          continue;
        }
        if (dz === d - 1 && dx === 2 && y <= 1) {
          setLocal(blocks, cx, cz, hx + dx, baseY + y, hz + dz,
            y === 0 ? BLOCK_IDS.PORTA : BLOCK_IDS.PORTA_CIMA);
          continue;
        }
        if (y === 1 && dz === d - 1 && (dx === 0 || dx === w - 1)) {
          setLocal(blocks, cx, cz, hx + dx, baseY + y, hz + dz, BLOCK_IDS.GLASS);
          continue;
        }
        setLocal(blocks, cx, cz, hx + dx, baseY + y, hz + dz, BLOCK_IDS.PAREDE_TAIPA);
      }
    }
  }
  // Telhado de telha de barro com beiral, duas camadas.
  for (let dx = -1; dx <= w; dx++) {
    for (let dz = -1; dz <= d; dz++) {
      setLocal(blocks, cx, cz, hx + dx, baseY + h, hz + dz, BLOCK_IDS.CLAY_TILE);
    }
  }
  for (let dx = 0; dx < w; dx++) {
    for (let dz = 0; dz < d; dz++) {
      setLocal(blocks, cx, cz, hx + dx, baseY + h + 1, hz + dz, BLOCK_IDS.CLAY_TILE);
    }
  }
  setLocal(blocks, cx, cz, hx + 2, baseY + h - 1, hz + 1, BLOCK_IDS.LANTERN);
  setLocal(blocks, cx, cz, hx + 1, baseY, hz + 1, BLOCK_IDS.CHEST);
  // Cerca torta: mourões com falhas, do jeito do sertao.
  for (let dx = -2; dx <= w + 1; dx++) {
    for (const dz of [-2, d + 1]) {
      if (dz === d + 1 && dx === 2) continue; // portaozinho aberto
      if (hash2D(hx + dx * 3, hz + dz * 7) < 0.18) continue; // falha na cerca
      setLocal(blocks, cx, cz, hx + dx, baseY, hz + dz, BLOCK_IDS.CERCA, false);
    }
  }
  stampMandacaru(blocks, cx, cz, hx + w + 1, baseY - 1, hz + 1);
  setLocal(blocks, cx, cz, hx - 2, baseY, hz + d, BLOCK_IDS.XIQUE_XIQUE, false);
}

function solidoNaturalGerado(wx: number, y: number, wz: number): boolean {
  if (y <= WORLD_Y_MIN) return true;
  const h = getTerrainHeight(wx, wz);
  if (y > h) return false;
  if (y === h) return true;
  const biome = getBiomeAt(wx, wz);
  // Fundo da caverna caminhável: y 1..2 é chão de pedra firme
  // (antes era mar de lava; o Gilberto mandou trocar por pedras
  // pra caminhar, com poça pequena de lava embutida no chão).
  if (y <= 2 && h >= 15 && !isProtectedFromCaves(wx, wz) &&
      !(wx >= -56 && wx <= -40 && wz >= -56 && wz <= -40) &&
      !(wx >= -66 && wx <= -34 && wz >= 42 && wz <= 62) &&
      fbm2D(wx * 0.014 + 321.7, wz * 0.014 - 87.3, 2) > 0.47) {
    return !(y === 2 && pocaLavaCavernaEm(wx, wz));
  }
  // Só pedra/terra é escavada; areia e basalto ficam.
  let escavavel = true;
  if (y >= h - 3) {
    const steep = Math.max(Math.abs(h - getTerrainHeight(wx + 1, wz)), Math.abs(h - getTerrainHeight(wx, wz + 1))) >= 2;
    if (biome === 'vulcao' && hash2D(wx * 3 + 1, wz * 3 + 2) > 0.45) escavavel = false;
    else if (biome === 'praia' && h < 37 && !steep) escavavel = false;
  }
  if (!escavavel) return true;
  const protectedZone = isProtectedFromCaves(wx, wz);
  const canCarveDepth = protectedZone
    ? (y >= 2 && y <= 11) || y <= -10
    : y >= WORLD_Y_MIN + 1 && y <= h - 1;
  const avoidOceanFlood = biome === 'praia' && y > 9 && y >= h - 4;
  if (canCarveDepth && !avoidOceanFlood) {
    const c1 = Math.abs(fbm3D(wx * 0.058, y * 0.088, wz * 0.058) - 0.5);
    const c2 = Math.abs(fbm3D(wx * 0.042 + 71.3, y * 0.072 - 19.1, wz * 0.042 + 12.7) - 0.5);
    const deepThreshold = y <= -44 ? 0.024 : y <= -28 ? 0.016 : y <= -12 ? 0.008 : y <= 6 ? 0.004 : y <= 12 ? 0.003 : 0.002;
    const c2Limite = y <= -28 ? 0.1 : y <= -12 ? 0.08 : 0.06;
    const carveSurface = !protectedZone && y >= h - 2 && Math.abs(wx) > 34 && Math.abs(wz) > 34
      && hash2D(wx * 5 + 31, wz * 5 + 17) > 0.8;
    const deepChamber = y >= -62 && y <= -30 && c1 < 0.05 && c2 < 0.12;
    const queijo = y >= -58 && y <= -30 &&
      fbm3D(wx * 0.016 + 41.7, y * 0.036 - 8.3, wz * 0.016 - 23.9) > 0.74 && c1 < 0.08;
    // Tunel "macarrao" (noodle) igual Minecraft: bem fininho e
    // torto, ligando espaguete/queijo; so na metade funda.
    const macarrao = y <= -28 && y >= WORLD_Y_MIN + 2 &&
      Math.abs(fbm3D(wx * 0.11 + 133.7, y * 0.13 - 41.2, wz * 0.11 + 87.9) - 0.5) < 0.026 && c2 < 0.2;
    const shaft = y >= 9 && y <= 18 && hash2D(wx * 3 + 11, wz * 3 + 7) > 0.997;
    const shaftFundo = y >= -60 && y <= 5 && !protectedZone &&
      hash2D(wx * 3 + 41, wz * 3 + 23) > 0.994;
    if ((c1 < deepThreshold && c2 < c2Limite) || deepChamber || queijo || macarrao || shaft || shaftFundo || (carveSurface && c1 < 0.02 && c2 < 0.04)) {
      return false;
    }
  }
  // Salao aberto so bem fundo (y -58..-56): no raso cavar e pedra.
  if ((y === -58 || y === -57 || y === -56) && h >= 15 && !protectedZone &&
      !(wx >= -56 && wx <= -40 && wz >= -56 && wz <= -40) &&
      !(wx >= -66 && wx <= -34 && wz >= 42 && wz <= 62)) {
    const mar = fbm2D(wx * 0.014 + 321.7, wz * 0.014 - 87.3, 2);
    if (mar > 0.58) return false;
  }
  return true;
}

// Veios de minério ESPALHADOS igual ao Minecraft (pedido do Gilberto:
// "não deixa os minérios tudo juntos, espalha eles na caverna").
// Antes um ruído só, com faixas aninhadas, fazia um aglomerado gigante
// com carvão+ferro+ouro+diamante colados (medido: aglomerado de 2.488
// blocos misturados). Agora o subsolo é dividido em células de
// 8x5x8 blocos e cada célula tem NO MÁXIMO um veio pequeno, com o
// centro longe das bordas da célula: veio vizinho fica a vários
// blocos de distância e tipos diferentes nunca encostam. O tipo sai
// da faixa de profundidade do centro: raros só bem fundo, ouro e
// esmeralda fundo, ferro e carvão mais acima.
const VEIO_CELULA_XZ = 12; // veios separados e espalhados (18/12)
const VEIO_CELULA_Y = 5; // faixas y 2..6, 7..11, 12..16

export function veioMinerioEm(wx: number, y: number, wz: number, biome: BiomeId): BlockId {
  if (y < WORLD_Y_MIN + 2 || y > 16) return BLOCK_IDS.STONE;
  // Faixas de 5 em 5 descendo: 2 raso, 1 meio, 0 fundo e negativas
  // na parte funda nova (Y -22..1) — minerio bom mora bem fundo.
  const faixaBruta = Math.floor((y - 2) / VEIO_CELULA_Y);
  // Grade deslocada por faixa: veio do fundo não fica empilhado
  // colado no veio da faixa de cima, na mesma coluna.
  const deslocX = faixaBruta * 4;
  const deslocZ = faixaBruta * 5;
  const celX = Math.floor((wx + deslocX) / VEIO_CELULA_XZ);
  const celZ = Math.floor((wz + deslocZ) / VEIO_CELULA_XZ);
  // Presença do veio nesta célula (nem toda célula tem veio):
  // raso tem menos veio, fundo tem mais, igual ao Minecraft.
  const presenca = faixaBruta >= 2 ? 0.38 : faixaBruta === 1 ? 0.45 : 0.52; // raro igual Minecraft (18/12)
  if (hash3D(celX * 3 + 101, faixaBruta * 7 + 13, celZ * 3 + 57) > presenca) return BLOCK_IDS.STONE;
  // Centro do veio, sempre a 2..5 dentro da célula (longe da borda).
  const centroX = celX * VEIO_CELULA_XZ - deslocX + 2 + Math.floor(hash3D(celX * 5 + 7, faixaBruta * 11 + 3, celZ * 5 + 29) * 4);
  const centroZ = celZ * VEIO_CELULA_XZ - deslocZ + 2 + Math.floor(hash3D(celX * 5 + 43, faixaBruta * 11 + 19, celZ * 5 + 71) * 4);
  const centroY = 2 + faixaBruta * VEIO_CELULA_Y + 1 + Math.floor(hash3D(celX * 7 + 83, faixaBruta * 13 + 31, celZ * 7 + 97) * 3);
  const dx = wx - centroX;
  const dy = y - centroY;
  const dz = wz - centroZ;
  if (Math.abs(dx) > 2 || Math.abs(dy) > 2 || Math.abs(dz) > 2) return BLOCK_IDS.STONE;
  // Profundidade de cada minério igual ao Minecraft (pesquisa
  // 14/12), adaptada ao mundo do Brasilcraft (superfície ~Y18,
  // rocha-mãe Y-24): distribuição TRIANGULAR — cada minério tem um
  // pico de profundidade e some longe dele. Carvão raso, ferro no
  // meio-raso, ouro fundo, ametista/quartzo (o "lápis" daqui) no
  // meio, diamante e Brasa Viva (a "redstone" daqui) bem no fundo.
  const triangulo = (pico: number, alcance: number) =>
    Math.max(0, 1 - Math.abs(centroY - pico) / alcance);
  const candidatos: { tipo: BlockId; raio: number; peso: number }[] = [
    { tipo: BLOCK_IDS.COAL_ORE, raio: 1.7, peso: 1.0 * triangulo(14, 18) },
    { tipo: BLOCK_IDS.IRON_ORE, raio: 1.55, peso: 0.75 * triangulo(8, 20) },
    { tipo: BLOCK_IDS.AGUA_MARINHA_ORE, raio: 1.18, peso: 0.12 * triangulo(10, 14) },
    { tipo: BLOCK_IDS.TURMALINA_ORE, raio: 1.18, peso: 0.14 * triangulo(-8, 18) },
    { tipo: BLOCK_IDS.QUARTZO_ROSA_ORE, raio: 1.18, peso: 0.16 * triangulo(-20, 20) },
    { tipo: BLOCK_IDS.AMETISTA_ORE, raio: 1.18, peso: 0.16 * triangulo(-20, 22) },
    { tipo: BLOCK_IDS.EMERALD_ORE, raio: 1.22, peso: 0.07 * triangulo(6, 16) },
    { tipo: BLOCK_IDS.GOLD_ORE, raio: 1.35, peso: 0.28 * triangulo(-30, 26) },
    { tipo: BLOCK_IDS.MINERIO_CAIPIRA_ORE, raio: 1.25, peso: 0.13 * triangulo(-16, 20) },
    { tipo: BLOCK_IDS.CITRINO_ORE, raio: 1.18, peso: 0.12 * triangulo(-38, 22) },
    { tipo: BLOCK_IDS.TOPAZ_ORE, raio: 1.18, peso: 0.14 * triangulo(-44, 22) },
    { tipo: BLOCK_IDS.OPALA_ORE, raio: 1.18, peso: 0.11 * triangulo(-50, 20) },
    { tipo: BLOCK_IDS.DIAMOND_ORE, raio: 1.15, peso: 0.07 * triangulo(-58, 22) },
    { tipo: BLOCK_IDS.BRASA_VIVA_ORE, raio: 1.2, peso: 0.06 * triangulo(-58, 20) },
    // Minério do Portal (28/12): cristal roxo das cavernas fundas,
    // a pessoa minera e pega o cristal pra abrir o portal.
    { tipo: BLOCK_IDS.MINERIO_PORTAL_ORE, raio: 1.25, peso: 0.17 * triangulo(-24, 26) },
  ];
  const totalPeso = candidatos.reduce((a, c) => a + c.peso, 0);
  if (totalPeso <= 0) return BLOCK_IDS.STONE;
  let sorteio = hash3D(celX * 11 + 131, faixaBruta * 17 + 37, celZ * 11 + 149) * totalPeso;
  let escolhido = candidatos[candidatos.length - 1];
  for (const c of candidatos) {
    sorteio -= c.peso;
    if (sorteio <= 0) { escolhido = c; break; }
  }
  let tipo = escolhido.tipo;
  let raio = escolhido.raio;
  // Esmeralda só na Amazônia e na Serra; fora daí o veio vira ferro.
  if (tipo === BLOCK_IDS.EMERALD_ORE && biome !== 'amazonia' && biome !== 'serra') {
    tipo = BLOCK_IDS.IRON_ORE;
    raio = 1.55;
  }
  // Forma do veio: bolinha pequena e irregular, centro sempre presente.
  const dist2 = dx * dx + dy * dy * 1.6 + dz * dz;
  if (dist2 > raio * raio) return BLOCK_IDS.STONE;
  if (dist2 > 1.44 && hash3D(wx * 17 + 7, y * 19 + 3, wz * 23 + 11) < 0.15) return BLOCK_IDS.STONE;
  return tipo;
}


// =====================================================================
// CAPITAL DO BRASIL — cidade grande com castelo (pedido do Gilberto,
// estilo da imagem: pedra clara, torres de telhado azul escuro,
// bandeiras do Brasil, muralha, fosso com ponte, salao real com
// trono e tapete vermelho, casas e plantacoes em volta).
// Fica ao norte, longe da vila/spawn: centro (0,-170).
// =====================================================================
export const CAPITAL = { x: 0, z: -170, xMin: -58, xMax: 58, zMin: -228, zMax: -112 } as const;

function stampCapital(blocks: Uint16Array, cx: number, cz: number) {
  const startX = cx * CHUNK_SIZE;
  const startZ = cz * CHUNK_SIZE;
  if (startX + CHUNK_SIZE < CAPITAL.xMin || startX > CAPITAL.xMax ||
      startZ + CHUNK_SIZE < CAPITAL.zMin || startZ > CAPITAL.zMax) return;
  const B = BLOCK_IDS;
  const Y = BASE_GROUND_Y; // chao da cidade (topo em y=18, pes em 19)
  const S = (x: number, y: number, z: number, id: number) => setLocal(blocks, cx, cz, x, y, z, id as never);

  // Chao da cidade: calcada nas ruas, grama no resto (limpa o terreno)
  for (let x = CAPITAL.xMin; x <= CAPITAL.xMax; x++) {
    for (let z = CAPITAL.zMin; z <= CAPITAL.zMax; z++) {
      const rua = Math.abs(x) <= 3 || z === -140 || z === -139 || z === -158 || z === -157;
      S(x, Y, z, rua ? B.CALCADA : B.GRASS);
      for (let y = Y + 1; y <= Y + 30; y++) S(x, y, z, B.AIR);
    }
  }

  // Muralha da cidade com ameias e portao sul
  for (let x = -52; x <= 52; x++) {
    for (const z of [-222, -118]) {
      if (z === -118 && Math.abs(x) <= 2) continue;
      for (let y = Y + 1; y <= Y + 4; y++) S(x, y, z, B.PEDRA_CLARA);
      if (x % 2 === 0) S(x, Y + 5, z, B.PEDRA_CLARA);
    }
  }
  for (let z = -222; z <= -118; z++) {
    for (const x of [-52, 52]) {
      for (let y = Y + 1; y <= Y + 4; y++) S(x, y, z, B.PEDRA_CLARA);
      if (z % 2 === 0) S(x, Y + 5, z, B.PEDRA_CLARA);
    }
  }
  // Torres da muralha nos cantos
  for (const [tx, tz] of [[-52, -222], [52, -222], [-52, -118], [52, -118]] as const) {
    for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) {
      if (Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;
      for (let y = Y + 1; y <= Y + 7; y++) S(tx + dx, y, tz + dz, B.PEDRA_CLARA);
    }
    for (let layer = 0; layer < 4; layer++) {
      const r = 3 - layer;
      for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) {
        if (Math.abs(dx) === r && Math.abs(dz) === r && layer > 0) continue;
        S(tx + dx, Y + 8 + layer, tz + dz, B.TELHA_AZUL);
      }
    }
    S(tx, Y + 12, tz, B.LANTERN);
  }

  // Casas dos cidadaos (ruas leste/oeste) + plantacoes
  const casas: [number, number, number][] = [
    [-44, -150, B.BRICK_BAIANO], [-34, -150, B.WOOD_PLANKS], [-24, -150, B.BRICK_BAIANO],
    [18, -150, B.WOOD_PLANKS], [28, -150, B.BRICK_BAIANO], [38, -150, B.WOOD_PLANKS],
    [-44, -134, B.WOOD_PLANKS], [-34, -134, B.BRICK_BAIANO], [-24, -134, B.WOOD_PLANKS],
    [18, -134, B.BRICK_BAIANO], [28, -134, B.WOOD_PLANKS], [38, -134, B.BRICK_BAIANO],
    [-44, -170, B.BRICK_BAIANO], [38, -170, B.WOOD_PLANKS],
    [-44, -190, B.WOOD_PLANKS], [38, -190, B.BRICK_BAIANO],
  ];
  for (const [hx, hz, parede] of casas) stampHouse(blocks, cx, cz, hx, hz, 7, 6, parede as never, Y + 1);
  for (const [px, pz] of [[-46, -128], [40, -128], [-46, -205], [40, -205]] as const) {
    for (let dx = 0; dx < 8; dx++) for (let dz = 0; dz < 5; dz++) {
      S(px + dx, Y, pz + dz, B.TERRA_ARADA);
      if (dz % 2 === 0) S(px + dx, Y + 1, pz + dz, dz === 0 ? B.CROP_MILHO : B.CROP_TRIGO);
    }
  }
  // Lampioes das ruas
  for (const [lx, lz] of [[-5, -124], [5, -124], [-5, -140], [5, -140], [-5, -156], [5, -156], [-20, -140], [20, -140], [-20, -158], [20, -158]] as const) {
    S(lx, Y + 1, lz, B.LOG_PAU_BRASIL); S(lx, Y + 2, lz, B.LOG_PAU_BRASIL); S(lx, Y + 3, lz, B.LANTERN);
  }
  stampTree(blocks, cx, cz, -32, Y, -146, 'ipe_yellow');
  stampTree(blocks, cx, cz, 32, Y, -146, 'ipe_purple');
  stampTree(blocks, cx, cz, -32, Y, -126, 'ipe_purple');
  stampTree(blocks, cx, cz, 32, Y, -126, 'ipe_yellow');

  // ---------- Fosso com agua + ponte levadica (fixa, de madeira) ----------
  for (let x = -26; x <= 26; x++) {
    for (let z = -176; z <= -172; z++) {
      if (Math.abs(x) <= 2) { S(x, Y, z, B.WOOD_PLANKS); continue; }
      S(x, Y, z, B.WATER); S(x, Y - 1, z, B.STONE);
    }
  }
  for (const bx of [-3, 3]) for (let z = -176; z <= -172; z++) S(bx, Y + 1, z, B.CERCA);
  // Tapete vermelho da ponte ate o salao
  for (let z = -171; z >= -196; z--) { S(-1, Y, z, B.TAPETE_VERMELHO); S(0, Y, z, B.TAPETE_VERMELHO); S(1, Y, z, B.TAPETE_VERMELHO); }

  // ---------- CASTELO ----------
  // Corpo principal x[-20,20], z[-208,-178], paredes ate Y+11
  for (let x = -20; x <= 20; x++) {
    for (let z = -208; z <= -178; z++) {
      const borda = x === -20 || x === 20 || z === -208 || z === -178;
      S(x, Y, z, B.PEDRA_CLARA);
      if (!borda) continue;
      const portao = z === -178 && Math.abs(x) <= 2;
      for (let y = Y + 1; y <= Y + 11; y++) {
        if (portao && y <= Y + 5) { S(x, y, z, B.AIR); continue; }
        const janela = (y === Y + 4 || y === Y + 8) && ((z === -178 || z === -208) ? x % 5 === 0 && Math.abs(x) > 3 : z % 5 === 0);
        S(x, y, z, janela ? B.GLASS : B.PEDRA_CLARA);
      }
      if (x % 2 === 0 && z % 2 === 0) S(x, Y + 12, z, B.PEDRA_CLARA);
    }
  }
  // Teto do corpo + torres dos cantos e torre central
  for (let x = -21; x <= 21; x++) for (let z = -209; z <= -177; z++) {
    if (Math.abs(x) <= 20 && z >= -208 && z <= -178) continue;
    S(x, Y + 12, z, B.PEDRA_CLARA);
  }
  const torre = (tx: number, tz: number, altura: number, raio: number) => {
    for (let dx = -raio; dx <= raio; dx++) for (let dz = -raio; dz <= raio; dz++) {
      if (Math.abs(dx) === raio && Math.abs(dz) === raio) continue;
      for (let y = Y + 1; y <= Y + altura; y++) {
        const janela = (Math.abs(dx) === raio || Math.abs(dz) === raio) && dx + dz === 0 && y % 5 === 0;
        S(tx + dx, y, tz + dz, janela ? B.LANTERN : B.PEDRA_CLARA);
      }
    }
    for (let layer = 0; layer <= raio + 2; layer++) {
      const r = Math.max(0, raio + 1 - layer);
      for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) {
        if (r > 0 && Math.abs(dx) === r && Math.abs(dz) === r) continue;
        S(tx + dx, Y + altura + 1 + layer, tz + dz, B.TELHA_AZUL);
      }
    }
    const topo = Y + altura + raio + 4;
    S(tx, topo, tz, B.LOG_PAU_BRASIL);
    S(tx + 1, topo, tz, B.BANDEIRA_BRASIL);
    S(tx + 2, topo, tz, B.BANDEIRA_BRASIL);
    S(tx + 1, topo - 1, tz, B.BANDEIRA_BRASIL);
  };
  torre(-20, -208, 16, 3); torre(20, -208, 16, 3);
  torre(-20, -178, 16, 3); torre(20, -178, 16, 3);
  torre(0, -208, 22, 4);
  torre(-11, -208, 13, 2); torre(11, -208, 13, 2);
  // Estandartes do Brasil na fachada + lampioes do portao
  for (const bx of [-12, -6, 6, 12]) {
    for (let y = Y + 6; y <= Y + 9; y++) S(bx, y, -177, B.BANDEIRA_BRASIL);
  }
  S(-4, Y + 1, -177, B.LOG_PAU_BRASIL); S(-4, Y + 2, -177, B.LANTERN);
  S(4, Y + 1, -177, B.LOG_PAU_BRASIL); S(4, Y + 2, -177, B.LANTERN);

  // Salao real: colunas, lampioes, trono e mesa
  for (const cxp of [-14, 14]) for (let z = -202; z <= -184; z += 6) {
    for (let y = Y + 1; y <= Y + 8; y++) S(cxp, y, z, B.PEDRA_CLARA);
    S(cxp, Y + 9, z, B.LANTERN);
  }
  for (let x = -18; x <= 18; x++) for (let z = -206; z <= -180; z++) S(x, Y + 12, z, B.WOOD_PLANKS);
  S(0, Y + 1, -204, B.TRONO_REI); S(0, Y + 2, -205, B.TRONO_REI); S(0, Y + 3, -205, B.BANDEIRA_BRASIL);
  S(-2, Y + 1, -204, B.LANTERN); S(2, Y + 1, -204, B.LANTERN);
  for (const [mx, mz] of [[-8, -196], [8, -196], [-8, -188], [8, -188]] as const) {
    S(mx, Y + 1, mz, B.MESA_CONSTRUCAO);
  }
  S(-17, Y + 1, -205, B.CHEST); S(17, Y + 1, -205, B.CHEST);
  S(-17, Y + 1, -181, B.BED); S(17, Y + 1, -181, B.BED);
  for (let z = -171; z >= -203; z--) { S(-1, Y, z, B.TAPETE_VERMELHO); S(0, Y, z, B.TAPETE_VERMELHO); S(1, Y, z, B.TAPETE_VERMELHO); }
}

export function generateChunkVoxels(cx: number, cz: number): Uint16Array {
  const gen = generateChunkVoxelsSteps(cx, cz);
  let passo = gen.next();
  while (!passo.done) passo = gen.next();
  return passo.value;
}

/**
 * Gerador de chunk em fatias (anti-congelamento): mesmo resultado de
 * generateChunkVoxels, mas pausando entre colunas/secoes para caber
 * no orcamento de cada frame. Gerar um chunk inteiro de uma vez
 * levava dezenas de ms e congelava a tela andando pelo mundo.
 */
export interface ChunkGenBuilder {
  step: (maxMs: number) => boolean;
  result: Uint16Array | null;
}

export function createChunkGenBuilder(cx: number, cz: number, dim: DimensionId): ChunkGenBuilder {
  const gen = generateDimensionChunkSteps(cx, cz, dim);
  const builder: ChunkGenBuilder = {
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

function* generateChunkVoxelsSteps(cx: number, cz: number): Generator<void, Uint16Array, void> {
  const blocks = new Uint16Array(CHUNK_SIZE * CHUNK_HEIGHT * CHUNK_SIZE);
  const startX = cx * CHUNK_SIZE;
  const startZ = cz * CHUNK_SIZE;

  yield; // fatia anti-congelamento
  // 1. Base terrain, tall mountains, deep 3D caves & underground minerals
  for (let lx = 0; lx < CHUNK_SIZE; lx++) {
    yield; // fatia anti-congelamento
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

      for (let y = WORLD_Y_MIN; y < WORLD_HEIGHT; y++) {
        let block: BlockId = BLOCK_IDS.AIR;
        if (y === WORLD_Y_MIN) {
          // Rocha-mãe (bedrock) no fundo novo do mundo (Y -24),
          // inquebrável. Antes ela ficava em Y 0.
          block = BLOCK_IDS.ROCHA_MAE;
        } else if (y <= 0 && h <= WATER_LEVEL && y >= h - 2 && biome !== 'pantanal' && biome !== 'vulcao') {
          // Fundo fundo do mar: areia por cima mesmo abaixo do Y 0.
          block = BLOCK_IDS.SAND;
        } else if (y <= 0) {
          // Parte funda nova (Y -23..0): pedra NORMAL (Gilberto 18/12: pedras no lugar das
          // pedras profundas das cavernas). Y 0, que era a
          // rocha-mãe antiga, vira pedra escavável ligando
          // a caverna de cima com a parte funda.
          block = BLOCK_IDS.STONE;
        } else if (y < h - 3) {
          // Mais terra no mundo: a camada de terra desce até 8 blocos
          // abaixo da superfície (antes eram só 3) — o Brasil tem terra de sobra.
          block = biome === 'deserto' && y >= h - 8
            ? BLOCK_IDS.ARENITO
            : y >= h - 8 && biome !== 'praia' && biome !== 'vulcao'
              ? (biome === 'sertao' || biome === 'caatinga') && hash2D(wx + y, wz) > 0.45
                ? BLOCK_IDS.TERRA_VERMELHA
                : BLOCK_IDS.DIRT
              : BLOCK_IDS.STONE;
        } else if (y < h) {
          if (biome === 'vulcao') {
            block = hash2D(wx * 3 + 1, wz * 3 + 2) > 0.45 ? BLOCK_IDS.BASALT : BLOCK_IDS.STONE;
          } else if (h >= 37 || steepCliff) {
            block = biome === 'deserto' ? BLOCK_IDS.ARENITO : BLOCK_IDS.STONE;
          } else if (biome === 'polo-norte') {
            block = y >= h - 8 ? BLOCK_IDS.SNOW_PEAK : BLOCK_IDS.DIRT;
          } else if (biome === 'deserto') {
            // Areia fofa por cima, arenito prensado embaixo.
            block = y >= h - 2 ? BLOCK_IDS.SAND : BLOCK_IDS.ARENITO;
          } else if (h <= WATER_LEVEL && biome !== 'pantanal' && biome !== 'pantanal-brasileiro') {
            // Mar vivo: areia debaixo d'agua (fundo do mar/rio/lago),
            // nao terra/pedra feia onde e praia/mar.
            block = BLOCK_IDS.SAND;
          } else {
            block = biome === 'praia' ? BLOCK_IDS.SAND
              : (biome === 'sertao' || biome === 'caatinga') && hash2D(wx, wz + y) > 0.4
                ? BLOCK_IDS.TERRA_VERMELHA
                : BLOCK_IDS.DIRT;
          }
        } else if (y === h) {
          if (biome === 'vulcao') {
            block = BLOCK_IDS.BASALT;
          } else if (h >= 41) {
            block = BLOCK_IDS.SNOW_PEAK;
          } else if (h >= 35 && steepCliff) {
            block = BLOCK_IDS.STONE;
          } else if (h <= WATER_LEVEL + 1 && biome === 'praia') {
            block = BLOCK_IDS.SAND;
          } else if (biome === 'praia') {
            block = xIslandGrass(wx, wz, h) ? BLOCK_IDS.GRASS : BLOCK_IDS.SAND;
          } else if (h <= WATER_LEVEL && biome !== 'pantanal' && biome !== 'pantanal-brasileiro') {
            // Fundo de areia debaixo d'agua em todo mar/rio/lago
            // (mundo infinito: vale nas terras longe tambem).
            block = BLOCK_IDS.SAND;
          } else if ((biome === 'pantanal' || biome === 'pantanal-brasileiro') && h < WATER_LEVEL) {
            block = hash2D(wx * 3, wz * 3) > 0.45 ? BLOCK_IDS.SAND : BLOCK_IDS.DIRT;
          } else if (biome === 'deserto') {
            // Duna de areia; afloramento de arenito de vez em quando
            // e verde so na beira do oasis.
            const oasisDist = Math.hypot(wx + 238, wz + 24);
            if (oasisDist < 11 && h <= WATER_LEVEL + 2) {
              // Deserto sem arvore e sem grama (pedido do Gilberto):
              // oasis e agua + areia + cana na beira, nada de verde.
              block = BLOCK_IDS.SAND;
            } else {
              block = hash2D(wx * 3, wz * 3) > 0.93 ? BLOCK_IDS.ARENITO : BLOCK_IDS.SAND;
            }
          } else if (biome === 'sertao' || biome === 'caatinga') {
            // Chao do sertao: terra rachada, terra vermelha e areia
            // em manchas; verde so encostado no acude.
            const acudeDist = Math.hypot(wx + 106, wz - 22);
            if (biome === 'sertao' && acudeDist < 10.5 && h <= WATER_LEVEL + 2) {
              block = acudeDist < 8 ? BLOCK_IDS.SAND : BLOCK_IDS.GRASS;
            } else {
              const mancha = fbm2D(wx * 0.045 + 77.7, wz * 0.045 - 33.3, 2);
              const r = hash2D(wx, wz);
              block = mancha > 0.62 ? BLOCK_IDS.SAND
                : mancha < 0.38 ? BLOCK_IDS.TERRA_RACHADA
                : r > 0.55 ? BLOCK_IDS.TERRA_VERMELHA
                : BLOCK_IDS.TERRA_RACHADA;
            }
          } else if (biome === 'cerrado') {
            // Cerrado real: terra vermelha entre o capim, manchas secas
            const mancha = fbm2D(wx * 0.05 + 31.1, wz * 0.05 - 17.7, 2);
            block = mancha > 0.66 ? BLOCK_IDS.TERRA_VERMELHA
              : mancha < 0.34 ? BLOCK_IDS.DIRT : BLOCK_IDS.GRASS;
          } else if (biome === 'pantanal' || biome === 'pantanal-brasileiro') {
            // Pantanal: solo umido, lama e terra molhada na beira
            block = h <= WATER_LEVEL + 2
              ? (hash2D(wx * 3, wz * 3) > 0.4 ? BLOCK_IDS.DIRT : BLOCK_IDS.GRASS)
              : BLOCK_IDS.GRASS;
          } else if (biome === 'amazonia' || biome === 'mata-atlantica') {
            // Chao da mata: serapilheira (terra) em manchas sob as copas
            const mancha = fbm2D(wx * 0.06 - 9.3, wz * 0.06 + 23.9, 2);
            block = mancha > 0.7 ? BLOCK_IDS.DIRT : BLOCK_IDS.GRASS;
          } else if (biome === 'pampa') {
            // Pampa: campo limpo com manchinhas de terra nas coxilhas
            block = hash2D(wx * 5, wz * 5) > 0.96 ? BLOCK_IDS.DIRT : BLOCK_IDS.GRASS;
          } else if (biome === 'serra') {
            // Serra: pedra exposta e neve descendo um pouco mais
            block = h >= 38 ? BLOCK_IDS.SNOW_PEAK
              : steepCliff || hash2D(wx * 3, wz * 3) > 0.9 ? BLOCK_IDS.STONE
              : BLOCK_IDS.GRASS;
          } else if (biome === 'polo-norte') {
            // Neve em tudo no Polo Norte (chao, iceberg e beira).
            block = BLOCK_IDS.SNOW_PEAK;
          } else if (biome === 'campo-flores') {
            block = BLOCK_IDS.GRAMA_FLORIDA;
          } else if (biome === 'cerejeira') {
            block = hash2D(wx * 3, wz * 3) > 0.72 ? BLOCK_IDS.GRAMA_FLORIDA : BLOCK_IDS.GRASS;
          } else if (biome === 'manguezal') {
            block = h <= WATER_LEVEL + 1
              ? (hash2D(wx * 3, wz * 3) > 0.45 ? BLOCK_IDS.DIRT : BLOCK_IDS.SAND)
              : BLOCK_IDS.GRASS;
          } else if (biome === 'ilha-tropical') {
            block = h <= WATER_LEVEL + 2 ? BLOCK_IDS.SAND
              : hash2D(wx * 3, wz * 3) > 0.45 ? BLOCK_IDS.GRASS : BLOCK_IDS.SAND;
          } else if (biome === 'floresta-escura' || biome === 'selva-bambu') {
            const mancha = fbm2D(wx * 0.06 - 9.3, wz * 0.06 + 23.9, 2);
            block = mancha > 0.66 ? BLOCK_IDS.DIRT : BLOCK_IDS.GRASS;
          } else if (biome === 'floresta-outono') {
            // Chao de outono: grama com tapete de folha seca/terra vermelha.
            const mancha = fbm2D(wx * 0.06 + 51.3, wz * 0.06 - 29.7, 2);
            block = mancha > 0.68 ? BLOCK_IDS.TERRA_VERMELHA
              : mancha < 0.36 ? BLOCK_IDS.DIRT : BLOCK_IDS.GRASS;
          } else if (biome === 'floresta-tropical-profunda') {
            const mancha = fbm2D(wx * 0.06 - 9.3, wz * 0.06 + 23.9, 2);
            block = mancha > 0.64 ? BLOCK_IDS.DIRT : BLOCK_IDS.GRASS;
          } else if (biome === 'mata-pinheiros') {
            block = h >= 36 ? BLOCK_IDS.SNOW_PEAK : BLOCK_IDS.GRASS;
          } else {
            block = BLOCK_IDS.GRASS;
          }
        } else if (y <= WATER_LEVEL) {
          // Canal do Polo Norte: capa de gelo (neve dura) sobre a
          // agua, da pra andar por cima igual mar congelado.
          block = biome === 'polo-norte' && y === WATER_LEVEL
            ? BLOCK_IDS.SNOW_PEAK
            : BLOCK_IDS.WATER;
        }

        // Deep 3D Caves & Underground Minerals (y = 2..h-2)
        if (block === BLOCK_IDS.STONE || block === BLOCK_IDS.DIRT ||
            block === BLOCK_IDS.STONE) {
          // Área protegida (vila/capital/etc.): em cima continua sem
          // caverna furando construção; bem fundo (y <= -10) a rede
          // funda passa por baixo sem abrir buraco na superfície.
          const canCarveDepth = protectedZone
            ? (y >= 2 && y <= 11) || y <= -10
            : y >= WORLD_Y_MIN + 1 && y <= h - 1;
          const avoidOceanFlood = biome === 'praia' && y > 9 && y >= h - 4;
          if (canCarveDepth && !avoidOceanFlood) {
            const c1 = Math.abs(fbm3D(wx * 0.058, y * 0.088, wz * 0.058) - 0.5);
            const c2 = Math.abs(fbm3D(wx * 0.042 + 71.3, y * 0.072 - 19.1, wz * 0.042 + 12.7) - 0.5);
            // Cavernas mais fundas que as do Minecraft: a faixa funda vai até
            // y 18 (no Minecraft as cavernas param bem antes, em y -59, mas aqui
            // o mundo é mais raso — então as cavernas ocupam quase tudo até o fundo).
            // Cavernas mais profundas e entrada mais dificil (pedido
            // do Gilberto): perto da superficie o tunel e estreito e
            // a boca e rara/escondida; quanto mais desce, mais abre,
            // ate os saloes do Abismo e o chao de pedra do fundo. Os
            // minerios bons acompanham: so bem fundo (ver veios).
            // CAVERNA RASA RARA (17/12, ele: "quando eu cavo eu ja
            // encontro caverna, mas eu nao quero isso"): cavar pra
            // baixo e pedra na maioria das vezes, igual Minecraft;
            // caverna e achado. Limiar bem menor no raso/meio e
            // salao "queijo" so bem fundo. A profundidade Y -64 e
            // as cavernas fundas continuam.
            const deepThreshold = y <= -44 ? 0.024 : y <= -28 ? 0.016 : y <= -12 ? 0.008 : y <= 6 ? 0.004 : y <= 12 ? 0.003 : 0.002;
            const c2Limite = y <= -28 ? 0.1 : y <= -12 ? 0.08 : 0.06;
            const carveSurface = !protectedZone && y >= h - 2 && Math.abs(wx) > 34 && Math.abs(wz) > 34
              && hash2D(wx * 5 + 31, wz * 5 + 17) > 0.8;
            // Abismo: saloes enormes so na faixa bem profunda.
            const deepChamber = y >= -62 && y <= -30 && c1 < 0.05 && c2 < 0.12;
            // Cavernão "queijo" estilo Minecraft: salões largos de
            // teto alto so na faixa funda, ligados aos túneis.
            const queijo = y >= -58 && y <= -30 &&
              fbm3D(wx * 0.016 + 41.7, y * 0.036 - 8.3, wz * 0.016 - 23.9) > 0.74 && c1 < 0.08;
            // Pocos verticais RAROS e so ate a metade (y 9..18): nao
            // cai mais direto da superficie ate o fundo; da metade
            // para baixo tem que explorar a caverna descendo. O poco
            // continua aberto para voltar subindo (com blocos/escada
            // o jogador sempre tem saida).
            // Tunel "macarrao" (noodle) igual Minecraft: bem fininho e
    // torto, ligando espaguete/queijo; so na metade funda.
    const macarrao = y <= -28 && y >= WORLD_Y_MIN + 2 &&
      Math.abs(fbm3D(wx * 0.11 + 133.7, y * 0.13 - 41.2, wz * 0.11 + 87.9) - 0.5) < 0.026 && c2 < 0.2;
    const shaft = y >= 9 && y <= 18 && hash2D(wx * 3 + 11, wz * 3 + 7) > 0.997;
            // Poço fundo raro ligando a caverna de cima com a parte
            // funda nova (a descida em espiral é o caminho principal,
            // andando; este poço é o atalho de quem explora).
            const shaftFundo = y >= -60 && y <= 5 && !protectedZone &&
              hash2D(wx * 3 + 41, wz * 3 + 23) > 0.994;
            if ((c1 < deepThreshold && c2 < c2Limite) || deepChamber || queijo || macarrao || shaft || shaftFundo || (carveSurface && c1 < 0.02 && c2 < 0.04)) {
              block = BLOCK_IDS.AIR;
            }
          }

          // Veios de minério espalhados (ver veioMinerioEm): um veio
          // pequeno por célula, tipos separados, raros só bem fundo.
          // SÓ embaixo da terra: y <= 16 e pelo menos 6 blocos abaixo
          // da superfície — nenhum minério aparece na superfície.
          if ((block === BLOCK_IDS.STONE || block === BLOCK_IDS.STONE) &&
              y >= WORLD_Y_MIN + 2 && y <= 16 && y <= h - 6) {
            const veio = veioMinerioEm(wx, y, wz, biome);
            if (veio !== BLOCK_IDS.STONE) block = veio;
          }
        }

        if (block !== BLOCK_IDS.AIR) {
          blocks[((y - WORLD_Y_MIN) * CHUNK_SIZE + lz) * CHUNK_SIZE + lx] = block;
        }
      }
    }
  }


  yield; // fatia anti-congelamento
  // 1b. Cavernas: paredes de pedra viram terra, SEM água (pedido do
  // Gilberto: caverna seca), lava só no fundo profundo.
  // (O cemitério subterrâneo é uma sala construída e não muda: continua de pedra.)
  for (let lx = 0; lx < CHUNK_SIZE; lx++) {
    yield; // fatia anti-congelamento
    const wx = startX + lx;
    for (let lz = 0; lz < CHUNK_SIZE; lz++) {
      const wz = startZ + lz;
      const h = getTerrainHeight(wx, wz);
      if (wx >= -56 && wx <= -40 && wz >= -56 && wz <= -40) continue;
      for (let y = WORLD_Y_MIN + 3; y <= 16; y++) {
        if (y > h - 2) continue;
        const idx = ((y - WORLD_Y_MIN) * CHUNK_SIZE + lz) * CHUNK_SIZE + lx;
        const b = blocks[idx];
        // Tira a água das cavernas: água presa debaixo da terra some.
        if (b === BLOCK_IDS.WATER) {
          blocks[idx] = BLOCK_IDS.AIR;
          continue;
        }
        if (b !== BLOCK_IDS.AIR) continue;
        const below = y > 0 ? blocks[((y - 1 - WORLD_Y_MIN) * CHUNK_SIZE + lz) * CHUNK_SIZE + lx] : BLOCK_IDS.STONE;
        const floorSolid = below !== BLOCK_IDS.AIR && below !== BLOCK_IDS.WATER;
        // Poça de lava igual Minecraft no trecho fundo da caverna:
        // embutida no chão (substitui a pedra do piso, superfície
        // no mesmo nível do chão em volta), pequena e contornável
        // andando. Só onde o piso é plano e firme em volta, pra
        // lava não escorrer e virar mar de novo.
        if (floorSolid && ((y >= -37 && y <= -35) || (y >= -61 && y <= -59)) && pocaLavaCavernaEm(wx, wz) &&
            (below === BLOCK_IDS.STONE || below === BLOCK_IDS.STONE ||
             below === BLOCK_IDS.DIRT || below === BLOCK_IDS.TERRA_VERMELHA ||
             below === BLOCK_IDS.TERRA_RACHADA || below === BLOCK_IDS.ARENITO ||
             below === BLOCK_IDS.SAND || below === BLOCK_IDS.BASALT)) {
          const abaixoDoPiso = blocks[((y - 2 - WORLD_Y_MIN) * CHUNK_SIZE + lz) * CHUNK_SIZE + lx];
          let pisoPlano = abaixoDoPiso !== BLOCK_IDS.AIR && abaixoDoPiso !== BLOCK_IDS.WATER;
          if (pisoPlano) {
            for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as [number, number][]) {
              const nlx = lx + dx;
              const nlz = lz + dz;
              if (nlx < 0 || nlx >= CHUNK_SIZE || nlz < 0 || nlz >= CHUNK_SIZE) continue;
              const viz = blocks[((y - 1 - WORLD_Y_MIN) * CHUNK_SIZE + nlz) * CHUNK_SIZE + nlx];
              if (viz === BLOCK_IDS.AIR || viz === BLOCK_IDS.WATER) { pisoPlano = false; break; }
            }
          }
          if (pisoPlano) {
            blocks[((y - 1 - WORLD_Y_MIN) * CHUNK_SIZE + lz) * CHUNK_SIZE + lx] = BLOCK_IDS.LAVA;
            continue;
          }
        }
        // Sem poça de água no alto da caverna: o Gilberto pediu as
        // cavernas sem água, então o chão fica seco (só a lava do fundo).
        // Paredes igual Minecraft: fundo de pedra profunda escura
        // (deepslate), meio de pedra com bolsões de terra, sem remendo.
        const dirs: [number, number, number][] = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
        for (const [dx, dy, dz] of dirs) {
          const ny = y + dy;
          if (ny < WORLD_Y_MIN || ny >= WORLD_HEIGHT) continue;
          const nlx = lx + dx;
          const nlz = lz + dz;
          if (nlx < 0 || nlx >= CHUNK_SIZE || nlz < 0 || nlz >= CHUNK_SIZE) continue;
          const nIdx = ((ny - WORLD_Y_MIN) * CHUNK_SIZE + nlz) * CHUNK_SIZE + nlx;
          // Mar vivo: nao converte a areia do fundo do mar/rio em
          // pedra profunda por causa da caverna embaixo dela.
          const fundoDeAreia = blocks[nIdx] === BLOCK_IDS.SAND &&
            getTerrainHeight(wx + dx, wz + dz) <= WATER_LEVEL &&
            ny >= getTerrainHeight(wx + dx, wz + dz) - 2;
          if (!fundoDeAreia && (blocks[nIdx] === BLOCK_IDS.STONE || blocks[nIdx] === BLOCK_IDS.DIRT ||
              blocks[nIdx] === BLOCK_IDS.TERRA_VERMELHA || blocks[nIdx] === BLOCK_IDS.TERRA_RACHADA ||
              blocks[nIdx] === BLOCK_IDS.ARENITO || blocks[nIdx] === BLOCK_IDS.SAND)) {
            if (ny <= 8) blocks[nIdx] = BLOCK_IDS.STONE;
            else if (ny === 9 && hash3D(wx + dx, ny, wz + dz) > 0.45) blocks[nIdx] = BLOCK_IDS.STONE;
            else if (fbm3D((wx + dx) * 0.07 + 9.4, ny * 0.07, (wz + dz) * 0.07 - 3.1) > 0.62) blocks[nIdx] = BLOCK_IDS.DIRT;
            else blocks[nIdx] = BLOCK_IDS.STONE;
          }
        }
      }
    }
  }

  yield; // fatia anti-congelamento
  // 1b1. Blocos bugados da caverna (pedido do Gilberto, 2026-12-11):
  // a escavação por ruído deixava bloco natural solto/pendurado no ar
  // (só 1 vizinho sólido ou nenhum), buraco isolado de 1 bloco no meio
  // da pedra e parede remendada de pedra/terra na borda do chunk (a
  // conversão pedra->terra da parede não enxerga o chunk vizinho).
  // Limpeza: bloco natural pendurado some, buraco isolado fecha e
  // parede de caverna acima da faixa profunda vira terra por igual.
  // Roda ANTES da mina/vila/cemitério serem carimbados, então nenhuma
  // construção é tocada; a superfície (y > h-2) também não.
  {
    const natural = new Set<number>([
      BLOCK_IDS.GRASS, BLOCK_IDS.DIRT, BLOCK_IDS.STONE, BLOCK_IDS.SAND,
      BLOCK_IDS.BASALT, BLOCK_IDS.SNOW_PEAK, BLOCK_IDS.COAL_ORE,
      BLOCK_IDS.IRON_ORE, BLOCK_IDS.GOLD_ORE, BLOCK_IDS.DIAMOND_ORE,
      BLOCK_IDS.EMERALD_ORE, BLOCK_IDS.TOPAZ_ORE, BLOCK_IDS.AMETISTA_ORE,
      BLOCK_IDS.TURMALINA_ORE, BLOCK_IDS.AGUA_MARINHA_ORE,
      BLOCK_IDS.OPALA_ORE, BLOCK_IDS.CITRINO_ORE, BLOCK_IDS.QUARTZO_ROSA_ORE, BLOCK_IDS.BRASA_VIVA_ORE,
      BLOCK_IDS.PEDRA_PROFUNDA, BLOCK_IDS.MUSGO_CAVERNA,
    ]);
    const solido = (b: number) => b !== BLOCK_IDS.AIR && b !== BLOCK_IDS.WATER && b !== BLOCK_IDS.LAVA;
    const dirs6: [number, number, number][] = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
    // Duas passadas: tirar um pendurado pode deixar o vizinho pendurado.
    for (let passada = 0; passada < 2; passada++) {
      for (let lx = 0; lx < CHUNK_SIZE; lx++) {
        const wx = startX + lx;
        for (let lz = 0; lz < CHUNK_SIZE; lz++) {
          const wz = startZ + lz;
          if (wx >= -56 && wx <= -40 && wz >= -56 && wz <= -40) continue; // cemitério
          const h = getTerrainHeight(wx, wz);
          const yMax = Math.min(h - 2, WORLD_HEIGHT - 2);
          for (let y = WORLD_Y_MIN + 3; y <= yMax; y++) {
            const idx = ((y - WORLD_Y_MIN) * CHUNK_SIZE + lz) * CHUNK_SIZE + lx;
            const b = blocks[idx];
            let vizSolidos = 0;
            let vizAr = 0;
            for (const [dx, dy, dz] of dirs6) {
              const nlx = lx + dx;
              const nlz = lz + dz;
              if (nlx >= 0 && nlx < CHUNK_SIZE && nlz >= 0 && nlz < CHUNK_SIZE) {
                const nb = blocks[((y + dy - WORLD_Y_MIN) * CHUNK_SIZE + nlz) * CHUNK_SIZE + nlx];
                if (solido(nb)) vizSolidos++;
                else if (nb === BLOCK_IDS.AIR) vizAr++;
              } else if (solidoNaturalGerado(wx + dx, y + dy, wz + dz)) {
                vizSolidos++;
              } else {
                vizAr++;
              }
            }
            if (natural.has(b) && vizSolidos <= 1) {
              blocks[idx] = BLOCK_IDS.AIR;
            } else if (b === BLOCK_IDS.AIR && y <= 16 && vizSolidos === 6) {
              blocks[idx] = y <= 8 ? BLOCK_IDS.STONE : BLOCK_IDS.STONE;
            } else if ((b === BLOCK_IDS.STONE || b === BLOCK_IDS.DIRT) && y <= 8 && vizAr > 0) {
              // Parede profunda por igual: pedra profunda escura,
              // sem remendo na borda do chunk (igual deepslate).
              blocks[idx] = BLOCK_IDS.STONE;
            } else if (b === BLOCK_IDS.STONE && y >= 10 && vizAr > 0 &&
                fbm3D(wx * 0.07 + 9.4, y * 0.07, wz * 0.07 - 3.1) > 0.62) {
              // Bolsão de terra na parede, igual Minecraft.
              blocks[idx] = BLOCK_IDS.DIRT;
            }
          }
        }
      }
    }
  }

  yield; // fatia anti-congelamento
  // 1b1b. Fundo da caverna caminhável (pedido do Gilberto,
  // 2026-12-13: "Troca esse mar de lava por pedras pra caminhar na
  // caverna" + "faz uma poça de lava igual do Minecraft"). Onde
  // antes era o mar largo de lava (y 1..2), agora é chão firme de
  // pedra profunda em y 2 sobre pedra em y 1, com salão aberto por
  // cima onde a região funda é forte (y 3..5) e poças pequenas de
  // lava embutidas no chão (pocaLavaCavernaEm), contornáveis
  // andando. Fora das áreas protegidas (vila, cemitério, mina,
  // vulcão). Sem água: a regra da caverna seca continua valendo e
  // o rio/mar da superfície não muda. Minério no piso fica (dá pra
  // caminhar sobre ele e minerar).
  for (let lx = 0; lx < CHUNK_SIZE; lx++) {
    yield; // fatia anti-congelamento
    const wx = startX + lx;
    for (let lz = 0; lz < CHUNK_SIZE; lz++) {
      const wz = startZ + lz;
      if (isProtectedFromCaves(wx, wz)) continue;
      if (wx >= -56 && wx <= -40 && wz >= -56 && wz <= -40) continue; // cemitério
      if (wx >= -66 && wx <= -34 && wz >= 42 && wz <= 62) continue; // mina abandonada
      const h = getTerrainHeight(wx, wz);
      if (h < 15) continue; // fundo do mar/rio da superfície não vira chão de caverna
      const mar = fbm2D(wx * 0.014 + 321.7, wz * 0.014 - 87.3, 2);
      if (mar <= 0.47) continue;
      const idx1 = ((-60 - WORLD_Y_MIN) * CHUNK_SIZE + lz) * CHUNK_SIZE + lx;
      const idx2 = ((-59 - WORLD_Y_MIN) * CHUNK_SIZE + lz) * CHUNK_SIZE + lx;
      blocks[idx1] = BLOCK_IDS.STONE;
      const pisoAtual = blocks[idx2];
      const pisoTrocavel =
        pisoAtual === BLOCK_IDS.AIR || pisoAtual === BLOCK_IDS.WATER ||
        pisoAtual === BLOCK_IDS.LAVA || pisoAtual === BLOCK_IDS.STONE ||
        pisoAtual === BLOCK_IDS.DIRT || pisoAtual === BLOCK_IDS.STONE ||
        pisoAtual === BLOCK_IDS.TERRA_VERMELHA || pisoAtual === BLOCK_IDS.TERRA_RACHADA ||
        pisoAtual === BLOCK_IDS.ARENITO || pisoAtual === BLOCK_IDS.SAND ||
        pisoAtual === BLOCK_IDS.BASALT;
      if (pisoTrocavel) {
        blocks[idx2] = pocaLavaCavernaEm(wx, wz)
          ? BLOCK_IDS.LAVA
          : BLOCK_IDS.STONE;
      }
      // Salão aberto sobre o chão de pedra onde a região funda é
      // forte: teto alto para explorar o fundo caminhando.
      if (mar > 0.58) {
        for (const y of [-58, -57, -56]) {
          const idx = ((y - WORLD_Y_MIN) * CHUNK_SIZE + lz) * CHUNK_SIZE + lx;
          const b = blocks[idx];
          if (b === BLOCK_IDS.STONE || b === BLOCK_IDS.DIRT ||
              b === BLOCK_IDS.STONE || b === BLOCK_IDS.TERRA_VERMELHA ||
              b === BLOCK_IDS.TERRA_RACHADA || b === BLOCK_IDS.ARENITO ||
              b === BLOCK_IDS.SAND) {
            blocks[idx] = BLOCK_IDS.AIR;
          }
        }
      }
    }
  }

  // Segunda limpeza, depois do chão do fundo: abrir o salão
  // (y 3..5) pode deixar minério/pedra pendurado sobre o chão.
  // Tira o bloco natural solto, sem tocar nas construções
  // carimbadas depois.
  {
    const natural = new Set<number>([
      BLOCK_IDS.GRASS, BLOCK_IDS.DIRT, BLOCK_IDS.STONE, BLOCK_IDS.SAND,
      BLOCK_IDS.BASALT, BLOCK_IDS.SNOW_PEAK, BLOCK_IDS.COAL_ORE,
      BLOCK_IDS.IRON_ORE, BLOCK_IDS.GOLD_ORE, BLOCK_IDS.DIAMOND_ORE,
      BLOCK_IDS.EMERALD_ORE, BLOCK_IDS.TOPAZ_ORE, BLOCK_IDS.AMETISTA_ORE,
      BLOCK_IDS.TURMALINA_ORE, BLOCK_IDS.AGUA_MARINHA_ORE,
      BLOCK_IDS.OPALA_ORE, BLOCK_IDS.CITRINO_ORE, BLOCK_IDS.QUARTZO_ROSA_ORE, BLOCK_IDS.BRASA_VIVA_ORE,
      BLOCK_IDS.PEDRA_PROFUNDA, BLOCK_IDS.MUSGO_CAVERNA,
    ]);
    const solido = (b: number) => b !== BLOCK_IDS.AIR && b !== BLOCK_IDS.WATER && b !== BLOCK_IDS.LAVA;
    const dirs6: [number, number, number][] = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
    for (let passada = 0; passada < 2; passada++) {
      for (let lx = 0; lx < CHUNK_SIZE; lx++) {
        const wx = startX + lx;
        for (let lz = 0; lz < CHUNK_SIZE; lz++) {
          const wz = startZ + lz;
          if (wx >= -56 && wx <= -40 && wz >= -56 && wz <= -40) continue;
          const h = getTerrainHeight(wx, wz);
          const yMax = Math.min(h - 2, WORLD_HEIGHT - 2);
          for (let y = WORLD_Y_MIN + 3; y <= yMax; y++) {
            const idx = ((y - WORLD_Y_MIN) * CHUNK_SIZE + lz) * CHUNK_SIZE + lx;
            const b = blocks[idx];
            if (!natural.has(b)) continue;
            let vizSolidos = 0;
            for (const [dx, dy, dz] of dirs6) {
              const nlx = lx + dx;
              const nlz = lz + dz;
              if (nlx >= 0 && nlx < CHUNK_SIZE && nlz >= 0 && nlz < CHUNK_SIZE) {
                if (solido(blocks[((y + dy - WORLD_Y_MIN) * CHUNK_SIZE + nlz) * CHUNK_SIZE + nlx])) vizSolidos++;
              } else if (solidoNaturalGerado(wx + dx, y + dy, wz + dz)) {
                vizSolidos++;
              }
            }
            if (vizSolidos <= 1) blocks[idx] = BLOCK_IDS.AIR;
          }
        }
      }
    }
  }

  yield; // fatia anti-congelamento
  // 1b1b2. Camada profunda igual Minecraft: abaixo de y 8 a pedra e
  // a terra viram pedra profunda escura (deepslate), com transição
  // irregular em y 9. A rocha-mãe desceu pra Y -24 (caverna mais
  // funda), então Y 0/1 viraram pedra profunda escavável. Minérios ficam como
  // estão (design intocado), só a pedra em volta escurece.
  for (let lx = 0; lx < CHUNK_SIZE; lx++) {
    yield; // fatia anti-congelamento
    const wx = startX + lx;
    for (let lz = 0; lz < CHUNK_SIZE; lz++) {
      const wz = startZ + lz;
      const hCol = getTerrainHeight(wx, wz);
      for (let y = 1; y <= 9; y++) {
        const idx = ((y - WORLD_Y_MIN) * CHUNK_SIZE + lz) * CHUNK_SIZE + lx;
        const b = blocks[idx];
        // Mar vivo: areia do fundo do mar/rio nao vira pedra profunda.
        const fundoDeAreia = b === BLOCK_IDS.SAND && hCol <= WATER_LEVEL && y >= hCol - 2;
        if (!fundoDeAreia && (b === BLOCK_IDS.STONE || b === BLOCK_IDS.DIRT ||
            b === BLOCK_IDS.TERRA_VERMELHA || b === BLOCK_IDS.TERRA_RACHADA ||
            b === BLOCK_IDS.ARENITO || b === BLOCK_IDS.SAND) &&
            (y <= 8 || hash3D(wx, y, wz) > 0.55)) {
          blocks[idx] = BLOCK_IDS.STONE;
        }
      }
    }
  }

  yield; // fatia anti-congelamento
  // 1b1c. Descida gigante: rampa em espiral da boca na superficie ate
  // o Abismo (y 3) com salao no fundo, ligando na rede de cavernas.
  stampDescidaGigante(blocks, cx, cz);

  yield; // fatia anti-congelamento
  // 1b2. Mina Abandonada: galeria fixa + túneis procedurais nas cavernas,
  // com madeira de escoramento, tochas, trilho de tábuas e minérios
  // (os que já existem + os 3 novos do Brasil) nas paredes.
  stampMinaAbandonada(blocks, cx, cz);
  stampMinasEspalhadas(blocks, cx, cz);

  yield; // fatia anti-congelamento
  // 1b3. Ravinas abertas + masmorra com gerador + detalhes de
  // caverna (estalactite, musgo, fruta brilhante), estilo Minecraft.
  stampRavinas(blocks, cx, cz);
  stampMasmorra(blocks, cx, cz);
  stampDetalhesCaverna(blocks, cx, cz);

  yield; // fatia anti-congelamento
  // 1c. Vulcão: cratera com lago de lava e rios de lava descendo a encosta.
  if (
    startX + CHUNK_SIZE >= VOLCANO_CENTER.x - VOLCANO_RADIUS - 2 &&
    startX <= VOLCANO_CENTER.x + VOLCANO_RADIUS + 2 &&
    startZ + CHUNK_SIZE >= VOLCANO_CENTER.z - VOLCANO_RADIUS - 2 &&
    startZ <= VOLCANO_CENTER.z + VOLCANO_RADIUS + 2
  ) {
    const lavaFlows = [0.7, 2.5, 4.4];
    for (let lx = 0; lx < CHUNK_SIZE; lx++) {
      const wx = startX + lx;
      for (let lz = 0; lz < CHUNK_SIZE; lz++) {
        const wz = startZ + lz;
        const d = Math.hypot(wx - VOLCANO_CENTER.x, wz - VOLCANO_CENTER.z);
        if (d > VOLCANO_RADIUS + 2) continue;
        const h = getTerrainHeight(wx, wz);
        // Cratera: afunda o topo do cone e enche de lava.
        if (d < 6) {
          for (let y = h - 4; y <= h; y++) setLocal(blocks, cx, cz, wx, y, wz, BLOCK_IDS.AIR);
          setLocal(blocks, cx, cz, wx, h - 5, wz, BLOCK_IDS.LAVA);
          continue;
        }
        // Rios de lava descendo a encosta em 3 direções fixas.
        const ang = Math.atan2(wz - VOLCANO_CENTER.z, wx - VOLCANO_CENTER.x);
        for (const flowAng of lavaFlows) {
          const diff = Math.atan2(Math.sin(ang - flowAng), Math.cos(ang - flowAng));
          if (Math.abs(diff) < 0.09 && d >= 6 && d <= 26) {
            setLocal(blocks, cx, cz, wx, h, wz, BLOCK_IDS.LAVA);
          }
        }
      }
    }
  }

  yield; // fatia anti-congelamento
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

    // Traves do Campinho igual da vida real (pedido do Gilberto:
    // "Tira as traves de terra bota normal igual da vida real" —
    // antes eram blocos de terra/grama): postes brancos, travessao
    // branco e rede atras do gol (fundo, laterais e teto).
    for (const gx of [-18, -6]) {
      const fora = gx === -18 ? -1 : 1; // lado de fora do campo
      for (const gz of [-12, -8]) {
        setLocal(blocks, cx, cz, gx, BASE_GROUND_Y + 1, gz, BLOCK_IDS.TRAVE_POSTE);
        setLocal(blocks, cx, cz, gx, BASE_GROUND_Y + 2, gz, BLOCK_IDS.TRAVE_POSTE);
      }
      for (let gz = -12; gz <= -8; gz++) {
        setLocal(blocks, cx, cz, gx, BASE_GROUND_Y + 3, gz, BLOCK_IDS.TRAVE_TRAVESSAO);
        setLocal(blocks, cx, cz, gx + fora, BASE_GROUND_Y + 1, gz, BLOCK_IDS.REDE_GOL);
        setLocal(blocks, cx, cz, gx + fora, BASE_GROUND_Y + 2, gz, BLOCK_IDS.REDE_GOL);
        setLocal(blocks, cx, cz, gx + fora, BASE_GROUND_Y + 3, gz, BLOCK_IDS.REDE_GOL_TETO);
      }
    }

    // Casinhas Brasileiras in Vila
    stampHouse(blocks, cx, cz, -16, 12, 6, 5, BLOCK_IDS.BRICK_BAIANO, BASE_GROUND_Y + 1);
    stampHouse(blocks, cx, cz, -7, 12, 6, 5, BLOCK_IDS.WOOD_PLANKS, BASE_GROUND_Y + 1);
    stampHouse(blocks, cx, cz, 6, -12, 6, 6, BLOCK_IDS.BRICK_BAIANO, BASE_GROUND_Y + 1);
    // Mais 3 casas na vila. A terceira casa foi movida de (-16,-12) para
    // (-16,-20) porque (-16,-12) caía sobre o campinho (x -18..-6, z -15..-5).
    stampHouse(blocks, cx, cz, -16, -20, 6, 5, BLOCK_IDS.WOOD_PLANKS, BASE_GROUND_Y + 1);
    stampHouse(blocks, cx, cz, 14, 12, 6, 5, BLOCK_IDS.BRICK_BAIANO, BASE_GROUND_Y + 1);
    stampHouse(blocks, cx, cz, 22, -12, 6, 6, BLOCK_IDS.WOOD_PLANKS, BASE_GROUND_Y + 1);
    stampCasaFarinha(blocks, cx, cz); // casa de farinha agro (vc334)

    // Decorative Ipê-Amarelo trees at Praça entrance
    stampTree(blocks, cx, cz, -8, BASE_GROUND_Y, 2, 'ipe_yellow');
    stampTree(blocks, cx, cz, 9, BASE_GROUND_Y, 2, 'ipe_purple');
  }

  // Cemitério subterrâneo (sala em y 4..8, debaixo da superfície) + plantação ao sul da vila
  stampCemiterioSubterraneo(blocks, cx, cz);
  stampPlantacao(blocks, cx, cz);
  stampFarm(blocks, cx, cz);
  // Proteção da vila por último: a parede leste é a borda da 2ª plantação.
  stampMuralhaVila(blocks, cx, cz);
  stampCapital(blocks, cx, cz);

  yield; // fatia anti-congelamento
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
        if (wx >= -122 && wx <= -106 && wz >= 10 && wz <= 20 &&
            Math.hypot(wx + 106, wz - 22) >= 9) {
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
          setLocal(blocks, cx, cz, wx, 17, wz, BLOCK_IDS.CALCADA);
        }
        if (wx >= 128 && wx <= 130 && wz >= 3 && wz <= 5) {
          for (let y = 18; y <= 30; y++) {
            const isBand = Math.floor((y - 18) / 3) % 2 === 0;
            const isTop = y >= 28;
            const bId = isTop
              ? y === 29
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
    stampTree(blocks, cx, cz, 123, 17, 0, 'coqueiro');
    stampTree(blocks, cx, cz, 134, 17, 9, 'coqueiro');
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
          setLocal(blocks, cx, cz, wx, 34, wz, BLOCK_IDS.CALCADA);
        }
      }
    }
    setLocal(blocks, cx, cz, 2, 35, 134, BLOCK_IDS.STONE);
    setLocal(blocks, cx, cz, 2, 36, 134, BLOCK_IDS.GOLD_EMERALD);
    setLocal(blocks, cx, cz, 2, 37, 134, BLOCK_IDS.LANTERN);
    stampHouse(blocks, cx, cz, -8, 126, 6, 5, BLOCK_IDS.WOOD_PLANKS, 35);
  }

  yield; // fatia anti-congelamento
  // 3. Procedural Trees across chunks (skip snowy peaks above y = 39)
  for (let wx = startX - 4; wx < startX + CHUNK_SIZE + 4; wx++) {
    yield; // fatia anti-congelamento
    for (let wz = startZ - 4; wz < startZ + CHUNK_SIZE + 4; wz++) {
      if (Math.abs(wx) % 5 !== 2 || Math.abs(wz) % 5 !== 2) continue;
      if (wx >= -21 && wx <= 55 && wz >= -37 && wz <= 21) continue;
      if (wx >= -60 && wx <= 60 && wz >= -230 && wz <= -110) continue; // Capital
      if (wz >= 4 && wz <= 11 && wx >= -122 && wx <= 74) continue;
      if (wx >= -4 && wx <= 3 && wz >= -112 && wz <= 124) continue;
      if (wx >= -125 && wx <= -100 && wz >= 4 && wz <= 26) continue;
      if (wx >= -11 && wx <= 11 && wz >= 119 && wz <= 139) continue;
      if (wx >= 119 && wx <= 139 && wz >= -7 && wz <= 15) continue;

      const biome = getBiomeAt(wx, wz);
      const density =
        biome === 'amazonia' ? 0.62
        : biome === 'mata-atlantica' ? 0.58
        : biome === 'serra' ? 0.44
        : biome === 'praia' ? 0.38
        : biome === 'cerrado' ? 0.24
        : biome === 'pantanal' ? 0.12
        : biome === 'pantanal-brasileiro' ? 0.42
        : biome === 'caatinga' ? 0.16
        : biome === 'sertao' ? 0.18
        : biome === 'deserto' ? 0
        : biome === 'pampa' ? 0.02
        : biome === 'floresta-escura' ? 0.66
        : biome === 'selva-bambu' ? 0.6
        : biome === 'betula' ? 0.52
        : biome === 'cerejeira' ? 0.46
        : biome === 'mata-pinheiros' ? 0.5
        : biome === 'manguezal' ? 0.4
        : biome === 'ilha-tropical' ? 0.34
        : biome === 'campo-flores' ? 0.05
        : biome === 'polo-norte' ? 0.03
        : biome === 'floresta-outono' ? 0.58
        : biome === 'floresta-tropical-profunda' ? 0.42
        : 0.24;
      const r = hash2D(wx * 13 + 7, wz * 29 - 11);
      if (r > density) continue;

      const jx = wx + Math.floor((hash2D(wx, wz + 1) - 0.5) * 3);
      const jz = wz + Math.floor((hash2D(wx + 1, wz) - 0.5) * 3);
      const h = getTerrainHeight(jx, jz);
      // No Pantanal Brasileiro a arvore nasce na beira e dentro
      // do alagado (raiz exposta na agua); nos outros, so terra.
      const hMinArvore = biome === 'pantanal-brasileiro' ? WATER_LEVEL - 2 : WATER_LEVEL + 2;
      if (h < hMinArvore || h >= 39) continue;

      // Arvore nao vaza pro bioma vizinho: tronco sorteado com
      // jitter pode cair do outro lado da fronteira e a copa
      // pendurava no deserto. Se o tronco ou a copa (raio 3)
      // encostam em deserto/vulcao/Vila do Deserto, nao nasce.
      if (jx >= -322 && jx <= -262 && jz >= -56 && jz <= 8) continue;
      // Piramide separada: arvore nao nasce no plato dela.
      if (Math.hypot(jx - PIRAMIDE_FARAO.x, jz - PIRAMIDE_FARAO.z) < 34) continue;
      // Lagoa das palafitas e cachoeira livres: arvore nao tampa
      // as casas, o pier nem a cortina de agua.
      if (Math.hypot(jx - PANTANAL_BRASILEIRO.x, jz - PANTANAL_BRASILEIRO.z) < 46) continue;
      if (Math.hypot(jx - BAU_CACHOEIRA_PANTANAL.x, jz - BAU_CACHOEIRA_PANTANAL.z) < 22) continue;
      const biomaTronco = getBiomeAt(jx, jz);
      if (biomaTronco === 'deserto' || biomaTronco === 'vulcao') continue;
      let copaNoDeserto = false;
      for (const [ox, oz] of [[3, 0], [-3, 0], [0, 3], [0, -3]] as const) {
        const bViz = getBiomeAt(jx + ox, jz + oz);
        if (bViz === 'deserto' || bViz === 'vulcao') { copaNoDeserto = true; break; }
      }
      if (copaNoDeserto) continue;
      const treeType = getTreeTypeForBiome(biomaTronco, jx, jz);
      if (treeType) {
        stampTree(blocks, cx, cz, jx, h, jz, treeType);
      }
    }
  }

  // 3a2. Vegetacao dos biomas novos: bambu grande na selva (gomo
  // alto com folha no topo), flor no campo de flores e na
  // cerejeira. Deterministico por coluna, margem de 1 no chunk.
  for (let wx = startX - 1; wx < startX + CHUNK_SIZE + 1; wx++) {
    yield; // fatia anti-congelamento
    for (let wz = startZ - 1; wz < startZ + CHUNK_SIZE + 1; wz++) {
      const biome = getBiomeAt(wx, wz);
      if (biome === 'pantanal-brasileiro') {
        // Flor-do-pantanal (vitoria-regia rosa) boiando na agua
        // calma das lagoas e do rio, so neste bioma raro.
        const hAgua = getTerrainHeight(wx, wz);
        if (hAgua < WATER_LEVEL && hash2D(wx * 23 + 5, wz * 29 - 7) < 0.14) {
          setLocal(blocks, cx, cz, wx, WATER_LEVEL + 1, wz, BLOCK_IDS.FLOR_PANTANAL, false);
        }
        continue;
      }
      if (biome !== 'selva-bambu' && biome !== 'campo-flores' && biome !== 'cerejeira') continue;
      const h = getTerrainHeight(wx, wz);
      if (h <= WATER_LEVEL + 1 || h >= 39) continue;
      const r = hash2D(wx * 23 + 5, wz * 29 - 7);
      if (biome === 'selva-bambu') {
        // Moita de bambu igual Minecraft: muitos talos finos
        // altos lado a lado (o visual fino/folhinha e do mesher;
        // nada de bloco de folha no topo parecendo arvore).
        if (r > 0.22) continue;
        const alturaBambu = 9 + Math.floor(hash2D(wx, wz + 4) * 7);
        for (let i = 1; i <= alturaBambu; i++) {
          setLocal(blocks, cx, cz, wx, h + i, wz, BLOCK_IDS.BAMBU_GRANDE, false);
        }
      } else if (r < (biome === 'campo-flores' ? 0.3 : 0.12)) {
        setLocal(blocks, cx, cz, wx, h + 1, wz, BLOCK_IDS.FLOR_CAMPO, false);
      }
    }
  }

  yield; // fatia anti-congelamento
  // 3b. Vegetacao do sertao/deserto + cana na margem da agua
  // (pedido do Gilberto): mandacaru, xique-xique, arbusto seco e
  // pedra solta na caatinga; cacto e arbusto seco nas dunas; cana
  // em gomos encostada em rio/lago/acude. Deterministico por
  // coluna (hash), com margem de 2 para o carimbo nao cortar na
  // borda do chunk.
  for (let wx = startX - 2; wx < startX + CHUNK_SIZE + 2; wx++) {
    yield; // fatia anti-congelamento
    for (let wz = startZ - 2; wz < startZ + CHUNK_SIZE + 2; wz++) {
      if (wx >= -21 && wx <= 55 && wz >= -37 && wz <= 21) continue;
      if (wx >= -60 && wx <= 60 && wz >= -230 && wz <= -110) continue; // Capital
      if (wz >= 4 && wz <= 11 && wx >= -122 && wx <= 74) continue; // estrada
      if (wx >= -125 && wx <= -100 && wz >= 4 && wz <= 26) continue; // posto da chapada
      const biome = getBiomeAt(wx, wz);
      const h = getTerrainHeight(wx, wz);
      if (h <= WATER_LEVEL || h >= 39) continue;
      const r = hash2D(wx * 19 + 4, wz * 23 - 6);
      if (biome === 'deserto') {
        if (Math.hypot(wx + 238, wz + 24) < 13) {
          // Beira do oasis: cana encostada na agua, no meio do deserto.
          if (h <= WATER_LEVEL + 2 && r < 0.22) {
            const alturaCana = 2 + Math.floor(hash2D(wx, wz + 2) * 2);
            for (let i = 1; i <= alturaCana; i++) {
              setLocal(blocks, cx, cz, wx, h + i, wz, BLOCK_IDS.CANA_ACUCAR_BLOCO, false);
            }
          }
          continue;
        }
        if (r < 0.014) stampCactoDeserto(blocks, cx, cz, wx, h, wz);
        else if (r < 0.02) setLocal(blocks, cx, cz, wx, h + 1, wz, BLOCK_IDS.XIQUE_XIQUE, false);
        else if (r < 0.045) setLocal(blocks, cx, cz, wx, h + 1, wz, BLOCK_IDS.ARBUSTO_SECO, false);
        continue;
      }
      if (biome === 'sertao' || biome === 'caatinga') {
        if (biome === 'sertao' && Math.hypot(wx + 106, wz - 22) < 11) {
          // Beira do acude: cana encostada na agua represada.
          if (h <= WATER_LEVEL + 2 && r < 0.22) {
            const alturaCana = 2 + Math.floor(hash2D(wx, wz + 2) * 2);
            for (let i = 1; i <= alturaCana; i++) {
              setLocal(blocks, cx, cz, wx, h + i, wz, BLOCK_IDS.CANA_ACUCAR_BLOCO, false);
            }
          }
          continue;
        }
        if (r < 0.009) stampMandacaru(blocks, cx, cz, wx, h, wz);
        else if (r < 0.02) setLocal(blocks, cx, cz, wx, h + 1, wz, BLOCK_IDS.XIQUE_XIQUE, false);
        else if (r < 0.048) setLocal(blocks, cx, cz, wx, h + 1, wz, BLOCK_IDS.ARBUSTO_SECO, false);
        else if (r < 0.053) setLocal(blocks, cx, cz, wx, h + 1, wz, BLOCK_IDS.PEDRA_QUEBRADA, false);
        continue;
      }
      // Cana-de-acucar na margem: terra/grama/areia encostada na
      // agua (rio, lago, lagoa do pantanal, canal), 2-3 gomos.
      if (biome === 'praia' || biome === 'vulcao' || biome === 'serra') continue;
      if (h > WATER_LEVEL + 2) continue;
      const aguaDoLado =
        getTerrainHeight(wx + 1, wz) <= WATER_LEVEL ||
        getTerrainHeight(wx - 1, wz) <= WATER_LEVEL ||
        getTerrainHeight(wx, wz + 1) <= WATER_LEVEL ||
        getTerrainHeight(wx, wz - 1) <= WATER_LEVEL;
      if (aguaDoLado && r < 0.42) {
        const alturaCana = 2 + Math.floor(hash2D(wx + 3, wz) * 2);
        for (let i = 1; i <= alturaCana; i++) {
          setLocal(blocks, cx, cz, wx, h + i, wz, BLOCK_IDS.CANA_ACUCAR_BLOCO, false);
        }
      }
    }
  }

  // 3e. Reforma dos biomas (14/12): vegetacao/chao de cada bioma
  // real, esparso e deterministico (custo zero de FPS: nasce na
  // geracao, sem entidade nova). Arbusto de folha, pedra solta,
  // arbusto seco e cacto conforme o clima de cada lugar.
  for (let wx = startX - 1; wx < startX + CHUNK_SIZE + 1; wx++) {
    yield; // fatia anti-congelamento
    for (let wz = startZ - 1; wz < startZ + CHUNK_SIZE + 1; wz++) {
      if (wx >= -21 && wx <= 55 && wz >= -37 && wz <= 21) continue;
      if (wx >= -60 && wx <= 60 && wz >= -230 && wz <= -110) continue;
      if (wz >= 4 && wz <= 11 && wx >= -122 && wx <= 74) continue;
      if (wx >= -125 && wx <= -100 && wz >= 4 && wz <= 26) continue;
      const biome = getBiomeAt(wx, wz);
      const h = getTerrainHeight(wx, wz);
      if (h <= WATER_LEVEL || h >= 40) continue;
      const r = hash2D(wx * 23 + 9, wz * 27 - 4);
      const por = (bloco: number) => setLocal(blocks, cx, cz, wx, h + 1, wz, bloco, false);
      if (biome === 'amazonia' || biome === 'mata-atlantica') {
        if (r < 0.05) por(BLOCK_IDS.LEAVES_GREEN); // arbusto da mata
        else if (r < 0.058) por(BLOCK_IDS.COGUMELO_SOMBRIO);
      } else if (biome === 'pantanal' || biome === 'pantanal-brasileiro') {
        if (r < 0.035) por(BLOCK_IDS.LEAVES_GREEN);
        else if (r < 0.05 && h <= WATER_LEVEL + 2) por(BLOCK_IDS.ARBUSTO_SECO);
      } else if (biome === 'cerrado') {
        if (r < 0.03) por(BLOCK_IDS.ARBUSTO_SECO); // capim seco do cerrado
        else if (r < 0.042) por(BLOCK_IDS.PEDRA_QUEBRADA);
        else if (r < 0.05) por(BLOCK_IDS.LEAVES_IPE_YELLOW);
      } else if (biome === 'pampa') {
        if (r < 0.012) por(BLOCK_IDS.ARBUSTO_SECO);
        else if (r < 0.016) por(BLOCK_IDS.PEDRA_QUEBRADA);
      } else if (biome === 'serra') {
        if (r < 0.03) por(BLOCK_IDS.PEDRA_QUEBRADA); // pedra solta da serra
        else if (r < 0.04 && h < 34) por(BLOCK_IDS.LEAVES_GREEN);
      } else if (biome === 'praia') {
        if (r < 0.015 && h > WATER_LEVEL + 1) por(BLOCK_IDS.ARBUSTO_SECO); // restinga
      } else if (biome === 'vulcao') {
        if (r < 0.035) por(BLOCK_IDS.BASALT); // pedra vulcanica solta
      } else if (biome === 'floresta-outono') {
        // Cogumelos de verdade no chao do outono + arbusto alaranjado.
        if (r < 0.035) por(BLOCK_IDS.COGUMELO_VERMELHO);
        else if (r < 0.05) por(BLOCK_IDS.COGUMELO_DOURADO);
        else if (r < 0.062) por(BLOCK_IDS.COGUMELO_SOMBRIO);
        else if (r < 0.11) por(BLOCK_IDS.FOLHA_OUTONO);
      } else if (biome === 'floresta-tropical-profunda') {
        // Samambaia/arbusto da mata, flor e cogumelo na sombra.
        if (r < 0.06) por(BLOCK_IDS.LEAVES_GREEN);
        else if (r < 0.075) por(BLOCK_IDS.FLOR_CAMPO);
        else if (r < 0.085) por(BLOCK_IDS.COGUMELO_VERMELHO);
      }
    }
  }

  // 3f. Mar vivo (pedido do Gilberto 16/12): coral, alga e
  // estrela-do-mar no fundo de areia, deterministico por coluna,
  // so debaixo d'agua rasa/media. Nasce na geracao: custo zero
  // de FPS, sem entidade nova.
  for (let wx = startX - 1; wx < startX + CHUNK_SIZE + 1; wx++) {
    yield; // fatia anti-congelamento
    for (let wz = startZ - 1; wz < startZ + CHUNK_SIZE + 1; wz++) {
      const h = getTerrainHeight(wx, wz);
      if (h > WATER_LEVEL - 1 || h < WATER_LEVEL - 7) continue;
      const biome = getBiomeAt(wx, wz);
      if (biome === 'vulcao') continue;
      const r = hash2D(wx * 31 + 13, wz * 37 - 8);
      const mar = biome === 'praia';
      if (mar && r < 0.035) setLocal(blocks, cx, cz, wx, h + 1, wz, BLOCK_IDS.CORAL);
      else if (r < (mar ? 0.09 : 0.05)) {
        const altura = 1 + Math.floor(hash2D(wx + 5, wz - 3) * 2);
        for (let i = 1; i <= altura && h + i <= WATER_LEVEL; i++) {
          setLocal(blocks, cx, cz, wx, h + i, wz, BLOCK_IDS.ALGA_MARINHA);
        }
      } else if (mar && r < 0.115) setLocal(blocks, cx, cz, wx, h + 1, wz, BLOCK_IDS.ESTRELA_DO_MAR);
    }
  }

  // 3c. Casinhas de taipa espalhadas pelo sertao (uma por celula
  // grande, sorteada por hash; longe da estrada/posto/acude).
  {
    const CEL = 48;
    const celX0 = Math.floor((startX - 12) / CEL);
    const celX1 = Math.floor((startX + CHUNK_SIZE + 12) / CEL);
    const celZ0 = Math.floor((startZ - 12) / CEL);
    const celZ1 = Math.floor((startZ + CHUNK_SIZE + 12) / CEL);
    for (let celX = celX0; celX <= celX1; celX++) {
      for (let celZ = celZ0; celZ <= celZ1; celZ++) {
        if (hash2D(celX * 31 + 7, celZ * 17 - 3) > 0.72) continue;
        const hx = celX * CEL + 10 + Math.floor(hash2D(celX, celZ + 1) * 24);
        const hz = celZ * CEL + 10 + Math.floor(hash2D(celX + 1, celZ) * 24);
        const biomaCasa = getBiomeAt(hx + 2, hz + 2);
        if (biomaCasa !== 'sertao' && biomaCasa !== 'caatinga') continue;
        if (hz >= -2 && hz <= 30 && hx >= -140 && hx <= -90) continue; // posto/estrada
        if (Math.hypot(hx + 106, hz - 22) < 26) continue; // acude
        if (hx < -196 && Math.hypot(hx, hz) <= 900) continue; // perto do deserto fixo nao; longe (mundo infinito) pode
        if (Math.hypot(hx - PIRAMIDE_FARAO.x, hz - PIRAMIDE_FARAO.z) < 220) continue; // piramide separada
        stampCasinhaTaipa(blocks, cx, cz, hx, hz);
      }
    }
  }

  // Casinha de taipa garantida no sertao, perto do leito seco
  // (para o Gilberto achar uma sem andar o mapa inteiro).
  if (startX + CHUNK_SIZE >= -196 && startX <= -178 && startZ + CHUNK_SIZE >= 24 && startZ <= 42) {
    stampCasinhaTaipa(blocks, cx, cz, -186, 32);
  }

  // 3c2. Vilinha em cada bioma (28/12): 3-4 casinhas + pracinha
  // com lampiao, deterministica por celula grande (a mesma em
  // qualquer chunk, sem costura), em todo bioma de terra firme
  // alem de 380 blocos. SINAIS onde tem vila: postes com lampiao
  // e braco de madeira apontando pra vila, em volta dela a ~30
  // blocos (8 direcoes, so onde tem terra firme) — andando pelo
  // bioma voce acha o sinal e segue o braco ate a vilinha. O
  // minimapa tambem marca a vila (vilasPertoDe).
  {
    const CEL = 176;
    const celX0 = Math.floor((startX - 46) / CEL);
    const celX1 = Math.floor((startX + CHUNK_SIZE + 46) / CEL);
    const celZ0 = Math.floor((startZ - 46) / CEL);
    const celZ1 = Math.floor((startZ + CHUNK_SIZE + 46) / CEL);
    for (let celX = celX0; celX <= celX1; celX++) {
      for (let celZ = celZ0; celZ <= celZ1; celZ++) {
        const vila = centroVilinhaBioma(celX, celZ);
        if (!vila) continue;
        const vx = vila.x;
        const vz = vila.z;
        const biomaVila = vila.biome;
        const hv = getTerrainHeight(vx, vz);
        const giro = Math.floor(hash2D(celX * 7 + 23, celZ * 11 + 29) * 4);
        const casas: [number, number][] = [[0, 0], [11, 2], [-10, 5], [2, 12]];
        const quantas = 3 + (hash2D(celX * 13 + 31, celZ * 7 + 37) > 0.5 ? 1 : 0);
        for (let i = 0; i < quantas; i++) {
          let [ox, oz] = casas[i];
          for (let g = 0; g < giro; g++) { const t = ox; ox = -oz; oz = t; }
          const hx = vx + ox;
          const hz = vz + oz;
          const hCasa = getTerrainHeight(hx + 2, hz + 2);
          if (hCasa <= WATER_LEVEL + 1 || hCasa > 31) continue;
          const desnivel = Math.max(
            Math.abs(getTerrainHeight(hx, hz) - hCasa),
            Math.abs(getTerrainHeight(hx + 5, hz + 4) - hCasa),
          );
          if (desnivel > 2) continue;
          if (biomaVila === 'sertao' || biomaVila === 'caatinga') {
            stampCasinhaTaipa(blocks, cx, cz, hx, hz);
          } else {
            stampHouse(blocks, cx, cz, hx, hz, 6, 5,
              i % 2 === 0 ? BLOCK_IDS.WOOD_PLANKS : BLOCK_IDS.PAREDE_TAIPA, hCasa + 1);
          }
        }
        // Lampiao da pracinha no meio da vilinha.
        setLocal(blocks, cx, cz, vx + 3, hv + 1, vz + 7, BLOCK_IDS.CERCA, false);
        setLocal(blocks, cx, cz, vx + 3, hv + 2, vz + 7, BLOCK_IDS.CERCA, false);
        setLocal(blocks, cx, cz, vx + 3, hv + 3, vz + 7, BLOCK_IDS.LANTERN, false);
        // Sinais da vila: poste alto com lampiao no topo (brilha
        // de longe a noite) e braco de tabuas apontando pra vila.
        for (const [dx, dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]] as const) {
          const sx2 = vx + dx * 30;
          const sz2 = vz + dz * 30;
          const hs = getTerrainHeight(sx2, sz2);
          if (hs <= WATER_LEVEL || hs > 34) continue;
          for (let i = 1; i <= 4; i++) {
            setLocal(blocks, cx, cz, sx2, hs + i, sz2, BLOCK_IDS.CERCA, false);
          }
          setLocal(blocks, cx, cz, sx2, hs + 5, sz2, BLOCK_IDS.LANTERN, false);
          // Braco apontando pra vila (direcao contraria ao poste).
          setLocal(blocks, cx, cz, sx2 - dx, hs + 4, sz2 - dz, BLOCK_IDS.WOOD_PLANKS, false);
          setLocal(blocks, cx, cz, sx2 - dx * 2, hs + 4, sz2 - dz * 2, BLOCK_IDS.WOOD_PLANKS, false);
        }
      }
    }
  }

  // 3d. Oasis do deserto SEM arvore (pedido do Gilberto 16/12:
  // deserto sem arvores): no lugar das palmeiras, cacto alto e
  // pedra de arenito na beira da agua. Palmeiras ficam so no
  // acude do sertao (abaixo), que nao e deserto.
  if (startX + CHUNK_SIZE >= -252 && startX <= -224 && startZ + CHUNK_SIZE >= -38 && startZ <= -10) {
    for (const [px, pz] of [[-246, -30], [-231, -31], [-247, -17], [-230, -16], [-239, -34]] as const) {
      const ph = getTerrainHeight(px, pz);
      if (ph > WATER_LEVEL) stampCactoDeserto(blocks, cx, cz, px, ph, pz);
      setLocal(blocks, cx, cz, px + 1, ph + 1, pz, BLOCK_IDS.ARENITO, false);
    }
  }
  if (startX + CHUNK_SIZE >= -120 && startX <= -92 && startZ + CHUNK_SIZE >= 8 && startZ <= 36) {
    for (const [px, pz] of [[-114, 16], [-98, 27], [-112, 29]] as const) {
      stampTree(blocks, cx, cz, px, getTerrainHeight(px, pz), pz, 'coqueiro');
    }
  }

  yield; // fatia anti-congelamento
  // 4. Caverna seca ABSOLUTA (pedido do Gilberto, 2026-12-11, depois
  // do vídeo nadando na caverna em X -114, Z -75): nenhuma água nasce
  // embaixo do terreno, em qualquer altura — a regra antiga parava em
  // y17 e a caverna na montanha (h=34) ficava de fora. Água só existe
  // na superfície: rio/mar/lagoa acima do terreno da coluna (y > h) e
  // canal da plantação/cocho em y 18. Boca de caverna colada na água
  // da superfície é tampada com terra para a física não escorrer para
  // dentro. Lava do fundo continua.
  for (let lx = 0; lx < CHUNK_SIZE; lx++) {
    yield; // fatia anti-congelamento
    const wx = startX + lx;
    for (let lz = 0; lz < CHUNK_SIZE; lz++) {
      const wz = startZ + lz;
      const h = getTerrainHeight(wx, wz);
      const canalSuperficie =
        (wx >= -24 && wx <= 24 && wz >= 24 && wz <= 42) ||
        (wx >= 28 && wx <= 52 && wz >= -20 && wz <= -2) ||
        (wx >= -39 && wx <= -37 && wz >= 25 && wz <= 26);
      for (let y = 1; y < WORLD_HEIGHT; y++) {
        const idx = ((y - WORLD_Y_MIN) * CHUNK_SIZE + lz) * CHUNK_SIZE + lx;
        const b = blocks[idx];
        if (b === BLOCK_IDS.WATER) {
          // Água embaixo do terreno some (canal/cocho y18 fica).
          if (y <= h && !(canalSuperficie && y === BASE_GROUND_Y)) {
            blocks[idx] = BLOCK_IDS.AIR;
          }
          continue;
        }
        if (b !== BLOCK_IDS.AIR || y > h || y > 16) continue;
        // Boca de caverna funda colada na água da superfície: tampa.
        let bocaNaAgua = false;
        const vizinhos: [number, number, number][] = [
          [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0],
        ];
        for (const [dx, dy, dz] of vizinhos) {
          const nx = wx + dx;
          const ny = y + dy;
          const nz = wz + dz;
          const nlx = lx + dx;
          const nlz = lz + dz;
          if (nlx >= 0 && nlx < CHUNK_SIZE && nlz >= 0 && nlz < CHUNK_SIZE) {
            if (blocks[((ny - WORLD_Y_MIN) * CHUNK_SIZE + nlz) * CHUNK_SIZE + nlx] === BLOCK_IDS.WATER) {
              bocaNaAgua = true;
              break;
            }
          } else if (dy === 0 && ny <= WATER_LEVEL && getTerrainHeight(nx, nz) < ny) {
            bocaNaAgua = true;
            break;
          }
        }
        if (bocaNaAgua) blocks[idx] = BLOCK_IDS.DIRT;
      }
    }
  }

  // Vila do Deserto por cima da vegetacao (casa inteira, sem
  // cacto/arbusto nascendo dentro dela).
  stampVilaDeserto(blocks, cx, cz);

  // Pirata e Cristal por último: navio, cidade fantasma e caverna
  // de cristal nascem inteiros, sem árvore/decoração por cima.
  stampNavioPirata(blocks, cx, cz);
  stampCidadeFantasma(blocks, cx, cz);
  stampCavernaCristal(blocks, cx, cz);
  stampBausGuardiao(blocks, cx, cz);
  stampPiramideFarao(blocks, cx, cz);
  stampIgluPoloNorte(blocks, cx, cz);
  stampGrutaGelada(blocks, cx, cz);
  stampPalafitasPantanal(blocks, cx, cz);
  stampCachoeiraPantanal(blocks, cx, cz);
  stampCachoeiraTropical(blocks, cx, cz, CACHOEIRA_TROPICAL.x, CACHOEIRA_TROPICAL.z, 1);
  stampCachoeiraTropical(blocks, cx, cz, CACHOEIRA_TROPICAL_2.x, CACHOEIRA_TROPICAL_2.z, 0.7);

  // 5. SEM FLUTUAR (28/12, pedido dele: árvore e arbustinho morto
  // flutuando): passada final no chunk pronto. Arbusto seco/flor/
  // cogumelo sem chão embaixo desce até o chão ou some; tronco de
  // árvore com ar embaixo ganha raiz até o chão (máx. 8) ou, se o
  // buraco é fundo demais (boca de caverna/ravina), a árvore não
  // nasce ali — tronco e copa da coluna somem juntos.
  {
    const idxDe = (lx: number, y: number, lz: number) =>
      ((y - WORLD_Y_MIN) * CHUNK_SIZE + lz) * CHUNK_SIZE + lx;
    const ehChao = (b: number) =>
      b !== BLOCK_IDS.AIR && b !== BLOCK_IDS.WATER && b !== BLOCK_IDS.LAVA;
    const plantinhas = new Set<number>([
      BLOCK_IDS.ARBUSTO_SECO, BLOCK_IDS.XIQUE_XIQUE, BLOCK_IDS.FLOR_CAMPO,
      BLOCK_IDS.COGUMELO_VERMELHO, BLOCK_IDS.COGUMELO_DOURADO,
      BLOCK_IDS.COGUMELO_SOMBRIO, BLOCK_IDS.FOLHA_OUTONO,
    ]);
    for (let lx = 0; lx < CHUNK_SIZE; lx++) {
      for (let lz = 0; lz < CHUNK_SIZE; lz++) {
        for (let y = WORLD_HEIGHT - 1; y > WORLD_Y_MIN + 1; y--) {
          const b = blocks[idxDe(lx, y, lz)];
          if (plantinhas.has(b)) {
            if (ehChao(blocks[idxDe(lx, y - 1, lz)])) continue;
            // Desce até achar chão (máx. 10); sem chão, some.
            let destino = -1;
            for (let yy = y - 1; yy >= Math.max(WORLD_Y_MIN + 1, y - 10); yy--) {
              if (ehChao(blocks[idxDe(lx, yy, lz)])) { destino = yy + 1; break; }
            }
            blocks[idxDe(lx, y, lz)] = BLOCK_IDS.AIR;
            if (destino > 0 && blocks[idxDe(lx, destino, lz)] === BLOCK_IDS.AIR) {
              blocks[idxDe(lx, destino, lz)] = b;
            }
          } else if (ehTroncoArvore(b) && !ehTroncoArvore(blocks[idxDe(lx, y - 1, lz)])) {
            // Base do tronco: precisa de chão logo embaixo.
            if (ehChao(blocks[idxDe(lx, y - 1, lz)])) continue;
            let chaoY = -1;
            for (let yy = y - 1; yy >= Math.max(WORLD_Y_MIN + 1, y - 8); yy--) {
              if (ehChao(blocks[idxDe(lx, yy, lz)])) { chaoY = yy; break; }
            }
            if (chaoY >= 0) {
              // Raiz: tronco desce até encostar no chão.
              for (let yy = y - 1; yy > chaoY; yy--) blocks[idxDe(lx, yy, lz)] = b;
            } else {
              // Buraco fundo: árvore inteira da coluna não nasce.
              for (let yy = y; yy < WORLD_HEIGHT; yy++) {
                const bb = blocks[idxDe(lx, yy, lz)];
                if (ehTroncoArvore(bb)) blocks[idxDe(lx, yy, lz)] = BLOCK_IDS.AIR;
              }
            }
          }
        }
      }
    }
  }

  // 6. BECOZINHO DAS CAVERNAS SINALIZADO (28/12): ele gostou das
  // cavernas e quer um becozinho pra ir pra lá. Na boca de cada
  // descida em espiral: entrada limpa (árvore não tampa), dois
  // postes de cerca com lampião e um caminhozinho de pedra
  // quebrada apontando pra boca. Mesma conta determinística da
  // descida, carimbado por último pra nada cobrir o sinal.
  {
    const CEL = 56;
    const startX = cx * CHUNK_SIZE;
    const startZ = cz * CHUNK_SIZE;
    for (let celX = Math.floor((startX - 52) / CEL); celX <= Math.floor((startX + CHUNK_SIZE + 52) / CEL); celX++) {
      for (let celZ = Math.floor((startZ - 52) / CEL); celZ <= Math.floor((startZ + CHUNK_SIZE + 52) / CEL); celZ++) {
        if (hash2D(celX * 7 + 101, celZ * 7 + 57) > 0.82) continue;
        const ex = celX * CEL + 8 + Math.floor(hash2D(celX * 13 + 3, celZ * 13 + 71) * 40);
        const ez = celZ * CEL + 8 + Math.floor(hash2D(celX * 17 + 43, celZ * 17 + 19) * 40);
        if (isProtectedFromCaves(ex, ez)) continue;
        if (ex >= -58 && ex <= -38 && ez >= -58 && ez <= -38) continue;
        if (ex >= -68 && ex <= -32 && ez >= 40 && ez <= 64) continue;
        if (Math.hypot(ex, ez) < 46) continue;
        if (Math.hypot(ex + 70, ez + 70) < 20) continue;
        const biome = getBiomeAt(ex, ez);
        if (biome === 'praia' || biome === 'pantanal' || biome === 'vulcao' || biome === 'vila') continue;
        const h = getTerrainHeight(ex, ez);
        if (h < 17) continue;
        const ang = hash2D(celX * 23 + 5, celZ * 23 + 37) * Math.PI * 2;
        // Boca limpa de novo (árvore nasceu depois da descida).
        for (let dx = -1; dx <= 1; dx++) {
          for (let dz = -1; dz <= 1; dz++) {
            for (let dy = 0; dy <= 4; dy++) {
              setLocal(blocks, cx, cz, ex + dx, h + dy, ez + dz, BLOCK_IDS.AIR);
            }
          }
        }
        // Postes com lampião dos dois lados da boca.
        const px = Math.round(Math.cos(ang + Math.PI / 2) * 2);
        const pz = Math.round(Math.sin(ang + Math.PI / 2) * 2);
        for (const lado of [1, -1]) {
          const postX = ex + px * lado;
          const postZ = ez + pz * lado;
          const postH = getTerrainHeight(postX, postZ);
          setLocal(blocks, cx, cz, postX, postH + 1, postZ, BLOCK_IDS.CERCA);
          setLocal(blocks, cx, cz, postX, postH + 2, postZ, BLOCK_IDS.CERCA);
          setLocal(blocks, cx, cz, postX, postH + 3, postZ, BLOCK_IDS.LANTERN);
        }
        // Caminhozinho de pedra quebrada chegando na boca.
        for (let i = 2; i <= 7; i++) {
          const camX = Math.round(ex - Math.cos(ang) * i);
          const camZ = Math.round(ez - Math.sin(ang) * i);
          const camH = getTerrainHeight(camX, camZ);
          if (camH <= WATER_LEVEL) continue;
          setLocal(blocks, cx, cz, camX, camH, camZ, BLOCK_IDS.PEDRA_QUEBRADA);
        }
      }
    }
  }

  return blocks;
}

function xIslandGrass(wx: number, _wz: number, h: number): boolean {
  return wx > 85 && h >= WATER_LEVEL + 4;
}

// Mina Abandonada fixa: galeria principal x -64..-36 (z 50..52, y 5..6),
// 3 ramais em z 44..60 (x -58, -50 e -42) e boca de entrada em (-36, 52)
// com poço até a superfície e água no fundo para amortecer a queda.

// Descida gigante da caverna (pedido do Gilberto: caverna enorme, bem
// funda e bem larga). A rede de cavernas por ruido ja se espalha pelo
// mapa inteiro conforme os chunks geram (largura pratica sem fim, sem
// escavar milhares de blocos de uma vez na memoria do celular); o que
// faltava era DESCER de verdade: boca na superficie e uma rampa larga
// em espiral descendo 1 bloco a cada 3 passos ate o Abismo em y 3,
// com salao grande no fundo, de chao de pedra. A rampa da para
// voltar subindo a pe (degrau de 1), sem cair em poco. Uma descida a
// cada celula de 56x56 blocos, fora de vila/cemiterio/mina/vulcao/
// praia/pantanal e longe do spawn, para nao furar construcao nem
// inundar de agua (caverna seca continua valendo).
function stampDescidaGigante(blocks: Uint16Array, cx: number, cz: number) {
  const startX = cx * CHUNK_SIZE;
  const startZ = cz * CHUNK_SIZE;
  const CEL = 56;
  const getLocal = (wx: number, wy: number, wz: number): number => {
    const lx = wx - startX;
    const lz = wz - startZ;
    if (lx < 0 || lx >= CHUNK_SIZE || lz < 0 || lz >= CHUNK_SIZE || wy < WORLD_Y_MIN || wy >= WORLD_HEIGHT) return -1;
    return blocks[((wy - WORLD_Y_MIN) * CHUNK_SIZE + lz) * CHUNK_SIZE + lx];
  };
  const areaIntocavel = (wx: number, wz: number) =>
    isProtectedFromCaves(wx, wz) ||
    (wx >= -58 && wx <= -38 && wz >= -58 && wz <= -38) || // cemiterio
    (wx >= -68 && wx <= -32 && wz >= 40 && wz <= 64); // mina abandonada
  for (let celX = Math.floor((startX - 52) / CEL); celX <= Math.floor((startX + CHUNK_SIZE + 52) / CEL); celX++) {
    for (let celZ = Math.floor((startZ - 52) / CEL); celZ <= Math.floor((startZ + CHUNK_SIZE + 52) / CEL); celZ++) {
      if (hash2D(celX * 7 + 101, celZ * 7 + 57) > 0.82) continue; // descida/becozinho da caverna (28/12: menos rara, ele quer achar a entrada)
      const ex = celX * CEL + 8 + Math.floor(hash2D(celX * 13 + 3, celZ * 13 + 71) * 40);
      const ez = celZ * CEL + 8 + Math.floor(hash2D(celX * 17 + 43, celZ * 17 + 19) * 40);
      if (areaIntocavel(ex, ez)) continue;
      if (Math.hypot(ex, ez) < 46) continue; // vila e arredores
      if (Math.hypot(ex + 70, ez + 70) < 20) continue; // spawn na Amazonia
      const biome = getBiomeAt(ex, ez);
      if (biome === 'praia' || biome === 'pantanal' || biome === 'vulcao' || biome === 'vila') continue;
      const h = getTerrainHeight(ex, ez);
      if (h < 17) continue;
      let ang = hash2D(celX * 23 + 5, celZ * 23 + 37) * Math.PI * 2;
      const giro = (hash2D(celX * 29 + 11, celZ * 29 + 53) > 0.5 ? 1 : -1) *
        (0.09 + hash2D(celX * 31 + 7, celZ * 31 + 61) * 0.07);
      let px = ex;
      let pz = ez;
      // A rampa desce ate a parte funda nova (Y -19), ligando a
      // superficie com o fundo novo andando, sem cair em poco.
      const passos = (h + 19) * 3;
      for (let passo = 0; passo <= passos; passo++) {
        const y = Math.max(-19, h - Math.floor(passo / 3));
        const bx = Math.round(px);
        const bz = Math.round(pz);
        // Nao abre a rampa para rio/mar nem fura area intocavel.
        if (!areaIntocavel(bx, bz) && (passo < 3 || getTerrainHeight(bx, bz) >= y + 1)) {
          for (let dx = -1; dx <= 1; dx++) {
            for (let dz = -1; dz <= 1; dz++) {
              for (let dy = 0; dy <= 2; dy++) {
                setLocal(blocks, cx, cz, bx + dx, y + dy, bz + dz, BLOCK_IDS.AIR);
              }
              // Chao da rampa firme mesmo cruzando caverna/lava.
              const chao = getLocal(bx + dx, y - 1, bz + dz);
              if (chao === BLOCK_IDS.AIR || chao === BLOCK_IDS.WATER || chao === BLOCK_IDS.LAVA) {
                setLocal(blocks, cx, cz, bx + dx, y - 1, bz + dz, y <= 6 ? BLOCK_IDS.STONE : BLOCK_IDS.DIRT);
              }
            }
          }
          if (passo === 0) {
            // Boca limpa: nada de arvore/bloco tampando a entrada.
            for (let dy = 3; dy <= 5; dy++) setLocal(blocks, cx, cz, bx, y + dy, bz, BLOCK_IDS.AIR);
          }
        }
        ang += giro;
        px += Math.cos(ang);
        pz += Math.sin(ang);
      }
      // Salao do fundo novo: elipsoide aberta em y -19..-15 no fim
      // da rampa, com chao de pedra profunda em y -20, caminhavel
      // sobre a rocha-mae de Y -24.
      const fx = Math.round(px);
      const fz = Math.round(pz);
      if (!areaIntocavel(fx, fz)) {
        for (let dx = -6; dx <= 6; dx++) {
          for (let dz = -6; dz <= 6; dz++) {
            const d2 = (dx * dx + dz * dz) / 36;
            if (d2 > 1) continue;
            const teto = d2 < 0.35 ? -15 : d2 < 0.7 ? -16 : -17;
            for (let y = -19; y <= teto; y++) {
              setLocal(blocks, cx, cz, fx + dx, y, fz + dz, BLOCK_IDS.AIR);
            }
            const chao = getLocal(fx + dx, -20, fz + dz);
            if (chao === BLOCK_IDS.AIR || chao === BLOCK_IDS.WATER || chao === BLOCK_IDS.LAVA) {
              setLocal(blocks, cx, cz, fx + dx, -20, fz + dz, BLOCK_IDS.PEDRA_PROFUNDA);
            }
          }
        }
      }
    }
  }
}

// ============================================================================
// Cavernas igual Minecraft, profundas (pedido do Gilberto, 2026-12-13:
// "Já pedi pra vc deixa as cavernas igual do Minecraft. Eu quero ela
// profunda"). Além dos túneis espaguete, cavernões queijo, descida em
// espiral e fundo de pedra que já existiam: ravinas abertas descendo da
// superfície até perto do fundo, masmorra com gerador de monstros e
// baú de tesouro, estalactites só no teto (chão livre pra andar),
// bolsões de musgo com
// fruta brilhante (secos — a caverna sem água dele continua valendo),
// pedra profunda escura embaixo e rocha-mãe inquebrável no fundo.
// Tudo determinístico por célula: a mesma ravina/masmorra aparece
// igual em qualquer chunk, sem costura, e só em chunk novo/regenerado
// (construção salva do jogador fica por cima, como sempre).
// ============================================================================

function areaCavernaIntocavel(wx: number, wz: number): boolean {
  return (
    isProtectedFromCaves(wx, wz) ||
    (wx >= -58 && wx <= -38 && wz >= -58 && wz <= -38) || // cemitério
    (wx >= -68 && wx <= -32 && wz >= 40 && wz <= 64) // mina abandonada
  );
}

/** Ravinas: fenda longa e estreita aberta na superfície, descendo
 *  até y 4..7, com parede de pedra/pedra profunda, minério exposto
 *  na parede e, no trecho mais fundo, poça de lava no chão. Uma
 *  ravina a cada célula de 80x80 (nem toda célula tem), fora da
 *  vila, do spawn, da praia/pantanal (não inunda) e do vulcão. */
function stampRavinas(blocks: Uint16Array, cx: number, cz: number) {
  const startX = cx * CHUNK_SIZE;
  const startZ = cz * CHUNK_SIZE;
  const CEL = 80;
  const getLocal = (wx: number, wy: number, wz: number): number => {
    const lx = wx - startX;
    const lz = wz - startZ;
    if (lx < 0 || lx >= CHUNK_SIZE || lz < 0 || lz >= CHUNK_SIZE || wy < WORLD_Y_MIN || wy >= WORLD_HEIGHT) return -1;
    return blocks[((wy - WORLD_Y_MIN) * CHUNK_SIZE + lz) * CHUNK_SIZE + lx];
  };
  for (let celX = Math.floor((startX - 60) / CEL); celX <= Math.floor((startX + CHUNK_SIZE + 60) / CEL); celX++) {
    for (let celZ = Math.floor((startZ - 60) / CEL); celZ <= Math.floor((startZ + CHUNK_SIZE + 60) / CEL); celZ++) {
      if (hash2D(celX * 11 + 301, celZ * 11 + 97) > 0.9) continue; // ravina rara (17/12)
      const ex = celX * CEL + 14 + Math.floor(hash2D(celX * 13 + 7, celZ * 13 + 41) * 52);
      const ez = celZ * CEL + 14 + Math.floor(hash2D(celX * 17 + 23, celZ * 17 + 3) * 52);
      if (areaCavernaIntocavel(ex, ez)) continue;
      if (Math.hypot(ex, ez) < 52) continue; // vila e arredores
      if (Math.hypot(ex + 70, ez + 70) < 24) continue; // spawn
      const biome = getBiomeAt(ex, ez);
      if (biome === 'praia' || biome === 'pantanal' || biome === 'vulcao' || biome === 'vila') continue;
      const ang = hash2D(celX * 19 + 5, celZ * 19 + 61) * Math.PI;
      const comp = 30 + hash2D(celX * 23 + 31, celZ * 23 + 13) * 26; // 30..56 de comprimento
      const dxu = Math.cos(ang);
      const dzu = Math.sin(ang);
      const ax = ex - dxu * comp / 2;
      const az = ez - dzu * comp / 2;
      const bx2 = ex + dxu * comp / 2;
      const bz2 = ez + dzu * comp / 2;
      for (let lx = 0; lx < CHUNK_SIZE; lx++) {
        const wx = startX + lx;
        for (let lz = 0; lz < CHUNK_SIZE; lz++) {
          const wz = startZ + lz;
          // Distância do ponto ao segmento da ravina + posição ao longo.
          const vx = bx2 - ax;
          const vz = bz2 - az;
          const t = Math.max(0, Math.min(1, ((wx - ax) * vx + (wz - az) * vz) / (vx * vx + vz * vz)));
          const px = ax + vx * t;
          const pz = az + vz * t;
          const dist = Math.hypot(wx - px, wz - pz);
          // Largura varia ao longo: pontas estreitas, meio largo (3..5).
          const largura = 1.1 + Math.sin(t * Math.PI) * (1.2 + hash2D(celX * 29, celZ * 29) * 0.9);
          if (dist > largura + 1) continue;
          if (areaCavernaIntocavel(wx, wz)) continue;
          const h = getTerrainHeight(wx, wz);
          if (h < 17) continue; // não abre para rio/mar
          const b2 = getBiomeAt(wx, wz);
          if (b2 === 'praia' || b2 === 'pantanal' || b2 === 'vulcao') continue;
          if (dist <= largura) {
            // Fundo da ravina: mais fundo no meio do comprimento e
            // no centro da largura, subindo nas bordas (parede íngreme).
            const fundoCentro = 4 + Math.floor(hash2D(celX * 31 + 3, celZ * 31 + 17) * 3); // 4..6
            const sobePonta = Math.floor(Math.abs(t - 0.5) * 10);
            const sobeBorda = Math.floor(Math.max(0, dist - largura * 0.45) * 3);
            const fundo = Math.min(h - 3, fundoCentro + sobePonta + sobeBorda);
            for (let y = fundo + 1; y <= h + 4; y++) {
              setLocal(blocks, cx, cz, wx, y, wz, BLOCK_IDS.AIR);
            }
            // Chão da ravina: pedra profunda, com poça de lava no
            // trecho central mais fundo.
            const chaoAtual = getLocal(wx, fundo, wz);
            if (chaoAtual === BLOCK_IDS.AIR || chaoAtual === BLOCK_IDS.WATER) {
              setLocal(blocks, cx, cz, wx, fundo, wz, BLOCK_IDS.PEDRA_PROFUNDA);
            }
            if (dist < largura * 0.45 && fundo <= 5 && t > 0.35 && t < 0.65 &&
                hash2D(wx * 3 + 5, wz * 3 + 9) > 0.45) {
              setLocal(blocks, cx, cz, wx, fundo, wz, BLOCK_IDS.LAVA);
              // Chão firme embaixo da poça (não fica lava flutuando
              // sobre caverna aberta).
              const embaixo = getLocal(wx, fundo - 1, wz);
              if (embaixo === BLOCK_IDS.AIR || embaixo === BLOCK_IDS.WATER) {
                setLocal(blocks, cx, cz, wx, fundo - 1, wz, BLOCK_IDS.PEDRA_PROFUNDA);
              }
            }
          } else {
            // Parede da ravina: pedra/pedra profunda com minério
            // exposto igual Minecraft (veio espalhado de sempre).
            for (let y = 3; y <= h; y++) {
              const atual = getLocal(wx, y, wz);
              if (atual !== BLOCK_IDS.STONE && atual !== BLOCK_IDS.DIRT &&
                  atual !== BLOCK_IDS.STONE && atual !== BLOCK_IDS.GRASS) continue;
              const veio = y <= 16 ? veioMinerioEm(wx, y, wz, b2) : BLOCK_IDS.STONE;
              if (veio !== BLOCK_IDS.STONE && y <= h - 4) {
                setLocal(blocks, cx, cz, wx, y, wz, veio);
              } else if (y <= 8) {
                setLocal(blocks, cx, cz, wx, y, wz, BLOCK_IDS.PEDRA_PROFUNDA);
              } else if (atual === BLOCK_IDS.GRASS || atual === BLOCK_IDS.DIRT) {
                setLocal(blocks, cx, cz, wx, y, wz, BLOCK_IDS.STONE);
              }
            }
          }
        }
      }
    }
  }
}

/** Masmorra estilo Minecraft: salinha de pedra quebrada e musgo com
 *  gerador de monstros no meio e baú(s) de tesouro nos cantos, bem
 *  fundo (chão y 4..6), com um túnel curto de entrada. Uma a cada
 *  célula de 64x64 (nem toda célula tem), fora das áreas fixas. */
function stampMasmorra(blocks: Uint16Array, cx: number, cz: number) {
  const startX = cx * CHUNK_SIZE;
  const startZ = cz * CHUNK_SIZE;
  const CEL = 64;
  for (let celX = Math.floor((startX - 24) / CEL); celX <= Math.floor((startX + CHUNK_SIZE + 24) / CEL); celX++) {
    for (let celZ = Math.floor((startZ - 24) / CEL); celZ <= Math.floor((startZ + CHUNK_SIZE + 24) / CEL); celZ++) {
      if (hash2D(celX * 37 + 211, celZ * 37 + 83) > 0.9) continue; // masmorra rara (17/12)
      const mx = celX * CEL + 12 + Math.floor(hash2D(celX * 41 + 7, celZ * 41 + 29) * 40);
      const mz = celZ * CEL + 12 + Math.floor(hash2D(celX * 43 + 19, celZ * 43 + 3) * 40);
      if (areaCavernaIntocavel(mx, mz)) continue;
      if (Math.hypot(mx, mz) < 48) continue;
      if (Math.hypot(mx + 70, mz + 70) < 22) continue;
      const biome = getBiomeAt(mx, mz);
      if (biome === 'praia' || biome === 'pantanal' || biome === 'vulcao' || biome === 'vila') continue;
      // Metade das masmorras mora na parte funda nova (chao
      // Y -20..-18, perto da rocha-mae), metade onde sempre foi.
      const chaoY = hash2D(celX * 61 + 19, celZ * 61 + 43) > 0.5
        ? -36 + Math.floor(hash2D(celX * 47 + 11, celZ * 47 + 53) * 3)
        : 4 + Math.floor(hash2D(celX * 47 + 11, celZ * 47 + 53) * 3);
      const meia = 3; // sala 7x7
      const parede = (wx: number, wy: number, wz: number) => {
        const r = hash3D(wx * 3 + 1, wy * 5 + 2, wz * 3 + 7);
        return r > 0.72 ? BLOCK_IDS.MUSGO_CAVERNA
          : r > 0.3 ? BLOCK_IDS.PEDRA_QUEBRADA
          : BLOCK_IDS.STONE;
      };
      for (let dx = -meia - 1; dx <= meia + 1; dx++) {
        for (let dz = -meia - 1; dz <= meia + 1; dz++) {
          const borda = Math.abs(dx) === meia + 1 || Math.abs(dz) === meia + 1;
          // Chão e teto da sala.
          setLocal(blocks, cx, cz, mx + dx, chaoY, mz + dz, parede(mx + dx, chaoY, mz + dz));
          setLocal(blocks, cx, cz, mx + dx, chaoY + 5, mz + dz, parede(mx + dx, chaoY + 5, mz + dz));
          for (let y = chaoY + 1; y <= chaoY + 4; y++) {
            setLocal(blocks, cx, cz, mx + dx, y, mz + dz,
              borda ? parede(mx + dx, y, mz + dz) : BLOCK_IDS.AIR);
          }
        }
      }
      // Gerador no meio sobre pedestal, baús nos cantos.
      setLocal(blocks, cx, cz, mx, chaoY + 1, mz, BLOCK_IDS.PEDRA_QUEBRADA);
      setLocal(blocks, cx, cz, mx, chaoY + 2, mz, BLOCK_IDS.GERADOR_MONSTROS);
      setLocal(blocks, cx, cz, mx - meia, chaoY + 1, mz - meia, BLOCK_IDS.CHEST);
      if (hash2D(celX * 53, celZ * 53) > 0.4) {
        setLocal(blocks, cx, cz, mx + meia, chaoY + 1, mz + meia, BLOCK_IDS.CHEST);
      }
      // Túnel curto de entrada numa direção, ligando na rede de
      // cavernas (ou para minerar até ela, igual Minecraft).
      const dirs: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      const [tdx, tdz] = dirs[Math.floor(hash2D(celX * 59 + 7, celZ * 59 + 31) * 4) % 4];
      for (let passo = meia + 1; passo <= meia + 11; passo++) {
        const tx = mx + tdx * passo;
        const tz = mz + tdz * passo;
        if (areaCavernaIntocavel(tx, tz)) break;
        for (let y = chaoY + 1; y <= chaoY + 3; y++) {
          setLocal(blocks, cx, cz, tx, y, tz, BLOCK_IDS.AIR);
          setLocal(blocks, cx, cz, tx + tdz, y, tz + tdx, BLOCK_IDS.AIR);
        }
        setLocal(blocks, cx, cz, tx, chaoY, tz, BLOCK_IDS.PEDRA_PROFUNDA);
        setLocal(blocks, cx, cz, tx + tdz, chaoY, tz + tdx, BLOCK_IDS.PEDRA_PROFUNDA);
      }
    }
  }
}

/** Detalhes da caverna: estalactite pendurada no teto (bolsões de
 *  dripstone) e bolsão exuberante seco de musgo com fruta brilhante
 *  pendurada. SEM estalagmite no chão (pedido do Gilberto,
 *  2026-12-13: "Tá atrapalhando muito pra andar") — o chão da
 *  caverna fica livre pra andar/correr, só o teto tem as pontas.
 *  Como a geração é determinística, caverna já explorada também
 *  nasce limpa ao regenerar o chunk; só fica estalagmite que o
 *  próprio jogador colocou à mão (edição salva por cima). */
function stampDetalhesCaverna(blocks: Uint16Array, cx: number, cz: number) {
  const startX = cx * CHUNK_SIZE;
  const startZ = cz * CHUNK_SIZE;
  const getLocal = (lx: number, wy: number, lz: number): number => {
    if (lx < 0 || lx >= CHUNK_SIZE || lz < 0 || lz >= CHUNK_SIZE || wy < WORLD_Y_MIN || wy >= WORLD_HEIGHT) return -1;
    return blocks[((wy - WORLD_Y_MIN) * CHUNK_SIZE + lz) * CHUNK_SIZE + lx];
  };
  const solido = (b: number) =>
    b !== BLOCK_IDS.AIR && b !== BLOCK_IDS.WATER && b !== BLOCK_IDS.LAVA && b !== -1;
  for (let lx = 0; lx < CHUNK_SIZE; lx++) {
    const wx = startX + lx;
    for (let lz = 0; lz < CHUNK_SIZE; lz++) {
      const wz = startZ + lz;
      if (areaCavernaIntocavel(wx, wz)) continue;
      const h = getTerrainHeight(wx, wz);
      const bolsoDrip = fbm2D(wx * 0.028 + 511.3, wz * 0.028 - 217.7, 2) > 0.6;
      const bolsoMusgo = fbm2D(wx * 0.024 - 331.9, wz * 0.024 + 149.1, 2) > 0.63;
      if (!bolsoDrip && !bolsoMusgo) continue;
      for (let y = WORLD_Y_MIN + 4; y <= Math.min(16, h - 3); y++) {
        if (getLocal(lx, y, lz) !== BLOCK_IDS.AIR) continue;
        const acima = getLocal(lx, y + 1, lz);
        const abaixo = getLocal(lx, y - 1, lz);
        const r = hash3D(wx * 7 + 13, y * 11 + 5, wz * 7 + 29);
        // Pendurado no teto, com pelo menos 2 de ar embaixo.
        if (solido(acima) && getLocal(lx, y - 1, lz) === BLOCK_IDS.AIR &&
            getLocal(lx, y - 2, lz) === BLOCK_IDS.AIR) {
          if (bolsoMusgo && r < 0.16) {
            setLocal(blocks, cx, cz, wx, y, wz, BLOCK_IDS.FRUTA_BRILHANTE);
            continue;
          }
          if (bolsoDrip && r >= 0.16 && r < 0.34) {
            setLocal(blocks, cx, cz, wx, y, wz, BLOCK_IDS.ESTALACTITE);
            continue;
          }
        }
        // Chão livre: nada de estalagmite subindo do chão (atrapalha
        // andar). Só o chão de musgo do bolsão exuberante continua,
        // que é o próprio bloco do piso, sem tropeço.
        if (solido(abaixo) && getLocal(lx, y + 1, lz) === BLOCK_IDS.AIR &&
            getLocal(lx, y + 2, lz) === BLOCK_IDS.AIR) {
          // Chão de musgo no bolsão exuberante.
          if (bolsoMusgo && r < 0.55 &&
              (abaixo === BLOCK_IDS.STONE || abaixo === BLOCK_IDS.DIRT ||
               abaixo === BLOCK_IDS.STONE)) {
            setLocal(blocks, cx, cz, wx, y - 1, wz, BLOCK_IDS.MUSGO_CAVERNA);
          }
        }
      }
    }
  }
}

export const MINA_ABANDONADA = { x0: -64, x1: -36, z0: 44, z1: 60, yChao: 4, yTet: 6 };

function stampMinaAbandonada(blocks: Uint16Array, cx: number, cz: number) {
  const startX = cx * CHUNK_SIZE;
  const startZ = cz * CHUNK_SIZE;
  const inRange = (wx: number, wz: number) =>
    wx >= MINA_ABANDONADA.x0 - 16 && wx <= MINA_ABANDONADA.x1 + 16 &&
    wz >= MINA_ABANDONADA.z0 - 16 && wz <= MINA_ABANDONADA.z1 + 16;
  if (!inRange(startX, startZ) && !inRange(startX + CHUNK_SIZE, startZ + CHUNK_SIZE)) return;
  const oreDaParede = (wx: number, wy: number, wz: number): number =>
    // Mesmos veios espalhados da caverna: nada de minério tudo junto
    // na parede da mina (antes era sorteio bloco a bloco, 42% minério).
    veioMinerioEm(wx, wy, wz, 'serra');
  const escorar = (wx: number, wy: number, wz: number) => {
    // Poste de madeira + viga no teto + tocha de 4 em 4 blocos
    setLocal(blocks, cx, cz, wx, wy, wz, BLOCK_IDS.LOG_PAU_BRASIL);
    setLocal(blocks, cx, cz, wx, wy + 2, wz, BLOCK_IDS.LOG_PAU_BRASIL);
    if (Math.abs(wx + wz) % 8 === 0) setLocal(blocks, cx, cz, wx, wy + 1, wz, BLOCK_IDS.LANTERN);
  };
  for (let lx = 0; lx < CHUNK_SIZE; lx++) {
    const wx = startX + lx;
    for (let lz = 0; lz < CHUNK_SIZE; lz++) {
      const wz = startZ + lz;
      const naGaleria = wx >= MINA_ABANDONADA.x0 && wx <= MINA_ABANDONADA.x1 && wz >= 50 && wz <= 52;
      const noRamal =
        (wx >= -59 && wx <= -57 && wz >= MINA_ABANDONADA.z0 && wz <= MINA_ABANDONADA.z1) ||
        (wx >= -51 && wx <= -49 && wz >= MINA_ABANDONADA.z0 && wz <= MINA_ABANDONADA.z1) ||
        (wx >= -43 && wx <= -41 && wz >= MINA_ABANDONADA.z0 && wz <= MINA_ABANDONADA.z1);
      if (naGaleria || noRamal) {
        // Chão de tábuas, galeria aberta e minério nas paredes laterais
        setLocal(blocks, cx, cz, wx, MINA_ABANDONADA.yChao, wz, BLOCK_IDS.WOOD_PLANKS);
        for (let y = MINA_ABANDONADA.yChao + 1; y <= MINA_ABANDONADA.yTet; y++) {
          setLocal(blocks, cx, cz, wx, y, wz, BLOCK_IDS.AIR);
        }
        if (naGaleria && (wx + 36) % 6 === 0) {
          escorar(wx, MINA_ABANDONADA.yChao + 1, 50);
          escorar(wx, MINA_ABANDONADA.yChao + 1, 52);
        }
        if (noRamal && (wz - 44) % 6 === 0) {
          const ex = wx >= -59 && wx <= -57 ? -59 : wx >= -51 && wx <= -49 ? -51 : -43;
          escorar(ex, MINA_ABANDONADA.yChao + 1, wz);
          escorar(ex + 2, MINA_ABANDONADA.yChao + 1, wz);
        }
        for (const [dx, dz] of [[-1, 0], [1, 0], [0, -1], [0, 1]] as const) {
          const px = wx + dx;
          const pz = wz + dz;
          if (px < startX || px >= startX + CHUNK_SIZE || pz < startZ || pz >= startZ + CHUNK_SIZE) continue;
          for (let y = MINA_ABANDONADA.yChao + 1; y <= MINA_ABANDONADA.yTet; y++) {
            const idx = ((y - WORLD_Y_MIN) * CHUNK_SIZE + (pz - startZ)) * CHUNK_SIZE + (px - startX);
            if (blocks[idx] === BLOCK_IDS.STONE || blocks[idx] === BLOCK_IDS.DIRT) {
              blocks[idx] = oreDaParede(px, y, pz);
            }
          }
        }
      }
      // Mina abandonada explorável (pedido do Gilberto): trilhos na
      // galeria e nos ramais, carrinhos de mina (alguns com baú de
      // itens especiais), baús no fim dos ramais e teias de aranha.
      {
        const yM = MINA_ABANDONADA.yChao + 1;
        const carrinhos: Record<string, typeof BLOCK_IDS.CARRINHO_MINA | typeof BLOCK_IDS.CARRINHO_BAU> = {
          '-60,51': BLOCK_IDS.CARRINHO_MINA,
          '-46,51': BLOCK_IDS.CARRINHO_BAU,
          '-58,47': BLOCK_IDS.CARRINHO_BAU,
          '-50,57': BLOCK_IDS.CARRINHO_MINA,
          '-42,47': BLOCK_IDS.CARRINHO_BAU,
        };
        const bausDaMina = new Set(['-64,51', '-57,59', '-49,45', '-41,59']);
        const teias = new Set(['-63,50', '-55,52', '-47,50', '-39,52', '-59,45', '-51,59', '-43,45', '-41,59']);
        const chave = `${wx},${wz}`;
        const trilhoGaleria = wz === 51 && wx >= -63 && wx <= -38;
        const trilhoRamal =
          (wx === -58 || wx === -50 || wx === -42) && wz >= 45 && wz <= 59;
        if (carrinhos[chave] !== undefined) {
          setLocal(blocks, cx, cz, wx, yM, wz, carrinhos[chave]);
        } else if (bausDaMina.has(chave)) {
          setLocal(blocks, cx, cz, wx, yM, wz, BLOCK_IDS.CHEST);
        } else if (trilhoGaleria || trilhoRamal) {
          setLocal(blocks, cx, cz, wx, yM, wz, BLOCK_IDS.TRILHO);
        }
        if (teias.has(chave) && !bausDaMina.has(chave)) {
          setLocal(blocks, cx, cz, wx, MINA_ABANDONADA.yTet, wz, BLOCK_IDS.TEIA);
        }
      }
      // Boca da mina: poço 2x2 em (-36, 52) da superfície até a galeria.
      // Sem água no fundo (caverna seca, pedido do Gilberto): chão de
      // tábuas e degraus de tábua alternando nos cantos para descer e
      // subir sem tomar dano de queda, igual ao poço do cemitério.
      if (wx >= -37 && wx <= -36 && wz >= 51 && wz <= 52) {
        const h = getTerrainHeight(wx, wz);
        for (let y = MINA_ABANDONADA.yChao + 1; y <= h; y++) {
          setLocal(blocks, cx, cz, wx, y, wz, BLOCK_IDS.AIR);
        }
        setLocal(blocks, cx, cz, wx, MINA_ABANDONADA.yChao, wz, BLOCK_IDS.WOOD_PLANKS);
        const cantos: [number, number][] = [[-37, 51], [-36, 52], [-37, 52], [-36, 51]];
        let degrau = 0;
        for (let y = MINA_ABANDONADA.yChao + 2; y < h; y += 2) {
          const [sx, sz] = cantos[degrau % cantos.length];
          if (wx === sx && wz === sz) {
            setLocal(blocks, cx, cz, wx, y, wz, BLOCK_IDS.WOOD_PLANKS);
          }
          degrau++;
        }
      }
      // Túneis procedurais: 1 túnel curto por chunk sortudo, longe da vila,
      // só furando pedra/terra (nunca o céu nem a água).
      if (hash2D(cx * 13 + 5, cz * 13 + 9) > 0.93 && Math.abs(wx) > 40 && Math.abs(wz) > 40) {
        const tz = startZ + 8;
        if (wz === tz || wz === tz + 1) {
          for (let y = 5; y <= 6; y++) {
            const idx = ((y - WORLD_Y_MIN) * CHUNK_SIZE + lz) * CHUNK_SIZE + lx;
            if (blocks[idx] === BLOCK_IDS.STONE || blocks[idx] === BLOCK_IDS.DIRT) {
              blocks[idx] = BLOCK_IDS.AIR;
            }
          }
          const idxChao = ((4 - WORLD_Y_MIN) * CHUNK_SIZE + lz) * CHUNK_SIZE + lx;
          if (blocks[idxChao] === BLOCK_IDS.STONE || blocks[idxChao] === BLOCK_IDS.DIRT) {
            blocks[idxChao] = BLOCK_IDS.WOOD_PLANKS;
          }
          if ((wx - startX) % 5 === 0) {
            setLocal(blocks, cx, cz, wx, 5, tz, BLOCK_IDS.LOG_PAU_BRASIL);
            setLocal(blocks, cx, cz, wx, 5, tz + 1, BLOCK_IDS.LOG_PAU_BRASIL);
          }
        }
      }
    }
  }
}

/** Minas abandonadas ESPALHADAS igual Minecraft (pesquisa 14/12):
 *  alem da mina fixa com nome, o subsolo inteiro tem redes de
 *  tuneis 3x3 com madeira de escoramento, trilhos quebrados,
 *  carrinhos com bau de loot, teias e um gerador de monstros
 *  escondido nas teias no fim de um ramal. Uma rede a cada celula
 *  de 72x72 (nem toda celula tem), em profundidades variadas
 *  (chao Y 6, -2, -10 ou -18), fora de vila/capital/cemiterio/
 *  mina fixa/spawn/vulcao/praia/pantanal. Deterministico por
 *  celula: a mesma mina aparece igual em qualquer chunk, sem
 *  costura; construcao salva do jogador fica por cima. */
function stampMinasEspalhadas(blocks: Uint16Array, cx: number, cz: number) {
  const startX = cx * CHUNK_SIZE;
  const startZ = cz * CHUNK_SIZE;
  const CEL = 72;
  const getLocal = (wx: number, wy: number, wz: number): number => {
    const lx = wx - startX;
    const lz = wz - startZ;
    if (lx < 0 || lx >= CHUNK_SIZE || lz < 0 || lz >= CHUNK_SIZE || wy < WORLD_Y_MIN || wy >= WORLD_HEIGHT) return -1;
    return blocks[((wy - WORLD_Y_MIN) * CHUNK_SIZE + lz) * CHUNK_SIZE + lx];
  };
  for (let celX = Math.floor((startX - 64) / CEL); celX <= Math.floor((startX + CHUNK_SIZE + 64) / CEL); celX++) {
    for (let celZ = Math.floor((startZ - 64) / CEL); celZ <= Math.floor((startZ + CHUNK_SIZE + 64) / CEL); celZ++) {
      if (hash2D(celX * 7 + 401, celZ * 7 + 173) > 0.85) continue; // mina espalhada rara (17/12)
      const mx = celX * CEL + 18 + Math.floor(hash2D(celX * 11 + 3, celZ * 11 + 71) * 36);
      const mz = celZ * CEL + 18 + Math.floor(hash2D(celX * 13 + 43, celZ * 13 + 19) * 36);
      if (areaCavernaIntocavel(mx, mz)) continue;
      if (Math.hypot(mx, mz) < 56) continue;
      if (Math.hypot(mx + 70, mz + 70) < 28) continue;
      const biome = getBiomeAt(mx, mz);
      if (biome === 'praia' || biome === 'pantanal' || biome === 'vulcao' || biome === 'vila') continue;
      const chaoY = [-18, -26, -34, -42][Math.floor(hash2D(celX * 17 + 7, celZ * 17 + 53) * 4) % 4]; // mina so funda
      const eixoX = hash2D(celX * 19 + 31, celZ * 19 + 7) > 0.5;
      const compMain = 34 + Math.floor(hash2D(celX * 23 + 13, celZ * 23 + 41) * 14); // 34..47
      // Segmentos: galeria principal + 2-3 ramais perpendiculares.
      type Seg = { x0: number; z0: number; dx: number; dz: number; comp: number; ramal: boolean };
      const segs: Seg[] = [{
        x0: eixoX ? mx - Math.floor(compMain / 2) : mx,
        z0: eixoX ? mz : mz - Math.floor(compMain / 2),
        dx: eixoX ? 1 : 0, dz: eixoX ? 0 : 1, comp: compMain, ramal: false,
      }];
      const nRamais = 2 + (hash2D(celX * 29 + 5, celZ * 29 + 61) > 0.5 ? 1 : 0);
      for (let r = 0; r < nRamais; r++) {
        const aoLongo = Math.floor(compMain * (0.25 + 0.25 * r + hash2D(celX * 31 + r, celZ * 31 + r * 7) * 0.12));
        const lado = hash2D(celX * 37 + r * 3, celZ * 37 + r * 11) > 0.5 ? 1 : -1;
        const comp = 16 + Math.floor(hash2D(celX * 41 + r, celZ * 41 + r * 13) * 14);
        segs.push({
          x0: eixoX ? mx - Math.floor(compMain / 2) + aoLongo : mx,
          z0: eixoX ? mz : mz - Math.floor(compMain / 2) + aoLongo,
          dx: eixoX ? 0 : lado, dz: eixoX ? lado : 0, comp, ramal: true,
        });
      }
      const por = (wx: number, wy: number, wz: number, id: number) => {
        if (areaCavernaIntocavel(wx, wz)) return;
        if (wy <= WORLD_Y_MIN) return; // nada em cima/na rocha-mae
        setLocal(blocks, cx, cz, wx, wy, wz, id as never);
      };
      segs.forEach((seg, si) => {
        for (let passo = 0; passo < seg.comp; passo++) {
          const px = seg.x0 + seg.dx * passo;
          const pz = seg.z0 + seg.dz * passo;
          const perpX = seg.dz;
          const perpZ = seg.dx;
          for (let lado = -1; lado <= 1; lado++) {
            const wx = px + perpX * lado;
            const wz = pz + perpZ * lado;
            // Chao de tabuas (ponte sobre caverna) + tunel 3 de altura.
            por(wx, chaoY, wz, BLOCK_IDS.WOOD_PLANKS);
            for (let y = chaoY + 1; y <= chaoY + 3; y++) por(wx, y, wz, BLOCK_IDS.AIR);
            // Pilar de apoio descendo quando o tunel cruza caverna.
            if (lado !== 0 && passo % 5 === 0) {
              for (let y = chaoY - 1; y >= Math.max(WORLD_Y_MIN + 1, chaoY - 6); y--) {
                const atual = getLocal(wx, y, wz);
                if (atual !== BLOCK_IDS.AIR && atual !== BLOCK_IDS.WATER && atual !== -1) break;
                por(wx, y, wz, BLOCK_IDS.LOG_PAU_BRASIL);
              }
            }
            // Minerio exposto na parede do tunel (veios de sempre).
            for (const [ox, oz] of [[perpX, perpZ], [-perpX, -perpZ]] as const) {
              if (lado !== (ox === perpX && oz === perpZ ? 1 : -1)) continue;
              const paredeX = wx + ox;
              const paredeZ = wz + oz;
              for (let y = chaoY + 1; y <= chaoY + 3; y++) {
                const atual = getLocal(paredeX, y, paredeZ);
                if (atual === BLOCK_IDS.STONE || atual === BLOCK_IDS.STONE || atual === BLOCK_IDS.DIRT) {
                  const veio = veioMinerioEm(paredeX, y, paredeZ, getBiomeAt(paredeX, paredeZ));
                  if (veio !== BLOCK_IDS.STONE) por(paredeX, y, paredeZ, veio);
                }
              }
            }
          }
          // Escoramento de 5 em 5: postes + viga + lampiao.
          if (passo % 5 === 2) {
            for (const lado of [-1, 1]) {
              const wx = px + perpX * lado;
              const wz = pz + perpZ * lado;
              por(wx, chaoY + 1, wz, BLOCK_IDS.LOG_PAU_BRASIL);
              por(wx, chaoY + 2, wz, BLOCK_IDS.LOG_PAU_BRASIL);
              por(wx, chaoY + 3, wz, BLOCK_IDS.WOOD_PLANKS);
            }
            por(px, chaoY + 3, pz, BLOCK_IDS.WOOD_PLANKS);
            if (passo % 10 === 2) por(px, chaoY + 2, pz, BLOCK_IDS.LANTERN);
          }
          // Trilho quebrado no meio (com falhas, igual Minecraft).
          if (hash3D(px * 3 + si, chaoY, pz * 3) > 0.28) {
            por(px, chaoY + 1, pz, BLOCK_IDS.TRILHO);
          }
          // Teia de vez em quando no canto alto.
          if (hash3D(px * 7 + 1, chaoY + 3, pz * 7 + 5) > 0.93) {
            por(px + perpX, chaoY + 3, pz + perpZ, BLOCK_IDS.TEIA);
          }
          // Carrinho com bau em pontos deterministicos da galeria.
          if (!seg.ramal && (passo === Math.floor(seg.comp * 0.3) || passo === Math.floor(seg.comp * 0.72))) {
            por(px, chaoY + 1, pz, BLOCK_IDS.CARRINHO_BAU);
          }
          if (seg.ramal && passo === seg.comp - 2) {
            por(px, chaoY + 1, pz, BLOCK_IDS.CHEST);
          }
        }
        // Fim do ultimo ramal: gerador escondido nas teias.
        if (seg.ramal && si === segs.length - 1) {
          const ex = seg.x0 + seg.dx * (seg.comp - 1);
          const ez = seg.z0 + seg.dz * (seg.comp - 1);
          por(ex, chaoY + 1, ez, BLOCK_IDS.GERADOR_MONSTROS);
          por(ex + seg.dz, chaoY + 2, ez + seg.dx, BLOCK_IDS.TEIA);
          por(ex - seg.dz, chaoY + 2, ez - seg.dx, BLOCK_IDS.TEIA);
          por(ex, chaoY + 3, ez, BLOCK_IDS.TEIA);
        }
      });
    }
  }
}



/** Vila do Deserto (pedido do Gilberto 16/12): vila de arenito/adobe
 *  dentro do deserto fixo, a oeste do oasis — pracinha com poco,
 *  casas de teto plano, forja do ferreiro e barraca de loja.
 *  Aldeoes do deserto moram aqui (npcs.ts). Deterministica: a mesma
 *  vila em qualquer chunk, sem costura. */
function stampVilaDeserto(blocks: Uint16Array, cx: number, cz: number) {
  const startX = cx * CHUNK_SIZE;
  const startZ = cz * CHUNK_SIZE;
  if (startX + CHUNK_SIZE < -322 || startX > -262 || startZ + CHUNK_SIZE < -56 || startZ > 8) return;
  const Y = VILA_DESERTO.y; // piso da vila (superficie do plato)
  const S = (wx: number, wy: number, wz: number, id: BlockId) =>
    setLocal(blocks, cx, cz, wx, wy, wz, id);
  // Limpa o ar da vila (cacto/arbusto nao nasce dentro de casa).
  for (let wx = Math.max(startX, -320); wx < Math.min(startX + CHUNK_SIZE, -264); wx++) {
    for (let wz = Math.max(startZ, -54); wz < Math.min(startZ + CHUNK_SIZE, 6); wz++) {
      for (let y = Y + 1; y <= Y + 12; y++) S(wx, y, wz, BLOCK_IDS.AIR);
    }
  }
  // Ruas de arenito cruzando a pracinha.
  for (let wz = -50; wz <= 2; wz++) {
    for (let wx = -293; wx <= -291; wx++) S(wx, Y, wz, BLOCK_IDS.ARENITO);
  }
  for (let wx = -316; wx <= -268; wx++) {
    for (let wz = -25; wz <= -23; wz++) S(wx, Y, wz, BLOCK_IDS.ARENITO);
  }
  // Pracinha quadriculada em volta do poco.
  for (let wx = -299; wx <= -285; wx++) {
    for (let wz = -31; wz <= -17; wz++) {
      S(wx, Y, wz, (wx + wz) % 2 === 0 ? BLOCK_IDS.CALCADA : BLOCK_IDS.ARENITO);
    }
  }
  // Casa do deserto: parede de arenito/taipa, teto PLANO com
  // platibanda, porta, janela, lampiao, bau e fornalha dentro.
  const casa = (hx: number, hz: number, w: number, d: number, parede: BlockId, portaNorte: boolean) => {
    const baseY = Y + 1;
    for (let dx = 0; dx < w; dx++) {
      for (let dz = 0; dz < d; dz++) {
        S(hx + dx, Y, hz + dz, BLOCK_IDS.ARENITO); // piso
        for (let y = 0; y < 4; y++) {
          const borda = dx === 0 || dx === w - 1 || dz === 0 || dz === d - 1;
          if (!borda) { S(hx + dx, baseY + y, hz + dz, BLOCK_IDS.AIR); continue; }
          const dzPorta = portaNorte ? 0 : d - 1;
          if (dz === dzPorta && dx === Math.floor(w / 2) && y <= 1) {
            S(hx + dx, baseY + y, hz + dz, y === 0 ? BLOCK_IDS.PORTA : BLOCK_IDS.PORTA_CIMA);
            continue;
          }
          if (y === 1 && (dx === 1 || dx === w - 2) && (dz === 0 || dz === d - 1)) {
            S(hx + dx, baseY + y, hz + dz, BLOCK_IDS.GLASS);
            continue;
          }
          S(hx + dx, baseY + y, hz + dz, parede);
        }
        S(hx + dx, baseY + 4, hz + dz, BLOCK_IDS.ARENITO); // teto plano
      }
    }
    for (let dx = -1; dx <= w; dx++) {
      for (const dz of [-1, d]) S(hx + dx, baseY + 4, hz + dz, BLOCK_IDS.TABUA_ESCURA);
    }
    for (let dz = -1; dz <= d; dz++) {
      for (const dx of [-1, w]) S(hx + dx, baseY + 4, hz + dz, BLOCK_IDS.TABUA_ESCURA);
    }
    for (let dx = 0; dx < w; dx++) {
      for (const dz of [0, d - 1]) S(hx + dx, baseY + 5, hz + dz, parede);
    }
    for (let dz = 0; dz < d; dz++) {
      for (const dx of [0, w - 1]) S(hx + dx, baseY + 5, hz + dz, parede);
    }
    S(hx + Math.floor(w / 2), baseY + 3, hz + Math.floor(d / 2), BLOCK_IDS.LANTERN);
    S(hx + 1, baseY, hz + 1, BLOCK_IDS.CHEST);
    S(hx + w - 2, baseY, hz + 1, BLOCK_IDS.FURNACE);
  };
  casa(-315, -48, 7, 6, BLOCK_IDS.ARENITO, false);
  casa(-303, -48, 6, 5, BLOCK_IDS.PAREDE_TAIPA, false);
  casa(-285, -48, 7, 6, BLOCK_IDS.ARENITO, false);
  casa(-273, -48, 6, 5, BLOCK_IDS.PAREDE_TAIPA, false);
  casa(-315, -8, 7, 6, BLOCK_IDS.PAREDE_TAIPA, true);
  casa(-303, -8, 6, 5, BLOCK_IDS.ARENITO, true);
  casa(-285, -8, 7, 6, BLOCK_IDS.PAREDE_TAIPA, true);
  casa(-273, -8, 6, 5, BLOCK_IDS.ARENITO, true);
  casa(-315, -36, 7, 6, BLOCK_IDS.ARENITO, false); // ferreiro
  casa(-276, -36, 7, 6, BLOCK_IDS.ARENITO, false); // loja
  // Quintal do ferreiro: fornalhas, churrasqueira e mesa.
  S(-307, Y + 1, -34, BLOCK_IDS.FURNACE);
  S(-307, Y + 1, -32, BLOCK_IDS.FURNACE);
  S(-307, Y + 1, -30, BLOCK_IDS.GRILL);
  S(-306, Y + 1, -34, BLOCK_IDS.MESA_CONSTRUCAO);
  S(-306, Y + 1, -30, BLOCK_IDS.CHEST);
  // Barraca da loja na pracinha.
  for (let dx = 0; dx < 4; dx++) S(-286 + dx, Y + 1, -20, BLOCK_IDS.TABUA_ESCURA);
  for (const [px, pz] of [[-286, -22], [-283, -22], [-286, -19], [-283, -19]] as const) {
    for (let y = 1; y <= 3; y++) S(px, Y + y, pz, BLOCK_IDS.CERCA);
  }
  for (let dx = -1; dx <= 4; dx++) {
    for (let dz = -1; dz <= 2; dz++) S(-286 + dx, Y + 4, -21 + dz, BLOCK_IDS.CLAY_TILE);
  }
  S(-285, Y + 1, -21, BLOCK_IDS.CHEST);
  S(-284, Y + 1, -21, BLOCK_IDS.GRILL);
  // Poco da pracinha: anel de arenito, agua dentro, telhadinho.
  for (let dx = -2; dx <= 2; dx++) {
    for (let dz = -2; dz <= 2; dz++) {
      const borda = Math.abs(dx) === 2 || Math.abs(dz) === 2;
      if (borda) {
        S(VILA_DESERTO.x + dx, Y + 1, VILA_DESERTO.z + dz, BLOCK_IDS.ARENITO);
        S(VILA_DESERTO.x + dx, Y + 2, VILA_DESERTO.z + dz, BLOCK_IDS.ARENITO);
      } else {
        // Agua em Y+1 (acima do terreno): em Y a regra da caverna
        // seca apagava o poco por causa do telhadinho por cima.
        S(VILA_DESERTO.x + dx, Y, VILA_DESERTO.z + dz, BLOCK_IDS.ARENITO);
        S(VILA_DESERTO.x + dx, Y + 1, VILA_DESERTO.z + dz, BLOCK_IDS.WATER);
      }
    }
  }
  for (const [px, pz] of [[-294, -26], [-290, -26], [-294, -22], [-290, -22]] as const) {
    for (let y = 3; y <= 5; y++) S(px, Y + y, pz, BLOCK_IDS.TABUA_ESCURA);
  }
  for (let dx = -3; dx <= 3; dx++) {
    for (let dz = -3; dz <= 3; dz++) {
      S(VILA_DESERTO.x + dx, Y + 6, VILA_DESERTO.z + dz, BLOCK_IDS.CLAY_TILE);
    }
  }
  S(VILA_DESERTO.x, Y + 5, VILA_DESERTO.z, BLOCK_IDS.LANTERN);
  for (const [px, pz] of [[-299, -31], [-285, -31], [-299, -17], [-285, -17],
      [-293, -44], [-291, -4], [-310, -24], [-274, -24]] as const) {
    S(px, Y + 1, pz, BLOCK_IDS.CERCA);
    S(px, Y + 2, pz, BLOCK_IDS.CERCA);
    S(px, Y + 3, pz, BLOCK_IDS.LANTERN);
  }
  for (const [px, pz] of [[-318, -50], [-267, -50], [-318, 1], [-267, 1], [-300, -40], [-284, -40]] as const) {
    stampCactoDeserto(blocks, cx, cz, px, Y, pz);
  }
}

// =====================================================================
// Pirata e Cristal (pedido do Gilberto, 14/12): Navio Pirata com
// capitão fantasma e baú de ouro, Caverna de Cristal brilhante com
// Minério Estrela, Cidade Fantasma do Sertão com loot raro à noite.
// (A Chuva de Meteoros é evento do motor, em worldEngine.ts.)
// =====================================================================
export const NAVIO_PIRATA = {
  x: 168, z: -64, deckY: 17,
  bau: { x: 158, y: 17, z: -64 },
  capitao: { x: 165, y: 17, z: -64 },
};
export const CIDADE_FANTASMA = {
  x: -160, z: 40, y: 19,
  baus: [
    { x: -170, y: 20, z: 32 },
    { x: -150, y: 20, z: 34 },
    { x: -160, y: 20, z: 50 },
  ],
};
export const CAVERNA_CRISTAL = {
  x: 38, z: 110, chaoY: 2,
  entrada: { x: 38, z: 80 },
};

// BAU GUARDIAO (imagem do Gilberto, 15/12): 4 tipos lendarios, cada
// um guardando um bau lendario trancado (so abre com a Chave do Bau
// Guardiao na mao; forcar = modo furia). Ouro no Navio Pirata,
// Cristal na Caverna de Cristal, Lava no pe do Vulcao, Sombrio na
// Cidade Fantasma.
export const BAUS_GUARDIAO = [
  { tipo: 'ouro', nome: 'Baú Guardião de Ouro', bau: { x: 158, y: 17, z: -64 }, guarda: { x: 161, y: 17, z: -61 } },
  { tipo: 'cristal', nome: 'Baú Guardião de Cristal', bau: { x: 38, y: 3, z: 116 }, guarda: { x: 35, y: 3, z: 113 } },
  { tipo: 'lava', nome: 'Baú Guardião de Lava', bau: { x: -124, y: 19, z: 150 }, guarda: { x: -121, y: 19, z: 147 } },
  { tipo: 'sombrio', nome: 'Baú Guardião Sombrio', bau: { x: -160, y: 20, z: 50 }, guarda: { x: -157, y: 20, z: 47 } },
] as const;

function stampBausGuardiao(blocks: Uint16Array, cx: number, cz: number) {
  // Bau lendario no fundo do salao da Caverna de Cristal.
  setLocal(blocks, cx, cz, 38, 3, 116, BLOCK_IDS.CHEST);
  setLocal(blocks, cx, cz, 38, 4, 116, BLOCK_IDS.AIR);
  // Santuario de lava no pe do Vulcao: plataforma de basalto/pedra
  // vulcanica, bau no meio, pilares com lanternas.
  for (let dx = -3; dx <= 3; dx++) for (let dz = -3; dz <= 3; dz++) {
    for (let y = 14; y <= 17; y++) setLocal(blocks, cx, cz, -124 + dx, y, 150 + dz, BLOCK_IDS.BASALT);
    setLocal(blocks, cx, cz, -124 + dx, 18, 150 + dz,
      (Math.abs(dx) === 3 || Math.abs(dz) === 3) ? BLOCK_IDS.BASALT : BLOCK_IDS.STONE);
    for (let y = 19; y <= 23; y++) setLocal(blocks, cx, cz, -124 + dx, y, 150 + dz, BLOCK_IDS.AIR);
  }
  for (const [px, pz] of [[-127, 147], [-121, 147], [-127, 153], [-121, 153]] as const) {
    for (let y = 19; y <= 21; y++) setLocal(blocks, cx, cz, px, y, pz, BLOCK_IDS.BASALT);
    setLocal(blocks, cx, cz, px, 22, pz, BLOCK_IDS.LANTERN);
  }
  setLocal(blocks, cx, cz, -124, 19, 150, BLOCK_IDS.CHEST);
}

function stampNavioPirata(blocks: Uint16Array, cx: number, cz: number) {
  const { x: cxNavio, z: czNavio } = NAVIO_PIRATA;
  // Casco: proa a leste (x+), popa a oeste. Convés em y16 (pisa y17).
  for (let x = cxNavio - 15; x <= cxNavio + 15; x++) {
    const t = (x - (cxNavio - 15)) / 30; // 0 popa .. 1 proa
    const meiaLargura = t > 0.82 ? Math.max(1, Math.round(5 * (1 - (t - 0.82) / 0.18))) : 5;
    for (let dz = -meiaLargura; dz <= meiaLargura; dz++) {
      const z = czNavio + dz;
      const borda = Math.abs(dz) === meiaLargura || x === cxNavio - 15 || x === cxNavio + 15;
      for (let y = 12; y <= 15; y++) {
        if (borda || y === 12) setLocal(blocks, cx, cz, x, y, z, BLOCK_IDS.TABUA_ESCURA);
        else setLocal(blocks, cx, cz, x, y, z, BLOCK_IDS.AIR);
      }
      setLocal(blocks, cx, cz, x, 16, z, BLOCK_IDS.WOOD_PLANKS);
      // Amurada com cerca, menos no meio (entrada de quem nada).
      if (borda && !(Math.abs(x - cxNavio) <= 1 && Math.abs(dz) === meiaLargura)) {
        setLocal(blocks, cx, cz, x, 17, z, BLOCK_IDS.CERCA);
      }
    }
  }
  // Escadinha de embarque dos dois lados (sobe nadando).
  for (const lado of [-1, 1]) {
    setLocal(blocks, cx, cz, cxNavio, 14, czNavio + lado * 7, BLOCK_IDS.WOOD_PLANKS);
    setLocal(blocks, cx, cz, cxNavio, 15, czNavio + lado * 6, BLOCK_IDS.WOOD_PLANKS);
  }
  // Cabine da popa com o baú de ouro dentro (porta aberta pro convés).
  for (let x = cxNavio - 14; x <= cxNavio - 9; x++) {
    for (let dz = -4; dz <= 4; dz++) {
      const z = czNavio + dz;
      const parede = x === cxNavio - 14 || x === cxNavio - 9 || Math.abs(dz) === 4;
      for (let y = 17; y <= 19; y++) {
        if (parede && !(x === cxNavio - 9 && dz === 0 && y <= 18)) {
          setLocal(blocks, cx, cz, x, y, z, y === 19 ? BLOCK_IDS.TABUA_ESCURA : BLOCK_IDS.WOOD_PLANKS);
        } else {
          setLocal(blocks, cx, cz, x, y, z, BLOCK_IDS.AIR);
        }
      }
      setLocal(blocks, cx, cz, x, 20, z, BLOCK_IDS.TABUA_ESCURA);
    }
  }
  setLocal(blocks, cx, cz, NAVIO_PIRATA.bau.x, NAVIO_PIRATA.bau.y, NAVIO_PIRATA.bau.z, BLOCK_IDS.CHEST);
  setLocal(blocks, cx, cz, cxNavio - 13, 17, czNavio - 3, BLOCK_IDS.LANTERN);
  setLocal(blocks, cx, cz, cxNavio - 13, 17, czNavio + 3, BLOCK_IDS.LANTERN);
  // Mastro grande com vela branca e bandeira preta pirata.
  for (let y = 17; y <= 29; y++) setLocal(blocks, cx, cz, cxNavio, y, czNavio, BLOCK_IDS.LOG_PAU_BRASIL);
  for (let dz = -4; dz <= 4; dz++) {
    for (let y = 21; y <= 26; y++) {
      if (dz === 0) continue;
      const rasgo = (dz === 3 && y === 21) || (dz === -4 && y === 26);
      setLocal(blocks, cx, cz, cxNavio - 1, y, czNavio + dz,
        rasgo ? BLOCK_IDS.AIR : (ITEM_IDS.LA_BRANCA as BlockId));
    }
  }
  for (let dz = -2; dz <= -1; dz++) {
    setLocal(blocks, cx, cz, cxNavio, 29, czNavio + dz, ITEM_IDS.LA_PRETA as BlockId);
    setLocal(blocks, cx, cz, cxNavio, 28, czNavio + dz, (dz === -1 ? ITEM_IDS.LA_BRANCA : ITEM_IDS.LA_PRETA) as BlockId);
  }
  // Mastro da proa menor + lampiões no convés + barris.
  for (let y = 17; y <= 23; y++) setLocal(blocks, cx, cz, cxNavio + 10, y, czNavio, BLOCK_IDS.LOG_PAU_BRASIL);
  for (const [lx, lz] of [[-6, -4], [-6, 4], [6, -4], [6, 4], [13, 0]] as const) {
    setLocal(blocks, cx, cz, cxNavio + lx, 17, czNavio + lz, BLOCK_IDS.LANTERN);
  }
  for (const [bx, bz] of [[-7, -3], [-7, 3], [4, -4], [8, 4]] as const) {
    setLocal(blocks, cx, cz, cxNavio + bx, 17, czNavio + bz, BLOCK_IDS.LOG_PALM);
  }
}

function stampCidadeFantasma(blocks: Uint16Array, cx: number, cz: number) {
  const { x: cxCidade, z: czCidade, y: chaoY } = CIDADE_FANTASMA;
  // Chão plano de terra rachada/areia, rua de calçada em cruz,
  // tudo acima limpo (cidade abandonada, sem árvore no meio).
  for (let x = cxCidade - 19; x <= cxCidade + 19; x++) {
    for (let z = czCidade - 17; z <= czCidade + 17; z++) {
      const rua = Math.abs(z - czCidade) <= 1 || Math.abs(x - cxCidade) <= 1;
      const r = hash2D(x * 3, z * 3);
      setLocal(blocks, cx, cz, x, chaoY, z,
        rua ? BLOCK_IDS.CALCADA : r > 0.55 ? BLOCK_IDS.TERRA_RACHADA : r > 0.3 ? BLOCK_IDS.SAND : BLOCK_IDS.TERRA_VERMELHA);
      for (let y = chaoY - 3; y < chaoY; y++) setLocal(blocks, cx, cz, x, y, z, BLOCK_IDS.DIRT);
      for (let y = chaoY + 1; y <= chaoY + 12; y++) setLocal(blocks, cx, cz, x, y, z, BLOCK_IDS.AIR);
    }
  }
  // Casinhas em ruína: parede de taipa/tábua com buraco, telha caída.
  const casas: [number, number, number, number][] = [
    // x, z, largura, profundidade
    [-172, 30, 7, 6], [-152, 30, 7, 6], [-172, 46, 7, 6],
    [-152, 46, 7, 6], [-166, 52, 6, 5], [-148, 38, 5, 7],
  ];
  casas.forEach(([hx, hz, larg, prof], idx) => {
    for (let x = hx; x < hx + larg; x++) {
      for (let z = hz; z < hz + prof; z++) {
        const parede = x === hx || x === hx + larg - 1 || z === hz || z === hz + prof - 1;
        if (!parede) continue;
        const altura = 2 + Math.floor(hash2D(x * 7 + idx, z * 7) * 3); // 2..4, ruína
        for (let y = chaoY + 1; y <= chaoY + altura; y++) {
          const buraco = hash3D(x * 5, y * 3, z * 5) > 0.82;
          const porta = z === hz + prof - 1 && x === hx + Math.floor(larg / 2) && y <= chaoY + 2;
          if (buraco || porta) continue;
          setLocal(blocks, cx, cz, x, y, z,
            idx % 2 ? BLOCK_IDS.PAREDE_TAIPA : BLOCK_IDS.TABUA_ESCURA);
        }
        // Restos de telhado só num canto.
        if (hash2D(x * 11, z * 11) > 0.62) {
          setLocal(blocks, cx, cz, x, chaoY + 5, z, BLOCK_IDS.CLAY_TILE);
        }
      }
    }
  });
  // Igrejinha com torre quebrada no fundo da rua.
  for (let x = cxCidade - 4; x <= cxCidade + 4; x++) {
    for (let z = czCidade - 15; z <= czCidade - 9; z++) {
      const parede = x === cxCidade - 4 || x === cxCidade + 4 || z === czCidade - 15 || z === czCidade - 9;
      if (!parede) continue;
      for (let y = chaoY + 1; y <= chaoY + 5; y++) {
        const porta = z === czCidade - 9 && x === cxCidade && y <= chaoY + 3;
        const janela = Math.abs(x - cxCidade) === 4 && z === czCidade - 12 && y === chaoY + 4;
        if (porta || janela) continue;
        setLocal(blocks, cx, cz, x, y, z, BLOCK_IDS.PEDRA_CLARA);
      }
    }
  }
  for (let y = chaoY + 6; y <= chaoY + 10; y++) {
    setLocal(blocks, cx, cz, cxCidade - 4, y, czCidade - 15, BLOCK_IDS.PEDRA_CLARA);
    setLocal(blocks, cx, cz, cxCidade - 3, y, czCidade - 15, BLOCK_IDS.PEDRA_CLARA);
    setLocal(blocks, cx, cz, cxCidade - 4, y, czCidade - 14, BLOCK_IDS.PEDRA_CLARA);
  }
  setLocal(blocks, cx, cz, cxCidade - 4, chaoY + 11, czCidade - 15, BLOCK_IDS.TELHA_AZUL);
  // Poço seco no meio da praça + tochas apagadas + arbusto seco.
  for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
    if (dx === 0 && dz === 0) continue;
    setLocal(blocks, cx, cz, cxCidade + 5 + dx, chaoY + 1, czCidade + 5 + dz, BLOCK_IDS.PEDRA_QUEBRADA);
  }
  for (const [tx, tz] of [[-168, 38], [-152, 38], [-168, 44], [-152, 44], [-160, 30]] as const) {
    setLocal(blocks, cx, cz, tx, chaoY + 1, tz, BLOCK_IDS.TOCHA_APAGADA);
  }
  for (let i = 0; i < 26; i++) {
    const ax = cxCidade - 18 + Math.floor(hash2D(i * 13, 71) * 37);
    const az = czCidade - 16 + Math.floor(hash2D(73, i * 17) * 33);
    if (Math.abs(az - czCidade) <= 1 || Math.abs(ax - cxCidade) <= 1) continue;
    setLocal(blocks, cx, cz, ax, chaoY + 1, az,
      i % 5 === 0 ? BLOCK_IDS.XIQUE_XIQUE : BLOCK_IDS.ARBUSTO_SECO, false);
  }
  for (const bau of CIDADE_FANTASMA.baus) {
    setLocal(blocks, cx, cz, bau.x, bau.y, bau.z, BLOCK_IDS.CHEST);
  }
}

function stampCavernaCristal(blocks: Uint16Array, cx: number, cz: number) {
  const { x: cxCav, z: czCav, chaoY } = CAVERNA_CRISTAL;
  // Salão oval brilhante: chão/teto/parede de pedra profunda com
  // cristal luminoso e Minério Estrela espalhados (determinístico).
  for (let dx = -12; dx <= 12; dx++) {
    for (let dz = -10; dz <= 10; dz++) {
      const d = (dx / 11) ** 2 + (dz / 9) ** 2;
      if (d > 1.18) continue;
      const x = cxCav + dx;
      const z = czCav + dz;
      const borda = d > 0.82;
      const rChao = hash2D(x * 3 + 9, z * 3 + 4);
      setLocal(blocks, cx, cz, x, chaoY, z,
        rChao > 0.9 ? BLOCK_IDS.MINERIO_ESTRELA_ORE
          : rChao > 0.8 ? BLOCK_IDS.CRISTAL_LUMINOSO
            : BLOCK_IDS.STONE);
      setLocal(blocks, cx, cz, x, chaoY + 8, z,
        hash2D(x * 5, z * 5) > 0.86 ? BLOCK_IDS.CRISTAL_LUMINOSO : BLOCK_IDS.STONE);
      for (let y = chaoY + 1; y <= chaoY + 7; y++) {
        if (borda) {
          const r = hash3D(x * 7, y * 3, z * 7);
          setLocal(blocks, cx, cz, x, y, z,
            r > 0.88 ? BLOCK_IDS.CRISTAL_LUMINOSO
              : r > 0.78 ? BLOCK_IDS.MINERIO_ESTRELA_ORE
                : BLOCK_IDS.STONE);
        } else {
          setLocal(blocks, cx, cz, x, y, z, BLOCK_IDS.AIR);
        }
      }
      // Cristais brotando do chão nas beiradas (sem travar o meio).
      if (d > 0.45 && d <= 0.82 && hash2D(x * 13, z * 13) > 0.72) {
        setLocal(blocks, cx, cz, x, chaoY + 1, z, BLOCK_IDS.CRISTAL_LUMINOSO);
        if (hash2D(x * 17, z * 17) > 0.6) {
          setLocal(blocks, cx, cz, x, chaoY + 2, z, BLOCK_IDS.CRISTAL_LUMINOSO);
        }
      }
      // Pontas de cristal penduradas no teto.
      if (!borda && hash2D(x * 19 + 3, z * 19) > 0.8) {
        setLocal(blocks, cx, cz, x, chaoY + 7, z, BLOCK_IDS.CRISTAL_LUMINOSO);
      }
    }
  }
  // Rampa de entrada: desce 1 por passo da praia (z84) até o salão.
  for (let passo = 0; passo <= 17; passo++) {
    const z = 84 + passo;
    const pisoY = 16 - passo; // 16 .. -1, encosta no chão do salão
    for (let dx = -1; dx <= 1; dx++) {
      const x = cxCav + dx;
      setLocal(blocks, cx, cz, x, pisoY, z, BLOCK_IDS.PEDRA_QUEBRADA);
      for (let y = pisoY + 1; y <= pisoY + 3; y++) {
        setLocal(blocks, cx, cz, x, y, z, BLOCK_IDS.AIR);
      }
      if (passo % 4 === 0 && dx !== 0) {
        setLocal(blocks, cx, cz, x, pisoY + 1, z, BLOCK_IDS.CRISTAL_LUMINOSO);
      }
    }
  }
  // Arco de cristal na boca da caverna, pra achar de longe.
  for (const lado of [-2, 2]) {
    for (let y = 17; y <= 20; y++) {
      setLocal(blocks, cx, cz, cxCav + lado, y, 83, BLOCK_IDS.CRISTAL_LUMINOSO);
    }
  }
  for (let dx = -2; dx <= 2; dx++) {
    setLocal(blocks, cx, cz, cxCav + dx, 21, 83, BLOCK_IDS.CRISTAL_LUMINOSO);
  }
  setLocal(blocks, cx, cz, cxCav, 17, 82, BLOCK_IDS.LANTERN);
}


/** Piramide Grande do Farao (missao do Gilberto 16/12): casca
 *  escalonada de arenito com friso ouro/azul, entrada ao sul,
 *  corredor, salao dos guardioes, duas salas secretas com bau,
 *  sala do trono e tumba secreta atras do trono (bau trancado:
 *  so abre com a Chave Dourada da Tumba, drop do Farao Supremo). */
function stampPiramideFarao(blocks: Uint16Array, cx: number, cz: number) {
  const { x: px, z: pz, y: baseY, meiaBase } = PIRAMIDE_FARAO;
  const S = (x: number, y: number, z: number, id: BlockId) => setLocal(blocks, cx, cz, x, y, z, id);
  // Chao do plato em volta: areia com caminho de arenito pra entrada.
  for (let x = px - 27; x <= px + 27; x++) {
    for (let z = pz - 27; z <= pz + 28; z++) {
      const caminho = Math.abs(x - px) <= 2 && z >= pz + meiaBase;
      S(x, baseY, z, caminho ? BLOCK_IDS.ARENITO : BLOCK_IDS.SAND);
      for (let y = baseY - 3; y < baseY; y++) S(x, y, z, BLOCK_IDS.SAND);
    }
  }
  // Limpa vegetacao do plato (cacto nao nasce na fachada nem
  // dentro da piramide); a casca e os detalhes nascem depois.
  for (let x = px - 27; x <= px + 27; x++) {
    for (let z = pz - 27; z <= pz + 28; z++) {
      for (let y = baseY + 1; y <= baseY + 6; y++) S(x, y, z, BLOCK_IDS.AIR);
    }
  }
  // Casca escalonada: cada camada encolhe 1 de cada lado.
  for (let camada = 0; camada <= meiaBase; camada++) {
    const meia = meiaBase - camada;
    const y = baseY + 1 + camada;
    for (let dx = -meia; dx <= meia; dx++) {
      for (let dz = -meia; dz <= meia; dz++) {
        const borda = Math.abs(dx) === meia || Math.abs(dz) === meia;
        if (!borda && camada < meiaBase) continue;
        const canto = Math.abs(dx) === meia && Math.abs(dz) === meia;
        const friso = camada % 5 === 4;
        S(px + dx, y, pz + dz,
          camada === meiaBase ? BLOCK_IDS.ARENITO
            : canto ? BLOCK_IDS.TELHA_AZUL
            : friso && (dx + dz) % 2 === 0 ? BLOCK_IDS.TELHA_AZUL
            : BLOCK_IDS.ARENITO);
      }
    }
  }
  // Topo dourado: piramidezinha de arenito com ponta azul.
  S(px, baseY + meiaBase + 2, pz, BLOCK_IDS.TELHA_AZUL);
  S(px, baseY + meiaBase + 3, pz, BLOCK_IDS.LANTERN);
  // Piso interno de arenito com desenho azul/ouro.
  for (let dx = -meiaBase + 1; dx <= meiaBase - 1; dx++) {
    for (let dz = -meiaBase + 1; dz <= meiaBase - 1; dz++) {
      const desenho = (Math.abs(dx) === 6 || Math.abs(dz) === 6) && (dx + dz) % 2 === 0;
      S(px + dx, baseY, pz + dz, desenho ? BLOCK_IDS.TELHA_AZUL : BLOCK_IDS.ARENITO);
    }
  }
  // Interior macico de arenito ate o teto das salas: sem cacto
  // nascendo dentro, sem ceu vazando e sala secreta fechada de
  // verdade. Os comodos sao escavados depois, um por um.
  for (let y = baseY + 1; y <= baseY + 9; y++) {
    const meiaY = meiaBase - (y - baseY - 1) - 1;
    for (let dx = -meiaY; dx <= meiaY; dx++) {
      for (let dz = -meiaY; dz <= meiaY; dz++) {
        S(px + dx, y, pz + dz, BLOCK_IDS.ARENITO);
      }
    }
  }
  // Laje do teto sobre trono e tumba (a encosta da piramide ali
  // ja encolheu e deixaria o ceu vazando pra dentro).
  for (let x = px - 11; x <= px + 11; x++) {
    for (let z = pz - 25; z <= pz - 8; z++) {
      S(x, baseY + 9, z, BLOCK_IDS.ARENITO);
      S(x, baseY + 10, z, BLOCK_IDS.ARENITO);
    }
  }
  const escavar = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) => {
    for (let x = x0; x <= x1; x++)
      for (let y = y0; y <= y1; y++)
        for (let z = z0; z <= z1; z++) S(x, y, z, BLOCK_IDS.AIR);
  };
  // Entrada ao sul + corredor ate o salao.
  escavar(px - 1, px + 1, baseY + 1, baseY + 4, pz + 8, pz + meiaBase);
  // Salao dos guardioes.
  escavar(px - 8, px + 8, baseY + 1, baseY + 6, pz - 2, pz + 7);
  // Salas secretas laterais (portinha estreita no salao).
  escavar(px - 16, px - 10, baseY + 1, baseY + 4, pz - 2, pz + 6);
  escavar(px + 10, px + 16, baseY + 1, baseY + 4, pz - 2, pz + 6);
  escavar(px - 9, px - 9, baseY + 1, baseY + 3, pz + 1, pz + 2);
  escavar(px + 9, px + 9, baseY + 1, baseY + 3, pz + 1, pz + 2);
  // Corredor norte + sala do trono.
  escavar(px - 1, px + 1, baseY + 1, baseY + 4, pz - 8, pz - 3);
  escavar(px - 9, px + 9, baseY + 1, baseY + 8, pz - 18, pz - 9);
  // Tumba secreta atras do trono: parede com porta dourada aberta
  // (o bau la dentro e que fica trancado sem a chave).
  escavar(px - 4, px + 4, baseY + 1, baseY + 5, pz - 24, pz - 20);
  escavar(px, px, baseY + 1, baseY + 3, pz - 19, pz - 19);
  for (let y = baseY + 1; y <= baseY + 4; y++) {
    S(px - 1, y, pz - 19, BLOCK_IDS.TELHA_AZUL);
    S(px + 1, y, pz - 19, BLOCK_IDS.TELHA_AZUL);
  }
  S(px, baseY + 4, pz - 19, BLOCK_IDS.LANTERN);
  // Pilares do salao e do trono com lampiao em cima.
  for (const [qx, qz] of [
    [px - 7, pz + 6], [px + 7, pz + 6], [px - 7, pz - 1], [px + 7, pz - 1],
    [px - 8, pz - 10], [px + 8, pz - 10], [px - 8, pz - 17], [px + 8, pz - 17],
  ] as const) {
    for (let y = baseY + 1; y <= baseY + 5; y++) S(qx, y, qz, BLOCK_IDS.ARENITO);
    S(qx, baseY + 6, qz, BLOCK_IDS.LANTERN);
  }
  // Trono do Farao: escadaria, assento alto azul/ouro e encosto.
  for (let dx = -3; dx <= 3; dx++) {
    S(px + dx, baseY + 1, pz - 15, BLOCK_IDS.ARENITO);
    if (Math.abs(dx) <= 2) S(px + dx, baseY + 2, pz - 16, BLOCK_IDS.ARENITO);
  }
  S(px, baseY + 3, pz - 16, BLOCK_IDS.TELHA_AZUL);
  for (let y = baseY + 3; y <= baseY + 7; y++) {
    S(px - 1, y, pz - 17, BLOCK_IDS.TELHA_AZUL);
    S(px, y, pz - 17, y === baseY + 7 ? BLOCK_IDS.LANTERN : BLOCK_IDS.ARENITO);
    S(px + 1, y, pz - 17, BLOCK_IDS.TELHA_AZUL);
  }
  // Sarcófago da tumba: caixa azul/ouro com tampa de arenito.
  for (let dx = -1; dx <= 1; dx++) {
    for (let dz = -2; dz <= 0; dz++) {
      S(px + dx, baseY + 1, pz - 22 + dz, dx === 0 ? BLOCK_IDS.TELHA_AZUL : BLOCK_IDS.ARENITO);
      S(px + dx, baseY + 2, pz - 22 + dz, BLOCK_IDS.ARENITO);
    }
  }
  S(px, baseY + 3, pz - 23, BLOCK_IDS.LANTERN);
  // Baus: secretos laterais + bau da tumba atras do sarcofago.
  for (const bau of PIRAMIDE_FARAO.bausSecretos) S(bau.x, bau.y, bau.z, BLOCK_IDS.CHEST);
  S(PIRAMIDE_FARAO.tumba.x, PIRAMIDE_FARAO.tumba.y, PIRAMIDE_FARAO.tumba.z, BLOCK_IDS.CHEST);
  // Lampioes dos corredores e salas secretas.
  for (const [lx, ly, lz] of [
    [px - 2, baseY + 4, pz + 16], [px + 2, baseY + 4, pz + 16],
    [px - 2, baseY + 4, pz + 10], [px + 2, baseY + 4, pz + 10],
    [px - 13, baseY + 4, pz + 2], [px + 13, baseY + 4, pz + 2],
    [px - 3, baseY + 5, pz - 22], [px + 3, baseY + 5, pz - 22],
  ] as const) S(lx, ly, lz, BLOCK_IDS.LANTERN);
  // Obeliscos da entrada + estatuas guardias de arenito/ouro.
  for (const lado of [-1, 1]) {
    const ox = px + lado * 6;
    const oz = pz + meiaBase + 4;
    for (let y = baseY + 1; y <= baseY + 7; y++) S(ox, y, oz, BLOCK_IDS.ARENITO);
    S(ox, baseY + 8, oz, BLOCK_IDS.TELHA_AZUL);
    S(ox, baseY + 9, oz, BLOCK_IDS.LANTERN);
    const gx = px + lado * 3;
    const gz = pz + meiaBase + 2;
    S(gx, baseY + 1, gz, BLOCK_IDS.ARENITO);
    S(gx, baseY + 2, gz, BLOCK_IDS.ARENITO);
    S(gx, baseY + 3, gz, BLOCK_IDS.TELHA_AZUL);
    S(gx, baseY + 4, gz, BLOCK_IDS.ARENITO);
  }
  // Portal da entrada com friso azul.
  for (let y = baseY + 1; y <= baseY + 5; y++) {
    S(px - 2, y, pz + meiaBase, BLOCK_IDS.TELHA_AZUL);
    S(px + 2, y, pz + meiaBase, BLOCK_IDS.TELHA_AZUL);
  }
  for (let dx = -2; dx <= 2; dx++) S(px + dx, baseY + 5, pz + meiaBase, BLOCK_IDS.TELHA_AZUL);
}


/** Casas de palafita do Pantanal Brasileiro: 5 casas de madeira
 *  exclusiva sobre estacas na lagoa central, ligadas por pier de
 *  tabuas do pantanal, com bau, cama e lampiao. Chao a y=17, bem
 *  acima da agua (e da cheia da noite, que sobe ate 15). */
function stampPalafitasPantanal(blocks: Uint16Array, cx: number, cz: number) {
  const { x: px, z: pz } = PANTANAL_BRASILEIRO;
  if (cx * CHUNK_SIZE > px + 34 || cx * CHUNK_SIZE + CHUNK_SIZE < px - 34 ||
      cz * CHUNK_SIZE > pz + 38 || cz * CHUNK_SIZE + CHUNK_SIZE < pz - 34) return;
  const S = (x: number, y: number, z: number, id: BlockId) => setLocal(blocks, cx, cz, x, y, z, id);
  const chaoY = WATER_LEVEL + 3; // 17
  const casa = (hx: number, hz: number) => {
    // Estacas (palafitas) descendo ate o fundo da lagoa.
    for (const [ox, oz] of [[-2, -2], [2, -2], [-2, 2], [2, 2], [0, -2], [0, 2]] as const) {
      for (let y = WATER_LEVEL - 2; y < chaoY; y++) S(hx + ox, y, hz + oz, BLOCK_IDS.LOG_PANTANAL);
    }
    // Chao de tabuas exclusivas.
    for (let dx = -3; dx <= 3; dx++)
      for (let dz = -3; dz <= 3; dz++) S(hx + dx, chaoY, hz + dz, BLOCK_IDS.TABUA_PANTANAL);
    // Paredes de madeira do pantanal com janela aberta.
    for (let dy = 1; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        for (const dz of [-3, 3]) {
          if (dy === 2 && Math.abs(dx) <= 1) continue; // janela
          if (dz === 3 && dx === 0 && dy <= 2) continue; // porta
          S(hx + dx, chaoY + dy, hz + dz, BLOCK_IDS.LOG_PANTANAL);
        }
      }
      for (let dz = -2; dz <= 2; dz++) {
        for (const dx of [-3, 3]) {
          if (dy === 2 && dz === 0) continue; // janela lateral
          S(hx + dx, chaoY + dy, hz + dz, BLOCK_IDS.LOG_PANTANAL);
        }
      }
    }
    // Telhado de palha em duas aguas.
    for (let dx = -4; dx <= 4; dx++) {
      for (let dz = -4; dz <= 4; dz++) {
        const dy = 4 + (Math.abs(dz) <= 1 ? 2 : Math.abs(dz) <= 3 ? 1 : 0);
        S(hx + dx, chaoY + dy, hz + dz, BLOCK_IDS.TABUA_PANTANAL);
      }
    }
    S(hx - 2, chaoY + 1, hz - 2, BLOCK_IDS.CHEST);
    S(hx + 2, chaoY + 1, hz - 2, BLOCK_IDS.BED);
    S(hx + 2, chaoY + 1, hz - 1, BLOCK_IDS.BED_CABECEIRA);
    S(hx, chaoY + 3, hz, BLOCK_IDS.LANTERN);
  };
  const casas: [number, number][] = [[-16, -10], [14, -14], [-20, 12], [18, 10], [0, -24]];
  for (const [ox, oz] of casas) casa(px + ox, pz + oz);
  // Pier principal de tabuas do pantanal ligando as casas, com
  // estacas e lampioes; o Viajar Rapido pousa na ponta sul.
  for (let dz = -24; dz <= 22; dz++) {
    for (const dx of [-1, 0, 1]) S(px + dx, chaoY, pz + dz, BLOCK_IDS.TABUA_PANTANAL);
    if (dz % 6 === 0) {
      for (const dx of [-1, 1]) for (let y = WATER_LEVEL - 2; y < chaoY; y++) S(px + dx, y, pz + dz, BLOCK_IDS.LOG_PANTANAL);
    }
    if (dz % 11 === 0) { S(px + 1, chaoY + 1, pz + dz, BLOCK_IDS.LOG_PANTANAL); S(px + 1, chaoY + 2, pz + dz, BLOCK_IDS.LANTERN); }
  }
  for (const [ox, oz] of casas) {
    const passoX = ox > 0 ? -1 : 1;
    for (let x = px + ox; x !== px; x += passoX) {
      S(x, chaoY, pz + oz + 4, BLOCK_IDS.TABUA_PANTANAL);
      S(x, chaoY, pz + oz + 5, BLOCK_IDS.TABUA_PANTANAL);
    }
  }
}

/** Cachoeira do Pantanal Brasileiro: paredao de pedra musgosa
 *  com cortina de agua caindo na lagoa e uma grutinha escondida
 *  ATRAS da agua, com o bau bem raro escondido. */
function stampCachoeiraPantanal(blocks: Uint16Array, cx: number, cz: number) {
  const bx = BAU_CACHOEIRA_PANTANAL.x;
  const bz = BAU_CACHOEIRA_PANTANAL.z;
  if (cx * CHUNK_SIZE > bx + 16 || cx * CHUNK_SIZE + CHUNK_SIZE < bx - 16 ||
      cz * CHUNK_SIZE > bz + 18 || cz * CHUNK_SIZE + CHUNK_SIZE < bz - 10) return;
  const S = (x: number, y: number, z: number, id: BlockId) => setLocal(blocks, cx, cz, x, y, z, id);
  // Paredao: pedra com musgo, do fundo da lagoa ate y=30, com
  // topo irregular de terra/grama e arvore do pantanal em cima.
  for (let dx = -13; dx <= 13; dx++) {
    const topo = 29 + Math.floor(hash2D(bx + dx, bz) * 3) - (Math.abs(dx) > 9 ? 3 : 0);
    for (let dz = -4; dz <= 1; dz++) {
      for (let y = WATER_LEVEL - 3; y <= topo; y++) {
        const musgo = hash2D(bx + dx * 3 + y, bz + dz) > 0.72;
        S(bx + dx, y, bz + dz, y === topo ? BLOCK_IDS.GRASS : musgo ? BLOCK_IDS.MUSGO_CAVERNA : BLOCK_IDS.STONE);
      }
    }
  }
  // Gruta escondida atras da cortina: sala oca na pedra com o bau.
  for (let dx = -2; dx <= 2; dx++) {
    for (let dz = -3; dz <= 2; dz++) {
      for (let y = 15; y <= 18; y++) S(bx + dx, y, bz + dz, BLOCK_IDS.AIR);
      S(bx + dx, 14, bz + dz, BLOCK_IDS.STONE);
    }
  }
  S(bx, BAU_CACHOEIRA_PANTANAL.y, bz, BLOCK_IDS.CHEST);
  S(bx - 2, 15, bz - 2, BLOCK_IDS.LANTERN);
  S(bx + 2, 15, bz - 2, BLOCK_IDS.BLOCO_CRISTAL_PANTANAL);
  // Cortina de agua: queda larga na frente da gruta, do topo do
  // paredao ate a lagoa (atravessa a agua pra achar o bau).
  for (let dx = -4; dx <= 4; dx++) {
    for (let y = WATER_LEVEL; y <= 29; y++) {
      S(bx + dx, y, bz + 3, BLOCK_IDS.WATER);
      if (Math.abs(dx) <= 2) S(bx + dx, y, bz + 4, BLOCK_IDS.WATER);
    }
  }
  // Riozinho no topo alimentando a queda + lagoa embaixo.
  for (let dz = -4; dz <= 3; dz++)
    for (let dx = -3; dx <= 3; dx++) S(bx + dx, 30, bz + dz, BLOCK_IDS.WATER);
  for (let dx = -11; dx <= 11; dx++) {
    for (let dz = 4; dz <= 14; dz++) {
      const fundo = WATER_LEVEL - 2 - (Math.abs(dx) < 6 && dz < 9 ? 1 : 0);
      for (let y = fundo; y <= WATER_LEVEL; y++) {
        S(bx + dx, y, bz + dz, y === fundo ? BLOCK_IDS.SAND : BLOCK_IDS.WATER);
      }
    }
  }
  // Flor-do-pantanal boiando na lagoa da cachoeira.
  for (const [ox, oz] of [[-7, 8], [6, 10], [-3, 12], [9, 6]] as const) {
    S(bx + ox, WATER_LEVEL + 1, bz + oz, BLOCK_IDS.FLOR_PANTANAL);
  }
}

/** Cachoeira da Floresta Tropical Profunda: paredao de pedra
 *  musgosa com cortina de agua caindo na lagoa (agua parada na
 *  geracao, sem fisica pesada — leve pro Moto G9). */
function stampCachoeiraTropical(blocks: Uint16Array, cx: number, cz: number, bx: number, bz: number, escala: number) {
  const meia = Math.round(13 * escala);
  const topoBase = Math.round(31 * escala) + 6;
  if (cx * CHUNK_SIZE > bx + meia + 4 || cx * CHUNK_SIZE + CHUNK_SIZE < bx - meia - 4 ||
      cz * CHUNK_SIZE > bz + 20 || cz * CHUNK_SIZE + CHUNK_SIZE < bz - 12) return;
  const S = (x: number, y: number, z: number, id: BlockId) => setLocal(blocks, cx, cz, x, y, z, id);
  for (let dx = -meia; dx <= meia; dx++) {
    const topo = topoBase + Math.floor(hash2D(bx + dx, bz) * 3) - (Math.abs(dx) > meia - 4 ? 4 : 0);
    for (let dz = -5; dz <= 1; dz++) {
      for (let y = WATER_LEVEL - 3; y <= topo; y++) {
        const musgo = hash2D(bx + dx * 3 + y, bz + dz) > 0.62;
        S(bx + dx, y, bz + dz, y === topo ? BLOCK_IDS.GRASS : musgo ? BLOCK_IDS.MUSGO_CAVERNA : BLOCK_IDS.STONE);
      }
    }
    // Cipo pendurado no paredao, do lado da queda.
    if (Math.abs(dx) > 5 && hash2D(bx + dx * 11, bz) > 0.55) {
      const queda = 5 + Math.floor(hash2D(bx + dx, bz + 3) * 7);
      for (let i = 0; i < queda; i++) S(bx + dx, topo - 1 - i, bz + 2, BLOCK_IDS.CIPO);
    }
  }
  // Cortina de agua larga + riozinho no topo + lagoa embaixo.
  const meiaQueda = Math.max(3, Math.round(5 * escala));
  for (let dx = -meiaQueda; dx <= meiaQueda; dx++) {
    for (let y = WATER_LEVEL; y <= topoBase; y++) {
      S(bx + dx, y, bz + 3, BLOCK_IDS.WATER);
      if (Math.abs(dx) <= meiaQueda - 2) S(bx + dx, y, bz + 4, BLOCK_IDS.WATER);
    }
  }
  for (let dz = -5; dz <= 3; dz++)
    for (let dx = -meiaQueda + 1; dx <= meiaQueda - 1; dx++) S(bx + dx, topoBase + 1, bz + dz, BLOCK_IDS.WATER);
  for (let dx = -meia + 2; dx <= meia - 2; dx++) {
    for (let dz = 4; dz <= 15; dz++) {
      const fundo = WATER_LEVEL - 2 - (Math.abs(dx) < 6 && dz < 10 ? 1 : 0);
      for (let y = fundo; y <= WATER_LEVEL; y++) {
        S(bx + dx, y, bz + dz, y === fundo ? BLOCK_IDS.SAND : BLOCK_IDS.WATER);
      }
    }
  }
  for (const [ox, oz] of [[-8, 9], [7, 11], [-4, 13], [10, 7]] as const) {
    S(bx + Math.round(ox * escala), WATER_LEVEL + 1, bz + oz, BLOCK_IDS.FLOR_PANTANAL);
  }
}

/** Iglu do Polo Norte: cupula de neve com tunel de entrada,
 *  lampiao e bau dentro, no plato do centro do bioma. */
function stampIgluPoloNorte(blocks: Uint16Array, cx: number, cz: number) {
  const { x: px, z: pz, y: baseY } = POLO_NORTE;
  if (cx * CHUNK_SIZE > px + 12 || cx * CHUNK_SIZE + CHUNK_SIZE < px - 12 ||
      cz * CHUNK_SIZE > pz + 14 || cz * CHUNK_SIZE + CHUNK_SIZE < pz - 12) return;
  const S = (x: number, y: number, z: number, id: BlockId) => setLocal(blocks, cx, cz, x, y, z, id);
  // Chao de neve em volta do iglu.
  for (let x = px - 10; x <= px + 10; x++)
    for (let z = pz - 10; z <= pz + 12; z++) S(x, baseY, z, BLOCK_IDS.SNOW_PEAK);
  // Cupula: aneis de neve encolhendo (raio 5 -> 1), oca por dentro.
  const aneis: [number, number][] = [[5, 1], [5, 2], [4, 3], [3, 4], [2, 5], [1, 6]];
  for (const [raio, dy] of aneis) {
    for (let dx = -raio; dx <= raio; dx++) {
      for (let dz = -raio; dz <= raio; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > raio + 0.4 || d < raio - 0.9) continue;
        S(px + dx, baseY + dy, pz + dz, BLOCK_IDS.SNOW_PEAK);
      }
    }
  }
  S(px, baseY + 7, pz, BLOCK_IDS.SNOW_PEAK);
  // Interior livre + tunel de entrada ao sul (abertura de 2 de altura).
  for (let dx = -3; dx <= 3; dx++)
    for (let dz = -3; dz <= 3; dz++)
      if (Math.hypot(dx, dz) < 3.6)
        for (let dy = 1; dy <= 4; dy++) S(px + dx, baseY + dy, pz + dz, BLOCK_IDS.AIR);
  for (let dz = 4; dz <= 8; dz++) {
    for (const dx of [-1, 1]) for (let dy = 1; dy <= 2; dy++) S(px + dx, baseY + dy, pz + dz, BLOCK_IDS.SNOW_PEAK);
    S(px, baseY + 3, pz + dz, BLOCK_IDS.SNOW_PEAK);
    for (let dy = 1; dy <= 2; dy++) S(px, baseY + dy, pz + dz, BLOCK_IDS.AIR);
  }
  // Dentro: lampiao pendurado, bau e cama de neve.
  S(px, baseY + 5, pz, BLOCK_IDS.LANTERN);
  S(px - 2, baseY + 1, pz - 2, BLOCK_IDS.CHEST);
  S(px + 2, baseY + 1, pz - 2, BLOCK_IDS.BED);
  S(px + 2, baseY + 1, pz - 1, BLOCK_IDS.BED_CABECEIRA);
}

/** Gruta Gelada (18/12): gruta original escavada na montanha a
 *  oeste do Mirante da Serra. A montanha e reconstruida por cima
 *  (neve/pedra clara) pra gruta existir igual em qualquer semente,
 *  sem apagar o mundo salvo (so a geracao do chunk muda; edicao
 *  do jogador continua por cima). Interior claro: lampioes e
 *  cristais luminosos, lago de gelo quebradico com agua gelada
 *  embaixo, cristais de gelo coletaveis e bau escondido no fundo
 *  noroeste, atras dos cristais. */
function stampGrutaGelada(blocks: Uint16Array, cx: number, cz: number) {
  const gx = GRUTA_GELADA.x, gz = GRUTA_GELADA.z, gy = GRUTA_GELADA.y;
  if (cx * CHUNK_SIZE > gx + 16 || cx * CHUNK_SIZE + CHUNK_SIZE < gx - 14 ||
      cz * CHUNK_SIZE > gz + 14 || cz * CHUNK_SIZE + CHUNK_SIZE < gz - 14) return;
  const S = (x: number, y: number, z: number, id: BlockId) => setLocal(blocks, cx, cz, x, y, z, id);
  // 1) Montanha da gruta: massa de pedra clara com capa de neve,
  //    mais alta no fundo (oeste) e descendo pra entrada (leste).
  for (let x = gx - 12; x <= gx + 12; x++) {
    for (let z = gz - 11; z <= gz + 11; z++) {
      const dx = (x - gx) / 12, dz = (z - gz) / 11;
      const d = dx * dx + dz * dz;
      if (d > 1) continue;
      const altura = Math.round(gy + 3 + (1 - d) * 8 + Math.max(0, gx - x) * 0.35);
      for (let y = gy - 3; y <= altura; y++) {
        S(x, y, z, y >= altura - 1 ? BLOCK_IDS.SNOW_PEAK : BLOCK_IDS.PEDRA_CLARA);
      }
    }
  }
  // 2) Salao principal oco: elipse x -28..-14, z 123..135,
  //    chao y=34, teto abobadado ate y=40.
  for (let x = gx - 8; x <= gx + 7; x++) {
    for (let z = gz - 6; z <= gz + 6; z++) {
      const dx = (x - (gx - 1)) / 7.5, dz = (z - gz) / 6;
      const d = dx * dx + dz * dz;
      if (d > 1) continue;
      const teto = gy + 3 + Math.round((1 - d) * 3);
      for (let y = gy + 1; y <= teto; y++) S(x, y, z, BLOCK_IDS.AIR);
      // Chao: borda de neve/pedra, lago de gelo quebradico no meio.
      const noLago = x >= gx - 5 && x <= gx + 3 && z >= gz - 4 && z <= gz + 4 &&
        Math.hypot((x - (gx - 1)) / 4.5, (z - gz) / 4) <= 1;
      S(x, gy, z, noLago ? BLOCK_IDS.GELO_QUEBRADICO
        : ((x + z) % 3 === 0 ? BLOCK_IDS.SNOW_PEAK : BLOCK_IDS.PEDRA_CLARA));
      // Embaixo do lago: agua gelada rasa com fundo de pedra —
      // quebrou o gelo, cai na agua e sai pelos degraus de neve.
      if (noLago) {
        S(x, gy - 1, z, BLOCK_IDS.WATER);
        S(x, gy - 2, z, BLOCK_IDS.PEDRA_CLARA);
        S(x, gy - 3, z, BLOCK_IDS.STONE);
      }
    }
  }
  // Degraus de neve pra sair da agua do lago (leste e oeste).
  S(gx + 4, gy - 1, gz, BLOCK_IDS.SNOW_PEAK);
  S(gx - 6, gy - 1, gz, BLOCK_IDS.SNOW_PEAK);
  // 3) Tunel de entrada pro Mirante (leste), desviado pro SUL da
  //    casinha do mirante (que fica em x -8..-3, z 126..130 e
  //    tampava a boca): abertura 3x3 em z 133..135 com arco de
  //    neve e cristais dos lados, chao no nivel do plato.
  for (let x = gx + 3; x <= gx + 13; x++) {
    for (let z = gz + 4; z <= gz + 6; z++) {
      S(x, gy, z, BLOCK_IDS.SNOW_PEAK);
      for (let y = gy + 1; y <= gy + 3; y++) S(x, y, z, BLOCK_IDS.AIR);
      S(x, gy + 4, z, BLOCK_IDS.SNOW_PEAK);
    }
    for (const z of [gz + 3, gz + 7]) {
      for (let y = gy + 1; y <= gy + 3; y++) S(x, y, z, BLOCK_IDS.PEDRA_CLARA);
    }
  }
  // Boca da gruta bem marcada: dois cristais grandes + lampiao.
  S(gx + 12, gy + 1, gz + 2, BLOCK_IDS.CRISTAL_GELO_BLOCO);
  S(gx + 12, gy + 2, gz + 2, BLOCK_IDS.CRISTAL_GELO_BLOCO);
  S(gx + 12, gy + 1, gz + 8, BLOCK_IDS.CRISTAL_GELO_BLOCO);
  S(gx + 12, gy + 2, gz + 8, BLOCK_IDS.CRISTAL_GELO_BLOCO);
  S(gx + 11, gy + 4, gz + 5, BLOCK_IDS.LANTERN);
  // 4) Cristais de gelo coletaveis nas paredes/chao do salao e
  //    estalactites de gelo no teto (visual claro, original).
  const cristais: [number, number, number][] = [
    [gx - 7, gy + 1, gz - 4], [gx - 7, gy + 2, gz - 4],
    [gx - 6, gy + 1, gz + 5], [gx + 5, gy + 1, gz - 5],
    [gx + 5, gy + 1, gz + 5], [gx - 2, gy + 1, gz - 6],
    [gx - 2, gy + 1, gz + 6], [gx + 6, gy + 1, gz - 3],
    [gx + 6, gy + 1, gz + 3], [gx - 8, gy + 1, gz + 2],
  ];
  for (const [x, y, z] of cristais) S(x, y, z, BLOCK_IDS.CRISTAL_GELO_BLOCO);
  for (const [x, z] of [[gx - 4, gz - 3], [gx, gz + 3], [gx + 3, gz - 2], [gx - 6, gz + 1]] as const) {
    S(x, gy + 5, z, BLOCK_IDS.ESTALACTITE);
  }
  // Luz clara dentro: lampioes pendurados + cristal luminoso.
  S(gx - 1, gy + 6, gz, BLOCK_IDS.LANTERN);
  S(gx + 5, gy + 5, gz, BLOCK_IDS.LANTERN);
  S(gx - 6, gy + 5, gz, BLOCK_IDS.LANTERN);
  S(gx - 7, gy + 1, gz + 4, BLOCK_IDS.CRISTAL_LUMINOSO);
  S(gx + 6, gy + 1, gz - 5, BLOCK_IDS.CRISTAL_LUMINOSO);
  // 5) Bau escondido: nicho no fundo noroeste, atras de cristais
  //    (passagem estreita entre os cristais e a parede).
  for (let x = gx - 9; x <= gx - 7; x++) {
    for (let z = gz - 8; z <= gz - 6; z++) {
      S(x, gy, z, BLOCK_IDS.SNOW_PEAK);
      for (let y = gy + 1; y <= gy + 3; y++) S(x, y, z, BLOCK_IDS.AIR);
      S(x, gy + 4, z, BLOCK_IDS.PEDRA_CLARA);
    }
  }
  // Passagem do salao pro nicho (1 de largura, atras dos cristais).
  for (let y = gy + 1; y <= gy + 2; y++) {
    S(gx - 7, y, gz - 6, BLOCK_IDS.AIR);
    S(gx - 8, y, gz - 6, BLOCK_IDS.AIR);
  }
  S(BAU_GRUTA_GELADA.x, BAU_GRUTA_GELADA.y, BAU_GRUTA_GELADA.z, BLOCK_IDS.CHEST);
  S(gx - 9, gy + 1, gz - 8, BLOCK_IDS.CRISTAL_GELO_BLOCO);
  S(gx - 9, gy + 3, gz - 7, BLOCK_IDS.LANTERN);
}

export const TELEPORT_LOCATIONS = [
  { name: 'Vila Brasilis', x: 2, z: 2, desc: 'Praça central e casinhas' },
  { name: 'Capital do Brasil', x: 0, z: -128, desc: 'Cidade grande com castelo, rei e cidadãos ao norte' },
  { name: 'Cemitério Subterrâneo', x: -48, z: -48, desc: 'Cemitério debaixo da terra, nas cavernas fundas' },
  { name: 'Campo da Vila', x: 24, z: -26, desc: 'Gramado aberto ao lado da vila' },
  { name: 'Pier da Praia', x: 56, z: 4, desc: 'Areia, Lancha Copacabana e Navio Explorador' },
  { name: 'Ilha do Farol', x: 124, z: 4, desc: 'Arquipélago no Oceano Atlântico' },
  { name: 'Rio Amazonas & Ponte', x: 4, z: -74, desc: 'Ponte amazônica, porto e floresta' },
  { name: 'Chapada do Sertão', x: -112, z: 12, desc: 'Caatinga, mandacaru, terra rachada e açude' },
  { name: 'Deserto de Areia', x: -230, z: -16, desc: 'Dunas, cactos e oásis escondido a oeste do sertão' },
  { name: 'Vila do Deserto', x: -292, z: -16, desc: 'Vila de arenito no deserto: poço, ferreiro, loja e aldeões do deserto' },
  { name: 'Pirâmide do Faraó', x: -820, z: -434, desc: 'Pirâmide grande sozinha no Deserto Sem Fim, longe das vilas: múmias, Faraó Supremo e a Tumba Secreta — missão!' },
  { name: 'Mirante da Serra', x: 2, z: 122, desc: 'Montanhas nevadas e araucárias' },
  { name: 'Gruta Gelada', x: -6, z: 134, desc: 'Gruta de gelo na montanha ao lado do Mirante: lago de gelo que racha se ficar parado, cristais de gelo e baú escondido' },
  { name: 'Pântano do Jacaré', x: 195, z: 175, desc: 'Pântano alagado com jacarés e capivaras' },
  { name: 'Vulcão do Sertão', x: -170, z: 150, desc: 'Bioma vulcânico: Baú Guardião de Lava no santuário ao pé do vulcão (leste)' },
  { name: 'Mina Abandonada', x: -50, z: 52, desc: 'Galeria subterrânea com minérios novos do Brasil' },
  { name: 'Farm da Vila Brasilis', x: -34, z: 31, desc: 'Cercado com vaca, porco, galinha e ovelha, do lado da plantação' },
  { name: 'Navio Pirata', x: 168, z: -64, desc: 'Navio no mar: Capitão Fantasma + Baú Guardião de Ouro (400 HP) guardando o baú lendário!' },
  { name: 'Caverna de Cristal', x: 38, z: 79, desc: 'Arco de cristal na praia: Baú Guardião de Cristal guarda o baú lendário no salão' },
  { name: 'Cidade Fantasma do Sertão', x: -160, z: 58, desc: 'Cidade abandonada: Baú Guardião Sombrio guarda o baú lendário; à noite loot raro' },
  { name: 'Floresta Gigante', x: 520, z: 640, desc: 'Terra longe: Amazônia gigante a 800 blocos do centro, rio e mata fechada' },
  { name: 'Serra Nevada Longe', x: -650, z: 520, desc: 'Terra longe: cordilheira nevada a mais de 800 blocos do centro' },
  { name: 'Deserto Sem Fim', x: -720, z: -380, desc: 'Terra longe: deserto enorme a mais de 800 blocos do centro' },
  { name: 'Chapada Longe', x: 680, z: -520, desc: 'Terra longe: cerrado de chapadas a mais de 800 blocos do centro' },
  { name: 'Polo Norte', x: 0, z: -1486, desc: 'Bioma de gelo bem longe ao norte: iglu, icebergs, mar congelado, urso polar, pinguim, foca, morsa e rena' },
  { name: 'Floresta de Outono', x: -1050, z: 850, desc: 'Bioma novo: árvores alaranjadas, folhas caindo e cogumelos' },
  { name: 'Floresta Tropical Profunda', x: 1050, z: -922, desc: 'Bioma novo: cachoeiras, árvores gigantes, cipós e animais exóticos' },
  { name: 'Pantanal Brasileiro', x: 1750, z: 1372, desc: 'Bioma raro bem longe (2.200 blocos): rios, casas de palafita, onça-pintada, boto-cor-de-rosa, jacaré-do-pantanal e cheia à noite' },
];

/**
 * Nome do lugar onde o jogador está: o lugar com nome mais perto, se
 * estiver a até 26 blocos dele (vale também debaixo da terra, para o
 * cemitério e a mina). Fora de qualquer lugar com nome, devolve null.
 */
export function getPlaceAt(x: number, z: number): string | null {
  let best: { name: string; d: number } | null = null;
  for (const loc of TELEPORT_LOCATIONS) {
    const d = Math.hypot(x - loc.x, z - loc.z);
    if (d <= 26 && (!best || d < best.d)) best = { name: loc.name, d };
  }
  return best ? best.name : null;
}


// ---------- Dimensões (Tesouro e Sombria) ----------
export type DimensionId = 'overworld' | 'tesouro' | 'sombria' | 'bedwars' | 'oneblock';

export const DIM_NAMES: Record<DimensionId, string> = {
  overworld: 'Mundo Aberto',
  tesouro: 'Dimensão do Tesouro',
  sombria: 'Dimensão Sombria',
  bedwars: 'Servidor Bed Wars PVP',
  oneblock: 'Servidor One Block',
};

// --- Servidores (pedido do Gilberto 14/12): Bed Wars PVP e One Block ---
// Ilhas do Bed Wars: jogador (verde) a oeste, 3 bots (vermelho, azul,
// amarelo) e ilha do meio com diamante/esmeralda. Chao das ilhas y=30.
export const BEDWARS_Y = 30;
export interface BedwarsIlha {
  time: string; nome: string; cor: string;
  cx: number; cz: number;
  cama: { x: number; y: number; z: number }[];
  spawn: { x: number; y: number; z: number };
  gerador: { x: number; y: number; z: number };
}
export const BEDWARS_ILHAS: BedwarsIlha[] = [
  { time: 'verde', nome: 'Verde (você)', cor: '#22c55e', cx: -28, cz: 0,
    cama: [{x:-31,y:31,z:0},{x:-32,y:31,z:0}], spawn: {x:-27.5,y:31.1,z:0.5}, gerador: {x:-28,y:31,z:3} },
  { time: 'vermelho', nome: 'Vermelho', cor: '#ef4444', cx: 28, cz: 0,
    cama: [{x:31,y:31,z:0},{x:32,y:31,z:0}], spawn: {x:28.5,y:31.1,z:0.5}, gerador: {x:28,y:31,z:3} },
  { time: 'azul', nome: 'Azul', cor: '#3b82f6', cx: 0, cz: -28,
    cama: [{x:0,y:31,z:-31},{x:0,y:31,z:-32}], spawn: {x:0.5,y:31.1,z:-27.5}, gerador: {x:3,y:31,z:-28} },
  { time: 'amarelo', nome: 'Amarelo', cor: '#eab308', cx: 0, cz: 28,
    cama: [{x:0,y:31,z:31},{x:0,y:31,z:32}], spawn: {x:0.5,y:31.1,z:28.5}, gerador: {x:3,y:31,z:28} },
];
export const ONEBLOCK_BLOCO = { x: 0, y: 30, z: 0 };

export const DIM_SPAWN: Record<DimensionId, { x: number; z: number }> = {
  // Spawn do overworld longe da vila: (-70,-70) fica na Amazônia, fora da
  // praça da vila (0,0) — o jogador nasce na mata e caminha até a Vila Brasilis.
  overworld: { x: -70, z: -70 },
  tesouro: { x: -1.5, z: 0.5 },
  sombria: { x: -15.5, z: 0.5 },
  bedwars: { x: -27.5, z: 0.5 },
  oneblock: { x: 0.5, z: 0.5 },
};

export const PORTAL_TARGETS: Record<number, DimensionId> = {
  [BLOCK_IDS.PORTAL_TO_OVERWORLD]: 'overworld',
  [BLOCK_IDS.PORTAL_TO_TESOURO]: 'tesouro',
  [BLOCK_IDS.PORTAL_TO_SOMBRIA]: 'sombria',
};

export function generateDimensionChunk(cx: number, cz: number, dim: DimensionId): Uint16Array {
  const gen = generateDimensionChunkSteps(cx, cz, dim);
  let passo = gen.next();
  while (!passo.done) passo = gen.next();
  return passo.value;
}

function* generateDimensionChunkSteps(cx: number, cz: number, dim: DimensionId): Generator<void, Uint16Array, void> {
  if (dim === 'overworld') return yield* generateChunkVoxelsSteps(cx, cz);
  const blocks = new Uint16Array(CHUNK_SIZE * CHUNK_HEIGHT * CHUNK_SIZE);
  const startX = cx * CHUNK_SIZE;
  const startZ = cz * CHUNK_SIZE;
  const put = (lx: number, y: number, lz: number, block: number) => {
    if (y < 1 || y >= WORLD_HEIGHT) return;
    blocks[((y - WORLD_Y_MIN) * CHUNK_SIZE + lz) * CHUNK_SIZE + lx] = block;
  };

  for (let lx = 0; lx < CHUNK_SIZE; lx++) {
    yield; // fatia anti-congelamento
    const wx = startX + lx;
    for (let lz = 0; lz < CHUNK_SIZE; lz++) {
      const wz = startZ + lz;

      if (dim === 'oneblock') {
        // UM bloco flutuante so: o resto e vazio (a ilha cresce com
        // os blocos que o jogador pega quebrando ele).
        if (wx === ONEBLOCK_BLOCO.x && wz === ONEBLOCK_BLOCO.z) {
          put(lx, ONEBLOCK_BLOCO.y, lz, BLOCK_IDS.GRASS);
        }
      } else if (dim === 'bedwars') {
        // Ilhas flutuantes dos times + ilha do meio (diamante/esmeralda)
        const ilhas = [...BEDWARS_ILHAS.map((i) => ({ cx: i.cx, cz: i.cz, r: 6.2, meio: false })),
          { cx: 0, cz: 0, r: 7.2, meio: true }];
        for (const ilha of ilhas) {
          const d = Math.hypot(wx - ilha.cx, wz - ilha.cz);
          if (d > ilha.r) continue;
          // topo + barriga afunilando pra baixo (ilha flutuante)
          put(lx, BEDWARS_Y, lz, ilha.meio ? BLOCK_IDS.PEDRA_CLARA : BLOCK_IDS.GRASS);
          put(lx, BEDWARS_Y - 1, lz, BLOCK_IDS.DIRT);
          const fundura = Math.max(0, Math.round((ilha.r - d) * 0.9));
          for (let k = 2; k <= 2 + fundura; k++) {
            put(lx, BEDWARS_Y - k, lz, k > 4 ? BLOCK_IDS.PEDRA_PROFUNDA : BLOCK_IDS.STONE);
          }
          if (ilha.meio) {
            // pilares de minerio no meio: diamante e esmeralda
            if ((wx === -3 || wx === 3) && wz === 0) {
              put(lx, BEDWARS_Y + 1, lz, BLOCK_IDS.DIAMOND_ORE);
              put(lx, BEDWARS_Y + 2, lz, BLOCK_IDS.DIAMOND_ORE);
            }
            if (wx === 0 && (wz === -3 || wz === 3)) {
              put(lx, BEDWARS_Y + 1, lz, BLOCK_IDS.EMERALD_ORE);
              put(lx, BEDWARS_Y + 2, lz, BLOCK_IDS.EMERALD_ORE);
            }
            if (wx === 0 && wz === 0) put(lx, BEDWARS_Y + 1, lz, BLOCK_IDS.LANTERN);
          }
        }
        // cama, protecao de tabua, bau, gerador e lampiao de cada time
        for (const ilha of BEDWARS_ILHAS) {
          const [pe, cab] = ilha.cama;
          if (wx === pe.x && wz === pe.z) put(lx, pe.y, lz, BLOCK_IDS.BED);
          if (wx === cab.x && wz === cab.z) put(lx, cab.y, lz, BLOCK_IDS.BED_CABECEIRA);
          // muretinha de tabua em volta da cama (protege a cama)
          const dxC = Math.sign(cab.x - pe.x), dzC = Math.sign(cab.z - pe.z);
          const laterais: [number, number][] = dzC === 0
            ? [[pe.x, pe.z - 1], [pe.x, pe.z + 1], [cab.x, cab.z - 1], [cab.x, cab.z + 1], [cab.x + dxC, cab.z]]
            : [[pe.x - 1, pe.z], [pe.x + 1, pe.z], [cab.x - 1, cab.z], [cab.x + 1, cab.z], [cab.x, cab.z + dzC]];
          for (const [mx, mz] of laterais) {
            if (wx === mx && wz === mz) {
              put(lx, BEDWARS_Y + 1, lz, BLOCK_IDS.WOOD_PLANKS);
              put(lx, BEDWARS_Y + 2, lz, BLOCK_IDS.WOOD_PLANKS);
            }
          }
          if (wx === ilha.gerador.x && wz === ilha.gerador.z) {
            put(lx, BEDWARS_Y + 1, lz, BLOCK_IDS.GOLD_EMERALD);
          }
          const bx = ilha.cx + (ilha.cx === 0 ? -3 : 0);
          const bz = ilha.cz + (ilha.cz === 0 ? -3 : 0);
          if (wx === bx && wz === bz) put(lx, BEDWARS_Y + 1, lz, BLOCK_IDS.CHEST);
          const lx2 = ilha.cx + (ilha.cx === 0 ? 4 : 0);
          const lz2 = ilha.cz + (ilha.cz === 0 ? 4 : 0);
          if (wx === lx2 && wz === lz2) {
            put(lx, BEDWARS_Y + 1, lz, BLOCK_IDS.LOG_PAU_BRASIL);
            put(lx, BEDWARS_Y + 2, lz, BLOCK_IDS.LANTERN);
          }
        }
      } else if (dim === 'tesouro') {
        // Ilhas flutuantes com minérios; o vazio entre elas é perigoso
        const spawnDist = Math.hypot(wx + 1.5, wz - 0.5);
        // Arena do Guardião Dourado: ilha dourada grande colada na ilha
        // principal (centro x 17, z 0), para chegar andando sem cair no
        // vazio. É lá que o lendário da dimensão guarda o tesouro maior.
        const arenaDist = Math.hypot(wx - 17, wz);
        const naArena = arenaDist <= 8.5;
        let topY = 0;
        if (spawnDist <= 8.5 || naArena) {
          topY = 30;
        } else if (fbm2D(wx * 0.045 + 300, wz * 0.045 - 120, 3) > 0.5) {
          topY = 24 + Math.round(fbm2D(wx * 0.09 + 7, wz * 0.09 + 5, 2) * 10);
        }
        if (topY > 0) {
          for (let y = topY - 6; y <= topY; y++) {
            let block: number = y === topY ? BLOCK_IDS.GOLD_EMERALD : BLOCK_IDS.STONE;
            if (block === BLOCK_IDS.STONE && y <= topY - 2) {
              const roll = hash3D(wx * 7, y * 13, wz * 11);
              if (roll > 0.93) block = BLOCK_IDS.TOPAZ_ORE;
              else if (roll > 0.88) block = BLOCK_IDS.DIAMOND_ORE;
              else if (roll > 0.84) block = BLOCK_IDS.GOLD_ORE;
            }
            put(lx, y, lz, block);
          }
          // Flora da Dimensão do Tesouro: árvore dourada, Erva Dourada
          // (Poção de Força) e Cogumelo Dourado (Poção de Velocidade).
          const fr = hash2D(wx * 17 + 3, wz * 19 - 5);
          if (naArena) {
            // Arena limpa para a luta: anel dourado na beira, lampiões
            // nos cantos e nada de árvore/planta no meio do caminho.
            if (arenaDist > 7.4) put(lx, topY, lz, BLOCK_IDS.GOLD_EMERALD);
            if ((Math.abs(wx - 17) === 6 && Math.abs(wz) === 6)) {
              put(lx, topY + 1, lz, BLOCK_IDS.LOG_PAU_BRASIL);
              put(lx, topY + 2, lz, BLOCK_IDS.LANTERN);
            }
          } else if (fr > 0.94) {
            for (let ty = topY + 1; ty <= topY + 3; ty++) put(lx, ty, lz, BLOCK_IDS.LOG_PAU_BRASIL);
            for (let dx = -1; dx <= 1; dx++) {
              for (let dz = -1; dz <= 1; dz++) {
                if (dx === 0 && dz === 0) continue;
                put(lx + dx, topY + 4, lz + dz, BLOCK_IDS.LEAVES_IPE_YELLOW);
              }
            }
            put(lx, topY + 4, lz, BLOCK_IDS.LEAVES_IPE_YELLOW);
          } else if (fr > 0.86) {
            put(lx, topY + 1, lz, BLOCK_IDS.PLANTA_DOURADA);
          } else if (fr > 0.8) {
            put(lx, topY + 1, lz, BLOCK_IDS.COGUMELO_DOURADO);
          }
        }
        // Portal de Retorno bonitinho com moldura 4x5 (miolo 2x3 em
        // x 2..3, y 32..34), no mesmo lugar de antes.
        if (wz === 0 && wx >= 1 && wx <= 4) {
          for (let dy = 0; dy <= 4; dy++) {
            const miolo = (wx === 2 || wx === 3) && dy >= 1 && dy <= 3;
            put(lx, 31 + dy, lz, miolo ? BLOCK_IDS.PORTAL_TO_OVERWORLD : BLOCK_IDS.MOLDURA_RETORNO);
          }
        }
        if (wx === -3 && wz === 0) put(lx, 31, lz, BLOCK_IDS.ALTAR_TESOURO);
      } else {
        // Arena fechada gigante (65x65, muralha alta): o Boitatá
        // gigante e o Rei Boitatá bem maior precisam de espaço para
        // serpenteando lutar sem travar nas paredes.
        const ring = Math.max(Math.abs(wx), Math.abs(wz));
        if (ring <= 32) {
          for (let y = 1; y <= 21; y++) put(lx, y, lz, BLOCK_IDS.STONE);
          put(lx, 22, lz, BLOCK_IDS.ASPHALT);
        } else if (ring <= 34) {
          for (let y = 1; y <= 46; y++) put(lx, y, lz, BLOCK_IDS.STONE);
        }
        // Saída verde bonitinha com moldura 4x5 (miolo 2x3 em
        // x -19..-18, y 24..26), na beira da arena como antes.
        if (wz === 0 && wx >= -20 && wx <= -17) {
          for (let dy = 0; dy <= 4; dy++) {
            const miolo = (wx === -19 || wx === -18) && dy >= 1 && dy <= 3;
            put(lx, 23 + dy, lz, miolo ? BLOCK_IDS.PORTAL_TO_TESOURO : BLOCK_IDS.MOLDURA_TESOURO);
          }
        }
        // Altar Final do Brasil Quest no meio da arena (x 0, z 14):
        // é aqui que o Rei Boitatá é invocado com a Chave do Brasil.
        if (wx === 0 && wz === 14) put(lx, 23, lz, BLOCK_IDS.ALTAR_FINAL);
        if ((wx === -2 || wx === 2) && wz === 14) put(lx, 23, lz, BLOCK_IDS.LANTERN);
        if (wx === 0 && (wz === 12 || wz === 16)) put(lx, 23, lz, BLOCK_IDS.LANTERN);
        // Flora da Dimensão Sombria: cogumelo gigante roxo, Flor da Sombra
        // (Poção de Cura) e Cogumelo Sombrio (Poção de Velocidade).
        if (ring <= 31 && ring >= 2 && !(wz === 0 && wx >= -20 && wx <= -17)) {
          const fr = hash2D(wx * 23 + 11, wz * 29 + 4);
          if (fr > 0.95 && ring >= 26) {
            put(lx, 23, lz, BLOCK_IDS.LOG_PALM);
            put(lx, 24, lz, BLOCK_IDS.LOG_PALM);
            for (let dx = -1; dx <= 1; dx++) {
              for (let dz = -1; dz <= 1; dz++) {
                put(lx + dx, 25, lz + dz, BLOCK_IDS.LEAVES_IPE_PURPLE);
              }
            }
          } else if (fr > 0.87) {
            put(lx, 23, lz, BLOCK_IDS.PLANTA_SOMBRIA);
          } else if (fr > 0.81) {
            put(lx, 23, lz, BLOCK_IDS.COGUMELO_SOMBRIO);
          }
        }
      }
    }
  }
  // Caverna seca absoluta nas dimensões também: nenhuma água nasce
  // aqui (o balde na superfície da ilha/arena continua funcionando).
  for (let i = 0; i < blocks.length; i++) {
    if (blocks[i] === BLOCK_IDS.WATER) blocks[i] = BLOCK_IDS.AIR;
  }
  return blocks;
}
