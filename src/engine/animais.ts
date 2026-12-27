// ============================================================================
// Brasilcraft — Animais do mundo (src/engine/animais.ts)
// ----------------------------------------------------------------------------
// Animais da vida real espalhados pelo mapa, cada tipo no bioma certo.
// O motor (worldEngine.ts) cria um modelo 3D para cada spawn da lista
// (createAnimalModel, em models.ts) e faz eles andarem devagar perto de
// casa, como as capivaras e os jacarés já faziam. Animais são mansos:
// não atacam, só passeiam. Longe do jogador (>82 m) o modelo some da
// tela para não pesar no celular (mesmo culling das capivaras).
// ============================================================================

import { BLOCK_IDS, ITEM_IDS } from '../shared/types.ts';

export type AnimalKind =
  | 'porco'
  | 'macaco'
  | 'galinha'
  | 'cavalo'
  | 'ovelha'
  | 'vaca'
  | 'burro'
  | 'cachorro'
  | 'gato'
  | 'pato'
  | 'cabra'
  | 'onca'
  | 'arara'
  | 'tucano'
  | 'veado'
  | 'loboGuara'
  | 'tamandua'
  | 'anta'
  | 'leao'
  | 'elefante'
  | 'girafa'
  | 'zebra'
  | 'hipopotamo'
  | 'crocodilo'
  | 'urso'
  | 'lobo'
  | 'raposa'
  // Animais reais do Polo Norte (so la, pedido do Gilberto 17/12)
  | 'ursoPolar'
  | 'pinguim'
  | 'foca'
  | 'morsa'
  | 'raposaArtico'
  | 'corujaNeve'
  | 'rena'
  // Pantanal Brasileiro (so la, pedido do Gilberto 17/12)
  | 'jacarePantanal'
  // Mob misterioso do Pantanal (foto do Gilberto 17/12): parado
  // disfarcado de arvore perto de pontes/baus, cospe lama eletrica.
  | 'guardaChuvaBrejo'
  // 18 mobs que a Mojang nao botou (pedido do Gilberto 24/12):
  // design proprio inspirado no conceito de votacao, sem copiar textura.
  | 'iceologer' | 'moobloom' | 'glare' | 'rascal' | 'tuffGolem'
  | 'crab' | 'penguin' | 'barnacle' | 'greatHunger' | 'wildfire'
  | 'meerkat' | 'ostrich' | 'vulture' | 'termite' | 'redDragon'
  | 'alpaca' | 'pigmanBodyguard' | 'shade'
  // Kit Fauna Ameacada CC0 (27/12): so Floresta Tropical Profunda,
  // escala tamanho_real_m do catalogo (faunaKit.ts).
  | 'faunaOnca' | 'faunaMicoLeao' | 'faunaAnta' | 'faunaAraraLear'
  | 'faunaGaviaoReal' | 'faunaPreguica' | 'faunaMacacoAranha'
  | 'faunaTamandua' | 'faunaQueixada' | 'faunaJararacucu'
  // TODAS as 450 especies do kit (vc319): especie vai no spawn/instancia.
  | 'fauna450';

export const ANIMAL_NAMES: Record<AnimalKind, string> = {
  porco: 'Porco',
  macaco: 'Macaco',
  galinha: 'Galinha',
  cavalo: 'Cavalo',
  ovelha: 'Ovelha',
  vaca: 'Vaca',
  burro: 'Burro',
  cachorro: 'Cachorro',
  gato: 'Gato',
  pato: 'Pato',
  cabra: 'Cabra',
  onca: 'Onça-pintada',
  arara: 'Arara-azul',
  tucano: 'Tucano',
  veado: 'Veado-campeiro',
  loboGuara: 'Lobo-guará',
  tamandua: 'Tamanduá-bandeira',
  anta: 'Anta',
  leao: 'Leão',
  elefante: 'Elefante',
  girafa: 'Girafa',
  zebra: 'Zebra',
  hipopotamo: 'Hipopótamo',
  crocodilo: 'Crocodilo',
  urso: 'Urso',
  lobo: 'Lobo',
  raposa: 'Raposa',
  ursoPolar: 'Urso-polar',
  pinguim: 'Pinguim',
  foca: 'Foca',
  morsa: 'Morsa',
  raposaArtico: 'Raposa-do-ártico',
  corujaNeve: 'Coruja-das-neves',
  rena: 'Rena',
  jacarePantanal: 'Jacaré-do-pantanal',
  guardaChuvaBrejo: 'Guarda-Chuva do Brejo',
  iceologer: 'Iceologer', moobloom: 'Moobloom', glare: 'Glare',
  rascal: 'Rascal', tuffGolem: 'Tuff Golem', crab: 'Caranguejo (Crab)',
  penguin: 'Pinguim (Penguin)', barnacle: 'Barnacle',
  greatHunger: 'The Great Hunger', wildfire: 'Wildfire',
  meerkat: 'Meerkat (Suricato)', ostrich: 'Ostrich (Avestruz)',
  vulture: 'Vulture (Urubu)', termite: 'Termite (Cupim)',
  redDragon: 'Red Dragon (Dragão Vermelho)', alpaca: 'Alpaca',
  pigmanBodyguard: 'Pigman Bodyguard', shade: 'Shade (Sombra)',
  faunaOnca: 'Onça-pintada (fauna ameaçada)', faunaMicoLeao: 'Mico-leão-dourado',
  faunaAnta: 'Anta (fauna ameaçada)', faunaAraraLear: 'Arara-azul-de-lear',
  faunaGaviaoReal: 'Gavião-real', faunaPreguica: 'Preguiça-de-coleira',
  faunaMacacoAranha: 'Macaco-aranha', faunaTamandua: 'Tamanduá-bandeira (fauna ameaçada)',
  faunaQueixada: 'Queixada', faunaJararacucu: 'Jararacuçu', fauna450: 'Fauna ameaçada (450)',
};

// Cores de lã das ovelhas (pedido do Gilberto): branca, preta, marrom,
// cinza e rosa — e uma RARA dourada, que pode ou não aparecer (2% de
// chance por ovelha, igual à ovelha rosa rara do Minecraft).
export const CORES_LA_OVELHA = [
  { nome: 'branca', hex: '#f8fafc', chance: 0.38 },
  { nome: 'preta', hex: '#27272a', chance: 0.15 },
  { nome: 'marrom', hex: '#8a5a2b', chance: 0.15 },
  { nome: 'cinza', hex: '#9ca3af', chance: 0.15 },
  { nome: 'rosa', hex: '#f9a8d4', chance: 0.15 },
  { nome: 'dourada rara', hex: '#facc15', chance: 0.02 },
] as const;

export type CorLaOvelha = (typeof CORES_LA_OVELHA)[number];

/** Sorteia a cor da lã de uma ovelha (a dourada é rara: 2%). */
export function sortearCorLaOvelha(aleatorio: number = Math.random()): CorLaOvelha {
  let acumulado = 0;
  for (const cor of CORES_LA_OVELHA) {
    acumulado += cor.chance;
    if (aleatorio < acumulado) return cor;
  }
  return CORES_LA_OVELHA[0];
}

/** Tamanho dos animais do Minecraft (pedido do Gilberto 24/12:
 * "Deixa os animais do tamanho dos animais do Minecraft"): altura
 * final conferida no modelo, proporcional ao personagem de 1,80 —
 * vaca 1,40, ovelha 1,30, porco 0,90, galinha 0,70, cavalo 1,60.
 * escala: multiplica o modelo; raio: colisão no chão (cerca/portão/
 * parede); alturaMira: onde o golpe do jogador acerta no corpo. */
export const ANIMAL_TAMANHO: Record<AnimalKind, { escala: number; raio: number; alturaMira: number }> = {
  porco: { escala: 1.09, raio: 0.38, alturaMira: 0.5 }, // altura 0,90 igual ao porco do Minecraft (personagem 1,80)
  macaco: { escala: 0.96, raio: 0.3, alturaMira: 0.5 }, // altura 0,90 (personagem 1,80)
  galinha: { escala: 0.68, raio: 0.2, alturaMira: 0.35 }, // altura 0,70 igual a galinha do Minecraft (personagem 1,80)
  cavalo: { escala: 1.25, raio: 0.42, alturaMira: 0.9 }, // altura 1,60 igual ao cavalo do Minecraft (personagem 1,80)
  ovelha: { escala: 1.3, raio: 0.4, alturaMira: 0.7 }, // altura 1,30 igual a ovelha do Minecraft (personagem 1,80)
  vaca: { escala: 1.3, raio: 0.44, alturaMira: 0.8 }, // altura 1,40 igual a vaca do Minecraft (personagem 1,80)
  burro: { escala: 1.09, raio: 0.38, alturaMira: 0.8 }, // altura 1,50 igual ao burro do Minecraft (personagem 1,80)
  cachorro: { escala: 0.96, raio: 0.32, alturaMira: 0.5 }, // altura 0,85 igual ao lobo do Minecraft (personagem 1,80)
  gato: { escala: 0.87, raio: 0.26, alturaMira: 0.4 }, // altura 0,70 igual ao gato do Minecraft (personagem 1,80)
  pato: { escala: 0.79, raio: 0.24, alturaMira: 0.4 }, // altura 0,70 (personagem 1,80)
  cabra: { escala: 0.93, raio: 0.36, alturaMira: 0.55 }, // altura 0,95, perto da cabra do Minecraft (0,90) (personagem 1,80)
  onca: { escala: 0.93, raio: 0.4, alturaMira: 0.55 }, // altura 0,90 (personagem 1,80)
  arara: { escala: 0.87, raio: 0.27, alturaMira: 0.5 }, // altura 0,90 igual ao papagaio do Minecraft (personagem 1,80)
  tucano: { escala: 0.88, raio: 0.27, alturaMira: 0.5 }, // altura 0,90 (personagem 1,80)
  veado: { escala: 1.15, raio: 0.38, alturaMira: 0.75 }, // altura corpo ~1,35, galhada ate ~2,0 (personagem 1,80)
  loboGuara: { escala: 0.82, raio: 0.34, alturaMira: 0.65 }, // altura 1,15 (personagem 1,80)
  tamandua: { escala: 1.09, raio: 0.42, alturaMira: 0.55 }, // altura 1,00 (personagem 1,80)
  anta: { escala: 1.22, raio: 0.46, alturaMira: 0.75 }, // altura 1,40 (personagem 1,80)
  leao: { escala: 1.01, raio: 0.44, alturaMira: 0.65 }, // altura 1,25 com juba (personagem 1,80)
  elefante: { escala: 1.75, raio: 0.65, alturaMira: 1.2 }, // altura ~2,50 (personagem 1,80)
  girafa: { escala: 1.4, raio: 0.44, alturaMira: 1.4 }, // altura ~3,10 (personagem 1,80)
  zebra: { escala: 1.27, raio: 0.42, alturaMira: 0.9 }, // altura 1,60 igual ao cavalo (personagem 1,80)
  hipopotamo: { escala: 1.52, raio: 0.6, alturaMira: 0.8 }, // altura 1,50 (personagem 1,80)
  crocodilo: { escala: 1.13, raio: 0.46, alturaMira: 0.35 }, // altura 0,60 (personagem 1,80)
  urso: { escala: 1.21, raio: 0.5, alturaMira: 0.8 }, // altura 1,40 igual ao urso-polar do Minecraft (personagem 1,80)
  lobo: { escala: 0.88, raio: 0.36, alturaMira: 0.5 }, // altura 0,85 igual ao lobo do Minecraft (personagem 1,80)
  raposa: { escala: 0.78, raio: 0.3, alturaMira: 0.42 }, // altura 0,70 igual a raposa do Minecraft (personagem 1,80)
  ursoPolar: { escala: 1.2, raio: 0.55, alturaMira: 0.85 }, // altura 1,40 igual ao urso-polar do Minecraft (personagem 1,80)
  pinguim: { escala: 0.85, raio: 0.25, alturaMira: 0.45 }, // altura 0,90 (personagem 1,80)
  foca: { escala: 0.97, raio: 0.38, alturaMira: 0.35 }, // altura 0,60 (personagem 1,80)
  morsa: { escala: 1.16, raio: 0.55, alturaMira: 0.5 }, // altura 1,00 (personagem 1,80)
  raposaArtico: { escala: 0.78, raio: 0.3, alturaMira: 0.42 }, // altura 0,70 igual a raposa do Minecraft (personagem 1,80)
  corujaNeve: { escala: 0.66, raio: 0.24, alturaMira: 0.4 }, // altura 0,70 (personagem 1,80)
  rena: { escala: 1.05, raio: 0.4, alturaMira: 0.8 }, // altura corpo ~1,30, galhada ate ~1,85 (personagem 1,80)
  jacarePantanal: { escala: 1.1, raio: 0.44, alturaMira: 0.32 }, // altura 0,55 (personagem 1,80)
  guardaChuvaBrejo: { escala: 1.0, raio: 0.55, alturaMira: 1.7 }, // altura mob alto de ~4-6 blocos (boss, nao muda) (personagem 1,80)
  // 18 mobs Mojang: altura proporcional ao conceito (personagem 1,80)
  iceologer: { escala: 0.8, raio: 0.34, alturaMira: 1.1 }, // ~1,95 illager alto
  moobloom: { escala: 1.17, raio: 0.44, alturaMira: 0.8 }, // 1,40 igual vaca
  glare: { escala: 0.66, raio: 0.3, alturaMira: 0.55 }, // ~0,65 flutuando
  rascal: { escala: 0.64, raio: 0.28, alturaMira: 0.5 }, // ~0,95 baixinho
  tuffGolem: { escala: 0.79, raio: 0.34, alturaMira: 0.6 }, // ~1,05 estatua
  crab: { escala: 0.77, raio: 0.42, alturaMira: 0.3 }, // ~0,55 garra grande
  penguin: { escala: 0.63, raio: 0.25, alturaMira: 0.45 }, // ~0,90
  barnacle: { escala: 1.04, raio: 0.5, alturaMira: 0.6 }, // ~1,15 boca tentaculo
  greatHunger: { escala: 0.95, raio: 0.55, alturaMira: 0.7 }, // ~1,30 bocarra
  wildfire: { escala: 1.0, raio: 0.4, alturaMira: 1.0 }, // ~1,80 flutuando
  meerkat: { escala: 0.63, raio: 0.22, alturaMira: 0.4 }, // ~0,70 em pe
  ostrich: { escala: 0.79, raio: 0.36, alturaMira: 1.1 }, // ~2,10 pescoco alto
  vulture: { escala: 0.72, raio: 0.34, alturaMira: 0.6 }, // ~1,00
  termite: { escala: 0.51, raio: 0.26, alturaMira: 0.25 }, // ~0,45
  redDragon: { escala: 1.06, raio: 0.7, alturaMira: 1.2 }, // ~2,60 com asas
  alpaca: { escala: 0.83, raio: 0.4, alturaMira: 0.95 }, // ~1,70 pescoco
  pigmanBodyguard: { escala: 0.85, raio: 0.42, alturaMira: 1.1 }, // ~2,00 guarda
  shade: { escala: 0.81, raio: 0.36, alturaMira: 1.0 }, // ~1,90 flutuando
  // Kit fauna: escala 1 = tamanho_real_m ja aplicado no modelo.
  faunaOnca: { escala: 1, raio: 0.42, alturaMira: 0.55 },
  faunaMicoLeao: { escala: 1, raio: 0.16, alturaMira: 0.16 },
  faunaAnta: { escala: 1, raio: 0.46, alturaMira: 0.7 },
  faunaAraraLear: { escala: 1, raio: 0.2, alturaMira: 0.4 },
  faunaGaviaoReal: { escala: 1, raio: 0.26, alturaMira: 0.55 },
  faunaPreguica: { escala: 1, raio: 0.2, alturaMira: 0.3 },
  faunaMacacoAranha: { escala: 1, raio: 0.3, alturaMira: 0.45 },
  faunaTamandua: { escala: 1, raio: 0.42, alturaMira: 0.55 },
  faunaQueixada: { escala: 1, raio: 0.34, alturaMira: 0.45 },
  faunaJararacucu: { escala: 1, raio: 0.4, alturaMira: 0.22 },
  fauna450: { escala: 1, raio: 0.34, alturaMira: 0.4 },
};

export interface AnimalSpawn {
  id: string;
  kind: AnimalKind;
  x: number;
  z: number;
  /** Habitat do kit fauna450 (pool rotativo por bioma). */
  faunaHabitat?: string;
}

/** Velocidade de passeio (blocos/s) e raio de passeio de cada tipo. */
export const ANIMAL_BEHAVIOR: Record<AnimalKind, { speed: number; radius: number }> = {
  porco: { speed: 0.42, radius: 2.6 },
  macaco: { speed: 0.55, radius: 3.4 },
  galinha: { speed: 0.5, radius: 2.2 },
  cavalo: { speed: 0.6, radius: 4.2 },
  ovelha: { speed: 0.38, radius: 2.6 },
  vaca: { speed: 0.34, radius: 3.0 },
  burro: { speed: 0.44, radius: 3.2 },
  cachorro: { speed: 0.62, radius: 3.6 },
  gato: { speed: 0.58, radius: 2.4 },
  pato: { speed: 0.4, radius: 2.4 },
  cabra: { speed: 0.5, radius: 3.0 },
  onca: { speed: 0.5, radius: 4.5 },
  arara: { speed: 0.7, radius: 7 },
  tucano: { speed: 0.65, radius: 6 },
  veado: { speed: 0.55, radius: 5 },
  loboGuara: { speed: 0.7, radius: 7 },
  tamandua: { speed: 0.38, radius: 4 },
  anta: { speed: 0.42, radius: 5 },
  leao: { speed: 0.55, radius: 7 },
  elefante: { speed: 0.34, radius: 6 },
  girafa: { speed: 0.5, radius: 6 },
  zebra: { speed: 0.58, radius: 6 },
  hipopotamo: { speed: 0.36, radius: 4 },
  crocodilo: { speed: 0.3, radius: 3 },
  urso: { speed: 0.45, radius: 6 },
  lobo: { speed: 0.68, radius: 7 },
  raposa: { speed: 0.66, radius: 5 },
  ursoPolar: { speed: 0.5, radius: 8 },
  pinguim: { speed: 0.38, radius: 3 },
  foca: { speed: 0.3, radius: 3 },
  morsa: { speed: 0.28, radius: 3 },
  raposaArtico: { speed: 0.64, radius: 5 },
  corujaNeve: { speed: 0.6, radius: 7 },
  rena: { speed: 0.55, radius: 6 },
  jacarePantanal: { speed: 0.32, radius: 3.5 },
  guardaChuvaBrejo: { speed: 0.01, radius: 0.1 }, // paradão disfarçado de árvore
  iceologer: { speed: 0.5, radius: 6 }, moobloom: { speed: 0.34, radius: 3 },
  glare: { speed: 0.6, radius: 5 }, rascal: { speed: 0.7, radius: 6 },
  tuffGolem: { speed: 0.22, radius: 2.4 }, crab: { speed: 0.45, radius: 3 },
  penguin: { speed: 0.4, radius: 3 }, barnacle: { speed: 0.35, radius: 3.5 },
  greatHunger: { speed: 0.45, radius: 6 }, wildfire: { speed: 0.5, radius: 6 },
  meerkat: { speed: 0.65, radius: 4 }, ostrich: { speed: 0.7, radius: 7 },
  vulture: { speed: 0.6, radius: 8 }, termite: { speed: 0.4, radius: 2.5 },
  redDragon: { speed: 0.55, radius: 10 }, alpaca: { speed: 0.42, radius: 4 },
  faunaOnca: { speed: 0.5, radius: 6 }, faunaMicoLeao: { speed: 0.55, radius: 4 },
  faunaAnta: { speed: 0.4, radius: 5 }, faunaAraraLear: { speed: 0.65, radius: 7 },
  faunaGaviaoReal: { speed: 0.6, radius: 7 }, faunaPreguica: { speed: 0.12, radius: 2 },
  faunaMacacoAranha: { speed: 0.55, radius: 5 }, faunaTamandua: { speed: 0.36, radius: 4 },
  faunaQueixada: { speed: 0.5, radius: 5 }, faunaJararacucu: { speed: 0.28, radius: 3 }, fauna450: { speed: 0.45, radius: 5 },
  pigmanBodyguard: { speed: 0.5, radius: 5 }, shade: { speed: 0.55, radius: 7 },
};

export const ANIMAL_SPAWNS: AnimalSpawn[] = [
  // --- Perto da Vila Brasilis: pasto e quintal ---
  { id: 'vac-1', kind: 'vaca', x: 8, z: 18 },
  { id: 'vac-2', kind: 'vaca', x: 14, z: 16 },
  { id: 'vac-3', kind: 'vaca', x: -14, z: 20 },
  { id: 'por-1', kind: 'porco', x: -8, z: 16 },
  { id: 'por-2', kind: 'porco', x: -12, z: 8 },
  { id: 'por-3', kind: 'porco', x: 20, z: 10 },
  { id: 'gal-1', kind: 'galinha', x: 4, z: 14 },
  { id: 'gal-2', kind: 'galinha', x: -4, z: 10 },
  { id: 'gal-3', kind: 'galinha', x: 10, z: 4 },
  { id: 'gal-4', kind: 'galinha', x: -16, z: -6 },
  { id: 'ove-1', kind: 'ovelha', x: 16, z: -8 },
  { id: 'ove-2', kind: 'ovelha', x: -18, z: 14 },
  { id: 'ove-3', kind: 'ovelha', x: 6, z: -14 },
  { id: 'ove-8', kind: 'ovelha', x: 18, z: 2 },
  { id: 'ove-9', kind: 'ovelha', x: -20, z: 2 },
  { id: 'cav-1', kind: 'cavalo', x: -20, z: -10 },
  { id: 'cav-2', kind: 'cavalo', x: 22, z: -6 },
  { id: 'bur-1', kind: 'burro', x: -10, z: -16 },
  { id: 'cao-1', kind: 'cachorro', x: 2, z: 8 },
  { id: 'cao-2', kind: 'cachorro', x: -6, z: -4 },
  { id: 'gat-1', kind: 'gato', x: 8, z: -2 },
  { id: 'gat-2', kind: 'gato', x: -2, z: 16 },
  // --- Amazônia: macaco e onça na mata ---
  { id: 'mac-1', kind: 'macaco', x: -60, z: -70 },
  { id: 'mac-2', kind: 'macaco', x: -78, z: -60 },
  { id: 'mac-3', kind: 'macaco', x: -50, z: -88 },
  { id: 'mac-4', kind: 'macaco', x: -90, z: -80 },
  { id: 'onc-1', kind: 'onca', x: -70, z: -90 },
  { id: 'onc-2', kind: 'onca', x: -45, z: -65 },
  { id: 'gal-5', kind: 'galinha', x: -62, z: -78 },
  { id: 'ara-1', kind: 'arara', x: -55, z: -75 },
  { id: 'ara-2', kind: 'arara', x: -82, z: -72 },
  { id: 'tuc-1', kind: 'tucano', x: -66, z: -58 },
  { id: 'tuc-2', kind: 'tucano', x: -48, z: -82 },
  { id: 'vei-1', kind: 'veado', x: -58, z: -84 },
  { id: 'vei-2', kind: 'veado', x: -74, z: -64 },
  { id: 'ant-1', kind: 'anta', x: -84, z: -88 },
  { id: 'tam-1', kind: 'tamandua', x: -42, z: -72 },
  // --- Pampa: cavalo, vaca e ovelha no campo aberto ---
  { id: 'cav-3', kind: 'cavalo', x: 60, z: 60 },
  { id: 'cav-4', kind: 'cavalo', x: 80, z: 80 },
  { id: 'vac-4', kind: 'vaca', x: 70, z: 70 },
  { id: 'ove-4', kind: 'ovelha', x: 55, z: 85 },
  { id: 'ove-5', kind: 'ovelha', x: 90, z: 65 },
  { id: 'ove-10', kind: 'ovelha', x: 70, z: 90 },
  { id: 'ove-11', kind: 'ovelha', x: 45, z: 75 },
  { id: 'cab-1', kind: 'cabra', x: 75, z: 55 },
  // --- Pantanal: pato e porco na beira da água ---
  { id: 'pat-1', kind: 'pato', x: 180, z: 165 },
  { id: 'pat-2', kind: 'pato', x: 200, z: 170 },
  { id: 'pat-3', kind: 'pato', x: 190, z: 190 },
  { id: 'por-4', kind: 'porco', x: 175, z: 155 },
  // --- Praia: galinha e pato na areia ---
  { id: 'gal-6', kind: 'galinha', x: 60, z: 12 },
  { id: 'pat-4', kind: 'pato', x: 70, z: -2 },
  // --- Serra: cabra e ovelha nas montanhas ---
  { id: 'cab-2', kind: 'cabra', x: 10, z: 120 },
  { id: 'cab-3', kind: 'cabra', x: -8, z: 130 },
  { id: 'ove-6', kind: 'ovelha', x: 4, z: 112 },
  { id: 'bur-2', kind: 'burro', x: -14, z: 118 },
  // --- Sertão / Chapada: burro e cabra no seco ---
  { id: 'bur-3', kind: 'burro', x: -110, z: 20 },
  { id: 'cab-4', kind: 'cabra', x: -100, z: 8 },
  { id: 'por-5', kind: 'porco', x: -118, z: 26 },
  // --- Cerrado/Pantanal: bichos novos do Brasil ---
  { id: 'lob-1', kind: 'loboGuara', x: -34, z: 66 },
  { id: 'lob-2', kind: 'loboGuara', x: -58, z: 58 },
  { id: 'tam-2', kind: 'tamandua', x: -46, z: 74 },
  { id: 'vei-3', kind: 'veado', x: -28, z: 62 },
  { id: 'ant-2', kind: 'anta', x: 188, z: 176 },
  { id: 'ara-3', kind: 'arara', x: 196, z: 162 },
  { id: 'tuc-3', kind: 'tucano', x: 182, z: 188 },
  // --- Cerrado: cavalo e vaca no chapadão ---
  { id: 'cav-5', kind: 'cavalo', x: -40, z: 60 },
  { id: 'vac-5', kind: 'vaca', x: -52, z: 70 },
  { id: 'ove-7', kind: 'ovelha', x: -30, z: 78 },
  { id: 'ove-12', kind: 'ovelha', x: -38, z: 66 },
  // --- Savana (pampa/cerrado): leão, elefante, girafa e zebra ---
  { id: 'leo-1', kind: 'leao', x: 96, z: 88 },
  { id: 'leo-2', kind: 'leao', x: 102, z: 82 },
  { id: 'leo-3', kind: 'leao', x: -66, z: 84 },
  { id: 'ele-1', kind: 'elefante', x: 88, z: 96 },
  { id: 'ele-2', kind: 'elefante', x: -72, z: 76 },
  { id: 'gir-1', kind: 'girafa', x: 92, z: 76 },
  { id: 'gir-2', kind: 'girafa', x: -60, z: 90 },
  { id: 'zeb-1', kind: 'zebra', x: 98, z: 94 },
  { id: 'zeb-2', kind: 'zebra', x: 104, z: 90 },
  { id: 'zeb-3', kind: 'zebra', x: -64, z: 70 },
  // --- Pantanal: hipopótamo e crocodilo na água ---
  { id: 'hip-1', kind: 'hipopotamo', x: 192, z: 182 },
  { id: 'hip-2', kind: 'hipopotamo', x: 184, z: 168 },
  { id: 'cro-1', kind: 'crocodilo', x: 198, z: 176 },
  { id: 'cro-2', kind: 'crocodilo', x: 178, z: 186 },
  // --- Serra/cerrado: urso, lobo e raposa ---
  { id: 'urs-1', kind: 'urso', x: 16, z: 128 },
  { id: 'urs-2', kind: 'urso', x: -18, z: 124 },
  { id: 'lob-3', kind: 'lobo', x: 22, z: 118 },
  { id: 'lob-4', kind: 'lobo', x: 66, z: 98 },
  { id: 'rap-1', kind: 'raposa', x: -24, z: 70 },
  { id: 'rap-2', kind: 'raposa', x: 14, z: 108 },
  // --- Farm da Vila Brasilis: cercado a oeste da plantação
  // (x -40..-28, z 24..38, com cerca e portão — ver noise.ts).
  // Os animais daqui moram dentro do cercado e não fogem. ---
  { id: 'farm-vac-1', kind: 'vaca', x: -36, z: 28 },
  { id: 'farm-vac-2', kind: 'vaca', x: -32, z: 33 },
  { id: 'farm-por-1', kind: 'porco', x: -37, z: 34 },
  { id: 'farm-por-2', kind: 'porco', x: -31, z: 27 },
  { id: 'farm-gal-1', kind: 'galinha', x: -34, z: 30 },
  { id: 'farm-gal-2', kind: 'galinha', x: -30, z: 35 },
  { id: 'farm-gal-3', kind: 'galinha', x: -38, z: 31 },
  { id: 'farm-ove-1', kind: 'ovelha', x: -35, z: 36 },
  { id: 'farm-ove-2', kind: 'ovelha', x: -30, z: 29 },
  { id: 'farm-ove-3', kind: 'ovelha', x: -33, z: 26 },
  // --- Polo Norte (0,-1500): animais reais do artico, so la ---
  { id: 'pol-urs-1', kind: 'ursoPolar', x: 14, z: -1492 },
  { id: 'pol-urs-2', kind: 'ursoPolar', x: -22, z: -1518 },
  { id: 'pol-pin-1', kind: 'pinguim', x: 6, z: -1488 },
  { id: 'pol-pin-2', kind: 'pinguim', x: 9, z: -1490 },
  { id: 'pol-pin-3', kind: 'pinguim', x: -7, z: -1489 },
  { id: 'pol-pin-4', kind: 'pinguim', x: 18, z: -1510 },
  { id: 'pol-foc-1', kind: 'foca', x: -12, z: -1494 },
  { id: 'pol-foc-2', kind: 'foca', x: 24, z: -1498 },
  { id: 'pol-mor-1', kind: 'morsa', x: -18, z: -1506 },
  { id: 'pol-mor-2', kind: 'morsa', x: 28, z: -1522 },
  { id: 'pol-rap-1', kind: 'raposaArtico', x: 4, z: -1524 },
  { id: 'pol-rap-2', kind: 'raposaArtico', x: -30, z: -1496 },
  { id: 'pol-cor-1', kind: 'corujaNeve', x: 12, z: -1528 },
  { id: 'pol-cor-2', kind: 'corujaNeve', x: -16, z: -1482 },
  { id: 'pol-ren-1', kind: 'rena', x: 20, z: -1536 },
  { id: 'pol-ren-2', kind: 'rena', x: 26, z: -1532 },
  { id: 'pol-ren-3', kind: 'rena', x: -26, z: -1538 },
  // --- Pantanal Brasileiro (1750,1350), bem longe e raro: onca-
  // pintada cacando na beira, jacare-do-pantanal na lagoa das
  // palafitas, arara-azul e anta so neste bioma. ---
  { id: 'pan-onc-1', kind: 'onca', x: 1722, z: 1322 },
  { id: 'pan-onc-2', kind: 'onca', x: 1786, z: 1388 },
  { id: 'pan-onc-3', kind: 'onca', x: 1698, z: 1406 },
  { id: 'pan-jac-1', kind: 'jacarePantanal', x: 1738, z: 1342 },
  { id: 'pan-jac-2', kind: 'jacarePantanal', x: 1764, z: 1362 },
  { id: 'pan-jac-3', kind: 'jacarePantanal', x: 1744, z: 1374 },
  { id: 'pan-jac-4', kind: 'jacarePantanal', x: 1772, z: 1330 },
  { id: 'pan-ara-1', kind: 'arara', x: 1730, z: 1310 },
  { id: 'pan-ara-2', kind: 'arara', x: 1778, z: 1402 },
  { id: 'pan-ant-1', kind: 'anta', x: 1710, z: 1370 },
  { id: 'pan-pat-1', kind: 'pato', x: 1758, z: 1328 },
  // Guarda-Chuva do Brejo: perto do pier/ponte das palafitas, de
  // uma casa com bau e da cachoeira do bau escondido (1870,1253).
  { id: 'pan-gcb-1', kind: 'guardaChuvaBrejo', x: 1743, z: 1368 },
  { id: 'pan-gcb-2', kind: 'guardaChuvaBrejo', x: 1763, z: 1344 },
  { id: 'pan-gcb-3', kind: 'guardaChuvaBrejo', x: 1861, z: 1263 },
  { id: 'pan-gcb-4', kind: 'guardaChuvaBrejo', x: 1732, z: 1382 },
  // --- 18 mobs que a Mojang nao botou (24/12), cada um no seu lugar ---
  { id: 'moj-ice-1', kind: 'iceologer', x: 10, z: -1496 },
  { id: 'moj-ice-2', kind: 'iceologer', x: -14, z: -1526 },
  { id: 'moj-moo-1', kind: 'moobloom', x: 26, z: 22 },
  { id: 'moj-moo-2', kind: 'moobloom', x: -24, z: -18 },
  { id: 'moj-gla-1', kind: 'glare', x: -56, z: -66 },
  { id: 'moj-ras-1', kind: 'rascal', x: 14, z: 124 },
  { id: 'moj-tuf-1', kind: 'tuffGolem', x: 2, z: 6 },
  { id: 'moj-cra-1', kind: 'crab', x: 64, z: 6 },
  { id: 'moj-cra-2', kind: 'crab', x: 74, z: -6 },
  { id: 'moj-pen-1', kind: 'penguin', x: 12, z: -1486 },
  { id: 'moj-pen-2', kind: 'penguin', x: -10, z: -1502 },
  { id: 'moj-bar-1', kind: 'barnacle', x: 82, z: 2 },
  { id: 'moj-hun-1', kind: 'greatHunger', x: -20, z: 132 },
  { id: 'moj-wil-1', kind: 'wildfire', x: -112, z: 14 },
  { id: 'moj-mee-1', kind: 'meerkat', x: 100, z: 84 },
  { id: 'moj-mee-2', kind: 'meerkat', x: 94, z: 92 },
  { id: 'moj-ost-1', kind: 'ostrich', x: 90, z: 72 },
  { id: 'moj-vul-1', kind: 'vulture', x: -104, z: 26 },
  { id: 'moj-ter-1', kind: 'termite', x: 84, z: 90 },
  { id: 'moj-ter-2', kind: 'termite', x: 86, z: 88 },
  { id: 'moj-dra-1', kind: 'redDragon', x: 24, z: 138 },
  { id: 'moj-alp-1', kind: 'alpaca', x: 18, z: 116 },
  { id: 'moj-alp-2', kind: 'alpaca', x: -4, z: 108 },
  { id: 'moj-pig-1', kind: 'pigmanBodyguard', x: -116, z: 30 },
  { id: 'moj-sha-1', kind: 'shade', x: -84, z: -74 },
  // --- Kit Fauna Ameacada CC0 na Floresta Tropical Profunda
  // (centro 1050,-950; Viajar Rapido cai 1050,-922): poucos vivos
  // por vez, culling de 82 m igual aos outros animais. ---
  { id: 'ftp-onca-1', kind: 'fauna450', faunaHabitat: 'tropical', x: 1042, z: -936 },
  { id: 'ftp-onca-2', kind: 'fauna450', faunaHabitat: 'tropical', x: 1078, z: -968 },
  { id: 'ftp-mico-1', kind: 'fauna450', faunaHabitat: 'tropical', x: 1056, z: -928 },
  { id: 'ftp-mico-2', kind: 'fauna450', faunaHabitat: 'tropical', x: 1034, z: -958 },
  { id: 'ftp-anta-1', kind: 'fauna450', faunaHabitat: 'tropical', x: 1064, z: -944 },
  { id: 'ftp-arara-1', kind: 'fauna450', faunaHabitat: 'tropical', x: 1048, z: -918 },
  { id: 'ftp-arara-2', kind: 'fauna450', faunaHabitat: 'tropical', x: 1086, z: -940 },
  { id: 'ftp-gaviao-1', kind: 'fauna450', faunaHabitat: 'tropical', x: 1028, z: -930 },
  { id: 'ftp-preguica-1', kind: 'fauna450', faunaHabitat: 'tropical', x: 1058, z: -962 },
  { id: 'ftp-aranha-1', kind: 'fauna450', faunaHabitat: 'tropical', x: 1038, z: -946 },
  { id: 'ftp-aranha-2', kind: 'fauna450', faunaHabitat: 'tropical', x: 1072, z: -922 },
  { id: 'ftp-tamandua-1', kind: 'fauna450', faunaHabitat: 'tropical', x: 1092, z: -956 },
  { id: 'ftp-queixada-1', kind: 'fauna450', faunaHabitat: 'tropical', x: 1022, z: -964 },
  { id: 'ftp-queixada-2', kind: 'fauna450', faunaHabitat: 'tropical', x: 1068, z: -982 },
  { id: 'ftp-jararacucu-1', kind: 'fauna450', faunaHabitat: 'tropical', x: 1044, z: -974 },
  // Slots rotativos fauna450 nos outros biomas (especie muda todo dia)
  { id: 'fauna-pan-1', kind: 'fauna450', faunaHabitat: 'pantanal', x: 1746, z: 1340 },
  { id: 'fauna-pan-2', kind: 'fauna450', faunaHabitat: 'pantanal', x: 1766, z: 1364 },
  { id: 'fauna-pan-3', kind: 'fauna450', faunaHabitat: 'pantanal', x: 1734, z: 1356 },
  { id: 'fauna-pan-4', kind: 'fauna450', faunaHabitat: 'pantanal', x: 1758, z: 1328 },
  { id: 'fauna-out-1', kind: 'fauna450', faunaHabitat: 'outono', x: -1042, z: 842 },
  { id: 'fauna-out-2', kind: 'fauna450', faunaHabitat: 'outono', x: -1064, z: 866 },
  { id: 'fauna-out-3', kind: 'fauna450', faunaHabitat: 'outono', x: -1032, z: 858 },
  { id: 'fauna-out-4', kind: 'fauna450', faunaHabitat: 'outono', x: -1056, z: 828 },
  { id: 'fauna-cer-1', kind: 'fauna450', faunaHabitat: 'cerrado', x: 96, z: 76 },
  { id: 'fauna-cer-2', kind: 'fauna450', faunaHabitat: 'cerrado', x: -88, z: 52 },
  { id: 'fauna-seco-1', kind: 'fauna450', faunaHabitat: 'seco', x: -286, z: -16 },
  { id: 'fauna-praia-1', kind: 'fauna450', faunaHabitat: 'praia', x: 48, z: 18 },
];

// ============================================================================
// Farm: abater animais, drops e atração com comida
// ============================================================================

/** Vida de cada animal (quantos golpes aguenta antes de cair). */
export const ANIMAL_HP: Record<AnimalKind, number> = {
  porco: 10,
  macaco: 8,
  galinha: 4,
  cavalo: 16,
  ovelha: 8,
  vaca: 12,
  burro: 14,
  cachorro: 10,
  gato: 8,
  pato: 4,
  cabra: 10,
  onca: 20,
  arara: 8,
  tucano: 8,
  veado: 12,
  loboGuara: 14,
  tamandua: 16,
  anta: 24,
  leao: 26,
  elefante: 40,
  girafa: 22,
  zebra: 16,
  hipopotamo: 34,
  crocodilo: 24,
  urso: 30,
  lobo: 16,
  raposa: 10,
  ursoPolar: 36,
  pinguim: 8,
  foca: 14,
  morsa: 30,
  raposaArtico: 10,
  corujaNeve: 8,
  rena: 18,
  jacarePantanal: 22,
  guardaChuvaBrejo: 60,
  iceologer: 24, moobloom: 12, glare: 10, rascal: 14, tuffGolem: 30,
  crab: 10, penguin: 8, barnacle: 28, greatHunger: 36, wildfire: 30,
  meerkat: 8, ostrich: 16, vulture: 14, termite: 6, redDragon: 80,
  alpaca: 16, pigmanBodyguard: 40, shade: 26,
  faunaOnca: 20, faunaMicoLeao: 6, faunaAnta: 24, faunaAraraLear: 8,
  faunaGaviaoReal: 12, faunaPreguica: 8, faunaMacacoAranha: 10,
  faunaTamandua: 16, faunaQueixada: 14, faunaJararacucu: 16, fauna450: 12,
};

export interface AnimalDrop {
  itemId: number;
  min: number;
  max: number;
  chance: number;
}

/**
 * O que cada animal dropa ao ser abatido. A ovelha também dropa a lã
 * da cor dela (o motor junta a lã separada, porque a cor é sorteada).
 */
export const ANIMAL_DROPS: Record<AnimalKind, AnimalDrop[]> = {
  // Quantidades no espírito do Minecraft: carne 1-3, couro/pena 0-2
  // (min 0 = às vezes não cai), lã da ovelha separada pela cor.
  vaca: [
    { itemId: ITEM_IDS.BIFE_CRU, min: 1, max: 3, chance: 1 },
    { itemId: ITEM_IDS.COURO, min: 0, max: 2, chance: 1 },
  ],
  porco: [{ itemId: ITEM_IDS.PORCO_CRU, min: 1, max: 3, chance: 1 }],
  galinha: [
    { itemId: ITEM_IDS.FRANGO_CRU, min: 1, max: 1, chance: 1 },
    { itemId: ITEM_IDS.PENA, min: 0, max: 2, chance: 1 },
  ],
  ovelha: [{ itemId: ITEM_IDS.CARNEIRO_CRU, min: 1, max: 2, chance: 1 }],
  cabra: [
    { itemId: ITEM_IDS.CARNEIRO_CRU, min: 1, max: 2, chance: 1 },
    { itemId: ITEM_IDS.LEITE, min: 1, max: 1, chance: 0.25 },
  ],
  pato: [
    { itemId: ITEM_IDS.FRANGO_CRU, min: 1, max: 1, chance: 1 },
    { itemId: ITEM_IDS.PENA, min: 0, max: 2, chance: 1 },
  ],
  cavalo: [{ itemId: ITEM_IDS.COURO, min: 0, max: 2, chance: 1 }],
  burro: [{ itemId: ITEM_IDS.COURO, min: 0, max: 2, chance: 1 }],
  cachorro: [{ itemId: ITEM_IDS.BONE, min: 0, max: 1, chance: 1 }],
  gato: [{ itemId: ITEM_IDS.STRING, min: 0, max: 2, chance: 1 }],
  macaco: [{ itemId: ITEM_IDS.COCO_VERDE, min: 0, max: 2, chance: 1 }],
  onca: [
    { itemId: ITEM_IDS.RAW_MEAT, min: 1, max: 2, chance: 1 },
    { itemId: ITEM_IDS.COURO, min: 0, max: 2, chance: 1 },
  ],
  arara: [{ itemId: ITEM_IDS.PENA, min: 1, max: 3, chance: 1 }],
  tucano: [{ itemId: ITEM_IDS.PENA, min: 1, max: 2, chance: 1 }],
  veado: [
    { itemId: ITEM_IDS.RAW_MEAT, min: 1, max: 3, chance: 1 },
    { itemId: ITEM_IDS.COURO, min: 0, max: 2, chance: 1 },
  ],
  loboGuara: [{ itemId: ITEM_IDS.COURO, min: 0, max: 1, chance: 1 }],
  tamandua: [{ itemId: ITEM_IDS.COURO, min: 0, max: 2, chance: 1 }],
  anta: [
    { itemId: ITEM_IDS.RAW_MEAT, min: 2, max: 4, chance: 1 },
    { itemId: ITEM_IDS.COURO, min: 1, max: 2, chance: 1 },
  ],
  leao: [
    { itemId: ITEM_IDS.RAW_MEAT, min: 1, max: 3, chance: 1 },
    { itemId: ITEM_IDS.COURO, min: 1, max: 2, chance: 1 },
  ],
  elefante: [{ itemId: ITEM_IDS.COURO, min: 2, max: 4, chance: 1 }],
  girafa: [
    { itemId: ITEM_IDS.RAW_MEAT, min: 1, max: 3, chance: 1 },
    { itemId: ITEM_IDS.COURO, min: 0, max: 2, chance: 1 },
  ],
  zebra: [
    { itemId: ITEM_IDS.RAW_MEAT, min: 1, max: 2, chance: 1 },
    { itemId: ITEM_IDS.COURO, min: 1, max: 2, chance: 1 },
  ],
  hipopotamo: [
    { itemId: ITEM_IDS.RAW_MEAT, min: 2, max: 4, chance: 1 },
    { itemId: ITEM_IDS.COURO, min: 1, max: 3, chance: 1 },
  ],
  crocodilo: [
    { itemId: ITEM_IDS.RAW_MEAT, min: 1, max: 3, chance: 1 },
    { itemId: ITEM_IDS.COURO, min: 1, max: 2, chance: 1 },
  ],
  jacarePantanal: [
    { itemId: ITEM_IDS.RAW_MEAT, min: 1, max: 2, chance: 1 },
    { itemId: ITEM_IDS.COURO, min: 0, max: 2, chance: 1 },
  ],
  guardaChuvaBrejo: [
    { itemId: ITEM_IDS.LAMA_CONDUTORA, min: 2, max: 4, chance: 1 },
    { itemId: BLOCK_IDS.LOG_PANTANAL, min: 1, max: 2, chance: 0.8 },
  ],
  urso: [
    { itemId: ITEM_IDS.RAW_MEAT, min: 2, max: 4, chance: 1 },
    { itemId: ITEM_IDS.COURO, min: 1, max: 2, chance: 1 },
  ],
  lobo: [{ itemId: ITEM_IDS.COURO, min: 0, max: 1, chance: 1 }],
  raposa: [{ itemId: ITEM_IDS.COURO, min: 0, max: 1, chance: 1 }],
  ursoPolar: [
    { itemId: ITEM_IDS.RAW_MEAT, min: 2, max: 4, chance: 1 },
    { itemId: ITEM_IDS.COURO, min: 1, max: 2, chance: 1 },
  ],
  pinguim: [
    { itemId: ITEM_IDS.RAW_FISH, min: 0, max: 1, chance: 1 },
    { itemId: ITEM_IDS.PENA, min: 1, max: 2, chance: 1 },
  ],
  foca: [
    { itemId: ITEM_IDS.RAW_MEAT, min: 1, max: 2, chance: 1 },
    { itemId: ITEM_IDS.COURO, min: 1, max: 2, chance: 1 },
  ],
  morsa: [
    { itemId: ITEM_IDS.RAW_MEAT, min: 2, max: 4, chance: 1 },
    { itemId: ITEM_IDS.COURO, min: 1, max: 3, chance: 1 },
  ],
  raposaArtico: [{ itemId: ITEM_IDS.COURO, min: 0, max: 1, chance: 1 }],
  corujaNeve: [{ itemId: ITEM_IDS.PENA, min: 1, max: 3, chance: 1 }],
  rena: [
    { itemId: ITEM_IDS.RAW_MEAT, min: 1, max: 3, chance: 1 },
    { itemId: ITEM_IDS.COURO, min: 0, max: 2, chance: 1 },
  ],
  // 18 mobs Mojang
  iceologer: [{ itemId: ITEM_IDS.STRING, min: 0, max: 2, chance: 1 }],
  moobloom: [{ itemId: ITEM_IDS.BIFE_CRU, min: 1, max: 3, chance: 1 }, { itemId: ITEM_IDS.COURO, min: 0, max: 2, chance: 1 }],
  glare: [{ itemId: ITEM_IDS.STRING, min: 0, max: 1, chance: 1 }],
  rascal: [{ itemId: ITEM_IDS.COURO, min: 0, max: 1, chance: 1 }],
  tuffGolem: [{ itemId: ITEM_IDS.BONE, min: 0, max: 1, chance: 1 }],
  crab: [{ itemId: ITEM_IDS.RAW_FISH, min: 1, max: 2, chance: 1 }],
  penguin: [{ itemId: ITEM_IDS.RAW_FISH, min: 0, max: 1, chance: 1 }, { itemId: ITEM_IDS.PENA, min: 1, max: 2, chance: 1 }],
  barnacle: [{ itemId: ITEM_IDS.RAW_FISH, min: 1, max: 3, chance: 1 }],
  greatHunger: [{ itemId: ITEM_IDS.RAW_MEAT, min: 1, max: 3, chance: 1 }, { itemId: ITEM_IDS.BONE, min: 0, max: 2, chance: 1 }],
  wildfire: [{ itemId: ITEM_IDS.BONE, min: 0, max: 2, chance: 1 }],
  meerkat: [{ itemId: ITEM_IDS.COURO, min: 0, max: 1, chance: 1 }],
  ostrich: [{ itemId: ITEM_IDS.FRANGO_CRU, min: 1, max: 2, chance: 1 }, { itemId: ITEM_IDS.PENA, min: 1, max: 3, chance: 1 }],
  vulture: [{ itemId: ITEM_IDS.PENA, min: 1, max: 3, chance: 1 }],
  termite: [{ itemId: ITEM_IDS.STRING, min: 0, max: 1, chance: 1 }],
  redDragon: [{ itemId: ITEM_IDS.RAW_MEAT, min: 3, max: 6, chance: 1 }, { itemId: ITEM_IDS.COURO, min: 2, max: 4, chance: 1 }],
  alpaca: [{ itemId: ITEM_IDS.COURO, min: 0, max: 2, chance: 1 }],
  pigmanBodyguard: [{ itemId: ITEM_IDS.PORCO_CRU, min: 1, max: 3, chance: 1 }],
  shade: [{ itemId: ITEM_IDS.STRING, min: 0, max: 2, chance: 1 }],
  faunaOnca: [{ itemId: ITEM_IDS.RAW_MEAT, min: 1, max: 2, chance: 1 }],
  faunaMicoLeao: [{ itemId: ITEM_IDS.COCO_VERDE, min: 0, max: 1, chance: 1 }],
  faunaAnta: [{ itemId: ITEM_IDS.RAW_MEAT, min: 2, max: 3, chance: 1 }],
  faunaAraraLear: [{ itemId: ITEM_IDS.PENA, min: 1, max: 3, chance: 1 }],
  faunaGaviaoReal: [{ itemId: ITEM_IDS.PENA, min: 1, max: 2, chance: 1 }],
  faunaPreguica: [{ itemId: ITEM_IDS.COURO, min: 0, max: 1, chance: 1 }],
  faunaMacacoAranha: [{ itemId: ITEM_IDS.COCO_VERDE, min: 0, max: 2, chance: 1 }],
  faunaTamandua: [{ itemId: ITEM_IDS.COURO, min: 0, max: 2, chance: 1 }],
  faunaQueixada: [{ itemId: ITEM_IDS.PORCO_CRU, min: 1, max: 3, chance: 1 }],
  faunaJararacucu: [{ itemId: ITEM_IDS.RAW_MEAT, min: 1, max: 2, chance: 1 }],
  fauna450: [{ itemId: ITEM_IDS.RAW_MEAT, min: 0, max: 1, chance: 1 }],
};

/** Carne crua -> assada quando o animal morre queimando (fogo/lava/
 *  Aspecto Flamejante), igual ao Minecraft. */
export const CARNE_ASSADA_DO_DROP: Record<number, number> = {
  [ITEM_IDS.BIFE_CRU]: ITEM_IDS.BIFE_ASSADO,
  [ITEM_IDS.PORCO_CRU]: ITEM_IDS.PORCO_ASSADO,
  [ITEM_IDS.FRANGO_CRU]: ITEM_IDS.FRANGO_ASSADO,
  [ITEM_IDS.CARNEIRO_CRU]: ITEM_IDS.CARNEIRO_ASSADO,
  [ITEM_IDS.RAW_MEAT]: ITEM_IDS.COOKED_MEAT,
  [ITEM_IDS.RAW_FISH]: ITEM_IDS.COOKED_FISH,
};

/**
 * Comida que atrai cada animal da farm: com ela na mão, o animal segue
 * o jogador; apertando E (Entrar/Usar) perto dele, ele come, fica
 * morando naquele lugar (dá para trazer para dentro do cercado).
 */
export const ANIMAL_ATRACT_FOOD: Partial<Record<AnimalKind, number[]>> = {
  vaca: [ITEM_IDS.TRIGO, ITEM_IDS.SEMENTE_TRIGO],
  ovelha: [ITEM_IDS.TRIGO, ITEM_IDS.SEMENTE_TRIGO],
  cabra: [ITEM_IDS.TRIGO, ITEM_IDS.CENOURA],
  porco: [ITEM_IDS.CENOURA, ITEM_IDS.BATATA],
  galinha: [ITEM_IDS.SEMENTE_MILHO, ITEM_IDS.SEMENTE_TRIGO, ITEM_IDS.MILHO],
  pato: [ITEM_IDS.SEMENTE_MILHO, ITEM_IDS.SEMENTE_ARROZ],
  cavalo: [ITEM_IDS.CENOURA, ITEM_IDS.MILHO],
  burro: [ITEM_IDS.CENOURA, ITEM_IDS.MILHO],
  cachorro: [ITEM_IDS.BONE, ITEM_IDS.BIFE_CRU],
  gato: [ITEM_IDS.RAW_FISH],
  arara: [ITEM_IDS.SEMENTE_MILHO, ITEM_IDS.COCO_VERDE],
  tucano: [ITEM_IDS.SEMENTE_MILHO],
  veado: [ITEM_IDS.CENOURA, ITEM_IDS.TRIGO],
  anta: [ITEM_IDS.CENOURA, ITEM_IDS.MILHO],
  elefante: [ITEM_IDS.MILHO, ITEM_IDS.CENOURA],
  girafa: [ITEM_IDS.CENOURA, ITEM_IDS.TRIGO],
  zebra: [ITEM_IDS.CENOURA, ITEM_IDS.TRIGO],
  hipopotamo: [ITEM_IDS.MILHO],
  urso: [ITEM_IDS.MILHO, ITEM_IDS.CENOURA],
  lobo: [ITEM_IDS.BONE, ITEM_IDS.RAW_MEAT],
  raposa: [ITEM_IDS.RAW_MEAT],
  rena: [ITEM_IDS.CENOURA, ITEM_IDS.TRIGO],
  pinguim: [ITEM_IDS.RAW_FISH],
  moobloom: [ITEM_IDS.TRIGO, ITEM_IDS.SEMENTE_TRIGO],
  alpaca: [ITEM_IDS.TRIGO, ITEM_IDS.CENOURA],
  penguin: [ITEM_IDS.RAW_FISH],
  meerkat: [ITEM_IDS.CENOURA],
  ostrich: [ITEM_IDS.SEMENTE_MILHO, ITEM_IDS.MILHO],
};
