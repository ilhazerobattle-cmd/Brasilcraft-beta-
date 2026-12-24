// ============================================================================
// Brasilcraft — Animais aquáticos (src/engine/animaisAquaticos.ts)
// ----------------------------------------------------------------------------
// Peixes e bichos do mar e do rio, da vida real e do Brasil. Cada tipo fica
// no lugar certo: mar (leste, praia), Rio Amazonas (norte), Pantanal e
// praia rasa. Eles NADAM na água — nunca andam na terra. O motor
// (worldEngine.ts) cria um modelo 3D para cada spawn da lista
// (createAquaticModel, em models.ts) e faz eles nadarem em círculos
// devagar perto de casa, com culling de 82 m para não pesar no celular
// (igual às capivaras e aos animais de terra).
//
// Profundidade: a água vai da superfície (WATER_LEVEL = 14) até o fundo
// do mar/rio. Cada tipo nada numa profundidade (em blocos abaixo da
// superfície); o motor prende o bicho entre o fundo e a superfície, e
// o caranguejo anda no fundo (floorWalker), como na vida real.
// ============================================================================

export type AquaticKind =
  | 'peixe'
  | 'tartaruga'
  | 'golfinho'
  | 'tubarao'
  | 'baleia'
  | 'polvo'
  | 'arraia'
  | 'caranguejo'
  | 'camarao'
  | 'peixeBoi'
  | 'piranha'
  | 'dourado'
  | 'tucunare'
  | 'cavaloMarinho'
  | 'lula'
  | 'boto';

export const AQUATIC_NAMES: Record<AquaticKind, string> = {
  peixe: 'Peixe tropical',
  tartaruga: 'Tartaruga marinha',
  golfinho: 'Golfinho',
  tubarao: 'Tubarão',
  baleia: 'Baleia',
  polvo: 'Polvo',
  arraia: 'Arraia',
  caranguejo: 'Caranguejo',
  camarao: 'Camarão',
  peixeBoi: 'Peixe-boi',
  piranha: 'Piranha',
  dourado: 'Dourado',
  tucunare: 'Tucunaré',
  cavaloMarinho: 'Cavalo-marinho',
  lula: 'Lula',
  boto: 'Boto-cor-de-rosa',
};

/** Tamanho estilo Minecraft dos aquáticos (24/12, mesmo pedido dos
 * de terra): peixe/lula/tartaruga pequenos igual ao Minecraft,
 * baleia/tubarão/golfinho grandes, peixinho proporcional. */
export const AQUATIC_ESCALA: Record<AquaticKind, number> = {
  peixe: 0.8,
  tartaruga: 0.9,
  golfinho: 1.2,
  tubarao: 1.4,
  baleia: 1.8,
  polvo: 1.0,
  arraia: 1.1,
  caranguejo: 0.8,
  camarao: 0.6,
  peixeBoi: 1.2,
  piranha: 0.7,
  dourado: 0.9,
  tucunare: 0.9,
  cavaloMarinho: 0.7,
  lula: 1.0,
  boto: 1.2,
};

export interface AquaticSpawn {
  id: string;
  kind: AquaticKind;
  x: number;
  z: number;
}

export interface AquaticBehavior {
  /** Velocidade de nado (blocos/s). */
  speed: number;
  /** Raio do círculo de nado. */
  radius: number;
  /** Profundidade preferida, em blocos abaixo da superfície da água. */
  depth: number;
  /** Quanto o bicho sobe e desce nadando. */
  bob: number;
  /** Anda no fundo (caranguejo), em vez de nadar no meio da água. */
  floorWalker?: boolean;
}

export const AQUATIC_BEHAVIOR: Record<AquaticKind, AquaticBehavior> = {
  peixe: { speed: 0.9, radius: 3.5, depth: 1.2, bob: 0.3 },
  tartaruga: { speed: 0.35, radius: 4, depth: 1.5, bob: 0.25 },
  golfinho: { speed: 1.4, radius: 6, depth: 2, bob: 0.4 },
  tubarao: { speed: 1.1, radius: 6, depth: 2.5, bob: 0.4 },
  baleia: { speed: 0.5, radius: 7, depth: 3.5, bob: 0.5 },
  polvo: { speed: 0.4, radius: 2.5, depth: 2.5, bob: 0.3 },
  arraia: { speed: 0.6, radius: 4, depth: 3, bob: 0.2 },
  caranguejo: { speed: 0.35, radius: 2, depth: 0.5, bob: 0.05, floorWalker: true },
  camarao: { speed: 0.7, radius: 2.5, depth: 1, bob: 0.25 },
  peixeBoi: { speed: 0.35, radius: 4, depth: 1.2, bob: 0.25 },
  piranha: { speed: 1.2, radius: 3, depth: 1, bob: 0.3 },
  dourado: { speed: 1, radius: 4, depth: 1.2, bob: 0.3 },
  tucunare: { speed: 1, radius: 4, depth: 1.2, bob: 0.3 },
  cavaloMarinho: { speed: 0.25, radius: 1.5, depth: 1.5, bob: 0.2 },
  lula: { speed: 0.9, radius: 4, depth: 2, bob: 0.4 },
  boto: { speed: 1.15, radius: 5, depth: 1.1, bob: 0.55 },
};

export const AQUATIC_SPAWNS: AquaticSpawn[] = [
  // --- Mar (leste, praia): água funda a partir de x ~ 60 ---
  { id: 'px-1', kind: 'peixe', x: 58, z: 8 },
  { id: 'px-2', kind: 'peixe', x: 66, z: -6 },
  { id: 'px-3', kind: 'peixe', x: 72, z: 20 },
  { id: 'px-4', kind: 'peixe', x: 80, z: 30 },
  { id: 'px-5', kind: 'peixe', x: 90, z: 10 },
  { id: 'px-6', kind: 'peixe', x: 95, z: -15 },
  { id: 'tar-1', kind: 'tartaruga', x: 62, z: 14 },
  { id: 'tar-2', kind: 'tartaruga', x: 85, z: 25 },
  { id: 'tar-3', kind: 'tartaruga', x: 100, z: -5 },
  { id: 'golf-1', kind: 'golfinho', x: 90, z: 35 },
  { id: 'golf-2', kind: 'golfinho', x: 105, z: 5 },
  { id: 'golf-3', kind: 'golfinho', x: 95, z: 50 },
  { id: 'tub-1', kind: 'tubarao', x: 100, z: 20 },
  { id: 'tub-2', kind: 'tubarao', x: 115, z: -10 },
  { id: 'tub-3', kind: 'tubarao', x: 110, z: 45 },
  { id: 'bal-1', kind: 'baleia', x: 115, z: 15 },
  { id: 'bal-2', kind: 'baleia', x: 105, z: 60 },
  { id: 'pol-1', kind: 'polvo', x: 70, z: 40 },
  { id: 'pol-2', kind: 'polvo', x: 88, z: -20 },
  { id: 'arr-1', kind: 'arraia', x: 66, z: 30 },
  { id: 'arr-2', kind: 'arraia', x: 92, z: 0 },
  { id: 'cavm-1', kind: 'cavaloMarinho', x: 58, z: 26 },
  { id: 'cavm-2', kind: 'cavaloMarinho', x: 74, z: 4 },
  { id: 'lul-1', kind: 'lula', x: 84, z: 12 },
  { id: 'lul-2', kind: 'lula', x: 98, z: 32 },
  // --- Praia rasa: caranguejo e camarão na beira ---
  { id: 'car-1', kind: 'caranguejo', x: 54, z: 10 },
  { id: 'car-2', kind: 'caranguejo', x: 60, z: -6 },
  { id: 'car-3', kind: 'caranguejo', x: 58, z: 24 },
  { id: 'car-4', kind: 'caranguejo', x: 52, z: 38 },
  { id: 'cam-1', kind: 'camarao', x: 56, z: 2 },
  { id: 'cam-2', kind: 'camarao', x: 60, z: 18 },
  { id: 'cam-3', kind: 'camarao', x: 64, z: -14 },
  // --- Rio Amazonas (o canal do rio passa por z ~ -60..-84 no norte;
  // coordenadas conferidas na água de verdade) ---
  { id: 'pir-1', kind: 'piranha', x: -140, z: -60 },
  { id: 'pir-2', kind: 'piranha', x: -80, z: -76 },
  { id: 'pir-3', kind: 'piranha', x: -50, z: -84 },
  { id: 'pir-4', kind: 'piranha', x: -20, z: -80 },
  { id: 'dou-1', kind: 'dourado', x: -110, z: -64 },
  { id: 'dou-2', kind: 'dourado', x: -65, z: -81 },
  { id: 'dou-3', kind: 'dourado', x: -35, z: -83 },
  { id: 'tuc-1', kind: 'tucunare', x: -95, z: -74 },
  { id: 'tuc-2', kind: 'tucunare', x: -30, z: -82 },
  { id: 'tuc-3', kind: 'tucunare', x: -10, z: -76 },
  { id: 'pbo-1', kind: 'peixeBoi', x: -120, z: -62 },
  { id: 'pbo-2', kind: 'peixeBoi', x: -45, z: -84 },
  { id: 'tar-4', kind: 'tartaruga', x: -100, z: -68 },
  { id: 'tar-5', kind: 'tartaruga', x: -25, z: -81 },
  // --- Pantanal (x 160..230, z 140..210): nas lagoas de verdade ---
  { id: 'pir-5', kind: 'piranha', x: 186, z: 145 },
  { id: 'pir-6', kind: 'piranha', x: 212, z: 168 },
  { id: 'pir-7', kind: 'piranha', x: 224, z: 159 },
  { id: 'pbo-3', kind: 'peixeBoi', x: 199, z: 147 },
  { id: 'pbo-4', kind: 'peixeBoi', x: 181, z: 200 },
  { id: 'dou-4', kind: 'dourado', x: 192, z: 152 },
  { id: 'dou-5', kind: 'dourado', x: 218, z: 161 },
  { id: 'tuc-4', kind: 'tucunare', x: 171, z: 202 },
  { id: 'tuc-5', kind: 'tucunare', x: 215, z: 165 },
  { id: 'cam-4', kind: 'camarao', x: 205, z: 142 },
  { id: 'px-7', kind: 'peixe', x: 177, z: 202 },
  { id: 'px-8', kind: 'peixe', x: 164, z: 208 },
  // --- Pantanal Brasileiro (1750,1350): boto-cor-de-rosa so na
  // agua de la (lagoa das palafitas), com piranha e dourado. ---
  { id: 'pan-boto-1', kind: 'boto', x: 1742, z: 1358 },
  { id: 'pan-boto-2', kind: 'boto', x: 1762, z: 1344 },
  { id: 'pan-boto-3', kind: 'boto', x: 1752, z: 1332 },
  { id: 'pan-pir-1', kind: 'piranha', x: 1736, z: 1368 },
  { id: 'pan-dou-1', kind: 'dourado', x: 1768, z: 1376 },
];
