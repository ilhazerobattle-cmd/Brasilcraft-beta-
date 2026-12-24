import * as THREE from 'three';
import {
  type ArmorLoadout,
  BIOME_TROPHIES,
  BLOCK_DEFS,
  BLOCK_IDS,
  BLOCK_MINING,
  CROP_BY_BLOCK,
  CROP_BY_SEED,
  CROPS,
  LA_POR_COR,
  type GameMode,
  getItemInfo,
  ITEM_IDS,
  nivelEncantamento,
  type BlockEdit,
  type ChatMessage,
  type ClientMessage,
  type DroppedItemState,
  type PlayerState,
  type ServerMessage,
  type ShipwreckChestLoot,
  type ShipwreckInfo,
  type SkinConfig,
  ehTelhado,
  ehItemTelhado,
  ehTelhadoNovo,
  infoTelhadoNovo,
  itemTelhadoPorMaterial,
  materialPorItemTelhado,
  telhadoEquivalente,
  TELHADO_INCLINACOES,
  TELHADO_MATERIAIS,
  TELHADO_PECAS,
  cabecaPistao,
  ehCabecaPistao,
  ehCacto,
  ehFunil,
  ehArco,
  ehGeloQuebradico,
  ehTnt,
  ehTntAcesa,
  ehTroncoArvore,
  ehFolhaArvore,
  vetorFunil,
  tamanhoDaPilha,
  ehTocha,
  ehTochaAcesa,
  ehTochaApagada,
  direcaoTocha,
  ehComponenteEnergia,
  ehFioBrasaViva,
  ehPistao,
  ehPlacaPressao,
  infoPistao,
  pistaoNaDirecao,
  placaPressaoBase,
  placaPressaoPisada,
  VEHICLE_CATALOG,
  type VehicleState,
  type VehicleType,
  type WeatherKind,
} from '../shared/types.ts';
import { soundEngine } from './audio.ts';
import { TocadorVitrola, discosDoBau } from './vitrola.ts';
import { buildChunkMesh, createChunkMeshBuilder, type ChunkMeshBuilder, type ChunkMeshGroup, disposeChunkMesh } from './chunkMesher.ts';
import { alturasOclusaoDoChunk, caixaTapada } from './occlusionCulling.ts';
import { buildImpostorLonge, buildLowPolyChunkMesh, disposeImpostorLonge, type ImpostorLonge } from './lod.ts';
import {
  createAnimalModel,
  createAquaticModel,
  createBrazilFlagModel,
  createCapybaraModel,
  createJacareModel,
  createCharacterModel,
  criarPlacaInscrito,
  criarPlacaNomeLive,
  createDroppedItemMesh,
  createFirstPersonHand,
  BOITATA_ESCALA,
  createNightMobModel,
  createGuardiaoCaipiraModel,
  type GuardiaoCaipiraRig,
  createBauGuardiaoModel,
  type BauGuardiaoRig,
  type BauGuardiaoTipo,
  REI_BOITATA_ESCALA,
  createShipwreckModel,
  createSoccerBallModel,
  createToucanModel,
  createTrophyModel,
  createVehicleModel,
  descartarGrupo,
  type CharacterRig,
  type NightMobKind,
  type NightMobRig,
  type ShipwreckRig,
  type VehicleRig,
} from './models.ts';
import { BED_COLORS, createMinecraftBedModel } from './bedModel.ts';
import {
  BASE_GROUND_Y,
  BIOME_CATALOG,
  type BiomeInfo,
  CHUNK_SIZE,
  createChunkGenBuilder,
  type ChunkGenBuilder,
  generateChunkVoxels,
  generateDimensionChunk,
  DIM_NAMES,
  DIM_SPAWN,
  BEDWARS_ILHAS,
  BEDWARS_Y,
  ONEBLOCK_BLOCO,
  getPlaceAt,
  PORTAL_TARGETS,
  type DimensionId,
  getBiomeAt,
  getTerrainHeight,
  getWorldSeed,
  setWorldSeed,
  spawnDaSementeAtual,
  dentroDaVilaProtegida,
  blocosMuralhaVila,
  WATER_LEVEL,
  WORLD_HEIGHT,
  NAVIO_PIRATA,
  CIDADE_FANTASMA,
  CAVERNA_CRISTAL,
  BAUS_GUARDIAO,
  PIRAMIDE_FARAO,
  PANTANAL_BRASILEIRO,
  BAU_CACHOEIRA_PANTANAL,
  BAU_GRUTA_GELADA,
  GRUTA_GELADA,
  WORLD_Y_MIN,
} from './noise.ts';
import { BRAZILIAN_NPCS, CAPYBARA_SPAWNS, JACARE_SPAWNS, type NpcProfile } from './npcs.ts';
import {
  ANIMAL_ATRACT_FOOD,
  ANIMAL_BEHAVIOR,
  ANIMAL_DROPS,
  ANIMAL_HP,
  ANIMAL_NAMES,
  ANIMAL_SPAWNS,
  ANIMAL_TAMANHO,
  CARNE_ASSADA_DO_DROP,
  sortearCorLaOvelha,
  type AnimalKind,
} from './animais.ts';
import {
  AQUATIC_BEHAVIOR,
  AQUATIC_SPAWNS,
  type AquaticKind,
} from './animaisAquaticos.ts';
import { createWorldMaterials, type WorldMaterials } from './textures.ts';
import { ProximityVoiceManager } from './voiceChat.ts';
import { CONTROL_DEFS, getBindings, type ControlAction } from './controls.ts';
import { blocosDaCasa, CHAO_DA_VILA_Y, listarCasasDaVila, posicaoCama } from './dono.ts';
import { getDeviceToken } from './nick.ts';
import { buildServerWsUrl, SABOR_APK } from './serverUrl.ts';
import { CeuBonito } from './ceu.ts';
import {
  aplicarBrilhoSolNaAgua,
  aplicarCausticasNoFundo,
  criarUniformesAguaSol,
  RaiosSolDentroDaAgua,
  type UniformesAguaSol,
} from './aguaSol.ts';
import {
  materiaisDosBlocosPlanta,
  transformarPlanta,
  type BlocoPlanta,
  type EstruturaPlanta,
} from '../shared/construcoes.ts';
import {
  ESTILOS_TELHADO,
  gerarTelhadoRetangulo,
  inferirPecaTelhado,
  vizinhosTelhado,
} from '../shared/telhadoHytale.ts';

// Mudas de arvore de cada bioma: planta, cresce em etapas e a
// farinha de osso acelera, igual Minecraft.
const MUDAS_ARVORE: Record<number, { nome: string; folha: number; altura: number; raioCopa: number }> = {
  [ITEM_IDS.MUDA_PAU_BRASIL]: { nome: 'Pau-Brasil', folha: BLOCK_IDS.LEAVES_GREEN, altura: 5, raioCopa: 2 },
  [ITEM_IDS.MUDA_COQUEIRO]: { nome: 'Coqueiro', folha: BLOCK_IDS.LEAVES_GREEN, altura: 6, raioCopa: 2 },
  [ITEM_IDS.MUDA_IPE_AMARELO]: { nome: 'Ipê Amarelo', folha: BLOCK_IDS.LEAVES_IPE_YELLOW, altura: 5, raioCopa: 2 },
  [ITEM_IDS.MUDA_IPE_ROXO]: { nome: 'Ipê Roxo', folha: BLOCK_IDS.LEAVES_IPE_PURPLE, altura: 5, raioCopa: 2 },
  [ITEM_IDS.MUDA_MANGUEIRA]: { nome: 'Mangueira', folha: BLOCK_IDS.LEAVES_GREEN, altura: 4, raioCopa: 2 },
  [ITEM_IDS.MUDA_JATOBA]: { nome: 'Jatobá', folha: BLOCK_IDS.LEAVES_GREEN, altura: 7, raioCopa: 2 },
  [ITEM_IDS.MUDA_ARAUCARIA]: { nome: 'Araucária', folha: BLOCK_IDS.LEAVES_GREEN, altura: 8, raioCopa: 1 },
  [ITEM_IDS.MUDA_UMBUZEIRO]: { nome: 'Umbuzeiro', folha: BLOCK_IDS.LEAVES_GREEN, altura: 3, raioCopa: 2 },
};
function ehMudaArvore(id: number): boolean {
  return id in MUDAS_ARVORE;
}

export interface PreviaEstruturaInfo {
  estruturaId: string;
  nome: string;
  emoji: string;
  x: number;
  y: number;
  z: number;
  largura: number;
  profundidade: number;
  altura: number;
  /** Materiais cobrados ao confirmar (Montador de Telhado). */
  materiais?: { itemId: number; quantidade: number }[];
  /** Telhado nao ganha fundacao de pedra embaixo do beiral. */
  semFundacao?: boolean;
  /** Livro: planta fantasma MANUAL guiada (nao constroi sozinha). */
  modo?: 'guia' | 'telhado';
}

export interface PlantaGuiaInfo {
  nome: string;
  emoji: string;
  feitos: number;
  total: number;
  errados: number;
  fixada: boolean;
  materiaisRestantes: { itemId: number; quantidade: number }[];
}

export interface TelhadoHudInfo {
  modo: 'item' | 'montador';
  material: number;
  materialNome: string;
  inclinacaoNome: string;
  pecaNome: string;
  estiloNome: string;
  giro: number;
}

export type TimePreset = 'auto' | 'amanhecer' | 'manha' | 'meio-dia' | 'tarde' | 'noite' | 'meia-noite';

export type CameraMode = 'first' | 'second' | 'third';

export interface HudSnapshot {
  x: number;
  y: number;
  z: number;
  yaw: number;
  biome: BiomeInfo;
  /** Nome do lugar com nome onde o jogador está (null fora deles). */
  placeName: string | null;
  cameraMode: CameraMode;
  inVehicle: VehicleState | null;
  nearbyVehicle: VehicleState | null;
  nearbyNpc: { id: string; name: string; role: string } | null;
  playerCount: number;
  players: PlayerState[];
  vehicles: VehicleState[];
  connected: boolean;
  worldMode: 'offline' | 'online';
  worldSeed: string;
  timeOfDay: number;
  timePhase: string;
  pointerLocked: boolean;
  /** Mouse preso/capturado ou livre ja virando a visao (aviso some). */
  mouseCaptured: boolean;
  /** Captura REAL pegou (pointer lock ou nativa), sem o mouse livre. */
  mousePresoReal: boolean;
  mouseDetectado: boolean;
  tecladoDetectado: boolean;
  weather: WeatherKind;
  /** Clima do bioma agora: temperatura em graus (dia/noite) e rotulo. */
  climaTemp: number;
  collectedTrophies: string[];
  boostActive: boolean;
  gamepadConnected: boolean;
  gamepadName: string | null;
  /** Último aparelho usado de verdade: toque, mouse, teclado ou controle Bluetooth. */
  inputSource: 'toque' | 'mouse' | 'teclado' | 'controle';
  /** Diagnóstico do detector de mouse (Configurações): fonte, captura, eventos. */
  mouseDiag: string;
  /** Diagnóstico do toque fotografável: vetor do analógico + Quebrar. */
  diagToque: string;
  /** Barra de vida do mob/animal atingido por último (combate). */
  alvoBar: { name: string; hp: number; maxHp: number } | null;
  voiceActive: boolean;
  voiceSpeaking: boolean;
  nearbySpeakers: { id: string; name: string; distance: number }[];
  miningProgress: number;
  /** Recarga do ataque igual Minecraft Java: a listinha da espada
   *  enche de inicioMs ate inicioMs+duracaoMs (null = carga cheia). */
  ataqueRecarga: { inicioMs: number; duracaoMs: number } | null;
  hp: number;
  maxHp: number;
  defense: number;
  armor: ArmorLoadout;
  gameMode: GameMode;
  isFlying: boolean;
  hunger: number;
  /** Sede do addon Sobrevivência no Oceano (só vale com addon ligado). */
  sede: number;
  maxSede: number;
  addonOceano: boolean;
  maxHunger: number;
  saturation: number;
  oxygen: number;
  maxOxygen: number;
  underwater: boolean;
  /** Dentro da lava: App mostra o brilho laranja de queimadura. */
  naLava: boolean;
  /** Olhar amaldiçoado do VULTROX: tela roxa temporária. */
  olharAmaldicoado: boolean;
  /** Totem da Imortalidade acabou de salvar: brilho dourado na tela. */
  totemAtivou: boolean;
  /** Planta fantasma do Livro (construcao manual guiada). */
  plantaGuia: PlantaGuiaInfo | null;
  /** Agachar alternando ligado (botão Agachar aceso no HUD). */
  agachado: boolean;
  shieldBlocking: boolean;
  nearbyChest: ShipwreckInfo | null;
  /** Baú de madeira (casa ou colocado pelo jogador) perto/mirado. */
  nearbyBauKey: string | null;
  nearbyFurnaceKey: string | null;
  /** Mesa de Construção perto/mirada (abrir a grade 3x3). */
  nearbyMesaKey: string | null;
  /** Mesa de Encantamento perto/mirada (abrir para encantar). */
  nearbyEncantamentoKey: string | null;
  /** Vitrola de Forró perto/mirada (ligar/desligar a sequência). */
  nearbyVitrolaKey: string | null;
  /** Vitrola tocando agora (nome do disco), para o botão do HUD. */
  vitrolaTocandoNome: string | null;
  hurtFlashAt: number;
  questStage: number;
  questLabel: string;
  /** Barra de vida do boss perto do jogador (null sem boss por perto). */
  bossBar: { name: string; hp: number; maxHp: number; color: string } | null;
  /** Telhado novo na mao: botoes de girar/inclinacao/peca no HUD. */
  telhado: TelhadoHudInfo | null;
  /** Servidor Bed Wars/One Block: placarzinho no topo da tela. */
  servidor: { modo: 'bedwars' | 'oneblock'; titulo: string; linhas: string[] } | null;
}

export interface WorldCallbacks {
  onHudUpdate: (snap: HudSnapshot) => void;
  onChatMessage: (msg: ChatMessage) => void;
  onChatHistory: (msgs: ChatMessage[]) => void;
  onPlayerId: (id: string) => void;
  onToggleMenu: () => void;
  /** Tecla de inventário (padrão E, configurável): abre/fecha o inventário. */
  onToggleInventory?: () => void;
  onFecharTela?: () => void;
  onFocusChat: () => void;
  /** Coletou item do chao; devolve quantos couberam (pilha de 64). */
  onItemCollected: (itemId: number, count: number) => number;
  onItemDropped: (itemId: number) => boolean;
  onBlockPlaced: (blockId: number, source: 'main' | 'offhand') => boolean;
  onSwapOffhand: () => void;
  onMiningBlocked?: (reason: string) => void;
  /** Gastou 1 de durabilidade do item (ferramenta/arma/arco/escudo/armadura). */
  onDurabilidade?: (itemId: number) => void;
  /** Remendo: conserta durabilidade do item ao derrotar mob/minerar. */
  onRepararItem?: (itemId: number, quantidade: number) => void;
  onBossDefeated?: () => void;
  /** O jogador zerou o Brasil Quest (derrotou o Rei Boitatá). */
  onQuestComplete?: () => void;
  /** O jogador tem estes itens no inventário? (para o Altar Final) */
  onCheckHasItems?: (ids: number[]) => boolean;
  /** Consome 1 unidade de cada item (a Chave do Brasil no Altar Final). */
  onConsumeItems?: (ids: number[]) => void;
  onTrophyCollected: (trophyId: string, name: string) => void;
  onVehicleUsed: (category: 'barco') => void;
  onNpcTalk: (name: string, role: string, line: string) => void;
  /** Falou com aldeao da loja do Bed Wars: abre a loja dele. */
  onAbrirLojaBedWars?: (tipo: 'equipamentos' | 'blocos') => void;
  /** Fim da partida Bed Wars: App mostra a tela de vitoria/derrota
   *  com Sair (lobby) e Jogar outra partida. */
  onFimBedWars?: (info: { vitoria: boolean; titulo: string; subtitulo: string }) => void;
  onCycleHotbar?: (dir: 1 | -1) => void;
  onPlayerStatusMsg?: (msg: string) => void;
  /** Bola de gelo acertou outro jogador (guerra-gelo): App soma placar. */
  onAcertoGelo?: (nomeAlvo: string) => void;
  /** O jogador morreu: o App mostra a tela de morte (Jogar de novo / Sair). */
  onPlayerDeath?: (causa: string) => void;
  onOpenChest?: (chest: ShipwreckInfo) => void;
  /** O jogador abriu um baú de madeira para guardar/tirar itens. */
  onOpenBau?: (bauKey: string) => void;
  /** O dono tocou numa casa/cama no mundo (modo mover, ou clique na cama). */
  onPickCasaOuCama?: (alvo: { tipo: 'casa' | 'cama'; casaId: string } | null) => void;
  /** O jogador quebrou a cama de uma casa (segurando o botão de quebrar). */
  onBedBroken?: (casaId: string) => void;
  /** O jogador clicou na cama inteira que ele colocou no mundo (1x2). */
  onCamaColocadaClicada?: (info: {
    centroX: number; centroZ: number; y: number; chave: string;
  }) => void;
  onOpenFurnace?: (furnaceKey: string) => void;
  /** O jogador abriu a Mesa de Construção: grade 3x3 de montar receita. */
  onOpenMesa?: () => void;
  /** O jogador abriu a Mesa de Encantamento. */
  onOpenEncantamento?: () => void;
  /** O jogador abriu a Mesa de Fusão (bigorna de livro encantado). */
  onOpenFusao?: () => void;
  /** O jogador abriu o caixãozinho da morte para pegar os itens. */
  onAbrirCaixao?: (caixaoId: string) => void;
  /** O jogador usou o livro Guia dos Portais na mão: abrir a leitura. */
  onOpenBook?: () => void;
  /** Livro de Construcao/Farms na mao usado: abrir a aba do livro. */
  onOpenLivroConstrucao?: () => void;
  onOpenLivroFarms?: () => void;
  /** Tecla L: abrir/fechar livro (App decide qual/fechar). */
  onToggleBook?: () => void;
  onConsumeItem?: (itemId: number) => boolean;
  /** Montador de Telhado mostrou a previa fantasma do telhado. */
  onPreviaTelhado?: (info: PreviaEstruturaInfo) => void;
  /** Planta guiada terminou/cancelou: App fecha o painelzinho. */
  onPlantaGuiaFim?: () => void;
  /** Balde encheu/esvaziou: troca 1 unidade de fromId por toId na mão (main/offhand). */
  onBucketSwap?: (fromId: number, toId: number, source: 'main' | 'offhand') => boolean;
  /** Jogador ganhou XP (matou mob): App soma, sobe de nivel e salva. */
  onGanharXp?: (quantidade: number, motivo: string) => void;
  /** Funil embaixo de fornalha: espia o item pronto (sem tirar). */
  onFunilEspiarFornalha?: (furnaceKey: string) => number;
  /** Funil puxa 1 item pronto da fornalha. True se tirou. */
  onFunilPuxarFornalha?: (furnaceKey: string, itemId: number) => boolean;
}

const BASE_CHUNK_RADIUS = 5; // 11x11 chunks (176x176 blocks) around player on hardware GPU

/** Configuração de Renderização (igual à do Minecraft), salva pelo jogador. */
export interface ConfigRenderizacao {
  distanciaChunks: number; // 2..7
  graficos: 'baixo' | 'medio' | 'alto';
  sombras: boolean;
  escalaResolucao: number; // 0.5..1
  particulas: 'baixo' | 'medio' | 'alto';
  nuvens: boolean;
  aguaBonita: boolean;
  distanciaEntidades: number; // metros, 32..96
  fpsMaximo: number; // 30, 60 ou 0 = livre
}

/** Padrão bem otimizado para o Moto G9 do Gilberto. */
export const CONFIG_RENDER_PADRAO: ConfigRenderizacao = {
  distanciaChunks: 4,
  graficos: 'medio',
  sombras: true,
  escalaResolucao: 1,
  particulas: 'medio',
  nuvens: true,
  aguaBonita: true,
  distanciaEntidades: 56,
  fpsMaximo: 60,
};
const RAIN_COUNT = 750;

const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _dayCol = new THREE.Color(0x9fd0f2);
const _sunsetCol = new THREE.Color(0xd9903f);
const _nightCol = new THREE.Color(0x12203c);
const _rainCol = new THREE.Color(0x7d8ea3);
const _ceuCalorCol = new THREE.Color(0xf2e3c2); // ceu palido de calor do sertao/deserto
const _ceuMataCol = new THREE.Color(0xbfe3d8); // ar umido esverdeado da mata
const _corBioma = new THREE.Color(0x9fd0f2);
const _stormCol = new THREE.Color(0x3d4c63);
const _flashCol = new THREE.Color(0xdbeafe);
const _skyCol = new THREE.Color();
const _aguaFundoCol = new THREE.Color(0x3d7fc4); // azul claro debaixo d'agua igual Minecraft (dia) - pedido do Gilberto 16/12: "agua ta muito azul"
const _aguaFundoNoiteCol = new THREE.Color(0x102f52); // azul escuro mas enxergavel (noite)
const _corAguaTmp = new THREE.Color();

interface SmokeParticle {
  mesh: THREE.Mesh;
  life: number;
  maxLife: number;
}

interface DebrisParticle {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  /** Gravidade propria (chama/fumaca sobem devagar). */
  grav?: number;
  escalaBase?: number;
  /** Chao simples pra quicar 1x sem colisao cara (fisica leve 19/12). */
  chaoY?: number;
}

interface DroppedItemEntity {
  state: DroppedItemState;
  mesh: THREE.Group;
  age: number;
}

interface NightMobEntity {
  id: string;
  kind: NightMobKind;
  rig: NightMobRig;
  x: number;
  y: number;
  z: number;
  yaw: number;
  hp: number;
  maxHp: number;
  vx: number;
  vz: number;
  attackCd: number;
  hitFlashUntil: number;
  burnTimer: number;
  // Aggro so de perto (Gilberto 18/12): true so depois de detectar
  // o jogador no raio curto; afastou alem do raio de perda, volta
  // false e o mob para de perseguir/atacar (sem aggro infinito).
  aggroPerto?: boolean;
  /** Pegando fogo por Aspecto Flamejante/Chama até este instante. */
  fogoAte?: number;
  // Esqueleto arqueiro: espera entre tiros, tempo puxando o arco,
  // mira 0..1 para a animação e direção/tempo do passo de lado.
  shootCd?: number;
  drawTimer?: number;
  aimBlend?: number;
  strafeDir?: number;
  strafeTimer?: number;
  // Pulo ao subir degrau (zumbi/esqueleto): progresso 0..1 do arco.
  puloT?: number;
  // Queda (mob-trap): velocidade vertical e altura de onde caiu.
  vy?: number;
  quedaDe?: number;
  // Vagar no escuro (mob-trap): direcao e tempo da andanca aleatoria.
  vagarDir?: number;
  vagarTimer?: number;
  vagando?: boolean;
  // Perseguicao: desvio lateral quando preso em bloco + som ambiente.
  desvioTimer?: number;
  desvioLado?: number;
  somTimer?: number;
  // VULTROX — Guardiao da Escuridao: recargas das habilidades.
  habilidadeCd?: number;
  teleporteCd?: number;
  invisivelAte?: number;
  barreiraAte?: number;
  gritoCd?: number;
  sombrasCd?: number;
  apagarTochaCd?: number;
  ataqueAnim?: number;
  donoSombraId?: string;
  invisivelAtivo?: boolean;
  barreiraAtiva?: boolean;
  presoTimer?: number;
  // Mumie: recarga pra chamar outras mumias.
  chamarCd?: number;
  // Nome de quem chamou o mob na live do YouTube (placa na cabeca).
  nomeLive?: string;
}

interface FlechaEntity {
  donoId?: string;
  /** Flecha atirada pelo jogador (acerta mob/animal, nao o jogador). */
  doJogador?: boolean;
  dano?: number;
  mesh: THREE.Group;
  x: number; y: number; z: number;
  vx: number; vy: number; vz: number;
  life: number;
  stuck: boolean;
  /** Flecha que bateu no escudo levantado: cai sem acertar o jogador. */
  bloqueada?: boolean;
  /** Chama: flecha de fogo incendeia o mob que acertar. */
  fogo?: boolean;
  /** Impacto: empurrão extra ao acertar. */
  impacto?: number;
}

interface ChunkFilaItem {
  cx: number;
  cz: number;
  /** 0..8 = dados do centro e vizinhos; 9 = montar malha. */
  etapa: number;
  /** LOD: nivel alvo da malha (0 normal, 1 low poly 2x2, 2 low poly 4x4 do anel de fora). */
  lodAlvo?: number;
  builder: ChunkMeshBuilder | null;
  genBuilder: ChunkGenBuilder | null;
  dadosProntos: Uint16Array | null;
}

// Dano por segundo enquanto o mob queima ao sol
const MOB_BURN_DPS = 2.2;

// Duração de um dia completo (dia + noite) em segundos reais.
// 1200 s = 20 min, igual à escala do Minecraft: cada hora do relógio dura 50 s.
// Dia e noite seguem as horas reais (nascer do sol às 6h, pôr do sol às 18h).
// Paridade Minecraft (igual-minecraft 16/12, autorizado pelo
// Gilberto): dia inteiro de 20 min reais, ~10 min de dia e ~10 min
// de noite, igual ao Minecraft. (Antes 30 min a pedido dele de nao
// ficar de noite rapido; a paridade pedida agora manda.)
const DAY_CYCLE_SEC = 1200;

function createCrackTextures(): THREE.CanvasTexture[] {
  const stages: THREE.CanvasTexture[] = [];
  for (let s = 0; s < 10; s++) {
    const c = document.createElement('canvas');
    c.width = 32;
    c.height = 32;
    const ctx = c.getContext('2d')!;
    ctx.clearRect(0, 0, 32, 32);
    ctx.strokeStyle = `rgba(15, 23, 42, ${0.42 + s * 0.055})`;
    ctx.lineWidth = 1.4 + s * 0.14;
    const branches = 2 + s * 2;
    for (let i = 0; i < branches; i++) {
      const ang = (i / branches) * Math.PI * 2 + (i % 3) * 0.3;
      const len = 3 + ((i * 7 + s * 3) % 13) * ((s + 2) / 11);
      ctx.beginPath();
      ctx.moveTo(16, 16);
      const midX = 16 + Math.cos(ang + 0.25) * (len * 0.55);
      const midY = 16 + Math.sin(ang + 0.25) * (len * 0.55);
      ctx.lineTo(midX, midY);
      ctx.lineTo(16 + Math.cos(ang - 0.15) * len, 16 + Math.sin(ang - 0.15) * len);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.magFilter = THREE.NearestFilter;
    tex.needsUpdate = true;
    stages.push(tex);
  }
  return stages;
}

export class BrasilWorldEngine {
  private container: HTMLElement;
  private callbacks: WorldCallbacks;
  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private materials!: WorldMaterials;
  private sunLight!: THREE.DirectionalLight;
  private ceu: CeuBonito | null = null;
  // Água com raio de sol: uniformes compartilhados do brilho na
  // superfície + cáusticas no fundo, e os feixes de luz submersos.
  private uniformesAguaSol: UniformesAguaSol = criarUniformesAguaSol(WATER_LEVEL + 0.86);
  private raiosAgua: RaiosSolDentroDaAgua | null = null;
  private hemiLight!: THREE.HemisphereLight;
  private isSoftwareGl = false;
  // Otimização pra TODOS os celulares (pedido do Gilberto 17/12):
  // o jogo detecta a força do aparelho (GPU + memória + núcleos) e
  // ajusta sozinho distância de render, resolução e entidades —
  // igual ao Minecraft, que carrega chunk em anel conforme anda.
  // fraco: raio 3 (37 chunks em círculo), nítido, névoa na borda;
  // médio: raio 4 (69); forte/PC: o que o jogador escolheu (até 7).
  // A escolha salva nunca muda: o teto só limita o efetivo.
  private nivelAparelho: 'fraco' | 'medio' | 'forte' = 'medio';
  private gpuNome = '';
  private frameId = 0;
  // CLIQUE-MINECRAFT (18/12): fora do mundo (lobby) o loop DORME.
  // Antes ele renderizava/simulava o mundo inteiro atras da imagem
  // opaca do lobby a 60fps (chunks, bichos, fluidos, HUD 1x/s
  // re-renderizando o App) e o toque enfileirava atras disso no
  // Moto G9 — pointerdown sozinho nao resolveu porque a thread
  // principal nunca estava livre. Agora: lobby = thread livre,
  // igual menu do Minecraft; entrou no mundo, acorda na hora.
  private loopTick: (() => void) | null = null;
  private loopDormindo = false;
  private disposed = false;
  private clock = new THREE.Clock();

  // Chunk & voxel storage + time-sliced build queue
  private chunkRadius = BASE_CHUNK_RADIUS;
  // --- Desempenho / Modo de Otimização ---
  // Escolha do jogador (Configurações > Visão). O Modo de Otimização e a
  // qualidade automática NUNCA mudam esta escolha: só limitam o efetivo
  // enquanto estão ativos, e ao desligar volta exatamente ao que ele escolheu.
  private renderDistanceEscolhida = BASE_CHUNK_RADIUS;
  private modoOtimizacao = false;
  // Qualidade automática temporária (0 = normal, 1 = leve, 2 = muito leve):
  // baixa sozinha se o FPS cair e volta sozinha se melhorar. Não é salva.
  private autoNivel = 0;
  private fpsFrames = 0;
  private fpsTempo = 0;
  // FPS de verdade (relógio) mostrado pequeno embaixo na esquerda.
  public fpsVisivel = 0;
  private fpsVisivelFrames = 0;
  private fpsVisivelTempo = 0;
  private fpsJanelasBoas = 0;
  // Resolução dinâmica temporária (1 = cheia): baixa em degraus suaves
  // quando o FPS real cai e volta quando sobra fôlego. Nunca muda a
  // escala salva pelo jogador nas Configurações.
  private escalaDinamica = 1;
  private ultimoFrameRealMs = 0;
  private frameContador = 0;
  private ambienceAcc = 0;
  private ultimoSobeDesce = 999;
  private ultimoLavaSobe = 999;
  private distanciaCulling = 64;
  /** Mundo NORMAL no aparelho fraco: entidade so ate 34 m (era 40).
      One Block/Bed Wars (servidor) mantem a distancia de sempre —
      la o FPS ja ta bom, nao mexe (Gilberto 19/12). */
  private distCullingEfetiva(): number {
    if (this.servidor || this.nivelAparelho !== 'fraco') return this.distanciaCulling;
    return Math.min(this.distanciaCulling, 30); // fps-mobile 21/12: 34->30 m no fraco
  }
  private configRender: ConfigRenderizacao = { ...CONFIG_RENDER_PADRAO };
  private ultimoFrameMs = 0;
  private chunkData = new Map<string, Uint16Array>();
  private chunkMeshes = new Map<string, ChunkMeshGroup>();
  // Occlusion Culling 23/12: altura do bloco opaco mais alto por
  // coluna de chunk (cache) + conjunto de malhas tapadas atras do
  // terreno no ultimo passe. Ver occlusionCulling.ts.
  private alturasOclusao = new Map<string, Int16Array>();
  private malhasOcluidas = new Set<THREE.Mesh>();
  private impostoresOcluidos = new Set<object>();
  private ultimoPasseOclusao = -999;
  private oclusaoCamX = 0;
  private oclusaoCamY = 0;
  private oclusaoCamZ = 0;
  private oclusaoYaw = 0;
  /** Medicao do ultimo passe de oclusao (teste/print, nao e HUD). */
  public occlusionStats = { testadas: 0, ocultas: 0, triangulosOcultos: 0, impostoresOcultos: 0, ativo: false };
  public renderStats = { entidadesForaDaTela: 0, entidadesTestadas: 0 };
  // Fila de chunks em fatias (anti-congelamento): gerar dados e
  // montar a malha sao etapas separadas, cada frame gasta so o
  // orcamento dele. Antes 1-2 chunks inteiros por frame levavam
  // dezenas de ms e a tela congelava andando pelo mundo.
  private chunkQueue: ChunkFilaItem[] = [];
  // Veiculos lisos: raio efetivo usado no ultimo updateChunksAround
  // (alivia em velocidade) e cache da altura da superficie por coluna
  // para a colisao do veiculo nao varrer a coluna inteira todo frame.
  private ultimoRaioEfetivo = -1;
  private superficieCache = new Map<string, number>();
  // Remesh de chunk ja visivel (fluido, vizinho de bloco editado):
  // tambem em fatias, e a malha velha fica na tela ate a nova ficar
  // pronta (nada some nem pisca).
  private remeshQueue = new Map<string, ChunkFilaItem>();
  // LOD 3 niveis (17/12): imagens 2D dos chunks longe (alem do
  // raio de verdade) + fila de criacao fatiada (2 por frame).
  private impostoresLonge = new Map<string, ImpostorLonge>();
  private filaImpostores: { cx: number; cz: number }[] = [];
  private blockEdits = new Map<string, number>();
  // Indice das edicoes por chunk: gerar um chunk novo varria TODAS
  // as edicoes salvas (com split de string em cada uma) — com mundo
  // muito editado isso sozinho congelava o frame.
  private editsPorChunk = new Map<string, Map<string, number>>();
  // Cache do ultimo chunk lido (cameras lisas): getBlockAt roda
  // ~300x por frame (colisao, entidades, camera) e cada leitura
  // montava chave de texto e consultava 2 mapas. Leituras seguidas
  // no mesmo chunk (o caso comum) reusam dados/edicoes daqui.
  private cacheBlocoCx = Number.NaN;
  private cacheBlocoCz = Number.NaN;
  private cacheBlocoData: Uint16Array | null = null;
  private cacheBlocoEdicoes: Map<string, number> | null = null;
  private dimension: DimensionId = 'overworld';
  // --- Servidores Bed Wars PVP / One Block (pedido do Gilberto 14/12) ---
  private servidor: 'bedwars' | 'oneblock' | null = null;
  // Online de verdade (pedido do Gilberto): sala no servidor dele,
  // jogador real entra no time livre e bot so completa vaga vazia.
  private servidorOnlinePendente: 'bedwars' | 'oneblock' | null = null;
  private bwMeuTime = 0;
  private bwTimesReais = new Set<number>();
  private bwCamasOnline: boolean[] | null = null;
  private editsServidorPendentes: { x: number; y: number; z: number; blockId: number }[] = [];
  private bwCamaJogadorViva = true;
  private bwGeradorTimer = 0;
  private bwFimPartida = false;
  private bwEliminadosOnline = new Set<string>();
  private bwBots: {
    time: string; nome: string; rig: CharacterRig;
    x: number; y: number; z: number; yaw: number;
    hp: number; vivo: boolean; camaViva: boolean; eliminado: boolean;
    respawnEm: number; ataqueCd: number; ponteTimer: number;
    etapa: 'espera' | 'ponte-meio' | 'meio' | 'ponte-jogador' | 'luta' | 'cama';
    esperaAte: number; quebraCamaEm: number; flashAte: number;
  }[] = [];
  // Aldeoes da loja do Bed Wars (pedido do Gilberto): DOIS em cada
  // ilha, um de EQUIPAMENTOS e um de BLOCOS. Falar com ele abre a
  // loja dele (com X grande pra sair, no App).
  private bwAldeoes: {
    rig: CharacterRig; x: number; y: number; z: number;
    tipo: 'equipamentos' | 'blocos'; nome: string; papel: string;
  }[] = [];
  private obQuebrados = 0;
  private obFase = 0;
  // One Block sem repetir (20/12): ultimo bloco renascido e itens do
  // ultimo bau — o proximo sorteio nao repete nenhum deles.
  private obUltimoBloco = 0;
  private obUltimosItensBau: number[] = [];
  // MLG agua/cama: colocou caindo rapido = pouso sem dano na janela
  private mlgAguaAte = 0;
  /** Ultima acao do balde (encher/despejar): trava o toque duplicado. */
  private ultimoBaldeEm = 0;
  private particulaBiomaTimer = 0;
  private mlgCamaAte = 0;
  private blockEditsByDim = new Map<DimensionId, Map<string, number>>();
  // Energia da Brasa Viva: componentes colocados (placa, fio, pistao,
  // cabeca) indexados pela posicao, para o circuito nao varrer o
  // mundo. Porta/portao abertos pela energia ficam marcados para
  // fechar sozinhos quando a placa desliga (porta manual nao fecha).
  private componentesEnergia = new Map<string, { x: number; y: number; z: number; id: number }>();
  private portasEnergia = new Set<string>();
  private energiaTimer = 0;
  // Funis colocados indexados pela posicao (igual componentes de
  // energia): o tick do funil nao varre o mundo inteiro.
  private funis = new Map<string, { x: number; y: number; z: number; id: number }>();
  private funilTimer = 0.4;
  private placasAtivas = new Set<string>();
  private animacoesPistao: {
    chave: string; x: number; y: number; z: number; direcao: number;
    grudento: boolean; esticando: boolean; t: number; group: THREE.Group;
    puxar?: { x: number; y: number; z: number; id: number } | null;
  }[] = [];
  // --- Física de fluidos igual ao Minecraft (água escorrendo) ---
  // Só as células ESCORRIDAS têm registro aqui: nível 1..7 (quanto maior,
  // mais longe da fonte e mais baixinha a superfície) e se está caindo
  // (cascata). Água/lava sem registro é FONTE (a do mar, rio, lagoa,
  // lava do vulcão/caverna e a despejada do balde), igual ao Minecraft.
  // Fica salvo neste aparelho junto das edições, senão ao reentrar a água
  // escorrida viraria fonte infinita.
  private fluidCells = new Map<string, { id: number; nivel: number; caindo: boolean }>();
  private fluidCellsByDim = new Map<DimensionId, Map<string, { id: number; nivel: number; caindo: boolean }>>();
  // Quantas águas de caverna a limpeza tirou do mundo salvo (prova na tela).
  private aguasCavernaRemovidas = 0;
  // Fila de células de fluido para atualizar (só perto de onde mudou
  // bloco/água — nunca varre o mundo inteiro, para não pesar no Moto G9).
  private fluidQueue = new Map<string, { x: number; y: number; z: number; at: number }>();
  private fluidChunksSujos = new Set<string>();
  private fluidSaveTimer: number | null = null;
  private fluidScanTimer = 0.5;
  // Varredura de agua suspensa em fatias: coluna atual da leva
  // (antes eram ~10 mil celulas lidas num frame so a cada 1,4 s).
  private fluidScanColuna = -1;
  private fluidScanCentro: { x: number; y: number; z: number; raio: number } | null = null;
  private portalCooldown = 0;
  private portalParticleTimer = 0;
  private overworldReturn: { x: number; y: number; z: number; yaw: number } | null = null;
  private bossDefeated = false;
  // Lendário da Dimensão Dourada: Guardião Dourado já foi derrotado?
  private goldBossDefeated = false;
  private goldBossChargeCd = 4;
  // Brasil Quest (final do jogo): entrou na Sombria, Rei Boitatá e poções
  private enteredSombria = false;
  private finalBossDefeated = false;
  private finalBossAlive = false;
  private altarCooldown = 0;
  private potionForcaUntil = 0;
  private potionVelocidadeUntil = 0;
  // Encantamentos fundidos nos equipamentos (livro + Mesa de Fusão):
  // itemId -> tipos ('dano' | 'protecao' | 'velocidade' | 'durabilidade').
  private encantamentos: Record<number, string[]> = {};
  // Caixõezinhos da morte visíveis no mundo (conteúdo fica no App/save).
  private caixoesVisuais: { id: string; x: number; y: number; z: number; dimension: string; group: THREE.Group }[] = [];
  private lastCenterCx = 9999;
  private lastCenterCz = 9999;

  // Selection wireframe
  private highlightBox!: THREE.LineSegments;
  private targetBlock: { x: number; y: number; z: number; nx: number; ny: number; nz: number; dist?: number } | null = null;

  // Weather, Time & Lightning
  private weather: WeatherKind = 'sol';
  public autoWeather = true;
  private offlineWeatherTimer = 420;
  // Clima por bioma: ultimo bioma visto (trocar de bioma acelera a
  // reavaliacao do tempo) e timer do espinho do cacto.
  private climaBiomaAtual = '';
  private cactoTimer = 0;
  public autoTime = true;
  public manualTimeOfDay = 0.5;
  private offlineStartMs = Date.now();
  // Dormir no online pula o relogio DESTE jogador para a manha
  // (o servidor nao tem voto de dormir); ceu, HUD e regra de dormir
  // usam o mesmo relogio, entao nunca dessincronizam.
  private sleepShiftMs = 0;
  private rainLines!: THREE.LineSegments;
  private rainPositions!: Float32Array;
  private lightningFlash = 0;
  private nextLightningAt = 6;
  private lightningBolt: THREE.Line | null = null;
  private lightningBoltLife = 0;

  // Local player state
  public localPlayerId: string | null = null;
  public playerName: string;
  public skin: SkinConfig;
  public heldBlock = 0;
  public offhandItem = 0;
  public armor: ArmorLoadout = { helmet: 0, chestplate: 0, leggings: 0, boots: 0 };
  public gameMode: GameMode = 'survival';
  public creativeMode = false;
  public isFlying = false;
  /** Modo espectador do dono (15/12): voa invisível, atravessa bloco,
   *  mob/NPC/player não veem nem atacam; sair volta pro mesmo lugar. */
  public modoEspectador = false;
  private antesEspectador: { x: number; y: number; z: number; yaw: number; pitch: number; isFlying: boolean } | null = null;
  private lastSpaceTapAt = 0;
  public hp = 20;
  public maxHp = 20;
  public hunger = 20;
  public maxHunger = 20;
  public saturation = 5.0;
  private exhaustion = 0;
  private starveTimer = 0;
  public oxygen = 300;
  public maxOxygen = 300;
  // Addons/textura DESTE mundo (addon-oceano · 15/12): vem do mundo
  // salvo (offline) ou da config do servidor (online, mundo:config).
  public addonsDoMundo: string[] = [];
  public texturaDoMundo = 'padrao';
  public sede = 20;
  public maxSede = 20;
  private sedeTimer = 0;
  private sedeDanoTimer = 0;
  private pescariaAte = 0;
  private pescariaTimer = 0;
  public get addonOceanoAtivo(): boolean {
    return this.addonsDoMundo.includes('sobrevivencia-oceano');
  }
  private drownTimer = 0;
  private wasInWater = false;
  private swimSplashTimer = 0;
  private wasInLava = false;
  private lavaBurnTimer = 0;
  private lavaBolhaTimer = 0;
  private bolhaArTimer = 0; // bolhas de ar subindo do jogador mergulhado
  private fallPeakY = BASE_GROUND_Y + 2;
  private shieldBlocking = false;
  private rightMouseDown = false;
  /** Arco do jogador puxando (performance.now do inicio; 0 = nao). */
  private arcoPuxandoDesde = 0;
  private ultimoAvisoMochilaCheia = 0;
  private touchShieldHeld = false;
  private hurtFlashAt = 0;
  private damageCooldown = 0;
  private attackCooldown = 0;
  /** Tempo total de recarga da arma do ultimo golpe (Java). */
  private attackCooldownTotal = 0.45;
  /** Date.now() do ultimo golpe, pra listinha da HUD animar. */
  private ultimoGolpeMs = 0;
  private regenTimer = 0;
  // Spawn do jogador: (-70,-70), na Amazônia, longe da vila.
  // É o mesmo ponto de DIM_SPAWN.overworld (noise.ts) — NÃO volte a
  // pôr (2,2): (2,2) é a praça da Vila Brasilis e foi por isso que o
  // Gilberto disse que o spawn "não mudou" (o DIM_SPAWN só era usado
  // ao trocar de dimensão e ao cair no vazio).
  private pos = new THREE.Vector3(DIM_SPAWN.overworld.x, BASE_GROUND_Y + 2, DIM_SPAWN.overworld.z);
  // Spawn marcado na cama (clicou na cama = spawn marcado ali): quando o
  // jogador morre, ele renasce na cama, não na Amazônia. O App.tsx
  // preenche isto com lerSpawnNaCama(jogador) ao entrar no mundo e
  // quando o jogador clica numa cama.
  private spawnNaCama: { x: number; z: number; casaId: string; y?: number } | null = null;
  private vel = new THREE.Vector3(0, 0, 0);
  private yaw = 0;
  private pitch = -0.06;
  private onGround = false;
  // Gruta Gelada: gelo quebradico sob os pes — parado em cima o
  // gelo racha em 2 estagios e quebra; saiu de cima, recongela.
  private geloSobPes: { x: number; y: number; z: number; tempo: number } | null = null;
  private gelosRachados = new Map<string, number>();
  // TNT acesa (19/12): pavio queimando ate explodir.
  private tntsAcesas: { x: number; y: number; z: number; forte: boolean; resta: number; pisca: number }[] = [];
  // Folhas sem tronco por perto somem aos poucos dropando muda.
  private folhasCaindo = new Map<string, number>();
  // Arvore inteira fatiada (19/12): troncos somem poucos por frame
  // (fraco 8 · medio 16 · alto 32) em vez de 120 de uma vez travando.
  private filaTroncosArvore: [number, number, number][] = [];
  // Agachar (botão no celular, C/Ctrl no PC, B no controle): anda devagar,
  // olho mais baixo, pose agachada e NÃO cai da borda — dá para ir até a
  // pontinha e colocar bloco do lado fazendo pontezinha, igual Minecraft.
  private agachado = false;
  private agacharBlend = 0;
  // Agachar ALTERNANDO (pedido do Gilberto: nao ficar segurando): tocar
  // uma vez no botao Agachar (ou apertar C/Ctrl no PC, B no controle)
  // liga o agachar, tocar de novo levanta. Na agua/voando o mesmo botao
  // continua sendo Descer segurando, sem alternar.
  private agacharAlternado = false;
  // Aperto do Agachar guardado como evento (toque rapido no celular pode
  // apertar e soltar entre dois quadros; so olhar o botao segurado no
  // quadro perderia o toque). Consumido no proximo quadro do jogador.
  private agacharPendenteAte = 0;
  // Ultimo instante em que os pes estavam no chao. O onGround pisca
  // falso andando (a caixa so encosta no bloco a cada poucos quadros
  // por causa da gravidade), e o agachado exigia onGround exato: a
  // protecao de beirada ficava desligada na maioria dos quadros e o
  // Gilberto caia agachado. Chao recente = agachado firme.
  private ultimoChaoEm = 0;
  // Tela de morte: morto = true congela o jogador até Jogar de novo/Sair.
  private morto = false;
  private cameraMode: CameraMode = 'third';
  // Pulo automático (igual Minecraft Bedrock, pedido do Gilberto):
  // andando contra bloco de 1 de altura, pula sozinho. Desligado nas
  // Configurações, para na parede e só sobe pulando na mão. Degrau
  // baixinho (meio bloco) sobe andando dos dois jeitos.
  private puloAutomatico = true;
  // Campo de visão da 1ª pessoa (pedido: "visão maior pra ver bem
  // melhor"). Padrão 82 (era 72); ajustável nas Configurações.
  private fovPrimeiraPessoa = 82;
  public setPuloAutomatico(on: boolean) { this.puloAutomatico = on; }
  public getPuloAutomatico() { return this.puloAutomatico; }
  public setFovPrimeiraPessoa(fov: number) {
    this.fovPrimeiraPessoa = Math.max(70, Math.min(100, fov));
  }
  public getFovPrimeiraPessoa() { return this.fovPrimeiraPessoa; }
  // Brilho do jogo (igual o brilho/gama do Minecraft, pedido do
  // Gilberto pra ver bem melhor a caverna): 0..1, padrao 0.5 = o
  // visual de sempre. Acima do padrao levanta o escuro (caverna e
  // noite) sem lavar o dia la fora; abaixo escurece um pouco tudo.
  private brilhoJogo = 0.5;
  public setBrilhoJogo(v: number) {
    this.brilhoJogo = Math.max(0, Math.min(1, v));
    if (this.renderer) {
      this.renderer.toneMappingExposure = 1.12 * (0.75 + this.brilhoJogo * 0.5);
    }
  }
  public getBrilhoJogo() { return this.brilhoJogo; }
  private boostUntil = 0;
  private localCharRig!: CharacterRig;
  private fpHand!: ReturnType<typeof createFirstPersonHand>;
  private offhandLight!: THREE.PointLight;
  // Luzes do mundo (tocha/lampiao colocados, lava, tocha na mao de
  // outro jogador, VULTROX): piscina fixa criada no inicio para nao
  // recompilar shader mudando o numero de luzes. Poucas, pro Moto G9.
  private luzesMundo: THREE.PointLight[] = [];
  private fontesLuz: { x: number; y: number; z: number; tipo: 'tocha' | 'lampiao' | 'lava' | 'cristal' }[] = [];
  private luzScanTimer = 0;
  private chamaTimer = 0;
  // Tochas apagadas pelo VULTROX: "x,y,z" -> instante de reacender.
  private tochasApagadas = new Map<string, number>();
  private olharAmaldicoadoAte = 0;
  private vultroxSpawnTimer = 45;
  // VULTROX nao aparece direto (pedido do Gilberto): so bem tarde da
  // noite, raro, longe, com avisos antes. Uma chance sorteada por
  // noite; caverna funda tem relogio proprio de permanencia.
  private vultroxNoiteChave = -1;
  private vultroxNoiteSorteado = false;
  private vultroxAvisosNoite = 0;
  private vultroxCavernaDesde = 0;
  private vultroxUltimoSpawnEm = -600001; // descanso ja vencido ao abrir
  // Totem da Imortalidade: efeitos depois de salvar da morte.
  private totemRegenAte = 0;
  private totemAbsorcaoAte = 0;
  private totemFogoAte = 0;
  private totemAnimAte = 0;
  private handSwing = 0;
  // Aviso de nao colocar na rocha-mae: nao repetir a cada clique segurado.
  private avisoRochaMaeEm = 0;
  private walkPhase = 0;

  // Mining & 3D Dropped Items
  private crackTextures: THREE.CanvasTexture[] = [];
  private crackMesh!: THREE.Mesh;
  private miningHeld = false;
  private miningTargetKey = '';
  private mineProgress = 0;
  private mineHitTimer = 0;
  private blockedToastAt = 0;
  private debrisParticles: DebrisParticle[] = [];
  private debrisGeo = new THREE.BoxGeometry(0.13, 0.13, 0.13);
  // Fisica leve Android (19/12): pool de meshes + cache de material por
  // cor — fragmento nao aloca nada novo depois de aquecer o pool.
  private debrisPool: THREE.Mesh[] = [];
  private debrisMatCache = new Map<string, THREE.MeshBasicMaterial>();

  /** Teto de fragmentos simultaneos por nivel (baixo/medio/alto) e FPS:
   *  baixo/fraco 36 · medio 72 · alto forte 120; frame lento corta metade. */
  private tetoFragmentos(): number {
    let teto = this.modoOtimizacao || this.configRender.graficos === 'baixo' || this.nivelAparelho === 'fraco' || this.autoNivel >= 2
      ? 36
      : this.configRender.graficos === 'alto' && this.nivelAparelho === 'forte' ? 120 : 72;
    if (this.frameMsEma > 28) teto = Math.max(18, Math.floor(teto / 2));
    return teto;
  }

  private pegarFragmento(cor: string, transparente = false): THREE.Mesh | null {
    if (this.debrisParticles.length >= this.tetoFragmentos()) return null;
    const chave = transparente ? cor + '|t' : cor;
    let mat = this.debrisMatCache.get(chave);
    if (!mat) {
      mat = new THREE.MeshBasicMaterial({ color: cor, transparent: transparente, opacity: transparente ? 0.92 : 1 });
      this.debrisMatCache.set(chave, mat);
    }
    const mesh = this.debrisPool.pop() ?? new THREE.Mesh(this.debrisGeo, mat);
    mesh.material = mat;
    mesh.visible = true;
    mesh.rotation.set(0, 0, 0);
    mesh.scale.setScalar(1);
    this.scene.add(mesh);
    return mesh;
  }

  private devolverFragmento(mesh: THREE.Mesh) {
    this.scene.remove(mesh);
    mesh.visible = false;
    if (this.debrisPool.length < 128) this.debrisPool.push(mesh);
  }
  private droppedItems = new Map<string, DroppedItemEntity>();
  // Árvore normal igual Minecraft (17/12): sem tombar — tronco e folha
  // quebram bloco por bloco e a copa fica no lugar, flutuando.

  // World interactive props & Hostile Night/Cave Mobs
  private trophyMeshes = new Map<string, ReturnType<typeof createTrophyModel>>();
  // Camas 3D do Gilberto (modelo "Bed Minecraft", bedModel.ts): uma por
  // casa da vila, cada uma de uma cor. Guardadas por id da casa para
  // acompanharem a casa quando o dono move ela.
  private bedMeshes = new Map<string, THREE.Group>();
  // Camas quebradas pelo jogador (ids das casas): a cama some da casa e
  // ele pega o item Cama Brasileira. Fica salvo neste aparelho, por
  // mundo; o "Arrumar o mundo" do dono traz as camas de volta.
  private camasQuebradas = new Set<string>();
  // Conteúdo dos baús de madeira (casa ou colocado pelo jogador),
  // guardado por mundo + dimensão + posição do bloco. Fica salvo
  // neste aparelho, como as edições de bloco e os pedidos da loja.
  private bausGuardados = new Map<string, Record<number, number>>();
  // Vitrola de Forró: tocador da sequência de discos do baú
  // encostado, posição dela e o disquinho 3D girando em cima.
  private vitrolaTocador = new TocadorVitrola();
  private vitrolaPos: { x: number; y: number; z: number; dim: string; bauKey: string } | null = null;
  private vitrolaDiscoMesh: THREE.Group | null = null;
  private vitrolaRotuloMesh: THREE.Mesh | null = null;
  private vitrolaCheckAcc = 0;
  private collectedTrophies = new Set<string>();
  private soccerBall!: THREE.Mesh;
  private ballPos = new THREE.Vector3(-12, BASE_GROUND_Y + 1.36, -10);
  private ballVel = new THREE.Vector3(0, 0, 0);
  private ballKickCooldown = 0;
  private flagModel!: ReturnType<typeof createBrazilFlagModel>;
  private toucans: { rig: ReturnType<typeof createToucanModel>; cx: number; cz: number; radius: number; speed: number; y: number; angle: number }[] = [];
  private npcs: {
    profile: NpcProfile;
    rig: CharacterRig;
    x: number;
    y: number;
    z: number;
    homeY: number;
    yaw: number;
    targetX: number;
    targetZ: number;
    waitTimer: number;
    dialogueIdx: number;
  }[] = [];
  // Aldeao do One Block (pedido do Gilberto): aparece na ilha a
  // partir da fase Madeira, numa plataforminha do lado, sem nome
  // flutuando; a profissao sobe com a fase e as trocas sao as
  // normais igual Minecraft (ver tela de trocas no App).
  // Guardioes Caipiras: protetores dos aldeoes (imagem do Gilberto).
  // So consideram inimigo quem atacar primeiro: mob hostil perto dos
  // aldeoes, ou jogador que bater neles (aggro com prazo, depois acalma).
  private guardioes: {
    rig: GuardiaoCaipiraRig; x: number; y: number; z: number; yaw: number;
    hp: number; maxHp: number; nivel: number;
    homeX: number; homeZ: number; attackCd: number;
    aggroJogadorAte: number; hitFlashUntil: number; ataqueAnim: number;
    vagarTimer: number; targetX: number; targetZ: number;
  }[] = [];
  // Baus Guardioes lendarios (imagem do Gilberto): 4 tipos guardando
  // bau trancado; so abre com a Chave do Bau Guardiao na mao (dropa
  // ao derrotar); forcar o bau = modo furia vermelho.
  private bauGuardioes: {
    rig: BauGuardiaoRig; tipo: BauGuardiaoTipo; nome: string;
    x: number; y: number; z: number; yaw: number;
    hp: number; maxHp: number; dano: number;
    bau: { x: number; y: number; z: number };
    casa: { x: number; y: number; z: number };
    attackCd: number; hitFlashUntil: number; ataqueAnim: number;
    furiaAte: number; provocadoAte: number; avisado: boolean;
  }[] = [];
  private bauGuardiaoRespawn = new Map<string, number>();
  private obAldeao: { rig: CharacterRig; x: number; y: number; z: number; nome: string; papel: string } | null = null;
  private capybaras: {
    rig: ReturnType<typeof createCapybaraModel>;
    x: number;
    y: number;
    z: number;
    homeX: number;
    homeY: number;
    homeZ: number;
    yaw: number;
    angle: number;
    dir: number;
    susto: number;
    mortoTimer: number;
    ambiente?: boolean;
  }[] = [];
  private jacares: {
    rig: ReturnType<typeof createJacareModel>;
    x: number;
    y: number;
    z: number;
    homeX: number;
    homeY: number;
    homeZ: number;
    yaw: number;
    angle: number;
    dir: number;
    ataqueCd: number;
  }[] = [];
  // Animais do mundo (porco, macaco, galinha, cavalo, ovelha, vaca,
  // burro, cachorro, gato, pato, cabra, onça) — mesmo passeio manso das
  // capivaras, com culling de 82 m para não pesar no celular.
  private animals: {
    id: string;
    kind: AnimalKind;
    rig: ReturnType<typeof createAnimalModel>;
    x: number;
    y: number;
    z: number;
    homeX: number;
    homeY: number;
    homeZ: number;
    yaw: number;
    angle: number;
    dir: number;
    hp: number;
    corLaNome: string | null;
    morto: boolean;
    respawnTimer: number;
    fleeTimer: number;
    fleeX: number;
    fleeZ: number;
    eggTimer: number;
    hitFlashUntil: number;
    // Pets e montaria (pedido do Gilberto): cachorro/gato domado segue
    // o dono e senta com E; cavalo/burro domado + Sela de Couro monta
    // e controla. Salvo por mundo em localStorage.
    domado: boolean;
    sentado: boolean;
    selado: boolean;
    comColeira: boolean;
    bauCostas: boolean;
    domaPontos: number;
    ataqueCd: number;
    selaMesh: THREE.Group | null;
    coleiraMesh: THREE.Group | null;
    // Animal ambiente: nasce ao redor do jogador pelo mundo todo
    // (igual mob passivo do Minecraft) e some quando fica longe.
    ambiente: boolean;
    estado: string;
    estadoTimer: number;
    alturaExtra: number;
  }[] = [];
  // Montaria atual (cavalo/burro): controlado só domado+selado; sem
  // domar, ele empina e derruba depois de uns segundos (doma igual
  // ao Minecraft).
  private montadoEm: (typeof this.animals)[number] | null = null;
  private montariaControlada = false;
  // Velocidade de virada (rad/s) para o personagem inclinar na curva
  // montado, igual ao Minecraft.
  private montariaTurnRate = 0;
  private montariaPrevYaw: number | null = null;
  private montariaEmpinaEm = 0;
  // Último mob que bateu no jogador: o pet domado vai pra cima dele.
  private ultimoAgressorId: string | null = null;
  private ultimoAgressorAte = 0;
  // Plantações do jogador: chave "x,y,z" -> o que foi plantado e quando
  // (para crescer em etapas: broto -> planta -> pronta para colher).
  private plantacoes = new Map<string, { cropBlock: number; plantedAt: number }>();
  private plantacaoTimer = 0;
  // Livro de Construcao/Farms: previa fantasma no terreno e fila de
  // construcao em etapas (fatias por frame, sem congelar o celular).
  private previaGrupo: THREE.Group | null = null;
  private previaAtual: (PreviaEstruturaInfo & { blocos: BlocoPlanta[] }) | null = null;
  private plantaGuiaFixada = false;
  private plantaGuiaInfo: PlantaGuiaInfo | null = null;
  private plantaGuiaTimer = 0;
  private plantaGuiaAssinatura = '';
  // Telhado novo estilo Hytale: estado dos botoes/teclas (R gira,
  // Y inclinacao, U forca peca/estilo). Padrao 45 graus automatico.
  private telhadoInclinacao = 1;
  private telhadoGiro = 0;
  private telhadoPecaForcada = -1;
  private telhadoMaterialMontador = 0;
  private telhadoEstiloIdx = 2; // Camadas Hytale
  // Alvo da previa do Montador aberta: trocar estilo/material/
  // inclinacao/giro no painel REGENERA a previa na mesma casa.
  private montadorAlvo: { x: number; y: number; z: number } | null = null;
  private construcaoFila: {
    nome: string;
    emoji: string;
    blocos: BlocoPlanta[];
    indice: number;
    aoTerminar?: () => void;
  } | null = null;
  // Animais aquáticos (peixe, tartaruga, golfinho, tubarão, baleia, polvo,
  // arraia, caranguejo, camarão, peixe-boi, piranha, dourado, tucunaré,
  // cavalo-marinho e lula) — nadam na água, nunca andam na terra, com o
  // mesmo culling de 82 m dos animais de terra.
  private aquatics: {
    kind: AquaticKind;
    rig: ReturnType<typeof createAquaticModel>;
    x: number;
    y: number;
    z: number;
    homeX: number;
    homeY: number;
    homeZ: number;
    floorY: number;
    yaw: number;
    angle: number;
    dir: number;
    phase: number;
    ambiente: boolean;
    mordidaCd: number;
    susto: number;
  }[] = [];
  private mobs: NightMobEntity[] = [];
  // INSCRITOS da live do YouTube (personagem novo, 17/12): quem se
  // inscreve aparece no mundo com o nome na cabeca, segue o jogador
  // comemorando e some depois de um tempo. Nao ataca ninguem.
  // Mobs chamados pela live, em ordem: teto de 20 vivos pra nao
  // travar o Moto G9 (o mais antigo some quando acumula).
  private mobsLiveIds: string[] = [];
  private inscritosLive: {
    id: string; nome: string; rig: CharacterRig;
    x: number; y: number; z: number; yaw: number;
    nasceEm: number; someEm: number;
  }[] = [];
  // Fisica na agua dos mobs (pedido do Gilberto 16/12: nada de mob
  // flutuando nela): velocidade vertical de cada entidade na agua
  // (empuxo/gravidade), guardada fora das entidades pra nao mexer
  // nos tipos nem no save.
  private aguaVyPorEntidade = new WeakMap<object, number>();
  private flechas: FlechaEntity[] = [];
  // Guerra de Bolas de Gelo (19/12): bolas arremessadas (minhas e
  // visuais dos outros), teto pequeno pra nao pesar no Moto G9.
  private bolasGelo: { mesh: THREE.Group; x: number; y: number; z: number; vx: number; vy: number; vz: number; life: number; minha: boolean }[] = [];
  private bolaGeloCdAte = 0;
  private mobSpawnTimer = 2.5;
  // Pirata e Cristal: capitão fantasma, cidade fantasma e meteoros.
  private capitaoRespawnAte = 0;
  private capitaoAvisado = false;
  private fantasmaSpawnTimer = 0;
  // Piramide do Farao: respawn das mumias/Farao, etapa da missao e
  // Maldicao do Deserto (lentidao + veneno) no jogador.
  private mumiaRespawn = new Map<number, number>();
  private faraoRespawnAte = 0;
  private etapaMissaoPiramide = 0;
  private maldicaoAte = 0;
  private maldicaoTick = 0;
  private fantasmaAvisoNoite = false;
  // Pantanal Brasileiro: cheia das noites determinadas (a agua
  // sobe 1 bloco e alaga a terra baixa; de manha baixa de novo).
  private cheiaPantanalAtiva = false;
  private cheiaPantanalCelulas: { x: number; y: number; z: number }[] = [];
  private cheiaPantanalTimer = 0;
  private cetroCachoeiraCdAte = 0;
  // Guarda-Chuva do Brejo: projeteis de lama eletrica (nao explodem)
  // e a lentidao leve que a lama causa no jogador.
  private lentidaoLamaAte = 0;
  private projeteisLama: { mesh: THREE.Mesh; x: number; y: number; z: number; vx: number; vy: number; vz: number; life: number }[] = [];
  private pescariaLendaria = false;
  private vidaDivinaAte = 0;
  private meteoroTimer = 90 + Math.random() * 120;
  private meteoroAtivoAte = 0;
  private meteoroQuedaTimer = 0;
  private meteorosCaindo: { mesh: THREE.Mesh; vx: number; vy: number; vz: number }[] = [];
  private ambienteProximoEm = 0;
  private ambienteSeq = 0;
  private shipwrecks: { info: ShipwreckInfo; rig: ShipwreckRig }[] = [];

  // Vehicles
  private vehicles = new Map<string, VehicleState>();
  private vehicleRigs = new Map<string, VehicleRig>();
  private vehicleTargets = new Map<string, { x: number; y: number; z: number; yaw: number; pitch: number; roll: number }>();
  private activeVehicleId: string | null = null;
  private smokeParticles: SmokeParticle[] = [];
  private smokeGeo = new THREE.BoxGeometry(0.45, 0.45, 0.45);
  private smokeMatWhite = new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.7 });
  private smokeMatGreen = new THREE.MeshBasicMaterial({ color: 0x22c55e, transparent: true, opacity: 0.65 });
  private smokeMatYellow = new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.65 });

  // Remote players & Proximity Voice Chat
  private remotePlayers = new Map<string, PlayerState>();
  private remoteRigs = new Map<string, CharacterRig>();
  private remoteTargets = new Map<string, { x: number; y: number; z: number; yaw: number }>();
  private remoteFlashAte = new Map<string, number>();
  private remoteFlashAtivo = new Set<string>();
  private voice!: ProximityVoiceManager;

  // Input state (normal Minecraft PC mouse, direct finger touch look, Emulator & Bluetooth Gamepad)
  private keys: Record<string, boolean> = {};
  public pointerLocked = false;
  private isDraggingLook = false;
  private dragMoved = false;
  private downMouseX = 0;
  private downMouseY = 0;
  private lastMouseX = 0;
  private lastMouseY = 0;
  private lookTouchId: number | null = null;
  private lookTouchLast = { x: 0, y: 0 };
  // Toque rápido no canvas (para clicar numa casa/cama no celular):
  // posição e hora do início do toque, para saber se foi um toque
  // (selecionar/marcar spawn) ou um arrastar (girar a câmera).
  private touchTapStart = { x: 0, y: 0, at: 0 };
  // Segurar o dedo na tela sobre o bloco quebra ele, igual ao
  // Minecraft de celular (toque rápido continua usando/abindo).
  private toqueQuebrando = false;
  private toqueQuebrarTimer: ReturnType<typeof setTimeout> | null = null;
  /** Dedo segurando o botão Quebrar do HUD (ver limparEntradasPresas). */
  private hudQuebrarSegurado = false;
  public menuOpen = false;
  // Setinha do controle Bluetooth nas telas (inventario/mochila/
  // grade/bau/configuracoes), igual ao Minecraft de console.
  private telaAbertaControle = false;
  private setinhaEl: HTMLDivElement | null = null;
  private setinhaX = 0;
  private setinhaY = 0;
  private setinhaAlvoEl: HTMLElement | null = null;
  private setinhaUltimoMs = 0;
  public chatFocused = false;
  private isTouch = false;
  // Detecção automática igual ao Minecraft: o último aparelho usado de
  // verdade manda (toque / mouse / teclado / controle Bluetooth). Antes
  // um único toque marcava isTouch para sempre e o mouse nunca mais
  // prendia no jogo (pointer lock) — era o bug de ter que segurar o
  // clique para virar a visão.
  private inputSource: 'toque' | 'mouse' | 'teclado' | 'controle' =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(pointer: coarse)').matches &&
    !BrasilWorldEngine.telaGrandePc()
      ? 'toque'
      : 'mouse';

  /** Tela de PC/emulador (MSI App Player 5: 1280x720 pra cima, mesmo
   *  com o Android do emulador se dizendo "toque"): largura e altura
   *  CSS que nenhum celular em paisagem tem (Moto G9 ~800x360). */
  private static telaGrandePc(): boolean {
    return (
      typeof window !== 'undefined' &&
      window.innerWidth >= 1100 &&
      window.innerHeight >= 500
    );
  }
  private lastTouchAt = 0;
  // Detector igual ao Minecraft: ultimo aparelho REAL usado manda.
  // Dedos na tela agora (qualquer lugar: canvas, HUD, menu) e o
  // instante em que o ultimo dedo saiu - clique/movimento de mouse
  // EMULADO pelo toque chega logo depois do touchend e nao pode
  // virar "mouse detectado" (era o HUD de toque sumindo sozinho e
  // o cursor tentando capturar depois de tocar num botao).
  private toquesAtivos = 0;
  private ultimoToqueSaiuEm = 0;
  // Fonte antes do controle Bluetooth, para desconectar voltar
  // para ela (antes caia em 'mouse' mesmo sem mouse nenhum e o
  // HUD de toque sumia no celular).
  private fonteAntesControle: 'toque' | 'mouse' | 'teclado' | null = null;
  private mqPonteiroFino: MediaQueryList | null = null;
  // Pointer lock (PC/emulador): falha NUNCA e permanente. O Chrome
  // rejeita pedido sem gesto recente e pedido rapido demais depois
  // do Esc (cooldown ~1,25 s); antes qualquer rejeicao marcava
  // "indisponivel" para sempre e o jogo ficava no mouse livre
  // batendo na borda da tela - era o cursor bugado que voltava.
  // Agora falha agenda nova tentativa (retry no frame) e o mouse
  // livre so cobre o intervalo. A geracao invalida timer/promise
  // de pedido velho (abrir menu no meio nao envenena o estado).
  private pointerLockIndisponivel = false;
  private pointerLockPedidoEm = 0;
  private pointerLockGeracao = 0;
  private pointerLockRetryEm = 0;
  private pointerLockFalhas = 0;
  // Mouse Bluetooth no Android/WebView: movementX vem zerado e o pointer
  // lock pode nunca prender (sem erro). Guardamos o último clientX/Y para
  // calcular o delta na mão e um timer que libera o "mouse livre" se o
  // lock não prender em 700 ms — mover o mouse vira a visão sem segurar.
  private ultimoMouseClient = { x: -1, y: -1 };
  private pointerLockTimer: number | null = null;
  private refixarTimers: number[] = [];
  // CURSOR-INVENTARIO (18/12, Gilberto: abrir/fechar inventario
  // repetido buga o cursor): fila de recaptura com timer proprio
  // (nao depende so do frame), cooldown do Esc preservado e
  // assinatura anti-giro-duplo pointermove+mousemove.
  private pointerLockRetryTimer: number | null = null;
  private pointerLockPendenteAte = 0;
  private ultimaSaidaEscEm = 0;
  private ultimoRefixarEm = 0;
  private ultimoGiroMouseAssinatura = '';
  private ultimaGeracaoFalhaPointerLock = -1;
  // FONTE UNICA DO CURSOR (18/12, especificacao do Gilberto): o
  // estado do cursor depende SO de quais menus estao abertos.
  // Nenhum menu + sobrevivencia = escondido/travado no centro;
  // qualquer menu (mesa, inventario, armadura, equipamento,
  // fornalha, bau, chat...) = visivel; fechou o ultimo = some.
  // Nomes 'app:*' vem da lista do App; 'engine:*' sao os avisos
  // internos (menu/chat/tela) que chegam antes do render.
  private menusAbertos = new Set<string>();

  /** App manda a lista completa de menus abertos (fonte unica). */
  public setMenusAbertos(nomes: string[], fromUserGesture = false) {
    const antes = this.menusAbertos.size;
    for (const nome of [...this.menusAbertos]) {
      if (nome.startsWith('app:')) this.menusAbertos.delete(nome);
    }
    for (const nome of nomes) this.menusAbertos.add(`app:${nome}`);
    this.aplicarEstadoMenus(antes, fromUserGesture);
  }

  private marcarMenuInterno(nome: string, aberto: boolean) {
    const antes = this.menusAbertos.size;
    if (aberto) this.menusAbertos.add(`engine:${nome}`);
    else this.menusAbertos.delete(`engine:${nome}`);
    this.aplicarEstadoMenus(antes, false);
  }

  private aplicarEstadoMenus(antes: number, fromUserGesture: boolean) {
    const agora = this.menusAbertos.size;
    if (agora > 0 && antes === 0) {
      this.exitPointerLock();
    } else if (agora === 0 && antes > 0 && this.enteredWorld && !this.morto) {
      this.refixarMouseAoVoltar(fromUserGesture);
    }
    this.atualizarCursorMouse(true);
  }
  // APK Android: o WebView nao prende o mouse como o Chrome (pointer
  // lock falha em silencio) e o cursor e desenhado pelo SISTEMA, entao
  // cursor:none no canvas nao escondia a setinha do video do Gilberto.
  // A ponte nativa (MainActivity) usa requestPointerCapture do Android:
  // um clique captura, o cursor some de verdade e o movimento relativo
  // acumula no nativo; o jogo le UMA vez por frame (sem chamada JS a
  // cada movimento, que tambem daria lag na camera).
  private enteredWorld = false;
  private nativeMouseCaptured = false;
  private nativeMouseWanted = false;
  private nativeMousePedidoEm = 0;
  private mouseFreeActive = false;
  // Mouse fixo igual ao Minecraft: detectou o mouse uma vez, entrou no
  // mundo ele ja fixa sozinho (sem precisar clicar) e so solta no
  // Esc/menu/chat/lobby. Voltar ao jogo refixa sozinho.
  private mouseDetectado = false;
  private tecladoDetectado = false;
  private mouseNativoConectado = false;
  private tecladoNativoConectado = false;
  private mouseFixoDesejado = false;
  private ultimaTentativaFixarMouse = 0;
  private saidaMouseProgramaticaAte = 0;
  private cursorEscondidoAplicado = false;
  /** Última vez que o JS avisou o Android sobre o cursor (reenvio periódico). */
  private ultimoEnvioCursorNativoEm = 0;
  private ultimoReaplicarCursorEm = 0;
  private cicloMobCaverna = 0;
  private ultimoSinalMouseEm = 0;
  private ultimoSinalTecladoEm = 0;
  private mouseDiagTxt = 'aguardando sinal do mouse…';
  // Sensibilidade do mouse (multiplicador do jogador, salvo): o
  // Gilberto reclamou "visao girando pouco" - a base antiga
  // (0,003 rad/px = ~2.094 px para a volta completa) era lenta para
  // o delta em pixels de tela do mouse Bluetooth. Base nova
  // 0,0058 rad/px = ~1.083 px/volta e ~491 px do chao ao ceu.
  private mouseSensMult = (() => {
    try {
      const v = Number(localStorage.getItem('brasilcraft-mouse-sens'));
      return Number.isFinite(v) && v >= 0.4 && v <= 2.5 ? v : 1;
    } catch { return 1; }
  })();
  private ultimoGiroGraus = 0;

  public setMouseSensitivity(mult: number) {
    this.mouseSensMult = THREE.MathUtils.clamp(mult || 1, 0.4, 2.5);
    try { localStorage.setItem('brasilcraft-mouse-sens', String(this.mouseSensMult)); } catch { /* sem storage */ }
  }
  public getMouseSensitivity() { return this.mouseSensMult; }
  private sensMouse() { return 0.0058 * this.mouseSensMult; }
  private mouseDiagEventos = 0;
  private mouseWebEventos = 0;
  // Delta NATIVO ja chegou de verdade neste aparelho? Ate provar que
  // sim, o movimento web gira a visao (reserva do mobilador): antes,
  // com ponte presente, o web era ignorado e se o Android nao
  // classificasse o mouse dele o delta nativo nunca vinha - visao
  // nao girava por caminho nenhum. Provou o nativo, web cala pra
  // nao girar em dobro.
  private deltaNativoVisto = false;
  private alvoBar: { name: string; hp: number; maxHp: number; ate: number } | null = null;
  private frameMsEma = 16;
  private framesLentosSeguidos = 0;
  private ultimoAjusteRapidoEm = 0;

  /** Mouse preso de verdade (web ou captura nativa do Android). */
  public get mousePreso(): boolean {
    return this.pointerLocked || this.nativeMouseCaptured;
  }

  /** Preso OU livre ja virando a visao: o aviso de clicar some. */
  public get mouseCaptured(): boolean {
    return this.mousePreso || this.mouseFreeActive;
  }

  private ponteAndroid(): {
    setMouseCapture: (on: boolean) => boolean;
    setMouseCapturePausada?: (on: boolean) => boolean;
    setCursorHidden: (on: boolean) => void;
    consumeMouseDelta: () => string;
    getMouseDiag?: () => string;
    getGamepadState?: () => string;
  } | null {
    // Print do Gilberto (14/12 01:17): "ponte Android NAO encontrada"
    // dentro do jogo - nenhuma captura era pedida. A ponte agora e
    // procurada pelos dois nomes registrados no nativo e aceita se
    // responder ao ping ou tiver qualquer metodo conhecido; o nativo
    // tambem empurra window.__brasilcraftPonteNativa='SIM' ao carregar
    // a pagina, e a caixinha mostra a origem (APK x navegador).
    const w = window as unknown as {
      BrasilcraftAndroid?: unknown;
      BrasilCraftAndroid?: unknown;
    };
    const ponte = w.BrasilcraftAndroid ?? w.BrasilCraftAndroid;
    if (!ponte || (typeof ponte !== 'object' && typeof ponte !== 'function')) return null;
    const p = ponte as Record<string, unknown>;
    // Print do Gilberto (21:19) provou: o diagnostico caiu no formato
    // de reserva, ou seja esta checagem rejeitava a ponte no WebView
    // dele. Metodo de objeto Java injetado nem sempre tem
    // typeof 'function' - basta existir; a chamada vai em try/catch.
    if (p.setMouseCapture == null && p.consumeMouseDelta == null && p.pingPonte == null) return null;
    return ponte as {
      setMouseCapture: (on: boolean) => boolean;
      setCursorHidden: (on: boolean) => void;
      consumeMouseDelta: () => string;
      getMouseDiag?: () => string;
      getGamepadState?: () => string;
    };
  }

  /** App avisa entrar/sair do mundo: no lobby o mouse e livre nos menus. */
  public setEnteredWorld(on: boolean) {
    this.limparEntradasPresas(true);
    this.enteredWorld = on;
    if (on && this.loopDormindo && this.loopTick) {
      // Acorda o loop na hora (sem esperar o timer do lobby) e zera
      // o relogio pra nao dar salto de tempo ao entrar.
      this.loopDormindo = false;
      window.clearTimeout(this.frameId);
      this.clock.getDelta();
      this.ultimoFrameMs = 0;
      this.ultimoFrameRealMs = 0;
      this.frameId = requestAnimationFrame(this.loopTick);
    }
    if (on) {
      // Entrou no mundo direto (sem abrir Configuracoes com a mao):
      // nenhuma flag de tela pode nascer ligada e travar o desejo
      // de captura. O App avisa de novo se alguma tela abrir.
      this.menuOpen = false;
      this.chatFocused = false;
      this.telaAbertaControle = false;
      for (const nome of [...this.menusAbertos]) {
        if (nome.startsWith('engine:')) this.menusAbertos.delete(nome);
      }
    }
    if (!on) this.exitPointerLock();
    this.atualizarCursorMouse();
    this.pushHudSnapshot(true);
    // Entrou no mundo com mouse/teclado ja detectado: fixa sozinho,
    // sem precisar clicar (igual ao Minecraft).
    if (on) this.fixarMouseAutomatico();
  }

  /** Estado unico do cursor: so captura/esconde jogando no mundo,
   *  sem menu/chat/tela aberta e vivo. Todo caminho (pedido, clique,
   *  timer, promise, vigia) consulta AQUI - flag solta dessincronizada
   *  era o que recapturava na tela de morte/bau ou soltava no mundo. */
  private deveCapturarMouse(): boolean {
    // CURSOR-FIXO (16/12, Gilberto: "totalmente fixo, nao quero ele
    // saindo bugando aparecendo"): modo Manual salvo NAO pode deixar
    // o cursor solto quando um mouse/teclado de verdade ja deu sinal.
    // Manual so vale sem periferico detectado; mexeu o mouse com fio,
    // o cursor fixa no centro e some, igual Minecraft. Dedo na tela
    // continua funcionando (pausa a captura enquanto toca).
    if (this.modoManualToque && !this.mouseDetectado && !this.tecladoDetectado) return false;
    // SO os menus abertos decidem (mais estar vivo no mundo):
    // flag solta de mesa/fornalha que ficava ligada depois de
    // fechar nao segura mais o cursor visivel na sobrevivencia.
    return this.enteredWorld && this.menusAbertos.size === 0 && !this.morto;
  }

  /** QUEBRAR DE VEZ (14/12, video do Gilberto clicando 642x no
   *  bloco do One Block sem quebrar): agir no mundo (quebrar,
   *  colocar, atacar) NAO depende da captura do cursor nem do
   *  modo Manual de toque. O APK mobile nasce em Manual, o
   *  deveCapturarMouse era falso e handleMouseButtonDown voltava
   *  antes de ligar o miningHeld - clique do mouse com fio era
   *  registrado no nativo (botoes 642) e descartado no JS.
   *  Captura continua sendo so cursor/visao; quebrar e separado. */
  private podeAgirNoMundo(): boolean {
    return this.enteredWorld && !this.menuOpen && !this.chatFocused &&
      !this.morto && !this.telaAbertaControle;
  }
  private ultimoMouseDownAcaoEm = 0;
  private ultimoMouseDownBotao = -1;
  private mineracaoGracaAte = 0;

  /** O que esta segurando a captura agora (caixinha fotografavel):
   *  print dele mostrava desejo NAO sem dizer o porque. */
  private bloqueioCapturaTxt(): string {
    if (!this.enteredWorld) return 'fora-do-mundo';
    if (this.menuOpen) return 'menu';
    if (this.chatFocused) return 'chat';
    if (this.morto) return 'morto';
    if (this.telaAbertaControle) return 'tela-aberta';
    if (!this.temMouseOuTeclado()) return 'sem-mouse';
    return 'nenhum';
  }

  /** Mouse/teclado de verdade por perto (sinal real, nunca fingido):
   *  celular sem mouse nao ganha cursor fantasma nem captura. */
  private temMouseOuTeclado(): boolean {
    return this.mouseDetectado || this.tecladoDetectado || this.inputSource === 'mouse' || this.inputSource === 'teclado';
  }

  /** A fonte ATIVA agora e mouse/teclado (ultimo aparelho usado)?
   *  So ela captura o cursor: voltou pro toque/controle, a captura
   *  solta (sem estado preso) e o cursor continua escondido no
   *  mundo pelo mouse ja visto - mexer o mouse de novo recaptura
   *  no mesmo instante. */
  private fonteEhMouseTeclado(): boolean {
    return this.inputSource === 'mouse' || this.inputSource === 'teclado';
  }

  /** Pausa a captura NATIVA do mouse enquanto o dedo esta na tela
   *  (14/12, causa provavel da falha repetida no Moto G9 dele com
   *  mouse/teclado de fio plugados: a captura de ponteiro do
   *  Android ligada por cima do toque converte/rouba os eventos
   *  do dedo - analogico so registrava o primeiro vetor (frente)
   *  e Quebrar/atacar nao chegavam). O desejo continua SIM e o
   *  cursor continua escondido; mexer o mouse/tecla despausa e
   *  recaptura no mesmo instante (hover nativo gira no intervalo). */
  private capturaPausadaToque = false;
  private pausarCapturaParaToque(pausar: boolean) {
    if (this.capturaPausadaToque === pausar) return;
    this.capturaPausadaToque = pausar;
    try { this.ponteAndroid()?.setMouseCapturePausada?.(pausar); } catch { /* ponte antiga */ }
    if (!pausar && this.deveCapturarMouse() && this.temMouseOuTeclado()) {
      this.fixarMouseAutomatico();
    }
  }

  /** PC/emulador de verdade (APK PC no MSI 5 ou tela grande com
   *  mouse/teclado ja vistos): aqui o "toque" que chega junto do
   *  clique e o proprio mouse do emulador disfarcado de dedo. */
  private ehPcEmulador(): boolean {
    return BrasilWorldEngine.telaGrandePc() &&
      (SABOR_APK === 'pc' || this.mouseDetectado || this.tecladoDetectado ||
        this.inputSource === 'mouse' || this.inputSource === 'teclado');
  }

  /** Evento de mouse emulado pelo toque (dedo na tela ou acabou de
   *  sair): nao e mouse de verdade, nao detecta nem captura.
   *  PC-QUEBRAR (15/12, amigo do Gilberto: "no Pc n ta dando pra
   *  quebrar e atacar"): no emulador o clique chega como toque E
   *  mousedown; o toque marcava lastTouchAt/toquesAtivos e este
   *  filtro descartava o mousedown de verdade - miningHeld nunca
   *  ligava e o clique de atacar morria. No PC/emulador o mouse
   *  manda e nada e descartado; no celular o filtro continua. */
  private mouseEmuladoDoToque(): boolean {
    if (this.ehPcEmulador()) return false;
    return this.toquesAtivos > 0 ||
      performance.now() - this.ultimoToqueSaiuEm < 400 ||
      performance.now() - this.lastTouchAt < 400;
  }

  /** Fixa o mouse na visao sozinho: captura nativa no APK, pointer
   *  lock no PC/emulador, mouse livre onde nao houver trava. Chamado
   *  ao entrar no mundo, ao fechar menu/chat/bau e no primeiro
   *  movimento/tecla — nunca pede clique para comecar a virar. */
  public fixarMouseAutomatico(force = false, fromUserGesture = false) {
    if (!this.deveCapturarMouse()) return;
    if (!this.temMouseOuTeclado()) return;
    void force;
    this.mouseFixoDesejado = true;
    if (!this.fonteEhMouseTeclado()) {
      this.pausarCapturaParaToque(true);
      this.atualizarCursorMouse(true);
      this.pushHudSnapshot(true);
      return;
    }
    this.pausarCapturaParaToque(false);
    if (fromUserGesture && performance.now() > this.ultimaSaidaEscEm + 1300) {
      this.pointerLockIndisponivel = false;
      this.pointerLockFalhas = 0;
      this.pointerLockRetryEm = 0;
    }
    if (!this.mousePreso) this.mouseFreeActive = true;
    this.atualizarCursorMouse(true);
    if (!this.mousePreso) this.requestPointerLock(fromUserGesture);
    this.pushHudSnapshot(true);
  }

  private cancelarRefixarTimers() {
    for (const id of this.refixarTimers) {
      window.clearTimeout(id);
    }
    this.refixarTimers = [];
  }

  /** Voltou ao jogo de qualquer tela (morte/Jogar de novo, mapa,
   *  configurações, inventário, permissão do Android): cursor some
   *  e a visão volta a girar sem clicar, igual ao Minecraft. Repete
   *  a fixação algumas vezes porque o clique de voltar, a perda de
   *  foco da permissão e o WebView reaplicando o ícone do cursor
   *  acontecem DEPOIS do primeiro pedido e desfaziam ele. */
  public refixarMouseAoVoltar(fromUserGesture = false) {
    const agoraRefixar = performance.now();
    if (agoraRefixar - this.ultimoRefixarEm < 250 && this.refixarTimers.length > 0) {
      this.fixarMouseAutomatico(true, fromUserGesture);
      return;
    }
    this.ultimoRefixarEm = agoraRefixar;
    this.cancelarRefixarTimers();
    this.fixarMouseAutomatico(true, fromUserGesture);
    for (const atraso of [150, 500, 1100, 1800, 2800]) {
      const id = window.setTimeout(() => {
        if (this.disposed) return;
        if (!this.deveCapturarMouse()) return;
        this.atualizarCursorMouse(true);
        if (!this.mousePreso) {
          this.fixarMouseAutomatico(true, false);
        }
      }, atraso);
      this.refixarTimers.push(id);
    }
  }

  /** App abre/fecha menu (Configuracoes, inventario, mesa, bau...):
   *  abrir solta o mouse para clicar; fechar refixa sozinho, cursor
   *  some e a visao volta a girar sem precisar clicar. */
  public setMenuOpen(on: boolean, fromUserGesture = false) {
    const mudou = this.menuOpen !== on;
    this.menuOpen = on;
    this.marcarMenuInterno('menu', on);
    if (on) this.limparEntradasPresas(true);
    if (on) {
      this.exitPointerLock();
    } else if (mudou || (fromUserGesture && !this.mousePreso)) {
      this.refixarMouseAoVoltar(fromUserGesture);
    }
    this.atualizarCursorMouse(true);
  }

  /** App avisa quando qualquer tela esta aberta (menu, bau, livro,
   *  chat): a setinha do controle Bluetooth aparece para mexer nos
   *  quadradinhos; fechou tudo, a setinha some. */
  public setTelaAbertaControle(on: boolean, fromUserGesture = false) {
    const abriuAgora = on && !this.telaAbertaControle;
    const fechouAgora = !on && this.telaAbertaControle;
    this.telaAbertaControle = on;
    this.marcarMenuInterno('tela', on);
    if (!on && this.setinhaEl) this.setinhaEl.style.display = 'none';
    if (abriuAgora) {
      this.setinhaX = window.innerWidth / 2;
      this.setinhaY = window.innerHeight / 2;
      this.exitPointerLock();
      this.atualizarCursorMouse(true);
    } else if (fechouAgora && this.enteredWorld && !this.menuOpen && !this.chatFocused && !this.morto) {
      this.refixarMouseAoVoltar(fromUserGesture);
    }
  }

  /** Chat aberto solta o mouse; fechar refixa sozinho igual ao menu. */
  public setChatFocused(on: boolean, fromUserGesture = false) {
    const mudou = this.chatFocused !== on;
    this.chatFocused = on;
    this.marcarMenuInterno('chat', on);
    if (on) {
      this.exitPointerLock();
    } else if ((mudou || (fromUserGesture && !this.mousePreso)) && !this.menuOpen) {
      this.refixarMouseAoVoltar(fromUserGesture);
    }
    this.atualizarCursorMouse(true);
  }

  /** No frame: se o Android ainda nao capturou, tenta de novo sozinho
   *  (a captura pode falhar se a janela nao tinha foco na hora). O
   *  mouse livre vira a visao enquanto isso, sem aviso preso. */
  private tentarFixarMouseNoFrame() {
    // Vigia: jogando, sem tela aberta e com mouse/teclado real, o
    // desejo de fixar NUNCA pode ficar desligado (fechar tela por
    // qualquer caminho religa sozinho no proximo frame).
    if (!this.mouseFixoDesejado && this.deveCapturarMouse() && this.temMouseOuTeclado()) {
      this.fixarMouseAutomatico();
    }
    // CURSOR-FIXO: autocura do deadlock pos-inventario. Fechar a tela
    // pelo toque deixava capturaPausadaToque=true com desejo=true e
    // fonte=mouse: nenhum caminho despausava (o vigia so olhava o
    // desejo) e o cursor ficava aparecendo fora do inventario. Agora
    // o frame confere o ESTADO INTEIRO: jogando com mouse ativo e
    // sem captura, refixa sozinho no mesmo frame.
    if (this.deveCapturarMouse() && this.temMouseOuTeclado() &&
        this.fonteEhMouseTeclado() && !this.mousePreso &&
        (this.capturaPausadaToque || !this.nativeMouseWanted && this.ponteAndroid())) {
      this.fixarMouseAutomatico();
    }
    // Reaplica o cursor invisível de tempos em tempos jogando: o
    // WebView/Android devolve o ícone ao voltar de permissão, mapa
    // ou tela de morte, e sem reaplicar a setinha ficava na tela.
    if (this.deveCapturarMouse() && this.temMouseOuTeclado() &&
        performance.now() - this.ultimoReaplicarCursorEm > 600) {
      this.ultimoReaplicarCursorEm = performance.now();
      this.atualizarCursorMouse(true);
    }
    if (!this.mouseFixoDesejado || this.mousePreso || !this.deveCapturarMouse()) return;
    if (!this.temMouseOuTeclado()) return;
    if (this.capturaPausadaToque || !this.fonteEhMouseTeclado()) return;
    const ponte = this.ponteAndroid();
    if (!ponte) {
      // Web/emulador: retry do pointer lock quando o cooldown passa
      // (mas se falhou 2x seguidas sem gesto do usuário, espera clique/tecla
      // para não spammar pointerlockerror e travar o cooldown).
      if (performance.now() >= this.pointerLockRetryEm) {
        this.requestPointerLock(false);
      }
      return;
    }
    const agora = performance.now();
    if (agora - this.ultimaTentativaFixarMouse < 350) return;
    this.ultimaTentativaFixarMouse = agora;
    try {
      if (ponte.setMouseCapture(true)) {
        this.nativeMouseWanted = true;
        this.nativeMousePedidoEm = agora;
        if (!this.mouseFreeActive) {
          this.mouseFreeActive = true; // visao ja vira enquanto captura
          this.atualizarCursorMouse(true);
          this.pushHudSnapshot(true);
        }
      }
    } catch { /* tenta de novo no proximo ciclo */ }
  }

  /** Cursor some so jogando com mouse preso/livre; menu/chat/lobby mostram. */
  private atualizarCursorMouse(force = false) {
    // No mundo com mouse/teclado o cursor NUNCA aparece: esconde
    // pelo desejo de captura, mesmo no intervalo em que o lock caiu
    // e o mouse livre ainda nao religou (era a setinha piscando/
    // ficando na tela depois de menu, morte e dimensao).
    const esconder = Boolean(this.deveCapturarMouse() && (this.temMouseOuTeclado() || this.mouseFixoDesejado));
    // Autocura: se o aviso ao Android se perder (WebView redefine o
    // icone, ponte ainda nao pronta), reenvia a cada 500 ms enquanto
    // o cursor deve estar escondido, em vez de confiar so na transicao.
    const agora = performance.now();
    const reenviar = esconder && agora - this.ultimoEnvioCursorNativoEm > 500;
    if (!force && esconder === this.cursorEscondidoAplicado && !reenviar) return;
    this.cursorEscondidoAplicado = esconder;
    document.documentElement.classList.toggle('bc-mouse-sem-cursor', esconder);
    this.ultimoEnvioCursorNativoEm = agora;
    try { this.ponteAndroid()?.setCursorHidden(esconder); } catch { /* ponte antiga */ }
  }

  /** Le a captura nativa 1x/frame: delta acumulado + botoes/rodinha. */
  private sincronizarMouseNativo() {
    const ponte = this.ponteAndroid();
    if (!ponte) return;
    let bruto = '';
    try { bruto = ponte.consumeMouseDelta(); } catch { return; }
    if (!bruto) return;
    const [capturadoTxt, dxTxt, dyTxt, restoTxt = ''] = bruto.split(',');
    const [eventosTxt = '', diagTxt = ''] = restoTxt.split('#');
    // Diagnóstico do detector: qualquer evento nativo = mouse existe.
    if (diagTxt) {
      const [fonte, ev, hov, bot, tent, udx, udy, sdk, foco, capturasOk, ultimaView, ultimoErro, desejo, iconeEscondido, capturasPerdidas, mouseConectado, tecladoConectado, aparelhos] = diagTxt.split(':');
      const totalEv = Number(ev) || 0;
      const mouseNatAgora = mouseConectado === '1';
      const tecladoNatAgora = tecladoConectado === '1';
      const mudouConexaoNat =
        mouseNatAgora !== this.mouseNativoConectado ||
        tecladoNatAgora !== this.tecladoNativoConectado;
      this.mouseNativoConectado = mouseNatAgora;
      this.tecladoNativoConectado = tecladoNatAgora;

      if (totalEv > this.mouseDiagEventos || capturadoTxt === '1' || mouseNatAgora || tecladoNatAgora || mudouConexaoNat) {
        if (totalEv > this.mouseDiagEventos || capturadoTxt === '1' || mouseNatAgora) {
          this.ultimoSinalMouseEm = performance.now();
        }
        if (tecladoNatAgora) {
          this.ultimoSinalTecladoEm = performance.now();
        }
        this.mouseDiagEventos = Math.max(this.mouseDiagEventos, totalEv);
        this.mouseDiagTxt =
          `ponte Android SIM · fonte ${fonte || '?'} · captura ${capturadoTxt === '1' ? 'SIM' : 'não'} · ` +
          `eventos ${ev} (hover ${hov}, botões ${bot}) · tentativas ${tent} · pegou ${capturasOk ?? '?'}x · ` +
          `aparelhos ${aparelhos || '?'} (mouse ${mouseNatAgora ? 'SIM' : 'não'}, teclado ${tecladoNatAgora ? 'SIM' : 'não'}) · último Δ ${udx},${udy} · giro ${this.ultimoGiroGraus.toFixed(1)}° · sensibilidade ${Math.round(this.mouseSensMult * 100)}% · Android ${sdk ?? '?'} · foco ${foco ?? '?'} · view ${ultimaView ?? '?'} · desejo captura ${desejo === '1' ? 'SIM' : 'não'} · ícone escondido ${iconeEscondido === '1' ? 'SIM' : 'não'} · perdeu ${capturasPerdidas ?? '?'}x · erro ${ultimoErro || 'nenhum'} · fonteJS ${this.inputSource} · bloqueio ${this.bloqueioCapturaTxt()}`;
        if (mouseNatAgora || totalEv > 0 || capturadoTxt === '1') {
          if (!this.mouseDetectado) {
            this.mouseDetectado = true;
            if (this.inputSource === 'toque' && this.toquesAtivos === 0) {
              this.setInputSource('mouse');
            }
            this.fixarMouseAutomatico();
          }
        }
        if (tecladoNatAgora && !this.tecladoDetectado) {
          this.tecladoDetectado = true;
          if (this.inputSource === 'toque' && this.toquesAtivos === 0) {
            this.setInputSource('teclado');
          }
          this.fixarMouseAutomatico();
        }
        if (!mouseNatAgora && !tecladoNatAgora && mudouConexaoNat) {
          // Periféricos desconectados no Android: solta estado antigo se não houver evento recente.
          const agora = performance.now();
          if (agora - this.ultimoSinalMouseEm > 1500) this.mouseDetectado = false;
          if (agora - this.ultimoSinalTecladoEm > 1500) this.tecladoDetectado = false;
          if (!this.mouseDetectado && !this.tecladoDetectado &&
              (this.inputSource === 'mouse' || this.inputSource === 'teclado')) {
            this.exitPointerLock(true);
            this.setInputSource(this.gamepadConnected ? 'controle' : 'toque');
          }
        }
      }
    }
    const capturado = capturadoTxt === '1';
    if (capturado !== this.nativeMouseCaptured) {
      this.nativeMouseCaptured = capturado;
      if (capturado) {
        this.mouseFreeActive = false;
        this.isDraggingLook = false;
        this.setInputSource('mouse');
      } else if (this.mouseFixoDesejado && this.deveCapturarMouse()) {
        // Captura nativa caiu no meio do jogo: mouse livre assume no
        // mesmo frame e o cursor continua escondido, sem piscar.
        this.mouseFreeActive = true;
      }
      this.atualizarCursorMouse(true);
      this.pushHudSnapshot(true);
    }
    // Pediu captura e o Android ainda nao capturou: o mouse livre vira
    // a visao enquanto isso e tentarFixarMouseNoFrame continua tentando
    // capturar sozinho — nunca fica preso no livre batendo na borda.
    if (this.nativeMouseWanted && !capturado && performance.now() - this.nativeMousePedidoEm > 700) {
      if (!this.mouseFreeActive) {
        this.mouseFreeActive = true;
        this.atualizarCursorMouse();
        this.pushHudSnapshot(true);
      }
    }
    if (this.menuOpen || this.chatFocused || !this.enteredWorld || this.morto || this.telaAbertaControle) return;
    // Delta nativo vale MESMO sem captura (hover livre interceptado no
    // Android): se a captura nunca pegar no aparelho, mover o mouse
    // ainda gira a visão e esquerdo/direito ainda quebram/colocam.
    // Clamp alto: com lag o delta acumula entre frames e o clamp antigo
    // (220) comia o giro — a visao parecia travada/lenta.
    const dx = THREE.MathUtils.clamp(Number(dxTxt) || 0, -1600, 1600);
    const dy = THREE.MathUtils.clamp(Number(dyTxt) || 0, -1600, 1600);
    if (dx || dy) {
      this.deltaNativoVisto = true;
      // Movimento real do mouse nativo: ele e a fonte ativa agora
      // (mesmo se o ultimo uso tinha sido toque/controle).
      this.mouseDetectado = true;
      this.setInputSource('mouse');
      // Delta que chegou NUNCA e descartado: se o desejo de fixar
      // ainda nao estava ligado, liga agora e gira com este mesmo
      // delta (antes ele era consumido e jogado fora).
      if (!this.mouseFixoDesejado || this.capturaPausadaToque || !this.nativeMouseWanted) {
        this.fixarMouseAutomatico();
      }
      if (!capturado && !this.mouseFreeActive) {
        this.mouseFreeActive = true;
        this.atualizarCursorMouse();
        this.pushHudSnapshot(true);
      }
      const sens = this.sensMouse();
      this.yaw -= dx * sens;
      this.pitch = THREE.MathUtils.clamp(this.pitch - dy * sens, -Math.PI / 2 + 0.05, Math.PI / 2 - 0.05);
      this.ultimoGiroGraus = Math.hypot(dx, dy) * sens * 180 / Math.PI;
    }
    for (const ev of eventosTxt.split(';')) {
      if (!ev) continue;
      const [botaoTxt, estadoTxt] = ev.split(':');
      if (botaoTxt === 'w') {
        this.mouseDetectado = true;
        this.setInputSource('mouse');
        this.callbacks.onCycleHotbar?.(Number(estadoTxt) > 0 ? 1 : -1);
      } else if (estadoTxt === '1') {
        this.handleMouseButtonDown(Number(botaoTxt), window.innerWidth / 2, window.innerHeight / 2, true);
      } else if (estadoTxt === '0') {
        this.handleMouseButtonUp(Number(botaoTxt), window.innerWidth / 2, window.innerHeight / 2, true);
      }
    }
  }
  private avisouControle = false;
  private touchMove = { x: 0, y: 0 };
  /** Modo Manual (toque forçado nas Configurações): ignora detector de mouse/teclado/controle. */
  private modoManualToque = false;
  private gamepadConnected = false;
  private gamepadName: string | null = null;
  private gpMoveX = 0;
  private gpCamX = 0; // analógico direito suavizado (câmera)
  private gpCamY = 0;
  private gpMoveY = 0;
  private gpJump = false;
  private gpDown = false;
  private gpBoost = false;
  private gpShieldHeld = false;
  private prevGpButtons: boolean[] = [];
  private prevGpAxes: number[] = [];
  private gpRaw: boolean[] = [];
  private touchAct: Partial<Record<ControlAction, boolean>> = {};

  // Mode, Seed & Networking
  private playMode: 'offline' | 'online' = 'offline';
  private worldId = 'default-offline';
  private worldSeed = 'BRASIL2026';
  // Mundo novo com semente aleatoria nasce num bioma da semente;
  // mundo antigo (sem a marca) mantem o spawn historico.
  private usarSpawnDaSemente = false;
  private serverUrl = '';
  private offlineSaveTimer: number | null = null;
  private ws: WebSocket | null = null;
  private connected = false;
  private reconnectTimer: number | null = null;
  private lastNetSend = 0;
  private lastHudSend = 0;
  private worldTimeOffset = 0;
  private lastVehicleBumpAt = 0;

  constructor(
    container: HTMLElement,
    initialName: string,
    initialSkin: SkinConfig,
    callbacks: WorldCallbacks,
  ) {
    this.container = container;
    this.playerName = initialName;
    this.skin = initialSkin;
    this.callbacks = callbacks;

    this.voice = new ProximityVoiceManager(
      (targetId, signal) => {
        this.sendWs({ type: 'voice:signal', targetId, signal });
      },
      (active, speaking) => {
        this.sendWs({ type: 'voice:status', active, speaking });
        this.pushHudSnapshot(true);
      },
    );

    this.initRenderer();
    this.initScene();
    this.initWeatherParticles();
    this.initEvents();

    // CLIQUE RAPIDO (18/12, Gilberto: opcoes demorando no navegador
    // e no celular): o lobby NAO cria prop nenhum do mundo.
    // initWorldProps posicionava trofeus/NPCs/animais chamando
    // findSpawnGroundY -> getBlockAt -> ensureChunkData, gerando
    // dezenas de chunks espalhados pelo mapa com os botoes do
    // lobby ja na tela: thread principal congelada (medido: longtask
    // de 46 s com CPU limitada 6x, generateChunkVoxelsSteps no topo
    // do perfil) e toque sem resposta. Props e veiculos nascem na
    // primeira entrada no mundo (garantirPropsMundo no
    // configureWorld), ja com a semente certa do mundo escolhido.

    this.startLoop();
  }

  private detectSoftwareGl(): boolean {
    try {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      this.gpuNome = gpu;
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      const software = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      this.nivelAparelho = software ? 'fraco' : BrasilWorldEngine.classificarAparelho(gpu);
      return software;
    } catch {
      return true;
    }
  }

  /**
   * Força do aparelho pela GPU (nome real do WebGL) + memória +
   * núcleos. Moto G9 (Adreno 610) = fraco: é o teto que protege
   * ele e qualquer celular parecido ou pior. Aparelho bom não é
   * punido: continua com a distância/resolução que escolheu.
   */
  private static classificarAparelho(gpu: string): 'fraco' | 'medio' | 'forte' {
    const g = gpu.toLowerCase();
    const mem = (navigator as { deviceMemory?: number }).deviceMemory ?? 0;
    const nucleos = navigator.hardwareConcurrency ?? 0;
    const adreno = g.match(/adreno[^0-9]*([0-9]{3})/);
    if (adreno) {
      const n = Number(adreno[1]);
      if (n >= 640) return 'forte'; // 640/650/660/7xx: topo de linha
      if (n >= 618) return 'medio'; // 618-630: intermediário bom
      return 'fraco'; // 610/612/616 e abaixo (Moto G9 e cia.)
    }
    const mali = g.match(/mali-g([0-9]{2})/);
    if (mali) {
      const n = Number(mali[1]);
      if (n >= 77) return 'forte';
      if (n >= 68) return 'medio';
      return 'fraco'; // G52/G57: celular de entrada
    }
    if (/powervr|sgx|vivante|videocore/.test(g)) return 'fraco';
    if (/apple gpu|apple a1[5-9]|apple m[0-9]/.test(g)) return 'forte';
    if (/apple/.test(g)) return 'medio';
    if (/nvidia|geforce|radeon|rx |arc|iris xe|uhd graphics 7/.test(g)) return 'forte';
    if (/intel|uhd|hd graphics/.test(g)) return 'medio';
    // GPU desconhecida (Android esconde o nome em alguns aparelhos):
    // memória e núcleos decidem, com cautela pra não punir aparelho bom.
    if (mem > 0 && mem <= 3) return 'fraco';
    if (mem >= 8 && nucleos >= 8) return 'forte';
    if (nucleos > 0 && nucleos <= 4) return 'fraco';
    return 'medio';
  }

  /** Teto de raio de chunks pelo aparelho (a escolha do jogador manda abaixo disso). */
  private tetoRaioAparelho(): number {
    if (BrasilWorldEngine.telaGrandePc()) return 7;
    return this.nivelAparelho === 'fraco' ? 3 : this.nivelAparelho === 'medio' ? 4 : 7;
  }

  private initRenderer() {
    this.isSoftwareGl = this.detectSoftwareGl();
    this.chunkRadius = this.isSoftwareGl ? 3 : BASE_CHUNK_RADIUS;
    // MSAA custa muito no Adreno do Moto G9 e quase não aparece numa tela
    // pequena com blocos quadrados: só no PC (mouse fino + tela larga).
    const ehAndroid = typeof navigator !== 'undefined' && /Android/i.test(navigator.userAgent);
    const ehPc =
      typeof window !== 'undefined' &&
      window.innerWidth > 900 &&
      (window.matchMedia?.('(pointer: fine)').matches ||
        window.innerHeight >= 500);
    this.renderer = new THREE.WebGLRenderer({
      // Emulador MSI (Android): MSAA no ANGLE pode dar tela preta
      // no mundo com HUD normal — sem antialias no Android.
      antialias: !this.isSoftwareGl && ehPc && !ehAndroid,
      powerPreference: ehAndroid ? 'default' : 'high-performance',
      stencil: false,
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    // Nao conferir erro de shader a cada programa: essa conferencia
    // sincroniza com a GPU e travava a entrada no mundo (tela
    // preta 18/12, getProgramInfoLog no topo do perfil).
    this.renderer.debug.checkShaderErrors = false;
    // Claro igual ao Minecraft (pedido do Gilberto: "agora ta muito
    // escuro"): o ACES escurecia e dessaturava tudo. O Neutral
    // (Khronos) mantem o brilho e a cor limpa do dia sem estourar a
    // saturacao que ele pediu para baixar antes. Custo: zero, e so
    // a curva de cor — a otimizacao (MSAA fora no celular, resolucao,
    // sombra espacada, nuvens mescladas) continua intacta.
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = 1.12 * (0.75 + this.brilhoJogo * 0.5);
    // Nitidez (pedido do Gilberto: "grafico ta desfocado"): o teto antigo
    // de 1.1x numa tela de DPR 2 renderizava a ~55% da tela e o navegador
    // esticava a imagem — areia e blocos de longe viravam borrao. O padrao
    // (medio) nasce em 1.3x: 1.6x ficou nitido mas travou no Moto G9
    // (Adreno 610), entao o padrao e o meio-termo fluido e legivel;
    // quem segura o FPS e a escala dinamica com piso alto (ver
    // aplicarQualidade/monitorarFps), nunca o borrao preso.
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.3));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap; // sombra suave da foto, mesmo custo
    // Otimização: o mapa de sombra não é redesenhado a cada frame (o sol se
    // move devagar); o loop pede atualização a cada 2 frames. Isso corta
    // quase metade do custo da sombra sem mudar o visual.
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.shadowMap.needsUpdate = true;
    this.renderer.setSize(
      this.container.clientWidth || window.innerWidth,
      this.container.clientHeight || window.innerHeight,
    );

    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    // Sem filtro CSS de saturação: ele forçava uma passada de tela cheia
    // a cada frame E sumia quando a qualidade automática baixava, aí a
    // cor estourava de volta. A saturação agora é baixa na fonte (luz,
    // exposição, céu e textura da grama/folha/água), igual em todo nível.
    this.renderer.domElement.style.filter = 'none';
    // Sem ponteiro no jogo: no emulador (teclado e mouse) o cursor ficava
    // aparecendo no meio da tela. Com pointer lock ele já sumia; sem ele
    // (emulador), o cursor do canvas também some agora. Os botões da
    // interface continuam com o cursor normal, porque são elementos DOM
    // por cima do canvas.
    this.renderer.domElement.style.cursor = 'none';
    this.container.appendChild(this.renderer.domElement);
  }

  private initScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x8fc8f5);
    this.scene.fog = new THREE.FogExp2(0xa8d8f8, 0.0026);

    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(72, w / h, 0.1, 440);
    this.scene.add(this.camera);

    // Sem ambiente de reflexo (RoomEnvironment): ele fazia todo material
    // amostrar luz de ambiente por pixel, pesando no Moto G9 e deixando a
    // cor mais saturada/brilhante. Visual fosco estilo Minecraft, só com
    // luz do céu + sol.

    this.hemiLight = new THREE.HemisphereLight(0xd6ecff, 0x6f9e57, 1.05); // rebote verde da grama
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff2d8, 1.9);
    this.sunLight.position.set(45, 70, 30);
    this.sunLight.castShadow = !this.isSoftwareGl;
    this.sunLight.shadow.mapSize.width = 768;
    this.sunLight.shadow.mapSize.height = 768;
    this.sunLight.shadow.camera.near = 5;
    this.sunLight.shadow.camera.far = 140;
    const d = 38;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.02;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    // Céu bonito: degradê + sol de dia, lua e estrelas de noite,
    // laranja/rosa no nascer e no pôr do sol (ver ceu.ts).
    this.ceu = new CeuBonito();
    this.scene.add(this.ceu.group);

    this.materials = createWorldMaterials(this.renderer);
    // Raio de sol na água: brilho/cintilação na superfície calma e na
    // cascata, luz dançando no fundo e feixes ao mergulhar (aguaSol.ts).
    aplicarBrilhoSolNaAgua(this.materials.waterMaterial, this.uniformesAguaSol, 'calma');
    aplicarBrilhoSolNaAgua(this.materials.waterFlowMaterial, this.uniformesAguaSol, 'escorrendo');
    aplicarCausticasNoFundo(this.materials.opaqueMaterial, this.uniformesAguaSol);
    this.raiosAgua = new RaiosSolDentroDaAgua();
    this.scene.add(this.raiosAgua.group);

    const boxEdges = new THREE.EdgesGeometry(new THREE.BoxGeometry(1.01, 1.01, 1.01));
    this.highlightBox = new THREE.LineSegments(
      boxEdges,
      new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 }),
    );
    this.highlightBox.visible = false;
    this.scene.add(this.highlightBox);

    this.crackTextures = createCrackTextures();
    this.crackMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.008, 1.008, 1.008),
      new THREE.MeshBasicMaterial({
        map: this.crackTextures[0],
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      }),
    );
    this.crackMesh.visible = false;
    this.scene.add(this.crackMesh);

    this.localCharRig = createCharacterModel(this.playerName, this.skin, false);
    this.localCharRig.group.visible = true;
    this.localCharRig.group.position.copy(this.pos);
    this.localCharRig.setHeldBlock(this.heldBlock);
    this.localCharRig.setOffhandItem(this.offhandItem);
    this.scene.add(this.localCharRig.group);

    this.fpHand = createFirstPersonHand(this.skin);
    this.fpHand.group.visible = false;
    this.fpHand.update(this.skin, this.heldBlock, this.offhandItem);
    this.camera.add(this.fpHand.group);

    this.offhandLight = new THREE.PointLight(0xffedd5, 0, 15, 1.5);
    this.scene.add(this.offhandLight);
    // Fluido 16/12: pool de 3 luzes (era 5). Toda luz pontual da cena
    // entra no shader de cada material, mesmo apagada — no Adreno 610
    // eram 6 luzes pagas em cada pixel da tela.
    // Otimizado-live 17/12: pool de 2 (total 3 com a da mao). As 2
    // tochas/lanternas mais perto acendem igual; a 3a quase nunca
    // aparecia e custava em todo pixel, nas 3 cameras.
    for (let i = 0; i < 2; i++) {
      const luz = new THREE.PointLight(0xffb45e, 0, 14, 1.6);
      luz.userData.base = 0;
      this.scene.add(luz);
      this.luzesMundo.push(luz);
    }

    if (!this.isSoftwareGl) {
      // Compilar TODOS os shaders de uma vez aqui travava a entrada
      // (tela preta 18/12). Assincrono: o mundo aparece e os
      // programas terminam de compilar sem congelar a tela; sem
      // suporte, o primeiro desenho compila so o que usa.
      const r = this.renderer as unknown as {
        compileAsync?: (scene: THREE.Scene, camera: THREE.Camera) => Promise<unknown>;
      };
      r.compileAsync?.(this.scene, this.camera).catch(() => { /* desenha igual */ });
    }
  }

  private initWeatherParticles() {
    this.rainPositions = new Float32Array(RAIN_COUNT * 6);
    for (let i = 0; i < RAIN_COUNT; i++) {
      const rx = (Math.random() - 0.5) * 34;
      const ry = Math.random() * 24;
      const rz = (Math.random() - 0.5) * 34;
      const base = i * 6;
      this.rainPositions[base] = rx;
      this.rainPositions[base + 1] = ry;
      this.rainPositions[base + 2] = rz;
      this.rainPositions[base + 3] = rx - 0.14;
      this.rainPositions[base + 4] = ry - 0.9;
      this.rainPositions[base + 5] = rz - 0.05;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.rainPositions, 3));
    const mat = new THREE.LineBasicMaterial({
      color: 0xcbd5e1,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });
    this.rainLines = new THREE.LineSegments(geo, mat);
    this.rainLines.frustumCulled = false;
    this.rainLines.visible = false;
    this.scene.add(this.rainLines);
  }

  private propsMundoInicializados = false;
  // TELA PRETA AO CRIAR MUNDO (18/12, navegador): montar TODOS os
  // props/NPCs/animais/aquaticos de uma vez no configureWorld era
  // uma tarefa unica de dezenas de segundos (medido 33,8 s sem
  // limitar CPU; no celular vira tela preta/congelada e o navegador
  // pode matar o contexto WebGL). Agora cada bicho/NPC nasce numa
  // fila fatiada por frame, DEPOIS que o mundo ja apareceu.
  private propsFila: Array<{ tarefa: () => void; x?: number; z?: number; prontoEm?: number }> = [];
  private propsGeracao = 0;

  // fps-caca 21/12: prop/bicho so nasce PERTO do jogador (<=80 m).
  // Antes os ~230 animais/aquaticos/NPCs do mapa inteiro nasciam na
  // entrada, e achar o chao de cada um GERAVA o chunk dele na hora
  // (getBlockAt -> ensureChunkData sincrono): picos de 50-380 ms por
  // bicho no perfil, frame congelado atras de frame. Longe, a tarefa
  // espera na fila (custo zero) e nasce quando ele chega perto.
  private enfileirarProp(tarefa: () => void, x?: number, z?: number, atrasoMs = 0) {
    const geracao = this.propsGeracao;
    this.propsFila.push({
      tarefa: () => { if (geracao === this.propsGeracao) tarefa(); },
      x, z,
      prontoEm: atrasoMs ? performance.now() + atrasoMs : undefined,
    });
  }

  /** Chunk ja gerado? (sem gerar: so consulta o cache) */
  private chunkGeradoEm(x: number, z: number): boolean {
    return this.chunkData.has(this.chunkKey(Math.floor(x / CHUNK_SIZE), Math.floor(z / CHUNK_SIZE)));
  }

  /** Avanca a fila de props dentro do orcamento do frame. */
  private processarPropsFila(orcamentoMs: number) {
    if (!this.propsFila.length) return;
    const limite = performance.now() + orcamentoMs;
    const agora = performance.now();
    // No fraco, no maximo 1 nascimento por frame: montar rig +
    // achar chao ja e o pico; dois no mesmo frame dobra o engasgo.
    const maxTarefas = this.nivelAparelho === 'fraco' ? 1 : 4;
    let feitas = 0;
    while (feitas < maxTarefas && performance.now() < limite) {
      const idx = this.propsFila.findIndex((it) => {
        if (it.prontoEm && agora < it.prontoEm) return false;
        if (it.x === undefined || it.z === undefined) return true;
        const dx = it.x - this.pos.x;
        const dz = it.z - this.pos.z;
        return dx * dx + dz * dz <= 80 * 80;
      });
      if (idx < 0) return;
      const [item] = this.propsFila.splice(idx, 1);
      try { item.tarefa(); } catch { /* prop que falhou nao derruba o mundo */ }
      feitas++;
    }
  }

  /** Props/veiculos do mundo so na primeira entrada (nunca no lobby). */
  private garantirPropsMundo() {
    if (this.propsMundoInicializados) return;
    this.propsMundoInicializados = true;
    this.initWorldProps();
    this.enfileirarProp(() => this.seedOfflineVehicles());
  }

  private initWorldProps() {
    // 5 Biome Trophies
    for (const tr of BIOME_TROPHIES) this.enfileirarProp(() => {
      const rig = createTrophyModel(tr.color);
      const gy = this.findSpawnGroundY(tr.x, tr.z);
      rig.group.position.set(tr.x, gy, tr.z);
      this.scene.add(rig.group);
      this.trophyMeshes.set(tr.id, rig);
    }, tr.x, tr.z);

    // Campinho Soccer Ball + bandeira + camas: modelos baratos,
    // criados ja (updateWorldProps usa bola/bandeira todo frame);
    // a altura exata da bola corrige na fila, sem gerar chunk aqui.
    this.soccerBall = createSoccerBallModel();
    this.ballPos.y = getTerrainHeight(this.ballPos.x, this.ballPos.z) + 1.36;
    this.soccerBall.position.copy(this.ballPos);
    this.scene.add(this.soccerBall);
    this.enfileirarProp(() => {
      this.ballPos.y = this.findSpawnGroundY(this.ballPos.x, this.ballPos.z) + 0.36;
      this.soccerBall.position.copy(this.ballPos);
    });

    // Waving Brazil Flag on Praça edge
    this.flagModel = createBrazilFlagModel();
    this.flagModel.group.position.set(3, BASE_GROUND_Y + 1, -3);
    this.scene.add(this.flagModel.group);

    // Camas 3D do Gilberto, uma em cada casa da vila (cores diferentes).
    this.posicionarCamasDasCasas();

    // 6 Circling 3D Toucans across Amazônia, Vila, Praia & Ilha do Farol
    const spots = [
      { cx: 0, cz: -40, r: 14, y: 31, spd: 0.55 },
      { cx: -10, cz: -75, r: 15, y: 33, spd: -0.62 },
      { cx: 12, cz: -8, r: 16, y: 32, spd: 0.45 },
      { cx: 44, cz: 4, r: 13, y: 30, spd: 0.5 },
      { cx: 128, cz: 4, r: 14, y: 33, spd: 0.52 },
      { cx: -112, cz: 14, r: 15, y: 32, spd: -0.48 },
    ];
    spots.forEach((s, idx) => this.enfileirarProp(() => {
      const rig = createToucanModel();
      this.scene.add(rig.group);
      this.toucans.push({
        rig,
        cx: s.cx,
        cz: s.cz,
        radius: s.r,
        speed: s.spd,
        y: s.y,
        angle: idx * 1.6,
      });
    }, s.cx, s.cz));

    // NPCs brasileiros articulados em todos os biomas, SEM nome
    // flutuando na cabeca (pedido do Gilberto: fica mais limpo e
    // legal). O nome/profissao continua aparecendo dentro da caixa
    // de conversa ao falar com eles, e jogador de verdade online
    // continua com o nome na cabeca (upsertRemotePlayer).
    for (const profile of BRAZILIAN_NPCS) this.enfileirarProp(() => {
      // Excecao pedida pelo Gilberto (16/12): o Neymar do campinho
      // tem o nome visivel na cabeca. Os outros NPCs continuam sem.
      const rig = createCharacterModel(profile.name, profile.skin, profile.id === 'npc-pelezinho');
      rig.setHeldBlock(0);
      const gy = this.findSpawnGroundY(profile.homeX, profile.homeZ);
      rig.group.position.set(profile.homeX, gy, profile.homeZ);
      this.scene.add(rig.group);
      this.npcs.push({
        profile,
        rig,
        x: profile.homeX,
        y: gy,
        z: profile.homeZ,
        homeY: gy,
        yaw: 0,
        targetX: profile.homeX,
        targetZ: profile.homeZ,
        waitTimer: 1.5 + Math.random() * 2.5,
        dialogueIdx: 0,
      });
    }, profile.homeX, profile.homeZ);

    // Guardioes Caipiras guardando os aldeoes: um na Vila, um na Capital.
    this.enfileirarProp(() => this.criarGuardiaoCaipira(2, -2), 2, -2);
    this.enfileirarProp(() => this.criarGuardiaoCaipira(0, -152), 0, -152);

    // 7 Wandering 3D Capybaras
    CAPYBARA_SPAWNS.forEach((cap, idx) => this.enfileirarProp(() => {
      const rig = createCapybaraModel();
      const chao = this.chaoAnimalPerto(cap.x, cap.z);
      const sx = chao ? chao.x : cap.x;
      const sz = chao ? chao.z : cap.z;
      const gy = chao ? chao.y : this.findSpawnGroundY(cap.x, cap.z);
      rig.group.position.set(sx, gy, sz);
      this.scene.add(rig.group);
      this.capybaras.push({
        rig,
        x: sx,
        y: gy,
        z: sz,
        homeX: sx,
        homeY: gy,
        homeZ: sz,
        yaw: 0,
        angle: idx * 1.7,
        dir: 1,
        susto: 0,
        mortoTimer: 0,
      });
    }, cap.x, cap.z));

    // Jacarés do Pântano
    JACARE_SPAWNS.forEach((jac, idx) => this.enfileirarProp(() => {
      const rig = createJacareModel();
      const gy = this.findSpawnGroundY(jac.x, jac.z);
      rig.group.position.set(jac.x, gy, jac.z);
      this.scene.add(rig.group);
      this.jacares.push({
        rig,
        x: jac.x,
        y: gy,
        z: jac.z,
        homeX: jac.x,
        homeY: gy,
        homeZ: jac.z,
        yaw: 0,
        angle: idx * 1.7,
        dir: 1,
        ataqueCd: 0,
      });
    }, jac.x, jac.z));

    // Animais do mundo: porco, macaco, galinha, cavalo, ovelha, vaca,
    // burro, cachorro, gato, pato, cabra e onça (ver animais.ts).
    ANIMAL_SPAWNS.forEach((spawn, idx) => this.enfileirarProp(() => {
      // Chunk ainda nao gerado: espera ele chegar pela fila fatiada
      // em vez de gerar sincrono aqui (era o pico de frame).
      if (!this.chunkGeradoEm(spawn.x, spawn.z)) {
        this.enfileirarProp(() => {
          if (!this.chunkGeradoEm(spawn.x, spawn.z)) {
            this.enfileirarProp(() => this.nascerAnimalFixo(spawn, idx), spawn.x, spawn.z, 2500);
            return;
          }
          this.nascerAnimalFixo(spawn, idx);
        }, spawn.x, spawn.z, 2500);
        return;
      }
      this.nascerAnimalFixo(spawn, idx);
    }, spawn.x, spawn.z));
    this.initAquaticosFixos();
  }

  private nascerAnimalFixo(spawn: (typeof ANIMAL_SPAWNS)[number], idx: number) {
    {
      // Ovelha nasce com a cor da lã sorteada: branca, preta, marrom,
      // cinza ou rosa — e a dourada rara, que pode ou não aparecer (2%).
      const corLa = spawn.kind === 'ovelha' ? sortearCorLaOvelha() : null;
      const rig = createAnimalModel(
        spawn.kind,
        corLa ? { woolColor: corLa.hex, woolRare: corLa.nome === 'dourada rara' } : undefined,
      );
      const chao = this.chaoAnimalPerto(spawn.x, spawn.z);
      const sx = chao ? chao.x : spawn.x;
      const sz = chao ? chao.z : spawn.z;
      const gy = chao ? chao.y : this.findSpawnGroundY(spawn.x, spawn.z);
      rig.group.position.set(sx, gy, sz);
      this.scene.add(rig.group);
      this.animals.push({
        id: spawn.id,
        kind: spawn.kind,
        rig,
        x: sx,
        y: gy,
        z: sz,
        homeX: sx,
        homeY: gy,
        homeZ: sz,
        yaw: 0,
        angle: idx * 1.7,
        dir: 1,
        hp: ANIMAL_HP[spawn.kind],
        corLaNome: corLa ? corLa.nome : null,
        morto: false,
        respawnTimer: 0,
        fleeTimer: 0,
        fleeX: 0,
        fleeZ: 0,
        eggTimer: 45 + Math.random() * 75,
        hitFlashUntil: 0,
        domado: false,
        sentado: false,
        selado: false,
        comColeira: false,
        bauCostas: false,
        domaPontos: 0,
        ataqueCd: 0,
        selaMesh: null,
        coleiraMesh: null,
        ambiente: false,
        estado: 'passeio',
        estadoTimer: Math.random() * 4,
        alturaExtra: 0,
      });
      // Domado/sela/coleira salvos entram no init (worldId só é
      // conhecido lá) — ver aplicarPetsSalvos.
    }
  }

  private initAquaticosFixos() {

    // Animais aquáticos: peixe, tartaruga, golfinho, tubarão, baleia, polvo,
    // arraia, caranguejo, camarão, peixe-boi, piranha, dourado, tucunaré,
    // cavalo-marinho e lula (ver animaisAquaticos.ts). Só entram na água:
    // findWaterSpot procura água de verdade perto do ponto; se não achar,
    // o bicho nem nasce (nunca aparece peixe na terra).
    AQUATIC_SPAWNS.forEach((spawn, idx) => this.enfileirarProp(() => {
      const spot = this.findWaterSpot(spawn.x, spawn.z);
      if (!spot) {
        // Sem chunk gerado nao da pra saber se tem agua: tenta de
        // novo quando ele chegar, sem gerar sincrono.
        if (!this.chunkGeradoEm(spawn.x, spawn.z)) {
          this.enfileirarProp(() => this.tentarAquaticoFixo(spawn, idx), spawn.x, spawn.z, 3000);
        }
        return;
      }
      const behavior = AQUATIC_BEHAVIOR[spawn.kind];
      const rig = createAquaticModel(spawn.kind);
      const homeY = behavior.floorWalker
        ? spot.floorY + 0.3
        : Math.max(spot.floorY + 0.5, Math.min(WATER_LEVEL - behavior.depth, WATER_LEVEL - 0.6));
      const y = Math.max(spot.floorY + 0.4, Math.min(homeY, WATER_LEVEL - 0.6));
      rig.group.position.set(spot.x, y, spot.z);
      this.scene.add(rig.group);
      this.aquatics.push({
        kind: spawn.kind,
        rig,
        x: spot.x,
        y,
        z: spot.z,
        homeX: spot.x,
        homeY: y,
        homeZ: spot.z,
        floorY: spot.floorY,
        yaw: 0,
        angle: idx * 1.7,
        dir: 1,
        phase: idx * 0.9,
        ambiente: false,
        mordidaCd: 0,
        susto: 0,
      });
    }, spawn.x, spawn.z));
  }

  private tentarAquaticoFixo(spawn: (typeof AQUATIC_SPAWNS)[number], idx: number) {
    // Reagenda pela mesma porta: se ainda nao tem chunk, espera mais.
    AQUATIC_SPAWNS.forEach((sp, i) => {
      if (sp === spawn && i === idx) {
        this.enfileirarProp(() => {
          const spot = this.findWaterSpot(spawn.x, spawn.z);
          if (!spot) {
            if (!this.chunkGeradoEm(spawn.x, spawn.z)) {
              this.enfileirarProp(() => this.tentarAquaticoFixo(spawn, idx), spawn.x, spawn.z, 3000);
            }
            return;
          }
          const behavior = AQUATIC_BEHAVIOR[spawn.kind];
          const rig = createAquaticModel(spawn.kind);
          const homeY = behavior.floorWalker
            ? spot.floorY + 0.3
            : Math.max(spot.floorY + 0.5, Math.min(WATER_LEVEL - behavior.depth, WATER_LEVEL - 0.6));
          const y = Math.max(spot.floorY + 0.4, Math.min(homeY, WATER_LEVEL - 0.6));
          rig.group.position.set(spot.x, y, spot.z);
          this.scene.add(rig.group);
          this.aquatics.push({
            kind: spawn.kind, rig, x: spot.x, y, z: spot.z,
            homeX: spot.x, homeY: y, homeZ: spot.z, floorY: spot.floorY,
            yaw: 0, angle: idx * 1.7, dir: 1, phase: idx * 0.9,
            ambiente: false, mordidaCd: 0, susto: 0,
          });
        }, spawn.x, spawn.z);
      }
    });
  }

  private initShipwrecks() {
    for (const sw of this.shipwrecks) {
      this.scene.remove(sw.rig.group); descartarGrupo(sw.rig.group);
    }
    this.shipwrecks = [];

    let seedNum = 0;
    for (let i = 0; i < this.worldSeed.length; i++) {
      seedNum = (seedNum * 31 + this.worldSeed.charCodeAt(i)) >>> 0;
    }

    let lootedIds: string[] = [];
    if (this.playMode === 'offline') {
      try {
        const raw = localStorage.getItem(`brasilcraft_chests_${this.worldId}`);
        if (raw) lootedIds = JSON.parse(raw) as string[];
      } catch {
        // Ignore storage error
      }
    }

    // Strictly rare minerals & gold coins/ingots ONLY
    const rarePool = [
      ITEM_IDS.GOLD_COIN,
      ITEM_IDS.GOLD_INGOT,
      ITEM_IDS.DIAMOND,
      ITEM_IDS.EMERALD,
      ITEM_IDS.IRON_INGOT,
    ];

    const spots = [
      { id: 'sw-1', name: 'Caravela Naufragada do Sul', x: 92, z: -18 },
      { id: 'sw-2', name: 'Galeão dos Corais', x: 112, z: 24 },
      { id: 'sw-3', name: 'Navio Pirata da Baía', x: 148, z: -14 },
      { id: 'sw-4', name: 'Fragata do Farol', x: 158, z: 28 },
      { id: 'sw-5', name: 'Casco do Recife Fundo', x: 98, z: 46 },
    ];

    spots.forEach((s, idx) => this.enfileirarProp(() => {
      const h = (seedNum + idx * 7919) >>> 0;
      const sx = s.x + ((h % 9) - 4);
      const sz = s.z + (((h >> 4) % 9) - 4);
      const rig = createShipwreckModel();
      const bedY = Math.min(WATER_LEVEL - 4.2, this.getSurfaceY(sx, sz) - 0.6);
      rig.group.position.set(sx, bedY, sz);
      rig.group.rotation.y = ((h % 628) / 100);

      const loot: ShipwreckChestLoot[] = [
        // Disco colecionavel da vitrola: premio de explorar o navio.
        { itemId: ITEM_IDS.DISCO_BOSSA_PRAIA, count: 1 },
        { itemId: ITEM_IDS.GOLD_COIN, count: 4 + (h % 6) },
        { itemId: rarePool[(h + 1) % rarePool.length], count: 2 + (h % 3) },
        { itemId: rarePool[(h + 3) % rarePool.length], count: 1 + ((h >> 2) % 2) },
      ];
      const looted = lootedIds.includes(s.id);
      if (looted) rig.markLooted();
      this.scene.add(rig.group);
      this.shipwrecks.push({
        info: { id: s.id, name: s.name, x: sx, y: bedY + 1.4, z: sz, loot, looted },
        rig,
      });
    }, s.x, s.z));
  }

  private initEvents() {
    window.addEventListener('resize', this.onResize);
    window.addEventListener('orientationchange', this.onResize);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('gamepadconnected', this.onGamepadChange);
    window.addEventListener('gamepaddisconnected', this.onGamepadChange);
    document.addEventListener('pointerlockchange', this.onPointerLockChange);
    document.addEventListener('pointerlockerror', this.onPointerLockError);
    window.addEventListener('pointermove', this.onPointerMoveDetect);
    // Detector: dedo em QUALQUER lugar (canvas, HUD, menu, hotbar)
    // e toque de verdade - antes so o canvas e o analogico contavam,
    // e tocar num botao do HUD nao trazia o modo toque de volta.
    window.addEventListener('touchstart', this.onJanelaTouchStart, { passive: true, capture: true });
    window.addEventListener('touchend', this.onJanelaTouchEnd, { passive: true, capture: true });
    window.addEventListener('touchcancel', this.onJanelaTouchEnd, { passive: true, capture: true });
    // Mouse Bluetooth/USB ligando ou desligando muda o ponteiro
    // principal (coarse<->fine): reconhece sozinho, igual Minecraft.
    try {
      const mq = window.matchMedia('(pointer: fine)');
      mq.addEventListener?.('change', this.onPonteiroPrincipalMudou);
      this.mqPonteiroFino = mq;
    } catch { /* aparelho sem matchMedia: vale o ultimo uso */ }
    window.addEventListener('mousemove', this.onMouseMove);
    window.addEventListener('mousedown', this.onWindowMouseDownDetect);
    window.addEventListener('blur', this.onWindowBlur);
    window.addEventListener('focus', this.onWindowFocusVoltou);
    document.addEventListener('visibilitychange', this.onVisibilityVoltou);
    window.addEventListener('wheel', this.onMouseWheel, { passive: false });
    window.addEventListener('mouseup', this.onMouseUp);
    this.renderer.domElement.addEventListener('mousedown', this.onMouseDown);
    this.renderer.domElement.addEventListener('touchstart', this.onCanvasTouchStart, { passive: false });
    this.renderer.domElement.addEventListener('touchmove', this.onCanvasTouchMove, { passive: false });
    this.renderer.domElement.addEventListener('touchend', this.onCanvasTouchEnd);
    this.renderer.domElement.addEventListener('touchcancel', this.onCanvasTouchEnd);
    this.renderer.domElement.addEventListener('contextmenu', this.onContextMenu);
    this.renderer.domElement.addEventListener('webglcontextlost', this.onContextLost);
    this.renderer.domElement.addEventListener('webglcontextrestored', this.onContextRestored);
    this.syncGamepadInfo();
  }

  /** Tecla normalizada: teclado Bluetooth no Android/WebView muitas vezes
   *  manda e.code vazio ou 'Unidentified' — aí vale o e.key (w/a/s/d...)
   *  ou o keyCode antigo. Sem isso o WASD simplesmente não andava. */
  private codigoTecla(e: KeyboardEvent): string {
    if (e.code && e.code !== 'Unidentified') return e.code;
    const k = (e.key || '').toLowerCase();
    if (/^[a-z]$/.test(k)) return `Key${k.toUpperCase()}`;
    if (/^[0-9]$/.test(k)) return `Digit${k}`;
    const porKey: Record<string, string> = {
      ' ': 'Space', spacebar: 'Space', shift: 'ShiftLeft', control: 'ControlLeft',
      alt: 'AltLeft', escape: 'Escape', esc: 'Escape', tab: 'Tab', enter: 'Enter',
      arrowup: 'ArrowUp', arrowdown: 'ArrowDown', arrowleft: 'ArrowLeft', arrowright: 'ArrowRight',
    };
    if (porKey[k]) return porKey[k];
    const kc = (e as KeyboardEvent & { keyCode?: number }).keyCode || 0;
    if (kc >= 65 && kc <= 90) return `Key${String.fromCharCode(kc)}`;
    if (kc >= 48 && kc <= 57) return `Digit${kc - 48}`;
    const porKc: Record<number, string> = { 32: 'Space', 16: 'ShiftLeft', 17: 'ControlLeft', 18: 'AltLeft', 27: 'Escape', 9: 'Tab', 13: 'Enter', 37: 'ArrowLeft', 38: 'ArrowUp', 39: 'ArrowRight', 40: 'ArrowDown' };
    return porKc[kc] || e.code || '';
  }

  /** Delta do mouse que funciona em todo aparelho: movementX quando vem,
   *  senão a diferença do clientX/Y (mouse Bluetooth no Android). */
  private deltaMouse(e: MouseEvent): { dx: number; dy: number } {
    let dx = e.movementX || 0;
    let dy = e.movementY || 0;
    if (!dx && !dy && this.ultimoMouseClient.x >= 0 && typeof e.clientX === 'number') {
      dx = e.clientX - this.ultimoMouseClient.x;
      dy = e.clientY - this.ultimoMouseClient.y;
    }
    if (typeof e.clientX === 'number') this.ultimoMouseClient = { x: e.clientX, y: e.clientY };
    return {
      dx: THREE.MathUtils.clamp(dx, -300, 300),
      dy: THREE.MathUtils.clamp(dy, -300, 300),
    };
  }

  /** Dedo na tela em qualquer lugar: fonte ativa vira toque na hora
   *  (HUD de toque volta, captura do mouse solta sem prender). */
  private onJanelaTouchStart = (e: TouchEvent) => {
    // Emulador de PC (MSI 5): o clique do mouse chega como "toque" do
    // Android emulado. Esse toque NAO marca lastTouchAt/toquesAtivos
    // (era isso que fazia o mousedown seguinte ser descartado como
    // emulado e quebrar/atacar nao funcionarem no PC), nao traz o
    // HUD de toque de volta nem derruba a captura. No celular nada
    // muda: dedo de verdade continua marcando tudo.
    if (this.ehPcEmulador()) return;
    this.toquesAtivos = Math.max(this.toquesAtivos, e.touches.length);
    this.isTouch = true;
    this.lastTouchAt = performance.now();
    this.setInputSource('toque');
  };

  private onJanelaTouchEnd = (e: TouchEvent) => {
    if (this.ehPcEmulador()) { this.toquesAtivos = 0; return; }
    this.toquesAtivos = e.touches.length;
    this.lastTouchAt = performance.now();
    if (e.touches.length === 0) this.ultimoToqueSaiuEm = performance.now();
  };

  /** Ponteiro principal mudou (mouse Bluetooth ligou/desligou,
   *  emulador): fine = mouse presente vira a fonte; coarse = voltou
   *  pro dedo. So troca com sinal claro, sem brigar com o ultimo uso
   *  quando os dois existem (any-pointer nao dispara aqui). */
  private onPonteiroPrincipalMudou = (e: MediaQueryListEvent) => {
    if (e.matches) {
      this.mouseDetectado = true;
      this.setInputSource('mouse');
      this.fixarMouseAutomatico();
    } else {
      this.setInputSource('toque');
    }
    this.atualizarCursorMouse(true);
  };

  /** Clique do mouse em área livre da tela (fora de botão/campo) também
   *  detecta o mouse e prende a visão — antes só o clique direto no
   *  canvas prendia, e o HUD por cima engolia o clique. */
  private onWindowMouseDownDetect = (e: MouseEvent) => {
    if (this.mouseEmuladoDoToque()) return;
    this.mouseDetectado = true;
    this.setInputSource('mouse');
    this.ultimoMouseClient = { x: e.clientX, y: e.clientY };
    const alvo = e.target as HTMLElement | null;
    const emBotao = Boolean(alvo && alvo !== this.renderer.domElement &&
      alvo.closest('button, input, select, textarea, a, [role="button"]'));
    // QUEBRAR DE VEZ: clique em area livre do mundo vale na JANELA,
    // nao so no canvas - camada do HUD por cima engolia o mousedown
    // e o bloco nunca quebrava. Em cima de botao continua botao.
    if (!emBotao && this.podeAgirNoMundo() && (e.button === 0 || e.button === 2)) {
      this.handleMouseButtonDown(e.button, e.clientX, e.clientY, false);
      return;
    }
    if (!this.deveCapturarMouse() || this.mousePreso || emBotao) return;
    this.requestPointerLock(true);
  };

  /** Janela recuperou o foco (permissão do Android, mapa, troca de
   *  app): refixa o mouse e some o cursor de novo, sem clicar. */
  private onWindowFocusVoltou = () => {
    if (!this.enteredWorld || this.menuOpen || this.chatFocused || this.morto) return;
    if (this.fonteEhMouseTeclado() && (this.mouseDetectado || this.ponteAndroid())) this.refixarMouseAoVoltar();
  };

  private onVisibilityVoltou = () => {
    if (document.visibilityState === 'visible') this.onWindowFocusVoltou();
    else this.limparEntradasPresas();
  };

  private onWindowBlur = () => {
    // Tecla/mouse/botao soltos fora da janela nao ficam "presos"
    // andando/pulando sozinhos.
    this.limparEntradasPresas();
    this.rightMouseDown = false;
    this.isDraggingLook = false;
    this.atualizarCursorMouse();
  };

  private onCanvasTouchStart = (e: TouchEvent) => {
    soundEngine.unlockAudio();
    // PC/emulador: este "toque" e o clique do mouse. Nao troca a
    // fonte pra toque (isso pausava a captura e matava o mouse) -
    // so mantem o segurar-pra-quebrar abaixo como reserva, caso o
    // emulador mande o clique so como toque, sem mousedown.
    if (!this.ehPcEmulador()) {
      this.isTouch = true;
      this.lastTouchAt = performance.now();
      this.setInputSource('toque');
    }
    if (this.menuOpen || this.chatFocused) return;
    if (this.lookTouchId === null && e.changedTouches.length > 0) {
      const t = e.changedTouches[0];
      this.lookTouchId = t.identifier;
      this.lookTouchLast = { x: t.clientX, y: t.clientY };
      this.touchTapStart = { x: t.clientX, y: t.clientY, at: performance.now() };
      // Dedo parado na tela por um instante = segurar pra quebrar o
      // bloco da mira (cama/baú/tocha inclusive). Arrastar antes
      // disso cancela e vira só girar a câmera, como sempre.
      const idToque = t.identifier;
      if (this.toqueQuebrarTimer) clearTimeout(this.toqueQuebrarTimer);
      this.toqueQuebrarTimer = setTimeout(() => {
        this.toqueQuebrarTimer = null;
        if (this.lookTouchId !== idToque || this.menuOpen || this.chatFocused || this.activeVehicleId) return;
        if (this.modoSelecao !== 'nenhum') return;
        this.toqueQuebrando = true;
        this.tryAttackMob();
      }, 380);
    }
  };

  private onCanvasTouchMove = (e: TouchEvent) => {
    // PC/emulador: quem gira a visao e o mouse; o toque emulado
    // girando junto dobrava o giro.
    if (this.ehPcEmulador()) return;
    if (this.menuOpen || this.chatFocused || this.lookTouchId === null) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      if (t.identifier === this.lookTouchId) {
        e.preventDefault();
        // Arrastou antes de virar "segurar pra quebrar": cancela a
        // quebra e o toque fica só girando a câmera.
        if (!this.toqueQuebrando && this.toqueQuebrarTimer &&
            Math.hypot(t.clientX - this.touchTapStart.x, t.clientY - this.touchTapStart.y) > 14) {
          clearTimeout(this.toqueQuebrarTimer);
          this.toqueQuebrarTimer = null;
        }
        const dx = t.clientX - this.lookTouchLast.x;
        const dy = t.clientY - this.lookTouchLast.y;
        this.lookTouchLast = { x: t.clientX, y: t.clientY };
        const sens = 0.0052;
        this.yaw -= dx * sens;
        this.pitch = THREE.MathUtils.clamp(
          this.pitch - dy * sens,
          -Math.PI / 2 + 0.05,
          Math.PI / 2 - 0.05,
        );
        break;
      }
    }
  };

  private onCanvasTouchEnd = (e: TouchEvent) => {
    if (this.lookTouchId === null) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === this.lookTouchId) {
        const t = e.changedTouches[i];
        // Toque rápido e sem arrastar = clique no mundo: no modo mover
        // seleciona a casa/cama; no jogo normal, tocar na cama marca
        // o spawn nela automaticamente.
        const foiToque =
          performance.now() - this.touchTapStart.at < 350 &&
          Math.hypot(t.clientX - this.touchTapStart.x, t.clientY - this.touchTapStart.y) < 14;
        this.lookTouchId = null;
        if (this.toqueQuebrarTimer) {
          clearTimeout(this.toqueQuebrarTimer);
          this.toqueQuebrarTimer = null;
        }
        if (this.toqueQuebrando) {
          // Estava quebrando segurando o dedo: soltar para de quebrar
          // e NÃO abre/dorme no bloco (usar continua no toque rápido).
          // No PC, se o mouse ainda esta segurando, a rachadura fica.
          this.toqueQuebrando = false;
          if (!this.miningHeld) {
            this.mineProgress = 0;
            this.miningTargetKey = '';
            this.crackMesh.visible = false;
          }
          break;
        }
        // PC/emulador: o clique do mouse ja interage no mouseup;
        // o toque emulado interagindo junto duplicava a acao.
        if (foiToque && !this.ehPcEmulador() && !this.menuOpen && !this.chatFocused && !this.activeVehicleId) {
          if (this.modoSelecao === 'nenhum') {
            // Vale o primeiro alvo do toque (cama/baú/fornalha/...).
            this.interagirNaTela(t.clientX, t.clientY);
          } else {
            const alvo = this.pickCasaOuCama(t.clientX, t.clientY);
            this.callbacks.onPickCasaOuCama?.(alvo);
          }
        }
        break;
      }
    }
  };

  private onGamepadChange = (e: GamepadEvent) => {
    const antes = this.gamepadConnected;
    this.syncGamepadInfo();
    if (e.type === 'gamepadconnected' && this.gamepadConnected) {
      this.setInputSource('controle');
      this.callbacks.onPlayerStatusMsg?.(
        `🎮 Controle conectado: ${this.gamepadName || 'Bluetooth'} — já pode jogar nele!`,
      );
      this.avisouControle = true;
    } else if (e.type === 'gamepaddisconnected' && antes && !this.gamepadConnected) {
      this.avisouControle = false;
      this.callbacks.onPlayerStatusMsg?.('🎮 Controle desconectado — toque, mouse e teclado continuam valendo.');
      if (this.inputSource === 'controle') {
        this.setInputSource(this.fonteAntesControle ??
          (this.mouseDetectado ? 'mouse' : this.tecladoDetectado ? 'teclado' : 'toque'));
      }
    }
    this.pushHudSnapshot(true);
  };

  /** Troca a fonte de entrada ativa (último aparelho usado) e avisa o HUD. */
  /** Liga/desliga o modo Manual de toque (Configurações > Controles).
   *  Ligado: só o dedo manda — mouse/teclado/controle não escondem o
   *  HUD nem capturam o cursor. Desligado: volta o detector automático
   *  (mobilador com fio e controle Bluetooth trocam sozinhos). */
  public setModoManualToque(ligado: boolean) {
    this.modoManualToque = ligado;
    if (ligado) {
      // Escolha explicita nas Configuracoes vale ate o mouse mexer de
      // novo: zera o sinal antigo pra nao recapturar na mesma hora.
      this.mouseDetectado = false;
      this.tecladoDetectado = false;
      this.isTouch = true;
      this.setInputSource('toque');
      this.exitPointerLock(true);
    }
  }

  private setInputSource(src: 'toque' | 'mouse' | 'teclado' | 'controle') {
    // CURSOR-FIXO: mouse/teclado de verdade detectado manda mesmo com
    // Manual salvo (era o cursor solto aparecendo no jogo). Sem sinal
    // real, Manual continua so toque.
    if (this.modoManualToque && src !== 'toque' &&
        !this.mouseDetectado && !this.tecladoDetectado) return;
    const anterior = this.inputSource;
    // A fonte nova entra ANTES de pausar/despausar: antes o
    // pausarCapturaParaToque(false) chamava fixarMouseAutomatico com
    // a fonte ainda 'toque', ele re-pausava e retornava, e depois a
    // fonte virava 'mouse' com a captura pausada pra sempre - o
    // deadlock do cursor aparecendo depois do inventario.
    this.inputSource = src;
    if (src === 'toque' || src === 'controle') {
      this.pausarCapturaParaToque(true);
    } else {
      this.pausarCapturaParaToque(false);
    }
    if (src !== 'toque') this.isTouch = false;
    if (src !== 'controle' && anterior !== 'controle') {
      this.fonteAntesControle = src;
    }
    if (src === 'toque' || src === 'controle') {
      if (!this.deveCapturarMouse() || !this.temMouseOuTeclado()) {
        if (this.mouseFixoDesejado || this.mousePreso || this.nativeMouseWanted || this.nativeMouseCaptured) {
          this.exitPointerLock();
        } else {
          this.mouseFreeActive = false;
        }
      }
      this.atualizarCursorMouse(true);
    }
    if (anterior !== src) this.pushHudSnapshot(true);
  }

  /** Gira a visao com o delta do mouse UMA vez por movimento real:
   *  pointermove e mousemove chegam os dois pro mesmo movimento e
   *  girar nos dois duplicava; girar so no pointermove deixava
   *  WebView sem pointermove com a visao travada no mouse livre. */
  private girarVisaoMouse(e: MouseEvent): boolean {
    const assinatura = `${e.timeStamp}|${e.clientX}|${e.clientY}|${e.movementX || 0}|${e.movementY || 0}`;
    if (assinatura === this.ultimoGiroMouseAssinatura) return false;
    this.ultimoGiroMouseAssinatura = assinatura;
    const { dx, dy } = this.deltaMouse(e);
    if (!dx && !dy) return false;
    const sens = this.sensMouse();
    this.yaw -= dx * sens;
    this.pitch = THREE.MathUtils.clamp(this.pitch - dy * sens, -Math.PI / 2 + 0.05, Math.PI / 2 - 0.05);
    return true;
  }

  /** Mouse de verdade se mexendo (não é toque emulado): detecta e, sem
   *  pointer lock no aparelho, vira a visão só de mover — sem segurar. */
  private onPointerMoveDetect = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    // Soltar o pointer lock (toque assumiu) faz o Chrome gerar um
    // pointermove de mouse sozinho, e no lock ele manda movimento
    // zero com clientX congelado: nenhum dos dois e o jogador
    // mexendo o mouse. So conta movimento de verdade, fora da
    // janela de emulacao do toque (400 ms apos o dedo sair).
    if (this.mouseEmuladoDoToque()) return;
    if (!e.movementX && !e.movementY && !e.buttons &&
        (this.pointerLocked ||
          (this.ultimoMouseClient.x === e.clientX && this.ultimoMouseClient.y === e.clientY))) return;
    this.mouseWebEventos++;
    this.ultimoSinalMouseEm = performance.now();
    this.mouseDetectado = true;
    this.setInputSource('mouse');
    // Com ponte Android E delta nativo provado, quem gira é o nativo
    // (hover interceptado + captura) — girar também pelo web duplicava.
    // Sem delta nativo provado, o web gira (reserva): mouse que o
    // Android nao classifica nao deixa o mobilador sem virar a visao.
    if (this.ponteAndroid() && this.deltaNativoVisto) {
      if ((!this.mouseFixoDesejado || this.capturaPausadaToque) && this.deveCapturarMouse()) {
        this.fixarMouseAutomatico();
      }
      return;
    }
    if (!this.deveCapturarMouse() || this.pointerLocked) return;
    // Primeiro movimento ja fixa sozinho (pointer lock no PC/
    // emulador), sem precisar clicar — igual ao Minecraft. Enquanto
    // o lock nao pega (cooldown do Esc, sem gesto), o mouse livre
    // gira a visao e o vigia tenta o lock de novo sozinho.
    if (!this.mouseFixoDesejado || this.capturaPausadaToque) this.fixarMouseAutomatico();
    if (!this.mouseFreeActive && this.isDraggingLook) return;
    if (!this.mouseFreeActive) {
      this.mouseFreeActive = true;
      this.atualizarCursorMouse(true);
      this.pushHudSnapshot(true);
    }
    this.girarVisaoMouse(e);
  };

  private onMouseWheel = (e: WheelEvent) => {
    if (this.menuOpen || this.chatFocused) return;
    if (this.mouseEmuladoDoToque() || e.ctrlKey) return;
    e.preventDefault();
    this.mouseDetectado = true;
    this.setInputSource('mouse');
    if (Math.abs(e.deltaY) < 4) return;
    this.callbacks.onCycleHotbar?.(e.deltaY > 0 ? 1 : -1);
  };

  /** Controle pelo detector NATIVO Android (SOURCE_GAMEPAD/JOYSTICK
   *  + InputDeviceListener na MainActivity): funciona no APK mesmo
   *  quando o WebView nao expoe o controle na Gamepad API. Devolve
   *  um objeto no mesmo formato padrao (axes/buttons) pro poll. */
  private lerControleNativo(): Gamepad | null {
    try {
      const bruto = this.ponteAndroid()?.getGamepadState?.();
      if (!bruto) return null;
      const [ligado, nome, eixosTxt, botoesTxt] = bruto.split(';');
      if (ligado !== '1') return null;
      const eixos = (eixosTxt || '').split(',').map((v) => Number(v) || 0);
      const botoes = (botoesTxt || '').split(',').map((v) => Number(v) || 0);
      while (eixos.length < 4) eixos.push(0);
      while (botoes.length < 17) botoes.push(0);
      return {
        id: nome || 'Controle Bluetooth',
        index: 0,
        connected: true,
        mapping: 'standard',
        axes: eixos,
        buttons: botoes.map((value) => ({
          pressed: value > 0.35,
          touched: value > 0.1,
          value: Math.max(0, Math.min(1, value)),
        })),
        timestamp: performance.now(),
      } as unknown as Gamepad;
    } catch {
      return null;
    }
  }

  private selecionarGamepad(): Gamepad | null {
    const nativo = this.lerControleNativo();
    if (nativo) return nativo;
    const rawPads = navigator.getGamepads ? navigator.getGamepads() : [];
    const conectados = Array.from(rawPads).filter(
      (g): g is Gamepad => Boolean(g && g.connected && (g.buttons.length >= 4 || g.axes.length >= 2)),
    );
    if (conectados.length === 0) return null;
    if (conectados.length === 1) return conectados[0];
    // Com mais de um dispositivo listado (sensores/teclados virtuais),
    // prefere quem está sendo apertado/mexido, depois mapping standard,
    // depois quem tem mais botões.
    const ativo = conectados.find(
      (g) => g.buttons.some((b) => b.pressed) ||
        Math.hypot(g.axes[0] || 0, g.axes[1] || 0) > 0.25,
    );
    if (ativo) return ativo;
    return conectados.find((g) => g.mapping === 'standard')
      || conectados.find((g) => g.buttons.length >= 8)
      || conectados[0];
  }

  private syncGamepadInfo() {
    const active = this.selecionarGamepad();
    this.gamepadConnected = Boolean(active);
    this.gamepadName = active ? active.id.split('(')[0].trim().slice(0, 26) : null;
  }

  private onContextLost = (e: Event) => {
    e.preventDefault();
  };

  /** GPU do emulador/celular resetou: quando o contexto volta,
   *  redimensiona e redesenha sombra/mundo em vez de ficar preto. */
  private onContextRestored = () => {
    if (this.disposed) return;
    this.onResize();
    this.renderer.shadowMap.needsUpdate = true;
    this.pushHudSnapshot(true);
  };

  private onContextMenu = (e: MouseEvent) => {
    e.preventDefault();
  };

  private onResize = () => {
    if (this.disposed) return;
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  /** Falha de pointer lock: mouse livre cobre o intervalo e o vigia
   *  tenta de novo depois do cooldown - nunca "indisponivel" eterno. */
  private falhouPointerLock(geracao: number) {
    if (geracao !== this.pointerLockGeracao) return; // pedido velho
    // A mesma falha chegava duas vezes (promise rejeitada + timer
    // de 900 ms): contava em dobro, empurrava o retry pra frente a
    // cada vez e a recaptura nunca chegava (prova no teste com 3
    // rejeicoes injetadas). Uma falha por pedido, so.
    if (geracao === this.ultimaGeracaoFalhaPointerLock) return;
    this.ultimaGeracaoFalhaPointerLock = geracao;
    if (this.pointerLockTimer) {
      window.clearTimeout(this.pointerLockTimer);
      this.pointerLockTimer = null;
    }
    if (!this.deveCapturarMouse() || !this.mouseFixoDesejado || this.pointerLocked) return;
    this.pointerLockFalhas++;
    this.pointerLockIndisponivel = true;
    this.pointerLockPendenteAte = 0;
    // 1,4 s cobre o cooldown pos-Esc do Chrome; falhas seguidas
    // espacam ate 2,5 s e o timer de retry NUNCA desiste (antes o
    // vigia parava na 2a falha e o cursor ficava bugado ate clicar).
    this.pointerLockRetryEm = Math.max(
      performance.now() + Math.min(2500, 1400 + (this.pointerLockFalhas - 1) * 400),
      this.ultimaSaidaEscEm + 1300,
    );
    this.agendarRetryPointerLock();
    if (!this.mouseFreeActive) {
      this.mouseFreeActive = true;
      this.atualizarCursorMouse(true);
      this.pushHudSnapshot(true);
    }
  }

  /** Fila de recaptura: um timer so, sempre no prazo do cooldown.
   *  Abrir/fechar inventario rapido nao perde o pedido: se ao
   *  disparar ainda deve capturar, pede; se abriu tela, nao faz nada
   *  e o fechamento agenda de novo. */
  private agendarRetryPointerLock() {
    if (this.pointerLockRetryTimer) window.clearTimeout(this.pointerLockRetryTimer);
    const atraso = Math.max(60, this.pointerLockRetryEm - performance.now());
    this.pointerLockRetryTimer = window.setTimeout(() => {
      this.pointerLockRetryTimer = null;
      if (this.disposed || this.mousePreso) return;
      if (this.deveCapturarMouse() && this.mouseFixoDesejado) {
        this.requestPointerLock(false);
      }
    }, atraso);
  }

  public requestPointerLock(fromUserGesture = false) {
    // Igual ao Minecraft: entrar/fechar tela prende o mouse e mover
    // vira a visao sozinho, sem segurar clique. So jogando de verdade:
    // morto ou com baú/menu/chat aberto NUNCA recaptura (cursor some
    // na tela de morte/baú e o botao fica inclicavel - bug antigo).
    if (!this.deveCapturarMouse() || this.mousePreso) return;
    // APK: captura nativa do Android (cursor some de verdade). Se a
    // ponte nao existir (web/emulador), segue o pointer lock normal.
    const ponte = this.ponteAndroid();
    if (ponte) {
      if (!fromUserGesture && performance.now() - this.ultimaTentativaFixarMouse < 700 && this.nativeMouseWanted) return;
      try {
        if (ponte.setMouseCapture(true)) {
          this.nativeMouseWanted = true;
          this.nativeMousePedidoEm = performance.now();
          this.ultimaTentativaFixarMouse = this.nativeMousePedidoEm;
          // Visao ja vira no mouse livre enquanto a captura nao pega.
          if (!this.mouseFreeActive) {
            this.mouseFreeActive = true;
            this.atualizarCursorMouse(true);
            this.pushHudSnapshot(true);
          }
          return;
        }
      } catch { /* cai para o caminho web abaixo */ }
    }
    const agora = performance.now();
    if (agora < this.ultimaSaidaEscEm + 1300) {
      // Cooldown pos-Esc do Chrome: pedir agora so gera rejeicao e
      // envenena o estado. Agenda pro fim do cooldown; mouse livre
      // gira a visao e o cursor continua escondido no intervalo.
      this.pointerLockIndisponivel = true;
      this.pointerLockRetryEm = Math.max(this.pointerLockRetryEm, this.ultimaSaidaEscEm + 1300);
      if (!this.mouseFreeActive) {
        this.mouseFreeActive = true;
        this.atualizarCursorMouse(true);
        this.pushHudSnapshot(true);
      }
      this.agendarRetryPointerLock();
      return;
    }
    if (!fromUserGesture && this.pointerLockIndisponivel && agora < this.pointerLockRetryEm) {
      // Cooldown automático: mouse livre gira enquanto isso; clique real sempre pode tentar.
      if (!this.mouseFreeActive) {
        this.mouseFreeActive = true;
        this.atualizarCursorMouse(true);
        this.pushHudSnapshot(true);
      }
      this.agendarRetryPointerLock();
      return;
    }
    if (fromUserGesture) {
      this.pointerLockIndisponivel = false;
      this.pointerLockFalhas = 0;
      this.pointerLockRetryEm = 0;
      const ativo = document.activeElement;
      if (ativo instanceof HTMLElement && ativo !== this.renderer.domElement &&
          ativo.tagName !== 'INPUT' && ativo.tagName !== 'TEXTAREA') {
        ativo.blur();
      }
    } else {
      this.pointerLockIndisponivel = false;
    }
    if (!fromUserGesture && agora - this.pointerLockPedidoEm < 350) {
      // Pedido recente demais: agenda em vez de descartar (descartar
      // deixava o fechamento do menu sem captura nenhuma).
      this.pointerLockRetryEm = Math.max(this.pointerLockRetryEm, this.pointerLockPedidoEm + 360);
      this.agendarRetryPointerLock();
      return;
    }
    const el = this.renderer.domElement as HTMLCanvasElement & {
      requestPointerLock: (opts?: { unadjustedMovement?: boolean }) => Promise<void> | void;
    };
    if (typeof el.requestPointerLock !== 'function') {
      this.falhouPointerLock(this.pointerLockGeracao);
      return;
    }
    this.pointerLockPedidoEm = agora;
    this.pointerLockPendenteAte = agora + 2000;
    const geracao = ++this.pointerLockGeracao;
    // Se em 900 ms nao prendeu (WebView/emulador falha em silencio),
    // mouse livre + retry agendado. Timer de pedido velho (menu abriu
    // no meio, geracao trocou) nao faz nada.
    if (this.pointerLockTimer) window.clearTimeout(this.pointerLockTimer);
    this.pointerLockTimer = window.setTimeout(() => {
      this.pointerLockTimer = null;
      if (!this.pointerLocked) this.falhouPointerLock(geracao);
    }, 900);
    try {
      const r = el.requestPointerLock();
      if (r && typeof (r as Promise<void>).catch === 'function') {
        (r as Promise<void>).catch(() => this.falhouPointerLock(geracao));
      }
    } catch {
      this.falhouPointerLock(geracao);
    }
  }

  public exitPointerLock(force = false) {
    if (!force && this.deveCapturarMouse() && this.temMouseOuTeclado()) {
      if (!this.mouseFixoDesejado) this.fixarMouseAutomatico();
      return;
    }
    this.cancelarRefixarTimers();
    this.pointerLockGeracao++;
    if (this.pointerLockTimer) {
      window.clearTimeout(this.pointerLockTimer);
      this.pointerLockTimer = null;
    }
    this.mouseFixoDesejado = false;
    this.saidaMouseProgramaticaAte = performance.now() + 600;
    // Saída programática (abrir inventário/baú) não sofre cooldown do
    // Esc do Chrome; limpar bloqueios antigos evita atrasar a
    // recaptura ao fechar. MAS o cooldown de um Esc recente fica:
    // apaga-lo fazia fechar o menu rapido pedir lock dentro do
    // cooldown, rejeitar e bugar o cursor.
    this.pointerLockPendenteAte = 0;
    if (performance.now() > this.ultimaSaidaEscEm + 1300) {
      this.pointerLockIndisponivel = false;
      this.pointerLockFalhas = 0;
      this.pointerLockRetryEm = 0;
    } else {
      this.pointerLockIndisponivel = true;
      this.pointerLockRetryEm = Math.max(this.pointerLockRetryEm, this.ultimaSaidaEscEm + 1300);
    }
    this.ultimoMouseClient = { x: -1, y: -1 };
    this.nativeMouseWanted = false;
    this.mouseFreeActive = false;
    this.isDraggingLook = false;
    try { this.ponteAndroid()?.setMouseCapture(false); } catch { /* sem ponte */ }
    this.nativeMouseCaptured = false;
    if (document.pointerLockElement === this.renderer.domElement) {
      document.exitPointerLock();
    }
    this.atualizarCursorMouse(true);
    this.pushHudSnapshot(true);
  }

  private onPointerLockChange = () => {
    const estava = this.pointerLocked;
    this.pointerLocked = document.pointerLockElement === this.renderer.domElement;
    this.ultimoMouseClient = { x: -1, y: -1 };
    if (this.pointerLocked) {
      this.pointerLockPendenteAte = 0;
      this.pointerLockIndisponivel = false;
      this.pointerLockFalhas = 0;
      this.pointerLockRetryEm = 0;
      this.mouseFreeActive = false;
      this.isDraggingLook = false;
      this.setInputSource('mouse');
      if (this.pointerLockTimer) {
        window.clearTimeout(this.pointerLockTimer);
        this.pointerLockTimer = null;
      }
      if (!this.deveCapturarMouse()) {
        this.exitPointerLock();
        return;
      }
    }
    this.atualizarCursorMouse(true);
    if (!this.pointerLocked && estava && this.deveCapturarMouse() &&
        performance.now() > this.saidaMouseProgramaticaAte) {
      // Esc soltou o mouse no navegador: abre o menu igual ao
      // Minecraft. Fechar o menu (Jogar) refixa o mouse sozinho.
      this.ultimaSaidaEscEm = performance.now();
      this.pointerLockRetryEm = this.ultimaSaidaEscEm + 1300;
      this.mouseFixoDesejado = false;
      this.callbacks.onToggleMenu();
    }
    this.pushHudSnapshot(true);
  };

  private onPointerLockError = () => {
    // Erro atrasado de pedido velho nao envenena o pedido novo:
    // so conta se ha pedido pendente e ainda nao prendeu.
    if (this.pointerLocked || performance.now() > this.pointerLockPendenteAte) return;
    this.falhouPointerLock(this.pointerLockGeracao);
  };

  private onMouseMove = (e: MouseEvent) => {
    if (this.mouseEmuladoDoToque()) return;
    if (!e.movementX && !e.movementY && !e.buttons &&
        (this.pointerLocked ||
          (this.ultimoMouseClient.x === e.clientX && this.ultimoMouseClient.y === e.clientY))) return;
    this.mouseDetectado = true;
    this.setInputSource('mouse');
    if (!this.deveCapturarMouse()) return;
    if (this.ponteAndroid()) {
      // Delta vem do nativo, sem duplicar - mas o movimento web
      // tambem religa o desejo se ele tiver caido (buraco antigo:
      // hover no WebView trocava a fonte e ninguem pedia captura).
      if (!this.mouseFixoDesejado || this.capturaPausadaToque) this.fixarMouseAutomatico();
      return;
    }
    const sens = this.sensMouse();
    if (this.pointerLocked || this.mouseFreeActive) {
      // Preso ou livre esperando a recaptura (cooldown do Esc /
      // inventario recem-fechado): mover gira, sem segurar clique.
      this.girarVisaoMouse(e);
    } else if (this.isDraggingLook) {
      const dx = e.clientX - this.lastMouseX;
      const dy = e.clientY - this.lastMouseY;
      if (Math.hypot(e.clientX - this.downMouseX, e.clientY - this.downMouseY) > 6) {
        this.dragMoved = true;
        // Segurando o esquerdo e movendo o mouse continua minerando,
        // igual ao Minecraft — não cancela mais a mineração.
      }
      this.yaw -= dx * sens * 1.45;
      this.pitch = THREE.MathUtils.clamp(
        this.pitch - dy * sens * 1.45,
        -Math.PI / 2 + 0.05,
        Math.PI / 2 - 0.05,
      );
      this.lastMouseX = e.clientX;
      this.lastMouseY = e.clientY;
    }
  };

  private onMouseDown = (e: MouseEvent) => {
    if (this.mouseEmuladoDoToque()) return; // clique emulado do toque
    this.handleMouseButtonDown(e.button, e.clientX, e.clientY, false);
  };

  private handleMouseButtonDown(button: number, clientX: number, clientY: number, nativo: boolean) {
    soundEngine.unlockAudio();
    // Mesmo clique chegando por dois caminhos (janela + canvas, ou
    // nativo + web) conta uma vez so.
    const agoraDown = performance.now();
    if (button === this.ultimoMouseDownBotao && agoraDown - this.ultimoMouseDownAcaoEm < 90) return;
    this.ultimoMouseDownBotao = button;
    this.ultimoMouseDownAcaoEm = agoraDown;
    this.mouseDetectado = true;
    this.setInputSource('mouse');
    // Clique nao pode girar a visao com delta velho do clientX/Y
    // (mira pulava ao clicar no PC e saia do bloco).
    if (!nativo) this.ultimoMouseClient = { x: clientX, y: clientY };
    // Morto/com tela aberta clique nao quebra nem coloca. Mas modo
    // Manual de toque e captura falhando NAO bloqueiam mais a acao.
    if (!this.podeAgirNoMundo()) return;
    // Um clique prende o mouse no jogo (so quando a captura vale;
    // no Manual o clique quebra/coloca sem capturar nada).
    if (!nativo && !this.mousePreso && this.deveCapturarMouse()) this.requestPointerLock(true);
    if (!this.mousePreso) {
      this.isDraggingLook = true;
      this.dragMoved = false;
      this.downMouseX = clientX;
      this.downMouseY = clientY;
      this.lastMouseX = clientX;
      this.lastMouseY = clientY;
    }
    const e = { button, clientX, clientY };
    if (this.activeVehicleId) return;
    // Modo mover clicando: o clique não quebra bloco nem ataca — ele
    // seleciona a casa/cama. Com o mouse travado (pointer lock), o
    // clique é no centro da tela (na mira).
    if (this.modoSelecao !== 'nenhum') {
      if (e.button === 0 && this.mousePreso) {
        this.callbacks.onPickCasaOuCama?.(
          this.pickCasaOuCama(window.innerWidth / 2, window.innerHeight / 2),
        );
      }
      return;
    }
    if (e.button === 0) {
      // Cooldown de ataque igual Minecraft: clicar rapido nao fura
      // o tempo entre golpes (antes o clique zerava o cooldown).
      this.tryAttackMob();
      this.miningHeld = true;
    } else if (e.button === 2) {
      // Livro na mão: botão direito abre a leitura do Guia dos Portais.
      if (this.tentarAbrirLivro()) return;
      if (this.arremessarBolaGelo()) return;
      // Arco na mão: segurar o direito puxa, soltar atira (distância).
      if (this.arcoNaMao()) {
        this.rightMouseDown = true;
        this.comecarPuxarArco();
        return;
      }
      // Com item de colocar na mão, botão direito coloca o bloco —
      // não abre o baú/fornalha mirado (dá para botar a fornalha
      // encostada no baú). Sem pointer lock, coloca ao soltar o
      // clique sem arrastar (onMouseUp); aqui só não abre nada.
      // O escudo agora defende só quando agacha, então nunca mais
      // atrapalha colocar bloco no chão nem comer comida.
      if (this.usarTesourosCachoeira()) return;
      if (this.usarItemOceano()) return;
      const vitrolaMira = this.vitrolaNaMira();
      if (vitrolaMira && this.alternarVitrola(vitrolaMira.x, vitrolaMira.y, vitrolaMira.z)) return;
      const mainInfo = getItemInfo(this.heldBlock);
      const comidaNaPrincipal = mainInfo?.kind === 'food' || mainInfo?.kind === 'potion';
      if (this.temItemDeColocarNaMao() && !comidaNaPrincipal) {
        // Coloca com mouse preso OU livre fixo (captura falhou no
        // Android): era isso que impedia a pontezinha agachado dele.
        if (this.mousePreso || this.mouseFreeActive || nativo) this.placeBlockAtTarget();
        return;
      }
      // Comida na mao: botao direito come primeiro (bau/fornalha
      // mirados nao roubam mais o clique de comer).
      if (this.hasFoodInHands()) {
        this.eatHeldFood();
        return;
      }
      const camaVila = this.camaDaVilaNaMira();
      if (camaVila && this.clicarCamaDaVila(camaVila.casaId)) return;
      const bauKey = this.findTargetedBauKey();
      if (bauKey) {
        this.abrirBau(bauKey);
        return;
      }
      const furnaceKey = this.findTargetedFurnaceKey();
      if (furnaceKey) {
        this.exitPointerLock();
        this.callbacks.onOpenFurnace?.(furnaceKey);
      } else if (this.findTargetedMesaKey()) {
        this.exitPointerLock();
        this.callbacks.onOpenMesa?.();
      } else if (this.findTargetedEncantamentoKey()) {
        this.exitPointerLock();
        this.callbacks.onOpenEncantamento?.();
      } else if (this.findTargetedFusaoKey()) {
        this.exitPointerLock();
        this.callbacks.onOpenFusao?.();
      } else if (this.mousePreso || this.mouseFreeActive || nativo) {
        this.placeBlockAtTarget();
      }
    }
  };

  private onMouseUp = (e: MouseEvent) => {
    this.handleMouseButtonUp(e.button, e.clientX, e.clientY, false);
  };

  private handleMouseButtonUp(button: number, clientX: number, clientY: number, nativo: boolean) {
    const e = { button, clientX, clientY };
    void nativo;
    if (e.button === 0) {
      this.miningHeld = false;
      // Soltou por um instante (clique-clique no aparelho dele):
      // o progresso da rachadura aguenta 450 ms no mesmo bloco.
      this.mineracaoGracaAte = performance.now() + 450;
    } else if (e.button === 2) {
      this.rightMouseDown = false;
      this.soltarArco();
    }
    if (this.isDraggingLook) {
      this.isDraggingLook = false;
      if (e.button === 0 && !this.dragMoved && !this.mousePreso && !this.menuOpen && !this.chatFocused && !this.activeVehicleId) {
        // Clique sem arrastar no mundo: vale o primeiro alvo do
        // clique (cama/baú/fornalha/mesa/porta); no modo mover,
        // seleciona a casa/cama.
        if (this.modoSelecao === 'nenhum') {
          if (this.interagirNaTela(e.clientX, e.clientY)) return;
        } else {
          const alvo = this.pickCasaOuCama(e.clientX, e.clientY);
          this.callbacks.onPickCasaOuCama?.(alvo);
          return;
        }
      }
      if (!this.dragMoved && !this.mousePreso && !this.mouseFreeActive && !nativo && !this.menuOpen && !this.chatFocused && !this.activeVehicleId) {
        const mainInfoUp = getItemInfo(this.heldBlock);
        const comidaNaPrincipalUp = mainInfoUp?.kind === 'food' || mainInfoUp?.kind === 'potion';
        if (
          e.button === 2 &&
          !comidaNaPrincipalUp &&
          (this.temItemDeColocarNaMao() ||
            (!this.hasFoodInHands() && !this.findTargetedFurnaceKey() && !this.findTargetedBauKey() && !this.findTargetedMesaKey()))
        ) {
          this.placeBlockAtTarget();
        }
      }
    }
  };

  private onKeyDown = (e: KeyboardEvent) => {
    soundEngine.unlockAudio();
    const codigo = this.codigoTecla(e);
    // Digitando num campo (nick, chat, busca, Pix) ou teclado
    // VIRTUAL do celular (key 229/composing): nao e teclado fisico,
    // nao troca a fonte (HUD de toque nao some) nem prende WASD.
    const alvo = e.target as HTMLElement | null;
    const digitando = Boolean(alvo && (alvo.tagName === 'INPUT' ||
      alvo.tagName === 'TEXTAREA' || alvo.tagName === 'SELECT' ||
      alvo.isContentEditable));
    if (digitando || e.isComposing || (e as KeyboardEvent & { keyCode?: number }).keyCode === 229) {
      if (codigo === 'Escape' && this.chatFocused) this.setChatFocused(false);
      return;
    }
    // Ignora botões de hardware/sistema do celular (volume, mídia, voltar)
    // para nunca esconder o HUD de toque nem falsificar teclado físico.
    const ehTeclaDeJogo =
      /^(Key[A-Z]|Digit[0-9]|Numpad|Arrow|Space|Shift|Control|Alt|Tab|Enter|Escape|Backspace|Bracket|Slash|Backslash|Comma|Period|Semicolon|Quote|Minus|Equal|Backquote|F\d+)/.test(codigo) ||
      CONTROL_DEFS.some((d) => getBindings().keys[d.id].includes(codigo));
    if (!ehTeclaDeJogo) return;
    this.tecladoDetectado = true;
    this.ultimoSinalTecladoEm = performance.now();
    if (!this.chatFocused) this.setInputSource('teclado');
    if (this.chatFocused) {
      if (codigo === 'Escape') this.setChatFocused(false);
      return;
    }

    if (codigo === 'F5' && this.enteredWorld) {
      // F5 troca a visao igual Minecraft, NUNCA recarrega a pagina
      // no navegador e nao mexe no cursor/captura.
      e.preventDefault();
      if (!e.repeat && !this.menuOpen && !this.chatFocused && !this.morto) {
        this.toggleCameraMode();
      }
      return;
    }
    if (codigo === 'Escape' && this.enteredWorld && !this.morto) {
      e.preventDefault();
      if (this.menuOpen) {
        this.callbacks.onToggleMenu();
      } else if (this.telaAbertaControle) {
        this.callbacks.onFecharTela?.();
      } else {
        this.exitPointerLock();
        this.callbacks.onToggleMenu();
      }
      return;
    }
    if (this.deveCapturarMouse() && !this.mousePreso) {
      // Tecla e gesto: pode tentar o lock na hora mesmo em cooldown
      // de falha (so o cooldown pos-Esc e respeitado pelo retry).
      if (this.pointerLockIndisponivel && performance.now() > this.saidaMouseProgramaticaAte) {
        this.pointerLockRetryEm = Math.min(this.pointerLockRetryEm, performance.now());
      }
      this.requestPointerLock(true);
    }
    if (this.codeIs(codigo, 'menu')) {
      e.preventDefault();
      this.callbacks.onToggleMenu();
      return;
    }

    if (this.codeIs(codigo, 'chat')) {
      if (!this.menuOpen) {
        e.preventDefault();
        this.exitPointerLock();
        this.callbacks.onFocusChat();
        return;
      }
    }

    // Inventário (padrão E, configurável no configurar teclado):
    // com o menu aberto fecha; sem alvo de interação perto abre;
    // perto de baú/fornalha/aldeão a mesma tecla interage primeiro.
    if (this.codeIs(codigo, 'inventory') && !e.repeat && this.enteredWorld && !this.morto) {
      e.preventDefault();
      if (this.menuOpen || !this.codeIs(codigo, 'interact')) {
        this.callbacks.onToggleInventory?.();
      } else if (!this.toggleVehicleInteraction()) {
        this.callbacks.onToggleInventory?.();
      }
      return;
    }

    // Tecla L abre/fecha os livros (pedido do Gilberto 18/12):
    // vale com livro/menu de livro aberto pra fechar; digitando no
    // chat ja retornou acima, entao nao conflita com a conversa.
    if (this.codeIs(codigo, 'book') && !e.repeat && this.enteredWorld && !this.morto) {
      e.preventDefault();
      this.callbacks.onToggleBook?.();
      return;
    }

    if (this.menuOpen) return;
    this.keys[codigo] = true;
    if (this.codeIs(codigo, 'down') && !e.repeat && !this.chatFocused && !this.morto) {
      this.agacharPendenteAte = performance.now() + 1500;
    }

    // Sem pulo duplo (pedido do Gilberto): apertar pular duas vezes
    // nao faz pular alto nem voar. Pulo normal igual ao Minecraft -
    // um pulo so, e so pula de novo quando encostar no chao (a fisica
    // em updateFootPlayer ja exige onGround). Voar no criativo e no
    // botao Voar separado.

    if (this.codeIs(codigo, 'camera')) {
      this.toggleCameraMode();
    } else if (this.codeIs(codigo, 'interact')) {
      this.toggleVehicleInteraction();
    } else if (this.codeIs(codigo, 'roofSlope') && this.telhadoAtivo()) {
      if (!e.repeat) this.ciclarTelhado('inclinacao');
    } else if (this.codeIs(codigo, 'roofPiece') && this.telhadoAtivo()) {
      if (!e.repeat) this.ciclarTelhado('peca');
    } else if (this.codeIs(codigo, 'roofRotate') && this.telhadoAtivo()) {
      if (!e.repeat) this.ciclarTelhado('girar');
    } else if (this.codeIs(codigo, 'unstuck')) {
      this.unstuck();
    } else if (this.codeIs(codigo, 'swap') && !this.activeVehicleId) {
      this.callbacks.onSwapOffhand();
    } else if (this.codeIs(codigo, 'drop') && !this.activeVehicleId) {
      this.dropHeldItem();
    } else if (this.codeIs(codigo, 'horn') && this.activeVehicleId) {
      soundEngine.playHorn();
    } else if (this.codeIs(codigo, 'place') && !this.activeVehicleId) {
      const vitrolaMira = this.vitrolaNaMira();
      if (vitrolaMira && this.alternarVitrola(vitrolaMira.x, vitrolaMira.y, vitrolaMira.z)) return;
      if (this.tentarAbrirLivro()) return;
      // Tecla de colocar com bloco na mão coloca; baú abre no E ou
      // clicando direto nele.
      if (this.temItemDeColocarNaMao()) this.placeBlockAtTarget();
      else {
        const camaVila = this.camaDaVilaNaMira();
        const bauKey = this.findTargetedBauKey();
        if (camaVila && this.clicarCamaDaVila(camaVila.casaId)) { /* dormiu/marcou spawn */ }
        else if (bauKey) this.abrirBau(bauKey);
        else if (this.hasFoodInHands()) this.eatHeldFood();
        else this.placeBlockAtTarget();
      }
    }
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keys[this.codigoTecla(e)] = false;
  };

  public setGameMode(mode: GameMode) {
    this.gameMode = mode;
    this.creativeMode = mode === 'creative';
    if (this.creativeMode) {
      this.hp = this.maxHp;
      this.hunger = this.maxHunger;
      this.saturation = 5.0;
      this.oxygen = this.maxOxygen;
    } else {
      this.isFlying = false;
    }
    this.pushHudSnapshot(true);
  }

  public setCreativeMode(creative: boolean) {
    this.setGameMode(creative ? 'creative' : 'survival');
  }

  public toggleFly() {
    if (!this.creativeMode || this.activeVehicleId) return;
    this.isFlying = !this.isFlying;
    this.vel.y = 0;
    this.fallPeakY = this.pos.y;
    this.pushHudSnapshot(true);
  }

  /** Liga/desliga o modo espectador do dono. Ligar guarda o lugar;
   *  desligar volta exatamente pra onde estava, normal de novo. */
  public setModoEspectador(ligar: boolean): boolean {
    if (ligar === this.modoEspectador) return this.modoEspectador;
    if (ligar) {
      if (this.activeVehicleId || this.montadoEm || this.morto) return false;
      this.antesEspectador = {
        x: this.pos.x, y: this.pos.y, z: this.pos.z,
        yaw: this.yaw, pitch: this.pitch, isFlying: this.isFlying,
      };
      this.modoEspectador = true;
      this.isFlying = true;
      this.agacharAlternado = false;
      this.agachado = false;
      this.vel.set(0, 0, 0);
      this.fallPeakY = this.pos.y;
      this.localCharRig.group.visible = false;
      this.fpHand.group.visible = false;
    } else {
      this.modoEspectador = false;
      const antes = this.antesEspectador;
      this.antesEspectador = null;
      if (antes) {
        this.pos.set(antes.x, antes.y, antes.z);
        this.yaw = antes.yaw;
        this.pitch = antes.pitch;
        this.isFlying = antes.isFlying && this.creativeMode;
      } else {
        this.isFlying = false;
      }
      this.vel.set(0, 0, 0);
      this.fallPeakY = this.pos.y;
      this.onGround = false;
    }
    this.pushHudSnapshot(true);
    return this.modoEspectador;
  }

  public setTouchShieldHeld(held: boolean) {
    soundEngine.unlockAudio();
    this.touchShieldHeld = held;
  }

  public setMiningHeld(held: boolean) {
    soundEngine.unlockAudio();
    if (held) {
      this.tryAttackMob();
    }
    this.hudQuebrarSegurado = held;
    this.miningHeld = held;
    if (!held && !this.toqueQuebrando) {
      this.mineracaoGracaAte = performance.now() + 450;
    }
  }

  public async toggleVoiceChat(): Promise<boolean> {
    return this.voice.toggle();
  }

  /** Configuracao: ativar/desativar o chat de voz na hora.
   *  Desativado libera o microfone e para de ouvir os outros. */
  public setChatVozPermitido(on: boolean) {
    this.voice.setPermitido(on);
    this.pushHudSnapshot(true);
  }

  public chatVozPermitido(): boolean {
    return this.voice.permitido;
  }

  public setWeather(weather: WeatherKind, broadcast = true) {
    this.weather = weather;
    soundEngine.setWeatherAudio(weather);
    if (broadcast && this.playMode === 'online') {
      this.sendWs({ type: 'weather:set', weather });
    }
    this.pushHudSnapshot(true);
  }

  public setAutoWeather(enabled: boolean) {
    this.autoWeather = enabled;
    this.offlineWeatherTimer = 420;
  }

  public setTimeConfig(preset: TimePreset) {
    if (preset === 'auto') {
      this.autoTime = true;
    } else {
      this.autoTime = false;
      const map: Record<Exclude<TimePreset, 'auto'>, number> = {
        amanhecer: 0.25,
        manha: 0.38,
        'meio-dia': 0.5,
        tarde: 0.65,
        noite: 0.87,
        'meia-noite': 0.0,
      };
      this.manualTimeOfDay = map[preset];
    }
    this.pushHudSnapshot(true);
  }

  public setRenderDistance(radius: number) {
    const clamped = Math.max(2, Math.min(7, Math.round(radius)));
    this.renderDistanceEscolhida = clamped;
    this.aplicarRaioChunks();
  }

  private aplicarRaioChunks() {
    // Renderização igual Minecraft (17/12): a distância efetiva é a
    // menor entre a escolha do jogador, o teto do aparelho e o
    // alívio automático. Quando o FPS cai, o jogo encurta a
    // distância PRIMEIRO (menos chunk desenhando, névoa esconde a
    // borda) em vez de borrar a resolução — e volta sozinho quando
    // sobra fôlego. A escolha salva nunca muda.
    const teto = this.modoOtimizacao ? 3 : this.tetoRaioAparelho();
    const alivio = this.modoOtimizacao ? 0 : this.autoNivel;
    const efetivo = Math.max(2, Math.min(this.renderDistanceEscolhida, teto) - alivio);
    if (efetivo === this.chunkRadius) return;
    this.chunkRadius = efetivo;
    this.lastCenterCx = 9999;
    this.updateChunksAround(this.pos.x, this.pos.z, true);
  }

  /**
   * Modo de Otimização (Configurações): ligado, o jogo fica bem leve no
   * celular — sem sombra, resolução menor, visão curta, sem o filtro de
   * saturação no canvas, céu simplificado (sem estrelas/nuvens), menos
   * chuva e animais somem mais perto. Desligado, volta ao visual bonito
   * normal, com a distância de visão que o jogador tinha escolhido.
   * A escolha é salva pelo App (localStorage) e o jogo não desfaz sozinho.
   */
  public setModoOtimizacao(on: boolean) {
    this.modoOtimizacao = on;
    this.autoNivel = 0;
    this.escalaDinamica = 1;
    this.aplicarQualidade();
    this.aplicarRaioChunks();
  }

  public getModoOtimizacao(): boolean {
    return this.modoOtimizacao;
  }

  // Aplica resolução/sombra/filtro/culling conforme o modo + nível automático.
  /** Configuração de Renderização: aplica na hora, sem sair do jogo. */
  public setConfigRenderizacao(cfg: ConfigRenderizacao) {
    this.configRender = { ...cfg };
    // Trocar de preset comeca nitido: o alivio automatico antigo nao
    // pode prender o preset novo no borrao.
    this.autoNivel = 0;
    this.escalaDinamica = 1;
    this.renderDistanceEscolhida = Math.max(2, Math.min(7, Math.round(cfg.distanciaChunks)));
    this.aplicarQualidade();
    this.aplicarRaioChunks();
  }

  private aplicarQualidade() {
    if (!this.renderer) return;
    const cfg = this.configRender;
    const nivel = this.modoOtimizacao ? 2 : this.autoNivel;
    // Fluido e nitido: 1.6x no medio travou no Moto G9 do Gilberto
    // ("ta travando o jogo"), entao o padrao desceu pro meio-termo que
    // o Adreno 610 aguenta: medio 1.3x (34% menos pixels que 1.6x),
    // baixo 1.15x, alto continua 2.0x (tela cheia, aparelho forte).
    // O nivel automatico alivia em PORCENTAGEM do preset e a escala
    // dinamica tem piso de 0.8: o pior caso do medio e
    // 1.3*0.82*0.8 = 0.85x — legivel, nunca a sopa de 0.42x de antes.
    // Modo de Otimizacao alivia de verdade: teto de 1.0x.
    // PC/emulador (MSI 5, tela grande): a GPU do PC aguenta a
    // resolucao cheia do emulador - o teto de 1.3 do celular deixava
    // 1920x1080 borrado (canvas menor esticado). Medio/alto vao ate
    // 2.0x (o DPR real manda); baixo continua leve. Celular igual.
    // Teto de resolução pelo aparelho: fraco 1.15x (nítido numa tela
    // de celular, ~30% menos pixel que 1.3x no Adreno fraco), médio
    // 1.3x, forte/PC até 2.0x. Quem escolheu Alto num aparelho bom
    // continua bonito; no fraco o teto protege sem virar borrão.
    const tetoAparelho = BrasilWorldEngine.telaGrandePc() || this.nivelAparelho === 'forte'
      ? 2.0
      : this.nivelAparelho === 'medio' ? 1.3 : 1.05; // fps-mobile 21/12: fraco 1.15->1.05 (~17% menos pixel, ainda nitido)
    const tetoPreset = Math.min(
      tetoAparelho,
      cfg.graficos === 'baixo' ? 1.15 : cfg.graficos === 'alto' ? 2.0 : 1.3,
    );
    const baseDpr = Math.min(
      tetoPreset * cfg.escalaResolucao,
      this.modoOtimizacao ? 1.0 : 99,
    );
    const fatorNivel = nivel === 2 ? 0.82 : nivel === 1 ? 0.92 : 1;
    const tetoDpr = baseDpr * fatorNivel * this.escalaDinamica;
    const dpr = this.isSoftwareGl
      ? Math.min(1.25, tetoDpr)
      : Math.min(window.devicePixelRatio, tetoDpr);
    // Só redimensiona se a resolução mudou de verdade: setSize a
    // cada ajuste da qualidade automática realocava o canvas e
    // dava um travamento visível.
    if (Math.abs(this.renderer.getPixelRatio() - dpr) > 0.01) {
      this.renderer.setPixelRatio(dpr);
      this.renderer.setSize(
        this.container.clientWidth || window.innerWidth,
        this.container.clientHeight || window.innerHeight,
      );
    }
    // Sem filtro de saturação em nenhum nível (ver initRenderer): a cor
    // natural vem da fonte e não muda quando a qualidade automática cai.
    this.renderer.domElement.style.filter = 'none';
    if (this.sunLight) {
      // Otimizado-live 17/12: a sombra NAO desliga mais no nivel 2.
      // Ligar/desligar castShadow muda o shader de todos os materiais
      // e o aparelho recompila tudo de uma vez — um engasgo grande bem
      // quando a qualidade automatica oscilava. No nivel 2 o mapa cai
      // pra 512 (barato) e a sombra continua, sem recompilar nada.
      this.sunLight.castShadow = !this.isSoftwareGl && cfg.sombras;
      const tam = nivel >= 1 || cfg.graficos === 'baixo' || this.nivelAparelho === 'fraco'
        ? 512
        : cfg.graficos === 'alto' && this.nivelAparelho === 'forte' ? 1536 : 768;
      if (this.sunLight.shadow.mapSize.width !== tam) {
        this.sunLight.shadow.mapSize.set(tam, tam);
        this.sunLight.shadow.map?.dispose();
        this.sunLight.shadow.map = null;
      }
    }
    const tipoSombra = cfg.graficos === 'alto' ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;
    if (this.renderer.shadowMap.type !== tipoSombra) {
      this.renderer.shadowMap.type = tipoSombra;
      this.scene?.traverse((o) => {
        const m = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(m)) m.forEach((x) => (x.needsUpdate = true));
        else if (m) m.needsUpdate = true;
      });
    }
    this.renderer.shadowMap.needsUpdate = true;
    // Entidades por aparelho: fraco enxerga bicho até 40 m (perto
    // continua cheio), médio 56 m, forte o que escolheu. O alívio
    // automático aperta mais um pouco. Antes o piso de 56 m forçava
    // dezenas de rigs desenhando no celular fraco.
    const tetoEntidades = this.nivelAparelho === 'fraco' ? 30
      : this.nivelAparelho === 'medio' ? 56 : 96;
    this.distanciaCulling = Math.max(
      this.nivelAparelho === 'fraco' && !this.servidor ? 24 : 32,
      Math.min(cfg.distanciaEntidades, tetoEntidades) - (nivel === 2 ? 8 : nivel === 1 ? 4 : 0),
    );
    // Nuvens/estrelas aparecem sempre (só em menor quantidade no Modo de
    // Otimização); a qualidade automática por FPS baixo NÃO esconde o céu.
    this.ceu?.setSimplificado(this.modoOtimizacao);
    this.ceu?.setNuvens(cfg.nuvens);
    // Água bonita = transparente com brilho; simples = opaca e barata.
    if (this.materials?.waterMaterial) {
      const bonita = cfg.aguaBonita && nivel < 2;
      // Calma bem transparente igual Minecraft (fundo de areia
      // aparece por cima); escorrendo um pouquinho mais fechada.
      // NUNCA opaca: qualidade automatica caindo no aparelho
      // deixava a superficie azul forte e fechada por cima (16/12).
      this.materials.waterMaterial.transparent = true;
      this.materials.waterMaterial.opacity = bonita ? 0.55 : 0.7;
      this.materials.waterMaterial.needsUpdate = true;
      this.materials.waterFlowMaterial.transparent = true;
      this.materials.waterFlowMaterial.opacity = bonita ? 0.65 : 0.75;
      this.materials.waterFlowMaterial.needsUpdate = true;
      // Raio de sol na água: qualidade Leve/otimização mantém só o
      // reflexo simples (sem cintilação/feixes); normal/alto completo.
      this.uniformesAguaSol.uQualidadeAgua.value =
        bonita && cfg.graficos !== 'baixo' ? 1 : 0;
    }
    // Nível automático/modo mudou: a distância efetiva acompanha
    // (chunk longe some na névoa, volta quando o nível sobe).
    this.aplicarRaioChunks();
  }

  // Ondas na água, igual ao Minecraft: as listras claras da textura da
  // água andam pela superfície (offset) e a superfície sobe/desce de
  // leve, tudo junto para não abrir degrau entre chunks. Vale só para a
  // superfície CALMA (mar, rio Amazonas, lagoas do Pantanal e canais):
  // a água caindo/escorrendo no buraco é malha própria, azul liso, sem
  // listras de onda e sem sobe-e-desce (pedido do Gilberto).
  // Custo quase zero (dois números + a altura das malhas de água já
  // existentes); no Modo de Otimização as listras andam mais devagar e
  // a superfície fica parada. Água simples (aguaBonita desligada)
  // continua com as listras andando, só perde a transparência/brilho.
  private atualizarOndasAgua(elapsed: number) {
    const tex = this.materials?.waterTexture;
    if (!tex) return;
    const velocidade = this.modoOtimizacao ? 0.45 : 1;
    this.materials?.animarAguaLava(elapsed, velocidade);
    const sobeDesce = this.modoOtimizacao ? 0 : Math.sin(elapsed * 1.5) * 0.035;
    if (Math.abs(sobeDesce - this.ultimoSobeDesce) > 0.004) {
      this.ultimoSobeDesce = sobeDesce;
      for (const cm of this.chunkMeshes.values()) {
        if (cm.waterMesh) cm.waterMesh.position.y = sobeDesce;
      }
    }
    // Lava borbulhando: a textura anda bem devagar (lava é grossa,
    // igual ao Minecraft) e a superfície sobe/desce um tiquinho,
    // mais lento que a água. Custo: dois números por frame.
    const lavaTex = this.materials?.lavaTexture;
    if (lavaTex) {

      const lavaSobe = this.modoOtimizacao ? 0 : Math.sin(elapsed * 0.7) * 0.018;
      if (Math.abs(lavaSobe - this.ultimoLavaSobe) > 0.003) {
        this.ultimoLavaSobe = lavaSobe;
        for (const cm of this.chunkMeshes.values()) {
          if (cm.lavaMesh) cm.lavaMesh.position.y = lavaSobe;
        }
      }
    }
  }

  // ---------------------------------------------------------------------
  // Física de fluidos igual ao Minecraft: água ESCORRENDO de verdade.
  //
  // Antes só a água despejada do balde espalhava (sem nível e sem secar):
  // cavar embaixo ou do lado do rio/lago deixava bloco de água suspenso
  // no ar e parede de água parada na beira do buraco, sem escorrer.
  //
  // Agora: fonte (mar, rio, lagoa, balde) escorre para BAIXO primeiro
  // (cascata), depois para os lados enchendo o buraco, procurando a
  // descida mais perto (igual ao Minecraft); o nível baixa conforme se
  // afasta da fonte (superfície mais baixinha na malha); se tapar a
  // fonte, a água escorrida seca aos poucos até sumir. Lava é o mesmo
  // sistema, bem mais lento e alcançando menos (como já era).
  //
  // Leve para o Moto G9: só as células perto de onde mudou bloco/água
  // entram na fila (acordarFluidosAoRedor), cada uma atualiza no seu
  // ritmo (água 0,2 s, lava 1 s) e os chunks afetados são reconstruídos
  // uma vez por leva, não um por bloco. Uma varredura curtinha ao redor
  // do jogador (1x por segundo) acorda água suspensa antiga, de buraco
  // cavado antes desta física existir.
  // ---------------------------------------------------------------------

  private ehFluido(id: number): boolean {
    return id === BLOCK_IDS.WATER || id === BLOCK_IDS.LAVA;
  }

  /**
   * Água proibida (caverna seca ABSOLUTA — pedido do Gilberto,
   * 2026-12-11, depois do vídeo nadando na caverna em X -114, Z -75):
   * a regra antiga (y <= 17 + teto sólido na mesma coluna) tinha furos:
   * caverna em montanha (terreno h=34) com água acima de y17, coluna com
   * poço aberto sem teto, dimensões fora da regra e água salva cercada
   * que a varredura nunca acordava para secar. Regra nova, dura:
   *  - rio/mar/lagoa naturais (água acima do terreno da própria coluna,
   *    y > h) e canal da plantação/cocho (y 18) continuam normais;
   *  - embaixo do terreno (y <= h): y <= 16 é SEMPRE proibido (piso
   *    duro — nem buraco fundo enche abaixo de y16); acima disso, só
   *    buraco aberto ao céu (sem sólido por cima) pode ter água, que é
   *    a física escorrendo em buraco cavado na superfície;
   *  - dimensões (sem água natural): y <= 16 proibido e, acima, só sem
   *    teto sólido por cima.
   * Vale para geração, limpeza do mundo salvo, física, balde, edição
   * remota/online e colocação de bloco — nenhum caminho põe água aqui.
   */
  private aguaProibidaNaCelula(
    x: number, y: number, z: number, temSolidoAcima: boolean,
  ): boolean {
    if (y <= WORLD_Y_MIN) return false;
    if (this.dimension === 'overworld') {
      // Canal da plantação (sul e leste) e cocho da farm: y 18, superfície.
      if (y === BASE_GROUND_Y && (
        (x >= -24 && x <= 24 && z >= 24 && z <= 42) ||
        (x >= 28 && x <= 52 && z >= -20 && z <= -2) ||
        (x >= -39 && x <= -37 && z >= 25 && z <= 26)
      )) return false;
      // Lago gelado da Gruta Gelada: a agua embaixo do gelo
      // quebradico fica (excecao da caverna seca, e o lago da gruta).
      if (y === GRUTA_GELADA.y - 1 && Math.abs(x - GRUTA_GELADA.x) <= 7 &&
          Math.abs(z - GRUTA_GELADA.z) <= 6) return false;
      const h = getTerrainHeight(x, z);
      if (y > h) return false; // superfície: rio/mar/lagoa/balde no chão
      // Buraco ABERTO AO CÉU recebe água em qualquer altura, igual ao
      // Minecraft: cavar a margem/fundo do rio (y14) faz a água cair
      // pro buraco. Antes o piso duro y<=16 barrava isso e a água
      // ficava parede parada. Caverna de verdade tem TETO sólido por
      // cima — essa continua seca, inclusive abaixo de y16.
      return temSolidoAcima;
    }
    return temSolidoAcima;
  }

  private ehCelulaDeCaverna(x: number, y: number, z: number): boolean {
    if (y <= WORLD_Y_MIN) return false;
    // Atalhos sem varrer a coluna (rio/mar e piso duro decidem antes).
    if (this.aguaProibidaNaCelula(x, y, z, false)) return true;
    if (this.dimension === 'overworld' && y > getTerrainHeight(x, z)) return false;
    if (y === BASE_GROUND_Y && this.dimension === 'overworld') {
      // canal/cocho já retornou false acima; o resto decide pelo teto
    }
    for (let ty = y + 1; ty < WORLD_HEIGHT; ty++) {
      const id = this.getBlockAt(x, ty, z);
      if (
        BLOCK_DEFS[id]?.solid &&
        id !== BLOCK_IDS.LEAVES_GREEN &&
        id !== BLOCK_IDS.LEAVES_IPE_YELLOW &&
        id !== BLOCK_IDS.LEAVES_IPE_PURPLE
      ) {
        return this.aguaProibidaNaCelula(x, y, z, true);
      }
    }
    return false;
  }

  /** Nível para a malha: 0 = fonte, 1..7 = escorrendo, 8 = caindo. */
  private nivelFluidoParaMalha = (wx: number, wy: number, wz: number, blockId: number): number => {
    const cel = this.fluidCells.get(`${wx},${wy},${wz}`);
    if (!cel || cel.id !== blockId) return 0;
    return cel.caindo ? 8 : cel.nivel;
  };

  private metaFluido(x: number, y: number, z: number, id: number) {
    const cel = this.fluidCells.get(`${x},${y},${z}`);
    if (cel && cel.id === id) return cel;
    return null; // sem registro = fonte
  }

  private passoFluido(id: number): number {
    return id === BLOCK_IDS.WATER ? 1 : 2; // lava anda menos, igual ao Minecraft
  }

  private nivelMaxFluido(id: number): number {
    return id === BLOCK_IDS.WATER ? 7 : 6;
  }

  private atrasoFluido(id: number): number {
    return id === BLOCK_IDS.WATER ? 200 : 1000;
  }

  /** Bloco que a água/lava pode ocupar ao escorrer (ar e plantinha
   *  de terra). Planta D'AGUA (coral/alga/estrela) e cana da margem
   *  NAO: elas vivem dentro/na beira da agua (waterlogged igual
   *  Minecraft) e a agua escorrendo nao pode trocar a planta por
   *  bloco de agua — era isso que botava "blocos de agua nos matos
   *  d'agua" e apagava a alga/cana perto do jogador (16/12). */
  private fluidoPodeOcupar(id: number): boolean {
    return id === BLOCK_IDS.AIR || id === BLOCK_IDS.BROTO ||
      ehTocha(id) || id === BLOCK_IDS.TRILHO ||
      ehPlacaPressao(id) || ehFioBrasaViva(id) ||
      id === BLOCK_IDS.ARBUSTO_SECO ||
      CROP_BY_BLOCK[id] !== undefined ||
      id === BLOCK_IDS.PLANTA_DOURADA || id === BLOCK_IDS.COGUMELO_DOURADO ||
      id === BLOCK_IDS.PLANTA_SOMBRIA || id === BLOCK_IDS.COGUMELO_SOMBRIO;
  }

  private agendarFluido(x: number, y: number, z: number, id?: number, atrasoMs?: number) {
    if (y <= WORLD_Y_MIN || y >= WORLD_HEIGHT - 1) return;
    const bid = id ?? this.getBlockAt(x, y, z);
    if (!this.ehFluido(bid)) return;
    if (this.fluidQueue.size > 12000) return;
    const key = `${x},${y},${z}`;
    const at = performance.now() + (atrasoMs ?? this.atrasoFluido(bid));
    const atual = this.fluidQueue.get(key);
    if (!atual || at < atual.at) this.fluidQueue.set(key, { x, y, z, at });
  }

  /** Acorda o fluido num cubo 3x3x3 ao redor de onde um bloco mudou. */
  private acordarFluidosAoRedor(bx: number, by: number, bz: number) {
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        for (let dz = -1; dz <= 1; dz++) {
          const x = bx + dx;
          const y = by + dy;
          const z = bz + dz;
          const id = this.getBlockAt(x, y, z);
          if (this.ehFluido(id)) this.agendarFluido(x, y, z, id);
        }
      }
    }
  }

  private marcarChunkFluidoSujo(x: number, z: number) {
    const cx = Math.floor(x / CHUNK_SIZE);
    const cz = Math.floor(z / CHUNK_SIZE);
    this.fluidChunksSujos.add(this.chunkKey(cx, cz));
    const lx = ((x % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE;
    const lz = ((z % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE;
    if (lx === 0) this.fluidChunksSujos.add(this.chunkKey(cx - 1, cz));
    if (lx === CHUNK_SIZE - 1) this.fluidChunksSujos.add(this.chunkKey(cx + 1, cz));
    if (lz === 0) this.fluidChunksSujos.add(this.chunkKey(cx, cz - 1));
    if (lz === CHUNK_SIZE - 1) this.fluidChunksSujos.add(this.chunkKey(cx, cz + 1));
  }

  /**
   * Põe/troca um bloco de fluido sem reconstruir o chunk na hora (a leva
   * inteira reconstrói uma vez no fim) e avisa o servidor online.
   */
  private porBlocoFluido(
    x: number, y: number, z: number, blockId: number,
    meta: { id: number; nivel: number; caindo: boolean } | null,
  ): boolean {
    // Caverna seca absoluta: a física nunca põe água em célula
    // proibida (lava do fundo continua normal). Retorna false para
    // quem chamou NÃO reagendar a célula recusada — senão a água fica
    // tentando entrar na caverna para sempre, gastando CPU.
    if (blockId === BLOCK_IDS.WATER && this.ehCelulaDeCaverna(x, y, z)) return false;
    const key = `${x},${y},${z}`;
    if (meta) this.fluidCells.set(key, meta);
    else this.fluidCells.delete(key);
    this.salvarFluidos();
    if (this.getBlockAt(x, y, z) !== blockId) {
      // Fluido ocupando a base de cana/milho derruba a coluna de
      // cima junto — senão o topo fica flutuando sem crescimento.
      const atualFluido = this.getBlockAt(x, y, z);
      if (atualFluido === BLOCK_IDS.CANA_ACUCAR_BLOCO || atualFluido === BLOCK_IDS.CROP_MILHO) {
        let gy = y + 1;
        while (this.getBlockAt(x, gy, z) === atualFluido) {
          this.registrarEdicao(`${x},${gy},${z}`, BLOCK_IDS.AIR);
          const dataCima = this.chunkData.get(this.chunkKey(Math.floor(x / CHUNK_SIZE), Math.floor(z / CHUNK_SIZE)));
          if (dataCima) {
            const lx = ((x % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE;
            const lz = ((z % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE;
            dataCima[(gy * CHUNK_SIZE + lz) * CHUNK_SIZE + lx] = BLOCK_IDS.AIR;
          }
          this.sendWs({ type: 'block:set', x, y: gy, z, blockId: BLOCK_IDS.AIR });
          gy++;
        }
      }
      if (this.plantacoes.delete(`${this.dimension}|${key}`)) this.salvarPlantacoes();
      this.registrarEdicao(key, blockId);
      const cx = Math.floor(x / CHUNK_SIZE);
      const cz = Math.floor(z / CHUNK_SIZE);
      const data = this.chunkData.get(this.chunkKey(cx, cz));
      if (data) {
        const lx = ((x % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE;
        const lz = ((z % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE;
        data[((y - WORLD_Y_MIN) * CHUNK_SIZE + lz) * CHUNK_SIZE + lx] = blockId;
      }
      this.agendarSalvarEdicoes();
      this.sendWs({ type: 'block:set', x, y, z, blockId });
    }
    this.marcarChunkFluidoSujo(x, z);
    return true;
  }

  /**
   * Serializa um mapa para localStorage em fatias entre macrotasks:
   * mundo muito editado tem dezenas de milhares de edicoes e o
   * JSON.stringify inteiro de uma vez congelava a tela ao salvar.
   * So grava no fim, com a foto tirada no inicio.
   */
  private geracaoSaveFatias = new Map<string, number>();
  private salvarMapaEmFatias(
    chave: string,
    entradas: [string, string][],
    aoFalhar?: () => void,
  ) {
    // Token de geração: gravação antiga (lenta) terminando depois da
    // nova não pode sobrescrever edições recentes já salvas.
    const geracao = (this.geracaoSaveFatias.get(chave) ?? 0) + 1;
    this.geracaoSaveFatias.set(chave, geracao);
    const partes: string[] = ['{'];
    let i = 0;
    const passo = () => {
      if (this.geracaoSaveFatias.get(chave) !== geracao) return;
      const inicio = performance.now();
      while (i < entradas.length) {
        const [k, v] = entradas[i];
        partes.push(`${i > 0 ? ',' : ''}${JSON.stringify(k)}:${v}`);
        i++;
        if (i % 2000 === 0 && performance.now() - inicio > 3) break;
      }
      if (i < entradas.length) {
        window.setTimeout(passo, 0);
        return;
      }
      partes.push('}');
      try {
        localStorage.setItem(chave, partes.join(''));
      } catch {
        aoFalhar?.();
      }
    };
    passo();
  }

  private chaveEdits(dim: DimensionId, worldId = this.worldId): string {
    // Overworld mantém a chave antiga (compatibilidade); cada
    // dimensão tem a sua — editar na Sombria/Tesouro NÃO pode
    // sobrescrever as construções do mundo principal.
    return dim === 'overworld'
      ? `brasilcraft_edits_${worldId}`
      : `brasilcraft_edits_${worldId}_${dim}`;
  }
  private timersSaveEdits = new Map<string, number>();
  private agendarSalvarEdicoes() {
    if (this.playMode !== 'offline') return;
    // Captura dimensão/mapa/mundo AGORA: o timer lê depois, e entrar
    // num portal antes dos 600 ms gravava o mapa da outra dimensão
    // por cima do save do overworld.
    const dim = this.dimension;
    const mapa = this.blockEdits;
    const chave = this.chaveEdits(dim);
    const timerAnterior = this.timersSaveEdits.get(chave);
    if (timerAnterior) clearTimeout(timerAnterior);
    const timer = window.setTimeout(() => {
      this.timersSaveEdits.delete(chave);
      const entradas: [string, string][] = [];
      for (const [k, v] of mapa.entries()) entradas.push([k, String(v)]);
      this.salvarMapaEmFatias(chave, entradas, () => {
        // Sem espaço: guarda os blocos especiais e as edições mais
        // recentes, que são as que ele acabou de colocar.
        try {
          const especiais = new Set<number>([
            BLOCK_IDS.CHEST, BLOCK_IDS.FURNACE, BLOCK_IDS.GRILL,
            BLOCK_IDS.MESA_CONSTRUCAO, BLOCK_IDS.MESA_ENCANTAMENTO,
            BLOCK_IDS.BED, BLOCK_IDS.BED_CABECEIRA, BLOCK_IDS.PORTA,
            BLOCK_IDS.PORTA_CIMA,
          ]);
          const obj: Record<string, number> = {};
          for (const [k, v] of mapa.entries()) if (especiais.has(v)) obj[k] = v;
          for (const [k, v] of [...mapa.entries()].slice(-20000)) obj[k] = v;
          localStorage.setItem(chave, JSON.stringify(obj));
        } catch {
          // Storage cheio de verdade: segue o jogo sem salvar.
        }
      });
    }, 600);
    this.timersSaveEdits.set(chave, timer);
  }

  private salvarFluidos() {
    if (this.playMode !== 'offline') return;
    if (this.fluidSaveTimer) clearTimeout(this.fluidSaveTimer);
    // Captura dimensão/mundo/células AGORA (trocar de portal/mundo
    // antes do timer gravava fluido no save errado).
    const dim = this.dimension;
    const worldId = this.worldId;
    const celulas = this.fluidCells;
    this.fluidSaveTimer = window.setTimeout(() => {
      const todas: [string, string][] = [];
      for (const [k, v] of celulas.entries()) {
        todas.push([k, `[${v.id},${v.nivel},${v.caindo ? 1 : 0}]`]);
      }
      // Teto alto guardando as MAIS RECENTES: célula descartada volta
      // sem meta e vira fonte infinita ao reentrar no mundo.
      const entradas = todas.slice(-40000);
      this.salvarMapaEmFatias(`brasilcraft_fluidos_${worldId}_${dim}`, entradas, () => {
        // Sem espaço: guarda ao menos as últimas 8 mil em vez de
        // perder todos os níveis de uma vez.
        try {
          const obj: Record<string, unknown> = {};
          for (const [k, v] of entradas.slice(-8000)) obj[k] = JSON.parse(v);
          localStorage.setItem(`brasilcraft_fluidos_${worldId}_${dim}`, JSON.stringify(obj));
        } catch { /* storage cheio de verdade: segue o jogo */ }
      });
    }, 600);
  }

  private carregarFluidos() {
    this.fluidCells = new Map();
    if (this.playMode !== 'offline') return;
    try {
      const raw = localStorage.getItem(
        `brasilcraft_fluidos_${this.worldId}_${this.dimension}`,
      );
      if (!raw) return;
      const parsed = JSON.parse(raw) as Record<string, [number, number, number]>;
      for (const [k, v] of Object.entries(parsed)) {
        // Caverna seca absoluta: nível de água salvo em célula proibida
        // não volta — senão ele recria a água da caverna ao reentrar.
        if (Array.isArray(v) && v[0] === BLOCK_IDS.WATER) {
          const [fx, fy, fz] = k.split(',').map(Number);
          if (this.ehCelulaDeCaverna(fx, fy, fz)) continue;
        }
        if (Array.isArray(v) && this.ehFluido(v[0])) {
          this.fluidCells.set(k, {
            id: v[0],
            nivel: Math.max(1, Math.min(7, v[1] | 0)),
            caindo: v[2] === 1,
          });
        }
      }
    } catch {
      // Ignore corrupt fluid levels
    }
  }

  /** Distância até a descida (buraco) numa direção, igual ao Minecraft. */
  private distanciaDescidaFluido(
    x: number, y: number, z: number, dx: number, dz: number, id: number,
  ): number {
    for (let i = 1; i <= 4; i++) {
      const nx = x + dx * i;
      const nz = z + dz * i;
      const cel = this.getBlockAt(nx, y, nz);
      if (!this.fluidoPodeOcupar(cel) && cel !== id) return Number.POSITIVE_INFINITY;
      const abaixo = this.getBlockAt(nx, y - 1, nz);
      if (this.fluidoPodeOcupar(abaixo)) return i;
    }
    return Number.POSITIVE_INFINITY;
  }

  private atualizarCelulaFluido(x: number, y: number, z: number) {
    const id = this.getBlockAt(x, y, z);
    if (!this.ehFluido(id)) {
      this.fluidCells.delete(`${x},${y},${z}`);
      return;
    }
    // Água que já estiver dentro da caverna (mundo antigo, escorrida
    // antes desta regra) seca e some — caverna sem água por completo.
    if (id === BLOCK_IDS.WATER && this.ehCelulaDeCaverna(x, y, z)) {
      this.porBlocoFluido(x, y, z, BLOCK_IDS.AIR, null);
      this.acordarFluidosAoRedor(x, y, z);
      return;
    }
    // FARM DE PEDRA (pedido do Gilberto): água e lava encostando uma
    // na outra viram BLOCO DE PEDRA no meio. Quem solidifica é a
    // célula ESCORRENDO (com meta), nunca a fonte: quebrou a pedra,
    // a água/lava escorre pro meio de novo e nasce outra pedra,
    // infinita, sem gastar o balde das fontes. Só fonte encostando
    // direto em fonte (sem meio) vira PEDRA VULCÂNICA (basalto) do
    // lado da lava, igual obsidiana do Minecraft — a água fica.
    {
      const outro = id === BLOCK_IDS.LAVA ? BLOCK_IDS.WATER : BLOCK_IDS.LAVA;
      const vizinhos: [number, number, number][] = [
        [x, y + 1, z], [x, y - 1, z], [x + 1, y, z],
        [x - 1, y, z], [x, y, z + 1], [x, y, z - 1],
      ];
      const encostados = vizinhos.filter(([vx, vy, vz]) => this.getBlockAt(vx, vy, vz) === outro);
      if (encostados.length > 0) {
        const euSouFonte = !this.metaFluido(x, y, z, id);
        const outroEscorrendo = encostados.some(
          ([vx, vy, vz]) => this.metaFluido(vx, vy, vz, outro) !== null,
        );
        if (!euSouFonte) {
          this.porBlocoFluido(x, y, z, BLOCK_IDS.STONE, null);
          this.acordarFluidosAoRedor(x, y, z);
          return;
        }
        if (outroEscorrendo) {
          // Sou fonte: quem vira pedra é o outro escorrendo; acordo
          // ele pra solidificar no meio sem eu ser consumido.
          for (const [vx, vy, vz] of encostados) this.agendarFluido(vx, vy, vz, outro);
        } else if (id === BLOCK_IDS.LAVA) {
          this.porBlocoFluido(x, y, z, BLOCK_IDS.BASALT, null);
          this.acordarFluidosAoRedor(x, y, z);
          return;
        }
      }
    }
    const passo = this.passoFluido(id);
    const maximo = this.nivelMaxFluido(id);
    let meta = this.metaFluido(x, y, z, id);
    const dirs: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1]];

    if (meta) {
      // Água escorrendo entre duas fontes e apoiada vira fonte nova
      // (regra do Minecraft: é assim que o lago se refaz ao tirar balde).
      const abaixoId = this.getBlockAt(x, y - 1, z);
      if (id === BLOCK_IDS.WATER && !meta.caindo) {
        let fontes = 0;
        for (const [dx, dz] of dirs) {
          if (this.getBlockAt(x + dx, y, z + dz) === id &&
              !this.metaFluido(x + dx, y, z + dz, id)) fontes++;
        }
        const apoiada = abaixoId === id && !this.metaFluido(x, y - 1, z, id);
        if (fontes >= 2 && (apoiada || (!this.fluidoPodeOcupar(abaixoId) && abaixoId !== id))) {
          this.porBlocoFluido(x, y, z, id, null);
          meta = null;
        }
      }
    }

    if (meta) {
      // Confere o abastecimento: em cima tem o mesmo fluido (cascata) ou
      // do lado tem fluido mais forte (nível menor)?
      const acimaId = this.getBlockAt(x, y + 1, z);
      let nivelDesejado: number | null = null;
      let caindoDesejado = false;
      if (acimaId === id) {
        nivelDesejado = 0;
        caindoDesejado = true;
      } else {
        let melhor = Number.POSITIVE_INFINITY;
        for (const [dx, dz] of dirs) {
          const vizId = this.getBlockAt(x + dx, y, z + dz);
          if (vizId !== id) continue;
          const vizMeta = this.metaFluido(x + dx, y, z + dz, id);
          const vizNivel = vizMeta ? (vizMeta.caindo ? 0 : vizMeta.nivel) : 0;
          if (vizNivel < melhor) melhor = vizNivel;
        }
        if (melhor + passo <= maximo) nivelDesejado = melhor + passo;
      }

      const atrasoSecagem = id === BLOCK_IDS.WATER ? 60 : 250;
      if (nivelDesejado === null) {
        // Fonte tampada/removida: seca aos poucos, nível por nível,
        // até sumir — e acorda os vizinhos para secarem atrás.
        if (meta.nivel < maximo) {
          this.porBlocoFluido(x, y, z, id, {
            id, nivel: Math.min(maximo, meta.nivel + passo), caindo: false,
          });
          this.agendarFluido(x, y, z, id, atrasoSecagem);
        } else {
          this.porBlocoFluido(x, y, z, BLOCK_IDS.AIR, null);
        }
        this.acordarFluidosAoRedor(x, y, z);
        return;
      }
      if (nivelDesejado > meta.nivel) {
        // Abastecimento enfraqueceu (fonte recolhida/tampada): sobe o
        // nível e NÃO espalha de volta — espalhar reabastecia o
        // vizinho mais fraco e a água ficava viva pingando por
        // ~15 s. Igual ao Minecraft, recua nível por nível e some.
        meta = { id, nivel: nivelDesejado, caindo: false };
        this.porBlocoFluido(x, y, z, id, meta);
        this.acordarFluidosAoRedor(x, y, z);
        this.agendarFluido(x, y, z, id, atrasoSecagem);
        return;
      }
      if (nivelDesejado !== meta.nivel || caindoDesejado !== meta.caindo) {
        meta = { id, nivel: nivelDesejado, caindo: caindoDesejado };
        this.porBlocoFluido(x, y, z, id, meta);
        this.acordarFluidosAoRedor(x, y, z);
      }
    }

    // --- Escorrer: para baixo primeiro (cascata) ---
    const abaixoId = this.getBlockAt(x, y - 1, z);
    let desceu = false;
    if (this.fluidoPodeOcupar(abaixoId)) {
      desceu = this.porBlocoFluido(x, y - 1, z, id, { id, nivel: 0, caindo: true });
      if (desceu) this.agendarFluido(x, y - 1, z, id);
    } else if (abaixoId === id) {
      const abaixoMeta = this.metaFluido(x, y - 1, z, id);
      if (abaixoMeta && !abaixoMeta.caindo) {
        // Caiu em cima de água escorrendo: vira cascata e enche de verdade.
        if (this.porBlocoFluido(x, y - 1, z, id, { id, nivel: 0, caindo: true })) {
          this.agendarFluido(x, y - 1, z, id);
        }
      }
      desceu = true;
    }

    // --- Depois para os lados, enchendo o buraco ---
    // Fonte espalha mesmo descendo; água escorrendo/caindo só espalha
    // quando está apoiada (senão é cascata, não parede de água).
    const nivelAtual = meta ? (meta.caindo ? 0 : meta.nivel) : 0;
    if (desceu && meta) return;
    const novoNivel = nivelAtual + passo;
    if (novoNivel > maximo) return;

    const candidatas: { dx: number; dz: number; descida: number }[] = [];
    for (const [dx, dz] of dirs) {
      const nx = x + dx;
      const nz = z + dz;
      const vizId = this.getBlockAt(nx, y, nz);
      const podeEntrar = this.fluidoPodeOcupar(vizId) ||
        (vizId === id && (() => {
          const m = this.metaFluido(nx, y, nz, id);
          return m !== null && !m.caindo && m.nivel > novoNivel;
        })());
      if (!podeEntrar) continue;
      candidatas.push({
        dx, dz,
        descida: this.distanciaDescidaFluido(x, y, z, dx, dz, id),
      });
    }
    if (candidatas.length === 0) return;
    // Igual ao Minecraft: procura a descida mais perto (até 4 blocos) e
    // só escorre para esse lado; sem descida perto, espalha para todos.
    const menorDescida = Math.min(...candidatas.map((c) => c.descida));
    for (const c of candidatas) {
      if (menorDescida !== Number.POSITIVE_INFINITY && c.descida !== menorDescida) continue;
      const nx = x + c.dx;
      const nz = z + c.dz;
      if (this.porBlocoFluido(nx, y, nz, id, { id, nivel: novoNivel, caindo: false })) {
        this.agendarFluido(nx, y, nz, id);
      }
    }
  }

  private atualizarFluidos(dt: number) {
    // Varredura curtinha ao redor do jogador: acorda água suspensa de
    // buraco cavado antes desta física (o vídeo do Gilberto) sem varrer
    // o mundo. Só água — lava do vulcão não acorda sozinha.
    // Em fatias por coluna (anti-congelamento): antes eram ~10 mil
    // células lidas num frame só a cada 1,4 s, e a leitura ainda podia
    // GERAR chunk novo no meio do frame.
    if (!this.menuOpen) {
      if (this.fluidScanColuna < 0) {
        this.fluidScanTimer -= dt;
        if (this.fluidScanTimer <= 0) {
          this.fluidScanTimer = this.modoOtimizacao ? 2 : 1.4;
          this.fluidScanCentro = {
            x: Math.floor(this.pos.x),
            y: Math.floor(this.pos.y),
            z: Math.floor(this.pos.z),
            raio: this.modoOtimizacao ? 7 : 9,
          };
          this.fluidScanColuna = 0;
        }
      }
      if (this.fluidScanColuna >= 0 && this.fluidScanCentro) {
        const { x: px, y: py, z: pz, raio } = this.fluidScanCentro;
        const lado = raio * 2 + 1;
        const totalColunas = lado * lado;
        const inicioScan = performance.now();
        while (this.fluidScanColuna < totalColunas) {
          const col = this.fluidScanColuna++;
          const x = px - raio + (col % lado);
          const z = pz - raio + Math.floor(col / lado);
          for (let y = py - 14; y <= py + 14; y++) {
            if (y <= WORLD_Y_MIN || y >= WORLD_HEIGHT - 1) continue;
            const fluidoAqui = this.getBlockAtSemGerar(x, y, z);
            if (fluidoAqui !== BLOCK_IDS.WATER && fluidoAqui !== BLOCK_IDS.LAVA) continue;
            // Caverna seca absoluta: água em célula proibida acorda
            // para secar mesmo cercada de água/parede (caverna inundada
            // do vídeo nunca acordava e ficava lá para sempre).
            if (fluidoAqui === BLOCK_IDS.WATER && this.ehCelulaDeCaverna(x, y, z)) {
              this.agendarFluido(x, y, z, BLOCK_IDS.WATER);
              continue;
            }
            // Agua E lava suspensas acordam: quebrou bloco do lado ou
            // embaixo (rio, lago, mar, caverna, poca de lava), o
            // liquido escorre pra baixo primeiro e depois pros lados.
            const abaixo = this.getBlockAtSemGerar(x, y - 1, z);
            if (this.fluidoPodeOcupar(abaixo) || this.fluidCells.has(`${x},${y},${z}`)) {
              this.agendarFluido(x, y, z, fluidoAqui);
              continue;
            }
            for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
              if (this.fluidoPodeOcupar(this.getBlockAtSemGerar(x + dx, y, z + dz))) {
                this.agendarFluido(x, y, z, fluidoAqui);
                break;
              }
            }
          }
          if (performance.now() - inicioScan > 0.6) break;
        }
        if (this.fluidScanColuna >= totalColunas) {
          this.fluidScanColuna = -1;
          this.fluidScanCentro = null;
        }
      }
    }

    if (this.fluidQueue.size > 0) {
      // Orcamento de tempo (nao so contagem): celula cara nao pode
      // estourar o frame, e sem copiar o mapa inteiro a cada frame.
      const agora = performance.now();
      let processadas = 0;
      for (const [key, cel] of this.fluidQueue) {
        if (processadas >= 96) break;
        // Fluido 16/12: teto menor — na caverna o fluido deu pico de
        // 41 ms num frame so (engasgo sentido nas 3 cameras).
        if (processadas > 0 && performance.now() - agora > 1.4) break;
        if (cel.at > agora) continue;
        this.fluidQueue.delete(key);
        this.atualizarCelulaFluido(cel.x, cel.y, cel.z);
        processadas++;
      }
    }
    // Chunk afetado pelo fluido remonta em fatias na fila de remesh
    // (antes todos os chunks sujos remontavam inteiros no mesmo frame).
    if (this.fluidChunksSujos.size > 0) {
      for (const key of this.fluidChunksSujos) {
        const [cx, cz] = key.split(',').map(Number);
        this.agendarRemesh(cx, cz);
      }
      this.fluidChunksSujos.clear();
    }
  }

  // Monitor de FPS: se o jogo ficar abaixo de ~24 FPS por 2 s, baixa um
  // nível temporário; se ficar acima de ~50 FPS, volta um nível. Só mexe
  // no temporário — nunca na escolha salva do jogador.
  private monitorarFps(dtReal: number) {
    // dt REAL entre frames (sem o teto de 0,05 da física): antes um
    // frame de 100 ms contava como 50 ms, o FPS parecia o dobro e a
    // qualidade automática reagia tarde — era parte do "tá lagado".
    if (dtReal > 0) {
      // FPS visível: janela de 0,5 s pelo relógio real, escrito
      // direto no DOM (sem re-renderizar o React/HUD).
      this.fpsVisivelFrames++;
      this.fpsVisivelTempo += dtReal;
      if (this.fpsVisivelTempo >= 0.5) {
        this.fpsVisivel = Math.round(this.fpsVisivelFrames / this.fpsVisivelTempo);
        this.fpsVisivelFrames = 0;
        this.fpsVisivelTempo = 0;
        const el = document.getElementById('fps-visivel');
        if (el) el.textContent = `${this.fpsVisivel} FPS`;
      }
    }
    if (this.modoOtimizacao || this.menuOpen || dtReal <= 0) return;
    dtReal = Math.min(dtReal, 0.5); // teto só para a qualidade automática
    // Reacao rapida em travamento, sem prender no borrao: o gatilho
    // antigo (frame >24 ms) disparava a 24 FPS e derrubava ate 0.5, e
    // a volta exigia >52 FPS. Agora alivia em degraus maiores e mais
    // rapidos quando trava de verdade, com piso de 0.8, e volta ao
    // nitido com FPS que o Moto G9 alcanca (>=25).
    this.frameMsEma = this.frameMsEma * 0.82 + dtReal * 1000 * 0.18;
    if (this.frameMsEma > 50 && dtReal * 1000 > 45) this.framesLentosSeguidos++;
    else this.framesLentosSeguidos = 0;
    const agoraMs = performance.now();
    if (this.framesLentosSeguidos >= 4 && agoraMs - this.ultimoAjusteRapidoEm > 800) {
      this.ultimoAjusteRapidoEm = agoraMs;
      this.framesLentosSeguidos = 0;
      // Ordem nova (17/12): encurta a distância de render PRIMEIRO
      // (autoNivel tira 1 anel de chunk por nível, névoa esconde) e
      // só depois mexe na resolução. Borrar era o que ele odiava e
      // não resolvia: o peso era chunk/entidade desenhando.
      if (this.autoNivel < 2) {
        this.autoNivel++;
        this.aplicarQualidade();
      } else if (this.escalaDinamica > 0.85) {
        this.escalaDinamica = Math.max(0.85, this.escalaDinamica - 0.05);
        this.aplicarQualidade();
      }
    }
    this.fpsFrames++;
    this.fpsTempo += dtReal;
    if (this.fpsTempo < 0.9) return;
    const fps = this.fpsFrames / this.fpsTempo;
    this.fpsFrames = 0;
    this.fpsTempo = 0;
    const alvo = this.configRender.fpsMaximo > 0 ? this.configRender.fpsMaximo : 60;
    if (fps < 18) {
      // Travando de verdade: distância mínima automática de uma vez
      // (raio -2), resolução só um tiquinho. Sem virar borrão.
      this.autoNivel = 2;
      this.escalaDinamica = Math.min(this.escalaDinamica, 0.85);
      this.fpsJanelasBoas = 0;
      this.aplicarQualidade();
    } else if (fps < 25) { // fps-mobile 21/12: reage antes de despencar (era 22)
      // Abaixo de 22 FPS encurta um anel; entre 22 e 25 segura
      // (histerese). Resolução é o último recurso, piso 0.85.
      if (this.autoNivel < 2) this.autoNivel++;
      else if (this.escalaDinamica > 0.85) this.escalaDinamica = Math.max(0.85, this.escalaDinamica - 0.05);
      this.fpsJanelasBoas = 0;
      this.aplicarQualidade();
    } else if (fps < 30 && this.frameMsEma > 36 && this.autoNivel < 1) {
      // FPS médio ok mas frame engasgando: um anel a menos resolve
      // o pico sem borrar nada.
      this.autoNivel = 1;
      this.fpsJanelasBoas = 0;
      this.aplicarQualidade();
    } else if (fps >= (alvo <= 30 ? 23 : 25) && (this.autoNivel > 0 || this.escalaDinamica < 1)) {
      this.fpsJanelasBoas++;
      // Otimizado-live 17/12: 4 janelas boas seguidas (~3,6 s) pra
      // voltar um degrau. Com 2, a qualidade ia e voltava sem parar
      // (redimensiona canvas + mexe em sombra = engasgo periodico
      // nas 3 cameras, bem o travamento relatado).
      if (this.fpsJanelasBoas >= 4) {
        // Volta o nitido em degraus com FPS que o aparelho alcanca:
        // primeiro resolucao, depois nivel.
        if (this.escalaDinamica < 1) this.escalaDinamica = Math.min(1, this.escalaDinamica + 0.05);
        else if (this.autoNivel > 0) this.autoNivel--;
        this.fpsJanelasBoas = 0;
        this.aplicarQualidade();
      }
    } else {
      this.fpsJanelasBoas = 0;
    }
  }

  public getTotalDefense(): number {
    let def = 0;
    for (const id of [this.armor.helmet, this.armor.chestplate, this.armor.leggings, this.armor.boots]) {
      const info = getItemInfo(id);
      if (info?.defense) def += info.defense;
    }
    for (const id of [this.armor.helmet, this.armor.chestplate, this.armor.leggings, this.armor.boots]) {
      const nvProt = this.nivelEnc(id, 'protecao');
      if (nvProt > 0) def += nvProt + 1;
      def += this.nivelEnc(id, 'forca_cachoeira'); // Cristal fundido na armadura
    }
    const offInfo = getItemInfo(this.offhandItem);
    if (offInfo?.kind === 'shield' && offInfo.defense) def += offInfo.defense;
    else {
      const mainInfo = getItemInfo(this.heldBlock);
      if (mainInfo?.kind === 'shield' && mainInfo.defense) def += mainInfo.defense;
    }
    return def;
  }

  public setArmor(armor: ArmorLoadout) {
    this.armor = { ...armor };
    this.localCharRig.setArmor(this.armor);
    this.pushHudSnapshot(true);
  }

  private clearDynamicEntities() {
    for (const id of Array.from(this.droppedItems.keys())) {
      this.removeDroppedItem(id);
    }
    for (const m of this.mobs) {
      this.scene.remove(m.rig.group); descartarGrupo(m.rig.group);
    }
    this.mobs = [];
    for (const vid of Array.from(this.vehicles.keys())) {
      const rig = this.vehicleRigs.get(vid);
      if (rig) { this.scene.remove(rig.group); descartarGrupo(rig.group); }
    }
    this.vehicles.clear();
    this.vehicleRigs.clear();
    this.vehicleTargets.clear();
    this.activeVehicleId = null;

    for (const pid of Array.from(this.remotePlayers.keys())) {
      this.removeRemotePlayer(pid);
    }
  }

  private seedOfflineVehicles() {
    const starters: VehicleState[] = [
      { id: 'veh-lancha-praia', type: 'lancha', x: 75, y: 14.1, z: 7, yaw: Math.PI * 0.5, pitch: 0, roll: 0, speed: 0, color: '#0ea5e9', driverId: null },
      { id: 'veh-navio-praia', type: 'navio_explorador', x: 79, y: 14.1, z: -3, yaw: Math.PI * 0.45, pitch: 0, roll: 0, speed: 0, color: '#92400e', driverId: null },
      { id: 'veh-lancha-amazonia', type: 'lancha', x: 18, y: 14.1, z: -65, yaw: Math.PI * 0.5, pitch: 0, roll: 0, speed: 0, color: '#eab308', driverId: null },
    ];
    for (const v of starters) {
      this.upsertVehicle(v, true);
    }
  }

  /**
   * Coloca (ou recoloca) a cama 3D do Gilberto em cada casa da vila.
   * Cores por casa, na ordem da lista: vermelha, azul, verde, amarela,
   * roxa e ciano. A cama fica encostada na parede do fundo, no lugar do
   * antigo bloco BED: ocupa (x+1, z+1) e (x+1, z+2) da casa, com o
   * travesseiro virado para a parede (rotação de 180°), em cima do piso
   * de madeira (y = 19). É só visual — não é bloco sólido, então o
   * jogador não trava nem treme ao passar por ela.
   */
  private chaveCamasQuebradas() {
    return `brasilcraft_camas_quebradas_${this.worldId}`;
  }

  private carregarCamasQuebradas() {
    try {
      const raw = localStorage.getItem(this.chaveCamasQuebradas());
      this.camasQuebradas = new Set(raw ? (JSON.parse(raw) as string[]) : []);
    } catch {
      this.camasQuebradas = new Set();
    }
  }

  private salvarCamasQuebradas() {
    try {
      localStorage.setItem(this.chaveCamasQuebradas(), JSON.stringify(Array.from(this.camasQuebradas)));
    } catch {
      // Storage full fallback
    }
  }

  // --- Baús de madeira: guardar/tirar itens (todos os baús abrem) ---
  private chaveBaus() {
    return `brasilcraft_baus_${this.worldId}`;
  }

  private carregarBaus() {
    try {
      const raw = localStorage.getItem(this.chaveBaus());
      const parsed = raw ? (JSON.parse(raw) as Record<string, Record<string, number>>) : {};
      this.bausGuardados = new Map(
        Object.entries(parsed).map(([k, itens]) => {
          const convertidos: Record<number, number> = {};
          for (const [idBruto, qtdBruta] of Object.entries(itens || {})) {
            // Telhado inclinado removido: item guardado no bau vira
            // o bloco cheio equivalente, somando com o que ja tiver.
            const id = telhadoEquivalente(Number(idBruto));
            const qtd = Math.floor(Number(qtdBruta));
            if (id > 0 && qtd > 0) convertidos[id] = (convertidos[id] || 0) + qtd;
          }
          return [k, convertidos] as [string, Record<number, number>];
        }),
      );
      if (Object.values(parsed).some((itens) =>
        Object.keys(itens || {}).some((id) => ehTelhado(Number(id))))) {
        this.salvarBaus();
      }
    } catch {
      this.bausGuardados = new Map();
    }
  }

  private salvarBaus() {
    try {
      const obj: Record<string, Record<number, number>> = {};
      for (const [k, itens] of this.bausGuardados.entries()) {
        const limpos = Object.fromEntries(Object.entries(itens).filter(([, qtd]) => qtd > 0));
        if (Object.keys(limpos).length > 0) obj[k] = limpos;
      }
      localStorage.setItem(this.chaveBaus(), JSON.stringify(obj));
    } catch {
      // Storage full fallback
    }
  }

  /** Chave única do baú: dimensão + posição do bloco. */
  private bauKey(x: number, y: number, z: number): string {
    return `${this.dimension}:${x},${y},${z}`;
  }

  /** Posicao a partir da chave do bau (dim:x,y,z). */
  private posDaChaveBau(bauKey: string): { dim: string; x: number; y: number; z: number } | null {
    const partes = bauKey.split(':');
    if (partes.length < 2) return null;
    const [x, y, z] = partes[1].split(',').map(Number);
    if (![x, y, z].every(Number.isFinite)) return null;
    return { dim: partes[0], x, y, z };
  }

  /** Outra metade do bau duplo (bau encostado do lado), se houver.
   *  So vale na dimensao atual, onde da pra ler o bloco vizinho. */
  private parceiroBau(x: number, y: number, z: number): [number, number, number] | null {
    if (this.getBlockAt(x, y, z) !== BLOCK_IDS.CHEST) return null;
    for (const [dx, dz] of [[-1, 0], [0, -1], [1, 0], [0, 1]] as const) {
      if (this.getBlockAt(x + dx, y, z + dz) === BLOCK_IDS.CHEST) {
        return [x + dx, y, z + dz];
      }
    }
    return null;
  }

  /** Chave canonica do bau (a menor das duas metades do duplo). */
  private chaveCanonicaBau(bauKey: string): string {
    const pos = this.posDaChaveBau(bauKey);
    if (!pos || pos.dim !== this.dimension) return bauKey;
    const par = this.parceiroBau(pos.x, pos.y, pos.z);
    if (!par) return bauKey;
    const outra = this.bauKey(par[0], par[1], par[2]);
    return bauKey < outra ? bauKey : outra;
  }

  /** E bau duplo? (duas metades encostadas) */
  public bauEhDuplo(bauKey: string): boolean {
    const pos = this.posDaChaveBau(bauKey);
    return Boolean(pos && pos.dim === this.dimension &&
      this.parceiroBau(pos.x, pos.y, pos.z));
  }

  /** Capacidade em pilhas: bau simples 27, duplo 54 (Minecraft). */
  public capacidadeBau(bauKey: string): number {
    return this.bauEhDuplo(bauKey) ? 54 : 27;
  }

  /** Pilhas ocupadas por um conteudo (pilha de 64; ferramenta 1). */
  public pilhasDoConteudo(itens: Record<number, number>): number {
    let pilhas = 0;
    for (const [id, qtd] of Object.entries(itens)) {
      if (qtd > 0) pilhas += Math.ceil(qtd / tamanhoDaPilha(Number(id)));
    }
    return pilhas;
  }

  /** Quantos deste item ainda cabem no bau (respeita pilhas). */
  public quantoCabeNoBau(bauKey: string, itemId: number): number {
    const itens = this.itensDoBau(bauKey);
    const tam = tamanhoDaPilha(itemId);
    const jaTem = itens[itemId] || 0;
    const espacoNaPilha = jaTem > 0 ? (tam - (jaTem % tam)) % tam : 0;
    const pilhasLivres = Math.max(0, this.capacidadeBau(bauKey) - this.pilhasDoConteudo(itens));
    return espacoNaPilha + pilhasLivres * tam;
  }

  /** Guarda item no bau respeitando a capacidade. Devolve quantos entraram. */
  public guardarNoBau(bauKey: string, itemId: number, quantidade: number): number {
    const cabe = Math.min(quantidade, this.quantoCabeNoBau(bauKey, itemId));
    if (cabe <= 0) return 0;
    const itens = this.itensDoBau(bauKey);
    itens[itemId] = (itens[itemId] || 0) + cabe;
    this.definirItensDoBau(bauKey, itens);
    return cabe;
  }

  /** Itens guardados num baú (cópia — o App devolve com definirItensDoBau).
   *  Bau duplo: junta as duas metades e normaliza o save numa chave
   *  so (a canonica), sem perder item de save antigo. */
  public itensDoBau(bauKey: string): Record<number, number> {
    const pos = this.posDaChaveBau(bauKey);
    if (!pos || pos.dim !== this.dimension) {
      return { ...(this.bausGuardados.get(bauKey) || {}) };
    }
    const par = this.parceiroBau(pos.x, pos.y, pos.z);
    if (!par) return { ...(this.bausGuardados.get(bauKey) || {}) };
    const outraKey = this.bauKey(par[0], par[1], par[2]);
    const canonica = bauKey < outraKey ? bauKey : outraKey;
    const secundaria = canonica === bauKey ? outraKey : bauKey;
    const junto: Record<number, number> = { ...(this.bausGuardados.get(canonica) || {}) };
    const resto = this.bausGuardados.get(secundaria);
    if (resto && Object.keys(resto).length > 0) {
      for (const [id, qtd] of Object.entries(resto)) {
        if (qtd > 0) junto[Number(id)] = (junto[Number(id)] || 0) + qtd;
      }
      this.bausGuardados.set(canonica, junto);
      this.bausGuardados.delete(secundaria);
      this.salvarBaus();
    }
    return { ...junto };
  }

  // =====================================================================
  // Vitrola de Forró (pedido do Gilberto): colocada em casa encostada
  // num baú, toca EM SEQUÊNCIA os discos guardados nele, passando pro
  // próximo sozinha. Tocar nela liga/desliga; o nome do disco aparece
  // na tela; o volume cai com a distância; quebrar a vitrola ou o baú
  // (ou sair do mundo) para a música.
  // =====================================================================

  /** Baú encostado na vitrola (6 lados), se houver. */
  private bauEncostadoNaVitrola(x: number, y: number, z: number): string | null {
    for (const [dx, dy, dz] of [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0], [0, -1, 0]] as const) {
      const b = this.getBlockAt(x + dx, y + dy, z + dz);
      if (b === BLOCK_IDS.CHEST || b === BLOCK_IDS.CARRINHO_BAU) {
        return this.bauKey(x + dx, y + dy, z + dz);
      }
    }
    return null;
  }

  /** Vitrola mirando (bloco alvo), se houver. */
  private vitrolaNaMira(): { x: number; y: number; z: number } | null {
    if (!this.targetBlock || !this.alvoNoAlcance()) return null;
    const { x, y, z } = this.targetBlock;
    return this.getBlockAt(x, y, z) === BLOCK_IDS.VITROLA ? { x, y, z } : null;
  }

  /** Liga/desliga a vitrola na posição (toque, E, botão do HUD). */
  public alternarVitrola(x: number, y: number, z: number): boolean {
    if (this.getBlockAt(x, y, z) !== BLOCK_IDS.VITROLA) return false;
    this.handSwing = 1.0;
    const atual = this.vitrolaPos;
    if (atual && atual.x === x && atual.y === y && atual.z === z && atual.dim === this.dimension) {
      this.pararVitrola();
      this.callbacks.onPlayerStatusMsg?.('🎵 Vitrola desligada.');
      this.pushHudSnapshot(true);
      return true;
    }
    const bauKey = this.bauEncostadoNaVitrola(x, y, z);
    if (!bauKey) {
      this.callbacks.onPlayerStatusMsg?.(
        '🎵 A vitrola precisa de um baú encostado nela: coloque o baú do ladinho, guarde os discos dentro e toque na vitrola!',
      );
      return true;
    }
    // Baú de estrutura ainda não aberto já nasce com o disco dele.
    this.semearLootDaMina(bauKey);
    this.semearLivroNasCasas(bauKey);
    this.semearDiscosExploracao(bauKey);
    const discos = discosDoBau(this.itensDoBau(bauKey));
    if (discos.length === 0) {
      this.callbacks.onPlayerStatusMsg?.(
        '🎵 O baú encostado não tem disco nenhum. Ache discos explorando (vila, sertão, Capital, mina, navio...) e guarde no baú!',
      );
      return true;
    }
    this.vitrolaPos = { x, y, z, dim: this.dimension, bauKey };
    this.vitrolaTocador.onTrocarDisco = (disco, indice, total) => {
      this.callbacks.onPlayerStatusMsg?.(
        `🎵 Tocando na vitrola (${indice + 1}/${total}): ${disco.nome.replace('Disco: ', '')} — ${disco.estilo}`,
      );
      this.atualizarDiscoGirando(disco.rotulo);
      this.pushHudSnapshot(true);
    };
    if (!this.vitrolaTocador.iniciar(discos)) {
      this.vitrolaPos = null;
      return true;
    }
    this.mostrarDiscoGirando(x, y, z, discos[0].rotulo);
    this.atualizarVolumeVitrola();
    this.pushHudSnapshot(true);
    return true;
  }

  /** Liga/desliga pela chave "x,y,z" do prompt do HUD. */
  public alternarVitrolaNaChave(key: string): void {
    const [x, y, z] = key.split(',').map(Number);
    if ([x, y, z].every(Number.isFinite)) this.alternarVitrola(x, y, z);
  }

  private pararVitrola(): void {
    this.vitrolaTocador.parar();
    this.vitrolaPos = null;
    if (this.vitrolaDiscoMesh) {
      this.scene.remove(this.vitrolaDiscoMesh);
      descartarGrupo(this.vitrolaDiscoMesh);
      this.vitrolaDiscoMesh = null;
      this.vitrolaRotuloMesh = null;
    }
  }

  /** Disquinho 3D girando em cima da vitrola enquanto toca. */
  private mostrarDiscoGirando(x: number, y: number, z: number, rotulo: string): void {
    if (this.vitrolaDiscoMesh) {
      this.scene.remove(this.vitrolaDiscoMesh);
      descartarGrupo(this.vitrolaDiscoMesh);
    }
    const grupo = new THREE.Group();
    const disco = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.36, 0.035, 24),
      new THREE.MeshStandardMaterial({ color: '#1c1917', roughness: 0.45 }),
    );
    const rotuloMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.15, 0.045, 20),
      new THREE.MeshStandardMaterial({ color: rotulo, roughness: 0.6 }),
    );
    const agulha = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.05, 0.42),
      new THREE.MeshStandardMaterial({ color: '#a8a29e', roughness: 0.4 }),
    );
    agulha.position.set(0.3, 0.05, -0.18);
    agulha.rotation.y = 0.7;
    grupo.add(disco, rotuloMesh, agulha);
    grupo.position.set(x + 0.5, y + 1.04, z + 0.5);
    this.scene.add(grupo);
    this.vitrolaDiscoMesh = grupo;
    this.vitrolaRotuloMesh = rotuloMesh;
  }

  private atualizarDiscoGirando(rotulo: string): void {
    const mat = this.vitrolaRotuloMesh?.material as THREE.MeshStandardMaterial | undefined;
    if (mat) mat.color.set(rotulo);
  }

  private atualizarVolumeVitrola(): void {
    if (!this.vitrolaPos) return;
    const d = Math.hypot(
      this.pos.x - (this.vitrolaPos.x + 0.5),
      this.pos.y - (this.vitrolaPos.y + 0.5),
      this.pos.z - (this.vitrolaPos.z + 0.5),
    );
    const v = Math.max(0, 1 - d / 26);
    this.vitrolaTocador.setVolume(0.95 * v * v);
  }

  /**
   * A cada frame: disco girando. 4x por segundo: se a vitrola ou o
   * baú sumiram (quebrados) ou o jogador trocou de dimensão, para;
   * volume acompanha a distância.
   */
  private atualizarVitrola(dt: number): void {
    if (!this.vitrolaPos) return;
    if (this.vitrolaDiscoMesh) this.vitrolaDiscoMesh.rotation.y += dt * 4.2;
    this.vitrolaCheckAcc += dt;
    if (this.vitrolaCheckAcc < 0.25) return;
    this.vitrolaCheckAcc = 0;
    const { x, y, z, dim, bauKey } = this.vitrolaPos;
    const [bx, by, bz] = (bauKey.split(':')[1] || '').split(',').map(Number);
    const bauAindaLa = [bx, by, bz].every(Number.isFinite) &&
      (this.getBlockAt(bx, by, bz) === BLOCK_IDS.CHEST ||
       this.getBlockAt(bx, by, bz) === BLOCK_IDS.CARRINHO_BAU);
    if (dim !== this.dimension || this.getBlockAt(x, y, z) !== BLOCK_IDS.VITROLA || !bauAindaLa) {
      this.pararVitrola();
      this.pushHudSnapshot(true);
      return;
    }
    this.atualizarVolumeVitrola();
  }

  /** Grava os itens de um baú e salva na hora (não some ao reentrar).
   *  Bau duplo grava sempre na chave canonica das duas metades. */
  public definirItensDoBau(bauKey: string, itens: Record<number, number>): void {
    const limpos: Record<number, number> = {};
    for (const [id, qtd] of Object.entries(itens)) {
      const itemId = Number(id);
      const n = Math.floor(Number(qtd));
      if (itemId > 0 && n > 0) limpos[itemId] = n;
    }
    const canonica = this.chaveCanonicaBau(bauKey);
    if (Object.keys(limpos).length > 0) this.bausGuardados.set(canonica, limpos);
    else this.bausGuardados.delete(canonica);
    if (canonica !== bauKey) this.bausGuardados.delete(bauKey);
    this.salvarBaus();
  }

  // =====================================================================
  // Funil (hopper) igual Minecraft: puxa item caido em cima da boca
  // e item do bau/fornalha de cima, despeja no bau pra onde aponta
  // (baixo ou lado), 1 item por vez, respeitando pilhas/capacidade.
  // Com a mob-trap: o drop cai no funil e vai pro bau sozinho.
  // =====================================================================
  private atualizarFunis(dt: number) {
    if (this.menuOpen) return;
    this.funilTimer -= dt;
    if (this.funilTimer > 0) return;
    this.funilTimer = 0.4;
    if (this.funis.size === 0) return;
    for (const f of [...this.funis.values()]) {
      if (Math.hypot(f.x - this.pos.x, f.z - this.pos.z) > 36 ||
          Math.abs(f.y - this.pos.y) > 28) continue;
      const idAtual = this.getBlockAt(f.x, f.y, f.z);
      if (!ehFunil(idAtual)) continue;
      const [dx, dy, dz] = vetorFunil(idAtual);
      const alvoX = f.x + dx, alvoY = f.y + dy, alvoZ = f.z + dz;
      const alvoBloco = this.getBlockAt(alvoX, alvoY, alvoZ);
      if (alvoBloco !== BLOCK_IDS.CHEST && alvoBloco !== BLOCK_IDS.CARRINHO_BAU) continue;
      const bauKey = this.bauKey(alvoX, alvoY, alvoZ);

      // 1) Item caido em cima da boca entra direto no bau.
      let mexeu = false;
      for (const [dropId, ent] of [...this.droppedItems.entries()]) {
        const s = ent.state;
        if (Math.floor(s.x) !== f.x || Math.floor(s.z) !== f.z) continue;
        if (s.y < f.y + 0.4 || s.y > f.y + 2.2) continue;
        const guardou = this.guardarNoBau(bauKey, s.itemId, s.count);
        if (guardou <= 0) continue;
        mexeu = true;
        if (guardou >= s.count) {
          this.sendWs({ type: 'item:pickup', id: dropId });
          this.removeDroppedItem(dropId);
        } else {
          s.count -= guardou;
        }
        break;
      }
      if (mexeu) continue;

      // 2) Bau de cima: desce 1 item pro bau ligado.
      const acima = this.getBlockAt(f.x, f.y + 1, f.z);
      if (acima === BLOCK_IDS.CHEST || acima === BLOCK_IDS.CARRINHO_BAU) {
        const fonteKey = this.bauKey(f.x, f.y + 1, f.z);
        if (this.chaveCanonicaBau(fonteKey) !== this.chaveCanonicaBau(bauKey)) {
          const fonte = this.itensDoBau(fonteKey);
          for (const [idStr, qtd] of Object.entries(fonte)) {
            if (qtd <= 0) continue;
            const itemId = Number(idStr);
            if (this.guardarNoBau(bauKey, itemId, 1) > 0) {
              fonte[itemId] = qtd - 1;
              if (fonte[itemId] <= 0) delete fonte[itemId];
              this.definirItensDoBau(fonteKey, fonte);
            }
            break;
          }
        }
        continue;
      }

      // 3) Fornalha/churrasqueira de cima: puxa o item pronto.
      if (acima === BLOCK_IDS.FURNACE || acima === BLOCK_IDS.GRILL) {
        const furnaceKey = this.fornalhaKey(f.x, f.y + 1, f.z, acima === BLOCK_IDS.GRILL);
        const pronto = this.callbacks.onFunilEspiarFornalha?.(furnaceKey) || 0;
        if (pronto > 0 && this.quantoCabeNoBau(bauKey, pronto) > 0) {
          if (this.callbacks.onFunilPuxarFornalha?.(furnaceKey, pronto)) {
            this.guardarNoBau(bauKey, pronto, 1);
          }
        }
      }
    }
  }

  /** Abre um baú de madeira: som, sai do pointer lock e chama a tela. */
  /** Livro Guia dos Portais na mão (principal ou secundária)? */
  public temLivroNaMao(): boolean {
    return this.heldBlock === ITEM_IDS.LIVRO_PORTAIS ||
      this.offhandItem === ITEM_IDS.LIVRO_PORTAIS;
  }

  /** Usar o livro: abre a tela de leitura (App). True se abriu. */
  public tentarAbrirLivro(): boolean {
    if (this.menuOpen || this.activeVehicleId) return false;
    // TODOS os livros abrem pelo uso (botao Colocar, botao direito,
    // tecla, controle): antes so o Guia dos Portais abria assim e o
    // Livro de Construcao/Farms dependia de um botao na tela com
    // pointer-events-none - no celular nao abria de jeito nenhum
    // (bug relatado pelo Gilberto em 14/12).
    const naMao = (id: number) => this.heldBlock === id || this.offhandItem === id;
    let abrir: (() => void) | undefined;
    if (naMao(ITEM_IDS.LIVRO_CONSTRUCAO)) abrir = this.callbacks.onOpenLivroConstrucao;
    else if (naMao(ITEM_IDS.LIVRO_FARMS)) abrir = this.callbacks.onOpenLivroFarms;
    else if (naMao(ITEM_IDS.LIVRO_PORTAIS)) abrir = this.callbacks.onOpenBook;
    if (!abrir) return false;
    this.handSwing = 1.0;
    this.exitPointerLock();
    abrir();
    return true;
  }

  /**
   * Baús da mina abandonada (e carrinhos com baú): na primeira vez
   * que abre, ganha itens especiais — minérios, gemas, poções,
   * flechas, livro e item raro. Uma vez por baú e por mundo: depois
   * de esvaziar não enche de novo.
   */
  private semearLootDaMina(bauKey: string): void {
    const partes = bauKey.split(':');
    if (partes[0] !== 'overworld' || !partes[1]) return;
    const [x, y, z] = partes[1].split(',').map(Number);
    const minaFixa = x >= -66 && x <= -34 && z >= 42 && z <= 62 && y >= 3 && y <= 8;
    // Minas espalhadas: carrinho com bau / bau encostado em trilho
    // e escoramento no subsolo tambem nasce com loot da mina.
    let naMina = minaFixa;
    if (!naMina && y <= 10 && y >= WORLD_Y_MIN + 1) {
      let trilhoPerto = false;
      let madeiraPerto = false;
      for (let dx = -3; dx <= 3; dx++) for (let dy = -2; dy <= 3; dy++) for (let dz = -3; dz <= 3; dz++) {
        const b = this.getBlockAt(x + dx, y + dy, z + dz);
        if (b === BLOCK_IDS.TRILHO || b === BLOCK_IDS.CARRINHO_BAU) trilhoPerto = true;
        if (b === BLOCK_IDS.LOG_PAU_BRASIL) madeiraPerto = true;
      }
      naMina = trilhoPerto && madeiraPerto;
    }
    // Baú de masmorra (cavernas profundas estilo Minecraft): baú bem
    // fundo encostado no gerador de monstros ou no musgo da sala
    // também nasce com tesouro, uma vez por baú e por mundo.
    let naMasmorra = false;
    if (!naMina && y >= WORLD_Y_MIN + 1 && y <= 10) {
      for (let dx = -5; dx <= 5 && !naMasmorra; dx++) {
        for (let dy = -2; dy <= 3 && !naMasmorra; dy++) {
          for (let dz = -5; dz <= 5; dz++) {
            const b = this.getBlockAt(x + dx, y + dy, z + dz);
            if (b === BLOCK_IDS.GERADOR_MONSTROS) { naMasmorra = true; break; }
          }
        }
      }
    }
    if (!naMina && !naMasmorra) return;
    const bloco = this.getBlockAt(x, y, z);
    if (bloco !== BLOCK_IDS.CHEST && bloco !== BLOCK_IDS.CARRINHO_BAU) return;
    const chave = `brasilcraft_mina_baus_${this.worldId}`;
    let semeados: string[] = [];
    try {
      const raw = localStorage.getItem(chave);
      if (raw) semeados = JSON.parse(raw) as string[];
    } catch { /* segue sem registro */ }
    if (semeados.includes(bauKey)) return;
    semeados.push(bauKey);
    try { localStorage.setItem(chave, JSON.stringify(semeados)); } catch { /* storage cheio */ }
    if (this.bausGuardados.has(bauKey)) return;
    const semente = Math.abs((x * 73856093) ^ (z * 19349663) ^ (y * 83492791));
    const sorte = (n: number) => ((semente >> (n % 24)) & 255) / 255;
    const loot: Record<number, number> = {};
    const por = (id: number, qtd: number) => { if (qtd > 0) loot[id] = (loot[id] || 0) + qtd; };
    por(ITEM_IDS.IRON_INGOT, 2 + Math.floor(sorte(1) * 4));
    por(ITEM_IDS.GOLD_INGOT, 1 + Math.floor(sorte(2) * 3));
    por(ITEM_IDS.COAL, 3 + Math.floor(sorte(3) * 5));
    por(ITEM_IDS.FLECHA, 4 + Math.floor(sorte(4) * 9));
    por(ITEM_IDS.GOLD_COIN, 5 + Math.floor(sorte(5) * 16));
    por(ITEM_IDS.PAO_DE_QUEIJO, 1 + Math.floor(sorte(6) * 3));
    if (sorte(7) > 0.35) por(ITEM_IDS.DIAMOND, 1 + Math.floor(sorte(8) * 2));
    if (sorte(9) > 0.45) por(ITEM_IDS.TOPAZ, 1 + Math.floor(sorte(10) * 2));
    const gemas = [ITEM_IDS.OPALA, ITEM_IDS.CITRINO, ITEM_IDS.QUARTZO_ROSA, ITEM_IDS.AMETISTA, ITEM_IDS.TURMALINA, ITEM_IDS.AGUA_MARINHA];
    por(gemas[semente % gemas.length], 1);
    if (sorte(11) > 0.5) por(gemas[(semente >> 3) % gemas.length], 1);
    const pocoes = [ITEM_IDS.POCAO_CURAR, ITEM_IDS.POCAO_FORCA, ITEM_IDS.POCAO_VELOCIDADE];
    if (sorte(12) > 0.3) por(pocoes[semente % pocoes.length], 1);
    if (sorte(13) > 0.72) por(ITEM_IDS.LIVRO_PORTAIS, 1);
    if (sorte(14) > 0.8) por(ITEM_IDS.ARCO, 1);
    if (sorte(15) > 0.86) por(ITEM_IDS.ESPADA_OPALA, 1);
    // Lendários bem raros (pedido do Gilberto): escondidos nos baús
    // mais difíceis — chance de poucos por cento por baú da mina.
    let lendarioRaro = '';
    if (sorte(16) > 0.965) { por(ITEM_IDS.PICARETA_LENDARIA_MINA, 1); lendarioRaro = 'Picareta Lendária da Mina'; }
    else if (sorte(17) > 0.97) { por(ITEM_IDS.ESPADA_LENDARIA_TROVAO, 1); lendarioRaro = 'Espada Lendária do Trovão'; }
    else if (sorte(18) > 0.97) { por(ITEM_IDS.BOTAS_LENDARIAS_VENTO, 1); lendarioRaro = 'Botas Lendárias do Vento'; }
    this.bausGuardados.set(bauKey, loot);
    this.salvarBaus();
    this.callbacks.onPlayerStatusMsg?.(
      lendarioRaro
        ? `🌟 ITEM LENDÁRIO RARO neste baú: ${lendarioRaro}! Pouquíssimos jogadores acham um desses!`
        : naMasmorra ? '💀 Baú da masmorra: tesouro das profundezas dentro!' : '⛏️ Baú da mina abandonada: itens especiais dentro!',
    );
  }

  /**
   * Em cada casa da Vila Brasilis tem um livro: na primeira vez que
   * abre o bau de uma casa, o Guia dos Portais e das Dimensoes esta
   * la dentro para pegar e ler. Uma vez por bau e por mundo.
   */
  private semearLivroNasCasas(bauKey: string): void {
    const partes = bauKey.split(':');
    if (partes[0] !== 'overworld' || !partes[1]) return;
    const [x, , z] = partes[1].split(',').map(Number);
    const naVila = x >= -24 && x <= 28 && z >= -24 && z <= 21;
    if (!naVila) return;
    const chave = `brasilcraft_livro_casas_${this.worldId}`;
    let semeados: string[] = [];
    try {
      const raw = localStorage.getItem(chave);
      if (raw) semeados = JSON.parse(raw) as string[];
    } catch { /* segue sem registro */ }
    if (semeados.includes(bauKey)) return;
    semeados.push(bauKey);
    try { localStorage.setItem(chave, JSON.stringify(semeados)); } catch { /* storage cheio */ }
    const atual = { ...(this.bausGuardados.get(bauKey) || {}) };
    atual[ITEM_IDS.LIVRO_PORTAIS] = (atual[ITEM_IDS.LIVRO_PORTAIS] || 0) + 1;
    this.bausGuardados.set(bauKey, atual);
    this.salvarBaus();
  }

  /**
   * Discos colecionáveis da vitrola como prêmio de exploração
   * (nunca da Loja), uma vez por baú e por mundo:
   *  - Forró da Vila: baú de casa da Vila Brasilis;
   *  - Baião do Sertão: baú de casinha de taipa do sertão;
   *  - Xote da Capital: baús do salão real / da Capital;
   *  - Samba do Rio: baú da mina abandonada ou da masmorra funda.
   * (Bossa da Praia vem do navio naufragado e Frevo da Festa é drop
   * raro do VULTROX.)
   */
  private semearDiscosExploracao(bauKey: string): void {
    const partes = bauKey.split(':');
    if (partes[0] !== 'overworld' || !partes[1]) return;
    const [x, y, z] = partes[1].split(',').map(Number);
    const bloco = this.getBlockAt(x, y, z);
    if (bloco !== BLOCK_IDS.CHEST && bloco !== BLOCK_IDS.CARRINHO_BAU) return;
    let disco = 0;
    let onde = '';
    if (x >= -24 && x <= 28 && z >= -24 && z <= 21) {
      disco = ITEM_IDS.DISCO_FORRO_VILA; onde = 'baú da Vila Brasilis';
    } else if (z >= -230 && z <= -105 && x >= -48 && x <= 48) {
      disco = ITEM_IDS.DISCO_XOTE_CAPITAL; onde = 'baú da Capital do Brasil';
    } else if (x >= -215 && x <= -75 && z >= -70 && z <= 90 && y >= 12) {
      disco = ITEM_IDS.DISCO_BAIAO_SERTAO; onde = 'baú da casinha de taipa do sertão';
    } else if (y >= WORLD_Y_MIN + 1 && y <= 10) {
      const naMina = (x >= -66 && x <= -34 && z >= 42 && z <= 62 && y <= 8) || bloco === BLOCK_IDS.CARRINHO_BAU;
      let naMasmorra = false;
      if (!naMina) {
        for (let dx = -5; dx <= 5 && !naMasmorra; dx++) {
          for (let dy = -2; dy <= 3 && !naMasmorra; dy++) {
            for (let dz = -5; dz <= 5; dz++) {
              if (this.getBlockAt(x + dx, y + dy, z + dz) === BLOCK_IDS.GERADOR_MONSTROS) {
                naMasmorra = true; break;
              }
            }
          }
        }
      }
      if (naMina || naMasmorra) {
        disco = ITEM_IDS.DISCO_SAMBA_RIO;
        onde = naMasmorra ? 'baú da masmorra' : 'baú da mina abandonada';
      }
    }
    if (!disco) return;
    const chave = `brasilcraft_discos_${this.worldId}`;
    let semeados: string[] = [];
    try {
      const raw = localStorage.getItem(chave);
      if (raw) semeados = JSON.parse(raw) as string[];
    } catch { /* segue sem registro */ }
    if (semeados.includes(bauKey)) return;
    semeados.push(bauKey);
    try { localStorage.setItem(chave, JSON.stringify(semeados)); } catch { /* storage cheio */ }
    const atual = { ...(this.bausGuardados.get(bauKey) || {}) };
    atual[disco] = (atual[disco] || 0) + 1;
    this.bausGuardados.set(bauKey, atual);
    this.salvarBaus();
    const nome = getItemInfo(disco)?.name.replace('Disco: ', '') || 'disco';
    this.callbacks.onPlayerStatusMsg?.(
      `🎵 Disco colecionável no ${onde}: ${nome}! Guarde no baú encostado na vitrola pra tocar.`,
    );
  }


  /**
   * Baú de ouro do Navio Pirata (loot forte, uma vez por mundo) e
   * baús da Cidade Fantasma: loot raro só à noite — de dia a cidade
   * está vazia e o baú não enche (volta à noite!). Uma vez por baú.
   */
  private semearLootPirataCristal(bauKey: string): void {
    const partes = bauKey.split(':');
    if (partes[0] !== 'overworld' || !partes[1]) return;
    const [x, y, z] = partes[1].split(',').map(Number);
    const ehNavio = x === NAVIO_PIRATA.bau.x && y === NAVIO_PIRATA.bau.y && z === NAVIO_PIRATA.bau.z;
    const ehFantasma = CIDADE_FANTASMA.baus.some((b) => b.x === x && b.y === y && b.z === z);
    if (!ehNavio && !ehFantasma) return;
    if (ehFantasma) {
      const t = this.getTimeOfDay();
      const noite = t >= 0.77 || t < 0.25;
      if (!noite) {
        this.callbacks.onPlayerStatusMsg?.('🌵 Cidade Fantasma de dia: baú vazio e cidade vazia... Volta à noite, que o loot raro aparece (e o perigo também)!');
        return;
      }
    }
    const chave = `brasilcraft_pirata_cristal_${this.worldId}`;
    let semeados: string[] = [];
    try {
      const raw = localStorage.getItem(chave);
      if (raw) semeados = JSON.parse(raw) as string[];
    } catch { /* segue sem registro */ }
    if (semeados.includes(bauKey)) return;
    semeados.push(bauKey);
    try { localStorage.setItem(chave, JSON.stringify(semeados)); } catch { /* storage cheio */ }
    const atual = { ...(this.bausGuardados.get(bauKey) || {}) };
    const por = (id: number, qtd: number) => { atual[id] = (atual[id] || 0) + qtd; };
    if (ehNavio) {
      por(ITEM_IDS.GOLD_COIN, 60);
      por(ITEM_IDS.GOLD_INGOT, 8);
      por(ITEM_IDS.DIAMOND, 3);
      por(ITEM_IDS.EMERALD, 4);
      por(ITEM_IDS.CRISTAL_ESTELAR, 3);
      por(ITEM_IDS.MACA_DOURADA, 2);
      this.callbacks.onPlayerStatusMsg?.('🏴‍☠️ BAÚ DE OURO DO NAVIO PIRATA: 60 moedas, ouro, diamante, esmeralda e Cristal Estelar!');
    } else {
      por(ITEM_IDS.GOLD_COIN, 18);
      por(ITEM_IDS.DIAMOND, 1);
      por(ITEM_IDS.CRISTAL_ESTELAR, 2);
      por(ITEM_IDS.TOPAZ, 2);
      por(ITEM_IDS.POCAO_CURAR, 1);
      this.callbacks.onPlayerStatusMsg?.('👻 Loot raro da Cidade Fantasma! Pega e sai antes que os mobs te cerquem...');
    }
    this.bausGuardados.set(bauKey, atual);
    this.salvarBaus();
  }

  /**
   * Pirata e Cristal: capitão fantasma guardando o navio, perigo
   * noturno na Cidade Fantasma e Chuva de Meteoros (evento noturno
   * ocasional com aviso: meteoro cai perto, sem destruir construção
   * — pousa como Minério Estrela coletável em cima do chão).
   */
  /**
   * Cheia do Pantanal Brasileiro (pedido do Gilberto 17/12):
   * em determinadas noites (1 a cada 3 pelo calendario, e nas
   * noites de chuva/tempestade)
   * o nivel da agua sobe 1 bloco e alaga a terra baixa em volta
   * do jogador; de manha a agua baixa e a terra aparece de novo.
   * So mexe em celula de ar sobre terra baixa do bioma (nunca
   * dentro de casa/palafita: o chao delas fica a y=17) e so
   * retira a agua que a propria cheia colocou.
   */
  private updateCheiaPantanal(dt: number, daylight: number) {
    if (this.dimension !== 'overworld' || this.morto) return;
    this.cheiaPantanalTimer -= dt;
    if (this.cheiaPantanalTimer > 0) return;
    this.cheiaPantanalTimer = 0.6;
    const t = this.getTimeOfDay();
    const noite = daylight < 0.32 || t >= 0.8 || t < 0.22;
    const diaDoAno = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
    const noiteDeCheia = noite && (diaDoAno % 3 === 0 || this.weather !== 'sol');
    const noPantanal = getBiomeAt(this.pos.x, this.pos.z) === 'pantanal-brasileiro'
      || Math.hypot(this.pos.x - PANTANAL_BRASILEIRO.x, this.pos.z - PANTANAL_BRASILEIRO.z) < PANTANAL_BRASILEIRO.raio + 60;
    if (noiteDeCheia && noPantanal && !this.cheiaPantanalAtiva) {
      const nivelCheia = WATER_LEVEL + 1;
      const celulas: { x: number; y: number; z: number; bloco: number }[] = [];
      const raio = 42;
      for (let dx = -raio; dx <= raio; dx++) {
        for (let dz = -raio; dz <= raio; dz++) {
          if (dx * dx + dz * dz > raio * raio) continue;
          const x = Math.floor(this.pos.x) + dx;
          const z = Math.floor(this.pos.z) + dz;
          if (getBiomeAt(x, z) !== 'pantanal-brasileiro') continue;
          const h = getTerrainHeight(x, z);
          // Alaga a terra baixa (topo a 14) e sobe a superficie
          // das lagoas/rios; terra alta (15+) vira ilha seca.
          if (h > WATER_LEVEL) continue;
          if (this.getBlockAt(x, nivelCheia, z) !== BLOCK_IDS.AIR) continue;
          celulas.push({ x, y: nivelCheia, z, bloco: BLOCK_IDS.WATER });
        }
      }
      if (celulas.length > 0) {
        this.cheiaPantanalCelulas = celulas.map(({ x, y, z }) => ({ x, y, z }));
        this.aplicarBlocosEmLote(celulas);
        this.cheiaPantanalAtiva = true;
        this.callbacks.onPlayerStatusMsg?.('🌊 Noite de cheia no Pantanal Brasileiro: a água subiu e alagou a terra baixa! De manhã ela baixa.');
      }
    } else if ((!noite || !noPantanal) && this.cheiaPantanalAtiva) {
      const retirar = this.cheiaPantanalCelulas
        .filter((c) => this.getBlockAt(c.x, c.y, c.z) === BLOCK_IDS.WATER)
        .map((c) => ({ ...c, bloco: BLOCK_IDS.AIR }));
      if (retirar.length > 0) this.aplicarBlocosEmLote(retirar);
      this.cheiaPantanalCelulas = [];
      this.cheiaPantanalAtiva = false;
      if (!noite) this.callbacks.onPlayerStatusMsg?.('☀️ A cheia baixou: a terra do Pantanal Brasileiro apareceu de novo.');
    }
  }

  private updatePirataCristal(dt: number, daylight: number) {
    if (this.menuOpen || this.dimension !== 'overworld' || this.morto) return;
    const agora = performance.now();
    const t = this.getTimeOfDay();
    const noite = daylight < 0.32 || t >= 0.8 || t < 0.22;

    // --- Capitão Fantasma defende o Navio Pirata ---
    const distNavio = Math.hypot(this.pos.x - NAVIO_PIRATA.x, this.pos.z - NAVIO_PIRATA.z);
    if (distNavio < 42 && !this.mobs.some((m) => m.kind === 'capitao')
        && agora >= this.capitaoRespawnAte) {
      const rig = createNightMobModel('capitao');
      const { x, y, z } = NAVIO_PIRATA.capitao;
      rig.group.position.set(x, y, z);
      this.scene.add(rig.group);
      this.mobs.push({
        id: `capitao-${Math.random().toString(36).slice(2, 9)}`,
        kind: 'capitao', rig, x, y, z,
        yaw: Math.atan2(this.pos.x - x, this.pos.z - z),
        hp: 60, maxHp: 60, vx: 0, vz: 0,
        attackCd: 0, hitFlashUntil: 0, burnTimer: 0, ataqueAnim: 0,
      });
      if (!this.capitaoAvisado) {
        this.capitaoAvisado = true;
        this.callbacks.onPlayerStatusMsg?.('🏴‍☠️ O Capitão Fantasma guarda o baú de ouro do Navio Pirata! Derrota ele pra pegar o tesouro.');
      }
    }

    // --- Cidade Fantasma: à noite o perigo acorda ---
    const distCidade = Math.hypot(this.pos.x - CIDADE_FANTASMA.x, this.pos.z - CIDADE_FANTASMA.z);
    if (noite && distCidade < 34 && !this.creativeMode) {
      if (!this.fantasmaAvisoNoite) {
        this.fantasmaAvisoNoite = true;
        this.callbacks.onPlayerStatusMsg?.('👻 A Cidade Fantasma acordou... loot raro nos baús, mas os mobs vêm junto!');
      }
      this.fantasmaSpawnTimer -= dt;
      const pertoCidade = this.mobs.filter((m) =>
        Math.hypot(m.x - CIDADE_FANTASMA.x, m.z - CIDADE_FANTASMA.z) < 30).length;
      if (this.fantasmaSpawnTimer <= 0 && pertoCidade < 4 && this.mobs.length < 10) {
        this.fantasmaSpawnTimer = 16;
        const a = Math.random() * Math.PI * 2;
        const sx = CIDADE_FANTASMA.x + Math.cos(a) * (10 + Math.random() * 8);
        const sz = CIDADE_FANTASMA.z + Math.sin(a) * (10 + Math.random() * 8);
        const kind: NightMobKind = (['zombie', 'skeleton', 'spider'] as NightMobKind[])[Math.floor(Math.random() * 3)];
        const maxHp = kind === 'spider' ? 14 : kind === 'skeleton' ? 16 : 20;
        const rig = createNightMobModel(kind);
        rig.group.position.set(sx, CIDADE_FANTASMA.y + 1, sz);
        this.scene.add(rig.group);
        this.mobs.push({
          id: `fantasma-${Math.random().toString(36).slice(2, 9)}`,
          kind, rig, x: sx, y: CIDADE_FANTASMA.y + 1, z: sz,
          yaw: 0, hp: maxHp, maxHp, vx: 0, vz: 0,
          attackCd: 0, hitFlashUntil: 0, burnTimer: 0,
        });
      }
    } else if (!noite) {
      this.fantasmaAvisoNoite = false;
    }

    // --- Chuva de Meteoros à noite ---
    if (noite && !this.creativeMode && this.pos.y > WATER_LEVEL) {
      if (agora < this.meteoroAtivoAte) {
        this.meteoroQuedaTimer -= dt;
        if (this.meteoroQuedaTimer <= 0 && this.meteorosCaindo.length < 6) {
          this.meteoroQuedaTimer = 1.6 + Math.random() * 2.2;
          const a = Math.random() * Math.PI * 2;
          const dist = 10 + Math.random() * 22;
          const mx = this.pos.x + Math.cos(a) * dist;
          const mz = this.pos.z + Math.sin(a) * dist;
          const mesh = new THREE.Mesh(
            new THREE.BoxGeometry(0.55, 0.55, 0.55),
            new THREE.MeshBasicMaterial({ color: '#67e8f9' }),
          );
          mesh.position.set(mx - 7, this.pos.y + 26, mz - 4);
          this.scene.add(mesh);
          this.meteorosCaindo.push({ mesh, vx: 4.6, vy: -13, vz: 2.6 });
        }
      } else {
        this.meteoroTimer -= dt;
        if (this.meteoroTimer <= 0) {
          // Evento ocasional: ~35% de chance a cada sorteio noturno.
          if (Math.random() < 0.35) {
            this.meteoroAtivoAte = agora + 45000;
            this.meteoroQuedaTimer = 0;
            this.callbacks.onPlayerStatusMsg?.('☄️ CHUVA DE METEOROS! Olha pro céu: Minério Estrela caindo perto de você — coleta antes que suma!');
            soundEngine.playVultroxGrito();
          }
          this.meteoroTimer = 150 + Math.random() * 180;
        }
      }
    }
    // Meteoros caindo: pousam como Minério Estrela em cima do chão,
    // sem quebrar nada (só onde o bloco de cima está livre).
    for (let i = this.meteorosCaindo.length - 1; i >= 0; i--) {
      const met = this.meteorosCaindo[i];
      met.mesh.position.x += met.vx * dt;
      met.mesh.position.y += met.vy * dt;
      met.mesh.position.z += met.vz * dt;
      met.mesh.rotation.x += dt * 5;
      met.mesh.rotation.y += dt * 7;
      if (Math.random() < 0.7) {
        this.particulaQuadrada(
          met.mesh.position.x, met.mesh.position.y + 0.4, met.mesh.position.z,
          Math.random() < 0.5 ? '#f0abfc' : '#67e8f9', 0.35,
          -met.vx * 0.25, 1.2, -met.vz * 0.25, 0.55,
        );
      }
      const bx = Math.floor(met.mesh.position.x);
      const bz = Math.floor(met.mesh.position.z);
      const by = Math.floor(met.mesh.position.y);
      const pousou = this.isSolidAt(bx, by, bz) || met.mesh.position.y <= WATER_LEVEL + 0.4;
      if (!pousou && met.mesh.position.y > WORLD_Y_MIN + 2) continue;
      this.scene.remove(met.mesh);
      this.meteorosCaindo.splice(i, 1);
      // Acha o topo livre da coluna e pousa o minério em cima.
      for (let y = Math.min(WORLD_HEIGHT - 2, by + 2); y > WORLD_Y_MIN + 1; y--) {
        if (this.isSolidAt(bx, y, bz)) {
          const acima = this.getBlockAtSemGerar(bx, y + 1, bz);
          if (acima === BLOCK_IDS.AIR) {
            this.setBlockLocal(bx, y + 1, bz, BLOCK_IDS.MINERIO_ESTRELA_ORE);
            this.sendWs({ type: 'block:set', x: bx, y: y + 1, z: bz, blockId: BLOCK_IDS.MINERIO_ESTRELA_ORE });
            this.callbacks.onPlayerStatusMsg?.(`☄️ Um meteoro pousou em X ${bx}, Z ${bz}! Minério Estrela esperando a picareta.`);
          }
          break;
        }
      }
      for (let k = 0; k < 10; k++) {
        this.particulaQuadrada(
          bx + 0.5 + (Math.random() - 0.5), by + 0.6, bz + 0.5 + (Math.random() - 0.5),
          k % 2 ? '#f0abfc' : '#a5f3fc', 0.4,
          (Math.random() - 0.5) * 2.4, 2 + Math.random() * 2, (Math.random() - 0.5) * 2.4, 0.7,
        );
      }
    }
  }


  /** Piramide do Farao (missao do Gilberto 16/12): mumias guardam
   *  o salao e o trono em grupo e chamam outras; o Farao Supremo
   *  espera na sala do trono. Etapas avisadas na tela conforme o
   *  jogador avanca: entrar, salao, trono, derrotar, tumba. */
  private updatePiramideFarao(dt: number) {
    if (this.menuOpen || this.dimension !== 'overworld' || this.morto) return;
    const agora = performance.now();
    // Maldicao do Deserto: veneno tira 1 de vida por segundo sem
    // matar (para em 2 de vida), lentidao aplicada na velocidade.
    if (agora < this.maldicaoAte && !this.creativeMode && !this.modoEspectador) {
      this.maldicaoTick -= dt;
      if (this.maldicaoTick <= 0) {
        this.maldicaoTick = 1;
        if (this.hp > 2) this.applyPlayerDamage(1, 'A Maldição do Deserto te derrubou! 🟣');
      }
    }
    const distPiramide = Math.hypot(this.pos.x - PIRAMIDE_FARAO.x, this.pos.z - PIRAMIDE_FARAO.z);
    if (distPiramide > 70) { this.etapaMissaoPiramide = 0; return; }
    const dentro = Math.abs(this.pos.x - PIRAMIDE_FARAO.x) <= 20
      && this.pos.z >= PIRAMIDE_FARAO.z - 24 && this.pos.z <= PIRAMIDE_FARAO.z + 21
      && this.pos.y < PIRAMIDE_FARAO.y + 12;
    // Etapas da missao dele, avisadas uma vez por visita.
    const etapa = !dentro ? (distPiramide < 46 ? 1 : 0)
      : this.pos.z <= PIRAMIDE_FARAO.z - 9 ? 4
      : this.pos.z <= PIRAMIDE_FARAO.z + 7 ? 3 : 2;
    if (etapa > this.etapaMissaoPiramide) {
      this.etapaMissaoPiramide = etapa;
      const avisos: Record<number, string> = {
        1: '🏺 PIRÂMIDE DO FARAÓ! Missão: entrar na pirâmide, explorar corredores e salas secretas, enfrentar os guardiões e derrotar o Faraó Supremo!',
        2: '🏺 Você entrou na pirâmide! Cuidado: as múmias atacam em grupo e chamam outras. Maldição do Deserto deixa lento e envenenado!',
        3: '🏺 Salão dos Guardiões! Derrota as múmias e procura as salas secretas dos lados antes de seguir pro norte.',
        4: '👑 SALA DO TRONO! O FARAÓ SUPREMO te espera — derrota ele pra conquistar a Chave Dourada da Tumba!',
      };
      if (avisos[etapa]) this.callbacks.onPlayerStatusMsg?.(avisos[etapa]);
    }
    if (this.servidor) return;
    // Mumias nos postos (salao + guardas do trono), 100 HP da imagem.
    PIRAMIDE_FARAO.mumias.forEach((posto, i) => {
      if (this.mobs.some((m) => m.id.startsWith(`mumia-${i}-`))) return;
      if (agora < (this.mumiaRespawn.get(i) || 0)) return;
      if (distPiramide > 56) return;
      const rig = createNightMobModel('mumia');
      rig.group.position.set(posto.x, posto.y, posto.z);
      this.scene.add(rig.group);
      this.mobs.push({
        id: `mumia-${i}-${Math.random().toString(36).slice(2, 9)}`,
        kind: 'mumia', rig, x: posto.x, y: posto.y, z: posto.z,
        yaw: Math.atan2(this.pos.x - posto.x, this.pos.z - posto.z),
        hp: 100, maxHp: 100, vx: 0, vz: 0,
        attackCd: 0, hitFlashUntil: 0, burnTimer: 0, ataqueAnim: 0, chamarCd: 12,
      });
    });
    // Farao Supremo no trono (boss da missao).
    if (distPiramide < 56 && agora >= this.faraoRespawnAte
        && !this.mobs.some((m) => m.kind === 'farao')) {
      const { x, y, z } = PIRAMIDE_FARAO.farao;
      const rig = createNightMobModel('farao');
      rig.group.position.set(x, y, z);
      this.scene.add(rig.group);
      this.mobs.push({
        id: `farao-${Math.random().toString(36).slice(2, 9)}`,
        kind: 'farao', rig, x, y, z,
        yaw: Math.atan2(this.pos.x - x, this.pos.z - z),
        hp: 320, maxHp: 320, vx: 0, vz: 0,
        attackCd: 0, hitFlashUntil: 0, burnTimer: 0, ataqueAnim: 0, chamarCd: 18,
      });
    }
    // Mumie/Farao chamam outras mumias quando o jogador esta perto
    // (comportamento da imagem), com teto pra nao travar o celular.
    for (const m of this.mobs) {
      if (m.kind !== 'mumia' && m.kind !== 'farao') continue;
      m.chamarCd = Math.max(0, (m.chamarCd ?? 0) - dt);
      const distJogador = Math.hypot(this.pos.x - m.x, this.pos.z - m.z);
      const totalMumias = this.mobs.filter((x) => x.kind === 'mumia').length;
      if ((m.chamarCd ?? 0) <= 0 && distJogador < 17 && totalMumias < 9 && !this.creativeMode) {
        m.chamarCd = m.kind === 'farao' ? 22 : 26;
        const posto = PIRAMIDE_FARAO.mumias[Math.floor(Math.random() * PIRAMIDE_FARAO.mumias.length)];
        const rig = createNightMobModel('mumia');
        rig.group.position.set(posto.x, posto.y, posto.z);
        this.scene.add(rig.group);
        this.mobs.push({
          id: `mumia-extra-${Math.random().toString(36).slice(2, 9)}`,
          kind: 'mumia', rig, x: posto.x, y: posto.y, z: posto.z,
          yaw: Math.atan2(this.pos.x - posto.x, this.pos.z - posto.z),
          hp: 100, maxHp: 100, vx: 0, vz: 0,
          attackCd: 0, hitFlashUntil: 0, burnTimer: 0, ataqueAnim: 0, chamarCd: 30,
        });
        this.callbacks.onPlayerStatusMsg?.(m.kind === 'farao'
          ? '👑 O Faraó Supremo chamou mais múmias pra te cercar!'
          : '🏺 A múmia chamou outras múmias!');
      }
    }
  }

  private temChaveDouradaNaMao(): boolean {
    return this.heldBlock === ITEM_IDS.CHAVE_DOURADA_TUMBA
      || this.offhandItem === ITEM_IDS.CHAVE_DOURADA_TUMBA;
  }

  /** Bau da Tumba Secreta: so abre com a Chave Dourada na mao
   *  (recompensa de derrotar o Farao Supremo). */
  private tentarAbrirTumbaFarao(bauKey: string): boolean {
    const partes = bauKey.split(':');
    if (partes[0] !== 'overworld' || !partes[1]) return true;
    const [x, y, z] = partes[1].split(',').map(Number);
    const t = PIRAMIDE_FARAO.tumba;
    if (x !== t.x || y !== t.y || z !== t.z) return true;
    if (this.creativeMode || this.temChaveDouradaNaMao()) {
      this.semearLootPiramide(bauKey);
      this.etapaMissaoPiramide = 6;
      this.callbacks.onPlayerStatusMsg?.('🔑 A Chave Dourada abriu a TUMBA SECRETA! Armadura do Faraó, Espada Ancestral e tesouros antigos são teus! 👑');
      return true;
    }
    this.callbacks.onPlayerStatusMsg?.(
      '🔒 TUMBA SECRETA TRANCADA! Só abre com a Chave Dourada da Tumba na mão — derrota o Faraó Supremo na sala do trono pra conquistar a chave.');
    return false;
  }

  /** Loot uma vez por mundo: salas secretas e tesouro da tumba. */
  private semearLootPiramide(bauKey: string): void {
    const partes = bauKey.split(':');
    if (partes[0] !== 'overworld' || !partes[1]) return;
    const [x, y, z] = partes[1].split(',').map(Number);
    const ehTumba = x === PIRAMIDE_FARAO.tumba.x && y === PIRAMIDE_FARAO.tumba.y && z === PIRAMIDE_FARAO.tumba.z;
    const ehSecreto = PIRAMIDE_FARAO.bausSecretos.some((b) => b.x === x && b.y === y && b.z === z);
    if (!ehTumba && !ehSecreto) return;
    const chave = `brasilcraft_piramide_farao_${this.worldId}`;
    let semeados: string[] = [];
    try {
      const raw = localStorage.getItem(chave);
      if (raw) semeados = JSON.parse(raw) as string[];
    } catch { /* segue */ }
    if (semeados.includes(bauKey)) return;
    semeados.push(bauKey);
    try { localStorage.setItem(chave, JSON.stringify(semeados)); } catch { /* cheio */ }
    const atual = { ...(this.bausGuardados.get(bauKey) || {}) };
    const por = (id: number, qtd: number) => { atual[id] = (atual[id] || 0) + qtd; };
    if (ehTumba) {
      por(ITEM_IDS.CAPACETE_FARAO, 1);
      por(ITEM_IDS.PEITORAL_FARAO, 1);
      por(ITEM_IDS.CALCA_FARAO, 1);
      por(ITEM_IDS.BOTAS_FARAO, 1);
      por(ITEM_IDS.ESPADA_ANCESTRAL, 1);
      por(ITEM_IDS.GOLD_COIN, 300);
      por(ITEM_IDS.GOLD_INGOT, 24);
      por(ITEM_IDS.DIAMOND, 10);
      por(ITEM_IDS.EMERALD, 12);
      por(ITEM_IDS.FRAGMENTO_MAGICO, 8);
      por(ITEM_IDS.TECIDO_ANTIGO, 6);
      por(ITEM_IDS.MACA_DOURADA, 4);
    } else {
      por(ITEM_IDS.GOLD_COIN, 60);
      por(ITEM_IDS.GOLD_INGOT, 6);
      por(ITEM_IDS.FRAGMENTO_MAGICO, 2);
      por(ITEM_IDS.TECIDO_ANTIGO, 3);
      por(ITEM_IDS.POCAO_CURAR, 1);
    }
    this.bausGuardados.set(bauKey, atual);
    this.salvarBaus();
  }


  /**
   * Itens nos baus igual Minecraft (pedido do Gilberto 17/12):
   * TODO bau de estrutura do mundo (casa de vila, palafita, iglu,
   * vila do deserto, capital, sertao...) nasce com loot sorteado
   * por raridade do lugar, uma vez por bau e por mundo. Bau que o
   * JOGADOR colocou nao ganha nada (edicao registrada), e os baus
   * com loot proprio (mina, masmorra, pirata, piramide, guardiao,
   * cachoeira) continuam com o tesouro deles.
   */
  private semearLootGeralBaus(bauKey: string): void {
    const partes = bauKey.split(':');
    if (partes[0] !== 'overworld' || !partes[1]) return;
    const [x, y, z] = partes[1].split(',').map(Number);
    if (![x, y, z].every(Number.isFinite)) return;
    const bloco = this.getBlockAt(x, y, z);
    if (bloco !== BLOCK_IDS.CHEST && bloco !== BLOCK_IDS.CARRINHO_BAU) return;
    // Bau colocado pelo jogador: nao enche sozinho.
    if (this.blockEdits.get(`${x},${y},${z}`) === BLOCK_IDS.CHEST) return;
    // Baús com tesouro próprio já semeado: não mistura.
    const jaTem = this.bausGuardados.get(bauKey);
    if (jaTem && Object.keys(jaTem).length > 0) return;
    // Mina/masmorra/pirata/fantasma/piramide tem loot proprio.
    if (y <= 10) return;
    if (Math.hypot(x - NAVIO_PIRATA.x, z - NAVIO_PIRATA.z) < 30) return;
    if (Math.hypot(x - CIDADE_FANTASMA.x, z - CIDADE_FANTASMA.z) < 34) return;
    if (Math.hypot(x - PIRAMIDE_FARAO.x, z - PIRAMIDE_FARAO.z) < 30) return;
    if (x === BAU_CACHOEIRA_PANTANAL.x && y === BAU_CACHOEIRA_PANTANAL.y && z === BAU_CACHOEIRA_PANTANAL.z) return;
    if (x === BAU_GRUTA_GELADA.x && y === BAU_GRUTA_GELADA.y && z === BAU_GRUTA_GELADA.z) return;
    const chave = `brasilcraft_loot_baus_${this.worldId}`;
    let semeados: string[] = [];
    try {
      const raw = localStorage.getItem(chave);
      if (raw) semeados = JSON.parse(raw) as string[];
    } catch { /* segue sem registro */ }
    if (semeados.includes(bauKey)) return;
    semeados.push(bauKey);
    try { localStorage.setItem(chave, JSON.stringify(semeados)); } catch { /* storage cheio */ }

    // Raridade pelo lugar: longe/perigoso = loot melhor.
    const distSpawn = Math.hypot(x, z);
    const bioma = getBiomeAt(x, z);
    let nivel = 1; // 1 comum (vila), 2 bom, 3 raro, 4 lendariozinho
    if (distSpawn > 260) nivel = 2;
    if (distSpawn > 700 || bioma === 'polo-norte' || bioma === 'pantanal-brasileiro') nivel = 3;
    if (distSpawn > 1400) nivel = 4;
    if (bioma === 'deserto' || bioma === 'vulcao') nivel = Math.max(nivel, 2);

    // Sorteio deterministico por bau (mesmo bau, mesmo loot).
    let semente = Math.abs((x * 73856093) ^ (z * 19349663) ^ (y * 83492791) ^ 0x5eed);
    const sorte = () => {
      semente = (Math.imul(semente, 1103515245) + 12345) & 0x7fffffff;
      return semente / 0x7fffffff;
    };
    const loot: Record<number, number> = {};
    const por = (id: number, qtd: number) => { if (qtd > 0) loot[id] = (loot[id] || 0) + qtd; };
    const pegar = (lista: [number, number, number][]) => {
      const [id, min, max] = lista[Math.floor(sorte() * lista.length)];
      por(id, min + Math.floor(sorte() * (max - min + 1)));
    };
    const comum: [number, number, number][] = [
      [ITEM_IDS.PAO, 1, 3], [ITEM_IDS.PAO_DE_QUEIJO, 1, 2], [ITEM_IDS.COAL, 2, 6],
      [ITEM_IDS.STICK, 2, 5], [ITEM_IDS.SEMENTE_TRIGO, 2, 6], [ITEM_IDS.CENOURA, 1, 4],
      [ITEM_IDS.BATATA, 1, 4], [ITEM_IDS.STRING, 1, 4], [ITEM_IDS.BONE, 1, 3],
      [ITEM_IDS.COURO, 1, 3], [ITEM_IDS.FLECHA, 3, 10], [ITEM_IDS.GOLD_COIN, 3, 14],
    ];
    const bom: [number, number, number][] = [
      [ITEM_IDS.IRON_INGOT, 1, 4], [ITEM_IDS.GOLD_INGOT, 1, 3], [ITEM_IDS.GOLD_COIN, 8, 26],
      [ITEM_IDS.POCAO_CURAR, 1, 1], [ITEM_IDS.ARCO, 1, 1], [ITEM_IDS.FLECHA, 6, 16],
      [ITEM_IDS.TOPAZ, 1, 2], [ITEM_IDS.AMETISTA, 1, 2], [ITEM_IDS.PAO_DE_QUEIJO, 2, 4],
    ];
    const raro: [number, number, number][] = [
      [ITEM_IDS.DIAMOND, 1, 3], [ITEM_IDS.EMERALD, 1, 3], [ITEM_IDS.OPALA, 1, 2],
      [ITEM_IDS.GOLD_COIN, 20, 55], [ITEM_IDS.POCAO_CURAR, 1, 2], [ITEM_IDS.ESPADA_OPALA, 1, 1],
      [ITEM_IDS.CRISTAL_ESTELAR, 1, 2], [ITEM_IDS.MACA_DOURADA, 1, 1],
    ];
    const pilhas = 3 + nivel + Math.floor(sorte() * 3);
    for (let i = 0; i < pilhas; i++) {
      const r = sorte();
      if (nivel >= 3 && r > 0.72) pegar(raro);
      else if (nivel >= 2 && r > 0.45) pegar(bom);
      else pegar(comum);
    }
    if (nivel >= 4 && sorte() > 0.55) pegar(raro);
    this.bausGuardados.set(bauKey, loot);
    this.salvarBaus();
  }

  /**
   * Bau escondido da cachoeira do Pantanal (pedido do Gilberto
   * 17/12): bem raro, atras da cortina de agua. Por enquanto loot
   * bom generico + o bloco bem diferente e os TESOUROS DAS
   * CACHOEIRAS da foto que ele trouxe (5 itens lendarios).
   */
  private semearLootBauCachoeira(bauKey: string): void {
    const partes = bauKey.split(':');
    if (partes[0] !== 'overworld' || !partes[1]) return;
    const [x, y, z] = partes[1].split(',').map(Number);
    if (x !== BAU_CACHOEIRA_PANTANAL.x || y !== BAU_CACHOEIRA_PANTANAL.y || z !== BAU_CACHOEIRA_PANTANAL.z) return;
    const chave = `brasilcraft_bau_cachoeira_${this.worldId}`;
    let semeados: string[] = [];
    try {
      const raw = localStorage.getItem(chave);
      if (raw) semeados = JSON.parse(raw) as string[];
    } catch { /* segue */ }
    if (semeados.includes(bauKey)) return;
    semeados.push(bauKey);
    try { localStorage.setItem(chave, JSON.stringify(semeados)); } catch { /* cheio */ }
    const atual = { ...(this.bausGuardados.get(bauKey) || {}) };
    const por = (id: number, qtd: number) => { atual[id] = (atual[id] || 0) + qtd; };
    // TESOUROS DAS CACHOEIRAS (foto do Gilberto): os 5 lendarios.
    por(ITEM_IDS.COROA_CACHOEIRAS, 1);
    por(ITEM_IDS.CETRO_CACHOEIRAS, 1);
    por(ITEM_IDS.VARA_LENDARIA_PESCA, 1);
    por(ITEM_IDS.POCAO_VIDA_DIVINA, 2);
    por(ITEM_IDS.CRISTAL_CACHOEIRA, 3);
    por(BLOCK_IDS.BLOCO_CRISTAL_PANTANAL, 8);
    por(ITEM_IDS.DIAMOND, 12);
    por(ITEM_IDS.EMERALD, 10);
    por(ITEM_IDS.GOLD_INGOT, 16);
    por(ITEM_IDS.GOLD_COIN, 400);
    por(ITEM_IDS.CRISTAL_ESTELAR, 4);
    por(ITEM_IDS.MACA_DOURADA, 3);
    por(ITEM_IDS.POCAO_CURAR, 2);
    this.bausGuardados.set(bauKey, atual);
    this.salvarBaus();
    this.callbacks.onPlayerStatusMsg?.('🌟 TESOUROS DAS CACHOEIRAS! Coroa das Cachoeiras, Cetro das Cachoeiras, Vara Lendária de Pesca, Poção da Vida Divina e Cristal da Cachoeira — lendários, não dá pra craftar!');
  }


  /** Bau escondido da Gruta Gelada (18/12): recompensa de
   *  exploracao — cristais de gelo, gemas e moedas, uma vez por
   *  mundo. */
  private semearLootBauGrutaGelada(bauKey: string): void {
    const partes = bauKey.split(':');
    if (partes[0] !== 'overworld' || !partes[1]) return;
    const [x, y, z] = partes[1].split(',').map(Number);
    if (x !== BAU_GRUTA_GELADA.x || y !== BAU_GRUTA_GELADA.y || z !== BAU_GRUTA_GELADA.z) return;
    const chave = `brasilcraft_bau_gruta_gelada_${this.worldId}`;
    let semeados: string[] = [];
    try {
      const raw = localStorage.getItem(chave);
      if (raw) semeados = JSON.parse(raw) as string[];
    } catch { /* segue */ }
    if (semeados.includes(bauKey)) return;
    semeados.push(bauKey);
    try { localStorage.setItem(chave, JSON.stringify(semeados)); } catch { /* cheio */ }
    const atual = { ...(this.bausGuardados.get(bauKey) || {}) };
    const por = (id: number, qtd: number) => { atual[id] = (atual[id] || 0) + qtd; };
    por(ITEM_IDS.CRISTAL_GELO, 6);
    por(BLOCK_IDS.GELO_QUEBRADICO, 8);
    por(ITEM_IDS.DIAMOND, 3);
    por(ITEM_IDS.EMERALD, 4);
    por(ITEM_IDS.AGUA_MARINHA, 3);
    por(ITEM_IDS.GOLD_COIN, 120);
    por(ITEM_IDS.MACA_DOURADA, 2);
    por(ITEM_IDS.POCAO_CURAR, 2);
    this.bausGuardados.set(bauKey, atual);
    this.salvarBaus();
    this.callbacks.onPlayerStatusMsg?.('❄️ Baú escondido da Gruta Gelada! Cristais de Gelo, gemas e moedas de ouro!');
  }

  /**
   * Tesouros das Cachoeiras em uso (foto do Gilberto 17/12):
   * Cetro = jato/onda de agua que empurra e da dano nos mobs e
   * animais na frente; Vara Lendaria = pesca rapida com tesouro.
   */
  /** Lama elétrica do Guarda-Chuva do Brejo: voa, NÃO explode;
   *  acertando o jogador dá dano + lentidão leve por 2,5 s. */
  private atualizarProjeteisLama(stepDt: number) {
    for (let i = this.projeteisLama.length - 1; i >= 0; i--) {
      const pr = this.projeteisLama[i];
      pr.life += stepDt;
      pr.vy -= 9.5 * stepDt;
      pr.x += pr.vx * stepDt;
      pr.y += pr.vy * stepDt;
      pr.z += pr.vz * stepDt;
      pr.mesh.position.set(pr.x, pr.y, pr.z);
      pr.mesh.rotation.x += stepDt * 7;
      pr.mesh.rotation.y += stepDt * 5;
      // Faísca amarela do raio na lama.
      if (Math.random() < 0.55) {
        this.debrisParticles.push({
          mesh: (() => {
            const m = new THREE.Mesh(this.debrisGeo, new THREE.MeshBasicMaterial({ color: '#fde047' }));
            m.position.set(pr.x, pr.y, pr.z);
            m.scale.setScalar(0.1 + Math.random() * 0.1);
            this.scene.add(m);
            return m;
          })(),
          vx: (Math.random() - 0.5) * 1.6, vy: 0.6, vz: (Math.random() - 0.5) * 1.6,
          life: 0, maxLife: 0.32,
        });
      }
      const distJog = Math.hypot(this.pos.x - pr.x, this.pos.y + 0.9 - pr.y, this.pos.z - pr.z);
      const bloco = this.getBlockAt(Math.floor(pr.x), Math.floor(pr.y), Math.floor(pr.z));
      const bateuBloco = bloco !== 0 && bloco !== BLOCK_IDS.WATER;
      if (distJog < 1.0 && !this.creativeMode && !this.modoEspectador && !this.morto) {
        this.lentidaoLamaAte = performance.now() + 2500;
        this.receberDanoPvP(4, pr.vx * 0.22, pr.vz * 0.22, 1.6, '🌳 Guarda-Chuva do Brejo', pr.x, pr.z);
        this.callbacks.onPlayerStatusMsg?.('⚡ Lama elétrica! Você ficou lento por uns segundos!');
        this.respingoLama(pr.x, pr.y, pr.z);
        this.scene.remove(pr.mesh);
        this.projeteisLama.splice(i, 1);
      } else if (bateuBloco || pr.life > 3.2 || pr.y < 0) {
        this.respingoLama(pr.x, pr.y, pr.z);
        this.scene.remove(pr.mesh);
        this.projeteisLama.splice(i, 1);
      }
    }
  }

  private respingoLama(x: number, y: number, z: number) {
    for (let i = 0; i < 14; i++) {
      this.debrisParticles.push({
        mesh: (() => {
          const m = new THREE.Mesh(this.debrisGeo, new THREE.MeshBasicMaterial({ color: i % 3 ? '#6b4423' : '#fde047' }));
          m.position.set(x, y, z);
          m.scale.setScalar(0.12 + Math.random() * 0.14);
          this.scene.add(m);
          return m;
        })(),
        vx: (Math.random() - 0.5) * 4, vy: 1.5 + Math.random() * 2, vz: (Math.random() - 0.5) * 4,
        life: 0, maxLife: 0.5,
      });
    }
  }

  public usarTesourosCachoeira(): boolean {
    if (this.morto) return false;
    const mao = this.heldBlock;
    const esquerda = this.offhandItem;
    if (mao === ITEM_IDS.CETRO_CACHOEIRAS || esquerda === ITEM_IDS.CETRO_CACHOEIRAS) {
      const agora = performance.now();
      if (agora < this.cetroCachoeiraCdAte) return true;
      this.cetroCachoeiraCdAte = agora + 900;
      this.handSwing = 1;
      const fx = -Math.sin(this.yaw);
      const fz = -Math.cos(this.yaw);
      let acertou = 0;
      for (const mob of [...this.mobs]) {
        const dx = mob.x - this.pos.x;
        const dz = mob.z - this.pos.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 11 || dist < 0.1) continue;
        if ((dx * fx + dz * fz) / dist < 0.55) continue; // cone na frente
        this.aplicarDanoMob(mob, 9, false, 7);
        acertou++;
      }
      for (const an of [...this.animals]) {
        if (an.morto) continue;
        const dx = an.x - this.pos.x;
        const dz = an.z - this.pos.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 11 || dist < 0.1) continue;
        if ((dx * fx + dz * fz) / dist < 0.55) continue;
        this.atacarAnimal(an, 7);
        acertou++;
      }
      // Onda de agua: bolhas/agua voando na frente do jogador.
      for (let i = 0; i < 26; i++) {
        const d = 1 + Math.random() * 8;
        const lado = (Math.random() - 0.5) * 2.4;
        this.debrisParticles.push({
          mesh: (() => {
            const m = new THREE.Mesh(this.debrisGeo, new THREE.MeshBasicMaterial({ color: i % 3 ? '#38bdf8' : '#e0f2fe' }));
            m.position.set(this.pos.x + fx * d - fz * lado, this.pos.y + 0.6 + Math.random() * 1.4, this.pos.z + fz * d + fx * lado);
            m.scale.setScalar(0.16 + Math.random() * 0.2);
            this.scene.add(m);
            return m;
          })(),
          vx: fx * 7, vy: 1.6, vz: fz * 7, life: 0, maxLife: 0.55,
        });
      }
      this.callbacks.onPlayerStatusMsg?.(acertou > 0
        ? `💦 Cetro das Cachoeiras: onda de água acertou ${acertou}!`
        : '💦 Cetro das Cachoeiras: onda de água!');
      this.pushHudSnapshot(true);
      return true;
    }
    if (mao === ITEM_IDS.VARA_LENDARIA_PESCA || esquerda === ITEM_IDS.VARA_LENDARIA_PESCA) {
      if (performance.now() < this.pescariaAte) {
        this.callbacks.onPlayerStatusMsg?.('🎣✨ A isca lendária já está na água...');
        return true;
      }
      if (!this.aguaPerto(6)) {
        this.callbacks.onPlayerStatusMsg?.('🎣✨ Chega perto da água pra pescar com a Vara Lendária!');
        return true;
      }
      this.pescariaLendaria = true;
      this.pescariaAte = performance.now() + 1000 * (1.2 + Math.random() * 1.6);
      this.handSwing = 1;
      this.callbacks.onPlayerStatusMsg?.('🎣✨ Isca lendária na água... vem tesouro!');
      return true;
    }
    if (mao === ITEM_IDS.LAMA_CONDUTORA || esquerda === ITEM_IDS.LAMA_CONDUTORA) {
      // Lama Condutora (drop do Guarda-Chuva do Brejo): joga lama
      // elétrica na frente e deixa mob/animal lento por 4 s.
      const consumir = this.creativeMode || !this.callbacks.onConsumeItem
        || this.callbacks.onConsumeItem(ITEM_IDS.LAMA_CONDUTORA);
      if (!consumir) return true;
      this.handSwing = 1;
      const fx = -Math.sin(this.yaw);
      const fz = -Math.cos(this.yaw);
      let acertou = 0;
      for (const mob of [...this.mobs]) {
        const dx = mob.x - this.pos.x;
        const dz = mob.z - this.pos.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 9 || dist < 0.1) continue;
        if ((dx * fx + dz * fz) / dist < 0.5) continue;
        (mob as unknown as { lentidaoAte?: number }).lentidaoAte = performance.now() + 4000;
        this.aplicarDanoMob(mob, 2, false, 2.5);
        acertou++;
      }
      for (const an of [...this.animals]) {
        if (an.morto) continue;
        const dx = an.x - this.pos.x;
        const dz = an.z - this.pos.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 9 || dist < 0.1) continue;
        if ((dx * fx + dz * fz) / dist < 0.5) continue;
        (an as unknown as { lentidaoAte?: number }).lentidaoAte = performance.now() + 4000;
        acertou++;
      }
      this.respingoLama(this.pos.x + fx * 2.2, this.pos.y + 1.1, this.pos.z + fz * 2.2);
      this.callbacks.onPlayerStatusMsg?.(acertou > 0
        ? `⚡ Lama Condutora: ${acertou} ficou lento!`
        : '⚡ Lama Condutora jogada!');
      this.pushHudSnapshot(true);
      return true;
    }
    return false;
  }

  public abrirBau(bauKey: string): void {
    if (!this.tentarAbrirBauGuardiao(bauKey)) return;
    if (!this.tentarAbrirTumbaFarao(bauKey)) return;
    this.semearLootBauCachoeira(bauKey);
    this.semearLootBauGrutaGelada(bauKey);
    this.semearLootGeralBaus(bauKey);
    this.semearLootPiramide(bauKey);
    this.semearLootPirataCristal(bauKey);
    this.semearLootDaMina(bauKey);
    this.semearLivroNasCasas(bauKey);
    this.semearDiscosExploracao(bauKey);
    this.miningHeld = false;
    this.rightMouseDown = false;
    this.exitPointerLock();
    soundEngine.playChestOpen();
    this.callbacks.onOpenBau?.(bauKey);
  }

  private posicionarCamasDasCasas() {
    const casas = listarCasasDaVila();
    casas.forEach((casa, i) => {
      let group = this.bedMeshes.get(casa.id);
      if (!group) {
        const cor = BED_COLORS[i % BED_COLORS.length].nome;
        const rig = createMinecraftBedModel(cor);
        group = rig.group;
        // Travesseiro (+Z local) virado para a parede do fundo (-Z).
        group.rotation.y = Math.PI;
        this.scene.add(group);
        this.bedMeshes.set(casa.id, group);
      }
      const posCama = posicaoCama(casa);
      group.position.set(posCama.x, BASE_GROUND_Y + 1, posCama.z);
      // Cama que o jogador quebrou não aparece (ele já pegou o item).
      group.visible = !this.camasQuebradas.has(casa.id);
    });
  }

  /** Reposiciona as camas depois que o dono move uma casa ou arruma o mundo. */
  public atualizarCamasDasCasas() {
    this.posicionarCamasDasCasas();
  }

  private repositionPropsOnGround() {
    // Fatiado igual ao nascimento: reposicionar todo mundo de uma
    // vez a cada entrada era metade da tela preta ao criar/entrar.
    // Camas acompanham as casas (inclusive as que o dono moveu).
    this.posicionarCamasDasCasas();
    for (const tr of BIOME_TROPHIES) this.enfileirarProp(() => {
      const rig = this.trophyMeshes.get(tr.id);
      if (rig) {
        const gy = this.findSpawnGroundY(tr.x, tr.z);
        rig.group.position.set(tr.x, gy, tr.z);
      }
    });
    this.ballVel.set(0, 0, 0);
    this.enfileirarProp(() => {
      this.ballPos.set(-12, this.findSpawnGroundY(-12, -10) + 0.36, -10);
      this.soccerBall?.position.copy(this.ballPos);
    });

    for (const npc of [...this.npcs]) this.enfileirarProp(() => {
      const gy = this.findSpawnGroundY(npc.profile.homeX, npc.profile.homeZ);
      npc.x = npc.profile.homeX;
      npc.z = npc.profile.homeZ;
      npc.y = gy;
      npc.homeY = gy;
      npc.rig.group.position.set(npc.x, npc.y, npc.z);
    });

    for (let i = 0; i < this.capybaras.length; i++) {
      const cap = this.capybaras[i];
      this.enfileirarProp(() => {
      const gy = this.findSpawnGroundY(cap.homeX, cap.homeZ);
      cap.x = cap.homeX;
      cap.z = cap.homeZ;
      cap.y = gy;
      cap.homeY = gy;
      cap.rig.group.position.set(cap.x, cap.y, cap.z);
      });
    }

    for (let i = this.animals.length - 1; i >= 0; i--) {
      const an = this.animals[i];
      if (an.ambiente) {
        this.scene.remove(an.rig.group); descartarGrupo(an.rig.group);
        this.animals.splice(i, 1);
        continue;
      }
      an.morto = false;
      an.hp = ANIMAL_HP[an.kind];
      an.rig.group.visible = true;
      this.enfileirarProp(() => {
        const gy = this.chaoAnimalEm(an.homeX, an.homeZ) ?? this.findSpawnGroundY(an.homeX, an.homeZ);
        an.x = an.homeX;
        an.z = an.homeZ;
        an.y = gy;
        an.homeY = gy;
        an.rig.group.position.set(an.x, an.y, an.z);
      });
    }

    for (let i = this.aquatics.length - 1; i >= 0; i--) {
      const aq = this.aquatics[i];
      if (aq.ambiente) {
        this.scene.remove(aq.rig.group); descartarGrupo(aq.rig.group);
        this.aquatics.splice(i, 1);
        continue;
      }
      const behavior = AQUATIC_BEHAVIOR[aq.kind];
      this.enfileirarProp(() => {
      const spot = this.findWaterSpot(aq.homeX, aq.homeZ);
      if (!spot) return;
      const homeY = behavior.floorWalker
        ? spot.floorY + 0.3
        : Math.max(spot.floorY + 0.5, Math.min(WATER_LEVEL - behavior.depth, WATER_LEVEL - 0.6));
      aq.x = spot.x;
      aq.z = spot.z;
      aq.y = homeY;
      aq.homeX = spot.x;
      aq.homeZ = spot.z;
      aq.homeY = homeY;
      aq.floorY = spot.floorY;
      aq.rig.group.position.set(aq.x, aq.y, aq.z);
      });
    }
  }

  /** Ponto de nascimento/renascimento deste mundo. */
  private pontoSpawnMundo(): { x: number; z: number } {
    if (this.usarSpawnDaSemente) {
      const s = spawnDaSementeAtual();
      return { x: s.x, z: s.z };
    }
    return { x: DIM_SPAWN.overworld.x, z: DIM_SPAWN.overworld.z };
  }

  public configureWorld(opts: {
    mode: 'offline' | 'online';
    seed: string;
    worldId?: string;
    gameMode?: GameMode;
    serverUrl?: string;
    servidor?: 'bedwars' | 'oneblock';
    addons?: string[];
    textura?: string;
    spawnDaSemente?: boolean;
  }) {
    // Fila de props da entrada anterior nao vale pra este mundo.
    this.propsGeracao++;
    this.propsFila = [];
    this.aplicarConfigMundo(opts.addons ?? [], opts.textura ?? 'padrao', false);
    this.playMode = opts.mode;
    this.servidor = null;
    this.servidorOnlinePendente = opts.servidor ?? null;
    this.bwMeuTime = 0;
    this.bwTimesReais = new Set();
    this.bwEliminadosOnline = new Set();
    this.bwCamasOnline = null;
    this.editsServidorPendentes = [];
    this.ocultarPropsMundoNormal(false);
    this.limparBotsBedWars();
    this.sleepShiftMs = 0;
    this.offlineStartMs = Date.now();
    this.worldId = opts.worldId || (opts.mode === 'online' ? 'online-default' : 'offline-default');
    this.carregarCamasQuebradas();
    this.carregarBaus();
    this.carregarPlantacoes();
    this.posicionarCamasDasCasas();
    if (opts.serverUrl !== undefined) {
      this.serverUrl = opts.serverUrl.trim();
    }
    const cleanSeed = (opts.seed || 'BRASIL2026').trim() || 'BRASIL2026';
    this.worldSeed = cleanSeed;
    // Nascimento longe das vilas pra todo mundo (17/12): posicao
    // salva manda na entrada e cama manda no renascimento.
    this.usarSpawnDaSemente = !opts.servidor;
    setWorldSeed(cleanSeed);
    if (opts.gameMode) {
      this.setGameMode(opts.gameMode);
    }

    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.ws) {
      this.ws.onclose = null;
      this.ws.close();
      this.ws = null;
    }
    this.connected = false;

    this.clearDynamicEntities();
    for (const cm of this.chunkMeshes.values()) {
      this.scene.remove(cm.group);
      disposeChunkMesh(cm);
    }
    this.chunkMeshes.clear();
    this.chunkData.clear();
    this.cacheBlocoCx = Number.NaN;
    this.cacheBlocoData = null;
    this.cacheBlocoEdicoes = null;
    this.chunkQueue = [];
    this.remeshQueue.clear();
    this.blockEdits.clear();
    this.editsPorChunk.clear();
    this.componentesEnergia.clear();
    this.funis.clear();
    this.portasEnergia.clear();
    this.placasAtivas.clear();
    for (const a of this.animacoesPistao) { this.scene.remove(a.group); descartarGrupo(a.group); }
    this.animacoesPistao = [];
    // Estado velho de outra sessão/dimensão não pode voltar: sem isto,
    // edições/fluidos guardados por dimensão sobreviviam à troca de mundo.
    this.blockEditsByDim.clear();
    this.fluidCellsByDim.clear();
    this.dimension = 'overworld';
    this.aguasCavernaRemovidas = 0;
    this.fluidQueue.clear();
    this.fluidChunksSujos.clear();
    // NAO carregar fluidos aqui: carregarFluidos -> ehCelulaDeCaverna ->
    // getBlockAt -> ensureChunkData gerava e CACHEAVA chunks antes das
    // edicoes salvas serem lidas; esses chunks nunca recebiam as edicoes
    // nem a limpeza da caverna seca. Fluidos carregam DEPOIS das edicoes.
    this.lastCenterCx = 9999;
    this.lastCenterCz = 9999;
    this.hp = this.maxHp;
    this.hunger = this.maxHunger;
    this.sede = this.maxSede;
    this.saturation = 5.0;
    this.exhaustion = 0;
    this.oxygen = this.maxOxygen;
    this.isFlying = false;
    this.morto = false;
    this.agachado = false;
    this.agacharBlend = 0;
    this.agacharAlternado = false;
    this.agacharPendenteAte = 0;

    if (opts.mode === 'offline') {
      try {
        const raw = localStorage.getItem(`brasilcraft_edits_${this.worldId}`);
        if (raw) {
          const parsed = JSON.parse(raw) as Record<string, number>;
          let converteuTelhado = false;
          for (const [k, v] of Object.entries(parsed)) {
            if (ehTelhado(v)) converteuTelhado = true;
            this.registrarEdicao(k, v);
          }
          if (converteuTelhado) this.agendarSalvarEdicoes();
          // Caverna seca absoluta: água salva no mundo em célula
          // proibida vira ar já na carga (getBlockAt lê a edição antes
          // do chunk, então limpar só no chunk não bastava — era a
          // água do vídeo do Gilberto nadando na caverna).
          let limpouEdicao = false;
          for (const [k, v] of [...this.blockEdits.entries()]) {
            if (v !== BLOCK_IDS.WATER) continue;
            const [ex, ey, ez] = k.split(',').map(Number);
            if (this.ehCelulaDeCaverna(ex, ey, ez)) {
              this.registrarEdicao(k, BLOCK_IDS.AIR);
              this.fluidCells.delete(k);
              this.aguasCavernaRemovidas++;
              limpouEdicao = true;
            }
          }
          if (limpouEdicao) {
            this.agendarSalvarEdicoes();
            this.salvarFluidos();
          }
        }
      } catch {
        // Ignore corrupt local edits
      }
      this.seedOfflineVehicles();
    } else {
      this.connectWebSocket();
    }
    // Fluidos DEPOIS das edicoes salvas (ver comentario acima) e sem
    // chunk cacheado de antes da limpeza: malha velha nao pode mostrar
    // agua de caverna que ja foi removida do mundo.
    this.chunkData.clear();
    this.cacheBlocoCx = Number.NaN;
    this.cacheBlocoData = null;
    this.cacheBlocoEdicoes = null;
    this.carregarFluidos();
    this.chunkData.clear();
    this.cacheBlocoCx = Number.NaN;
    this.cacheBlocoData = null;
    this.cacheBlocoEdicoes = null;

    // Spawn do mundo: mundo antigo nasce na Amazonia (-70,-70) como
    // sempre; mundo novo com semente aleatoria cai num bioma da
    // semente (mesma semente = mesmo lugar). Save com posicao
    // gravada sobrescreve isto logo depois (restaurarDoSave).
    const spawnMundo = this.pontoSpawnMundo();
    this.pos.set(spawnMundo.x, BASE_GROUND_Y + 2, spawnMundo.z);
    this.vel.set(0, 0, 0);
    this.updateChunksAround(this.pos.x, this.pos.z, true);
    this.pos.y = this.getSurfaceY(this.pos.x, this.pos.z) + 0.2;
    this.fallPeakY = this.pos.y;
    // Props nascem/reposicionam FATIADOS depois que o mundo ja
    // apareceu (tela preta 18/12: tudo de uma vez aqui congelava
    // a entrada por dezenas de segundos no navegador).
    const primeiraVezProps = !this.propsMundoInicializados;
    this.garantirPropsMundo();
    this.initShipwrecks();
    if (!primeiraVezProps) this.repositionPropsOnGround();
    this.enfileirarProp(() => this.aplicarPetsSalvos());
    // Prova visivel da versao ao entrar no mundo (o Gilberto nao tem
    // como saber se o APK atualizou sem isto na tela).
    this.callbacks.onPlayerStatusMsg?.(
      this.aguasCavernaRemovidas > 0
        ? `🏜️ Caverna seca v4: ${this.aguasCavernaRemovidas} águas de caverna removidas do teu mundo!`
        : '🏠 Versão telhado-hytale-3: painel do telhado arrumado — trocar estilo/material com a prévia aberta atualiza a prévia e o custo na hora, botões maiores pra dedo e custo visível no painel.',
    );
    this.pushHudSnapshot(true);
  }

  /**
   * Aplica addons/textura do mundo. Troca de textura recria os
   * materiais com a outra paleta e remesha os chunks visíveis
   * (mesmos tiles/UV, só a cor muda). Online, a config que vale é a
   * que o servidor manda (init/mundo:config) — quem entra aplica os
   * mesmos addons e a mesma textura do mundo.
   */
  public aplicarConfigMundo(addons: string[], textura: string, remesh = true) {
    const texturaNova = textura === 'oceano' ? 'oceano' : 'padrao';
    const trocouTextura = texturaNova !== this.texturaDoMundo;
    this.addonsDoMundo = [...new Set(addons.filter((a) => typeof a === 'string'))];
    this.texturaDoMundo = texturaNova;
    if (trocouTextura && this.renderer && this.materials) {
      const antigos = this.materials;
      this.materials = createWorldMaterials(this.renderer, texturaNova);
      aplicarBrilhoSolNaAgua(this.materials.waterMaterial, this.uniformesAguaSol, 'calma');
      aplicarBrilhoSolNaAgua(this.materials.waterFlowMaterial, this.uniformesAguaSol, 'escorrendo');
      aplicarCausticasNoFundo(this.materials.opaqueMaterial, this.uniformesAguaSol);
      antigos.atlasTexture.dispose();
      antigos.waterTexture.dispose();
      antigos.lavaTexture.dispose();
      if (remesh) {
        for (const key of this.chunkMeshes.keys()) {
          const [cx, cz] = key.split(',').map(Number);
          if (Number.isFinite(cx) && Number.isFinite(cz)) this.agendarRemesh(cx, cz);
        }
      }
    }
    this.pushHudSnapshot(true);
  }

  /** Água por perto (pescaria/encher garrafa): varre em volta do jogador. */
  private aguaPerto(raio = 4): boolean {
    if (this.isPlayerInWater()) return true;
    const px = Math.floor(this.pos.x);
    const py = Math.floor(this.pos.y);
    const pz = Math.floor(this.pos.z);
    for (let dx = -raio; dx <= raio; dx++) {
      for (let dz = -raio; dz <= raio; dz++) {
        for (let dy = -5; dy <= 1; dy++) {
          if (this.getBlockAt(px + dx, py + dy, pz + dz) === BLOCK_IDS.WATER) return true;
        }
      }
    }
    return false;
  }

  /**
   * Começo do addon Sobrevivência no Oceano: jangada de madeira no
   * mar da Praia dos Coqueiros, com purificador, baú e tocha. Só na
   * primeira entrada do mundo (o App chama quando não há save).
   * Online, os blocos vão pro servidor (block:set) pra todo mundo ver.
   */
  public iniciarAddonOceano() {
    if (!this.addonOceanoAtivo) return;
    const cx = 206;
    const cz = -20;
    const y = 15; // logo acima do nível do mar (WATER_LEVEL=14)
    const blocos: { x: number; y: number; z: number; bloco: number }[] = [];
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        blocos.push({ x: cx + dx, y, z: cz + dz, bloco: BLOCK_IDS.WOOD_PLANKS });
      }
    }
    blocos.push({ x: cx - 2, y: y + 1, z: cz - 2, bloco: BLOCK_IDS.LOG_PALM });
    blocos.push({ x: cx - 2, y: y + 2, z: cz - 2, bloco: BLOCK_IDS.LOG_PALM });
    blocos.push({ x: cx - 2, y: y + 3, z: cz - 2, bloco: BLOCK_IDS.LEAVES_GREEN });
    blocos.push({ x: cx + 2, y: y + 1, z: cz + 2, bloco: BLOCK_IDS.PURIFICADOR_AGUA });
    blocos.push({ x: cx + 2, y: y + 1, z: cz - 2, bloco: BLOCK_IDS.CHEST });
    blocos.push({ x: cx - 2, y: y + 1, z: cz + 2, bloco: BLOCK_IDS.TOCHA });
    this.aplicarBlocosEmLote(blocos);
    if (this.playMode === 'online') {
      for (const b of blocos) {
        this.sendWs({ type: 'block:set', x: b.x, y: b.y, z: b.z, blockId: b.bloco });
      }
    }
    this.teleportToPos(cx + 0.5, y + 1.2, cz + 0.5);
    this.sede = this.maxSede;
    this.callbacks.onPlayerStatusMsg?.(
      '🌊 Sobrevivência no Oceano: você acordou numa jangada! Pesca com a vara, enche a garrafa no mar e purifica a água pra não morrer de sede.',
    );
    this.pushHudSnapshot(true);
  }

  /**
   * Uso dos itens do addon Oceano (vara de pesca, garrafa, purificador
   * mirado). Chamado nos três caminhos de interação antes de colocar
   * bloco/comer. Sem o addon ligado no mundo, nada disso funciona.
   */
  public usarItemOceano(): boolean {
    if (!this.addonOceanoAtivo || this.morto) return false;
    const mao = this.heldBlock;
    const esquerda = this.offhandItem;
    // Purificador mirado: destila garrafa de água do mar + carvão.
    const alvo = this.targetBlock;
    if (
      alvo && this.alvoNoAlcance()
      && this.getBlockAt(alvo.x, alvo.y, alvo.z) === BLOCK_IDS.PURIFICADOR_AGUA
    ) {
      if (this.creativeMode) {
        this.callbacks.onItemCollected(ITEM_IDS.GARRAFA_AGUA_POTAVEL, 1);
        this.callbacks.onPlayerStatusMsg?.('💧 Água purificada! Garrafa de água potável no inventário.');
        return true;
      }
      const temMar = this.callbacks.onCheckHasItems?.([ITEM_IDS.GARRAFA_AGUA_MAR]);
      const temCarvao = this.callbacks.onCheckHasItems?.([ITEM_IDS.COAL]);
      if (!temMar) {
        this.callbacks.onPlayerStatusMsg?.('💧 Purificador: enche uma garrafa no mar primeiro (garrafa vazia na mão, usa perto da água).');
        return true;
      }
      if (!temCarvao) {
        this.callbacks.onPlayerStatusMsg?.('💧 Purificador: precisa de 1 carvão pra destilar a água.');
        return true;
      }
      this.callbacks.onConsumeItems?.([ITEM_IDS.GARRAFA_AGUA_MAR, ITEM_IDS.COAL]);
      this.callbacks.onItemCollected(ITEM_IDS.GARRAFA_AGUA_POTAVEL, 1);
      this.handSwing = 0.9;
      soundEngine.playEat();
      this.callbacks.onPlayerStatusMsg?.('💧 Água destilada! Garrafa de água potável pronta pra beber.');
      this.pushHudSnapshot(true);
      return true;
    }
    // Vara de pesca na mão: joga a isca (peixe vem em alguns segundos).
    if (mao === ITEM_IDS.VARA_PESCA || esquerda === ITEM_IDS.VARA_PESCA) {
      if (performance.now() < this.pescariaAte) {
        this.callbacks.onPlayerStatusMsg?.('🎣 A isca já está na água... espera o peixe fisgar!');
        return true;
      }
      if (!this.aguaPerto(5)) {
        this.callbacks.onPlayerStatusMsg?.('🎣 Chega perto da água pra pescar!');
        return true;
      }
      this.pescariaAte = performance.now() + 1000 * (3 + Math.random() * 5);
      this.handSwing = 1;
      this.callbacks.onPlayerStatusMsg?.('🎣 Isca na água... fica de olho!');
      return true;
    }
    // Garrafa vazia perto da água: enche de água do mar.
    if (mao === ITEM_IDS.GARRAFA_VAZIA || esquerda === ITEM_IDS.GARRAFA_VAZIA) {
      if (!this.aguaPerto(4)) {
        this.callbacks.onPlayerStatusMsg?.('🍶 Chega perto da água pra encher a garrafa.');
        return true;
      }
      const source = mao === ITEM_IDS.GARRAFA_VAZIA ? 'main' : 'offhand';
      if (this.creativeMode || this.callbacks.onBucketSwap?.(ITEM_IDS.GARRAFA_VAZIA, ITEM_IDS.GARRAFA_AGUA_MAR, source)) {
        this.handSwing = 0.9;
        this.callbacks.onPlayerStatusMsg?.('🍶 Garrafa cheia de água do mar. Purifica antes de beber — água salgada faz mal!');
        return true;
      }
      return true;
    }
    return false;
  }

  /** Tick do addon Oceano: sede descendo + peixe fisgando. */
  private tickAddonOceano(dt: number) {
    if (!this.addonOceanoAtivo || this.creativeMode || this.morto || this.servidor) return;
    // Sede: cai devagar; correndo/nadando/sol forte cai mais rápido.
    this.sedeTimer += dt;
    const ritmo = this.isPlayerInWater() ? 14 : 22;
    if (this.sedeTimer >= ritmo) {
      this.sedeTimer = 0;
      if (this.sede > 0) {
        this.sede = Math.max(0, this.sede - 1);
        if (this.sede === 6) {
          this.callbacks.onPlayerStatusMsg?.('🥵 Você está com sede! Bebe água potável.');
        }
        this.pushHudSnapshot(true);
      }
    }
    if (this.sede <= 0) {
      this.sedeDanoTimer += dt;
      if (this.sedeDanoTimer >= 4) {
        this.sedeDanoTimer = 0;
        if (this.hp > 1) this.applyPlayerDamage(1, 'morreu de sede no oceano');
      }
    } else {
      this.sedeDanoTimer = 0;
    }
    // Pescaria: peixe fisgou!
    if (this.pescariaAte > 0 && performance.now() >= this.pescariaAte) {
      this.pescariaAte = 0;
      const sorte = Math.random();
      if (sorte < 0.72) {
        this.callbacks.onItemCollected(ITEM_IDS.RAW_FISH, 1);
        this.callbacks.onPlayerStatusMsg?.('🎣 Fisgou um peixe! Assa na fornalha pra comer bem.');
      } else if (sorte < 0.86) {
        this.callbacks.onItemCollected(ITEM_IDS.STRING, 1);
        this.callbacks.onPlayerStatusMsg?.('🎣 Veio uma linha enrolada no anzol...');
      } else if (sorte < 0.95) {
        this.callbacks.onItemCollected(133, 2);
        this.callbacks.onPlayerStatusMsg?.('🎣 Tesouro do mar: 2 moedas de ouro!');
      } else {
        this.callbacks.onPlayerStatusMsg?.('🎣 O peixe escapou... joga a isca de novo!');
      }
      this.handSwing = 1;
      this.pushHudSnapshot(true);
    }
  }

  public activateBoost(seconds = 60) {
    this.boostUntil = performance.now() + seconds * 1000;
    this.pushHudSnapshot(true);
  }

  public resetTrophies() {
    this.collectedTrophies.clear();
    for (const [, rig] of this.trophyMeshes) {
      rig.group.visible = true;
    }
    this.pushHudSnapshot(true);
  }

  public unstuck() {
    // Destravar é LOCAL: procura espaço livre do lado, na mesma
    // altura. Antes usava getSurfaceY (topo da coluna) e quem
    // apertava R/botão na caverna era teleportado para a superfície.
    const livre = this.posicaoLivrePerto(this.pos.x, this.pos.y, this.pos.z, 2);
    if (livre) this.pos.set(livre.x, livre.y + 0.05, livre.z);
    this.vel.set(0, 0, 0);
    this.onGround = false;
    this.fallPeakY = this.pos.y;
    this.pushHudSnapshot(true);
  }

  public toggleCameraMode() {
    // Ciclo igual Minecraft (F5, pedido do Gilberto 18/12):
    // 1ª pessoa → 3ª atrás → 3ª de frente → 1ª pessoa.
    const order: CameraMode[] = ['first', 'third', 'second'];
    this.cameraMode = order[(order.indexOf(this.cameraMode) + 1) % order.length];
    this.localCharRig.group.visible = this.cameraMode !== 'first' && !this.activeVehicleId;
    this.fpHand.group.visible = this.cameraMode === 'first' && !this.activeVehicleId;
    // Rig invisivel nao precisa atualizar matriz todo frame.
    this.localCharRig.group.matrixAutoUpdate = this.localCharRig.group.visible;
    this.fpHand.group.matrixAutoUpdate = this.fpHand.group.visible;
    this.pushHudSnapshot(true);
  }

  public setHeldBlock(blockId: number) {
    this.heldBlock = blockId;
    this.fpHand.update(this.skin, this.heldBlock, this.offhandItem);
    this.localCharRig.setHeldBlock(blockId);
  }

  public setOffhandItem(itemId: number) {
    this.offhandItem = itemId;
    this.fpHand.update(this.skin, this.heldBlock, this.offhandItem);
    this.localCharRig.setOffhandItem(itemId);
    this.pushHudSnapshot(true);
  }

  public updateLocalLook(name: string, skin: SkinConfig) {
    this.playerName = name;
    this.skin = skin;
    this.localCharRig.updateLook(name, skin);
    this.fpHand.update(skin, this.heldBlock, this.offhandItem);
    if (this.playMode === 'online') {
      this.sendWs({ type: 'player:skin', name, skin });
    }
  }

  /** Teleporte para uma posição exata (comando /tp e /tpa aceito). */
  public teleportToPos(x: number, y: number, z: number) {
    if (this.activeVehicleId) {
      this.exitCurrentVehicle();
    }
    this.updateChunksAround(x, z, true);
    this.pos.set(x, y + 0.5, z);
    this.vel.set(0, 0, 0);
    this.fallPeakY = this.pos.y;
    this.pushHudSnapshot(true);
  }

  public teleportTo(x: number, z: number) {
    if (this.activeVehicleId) {
      this.exitCurrentVehicle();
    }
    this.updateChunksAround(x, z, true);
    const y = this.getSurfaceY(x, z) + 0.5;
    this.pos.set(x, y, z);
    this.vel.set(0, 0, 0);
    this.pushHudSnapshot(true);
  }

  // --- Spawn marcado na cama (clicou na cama = spawn marcado) ---
  /** Guarda o spawn marcado na cama (o App chama ao entrar no mundo e ao clicar na cama). */
  public definirSpawnNaCama(x: number, z: number, casaId: string, y?: number): void {
    this.spawnNaCama = { x, z, casaId, y };
  }

  /**
   * Dormir na cama: à noite, pula para a manhã (igual ao Minecraft).
   * Devolve true se dormiu; de dia devolve false (só marca o spawn).
   */
  /** Da para dormir agora? Se esta escuro (noite), da - em qualquer
   *  modo. Ceu, relogio do HUD e esta regra usam o mesmo getTimeOfDay. */
  public podeDormirAgora(): boolean {
    const t = this.getTimeOfDay();
    return t >= 0.77 || t < 0.25;
  }

  public tentarDormirNaCama(): boolean {
    const t = this.getTimeOfDay();
    const noite = t >= 0.77 || t < 0.25;
    if (!noite) return false;
    if (this.playMode === 'online' && this.autoTime) {
      // Online: adianta o relogio deste jogador ate a manha (0,32).
      const falta = ((0.32 - t) % 1 + 1) % 1;
      this.sleepShiftMs += falta * DAY_CYCLE_SEC * 1000;
    } else {
      // Offline/manual: rebobina o relogio para ser manha (0,32) e
      // volta pro automatico, senao o preset congelado (ex.: Noite)
      // prendia o jogo na noite ao entrar de novo.
      this.autoTime = true;
      this.offlineStartMs = Date.now() - (0.32 - 0.38) * DAY_CYCLE_SEC * 1000;
    }
    // Acorda recuperado igual ao Minecraft: vida cheia.
    this.hp = this.maxHp;
    this.pushHudSnapshot(true);
    return true;
  }

  /** Tira a marca do spawn na cama (o jogador volta a nascer na Amazônia). */
  public limparSpawnNaCama(): void {
    this.spawnNaCama = null;
  }

  /** Tem spawn marcado numa cama? */
  public temSpawnNaCama(): boolean {
    return this.spawnNaCama !== null;
  }

  /** Leva o jogador para a cama onde o spawn está marcado. Devolve false se não há marca. */
  public irParaSpawnNaCama(): boolean {
    if (!this.spawnNaCama) return false;
    if (this.activeVehicleId) this.exitCurrentVehicle();
    this.updateChunksAround(this.spawnNaCama.x, this.spawnNaCama.z, true);
    // A cama fica em cima do piso da casa (y = 19): o jogador acorda
    // em cima da cama, e não no telhado (o teleportTo usaria o topo).
    this.pos.set(this.spawnNaCama.x, this.spawnNaCama.y ?? BASE_GROUND_Y + 1.6, this.spawnNaCama.z);
    this.vel.set(0, 0, 0);
    this.fallPeakY = this.pos.y;
    this.pushHudSnapshot(true);
    return true;
  }

  // --- Mover clicando: selecionar casa/cama no mundo (sem coordenada) ---
  /**
   * Modo de seleção do dono: 'nenhum' = jogo normal; 'casa' = tocar
   * numa casa para mover ela; 'cama' = tocar numa cama para mover ela.
   * O App.tsx liga isto quando o dono aperta "Mover casa clicando" ou
   * "Mover cama clicando" no Painel do Dono.
   */
  public modoSelecao: 'nenhum' | 'casa' | 'cama' = 'nenhum';

  /** Caixa dourada que marca a casa/cama selecionada no mundo. */
  private destaqueMover: THREE.LineSegments | null = null;

  /** Mostra a caixa dourada em volta da casa ou da cama selecionada. */
  public definirDestaque(alvo: { tipo: 'casa' | 'cama'; casaId: string } | null): void {
    this.limparDestaque();
    if (!alvo) return;
    const casa = listarCasasDaVila().find((c) => c.id === alvo.casaId);
    if (!casa) return;
    const box = new THREE.Box3();
    if (alvo.tipo === 'casa') {
      box.set(
        new THREE.Vector3(casa.x - 1, CHAO_DA_VILA_Y, casa.z - 1),
        new THREE.Vector3(casa.x + casa.largura + 1, BASE_GROUND_Y + 8, casa.z + casa.profundidade + 1),
      );
    } else {
      const pos = posicaoCama(casa);
      box.set(
        new THREE.Vector3(pos.x - 0.6, BASE_GROUND_Y + 0.9, pos.z - 1.1),
        new THREE.Vector3(pos.x + 0.6, BASE_GROUND_Y + 1.7, pos.z + 1.1),
      );
    }
    const geo = new THREE.EdgesGeometry(new THREE.BoxGeometry(
      box.max.x - box.min.x, box.max.y - box.min.y, box.max.z - box.min.z,
    ));
    const mat = new THREE.LineBasicMaterial({ color: 0xfacc15 });
    const linhas = new THREE.LineSegments(geo, mat);
    linhas.position.set((box.min.x + box.max.x) / 2, (box.min.y + box.max.y) / 2, (box.min.z + box.max.z) / 2);
    this.scene.add(linhas);
    this.destaqueMover = linhas;
  }

  /** Apaga a caixa dourada da casa/cama selecionada. */
  public limparDestaque(): void {
    if (this.destaqueMover) {
      this.scene.remove(this.destaqueMover);
      this.destaqueMover.geometry.dispose();
      (this.destaqueMover.material as THREE.Material).dispose();
      this.destaqueMover = null;
    }
  }

  /**
   * Descobre o que o dono tocou na tela: uma cama ou uma casa da vila.
   * A cama é testada primeiro (é menor e fica dentro da casa). Devolve
   * null quando não tocou em nenhuma casa/cama. Usado pelo clique/toque
   * no canvas — no modo mover e também no clique normal na cama (que
   * marca o spawn automaticamente).
   */
  public pickCasaOuCama(clientX: number, clientY: number): { tipo: 'casa' | 'cama'; casaId: string } | null {
    if (this.dimension !== 'overworld') return null;
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    const ndc = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1,
    );
    const ray = new THREE.Raycaster();
    ray.setFromCamera(ndc, this.camera);
    ray.far = 45;
    const ponto = new THREE.Vector3();
    let melhor: { tipo: 'casa' | 'cama'; casaId: string; dist: number } | null = null;
    for (const casa of listarCasasDaVila()) {
      if (this.camasQuebradas.has(casa.id)) {
        // Cama quebrada não existe mais: só a casa pode ser tocada.
        const caixaCasaQuebrada = new THREE.Box3(
          new THREE.Vector3(casa.x - 1, CHAO_DA_VILA_Y, casa.z - 1),
          new THREE.Vector3(casa.x + casa.largura + 1, BASE_GROUND_Y + 8, casa.z + casa.profundidade + 1),
        );
        const hitCasaQuebrada = ray.ray.intersectBox(caixaCasaQuebrada, ponto);
        if (hitCasaQuebrada) {
          const dist = hitCasaQuebrada.distanceTo(ray.ray.origin);
          if (!melhor || dist < melhor.dist) melhor = { tipo: 'casa', casaId: casa.id, dist };
        }
        continue;
      }
      const pos = posicaoCama(casa);
      const caixaCama = new THREE.Box3(
        new THREE.Vector3(pos.x - 0.6, BASE_GROUND_Y + 0.9, pos.z - 1.1),
        new THREE.Vector3(pos.x + 0.6, BASE_GROUND_Y + 1.7, pos.z + 1.1),
      );
      const hitCama = ray.ray.intersectBox(caixaCama, ponto);
      if (hitCama) {
        const dist = hitCama.distanceTo(ray.ray.origin);
        if (!melhor || dist < melhor.dist) melhor = { tipo: 'cama', casaId: casa.id, dist };
      }
      const caixaCasa = new THREE.Box3(
        new THREE.Vector3(casa.x - 1, CHAO_DA_VILA_Y, casa.z - 1),
        new THREE.Vector3(casa.x + casa.largura + 1, BASE_GROUND_Y + 8, casa.z + casa.profundidade + 1),
      );
      const hitCasa = ray.ray.intersectBox(caixaCasa, ponto);
      if (hitCasa) {
        const dist = hitCasa.distanceTo(ray.ray.origin);
        if (!melhor || dist < melhor.dist) melhor = { tipo: 'casa', casaId: casa.id, dist };
      }
    }
    return melhor ? { tipo: melhor.tipo, casaId: melhor.casaId } : null;
  }

  public spawnVehicleAhead(vehicleType: VehicleType, color?: string) {
    const meta = VEHICLE_CATALOG[vehicleType];
    const dirX = -Math.sin(this.yaw);
    const dirZ = -Math.cos(this.yaw);
    const sx = this.pos.x + dirX * 6;
    const sz = this.pos.z + dirZ * 6;
    const minWater = meta.category === 'barco' ? WATER_LEVEL + 0.05 : WATER_LEVEL + 0.5;
    const sy = Math.max(minWater, this.getSurfaceY(sx, sz));
    if (this.playMode === 'offline') {
      const veh: VehicleState = {
        id: `v-${Math.random().toString(36).slice(2, 9)}`,
        type: vehicleType,
        x: sx,
        y: sy,
        z: sz,
        yaw: this.yaw,
        pitch: 0,
        roll: 0,
        speed: 0,
        color: color || meta.defaultColor,
        driverId: null,
      };
      this.upsertVehicle(veh, true);
      return;
    }
    this.sendWs({
      type: 'vehicle:spawn',
      vehicleType,
      x: sx,
      y: sy,
      z: sz,
      yaw: this.yaw,
      color: color || meta.defaultColor,
    });
  }

  public sendChat(text: string) {
    this.sendWs({ type: 'chat:send', text });
  }

  public setTouchInput(mx: number, my: number) {
    if (mx !== 0 || my !== 0) {
      this.isTouch = true;
      this.lastTouchAt = performance.now();
      this.setInputSource('toque');
    }
    // Analogico DIRETO (14/12, falha repetida no Moto G9: so ia pra
    // frente, tras/lados mortos): sem eixo dominante - ele zerava o
    // eixo menor e qualquer dedo um pouco torto perdia o lado/tras.
    // So zona morta pequena no centro, vetor cru nas 4 direcoes e
    // diagonais, igual Minecraft mobile.
    let x = Math.max(-1, Math.min(1, mx));
    let y = Math.max(-1, Math.min(1, my));
    const mag = Math.hypot(x, y);
    if (mag < 0.12) { x = 0; y = 0; }
    else if (mag > 1) { x /= mag; y /= mag; }
    this.touchMove.x = x;
    this.touchMove.y = y;
  }

  public setVirtualKey(action: string, pressed: boolean) {
    soundEngine.unlockAudio();
    if (pressed) {
      this.isTouch = true;
      this.lastTouchAt = performance.now();
      this.setInputSource('toque');
    }
    if (action === 'down' && pressed && !this.touchAct.down) {
      this.agacharPendenteAte = performance.now() + 1500;
    }
    this.touchAct[action as ControlAction] = pressed;
  }

  /** Limpa TODA entrada segurada (teclado, botoes virtuais, analogico
   *  e controle). Botao/tecla que solta fora da janela, com menu
   *  aberto, HUD desmontado ou na troca de mundo nunca manda o
   *  "soltou" — sem limpar, o estado fica preso e o personagem
   *  pula/anda sozinho pra sempre (bug do pulo, 15/12). */
  private limparEntradasPresas(forcar = false) {
    this.keys = {};
    this.touchAct = {};
    this.touchMove.x = 0;
    this.touchMove.y = 0;
    this.gpJump = false;
    this.gpDown = false;
    this.gpBoost = false;
    this.gpMoveX = 0;
    this.gpMoveY = 0;
    // Dedo ainda em cima do botão Quebrar: blur/visibilidade do navegador
    // no celular não podem cortar a quebra no meio (era o "para de
    // quebrar" no HUD). Só menu/mundo/morte forçam a limpeza.
    if (forcar || !this.hudQuebrarSegurado) {
      this.miningHeld = false;
    }
    if (forcar) this.hudQuebrarSegurado = false;
  }

  // Controles configuráveis: uma ação está pressionada se qualquer tecla/botão ligado a ela estiver.
  private keyHeld(a: ControlAction): boolean {
    if (this.touchAct[a]) return true;
    for (const k of getBindings().keys[a]) if (this.keys[k]) return true;
    return false;
  }

  private codeIs(code: string, a: ControlAction): boolean {
    return getBindings().keys[a].includes(code);
  }

  private padHeld(a: ControlAction): boolean {
    for (const i of getBindings().pad[a]) if (this.gpRaw[i]) return true;
    return false;
  }

  private padJust(a: ControlAction): boolean {
    for (const i of getBindings().pad[a]) if (this.gpRaw[i] && !this.prevGpButtons[i]) return true;
    return false;
  }

  private padReleased(a: ControlAction): boolean {
    for (const i of getBindings().pad[a]) if (!this.gpRaw[i] && this.prevGpButtons[i]) return true;
    return false;
  }

  public rotateCameraDelta(dx: number, dy: number) {
    if (this.menuOpen || this.chatFocused) return;
    const sens = 0.0042;
    this.yaw -= dx * sens;
    this.pitch = THREE.MathUtils.clamp(
      this.pitch - dy * sens,
      -Math.PI / 2 + 0.05,
      Math.PI / 2 - 0.05,
    );
  }

  public triggerTouchAction(
    action: 'jump' | 'break' | 'place' | 'vehicle' | 'horn' | 'camera' | 'unstuck' | 'swap' | 'drop' | 'eat' | 'fly',
  ) {
    soundEngine.unlockAudio();
    if (this.morto) return;
    if (action === 'jump') {
      if (this.isFlying) {
        this.vel.y = 8.5;
      } else if (this.onGround) {
        // Um pulo so: sem pulo duplo no ar, igual ao Minecraft.
        this.vel.y = performance.now() < this.boostUntil ? 9.8 : 8.0; // pulo igual Minecraft: ~1,25 bloco (20/12)
        this.onGround = false;
      } else if (this.isPlayerInWater() || this.isPlayerInLava()) {
        // Nadando, o botao de pular sobe na agua (nao e pulo duplo).
        this.vel.y = 4.9;
      }
    } else if (action === 'break') {
      this.breakTargetBlockInstant();
    } else if (action === 'place') {
      // Livro na mão: o botão de usar abre a leitura do Guia dos Portais.
      if (this.tentarAbrirLivro()) return;
      if (this.arremessarBolaGelo()) return;
      // Arco na mão (celular): tocar Colocar puxa, tocar de novo solta.
      if (this.arcoNaMao()) {
        if (this.arcoPuxandoDesde > 0) this.soltarArco();
        else this.comecarPuxarArco();
        return;
      }
      // Botão Colocar = intenção de colocar. Com fornalha/bloco na mão
      // ele coloca no chão mirado, mesmo com um baú do lado — antes
      // qualquer baú PERTO roubava o clique e abria no lugar de
      // colocar. Sem item de colocar, mirar no baú/fornalha abre.
      // Comida na mao: tocar Colocar come (antes bau/fornalha
      // mirados roubavam o toque e ele nao conseguia comer).
      if (this.usarTesourosCachoeira()) return;
      if (this.usarItemOceano()) return;
      if (this.hasFoodInHands()) {
        this.eatHeldFood();
        return;
      }
      const vitrolaMira = this.vitrolaNaMira();
      if (vitrolaMira && this.alternarVitrola(vitrolaMira.x, vitrolaMira.y, vitrolaMira.z)) return;
      if (this.temItemDeColocarNaMao()) {
        this.placeBlockAtTarget();
        return;
      }
      const camaVila = this.camaDaVilaNaMira();
      if (camaVila && this.clicarCamaDaVila(camaVila.casaId)) return;
      const bauKey = this.findTargetedBauKey();
      if (bauKey) {
        this.abrirBau(bauKey);
        return;
      }
      const furnaceKey = this.findTargetedFurnaceKey();
      if (furnaceKey) {
        this.callbacks.onOpenFurnace?.(furnaceKey);
      } else if (this.findTargetedMesaKey()) {
        this.callbacks.onOpenMesa?.();
      } else if (this.findTargetedEncantamentoKey()) {
        this.callbacks.onOpenEncantamento?.();
      } else {
        this.placeBlockAtTarget();
      }
    } else if (action === 'vehicle') {
      this.toggleVehicleInteraction();
    } else if (action === 'horn') {
      soundEngine.playHorn();
    } else if (action === 'camera') {
      this.toggleCameraMode();
    } else if (action === 'unstuck') {
      this.unstuck();
    } else if (action === 'swap') {
      this.callbacks.onSwapOffhand();
    } else if (action === 'drop') {
      this.dropHeldItem();
    } else if (action === 'eat') {
      this.eatHeldFood();
    } else if (action === 'fly') {
      this.toggleFly();
    }
  }

  // --- Dimensões: portais, troca de mundo e boss ---
  // Partículazinhas subindo do miolo do portal perto do jogador,
  // poucas e com teto — sem custo quando longe (Moto G9).
  private spawnPortalParticles(dt: number) {
    this.portalParticleTimer -= dt;
    if (this.portalParticleTimer > 0 || this.menuOpen) return;
    const poucas = this.modoOtimizacao || this.configRender.particulas === 'baixo';
    this.portalParticleTimer = poucas ? 0.8 : 0.4;
    if (this.debrisParticles.length >= this.tetoFragmentos()) return;
    const bx = Math.floor(this.pos.x);
    const by = Math.floor(this.pos.y);
    const bz = Math.floor(this.pos.z);
    const cores: Record<number, string[]> = {
      [BLOCK_IDS.PORTAL_TO_OVERWORLD]: ['#38bdf8', '#e0f2fe'],
      [BLOCK_IDS.PORTAL_TO_TESOURO]: ['#4ade80', '#fde047'],
      [BLOCK_IDS.PORTAL_TO_SOMBRIA]: ['#a855f7', '#f87171'],
    };
    let geradas = 0;
    const limite = poucas ? 1 : this.configRender.particulas === 'medio' ? 2 : 3;
    for (let dx = -7; dx <= 7 && geradas < limite; dx++) {
      for (let dz = -7; dz <= 7 && geradas < limite; dz++) {
        for (let dy = -2; dy <= 5 && geradas < limite; dy++) {
          const id = this.getBlockAt(bx + dx, by + dy, bz + dz);
          const cor = cores[id];
          if (!cor || Math.random() > 0.35) continue;
          const mat = new THREE.MeshBasicMaterial({
            color: cor[Math.floor(Math.random() * cor.length)],
            transparent: true,
            opacity: 0.9,
          });
          const mesh = new THREE.Mesh(this.debrisGeo, mat);
          mesh.scale.setScalar(0.45);
          mesh.position.set(
            bx + dx + 0.2 + Math.random() * 0.6,
            by + dy + Math.random() * 0.7,
            bz + dz + 0.2 + Math.random() * 0.6,
          );
          this.scene.add(mesh);
          this.debrisParticles.push({
            mesh,
            vx: (Math.random() - 0.5) * 0.35,
            vy: 0.7 + Math.random() * 0.7,
            vz: (Math.random() - 0.5) * 0.35,
            life: 0,
            maxLife: 0.9 + Math.random() * 0.6,
          });
          geradas++;
        }
      }
    }
  }

  private updatePortals(dt: number) {
    this.spawnPortalParticles(dt);
    this.portalCooldown = Math.max(0, this.portalCooldown - dt);
    if (this.portalCooldown > 0 || this.menuOpen || this.activeVehicleId) return;
    // Montado não atravessa: a montaria teleportava junto e sumia
    // na dimensão (ou puxava o jogador de volta).
    if (this.montadoEm) return;
    // Portais ainda não sincronizam com o servidor multiplayer
    if (this.playMode === 'online') return;
    const bx = Math.floor(this.pos.x);
    const bz = Math.floor(this.pos.z);
    for (const by of [Math.floor(this.pos.y), Math.floor(this.pos.y + 1)]) {
      const target = PORTAL_TARGETS[this.getBlockAt(bx, by, bz)];
      if (target && target !== this.dimension) {
        this.portalCooldown = 2.5;
        this.enterDimension(target, bx, bz);
        return;
      }
    }
  }

  private enterDimension(target: DimensionId, bx: number, bz: number) {
    let arrival: { x: number; y?: number; z: number; yaw?: number };
    if (target === 'overworld') {
      // Volta ao overworld sem ponto de retorno gravado: vai para o
      // spawn na Amazônia, não para a praça da vila (0.5, 0.5).
      arrival = this.overworldReturn ?? this.pontoSpawnMundo();
    } else {
      if (this.dimension === 'overworld') {
        // Guarda onde ele estava (x/y/z + direção): voltar pelo
        // portal devolve no mesmo lugar — antes caía no topo da
        // coluna (telhado/superfície) 2,5 blocos ao sul.
        this.overworldReturn = { x: this.pos.x, y: this.pos.y, z: this.pos.z, yaw: this.yaw };
      }
      arrival = DIM_SPAWN[target];
    }

    // Prévia/construção/animação de pistão são da dimensão de origem:
    // atravessar o portal cancela tudo, senão bloco era colocado nas
    // coordenadas antigas dentro da dimensão nova.
    this.cancelarPreviaEstrutura();
    this.construcaoFila = null;
    for (const a of this.animacoesPistao) { this.scene.remove(a.group); descartarGrupo(a.group); }
    this.animacoesPistao = [];
    // Cada dimensão guarda suas próprias edições de bloco
    this.blockEditsByDim.set(this.dimension, this.blockEdits);
    let editsDestino = this.blockEditsByDim.get(target);
    if (!editsDestino) {
      editsDestino = new Map<string, number>();
      if (this.playMode === 'offline') {
        try {
          const raw = localStorage.getItem(this.chaveEdits(target));
          if (raw) {
            const parsed = JSON.parse(raw) as Record<string, number>;
            for (const [k, v] of Object.entries(parsed)) editsDestino.set(k, v);
          }
        } catch { /* save da dimensão ilegível: começa limpa */ }
      }
    }
    this.blockEdits = editsDestino;
    this.blockEditsByDim.set(target, this.blockEdits);
    this.reindexarEdicoes();
    this.fluidCellsByDim.set(this.dimension, this.fluidCells);
    this.dimension = target;
    this.fluidQueue.clear();
    this.fluidChunksSujos.clear();
    const fluidosDim = this.fluidCellsByDim.get(target);
    if (fluidosDim) this.fluidCells = fluidosDim;
    else this.carregarFluidos();
    this.fluidCellsByDim.set(target, this.fluidCells);

    for (const mesh of this.chunkMeshes.values()) {
      this.scene.remove(mesh.group);
      disposeChunkMesh(mesh);
    }
    this.chunkMeshes.clear();
    this.chunkData.clear();
    this.cacheBlocoCx = Number.NaN;
    this.cacheBlocoData = null;
    this.cacheBlocoEdicoes = null;
    this.chunkQueue = [];
    this.remeshQueue.clear();
    for (const m of this.mobs) { this.scene.remove(m.rig.group); descartarGrupo(m.rig.group); }
    this.mobs = [];
    for (const f of this.flechas) { this.scene.remove(f.mesh); descartarGrupo(f.mesh); }
    this.flechas = [];
    for (const ent of this.droppedItems.values()) { this.scene.remove(ent.mesh); descartarGrupo(ent.mesh); }
    this.droppedItems.clear();
    this.lastCenterCx = Number.NaN;
    this.lastCenterCz = Number.NaN;

    this.updateChunksAround(arrival.x, arrival.z, true);
    // Chegada com altura gravada (retorno do portal): usa ela se as
    // células do corpo estiverem livres; senão, topo da coluna.
    let chegadaY = this.getSurfaceY(arrival.x, arrival.z) + 0.5;
    if (arrival.y !== undefined) {
      const ax = Math.floor(arrival.x), az = Math.floor(arrival.z);
      const livre = (yy: number) => {
        const b = this.getBlockAt(ax, yy, az);
        return b === BLOCK_IDS.AIR || b === BLOCK_IDS.WATER ||
          b === BLOCK_IDS.PORTAL_TO_OVERWORLD || b === BLOCK_IDS.PORTAL_TO_TESOURO ||
          b === BLOCK_IDS.PORTAL_TO_SOMBRIA;
      };
      if (livre(Math.floor(arrival.y)) && livre(Math.floor(arrival.y) + 1)) {
        chegadaY = arrival.y;
      }
    }
    this.pos.set(arrival.x, chegadaY, arrival.z);
    if (arrival.yaw !== undefined) this.yaw = arrival.yaw;
    this.vel.set(0, 0, 0);
    this.fallPeakY = this.pos.y;
    if (target === 'sombria') {
      this.enteredSombria = true;
      this.spawnBossIfNeeded();
    }
    if (target === 'tesouro') {
      this.spawnGoldBossIfNeeded();
    }
    // Caixões são por dimensão: refiltra ao chegar.
    this.mostrarCaixoes(this.caixoesLista);
    this.callbacks.onPlayerStatusMsg?.(`Você entrou: ${DIM_NAMES[target]}`);
    // Troca de dimensao nao solta o mouse: cursor continua escondido
    // e a visao girando do outro lado, sem clicar.
    if (this.deveCapturarMouse()) this.refixarMouseAoVoltar();
    this.pushHudSnapshot(true);
  }

  // ================= SERVIDORES: BED WARS PVP + ONE BLOCK =================
  // Pedido do Gilberto (14/12): "cria dois servidores no meu jogo: um
  // bed Wars de PVP e one block de um bloco". Cada servidor entra como
  // mundo separado (save/inventario proprios no App), entao o mundo
  // normal dele nao e tocado. Bed Wars: partida contra 3 BOTS (sem
  // servidor multiplayer real nesta entrega - honestidade no relatorio).
  private aplicarEstadoServidor(estado: {
    modo: 'bedwars' | 'oneblock'; meuTime: number; camas: boolean[];
    quebradosOneBlock: number; jogadores: { id: string; name: string; time: number }[];
    eliminados?: string[]; vencedor?: { nome: string; time: number } | null;
  }) {
    if (estado.modo === 'oneblock') {
      if (estado.quebradosOneBlock > this.obQuebrados) {
        this.obQuebrados = estado.quebradosOneBlock;
        this.obFase = this.faseOneBlock(this.obQuebrados);
        const blocoAtualOb = this.getBlockAt(ONEBLOCK_BLOCO.x, ONEBLOCK_BLOCO.y, ONEBLOCK_BLOCO.z);
        if (blocoAtualOb !== BLOCK_IDS.AIR) this.obUltimoBloco = blocoAtualOb;
        this.atualizarAldeaoOneBlock();
      }
      this.pushHudSnapshot(true);
      return;
    }
    const timeAntes = this.bwMeuTime;
    if (estado.meuTime >= 0) this.bwMeuTime = estado.meuTime;
    this.bwTimesReais = new Set(
      estado.jogadores.filter((j) => j.id !== this.localPlayerId && j.time >= 0).map((j) => j.time),
    );
    this.bwCamasOnline = estado.camas;
    if (this.servidor === 'bedwars') {
      // Minha cama caiu (jogador real quebrou): sem respawn.
      const minhaViva = estado.camas[this.bwMeuTime] !== false;
      if (this.bwCamaJogadorViva && !minhaViva) {
        this.callbacks.onPlayerStatusMsg?.('💥 TUA CAMA FOI QUEBRADA por um jogador! Se cair agora, acabou pra você!');
        soundEngine.playMobDeath?.('zombie', 0.8);
      }
      this.bwCamaJogadorViva = minhaViva;
      for (const bot of this.bwBots) {
        const idx = BEDWARS_ILHAS.findIndex((i) => i.time === bot.time);
        if (idx >= 0 && estado.camas[idx] === false && bot.camaViva) {
          bot.camaViva = false;
          for (const c of BEDWARS_ILHAS[idx].cama) this.setBlockLocal(c.x, c.y, c.z, BLOCK_IDS.AIR);
          if (!bot.vivo && !bot.eliminado) this.matarBotBedWars(bot, 'cama quebrada');
        }
      }
      // Time mudou ao conectar (vaga da sala): nasce na ilha certa
      // e bots so nas vagas sem jogador real.
      if (timeAntes !== this.bwMeuTime) {
        const ilha = BEDWARS_ILHAS[this.bwMeuTime];
        this.pos.set(ilha.spawn.x, ilha.spawn.y, ilha.spawn.z);
        this.vel.set(0, 0, 0);
        this.fallPeakY = this.pos.y;
        this.callbacks.onPlayerStatusMsg?.(
          `🛏️⚔️ BED WARS ONLINE! Você é o time ${ilha.nome.replace(' (você)', '')}. Jogadores reais na partida: ${estado.jogadores.length}. Bots completam as vagas vazias.`,
        );
      }
      this.reconciliarBotsBedWars();
      // Vitoria/derrota online: vencedor do servidor ou todos os
      // inimigos (bots + jogadores reais) eliminados.
      this.bwEliminadosOnline = new Set(estado.eliminados || []);
      const euEliminado = this.localPlayerId
        ? this.bwEliminadosOnline.has(this.localPlayerId) : false;
      if (!this.bwFimPartida && estado.vencedor && estado.vencedor.time === this.bwMeuTime
        && this.bwBots.every((b) => b.eliminado)) {
        this.bwFimPartida = true;
        soundEngine.playLevelUp?.();
        this.mostrarFimBedWars(true, estado.vencedor.nome);
      } else if (this.bwFimPartida && euEliminado && estado.vencedor
        && estado.vencedor.time !== this.bwMeuTime) {
        this.mostrarFimBedWars(false, estado.vencedor.nome);
      } else if (!this.bwFimPartida && !euEliminado
        && this.bwBots.length > 0 && this.bwBots.every((b) => b.eliminado)
        && estado.jogadores.every((j) => j.time === this.bwMeuTime
          || this.bwEliminadosOnline.has(j.id))) {
        this.bwFimPartida = true;
        soundEngine.playLevelUp?.();
        this.mostrarFimBedWars(true);
      }
    }
    this.pushHudSnapshot(true);
  }

  /** Bot so existe em vaga sem jogador real (online); offline, os 3. */
  private reconciliarBotsBedWars() {
    if (this.servidor !== 'bedwars') return;
    const antes = this.bwBots.length;
    this.bwBots = this.bwBots.filter((bot) => {
      const idx = BEDWARS_ILHAS.findIndex((i) => i.time === bot.time);
      const ocupado = idx === this.bwMeuTime || this.bwTimesReais.has(idx);
      if (ocupado) {
        this.scene.remove(bot.rig.group);
        descartarGrupo(bot.rig.group);
        return false;
      }
      return true;
    });
    if (this.bwBots.length !== antes) this.pushHudSnapshot(true);
  }

  public entrarServidor(modo: 'bedwars' | 'oneblock') {
    this.limparBotsBedWars();
    this.servidor = modo;
    this.morto = false;
    this.hp = this.maxHp;
    this.hunger = this.maxHunger;
    this.oxygen = this.maxOxygen;
    this.creativeMode = false;
    this.isFlying = false;
    if (modo === 'bedwars') {
      // Partida reinicia limpa: pontes/blocos da partida anterior somem.
      try { localStorage.removeItem(this.chaveEdits('bedwars')); } catch { /* segue */ }
      this.blockEditsByDim.delete('bedwars');
      this.fluidCellsByDim.delete('bedwars');
    }
    this.enterDimension(modo, 0, 0);
    if (modo === 'bedwars') this.iniciarPartidaBedWars();
    else this.iniciarOneBlock();
    for (const edit of this.editsServidorPendentes) this.applyRemoteBlockEdit(edit);
    this.editsServidorPendentes = [];
    if (this.bwCamasOnline) {
      this.aplicarEstadoServidor({
        modo, meuTime: this.bwMeuTime, camas: this.bwCamasOnline,
        quebradosOneBlock: this.obQuebrados,
        jogadores: Array.from(this.remotePlayers.values()).map((pl) => ({
          id: pl.id, name: pl.name, time: pl.timeBedWars ?? -1,
        })),
      });
    }
    this.refixarMouseAoVoltar();
    this.pushHudSnapshot(true);
  }

  private limparBotsBedWars() {
    for (const b of this.bwBots) {
      this.scene.remove(b.rig.group);
      descartarGrupo(b.rig.group);
    }
    this.bwBots = [];
    for (const a of this.bwAldeoes) {
      this.scene.remove(a.rig.group);
      descartarGrupo(a.rig.group);
    }
    this.bwAldeoes = [];
  }

  /** Dois aldeoes de loja em cada ilha do Bed Wars: um de
   *  EQUIPAMENTOS (ferreiro) e um de BLOCOS (comerciante), virados
   *  pro meio, sem nome flutuando (igual os outros aldeoes). */
  private criarAldeoesLojaBedWars() {
    for (const ilha of BEDWARS_ILHAS) {
      const fx = ilha.cx === 0 ? 0 : -Math.sign(ilha.cx);
      const fz = ilha.cz === 0 ? 0 : -Math.sign(ilha.cz);
      const sx = -fz;
      const sz = fx;
      const lojas: { tipo: 'equipamentos' | 'blocos'; nome: string; papel: string; lado: number }[] = [
        { tipo: 'equipamentos', nome: 'Aldeão Ferreiro', papel: 'Loja de Equipamentos', lado: 1 },
        { tipo: 'blocos', nome: 'Comerciante', papel: 'Loja de Blocos', lado: -1 },
      ];
      for (const loja of lojas) {
        const profile = BRAZILIAN_NPCS.find((p) => p.name === loja.nome);
        const rig = createCharacterModel(loja.nome, profile?.skin ?? {
          presetName: loja.nome, skinTone: '#b07a4f', hairColor: '#3f2a1a',
          hatStyle: 'palha', shirtStyle: 'branca', pantsColor: '#4a2f1d',
        } as never, false);
        rig.setHeldBlock(loja.tipo === 'equipamentos' ? ITEM_IDS.IRON_SWORD : ITEM_IDS.LA_BRANCA);
        const x = ilha.cx + fx * 3 + sx * 2.5 * loja.lado;
        const z = ilha.cz + fz * 3 + sz * 2.5 * loja.lado;
        const y = BEDWARS_Y + 1;
        rig.group.position.set(x, y, z);
        rig.group.rotation.y = Math.atan2(fx, fz);
        this.scene.add(rig.group);
        this.bwAldeoes.push({ rig, x, y, z, tipo: loja.tipo, nome: loja.nome, papel: loja.papel });
      }
    }
  }

  private iniciarPartidaBedWars() {
    this.bwCamaJogadorViva = true;
    this.bwFimPartida = false;
    this.bwGeradorTimer = 0;
    const ilha = BEDWARS_ILHAS[this.bwMeuTime] ?? BEDWARS_ILHAS[0];
    this.pos.set(ilha.spawn.x, ilha.spawn.y, ilha.spawn.z);
    this.yaw = Math.atan2(-(0 - ilha.spawn.x), -(0 - ilha.spawn.z)); // olhando pro meio
    this.pitch = -0.05;
    this.vel.set(0, 0, 0);
    this.fallPeakY = this.pos.y;
    const skinsBot: SkinConfig[] = [
      { presetName: 'Bot Vermelho', skinTone: '#c68652', hairColor: '#1f1916', hatStyle: 'bone', shirtStyle: 'rubronegro', pantsColor: '#7f1d1d' },
      { presetName: 'Bot Azul', skinTone: '#d99e6c', hairColor: '#3b281c', hatStyle: 'none', shirtStyle: 'selecao', pantsColor: '#1e3a8a' },
      { presetName: 'Bot Amarelo', skinTone: '#b07246', hairColor: '#1b1512', hatStyle: 'palha', shirtStyle: 'floral', pantsColor: '#854d0e' },
    ];
    this.criarAldeoesLojaBedWars();
    BEDWARS_ILHAS.forEach((bi, i) => {
      if (i === this.bwMeuTime || this.bwTimesReais.has(i)) return;
      const rig = createCharacterModel(`Bot ${bi.nome}`, skinsBot[(i + 2) % 3], true);
      rig.setHeldBlock(ITEM_IDS.WOOD_SWORD);
      rig.group.position.set(bi.spawn.x, bi.spawn.y, bi.spawn.z);
      this.scene.add(rig.group);
      this.bwBots.push({
        time: bi.time, nome: bi.nome, rig,
        x: bi.spawn.x, y: bi.spawn.y, z: bi.spawn.z, yaw: 0,
        hp: 20, vivo: true, camaViva: true, eliminado: false,
        respawnEm: 0, ataqueCd: 0, ponteTimer: 0,
        etapa: 'espera', esperaAte: performance.now() + 14000 + i * 7000,
        quebraCamaEm: 0, flashAte: 0,
      });
    });
    this.callbacks.onPlayerStatusMsg?.(
      this.playMode === 'online'
        ? '🛏️⚔️ BED WARS ONLINE! Conectando na sala do servidor: jogador real entra no time livre, bot completa vaga vazia. Protege tua cama e quebra a dos outros!'
        : '🛏️⚔️ BED WARS PVP! Protege tua cama, pega ferro/ouro no gerador, compra com os aldeões da tua ilha (equipamentos e blocos), faz ponte com lã e quebra a cama dos bots. Sem cama = sem renascer!',
    );
  }

  private iniciarOneBlock() {
    try {
      const raw = localStorage.getItem(`brasilcraft_oneblock_${this.worldId}`);
      const dados = raw ? JSON.parse(raw) : null;
      this.obQuebrados = Math.max(0, Math.floor(dados?.quebrados || 0));
      this.obUltimoBloco = Math.max(0, Math.floor(dados?.ultimoBloco || 0));
      this.obUltimosItensBau = Array.isArray(dados?.ultimosItensBau)
        ? dados.ultimosItensBau.filter((n: unknown) => typeof n === 'number') : [];
    } catch { this.obQuebrados = 0; this.obUltimoBloco = 0; this.obUltimosItensBau = []; }
    this.obFase = this.faseOneBlock(this.obQuebrados);
    // Garante o bloco unico no lugar (save pode ter ele quebrado).
    const blocoSalvoOb = this.getBlockAt(ONEBLOCK_BLOCO.x, ONEBLOCK_BLOCO.y, ONEBLOCK_BLOCO.z);
    if (blocoSalvoOb === BLOCK_IDS.AIR) {
      this.setBlockLocal(ONEBLOCK_BLOCO.x, ONEBLOCK_BLOCO.y, ONEBLOCK_BLOCO.z,
        this.blocoOneBlock(this.obQuebrados));
    } else {
      this.obUltimoBloco = blocoSalvoOb;
    }
    this.pos.set(ONEBLOCK_BLOCO.x + 0.5, ONEBLOCK_BLOCO.y + 1.05, ONEBLOCK_BLOCO.z + 0.5);
    this.yaw = 0;
    this.pitch = -0.5;
    this.vel.set(0, 0, 0);
    this.fallPeakY = this.pos.y;
    this.callbacks.onPlayerStatusMsg?.(
      `🧱 ONE BLOCK! Só um bloco: quebra ele que renasce outro, sem repetir. Fases: 🌱 Planície → 🌎 Biomas (200) → 🏜️ Deserto (400) → ⛏️ Cavernas e Minérios (500) → 🏘️ Vilas. Baú dá itens sem repetir (balde de água e de lava!). Fase: ${this.nomeFaseOneBlock(this.obFase)} · ${this.obQuebrados} quebrados. Cair = volta pra ilha.`,
    );
    this.atualizarAldeaoOneBlock();
  }

  /** One Block limpo (pedido do Gilberto 19/12): SO UM BLOCO.
   *  Sem aldeao, sem plataforma, sem animal/estrutura aparecendo.
   *  Limpa a plataforminha antiga do aldeao se ela ainda estiver la. */
  private atualizarAldeaoOneBlock(_avisar = false) {
    if (this.obAldeao) {
      this.scene.remove(this.obAldeao.rig.group);
      descartarGrupo(this.obAldeao.rig.group);
      this.obAldeao = null;
    }
    if (this.servidor === 'oneblock') {
      const px = ONEBLOCK_BLOCO.x + 5;
      const py = ONEBLOCK_BLOCO.y;
      const pz = ONEBLOCK_BLOCO.z;
      for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
        if (this.getBlockAt(px + dx, py, pz + dz) === BLOCK_IDS.WOOD_PLANKS) {
          this.setBlockLocal(px + dx, py, pz + dz, BLOCK_IDS.AIR);
        }
      }
    }
  }

  // Fases do One Block por blocos quebrados (pedido do Gilberto
  // 20/12): Planicie primeiro, BIOMAS em 200, DESERTO em 400,
  // CAVERNAS/MINERIOS em 500, depois as VILAS como ja tinha.
  private faseOneBlock(quebrados: number): number {
    if (quebrados >= 1150) return 6;
    if (quebrados >= 900) return 5;
    if (quebrados >= 700) return 4;
    if (quebrados >= 500) return 3;
    if (quebrados >= 400) return 2;
    if (quebrados >= 200) return 1;
    return 0;
  }
  private nomeFaseOneBlock(fase: number): string {
    return [
      '🌱 Planície', '🌎 Biomas', '🏜️ Deserto',
      '⛏️ Cavernas e Minérios', '🏘️ Vila',
      '🏘️ Vila Rica', '👑 Vila Lendária',
    ][fase] ?? '🌱 Planície';
  }
  /** Proxima fase e quantos blocos faltam (placar na tela). */
  private proximaFaseOneBlock(quebrados: number): { nome: string; em: number; faltam: number } | null {
    const marcos: [number, number][] = [
      [200, 1], [400, 2], [500, 3], [700, 4], [900, 5], [1150, 6],
    ];
    for (const [em, fase] of marcos) {
      if (quebrados < em) return { nome: this.nomeFaseOneBlock(fase), em, faltam: em - quebrados };
    }
    return null;
  }
  private blocoOneBlock(quebrados: number): number {
    const fase = this.faseOneBlock(quebrados);
    const tabelas: number[][] = [
      // 1o nivel: PLANICIE (0-199)
      [BLOCK_IDS.GRASS, BLOCK_IDS.DIRT, BLOCK_IDS.GRASS, BLOCK_IDS.DIRT, BLOCK_IDS.LOG_PAU_BRASIL, BLOCK_IDS.LEAVES_GREEN, BLOCK_IDS.SAND, BLOCK_IDS.CHEST],
      // BIOMAS (200-399): floresta, pantanal, praia, betula, ipe
      [BLOCK_IDS.LOG_PAU_BRASIL, BLOCK_IDS.LOG_CARVALHO_ESCURO, BLOCK_IDS.LEAVES_GREEN, BLOCK_IDS.LEAVES_IPE_YELLOW, BLOCK_IDS.LOG_BETULA, BLOCK_IDS.LOG_PANTANAL, BLOCK_IDS.LOG_PALM, BLOCK_IDS.SAND, BLOCK_IDS.DIRT, BLOCK_IDS.GRASS, BLOCK_IDS.CHEST],
      // DESERTO (400-499): sertao e caatinga
      [BLOCK_IDS.SAND, BLOCK_IDS.SAND, BLOCK_IDS.TERRA_RACHADA, BLOCK_IDS.TERRA_VERMELHA, BLOCK_IDS.CACTO, BLOCK_IDS.MANDACARU, BLOCK_IDS.STONE, BLOCK_IDS.DIRT, BLOCK_IDS.CHEST],
      // CAVERNAS E MINERIOS (500-699)
      [BLOCK_IDS.STONE, BLOCK_IDS.STONE, BLOCK_IDS.COAL_ORE, BLOCK_IDS.IRON_ORE, BLOCK_IDS.PEDRA_QUEBRADA, BLOCK_IDS.AGUA_MARINHA_ORE, BLOCK_IDS.GOLD_ORE, BLOCK_IDS.BASALT, BLOCK_IDS.TOPAZ_ORE, BLOCK_IDS.CHEST],
      // VILA (700+): material de casa
      [BLOCK_IDS.WOOD_PLANKS, BLOCK_IDS.PEDRA_QUEBRADA, BLOCK_IDS.GLASS, BLOCK_IDS.LOG_PAU_BRASIL, BLOCK_IDS.TIJOLO_PEDRA, BLOCK_IDS.WOOD_PLANKS, BLOCK_IDS.BED, BLOCK_IDS.CHEST],
      // VILA RICA (900+)
      [BLOCK_IDS.WOOD_PLANKS, BLOCK_IDS.TIJOLO_PEDRA, BLOCK_IDS.GOLD_ORE, BLOCK_IDS.EMERALD_ORE, BLOCK_IDS.GLASS, BLOCK_IDS.PEDRA_CLARA, BLOCK_IDS.DIAMOND_ORE, BLOCK_IDS.CHEST],
      // VILA LENDARIA (1150+)
      [BLOCK_IDS.BRASA_VIVA_ORE, BLOCK_IDS.DIAMOND_ORE, BLOCK_IDS.TIJOLO_PEDRA, BLOCK_IDS.GOLD_EMERALD, BLOCK_IDS.OPALA_ORE, BLOCK_IDS.PORTAL_TO_SOMBRIA, BLOCK_IDS.WOOD_PLANKS, BLOCK_IDS.CHEST],
    ];
    const tabela = tabelas[fase];
    // Sem repetir (20/12): nunca renasce o mesmo bloco do anterior.
    let escolhido = tabela[0];
    for (let i = 0; i < 16; i++) {
      escolhido = tabela[Math.min(tabela.length - 1, Math.floor(Math.random() * tabela.length))];
      if (escolhido !== this.obUltimoBloco) break;
    }
    if (escolhido === this.obUltimoBloco) {
      escolhido = tabela.find((b) => b !== this.obUltimoBloco) ?? escolhido;
    }
    this.obUltimoBloco = escolhido;
    return escolhido;
  }

  /** Quebrou o bloco unico: dropa, conta, renasce bloco novo na hora. */
  private quebrarOneBlock(x: number, y: number, z: number, prevId: number) {
    soundEngine.playBreak();
    this.spawnBlockDebris(x, y, z, prevId, 12);
    if (prevId === BLOCK_IDS.CHEST) {
      // Bau do One Block: itens ALEATORIOS (pedido do Gilberto
      // 19/12), incluindo balde de agua e balde de lava pra fazer
      // farm de pedra. Sorteia 3 premios da lista da fase.
      const listas: [number, number][][] = [
        [[ITEM_IDS.WATER_BUCKET, 1], [ITEM_IDS.LAVA_BUCKET, 1], [ITEM_IDS.MACA, 3], [ITEM_IDS.MUDA_PAU_BRASIL, 2], [ITEM_IDS.BUCKET, 1], [ITEM_IDS.COAL, 4], [ITEM_IDS.PAO, 2], [ITEM_IDS.SEMENTE_TRIGO, 4], [BLOCK_IDS.TOCHA, 4]],
        [[ITEM_IDS.WATER_BUCKET, 1], [ITEM_IDS.LAVA_BUCKET, 1], [ITEM_IDS.MACA, 4], [ITEM_IDS.MUDA_PAU_BRASIL, 3], [ITEM_IDS.COAL, 6], [ITEM_IDS.IRON_INGOT, 2], [ITEM_IDS.PAO, 3], [ITEM_IDS.MUDA_IPE_AMARELO, 2], [BLOCK_IDS.TOCHA, 6]],
        [[ITEM_IDS.WATER_BUCKET, 1], [ITEM_IDS.LAVA_BUCKET, 1], [ITEM_IDS.COAL, 8], [ITEM_IDS.IRON_INGOT, 3], [ITEM_IDS.MACA, 3], [ITEM_IDS.BUCKET, 1], [ITEM_IDS.PAO_DE_QUEIJO, 2], [ITEM_IDS.SEMENTE_MELANCIA, 3], [BLOCK_IDS.TOCHA, 6]],
        [[ITEM_IDS.WATER_BUCKET, 1], [ITEM_IDS.LAVA_BUCKET, 1], [ITEM_IDS.IRON_INGOT, 5], [ITEM_IDS.GOLD_INGOT, 3], [ITEM_IDS.COAL, 8], [ITEM_IDS.MACA_DOURADA, 1], [ITEM_IDS.PICARETA_CITRINO, 1], [BLOCK_IDS.TOCHA, 8], [ITEM_IDS.PAO, 4]],
        [[ITEM_IDS.WATER_BUCKET, 1], [ITEM_IDS.LAVA_BUCKET, 1], [ITEM_IDS.GOLD_INGOT, 4], [ITEM_IDS.IRON_INGOT, 4], [ITEM_IDS.MACA_DOURADA, 1], [ITEM_IDS.DIAMOND, 1], [ITEM_IDS.PAO_DE_QUEIJO, 3], [BLOCK_IDS.TOCHA, 8], [ITEM_IDS.MUDA_MANGUEIRA, 2]],
        [[ITEM_IDS.WATER_BUCKET, 1], [ITEM_IDS.LAVA_BUCKET, 1], [ITEM_IDS.DIAMOND, 2], [ITEM_IDS.GOLD_INGOT, 5], [ITEM_IDS.MACA_DOURADA, 1], [ITEM_IDS.TOPAZ, 2], [ITEM_IDS.IRON_INGOT, 6], [ITEM_IDS.PAO_DE_QUEIJO, 4], [BLOCK_IDS.TOCHA, 8]],
        [[ITEM_IDS.WATER_BUCKET, 1], [ITEM_IDS.LAVA_BUCKET, 1], [ITEM_IDS.DIAMOND, 4], [ITEM_IDS.MACA_DOURADA, 2], [ITEM_IDS.TOPAZ, 3], [ITEM_IDS.GOLD_INGOT, 6], [ITEM_IDS.ESPADA_LENDARIA_BRASIL, 1], [ITEM_IDS.PAO_DE_QUEIJO, 4], [BLOCK_IDS.TOCHA, 12]],
      ];
      // Sem repetir (20/12): nada do bau anterior volta neste, e
      // dentro do mesmo bau cada item sai uma vez so.
      let lista = (listas[this.obFase] ?? listas[0])
        .filter(([itemId]) => !this.obUltimosItensBau.includes(itemId));
      if (lista.length < 3) lista = [...(listas[this.obFase] ?? listas[0])];
      const sorteados: number[] = [];
      for (let i = 0; i < 3 && lista.length; i++) {
        const [itemId, qtd] = lista.splice(Math.floor(Math.random() * lista.length), 1)[0];
        sorteados.push(itemId);
        this.spawnDroppedItem(itemId, qtd, x + 0.5, y + 1.3 + i * 0.2, z + 0.5,
          (Math.random() - 0.5) * 0.4, 2.2, (Math.random() - 0.5) * 0.4, true);
      }
      this.obUltimosItensBau = sorteados;
      this.callbacks.onPlayerStatusMsg?.('🎁 Baú do One Block! Itens sem repetir — pode vir balde de água e de lava pra farm de pedra!');
    } else {
      const spec = BLOCK_MINING[prevId];
      const drop = spec?.dropItemId ?? prevId;
      this.spawnDroppedItem(drop, 1, x + 0.5, y + 1.25, z + 0.5,
        (Math.random() - 0.5) * 0.3, 2.0, (Math.random() - 0.5) * 0.3, true);
    }
    this.obQuebrados++;
    this.sendWs({ type: 'servidor:oneblock' });
    const faseNova = this.faseOneBlock(this.obQuebrados);
    try {
      localStorage.setItem(`brasilcraft_oneblock_${this.worldId}`,
        JSON.stringify({ quebrados: this.obQuebrados, ultimoBloco: this.obUltimoBloco, ultimosItensBau: this.obUltimosItensBau }));
    } catch { /* segue */ }
    // Renasce NA HORA (antes de cair): bloco novo da fase, e a sala
    // online inteira ve o mesmo bloco renascido.
    const blocoNovo = this.blocoOneBlock(this.obQuebrados);
    try {
      localStorage.setItem(`brasilcraft_oneblock_${this.worldId}`,
        JSON.stringify({ quebrados: this.obQuebrados, ultimoBloco: this.obUltimoBloco, ultimosItensBau: this.obUltimosItensBau }));
    } catch { /* segue */ }
    this.setBlockLocal(x, y, z, blocoNovo);
    this.sendWs({ type: 'block:set', x, y, z, blockId: blocoNovo });
    this.fallPeakY = this.pos.y;
    if (faseNova !== this.obFase) {
      this.obFase = faseNova;
      this.callbacks.onPlayerStatusMsg?.(
        `🎉 NOVA FASE DO ONE BLOCK: ${this.nomeFaseOneBlock(faseNova)}! Blocos melhores vindo aí!`,
      );
      soundEngine.playLevelUp?.();
      this.atualizarAldeaoOneBlock(true);
    }
    this.pushHudSnapshot(true);
  }

  private respawnBedWarsJogador() {
    const ilha = BEDWARS_ILHAS[this.bwMeuTime] ?? BEDWARS_ILHAS[0];
    this.hp = this.maxHp;
    this.hunger = this.maxHunger;
    this.oxygen = this.maxOxygen;
    this.morto = false;
    this.pos.set(ilha.spawn.x, ilha.spawn.y, ilha.spawn.z);
    this.vel.set(0, 0, 0);
    this.fallPeakY = this.pos.y;
    this.pushHudSnapshot(true);
  }

  /** Tela de vitoria/derrota do Bed Wars (pedido do Gilberto):
   *  imagem de trofeu, nome do vencedor/time e botoes no App. */
  private mostrarFimBedWars(vitoria: boolean, vencedorNome?: string) {
    const ilha = BEDWARS_ILHAS[this.bwMeuTime] ?? BEDWARS_ILHAS[0];
    const timeNome = ilha.nome.replace(' (você)', '');
    this.exitPointerLock();
    this.setMenuOpen(true);
    this.callbacks.onFimBedWars?.({
      vitoria,
      titulo: vitoria ? '🏆 VITÓRIA!' : '🏳️ FIM DE JOGO',
      subtitulo: vitoria
        ? `${vencedorNome || this.playerName} venceu a partida Bed Wars pelo time ${timeNome}! 👑`
        : vencedorNome
          ? `${vencedorNome} venceu a partida Bed Wars. Tua cama foi quebrada e você foi eliminado.`
          : 'Tua cama foi quebrada e você foi eliminado da partida Bed Wars.',
    });
  }

  /** Jogar outra partida: servidor reseta camas/eliminados da sala. */
  public pedirNovaPartidaBedWars() {
    this.sendWs({ type: 'servidor:nova-partida' });
  }

  /** Morte dentro dos servidores: sem tela de morte/caixao do mundo normal. */
  private morteServidor(causa: string) {
    if (this.servidor === 'oneblock') {
      this.hp = this.maxHp;
      this.hunger = this.maxHunger;
      this.oxygen = this.maxOxygen;
      this.morto = false;
      this.pos.set(ONEBLOCK_BLOCO.x + 0.5, ONEBLOCK_BLOCO.y + 1.05, ONEBLOCK_BLOCO.z + 0.5);
      this.vel.set(0, 0, 0);
      this.fallPeakY = this.pos.y;
      this.callbacks.onPlayerStatusMsg?.('🧱 Você voltou pra ilha do One Block! Teus itens ficaram com você.');
      this.pushHudSnapshot(true);
      return;
    }
    if (this.servidor !== 'bedwars' || this.bwFimPartida) return;
    if (this.bwCamaJogadorViva) {
      this.respawnBedWarsJogador();
      this.callbacks.onPlayerStatusMsg?.(`💀 ${causa} Tua cama te trouxe de volta pra ilha verde!`);
    } else {
      this.bwFimPartida = true;
      this.hp = this.maxHp;
      this.hunger = this.maxHunger;
      this.morto = false;
      const ilha = BEDWARS_ILHAS[this.bwMeuTime] ?? BEDWARS_ILHAS[0];
      this.pos.set(ilha.spawn.x, ilha.spawn.y + 6, ilha.spawn.z);
      this.vel.set(0, 0, 0);
      this.fallPeakY = this.pos.y;
      this.sendWs({ type: 'servidor:eliminado' });
      this.mostrarFimBedWars(false);
      soundEngine.playMobDeath?.('zombie', 0.8);
    }
    this.pushHudSnapshot(true);
  }

  private matarBotBedWars(bot: (typeof this.bwBots)[number], causa: string) {
    bot.vivo = false;
    bot.rig.group.visible = false;
    this.spawnBlockDebris(Math.floor(bot.x), Math.floor(bot.y), Math.floor(bot.z), BLOCK_IDS.WOOD_PLANKS, 10);
    if (bot.camaViva) {
      bot.respawnEm = performance.now() + 4000;
      this.callbacks.onPlayerStatusMsg?.(`⚔️ Bot ${bot.nome} caiu (${causa})! Mas a cama dele tá viva: ele volta em 4s.`);
    } else {
      bot.eliminado = true;
      this.callbacks.onPlayerStatusMsg?.(`🏆 Bot ${bot.nome} ELIMINADO (${causa})! Sem cama, sem volta!`);
      soundEngine.playLevelUp?.();
      if (this.bwBots.every((b) => b.eliminado) && !this.bwFimPartida
        && !Array.from(this.remotePlayers.values()).some(
          (rp) => rp.timeBedWars !== undefined && rp.timeBedWars !== this.bwMeuTime
            && !this.bwEliminadosOnline.has(rp.id),
        )) {
        this.bwFimPartida = true;
        soundEngine.playLevelUp?.();
        this.mostrarFimBedWars(true);
      }
    }
    this.pushHudSnapshot(true);
  }

  private propsOcultosServidor = false;
  private ocultarPropsMundoNormal(ocultar: boolean) {
    // One Block/Bed Wars limpos (19/12): nenhum animal, NPC,
    // estrutura ou veiculo do mundo normal aparece. Aplica toda
    // vez que oculta (prop que nasce atrasado na fila tambem some).
    if (!ocultar && !this.propsOcultosServidor) return;
    this.propsOcultosServidor = ocultar;
    const vis = !ocultar;
    for (const a of this.animals) a.rig.group.visible = vis;
    for (const n of this.npcs) n.rig.group.visible = vis;
    for (const t of this.toucans) t.rig.group.visible = vis;
    for (const c of this.capybaras) c.rig.group.visible = vis;
    for (const j of this.jacares) j.rig.group.visible = vis;
    for (const aq of this.aquatics) aq.rig.group.visible = vis;
    for (const g of this.guardioes) g.rig.group.visible = vis;
    for (const bg of this.bauGuardioes) bg.rig.group.visible = vis;
    for (const [, rig] of this.trophyMeshes) rig.group.visible = vis;
    for (const [, g] of this.bedMeshes) g.visible = vis;
    for (const sw of this.shipwrecks) sw.rig.group.visible = vis;
    for (const [, rig] of this.vehicleRigs) rig.group.visible = vis;
    for (const imp of this.impostoresLonge.values()) imp.group.visible = vis;
    if (this.soccerBall) this.soccerBall.visible = vis;
    if (this.flagModel) this.flagModel.group.visible = vis;
    if (this.obAldeao && ocultar === false) this.obAldeao.rig.group.visible = false;
    if (ocultar === false) for (const a of this.bwAldeoes) a.rig.group.visible = false;
    if (ocultar === true && this.servidor === 'bedwars') {
      for (const a of this.bwAldeoes) a.rig.group.visible = true;
    }
  }

  private updateServidores(dt: number, elapsed: number) {
    if (!this.servidor) return;
    this.ocultarPropsMundoNormal(true);
    if (this.menuOpen || this.morto) return;
    // Cair no vazio dos servidores
    if (this.pos.y < 12) {
      if (this.servidor === 'oneblock') this.morteServidor('caiu no vazio');
      else if (!this.bwFimPartida) this.morteServidor('Você caiu no vazio!');
      else { this.pos.y = BEDWARS_Y + 7; this.vel.set(0, 0, 0); this.fallPeakY = this.pos.y; }
      return;
    }
    if (this.servidor !== 'bedwars') return;
    const agora = performance.now();
    // Gerador da ilha verde: ferro a cada 2,5s e ouro a cada 10s
    // (so com o jogador na ilha, pra nao acumular item no chao).
    this.bwGeradorTimer -= dt;
    if (this.bwGeradorTimer <= 0 && !this.bwFimPartida) {
      this.bwGeradorTimer = 2.5;
      const g = (BEDWARS_ILHAS[this.bwMeuTime] ?? BEDWARS_ILHAS[0]).gerador;
      if (Math.hypot(this.pos.x - g.x, this.pos.z - g.z) < 9) {
        this.spawnDroppedItem(ITEM_IDS.IRON_INGOT, 1, g.x + 0.5, g.y + 1.2, g.z + 0.5, 0, 1.2, 0, true);
        if (Math.random() < 0.25) {
          this.spawnDroppedItem(ITEM_IDS.GOLD_INGOT, 1, g.x + 0.5, g.y + 1.4, g.z + 0.5, 0.2, 1.4, 0, true);
        }
      }
    }
    for (const bot of this.bwBots) {
      if (bot.eliminado) continue;
      if (!bot.vivo) {
        if (bot.camaViva && agora >= bot.respawnEm) {
          const ilha = BEDWARS_ILHAS.find((i) => i.time === bot.time)!;
          bot.vivo = true;
          bot.hp = 20;
          bot.x = ilha.spawn.x; bot.y = ilha.spawn.y; bot.z = ilha.spawn.z;
          bot.etapa = 'espera';
          bot.esperaAte = agora + 6000;
          bot.rig.group.visible = true;
          this.callbacks.onPlayerStatusMsg?.(`🛏️ Bot ${bot.nome} renasceu na ilha dele!`);
        }
        continue;
      }
      // Alvo por etapa: meio -> ilha do jogador -> cama do jogador
      const ilhaBot = BEDWARS_ILHAS.find((i) => i.time === bot.time)!;
      let alvo = { x: 0.5, z: 0.5 };
      if (bot.etapa === 'espera') {
        alvo = { x: ilhaBot.spawn.x, z: ilhaBot.spawn.z };
        if (agora >= bot.esperaAte) bot.etapa = 'ponte-meio';
      } else if (bot.etapa === 'ponte-meio') {
        alvo = { x: 0.5, z: 0.5 };
        if (Math.hypot(bot.x, bot.z) < 6.5) { bot.etapa = 'meio'; bot.esperaAte = agora + 5000; }
      } else if (bot.etapa === 'meio') {
        alvo = { x: (Math.sin(elapsed * 0.4 + bot.x) * 3) + 0.5, z: (Math.cos(elapsed * 0.35 + bot.z) * 3) + 0.5 };
        if (agora >= bot.esperaAte) bot.etapa = 'ponte-jogador';
      } else if (bot.etapa === 'ponte-jogador' || bot.etapa === 'luta' || bot.etapa === 'cama') {
        const cama = (BEDWARS_ILHAS[this.bwMeuTime] ?? BEDWARS_ILHAS[0]).cama[0];
        alvo = this.bwCamaJogadorViva && Math.hypot(bot.x - this.pos.x, bot.z - this.pos.z) > 4
          ? { x: cama.x + 1.5, z: cama.z + 0.5 }
          : { x: this.pos.x, z: this.pos.z };
      }
      const dx = alvo.x - bot.x;
      const dz = alvo.z - bot.z;
      const distAlvo = Math.hypot(dx, dz);
      const distJogador = Math.hypot(bot.x - this.pos.x, bot.z - this.pos.z);
      // Ponte: coloca la embaixo da frente enquanto atravessa o vazio
      bot.ponteTimer -= dt;
      const frenteX = Math.floor(bot.x + (distAlvo > 0.1 ? (dx / distAlvo) * 0.9 : 0));
      const frenteZ = Math.floor(bot.z + (distAlvo > 0.1 ? (dz / distAlvo) * 0.9 : 0));
      const chaoFrente = this.getBlockAt(frenteX, BEDWARS_Y, frenteZ);
      const atravessando = chaoFrente === BLOCK_IDS.AIR || chaoFrente === BLOCK_IDS.WATER;
      if (atravessando && bot.ponteTimer <= 0 && distAlvo > 1.2) {
        bot.ponteTimer = 0.32;
        this.setBlockLocal(frenteX, BEDWARS_Y, frenteZ, ITEM_IDS.LA_BRANCA);
      }
      const velocidade = atravessando ? 1.7 : 3.4;
      let andando = false;
      if (distAlvo > 0.7 && !(distJogador < 1.7 && bot.etapa !== 'espera')) {
        bot.x += (dx / distAlvo) * velocidade * dt;
        bot.z += (dz / distAlvo) * velocidade * dt;
        bot.yaw = Math.atan2(-(dx / distAlvo), -(dz / distAlvo));
        andando = true;
      }
      // Chao: ilha/ponte na altura BEDWARS_Y; sem chao = cai no vazio
      const chaoBot = this.getBlockAt(Math.floor(bot.x), BEDWARS_Y, Math.floor(bot.z));
      if (chaoBot === BLOCK_IDS.AIR || chaoBot === BLOCK_IDS.WATER) {
        bot.y -= 14 * dt;
        if (bot.y < 12) { this.matarBotBedWars(bot, 'caiu no vazio'); continue; }
      } else {
        bot.y = BEDWARS_Y + 1.02;
      }
      bot.rig.group.position.set(bot.x, bot.y, bot.z);
      bot.rig.group.rotation.y = bot.yaw + Math.PI;
      bot.rig.animate(elapsed, andando, false, false, agora < bot.flashAte);
      // Quebrar a cama do jogador se chegou nela
      if (this.bwCamaJogadorViva && !this.bwFimPartida) {
        const cama = (BEDWARS_ILHAS[this.bwMeuTime] ?? BEDWARS_ILHAS[0]).cama[0];
        if (Math.hypot(bot.x - (cama.x + 0.5), bot.z - (cama.z + 0.5)) < 1.8) {
          if (!bot.quebraCamaEm) {
            bot.quebraCamaEm = agora + 3500;
            this.callbacks.onPlayerStatusMsg?.(`🚨 Bot ${bot.nome} tá QUEBRANDO TUA CAMA! Defende ela!`);
          } else if (agora >= bot.quebraCamaEm) {
            bot.quebraCamaEm = 0;
            this.bwCamaJogadorViva = false;
            for (const c of (BEDWARS_ILHAS[this.bwMeuTime] ?? BEDWARS_ILHAS[0]).cama) {
          this.setBlockLocal(c.x, c.y, c.z, BLOCK_IDS.AIR);
          this.sendWs({ type: 'block:set', x: c.x, y: c.y, z: c.z, blockId: BLOCK_IDS.AIR });
        }
        this.sendWs({ type: 'servidor:cama', time: this.bwMeuTime });
            this.callbacks.onPlayerStatusMsg?.('💔 TUA CAMA FOI QUEBRADA! Agora se morrer, tá eliminado!');
            soundEngine.playBreak();
            this.pushHudSnapshot(true);
          }
        } else {
          bot.quebraCamaEm = 0;
        }
      }
      // Luta: bate no jogador de perto
      bot.ataqueCd -= dt;
      if (distJogador < 1.9 && Math.abs(bot.y - this.pos.y) < 2.2 && bot.ataqueCd <= 0 && !this.bwFimPartida) {
        bot.ataqueCd = 0.9;
        const bl = Math.max(0.001, Math.hypot(this.pos.x - bot.x, this.pos.z - bot.z));
        this.receberDanoPvP(
          4, ((this.pos.x - bot.x) / bl) * 5.2, ((this.pos.z - bot.z) / bl) * 5.2,
          3.4, `Bot ${bot.nome}`, bot.x, bot.z,
        );
      }
    }
  }

  private infoServidorHud(): HudSnapshot['servidor'] {
    if (this.servidor === 'bedwars') {
      const minha = BEDWARS_ILHAS[this.bwMeuTime] ?? BEDWARS_ILHAS[0];
      const linhas = [
        `${this.bwCamaJogadorViva ? '🛏️' : '💔'} ${minha.nome.replace(' (você)', '')} (você)`,
        ...Array.from(this.remotePlayers.values()).map((pl) =>
          `${this.bwCamasOnline && this.bwCamasOnline[pl.timeBedWars ?? -1] === false ? '💔' : '🛏️'} ${pl.name} ⚔️ online`),
        ...this.bwBots.map((b) => b.eliminado
          ? `🏳️ ${b.nome} eliminado`
          : `${b.camaViva ? '🛏️' : '💔'} Bot ${b.nome}${b.vivo ? ` · ❤️${Math.max(0, Math.ceil(b.hp))}` : ' · voltando…'}`),
      ];
      return {
        modo: 'bedwars',
        titulo: this.playMode === 'online'
          ? `🛏️⚔️ BED WARS ONLINE${this.connected ? '' : ' (conectando…)'}`
          : '🛏️⚔️ BED WARS PVP',
        linhas,
      };
    }
    if (this.servidor === 'oneblock') {
      return {
        modo: 'oneblock',
        titulo: this.playMode === 'online'
          ? `🧱 ONE BLOCK ONLINE${this.connected ? ` · ${this.remotePlayers.size + 1} na ilha` : ' (conectando…)'}`
          : '🧱 ONE BLOCK',
        linhas: (() => {
          const prox = this.proximaFaseOneBlock(this.obQuebrados);
          return [
            `Fase: ${this.nomeFaseOneBlock(this.obFase)}`,
            `Quebrados: ${this.obQuebrados}`,
            prox ? `Próxima: ${prox.nome} em ${prox.em} (faltam ${prox.faltam})` : '👑 Última fase!',
          ];
        })(),
      };
    }
    return null;
  }


  private spawnBossIfNeeded() {
    if (this.bossDefeated || this.mobs.some((m) => m.kind === 'boss')) return;
    const x = 16.5;
    const y = 23;
    const z = 0.5;
    const rig = createNightMobModel('boss');
    rig.group.scale.setScalar(BOITATA_ESCALA);
    rig.group.position.set(x, y, z);
    this.scene.add(rig.group);
    this.mobs.push({
      id: `boss-${Date.now().toString(36)}`,
      kind: 'boss',
      rig,
      x,
      y,
      z,
      yaw: 0,
      hp: 150,
      maxHp: 150,
      vx: 0,
      vz: 0,
      attackCd: 0,
      hitFlashUntil: 0,
      burnTimer: 0,
    });
    this.callbacks.onPlayerStatusMsg?.('O Boitatá, guardião da Dimensão Sombria, apareceu!');
  }

  private handleBossDefeated(x: number, y: number, z: number) {
    if (this.bossDefeated) return;
    this.bossDefeated = true;
    this.spawnDroppedItem(ITEM_IDS.TOPAZ, 12, x, y + 0.8, z, 0, 3.6, 0, true);
    // Lendário raro: o Boitatá guarda a Espada do Trovão (20%).
    if (Math.random() < 0.2) {
      this.spawnDroppedItem(ITEM_IDS.ESPADA_LENDARIA_TROVAO, 1, x + 0.8, y + 1.2, z, 0, 4.2, 0, true);
      setTimeout(() => this.callbacks.onPlayerStatusMsg?.('🌟 DROP LENDÁRIO RARO: Espada Lendária do Trovão!'), 600);
    }
    this.callbacks.onPlayerStatusMsg?.('Boitatá derrotado! O Altar Final acendeu na Dimensão Sombria — forje a Chave do Brasil (Opala + Citrino + Quartzo Rosa + Ouro) e invoque o Rei Boitatá!');
    this.callbacks.onBossDefeated?.();
    this.pushHudSnapshot(true);
  }

  // --- Lendário da Dimensão Dourada: o Guardião Dourado ---
  // Cavaleiro de ouro guardando o tesouro maior na arena dourada
  // colada na ilha principal (centro x 17, z 0, chão y 30).
  private spawnGoldBossIfNeeded() {
    if (this.goldBossDefeated || this.mobs.some((m) => m.kind === 'goldboss')) return;
    const x = 19.5;
    const y = 31;
    const z = 0.5;
    const rig = createNightMobModel('goldboss');
    rig.group.scale.setScalar(2.6);
    rig.group.position.set(x, y, z);
    this.scene.add(rig.group);
    this.mobs.push({
      id: `goldboss-${Date.now().toString(36)}`,
      kind: 'goldboss',
      rig,
      x,
      y,
      z,
      yaw: -Math.PI / 2,
      hp: 300,
      maxHp: 300,
      vx: 0,
      vz: 0,
      attackCd: 0,
      hitFlashUntil: 0,
      burnTimer: 0,
    });
    this.callbacks.onPlayerStatusMsg?.('O GUARDIÃO DOURADO guarda o tesouro maior na arena dourada, do lado da ilha principal! Derrote ele pelo equipamento lendário dourado!');
  }

  private handleGoldBossDefeated(x: number, y: number, z: number) {
    if (this.goldBossDefeated) return;
    this.goldBossDefeated = true;
    // Prêmio lendário dourado: espada + peitoral caem prontos, e o
    // Coração Dourado forja a Coroa Dourada no Crafting (Armaduras).
    this.spawnDroppedItem(ITEM_IDS.ESPADA_DOURADA_LENDARIA, 1, x + 0.6, y + 0.8, z, 0, 3.6, 0, true);
    this.spawnDroppedItem(ITEM_IDS.PEITORAL_DOURADO_LENDARIO, 1, x - 0.6, y + 0.8, z, 0, 3.6, 0, true);
    this.spawnDroppedItem(ITEM_IDS.CALCA_DOURADA_LENDARIA, 1, x + 0.6, y + 0.8, z, 0, 3.6, 0, true);
    this.spawnDroppedItem(ITEM_IDS.BOTAS_DOURADAS_LENDARIAS, 1, x, y + 0.8, z + 0.6, 0, 3.6, 0, true);
    this.spawnDroppedItem(ITEM_IDS.CORACAO_DOURADO, 1, x, y + 1.2, z, 0, 4.2, 0, true);
    this.spawnDroppedItem(ITEM_IDS.TOPAZ, 12, x + 0.3, y + 1.2, z, 0, 4.2, 0, true);
    this.spawnDroppedItem(ITEM_IDS.GOLD_COIN, 40, x - 0.3, y + 1.2, z, 0, 4.2, 0, true);
    // Lendário raro: o Guardião também guarda as Botas do Vento (25%).
    if (Math.random() < 0.25) {
      this.spawnDroppedItem(ITEM_IDS.BOTAS_LENDARIAS_VENTO, 1, x + 0.9, y + 1.2, z, 0, 4.2, 0, true);
      setTimeout(() => this.callbacks.onPlayerStatusMsg?.('🌟 DROP LENDÁRIO RARO: Botas Lendárias do Vento!'), 600);
    }
    this.callbacks.onPlayerStatusMsg?.('GUARDIÃO DOURADO DERROTADO! Pegue a Espada Dourada Lendária, o Peitoral Dourado Lendário e o Coração Dourado — forje a Coroa Dourada com ele + 4 topázios!');
    this.pushHudSnapshot(true);
  }

  /** Boss vivo perto do jogador, para a barra de vida no HUD. */
  private getBossBar(): HudSnapshot['bossBar'] {
    const nomes: Partial<Record<NightMobKind, { name: string; color: string }>> = {
      goldboss: { name: '👑 GUARDIÃO DOURADO', color: '#facc15' },
      boss: { name: '🐍 BOITATÁ', color: '#a855f7' },
      finalboss: { name: '👑 REI BOITATÁ', color: '#ef4444' },
    };
    for (const m of this.mobs) {
      const info = nomes[m.kind];
      if (!info || m.hp <= 0) continue;
      if (Math.hypot(this.pos.x - m.x, this.pos.z - m.z) > 44) continue;
      return { name: info.name, hp: Math.max(0, Math.ceil(m.hp)), maxHp: m.maxHp, color: info.color };
    }
    return null;
  }

  // --- Brasil Quest: Altar Final e Rei Boitatá ---
  /** Posição do Altar Final na arena da Dimensão Sombria. */
  private static readonly FINAL_ALTAR = { x: 0.5, y: 23, z: 14.5 };

  private getQuestStage(): number {
    if (this.finalBossDefeated) return 4;
    if (this.finalBossAlive) return 3;
    if (this.bossDefeated) return 2;
    if (this.enteredSombria) return 1;
    return 0;
  }

  private getQuestLabel(): string {
    switch (this.getQuestStage()) {
      case 0:
        return 'Brasil Quest: entre na Dimensão Sombria';
      case 1:
        return 'Brasil Quest: derrote o Boitatá (1/4)';
      case 2:
        return 'Brasil Quest: forje a Chave do Brasil e vá ao Altar Final (2/4)';
      case 3:
        return 'Brasil Quest: derrote o REI BOITATÁ! (3/4)';
      default:
        return 'Brasil Quest: ZERADO! Você é uma Lenda do Brasil!';
    }
  }

  /** Chega perto do Altar Final com a Chave do Brasil para invocar o Rei Boitatá. */
  private updateFinalAltar(dt: number) {
    this.altarCooldown = Math.max(0, this.altarCooldown - dt);
    if (this.dimension !== 'sombria' || this.altarCooldown > 0 || this.finalBossDefeated || this.finalBossAlive) return;
    const a = BrasilWorldEngine.FINAL_ALTAR;
    const dx = this.pos.x - a.x;
    const dz = this.pos.z - a.z;
    if (Math.hypot(dx, dz) > 2.5 || Math.abs(this.pos.y - a.y) > 3) return;
    this.altarCooldown = 3;
    if (!this.bossDefeated) {
      this.callbacks.onPlayerStatusMsg?.('O Altar Final está apagado. Derrote o Boitatá primeiro!');
      return;
    }
    const hasKey = this.callbacks.onCheckHasItems?.([ITEM_IDS.CHAVE_DO_BRASIL]) ?? false;
    if (!hasKey) {
      this.callbacks.onPlayerStatusMsg?.('O Altar Final pede a Chave do Brasil! Forje com Opala + Citrino + Quartzo Rosa + Ouro na bancada.');
      return;
    }
    this.callbacks.onConsumeItems?.([ITEM_IDS.CHAVE_DO_BRASIL]);
    this.spawnFinalBoss();
  }

  private spawnFinalBoss() {
    const x = 0.5;
    const y = 23;
    const z = 0.5;
    const rig = createNightMobModel('finalboss');
    rig.group.scale.setScalar(REI_BOITATA_ESCALA);
    rig.group.position.set(x, y, z);
    this.scene.add(rig.group);
    this.mobs.push({
      id: `finalboss-${Date.now().toString(36)}`,
      kind: 'finalboss',
      rig,
      x,
      y,
      z,
      yaw: 0,
      hp: 500,
      maxHp: 500,
      vx: 0,
      vz: 0,
      attackCd: 0,
      hitFlashUntil: 0,
      burnTimer: 0,
    });
    this.finalBossAlive = true;
    this.callbacks.onPlayerStatusMsg?.('O REI BOITATÁ acordou! 500 de vida, muito mais forte que o Boitatá — derrote-o para zerar o Brasil Quest!');
    this.pushHudSnapshot(true);
  }

  private handleFinalBossDefeated(x: number, y: number, z: number) {
    if (this.finalBossDefeated) return;
    this.finalBossDefeated = true;
    this.finalBossAlive = false;
    // Prêmios lendários e raros de zerar o Brasil Quest
    this.spawnDroppedItem(ITEM_IDS.COROA_DO_BRASIL, 1, x, y + 0.8, z, 0, 3.6, 0, true);
    this.spawnDroppedItem(ITEM_IDS.ESPADA_LENDARIA_BRASIL, 1, x + 0.6, y + 0.8, z, 0, 3.6, 0, true);
    this.spawnDroppedItem(ITEM_IDS.PEITORAL_LENDARIO_BRASIL, 1, x - 0.6, y + 0.8, z, 0, 3.6, 0, true);
    this.spawnDroppedItem(ITEM_IDS.TOPAZ, 16, x, y + 1.2, z, 0, 4.2, 0, true);
    this.spawnDroppedItem(ITEM_IDS.DIAMOND, 8, x + 0.3, y + 1.2, z, 0, 4.2, 0, true);
    this.callbacks.onPlayerStatusMsg?.('VOCÊ ZEROU O BRASIL QUEST! O Rei Boitatá caiu — pegue a Coroa do Brasil, a Espada Lendária e o Peitoral Lendário!');
    this.callbacks.onQuestComplete?.();
    this.pushHudSnapshot(true);
  }

  // --- Chunk & Voxel Helpers ---
  private chunkKeyCache = new Map<number, string>();
  private chunkKey(cx: number, cz: number): string {
    // Cache: eram ~1.000 chaves de texto novas por frame (perfil
    // fps-caca) so pra consultar mapa; reaproveitar corta alocacao/GC.
    const id = (cx + 32768) * 65536 + (cz + 32768);
    let k = this.chunkKeyCache.get(id);
    if (k === undefined) {
      if (this.chunkKeyCache.size > 8192) this.chunkKeyCache.clear();
      k = `${cx},${cz}`;
      this.chunkKeyCache.set(id, k);
    }
    return k;
  }

  /** Registra edicao de bloco mantendo o indice por chunk. */
  private registrarEdicao(key: string, blockId: number) {
    // Telhado inclinado removido: telhado antigo salvo vira bloco
    // cheio equivalente ja na carga, sem buraco na casa.
    blockId = telhadoEquivalente(blockId);
    this.blockEdits.set(key, blockId);
    if (ehComponenteEnergia(blockId)) {
      const [ex, ey, ez] = key.split(',').map(Number);
      this.componentesEnergia.set(key, { x: ex, y: ey, z: ez, id: blockId });
    } else {
      this.componentesEnergia.delete(key);
    }
    if (ehFunil(blockId)) {
      const [ex, ey, ez] = key.split(',').map(Number);
      this.funis.set(key, { x: ex, y: ey, z: ez, id: blockId });
    } else {
      this.funis.delete(key);
    }
    const [ex, , ez] = key.split(',').map(Number);
    this.superficieCache.delete(`${this.dimension}:${ex},${ez}`);
    const ck = this.chunkKey(Math.floor(ex / CHUNK_SIZE), Math.floor(ez / CHUNK_SIZE));
    this.alturasOclusao.delete(`${this.dimension}:${ck}`);
    let doChunk = this.editsPorChunk.get(ck);
    if (!doChunk) {
      doChunk = new Map();
      this.editsPorChunk.set(ck, doChunk);
    }
    doChunk.set(key, blockId);
    const ccx = Math.floor(ex / CHUNK_SIZE);
    const ccz = Math.floor(ez / CHUNK_SIZE);
    if (ccx === this.cacheBlocoCx && ccz === this.cacheBlocoCz) {
      this.cacheBlocoEdicoes = doChunk;
    }
  }

  /** Reconstroi o indice a partir do mapa atual (carga/troca de dimensao). */
  private reindexarEdicoes() {
    this.editsPorChunk.clear();
    this.componentesEnergia.clear();
    this.portasEnergia.clear();
    this.placasAtivas.clear();
    for (const [k, v] of this.blockEdits.entries()) {
      const [ex, , ez] = k.split(',').map(Number);
      const ck = this.chunkKey(Math.floor(ex / CHUNK_SIZE), Math.floor(ez / CHUNK_SIZE));
      let doChunk = this.editsPorChunk.get(ck);
      if (!doChunk) {
        doChunk = new Map();
        this.editsPorChunk.set(ck, doChunk);
      }
      doChunk.set(k, v);
      if (ehComponenteEnergia(v)) {
        const [ex, ey, ez] = k.split(',').map(Number);
        this.componentesEnergia.set(k, { x: ex, y: ey, z: ez, id: v });
      }
      if (ehFunil(v)) {
        const [ex, ey, ez] = k.split(',').map(Number);
        this.funis.set(k, { x: ex, y: ey, z: ez, id: v });
      }
    }
  }

  private ensureChunkData(cx: number, cz: number): Uint16Array {
    const key = this.chunkKey(cx, cz);
    let data = this.chunkData.get(key);
    if (!data) {
      data = generateDimensionChunk(cx, cz, this.dimension);
      this.finalizarChunkData(cx, cz, data);
    }
    return data;
  }

  /** Aplica edicoes salvas + limpeza da caverna seca e guarda no cache. */
  private finalizarChunkData(cx: number, cz: number, data: Uint16Array) {
    const key = this.chunkKey(cx, cz);
    {
      const startX = cx * CHUNK_SIZE;
      const startZ = cz * CHUNK_SIZE;
      const edicoesDoChunk = this.editsPorChunk.get(key);
      if (edicoesDoChunk) {
        for (const [ekey, bid] of edicoesDoChunk.entries()) {
          const [ex, ey, ez] = ekey.split(',').map(Number);
          const lx = ex - startX;
          const lz = ez - startZ;
          if (ey >= WORLD_Y_MIN && ey < WORLD_HEIGHT) {
            data[((ey - WORLD_Y_MIN) * CHUNK_SIZE + lz) * CHUNK_SIZE + lx] = bid;
          }
        }
      }
      // Limpeza da caverna seca ABSOLUTA (pedido do Gilberto,
      // 2026-12-11): água em célula proibida some ao carregar o chunk,
      // em qualquer altura e dimensão — vale para a água salva no
      // mundo atual dele, sem mundo novo e sem tocar em construção nem
      // na água da superfície (rio/mar/lagoa y > terreno da coluna,
      // canal/cocho y 18, buraco aberto ao céu acima de y16). Lava do
      // fundo continua.
      {
        let limpou = false;
        // fps-caca 21/12: varredura de cima pra baixo por coluna,
        // lembrando se ja passou solido. Antes cada celula de agua
        // varria a coluna inteira pra cima de novo (quadratico) e
        // chamava getTerrainHeight por celula — custo escondido em
        // todo chunk que finalizava andando pelo mundo.
        for (let lx = 0; lx < CHUNK_SIZE; lx++) {
          const wx = startX + lx;
          for (let lz = 0; lz < CHUNK_SIZE; lz++) {
            const wz = startZ + lz;
            let temSolidoAcima = false;
            for (let y = WORLD_HEIGHT - 1; y > WORLD_Y_MIN; y--) {
              const idx = ((y - WORLD_Y_MIN) * CHUNK_SIZE + lz) * CHUNK_SIZE + lx;
              const id = data[idx];
              if (id !== BLOCK_IDS.WATER) {
                if (
                  BLOCK_DEFS[id]?.solid &&
                  id !== BLOCK_IDS.LEAVES_GREEN &&
                  id !== BLOCK_IDS.LEAVES_IPE_YELLOW &&
                  id !== BLOCK_IDS.LEAVES_IPE_PURPLE
                ) temSolidoAcima = true;
                continue;
              }
              if (!temSolidoAcima) continue;
              if (!this.aguaProibidaNaCelula(wx, y, wz, true)) continue;
              data[idx] = BLOCK_IDS.AIR;
              this.aguasCavernaRemovidas++;
              const ekey = `${wx},${y},${wz}`;
              if (this.blockEdits.get(ekey) === BLOCK_IDS.WATER) {
                this.registrarEdicao(ekey, BLOCK_IDS.AIR);
                limpou = true;
              }
              if (this.fluidCells.delete(ekey)) limpou = true;
            }
          }
        }
        if (limpou) {
          this.agendarSalvarEdicoes();
          this.salvarFluidos();
        }
      }
      this.chunkData.set(key, data);
      if (cx === this.cacheBlocoCx && cz === this.cacheBlocoCz) {
        this.cacheBlocoData = data;
        this.cacheBlocoEdicoes = this.editsPorChunk.get(key) ?? null;
      }
      if (this.chunkData.size > 520) {
        const oldestKey = this.chunkData.keys().next().value;
        if (oldestKey && !this.chunkMeshes.has(oldestKey)) {
          this.chunkData.delete(oldestKey);
        }
      }
    }
  }

  public getBlockAt = (wx: number, wy: number, wz: number): number => {
    const bx = Math.floor(wx);
    const by = Math.floor(wy);
    const bz = Math.floor(wz);
    if (by < WORLD_Y_MIN) return BLOCK_IDS.STONE;
    if (by >= WORLD_HEIGHT) return BLOCK_IDS.AIR;
    const cx = Math.floor(bx / CHUNK_SIZE);
    const cz = Math.floor(bz / CHUNK_SIZE);
    if (cx !== this.cacheBlocoCx || cz !== this.cacheBlocoCz || !this.cacheBlocoData) {
      this.cacheBlocoCx = cx;
      this.cacheBlocoCz = cz;
      this.cacheBlocoData = this.ensureChunkData(cx, cz);
      this.cacheBlocoEdicoes = this.editsPorChunk.get(this.chunkKey(cx, cz)) ?? null;
    }
    // Chunk sem nenhuma edicao (a maioria do mundo): nem monta a
    // chave de texto da celula.
    if (this.cacheBlocoEdicoes) {
      const edited = this.cacheBlocoEdicoes.get(`${bx},${by},${bz}`);
      if (edited !== undefined) return edited;
    }
    const lx = bx - cx * CHUNK_SIZE;
    const lz = bz - cz * CHUNK_SIZE;
    return this.cacheBlocoData[((by - WORLD_Y_MIN) * CHUNK_SIZE + lz) * CHUNK_SIZE + lx];
  };

  /** Le bloco sem gerar chunk novo (varredura nao pode congelar).
   *  `desconhecido` e o que volta quando o chunk do vizinho ainda
   *  nao foi gerado: varredura trata como ar, mas a MALHA recebe -1
   *  (ver getBlockAtParaMalha). */
  private getBlockAtSemGerar = (wx: number, wy: number, wz: number, desconhecido: number = BLOCK_IDS.AIR): number => {
    const bx = Math.floor(wx);
    const by = Math.floor(wy);
    const bz = Math.floor(wz);
    if (by < WORLD_Y_MIN) return BLOCK_IDS.STONE;
    if (by >= WORLD_HEIGHT) return BLOCK_IDS.AIR;
    const cx = Math.floor(bx / CHUNK_SIZE);
    const cz = Math.floor(bz / CHUNK_SIZE);
    let data: Uint16Array | null;
    let edicoes: Map<string, number> | null;
    if (cx === this.cacheBlocoCx && cz === this.cacheBlocoCz) {
      data = this.cacheBlocoData;
      edicoes = this.cacheBlocoEdicoes;
    } else {
      data = this.chunkData.get(this.chunkKey(cx, cz)) ?? null;
      edicoes = this.editsPorChunk.get(this.chunkKey(cx, cz)) ?? null;
      if (data) {
        this.cacheBlocoCx = cx;
        this.cacheBlocoCz = cz;
        this.cacheBlocoData = data;
        this.cacheBlocoEdicoes = edicoes;
      }
    }
    if (edicoes) {
      const edited = edicoes.get(`${bx},${by},${bz}`);
      if (edited !== undefined) return edited;
    }
    if (!data) return desconhecido;
    const lx = bx - cx * CHUNK_SIZE;
    const lz = bz - cz * CHUNK_SIZE;
    return data[((by - WORLD_Y_MIN) * CHUNK_SIZE + lz) * CHUNK_SIZE + lx];
  };

  /** Leitura para montar a malha do chunk: vizinho em chunk ainda
   *  nao gerado volta -1 (desconhecido), NUNCA ar. Antes voltava ar
   *  e a agua da borda do chunk ganhava parede lateral falsa contra
   *  o "ar" — no rio do Gilberto (print 15/12) essas paredes
   *  apareciam atraves da superficie transparente como DEGRAUS/
   *  camadas sobrepostas, e ficavam baked na malha mesmo depois do
   *  chunk vizinho carregar. Com -1 o mesher nao desenha face de
   *  fluido contra desconhecido: superficie lisa igual Minecraft. */
  private getBlockAtParaMalha = (wx: number, wy: number, wz: number): number =>
    this.getBlockAtSemGerar(wx, wy, wz, -1);

  /** Bau removido: duplo passa o conteudo pra metade que ficou
   *  (volta a ser bau simples sem perder item); simples derruba
   *  tudo no chao. */
  private aoRemoverBau(bx: number, by: number, bz: number) {
    const key = this.bauKey(bx, by, bz);
    const itens = this.itensDoBau(key);
    const par = this.parceiroBau(bx, by, bz);
    this.bausGuardados.delete(key);
    if (par) {
      const parKey = this.bauKey(par[0], par[1], par[2]);
      this.bausGuardados.delete(parKey);
      if (Object.keys(itens).length > 0) this.bausGuardados.set(parKey, itens);
      this.salvarBaus();
      return;
    }
    for (const [id, qtd] of Object.entries(itens)) {
      if (qtd > 0) {
        this.spawnDroppedItem(Number(id), qtd, bx + 0.5, by + 0.7, bz + 0.5,
          (Math.random() - 0.5) * 0.6, 1.6, (Math.random() - 0.5) * 0.6, true);
      }
    }
    this.salvarBaus();
  }

  private setBlockLocal(wx: number, wy: number, wz: number, blockId: number) {
    blockId = telhadoEquivalente(blockId);
    // Ajuda da planta guiada: colocando na celula do fantasma, a
    // peca nasce na variante exata da planta (telha, pistao virado
    // pro lado certo, funil, tocha) — o jogador ainda coloca bloco
    // por bloco, so nao precisa adivinhar o giro.
    if (this.previaAtual?.modo === 'guia' && this.plantaGuiaFixada && blockId !== BLOCK_IDS.AIR) {
      const alvo = this.previaAtual.blocos.find(
        (b) => b.x === Math.floor(wx) && b.y === Math.floor(wy) && b.z === Math.floor(wz),
      );
      if (alvo && alvo.bloco !== BLOCK_IDS.AIR && this.blocoCertoGuia(alvo, blockId) &&
          alvo.bloco !== BLOCK_IDS.BROTO && !CROP_BY_BLOCK[alvo.bloco] &&
          alvo.bloco !== BLOCK_IDS.TERRA_ARADA) {
        blockId = alvo.bloco;
      }
    }
    const bx = Math.floor(wx);
    const by = Math.floor(wy);
    const bz = Math.floor(wz);
    if (by <= WORLD_Y_MIN || by >= WORLD_HEIGHT - 1) return;

    // Baú de madeira apagado por cima (dono/online/fluido): o que
    // estava guardado cai no chão, não some — exceto bau duplo:
    // quebrando uma metade, o conteudo fica na outra metade.
    if (blockId !== BLOCK_IDS.CHEST && this.getBlockAt(bx, by, bz) === BLOCK_IDS.CHEST) {
      this.aoRemoverBau(bx, by, bz);
    }

    // Caverna seca absoluta: nenhum caminho (edição remota/online,
    // bloco colocado, dono) põe água em célula proibida — vira ar.
    if (blockId === BLOCK_IDS.WATER && this.ehCelulaDeCaverna(bx, by, bz)) {
      blockId = BLOCK_IDS.AIR;
    }
    if (blockId !== BLOCK_IDS.WATER && blockId !== BLOCK_IDS.LAVA) {
      if (this.fluidCells.delete(`${bx},${by},${bz}`)) this.salvarFluidos();
    }
    this.registrarEdicao(`${bx},${by},${bz}`, blockId);
    this.agendarSalvarEdicoes();

    const cx = Math.floor(bx / CHUNK_SIZE);
    const cz = Math.floor(bz / CHUNK_SIZE);
    const key = this.chunkKey(cx, cz);
    const data = this.chunkData.get(key);
    if (data) {
      const lx = ((bx % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE;
      const lz = ((bz % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE;
      data[((by - WORLD_Y_MIN) * CHUNK_SIZE + lz) * CHUNK_SIZE + lx] = blockId;
    }

    if (this.remeshEmLote > 0) this.agendarRemesh(cx, cz);
    else this.rebuildChunkMesh(cx, cz);
    const lx = ((bx % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE;
    const lz = ((bz % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE;
    // Vizinho reconstrói em fatias: 3 chunks inteiros no mesmo
    // clique era um congelamento classico ao quebrar na borda.
    if (lx === 0) this.agendarRemesh(cx - 1, cz);
    if (lx === CHUNK_SIZE - 1) this.agendarRemesh(cx + 1, cz);
    if (lz === 0) this.agendarRemesh(cx, cz - 1);
    if (lz === CHUNK_SIZE - 1) this.agendarRemesh(cx, cz + 1);
    // Física de fluidos: quebrou/colocou bloco, a água/lava ao redor
    // acorda — é assim que cavar embaixo ou do lado da água faz ela
    // escorrer para o buraco, igual ao Minecraft.
    this.acordarFluidosAoRedor(bx, by, bz);
    // Bloco virou ar: o que estava apoiado nele (placa, fio, cacto,
    // cana, plantação, trilho) cai como item em vez de flutuar.
    if (blockId === BLOCK_IDS.AIR) this.derrubarSemApoio(bx, by, bz);
  }

  /** Caixa do MODELO do bloco (não o cubo inteiro): contorno e
   *  rachadura abraçam o modelo — nada de "bloco invisível" em volta
   *  de baú/mesa/tocha/cama. */
  private limitesDoBloco(id: number): { sx: number; sy: number; sz: number; ox: number; oy: number; oz: number } {
    if (ehTocha(id)) {
      const dir = direcaoTocha(id);
      if (dir < 0) return { sx: 0.36, sy: 0.98, sz: 0.36, ox: 0, oy: -0.01, oz: 0 };
      const dirs: [number, number][] = [[0, -1], [0, 1], [1, 0], [-1, 0]];
      const [dx, dz] = dirs[dir];
      return {
        sx: dx !== 0 ? 0.72 : 0.38, sy: 0.86, sz: dz !== 0 ? 0.72 : 0.38,
        ox: dx * 0.12, oy: 0.08, oz: dz * 0.12,
      };
    }
    switch (id) {
      case BLOCK_IDS.CHEST: return { sx: 0.94, sy: 0.92, sz: 0.94, ox: 0, oy: -0.04, oz: 0 };
      case BLOCK_IDS.FUNIL:
      case BLOCK_IDS.FUNIL_N:
      case BLOCK_IDS.FUNIL_S:
      case BLOCK_IDS.FUNIL_L:
      case BLOCK_IDS.FUNIL_O: return { sx: 1.01, sy: 1.01, sz: 1.01, ox: 0, oy: 0, oz: 0 };
      case BLOCK_IDS.BED:
      case BLOCK_IDS.BED_CABECEIRA: return { sx: 0.98, sy: 0.58, sz: 0.98, ox: 0, oy: -0.21, oz: 0 };
      case BLOCK_IDS.MESA_FUSAO: return { sx: 0.98, sy: 0.92, sz: 0.98, ox: 0, oy: -0.04, oz: 0 };
      case BLOCK_IDS.MESA_CONSTRUCAO: return { sx: 1.02, sy: 1.32, sz: 1.02, ox: 0, oy: 0.15, oz: 0 };
      case BLOCK_IDS.MESA_ENCANTAMENTO: return { sx: 1.02, sy: 1.24, sz: 1.02, ox: 0, oy: 0.12, oz: 0 };
      case BLOCK_IDS.TERRA_ARADA: return { sx: 1.01, sy: 0.95, sz: 1.01, ox: 0, oy: -0.03, oz: 0 };
      case BLOCK_IDS.LAVA: return { sx: 1.01, sy: 0.88, sz: 1.01, ox: 0, oy: -0.06, oz: 0 };
      case BLOCK_IDS.CARRINHO_MINA:
      case BLOCK_IDS.CARRINHO_BAU: return { sx: 0.94, sy: 0.8, sz: 0.94, ox: 0, oy: -0.08, oz: 0 };
      default: return { sx: 1.01, sy: 1.01, sz: 1.01, ox: 0, oy: 0, oz: 0 };
    }
  }

  private derrubandoSemApoio = 0;
  private derrubarSemApoio(x: number, y: number, z: number) {
    if (this.derrubandoSemApoio > 24) return;
    const precisaApoio = (id: number) =>
      ehTocha(id) ||
      id === BLOCK_IDS.PLACA_PRESSAO_MADEIRA || id === BLOCK_IDS.PLACA_PRESSAO_PEDRA ||
      id === BLOCK_IDS.PLACA_PRESSAO_MADEIRA_PISADA || id === BLOCK_IDS.PLACA_PRESSAO_PEDRA_PISADA ||
      id === BLOCK_IDS.FIO_BRASA_VIVA || id === BLOCK_IDS.FIO_BRASA_VIVA_LIGADO ||
      id === BLOCK_IDS.CACTO || id === BLOCK_IDS.MANDACARU || id === BLOCK_IDS.XIQUE_XIQUE ||
      id === BLOCK_IDS.CANA_ACUCAR_BLOCO || id === BLOCK_IDS.BROTO || id === BLOCK_IDS.TRILHO ||
      Boolean(CROP_BY_BLOCK[id]);
    const solido = (id: number) => Boolean(BLOCK_DEFS[id]?.solid);
    const temApoio = (cx: number, cy: number, cz: number, id: number) => {
      if (ehTocha(id)) {
        const dir = direcaoTocha(id);
        if (dir < 0) return solido(this.getBlockAt(cx, cy - 1, cz));
        const dirs: [number, number][] = [[0, -1], [0, 1], [1, 0], [-1, 0]];
        const [dx, dz] = dirs[dir];
        return solido(this.getBlockAt(cx + dx, cy, cz + dz));
      }
      const abaixo = this.getBlockAt(cx, cy - 1, cz);
      if (solido(abaixo) || abaixo === id) return true;
      // Fio de parede também se apoia no bloco do lado.
      if (id === BLOCK_IDS.FIO_BRASA_VIVA || id === BLOCK_IDS.FIO_BRASA_VIVA_LIGADO) {
        return [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dz]) =>
          solido(this.getBlockAt(cx + dx, cy, cz + dz)));
      }
      return false;
    };
    const derrubar = (cx: number, cy: number, cz: number) => {
      const id = this.getBlockAt(cx, cy, cz);
      if (!precisaApoio(id) || temApoio(cx, cy, cz, id)) return;
      this.derrubandoSemApoio++;
      try {
        const chave = this.chavePlantacao(cx, cy, cz);
        const plantada = this.plantacoes.get(chave);
        if (plantada) {
          this.plantacoes.delete(chave);
          this.salvarPlantacoes();
        }
        this.setBlockLocal(cx, cy, cz, BLOCK_IDS.AIR);
        this.sendWs({ type: 'block:set', x: cx, y: cy, z: cz, blockId: BLOCK_IDS.AIR });
        const crop = CROP_BY_BLOCK[id] ??
          (id === BLOCK_IDS.BROTO && plantada ? CROP_BY_BLOCK[plantada.cropBlock] : undefined);
        const drop =
          ehTocha(id) ? BLOCK_IDS.TOCHA
          : id === BLOCK_IDS.PLACA_PRESSAO_MADEIRA_PISADA ? BLOCK_IDS.PLACA_PRESSAO_MADEIRA
          : id === BLOCK_IDS.PLACA_PRESSAO_PEDRA_PISADA ? BLOCK_IDS.PLACA_PRESSAO_PEDRA
          : id === BLOCK_IDS.FIO_BRASA_VIVA_LIGADO ? BLOCK_IDS.FIO_BRASA_VIVA
          : id === BLOCK_IDS.CANA_ACUCAR_BLOCO ? ITEM_IDS.CANA_ACUCAR
          : crop ? crop.seedId
          : id;
        this.spawnDroppedItem(drop, 1, cx + 0.5, cy + 0.6, cz + 0.5,
          (Math.random() - 0.5) * 0.4, 1.2, (Math.random() - 0.5) * 0.4, true);
        this.spawnBlockDebris(cx, cy, cz, id, 6);
      } finally {
        this.derrubandoSemApoio--;
      }
    };
    derrubar(x, y + 1, z);
    // Fio/tocha de parede apoiados neste bloco pelo lado.
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const id = this.getBlockAt(x + dx, y, z + dz);
      if (id === BLOCK_IDS.FIO_BRASA_VIVA || id === BLOCK_IDS.FIO_BRASA_VIVA_LIGADO || ehTocha(id)) {
        derrubar(x + dx, y, z + dz);
      }
    }
  }

  // -------------------------------------------------------------------------
  // Sistema do Dono (Painel do Dono) — métodos públicos usados pelo App.tsx.
  // Sem eles o dono.ts só calculava planos e nada mudava no mundo.
  // -------------------------------------------------------------------------

  /** Lê o bloco numa posição (0 = ar). */
  public lerBloco = (wx: number, wy: number, wz: number): number => this.getBlockAt(wx, wy, wz);

  /** Coloca um bloco numa posição (0 = ar, apaga o bloco). */
  public colocarBloco = (wx: number, wy: number, wz: number, blockId: number): void => {
    this.setBlockLocal(wx, wy, wz, blockId);
  };

  /**
   * Aplica vários blocos de uma vez, reconstruindo cada chunk afetado uma
   * só vez (bem mais rápido que colocarBloco num loop, que reconstrói o
   * chunk a cada bloco). Usado para mover casas e restaurar a vila.
   */
  public aplicarBlocosEmLote = (blocos: { x: number; y: number; z: number; bloco: number }[]): void => {
    blocos = blocos.map((b) => ({ ...b, bloco: telhadoEquivalente(b.bloco) }));
    // Mover casa / arrumar o mundo apaga o baú num lugar e desenha em
    // outro: o conteúdo guardado acompanha o baú para o lugar novo.
    const bausRemovidos: Record<number, number>[] = [];
    const bausNovos: string[] = [];
    for (const b of blocos) {
      const bx = Math.floor(b.x);
      const by = Math.floor(b.y);
      const bz = Math.floor(b.z);
      const atual = this.getBlockAt(bx, by, bz);
      if (atual === BLOCK_IDS.CHEST && b.bloco !== BLOCK_IDS.CHEST) {
        const guardados = this.bausGuardados.get(this.bauKey(bx, by, bz));
        if (guardados) bausRemovidos.push(guardados);
      } else if (atual !== BLOCK_IDS.CHEST && b.bloco === BLOCK_IDS.CHEST) {
        bausNovos.push(this.bauKey(bx, by, bz));
      }
    }
    if (bausRemovidos.length > 0 && bausNovos.length > 0) {
      for (const b of blocos) {
        const bx = Math.floor(b.x);
        const by = Math.floor(b.y);
        const bz = Math.floor(b.z);
        if (this.getBlockAt(bx, by, bz) === BLOCK_IDS.CHEST && b.bloco !== BLOCK_IDS.CHEST) {
          this.bausGuardados.delete(this.bauKey(bx, by, bz));
        }
      }
      bausNovos.forEach((key, i) => {
        if (bausRemovidos[i]) this.bausGuardados.set(key, bausRemovidos[i]);
      });
      this.salvarBaus();
    }
    const chunks = new Set<string>();
    for (const b of blocos) {
      const bx = Math.floor(b.x);
      const by = Math.floor(b.y);
      const bz = Math.floor(b.z);
      if (by <= WORLD_Y_MIN || by >= WORLD_HEIGHT - 1) continue;
      if (b.bloco !== BLOCK_IDS.WATER && b.bloco !== BLOCK_IDS.LAVA) {
        this.fluidCells.delete(`${bx},${by},${bz}`);
      }
      this.registrarEdicao(`${bx},${by},${bz}`, b.bloco);
      const cx = Math.floor(bx / CHUNK_SIZE);
      const cz = Math.floor(bz / CHUNK_SIZE);
      const data = this.chunkData.get(this.chunkKey(cx, cz));
      if (data) {
        const lx = ((bx % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE;
        const lz = ((bz % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE;
        data[((by - WORLD_Y_MIN) * CHUNK_SIZE + lz) * CHUNK_SIZE + lx] = b.bloco;
      }
      chunks.add(this.chunkKey(cx, cz));
      const lx = ((bx % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE;
      const lz = ((bz % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE;
      if (lx === 0) chunks.add(this.chunkKey(cx - 1, cz));
      if (lx === CHUNK_SIZE - 1) chunks.add(this.chunkKey(cx + 1, cz));
      if (lz === 0) chunks.add(this.chunkKey(cx, cz - 1));
      if (lz === CHUNK_SIZE - 1) chunks.add(this.chunkKey(cx, cz + 1));
    }
    this.agendarSalvarEdicoes();
    for (const key of chunks) {
      const [cx, cz] = key.split(',').map(Number);
      if (this.chunkMeshes.has(key)) this.agendarRemesh(cx, cz);
      else this.rebuildChunkMesh(cx, cz);
    }
    // Casa movida / mundo arrumado pode tampar ou liberar água: acorda.
    for (const b of blocos) {
      this.acordarFluidosAoRedor(Math.floor(b.x), Math.floor(b.y), Math.floor(b.z));
    }
  };

  // -------------------------------------------------------------------
  // Telhado novo estilo Hytale: item unico por material com canto
  // automatico + Montador inteligente (telhado inteiro num clique).
  // -------------------------------------------------------------------

  /** Material do item de telhado na mao (principal ou esquerda). */
  private materialTelhadoNaMao(): { material: number; source: 'main' | 'offhand' } | null {
    const main = materialPorItemTelhado(this.heldBlock);
    if (main >= 0) return { material: main, source: 'main' };
    const off = materialPorItemTelhado(this.offhandItem);
    if (off >= 0) return { material: off, source: 'offhand' };
    return null;
  }

  private montadorNaMao(): boolean {
    return this.heldBlock === ITEM_IDS.MONTADOR_TELHADO ||
      this.offhandItem === ITEM_IDS.MONTADOR_TELHADO;
  }

  public telhadoAtivo(): boolean {
    return this.materialTelhadoNaMao() !== null || this.montadorNaMao();
  }

  private telhadoHudInfo(): TelhadoHudInfo | null {
    const item = this.materialTelhadoNaMao();
    if (!item && !this.montadorNaMao()) return null;
    const material = item?.material ?? this.telhadoMaterialMontador;
    return {
      modo: item && this.heldBlock !== ITEM_IDS.MONTADOR_TELHADO ? 'item' : 'montador',
      material,
      materialNome: TELHADO_MATERIAIS[material],
      inclinacaoNome: TELHADO_INCLINACOES[this.telhadoInclinacao],
      pecaNome: this.telhadoPecaForcada < 0
        ? 'Automática' : TELHADO_PECAS[this.telhadoPecaForcada],
      estiloNome: ESTILOS_TELHADO[this.telhadoEstiloIdx].nome,
      giro: this.telhadoGiro,
    };
  }

  /** Botoes/teclas do telhado: girar (R), inclinacao (Y), peca (U).
   *  Sem toast a cada toque: o aviso cobria os botoes do painel no
   *  celular e o proprio painel ja mostra o estado novo. Com a
   *  previa do Montador aberta, trocar estilo/material/inclinacao/
   *  giro REGENERA a previa na hora (antes o painel mudava mas a
   *  previa — e o que confirmar construia/cobrava — ficava a antiga). */
  public ciclarTelhado = (
    acao: 'girar' | 'inclinacao' | 'peca' | 'material' | 'estilo',
  ): void => {
    if (!this.telhadoAtivo()) return;
    const montador = this.montadorNaMao() &&
      this.heldBlock === ITEM_IDS.MONTADOR_TELHADO;
    // Foto do estado antes: se a prévia não regenerar com a escolha
    // nova, o painel volta pra escolha da prévia que está na tela —
    // nunca painel mostrando uma coisa e confirmar cobrando outra.
    const antes = {
      giro: this.telhadoGiro,
      inclinacao: this.telhadoInclinacao,
      material: this.telhadoMaterialMontador,
      estilo: this.telhadoEstiloIdx,
      peca: this.telhadoPecaForcada,
    };
    const previaAntes = this.previaAtual;
    if (acao === 'girar') {
      this.telhadoGiro = (this.telhadoGiro + 1) % 4;
    } else if (acao === 'inclinacao') {
      this.telhadoInclinacao = (this.telhadoInclinacao + 1) % 3;
    } else if (acao === 'material') {
      this.telhadoMaterialMontador = (this.telhadoMaterialMontador + 1) % 4;
    } else if (acao === 'estilo' || montador) {
      this.telhadoEstiloIdx = (this.telhadoEstiloIdx + 1) % ESTILOS_TELHADO.length;
    } else {
      this.telhadoPecaForcada = this.telhadoPecaForcada >= 5
        ? -1 : this.telhadoPecaForcada + 1;
    }
    this.pushHudSnapshot(true);
    if (this.previaAtual?.estruturaId === 'telhado-inteligente' &&
        this.montadorAlvo && this.montadorNaMao()) {
      this.usarMontadorTelhado(this.montadorAlvo, true);
      if (this.previaAtual === previaAntes) {
        this.telhadoGiro = antes.giro;
        this.telhadoInclinacao = antes.inclinacao;
        this.telhadoMaterialMontador = antes.material;
        this.telhadoEstiloIdx = antes.estilo;
        this.telhadoPecaForcada = antes.peca;
        this.pushHudSnapshot(true);
      }
    }
  };

  private direcaoOlharTelhado(): number {
    const fx = -Math.sin(this.yaw);
    const fz = -Math.cos(this.yaw);
    return Math.abs(fx) >= Math.abs(fz) ? (fx > 0 ? 2 : 3) : (fz > 0 ? 1 : 0);
  }

  /**
   * Montador de Telhado: mira no topo da parede (ou num telhado ja
   * colocado para refazer), detecta o retangulo da casa e mostra a
   * previa fantasma do telhado inteiro com beiral. Confirmar cobra
   * os itens de telhado do material e constroi em etapas.
   */
  private usarMontadorTelhado(
    alvoForcado?: { x: number; y: number; z: number },
    regenerando = false,
  ): boolean {
    if (!alvoForcado && !this.targetBlock) {
      this.callbacks.onPlayerStatusMsg?.(
        '🏠 Montador de Telhado: mira no TOPO da parede da casa e clica — ele monta o telhado inteiro com beiral.',
      );
      return true;
    }
    if (this.construcaoFila) return true;
    const alvo = alvoForcado ?? this.targetBlock!;
    const alvoId = this.getBlockAt(alvo.x, alvo.y, alvo.z);
    let minX = alvo.x;
    let maxX = alvo.x;
    let minZ = alvo.z;
    let maxZ = alvo.z;
    let baseY = alvo.y + 1;
    let paredeY = alvo.y;

    if (ehTelhadoNovo(alvoId)) {
      // Refazer telhado: pega a pegada do telhado atual.
      const vistos = new Set<string>([`${alvo.x},${alvo.z}`]);
      const fila: [number, number][] = [[alvo.x, alvo.z]];
      let menorY = alvo.y;
      while (fila.length > 0) {
        const [cx, cz] = fila.pop()!;
        minX = Math.min(minX, cx); maxX = Math.max(maxX, cx);
        minZ = Math.min(minZ, cz); maxZ = Math.max(maxZ, cz);
        for (let y = alvo.y - 3; y <= alvo.y + 5; y++) {
          if (ehTelhadoNovo(this.getBlockAt(cx, y, cz))) {
            menorY = Math.min(menorY, y);
          }
        }
        for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as [number, number][]) {
          const nx = cx + dx;
          const nz = cz + dz;
          const chave = `${nx},${nz}`;
          if (vistos.has(chave)) continue;
          if (Math.abs(nx - alvo.x) > 20 || Math.abs(nz - alvo.z) > 20) continue;
          let tem = false;
          for (let y = alvo.y - 3; y <= alvo.y + 5 && !tem; y++) {
            tem = ehTelhadoNovo(this.getBlockAt(nx, y, nz));
          }
          if (tem) { vistos.add(chave); fila.push([nx, nz]); }
        }
      }
      // A pegada inclui o beiral: a parede fica 1 bloco para dentro.
      minX += 1; maxX -= 1; minZ += 1; maxZ -= 1;
      baseY = menorY;
      paredeY = menorY - 1;
    } else {
      if (!BLOCK_DEFS[alvoId]?.solid) {
        this.callbacks.onPlayerStatusMsg?.(
          '🏠 Montador de Telhado: mira no TOPO da parede da casa (bloco sólido) e clica.',
        );
        return true;
      }
      // Espalha pelo topo das paredes na mesma altura.
      const qualifica = (x: number, z: number): boolean => {
        const id = this.getBlockAt(x, paredeY, z);
        if (!BLOCK_DEFS[id]?.solid || ehTelhadoNovo(id)) return false;
        const acima = this.getBlockAt(x, paredeY + 1, z);
        return acima === BLOCK_IDS.AIR || ehTelhadoNovo(acima);
      };
      if (!qualifica(alvo.x, alvo.z)) {
        this.callbacks.onPlayerStatusMsg?.(
          '🏠 Montador de Telhado: mira no TOPO da parede, com espaço livre em cima.',
        );
        return true;
      }
      const vistos = new Set<string>([`${alvo.x},${alvo.z}`]);
      const fila: [number, number][] = [[alvo.x, alvo.z]];
      while (fila.length > 0) {
        const [cx, cz] = fila.pop()!;
        minX = Math.min(minX, cx); maxX = Math.max(maxX, cx);
        minZ = Math.min(minZ, cz); maxZ = Math.max(maxZ, cz);
        for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as [number, number][]) {
          const nx = cx + dx;
          const nz = cz + dz;
          const chave = `${nx},${nz}`;
          if (vistos.has(chave)) continue;
          if (Math.abs(nx - alvo.x) > 20 || Math.abs(nz - alvo.z) > 20) continue;
          if (qualifica(nx, nz)) { vistos.add(chave); fila.push([nx, nz]); }
        }
      }
      // Confere se o retangulo parece casa (contorno de parede).
      let contorno = 0;
      let comParede = 0;
      for (let x = minX; x <= maxX; x++) {
        for (const z of [minZ, maxZ]) {
          contorno++;
          if (qualifica(x, z)) comParede++;
        }
      }
      for (let z = minZ + 1; z <= maxZ - 1; z++) {
        for (const x of [minX, maxX]) {
          contorno++;
          if (qualifica(x, z)) comParede++;
        }
      }
      if (maxX - minX < 2 || maxZ - minZ < 2 || comParede < contorno * 0.5) {
        this.callbacks.onPlayerStatusMsg?.(
          '🏠 Não achei uma casa aí: o Montador precisa do topo das 4 paredes fechadas (pelo menos 3x3).',
        );
        return true;
      }
    }
    if (maxX - minX > 30 || maxZ - minZ > 30 || baseY < 2 || baseY > WORLD_HEIGHT - 12) {
      this.callbacks.onPlayerStatusMsg?.('🏠 Casa grande demais para o Montador (máximo 31x31).');
      return true;
    }

    const material = this.heldBlock === ITEM_IDS.MONTADOR_TELHADO
      ? this.telhadoMaterialMontador
      : (this.materialTelhadoNaMao()?.material ??
        this.telhadoMaterialMontador);
    const estilo = ESTILOS_TELHADO[this.telhadoEstiloIdx].id;
    const largura = maxX - minX + 1;
    const profundidade = maxZ - minZ + 1;
    let eixo = profundidade >= largura ? 0 : 1;
    if (this.telhadoGiro % 2 === 1) eixo = 1 - eixo;
    const gerados = gerarTelhadoRetangulo({
      minX, maxX, minZ, maxZ, baseY, material, estilo,
      inclinacao: this.telhadoInclinacao, eixoCumeeira: eixo,
    });
    const blocos: BlocoPlanta[] = gerados.map((b) => ({ ...b }));

    // Duas aguas: fecha os oioes com o material da parede.
    if (estilo === 'duas') {
      const contaParede = new Map<number, number>();
      for (let x = minX; x <= maxX; x++) {
        for (const z of [minZ, maxZ]) {
          const id = this.getBlockAt(x, paredeY, z);
          if (BLOCK_DEFS[id]?.solid && id !== BLOCK_IDS.GLASS &&
              id !== BLOCK_IDS.PORTA && id !== BLOCK_IDS.PORTA_CIMA) {
            contaParede.set(id, (contaParede.get(id) || 0) + 1);
          }
        }
      }
      for (let z = minZ; z <= maxZ; z++) {
        for (const x of [minX, maxX]) {
          const id = this.getBlockAt(x, paredeY, z);
          if (BLOCK_DEFS[id]?.solid && id !== BLOCK_IDS.GLASS &&
              id !== BLOCK_IDS.PORTA && id !== BLOCK_IDS.PORTA_CIMA) {
            contaParede.set(id, (contaParede.get(id) || 0) + 1);
          }
        }
      }
      const paredeId = [...contaParede.entries()]
        .sort((a, b) => b[1] - a[1])[0]?.[0] ?? BLOCK_IDS.WOOD_PLANKS;
      const yTelhado = new Map<string, number>();
      for (const b of gerados) {
        const chave = `${b.x},${b.z}`;
        yTelhado.set(chave, Math.min(yTelhado.get(chave) ?? 999, b.y));
      }
      const pontas: [number, number][] = [];
      if (eixo === 0) {
        for (let x = minX; x <= maxX; x++) pontas.push([x, minZ], [x, maxZ]);
      } else {
        for (let z = minZ; z <= maxZ; z++) pontas.push([minX, z], [maxX, z]);
      }
      for (const [x, z] of pontas) {
        const yTopo = yTelhado.get(`${x},${z}`) ?? baseY;
        for (let y = baseY; y < yTopo; y++) {
          if (this.getBlockAt(x, y, z) === BLOCK_IDS.AIR) {
            blocos.push({ x, y, z, bloco: paredeId });
          }
        }
      }
    }

    // So entra o que da para colocar: ar ou telhado (refazer).
    // Chamine/bloco no caminho fica e o telhado contorna.
    const finais: BlocoPlanta[] = [];
    const materiais = new Map<number, number>();
    for (const b of blocos) {
      const atual = this.getBlockAt(b.x, b.y, b.z);
      if (atual === b.bloco) continue;
      if (atual !== BLOCK_IDS.AIR && !ehTelhadoNovo(atual) && !ehTelhado(atual)) continue;
      finais.push(b);
      const item = ehTelhadoNovo(b.bloco)
        ? itemTelhadoPorMaterial(infoTelhadoNovo(b.bloco)!.material)
        : b.bloco;
      materiais.set(item, (materiais.get(item) || 0) + 1);
    }
    if (finais.length === 0) {
      this.callbacks.onPlayerStatusMsg?.(
        regenerando
          ? '🏠 Esse telhado já está pronto assim! A prévia continua a anterior.'
          : '🏠 Esse telhado já está pronto assim! Troca o material, estilo ou inclinação nos botões para refazer.',
      );
      return true;
    }
    const listaMateriais = [...materiais.entries()]
      .map(([itemId, quantidade]) => ({ itemId, quantidade }))
      .sort((a, b) => b.quantidade - a.quantidade);
    const nome = `Telhado de ${TELHADO_MATERIAIS[material]} · ${ESTILOS_TELHADO[this.telhadoEstiloIdx].nome}`;
    const info = this.mostrarPreviaBlocos(finais, {
      estruturaId: 'telhado-inteligente',
      nome,
      emoji: '🏠',
      x: Math.round((minX + maxX) / 2),
      y: baseY,
      z: Math.round((minZ + maxZ) / 2),
      materiais: listaMateriais,
      semFundacao: true,
    });
    if (!info) return true;
    this.montadorAlvo = { x: alvo.x, y: alvo.y, z: alvo.z };
    this.callbacks.onPreviaTelhado?.(info);
    return true;
  }

  /**
   * Livro de Construção/Farms: mostra a prévia fantasma da estrutura
   * na frente do jogador, virada para ele (porta para o jogador).
   * Não gasta material nenhum; confirmar é que constrói.
   */
  public mostrarPreviaEstrutura = (estrutura: EstruturaPlanta): PreviaEstruturaInfo | null => {
    this.cancelarPreviaEstrutura();
    if (this.morto || this.construcaoFila) return null;
    const fx = -Math.sin(this.yaw);
    const fz = -Math.cos(this.yaw);
    // Rotação da planta: frente (porta) virada para o jogador.
    const rotacao = Math.abs(fx) >= Math.abs(fz) ? (fx > 0 ? 3 : 1) : (fz > 0 ? 2 : 0);
    const distancia = estrutura.profundidade / 2 + 5.5;
    const centroX = this.pos.x + fx * distancia;
    const centroZ = this.pos.z + fz * distancia;
    const provisoria = transformarPlanta(estrutura, 0, 0, 0, rotacao);
    const xs = provisoria.map((b) => b.x);
    const zs = provisoria.map((b) => b.z);
    const origemX = Math.round(centroX - (Math.min(...xs) + Math.max(...xs)) / 2);
    const origemZ = Math.round(centroZ - (Math.min(...zs) + Math.max(...zs)) / 2);
    // Altura pelo chão do centro e dos cantos (mediana, para não
    // enterrar a casa num buraco nem flutuar num morro).
    const amostras: number[] = [];
    for (const [ax, az] of [
      [centroX, centroZ],
      [centroX - estrutura.largura / 3, centroZ - estrutura.profundidade / 3],
      [centroX + estrutura.largura / 3, centroZ + estrutura.profundidade / 3],
      [centroX - estrutura.largura / 3, centroZ + estrutura.profundidade / 3],
      [centroX + estrutura.largura / 3, centroZ - estrutura.profundidade / 3],
    ] as [number, number][]) {
      amostras.push(this.getSurfaceY(ax, az));
    }
    amostras.sort((a, b) => a - b);
    const origemY = Math.max(2, Math.min(WORLD_HEIGHT - estrutura.altura - 3, Math.round(amostras[2])));
    const blocos = transformarPlanta(estrutura, origemX, origemY, origemZ, rotacao);
    // Fundacao entra na PLANTA (o jogador coloca tambem, bloco por
    // bloco): fecha buraco embaixo do piso ate 4 blocos.
    const colunas = new Set<string>();
    const yMinimo = Math.min(...blocos.filter((b) => b.bloco !== BLOCK_IDS.AIR).map((b) => b.y));
    const extras: BlocoPlanta[] = [];
    for (const b of blocos) {
      if (b.bloco === BLOCK_IDS.AIR || b.y > yMinimo + 1) continue;
      const chave = `${b.x},${b.z}`;
      if (colunas.has(chave)) continue;
      colunas.add(chave);
      for (let dy = 1; dy <= 4; dy++) {
        const y = b.y - dy;
        if (y <= WORLD_Y_MIN) break;
        const atual = this.getBlockAt(b.x, y, b.z);
        if (atual === BLOCK_IDS.AIR || atual === BLOCK_IDS.WATER) {
          extras.push({ x: b.x, y, z: b.z, bloco: BLOCK_IDS.PEDRA_QUEBRADA });
        } else break;
      }
    }
    const todos = [...extras, ...blocos];
    return this.mostrarPreviaBlocos(todos, {
      estruturaId: estrutura.id,
      nome: estrutura.nome,
      emoji: estrutura.emoji,
      x: Math.round(centroX),
      y: origemY,
      z: Math.round(centroZ),
      modo: 'guia',
      materiais: materiaisDosBlocosPlanta(todos),
    });
  };

  /** Fantasma NITIDO estilo schematic do Minecraft Java: cubo
   *  quase inteiro, cor do bloco bem visivel e contorno amarelo em
   *  cada bloco que falta. Bloco ja colocado certo some do
   *  fantasma; bloco errado fica vermelho. */
  private desenharFantasmaPrevia() {
    if (this.previaGrupo) {
      this.scene.remove(this.previaGrupo);
      this.previaGrupo.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        mesh.geometry?.dispose?.();
        const material = mesh.material as THREE.Material | undefined;
        material?.dispose?.();
      });
      this.previaGrupo = null;
    }
    if (!this.previaAtual) return;
    const solidos = this.previaAtual.blocos.filter((b) => b.bloco !== BLOCK_IDS.AIR);
    const faltando: { b: BlocoPlanta; errado: boolean }[] = [];
    for (const b of solidos) {
      const atual = this.getBlockAt(b.x, b.y, b.z);
      if (this.blocoCertoGuia(b, atual)) continue;
      faltando.push({ b, errado: atual !== BLOCK_IDS.AIR && atual !== BLOCK_IDS.WATER });
    }
    const grupo = new THREE.Group();
    if (faltando.length > 0) {
      const geo = new THREE.BoxGeometry(0.98, 0.98, 0.98);
      const mat = new THREE.MeshBasicMaterial({
        transparent: true, opacity: 0.52, depthWrite: false,
      });
      const inst = new THREE.InstancedMesh(geo, mat, faltando.length);
      const matriz = new THREE.Matrix4();
      const cor = new THREE.Color();
      const posicoes: number[] = [];
      const cores: number[] = [];
      const cantos: [number, number, number][] = [
        [0,0,0],[1,0,0],[1,0,1],[0,0,1],[0,1,0],[1,1,0],[1,1,1],[0,1,1],
      ];
      const arestas: [number, number][] = [
        [0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7],
      ];
      faltando.forEach(({ b, errado }, i) => {
        matriz.makeTranslation(b.x + 0.5, b.y + 0.5, b.z + 0.5);
        inst.setMatrixAt(i, matriz);
        cor.set(errado ? '#ef4444' : (BLOCK_DEFS[b.bloco]?.previewColor || '#facc15'));
        inst.setColorAt(i, cor);
        const corAresta = new THREE.Color(errado ? '#fecaca' : '#fef08a');
        for (const [a, c] of arestas) {
          posicoes.push(
            b.x + cantos[a][0], b.y + cantos[a][1], b.z + cantos[a][2],
            b.x + cantos[c][0], b.y + cantos[c][1], b.z + cantos[c][2],
          );
          cores.push(corAresta.r, corAresta.g, corAresta.b, corAresta.r, corAresta.g, corAresta.b);
        }
      });
      inst.instanceMatrix.needsUpdate = true;
      if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
      inst.frustumCulled = false;
      inst.renderOrder = 20;
      grupo.add(inst);
      const geoArestas = new THREE.BufferGeometry();
      geoArestas.setAttribute('position', new THREE.Float32BufferAttribute(posicoes, 3));
      geoArestas.setAttribute('color', new THREE.Float32BufferAttribute(cores, 3));
      const linhas = new THREE.LineSegments(
        geoArestas,
        new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.95, depthWrite: false }),
      );
      linhas.frustumCulled = false;
      linhas.renderOrder = 21;
      grupo.add(linhas);
    }
    const blocos = this.previaAtual.blocos;
    const minX = Math.min(...blocos.map((b) => b.x));
    const maxX = Math.max(...blocos.map((b) => b.x)) + 1;
    const minY = Math.min(...blocos.map((b) => b.y));
    const maxY = Math.max(...blocos.map((b) => b.y)) + 1;
    const minZ = Math.min(...blocos.map((b) => b.z));
    const maxZ = Math.max(...blocos.map((b) => b.z)) + 1;
    const moldura = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(maxX - minX, maxY - minY, maxZ - minZ)),
      new THREE.LineBasicMaterial({ color: 0xfacc15 }),
    );
    moldura.position.set((minX + maxX) / 2, (minY + maxY) / 2, (minZ + maxZ) / 2);
    grupo.add(moldura);
    this.scene.add(grupo);
    this.previaGrupo = grupo;
  }

  /** O bloco colocado conta como certo na planta? Aceita variantes
   *  do mesmo bloco (telha do mesmo material, fio ligado, placa
   *  pisada, porta aberta, planta crescendo). */
  private blocoCertoGuia(b: BlocoPlanta, atual: number): boolean {
    const esperado = b.bloco;
    if (atual === esperado) return true;
    if (ehTelhadoNovo(esperado) && ehTelhadoNovo(atual)) {
      return infoTelhadoNovo(esperado)!.material === infoTelhadoNovo(atual)!.material;
    }
    const infoEsp = infoPistao(esperado);
    const infoAtual = infoPistao(atual);
    if (infoEsp && infoAtual) return infoEsp.direcao === infoAtual.direcao && infoEsp.grudento === infoAtual.grudento;
    if (ehFioBrasaViva(esperado) && ehFioBrasaViva(atual)) return true;
    if (ehPlacaPressao(esperado) && ehPlacaPressao(atual)) {
      return placaPressaoBase(esperado) === placaPressaoBase(atual);
    }
    if (ehFunil(esperado) && ehFunil(atual)) return true;
    if (ehTocha(esperado) && ehTocha(atual)) return true;
    if ((esperado === BLOCK_IDS.PORTA && atual === BLOCK_IDS.PORTA_ABERTA) ||
        (esperado === BLOCK_IDS.PORTA_CIMA && atual === BLOCK_IDS.PORTA_ABERTA_CIMA) ||
        (esperado === BLOCK_IDS.PORTAO && atual === BLOCK_IDS.PORTAO_ABERTO)) return true;
    if (esperado === BLOCK_IDS.TERRA_ARADA &&
        (atual === BLOCK_IDS.DIRT || atual === BLOCK_IDS.TERRA_ARADA)) return true;
    if (esperado === BLOCK_IDS.BROTO &&
        (atual === BLOCK_IDS.BROTO || CROP_BY_BLOCK[atual] !== undefined)) return true;
    if (CROP_BY_BLOCK[esperado] &&
        (atual === BLOCK_IDS.BROTO || CROP_BY_BLOCK[atual] !== undefined)) return true;
    if (esperado === BLOCK_IDS.CANA_ACUCAR_BLOCO && atual === BLOCK_IDS.CANA_ACUCAR_BLOCO) return true;
    return false;
  }

  /** Recalcula progresso/materiais da planta guiada e redesenha o
   *  fantasma so quando algo mudou (leve pro Moto G9). */
  private atualizarPlantaGuia(forcar = false) {
    if (!this.previaAtual || this.previaAtual.modo !== 'guia') return;
    const solidos = this.previaAtual.blocos.filter((b) => b.bloco !== BLOCK_IDS.AIR);
    let feitos = 0;
    let errados = 0;
    const faltando: BlocoPlanta[] = [];
    for (const b of solidos) {
      const atual = this.getBlockAt(b.x, b.y, b.z);
      if (this.blocoCertoGuia(b, atual)) feitos++;
      else {
        faltando.push(b);
        if (atual !== BLOCK_IDS.AIR && atual !== BLOCK_IDS.WATER) errados++;
      }
    }
    const assinatura = `${feitos}/${solidos.length}/${errados}/${this.plantaGuiaFixada ? 1 : 0}`;
    if (!forcar && assinatura === this.plantaGuiaAssinatura) return;
    this.plantaGuiaAssinatura = assinatura;
    this.plantaGuiaInfo = {
      nome: this.previaAtual.nome,
      emoji: this.previaAtual.emoji,
      feitos,
      total: solidos.length,
      errados,
      fixada: this.plantaGuiaFixada,
      materiaisRestantes: materiaisDosBlocosPlanta(faltando),
    };
    this.desenharFantasmaPrevia();
    this.pushHudSnapshot(true);
    if (this.plantaGuiaFixada && feitos === solidos.length && errados === 0) {
      const nome = this.previaAtual.nome;
      const emoji = this.previaAtual.emoji;
      this.cancelarPreviaEstrutura();
      this.callbacks.onPlayerStatusMsg?.(`${emoji} ${nome} pronta! Você construiu bloco por bloco seguindo a planta. 🎉`);
      this.callbacks.onPlantaGuiaFim?.();
    }
  }

  private mostrarPreviaBlocos = (
    blocos: BlocoPlanta[],
    base: Omit<PreviaEstruturaInfo, 'largura' | 'profundidade' | 'altura'>,
  ): PreviaEstruturaInfo | null => {
    this.cancelarPreviaEstrutura();
    const solidos = blocos.filter((b) => b.bloco !== BLOCK_IDS.AIR);
    if (solidos.length === 0) return null;
    const minX = Math.min(...blocos.map((b) => b.x));
    const maxX = Math.max(...blocos.map((b) => b.x)) + 1;
    const minY = Math.min(...blocos.map((b) => b.y));
    const maxY = Math.max(...blocos.map((b) => b.y)) + 1;
    const minZ = Math.min(...blocos.map((b) => b.z));
    const maxZ = Math.max(...blocos.map((b) => b.z)) + 1;
    this.plantaGuiaFixada = false;
    this.plantaGuiaAssinatura = '';
    this.previaAtual = {
      ...base,
      largura: maxX - minX,
      profundidade: maxZ - minZ,
      altura: maxY - minY,
      blocos,
    };
    if (base.modo === 'guia') this.atualizarPlantaGuia(true);
    else this.desenharFantasmaPrevia();
    const { blocos: _omitir, ...info } = this.previaAtual;
    return info;
  };

  public cancelarPreviaEstrutura = (): void => {
    if (this.previaGrupo) {
      this.scene.remove(this.previaGrupo);
      this.previaGrupo.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        mesh.geometry?.dispose?.();
        const material = mesh.material as THREE.Material | undefined;
        material?.dispose?.();
      });
      this.previaGrupo = null;
    }
    this.previaAtual = null;
    this.montadorAlvo = null;
    this.plantaGuiaFixada = false;
    this.plantaGuiaInfo = null;
    this.plantaGuiaAssinatura = '';
  };

  public temPreviaEstrutura = (): boolean => this.previaAtual !== null;
  public construindoEstrutura = (): boolean => this.construcaoFila !== null;

  /**
   * Confirma a prévia: constrói em etapas (fatias por frame, de baixo
   * para cima) sem congelar. Quem chama já cobrou os materiais.
   * Baú com conteúdo no caminho derruba os itens no chão, sem sumir.
   */
  public confirmarPreviaEstrutura = (aoTerminar?: () => void): boolean => {
    if (!this.previaAtual || this.construcaoFila) return false;
    // Livro de Construcao/Farms: confirmar FIXA a planta fantasma
    // nitida no terreno e o JOGADOR constroi bloco por bloco
    // seguindo o fantasma (some onde colocou certo). Nada se
    // constroi sozinho e nenhum material e cobrado de uma vez:
    // cada bloco gasta o item dele ao colocar, igual Minecraft.
    if (this.previaAtual.modo === 'guia') {
      this.plantaGuiaFixada = true;
      this.atualizarPlantaGuia(true);
      this.callbacks.onPlayerStatusMsg?.(
        `${this.previaAtual.emoji} Planta de ${this.previaAtual.nome} fixada! ` +
        'Coloca bloco por bloco seguindo o fantasma nítido — ele some onde você acertar.',
      );
      return true;
    }
    const { nome, emoji, blocos, semFundacao } = this.previaAtual;
    this.cancelarPreviaEstrutura();
    // Fundação: fecha buraco embaixo do piso/cerca até 4 blocos para
    // a construção não flutuar em terreno inclinado. Telhado nao:
    // beiral pendurado nao pode ganhar pilar de pedra.
    const extras: BlocoPlanta[] = [];
    if (!semFundacao) {
    const colunas = new Set<string>();
    const yMinimo = Math.min(...blocos.map((c) => c.y));
    for (const b of blocos) {
      if (b.y > yMinimo + 1) continue;
      const chave = `${b.x},${b.z}`;
      if (colunas.has(chave)) continue;
      colunas.add(chave);
      for (let dy = 2; dy <= 5; dy++) {
        const y = b.y - dy;
        if (y <= WORLD_Y_MIN) break;
        const atual = this.getBlockAt(b.x, y, b.z);
        if (atual === BLOCK_IDS.AIR || atual === BLOCK_IDS.WATER) {
          extras.push({ x: b.x, y, z: b.z, bloco: BLOCK_IDS.PEDRA_QUEBRADA });
        } else break;
      }
    }
    }
    const ordenados = [...extras, ...blocos].sort(
      (a, b) => a.y - b.y || a.z - b.z || a.x - b.x,
    );
    this.construcaoFila = { nome, emoji, blocos: ordenados, indice: 0, aoTerminar };
    this.callbacks.onPlayerStatusMsg?.(`${emoji} Construindo ${nome}...`);
    return true;
  };

  /** Uma fatia da construção por frame (anti-congelamento). */
  private atualizarConstrucaoEstrutura() {
    const fila = this.construcaoFila;
    if (!fila) return;
    const fatia = fila.blocos.slice(fila.indice, fila.indice + 140);
    fila.indice += fatia.length;
    // Baú com itens no caminho: derruba o conteúdo antes de apagar.
    for (const b of fatia) {
      if (this.getBlockAt(b.x, b.y, b.z) === BLOCK_IDS.CHEST && b.bloco !== BLOCK_IDS.CHEST) {
        const guardados = this.bausGuardados.get(this.bauKey(b.x, b.y, b.z));
        if (guardados) {
          for (const [id, qtd] of Object.entries(guardados)) {
            if (qtd > 0) {
              this.spawnDroppedItem(Number(id), qtd, b.x + 0.5, b.y + 0.8, b.z + 0.5, 0, 2, 0, true);
            }
          }
          this.bausGuardados.delete(this.bauKey(b.x, b.y, b.z));
          this.salvarBaus();
        }
      }
      if (b.plantacao !== undefined && b.bloco === BLOCK_IDS.BROTO) {
        this.plantacoes.set(this.chavePlantacao(b.x, b.y, b.z), {
          cropBlock: b.plantacao,
          plantedAt: Date.now(),
        });
      }
    }
    this.aplicarBlocosEmLote(fatia);
    for (const b of fatia) {
      this.sendWs({ type: 'block:set', x: b.x, y: b.y, z: b.z, blockId: b.bloco });
    }
    if (fatia.length > 0) soundEngine.playPlace();
    if (fila.indice >= fila.blocos.length) {
      this.salvarPlantacoes();
      this.construcaoFila = null;
      this.callbacks.onPlayerStatusMsg?.(
        `${fila.emoji} ${fila.nome} pronta! Entra e aproveita.`,
      );
      fila.aoTerminar?.();
    }
  }

  /** Remove os mobs da noite num raio do jogador. Devolve quantos saíram. */
  public limparMobsPerto = (raio: number): number => {
    const r2 = raio * raio;
    let removidos = 0;
    for (let i = this.mobs.length - 1; i >= 0; i--) {
      const m = this.mobs[i];
      const dx = m.x - this.pos.x;
      const dz = m.z - this.pos.z;
      if (dx * dx + dz * dz <= r2) {
        this.scene.remove(m.rig.group); descartarGrupo(m.rig.group);
        this.mobs.splice(i, 1);
        removidos++;
      }
    }
    return removidos;
  };

  /**
   * Restaura as 6 casas da Vila Brasilis (paredes, piso, telhado, porta,
   * janelas, cama, fornalha, baú, churrasqueira e lampião) no lugar
   * atual de cada uma (respeita as casas que o dono já moveu).
   * Devolve quantos blocos foram recolocados.
   */
  public restaurarPracaEVila = (): number => {
    const blocos: { x: number; y: number; z: number; bloco: number }[] = [];
    for (const casa of listarCasasDaVila()) {
      blocos.push(...blocosDaCasa(casa, casa.x, casa.z));
    }
    // A muralha de proteção da vila volta junto (se alguém quebrou um pedaço).
    blocos.push(...blocosMuralhaVila());
    this.aplicarBlocosEmLote(blocos);
    // As camas 3D não são blocos: recoloca elas nas casas restauradas,
    // inclusive as que o jogador tinha quebrado.
    this.camasQuebradas.clear();
    this.salvarCamasQuebradas();
    this.posicionarCamasDasCasas();
    return blocos.length;
  };

  /** Recarrega os chunks ao redor de uma posição (a vila volta inteira). */
  public recarregarChunksAoRedor = (x: number, z: number): void => {
    this.updateChunksAround(x, z, true);
  };

  private rebuildChunkMesh(cx: number, cz: number) {
    const key = this.chunkKey(cx, cz);
    const existing = this.chunkMeshes.get(key);
    if (existing) {
      this.scene.remove(existing.group);
      disposeChunkMesh(existing);
      this.chunkMeshes.delete(key);
    }
    const data = this.ensureChunkData(cx, cz);
    const built = buildChunkMesh(cx, cz, data, this.getBlockAtParaMalha, this.materials, this.nivelFluidoParaMalha);
    this.scene.add(built.group);
    this.chunkMeshes.set(key, built);
  }

  /** Velocidade atual (veiculo ativo ou a pe), blocos/s. */
  private velocidadeAtual(): number {
    if (this.activeVehicleId) {
      const v = this.vehicles.get(this.activeVehicleId);
      if (v) return Math.abs(v.speed);
    }
    return Math.hypot(this.vel.x, this.vel.z);
  }

  /**
   * Raio de chunks efetivo: dirigindo/pilotando rapido o mundo novo
   * chega sem parar na frente (aviao a 68 blocos/s cruza um chunk a
   * cada 0,23 s) e a fila de geracao/malha comia o frame — era a
   * queda de FPS nos veiculos. Em velocidade o raio alivia 1-2
   * aneis (menos chunk pra gerar e desenhar, neblina de velocidade
   * esconde a borda) e volta sozinho ao desacelerar/sair. A escolha
   * do jogador nas Configuracoes nao muda.
   */
  private raioEfetivoChunks(): number {
    const vel = this.velocidadeAtual();
    if (vel > 45) return Math.max(3, this.chunkRadius - 2);
    if (vel > 24) return Math.max(3, this.chunkRadius - 1);
    return this.chunkRadius;
  }

  // --- LOD 3 niveis (pedido do Gilberto 17/12) ---
  // Perto normal, meio low poly, longe imagem 2D. Distancias em
  // aneis de chunk adaptadas ao raio escolhido/aparelho: quem
  // escolheu distancia curta ve tudo normal; padrao do Moto G9
  // (raio 4): perto anel<=2, meio 3-4, longe 5-7 em imagem 2D.
  private anelPertoLod(): number {
    // Aparelho sofrendo (qualidade automatica aliviada/modo
    // otimizacao/sem GPU): o anel normal encolhe pra 3x3 e o meio
    // low poly comeca mais cedo — distancia adapta ao aparelho.
    // Histerese evita ficar remontando quando o nivel oscila.
    if (this.isSoftwareGl || this.modoOtimizacao || this.autoNivel >= 1 || this.nivelAparelho === 'fraco') return 1; // fraco: 3x3 normal, resto low poly
    return Math.max(2, Math.min(3, this.chunkRadius - 2));
  }
  private aneisLongeLod(): number {
    if (this.dimension !== 'overworld' || this.servidor) return 0;
    if (this.isSoftwareGl || this.modoOtimizacao || this.autoNivel >= 2 || this.nivelAparelho === 'fraco') return 2;
    return this.configRender.graficos === 'alto' ? 4 : 3;
  }
  private lodDesejado(anel: number, atual: number, novo = false): number {
    // Debaixo da terra / outra dimensao: tudo normal (low poly e
    // so a casca da superficie; na caverna abriria buraco).
    if (this.dimension !== 'overworld' || this.servidor || this.pos.y < 14) return 0;
    const perto = this.anelPertoLod();
    if (anel <= perto) return 0;
    // lod-mundo 19/12: o anel de FORA (perto+2 em diante; no Moto
    // G9, anel 3 = 48+ blocos, dentro da nevoa) usa low poly 4x4
    // (nivel 2): um quarto dos triangulos do 2x2, mesma silhueta.
    // Chunk NOVO ja nasce no nivel do anel dele (montar normal pra
    // rebaixar depois era o gargalo). Malha que ja existe tem
    // histerese de 1 anel em cada troca: so rebaixa um anel alem do
    // ponto, so sobe de volta ao aproximar — ir e voltar na borda
    // nao fica remontando nem piscando (a malha velha fica na tela
    // ate a nova ficar pronta, e rebaixar nao fura a fila da frente).
    if (novo) return anel >= perto + 2 ? 2 : 1;
    if (atual === 2) return anel <= perto + 1 ? 1 : 2;
    if (atual === 1) return anel >= perto + 3 ? 2 : 1;
    return anel >= perto + 2 ? 1 : 0;
  }
  /** Topo da coluna sem gerar chunk (saia do low poly na borda). */
  private alturaTopoSemGerar = (wx: number, wz: number): number => {
    const cx = Math.floor(wx / CHUNK_SIZE);
    const cz = Math.floor(wz / CHUNK_SIZE);
    const data = this.chunkData.get(this.chunkKey(cx, cz));
    if (!data) return getTerrainHeight(wx, wz);
    const lx = wx - cx * CHUNK_SIZE;
    const lz = wz - cz * CHUNK_SIZE;
    for (let wy = WORLD_HEIGHT - 1; wy >= WORLD_Y_MIN; wy--) {
      if (data[((wy - WORLD_Y_MIN) * CHUNK_SIZE + lz) * CHUNK_SIZE + lx] !== BLOCK_IDS.AIR) return wy;
    }
    return WORLD_Y_MIN;
  };
  /** Contagem por nivel (prova/teste e diagnostico). */
  public lodStats = (): { perto: number; meioLowPoly: number; foraLowPoly4: number; longe2d: number; raio: number; anelPerto: number; aneisLonge: number; filaChunks: number; filaRemesh: number } => {
    let perto = 0; let meio = 0; let fora = 0;
    for (const cm of this.chunkMeshes.values()) {
      if ((cm.lod ?? 0) === 2) fora++;
      else if ((cm.lod ?? 0) === 1) meio++;
      else perto++;
    }
    return {
      perto, meioLowPoly: meio, foraLowPoly4: fora, longe2d: this.impostoresLonge.size,
      raio: this.chunkRadius, anelPerto: this.anelPertoLod(), aneisLonge: this.aneisLongeLod(), filaChunks: this.chunkQueue.length, filaRemesh: this.remeshQueue.size,
    };
  };
  /**
   * Imagens 2D de longe: anel alem do raio de chunks de verdade
   * (vista estendida barata) + placeholder dos chunks do meio que
   * ainda estao montando (chunk aparece na frente igual Minecraft,
   * sem buraco). Sai quando a malha de verdade entra.
   */
  private atualizarImpostoresLonge(cx: number, cz: number, raio: number) {
    const aneis = this.aneisLongeLod();
    const desejados = new Set<string>();
    if (aneis > 0) {
      // Impostor cobre 2x2 chunks: so entra quando os 4 chunks
      // estao alem do raio de verdade (sem sobrepor malha real) e
      // dentro do anel longe. ~20 imagens, nao 140.
      const raioTotal = raio + aneis;
      const scx = Math.floor(cx / 2);
      const scz = Math.floor(cz / 2);
      const alcance = Math.ceil(raioTotal / 2) + 1;
      for (let dsx = -alcance; dsx <= alcance; dsx++) {
        for (let dsz = -alcance; dsz <= alcance; dsz++) {
          const bx = (scx + dsx) * 2;
          const bz = (scz + dsz) * 2;
          let minAnel = 99; let maxAnel = 0;
          for (const [ox, oz] of [[0, 0], [1, 0], [0, 1], [1, 1]] as const) {
            const anel = Math.max(Math.abs(bx + ox - cx), Math.abs(bz + oz - cz));
            minAnel = Math.min(minAnel, anel);
            maxAnel = Math.max(maxAnel, anel);
          }
          const temMalhaReal = [[0, 0], [1, 0], [0, 1], [1, 1]].some(
            ([ox, oz]) => this.chunkMeshes.has(this.chunkKey(bx + ox, bz + oz)));
          if (minAnel > raio && maxAnel <= raioTotal + 1 && !temMalhaReal) {
            desejados.add(this.chunkKey(bx, bz));
          }
        }
      }
    }
    for (const [key, imp] of this.impostoresLonge.entries()) {
      if (!desejados.has(key)) {
        this.scene.remove(imp.group);
        disposeImpostorLonge(imp);
        this.impostoresLonge.delete(key);
      }
    }
    this.filaImpostores = [];
    for (const key of desejados) {
      if (!this.impostoresLonge.has(key)) {
        const [ix, iz] = key.split(',').map(Number);
        this.filaImpostores.push({ cx: ix, cz: iz });
      }
    }
    // Perto primeiro: a imagem que tapa buraco entra antes da borda.
    this.filaImpostores.sort((a, b) =>
      Math.max(Math.abs(a.cx - cx), Math.abs(a.cz - cz)) -
      Math.max(Math.abs(b.cx - cx), Math.abs(b.cz - cz)));
  }
  /** Cria ate N imagens 2D da fila (fatiado, sem engasgo). */
  private processarLodLonge(maximo = 2) {
    let feitos = 0;
    while (feitos < maximo && this.filaImpostores.length > 0) {
      const item = this.filaImpostores.shift()!;
      const key = this.chunkKey(item.cx, item.cz);
      if (this.impostoresLonge.has(key)) continue;
      const imp = buildImpostorLonge(item.cx, item.cz);
      this.scene.add(imp.group);
      this.impostoresLonge.set(key, imp);
      feitos++;
    }
    // A imagem 2D acompanha a luz do dia/noite (material basico
    // nao recebe luz; o tom segue a luz ambiente da cena).
    if (this.frameContador % 30 === 0 && this.impostoresLonge.size > 0) {
      const tom = Math.max(0.22, Math.min(1, this.hemiLight.intensity));
      for (const imp of this.impostoresLonge.values()) {
        for (const m of imp.materiais) m.color.setScalar(tom);
      }
    }
  }

  private updateChunksAround(wx: number, wz: number, forceSync = false) {
    const cx = Math.floor(wx / CHUNK_SIZE);
    const cz = Math.floor(wz / CHUNK_SIZE);
    const raio = this.raioEfetivoChunks();
    if (!forceSync && cx === this.lastCenterCx && cz === this.lastCenterCz && raio === this.ultimoRaioEfetivo) return;
    this.lastCenterCx = cx;
    this.lastCenterCz = cz;
    this.ultimoRaioEfetivo = raio;

    const needed = new Set<string>();
    // Preserva o trabalho em andamento dos chunks que continuam
    // necessarios: antes a fila era zerada a cada troca de chunk e
    // o chunk meio montado recomecava do zero (mais congelamento).
    const filaAnterior = new Map(this.chunkQueue.map((i) => [this.chunkKey(i.cx, i.cz), i]));
    this.chunkQueue = [];
    // Área CIRCULAR igual Minecraft: o canto do quadrado (chunk a
    // 1,4x a distância, atrás da névoa) nunca aparece — só custava
    // geração, memória e desenho. Raio 4: 81 -> 69 chunks; raio 3:
    // 49 -> 37. O terreno aparece em anel conforme anda.
    for (let dx = -raio; dx <= raio; dx++) {
      for (let dz = -raio; dz <= raio; dz++) {
        if (dx * dx + dz * dz > (raio + 0.5) * (raio + 0.5)) continue;
        const tcx = cx + dx;
        const tcz = cz + dz;
        const key = this.chunkKey(tcx, tcz);
        needed.add(key);
        if (!this.chunkMeshes.has(key)) {
          if (forceSync && Math.abs(dx) <= 1 && Math.abs(dz) <= 1) {
            // Entrar/teleportar: o 3x3 ao redor monta NA HORA (chao e
            // vizinhos sem buraco vendo atraves do mundo). E um
            // engasgo unico na troca de lugar, nao andando; o resto
            // do anel entra na fila fatiada anel por anel.
            this.ensureChunkData(tcx, tcz);
            this.rebuildChunkMesh(tcx, tcz);
          } else {
            this.chunkQueue.push(filaAnterior.get(key) ?? { cx: tcx, cz: tcz, etapa: 0, builder: null, genBuilder: null, dadosProntos: null });
          }
        }
      }
    }

    // Fila: perto primeiro, mas com bonus pra FRENTE do movimento —
    // dirigindo rapido, chunk atras/side logo sai do raio e gastar
    // o orcamento nele era trabalho jogado fora enquanto a frente
    // (o que a pessoa ve) ficava com buraco.
    // Frente = pra onde a CAMERA olha (sempre) misturada com a
    // velocidade: virar a cabeca ja prioriza o lado novo.
    let frenteX = -Math.sin(this.yaw);
    let frenteZ = -Math.cos(this.yaw);
    if (this.activeVehicleId) {
      const v = this.vehicles.get(this.activeVehicleId);
      if (v && Math.abs(v.speed) > 6) {
        const sinal = v.speed >= 0 ? 1 : -1;
        frenteX = Math.sin(v.yaw) * sinal;
        frenteZ = Math.cos(v.yaw) * sinal;
      }
    } else if (Math.hypot(this.vel.x, this.vel.z) > 6) {
      const m = Math.hypot(this.vel.x, this.vel.z);
      frenteX = frenteX * 0.4 + (this.vel.x / m) * 0.6;
      frenteZ = frenteZ * 0.4 + (this.vel.z / m) * 0.6;
    }
    // ANEL POR ANEL: o bonus de frente antigo (7) fazia chunk longe
    // na frente furar a fila dos vizinhos — buraco do lado/perto
    // vendo atraves do mundo enquanto o fundo montava. Agora o
    // anel manda; dentro do anel, frente primeiro.
    const nota = (i: ChunkFilaItem) => {
      const dx = i.cx - cx;
      const dz = i.cz - cz;
      const anel = Math.max(Math.abs(dx), Math.abs(dz));
      return anel * 100 + dx * dx + dz * dz - (dx * frenteX + dz * frenteZ) * 3;
    };
    this.chunkQueue.sort((a, b) => nota(a) - nota(b));

    // Mundo infinito leve (16/12): dado de chunk longe DESCARREGA
    // da memoria. Antes so saia 1 chunk quando passava de 520 —
    // andando milhares de blocos, centenas de chunks velhos
    // ficavam na RAM do celular (53 KB cada) e o jogo ia pesando.
    // Descarregar e seguro: o terreno regenera igual (deterministico
    // pela seed) e bloco quebrado/colocado fica nas edicoes salvas,
    // reaplicadas na volta. Fica so o anel do raio + margem (malha,
    // borda e colisao perto do jogador).
    for (const key of this.chunkData.keys()) {
      const [kx, kz] = key.split(',').map(Number);
      if (Math.max(Math.abs(kx - cx), Math.abs(kz - cz)) > raio + 3 &&
          !this.chunkMeshes.has(key)) {
        this.chunkData.delete(key);
      }
    }

    for (const [key, meshGroup] of this.chunkMeshes.entries()) {
      const [mx, mz] = key.split(',').map(Number);
      // Histerese de 1 anel: malha ja montada so sai um anel alem
      // do raio — ir e voltar nao reabre buraco nem remonta chunk.
      if (!needed.has(key) && Math.max(Math.abs(mx - cx), Math.abs(mz - cz)) > raio + 1) {
        this.scene.remove(meshGroup.group);
        disposeChunkMesh(meshGroup);
        this.chunkMeshes.delete(key);
      } else {
        // Sombra só dos chunks perto (a câmera de sombra cobre
        // ~34 blocos): chunk longe não entra no mapa de sombra,
        // sem mudar nada do visual.
        const [kx, kz] = key.split(',').map(Number);
        const perto = Math.abs(kx - cx) <= 2 && Math.abs(kz - cz) <= 2;
        for (const m of meshGroup.opaqueMeshes ?? []) {
          // Secao subterranea nunca projeta sombra (ver chunkMesher).
          // Low poly (meio) tambem nao: sombra so do anel perto.
          m.castShadow = perto && (meshGroup.lod ?? 0) === 0 && (m.userData.__y0 ?? 0) >= 0;
        }
        // LOD 3 niveis: troca de nivel quando o anel pede (a malha
        // velha fica na tela ate a nova ficar pronta, sem piscar).
        const anel = Math.max(Math.abs(mx - cx), Math.abs(mz - cz));
        const desejado = this.lodDesejado(anel, meshGroup.lod ?? 0);
        if (desejado !== (meshGroup.lod ?? 0) && !this.remeshQueue.has(key)) {
          this.remeshQueue.set(key, { cx: mx, cz: mz, etapa: 9, lodAlvo: desejado, builder: null, genBuilder: null, dadosProntos: null });
        }
      }
    }
    this.atualizarImpostoresLonge(cx, cz, raio);
  }

  /** Agenda remesh fatiado de um chunk ja visivel (fluido, vizinho). */
  private agendarRemesh(cx: number, cz: number) {
    const key = this.chunkKey(cx, cz);
    if (!this.chunkMeshes.has(key)) return;
    if (!this.remeshQueue.has(key)) {
      this.remeshQueue.set(key, { cx, cz, etapa: 9, lodAlvo: this.chunkMeshes.get(key)?.lod ?? 0, builder: null, genBuilder: null, dadosProntos: null });
    }
  }

  /**
   * Avanca um item da fila dentro do orcamento: etapas 0..4 geram
   * os dados do centro/vizinhos (uma por vez, para a leitura de
   * borda da malha nao gerar chunk vizinho no meio da montagem) e
   * a etapa 5 monta a malha camada por camada. Devolve true quando
   * o item terminou e a malha entrou na cena.
   */
  private avancarItemFila(item: ChunkFilaItem, orcamentoMs: number, ehRemesh: boolean): boolean {
    // LOD meio (low poly) so precisa dos dados do proprio chunk:
    // gerar os 8 vizinhos antes era o gargalo que atrasava o anel
    // do meio inteiro. Perto (normal) continua gerando vizinhos
    // pra borda da malha nao abrir vao.
    const anelFila = Math.max(
      Math.abs(item.cx - this.lastCenterCx), Math.abs(item.cz - this.lastCenterCz));
    const lodFila = item.lodAlvo ?? this.lodDesejado(anelFila, 0, !ehRemesh);
    const vizinhos: [number, number][] = lodFila >= 1 ? [[item.cx, item.cz]] : [
      [item.cx, item.cz], [item.cx - 1, item.cz], [item.cx + 1, item.cz],
      [item.cx, item.cz - 1], [item.cx, item.cz + 1],
      [item.cx - 1, item.cz - 1], [item.cx + 1, item.cz - 1],
      [item.cx - 1, item.cz + 1], [item.cx + 1, item.cz + 1],
    ];
    if (item.etapa < vizinhos.length) {
      const [vx, vz] = vizinhos[item.etapa];
      if (item.dadosProntos) {
        this.finalizarChunkData(vx, vz, item.dadosProntos);
        item.dadosProntos = null;
        item.etapa++;
        return false;
      }
      if (this.chunkData.has(this.chunkKey(vx, vz))) {
        item.etapa++;
        return false;
      }
      // Geracao tambem em fatias: gerar o chunk inteiro de uma vez
      // era a outra metade do congelamento andando pelo mundo.
      if (!item.genBuilder) item.genBuilder = createChunkGenBuilder(vx, vz, this.dimension);
      if (!item.genBuilder.step(Math.max(0.5, orcamentoMs))) return false;
      if (item.genBuilder.result) {
        // Finalizar (edicoes + limpeza) na proxima chamada, separado
        // da geracao, para nenhum dos dois estourar o frame.
        const pronto = item.genBuilder.result;
        item.genBuilder = null;
        item.dadosProntos = pronto;
        return false;
      }
      return false;
    }
    // LOD meio (low poly): monta na hora, e barato (so a casca da
    // superficie em celulas 2x2) e nao precisa dos vizinhos.
    const anelItem = Math.max(
      Math.abs(item.cx - this.lastCenterCx), Math.abs(item.cz - this.lastCenterCz));
    const lodItem = lodFila; void anelItem;
    if (lodItem >= 1) {
      if (!this.chunkData.has(this.chunkKey(item.cx, item.cz))) { item.etapa = 0; return false; }
      const data = this.ensureChunkData(item.cx, item.cz);
      const built = buildLowPolyChunkMesh(
        item.cx, item.cz, data, this.materials, this.alturaTopoSemGerar,
        lodItem === 2 ? 4 : 2,
      );
      const key = this.chunkKey(item.cx, item.cz);
      const existing = this.chunkMeshes.get(key);
      if (existing) {
        this.scene.remove(existing.group);
        disposeChunkMesh(existing);
      }
      this.scene.add(built.group);
      this.chunkMeshes.set(key, built);
      void ehRemesh;
      return true;
    }
    if (!item.builder) {
      if (!this.chunkData.has(this.chunkKey(item.cx, item.cz))) { item.etapa = 0; return false; }
      const data = this.ensureChunkData(item.cx, item.cz);
      item.builder = createChunkMeshBuilder(
        item.cx, item.cz, data, this.getBlockAtParaMalha, this.materials, this.nivelFluidoParaMalha,
      );
    }
    if (!item.builder.step(Math.max(0.5, orcamentoMs))) return false;
    const key = this.chunkKey(item.cx, item.cz);
    const built = item.builder.result!;
    const existing = this.chunkMeshes.get(key);
    if (existing) {
      this.scene.remove(existing.group);
      disposeChunkMesh(existing);
    }
    this.scene.add(built.group);
    this.chunkMeshes.set(key, built);
    void ehRemesh;
    return true;
  }

  private processChunkQueue(maxMs = 4) {
    const start = performance.now();
    // Remesh do que ja esta na tela primeiro (fluido/bloco editado
    // aparece logo), depois chunk novo. Tudo dentro do orcamento:
    // nenhum frame monta chunk inteiro de uma vez.
    while (performance.now() - start < maxMs) {
      const restante = maxMs - (performance.now() - start);
      // Renderizacao LOD sem buraco (18/12): REBAIXAR chunk atras
      // (normal->low poly) nao pode furar a fila do chunk novo da
      // frente — era isso que abria buraco/piscada andando: o
      // orcamento ia pra transicao de tras e a frente esperava.
      // Edicao/fluido e SUBIR de nivel (low poly->normal ao
      // aproximar) continuam prioridade; rebaixar so com fila livre.
      let remesh: ChunkFilaItem | undefined;
      for (const item of this.remeshQueue.values()) {
        const atual = this.chunkMeshes.get(this.chunkKey(item.cx, item.cz))?.lod ?? 0;
        const rebaixando = (item.lodAlvo ?? atual) > atual;
        if (!rebaixando || this.chunkQueue.length === 0) { remesh = item; break; }
      }
      if (remesh) {
        if (this.avancarItemFila(remesh, restante, true)) {
          this.remeshQueue.delete(this.chunkKey(remesh.cx, remesh.cz));
        }
        continue;
      }
      const next = this.chunkQueue[0];
      if (!next) break;
      if (this.chunkMeshes.has(this.chunkKey(next.cx, next.cz))) {
        this.chunkQueue.shift();
        continue;
      }
      if (this.avancarItemFila(next, restante, false)) this.chunkQueue.shift();
    }
  }

  /**
   * Altura da superficie para veiculo: cache por coluna e NUNCA gera
   * chunk na hora. Antes a colisao do veiculo chamava getSurfaceY
   * ~20x por frame varrendo a coluna inteira (88 alturas, com chave
   * de string por bloco) e, se o ponto caia num chunk ainda nao
   * gerado, gerava o chunk inteiro sincrono no meio do frame —
   * engasgo dirigindo/pilotando. Chunk nao gerado = altura base
   * (a fila fatiada gera ele logo em seguida).
   */
  private getSurfaceYVeiculo(x: number, z: number): number {
    const bx = Math.floor(x);
    const bz = Math.floor(z);
    const chave = `${this.dimension}:${bx},${bz}`;
    const cache = this.superficieCache.get(chave);
    if (cache !== undefined) return cache;
    let resultado = BASE_GROUND_Y + 1;
    const cx = Math.floor(bx / CHUNK_SIZE);
    const cz = Math.floor(bz / CHUNK_SIZE);
    if (this.chunkData.has(this.chunkKey(cx, cz))) {
      for (let y = WORLD_HEIGHT - 2; y >= 1; y--) {
        const b = this.getBlockAtSemGerar(bx, y, bz);
        if (b !== BLOCK_IDS.AIR && b !== BLOCK_IDS.WATER) { resultado = y + 1; break; }
      }
      if (this.superficieCache.size > 4096) this.superficieCache.clear();
      this.superficieCache.set(chave, resultado);
    }
    return resultado;
  }

  public getSurfaceY(x: number, z: number): number {
    const bx = Math.floor(x);
    const bz = Math.floor(z);
    // Sem gerar chunk sincrono (fps-caca 21/12): quem chama e prop
    // longe/navio; chunk nao gerado cai na altura do terreno.
    if (!this.chunkGeradoEm(bx, bz)) return getTerrainHeight(bx, bz) + 1;
    for (let y = WORLD_HEIGHT - 2; y >= 1; y--) {
      const b = this.getBlockAtSemGerar(bx, y, bz);
      if (b !== BLOCK_IDS.AIR && b !== BLOCK_IDS.WATER) {
        return y + 1;
      }
    }
    return BASE_GROUND_Y + 1;
  }

  /**
   * Chão logo abaixo de (x, y, z): o primeiro bloco sólido encontrado descendo a partir de y.
   * Diferente de getSurfaceY (que pega o topo da coluna inteira), isto não puxa itens
   * que caíram numa caverna ou embaixo de árvores/morros para a superfície.
   */
  private getFloorBelow(x: number, y: number, z: number): number {
    const bx = Math.floor(x);
    const bz = Math.floor(z);
    const startY = Math.min(WORLD_HEIGHT - 2, Math.floor(y));
    for (let yy = startY; yy >= WORLD_Y_MIN + 1; yy--) {
      const b = this.getBlockAt(bx, yy, bz);
      if (b !== BLOCK_IDS.AIR && b !== BLOCK_IDS.WATER) {
        return yy + 1;
      }
    }
    return BASE_GROUND_Y + 1;
  }

  /**
   * Posição livre PERTO de onde a pessoa está (raio pequeno, mesma
   * altura mais ou menos) — resgate local para destravamento.
   * NUNCA usa o topo da coluna (getSurfaceY): era isso que jogava a
   * pessoa da caverna para a superfície sem explicação. Se não achar
   * espaço livre perto, devolve null e a pessoa fica onde está.
   */
  private posicaoLivrePerto(x: number, y: number, z: number, raio = 2): { x: number; y: number; z: number } | null {
    const candidatos: { x: number; y: number; z: number; custo: number }[] = [];
    for (let dx = -raio; dx <= raio; dx++) {
      for (let dz = -raio; dz <= raio; dz++) {
        for (const dy of [0, 0.5, 1, 1.5, -0.5, -1]) {
          const cx = Math.floor(x) + dx + 0.5;
          const cz = Math.floor(z) + dz + 0.5;
          const cy = y + dy;
          if (cy <= WORLD_Y_MIN) continue;
          if (!this.collidesPlayer(cx, cy, cz)) {
            candidatos.push({ x: cx, y: cy, z: cz, custo: Math.hypot(dx, dz) + Math.abs(dy) * 1.5 });
          }
        }
      }
    }
    if (!candidatos.length) return null;
    candidatos.sort((a, b) => a.custo - b.custo);
    const c = candidatos[0];
    return { x: c.x, y: c.y, z: c.z };
  }

  /**
   * Acha água de verdade perto de (x, z) para nascer um animal aquático:
   * procura o ponto (e vizinhos até 6 blocos) cujo chão está pelo menos
   * 0,8 bloco abaixo da superfície da água. Se não achar água, devolve
   * null e o bicho nem nasce — nunca aparece peixe na terra.
   */
  private findWaterSpot(
    x: number,
    z: number,
    profundidadeMin = 1.7,
  ): { x: number; z: number; floorY: number } | null {
    const offsets: [number, number][] = [
      [0, 0], [2, 0], [-2, 0], [0, 2], [0, -2],
      [3, 3], [-3, -3], [3, -3], [-3, 3],
      [5, 0], [-5, 0], [0, 5], [0, -5], [6, 3], [-6, -3],
      [8, 0], [-8, 0], [0, 8], [0, -8], [9, 6], [-9, -6],
    ];
    for (const [ox, oz] of offsets) {
      // Sem gerar chunk: procurar água não pode congelar o frame.
      // AGUA DE VERDADE (correcao 17/12, ele viu aquatico na
      // superficie sem agua): nao basta o chao estar baixo — tem
      // que ter BLOCO DE AGUA na coluna, fundo pelo menos
      // profundidadeMin abaixo da superficie e nada solido
      // (areia/gelo/planta) ocupando a coluna de nado. Beira rasa
      // de praia, gelo do Polo Norte e depressao seca nao valem.
      let floorY = BASE_GROUND_Y + 1;
      for (let yy = WORLD_HEIGHT - 2; yy >= 1; yy--) {
        const b = this.getBlockAtSemGerar(x + ox, yy, z + oz);
        if (b !== BLOCK_IDS.AIR && b !== BLOCK_IDS.WATER) { floorY = yy + 1; break; }
      }
      if (floorY > WATER_LEVEL - profundidadeMin) continue;
      let temAgua = false;
      let colunaLivre = true;
      for (let yy = Math.floor(floorY); yy <= WATER_LEVEL; yy++) {
        const b = this.getBlockAtSemGerar(x + ox, yy, z + oz);
        if (b === BLOCK_IDS.WATER) temAgua = true;
        else if (b !== BLOCK_IDS.AIR) { colunaLivre = false; break; }
      }
      if (temAgua && colunaLivre) return { x: x + ox, z: z + oz, floorY };
    }
    return null;
  }

  /** Tem agua de verdade pra nadar neste ponto (bloco de agua na
   *  altura de nado e fundo baixo o bastante)? */
  private aguaParaNadar(x: number, z: number): boolean {
    const b = this.getBlockAtSemGerar(x, WATER_LEVEL - 1, z);
    if (b !== BLOCK_IDS.WATER) return false;
    for (let yy = WATER_LEVEL - 1; yy >= WATER_LEVEL - 3; yy--) {
      const bb = this.getBlockAtSemGerar(x, yy, z);
      if (bb !== BLOCK_IDS.WATER && bb !== BLOCK_IDS.AIR) return yy + 1 <= WATER_LEVEL - 1.2;
    }
    return true;
  }

  private findSpawnGroundY(x: number, z: number): number {
    const bx = Math.floor(x);
    const bz = Math.floor(z);
    const base = Math.max(WATER_LEVEL, getTerrainHeight(bx, bz));
    // Sem gerar chunk: achar chao de bicho/NPC longe gerava o chunk
    // inteiro sincrono no meio do frame (fps-caca 21/12). Chunk nao
    // gerado = altura do terreno; quando o jogador chega perto o
    // chunk ja existe e o chao sai exato.
    for (let y = base; y <= WORLD_HEIGHT - 3; y++) {
      if (this.isSolidAtSemGerar(bx, y, bz) && !this.isSolidAtSemGerar(bx, y + 1, bz) && !this.isSolidAtSemGerar(bx, y + 2, bz)) {
        return y + 1;
      }
    }
    return base + 1;
  }


  /**
   * Chão de verdade para animal nascer: perto da altura do terreno,
   * nunca copa de árvore, tronco, telhado, cerca ou dentro de casa.
   * (O findSpawnGroundY varria para cima e botava vaca/ovelha da farm
   * em cima da árvore, y 25-34 com o chão em y 19 — ninguém via.)
   * Devolve o y dos pés, ou null se ali é água/lava/sem chão seco.
   */
  private chaoAnimalEm(x: number, z: number, semGerar = true): number | null {
    const bx = Math.floor(x);
    const bz = Math.floor(z);
    const ler = semGerar ? this.getBlockAtSemGerar : this.getBlockAt;
    const h = getTerrainHeight(bx, bz);
    const topo = Math.min(WORLD_HEIGHT - 3, Math.max(h, WATER_LEVEL) + 3);
    const fundo = Math.max(WATER_LEVEL + 1, h - 5);
    const naoEhChao = (b: number) =>
      b === BLOCK_IDS.LEAVES_GREEN || b === BLOCK_IDS.LEAVES_IPE_YELLOW ||
      b === BLOCK_IDS.LEAVES_IPE_PURPLE || b === BLOCK_IDS.LOG_PAU_BRASIL ||
      b === BLOCK_IDS.LOG_PALM || b === BLOCK_IDS.CERCA || b === BLOCK_IDS.PORTAO ||
      b === BLOCK_IDS.PORTAO_ABERTO || b === BLOCK_IDS.LAVA || b === BLOCK_IDS.WATER ||
      b === BLOCK_IDS.BED || b === BLOCK_IDS.BED_CABECEIRA || b === BLOCK_IDS.CHEST ||
      b === BLOCK_IDS.FURNACE || b === BLOCK_IDS.GRILL || b === BLOCK_IDS.LANTERN;
    for (let y = topo; y >= fundo; y--) {
      const b = ler(bx, y, bz);
      if (!BLOCK_DEFS[b]?.solid || naoEhChao(b)) continue;
      const acima1 = ler(bx, y + 1, bz);
      const acima2 = ler(bx, y + 2, bz);
      if (BLOCK_DEFS[acima1]?.solid || BLOCK_DEFS[acima2]?.solid) continue;
      if (acima1 === BLOCK_IDS.WATER || acima1 === BLOCK_IDS.LAVA) continue;
      // Teto logo acima (dentro de casa/caverna): não nasce escondido.
      let temTeto = false;
      for (let ty = y + 3; ty <= y + 6; ty++) {
        const tb = ler(bx, ty, bz);
        if (BLOCK_DEFS[tb]?.solid && !naoEhChao(tb)) { temTeto = true; break; }
      }
      if (temTeto) continue;
      return y + 1;
    }
    return null;
  }

  /** Chão de animal no ponto ou pertinho dele (espiral até 6 blocos). */
  private chaoAnimalPerto(x: number, z: number): { x: number; z: number; y: number } | null {
    const direto = this.chaoAnimalEm(x, z);
    if (direto !== null) return { x, z, y: direto };
    for (const r of [2, 3, 4, 6]) {
      for (const [ox, oz] of [[r, 0], [-r, 0], [0, r], [0, -r], [r, r], [-r, -r], [r, -r], [-r, r]] as const) {
        const y = this.chaoAnimalEm(x + ox, z + oz);
        if (y !== null) return { x: x + ox, z: z + oz, y };
      }
    }
    return null;
  }

  /**
   * Animais pelo mundo todo (pedido do Gilberto: "cadê os animais no
   * mundo todo? não tô vendo nenhum"). Antes eram só 64 animais fixos
   * em bolsões (vila, farm, Amazônia...): andando para longe deles, o
   * mundo ficava vazio. Agora, igual mob passivo do Minecraft, um
   * grupo ambiente nasce ao redor do jogador (14-34 m, no bioma
   * certo, em chão de verdade) e some quando fica a mais de 76 m,
   * para não pesar no Moto G9. Aquáticos idem, só dentro da água.
   */
  private atualizarAnimaisAmbiente(_dt: number) {
    // Tempo real, nao tempo de jogo: com lag o dt e cortado e o
    // nascimento demorava demais justamente no celular fraco.
    const agora = performance.now();
    if (agora < this.ambienteProximoEm) return;
    this.ambienteProximoEm = agora + 1200;
    // Limpeza: ambiente longe demais, abatido ou em outra dimensão sai.
    for (let i = this.animals.length - 1; i >= 0; i--) {
      const an = this.animals[i];
      if (!an.ambiente) continue;
      const longe = Math.hypot(this.pos.x - an.x, this.pos.z - an.z) > 76;
      if (longe || this.dimension !== 'overworld' || (an.morto && an.respawnTimer > 1e8)) {
        if (this.montadoEm === an) continue;
        this.scene.remove(an.rig.group); descartarGrupo(an.rig.group);
        this.animals.splice(i, 1);
      }
    }
    for (let i = this.aquatics.length - 1; i >= 0; i--) {
      const aq = this.aquatics[i];
      if (!aq.ambiente) continue;
      if (Math.hypot(this.pos.x - aq.x, this.pos.z - aq.z) > 76 || this.dimension !== 'overworld') {
        this.scene.remove(aq.rig.group); descartarGrupo(aq.rig.group);
        this.aquatics.splice(i, 1);
      }
    }
    // Capivara ambiente longe sai (igual animal ambiente).
    for (let i = this.capybaras.length - 1; i >= 0; i--) {
      const cap = this.capybaras[i];
      if (!cap.ambiente) continue;
      if (Math.hypot(this.pos.x - cap.x, this.pos.z - cap.z) > 76 || this.dimension !== 'overworld') {
        this.scene.remove(cap.rig.group); descartarGrupo(cap.rig.group);
        this.capybaras.splice(i, 1);
      }
    }
    if (this.dimension !== 'overworld' || this.morto) return;
    // Dentro de caverna não nasce animal da superfície.
    if (this.pos.y < getTerrainHeight(this.pos.x, this.pos.z) - 4) return;

    const perto40 = this.animals.filter(
      (a) => !a.morto && Math.hypot(this.pos.x - a.x, this.pos.z - a.z) < 40,
    ).length;
    const teto = this.modoOtimizacao || this.autoNivel >= 2 ? 9 : 13;
    const alvo = Math.max(4, Math.min(teto, teto - Math.floor(perto40 / 3)));
    const vivosAmbiente = this.animals.filter((a) => a.ambiente && !a.morto).length;
    let nascer = Math.min(1, alvo - vivosAmbiente); // 1 rig por tick: montar 4 num frame dava pico de lag
    for (let tentativa = 0; tentativa < 14 && nascer > 0; tentativa++) {
      const ang = Math.random() * Math.PI * 2;
      const dist = 12 + Math.random() * 19;
      const x = this.pos.x + Math.cos(ang) * dist;
      const z = this.pos.z + Math.sin(ang) * dist;
      // Dentro do cercado da farm quem mora são os animais fixos.
      if (x >= -41 && x <= -27 && z >= 23 && z <= 39) continue;
      const y = this.chaoAnimalEm(x, z, true);
      if (y === null) continue;
      const bioma = getBiomeAt(x, z);
      const tipos: Record<string, AnimalKind[]> = {
        vila: ['galinha', 'porco', 'ovelha', 'cachorro', 'gato', 'vaca'],
        praia: ['galinha', 'pato', 'cachorro', 'porco'],
        amazonia: ['macaco', 'onca', 'arara', 'tucano', 'veado', 'anta', 'tamandua', 'galinha'],
        'mata-atlantica': ['macaco', 'arara', 'tucano', 'veado', 'galinha', 'pato'],
        pampa: ['veado', 'loboGuara', 'cavalo', 'vaca', 'ovelha', 'cabra', 'leao', 'elefante', 'girafa', 'zebra', 'zebra', 'lobo', 'raposa'],
        cerrado: ['loboGuara', 'tamandua', 'veado', 'cavalo', 'vaca', 'ovelha', 'cabra', 'leao', 'girafa', 'zebra', 'elefante', 'raposa'],
        serra: ['cabra', 'ovelha', 'burro', 'cavalo', 'urso', 'lobo', 'raposa'],
        sertao: ['cabra', 'cabra', 'burro', 'galinha'],
        caatinga: ['cabra', 'cabra', 'burro', 'galinha'],
        deserto: ['cabra', 'burro'],
        pantanal: ['anta', 'arara', 'tucano', 'veado', 'onca', 'pato', 'cavalo', 'hipopotamo', 'crocodilo'],
        vulcao: ['cabra', 'burro'],
        'polo-norte': ['ursoPolar', 'pinguim', 'pinguim', 'foca', 'morsa', 'raposaArtico', 'corujaNeve', 'rena', 'rena'],
        'pantanal-brasileiro': ['onca', 'jacarePantanal', 'jacarePantanal', 'arara', 'anta', 'pato', 'veado', 'tucano', 'guardaChuvaBrejo'],
      };
      const lista = tipos[bioma] ?? tipos.cerrado;
      const kind = lista[Math.floor(Math.random() * lista.length)];
      const corLa = kind === 'ovelha' ? sortearCorLaOvelha() : null;
      const rig = createAnimalModel(
        kind,
        corLa ? { woolColor: corLa.hex, woolRare: corLa.nome === 'dourada rara' } : undefined,
      );
      rig.group.position.set(x, y, z);
      this.scene.add(rig.group);
      this.ambienteSeq += 1;
      this.animals.push({
        id: `amb-${this.ambienteSeq}`,
        kind,
        rig,
        x, y, z,
        homeX: x, homeY: y, homeZ: z,
        yaw: Math.random() * Math.PI * 2,
        angle: Math.random() * Math.PI * 2,
        dir: 1,
        hp: ANIMAL_HP[kind],
        corLaNome: corLa ? corLa.nome : null,
        morto: false,
        respawnTimer: 0,
        fleeTimer: 0,
        fleeX: 0,
        fleeZ: 0,
        eggTimer: 45 + Math.random() * 75,
        hitFlashUntil: 0,
        domado: false,
        sentado: false,
        selado: false,
        comColeira: false,
        bauCostas: false,
        domaPontos: 0,
        ataqueCd: 0,
        selaMesh: null,
        coleiraMesh: null,
        ambiente: true,
        estado: 'passeio',
        estadoTimer: Math.random() * 4,
        alturaExtra: 0,
      });
      nascer -= 1;
    }

    // Capivara ambiente (24/12): nasce perto do jogador em bioma de
    // grama/agua (vila, praia, mata, pantanal, pampa, cerrado), em
    // grupinho, teto baixo pra nao pesar no G9. Pacifica, passeia
    // perto de casa igual as fixas.
    {
      const biomaJog = getBiomeAt(this.pos.x, this.pos.z);
      const biomaCapivara = ['vila','praia','amazonia','mata-atlantica','pantanal','pantanal-brasileiro','pampa','cerrado','manguezal','selva-bambu'].includes(biomaJog);
      const capAmbiente = this.capybaras.filter((c) => c.ambiente && c.mortoTimer <= 0).length;
      const capPerto = this.capybaras.filter((c) => c.mortoTimer <= 0 && Math.hypot(this.pos.x - c.x, this.pos.z - c.z) < 40).length;
      if (biomaCapivara && capAmbiente < 4 && capPerto < 6 && Math.random() < 0.55) {
        for (let tentativa = 0; tentativa < 8; tentativa++) {
          const ang = Math.random() * Math.PI * 2;
          const dist = 13 + Math.random() * 16;
          const x = this.pos.x + Math.cos(ang) * dist;
          const z = this.pos.z + Math.sin(ang) * dist;
          if (x >= -41 && x <= -27 && z >= 23 && z <= 39) continue;
          const y = this.chaoAnimalEm(x, z, true);
          if (y === null) continue;
          // Prefere margem: agua a ate 7 blocos OU grama do bioma.
          let pertoAgua = false;
          for (let dx = -7; dx <= 7 && !pertoAgua; dx += 2) {
            for (let dz = -7; dz <= 7 && !pertoAgua; dz += 2) {
              if (this.getBlockAt(x + dx, y - 1, z + dz) === BLOCK_IDS.WATER
                || this.getBlockAt(x + dx, y, z + dz) === BLOCK_IDS.WATER) pertoAgua = true;
            }
          }
          if (!pertoAgua && Math.random() < 0.6) continue;
          const rig = createCapybaraModel();
          rig.group.position.set(x, y, z);
          this.scene.add(rig.group);
          this.capybaras.push({
            rig, x, y, z, homeX: x, homeY: y, homeZ: z,
            yaw: Math.random() * Math.PI * 2, angle: Math.random() * Math.PI * 2,
            dir: 1, susto: 0, mortoTimer: 0, ambiente: true,
          });
          break;
        }
      }
    }

    // Aquáticos ambiente: só se tiver água de verdade por perto.
    const aqAlvo = this.modoOtimizacao || this.autoNivel >= 2 ? 6 : 10;
    const aqVivos = this.aquatics.filter((a) => a.ambiente).length;
    let aqNascer = Math.min(1, aqAlvo - aqVivos);
    for (let tentativa = 0; tentativa < 8 && aqNascer > 0; tentativa++) {
      const ang = Math.random() * Math.PI * 2;
      const dist = 14 + Math.random() * 22;
      const x = this.pos.x + Math.cos(ang) * dist;
      const z = this.pos.z + Math.sin(ang) * dist;
      const spot = this.findWaterSpot(x, z);
      if (!spot) continue;
      const bioma = getBiomeAt(spot.x, spot.z);
      // Polo Norte e mar congelado: aquatico ambiente nao nasce
      // debaixo do gelo (quem mora la e foca/pinguim/urso-polar).
      if (bioma === 'polo-norte') continue;
      const rio = bioma === 'amazonia' || bioma === 'pantanal' || bioma === 'mata-atlantica' || bioma === 'manguezal' || bioma === 'selva-bambu';
      // Oceano vivo real: tubarao, BALEIA (rarinha), golfinho,
      // tartaruga, polvo, arraia, cavalo-marinho, lula e cardume.
      const lista: AquaticKind[] = bioma === 'pantanal-brasileiro'
        ? ['boto', 'boto', 'piranha', 'dourado', 'tucunare', 'tartaruga', 'camarao']
        : rio
        ? ['piranha', 'dourado', 'tucunare', 'peixeBoi', 'camarao', 'tartaruga']
        : ['peixe', 'peixe', 'peixe', 'tartaruga', 'golfinho', 'golfinho', 'arraia', 'polvo', 'caranguejo', 'cavaloMarinho', 'lula', 'tubarao', 'tubarao', 'baleia'];
      const kind = lista[Math.floor(Math.random() * lista.length)];
      const behavior = AQUATIC_BEHAVIOR[kind];
      // Mar vivo: peixe nasce em CARDUME colorido (5 juntos, mesma
      // casa, fases vizinhas) — um spawn ambiente vira o cardume.
      const cardume = kind === 'peixe' || kind === 'piranha' ? 5 : 1;
      for (let ci = 0; ci < cardume; ci++) {
      const rig = createAquaticModel(kind, ci + Math.floor(Math.random() * 4));
      const homeY = behavior.floorWalker
        ? spot.floorY + 0.3
        : Math.max(spot.floorY + 0.5, Math.min(WATER_LEVEL - behavior.depth, WATER_LEVEL - 0.6));
      const y = Math.max(spot.floorY + 0.4, Math.min(homeY, WATER_LEVEL - 0.6));
      rig.group.position.set(spot.x, y, spot.z);
      this.scene.add(rig.group);
      this.aquatics.push({
        kind,
        rig,
        x: spot.x, y, z: spot.z,
        homeX: spot.x, homeY: y, homeZ: spot.z,
        floorY: spot.floorY,
        yaw: Math.random() * Math.PI * 2,
        angle: Math.random() * Math.PI * 2,
        dir: 1,
        phase: Math.random() * 6 + ci * 0.35,
        ambiente: true,
        mordidaCd: 0,
        susto: 0,
      });
      }
      aqNascer -= 1;
    }
  }

  private getWalkableGroundY(x: number, z: number, refY: number): number {
    const bx = Math.floor(x);
    const bz = Math.floor(z);
    const startY = Math.min(WORLD_HEIGHT - 3, Math.floor(refY + 0.95));
    for (let y = startY; y >= WORLD_Y_MIN + 1; y--) {
      if (this.isSolidAt(bx, y, bz) && !this.isSolidAt(bx, y + 1, bz) && !this.isSolidAt(bx, y + 2, bz)) {
        return y + 1;
      }
    }
    return this.findSpawnGroundY(x, z);
  }

  /** Cerca/portão barra o animal? Testa o centro e um ponto na frente
   * do corpo, do tamanho do raio dele — animal grande (vaca, cavalo)
   * não atravessa a cerca da farm nem fica preso no portão. */
  private animalBarradoPorCerca(
    nx: number,
    nz: number,
    y: number,
    dirX: number,
    dirZ: number,
    raio: number,
  ): boolean {
    for (const [px, pz] of [
      [nx, nz],
      [nx + dirX * raio, nz + dirZ * raio],
    ] as [number, number][]) {
      const bloco = this.getBlockAt(px, y + 0.5, pz);
      if (
        bloco === BLOCK_IDS.CERCA ||
        bloco === BLOCK_IDS.PORTAO ||
        bloco === BLOCK_IDS.PORTAO_ABERTO
      ) {
        return true;
      }
    }
    return false;
  }

  /**
   * Chão de verdade perto de refY, SEM o chão de reserva do
   * getWalkableGroundY. Era esse reserva (base = nível do mar) que
   * fazia o animal pisar num "chão invisível" na altura da água e
   * andar sobre ela — e atravessar parede quando não achava chão.
   * Sem chão sólido com 2 blocos livres perto, devolve null: o
   * animal simplesmente não vai para lá.
   */
  private getWalkableGroundYStrict(x: number, z: number, refY: number): number | null {
    const bx = Math.floor(x);
    const bz = Math.floor(z);
    const startY = Math.min(WORLD_HEIGHT - 3, Math.floor(refY + 0.95));
    const endY = Math.max(1, Math.floor(refY - 2.6));
    for (let y = startY; y >= endY; y--) {
      // Sem gerar chunk: passo de bicho/NPC/mob em chunk não gerado
      // gerava o chunk inteiro síncrono no frame (pico de lag).
      if (this.isSolidAtSemGerar(bx, y, bz) && !this.isSolidAtSemGerar(bx, y + 1, bz) && !this.isSolidAtSemGerar(bx, y + 2, bz)) {
        return y + 1;
      }
    }
    return null;
  }

  /** Tem água nos pés/corpo neste ponto, com os pés na altura feetY? */
  private aguaNosPes(x: number, feetY: number, z: number): boolean {
    return (
      this.getBlockAtSemGerar(x, feetY + 0.35, z) === BLOCK_IDS.WATER ||
      this.getBlockAtSemGerar(x, feetY + 0.95, z) === BLOCK_IDS.WATER
    );
  }

  /**
   * Superficie REAL da agua nesta coluna perto de refY (topo visual do
   * bloco de agua mais alto, contando o nivel do fluido escorrendo),
   * ou null se nao tem agua. Antes o passo do mob usava altura fixa
   * do nivel do mar (WATER_LEVEL+0,45/+0,2): em rio/lagoa/piscina em
   * outra altura o mob ficava flutuando acima da agua ou afundado, e
   * parado sobre a agua ele nunca caia (sem gravidade).
   */
  private superficieAguaEm(x: number, z: number, refY: number): number | null {
    const bx = Math.floor(x);
    const bz = Math.floor(z);
    const topo = Math.floor(refY) + 3;
    for (let y = topo; y >= Math.floor(refY) - 10; y--) {
      const b = this.getBlockAtSemGerar(bx, y, bz);
      if (b === BLOCK_IDS.WATER) {
        if (this.getBlockAtSemGerar(bx, y + 1, bz) === BLOCK_IDS.WATER) continue;
        const cel = this.fluidCells.get(`${bx},${y},${bz}`);
        const nivel = cel && cel.id === BLOCK_IDS.WATER ? cel.nivel : 0;
        return y + (nivel >= 8 ? 1 : 0.86 - Math.min(7, Math.max(0, nivel)) * 0.107);
      }
      // Bloco solido acima da agua (ponte/telhado): nao e superficie
      // livre pra boiar; continua procurando so se estiver abaixo
      // dos pes (mob dentro da agua sob a ponte).
      if (y > Math.floor(refY) && BLOCK_DEFS[b]?.solid) return null;
    }
    return null;
  }

  /** Correnteza da agua escorrendo neste ponto (empurra o mob). */
  private correntezaAgua(x: number, y: number, z: number): { vx: number; vz: number } {
    const bx = Math.floor(x);
    const bz = Math.floor(z);
    const by = Math.floor(y + 0.4);
    const cel = this.fluidCells.get(`${bx},${by},${bz}`);
    if (!cel || cel.id !== BLOCK_IDS.WATER) return { vx: 0, vz: 0 };
    if (cel.caindo) return { vx: 0, vz: 0 };
    let vx = 0;
    let vz = 0;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const viz = this.fluidCells.get(`${bx + dx},${by},${bz + dz}`);
      const blocoViz = this.getBlockAtSemGerar(bx + dx, by, bz + dz);
      const abaixoViz = this.getBlockAtSemGerar(bx + dx, by - 1, bz + dz);
      if (blocoViz === BLOCK_IDS.WATER) {
        // Agua corre da fonte (nivel baixo) pro nivel alto.
        const nivelViz = viz && viz.id === BLOCK_IDS.WATER ? viz.nivel : 0;
        const forca = Math.max(0, nivelViz - cel.nivel) * 0.45;
        vx += dx * forca;
        vz += dz * forca;
      } else if (!BLOCK_DEFS[blocoViz]?.solid && !BLOCK_DEFS[abaixoViz]?.solid && abaixoViz !== BLOCK_IDS.WATER) {
        // Beirada com queda: a correnteza puxa pra borda.
        vx += dx * 0.9;
        vz += dz * 0.9;
      }
    }
    const m = Math.hypot(vx, vz);
    if (m > 1.6) { vx = (vx / m) * 1.6; vz = (vz / m) * 1.6; }
    return { vx, vz };
  }

  /**
   * Fisica na agua de UMA entidade (animal, capivara, jacare, NPC,
   * guardiao, mob da noite): gravidade ate cair na agua, empuxo com
   * mola ate a altura de nado (pes submersao abaixo da superficie,
   * corpo dentro da agua e cabeca fora), balanco das ondinhas e
   * correnteza empurrando. Devolve true se esta na agua.
   */
  private aplicarFisicaAguaEntidade(
    ent: { x: number; y: number; z: number },
    dt: number,
    elapsed: number,
    submersao: number,
    fase: number,
  ): boolean {
    const superficie = this.superficieAguaEm(ent.x, ent.z, ent.y);
    if (superficie === null) {
      this.aguaVyPorEntidade.delete(ent);
      return false;
    }
    let vy = this.aguaVyPorEntidade.get(ent) ?? 0;
    const passo = Math.min(dt, 0.1);
    if (ent.y > superficie + 0.35) {
      // Acima da agua (caiu de margem/ponte/knockback): gravidade de
      // verdade ate mergulhar — nada de ficar flutuando sobre ela.
      // So cai se nao tem chao solido entre ele e a agua.
      const chao = this.getWalkableGroundYStrict(ent.x, ent.z, ent.y);
      if (chao !== null && chao > superficie + 0.1 && ent.y <= chao + 0.05) {
        this.aguaVyPorEntidade.delete(ent);
        return false;
      }
      vy = Math.max(-9, vy - 20 * passo);
      ent.y += vy * passo;
      if (ent.y <= superficie - submersao + 0.25) {
        // Mergulhou: a agua freia a queda (resistencia) e o empuxo
        // assume no proximo passo.
        vy *= 0.25;
        ent.y = Math.max(ent.y, superficie - submersao - 0.35);
      }
      this.aguaVyPorEntidade.set(ent, vy);
      return ent.y <= superficie + 0.35;
    }
    // Dentro da agua: mola do empuxo ate a altura de nado + balanco.
    const alvoY = superficie - submersao + Math.sin(elapsed * 2.1 + fase) * 0.055;
    vy += ((alvoY - ent.y) * 16 - vy * 7) * passo;
    vy = Math.max(-3.2, Math.min(3.2, vy));
    ent.y += vy * passo;
    // Nunca afunda sem parar nem sobe pra cima da superficie.
    ent.y = Math.max(superficie - submersao - 0.45, Math.min(superficie - submersao + 0.3, ent.y));
    this.aguaVyPorEntidade.set(ent, vy);
    // Correnteza empurra (agua escorrendo), sem atravessar parede.
    const cor = this.correntezaAgua(ent.x, ent.y, ent.z);
    if (cor.vx !== 0 || cor.vz !== 0) {
      const nx = ent.x + cor.vx * passo;
      const nz = ent.z + cor.vz * passo;
      const livre = (px: number, pz: number) =>
        !this.isSolidAtSemGerar(Math.floor(px), Math.floor(ent.y + 0.4), Math.floor(pz)) &&
        !this.isSolidAtSemGerar(Math.floor(px), Math.floor(ent.y + 1.1), Math.floor(pz));
      if (livre(nx, ent.z)) ent.x = nx;
      if (livre(ent.x, nz)) ent.z = nz;
    }
    return true;
  }

  /**
   * Pos-passo de fisica na agua de todos os mobs, depois dos updates
   * de IA (que decidem pra onde ir): quem esta na agua boia/nada na
   * altura certa com balanco, quem caiu nela mergulha e sobe, e a
   * correnteza empurra. Aquaticos ja nadam na profundidade deles
   * (so o teto da superficie e garantido aqui). Custo: uma varredura
   * curta de coluna por entidade perto do jogador (culling igual).
   */
  private aplicarFisicaAguaNosMobs(dt: number, elapsed: number) {
    if (this.dimension !== 'overworld') return;
    const perto = (x: number, z: number) =>
      Math.hypot(this.pos.x - x, this.pos.z - z) <= this.distCullingEfetiva();
    for (let i = 0; i < this.animals.length; i++) {
      const an = this.animals[i];
      if (an.morto || !perto(an.x, an.z)) continue;
      if (this.montadoEm === an && this.montariaControlada) continue;
      if (an.estado === 'voando') continue;
      const sub = an.kind === 'pato' ? 0.38
        : an.kind === 'hipopotamo' ? 0.95
        : an.kind === 'anta' || an.kind === 'elefante' || an.kind === 'girafa' ? 0.85
        : an.kind === 'crocodilo' ? 0.5
        : 0.66;
      if (this.aplicarFisicaAguaEntidade(an, dt, elapsed, sub, i * 1.7)) {
        an.alturaExtra = 0;
        an.rig.group.position.set(an.x, an.y, an.z);
      }
    }
    for (let i = 0; i < this.capybaras.length; i++) {
      const cap = this.capybaras[i];
      if (cap.mortoTimer > 0 || !perto(cap.x, cap.z)) continue;
      if (this.aplicarFisicaAguaEntidade(cap, dt, elapsed, 0.5, i * 2.3)) {
        cap.rig.group.position.set(cap.x, cap.y, cap.z);
      }
    }
    for (let i = 0; i < this.jacares.length; i++) {
      const jac = this.jacares[i];
      if (!perto(jac.x, jac.z)) continue;
      if (this.aplicarFisicaAguaEntidade(jac, dt, elapsed, 0.48, i * 1.3)) {
        jac.rig.group.position.set(jac.x, jac.y, jac.z);
      }
    }
    for (let i = 0; i < this.npcs.length; i++) {
      const npc = this.npcs[i];
      if (!perto(npc.x, npc.z)) continue;
      // Aldeao que caiu na agua nada com a cabeca fora (nao afunda
      // nem anda sobre a superficie).
      if (this.aplicarFisicaAguaEntidade(npc, dt, elapsed, 0.78, i * 1.1)) {
        npc.rig.group.position.set(npc.x, npc.y, npc.z);
      }
    }
    for (let i = 0; i < this.guardioes.length; i++) {
      const g = this.guardioes[i];
      if (!perto(g.x, g.z)) continue;
      if (this.aplicarFisicaAguaEntidade(g, dt, elapsed, 0.8, i * 1.9)) {
        g.rig.group.position.set(g.x, g.y, g.z);
      }
    }
    for (let i = 0; i < this.bauGuardioes.length; i++) {
      const g = this.bauGuardioes[i];
      if (!perto(g.x, g.z)) continue;
      if (this.aplicarFisicaAguaEntidade(g, dt, elapsed, 0.95, i * 2.7)) {
        g.rig.group.position.set(g.x, g.y, g.z);
      }
    }
    for (let i = 0; i < this.mobs.length; i++) {
      const m = this.mobs[i];
      if (!perto(m.x, m.z)) continue;
      // Vultrox e bosses voam/flutuam por design; o resto nada.
      if (m.kind === 'vultrox' || m.kind === 'boss' || m.kind === 'finalboss' || m.kind === 'goldboss') continue;
      if (this.aplicarFisicaAguaEntidade(m, dt, elapsed, 0.78, i * 1.5)) {
        m.rig.group.position.set(m.x, m.y, m.z);
      }
    }
  }

  /**
   * Física do animal/mob/NPC ao dar um passo para (nx, nz): devolve a
   * altura dos pés no destino, ou null se não pode ir — parede, cerca,
   * portão, porta fechada, buraco fundo ou água (conforme o modo).
   * Testa o centro, os cantos e as bordas do corpo: nada atravessa.
   *
   * modoAgua:
   * - 'evitar' (padrão): animal de terra desvia da margem, nunca pisa
   *   na água; se já estiver dentro, só anda para o raso/sair.
   * - 'boiar': pato, capivara e jacaré boiam na superfície.
   * - 'nadar': pet seguindo o dono, fugindo e mobs entram nadando,
   *   com o corpo dentro da água (nunca em pé sobre ela).
   */
  private tryEntityStepY(
    nx: number,
    nz: number,
    currentY: number,
    homeY: number,
    radius: number,
    opts?: {
      atualX?: number;
      atualZ?: number;
      modoAgua?: 'evitar' | 'boiar' | 'nadar';
      segueAlvo?: boolean;
    },
  ): number | null {
    const jaNaAgua =
      opts?.atualX !== undefined && opts?.atualZ !== undefined
        ? this.aguaNosPes(opts.atualX, currentY, opts.atualZ)
        : currentY <= WATER_LEVEL + 0.5;
    // Quem ja caiu na agua NADA (mesmo animal de terra/NPC): sem isso
    // ele ficava preso/flutuando sem conseguir sair pra margem.
    const modoAgua = jaNaAgua ? 'nadar' : (opts?.modoAgua ?? 'evitar');
    // Água funda não tem chão perto: quem boia/nada (ou já caiu na
    // água) atravessa nadando na altura da superfície REAL daquela
    // agua (rio/lagoa/mar), com o corpo dentro dela — mas
    // parede/cerca/porta continuam barrando.
    const superficieDestino = this.superficieAguaEm(nx, nz, currentY);
    const pesNaAgua = (superficieDestino ?? WATER_LEVEL + 0.86) - (modoAgua === 'boiar' ? 0.41 : 0.66);
    if (
      (modoAgua !== 'evitar' || jaNaAgua) &&
      (this.aguaNosPes(nx, pesNaAgua, nz) || this.aguaNosPes(nx, currentY, nz))
    ) {
      for (const ox of [-radius, 0, radius]) {
        for (const oz of [-radius, 0, radius]) {
          const bx = Math.floor(nx + ox);
          const bz = Math.floor(nz + oz);
          if (
            this.isSolidAtSemGerar(bx, Math.floor(pesNaAgua), bz) ||
            this.isSolidAtSemGerar(bx, Math.floor(pesNaAgua + 1), bz)
          ) {
            return null;
          }
          for (const by of [Math.floor(pesNaAgua), Math.floor(pesNaAgua + 1)]) {
            const bloco = this.getBlockAtSemGerar(bx, by, bz);
            if (
              bloco === BLOCK_IDS.CERCA ||
              bloco === BLOCK_IDS.PORTAO ||
              bloco === BLOCK_IDS.PORTAO_ABERTO ||
              bloco === BLOCK_IDS.PORTA ||
              bloco === BLOCK_IDS.PORTA_CIMA
            ) {
              return null;
            }
          }
        }
      }
      return pesNaAgua;
    }

    const centerY = this.getWalkableGroundYStrict(nx, nz, currentY);
    if (centerY === null) return null;
    // Saindo da agua pra margem, o mob sobe a beirada igual ao
    // jogador pulando na agua (ate ~1,65): sem isso ele ficava
    // preso nadando encostado na margem sem conseguir sair.
    const subidaMax = jaNaAgua ? 1.65 : 1.05;
    if (Math.abs(centerY - currentY) > subidaMax && centerY > currentY) return null;
    if (currentY - centerY > 1.65) return null;
    if (!opts?.segueAlvo && Math.abs(centerY - homeY) > 1.55) return null;

    const amostras: [number, number][] = [
      [0, 0],
      [-radius, -radius], [radius, -radius], [-radius, radius], [radius, radius],
      [-radius, 0], [radius, 0], [0, -radius], [0, radius],
    ];
    let destinoNaAgua = false;
    for (const [ox, oz] of amostras) {
      const sx = nx + ox;
      const sz = nz + oz;
      const bx = Math.floor(sx);
      const bz = Math.floor(sz);
      // Corpo (pés e cabeça) livre de bloco sólido: parede, casa,
      // baú, fornalha, mesa, cama — nada atravessa.
      if (this.isSolidAtSemGerar(bx, Math.floor(centerY), bz) || this.isSolidAtSemGerar(bx, Math.floor(centerY + 1), bz)) {
        return null;
      }
      // Cerca, portão e porta fechada barram mesmo não sendo cubo
      // cheio (a cerca tem 1,5 de altura igual ao Minecraft) — e
      // também não servem de degrau: pisar em cima deles não pode.
      for (const by of [Math.floor(centerY - 1), Math.floor(centerY), Math.floor(centerY + 1)]) {
        const bloco = this.getBlockAtSemGerar(bx, by, bz);
        if (
          bloco === BLOCK_IDS.CERCA ||
          bloco === BLOCK_IDS.PORTAO ||
          bloco === BLOCK_IDS.PORTAO_ABERTO ||
          bloco === BLOCK_IDS.PORTA ||
          bloco === BLOCK_IDS.PORTA_CIMA
        ) {
          return null;
        }
      }
      const cornerY = this.getWalkableGroundYStrict(sx, sz, currentY);
      if (cornerY === null || Math.abs(cornerY - centerY) > 1.05) {
        return null;
      }
      if (this.aguaNosPes(sx, centerY, sz)) destinoNaAgua = true;
    }

    if (!destinoNaAgua) return centerY;

    // Destino com água nos pés: nunca ficar em pé sobre a superfície.
    // Altura pela superficie REAL daquela agua; no raso (chao perto
    // da superficie) ele anda no fundo com o corpo na agua.
    const superficie = this.superficieAguaEm(nx, nz, centerY) ?? WATER_LEVEL + 0.86;
    if (modoAgua === 'boiar') {
      return Math.max(centerY, superficie - 0.41);
    }
    if (modoAgua === 'nadar') {
      return Math.max(centerY, superficie - 0.66);
    }
    // 'evitar': vindo da terra, não entra — desvia da margem. Quem já
    // está dentro virou 'nadar' la em cima.
    return null;
  }

  private canBallOccupy(nx: number, nz: number, floorY: number): boolean {
    const bodyY = Math.floor(floorY + 0.15);
    const r = 0.34;
    for (const ox of [-r, 0, r]) {
      for (const oz of [-r, 0, r]) {
        const sx = nx + ox;
        const sz = nz + oz;
        const bx = Math.floor(sx);
        const bz = Math.floor(sz);
        if (this.isSolidAt(bx, bodyY, bz)) return false;
        const groundAtPoint = this.getWalkableGroundY(sx, sz, floorY);
        if (groundAtPoint > floorY + 0.15 || groundAtPoint <= WATER_LEVEL) return false;
      }
    }
    return true;
  }

  private isSolidAt(bx: number, by: number, bz: number): boolean {
    const b = this.getBlockAt(bx, by, bz);
    return Boolean(BLOCK_DEFS[b]?.solid);
  }

  /** Solido sem gerar chunk (colisao de veiculo em velocidade). */
  private isSolidAtSemGerar(bx: number, by: number, bz: number): boolean {
    const b = this.getBlockAtSemGerar(bx, by, bz);
    return Boolean(BLOCK_DEFS[b]?.solid);
  }

  private raycastVoxel(): { x: number; y: number; z: number; nx: number; ny: number; nz: number; dist: number } | null {
    // Montaria controlada acompanha o jogador, na altura da sela.
    if (this.montadoEm && this.montariaControlada) {
      const an = this.montadoEm;
      const alturaSela = an.kind === 'cavalo' ? 1.42 : 1.12;
      an.x = this.pos.x;
      an.z = this.pos.z;
      // pos.y é a física no chão; olho/personagem sobem alturaSela.
      an.y = this.pos.y;
      an.yaw = this.yaw + Math.PI;
      an.homeX = an.x; an.homeZ = an.z; an.homeY = an.y;
    }

    const alturaMontaria = this.montadoEm && this.montariaControlada
      ? (this.montadoEm.kind === 'cavalo' ? 1.42 : 1.12)
      : 0;
    const olhoY = this.pos.y + alturaMontaria + 1.62 - 0.36 * (this.agacharBlend * this.agacharBlend * (3 - 2 * this.agacharBlend));
    // Mira na FACE que a cruzinha aponta (bug 20/12: mirando no meio
    // do bloco ele ia pra cima). Em 2a/3a pessoa a camera fica atras
    // e acima do olho: raio saindo do olho e paralelo ao da tela,
    // entao acertava o topo. Agora o raio sai da CAMERA (centro da
    // tela) e o alcance continua contado do jogador.
    let eyeX = this.pos.x;
    let eyeY = olhoY;
    let eyeZ = this.pos.z;
    const cp = Math.cos(this.pitch);
    let dx = -Math.sin(this.yaw) * cp;
    let dy = Math.sin(this.pitch);
    let dz = -Math.cos(this.yaw) * cp;
    let extraCamera = 0;
    if (this.cameraMode !== 'first' && this.camera) {
      const cam = this.camera.position;
      const distCam = Math.hypot(cam.x - eyeX, cam.y - eyeY, cam.z - eyeZ);
      if (distCam > 0.1 && distCam < 8) {
        const frente = new THREE.Vector3();
        this.camera.getWorldDirection(frente);
        if (frente.lengthSq() > 0.5) {
          eyeX = cam.x; eyeY = cam.y; eyeZ = cam.z;
          dx = frente.x; dy = frente.y; dz = frente.z;
          extraCamera = distCam;
        }
      }
    }

    let prevBx = Math.floor(eyeX);
    let prevBy = Math.floor(eyeY);
    let prevBz = Math.floor(eyeZ);

    // DDA de voxel (Amanatides & Woo): visita so as celulas que o raio
    // cruza (~10) em vez de 126 passinhos de 0,05 todo frame — era
    // trabalho repetido bem no caminho da camera em 1a pessoa.
    const maxDist = 6.5 + extraCamera;
    let bx = prevBx, by = prevBy, bz = prevBz;
    const passoX = dx > 0 ? 1 : -1, passoY = dy > 0 ? 1 : -1, passoZ = dz > 0 ? 1 : -1;
    const tDeltaX = dx !== 0 ? Math.abs(1 / dx) : Infinity;
    const tDeltaY = dy !== 0 ? Math.abs(1 / dy) : Infinity;
    const tDeltaZ = dz !== 0 ? Math.abs(1 / dz) : Infinity;
    let tMaxX = dx !== 0 ? ((dx > 0 ? bx + 1 - eyeX : eyeX - bx) * tDeltaX) : Infinity;
    let tMaxY = dy !== 0 ? ((dy > 0 ? by + 1 - eyeY : eyeY - by) * tDeltaY) : Infinity;
    let tMaxZ = dz !== 0 ? ((dz > 0 ? bz + 1 - eyeZ : eyeZ - bz) * tDeltaZ) : Infinity;
    let nx = 0, ny = 0, nz = 0;
    let tEntrada = 0;
    for (let i = 0; i < 32; i++) {
      if (tMaxX <= tMaxY && tMaxX <= tMaxZ) {
        if (tMaxX > maxDist) break;
        tEntrada = tMaxX;
        bx += passoX; tMaxX += tDeltaX; nx = -passoX; ny = 0; nz = 0;
      } else if (tMaxY <= tMaxZ) {
        if (tMaxY > maxDist) break;
        tEntrada = tMaxY;
        by += passoY; tMaxY += tDeltaY; nx = 0; ny = -passoY; nz = 0;
      } else {
        if (tMaxZ > maxDist) break;
        tEntrada = tMaxZ;
        bz += passoZ; tMaxZ += tDeltaZ; nx = 0; ny = 0; nz = -passoZ;
      }
      const b = this.getBlockAt(bx, by, bz);
      // Agua e LAVA nao sao alvo (igual Minecraft): mira atravessa
      // o fluido e acerta o bloco atras; colocar poe o bloco na
      // celula do fluido, encostado na face mirada.
      if (b !== BLOCK_IDS.AIR && b !== BLOCK_IDS.WATER && b !== BLOCK_IDS.LAVA) {
        return { x: bx, y: by, z: bz, nx, ny, nz, dist: Math.max(0, tEntrada - extraCamera) };
      }
    }
    return null;
  }

  private spawnBlockDebris(x: number, y: number, z: number, blockId: number, count = 10) {
    // Sem fisica de fragmentos (pedido do Gilberto 19/12): quebrar
    // bloco/TNT/folhas e limpo, sem pedacinhos voando.
    void x; void y; void z; void blockId; void count;
    return;
    // Longe do jogador: sem fisica/fragmento (nao da pra ver mesmo).
    const dx = x - this.pos.x, dz = z - this.pos.z;
    if (dx * dx + dz * dz > 40 * 40) return;
    const def = BLOCK_DEFS[blockId];
    const color = def ? def.previewColor : '#94a3b8';
    // Quantidade adapta ao teto: bloco comum nunca passa de ~12.
    const total = Math.min(count, Math.max(4, Math.floor(this.tetoFragmentos() / 6)));
    for (let i = 0; i < total; i++) {
      const mesh = this.pegarFragmento(color);
      if (!mesh) break;
      mesh.position.set(
        x + 0.25 + Math.random() * 0.5,
        y + 0.25 + Math.random() * 0.5,
        z + 0.25 + Math.random() * 0.5,
      );
      this.debrisParticles.push({
        mesh,
        vx: (Math.random() - 0.5) * 3.6,
        vy: 1.8 + Math.random() * 2.6,
        vz: (Math.random() - 0.5) * 3.6,
        life: 0,
        maxLife: 0.4 + Math.random() * 0.3,
        chaoY: y,
      });
    }
  }

  private spawnDroppedItem(
    itemId: number,
    count: number,
    x: number,
    y: number,
    z: number,
    vx: number,
    vy: number,
    vz: number,
    broadcast = true,
    id?: string,
  ) {
    if (!itemId || itemId === 0) return;
    if (this.droppedItems.size > 48) {
      const firstId = this.droppedItems.keys().next().value;
      if (firstId) this.removeDroppedItem(firstId);
    }
    const dropId = id || `drop-${Math.random().toString(36).slice(2, 9)}`;
    const mesh = createDroppedItemMesh(itemId);
    mesh.position.set(x, y, z);
    this.scene.add(mesh);
    const state: DroppedItemState = { id: dropId, itemId, count, x, y, z, vx, vy, vz };
    this.droppedItems.set(dropId, { state, mesh, age: 0 });
    if (broadcast) {
      this.sendWs({ type: 'item:drop', id: dropId, itemId, count, x, y, z, vx, vy, vz });
    }
  }

  private removeDroppedItem(id: string) {
    const entry = this.droppedItems.get(id);
    if (!entry) return;
    this.scene.remove(entry.mesh);
    entry.mesh.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const m = obj as THREE.Mesh;
        m.geometry?.dispose();
        if (Array.isArray(m.material)) m.material.forEach((mt) => mt.dispose());
        else m.material?.dispose();
      }
    });
    this.droppedItems.delete(id);
  }

  public dropHeldItem() {
    if (!this.heldBlock) return;
    if (!this.callbacks.onItemDropped(this.heldBlock)) return;
    const dropItemId = this.heldBlock;
    const fx = -Math.sin(this.yaw);
    const fz = -Math.cos(this.yaw);
    this.spawnDroppedItem(
      dropItemId,
      1,
      this.pos.x + fx * 0.7,
      this.pos.y + 1.35,
      this.pos.z + fz * 0.7,
      fx * 5.2,
      3.1,
      fz * 5.2,
      true,
    );
    this.handSwing = 0.8;
  }

  /**
   * Ponto mais perto do corpo gigante do Boitatá/Rei (cabeça, pescoço
   * e segmentos até a cauda) para um ponto do mundo. Sem isso, espada
   * e flecha só acertavam o centro e o chefão gigante parecia
   * intocável. Devolve a distância até a superfície do corpo e o
   * ponto mais perto (para a mira).
   */
  private pontoCorpoBoitata(
    mob: NightMobEntity,
    px: number,
    py: number,
    pz: number,
  ): { distSuperficie: number; x: number; y: number; z: number } {
    const escala = mob.kind === 'finalboss' ? REI_BOITATA_ESCALA : BOITATA_ESCALA;
    const sin = Math.sin(mob.yaw);
    const cos = Math.cos(mob.yaw);
    // Amostras no espaço do modelo: [y, z, raio] da cabeça à cauda.
    const amostras: Array<[number, number, number]> = [
      [1.24, 0.55, 0.3],
      [1.04, 0.48, 0.24],
      [0.82, 0.42, 0.26],
      [0.58, 0.34, 0.28],
      [0.36, 0.26, 0.3],
    ];
    for (let i = 0; i < 13; i++) {
      const t = i / 12;
      const raio = 0.3 * (1 - t * 0.72);
      amostras.push([raio * 0.88, 0.1 - i * 0.235, raio]);
    }
    let melhor = { distSuperficie: Number.POSITIVE_INFINITY, x: mob.x, y: mob.y, z: mob.z };
    for (const [ly, lz, lraio] of amostras) {
      const wx = mob.x + lz * escala * sin;
      const wy = mob.y + ly * escala;
      const wz = mob.z + lz * escala * cos;
      const dist = Math.hypot(px - wx, py - wy, pz - wz) - lraio * escala;
      if (dist < melhor.distSuperficie) {
        melhor = { distSuperficie: dist, x: wx, y: wy, z: wz };
      }
    }
    return melhor;
  }

  /** Dano de PvP igual Minecraft (vida 20 = 10 coracoes): mao 1,
   *  espada madeira/ouro 4, pedra 5, ferro 6, diamante 7, especial 8.
   *  Antes a espada de diamante dava 15 e 2 golpes matavam. */
  /** Tempo de recarga cheia por arma, igual Minecraft Java:
   *  espada 0,625s (1,6/s), machado lento, picareta/pa medios. */
  private tempoRecargaArma(): number {
    const tool = getItemInfo(this.heldBlock);
    if (tool?.kind === 'sword') return 0.625;
    if (tool?.kind === 'axe') return 0.9;
    if (tool?.kind === 'pickaxe') return 0.6;
    if (tool?.kind === 'shovel') return 0.55;
    return 0.45;
  }

  /** Carga do ataque 0..1 (1 = listinha cheia, dano cheio). */
  private cargaAtaque(): number {
    if (this.attackCooldownTotal <= 0) return 1;
    return Math.max(0, Math.min(1, 1 - this.attackCooldown / this.attackCooldownTotal));
  }

  /** Fator de dano pela carga, formula do Java: 0,2 + 0,8*carga^2.
   *  Bater com a listinha vazia da so 20% do dano. */
  private fatorCarga(carga: number): number {
    return 0.2 + 0.8 * carga * carga;
  }

  /** Registra o golpe: zera a carga e a listinha recomeca a encher. */
  private registrarGolpe() {
    this.attackCooldownTotal = this.tempoRecargaArma();
    this.attackCooldown = this.attackCooldownTotal;
    this.ultimoGolpeMs = Date.now();
    this.handSwing = 1.0;
  }

  private danoPvP(carga = 1): { dano: number; cooldown: number; crit: boolean } {
    const tool = getItemInfo(this.heldBlock);
    let dano = 1;
    let cooldown = 0.45;
    if (tool?.kind === 'sword') {
      dano = tool.materialTier === 'diamond' ? 7
        : tool.materialTier === 'iron' ? 6
        : tool.materialTier === 'stone' ? 5
        : tool.materialTier === 'wood' || tool.materialTier === 'gold' ? 4
        : 8; // opala/lendarias: teto 8, nunca 15-30
      cooldown = 0.625; // 1,6 golpe/s, igual Minecraft
    } else if (tool?.kind === 'axe') {
      dano = Math.min(8, 3 + tool.tier);
      cooldown = 0.9;
    } else if (tool?.kind === 'pickaxe') {
      dano = Math.min(6, 2 + tool.tier);
      cooldown = 0.6;
    } else if (tool?.kind === 'shovel') {
      dano = Math.min(5, 1 + tool.tier);
      cooldown = 0.55;
    }
    dano += Math.min(2, this.nivelEnc(this.heldBlock, 'afiacao'));
    dano += this.nivelEnc(this.heldBlock, 'forca_cachoeira'); // Cristal fundido
    // Java: critico so com a carga quase cheia, caindo.
    const crit = carga >= 0.9 && !this.onGround && this.vel.y < -0.35;
    if (crit) dano = Math.round(dano * 1.5);
    // Dano cheio so com a listinha cheia; antes, dano menor.
    dano = Math.max(1, Math.round(dano * this.fatorCarga(carga)));
    return { dano: Math.min(10, dano), cooldown, crit };
  }

  /** Raio da mira contra a caixa do corpo (0,7 x 1,8, igual
   *  Minecraft): so acerta quem esta NA MIRA, cabeca ao pe. */
  private raioCaixaJogador(
    ex: number, ey: number, ez: number,
    fx: number, fy: number, fz: number,
    x: number, y: number, z: number, alcance: number,
  ): number | null {
    const min = [x - 0.35, y, z - 0.35];
    const max = [x + 0.35, y + 1.8, z + 0.35];
    const o = [ex, ey, ez];
    const d = [fx, fy, fz];
    let t0 = 0;
    let t1 = alcance;
    for (let i = 0; i < 3; i++) {
      if (Math.abs(d[i]) < 1e-6) {
        if (o[i] < min[i] || o[i] > max[i]) return null;
      } else {
        let ta = (min[i] - o[i]) / d[i];
        let tb = (max[i] - o[i]) / d[i];
        if (ta > tb) { const tmp = ta; ta = tb; tb = tmp; }
        t0 = Math.max(t0, ta);
        t1 = Math.min(t1, tb);
        if (t0 > t1) return null;
      }
    }
    return t0;
  }

  /** Parede/bloco entre o olho e o alvo bloqueia o golpe. */
  private paredeBloqueiaGolpe(
    ex: number, ey: number, ez: number,
    fx: number, fy: number, fz: number, distAlvo: number,
  ): boolean {
    for (let t = 0.35; t < distAlvo - 0.05; t += 0.12) {
      if (this.isSolidAtSemGerar(
        Math.floor(ex + fx * t), Math.floor(ey + fy * t), Math.floor(ez + fz * t),
      )) return true;
    }
    return false;
  }

  /** Receber golpe de jogador/bot: armadura e escudo reduzem,
   *  janela de invencibilidade de 0,5s igual Minecraft. */
  private receberDanoPvP(
    danoBruto: number, kx: number, kz: number, ky: number,
    deNome: string, deX?: number, deZ?: number,
  ) {
    if (this.creativeMode || this.modoEspectador || this.morto || danoBruto <= 0) return;
    if (this.damageCooldown > 0) return; // invencibilidade curta
    this.damageCooldown = 0.5;
    let dano = Math.max(1, Math.round(
      danoBruto * (1 - Math.min(0.75, this.getTotalDefense() * 0.042)),
    ));
    if (deX !== undefined && deZ !== undefined
      && this.escudoBloqueiaDeFrente(deX - this.pos.x, deZ - this.pos.z)) {
      dano = Math.max(0, Math.floor(dano * 0.2));
      soundEngine.playShieldBlock();
      this.callbacks.onPlayerStatusMsg?.(`🛡️ Escudo bloqueou o golpe de ${deNome}!`);
    }
    this.vel.x += kx;
    this.vel.z += kz;
    if (ky > 0) this.vel.y = Math.max(this.vel.y, ky);
    if (dano > 0) {
      this.callbacks.onPlayerStatusMsg?.(`⚔️ ${deNome} te acertou! (-${dano} ❤️)`);
      this.applyPlayerDamage(dano, this.servidor === 'bedwars'
        ? `${deNome} te derrotou!`
        : `${deNome} te derrotou na luta!`);
    }
    this.pushHudSnapshot(true);
  }

  private tryAttackMob(): boolean {
    if (this.activeVehicleId) return false;
    // Ataque igual Minecraft Java: pode bater antes da listinha
    // encher, mas o dano cai pela carga (ver fatorCarga). A carga
    // e lida ANTES de registrar o golpe novo.
    const carga = this.cargaAtaque();
    // ===== PvP igual Minecraft (pedido do Gilberto 14/12) =====
    // Mira no corpo dentro do alcance, clique acerta na hora, dano
    // pela arma, empurrao, pisca vermelho, cooldown entre golpes,
    // parede bloqueia. Vale Bed Wars, One Block e mundo online;
    // bots do Bed Wars do mesmo jeito. Antes: cone largo (acertava
    // fora da mira), atravesava parede, espada de diamante 15 de
    // dano e 2 golpes matavam.
    {
      const eyeYp = this.pos.y + 1.62;
      const cpp = Math.cos(this.pitch);
      const fxp = -Math.sin(this.yaw) * cpp;
      const fyp = Math.sin(this.pitch);
      const fzp = -Math.cos(this.yaw) * cpp;
      const alcance = this.creativeMode ? 5 : 3.6;
      type BotBW = { x: number; y: number; z: number; hp: number; nome: string; camaViva: boolean; flashAte: number };
      type AlvoPvP = { t: number; rp?: PlayerState; bot?: BotBW };
      let melhor: AlvoPvP | null = null;
      for (const rp of this.remotePlayers.values()) {
        if (rp.espectador) continue; // dono espectador: ninguém vê nem acerta
        // Companheiro de time no Bed Wars nao apanha.
        if (this.servidor === 'bedwars' && rp.timeBedWars !== undefined
          && rp.timeBedWars === this.bwMeuTime) continue;
        const t = this.raioCaixaJogador(
          this.pos.x, eyeYp, this.pos.z, fxp, fyp, fzp, rp.x, rp.y, rp.z, alcance,
        );
        if (t !== null && (!melhor || t < melhor.t)) melhor = { t, rp };
      }
      if (this.servidor === 'bedwars') {
        for (const bot of this.bwBots) {
          if (!bot.vivo || bot.eliminado) continue;
          const t = this.raioCaixaJogador(
            this.pos.x, eyeYp, this.pos.z, fxp, fyp, fzp, bot.x, bot.y, bot.z, alcance,
          );
          if (t !== null && (!melhor || t < melhor.t)) melhor = { t, bot };
        }
      }
      if (melhor && !this.paredeBloqueiaGolpe(
        this.pos.x, eyeYp, this.pos.z, fxp, fyp, fzp, melhor.t,
      )) {
        const { dano, crit } = this.danoPvP(carga);
        this.registrarGolpe();
        this.addExhaustion(0.1);
        // Empurrao na direcao da mira (horizontal), igual Minecraft.
        const hl = Math.max(0.001, Math.hypot(fxp, fzp));
        const kx = (fxp / hl) * 5.2;
        const kz = (fzp / hl) * 5.2;
        if (crit) soundEngine.playCritHit(); else soundEngine.playHitMob();
        this.gastarDurabilidade(this.heldBlock);
        if (melhor.rp) {
          const rp = melhor.rp;
          this.remoteFlashAte.set(rp.id, performance.now() + 250);
          this.sendWs({
            type: 'servidor:dano', alvoId: rp.id, dano,
            kx, kz, ky: 3.4, deX: this.pos.x, deZ: this.pos.z,
          });
          this.alvoBar = { name: `${rp.name} ⚔️`, hp: 20, maxHp: 20, ate: performance.now() + 3000 };
        } else if (melhor.bot) {
          const bot = melhor.bot;
          bot.hp -= dano;
          bot.flashAte = performance.now() + 250;
          bot.x += (fxp / hl) * 0.45;
          bot.z += (fzp / hl) * 0.45;
          this.alvoBar = {
            name: `Bot ${bot.nome}${bot.camaViva ? ' 🛏️' : ' 💔'}`,
            hp: Math.max(0, bot.hp), maxHp: 20, ate: performance.now() + 4000,
          };
          if (bot.hp <= 0) this.matarBotBedWars(bot as (typeof this.bwBots)[number], 'derrotado na luta');
        }
        this.pushHudSnapshot(true);
        return true;
      }
    }
    const eyeX = this.pos.x;
    const eyeY = this.pos.y + 1.55;
    const eyeZ = this.pos.z;
    const cp = Math.cos(this.pitch);
    const fx = -Math.sin(this.yaw) * cp;
    const fy = Math.sin(this.pitch);
    const fz = -Math.cos(this.yaw) * cp;

    let hitMob: NightMobEntity | null = null;
    let bestDist = 3.9;
    for (const mob of this.mobs) {
      if (mob.kind === 'boss' || mob.kind === 'finalboss') {
        // Chefão gigante: vale acertar cabeça, pescoço ou qualquer
        // parte do corpo comprido, não só o centro.
        const ponto = this.pontoCorpoBoitata(mob, eyeX, eyeY, eyeZ);
        if (ponto.distSuperficie > 3.6) continue;
        const mx = ponto.x - eyeX;
        const my = ponto.y - eyeY;
        const mz = ponto.z - eyeZ;
        const d = Math.max(0.1, Math.hypot(mx, my, mz));
        const dot = (mx * fx + my * fy + mz * fz) / d;
        if (dot > 0.45 && ponto.distSuperficie < bestDist) {
          bestDist = ponto.distSuperficie;
          hitMob = mob;
        }
        continue;
      }
      const mx = mob.x - eyeX;
      const my = mob.y + (mob.kind === 'vultrox' ? 1.55 : mob.kind === 'sombra' ? 0.75 : 0.9) - eyeY;
      const mz = mob.z - eyeZ;
      const d = Math.hypot(mx, my, mz);
      if (d > bestDist || d < 0.1) continue;
      const dot = (mx * fx + my * fy + mz * fz) / d;
      if (dot > (mob.kind === 'vultrox' ? 0.6 : 0.72)) {
        bestDist = d;
        hitMob = mob;
      }
    }
    // Animais da farm também podem ser abatidos: vale o alvo mais
    // perto na mira, seja mob da noite ou animal.
    let hitAnimal: (typeof this.animals)[number] | null = null;
    let bestAnimalDist = 3.9;
    for (const an of this.animals) {
      if (an.morto) continue;
      const mx = an.x - eyeX;
      const my = an.y + ANIMAL_TAMANHO[an.kind].alturaMira - eyeY;
      const mz = an.z - eyeZ;
      const d = Math.hypot(mx, my, mz);
      if (d > bestAnimalDist || d < 0.1) continue;
      const dot = (mx * fx + my * fy + mz * fz) / d;
      if (dot > 0.68) {
        bestAnimalDist = d;
        hitAnimal = an;
      }
    }
    if (hitAnimal && (!hitMob || bestAnimalDist < bestDist)) {
      return this.atacarAnimal(hitAnimal);
    }
    // Bau Guardiao: bater provoca furia e ele defende o bau.
    if (this.dimension === 'overworld' && !this.servidor) {
      for (const g of this.bauGuardioes) {
        const mx = g.x - eyeX;
        const my = g.y + 1.6 - eyeY;
        const mz = g.z - eyeZ;
        const d = Math.hypot(mx, my, mz);
        if (d > 4.4 || d < 0.1) continue;
        const dot = (mx * fx + my * fy + mz * fz) / d;
        if (dot > 0.55 && (!hitMob || d < bestDist)) {
          this.registrarGolpe();
          this.addExhaustion(0.1);
          const toolG = getItemInfo(this.heldBlock);
          let dmgG = toolG?.damage ?? 2;
          if (performance.now() < this.potionForcaUntil) dmgG = Math.round(dmgG * 2);
          dmgG = Math.max(1, Math.round(dmgG * this.fatorCarga(carga)));
          this.gastarDurabilidade(this.heldBlock);
          this.baterBauGuardiao(g, dmgG);
          this.pushHudSnapshot(true);
          return true;
        }
      }
    }
    // Guardiao Caipira: bater nele provoca (ele so ataca quem
    // atacar primeiro). Vale o alvo mais perto na mira.
    if (this.dimension === 'overworld' && !this.servidor) {
      for (const g of this.guardioes) {
        const mx = g.x - eyeX;
        const my = g.y + 1.5 - eyeY;
        const mz = g.z - eyeZ;
        const d = Math.hypot(mx, my, mz);
        if (d > 4.1 || d < 0.1) continue;
        const dot = (mx * fx + my * fy + mz * fz) / d;
        if (dot > 0.62 && (!hitMob || d < bestDist)) {
          this.registrarGolpe();
          this.addExhaustion(0.1);
          const toolG = getItemInfo(this.heldBlock);
          let dmgG = toolG?.damage ?? 2;
          if (performance.now() < this.potionForcaUntil) dmgG = Math.round(dmgG * 2);
          dmgG = Math.max(1, Math.round(dmgG * this.fatorCarga(carga)));
          this.gastarDurabilidade(this.heldBlock);
          this.baterGuardiao(g, dmgG);
          this.pushHudSnapshot(true);
          return true;
        }
      }
    }
    if (!hitMob) {
      // Golpe no ar (sem bloco na mira) zera a carga igual Java;
      // minerando bloco, nao mexe na listinha.
      if (!this.targetBlock) {
        this.registrarGolpe();
        this.pushHudSnapshot(true);
      }
      return false;
    }
    // Imunidade curta do mob (Java): spam de clique nao derrete
    // o bicho; o golpe conta pra carga, mas nao tira vida de novo.
    const agoraGolpe = performance.now();
    const ultimoGolpeMob = (hitMob as unknown as { ultimoGolpeJogadorMs?: number }).ultimoGolpeJogadorMs ?? 0;
    this.registrarGolpe();
    if (agoraGolpe - ultimoGolpeMob < 420) {
      this.pushHudSnapshot(true);
      return true;
    }
    (hitMob as unknown as { ultimoGolpeJogadorMs?: number }).ultimoGolpeJogadorMs = agoraGolpe;
    this.addExhaustion(0.1);
    const tool = getItemInfo(this.heldBlock);
    let dmg = tool?.damage ?? 2;
    // Encantamentos em livro: Afiação/Julgamento/Ruína somam dano.
    const nvAfia = this.nivelEnc(this.heldBlock, 'afiacao');
    if (nvAfia > 0) dmg += nvAfia + 2;
    dmg += this.nivelEnc(this.heldBlock, 'forca_cachoeira') * 2; // Cristal fundido
    if (hitMob.kind === 'zombie' || hitMob.kind === 'skeleton') {
      dmg += this.nivelEnc(this.heldBlock, 'julgamento') * 2;
    }
    if (hitMob.kind === 'spider') dmg += this.nivelEnc(this.heldBlock, 'ruina') * 2;
    // Poção de Força: dano dobrado enquanto durar o efeito
    if (performance.now() < this.potionForcaUntil) dmg = Math.round(dmg * 2);
    const isCrit = carga >= 0.9 && !this.onGround && this.vel.y < -0.35 && this.pos.y >= WATER_LEVEL - 0.1;
    if (isCrit) {
      dmg = Math.round(dmg * 1.5);
      soundEngine.playCritHit();
      for (let i = 0; i < 8; i++) {
        if (this.debrisParticles.length >= this.tetoFragmentos()) break;
        const mat = new THREE.MeshBasicMaterial({ color: '#facc15' });
        const mesh = new THREE.Mesh(this.debrisGeo, mat);
        mesh.position.set(
          hitMob.x + (Math.random() - 0.5) * 0.6,
          hitMob.y + 1.1 + Math.random() * 0.5,
          hitMob.z + (Math.random() - 0.5) * 0.6,
        );
        this.scene.add(mesh);
        this.debrisParticles.push({
          mesh,
          vx: (Math.random() - 0.5) * 4.2,
          vy: 2.5 + Math.random() * 2.5,
          vz: (Math.random() - 0.5) * 4.2,
          life: 0,
          maxLife: 0.45,
        });
      }
    } else {
      soundEngine.playHitMob();
    }
    // Dano pela carga da listinha (Java): cheio so com carga cheia.
    dmg = Math.max(1, Math.round(dmg * this.fatorCarga(carga)));
    this.gastarDurabilidade(this.heldBlock);
    const nvAspecto = this.nivelEnc(this.heldBlock, 'aspecto_flamejante');
    if (nvAspecto > 0) this.incendiarMob(hitMob, 2 + nvAspecto * 2);
    this.aplicarDanoMob(hitMob, dmg, isCrit, this.nivelEnc(this.heldBlock, 'repulsao') * 3.2);
    return true;
  }

  /** Dano num mob (corpo a corpo ou flecha): flash, barra de vida,
   *  empurrao, morte com drops e premio de boss. */
  private aplicarDanoMob(hitMob: NightMobEntity, dmg: number, isCrit = false, kbExtra = 0) {
    // Protecao sombria do VULTROX: barreira roxa segura a maior
    // parte do dano enquanto estiver ativa.
    if (hitMob.kind === 'vultrox' && dmg > 0 && (hitMob.barreiraAte || 0) > performance.now()) {
      dmg = Math.max(1, Math.ceil(dmg * 0.35));
      this.explodirRoxo(hitMob.x, hitMob.y + 0.6, hitMob.z, 6);
    }
    hitMob.hp -= dmg;
    if (dmg > 0) hitMob.aggroPerto = true; // provocou: reage, mas perde o alvo ao afastar
    hitMob.hitFlashUntil = performance.now() + 200;
    {
      const distSom = Math.hypot(this.pos.x - hitMob.x, this.pos.z - hitMob.z);
      const volSom = Math.max(0, 1 - distSom / 26);
      if (hitMob.hp <= 0) soundEngine.playMobDeath(hitMob.kind, volSom);
      else if (dmg > 0) soundEngine.playMobHurt(hitMob.kind, volSom);
    }
    this.alvoBar = {
      name: hitMob.kind === 'vultrox' ? '👾 VULTROX — Guardião da Escuridão'
        : hitMob.kind === 'sombra' ? 'Sombra do Vultrox'
        : hitMob.kind === 'capitao' ? '🏴‍☠️ Capitão Fantasma'
        : hitMob.kind === 'farao' ? '👑 FARAÓ SUPREMO'
        : hitMob.kind === 'mumia' ? '🏺 Múmia da Pirâmide'
        : hitMob.kind === 'skeleton' ? 'Esqueleto' : hitMob.kind === 'spider' ? 'Aranha'
        : hitMob.kind === 'zombie' ? 'Zumbi' : 'Mob',
      hp: hitMob.hp, maxHp: hitMob.maxHp ?? hitMob.hp, ate: performance.now() + 4000,
    };
    this.pushHudSnapshot(true);
    const kx = hitMob.x - this.pos.x;
    const kz = hitMob.z - this.pos.z;
    const klen = Math.max(0.1, Math.hypot(kx, kz));
    // Chefão gigante quase não sai do lugar com empurrão (senão era
    // jogado para dentro da parede da arena).
    const pesoBoss = hitMob.kind === 'finalboss' ? 0.1 : hitMob.kind === 'boss' ? 0.22 : hitMob.kind === 'goldboss' ? 0.4 : hitMob.kind === 'vultrox' ? 0.35 : hitMob.kind === 'capitao' ? 0.45 : hitMob.kind === 'farao' ? 0.3 : hitMob.kind === 'mumia' ? 0.6 : 1;
    const kbForce = ((isCrit ? 9.2 : 6.6) + kbExtra) * pesoBoss;
    hitMob.vx = (kx / klen) * kbForce;
    hitMob.vz = (kz / klen) * kbForce;

    if (hitMob.hp <= 0) {
      // XP igual Minecraft: mob noturno 5, Vultrox 150 (muito XP, foto 17/12), chefao bem mais.
      const xpMob = hitMob.kind === 'finalboss' ? 200
        : hitMob.kind === 'boss' ? 100
        : hitMob.kind === 'goldboss' ? 150
        : hitMob.kind === 'vultrox' ? 150
        : hitMob.kind === 'farao' ? 250
        : hitMob.kind === 'mumia' ? 40
        : hitMob.kind === 'capitao' ? 60
        : hitMob.kind === 'sombra' ? 3 : 5;
      this.callbacks.onGanharXp?.(xpMob, 'mob');
      this.particulasXp(hitMob.x, hitMob.y + 0.9, hitMob.z);
      if (hitMob.kind === 'boss') this.handleBossDefeated(hitMob.x, hitMob.y, hitMob.z);
      else if (hitMob.kind === 'finalboss') this.handleFinalBossDefeated(hitMob.x, hitMob.y, hitMob.z);
      else if (hitMob.kind === 'goldboss') this.handleGoldBossDefeated(hitMob.x, hitMob.y, hitMob.z);
      this.scene.remove(hitMob.rig.group); descartarGrupo(hitMob.rig.group);
      this.mobs = this.mobs.filter((m) => m.id !== hitMob!.id);
      // Boss já dropa o prêmio dele no handle*Defeated — sem item genérico junto.
      const ehBoss = hitMob.kind === 'boss' || hitMob.kind === 'finalboss' || hitMob.kind === 'goldboss';
      const dropId =
        hitMob.kind === 'capitao'
          ? ITEM_IDS.GOLD_COIN
          : hitMob.kind === 'vultrox'
          ? ITEM_IDS.FRAGMENTO_SOMBRIO
          : hitMob.kind === 'sombra'
            ? 0
            : hitMob.kind === 'skeleton'
              ? ITEM_IDS.BONE
              : hitMob.kind === 'spider'
                ? ITEM_IDS.STRING
                : Math.random() < 0.45
                  ? ITEM_IDS.IRON_INGOT
                  : ITEM_IDS.COAL;
      // Saque: mob dropa mais itens (chance extra por nível).
      const nvSaque = this.nivelEnc(this.heldBlock, 'saque');
      const qtdDrop = 1 + (Math.random() < 0.3 + nvSaque * 0.25 ? 1 : 0) + (nvSaque >= 2 && Math.random() < 0.4 ? 1 : 0);
      if (!ehBoss && dropId) {
        this.spawnDroppedItem(dropId, hitMob.kind === 'vultrox' ? 1 + (nvSaque > 0 && Math.random() < 0.35 ? 1 : 0) : qtdDrop,
          hitMob.x, hitMob.y + 0.8, hitMob.z, 0, 3.2, 0, true);
      }
      if (hitMob.kind === 'vultrox') {
        this.explodirRoxo(hitMob.x, hitMob.y, hitMob.z, 26);
        soundEngine.playVultroxGrito();
        // Totem da Imortalidade: drop garantido do VULTROX.
        this.spawnDroppedItem(ITEM_IDS.TOTEM_IMORTALIDADE, 1,
          hitMob.x - 0.4, hitMob.y + 0.9, hitMob.z, -0.8, 3.8, 0, true);
        // Disco colecionavel raro: o Frevo da Festa as vezes cai dele.
        const dropouFrevo = Math.random() < 0.35;
        if (dropouFrevo) {
          this.spawnDroppedItem(ITEM_IDS.DISCO_FREVO_FESTA, 1,
            hitMob.x, hitMob.y + 0.8, hitMob.z, 0.8, 3.6, 0, true);
        }
        this.callbacks.onPlayerStatusMsg?.(dropouFrevo
          ? '👾 Você derrotou o VULTROX! Ele dropou o Totem da Imortalidade 🗿, o Fragmento Sombrio e o disco raro Frevo da Festa 🎵!'
          : '👾 Você derrotou o VULTROX! Ele dropou o Totem da Imortalidade 🗿 e o Fragmento Sombrio roxo. Segura o totem numa das mãos: se você morrer, ele te salva!');
        // As sombras somem junto com o dono.
        for (const s of this.mobs.filter((m) => m.donoSombraId === hitMob.id)) {
          this.explodirRoxo(s.x, s.y, s.z, 10);
          this.scene.remove(s.rig.group); descartarGrupo(s.rig.group);
        }
        this.mobs = this.mobs.filter((m) => m.donoSombraId !== hitMob.id);
      }
      if (hitMob.kind === 'sombra') this.explodirRoxo(hitMob.x, hitMob.y, hitMob.z, 12);
      if (hitMob.kind === 'capitao') {
        // Capitão derrotado: espada dele + moedas, e ele só volta
        // a guardar o navio depois de 5 minutos.
        this.capitaoRespawnAte = performance.now() + 5 * 60 * 1000;
        this.capitaoAvisado = false;
        this.spawnDroppedItem(ITEM_IDS.ESPADA_CAPITAO, 1,
          hitMob.x, hitMob.y + 1, hitMob.z, 0.4, 3.6, 0.2, true);
        this.spawnDroppedItem(ITEM_IDS.GOLD_COIN, 25,
          hitMob.x - 0.4, hitMob.y + 1, hitMob.z, -0.6, 3.8, -0.2, true);
        this.callbacks.onPlayerStatusMsg?.('🏴‍☠️ Você derrotou o Capitão Fantasma! Ele dropou a Espada do Capitão e 25 moedas de ouro. O baú do navio é teu!');
      }
      if (hitMob.kind === 'mumia') {
        // Drop da imagem: ouro, Tecido Antigo e Fragmentos Magicos.
        const posto = Number(hitMob.id.split('-')[1]);
        if (Number.isFinite(posto)) this.mumiaRespawn.set(posto, performance.now() + 5 * 60 * 1000);
        this.spawnDroppedItem(ITEM_IDS.TECIDO_ANTIGO, 1 + Math.floor(Math.random() * 2),
          hitMob.x, hitMob.y + 0.9, hitMob.z, 0.3, 3.4, 0.1, true);
        this.spawnDroppedItem(ITEM_IDS.GOLD_INGOT, 1 + Math.floor(Math.random() * 3),
          hitMob.x - 0.3, hitMob.y + 0.9, hitMob.z, -0.5, 3.6, -0.1, true);
        if (Math.random() < 0.6) {
          this.spawnDroppedItem(ITEM_IDS.FRAGMENTO_MAGICO, 1,
            hitMob.x + 0.2, hitMob.y + 1, hitMob.z, 0.7, 3.8, 0.2, true);
        }
        this.callbacks.onPlayerStatusMsg?.('🏺 Múmia derrotada! Ela dropou ouro, Tecido Antigo e Fragmentos Mágicos.');
      }
      if (hitMob.kind === 'farao') {
        this.faraoRespawnAte = performance.now() + 10 * 60 * 1000;
        this.etapaMissaoPiramide = Math.max(this.etapaMissaoPiramide, 5);
        this.spawnDroppedItem(ITEM_IDS.CHAVE_DOURADA_TUMBA, 1,
          hitMob.x, hitMob.y + 1.2, hitMob.z, 0.2, 3.8, 0.1, true);
        this.spawnDroppedItem(ITEM_IDS.GOLD_COIN, 150,
          hitMob.x - 0.4, hitMob.y + 1.1, hitMob.z, -0.6, 3.8, -0.2, true);
        this.spawnDroppedItem(ITEM_IDS.FRAGMENTO_MAGICO, 3,
          hitMob.x + 0.4, hitMob.y + 1.1, hitMob.z, 0.7, 3.8, 0.2, true);
        this.callbacks.onPlayerStatusMsg?.('👑 FARAÓ SUPREMO DERROTADO! Ele dropou a CHAVE DOURADA DA TUMBA — pega, bota na mão e abre a tumba secreta atrás do trono!');
      }
      this.aplicarRemendo();
      if (hitMob.kind === 'skeleton') {
        // Esqueleto dropa osso (acima), flechas e o ARCO dele
        // (25%, igual Minecraft — pedido 20/12).
        if (Math.random() < 0.8) {
          this.spawnDroppedItem(ITEM_IDS.FLECHA, 1 + Math.floor(Math.random() * 3), hitMob.x + 0.2, hitMob.y + 0.8, hitMob.z, 0.8, 3.4, 0.4, true);
        }
        if (Math.random() < 0.25) {
          this.spawnDroppedItem(ITEM_IDS.ARCO, 1, hitMob.x - 0.2, hitMob.y + 0.9, hitMob.z, -0.6, 3.8, 0.2, true);
          this.callbacks.onPlayerStatusMsg?.('O esqueleto dropou o ARCO dele! 🏹');
        }
      }
      if (hitMob.kind === 'zombie' || hitMob.kind === 'spider') {
        if (Math.random() < 0.65) {
          this.spawnDroppedItem(ITEM_IDS.RAW_MEAT, 1, hitMob.x + 0.2, hitMob.y + 0.8, hitMob.z, 0.8, 3.4, 0.4, true);
        }
      }
      if (hitMob.kind === 'spider' && Math.random() < 0.5) {
        this.spawnDroppedItem(ITEM_IDS.OLHO_ARANHA, 1, hitMob.x - 0.2, hitMob.y + 0.9, hitMob.z, -0.6, 3.6, 0.2, true);
      }
    } else if (hitMob.kind === 'vultrox' && dmg > 0 &&
      (hitMob.teleporteCd || 0) <= 0 && Math.random() < 0.55) {
      // Toque de Enderman: apanhou, some em roxo e volta perto.
      hitMob.teleporteCd = 7;
      this.teleportarVultrox(hitMob);
    }
  }


  /** Golpeia um animal da farm; ao cair, dropa comida/lã e renasce depois. */
  private atacarAnimal(an: (typeof this.animals)[number], danoFixo?: number): boolean {
    // Golpe do jogador (sem danoFixo): carga Java manda no dano e
    // a listinha recomeca. Predador chamando com danoFixo nao mexe.
    const cargaAnimal = danoFixo === undefined ? this.cargaAtaque() : 1;
    if (danoFixo === undefined) {
      const agoraAnimal = performance.now();
      const ultimoAnimal = (an as unknown as { ultimoGolpeJogadorMs?: number }).ultimoGolpeJogadorMs ?? 0;
      this.registrarGolpe();
      if (agoraAnimal - ultimoAnimal < 420) {
        this.pushHudSnapshot(true);
        return true;
      }
      (an as unknown as { ultimoGolpeJogadorMs?: number }).ultimoGolpeJogadorMs = agoraAnimal;
    }
    this.addExhaustion(0.1);
    const tool = getItemInfo(this.heldBlock);
    let dmg = danoFixo ?? tool?.damage ?? 2;
    const nvAfiaAnimal = this.nivelEnc(this.heldBlock, 'afiacao');
    if (nvAfiaAnimal > 0 && danoFixo === undefined) dmg += nvAfiaAnimal + 2;
    const nvAspectoAnimal = this.nivelEnc(this.heldBlock, 'aspecto_flamejante');
    if (nvAspectoAnimal > 0 && danoFixo === undefined) dmg += nvAspectoAnimal;
    if (performance.now() < this.potionForcaUntil) dmg = Math.round(dmg * 2);
    if (danoFixo === undefined) dmg = Math.max(1, Math.round(dmg * this.fatorCarga(cargaAnimal)));
    soundEngine.playHitMob();
    an.hp -= dmg;
    an.hitFlashUntil = performance.now() + 220;
    // Empurrãozinho igual ao Minecraft + barra de vida do alvo.
    {
      const kx = an.x - this.pos.x;
      const kz = an.z - this.pos.z;
      const kl = Math.max(0.1, Math.hypot(kx, kz));
      const empurrao = 0.45 + this.nivelEnc(this.heldBlock, 'repulsao') * 0.35;
      an.x += (kx / kl) * empurrao;
      an.z += (kz / kl) * empurrao;
      an.rig.group.position.x = an.x;
      an.rig.group.position.z = an.z;
    }
    this.alvoBar = {
      name: an.kind.charAt(0).toUpperCase() + an.kind.slice(1),
      hp: an.hp, maxHp: Math.max(an.hp, 10), ate: performance.now() + 4000,
    };
    this.pushHudSnapshot(true);
    // O animal foge do jogador por alguns segundos (pet/montaria
    // domado não foge do dono).
    an.fleeTimer = an.domado ? 0 : 2.6;
    an.fleeX = an.x - this.pos.x;
    an.fleeZ = an.z - this.pos.z;
    if (an.hp > 0) return true;

    // Abatido: dropa a comida (e a lã da cor dela, se for ovelha).
    this.callbacks.onGanharXp?.(2, 'animal');
    this.particulasXp(an.x, an.y + 0.9, an.z);
    an.morto = true;
    an.respawnTimer = 50 + Math.random() * 40;
    an.rig.group.visible = false;
    // Morreu queimando (Aspecto Flamejante na arma ou dentro da
    // lava/fogo): a carne ja sai assada, igual ao Minecraft.
    const morreuQueimando = nvAspectoAnimal > 0
      || this.getBlockAt(an.x, an.y + 0.4, an.z) === BLOCK_IDS.LAVA
      || this.getBlockAt(an.x, an.y + 0.9, an.z) === BLOCK_IDS.LAVA;
    for (const drop of ANIMAL_DROPS[an.kind]) {
      if (Math.random() > drop.chance) continue;
      // Saque também vale no abate: mais comida/lã.
      const count = drop.min + Math.floor(Math.random() * (drop.max - drop.min + 1))
        + (Math.random() < this.nivelEnc(this.heldBlock, 'saque') * 0.3 ? 1 : 0);
      if (count <= 0) continue;
      const itemDrop = morreuQueimando
        ? (CARNE_ASSADA_DO_DROP[drop.itemId] ?? drop.itemId)
        : drop.itemId;
      this.spawnDroppedItem(
        itemDrop, count,
        an.x + (Math.random() - 0.5) * 0.5, an.y + 0.8, an.z + (Math.random() - 0.5) * 0.5,
        (Math.random() - 0.5) * 1.6, 3.2, (Math.random() - 0.5) * 1.6, true,
      );
    }
    if (an.kind === 'ovelha' && an.corLaNome) {
      const laId = LA_POR_COR[an.corLaNome];
      if (laId) {
        const count = 1 + Math.floor(Math.random() * 3);
        this.spawnDroppedItem(laId, count, an.x, an.y + 1.0, an.z, 0.6, 3.6, 0.2, true);
        this.callbacks.onPlayerStatusMsg?.(
          `Ovelha abatida: caiu Lã ${an.corLaNome} (x${count}) e carne de carneiro! Outra ovelha nasce aqui em ~1 minuto.`,
        );
      }
    } else {
      this.callbacks.onPlayerStatusMsg?.(
        `${ANIMAL_NAMES[an.kind]} abatido! Pegue a comida que caiu. Outro nasce aqui em ~1 minuto.`,
      );
    }
    return true;
  }

  /** Animal abatido renasce em casa (ovelha com cor de lã nova sorteada). */
  private renascerAnimal(an: (typeof this.animals)[number]) {
    if (an.ambiente) {
      // Ambiente abatido não renasce: o spawner traz outro depois.
      this.scene.remove(an.rig.group); descartarGrupo(an.rig.group);
      an.morto = true;
      an.respawnTimer = 1e9;
      return;
    }
    an.morto = false;
    an.hp = ANIMAL_HP[an.kind];
    an.fleeTimer = 0;
    an.eggTimer = 45 + Math.random() * 75;
    if (an.kind === 'ovelha') {
      const corLa = sortearCorLaOvelha();
      an.corLaNome = corLa.nome;
      this.scene.remove(an.rig.group); descartarGrupo(an.rig.group);
      an.rig = createAnimalModel('ovelha', {
        woolColor: corLa.hex,
        woolRare: corLa.nome === 'dourada rara',
      });
      this.scene.add(an.rig.group);
    }
    const gy = this.chaoAnimalEm(an.homeX, an.homeZ) ?? this.findSpawnGroundY(an.homeX, an.homeZ);
    an.x = an.homeX;
    an.z = an.homeZ;
    an.y = gy;
    an.homeY = gy;
    an.rig.group.position.set(an.x, an.y, an.z);
    an.rig.group.visible = true;
  }


  /** Gasta 1 de durabilidade (igual ao Minecraft); criativo não gasta. */
  private gastarDurabilidade(itemId: number) {
    if (this.creativeMode || !itemId) return;
    const nvInq = this.nivelEnc(itemId, 'inquebravel');
    if (nvInq > 0 && Math.random() < nvInq / (nvInq + 1)) return;
    this.callbacks.onDurabilidade?.(itemId);
  }

  /** Nome da picareta exigida pelo nível (regra igual ao Minecraft). */
  private nomePicaretaExigida(tier: number): string {
    return tier >= 4 ? 'Picareta de Diamante' : tier >= 3 ? 'Picareta de Ferro'
      : tier >= 2 ? 'Picareta de Pedra' : 'Picareta de Madeira';
  }

  /** Nível exigido que a picareta na mão NÃO alcança (0 = alcança). */
  private picaretaFracaPara(blockId: number): number {
    if (this.creativeMode) return 0;
    const spec = BLOCK_MINING[blockId];
    if (!spec || spec.minPickaxeTier <= 0) return 0;
    const tool = getItemInfo(this.heldBlock);
    if (tool && tool.kind === 'pickaxe' && tool.tier >= spec.minPickaxeTier) return 0;
    return spec.minPickaxeTier;
  }

  private finishBreakBlock(x: number, y: number, z: number, prevId: number) {
    // Servidores: bloco unico do One Block renasce; cama do Bed Wars
    // quebrada tira o respawn do time (a propria cama nao quebra).
    if (this.servidor === 'oneblock' && x === ONEBLOCK_BLOCO.x && y === ONEBLOCK_BLOCO.y && z === ONEBLOCK_BLOCO.z) {
      this.quebrarOneBlock(x, y, z, prevId);
      return;
    }
    if (this.servidor === 'bedwars' && (prevId === BLOCK_IDS.BED || prevId === BLOCK_IDS.BED_CABECEIRA)) {
      const ilhaDona = BEDWARS_ILHAS.find((i) => i.cama.some((c) => c.x === x && c.y === y && c.z === z));
      if (ilhaDona) {
        const idxDona = BEDWARS_ILHAS.indexOf(ilhaDona);
        if (idxDona === this.bwMeuTime) {
          this.callbacks.onPlayerStatusMsg?.('🛏️ Essa é TUA cama! Protege ela, não quebra!');
          return;
        }
        const bot = this.bwBots.find((b) => b.time === ilhaDona.time);
        for (const c of ilhaDona.cama) {
          this.setBlockLocal(c.x, c.y, c.z, BLOCK_IDS.AIR);
          this.sendWs({ type: 'block:set', x: c.x, y: c.y, z: c.z, blockId: BLOCK_IDS.AIR });
        }
        this.sendWs({ type: 'servidor:cama', time: idxDona });
        soundEngine.playBreak();
        this.spawnBlockDebris(x, y, z, prevId, 14);
        if (!bot) {
          this.callbacks.onPlayerStatusMsg?.(
            `💥 CAMA DO TIME ${ilhaDona.nome.toUpperCase()} QUEBRADA! O jogador de lá não renasce mais!`,
          );
          soundEngine.playLevelUp();
        }
        if (bot && bot.camaViva) {
          bot.camaViva = false;
          this.callbacks.onPlayerStatusMsg?.(
            `💥 CAMA DO TIME ${bot.nome.toUpperCase()} QUEBRADA! Agora ele não renasce mais: derrota ele!`,
          );
          soundEngine.playLevelUp();
          if (!bot.vivo && !bot.eliminado) this.matarBotBedWars(bot, 'cama quebrada sem ele vivo');
        }
        this.pushHudSnapshot(true);
        return;
      }
    }
    // Arvore inteira de uma vez (pedido do Gilberto 19/12, igual
    // mod tree-feller): quebrou um tronco, todos os troncos
    // conectados daquela arvore quebram juntos e dropam; as folhas
    // depois somem sozinhas dropando mudas. Sem tombar igual vida
    // real. Nos servidores (Bed Wars/One Block) nao vale.
    if (ehTroncoArvore(prevId) && !this.servidor && this.derrubarArvore(x, y, z, prevId)) {
      return;
    }
    // Portal bonitinho: quebrar o miolo OU qualquer bloco da moldura
    // desmonta a estrutura inteira 4x5 e dropa 1 portal de volta.
    const parPortal: Record<number, number> = {
      [BLOCK_IDS.PORTAL_TO_OVERWORLD]: BLOCK_IDS.MOLDURA_RETORNO,
      [BLOCK_IDS.PORTAL_TO_TESOURO]: BLOCK_IDS.MOLDURA_TESOURO,
      [BLOCK_IDS.PORTAL_TO_SOMBRIA]: BLOCK_IDS.MOLDURA_SOMBRIA,
      [BLOCK_IDS.MOLDURA_RETORNO]: BLOCK_IDS.PORTAL_TO_OVERWORLD,
      [BLOCK_IDS.MOLDURA_TESOURO]: BLOCK_IDS.PORTAL_TO_TESOURO,
      [BLOCK_IDS.MOLDURA_SOMBRIA]: BLOCK_IDS.PORTAL_TO_SOMBRIA,
    };
    if (parPortal[prevId] !== undefined) {
      const ehMiolo = prevId === BLOCK_IDS.PORTAL_TO_OVERWORLD ||
        prevId === BLOCK_IDS.PORTAL_TO_TESOURO ||
        prevId === BLOCK_IDS.PORTAL_TO_SOMBRIA;
      const mioloId = ehMiolo ? prevId : parPortal[prevId];
      const molduraId = ehMiolo ? parPortal[prevId] : prevId;
      // Estrutura conectada (miolo + moldura do mesmo portal).
      const visitados = new Set<string>([`${x},${y},${z}`]);
      const fila: [number, number, number][] = [[x, y, z]];
      const estrutura: [number, number, number][] = [];
      let temMiolo = false;
      let temMoldura = false;
      while (fila.length > 0) {
        const [cx, cy, cz] = fila.pop()!;
        estrutura.push([cx, cy, cz]);
        const idAqui = cx === x && cy === y && cz === z ? prevId : this.getBlockAt(cx, cy, cz);
        if (idAqui === mioloId) temMiolo = true;
        if (idAqui === molduraId) temMoldura = true;
        for (const [dx, dy, dz] of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]] as const) {
          const nx = cx + dx, ny = cy + dy, nz = cz + dz;
          const chave = `${nx},${ny},${nz}`;
          if (visitados.has(chave) || estrutura.length > 40) continue;
          const viz = this.getBlockAt(nx, ny, nz);
          if (viz === mioloId || viz === molduraId) {
            visitados.add(chave);
            fila.push([nx, ny, nz]);
          }
        }
      }
      if (temMiolo && temMoldura) {
        for (const [cx, cy, cz] of estrutura) {
          this.setBlockLocal(cx, cy, cz, BLOCK_IDS.AIR);
          this.sendWs({ type: 'block:set', x: cx, y: cy, z: cz, blockId: BLOCK_IDS.AIR });
        }
        soundEngine.playBreak();
        this.addExhaustion(0.01);
        this.spawnBlockDebris(x, y, z, molduraId, 12);
        this.spawnDroppedItem(mioloId, 1, x + 0.5, y + 0.7, z + 0.5, 0, 1.6, 0, true);
        this.callbacks.onPlayerStatusMsg?.('✨ Você desmontou o portal e pegou ele de volta!');
        return;
      }
      if (!ehMiolo) {
        // Moldura sozinha, sem portal: quebra normal, sem dropar portal.
        this.setBlockLocal(x, y, z, BLOCK_IDS.AIR);
        soundEngine.playBreak();
        this.addExhaustion(0.01);
        this.spawnBlockDebris(x, y, z, prevId, 10);
        this.sendWs({ type: 'block:set', x, y, z, blockId: BLOCK_IDS.AIR });
        return;
      }
      // Portal antigo de 1 bloco: cai no caminho genérico e dropa ele.
    }
    // Quebrar qualquer metade da porta tira as DUAS e dropa 1 porta.
    if (prevId === BLOCK_IDS.PORTA || prevId === BLOCK_IDS.PORTA_CIMA ||
        prevId === BLOCK_IDS.PORTA_ABERTA || prevId === BLOCK_IDS.PORTA_ABERTA_CIMA) {
      const cima = prevId === BLOCK_IDS.PORTA_CIMA || prevId === BLOCK_IDS.PORTA_ABERTA_CIMA;
      const yBaixo = cima ? y - 1 : y;
      this.setBlockLocal(x, yBaixo, z, BLOCK_IDS.AIR);
      this.setBlockLocal(x, yBaixo + 1, z, BLOCK_IDS.AIR);
      soundEngine.playBreak();
      this.addExhaustion(0.01);
      this.spawnBlockDebris(x, y, z, BLOCK_IDS.PORTA, 10);
      this.spawnDroppedItem(BLOCK_IDS.PORTA, 1, x + 0.5, yBaixo + 0.7, z + 0.5, 0, 1.6, 0, true);
      this.sendWs({ type: 'block:set', x, y: yBaixo, z, blockId: BLOCK_IDS.AIR });
      this.sendWs({ type: 'block:set', x, y: yBaixo + 1, z, blockId: BLOCK_IDS.AIR });
      this.callbacks.onPlayerStatusMsg?.('🚪 Você quebrou a porta e pegou ela!');
      return;
    }
    // Quebrar qualquer metade da cama inteira tira as DUAS metades e
    // dropa UMA cama inteira (o item), igual ao Minecraft.
    if (prevId === BLOCK_IDS.BED || prevId === BLOCK_IDS.BED_CABECEIRA) {
      const metades = this.metadesDaCama(x, y, z);
      const pe = metades?.pe ?? [x, y, z] as [number, number, number];
      const cab = metades?.cab ?? [x, y, z] as [number, number, number];
      this.setBlockLocal(pe[0], pe[1], pe[2], BLOCK_IDS.AIR);
      if (cab[0] !== pe[0] || cab[2] !== pe[2]) {
        this.setBlockLocal(cab[0], cab[1], cab[2], BLOCK_IDS.AIR);
        this.sendWs({ type: 'block:set', x: cab[0], y: cab[1], z: cab[2], blockId: BLOCK_IDS.AIR });
      }
      soundEngine.playBreak();
      this.addExhaustion(0.01);
      this.spawnBlockDebris(x, y, z, BLOCK_IDS.BED, 12);
      this.spawnDroppedItem(
        BLOCK_IDS.BED, 1,
        (pe[0] + cab[0]) / 2 + 0.5, y + 0.7, (pe[2] + cab[2]) / 2 + 0.5,
        0, 1.6, 0, true,
      );
      this.sendWs({ type: 'block:set', x: pe[0], y: pe[1], z: pe[2], blockId: BLOCK_IDS.AIR });
      // Se o spawn estava marcado nesta cama, desmarca (App avisa).
      const chave = `cama-colocada:${pe[0]},${pe[1]},${pe[2]}`;
      if (this.spawnNaCama?.casaId === chave) {
        this.limparSpawnNaCama();
        this.callbacks.onBedBroken?.(chave);
      } else {
        this.callbacks.onPlayerStatusMsg?.('🛏️ Você quebrou a cama inteira e pegou ela!');
      }
      return;
    }
    // Pistao/cabeca: quebrar qualquer parte tira o conjunto inteiro
    // e dropa 1 pistao (nunca duplica cabeca + base).
    if (ehPistao(prevId) || ehCabecaPistao(prevId)) {
      const dirs: [number, number][] = [[0, -1], [0, 1], [1, 0], [-1, 0]];
      let baseX = x, baseY = y, baseZ = z;
      let grudento = infoPistao(prevId)?.grudento ??
        prevId >= BLOCK_IDS.CABECA_PISTAO_GRUDENTO_N;
      if (ehCabecaPistao(prevId)) {
        const direcao = (prevId - BLOCK_IDS.CABECA_PISTAO_N) % 4;
        const [dx, dz] = dirs[direcao];
        baseX = x - dx; baseZ = z - dz;
        const baseId = this.getBlockAt(baseX, baseY, baseZ);
        if (!ehPistao(baseId)) { baseX = x; baseZ = z; }
        else grudento = infoPistao(baseId)!.grudento;
      }
      const infoBase = infoPistao(this.getBlockAt(baseX, baseY, baseZ));
      // Apaga cabeca e base (a animacao em curso some junto).
      this.animacoesPistao = this.animacoesPistao.filter((a) => {
        if (a.x === baseX && a.y === baseY && a.z === baseZ) {
          this.scene.remove(a.group); descartarGrupo(a.group);
          return false;
        }
        return true;
      });
      if (infoBase?.esticado) {
        const [dx, dz] = dirs[infoBase.direcao];
        const hx = baseX + dx, hz = baseZ + dz;
        if (ehCabecaPistao(this.getBlockAt(hx, baseY, hz))) {
          this.setBlockLocal(hx, baseY, hz, BLOCK_IDS.AIR);
          this.sendWs({ type: 'block:set', x: hx, y: baseY, z: hz, blockId: BLOCK_IDS.AIR });
        }
      }
      if (ehCabecaPistao(prevId)) {
        this.setBlockLocal(x, y, z, BLOCK_IDS.AIR);
        this.sendWs({ type: 'block:set', x, y, z, blockId: BLOCK_IDS.AIR });
      }
      this.setBlockLocal(baseX, baseY, baseZ, BLOCK_IDS.AIR);
      this.sendWs({ type: 'block:set', x: baseX, y: baseY, z: baseZ, blockId: BLOCK_IDS.AIR });
      soundEngine.playBreak();
      this.addExhaustion(0.01);
      this.spawnBlockDebris(x, y, z, prevId, 10);
      this.spawnDroppedItem(
        grudento ? BLOCK_IDS.PISTAO_GRUDENTO_N : BLOCK_IDS.PISTAO_N,
        1, x + 0.5, y + 0.6, z + 0.5, 0, 1.6, 0, true,
      );
      this.callbacks.onPlayerStatusMsg?.(
        grudento ? '🟢 Você quebrou o Pistão Grudento e pegou ele!'
          : '🟫 Você quebrou o pistão e pegou ele!',
      );
      this.energiaTimer = Math.min(this.energiaTimer, 0.02);
      return;
    }
    // Quebrar um baú derruba o guardado; no bau duplo, quebrando
    // uma metade o conteudo fica na outra (bau simples de novo).
    if (prevId === BLOCK_IDS.CHEST) {
      this.aoRemoverBau(x, y, z);
    } else if (prevId === BLOCK_IDS.CARRINHO_BAU) {
      const key = this.bauKey(x, y, z);
      const guardados = this.bausGuardados.get(key);
      if (guardados) {
        for (const [id, qtd] of Object.entries(guardados)) {
          if (qtd > 0) {
            this.spawnDroppedItem(Number(id), qtd, x + 0.5, y + 0.7, z + 0.5,
              (Math.random() - 0.5) * 0.6, 1.6, (Math.random() - 0.5) * 0.6, true);
          }
        }
        this.bausGuardados.delete(key);
        this.salvarBaus();
      }
    }
    // Colheita: quebrar a planta madura dá a comida + sementes para
    // replantar; quebrar o broto/planta verde devolve só a semente.
    const chavePlantacao = this.chavePlantacao(x, y, z);
    const plantada = this.plantacoes.get(chavePlantacao);
    const cropColhida = CROP_BY_BLOCK[prevId] ??
      (prevId === BLOCK_IDS.BROTO && plantada ? CROP_BY_BLOCK[plantada.cropBlock] : undefined);
    if (cropColhida) {
      // Madura pela MESMA idade ajustada do crescimento (água/clima):
      // perto da água parecia pronta mas colher devolvia só semente.
      const pertoDaAguaColheita =
        this.getBlockAt(x + 1, y - 1, z) === BLOCK_IDS.WATER ||
        this.getBlockAt(x - 1, y - 1, z) === BLOCK_IDS.WATER ||
        this.getBlockAt(x, y - 1, z + 1) === BLOCK_IDS.WATER ||
        this.getBlockAt(x, y - 1, z - 1) === BLOCK_IDS.WATER;
      const climaColheita = BIOME_CATALOG[getBiomeAt(x, z)];
      const fatorColheita = this.weather !== 'sol' ? 1.6
        : !pertoDaAguaColheita && climaColheita.chanceChuva < 0.5 ? 0.65
        : 1;
      const madura = !plantada ||
        (Date.now() - plantada.plantedAt) / 1000 * (pertoDaAguaColheita ? 2 : 1) * fatorColheita >= cropColhida.growSeconds;
      this.setBlockLocal(x, y, z, BLOCK_IDS.AIR);
      // Milho tem 2 blocos: colher um tira o outro junto.
      if (prevId === BLOCK_IDS.CROP_MILHO) {
        if (this.getBlockAt(x, y + 1, z) === BLOCK_IDS.CROP_MILHO) {
          this.setBlockLocal(x, y + 1, z, BLOCK_IDS.AIR);
        }
        if (this.getBlockAt(x, y - 1, z) === BLOCK_IDS.CROP_MILHO) {
          this.setBlockLocal(x, y - 1, z, BLOCK_IDS.AIR);
        }
      }
      this.plantacoes.delete(chavePlantacao);
      this.salvarPlantacoes();
      soundEngine.playBreak();
      this.addExhaustion(0.01);
      this.spawnBlockDebris(x, y, z, prevId, 10);
      if (madura) {
        this.spawnDroppedItem(cropColhida.foodId, cropColhida.foodCount, x + 0.5, y + 0.6, z + 0.5, 0.2, 2.4, 0.1, true);
        this.spawnDroppedItem(cropColhida.seedId, 1 + Math.floor(Math.random() * 2), x + 0.5, y + 0.8, z + 0.5, -0.2, 2.8, -0.1, true);
        if (cropColhida.cropBlock === BLOCK_IDS.CROP_MILHO && Math.random() < 0.6) {
          // Milho alto da farm de cana tambem rende cana-de-acucar
          // (papel, acucar, bolo e biscoito no Guia de Craft).
          this.spawnDroppedItem(ITEM_IDS.CANA_ACUCAR, 1, x + 0.5, y + 0.9, z + 0.5, 0.25, 2.6, -0.15, true);
        }
        this.callbacks.onPlayerStatusMsg?.(
          `Colheu ${cropColhida.name} (x${cropColhida.foodCount}) + sementes para replantar!`,
        );
      } else {
        this.spawnDroppedItem(cropColhida.seedId, 1, x + 0.5, y + 0.6, z + 0.5, 0, 2.2, 0, true);
        this.callbacks.onPlayerStatusMsg?.(
          `O ${cropColhida.name} ainda estava verde — voltou só a semente. Espere crescer até a cor da comida aparecer.`,
        );
      }
      this.sendWs({ type: 'block:set', x, y, z, blockId: BLOCK_IDS.AIR });
      return;
    }
    // Bambu igual Minecraft: quebrar um gomo derruba o talo
    // inteiro de cima, cada gomo vira 1 bambu no chao. O toco
    // que fica embaixo volta a crescer.
    if (prevId === BLOCK_IDS.BAMBU_GRANDE) {
      let gomos = 0;
      let gy = y;
      while (this.getBlockAt(x, gy, z) === BLOCK_IDS.BAMBU_GRANDE) {
        this.setBlockLocal(x, gy, z, BLOCK_IDS.AIR);
        this.sendWs({ type: 'block:set', x, y: gy, z, blockId: BLOCK_IDS.AIR });
        gomos++;
        gy++;
      }
      let baseBambu = y - 1;
      while (baseBambu > WORLD_Y_MIN && this.getBlockAt(x, baseBambu - 1, z) === BLOCK_IDS.BAMBU_GRANDE) baseBambu--;
      if (this.getBlockAt(x, baseBambu, z) === BLOCK_IDS.BAMBU_GRANDE) {
        this.plantacoes.set(this.chavePlantacao(x, baseBambu, z), {
          cropBlock: BLOCK_IDS.BAMBU_GRANDE,
          plantedAt: Date.now(),
        });
        this.salvarPlantacoes();
      }
      soundEngine.playBreak();
      this.addExhaustion(0.01);
      this.spawnBlockDebris(x, y, z, prevId, 10);
      this.spawnDroppedItem(BLOCK_IDS.BAMBU_GRANDE, gomos, x + 0.5, y + 0.6, z + 0.5, 0.2, 2.4, 0.1, true);
      this.callbacks.onPlayerStatusMsg?.(
        `🎋 Colheu ${gomos} bambu! Planta de novo na terra/grama que ele cresce alto, e vira tábuas no Crafting.`,
      );
      return;
    }
    // Colher cana: o gomo quebrado e os de cima caem como item
    // (1 cana por gomo), igual Minecraft. O toco que fica continua
    // crescendo se a plantacao estiver registrada na base.
    if (prevId === BLOCK_IDS.CANA_ACUCAR_BLOCO) {
      let gomos = 0;
      let gy = y;
      while (this.getBlockAt(x, gy, z) === BLOCK_IDS.CANA_ACUCAR_BLOCO) {
        this.setBlockLocal(x, gy, z, BLOCK_IDS.AIR);
        this.sendWs({ type: 'block:set', x, y: gy, z, blockId: BLOCK_IDS.AIR });
        gomos++;
        gy++;
      }
      // Toco que ficou embaixo volta a crescer (cana natural tambem).
      let baseCana = y - 1;
      while (baseCana > 0 && this.getBlockAt(x, baseCana - 1, z) === BLOCK_IDS.CANA_ACUCAR_BLOCO) baseCana--;
      if (this.getBlockAt(x, baseCana, z) === BLOCK_IDS.CANA_ACUCAR_BLOCO) {
        this.plantacoes.set(this.chavePlantacao(x, baseCana, z), {
          cropBlock: BLOCK_IDS.CANA_ACUCAR_BLOCO,
          plantedAt: Date.now(),
        });
        this.salvarPlantacoes();
      }
      soundEngine.playBreak();
      this.addExhaustion(0.01);
      this.spawnBlockDebris(x, y, z, prevId, 10);
      this.spawnDroppedItem(ITEM_IDS.CANA_ACUCAR, gomos, x + 0.5, y + 0.6, z + 0.5, 0.2, 2.4, 0.1, true);
      this.callbacks.onPlayerStatusMsg?.(
        `🎋 Colheu ${gomos} cana-de-açúcar! Vira açúcar e papel no Crafting.`,
      );
      return;
    }
    this.setBlockLocal(x, y, z, BLOCK_IDS.AIR);
    soundEngine.playBreak();
    this.addExhaustion(0.01);
    // Ferramenta na mão gasta durabilidade ao quebrar bloco.
    const ferramenta = getItemInfo(this.heldBlock);
    if (ferramenta && ['pickaxe', 'axe', 'shovel', 'sword'].includes(ferramenta.kind)) {
      this.gastarDurabilidade(this.heldBlock);
    }
    this.spawnBlockDebris(x, y, z, prevId, 12);
    if (prevId !== BLOCK_IDS.AIR && prevId !== BLOCK_IDS.WATER) {
      const spec = BLOCK_MINING[prevId];
      const tierFaltando = this.picaretaFracaPara(prevId);
      if (tierFaltando > 0) {
        // Igual ao Minecraft: picareta fraca quebra, mas NÃO dropa.
        this.callbacks.onMiningBlocked?.(
          `Quebrou sem dropar! Esse minério só dropa com ${this.nomePicaretaExigida(tierFaltando)} ou melhor.`,
        );
      } else {
      // Toque Suave: o bloco dropa ele mesmo; Fortuna: minério
      // dropa mais (extra aleatório até o nível).
      const nvFortuna = this.nivelEnc(this.heldBlock, 'fortuna');
      const toqueSuave = this.temEncantamento(this.heldBlock, 'toque_suave');
      const dropItem = toqueSuave ? prevId : (spec?.dropItemId ?? prevId);
      const ehMinerio = Boolean(spec?.dropItemId && spec.dropItemId !== prevId);
      const qtdDropBloco = prevId === BLOCK_IDS.BRASA_VIVA_ORE && !toqueSuave
        ? 2 + Math.floor(Math.random() * 3) +
          (nvFortuna > 0 ? Math.floor(Math.random() * (nvFortuna + 1)) : 0)
        : ehMinerio && nvFortuna > 0 && !toqueSuave
          ? 1 + Math.floor(Math.random() * (nvFortuna + 1))
          : 1;
      if (ehMinerio) this.aplicarRemendo();
      this.spawnDroppedItem(
        dropItem,
        qtdDropBloco,
        x + 0.5,
        y + 0.5,
        z + 0.5,
        (Math.random() - 0.5) * 0.4,
        0,
        (Math.random() - 0.5) * 0.4,
        true,
      );
      }
      if (
        (prevId === BLOCK_IDS.GRASS || prevId === BLOCK_IDS.LEAVES_GREEN ||
          prevId === BLOCK_IDS.LEAVES_IPE_YELLOW || prevId === BLOCK_IDS.LEAVES_IPE_PURPLE) &&
        Math.random() < 0.18
      ) {
        // Semente aleatória de alguma comida, para começar a plantação.
        const sorteada = CROPS[Math.floor(Math.random() * CROPS.length)];
        this.spawnDroppedItem(sorteada.seedId, 1, x + 0.5, y + 0.7, z + 0.5, 0.15, 2.0, 0.1, true);
      }
      // Folha quebrada dropa a muda DAQUELA arvore/bioma (Minecraft):
      // ipe amarelo/roxo pela cor da folha; folha verde pela arvore
      // tipica do bioma onde ela estava.
      if (ehFolhaArvore(prevId) && Math.random() < 0.14) {
        this.spawnDroppedItem(this.mudaDaFolha(x, z, prevId), 1, x + 0.5, y + 0.6, z + 0.5, 0.1, 0, 0.1, true);
      }
      if ((prevId === BLOCK_IDS.LEAVES_GREEN || prevId === BLOCK_IDS.LEAVES_IPE_YELLOW ||
           prevId === BLOCK_IDS.LEAVES_IPE_PURPLE) && Math.random() < 0.08) {
        // Maca cai da folha igual ao Minecraft (vira Maca Dourada com ouro).
        this.spawnDroppedItem(ITEM_IDS.MACA, 1, x + 0.5, y + 0.6, z + 0.5, -0.1, 0, 0.15, true);
      }
      if ((prevId === BLOCK_IDS.LEAVES_GREEN || prevId === BLOCK_IDS.LOG_PALM) && Math.random() < 0.24) {
        this.spawnDroppedItem(ITEM_IDS.COCO_VERDE, 1, x + 0.5, y + 0.6, z + 0.5, 0.2, 0, -0.1, true);
        if (prevId === BLOCK_IDS.LOG_PALM && Math.random() < 0.5) {
          this.spawnDroppedItem(ITEM_IDS.MUDA_COQUEIRO, 1, x + 0.5, y + 0.8, z + 0.5, -0.1, 0, 0.1, true);
        }
      } else if (prevId === BLOCK_IDS.SAND && y <= WATER_LEVEL && Math.random() < 0.25) {
        this.spawnDroppedItem(ITEM_IDS.RAW_FISH, 1, x + 0.5, y + 0.7, z + 0.5, -0.2, 0, 0.1, true);
      }
    }
    this.sendWs({ type: 'block:set', x, y, z, blockId: BLOCK_IDS.AIR });
  }

  private breakTargetBlockInstant() {
    if (this.morto) return;
    this.handSwing = 1.0;
    if (this.tryAttackMob()) return;
    if (!this.targetBlock) return;
    const { x, y, z } = this.targetBlock;
    const prevId = this.getBlockAt(x, y, z);
    // Só a rocha-mãe não quebra. A trava antiga era "y <= 1" (quando
    // o fundo era Y 0); com a caverna funda (rocha-mãe em Y -24) ela
    // impedia quebrar cama/baú/tocha e qualquer bloco lá embaixo.
    if (prevId === BLOCK_IDS.AIR || prevId === BLOCK_IDS.WATER || prevId === BLOCK_IDS.ROCHA_MAE) return;
    const spec = BLOCK_MINING[prevId] ?? { hardness: 0.7, preferredTool: 'any', minPickaxeTier: 0 };
    const tool = getItemInfo(this.heldBlock);
    if (!this.creativeMode && spec.minPickaxeTier > 0 && (!tool || tool.kind !== 'pickaxe' || tool.tier < spec.minPickaxeTier)) {
      soundEngine.playMiningHit();
      this.callbacks.onMiningBlocked?.(
        `Esse minério só dropa com ${this.nomePicaretaExigida(spec.minPickaxeTier)} ou melhor! Segurando o botão ele quebra devagar, mas sem dropar nada.`,
      );
      return;
    }
    this.finishBreakBlock(x, y, z, prevId);
  }

  /**
   * Cama de casa na mira e perto do jogador (para quebrar segurando o
   * botão de quebrar, igual a um bloco). A cama é um modelo 3D visual,
   * não um bloco — por isso ela tem este caminho próprio de quebra.
   */
  private camaNaMira(): { casaId: string; x: number; z: number } | null {
    if (this.dimension !== 'overworld' || this.modoSelecao !== 'nenhum') return null;
    const alvo = this.pickCasaOuCama(window.innerWidth / 2, window.innerHeight / 2);
    if (!alvo || alvo.tipo !== 'cama') return null;
    const casa = listarCasasDaVila().find((c) => c.id === alvo.casaId);
    if (!casa) return null;
    const pos = posicaoCama(casa);
    if (Math.hypot(this.pos.x - pos.x, this.pos.z - pos.z) > 5) return null;
    return { casaId: casa.id, x: pos.x, z: pos.z };
  }

  /** Quebra a cama da casa: ela some e o jogador pega o item da cama. */
  private quebrarCama(casaId: string, x: number, z: number) {
    this.camasQuebradas.add(casaId);
    this.salvarCamasQuebradas();
    const group = this.bedMeshes.get(casaId);
    if (group) group.visible = false;
    soundEngine.playBreak();
    this.addExhaustion(0.01);
    this.spawnBlockDebris(Math.floor(x), BASE_GROUND_Y + 1, Math.floor(z), BLOCK_IDS.BED, 12);
    this.spawnDroppedItem(BLOCK_IDS.BED, 1, x, BASE_GROUND_Y + 1.6, z, 0, 1.2, 0, true);
    this.callbacks.onBedBroken?.(casaId);
  }

  private updateMining(dt: number) {
    const isMining = (this.miningHeld || this.toqueQuebrando) && !this.morto && !this.menuOpen && !this.chatFocused && !this.activeVehicleId;
    // Cama na mira: segurar o botão de quebrar quebra a cama (dureza 1,
    // igual ao bloco Cama Brasileira; machado quebra mais rápido).
    if (isMining) {
      const cama = this.camaNaMira();
      if (cama) {
        const key = `cama:${cama.casaId}`;
        if (key !== this.miningTargetKey) {
          this.miningTargetKey = key;
          this.mineProgress = 0;
          this.mineHitTimer = 0;
        }
        const tool = getItemInfo(this.heldBlock);
        let speedMult = 1.0;
        if (this.creativeMode) speedMult = 12;
        else if (tool && tool.kind === 'axe') speedMult = tool.miningSpeed;
        this.mineProgress += dt * speedMult;
        this.mineHitTimer -= dt;
        if (this.mineHitTimer <= 0) {
          this.mineHitTimer = 0.17;
          this.handSwing = 0.85;
          soundEngine.playMiningHit();
          this.spawnBlockDebris(Math.floor(cama.x), BASE_GROUND_Y + 1, Math.floor(cama.z), BLOCK_IDS.BED, 3);
        }
        const stage = Math.min(9, Math.max(0, Math.floor(this.mineProgress * 10)));
        const crackMat = this.crackMesh.material as THREE.MeshBasicMaterial;
        if (crackMat.map !== this.crackTextures[stage]) {
          crackMat.map = this.crackTextures[stage];
          crackMat.needsUpdate = true;
        }
        this.crackMesh.scale.set(1.9, 0.62, 1.0);
        this.crackMesh.position.set(cama.x, BASE_GROUND_Y + 1.3, cama.z);
        this.crackMesh.visible = true;
        if (this.mineProgress >= 1) {
          this.mineProgress = 0;
          this.miningTargetKey = '';
          this.crackMesh.visible = false;
          this.quebrarCama(cama.casaId, cama.x, cama.z);
        }
        return;
      }
    }
    if (!isMining || !this.targetBlock) {
      const chaveGraca = this.targetBlock
        ? `${this.targetBlock.x},${this.targetBlock.y},${this.targetBlock.z}` : '';
      if (!isMining && this.mineProgress > 0 && chaveGraca &&
          chaveGraca === this.miningTargetKey &&
          performance.now() < this.mineracaoGracaAte) {
        return; // rachadura espera o proximo aperto no mesmo bloco
      }
      this.mineProgress = 0;
      this.miningTargetKey = '';
      this.crackMesh.visible = false;
      return;
    }

    const { x, y, z } = this.targetBlock;
    // Só a rocha-mãe não quebra (ver breakTargetBlockInstant): a
    // trava antiga "y <= 1" travava a quebra no fundo da caverna.
    if (this.getBlockAt(x, y, z) === BLOCK_IDS.ROCHA_MAE) {
      this.crackMesh.visible = false;
      return;
    }
    const key = `${x},${y},${z}`;
    if (key !== this.miningTargetKey) {
      this.miningTargetKey = key;
      this.mineProgress = 0;
      this.mineHitTimer = 0;
    }

    const blockId = this.getBlockAt(x, y, z);
    if (blockId === BLOCK_IDS.AIR || blockId === BLOCK_IDS.WATER) {
      this.crackMesh.visible = false;
      return;
    }

    const spec = BLOCK_MINING[blockId] ?? { hardness: 0.7, preferredTool: 'any', minPickaxeTier: 0 };
    const tool = getItemInfo(this.heldBlock);

    // Picareta fraca igual ao Minecraft: quebra bem devagar e não
    // dropa (o aviso aparece enquanto minera e ao quebrar).
    const tierFaltando = this.picaretaFracaPara(blockId);
    if (tierFaltando > 0) {
      const now = performance.now();
      if (now - this.blockedToastAt > 4000) {
        this.blockedToastAt = now;
        this.callbacks.onMiningBlocked?.(
          `⚠️ Esse minério só dropa com ${this.nomePicaretaExigida(tierFaltando)} ou melhor — com essa picareta ele quebra sem dropar nada!`,
        );
      }
    }

    let speedMult = 1.0;
    if (this.creativeMode) {
      speedMult = 12;
    } else if (tierFaltando > 0) {
      speedMult = 0.5;
    } else if (tool && (tool.kind === spec.preferredTool || (tool.kind === 'pickaxe' && spec.preferredTool === 'any'))) {
      speedMult = tool.miningSpeed;
    }

    // Eficiência: quebra bem mais rápido por nível.
    const nvEfic = this.nivelEnc(this.heldBlock, 'eficiencia');
    if (nvEfic > 0 && !this.creativeMode) speedMult *= 1 + nvEfic * 0.45;
    // Igual Minecraft: debaixo d'agua (cabeca submersa) e no ar sem
    // pisar no chao, quebrar e 5x mais lento. Criativo nao sofre.
    if (!this.creativeMode && this.isHeadUnderwater()) speedMult /= 5;
    else if (!this.creativeMode && !this.onGround && !this.isPlayerInWater() && !this.isFlying) speedMult /= 5;
    this.mineProgress += (dt * speedMult) / Math.max(0.18, spec.hardness);
    this.mineHitTimer -= dt;
    if (this.mineHitTimer <= 0) {
      this.mineHitTimer = this.heldBlock === ITEM_IDS.MOTOSSERRA ? 0.16 : 0.17;
      this.handSwing = 0.85;
      if (this.heldBlock === ITEM_IDS.MOTOSSERRA) soundEngine.playChainsaw();
      else soundEngine.playMiningHit();
      this.spawnBlockDebris(x, y, z, blockId, 3);
    }

    const stage = Math.min(9, Math.max(0, Math.floor(this.mineProgress * 10)));
    const crackMat = this.crackMesh.material as THREE.MeshBasicMaterial;
    if (crackMat.map !== this.crackTextures[stage]) {
      crackMat.map = this.crackTextures[stage];
      crackMat.needsUpdate = true;
    }
    const limRachadura = this.limitesDoBloco(blockId);
    this.crackMesh.scale.set(limRachadura.sx / 1.008, limRachadura.sy / 1.008, limRachadura.sz / 1.008);
    this.crackMesh.position.set(x + 0.5 + limRachadura.ox, y + 0.5 + limRachadura.oy, z + 0.5 + limRachadura.oz);
    this.crackMesh.visible = true;

    if (this.mineProgress >= 1) {
      this.mineProgress = 0;
      this.miningTargetKey = '';
      this.crackMesh.visible = false;
      this.finishBreakBlock(x, y, z, blockId);
    }
  }


  // --- Baldes: encher de água/lava e despejar ---
  /** Raio que para no primeiro bloco sólido OU fluido (o raycastVoxel ignora água). */
  private raycastBucketTarget(): { x: number; y: number; z: number; nx: number; ny: number; nz: number; blockId: number } | null {
    const eyeX = this.pos.x;
    const eyeY = this.pos.y + 1.62 - 0.36 * (this.agacharBlend * this.agacharBlend * (3 - 2 * this.agacharBlend));
    const eyeZ = this.pos.z;
    const cp = Math.cos(this.pitch);
    const dx = -Math.sin(this.yaw) * cp;
    const dy = Math.sin(this.pitch);
    const dz = -Math.cos(this.yaw) * cp;
    let prevBx = Math.floor(eyeX);
    let prevBy = Math.floor(eyeY);
    let prevBz = Math.floor(eyeZ);
    for (let t = 0.2; t <= 6.5; t += 0.05) {
      const bx = Math.floor(eyeX + dx * t);
      const by = Math.floor(eyeY + dy * t);
      const bz = Math.floor(eyeZ + dz * t);
      if (bx !== prevBx || by !== prevBy || bz !== prevBz) {
        const b = this.getBlockAt(bx, by, bz);
        if (b !== BLOCK_IDS.AIR) {
          return { x: bx, y: by, z: bz, nx: prevBx - bx, ny: prevBy - by, nz: prevBz - bz, blockId: b };
        }
        prevBx = bx; prevBy = by; prevBz = bz;
      }
    }
    return null;
  }

  /** Retorna true se havia balde na mão (clique consumido pelo balde). */
  private useBucket(): boolean {
    const main = this.heldBlock;
    const off = this.offhandItem;
    const isBucket = (id: number) =>
      id === ITEM_IDS.BUCKET || id === ITEM_IDS.WATER_BUCKET || id === ITEM_IDS.LAVA_BUCKET;
    const source: 'main' | 'offhand' | null = isBucket(main) ? 'main' : isBucket(off) ? 'offhand' : null;
    if (!source) return false;
    // BUG 19/12 (Gilberto): coletar agua botava a agua de volta no
    // bloco no MESMO toque. O toque no botao Colocar dispara
    // touchstart e o navegador ainda manda um mousedown sintetico
    // atras: o primeiro enche o balde, o segundo (ja com balde
    // cheio na mao) despeja de volta. Trava de 400 ms entre acoes
    // do balde: coletar so coleta; despejar so no toque seguinte,
    // de proposito. Vale toque, mouse, tecla e controle.
    const agoraBalde = performance.now();
    if (agoraBalde - this.ultimoBaldeEm < 400) return true;
    const held = source === 'main' ? main : off;
    this.handSwing = 1.0;
    // MLG DE AGUA (pedido do Gilberto): caindo rapido de lugar alto e
    // mirando pra baixo, o balde despeja a agua no chao EMBAIXO dele
    // mesmo se o chao ainda esta um pouco fora do alcance normal -
    // timing justo no celular (toque/Colocar) e no mouse/controle.
    if (held === ITEM_IDS.WATER_BUCKET && !this.onGround && this.vel.y < -7 && this.pitch < -0.45) {
      const bx = Math.floor(this.pos.x);
      const bz = Math.floor(this.pos.z);
      for (let yy = Math.floor(this.pos.y) - 1; yy >= Math.max(WORLD_Y_MIN + 1, Math.floor(this.pos.y) - 13); yy--) {
        const b = this.getBlockAt(bx, yy, bz);
        if (b === BLOCK_IDS.AIR || b === BLOCK_IDS.WATER) continue;
        if (b === BLOCK_IDS.ROCHA_MAE) break;
        const ty = yy + 1;
        const existente = this.getBlockAt(bx, ty, bz);
        if (existente !== BLOCK_IDS.AIR && existente !== BLOCK_IDS.WATER) break;
        if (this.ehCelulaDeCaverna(bx, ty, bz)) break;
        if (this.callbacks.onBucketSwap && !this.callbacks.onBucketSwap(held, ITEM_IDS.BUCKET, source)) return true;
        this.fluidCells.delete(`${bx},${ty},${bz}`);
        this.setBlockLocal(bx, ty, bz, BLOCK_IDS.WATER);
        this.sendWs({ type: 'block:set', x: bx, y: ty, z: bz, blockId: BLOCK_IDS.WATER });
        this.agendarFluido(bx, ty, bz, BLOCK_IDS.WATER);
        soundEngine.playSplash();
        this.ultimoBaldeEm = agoraBalde;
        this.mlgAguaAte = performance.now() + 2500;
        this.callbacks.onPlayerStatusMsg?.('💧 MLG DE ÁGUA! Pousa na água sem dano!');
        return true;
      }
    }
    const target = this.raycastBucketTarget();

    if (held === ITEM_IDS.BUCKET) {
      // Encher: mirando direto na água ou na lava
      if (target && (target.blockId === BLOCK_IDS.WATER || target.blockId === BLOCK_IDS.LAVA)) {
        const fullId = target.blockId === BLOCK_IDS.WATER ? ITEM_IDS.WATER_BUCKET : ITEM_IDS.LAVA_BUCKET;
        if (this.callbacks.onBucketSwap && !this.callbacks.onBucketSwap(held, fullId, source)) return true;
        this.ultimoBaldeEm = agoraBalde;
        this.setBlockLocal(target.x, target.y, target.z, BLOCK_IDS.AIR);
        this.sendWs({ type: 'block:set', x: target.x, y: target.y, z: target.z, blockId: BLOCK_IDS.AIR });
        soundEngine.playSplash();
        this.callbacks.onPlayerStatusMsg?.(fullId === ITEM_IDS.WATER_BUCKET ? '🪣 Balde cheio de água!' : '🪣 Balde cheio de lava!');
      } else {
        this.callbacks.onPlayerStatusMsg?.('Mire na água ou na lava e clique para encher o balde.');
      }
      return true;
    }

    // Despejar: na célula ao lado do bloco mirado (ou na própria célula do fluido mirado)
    const fluidId = held === ITEM_IDS.WATER_BUCKET ? BLOCK_IDS.WATER : BLOCK_IDS.LAVA;
    if (!target) {
      this.callbacks.onPlayerStatusMsg?.('Mire num bloco ou no chão para despejar.');
      return true;
    }
    const tx = target.blockId === BLOCK_IDS.WATER || target.blockId === BLOCK_IDS.LAVA ? target.x : target.x + target.nx;
    const ty = target.blockId === BLOCK_IDS.WATER || target.blockId === BLOCK_IDS.LAVA ? target.y : target.y + target.ny;
    const tz = target.blockId === BLOCK_IDS.WATER || target.blockId === BLOCK_IDS.LAVA ? target.z : target.z + target.nz;
    if (ty <= WORLD_Y_MIN || ty >= WORLD_HEIGHT - 1) return true;
    // Nada em cima da rocha-mae: nem despejar balde nela.
    if (target.blockId === BLOCK_IDS.ROCHA_MAE ||
        this.getBlockAt(tx, ty - 1, tz) === BLOCK_IDS.ROCHA_MAE) {
      this.avisarRochaMae();
      return true;
    }
    const existing = this.getBlockAt(tx, ty, tz);
    if (existing !== BLOCK_IDS.AIR && existing !== BLOCK_IDS.WATER && existing !== BLOCK_IDS.LAVA) {
      this.callbacks.onPlayerStatusMsg?.('Não dá para despejar aí — mire num lugar livre.');
      return true;
    }
    // Caverna seca por completo: nem o balde põe água dentro da caverna
    // (o balde continua cheio; na superfície e em buraco aberto, normal).
    if (fluidId === BLOCK_IDS.WATER && this.ehCelulaDeCaverna(tx, ty, tz)) {
      this.callbacks.onPlayerStatusMsg?.('Na caverna não fica água — despeja na superfície!');
      return true;
    }
    if (this.callbacks.onBucketSwap && !this.callbacks.onBucketSwap(held, ITEM_IDS.BUCKET, source)) return true;
    // Despejado do balde = FONTE (sem registro de nível), igual ao
    // Minecraft: a física nova faz ela escorrer para baixo e para os
    // lados com o nível baixando conforme se afasta.
    this.ultimoBaldeEm = agoraBalde;
    this.fluidCells.delete(`${tx},${ty},${tz}`);
    this.setBlockLocal(tx, ty, tz, fluidId);
    this.sendWs({ type: 'block:set', x: tx, y: ty, z: tz, blockId: fluidId });
    soundEngine.playSplash();
    if (fluidId === BLOCK_IDS.WATER && !this.onGround && this.vel.y < -7) {
      this.mlgAguaAte = performance.now() + 2500;
    }
    this.callbacks.onPlayerStatusMsg?.(fluidId === BLOCK_IDS.WATER ? '🪣 Você despejou a água!' : '🪣 Você despejou a lava!');
    this.agendarFluido(tx, ty, tz, fluidId);
    return true;
  }

  /**
   * O jogador está com algo de COLOCAR/USAR no chão na mão (bloco
   * colocável como fornalha/baú/cama, semente, enxada ou balde)?
   * Nesse caso o clique/botão de colocar é intenção de colocar: ele
   * COLOCA o bloco e nunca abre baú/fornalha que esteja perto ou na
   * mira (bug: botar a fornalha do lado do baú abria o baú). Abrir
   * baú continua no toque/clique direto nele e no E/botão [E].
   */
  private temItemDeColocarNaMao(): boolean {
    const main = getItemInfo(this.heldBlock);
    const off = getItemInfo(this.offhandItem);
    const balde = (id: number) =>
      id === ITEM_IDS.BUCKET || id === ITEM_IDS.WATER_BUCKET || id === ITEM_IDS.LAVA_BUCKET;
    return Boolean(
      main?.placeable ||
        off?.placeable ||
        main?.seedCropBlock ||
        ehMudaArvore(this.heldBlock) ||
        this.heldBlock === ITEM_IDS.FARINHA_OSSO ||
        this.heldBlock === ITEM_IDS.ESCUDO_CAIPIRA ||
        this.heldBlock === ITEM_IDS.ENXADA ||
        balde(this.heldBlock) ||
        balde(this.offhandItem),
    );
  }

  /** Aviso curto (com respiro) de que nada vai em cima da rocha-mae. */
  private avisarRochaMae() {
    const agora = performance.now();
    if (agora - this.avisoRochaMaeEm < 1800) return;
    this.avisoRochaMaeEm = agora;
    this.callbacks.onPlayerStatusMsg?.('🪨 Na rocha-mãe não coloca nada! Coloca em cima da pedra profunda do lado.');
  }

  private placeBlockAtTarget() {
    if (this.morto) return;
    // Face fresca no clique/toque: sem isso valia a mira do quadro
    // anterior e o bloco ia pra cima em vez da face mirada (20/12).
    if (!this.activeVehicleId) this.targetBlock = this.raycastVoxel();
    // Balde na mão: o clique de usar enche (água/lava) ou despeja, não coloca bloco.
    if (this.useBucket()) return;
    // Escudo Caipira na mao: perto de um guardiao, MELHORA ele
    // (nivel +, mais vida e dano); perto dos aldeoes sem guardiao,
    // CRIA um Guardiao Caipira pra proteger eles.
    if (this.heldBlock === ITEM_IDS.ESCUDO_CAIPIRA) {
      const perto = this.guardioes.find((g) => Math.hypot(g.x - this.pos.x, g.z - this.pos.z) < 6);
      if (perto) {
        if (!this.callbacks.onBlockPlaced(this.heldBlock, 'main')) return;
        perto.nivel = Math.min(5, perto.nivel + 1);
        perto.maxHp += 60;
        perto.hp = perto.maxHp;
        perto.rig.group.scale.setScalar(1 + (perto.nivel - 1) * 0.08);
        this.spawnBlockDebris(perto.x, perto.y + 1.6, perto.z, BLOCK_IDS.GOLD_ORE, 14);
        soundEngine.playLevelUp?.();
        this.callbacks.onPlayerStatusMsg?.(`🌾 Guardião Caipira melhorado pro nível ${perto.nivel}! Mais vida e mais dano protegendo os aldeões.`);
        return;
      }
      const aldeaoPerto = this.npcs.some((n) => Math.hypot(n.x - this.pos.x, n.z - this.pos.z) < 18);
      if (aldeaoPerto && this.dimension === 'overworld' && !this.servidor) {
        if (!this.callbacks.onBlockPlaced(this.heldBlock, 'main')) return;
        const gx = Math.floor(this.pos.x) + 2;
        const gz = Math.floor(this.pos.z);
        this.criarGuardiaoCaipira(gx, gz);
        this.spawnBlockDebris(gx, this.pos.y + 1.4, gz, BLOCK_IDS.GOLD_ORE, 16);
        soundEngine.playLevelUp?.();
        this.callbacks.onPlayerStatusMsg?.('🌾 Um Guardião Caipira nasceu pra proteger os aldeões! Ele só ataca inimigos e quem provocar ele primeiro.');
        return;
      }
      this.callbacks.onPlayerStatusMsg?.('🌾 Escudo Caipira: usa perto dos aldeões pra criar um Guardião Caipira, ou perto de um guardião pra melhorar ele.');
      return;
    }
    // Mirando numa cama colocada: usar = clicar nela (spawn/dormir) —
    // mas só sem item de colocar na mão; com fornalha/bloco na mão, o
    // clique coloca o bloco em vez de marcar spawn.
    if (this.alternarPortaNaMira()) return;
    if (!this.temItemDeColocarNaMao() && this.camaColocadaNaMira()) return;
    this.handSwing = 1.0;
    // MLG DE CAMA (pedido do Gilberto): caindo rapido com a cama na
    // mao e mirando pra baixo, a cama vai pro chao EMBAIXO dele
    // (2 blocos na direcao que ele olha) e amortece a queda.
    if ((this.heldBlock === BLOCK_IDS.BED || this.offhandItem === BLOCK_IDS.BED)
      && !this.onGround && this.vel.y < -7 && this.pitch < -0.45) {
      const fonteCama: 'main' | 'offhand' = this.heldBlock === BLOCK_IDS.BED ? 'main' : 'offhand';
      const bx = Math.floor(this.pos.x);
      const bz = Math.floor(this.pos.z);
      const fx = -Math.sin(this.yaw);
      const fz = -Math.cos(this.yaw);
      const dx = Math.abs(fx) >= Math.abs(fz) ? Math.sign(fx) : 0;
      const dz = dx === 0 ? Math.sign(fz) : 0;
      for (let yy = Math.floor(this.pos.y) - 1; yy >= Math.max(WORLD_Y_MIN + 1, Math.floor(this.pos.y) - 13); yy--) {
        const b = this.getBlockAt(bx, yy, bz);
        if (b === BLOCK_IDS.AIR || b === BLOCK_IDS.WATER) continue;
        if (b === BLOCK_IDS.ROCHA_MAE) break;
        const ty = yy + 1;
        const livre = (cx: number, cz: number) =>
          this.getBlockAt(cx, ty, cz) === BLOCK_IDS.AIR &&
          this.getBlockAt(cx, ty - 1, cz) !== BLOCK_IDS.AIR &&
          this.getBlockAt(cx, ty - 1, cz) !== BLOCK_IDS.WATER &&
          this.getBlockAt(cx, ty - 1, cz) !== BLOCK_IDS.ROCHA_MAE;
        if (!livre(bx, bz) || !livre(bx + dx, bz + dz)) break;
        if (!this.callbacks.onBlockPlaced(BLOCK_IDS.BED, fonteCama)) return;
        this.setBlockLocal(bx, ty, bz, BLOCK_IDS.BED);
        this.setBlockLocal(bx + dx, ty, bz + dz, BLOCK_IDS.BED_CABECEIRA);
        this.sendWs({ type: 'block:set', x: bx, y: ty, z: bz, blockId: BLOCK_IDS.BED });
        this.sendWs({ type: 'block:set', x: bx + dx, y: ty, z: bz + dz, blockId: BLOCK_IDS.BED_CABECEIRA });
        soundEngine.playPlace();
        this.mlgCamaAte = performance.now() + 2500;
        this.callbacks.onPlayerStatusMsg?.('🛏️ MLG DE CAMA! Pousa nela sem dano!');
        return;
      }
    }
    if (!this.targetBlock) return;
    // Isqueiro na mao (principal ou esquerda) mirando numa TNT:
    // acende o pavio. Sem TNT na mira, avisa como usar.
    if (this.heldBlock === ITEM_IDS.ISQUEIRO || this.offhandItem === ITEM_IDS.ISQUEIRO) {
      const { x, y, z } = this.targetBlock;
      const alvo = this.getBlockAt(x, y, z);
      this.handSwing = 1.0;
      if (ehTntAcesa(alvo)) {
        this.callbacks.onPlayerStatusMsg?.('🧨 Essa TNT já tá acesa! Corre!');
      } else if (ehTnt(alvo)) {
        this.acenderTnt(x, y, z, alvo === BLOCK_IDS.TNT_FORTE ? 4 : 3);
      } else {
        this.callbacks.onPlayerStatusMsg?.('🔥 Isqueiro: mira numa TNT Média ou Forte colocada e usa pra acender o pavio!');
      }
      return;
    }
    // Pedido do Gilberto: NADA em cima da rocha-mae (bedrock do
    // fundo) - nem bloco, nem tocha, nem bau, nem cama. Mirando
    // nela (qualquer face) ou com a celula de destino bem em cima
    // dela, nao coloca e nao gasta o item. Em cima da pedra
    // profunda normal, encostado de lado, continua normal. O que
    // ja estava colocado la antes continua no save, sem apagar.
    if (this.temItemDeColocarNaMao() ||
        this.heldBlock === ITEM_IDS.MONTADOR_TELHADO ||
        this.offhandItem === ITEM_IDS.MONTADOR_TELHADO) {
      const destinoX = this.targetBlock.x + this.targetBlock.nx;
      const destinoY = this.targetBlock.y + this.targetBlock.ny;
      const destinoZ = this.targetBlock.z + this.targetBlock.nz;
      if (this.getBlockAt(this.targetBlock.x, this.targetBlock.y, this.targetBlock.z) === BLOCK_IDS.ROCHA_MAE ||
          this.getBlockAt(destinoX, destinoY - 1, destinoZ) === BLOCK_IDS.ROCHA_MAE) {
        this.avisarRochaMae();
        return;
      }
    }
    // Montador de Telhado na mao: clique monta a previa do telhado
    // inteiro da casa mirada (nao coloca bloco solto).
    if (this.heldBlock === ITEM_IDS.MONTADOR_TELHADO ||
        (this.offhandItem === ITEM_IDS.MONTADOR_TELHADO &&
         !getItemInfo(this.heldBlock)?.placeable)) {
      this.usarMontadorTelhado();
      return;
    }
    // Semente na mão: planta na terra arada (ou na terra/grama da
    // plantação). Enxada na mão: ara a terra/grama mirando nela.
    const heldInfo = getItemInfo(this.heldBlock);
    // Muda de árvore na mão: planta na grama/terra e cresce virando
    // árvore de verdade, igual ao Minecraft. Farinha de osso na mão
    // mirando na muda faz crescer mais rápido.
    if (ehMudaArvore(this.heldBlock) || this.heldBlock === ITEM_IDS.FARINHA_OSSO) {
      const { x, y, z } = this.targetBlock;
      const alvo = this.getBlockAt(x, y, z);
      if (this.heldBlock === ITEM_IDS.FARINHA_OSSO) {
        // Farinha de osso igual Minecraft (pedido do Gilberto):
        // muda de arvore, plantacao e cana-de-acucar crescem.
        // Broto/cana nao sao solidos: a mira atravessa e acerta o
        // bloco de baixo. Vale tambem a celula de cima do alvo.
        let fx = x, fy = y, fz = z;
        if (!this.plantacoes.has(this.chavePlantacao(x, y, z)) &&
            this.getBlockAt(x, y, z) !== BLOCK_IDS.CANA_ACUCAR_BLOCO &&
            (this.plantacoes.has(this.chavePlantacao(x, y + 1, z)) ||
             this.getBlockAt(x, y + 1, z) === BLOCK_IDS.CANA_ACUCAR_BLOCO)) {
          fy = y + 1;
        }
        const chave = this.chavePlantacao(fx, fy, fz);
        const plantada = this.plantacoes.get(chave);
        const gastar = () => this.callbacks.onBlockPlaced(this.heldBlock, 'main');
        if (plantada && plantada.cropBlock < 0) {
          if (!gastar()) return;
          plantada.plantedAt -= 45000;
          this.salvarPlantacoes();
          this.spawnBlockDebris(fx, fy, fz, BLOCK_IDS.LEAVES_GREEN, 10);
          soundEngine.playPlace();
          this.callbacks.onPlayerStatusMsg?.('🦴 Farinha de osso! A muda vai crescer bem mais rápido.');
          this.plantacaoTimer = 0;
        } else if (this.getBlockAt(fx, fy, fz) === BLOCK_IDS.CANA_ACUCAR_BLOCO) {
          // Cana: sobe um gomo na hora (ate 3 de altura)
          let base = fy;
          while (this.getBlockAt(fx, base - 1, fz) === BLOCK_IDS.CANA_ACUCAR_BLOCO) base--;
          let topo = fy;
          while (this.getBlockAt(fx, topo + 1, fz) === BLOCK_IDS.CANA_ACUCAR_BLOCO) topo++;
          if (topo - base + 1 >= 3 || this.getBlockAt(fx, topo + 1, fz) !== BLOCK_IDS.AIR) {
            this.callbacks.onPlayerStatusMsg?.('🎋 Essa cana já tá no tamanho máximo (3 gomos).');
            return;
          }
          if (!gastar()) return;
          this.setBlockLocal(fx, topo + 1, fz, BLOCK_IDS.CANA_ACUCAR_BLOCO);
          this.sendWs({ type: 'block:set', x: fx, y: topo + 1, z: fz, blockId: BLOCK_IDS.CANA_ACUCAR_BLOCO });
          this.plantacoes.set(this.chavePlantacao(fx, base, fz), {
            cropBlock: BLOCK_IDS.CANA_ACUCAR_BLOCO, plantedAt: Date.now(),
          });
          this.salvarPlantacoes();
          this.spawnBlockDebris(fx, topo + 1, fz, BLOCK_IDS.LEAVES_GREEN, 8);
          soundEngine.playPlace();
          this.callbacks.onPlayerStatusMsg?.('🦴 Farinha de osso! A cana-de-açúcar cresceu um gomo!');
        } else if (plantada && plantada.cropBlock > 0 && CROP_BY_BLOCK[plantada.cropBlock]) {
          // Plantacao: avanca o crescimento na hora (broto -> planta)
          if (!gastar()) return;
          const crop = CROP_BY_BLOCK[plantada.cropBlock];
          plantada.plantedAt -= crop.growSeconds * 600;
          this.salvarPlantacoes();
          this.spawnBlockDebris(fx, fy, fz, BLOCK_IDS.LEAVES_GREEN, 10);
          soundEngine.playPlace();
          this.callbacks.onPlayerStatusMsg?.('🦴 Farinha de osso! A plantação cresceu!');
          this.plantacaoTimer = 0;
        } else {
          this.callbacks.onPlayerStatusMsg?.('A farinha de osso vai na muda, na plantação ou na cana-de-açúcar: mira nela e usa.');
        }
        return;
      }
      const soloOk = alvo === BLOCK_IDS.GRASS || alvo === BLOCK_IDS.DIRT || alvo === BLOCK_IDS.TERRA_ARADA;
      if (!soloOk || this.targetBlock.ny !== 1 || this.getBlockAt(x, y + 1, z) !== BLOCK_IDS.AIR) {
        this.callbacks.onPlayerStatusMsg?.('Para plantar a muda: mira no topo da grama ou da terra, com espaço livre em cima para a árvore crescer.');
        return;
      }
      if (!this.callbacks.onBlockPlaced(this.heldBlock, 'main')) return;
      this.setBlockLocal(x, y + 1, z, BLOCK_IDS.BROTO);
      // cropBlock negativo = muda de árvore (não é comida)
      this.plantacoes.set(this.chavePlantacao(x, y + 1, z), {
        cropBlock: -this.heldBlock,
        plantedAt: Date.now(),
      });
      this.salvarPlantacoes();
      soundEngine.playPlace();
      this.callbacks.onPlayerStatusMsg?.(
        `🌱 Muda de ${MUDAS_ARVORE[this.heldBlock]?.nome ?? 'árvore'} plantada! Cresce em etapas até virar árvore (farinha de osso acelera).`,
      );
      this.sendWs({ type: 'block:set', x, y: y + 1, z, blockId: BLOCK_IDS.BROTO });
      return;
    }
    if (heldInfo?.seedCropBlock || this.heldBlock === ITEM_IDS.ENXADA) {
      const { x, y, z } = this.targetBlock;
      const alvo = this.getBlockAt(x, y, z);
      if (this.heldBlock === ITEM_IDS.ENXADA) {
        if (alvo === BLOCK_IDS.GRASS || alvo === BLOCK_IDS.DIRT) {
          this.setBlockLocal(x, y, z, BLOCK_IDS.TERRA_ARADA);
          soundEngine.playPlace();
          this.callbacks.onPlayerStatusMsg?.('Terra arada! Agora plante uma semente nela.');
          this.sendWs({ type: 'block:set', x, y, z, blockId: BLOCK_IDS.TERRA_ARADA });
        } else {
          this.callbacks.onPlayerStatusMsg?.('A enxada ara grama ou terra. Mire no chão de grama/terra.');
        }
        return;
      }
      const crop = CROP_BY_SEED[this.heldBlock];
      const soloOk =
        alvo === BLOCK_IDS.TERRA_ARADA || alvo === BLOCK_IDS.DIRT || alvo === BLOCK_IDS.GRASS;
      if (!crop || !soloOk || this.targetBlock.ny !== 1) {
        this.callbacks.onPlayerStatusMsg?.(
          'Para plantar: are a terra com a enxada (ou use a terra da plantação) e mire no topo dela com a semente na mão.',
        );
        return;
      }
      if (this.getBlockAt(x, y + 1, z) !== BLOCK_IDS.AIR) return;
      if (!this.callbacks.onBlockPlaced(this.heldBlock, 'main')) return;
      // Nasce como broto e cresce em etapas até a planta pronta.
      this.setBlockLocal(x, y + 1, z, BLOCK_IDS.BROTO);
      this.plantacoes.set(this.chavePlantacao(x, y + 1, z), {
        cropBlock: crop.cropBlock,
        plantedAt: Date.now(),
      });
      this.salvarPlantacoes();
      soundEngine.playPlace();
      this.callbacks.onPlayerStatusMsg?.(
        `Semente de ${crop.name} plantada! Cresce em ~${crop.growSeconds}s (perto da água, mais rápido).`,
      );
      this.sendWs({ type: 'block:set', x, y: y + 1, z, blockId: BLOCK_IDS.BROTO });
      return;
    }
    // Bambu na mao: planta na grama/terra e cresce alto em
    // talo fino segmentado, igual Minecraft.
    if (this.heldBlock === BLOCK_IDS.BAMBU_GRANDE) {
      const { x, y, z } = this.targetBlock;
      const alvo = this.getBlockAt(x, y, z);
      const soloOk = alvo === BLOCK_IDS.GRASS || alvo === BLOCK_IDS.DIRT ||
        alvo === BLOCK_IDS.TERRA_ARADA || alvo === BLOCK_IDS.TERRA_VERMELHA ||
        alvo === BLOCK_IDS.BAMBU_GRANDE;
      if (!soloOk || this.targetBlock.ny !== 1 || this.getBlockAt(x, y + 1, z) !== BLOCK_IDS.AIR) {
        this.callbacks.onPlayerStatusMsg?.('Para plantar bambu: mira no topo da grama ou da terra, com espaço livre em cima pra ele crescer alto.');
        return;
      }
      if (!this.callbacks.onBlockPlaced(this.heldBlock, 'main')) return;
      this.setBlockLocal(x, y + 1, z, BLOCK_IDS.BAMBU_GRANDE);
      let baseBambu = y + 1;
      while (this.getBlockAt(x, baseBambu - 1, z) === BLOCK_IDS.BAMBU_GRANDE) baseBambu--;
      this.plantacoes.set(this.chavePlantacao(x, baseBambu, z), {
        cropBlock: BLOCK_IDS.BAMBU_GRANDE,
        plantedAt: Date.now(),
      });
      this.salvarPlantacoes();
      soundEngine.playPlace();
      this.callbacks.onPlayerStatusMsg?.('🎋 Bambu plantado! Ele cresce alto, gomo por gomo, igual Minecraft.');
      this.sendWs({ type: 'block:set', x, y: y + 1, z, blockId: BLOCK_IDS.BAMBU_GRANDE });
      return;
    }
    // Cana-de-acucar na mao: planta no chao do ladinho da agua e
    // cresce em gomos ate 3 de altura, igual Minecraft.
    if (this.heldBlock === ITEM_IDS.CANA_ACUCAR) {
      const { x, y, z } = this.targetBlock;
      const alvo = this.getBlockAt(x, y, z);
      const soloOk = alvo === BLOCK_IDS.GRASS || alvo === BLOCK_IDS.DIRT ||
        alvo === BLOCK_IDS.SAND || alvo === BLOCK_IDS.TERRA_ARADA ||
        alvo === BLOCK_IDS.TERRA_VERMELHA;
      const aguaDoLado =
        this.getBlockAt(x + 1, y, z) === BLOCK_IDS.WATER ||
        this.getBlockAt(x - 1, y, z) === BLOCK_IDS.WATER ||
        this.getBlockAt(x, y, z + 1) === BLOCK_IDS.WATER ||
        this.getBlockAt(x, y, z - 1) === BLOCK_IDS.WATER ||
        this.getBlockAt(x + 1, y + 1, z) === BLOCK_IDS.WATER ||
        this.getBlockAt(x - 1, y + 1, z) === BLOCK_IDS.WATER ||
        this.getBlockAt(x, y + 1, z + 1) === BLOCK_IDS.WATER ||
        this.getBlockAt(x, y + 1, z - 1) === BLOCK_IDS.WATER;
      if (!soloOk || this.targetBlock.ny !== 1 || this.getBlockAt(x, y + 1, z) !== BLOCK_IDS.AIR) {
        this.callbacks.onPlayerStatusMsg?.('Para plantar cana: mira no topo da grama, terra ou areia, com espaço livre em cima.');
        return;
      }
      if (!aguaDoLado) {
        this.callbacks.onPlayerStatusMsg?.('A cana precisa de água do ladinho! Planta encostada em rio, lago ou canal.');
        return;
      }
      if (!this.callbacks.onBlockPlaced(this.heldBlock, 'main')) return;
      this.setBlockLocal(x, y + 1, z, BLOCK_IDS.CANA_ACUCAR_BLOCO);
      this.plantacoes.set(this.chavePlantacao(x, y + 1, z), {
        cropBlock: BLOCK_IDS.CANA_ACUCAR_BLOCO,
        plantedAt: Date.now(),
      });
      this.salvarPlantacoes();
      soundEngine.playPlace();
      this.callbacks.onPlayerStatusMsg?.('🎋 Cana plantada! Ela cresce em gomos até 3 de altura.');
      this.sendWs({ type: 'block:set', x, y: y + 1, z, blockId: BLOCK_IDS.CANA_ACUCAR_BLOCO });
      return;
    }
    const mainInfo = getItemInfo(this.heldBlock);
    const offInfo = getItemInfo(this.offhandItem);
    let placeId = 0;
    let source: 'main' | 'offhand' = 'main';
    if (mainInfo?.placeable) {
      placeId = mainInfo.id;
      source = 'main';
    } else if (offInfo?.placeable) {
      placeId = offInfo.id;
      source = 'offhand';
    }
    if (!placeId) return;

    // Telhado novo estilo Hytale: item unico por material, peca
    // detectada pelos vizinhos (canto externo/interno, cumeeira,
    // topo plano, beiral ou reta), giro com R e inclinacao com Y.
    if (ehItemTelhado(placeId) || ehTelhado(placeId)) {
      const tx = this.targetBlock.x + this.targetBlock.nx;
      const ty = this.targetBlock.y + this.targetBlock.ny;
      const tz = this.targetBlock.z + this.targetBlock.nz;
      if (ty <= WORLD_Y_MIN || ty >= WORLD_HEIGHT - 1) return;
      const existente = this.getBlockAt(tx, ty, tz);
      if (existente !== BLOCK_IDS.AIR && existente !== BLOCK_IDS.WATER &&
          existente !== BLOCK_IDS.LAVA && existente !== BLOCK_IDS.BROTO) return;
      const pbx = Math.floor(this.pos.x);
      const pbz = Math.floor(this.pos.z);
      const pby = Math.floor(this.pos.y);
      if (tx === pbx && tz === pbz && (ty === pby || ty === pby + 1)) return;
      if (!this.callbacks.onBlockPlaced(placeId, source)) return;
      let blocoColocado: number;
      if (ehTelhado(placeId)) {
        // Item antigo que sobrou: vira bloco cheio equivalente.
        blocoColocado = telhadoEquivalente(placeId);
      } else {
        blocoColocado = inferirPecaTelhado({
          material: materialPorItemTelhado(placeId),
          inclinacao: this.telhadoInclinacao,
          direcaoOlhar: this.direcaoOlharTelhado(),
          giro: this.telhadoGiro,
          pecaForcada: this.telhadoPecaForcada,
          vizinhos: vizinhosTelhado(
            (x, y, z) => this.getBlockAt(x, y, z), tx, ty, tz,
          ),
          emCimaDeParede: Boolean(
            BLOCK_DEFS[this.getBlockAt(tx, ty - 1, tz)]?.solid,
          ),
        });
      }
      this.setBlockLocal(tx, ty, tz, blocoColocado);
      soundEngine.playPlace();
      this.sendWs({ type: 'block:set', x: tx, y: ty, z: tz, blockId: blocoColocado });
      return;
    }

    // Cacto/mandacaru/xique-xique: so planta em areia ou terra
    // seca (ou em cima de outro cacto igual, para empilhar).
    if (ehCacto(placeId)) {
      const tx = this.targetBlock.x + this.targetBlock.nx;
      const ty = this.targetBlock.y + this.targetBlock.ny;
      const tz = this.targetBlock.z + this.targetBlock.nz;
      const chao = this.getBlockAt(tx, ty - 1, tz);
      const chaoOk = chao === BLOCK_IDS.SAND || chao === BLOCK_IDS.TERRA_RACHADA ||
        chao === BLOCK_IDS.TERRA_VERMELHA || chao === placeId;
      const noJogadorCacto = tx === Math.floor(this.pos.x) && tz === Math.floor(this.pos.z) &&
        (ty === Math.floor(this.pos.y) || ty === Math.floor(this.pos.y) + 1);
      if (ty <= WORLD_Y_MIN || ty >= WORLD_HEIGHT - 1 || this.getBlockAt(tx, ty, tz) !== BLOCK_IDS.AIR || !chaoOk || noJogadorCacto) {
        this.callbacks.onPlayerStatusMsg?.('🌵 Cacto só planta em areia ou terra seca do sertão, com espaço livre em cima.');
        return;
      }
      if (!this.callbacks.onBlockPlaced(placeId, source)) return;
      this.setBlockLocal(tx, ty, tz, placeId);
      soundEngine.playPlace();
      this.sendWs({ type: 'block:set', x: tx, y: ty, z: tz, blockId: placeId });
      return;
    }

    // Cama: coloca a cama INTEIRA (1x2) — pé onde mirou e cabeceira
    // (travesseiro) na direção para onde o jogador está olhando.
    if (placeId === BLOCK_IDS.BED) {
      const tx = this.targetBlock.x + this.targetBlock.nx;
      const ty = this.targetBlock.y + this.targetBlock.ny;
      const tz = this.targetBlock.z + this.targetBlock.nz;
      const fx = -Math.sin(this.yaw);
      const fz = -Math.cos(this.yaw);
      const dx = Math.abs(fx) >= Math.abs(fz) ? Math.sign(fx) : 0;
      const dz = dx === 0 ? Math.sign(fz) : 0;
      const cx = tx + dx;
      const cz = tz + dz;
      const livre = (bx: number, bz: number) =>
        this.getBlockAt(bx, ty, bz) === BLOCK_IDS.AIR &&
        this.getBlockAt(bx, ty - 1, bz) !== BLOCK_IDS.AIR &&
        this.getBlockAt(bx, ty - 1, bz) !== BLOCK_IDS.WATER;
      const pbx = Math.floor(this.pos.x);
      const pbz = Math.floor(this.pos.z);
      const pby = Math.floor(this.pos.y);
      const noJogador = (bx: number, bz: number) =>
        bx === pbx && bz === pbz && (ty === pby || ty === pby + 1);
      if (this.getBlockAt(tx, ty - 1, tz) === BLOCK_IDS.ROCHA_MAE ||
          this.getBlockAt(cx, ty - 1, cz) === BLOCK_IDS.ROCHA_MAE) {
        this.avisarRochaMae();
        return;
      }
      if (ty <= WORLD_Y_MIN || ty >= WORLD_HEIGHT - 1 || !livre(tx, tz) || !livre(cx, cz) ||
          noJogador(tx, tz) || noJogador(cx, cz)) {
        this.callbacks.onPlayerStatusMsg?.(
          '🛏️ A cama inteira precisa de 2 blocos livres lado a lado, com chão embaixo. Mira num lugar com espaço.',
        );
        return;
      }
      if (!this.callbacks.onBlockPlaced(placeId, source)) return;
      this.setBlockLocal(tx, ty, tz, BLOCK_IDS.BED);
      this.setBlockLocal(cx, ty, cz, BLOCK_IDS.BED_CABECEIRA);
      if (!this.onGround && this.vel.y < -7) this.mlgCamaAte = performance.now() + 2500;
      soundEngine.playPlace();
      this.sendWs({ type: 'block:set', x: tx, y: ty, z: tz, blockId: BLOCK_IDS.BED });
      this.sendWs({ type: 'block:set', x: cx, y: ty, z: cz, blockId: BLOCK_IDS.BED_CABECEIRA });
      this.callbacks.onPlayerStatusMsg?.(
        '🛏️ Cama inteira colocada! Clica nela para marcar o spawn (à noite, dorme até de manhã).',
      );
      return;
    }

    // Porta de madeira: coloca ocupando 2 blocos de altura, com
    // chao embaixo e espaco livre em cima, igual ao Minecraft.
    if (placeId === BLOCK_IDS.PORTA) {
      const tx = this.targetBlock.x + this.targetBlock.nx;
      const ty = this.targetBlock.y + this.targetBlock.ny;
      const tz = this.targetBlock.z + this.targetBlock.nz;
      const pbx = Math.floor(this.pos.x);
      const pbz = Math.floor(this.pos.z);
      const pby = Math.floor(this.pos.y);
      const noJogador = tx === pbx && tz === pbz && (ty === pby || ty + 1 === pby || ty === pby + 1);
      if (ty <= WORLD_Y_MIN || ty + 1 >= WORLD_HEIGHT ||
          this.getBlockAt(tx, ty, tz) !== BLOCK_IDS.AIR ||
          this.getBlockAt(tx, ty + 1, tz) !== BLOCK_IDS.AIR ||
          this.getBlockAt(tx, ty - 1, tz) === BLOCK_IDS.AIR ||
          this.getBlockAt(tx, ty - 1, tz) === BLOCK_IDS.WATER || noJogador) {
        this.callbacks.onPlayerStatusMsg?.(
          '🚪 A porta precisa de 2 blocos livres um em cima do outro, com chão embaixo.',
        );
        return;
      }
      if (!this.callbacks.onBlockPlaced(placeId, source)) return;
      this.setBlockLocal(tx, ty, tz, BLOCK_IDS.PORTA);
      this.setBlockLocal(tx, ty + 1, tz, BLOCK_IDS.PORTA_CIMA);
      soundEngine.playPlace();
      this.sendWs({ type: 'block:set', x: tx, y: ty, z: tz, blockId: BLOCK_IDS.PORTA });
      this.sendWs({ type: 'block:set', x: tx, y: ty + 1, z: tz, blockId: BLOCK_IDS.PORTA_CIMA });
      this.callbacks.onPlayerStatusMsg?.('🚪 Porta colocada! E, botão direito ou toque abre e fecha.');
      return;
    }

    // Portal bonitinho estilo Nether: colocar monta a estrutura
    // inteira 4 de largura x 5 de altura (moldura em volta, miolo
    // 2x3), virada para o jogador. Sem espaço/chão, avisa e NÃO
    // consome o item.
    if (placeId === BLOCK_IDS.PORTAL_TO_TESOURO ||
        placeId === BLOCK_IDS.PORTAL_TO_SOMBRIA ||
        placeId === BLOCK_IDS.PORTAL_TO_OVERWORLD) {
      const molduraId = placeId === BLOCK_IDS.PORTAL_TO_TESOURO
        ? BLOCK_IDS.MOLDURA_TESOURO
        : placeId === BLOCK_IDS.PORTAL_TO_SOMBRIA
          ? BLOCK_IDS.MOLDURA_SOMBRIA
          : BLOCK_IDS.MOLDURA_RETORNO;
      const bx = this.targetBlock.x + this.targetBlock.nx;
      const by = this.targetBlock.y + this.targetBlock.ny;
      const bz = this.targetBlock.z + this.targetBlock.nz;
      const fx = -Math.sin(this.yaw);
      const fz = -Math.cos(this.yaw);
      // Largura perpendicular ao olhar: olhando em X, largura em Z.
      const eixoX = Math.abs(fx) < Math.abs(fz);
      const celulas: { x: number; y: number; z: number; id: number }[] = [];
      for (let col = -1; col <= 2; col++) {
        for (let row = 0; row <= 4; row++) {
          const cx = eixoX ? bx + col : bx;
          const cz = eixoX ? bz : bz + col;
          const miolo = (col === 0 || col === 1) && row >= 1 && row <= 3;
          celulas.push({ x: cx, y: by + row, z: cz, id: miolo ? placeId : molduraId });
        }
      }
      const pbx = Math.floor(this.pos.x);
      const pbz = Math.floor(this.pos.z);
      const pby = Math.floor(this.pos.y);
      const cabe = by > WORLD_Y_MIN && by + 4 < WORLD_HEIGHT && celulas.every((c) => {
        const atual = this.getBlockAt(c.x, c.y, c.z);
        const livre = atual === BLOCK_IDS.AIR || atual === BLOCK_IDS.BROTO ||
          atual === BLOCK_IDS.PLANTA_DOURADA || atual === BLOCK_IDS.PLANTA_SOMBRIA;
        const noJogador = c.x === pbx && c.z === pbz && (c.y === pby || c.y === pby + 1);
        return livre && !noJogador;
      }) && celulas.filter((c) => c.y === by).every((c) => {
        const chao = this.getBlockAt(c.x, by - 1, c.z);
        return chao !== BLOCK_IDS.AIR && chao !== BLOCK_IDS.WATER && chao !== BLOCK_IDS.LAVA;
      });
      if (celulas.filter((c) => c.y === by).some(
        (c) => this.getBlockAt(c.x, by - 1, c.z) === BLOCK_IDS.ROCHA_MAE,
      )) {
        this.avisarRochaMae();
        return;
      }
      if (!cabe) {
        this.callbacks.onPlayerStatusMsg?.(
          '✨ O portal com moldura precisa de espaço livre de 4 de largura x 5 de altura, com chão embaixo. Mira num lugar aberto!',
        );
        return;
      }
      if (!this.callbacks.onBlockPlaced(placeId, source)) return;
      for (const c of celulas) {
        this.setBlockLocal(c.x, c.y, c.z, c.id);
        this.sendWs({ type: 'block:set', x: c.x, y: c.y, z: c.z, blockId: c.id });
      }
      soundEngine.playPlace();
      this.callbacks.onPlayerStatusMsg?.(
        '✨ Portal montado com moldura! Anda para dentro do miolo brilhando para viajar. Quebrando a moldura, pega ele de volta.',
      );
      return;
    }

    // Tocha igual Minecraft: topo do bloco = chao; lateral = parede
    // (grudada no bloco clicado); teto nao aceita. Precisa de apoio
    // solido e celula livre (ar ou broto).
    if (ehTochaAcesa(placeId)) {
      const tx = this.targetBlock.x + this.targetBlock.nx;
      const ty = this.targetBlock.y + this.targetBlock.ny;
      const tz = this.targetBlock.z + this.targetBlock.nz;
      const apoio = this.getBlockAt(this.targetBlock.x, this.targetBlock.y, this.targetBlock.z);
      const destino = this.getBlockAt(tx, ty, tz);
      let variante = 0;
      if (this.targetBlock.ny === 1) variante = BLOCK_IDS.TOCHA;
      else if (this.targetBlock.nz === 1) variante = BLOCK_IDS.TOCHA_PAREDE_N;
      else if (this.targetBlock.nz === -1) variante = BLOCK_IDS.TOCHA_PAREDE_S;
      else if (this.targetBlock.nx === -1) variante = BLOCK_IDS.TOCHA_PAREDE_L;
      else if (this.targetBlock.nx === 1) variante = BLOCK_IDS.TOCHA_PAREDE_O;
      if (!variante || ty <= WORLD_Y_MIN || ty >= WORLD_HEIGHT - 1 || !BLOCK_DEFS[apoio]?.solid ||
          (destino !== BLOCK_IDS.AIR && destino !== BLOCK_IDS.BROTO)) {
        this.callbacks.onPlayerStatusMsg?.('🔥 A tocha vai no chão ou na parede: mira no topo ou na lateral de um bloco sólido, com espaço livre.');
        return;
      }
      if (!this.callbacks.onBlockPlaced(BLOCK_IDS.TOCHA, source)) return;
      this.setBlockLocal(tx, ty, tz, variante);
      soundEngine.playPlace();
      this.sendWs({ type: 'block:set', x: tx, y: ty, z: tz, blockId: variante });
      this.luzScanTimer = Math.min(this.luzScanTimer, 0.05);
      return;
    }

    // Placa de pressao e Fio de Brasa Viva: vao no chao (topo do
    // bloco) e o fio tambem vai na parede (lateral do bloco).
    if (ehPlacaPressao(placeId) || placeId === BLOCK_IDS.FIO_BRASA_VIVA) {
      const tx = this.targetBlock.x + this.targetBlock.nx;
      const ty = this.targetBlock.y + this.targetBlock.ny;
      const tz = this.targetBlock.z + this.targetBlock.nz;
      const noChao = this.targetBlock.ny === 1 &&
        BLOCK_DEFS[this.getBlockAt(tx, ty - 1, tz)]?.solid;
      const naParede = placeId === BLOCK_IDS.FIO_BRASA_VIVA &&
        (this.targetBlock.nx !== 0 || this.targetBlock.nz !== 0) &&
        BLOCK_DEFS[this.getBlockAt(this.targetBlock.x, this.targetBlock.y, this.targetBlock.z)]?.solid;
      if (ty <= WORLD_Y_MIN || ty >= WORLD_HEIGHT - 1 || (!noChao && !naParede) ||
          this.getBlockAt(tx, ty, tz) !== BLOCK_IDS.AIR) {
        this.callbacks.onPlayerStatusMsg?.(
          ehPlacaPressao(placeId)
            ? '🦶 A placa de pressão vai no chão: mira no topo de um bloco com espaço livre em cima.'
            : '✨ O Fio de Brasa Viva vai no chão ou na parede: mira no topo ou na lateral de um bloco.',
        );
        return;
      }
      if (!this.callbacks.onBlockPlaced(placeId, source)) return;
      this.setBlockLocal(tx, ty, tz, placeId);
      soundEngine.playPlace();
      this.sendWs({ type: 'block:set', x: tx, y: ty, z: tz, blockId: placeId });
      this.callbacks.onPlayerStatusMsg?.(
        ehPlacaPressao(placeId)
          ? '🦶 Placa colocada! Pise nela para ligar a energia da Brasa Viva.'
          : '✨ Fio de Brasa Viva colocado! Ligue a placa até a porta ou o pistão.',
      );
      this.energiaTimer = Math.min(this.energiaTimer, 0.02);
      return;
    }

    // Funil igual Minecraft: nasce apontando pro bloco clicado.
    // Mirando no bau (topo ou lateral), ja nasce ligado nele;
    // mirando no chao, aponta pra baixo.
    if (ehFunil(placeId)) {
      const tx = this.targetBlock.x + this.targetBlock.nx;
      const ty = this.targetBlock.y + this.targetBlock.ny;
      const tz = this.targetBlock.z + this.targetBlock.nz;
      const { nx, ny, nz } = this.targetBlock;
      const variante = ny !== 0 ? BLOCK_IDS.FUNIL
        : nz === 1 ? BLOCK_IDS.FUNIL_N
        : nz === -1 ? BLOCK_IDS.FUNIL_S
        : nx === 1 ? BLOCK_IDS.FUNIL_O
        : BLOCK_IDS.FUNIL_L;
      const noJogador = tx === Math.floor(this.pos.x) && tz === Math.floor(this.pos.z) &&
        (ty === Math.floor(this.pos.y) || ty === Math.floor(this.pos.y) + 1);
      if (ty <= WORLD_Y_MIN || ty >= WORLD_HEIGHT - 1 || noJogador ||
          (this.getBlockAt(tx, ty, tz) !== BLOCK_IDS.AIR &&
           this.getBlockAt(tx, ty, tz) !== BLOCK_IDS.BROTO)) {
        this.callbacks.onPlayerStatusMsg?.('🔽 O funil precisa de espaço livre: mira no baú ou no chão onde ele vai ficar.');
        return;
      }
      if (!this.callbacks.onBlockPlaced(BLOCK_IDS.FUNIL, source)) return;
      this.setBlockLocal(tx, ty, tz, variante);
      soundEngine.playPlace();
      this.sendWs({ type: 'block:set', x: tx, y: ty, z: tz, blockId: variante });
      const alvoBloco = this.getBlockAt(this.targetBlock.x, this.targetBlock.y, this.targetBlock.z);
      this.callbacks.onPlayerStatusMsg?.(
        alvoBloco === BLOCK_IDS.CHEST || alvoBloco === BLOCK_IDS.CARRINHO_BAU
          ? '🔽 Funil ligado no baú! Item que cair na boca dele vai pro baú sozinho.'
          : '🔽 Funil colocado! Aponta ele pra um baú: coloca mirando no baú pra ligar.',
      );
      return;
    }

    let tx = this.targetBlock.x + this.targetBlock.nx;
    let ty = this.targetBlock.y + this.targetBlock.ny;
    let tz = this.targetBlock.z + this.targetBlock.nz;
    // Pontezinha sem agachar (20/12): mirando no TOPO do bloco do
    // chão na borda, olhando pra baixo e para trás (jeito clássico
    // de fazer ponte andando de costas, igual Minecraft), o Colocar
    // põe o bloco DO LADO, no mesmo nível do chão, em vez de
    // empilhar em cima — agachado ou não. No celular acertar a
    // lateralzinha do bloco com a mira é quase impossível.
    if (
      this.pitch < -0.3 &&
      this.targetBlock.ny === 1 &&
      this.targetBlock.y === Math.floor(this.pos.y) - 1
    ) {
      const difX = this.pos.x - (this.targetBlock.x + 0.5);
      const difZ = this.pos.z - (this.targetBlock.z + 0.5);
      const dirX = Math.abs(difX) >= Math.abs(difZ) ? Math.sign(difX) : 0;
      const dirZ = dirX === 0 ? Math.sign(difZ) : 0;
      const olharX = -Math.sin(this.yaw);
      const olharZ = -Math.cos(this.yaw);
      // A mira costuma cair no topo um bloco antes da borda: anda na
      // direção da borda até a primeira célula livre no nível do chão.
      let bx = this.targetBlock.x + dirX;
      let bz = this.targetBlock.z + dirZ;
      for (
        let i = 0;
        i < 3 && this.getBlockAt(bx, ty - 1, bz) !== BLOCK_IDS.AIR;
        i++
      ) {
        bx += dirX;
        bz += dirZ;
      }
      if (
        (Math.abs(difX) > 0.25 || Math.abs(difZ) > 0.25) &&
        dirX * olharX + dirZ * olharZ < 0 &&
        this.getBlockAt(bx, ty - 1, bz) === BLOCK_IDS.AIR &&
        this.getBlockAt(bx, ty, bz) === BLOCK_IDS.AIR
      ) {
        tx = bx;
        ty = ty - 1;
        tz = bz;
      }
    }
    if (ty <= WORLD_Y_MIN || ty >= WORLD_HEIGHT - 1) return;

    const pbx = Math.floor(this.pos.x);
    const pbz = Math.floor(this.pos.z);
    const pby = Math.floor(this.pos.y);
    if (tx === pbx && tz === pbz && (ty === pby || ty === pby + 1)) return;
    if (this.getBlockAt(tx, ty - 1, tz) === BLOCK_IDS.ROCHA_MAE) {
      this.avisarRochaMae();
      return;
    }

    if (!this.callbacks.onBlockPlaced(placeId, source)) return;

    // Sistema de teto de casa: a telha inclinada vira para onde o
    // jogador esta olhando (parte alta na frente, agua escorrendo
    // para tras). Quebrar qualquer variante devolve o item do material.
    let blocoColocado = placeId;
    if (ehPistao(placeId)) {
      // Pistao empurra para onde o jogador esta olhando.
      const fx = -Math.sin(this.yaw);
      const fz = -Math.cos(this.yaw);
      const direcao = Math.abs(fx) >= Math.abs(fz) ? (fx > 0 ? 2 : 3) : (fz > 0 ? 1 : 0);
      blocoColocado = pistaoNaDirecao(
        placeId === BLOCK_IDS.PISTAO_GRUDENTO_N, false, direcao,
      );
    }
    this.setBlockLocal(tx, ty, tz, blocoColocado);
    soundEngine.playPlace();
    this.sendWs({ type: 'block:set', x: tx, y: ty, z: tz, blockId: blocoColocado });
    if (ehPistao(blocoColocado)) {
      this.callbacks.onPlayerStatusMsg?.(
        infoPistao(blocoColocado)?.grudento
          ? '🟢 Pistão Grudento colocado, empurrando para onde você olha! Ligue com placa + Fio de Brasa Viva.'
          : '🟫 Pistão colocado, empurrando para onde você olha! Ligue com placa + Fio de Brasa Viva.',
      );
      this.energiaTimer = Math.min(this.energiaTimer, 0.02);
    }
  }

  // --- Vehicles ---
  private findNearbyVehicle(): VehicleState | null {
    let best: VehicleState | null = null;
    let bestDist = 5.5;
    for (const v of this.vehicles.values()) {
      if (v.driverId && v.driverId !== this.localPlayerId) continue;
      const d = Math.hypot(v.x - this.pos.x, v.y - this.pos.y, v.z - this.pos.z);
      if (d < bestDist) {
        bestDist = d;
        best = v;
      }
    }
    return best;
  }

  private findNearbyNpc() {
    let best: { id: string; name: string; role: string } | null = null;
    let bestDist = 4.2;
    if (this.servidor === 'bedwars') {
      for (const a of this.bwAldeoes) {
        const d = Math.hypot(a.x - this.pos.x, a.y - this.pos.y, a.z - this.pos.z);
        if (d < bestDist) {
          bestDist = d;
          best = { id: `npc-bedwars-${a.tipo}`, name: a.nome, role: a.papel };
        }
      }
      if (best) return best;
    }
    if (this.servidor === 'oneblock' && this.obAldeao?.rig.group.visible) {
      const d = Math.hypot(this.obAldeao.x - this.pos.x, this.obAldeao.y - this.pos.y, this.obAldeao.z - this.pos.z);
      if (d < bestDist) return { id: 'npc-oneblock', name: this.obAldeao.nome, role: this.obAldeao.papel };
    }
    for (const npc of this.npcs) {
      const d = Math.hypot(npc.x - this.pos.x, npc.y - this.pos.y, npc.z - this.pos.z);
      if (d < bestDist) {
        bestDist = d;
        best = { id: npc.profile.id, name: npc.profile.name, role: npc.profile.role };
      }
    }
    return best;
  }

  public talkToNearbyNpc(): boolean {
    if (this.servidor === 'bedwars') {
      let perto: (typeof this.bwAldeoes)[number] | null = null;
      let melhor = 4.2;
      for (const a of this.bwAldeoes) {
        const d = Math.hypot(a.x - this.pos.x, a.y - this.pos.y, a.z - this.pos.z);
        if (d < melhor) { melhor = d; perto = a; }
      }
      if (perto) {
        perto.rig.group.rotation.y = Math.atan2(this.pos.x - perto.x, this.pos.z - perto.z);
        this.exitPointerLock();
        this.callbacks.onAbrirLojaBedWars?.(perto.tipo);
        return true;
      }
    }
    if (this.servidor === 'oneblock' && this.obAldeao?.rig.group.visible) {
      const d = Math.hypot(this.obAldeao.x - this.pos.x, this.obAldeao.y - this.pos.y, this.obAldeao.z - this.pos.z);
      if (d < 4.2) {
        this.callbacks.onNpcTalk(this.obAldeao.nome, this.obAldeao.papel,
          'Troco igual no Minecraft! Cada troca sobe meu nível e destrava oferta nova.');
        return true;
      }
    }
    let closest: (typeof this.npcs)[number] | null = null;
    let bestDist = 4.2;
    for (const npc of this.npcs) {
      const d = Math.hypot(npc.x - this.pos.x, npc.y - this.pos.y, npc.z - this.pos.z);
      if (d < bestDist) {
        bestDist = d;
        closest = npc;
      }
    }
    if (!closest) return false;
    const lines = closest.profile.dialogues;
    const line = lines[closest.dialogueIdx % lines.length];
    closest.dialogueIdx++;
    closest.yaw = Math.atan2(this.pos.x - closest.x, this.pos.z - closest.z);
    this.callbacks.onNpcTalk(closest.profile.name, closest.profile.role, line);
    return true;
  }

  public hasShieldEquipped(): boolean {
    const off = getItemInfo(this.offhandItem);
    const main = getItemInfo(this.heldBlock);
    return off?.kind === 'shield' || main?.kind === 'shield';
  }

  /** Escudo levantado so bloqueia o que vem DE FRENTE, igual ao
   *  Minecraft: flecha/pancada pelas costas passa direto. (dx,dz) e a
   *  direcao do jogador ate quem atacou. */
  private escudoBloqueiaDeFrente(dx: number, dz: number): boolean {
    if (!this.shieldBlocking) return false;
    const len = Math.hypot(dx, dz);
    if (len < 0.001) return true;
    const fx = -Math.sin(this.yaw);
    const fz = -Math.cos(this.yaw);
    return (fx * dx + fz * dz) / len > 0.1;
  }

  public hasFoodInHands(): boolean {
    const main = getItemInfo(this.heldBlock);
    const off = getItemInfo(this.offhandItem);
    return main?.kind === 'food' || main?.kind === 'potion' || off?.kind === 'food' || off?.kind === 'potion';
  }

  /** Bebe a poção que está na mão: cura na hora, força ou velocidade por 60 s. */
  private drinkPotion(potion: { id: number; name: string; healAmount?: number; potionEffect?: 'forca' | 'velocidade'; potionSeconds?: number }) {
    const secs = potion.potionSeconds ?? 60;
    if (potion.id === ITEM_IDS.POCAO_VIDA_DIVINA) {
      // Vida Divina: cura tudo e da +5 coracoes extras por 3 min.
      this.vidaDivinaAte = performance.now() + 180000;
      this.maxHp = 30;
      this.hp = this.maxHp;
      this.hunger = this.maxHunger;
      this.callbacks.onPlayerStatusMsg?.('💙 Poção da Vida Divina: vida cheia + 5 corações extras por 3 minutos!');
      return;
    }
    if (potion.healAmount) {
      this.hp = Math.min(this.maxHp, this.hp + potion.healAmount);
      this.callbacks.onPlayerStatusMsg?.(`${potion.name}: +${potion.healAmount} de vida!`);
    }
    if (potion.potionEffect === 'forca') {
      this.potionForcaUntil = performance.now() + secs * 1000;
      this.callbacks.onPlayerStatusMsg?.(`Poção de Força: seu dano dobra por ${secs}s!`);
    }
    if (potion.potionEffect === 'velocidade') {
      this.potionVelocidadeUntil = performance.now() + secs * 1000;
      this.callbacks.onPlayerStatusMsg?.(`Poção de Velocidade: você corre 50% mais rápido por ${secs}s!`);
    }
  }

  public eatHeldFood(): boolean {
    const main = getItemInfo(this.heldBlock);
    const off = getItemInfo(this.offhandItem);
    const usable =
      main?.kind === 'food' || main?.kind === 'potion'
        ? main
        : off?.kind === 'food' || off?.kind === 'potion'
          ? off
          : null;
    if (!usable) return false;
    // Poção não é comida: pode beber mesmo de fome cheia
    if (usable.kind === 'potion') {
      if (!this.creativeMode && this.callbacks.onConsumeItem && !this.callbacks.onConsumeItem(usable.id)) {
        return false;
      }
      this.drinkPotion(usable);
      this.handSwing = 0.9;
      soundEngine.playEat();
      this.pushHudSnapshot(true);
      return true;
    }
    const food = usable;
    // Água do addon Oceano: beber não depende da fome.
    if (food.id === ITEM_IDS.GARRAFA_AGUA_POTAVEL || food.id === ITEM_IDS.GARRAFA_AGUA_MAR) {
      const source = this.heldBlock === food.id ? 'main' : 'offhand';
      if (!this.creativeMode
        && !this.callbacks.onBucketSwap?.(food.id, ITEM_IDS.GARRAFA_VAZIA, source)) {
        return false;
      }
      if (food.id === ITEM_IDS.GARRAFA_AGUA_POTAVEL) {
        this.sede = Math.min(this.maxSede, this.sede + 8);
        this.callbacks.onPlayerStatusMsg?.('💧 Água potável: sede aliviada!');
      } else {
        this.sede = Math.max(0, this.sede - 3);
        this.hunger = Math.max(0, this.hunger - 1);
        this.callbacks.onPlayerStatusMsg?.('🤢 Água do mar salgada fez mal! Purifica no Purificador de Água.');
      }
      this.handSwing = 0.9;
      soundEngine.playEat();
      this.pushHudSnapshot(true);
      return true;
    }
    // Barriga cheia não come — exceto maçã dourada, igual Minecraft.
    const macaDourada = food.id === ITEM_IDS.MACA_DOURADA;
    if (!this.creativeMode && !macaDourada && this.hunger >= this.maxHunger) {
      this.callbacks.onPlayerStatusMsg?.('Você já está com a fome cheia!');
      return false;
    }
    if (!this.creativeMode && this.callbacks.onConsumeItem && !this.callbacks.onConsumeItem(food.id)) {
      this.callbacks.onPlayerStatusMsg?.(`Você não tem ${food.name} no inventário para comer.`);
      return false;
    }
    const restaurou = food.hungerRestore ?? 4;
    this.hunger = Math.min(this.maxHunger, this.hunger + restaurou);
    this.saturation = Math.min(this.hunger, this.saturation + (food.saturationRestore ?? 3));
    // Comida não cura direto igual Minecraft: quem cura é a
    // regeneração com a fome cheia. Maçã dourada é a exceção.
    if (macaDourada) this.hp = Math.min(this.maxHp, this.hp + 4);
    this.handSwing = 0.9;
    soundEngine.playEat();
    // Carne/peixe cru: da para comer, mas com risco igual ao
    // Minecraft - o certo e esquentar na fornalha.
    const crua = ([
      ITEM_IDS.RAW_MEAT, ITEM_IDS.RAW_FISH, ITEM_IDS.BIFE_CRU,
      ITEM_IDS.PORCO_CRU, ITEM_IDS.FRANGO_CRU, ITEM_IDS.CARNEIRO_CRU,
    ] as number[]).includes(food.id);
    if (crua && Math.random() < 0.3) {
      this.hunger = Math.max(0, this.hunger - 2);
      this.callbacks.onPlayerStatusMsg?.(
        `🤢 ${food.name} cru fez mal! Esquenta na fornalha para virar comida boa.`,
      );
    } else {
      this.callbacks.onPlayerStatusMsg?.(`🍽️ Comeu ${food.name}: +${restaurou} de fome!`);
    }
    this.pushHudSnapshot(true);
    return true;
  }

  private addExhaustion(amount: number) {
    if (this.creativeMode) return;
    this.exhaustion += amount;
    while (this.exhaustion >= 4.0) {
      this.exhaustion -= 4.0;
      if (this.saturation > 0) {
        this.saturation = Math.max(0, this.saturation - 1.0);
      } else if (this.hunger > 0) {
        this.hunger = Math.max(0, this.hunger - 1);
      }
    }
  }

  /** Totem da Imortalidade (foto do Gilberto 17/12: "Te protege da
   *  morte por um tempo limitado!"): com o totem na mao, na esquerda
   *  OU na mochila, ao morrer ele e consumido, o jogador sobrevive
   *  com meio coracao + regeneracao, absorcao (dano segurado por
   *  alguns segundos) e resistencia ao fogo/lava. */
  private ativarTotemImortalidade(): boolean {
    if (this.callbacks.onConsumeItem
      && !this.callbacks.onConsumeItem(ITEM_IDS.TOTEM_IMORTALIDADE)) return false;
    const agora = performance.now();
    this.hp = 1;
    this.totemRegenAte = agora + 45000;
    this.totemAbsorcaoAte = agora + 5000;
    this.totemFogoAte = agora + 40000;
    this.totemAnimAte = agora + 1800;
    this.damageCooldown = Math.max(this.damageCooldown, 1.2);
    this.handSwing = 1;
    this.explodirRoxo(this.pos.x, this.pos.y + 0.8, this.pos.z, 34);
    soundEngine.playVultroxGrito();
    this.callbacks.onPlayerStatusMsg?.(
      '🗿 O Totem da Imortalidade te salvou da morte! Regeneração, absorção e resistência ao fogo por alguns segundos.',
    );
    return true;
  }

  private applyPlayerDamage(rawDmg: number, deathReason: string, soundKind: 'hurt' | 'fall' = 'hurt') {
    if (this.creativeMode || this.modoEspectador || this.morto) return;
    // Efeitos do Totem: absorcao segura o dano por 5 s e a
    // resistencia ao fogo ignora lava/queimadura por 40 s.
    if (performance.now() < this.totemAbsorcaoAte && rawDmg > 0) return;
    if (performance.now() < this.totemFogoAte
      && /lava|queim|fogo/i.test(deathReason)) return;
    // Tomar dano gasta fome (pedido do Gilberto, igual Minecraft):
    // pancada de mob/flecha e queda de lugar alto dão fome. Quanto
    // maior o dano, mais fome gasta.
    if (rawDmg > 0) this.addExhaustion(Math.min(2.0, 0.1 + rawDmg * 0.15));
    // Armadura vestida gasta durabilidade ao tomar dano (não na queda).
    if (soundKind === 'hurt') {
      for (const id of [this.armor.helmet, this.armor.chestplate, this.armor.leggings, this.armor.boots]) {
        if (id) this.gastarDurabilidade(id);
      }
    }
    this.hp = Math.max(0, this.hp - rawDmg);
    this.hurtFlashAt = performance.now();
    if (soundKind === 'fall') soundEngine.playFallDamage();
    else soundEngine.playHurt();
    if (this.hp <= 0 && this.ativarTotemImortalidade()) {
      this.pushHudSnapshot(true);
      return;
    }
    if (this.hp <= 0 && this.servidor) {
      // Nos servidores a morte resolve na hora (renasce/elimina/volta
      // pra ilha), sem tela de morte nem caixao do mundo normal.
      this.morteServidor(deathReason);
      this.pushHudSnapshot(true);
      return;
    }
    if (this.hp <= 0) {
      // Tela de morte (igual Minecraft): NÃO renasce na hora. Congela o
      // jogador onde caiu e o App mostra "Você morreu!" com a causa e os
      // botões Jogar de novo / Sair. Renascer é renascerAposMorte().
      this.morto = true;
      this.limparEntradasPresas();
      this.agachado = false;
      this.agacharAlternado = false;
      this.agacharPendenteAte = 0;
      this.miningHeld = false;
      this.vel.x = 0;
      this.vel.z = 0;
      this.exitPointerLock();
      this.callbacks.onPlayerDeath?.(deathReason);
    }
    this.pushHudSnapshot(true);
  }

  /** Botão "Jogar de novo" da tela de morte: renasce com tudo cheio. */
  public renascerAposMorte() {
    if (this.servidor) { this.morteServidor('renasceu'); return; }
    if (!this.morto) return;
    this.morto = false;
    this.hp = this.maxHp;
    this.hunger = this.maxHunger;
    this.saturation = 5.0;
    this.oxygen = this.maxOxygen;
    this.vel.set(0, 0, 0);
    // Se o spawn está marcado numa cama, renasce na cama; senão volta
    // ao spawn do mundo (Amazonia no mundo antigo, bioma da semente
    // no mundo novo), não à vila. (Regra de sempre.)
    if (this.dimension !== 'overworld') {
      this.enterDimension('overworld', Math.floor(this.pos.x), Math.floor(this.pos.z));
    }
    if (this.spawnNaCama) {
      this.irParaSpawnNaCama();
    } else {
      const spawnMundo = this.pontoSpawnMundo();
      this.teleportTo(spawnMundo.x, spawnMundo.z);
    }
    this.refixarMouseAoVoltar();
    this.fallPeakY = this.pos.y;
    this.pushHudSnapshot(true);
  }

  /** Botão "Sair" da tela de morte: deixa o jogador pronto p/ próxima entrada. */
  public prepararSaidaAposMorte() {
    this.morto = false;
    this.hp = this.maxHp;
    this.hunger = this.maxHunger;
    this.saturation = 5.0;
    this.oxygen = this.maxOxygen;
    this.vel.set(0, 0, 0);
    this.pushHudSnapshot(true);
  }

  /** Chave única da fornalha/churrasqueira: dimensão + posição.
   *  Cada fornalha tem o próprio conteúdo (antes era um estado só
   *  pra todas). Churrasqueira mantém o prefixo grill: que o App usa. */
  private fornalhaKey(x: number, y: number, z: number, grill: boolean): string {
    return grill ? `grill:${this.dimension}:${x},${y},${z}` : `${this.dimension}:${x},${y},${z}`;
  }

  /** Alcance de interação estilo Minecraft: só abre/usar de perto
   *  (~4,8 blocos do olho até o bloco mirado). Antes o alcance era
   *  6,5 e o baú/fornalha/cama abria de longe (bug do Gilberto). */
  private alvoNoAlcance(): boolean {
    return Boolean(this.targetBlock && (this.targetBlock.dist ?? 99) <= 4.8);
  }

  private findTargetedFurnaceKey(): string | null {
    if (this.targetBlock && this.alvoNoAlcance()) {
      const { x, y, z } = this.targetBlock;
      const bloco = this.getBlockAt(x, y, z);
      if (bloco === BLOCK_IDS.FURNACE) return this.fornalhaKey(x, y, z, false);
      // Churrasqueira tambem abre (assa comida; minerio e na fornalha).
      if (bloco === BLOCK_IDS.GRILL) return this.fornalhaKey(x, y, z, true);
    }
    return null;
  }

  /** Mesa de Construção na mira (bloco alvo), se houver. */
  private findTargetedMesaKey(): string | null {
    if (this.targetBlock && this.alvoNoAlcance()) {
      const { x, y, z } = this.targetBlock;
      if (this.getBlockAt(x, y, z) === BLOCK_IDS.MESA_CONSTRUCAO) return `${x},${y},${z}`;
    }
    return null;
  }

  private findTargetedEncantamentoKey(): string | null {
    if (this.targetBlock && this.alvoNoAlcance()) {
      const { x, y, z } = this.targetBlock;
      if (this.getBlockAt(x, y, z) === BLOCK_IDS.MESA_ENCANTAMENTO) return `${x},${y},${z}`;
    }
    return null;
  }

  private findTargetedFusaoKey(): string | null {
    if (this.targetBlock && this.alvoNoAlcance()) {
      const { x, y, z } = this.targetBlock;
      if (this.getBlockAt(x, y, z) === BLOCK_IDS.MESA_FUSAO) return `${x},${y},${z}`;
    }
    return null;
  }

  /**
   * Bloco interativo que vale agora (botão [E] da tela / tecla E /
   * controle): SÓ o bloco MIRADO e dentro do alcance curto. Mirando
   * no baú abre só o baú; na fornalha só a fornalha; na cama nenhum
   * prompt de baú/fornalha aparece. Sem mira em interativo, nada
   * abre (antes o "mais perto" abria o do lado sem mirar nele).
   */
  private interativoValendo():
    | { tipo: 'bau' | 'fornalha' | 'mesa' | 'encantamento' | 'fusao' | 'vitrola'; key: string }
    | null {
    if (this.camaDaVilaNaMira()) return null;
    const vitrolaMirada = this.vitrolaNaMira();
    if (vitrolaMirada) return { tipo: 'vitrola', key: `${vitrolaMirada.x},${vitrolaMirada.y},${vitrolaMirada.z}` };
    const bauMirado = this.findTargetedBauKey();
    if (bauMirado) return { tipo: 'bau', key: bauMirado };
    const fornalhaMirada = this.findTargetedFurnaceKey();
    if (fornalhaMirada) return { tipo: 'fornalha', key: fornalhaMirada };
    const mesaMirada = this.findTargetedMesaKey();
    if (mesaMirada) return { tipo: 'mesa', key: mesaMirada };
    const encMirada = this.findTargetedEncantamentoKey();
    if (encMirada) return { tipo: 'encantamento', key: encMirada };
    const fusaoMirada = this.findTargetedFusaoKey();
    if (fusaoMirada) return { tipo: 'fusao', key: fusaoMirada };
    // SÓ o mirado vale (pedido do Gilberto): sem mira em interativo,
    // nada abre — antes o "mais perto" abria o baú/fornalha do lado
    // mesmo mirando no chão ou na cama, e ainda varria 294 células
    // com linha de visão a cada atualização do HUD (lag).
    return null;
  }

  /** Encantamento da Mesa de Encantamento: forca (dano dobrado) e
   *  velocidade por 3 minutos + cura leve, igual ao espirito do
   *  Minecraft. O custo (1 topazio) e cobrado pelo App. */
  public aplicarEncantamento() {
    const secs = 180;
    this.potionForcaUntil = performance.now() + secs * 1000;
    this.potionVelocidadeUntil = performance.now() + secs * 1000;
    this.hp = Math.min(this.maxHp, this.hp + 4);
    this.handSwing = 0.9;
    this.callbacks.onPlayerStatusMsg?.('✨ Encantado! Dano dobrado e velocidade por 3 minutos!');
    this.pushHudSnapshot(true);
  }

  /** Encantamentos atuais dos equipamentos (vem do App/save). */
  public setEncantamentos(map: Record<number, string[]>) {
    this.encantamentos = { ...map };
  }

  private nivelEnc(itemId: number, tipo: string): number {
    return itemId ? nivelEncantamento(this.encantamentos[itemId], tipo) : 0;
  }

  private temEncantamento(itemId: number, tipo: string): boolean {
    return this.nivelEnc(itemId, tipo) > 0;
  }

  /** Nível somado de um encantamento nas peças de armadura vestidas. */
  private nivelEncArmadura(tipo: string): number {
    let total = 0;
    for (const id of [this.armor.helmet, this.armor.chestplate, this.armor.leggings, this.armor.boots]) {
      total += this.nivelEnc(id, tipo);
    }
    return total;
  }

  /** Remendo: derrotar mob/minerar minério conserta o item encantado. */
  private aplicarRemendo() {
    const candidatos = [this.heldBlock, this.offhandItem,
      this.armor.helmet, this.armor.chestplate, this.armor.leggings, this.armor.boots];
    for (const id of candidatos) {
      if (id && this.temEncantamento(id, 'remendo')) {
        this.callbacks.onRepararItem?.(id, 4);
        return;
      }
    }
  }

  /** Incendeia o mob (Aspecto Flamejante/Chama): fogo por segundos. */
  private incendiarMob(m: NightMobEntity, segundos: number) {
    if (m.kind === 'boss' || m.kind === 'finalboss' || m.kind === 'goldboss') return;
    m.fogoAte = Math.max(m.fogoAte || 0, performance.now() + segundos * 1000);
  }

  /** Posição/vida/fome atuais para o salvamento automático. */
  public dadosParaSalvar() {
    return {
      x: this.pos.x, y: this.pos.y, z: this.pos.z,
      yaw: this.yaw, pitch: this.pitch,
      hp: this.hp, hunger: this.hunger, saturation: this.saturation,
      timeOfDay: this.getTimeOfDay(),
      dimension: this.dimension,
    };
  }

  /** Volta para onde estava (save) com vida/fome salvas. */
  public restaurarDoSave(d: { x: number; y: number; z: number; yaw?: number; pitch?: number; hp?: number; hunger?: number; saturation?: number; timeOfDay?: number; dimension?: string }) {
    if (d.dimension && d.dimension !== this.dimension) {
      this.enterDimension(d.dimension as DimensionId, Math.floor(d.x), Math.floor(d.z));
    }
    this.pos.set(d.x, d.y, d.z);
    if (typeof d.yaw === 'number') this.yaw = d.yaw;
    if (typeof d.pitch === 'number') this.pitch = d.pitch;
    if (typeof d.hp === 'number' && d.hp > 0) this.hp = Math.min(this.maxHp, d.hp);
    if (typeof d.hunger === 'number') this.hunger = Math.max(0, Math.min(this.maxHunger, d.hunger));
    // Saturação salva junto; save antigo sem ela mantém o padrão.
    if (typeof d.saturation === 'number') {
      this.saturation = Math.max(0, Math.min(this.hunger, d.saturation));
    }
    // Horario salvo volta e continua andando (offline automatico).
    if (typeof d.timeOfDay === 'number' && this.playMode === 'offline' && this.autoTime) {
      const t = ((d.timeOfDay % 1) + 1) % 1;
      this.offlineStartMs = Date.now() - (((t - 0.38) % 1 + 1) % 1) * DAY_CYCLE_SEC * 1000;
    }
    this.vel.set(0, 0, 0);
    this.fallPeakY = this.pos.y;
    this.pushHudSnapshot(true);
  }

  /** Mostra os caixõezinhos da morte no mundo (modelo próprio). */
  private caixoesLista: { id: string; x: number; y: number; z: number; dimension: string }[] = [];
  public mostrarCaixoes(lista: { id: string; x: number; y: number; z: number; dimension: string }[]) {
    this.caixoesLista = lista;
    for (const c of this.caixoesVisuais) { this.scene.remove(c.group); descartarGrupo(c.group); }
    this.caixoesVisuais = [];
    for (const c of lista) {
      if (c.dimension !== this.dimension) continue;
      const group = new THREE.Group();
      const madeira = new THREE.MeshStandardMaterial({ color: '#5c3a21' });
      const madeiraClara = new THREE.MeshStandardMaterial({ color: '#8a5a33' });
      const caixa = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.42, 0.55), madeira);
      caixa.position.y = 0.21;
      const tampa = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.14, 0.6), madeiraClara);
      tampa.position.y = 0.49;
      const cruzV = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.34, 0.05),
        new THREE.MeshStandardMaterial({ color: '#f8fafc', emissive: '#334155' }));
      cruzV.position.set(0, 0.72, 0);
      const cruzH = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.09, 0.05), cruzV.material);
      cruzH.position.set(0, 0.76, 0);
      group.add(caixa, tampa, cruzV, cruzH);
      group.position.set(c.x, c.y, c.z);
      this.scene.add(group);
      this.caixoesVisuais.push({ ...c, group });
    }
  }

  /** Caixãozinho perto do jogador (para abrir com E/toque). */
  private caixaoPerto(): string | null {
    for (const c of this.caixoesVisuais) {
      if (Math.hypot(this.pos.x - c.x, this.pos.z - c.z) < 2.6 && Math.abs(this.pos.y - c.y) < 2.6) {
        return c.id;
      }
    }
    return null;
  }

  /** Baú de madeira na mira (bloco alvo), se houver. */
  private findTargetedBauKey(): string | null {
    if (this.targetBlock && this.alvoNoAlcance()) {
      const { x, y, z } = this.targetBlock;
      const b = this.getBlockAt(x, y, z);
      if (b === BLOCK_IDS.CHEST || b === BLOCK_IDS.CARRINHO_BAU) return this.bauKey(x, y, z);
    }
    return null;
  }

  /** Raio da câmera pelo ponto tocado/clicado na tela. */
  private raioDaTela(clientX: number, clientY: number): THREE.Ray | null {
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    const ndc = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1,
    );
    const ray = new THREE.Raycaster();
    ray.setFromCamera(ndc, this.camera);
    return ray.ray;
  }

  /** Primeiro bloco sólido que o raio encontra (DDA), com a distância. */
  private primeiroBlocoNoRaio(
    o: THREE.Vector3, d: THREE.Vector3, maxDist: number,
  ): { x: number; y: number; z: number; bloco: number; dist: number } | null {
    let bx = Math.floor(o.x), by = Math.floor(o.y), bz = Math.floor(o.z);
    const passoX = d.x > 0 ? 1 : -1, passoY = d.y > 0 ? 1 : -1, passoZ = d.z > 0 ? 1 : -1;
    const tDeltaX = d.x !== 0 ? Math.abs(1 / d.x) : Infinity;
    const tDeltaY = d.y !== 0 ? Math.abs(1 / d.y) : Infinity;
    const tDeltaZ = d.z !== 0 ? Math.abs(1 / d.z) : Infinity;
    let tMaxX = d.x !== 0 ? ((d.x > 0 ? bx + 1 - o.x : o.x - bx) * tDeltaX) : Infinity;
    let tMaxY = d.y !== 0 ? ((d.y > 0 ? by + 1 - o.y : o.y - by) * tDeltaY) : Infinity;
    let tMaxZ = d.z !== 0 ? ((d.z > 0 ? bz + 1 - o.z : o.z - bz) * tDeltaZ) : Infinity;
    // A célula onde a câmera está também conta (tocar encostado).
    const b0 = this.getBlockAt(bx, by, bz);
    if (b0 !== BLOCK_IDS.AIR && b0 !== BLOCK_IDS.WATER) {
      return { x: bx, y: by, z: bz, bloco: b0, dist: 0 };
    }
    for (let i = 0; i < 64; i++) {
      let t: number;
      if (tMaxX <= tMaxY && tMaxX <= tMaxZ) { t = tMaxX; bx += passoX; tMaxX += tDeltaX; }
      else if (tMaxY <= tMaxZ) { t = tMaxY; by += passoY; tMaxY += tDeltaY; }
      else { t = tMaxZ; bz += passoZ; tMaxZ += tDeltaZ; }
      if (t > maxDist) return null;
      const bloco = this.getBlockAt(bx, by, bz);
      if (bloco !== BLOCK_IDS.AIR && bloco !== BLOCK_IDS.WATER) {
        return { x: bx, y: by, z: bz, bloco, dist: t };
      }
    }
    return null;
  }

  /**
   * Cama da vila (modelo 3D, sem bloco embaixo) que o raio acerta,
   * com a distância. É o coração do bug "clicar na cama abre baú/
   * fornalha": a cama não é bloco, então o raio de blocos atravessava
   * ela e acertava o baú/fornalha atrás. Agora cama e bloco disputam
   * pela distância e vale o primeiro.
   */
  private camaDaVilaNoRaio(ray: THREE.Ray): { casaId: string; dist: number } | null {
    if (this.dimension !== 'overworld') return null;
    const ponto = new THREE.Vector3();
    let melhor: { casaId: string; dist: number } | null = null;
    for (const casa of listarCasasDaVila()) {
      if (this.camasQuebradas.has(casa.id)) continue;
      const pos = posicaoCama(casa);
      const caixa = new THREE.Box3(
        new THREE.Vector3(pos.x - 0.6, BASE_GROUND_Y + 0.9, pos.z - 1.1),
        new THREE.Vector3(pos.x + 0.6, BASE_GROUND_Y + 1.7, pos.z + 1.1),
      );
      const hit = ray.intersectBox(caixa, ponto);
      if (!hit) continue;
      const dist = hit.distanceTo(ray.origin);
      if (!melhor || dist < melhor.dist) melhor = { casaId: casa.id, dist };
    }
    return melhor;
  }

  /**
   * Cama da vila na mira (centro da tela / olho do jogador), só se ela
   * estiver NA FRENTE do primeiro bloco mirado. Usado pelo E, botão
   * direito, botão de colocar do celular e controle.
   */
  private camaDaVilaNaMira(): { casaId: string } | null {
    if (this.dimension !== 'overworld') return null;
    const cp = Math.cos(this.pitch);
    const ray = new THREE.Ray(
      new THREE.Vector3(this.pos.x, this.pos.y + 1.62, this.pos.z),
      new THREE.Vector3(-Math.sin(this.yaw) * cp, Math.sin(this.pitch), -Math.cos(this.yaw) * cp),
    );
    const cama = this.camaDaVilaNoRaio(ray);
    if (!cama || cama.dist > 4.8) return null;
    if (this.targetBlock && (this.targetBlock.dist ?? 0) < cama.dist - 0.01) return null;
    return { casaId: cama.casaId };
  }

  /** Clicar na cama da vila: spawn marcado + dormir (via App). */
  private clicarCamaDaVila(casaId: string): boolean {
    const casa = listarCasasDaVila().find((c) => c.id === casaId);
    if (!casa) return false;
    const pos = posicaoCama(casa);
    if (Math.hypot(pos.x - this.pos.x, pos.z - this.pos.z) > 5) return false;
    this.callbacks.onPickCasaOuCama?.({ tipo: 'cama', casaId });
    return true;
  }

  /** Abre o interativo certo pela chave (baú/fornalha/mesas). */
  private abrirInterativo(tipo: 'bau' | 'fornalha' | 'mesa' | 'encantamento' | 'fusao' | 'vitrola', key: string): void {
    if (tipo === 'vitrola') {
      this.alternarVitrolaNaChave(key);
      return;
    }
    if (tipo === 'bau') {
      this.abrirBau(key);
      return;
    }
    this.exitPointerLock();
    if (tipo === 'fornalha') this.callbacks.onOpenFurnace?.(key);
    else if (tipo === 'mesa') this.callbacks.onOpenMesa?.();
    else if (tipo === 'encantamento') this.callbacks.onOpenEncantamento?.();
    else this.callbacks.onOpenFusao?.();
  }

  /**
   * Toque/clique direto no mundo (celular e mouse livre): vale o
   * PRIMEIRO alvo do raio — cama da vila (modelo 3D) ou bloco — o que
   * estiver mais perto. Tocar na cama dorme/marca spawn e NUNCA abre
   * o baú/fornalha atrás dela; tocar no baú/fornalha/mesa/porta abre
   * ele mesmo; tocar em parede/chão não abre nada que esteja atrás.
   */
  private interagirNaTela(clientX: number, clientY: number): boolean {
    const ray = this.raioDaTela(clientX, clientY);
    if (!ray) return false;
    const blocoHit = this.primeiroBlocoNoRaio(ray.origin, ray.direction, 14);
    const camaHit = this.camaDaVilaNoRaio(ray);
    if (camaHit && (!blocoHit || camaHit.dist < blocoHit.dist - 0.01)) {
      if (camaHit.dist > 5) return false;
      return this.clicarCamaDaVila(camaHit.casaId);
    }
    if (!blocoHit) return false;
    const { x, y, z, bloco } = blocoHit;
    // Só interage de perto, igual ao E (~5 blocos do centro).
    if (Math.hypot(x + 0.5 - this.pos.x, y + 0.5 - this.pos.y, z + 0.5 - this.pos.z) > 5) return false;
    if (bloco === BLOCK_IDS.PURIFICADOR_AGUA) {
      return this.usarItemOceano();
    }
    if (bloco === BLOCK_IDS.VITROLA) {
      return this.alternarVitrola(x, y, z);
    }
    if (bloco === BLOCK_IDS.CHEST || bloco === BLOCK_IDS.CARRINHO_BAU) {
      this.abrirBau(this.bauKey(x, y, z));
      return true;
    }
    if (bloco === BLOCK_IDS.BED || bloco === BLOCK_IDS.BED_CABECEIRA) {
      return this.clicarCamaColocada(x, y, z);
    }
    if (bloco === BLOCK_IDS.FURNACE || bloco === BLOCK_IDS.GRILL) {
      this.abrirInterativo('fornalha', this.fornalhaKey(x, y, z, bloco === BLOCK_IDS.GRILL));
      return true;
    }
    if (bloco === BLOCK_IDS.MESA_CONSTRUCAO) { this.abrirInterativo('mesa', `${x},${y},${z}`); return true; }
    if (bloco === BLOCK_IDS.MESA_ENCANTAMENTO) { this.abrirInterativo('encantamento', `${x},${y},${z}`); return true; }
    if (bloco === BLOCK_IDS.MESA_FUSAO) { this.abrirInterativo('fusao', `${x},${y},${z}`); return true; }
    if (
      bloco === BLOCK_IDS.PORTA || bloco === BLOCK_IDS.PORTA_CIMA ||
      bloco === BLOCK_IDS.PORTA_ABERTA || bloco === BLOCK_IDS.PORTA_ABERTA_CIMA
    ) {
      return this.alternarPortaEm(x, y, z);
    }
    return false;
  }

  /** As duas metades da cama inteira colocada, a partir de uma delas. */
  private metadesDaCama(x: number, y: number, z: number):
    { pe: [number, number, number]; cab: [number, number, number] } | null {
    const b = this.getBlockAt(x, y, z);
    if (b !== BLOCK_IDS.BED && b !== BLOCK_IDS.BED_CABECEIRA) return null;
    const parceiro = b === BLOCK_IDS.BED ? BLOCK_IDS.BED_CABECEIRA : BLOCK_IDS.BED;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as [number, number][]) {
      if (this.getBlockAt(x + dx, y, z + dz) === parceiro) {
        return b === BLOCK_IDS.BED
          ? { pe: [x, y, z], cab: [x + dx, y, z + dz] }
          : { pe: [x + dx, y, z + dz], cab: [x, y, z] };
      }
    }
    // Cama antiga de um bloco só (mundo salvo antes): trata como pé.
    return { pe: [x, y, z], cab: [x, y, z] };
  }

  /** Avisa o App que clicou na cama colocada (marcar spawn/dormir). */
  private clicarCamaColocada(x: number, y: number, z: number): boolean {
    const metades = this.metadesDaCama(x, y, z);
    if (!metades) return false;
    // Spawn marcado não guarda dimensão: cama em dimensão marcava
    // spawn nas coordenadas dela no mundo errado.
    if (this.dimension !== 'overworld') {
      this.callbacks.onPlayerStatusMsg?.('🛏️ Só dá para dormir e marcar spawn em cama no mundo normal!');
      return true;
    }
    if (Math.hypot(x + 0.5 - this.pos.x, y + 0.5 - this.pos.y, z + 0.5 - this.pos.z) > 5) {
      return false;
    }
    const [px, py, pz] = metades.pe;
    const [cx, , cz] = metades.cab;
    this.callbacks.onCamaColocadaClicada?.({
      centroX: (px + cx) / 2 + 0.5,
      centroZ: (pz + cz) / 2 + 0.5,
      y: py + 1.1,
      chave: `${px},${py},${pz}`,
    });
    return true;
  }

  /** Cama colocada na mira (para usar com botão direito / E / controle). */
  private camaColocadaNaMira(): boolean {
    if (!this.targetBlock || !this.alvoNoAlcance()) return false;
    const { x, y, z } = this.targetBlock;
    const b = this.getBlockAt(x, y, z);
    if (b !== BLOCK_IDS.BED && b !== BLOCK_IDS.BED_CABECEIRA) return false;
    return this.clicarCamaColocada(x, y, z);
  }

  private findNearbyChest(): ShipwreckInfo | null {
    let best: ShipwreckInfo | null = null;
    let bestDist = 4.6;
    for (const sw of this.shipwrecks) {
      const d = Math.hypot(sw.info.x - this.pos.x, sw.info.y - this.pos.y, sw.info.z - this.pos.z);
      if (d < bestDist) {
        bestDist = d;
        best = sw.info;
      }
    }
    return best;
  }

  public collectShipwreckChest(chestId: string): boolean {
    const found = this.shipwrecks.find((sw) => sw.info.id === chestId);
    if (!found || found.info.looted) return false;
    found.info.looted = true;
    found.rig.markLooted();
    soundEngine.playChestOpen();
    for (const item of found.info.loot) {
      this.callbacks.onItemCollected(item.itemId, item.count);
    }
    if (this.playMode === 'offline') {
      try {
        const looted = this.shipwrecks.filter((s) => s.info.looted).map((s) => s.info.id);
        localStorage.setItem(`brasilcraft_chests_${this.worldId}`, JSON.stringify(looted));
      } catch {
        // Ignore storage error
      }
    }
    this.pushHudSnapshot(true);
    return true;
  }


  // --- Plantações do jogador: crescer em etapas e salvar no mundo ---
  // Chave com dimensão: plantar na Sombria/Tesouro não colide nem é
  // apagado ao viajar (registro antigo sem dimensão = overworld).
  private chavePlantacao(x: number, y: number, z: number): string {
    return `${this.dimension}|${x},${y},${z}`;
  }
  private carregarPlantacoes() {
    try {
      const raw = localStorage.getItem(`brasilcraft_plantacoes_${this.worldId}`);
      const obj = raw ? (JSON.parse(raw) as Record<string, { cropBlock: number; plantedAt: number }>) : {};
      this.plantacoes = new Map(
        Object.entries(obj).map(([k, v]) => [k.includes('|') ? k : `overworld|${k}`, v]),
      );
    } catch {
      this.plantacoes = new Map();
    }
  }

  private salvarPlantacoes() {
    try {
      localStorage.setItem(
        `brasilcraft_plantacoes_${this.worldId}`,
        JSON.stringify(Object.fromEntries(this.plantacoes)),
      );
    } catch {
      // Storage full fallback
    }
  }

  /** Muda crescida: carimba a árvore inteira (tronco + copa) no lugar
   *  do broto, só ocupando ar/folha para não comer construção. */
  private crescerArvore(x: number, y: number, z: number, mudaId: number) {
    const info = MUDAS_ARVORE[mudaId] ?? MUDAS_ARVORE[ITEM_IDS.MUDA_PAU_BRASIL];
    const coqueiro = mudaId === ITEM_IDS.MUDA_COQUEIRO;
    const tronco = coqueiro ? BLOCK_IDS.LOG_PALM : BLOCK_IDS.LOG_PAU_BRASIL;
    const altura = info.altura;
    const folha = info.folha;
    const por = (bx: number, by: number, bz: number, id: number) => {
      const atual = this.getBlockAt(bx, by, bz);
      if (atual === BLOCK_IDS.AIR || atual === BLOCK_IDS.BROTO ||
          atual === BLOCK_IDS.LEAVES_GREEN || atual === BLOCK_IDS.LEAVES_IPE_YELLOW ||
          atual === BLOCK_IDS.LEAVES_IPE_PURPLE) {
        this.setBlockLocal(bx, by, bz, id);
        this.sendWs({ type: 'block:set', x: bx, y: by, z: bz, blockId: id });
      }
    };
    for (let i = 0; i < altura; i++) por(x, y + i, z, tronco);
    if (coqueiro) {
      // Copa do coqueiro: folhas abertas no topo, em cruz comprida.
      const topo = y + altura;
      for (const [dx, dz] of [[1,0],[-1,0],[0,1],[0,-1],[2,0],[-2,0],[0,2],[0,-2],[1,1],[-1,-1],[1,-1],[-1,1]] as const) {
        por(x + dx, topo, z + dz, folha);
      }
      por(x, topo + 1, z, folha);
    } else {
      // Copa do Pau-Brasil: duas camadas largas e o topo fechado.
      for (const camada of [altura - 2, altura - 1]) {
        for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) {
          if (dx === 0 && dz === 0) continue;
          if (Math.abs(dx) === 2 && Math.abs(dz) === 2 && ((x + z + dx + dz) & 1) === 0) continue;
          por(x + dx, y + camada, z + dz, folha);
        }
      }
      for (const [dx, dz] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]] as const) {
        por(x + dx, y + altura, z + dz, folha);
      }
    }
    soundEngine.playPlace();
  }

  /**
   * Crescimento em etapas: broto (0-40%) -> planta verde (40-100%) ->
   * madura, pronta para colher. Perto da água cresce 2x mais rápido.
   */
  private updatePlantacoes(dt: number) {
    if (this.plantacoes.size === 0) return;
    this.plantacaoTimer -= dt;
    if (this.plantacaoTimer > 0) return;
    this.plantacaoTimer = 1;
    const agora = Date.now();
    for (const [chave, plantada] of Array.from(this.plantacoes.entries())) {
      const [dimChave, coords] = chave.includes('|') ? chave.split('|') : ['overworld', chave];
      if (dimChave !== this.dimension) continue;
      const [x, y, z] = coords.split(',').map(Number);
      const atual = this.getBlockAt(x, y, z);
      if (plantada.cropBlock >= 0 && atual !== BLOCK_IDS.BROTO && atual !== plantada.cropBlock) {
        this.plantacoes.delete(chave);
        this.salvarPlantacoes();
        continue;
      }
      // Muda de árvore (cropBlock negativo): broto -> tronquinho com
      // folhinha -> árvore inteira com tronco e copa, igual Minecraft.
      if (plantada.cropBlock < 0) {
        const idadeMuda = (agora - plantada.plantedAt) / 1000;
        const mudaId = -plantada.cropBlock;
        const ehCoqueiro = mudaId === ITEM_IDS.MUDA_COQUEIRO;
        if (atual !== BLOCK_IDS.BROTO && atual !== BLOCK_IDS.LOG_PAU_BRASIL && atual !== BLOCK_IDS.LOG_PALM) {
          this.plantacoes.delete(chave);
          this.salvarPlantacoes();
          continue;
        }
        if (idadeMuda >= 80) {
          this.crescerArvore(x, y, z, mudaId);
          this.plantacoes.delete(chave);
          this.salvarPlantacoes();
          this.callbacks.onPlayerStatusMsg?.(`🌳 A árvore de ${MUDAS_ARVORE[mudaId]?.nome ?? 'Pau-Brasil'} cresceu!`);
        } else if (idadeMuda >= 35 && atual === BLOCK_IDS.BROTO) {
          const tronquinho = ehCoqueiro ? BLOCK_IDS.LOG_PALM : BLOCK_IDS.LOG_PAU_BRASIL;
          this.setBlockLocal(x, y, z, tronquinho);
          this.sendWs({ type: 'block:set', x, y, z, blockId: tronquinho });
          if (this.getBlockAt(x, y + 1, z) === BLOCK_IDS.AIR) {
            this.setBlockLocal(x, y + 1, z, BLOCK_IDS.LEAVES_GREEN);
            this.sendWs({ type: 'block:set', x, y: y + 1, z, blockId: BLOCK_IDS.LEAVES_GREEN });
          }
        }
        continue;
      }
      // Cana-de-acucar: sobe um gomo a cada ~40s ate 3 de altura
      // (chuva do clima umido acelera). Colher o gomo de baixo
      // derruba os de cima junto, igual Minecraft.
      if (plantada.cropBlock === BLOCK_IDS.CANA_ACUCAR_BLOCO) {
        if (atual !== BLOCK_IDS.CANA_ACUCAR_BLOCO) {
          this.plantacoes.delete(chave);
          this.salvarPlantacoes();
          continue;
        }
        let topo = y;
        while (this.getBlockAt(x, topo + 1, z) === BLOCK_IDS.CANA_ACUCAR_BLOCO) topo++;
        const alturaCana = topo - y + 1;
        const espera = this.weather === 'sol' ? 40 : 26;
        if (alturaCana < 3 && (agora - plantada.plantedAt) / 1000 >= espera &&
            this.getBlockAt(x, topo + 1, z) === BLOCK_IDS.AIR) {
          this.setBlockLocal(x, topo + 1, z, BLOCK_IDS.CANA_ACUCAR_BLOCO);
          this.sendWs({ type: 'block:set', x, y: topo + 1, z, blockId: BLOCK_IDS.CANA_ACUCAR_BLOCO });
          plantada.plantedAt = agora;
          this.salvarPlantacoes();
        }
        continue;
      }
      // Bambu plantado: sobe um gomo a cada ~25s ate 12 de
      // altura, igual Minecraft (farm de bambu de verdade).
      if (plantada.cropBlock === BLOCK_IDS.BAMBU_GRANDE) {
        if (atual !== BLOCK_IDS.BAMBU_GRANDE) {
          this.plantacoes.delete(chave);
          this.salvarPlantacoes();
          continue;
        }
        let topo = y;
        while (this.getBlockAt(x, topo + 1, z) === BLOCK_IDS.BAMBU_GRANDE) topo++;
        const alturaBambu = topo - y + 1;
        if (alturaBambu < 12 && (agora - plantada.plantedAt) / 1000 >= 25 &&
            this.getBlockAt(x, topo + 1, z) === BLOCK_IDS.AIR) {
          this.setBlockLocal(x, topo + 1, z, BLOCK_IDS.BAMBU_GRANDE);
          this.sendWs({ type: 'block:set', x, y: topo + 1, z, blockId: BLOCK_IDS.BAMBU_GRANDE });
          plantada.plantedAt = agora;
          this.salvarPlantacoes();
        }
        continue;
      }
      const crop = CROP_BY_BLOCK[plantada.cropBlock];
      if (!crop) continue;
      // Água do lado ou embaixo: cresce o dobro de rápido.
      const pertoDaAgua =
        this.getBlockAt(x + 1, y - 1, z) === BLOCK_IDS.WATER ||
        this.getBlockAt(x - 1, y - 1, z) === BLOCK_IDS.WATER ||
        this.getBlockAt(x, y - 1, z + 1) === BLOCK_IDS.WATER ||
        this.getBlockAt(x, y - 1, z - 1) === BLOCK_IDS.WATER;
      // Clima do bioma na plantacao: chuva faz crescer mais rapido;
      // no sertao/deserto/cerrado sem agua do lado, cresce devagar.
      const climaPlantacao = BIOME_CATALOG[getBiomeAt(x, z)];
      const fatorClima = this.weather !== 'sol' ? 1.6
        : !pertoDaAgua && climaPlantacao.chanceChuva < 0.5 ? 0.65
        : 1;
      const idade = (agora - plantada.plantedAt) / 1000 * (pertoDaAgua ? 2 : 1) * fatorClima;
      if (atual === BLOCK_IDS.BROTO && idade >= crop.growSeconds * 0.4) {
        this.setBlockLocal(x, y, z, plantada.cropBlock);
        this.sendWs({ type: 'block:set', x, y, z, blockId: plantada.cropBlock });
        // Milho cresce para 2 blocos de altura.
        if (plantada.cropBlock === BLOCK_IDS.CROP_MILHO &&
            this.getBlockAt(x, y + 1, z) === BLOCK_IDS.AIR) {
          this.setBlockLocal(x, y + 1, z, BLOCK_IDS.CROP_MILHO);
          this.sendWs({ type: 'block:set', x, y: y + 1, z, blockId: BLOCK_IDS.CROP_MILHO });
        }
      }
    }
  }

  /** Estado salvo dos pets/montarias deste mundo (domado, sela, casa). */
  private carregarPetsSalvos(): Record<string, { domado?: boolean; sentado?: boolean; selado?: boolean; comColeira?: boolean; bauCostas?: boolean; domaPontos?: number; homeX?: number; homeZ?: number }> {
    try {
      const raw = localStorage.getItem(`brasilcraft_pets_${this.worldId}`);
      if (raw) return JSON.parse(raw);
    } catch { /* segue sem registro */ }
    return {};
  }

  /** Aplica domado/sela/coleira/casa salvos (chamado no init). */
  private aplicarPetsSalvos() {
    const salvos = this.carregarPetsSalvos();
    for (const an of this.animals) {
      const s = salvos[an.id];
      if (!s) continue;
      an.domado = Boolean(s.domado);
      an.sentado = Boolean(s.sentado);
      an.selado = Boolean(s.selado);
      an.comColeira = Boolean(s.comColeira);
      an.bauCostas = Boolean(s.bauCostas);
      an.domaPontos = s.domaPontos ?? 0;
      if (s.homeX !== undefined && s.homeZ !== undefined) {
        an.homeX = s.homeX; an.homeZ = s.homeZ;
        an.x = s.homeX; an.z = s.homeZ;
        an.y = this.findSpawnGroundY(an.x, an.z);
        an.homeY = an.y;
        an.rig.group.position.set(an.x, an.y, an.z);
      }
      this.atualizarVisualPetMontaria(an);
    }
  }

  private salvarPets() {
    const obj: Record<string, object> = {};
    for (const an of this.animals) {
      if (!an.domado && !an.selado && !an.comColeira && an.domaPontos <= 0) continue;
      obj[an.id] = {
        domado: an.domado, sentado: an.sentado, selado: an.selado,
        comColeira: an.comColeira, bauCostas: an.bauCostas,
        domaPontos: an.domaPontos, homeX: an.homeX, homeZ: an.homeZ,
      };
    }
    try { localStorage.setItem(`brasilcraft_pets_${this.worldId}`, JSON.stringify(obj)); } catch { /* storage cheio */ }
  }

  /** Coraçãozinhos subindo (domar/alimentar), igual ao Minecraft. */
  private coracoes(x: number, y: number, z: number) {
    for (let i = 0; i < 7 && this.debrisParticles.length < this.tetoFragmentos(); i++) {
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.13, 0.13, 0.05),
        new THREE.MeshBasicMaterial({ color: i % 2 ? '#f472b6' : '#e11d48' }),
      );
      mesh.position.set(x + (Math.random() - 0.5) * 0.8, y + Math.random() * 0.3, z + (Math.random() - 0.5) * 0.8);
      this.scene.add(mesh);
      this.debrisParticles.push({
        mesh, vx: (Math.random() - 0.5) * 0.5, vy: 1.1 + Math.random() * 0.7,
        vz: (Math.random() - 0.5) * 0.5, life: 0, maxLife: 0.9 + Math.random() * 0.5,
      });
    }
  }

  /** Sela de couro / coleira / baú nas costas aparecendo no animal. */
  private atualizarVisualPetMontaria(an: (typeof this.animals)[number]) {
    const couro = new THREE.MeshStandardMaterial({ color: '#92400e', roughness: 0.85 });
    const couroEscuro = new THREE.MeshStandardMaterial({ color: '#7c2d12', roughness: 0.9 });
    const dourado = new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.35, metalness: 0.5 });
    if (an.selado && !an.selaMesh) {
      const g = new THREE.Group();
      const escala = ANIMAL_TAMANHO[an.kind].escala;
      const topo = (an.kind === 'cavalo' ? 1.0 : 0.9) * escala;
      const assento = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.13, 0.66), couro);
      assento.position.set(0, topo + 0.05, -0.05);
      const abaL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.55), couroEscuro);
      abaL.position.set(-0.36, topo - 0.18, -0.05);
      const abaR = abaL.clone(); abaR.position.x = 0.36;
      const fivela = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.06), dourado);
      fivela.position.set(0.42, topo - 0.3, -0.05);
      g.add(assento, abaL, abaR, fivela);
      // Estribos dos lados (onde o pé do personagem apoia montado) e
      // rédeas da frente da sela até o pescoço do animal, para as mãos
      // segurando na frente fazerem sentido visual.
      const correia = new THREE.MeshStandardMaterial({ color: '#451a03', roughness: 0.9 });
      for (const lado of [-1, 1]) {
        const tira = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.5, 0.09), correia);
        tira.position.set(lado * 0.4, topo - 0.32, 0.02);
        const estribo = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.05, 0.3), dourado);
        estribo.position.set(lado * 0.4, topo - 0.58, 0.04);
        const redea = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.035, 0.95 * escala), correia);
        redea.position.set(lado * 0.17, topo + 0.22, 0.42 * escala);
        redea.rotation.x = 0.32;
        redea.rotation.y = -lado * 0.1;
        g.add(tira, estribo, redea);
      }
      if (an.bauCostas) {
        const bau = new THREE.Mesh(
          new THREE.BoxGeometry(0.55, 0.45, 0.55),
          new THREE.MeshStandardMaterial({ color: '#8a5a2b', roughness: 0.9 }),
        );
        bau.position.set(0, topo + 0.05, -0.62);
        const fecho = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.05), dourado);
        fecho.position.set(0, topo + 0.1, -0.92);
        g.add(bau, fecho);
      }
      an.selaMesh = g;
      an.rig.group.add(g);
    } else if (!an.selado && an.selaMesh) {
      an.rig.group.remove(an.selaMesh);
      an.selaMesh = null;
    }
    if (an.comColeira && !an.coleiraMesh) {
      const g = new THREE.Group();
      const escala = ANIMAL_TAMANHO[an.kind].escala;
      const anel = new THREE.Mesh(
        new THREE.TorusGeometry(0.24 * escala, 0.045, 6, 14),
        new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.7 }),
      );
      anel.position.set(0, (an.kind === 'cachorro' ? 0.62 : 0.55) * escala, (an.kind === 'cachorro' ? 0.34 : 0.28) * escala);
      anel.rotation.x = 0.5;
      const plaquinha = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.03), dourado);
      plaquinha.position.set(0, anel.position.y - 0.24 * escala, anel.position.z + 0.1);
      g.add(anel, plaquinha);
      an.coleiraMesh = g;
      an.rig.group.add(g);
    }
  }

  /** Desmonta do cavalo/burro (E, agachar, água ou morte). */
  private desmontar(queda = false) {
    if (!this.montadoEm) return;
    const an = this.montadoEm;
    this.montadoEm = null;
    this.montariaControlada = false;
    const lado = queda ? 1.6 : 1.1;
    this.pos.x = an.x + Math.cos(this.yaw) * lado;
    this.pos.z = an.z - Math.sin(this.yaw) * lado;
    // Descer do animal é local (altura do animal), nunca topo da
    // coluna — desmontar na caverna teleportava para a superfície.
    this.pos.y = an.y + 0.4;
    if (this.collidesPlayer(this.pos.x, this.pos.y, this.pos.z)) {
      const livre = this.posicaoLivrePerto(an.x, an.y + 0.4, an.z, 2);
      if (livre) this.pos.set(livre.x, livre.y, livre.z);
    }
    this.vel.y = queda ? 4.5 : 1.5;
    this.fallPeakY = this.pos.y;
    an.homeX = an.x; an.homeZ = an.z; an.homeY = an.y;
    this.salvarPets();
    this.callbacks.onPlayerStatusMsg?.(
      queda ? `O ${ANIMAL_NAMES[an.kind].toLowerCase()} empinou e te derrubou! Alimenta com cenoura/milho e tenta de novo.` : `Você desceu do ${ANIMAL_NAMES[an.kind].toLowerCase()}.`,
    );
  }

  /**
   * E (Entrar/Usar) na farm: abre/fecha o portão mirado ou perto, e
   * alimenta o animal perto com a comida certa na mão (ele passa a
   * morar ali — é assim que fica dentro do cercado).
   */
  // -------------------------------------------------------------------
  // Energia da Brasa Viva (pedido do Gilberto): placa de pressao liga
  // o Fio de Brasa Viva (cristal verde-azulado, bem diferente do
  // redstone), a energia anda pelo fio no chao/parede e abre porta e
  // portao e ativa pistao e pistao grudento. Saiu da placa, desliga
  // tudo: fio apaga, porta fecha, pistao recolhe (grudento puxa).
  // -------------------------------------------------------------------
  private chaveEnergia(x: number, y: number, z: number): string {
    return `${x},${y},${z}`;
  }

  private placaOcupada(x: number, y: number, z: number, id: number): boolean {
    // Igual ao Minecraft: placa de MADEIRA detecta qualquer coisa
    // (jogador, animal, mob e item dropado); placa de PEDRA so
    // jogador e mob/animal (item dropado nao liga).
    const emCima = (ex: number, ey: number, ez: number) =>
      Math.floor(ex) === x && Math.floor(ez) === z &&
      ey - y > -0.15 && ey - y < 0.65;
    if (!this.morto && emCima(this.pos.x, this.pos.y, this.pos.z)) return true;
    for (const p of this.remotePlayers.values()) {
      if (emCima(p.x, p.y, p.z)) return true;
    }
    for (const an of this.animals) {
      if (Math.hypot(an.x - (x + 0.5), an.z - (z + 0.5)) < 28 && emCima(an.x, an.y, an.z)) return true;
    }
    for (const m of this.mobs) {
      if (emCima(m.x, m.y, m.z)) return true;
    }
    if (placaPressaoBase(id) === BLOCK_IDS.PLACA_PRESSAO_MADEIRA) {
      for (const ent of this.droppedItems.values()) {
        const s = ent.state;
        // Item dropado repousa em cima da celula da placa (~y+1.14).
        if (Math.floor(s.x) === x && Math.floor(s.z) === z &&
          s.y - y > -0.15 && s.y - y < 1.4) return true;
      }
    }
    return false;
  }

  // >0 = remesh vai pra fila fatiada em vez de reconstruir o chunk
  // inteiro na hora (24 fios ligando = 24 remeshes no mesmo tick
  // engasgava o Moto G9; na fila, o mesmo chunk entra uma vez só).
  private remeshEmLote = 0;
  private definirBlocoEnergia(x: number, y: number, z: number, id: number) {
    if (this.getBlockAt(x, y, z) === id) return;
    this.remeshEmLote++;
    try {
      this.setBlockLocal(x, y, z, id);
    } finally {
      this.remeshEmLote--;
    }
    this.sendWs({ type: 'block:set', x, y, z, blockId: id });
  }

  private blocoEmpurravel(id: number): boolean {
    if (id === BLOCK_IDS.AIR || id === BLOCK_IDS.WATER) return true;
    if (ehCabecaPistao(id)) return false;
    const info = infoPistao(id);
    if (info?.esticado) return false;
    const imoveis = new Set<number>([
      BLOCK_IDS.LAVA, BLOCK_IDS.ALTAR_FINAL, BLOCK_IDS.ALTAR_TESOURO,
      BLOCK_IDS.PORTAL_TO_OVERWORLD, BLOCK_IDS.PORTAL_TO_TESOURO,
      BLOCK_IDS.PORTAL_TO_SOMBRIA, BLOCK_IDS.MOLDURA_RETORNO,
      BLOCK_IDS.MOLDURA_TESOURO, BLOCK_IDS.MOLDURA_SOMBRIA,
      BLOCK_IDS.BED, BLOCK_IDS.BED_CABECEIRA, BLOCK_IDS.CHEST,
      BLOCK_IDS.FURNACE, BLOCK_IDS.GRILL, BLOCK_IDS.MESA_CONSTRUCAO,
      BLOCK_IDS.MESA_ENCANTAMENTO, BLOCK_IDS.MESA_FUSAO,
      BLOCK_IDS.PORTA, BLOCK_IDS.PORTA_CIMA, BLOCK_IDS.PORTA_ABERTA,
      BLOCK_IDS.PORTA_ABERTA_CIMA, BLOCK_IDS.PORTAO, BLOCK_IDS.PORTAO_ABERTO,
      BLOCK_IDS.TOMBSTONE,
      BLOCK_IDS.CARRINHO_MINA, BLOCK_IDS.CARRINHO_BAU,
      // Planta/placa/fio/cacto: empurrar só trocava o id e o
      // registro de crescimento/energia ficava na coordenada velha.
      BLOCK_IDS.BROTO, BLOCK_IDS.CANA_ACUCAR_BLOCO,
      BLOCK_IDS.CROP_MILHO, BLOCK_IDS.CROP_MANDIOCA, BLOCK_IDS.CROP_TRIGO,
      BLOCK_IDS.CROP_CENOURA, BLOCK_IDS.CROP_BATATA, BLOCK_IDS.CROP_ABOBORA,
      BLOCK_IDS.CROP_MELANCIA, BLOCK_IDS.CROP_FEIJAO, BLOCK_IDS.CROP_ARROZ,
      BLOCK_IDS.CROP_TOMATE, BLOCK_IDS.CACTO, BLOCK_IDS.MANDACARU,
      BLOCK_IDS.XIQUE_XIQUE, BLOCK_IDS.PLACA_PRESSAO_MADEIRA,
      BLOCK_IDS.PLACA_PRESSAO_PEDRA, BLOCK_IDS.PLACA_PRESSAO_MADEIRA_PISADA,
      BLOCK_IDS.PLACA_PRESSAO_PEDRA_PISADA, BLOCK_IDS.FIO_BRASA_VIVA,
      BLOCK_IDS.FIO_BRASA_VIVA_LIGADO,
    ]);
    return !imoveis.has(id);
  }

  private grupoAnimacaoPistao(grudento: boolean): THREE.Group {
    const group = new THREE.Group();
    const matCabeca = new THREE.MeshStandardMaterial({
      color: grudento ? 0x65a30d : 0xb07a3f, roughness: 0.8,
    });
    const matBraco = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.45, metalness: 0.5 });
    const cabeca = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), matCabeca);
    const braco = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), matBraco);
    cabeca.name = 'cabeca';
    braco.name = 'braco';
    group.add(braco);
    group.add(cabeca);
    return group;
  }

  private posicionarAnimacaoPistao(a: (typeof this.animacoesPistao)[number]) {
    const dirs: [number, number][] = [[0, -1], [0, 1], [1, 0], [-1, 0]];
    const [dx, dz] = dirs[a.direcao];
    const avanco = a.esticando ? a.t : 1 - a.t;
    const cabeca = a.group.getObjectByName('cabeca') as THREE.Mesh;
    const braco = a.group.getObjectByName('braco') as THREE.Mesh;
    // Cabeca sai da frente da base e anda 1 bloco ate a celula da frente.
    const cx = a.x + 0.5 + dx * (0.61 + avanco * 0.78);
    const cz = a.z + 0.5 + dz * (0.61 + avanco * 0.78);
    cabeca.position.set(cx, a.y + 0.5, cz);
    cabeca.scale.set(dx !== 0 ? 0.22 : 1, 1, dz !== 0 ? 0.22 : 1);
    const comprimento = 0.28 + avanco * 0.78;
    braco.position.set(
      a.x + 0.5 + dx * (0.36 + comprimento / 2),
      a.y + 0.5,
      a.z + 0.5 + dz * (0.36 + comprimento / 2),
    );
    braco.scale.set(dx !== 0 ? comprimento : 0.32, 0.32, dz !== 0 ? comprimento : 0.32);
  }

  private esticarPistao(x: number, y: number, z: number, id: number): boolean {
    const info = infoPistao(id);
    if (!info || info.esticado) return false;
    const dirs: [number, number][] = [[0, -1], [0, 1], [1, 0], [-1, 0]];
    const [dx, dz] = dirs[info.direcao];
    // Pistao na frente de cana/planta QUEBRA e derruba o item,
    // igual ao Minecraft (e assim que a farm automatica de cana
    // colhe: o toco fica e rebrota). Cana acima da quebrada cai
    // junto, gomo por gomo.
    {
      const fx = x + dx;
      const fz = z + dz;
      const frente = this.getBlockAt(fx, y, fz);
      if (frente === BLOCK_IDS.CANA_ACUCAR_BLOCO) {
        let topo = y;
        while (this.getBlockAt(fx, topo + 1, fz) === BLOCK_IDS.CANA_ACUCAR_BLOCO) topo++;
        for (let cy = topo; cy >= y; cy--) {
          this.definirBlocoEnergia(fx, cy, fz, BLOCK_IDS.AIR);
          this.spawnDroppedItem(ITEM_IDS.CANA_ACUCAR, 1, fx + 0.5, cy + 0.5, fz + 0.5,
            dx * 0.8, 0.6, dz * 0.8, true);
        }
        this.plantacoes.delete(this.chavePlantacao(fx, y, fz));
      } else if (frente === BLOCK_IDS.BROTO || CROP_BY_BLOCK[frente]) {
        const crop = CROP_BY_BLOCK[frente];
        this.definirBlocoEnergia(fx, y, fz, BLOCK_IDS.AIR);
        this.spawnDroppedItem(crop ? crop.foodId : ITEM_IDS.CANA_ACUCAR, 1,
          fx + 0.5, y + 0.5, fz + 0.5, dx * 0.8, 0.6, dz * 0.8, true);
      }
    }
    // Fileira de blocos na frente: empurra ate 8, igual ao Minecraft.
    const fileira: { x: number; y: number; z: number; id: number }[] = [];
    let cx = x + dx;
    let cz = z + dz;
    for (let i = 0; i < 9; i++) {
      const b = this.getBlockAt(cx, y, cz);
      if (b === BLOCK_IDS.AIR || b === BLOCK_IDS.WATER) break;
      if (!this.blocoEmpurravel(b) || fileira.length >= 8) return false;
      fileira.push({ x: cx, y, z: cz, id: b });
      cx += dx;
      cz += dz;
    }
    if (this.getBlockAt(cx, y, cz) !== BLOCK_IDS.AIR &&
        this.getBlockAt(cx, y, cz) !== BLOCK_IDS.WATER) return false;
    // Move de tras para frente para nao sobrescrever ninguem.
    for (let i = fileira.length - 1; i >= 0; i--) {
      const b = fileira[i];
      this.definirBlocoEnergia(b.x + dx, b.y, b.z + dz, b.id);
    }
    // A celula da frente fica livre para a cabeca entrar no fim da
    // animacao (sem isto o bloco empurrado ficava duplicado).
    this.definirBlocoEnergia(x + dx, y, z + dz, BLOCK_IDS.AIR);
    this.definirBlocoEnergia(
      x, y, z, pistaoNaDirecao(info.grudento, true, info.direcao),
    );
    const group = this.grupoAnimacaoPistao(info.grudento);
    const anim = {
      chave: this.chaveEnergia(x, y, z), x, y, z, direcao: info.direcao,
      grudento: info.grudento, esticando: true, t: 0, group, puxar: null,
    };
    this.posicionarAnimacaoPistao(anim);
    this.scene.add(group);
    this.animacoesPistao.push(anim);
    soundEngine.playPistao(true);
    this.spawnBlockDebris(x + dx, y, z + dz, BLOCK_IDS.FIO_BRASA_VIVA_LIGADO, 6);
    return true;
  }

  private recolherPistao(x: number, y: number, z: number, id: number) {
    const info = infoPistao(id);
    if (!info || !info.esticado) return;
    const dirs: [number, number][] = [[0, -1], [0, 1], [1, 0], [-1, 0]];
    const [dx, dz] = dirs[info.direcao];
    const hx = x + dx;
    const hz = z + dz;
    if (ehCabecaPistao(this.getBlockAt(hx, y, hz))) {
      this.definirBlocoEnergia(hx, y, hz, BLOCK_IDS.AIR);
    }
    this.definirBlocoEnergia(
      x, y, z, pistaoNaDirecao(info.grudento, false, info.direcao),
    );
    // Grudento: o bloco colado na cabeca volta junto.
    let puxar: { x: number; y: number; z: number; id: number } | null = null;
    if (info.grudento) {
      const bx = hx + dx;
      const bz = hz + dz;
      const b = this.getBlockAt(bx, y, bz);
      if (b !== BLOCK_IDS.AIR && b !== BLOCK_IDS.WATER && this.blocoEmpurravel(b)) {
        puxar = { x: bx, y, z: bz, id: b };
      }
    }
    const group = this.grupoAnimacaoPistao(info.grudento);
    const anim = {
      chave: this.chaveEnergia(x, y, z), x, y, z, direcao: info.direcao,
      grudento: info.grudento, esticando: false, t: 0, group, puxar,
    };
    this.posicionarAnimacaoPistao(anim);
    this.scene.add(group);
    this.animacoesPistao.push(anim);
    soundEngine.playPistao(false);
  }

  private atualizarAnimacoesPistao(dt: number) {
    if (this.animacoesPistao.length === 0) return;
    const dirs: [number, number][] = [[0, -1], [0, 1], [1, 0], [-1, 0]];
    for (const a of [...this.animacoesPistao]) {
      a.t = Math.min(1, a.t + dt / 0.16);
      this.posicionarAnimacaoPistao(a);
      if (a.t < 1) continue;
      this.scene.remove(a.group); descartarGrupo(a.group);
      this.animacoesPistao = this.animacoesPistao.filter((o) => o !== a);
      const [dx, dz] = dirs[a.direcao];
      const hx = a.x + dx;
      const hz = a.z + dz;
      const baseId = this.getBlockAt(a.x, a.y, a.z);
      if (a.esticando) {
        // Cabeca de verdade entra na celula da frente no fim da animacao.
        if (infoPistao(baseId)?.esticado &&
            this.getBlockAt(hx, a.y, hz) === BLOCK_IDS.AIR) {
          this.definirBlocoEnergia(hx, a.y, hz, cabecaPistao(a.grudento, a.direcao));
        } else if (infoPistao(baseId)?.esticado) {
          // Algo ocupou a frente durante a animação: recolhe a base
          // em vez de ficar esticado sem cabeça pra sempre.
          this.definirBlocoEnergia(a.x, a.y, a.z, pistaoNaDirecao(a.grudento, false, a.direcao));
        }
      } else if (a.puxar) {
        // O bloco puxado pelo grudento ocupa o lugar da cabeca.
        if (this.getBlockAt(a.puxar.x, a.puxar.y, a.puxar.z) === a.puxar.id &&
            this.getBlockAt(hx, a.y, hz) === BLOCK_IDS.AIR) {
          this.definirBlocoEnergia(a.puxar.x, a.puxar.y, a.puxar.z, BLOCK_IDS.AIR);
          this.definirBlocoEnergia(hx, a.y, hz, a.puxar.id);
        }
      }
      this.energiaTimer = Math.min(this.energiaTimer, 0.02);
    }
  }

  private atualizarEnergiaBrasaViva(dt: number) {
    this.atualizarAnimacoesPistao(dt);
    this.energiaTimer -= dt;
    if (this.energiaTimer > 0) return;
    this.energiaTimer = 0.08;
    if (this.componentesEnergia.size === 0 && this.portasEnergia.size === 0) return;

    const perto = (x: number, y: number, z: number) =>
      Math.hypot(x - this.pos.x, z - this.pos.z) <= 44 && Math.abs(y - this.pos.y) <= 24;
    const componentes = [...this.componentesEnergia.values()]
      .filter((c) => perto(c.x, c.y, c.z) && this.getBlockAt(c.x, c.y, c.z) === c.id);

    // 1) Placas pisadas sao a fonte da energia.
    const fontes: { x: number; y: number; z: number }[] = [];
    const placasAgora = new Set<string>();
    for (const c of componentes) {
      if (!ehPlacaPressao(c.id)) continue;
      const ocupada = this.placaOcupada(c.x, c.y, c.z, c.id);
      const chave = this.chaveEnergia(c.x, c.y, c.z);
      if (ocupada) {
        fontes.push(c);
        placasAgora.add(chave);
        if (!this.placasAtivas.has(chave)) soundEngine.playPlacaPressao(true);
        this.definirBlocoEnergia(c.x, c.y, c.z, placaPressaoPisada(c.id));
      } else {
        if (this.placasAtivas.has(chave)) soundEngine.playPlacaPressao(false);
        this.definirBlocoEnergia(c.x, c.y, c.z, placaPressaoBase(c.id));
      }
    }
    this.placasAtivas = placasAgora;

    // 2) A energia anda pelo fio (chao e parede), ate 24 fios.
    const energizados = new Set<string>();
    const fila: { x: number; y: number; z: number; dist: number }[] = [];
    for (const f of fontes) {
      energizados.add(this.chaveEnergia(f.x, f.y, f.z));
      fila.push({ ...f, dist: 0 });
    }
    const vizinhos: [number, number, number][] = [
      [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1],
      // Degrau: fio do chao sobe para o fio da parede e vice-versa.
      [1, 1, 0], [-1, 1, 0], [0, 1, 1], [0, 1, -1],
      [1, -1, 0], [-1, -1, 0], [0, -1, 1], [0, -1, -1],
    ];
    while (fila.length > 0) {
      const atual = fila.shift()!;
      if (atual.dist >= 24) continue;
      for (const [dx, dy, dz] of vizinhos) {
        const nx = atual.x + dx;
        const ny = atual.y + dy;
        const nz = atual.z + dz;
        const chave = this.chaveEnergia(nx, ny, nz);
        if (energizados.has(chave)) continue;
        if (!ehFioBrasaViva(this.getBlockAt(nx, ny, nz))) continue;
        energizados.add(chave);
        fila.push({ x: nx, y: ny, z: nz, dist: atual.dist + 1 });
      }
    }
    // Fio energizado acende; sem energia, apaga.
    for (const c of componentes) {
      if (!ehFioBrasaViva(c.id)) continue;
      const ligado = energizados.has(this.chaveEnergia(c.x, c.y, c.z));
      this.definirBlocoEnergia(
        c.x, c.y, c.z,
        ligado ? BLOCK_IDS.FIO_BRASA_VIVA_LIGADO : BLOCK_IDS.FIO_BRASA_VIVA,
      );
    }

    const vizinhoEnergizado = (x: number, y: number, z: number) =>
      vizinhos.slice(0, 6).some(([dx, dy, dz]) =>
        energizados.has(this.chaveEnergia(x + dx, y + dy, z + dz)));

    // 3) Porta e portao encostados na energia abrem; desligou, fecham.
    const portasDesejadas = new Set<string>();
    for (const chave of energizados) {
      const [ex, ey, ez] = chave.split(',').map(Number);
      for (const [dx, dy, dz] of vizinhos.slice(0, 6)) {
        const x = ex + dx;
        const y = ey + dy;
        const z = ez + dz;
        const b = this.getBlockAt(x, y, z);
        if (b === BLOCK_IDS.PORTAO || b === BLOCK_IDS.PORTAO_ABERTO) {
          portasDesejadas.add(`portao:${this.chaveEnergia(x, y, z)}`);
          if (b === BLOCK_IDS.PORTAO) {
            this.definirBlocoEnergia(x, y, z, BLOCK_IDS.PORTAO_ABERTO);
            soundEngine.playPlacaPressao(true);
          }
        }
        if (b === BLOCK_IDS.PORTA || b === BLOCK_IDS.PORTA_CIMA ||
            b === BLOCK_IDS.PORTA_ABERTA || b === BLOCK_IDS.PORTA_ABERTA_CIMA) {
          const cima = b === BLOCK_IDS.PORTA_CIMA || b === BLOCK_IDS.PORTA_ABERTA_CIMA;
          const yBaixo = cima ? y - 1 : y;
          portasDesejadas.add(`porta:${this.chaveEnergia(x, yBaixo, z)}`);
          if (this.getBlockAt(x, yBaixo, z) === BLOCK_IDS.PORTA) {
            this.definirBlocoEnergia(x, yBaixo, z, BLOCK_IDS.PORTA_ABERTA);
            // Só troca a célula de cima se ela for metade da porta:
            // bloco colocado ali não pode sumir sem drop.
            const topoPorta = this.getBlockAt(x, yBaixo + 1, z);
            if (topoPorta === BLOCK_IDS.PORTA_CIMA || topoPorta === BLOCK_IDS.PORTA_ABERTA_CIMA) {
              this.definirBlocoEnergia(x, yBaixo + 1, z, BLOCK_IDS.PORTA_ABERTA_CIMA);
            }
            soundEngine.playPlacaPressao(true);
          }
        }
      }
    }
    for (const chave of [...this.portasEnergia]) {
      if (portasDesejadas.has(chave)) continue;
      const [tipo, pos] = chave.split(/:(.+)/);
      const [x, y, z] = pos.split(',').map(Number);
      if (tipo === 'portao' && this.getBlockAt(x, y, z) === BLOCK_IDS.PORTAO_ABERTO) {
        this.definirBlocoEnergia(x, y, z, BLOCK_IDS.PORTAO);
      }
      if (tipo === 'porta' && this.getBlockAt(x, y, z) === BLOCK_IDS.PORTA_ABERTA) {
        this.definirBlocoEnergia(x, y, z, BLOCK_IDS.PORTA);
        const topoPorta = this.getBlockAt(x, y + 1, z);
        if (topoPorta === BLOCK_IDS.PORTA_CIMA || topoPorta === BLOCK_IDS.PORTA_ABERTA_CIMA) {
          this.definirBlocoEnergia(x, y + 1, z, BLOCK_IDS.PORTA_CIMA);
        }
      }
    }
    this.portasEnergia = portasDesejadas;

    // 4) Pistao encostado na energia estica; sem energia, recolhe.
    const animando = new Set(this.animacoesPistao.map((a) => a.chave));
    for (const c of componentes) {
      const info = infoPistao(c.id);
      if (!info) continue;
      if (animando.has(this.chaveEnergia(c.x, c.y, c.z))) continue;
      const ligado = vizinhoEnergizado(c.x, c.y, c.z);
      if (ligado && !info.esticado) this.esticarPistao(c.x, c.y, c.z, c.id);
      else if (!ligado && info.esticado) this.recolherPistao(c.x, c.y, c.z, c.id);
    }
  }

  private interagirFarm(): boolean {
    // Montado: E desce antes de qualquer outra coisa.
    if (this.montadoEm) {
      this.desmontar();
      return true;
    }
    // Portão na mira ou a até 3 blocos.
    const candidatos: [number, number, number][] = [];
    if (this.targetBlock) {
      candidatos.push([this.targetBlock.x, this.targetBlock.y, this.targetBlock.z]);
    }
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        for (let dy = -1; dy <= 1; dy++) {
          candidatos.push([
            Math.floor(this.pos.x) + dx,
            Math.floor(this.pos.y) + dy,
            Math.floor(this.pos.z) + dz,
          ]);
        }
      }
    }
    for (const [x, y, z] of candidatos) {
      const b = this.getBlockAt(x, y, z);
      if (b === BLOCK_IDS.PORTAO || b === BLOCK_IDS.PORTAO_ABERTO) {
        const novo = b === BLOCK_IDS.PORTAO ? BLOCK_IDS.PORTAO_ABERTO : BLOCK_IDS.PORTAO;
        this.setBlockLocal(x, y, z, novo);
        soundEngine.playPlace();
        this.callbacks.onPlayerStatusMsg?.(
          novo === BLOCK_IDS.PORTAO_ABERTO
            ? 'Portão aberto! (Animal não passa pelo portão.)'
            : 'Portão fechado!',
        );
        this.sendWs({ type: 'block:set', x, y, z, blockId: novo });
        return true;
      }
    }
    // Montado: E desce do cavalo/burro.
    if (this.montadoEm) {
      this.desmontar();
      return true;
    }
    // Animal mais perto (pet, montaria ou farm).
    let perto: (typeof this.animals)[number] | null = null;
    let pertoDist = 3.6;
    for (const an of this.animals) {
      if (an.morto) continue;
      const d = Math.hypot(this.pos.x - an.x, this.pos.z - an.z);
      if (d < pertoDist) { perto = an; pertoDist = d; }
    }
    if (perto) {
      const an = perto;
      const nome = ANIMAL_NAMES[an.kind];
      const naMao = (id: number) => this.heldBlock === id || this.offhandItem === id;
      const consumir = (id: number) =>
        this.creativeMode || !this.callbacks.onConsumeItem || this.callbacks.onConsumeItem(id);
      const ehPet = an.kind === 'cachorro' || an.kind === 'gato';
      const ehMontaria = an.kind === 'cavalo' || an.kind === 'burro';

      // --- Pet domado: coleira, curar com comida ou sentar/levantar ---
      if (ehPet && an.domado) {
        if (naMao(ITEM_IDS.COLEIRA) && !an.comColeira) {
          if (!consumir(ITEM_IDS.COLEIRA)) return false;
          an.comColeira = true;
          this.atualizarVisualPetMontaria(an);
          this.salvarPets();
          this.coracoes(an.x, an.y + 0.9, an.z);
          this.callbacks.onPlayerStatusMsg?.(`Coleira vermelha posta no teu ${nome.toLowerCase()}! ❤️`);
          return true;
        }
        const comidas = ANIMAL_ATRACT_FOOD[an.kind] ?? [];
        const comida = comidas.find((c) => naMao(c));
        if (comida && an.hp < ANIMAL_HP[an.kind]) {
          if (!consumir(comida)) return false;
          an.hp = Math.min(ANIMAL_HP[an.kind], an.hp + 6);
          soundEngine.playEat();
          this.coracoes(an.x, an.y + 0.9, an.z);
          this.callbacks.onPlayerStatusMsg?.(`${nome} curado! ❤️ (${an.hp}/${ANIMAL_HP[an.kind]})`);
          return true;
        }
        an.sentado = !an.sentado;
        an.homeX = an.x; an.homeZ = an.z; an.homeY = an.y;
        this.salvarPets();
        this.callbacks.onPlayerStatusMsg?.(
          an.sentado ? `${nome} sentado aqui te esperando. Aperta E nele de novo para ele te seguir.` : `${nome} levantou e vai te seguir! 🐾`,
        );
        return true;
      }

      // --- Domar cachorro/gato alimentando (chance, coraçãozinho) ---
      if (ehPet && !an.domado) {
        const comidas = ANIMAL_ATRACT_FOOD[an.kind] ?? [];
        const comida = comidas.find((c) => naMao(c));
        if (comida) {
          if (!consumir(comida)) return false;
          soundEngine.playEat();
          an.domaPontos += 1;
          if (Math.random() < 0.34 + an.domaPontos * 0.08) {
            an.domado = true;
            an.sentado = false;
            an.hp = ANIMAL_HP[an.kind];
            an.homeX = an.x; an.homeZ = an.z; an.homeY = an.y;
            this.coracoes(an.x, an.y + 0.9, an.z);
            this.salvarPets();
            this.callbacks.onPlayerStatusMsg?.(
              an.kind === 'cachorro'
                ? '❤️ Cachorro DOMADO! Ele te segue, senta com E e morde quem te bater. Põe uma Coleira Vermelha nele!'
                : '❤️ Gato DOMADO! Ele te segue e senta com E. Põe uma Coleira Vermelha nele!',
            );
          } else {
            this.callbacks.onPlayerStatusMsg?.(
              an.kind === 'cachorro' ? 'O cachorro comeu, mas ainda não confiou... dá mais osso/carne! 🦴' : 'O gato comeu o peixe, mas ainda tá arisco... dá mais peixe! 🐟',
            );
          }
          return true;
        }
        this.callbacks.onPlayerStatusMsg?.(
          an.kind === 'cachorro' ? 'Para domar o cachorro: segura Osso ou Bife Cru na mão e aperta E perto dele. 🦴' : 'Para domar o gato: segura Peixe Cru na mão e aperta E perto dele. 🐟',
        );
        return true;
      }

      // --- Cavalo/burro: selar, montar, domar subindo, alimentar ---
      if (ehMontaria) {
        if (naMao(ITEM_IDS.SELA_COURO) && !an.selado) {
          if (!an.domado) {
            this.callbacks.onPlayerStatusMsg?.(`Primeiro doma o ${nome.toLowerCase()}: alimenta com cenoura/milho e sobe nele com E até ele aceitar (coraçãozinho). Depois põe a sela!`);
            return true;
          }
          if (!consumir(ITEM_IDS.SELA_COURO)) return false;
          an.selado = true;
          this.atualizarVisualPetMontaria(an);
          this.salvarPets();
          this.coracoes(an.x, an.y + 1.6, an.z);
          this.callbacks.onPlayerStatusMsg?.(`Sela de Couro posta no ${nome.toLowerCase()}! 🐴 Aperta E nele para montar e controlar.`);
          return true;
        }
        if (an.kind === 'burro' && an.selado && naMao(BLOCK_IDS.CHEST) && !an.bauCostas) {
          if (!consumir(BLOCK_IDS.CHEST)) return false;
          an.bauCostas = true;
          an.selaMesh = null; // reconstrói a sela já com o baú
          this.atualizarVisualPetMontaria(an);
          this.salvarPets();
          this.callbacks.onPlayerStatusMsg?.('Baú posto nas costas do burro! Ele carrega pra você igual ao Minecraft. 📦');
          return true;
        }
        const comidas = ANIMAL_ATRACT_FOOD[an.kind] ?? [];
        const comida = comidas.find((c) => naMao(c));
        if (comida && (!an.domado || an.hp < ANIMAL_HP[an.kind])) {
          if (!consumir(comida)) return false;
          soundEngine.playEat();
          an.hp = Math.min(ANIMAL_HP[an.kind], an.hp + 5);
          if (!an.domado) {
            an.domaPontos += 1;
            this.coracoes(an.x, an.y + 1.6, an.z);
            this.salvarPets();
            this.callbacks.onPlayerStatusMsg?.(`${nome} comeu e tá gostando de você (${an.domaPontos})... agora sobe nele com E para domar! 🥕`);
          } else {
            this.coracoes(an.x, an.y + 1.6, an.z);
            this.callbacks.onPlayerStatusMsg?.(`${nome} curado! ❤️`);
          }
          return true;
        }
        // Montar: controlado só domado+selado; sem domar, ele empina.
        this.montadoEm = an;
        this.isFlying = false;
        this.agacharAlternado = false;
        an.sentado = false;
        an.fleeTimer = 0;
        if (an.domado && an.selado) {
          this.montariaControlada = true;
          this.callbacks.onPlayerStatusMsg?.(
            `Montado no ${nome.toLowerCase()}! 🐴 Anda com o joystick/WASD, corre segurando correr, pula no botão de pular e desce com E. Cenoura no Palito na mão = mais rápido!`,
          );
        } else if (an.domado && !an.selado) {
          this.montariaControlada = false;
          this.montariaEmpinaEm = performance.now() + 3500;
          this.callbacks.onPlayerStatusMsg?.(`${nome} domado, mas SEM SELA você não controla ele! Fabrica a Sela de Couro (5 couros + 2 ferros + 1 fio) e põe com E.`);
        } else {
          this.montariaControlada = false;
          this.montariaEmpinaEm = performance.now() + 2600;
          if (Math.random() < 0.3 + an.domaPontos * 0.22) {
            an.domado = true;
            an.hp = ANIMAL_HP[an.kind];
            this.coracoes(an.x, an.y + 1.6, an.z);
            this.salvarPets();
            this.callbacks.onPlayerStatusMsg?.(`❤️ ${nome} DOMADO! Agora fabrica a Sela de Couro (5 couros + 2 ferros + 1 fio), põe nele com E e monta controlando!`);
          } else {
            an.domaPontos += 1;
            this.salvarPets();
            this.callbacks.onPlayerStatusMsg?.(`Segura firme! O ${nome.toLowerCase()} ainda não aceitou... alimenta com cenoura/milho pra ajudar na doma.`);
          }
        }
        return true;
      }

      // --- Farm: alimentar com a comida certa (mora ali) ---
      const comidas = ANIMAL_ATRACT_FOOD[an.kind];
      if (comidas) {
        const comidaNaMao = comidas.includes(this.heldBlock)
          ? this.heldBlock
          : comidas.includes(this.offhandItem)
            ? this.offhandItem
            : 0;
        if (comidaNaMao) {
          if (!consumir(comidaNaMao)) return false;
          an.homeX = an.x;
          an.homeZ = an.z;
          an.homeY = an.y;
          an.hp = Math.min(ANIMAL_HP[an.kind], an.hp + 4);
          soundEngine.playEat();
          this.coracoes(an.x, an.y + 0.9, an.z);
          this.callbacks.onPlayerStatusMsg?.(
            `${nome} alimentado! Agora ele mora aqui — dentro do cercado ele não foge.`,
          );
          return true;
        }
      }
    }
    return false;
  }

  /** Porta na mira: E, botao direito ou toque abre/fecha as duas
   *  metades juntas. Fechada e solida (mob nao atravessa); aberta
   *  deixa passar. */
  private alternarPortaNaMira(): boolean {
    if (!this.targetBlock || !this.alvoNoAlcance()) return false;
    return this.alternarPortaEm(this.targetBlock.x, this.targetBlock.y, this.targetBlock.z);
  }

  private alternarPortaEm(x: number, y: number, z: number): boolean {
    const b = this.getBlockAt(x, y, z);
    const ehPorta = b === BLOCK_IDS.PORTA || b === BLOCK_IDS.PORTA_CIMA ||
      b === BLOCK_IDS.PORTA_ABERTA || b === BLOCK_IDS.PORTA_ABERTA_CIMA;
    if (!ehPorta) return false;
    const cima = b === BLOCK_IDS.PORTA_CIMA || b === BLOCK_IDS.PORTA_ABERTA_CIMA;
    const yBaixo = cima ? y - 1 : y;
    const aberta = b === BLOCK_IDS.PORTA_ABERTA || b === BLOCK_IDS.PORTA_ABERTA_CIMA;
    const novoBaixo = aberta ? BLOCK_IDS.PORTA : BLOCK_IDS.PORTA_ABERTA;
    const novoCima = aberta ? BLOCK_IDS.PORTA_CIMA : BLOCK_IDS.PORTA_ABERTA_CIMA;
    this.setBlockLocal(x, yBaixo, z, novoBaixo);
    this.setBlockLocal(x, yBaixo + 1, z, novoCima);
    soundEngine.playPlace();
    this.callbacks.onPlayerStatusMsg?.(aberta ? '🚪 Porta fechada!' : '🚪 Porta aberta!');
    this.sendWs({ type: 'block:set', x, y: yBaixo, z, blockId: novoBaixo });
    this.sendWs({ type: 'block:set', x, y: yBaixo + 1, z, blockId: novoCima });
    return true;
  }

  /** Interagir (E): devolve true se fez alguma coisa (veículo, porta,
   *  cama, farm, baú, fornalha, mesa, caixão, aldeão). Sem alvo, false
   *  — aí a mesma tecla E abre o inventário, igual ao Minecraft. */
  private toggleVehicleInteraction(): boolean {
    if (this.activeVehicleId) {
      this.exitCurrentVehicle();
      return true;
    }
    // Alvo MIRADO ganha do veículo perto: mirando na cama/baú/
    // fornalha, o E usa ele — antes entrava no veículo que
    // estava do lado (bug: "abre outra coisa sem estar perto dela").
    if (this.alternarPortaNaMira()) return true;
    if (this.camaColocadaNaMira()) return true;
    const camaVilaMirada = this.camaDaVilaNaMira();
    if (camaVilaMirada) return this.clicarCamaDaVila(camaVilaMirada.casaId);
    const interativoMirado = this.interativoValendo();
    if (interativoMirado) {
      this.abrirInterativo(interativoMirado.tipo, interativoMirado.key);
      return true;
    }
    const near = this.findNearbyVehicle();
    if (near) {
      this.miningHeld = false;
      this.rightMouseDown = false;
      this.isFlying = false;
      this.activeVehicleId = near.id;
      near.driverId = this.localPlayerId;
      this.yaw = near.yaw + Math.PI;
      this.pitch = -0.22;
      this.localCharRig.group.visible = false;
      this.fpHand.group.visible = false;
      soundEngine.playEnterVehicle();
      this.callbacks.onVehicleUsed(VEHICLE_CATALOG[near.type].category);
      this.sendWs({ type: 'vehicle:enter', vehicleId: near.id });
      this.pushHudSnapshot(true);
      return true;
    }
    if (this.interagirFarm()) return true;
    const chest = this.findNearbyChest();
    if (chest) {
      this.exitPointerLock();
      soundEngine.playChestOpen();
      this.callbacks.onOpenChest?.(chest);
      return true;
    }
    const caixaoId = this.caixaoPerto();
    if (caixaoId) {
      this.exitPointerLock();
      this.callbacks.onAbrirCaixao?.(caixaoId);
      return true;
    }
    return this.talkToNearbyNpc();
  }

  private exitCurrentVehicle() {
    if (!this.activeVehicleId) return;
    soundEngine.stopVehicleAudio();
    const exitingId = this.activeVehicleId;
    const veh = this.vehicles.get(exitingId);
    const col = veh ? this.getVehicleCollider(veh.type) : { halfW: 1.1, halfL: 1.8, height: 1.6, radius: 1.9 };
    const vx = veh ? veh.x : this.pos.x;
    const vy = veh ? veh.y : this.pos.y;
    const vz = veh ? veh.z : this.pos.z;
    const vyaw = veh ? veh.yaw : 0;
    const cosY = Math.cos(vyaw);
    const sinY = Math.sin(vyaw);

    // Pick a collision-free side exit next to the vehicle
    this.activeVehicleId = null;
    const candidates: [number, number][] = [
      [vx + cosY * (col.halfW + 1.15), vz - sinY * (col.halfW + 1.15)],
      [vx - cosY * (col.halfW + 1.15), vz + sinY * (col.halfW + 1.15)],
      [vx - sinY * (col.halfL + 1.2), vz - cosY * (col.halfL + 1.2)],
      [vx + sinY * (col.halfL + 1.2), vz + cosY * (col.halfL + 1.2)],
    ];
    let exitX = vx + col.halfW + 1.25;
    let exitZ = vz + 0.8;
    // Sair do veículo é local: chão logo abaixo da altura do
    // veículo, nunca o topo da coluna (caverna -> superfície).
    let exitY = vy;
    for (const [cx, cz] of candidates) {
      const cy = Math.max(this.getFloorBelow(cx, vy + 2, cz), vy - 0.5);
      if (!this.collidesPlayer(cx, cy + 0.2, cz)) {
        exitX = cx;
        exitZ = cz;
        exitY = cy;
        break;
      }
    }

    if (veh) {
      veh.driverId = null;
      veh.speed = 0;
      veh.pitch = 0;
      veh.roll = 0;
    }
    this.sendWs({
      type: 'vehicle:exit',
      vehicleId: exitingId,
      x: exitX,
      y: exitY,
      z: exitZ,
    });
    this.pos.set(exitX, exitY + 0.35, exitZ);
    this.fallPeakY = this.pos.y;
    this.vel.set(0, 0, 0);
    this.localCharRig.group.visible = this.cameraMode !== 'first';
    this.fpHand.group.visible = this.cameraMode === 'first';
    this.pushHudSnapshot(true);
  }

  private spawnSmoke(x: number, y: number, z: number, kind: 'white' | 'green' | 'yellow') {
    // Partículas na Configuração de Renderização: baixo = pouca fumaça.
    const fator =
      this.modoOtimizacao || this.configRender.particulas === 'baixo'
        ? 0.3
        : this.configRender.particulas === 'medio'
          ? 0.65
          : 1;
    if (Math.random() > fator) return;
    if (this.smokeParticles.length > 55) return;
    const mat = kind === 'green' ? this.smokeMatGreen : kind === 'yellow' ? this.smokeMatYellow : this.smokeMatWhite;
    const mesh = new THREE.Mesh(this.smokeGeo, mat);
    mesh.position.set(x, y, z);
    this.scene.add(mesh);
    this.smokeParticles.push({ mesh, life: 0, maxLife: 1.8 });
  }

  private buildWsUrl(): string {
    return buildServerWsUrl(this.serverUrl);
  }

  // --- Networking ---
  private connectWebSocket() {
    if (this.playMode !== 'online') return;
    const url = this.buildWsUrl();
    const ws = new WebSocket(url);
    this.ws = ws;

    ws.onopen = () => {
      if (this.playMode !== 'online') {
        ws.close();
        return;
      }
      this.connected = true;
      this.sendWs({ type: 'join', token: getDeviceToken(), name: this.playerName, skin: this.skin, modo: this.servidorOnlinePendente ?? this.servidor ?? 'mundo', mundoAddons: this.addonsDoMundo, mundoTextura: this.texturaDoMundo, mundoSeed: this.worldSeed });
      this.pushHudSnapshot(true);
    };

    ws.onmessage = (ev) => {
      let msg: ServerMessage;
      try {
        msg = JSON.parse(String(ev.data)) as ServerMessage;
      } catch {
        return;
      }
      this.handleServerMessage(msg);
    };

    ws.onclose = () => {
      this.connected = false;
      // Desconectou: ninguém fica aparecendo como online/fantasma
      // enquanto reconecta (nicks repetidos e offline no mundo).
      for (const pid of Array.from(this.remotePlayers.keys())) this.removeRemotePlayer(pid);
      this.voice.syncPeers(this.remotePlayers);
      this.pushHudSnapshot(true);
      if (!this.disposed && this.playMode === 'online') {
        this.reconnectTimer = window.setTimeout(() => this.connectWebSocket(), 2000);
      }
    };
  }

  private sendWs(msg: ClientMessage) {
    if (this.playMode === 'online' && this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(msg));
    }
  }

  private handleServerMessage(msg: ServerMessage) {
    if (msg.type === 'mundo:config') {
      this.aplicarConfigMundo(msg.addons, msg.textura, true);
      this.callbacks.onPlayerStatusMsg?.(
        msg.addons.includes('sobrevivencia-oceano')
          ? '🌊 Addon Sobrevivência no Oceano ligado neste mundo!'
          : '🧩 Addons do mundo atualizados.',
      );
      return;
    }
    if (msg.type === 'init') {
      this.localPlayerId = msg.playerId;
      if (msg.worldSeed && msg.worldSeed !== getWorldSeed()) {
        // Semente do servidor manda: troca a geracao e remonta os
        // chunks ja gerados com a semente local (senao o terreno
        // ficava da semente errada ate sair e voltar).
        this.worldSeed = msg.worldSeed;
        setWorldSeed(msg.worldSeed);
        if (!this.servidor && !this.servidorOnlinePendente) {
          this.usarSpawnDaSemente = true;
          for (const cm of this.chunkMeshes.values()) {
            this.scene.remove(cm.group);
            disposeChunkMesh(cm);
          }
          this.chunkMeshes.clear();
          this.chunkData.clear();
          this.cacheBlocoCx = Number.NaN;
          this.cacheBlocoData = null;
          this.cacheBlocoEdicoes = null;
          this.chunkQueue = [];
          this.remeshQueue.clear();
          this.lastCenterCx = 9999;
          this.lastCenterCz = 9999;
          const spawnMundo = this.pontoSpawnMundo();
          this.pos.set(spawnMundo.x, BASE_GROUND_Y + 2, spawnMundo.z);
          this.vel.set(0, 0, 0);
          this.updateChunksAround(this.pos.x, this.pos.z, true);
          this.pos.y = this.getSurfaceY(this.pos.x, this.pos.z) + 0.2;
          this.fallPeakY = this.pos.y;
          this.callbacks.onPlayerStatusMsg?.(
            `🌱 Semente do servidor: ${msg.worldSeed} — mundo gerado por ela.`,
          );
        }
      }
      this.voice.setLocalId(msg.playerId);
      this.worldTimeOffset = msg.serverTimeOffset - Date.now();
      this.setWeather(msg.weather || 'sol', false);
      this.callbacks.onPlayerId(msg.playerId);
      this.callbacks.onChatHistory(msg.chat);
      // Addons/textura do mundo online: vale a config do servidor —
      // quem entra joga com os mesmos sistemas e a mesma textura.
      if (msg.mundoConfig) {
        this.aplicarConfigMundo(msg.mundoConfig.addons, msg.mundoConfig.textura, true);
      }

      if (this.servidorOnlinePendente && !this.servidor) {
        // Arena ainda nao montou: guarda as edicoes da sala pra
        // aplicar depois do entrarServidor (senao caiam no overworld).
        this.editsServidorPendentes = msg.blockEdits;
      } else {
        for (const edit of msg.blockEdits) this.applyRemoteBlockEdit(edit);
      }
      if (msg.servidor) this.aplicarEstadoServidor(msg.servidor);

      for (const v of msg.vehicles) {
        this.upsertVehicle(v, true);
      }

      // Init é a lista oficial de quem está online AGORA: limpa
      // qualquer resto da sessão anterior antes de montar a nova,
      // para não duplicar nick nem mostrar quem já saiu.
      for (const pid of Array.from(this.remotePlayers.keys())) this.removeRemotePlayer(pid);
      const nicksVistos = new Set<string>();
      for (const p of msg.players) {
        const chaveNick = p.name.trim().toLowerCase();
        if (p.id !== msg.playerId && !nicksVistos.has(chaveNick)) {
          nicksVistos.add(chaveNick);
          this.upsertRemotePlayer(p);
        }
      }
      this.voice.syncPeers(this.remotePlayers);
      this.pushHudSnapshot(true);
      return;
    }

    if (msg.type === 'weather:updated') {
      this.setWeather(msg.weather, false);
      return;
    }

    if (msg.type === 'player:joined') {
      if (msg.player.id !== this.localPlayerId) {
        this.upsertRemotePlayer(msg.player);
        this.voice.syncPeers(this.remotePlayers);
      }
      return;
    }

    if (msg.type === 'player:left') {
      this.removeRemotePlayer(msg.playerId);
      this.voice.syncPeers(this.remotePlayers);
      return;
    }

    if (msg.type === 'player:moved') {
      if (msg.player.id !== this.localPlayerId) {
        this.upsertRemotePlayer(msg.player);
      }
      return;
    }

    if (msg.type === 'block:updated') {
      if (msg.actorId !== this.localPlayerId) {
        this.applyRemoteBlockEdit(msg.edit);
      }
      return;
    }

    if (msg.type === 'item:dropped') {
      if (msg.actorId !== this.localPlayerId && !this.droppedItems.has(msg.item.id)) {
        const d = msg.item;
        this.spawnDroppedItem(d.itemId, d.count, d.x, d.y, d.z, d.vx, d.vy, d.vz, false, d.id);
      }
      return;
    }

    if (msg.type === 'item:picked') {
      this.removeDroppedItem(msg.id);
      return;
    }

    if (msg.type === 'voice:status') {
      const rp = this.remotePlayers.get(msg.playerId);
      if (rp) {
        rp.voiceActive = msg.active;
        rp.speaking = msg.speaking;
        this.voice.syncPeers(this.remotePlayers);
      }
      return;
    }

    if (msg.type === 'voice:signal') {
      this.voice.handleSignal(msg.fromId, msg.signal as { sdp?: RTCSessionDescriptionInit; candidate?: RTCIceCandidateInit });
      return;
    }

    if (msg.type === 'vehicle:spawned' || msg.type === 'vehicle:updated') {
      if (msg.vehicle.id === this.activeVehicleId && msg.vehicle.driverId === this.localPlayerId) {
        return;
      }
      this.upsertVehicle(msg.vehicle, msg.type === 'vehicle:spawned');
      return;
    }

    if (msg.type === 'chat:message') {
      this.callbacks.onChatMessage(msg.message);
    }

    if (msg.type === 'servidor:estado') {
      this.aplicarEstadoServidor(msg.estado);
      return;
    }

    if (msg.type === 'servidor:bola-gelo') {
      // Bola de outro jogador: so visual (dano vem pelo servidor:dano).
      if (this.bolasGelo.length < 24) {
        const x = Number(msg.x) || 0, y = Number(msg.y) || 0, z = Number(msg.z) || 0;
        this.bolasGelo.push({
          mesh: this.meshBolaGelo(x, y, z), x, y, z,
          vx: Number(msg.vx) || 0, vy: Number(msg.vy) || 0, vz: Number(msg.vz) || 0,
          life: 0, minha: false,
        });
      }
      return;
    }

    if (msg.type === 'servidor:dano') {
      // PvP em qualquer sala (Bed Wars, One Block, mundo online):
      // armadura/escudo reduzem e ha invencibilidade curta.
      if (!(this.servidor === 'bedwars' && this.bwFimPartida)) {
        this.receberDanoPvP(
          msg.dano || 0, msg.kx || 0, msg.kz || 0, msg.ky || 0,
          msg.deNome || 'Jogador', msg.deX, msg.deZ,
        );
      }
      return;
    }
  }

  private applyRemoteBlockEdit(edit: BlockEdit) {
    this.setBlockLocal(edit.x, edit.y, edit.z, edit.blockId);
  }

  private upsertVehicle(v: VehicleState, snap = false) {
    // Só barcos e lanchas: carro/avião de save antigo ou de outro
    // cliente é ignorado sem erro (some do mundo).
    if (v.type !== 'lancha' && v.type !== 'navio_explorador') return;
    const existing = this.vehicles.get(v.id);
    if (!existing) {
      const gy = !v.driverId ? this.getSurfaceY(v.x, v.z) : v.y;
      const cloned: VehicleState = { ...v, y: Math.max(v.y, gy) };
      this.vehicles.set(v.id, cloned);
      const rig = createVehicleModel(v.type, v.color);
      rig.group.position.set(cloned.x, cloned.y, cloned.z);
      rig.group.rotation.set(cloned.pitch, cloned.yaw, cloned.roll, 'YXZ');
      this.scene.add(rig.group);
      this.vehicleRigs.set(v.id, rig);
      this.vehicleTargets.set(v.id, {
        x: cloned.x,
        y: cloned.y,
        z: cloned.z,
        yaw: cloned.yaw,
        pitch: cloned.pitch,
        roll: cloned.roll,
      });
    } else {
      Object.assign(existing, v);
      this.vehicleTargets.set(v.id, {
        x: v.x,
        y: v.y,
        z: v.z,
        yaw: v.yaw,
        pitch: v.pitch,
        roll: v.roll,
      });
      if (snap) {
        const rig = this.vehicleRigs.get(v.id);
        if (rig) {
          rig.group.position.set(v.x, v.y, v.z);
          rig.group.rotation.set(v.pitch, v.yaw, v.roll, 'YXZ');
        }
      }
    }
  }

  private upsertRemotePlayer(p: PlayerState) {
    // Mesmo nick com outro id (reconexão): tira o antigo, fica um só.
    for (const [pid, outro] of Array.from(this.remotePlayers.entries())) {
      if (pid !== p.id && outro.name.trim().toLowerCase() === p.name.trim().toLowerCase()) {
        this.removeRemotePlayer(pid);
      }
    }
    const prev = this.remotePlayers.get(p.id);
    this.remotePlayers.set(p.id, p);
    let rig = this.remoteRigs.get(p.id);
    if (!rig) {
      rig = createCharacterModel(p.name, p.skin, true);
      rig.group.position.set(p.x, p.y, p.z);
      this.scene.add(rig.group);
      this.remoteRigs.set(p.id, rig);
    } else if (
      prev &&
      (prev.name !== p.name ||
        prev.skin.shirtStyle !== p.skin.shirtStyle ||
        prev.skin.hatStyle !== p.skin.hatStyle ||
        prev.skin.skinTone !== p.skin.skinTone ||
        prev.skin.pantsColor !== p.skin.pantsColor)
    ) {
      rig.updateLook(p.name, p.skin);
    }
    rig.group.visible = !p.espectador;
    rig.setHeldBlock(p.heldBlock);
    rig.setOffhandItem(p.offhandItem || 0);
    rig.setArmor(p.armor);
    this.remoteTargets.set(p.id, { x: p.x, y: p.y, z: p.z, yaw: p.yaw });
  }

  private removeRemotePlayer(playerId: string) {
    this.remotePlayers.delete(playerId);
    this.remoteTargets.delete(playerId);
    const rig = this.remoteRigs.get(playerId);
    if (rig) {
      this.scene.remove(rig.group); descartarGrupo(rig.group);
      this.remoteRigs.delete(playerId);
    }
  }

  // --- Main Game Loop ---
  private startLoop() {
    const tick = () => {
      if (this.disposed) return;
      this.loopTick = tick;
      if (!this.enteredWorld) {
        // Lobby/menu inicial: NADA de render, chunk, bicho ou HUD.
        // So um timer leve de vigia; setEnteredWorld(true) acorda.
        this.loopDormindo = true;
        this.frameId = window.setTimeout(tick, 300);
        return;
      }
      this.loopDormindo = false;
      // FPS máximo da Configuração de Renderização (30/60/livre).
      // Celular fraco (Moto G9): teto de 30 FPS pra nao esquentar
      // (Gilberto 18/12) — metade dos frames desenhados, jogo
      // continua liso igual Minecraft no celular; medio/forte e
      // PC seguem a escolha da Configuracao.
      const fpsMax = this.modoOtimizacao || this.nivelAparelho === 'fraco'
        ? Math.min(30, this.configRender.fpsMaximo > 0 ? this.configRender.fpsMaximo : 30)
        : this.configRender.fpsMaximo;
      if (fpsMax > 0 && !this.isSoftwareGl) {
        const agoraMs = performance.now();
        if (agoraMs - this.ultimoFrameMs < 1000 / fpsMax - 1) {
          this.frameId = requestAnimationFrame(tick);
          return;
        }
        this.ultimoFrameMs = agoraMs;
      }
      const dtBruto = this.clock.getDelta();
      const dt = Math.min(0.05, dtBruto);
      const elapsed = this.clock.elapsedTime;
      this.frameContador++;
      // Mao: balanco decai sempre (todas as visoes) — sem bater sozinha.
      this.handSwing = Math.max(0, this.handSwing - Math.min(0.25, dtBruto) * 4.5);
      const agoraRealMs = performance.now();
      const dtReal = this.ultimoFrameRealMs ? (agoraRealMs - this.ultimoFrameRealMs) / 1000 : 0;
      this.ultimoFrameRealMs = agoraRealMs;
      this.monitorarFps(dtReal);
      this.sincronizarMouseNativo();
      this.tentarFixarMouseNoFrame();
      this.atualizarCursorMouse();

      this.pollGamepad(dt);
      // Som do ambiente 4x por segundo (era todo frame): passarinho,
      // vento e onda não precisam de 60 atualizações por segundo.
      this.atualizarVitrola(dt);
      this.ambienceAcc += dt;
      if (this.ambienceAcc >= 0.25) {
        const currentBiome = getBiomeAt(this.pos.x, this.pos.z);
        soundEngine.updateBiomeAmbience(this.ambienceAcc, currentBiome, this.getTimeOfDay(), this.weather);
        this.ambienceAcc = 0;
      }

      this.damageCooldown = Math.max(0, this.damageCooldown - dt);
      this.attackCooldown = Math.max(0, this.attackCooldown - dt);

      if (this.playMode === 'offline' && this.autoWeather && !this.menuOpen && this.dimension === 'overworld') {
        // Clima proprio de cada bioma (pedido do Gilberto): a chance
        // e a duracao da chuva seguem o bioma onde o jogador esta.
        // Amazonia/Pantanal/Mata Atlantica chovem mais; Cerrado
        // pouco; Sertao/Caatinga rarissimo (quando chove e evento);
        // Deserto praticamente nunca. A regra antiga continua: nada
        // de chover toda hora — o sol longo e a base de tudo.
        const biomaClima = getBiomeAt(this.pos.x, this.pos.z);
        const clima = BIOME_CATALOG[biomaClima];
        if (biomaClima !== this.climaBiomaAtual) {
          const primeiro = this.climaBiomaAtual === '';
          this.climaBiomaAtual = biomaClima;
          if (!primeiro) {
            // Entrou em outro bioma: o clima novo se mostra em
            // 1-2 min em vez de esperar o timer inteiro.
            this.offlineWeatherTimer = Math.min(this.offlineWeatherTimer, 55 + Math.random() * 65);
            if (this.weather !== 'sol' && clima.chanceChuva < 0.1) {
              // Chuva nao entra no deserto/vulcao: ela para rapidinho.
              this.offlineWeatherTimer = Math.min(this.offlineWeatherTimer, 6);
            }
          }
        }
        this.offlineWeatherTimer -= dt;
        if (this.offlineWeatherTimer <= 0) {
          const mult = clima.chanceChuva;
          if (this.weather === 'sol') {
            const chance = Math.min(0.6, Math.max(0.004, 0.25 * mult));
            if (Math.random() < chance) {
              this.setWeather('chuva', false);
              // Chuva dura mais onde o clima e umido.
              this.offlineWeatherTimer = (55 + Math.random() * 45) * Math.min(1.8, 0.5 + mult * 0.6);
              if (biomaClima === 'sertao' || biomaClima === 'caatinga') {
                this.callbacks.onPlayerStatusMsg?.('🌧️ Chuva no sertão! Evento raro — a terra rachada agradece.');
              } else if (biomaClima === 'deserto') {
                this.callbacks.onPlayerStatusMsg?.('🌧️ Chuva no deserto?! Isso quase nunca acontece!');
              }
            } else {
              // Sol longo, mais longo ainda no clima seco.
              this.offlineWeatherTimer = (420 + Math.random() * 300) / Math.max(0.35, Math.sqrt(mult));
            }
          } else if (this.weather === 'chuva' && Math.random() < 0.2 * Math.min(1.5, mult)) {
            this.setWeather('tempestade', false);
            this.offlineWeatherTimer = 35 + Math.random() * 25;
          } else {
            this.setWeather('sol', false);
            this.offlineWeatherTimer = (420 + Math.random() * 300) / Math.max(0.35, Math.sqrt(mult));
          }
        }
      }

      const daylight = this.updateDayNightAndWeather(dt, elapsed);
      this.updatePortals(dt);
      this.updateFinalAltar(dt);
      const sprintingNow = !this.menuOpen && !this.chatFocused && (this.keyHeld('boost') || this.gpBoost);

      if (this.activeVehicleId) {
        this.shieldBlocking = false;
        this.updateActiveVehicle(dt, elapsed);
        const activeVeh = this.vehicles.get(this.activeVehicleId);
        // Som do motor 1 a cada 3 frames: setTargetAtTime todo frame
        // era trabalho de audio a toa, o ronco continua igual.
        if (activeVeh && this.frameContador % 3 === 0) {
          const meta = VEHICLE_CATALOG[activeVeh.type];
          soundEngine.updateVehicleAudio(meta.category, activeVeh.type, activeVeh.speed, meta.maxSpeed, sprintingNow);
        }
      } else {
        soundEngine.stopVehicleAudio();
        // Colisão firme: subdivide o passo do jogador para nenhum
        // deslocamento passar de ~0,3 bloco por vez. Sem isto, voar/
        // correr muito rápido ou cair de muito alto atravessava bloco
        // fino num quadro só ("passando nos blocos como se não fossem
        // nada" — relato do Gilberto).
        const desloc = this.vel.length() * dt;
        const subPassos = Math.max(1, Math.min(10, Math.ceil(desloc / 0.3)));
        for (let i = 0; i < subPassos; i++) {
          // Camera/personagem so no ultimo subpasso: posicionar a
          // camera e animar o rig a cada subpasso (correndo/caindo
          // eram 2-10x no mesmo frame) era lag nas tres visoes.
          this.updateFootPlayer(dt / subPassos, elapsed, i === subPassos - 1, dt);
        }
        // Escudo defende só quando o jogador está agachado (igual
        // Minecraft Bedrock), sem roubar o botão de colocar bloco.
        this.shieldBlocking =
          !this.menuOpen &&
          !this.chatFocused &&
          !this.morto &&
          !this.montadoEm &&
          this.hasShieldEquipped() &&
          this.agachado;
      }

      // Underwater oxygen & drowning in Survival
      const underwater = !this.morto && !this.activeVehicleId && this.isHeadUnderwater();
      if (underwater && !this.creativeMode) {
        // Respiracao igual Minecraft: 300 de ar / 20 por segundo =
        // 15 s de folego (antes 28/s acabava em ~10,7 s). Encanto
        // Respiracao estica; acabou o ar, 1 coracao/s de dano.
        this.oxygen = Math.max(0, this.oxygen - (20 / (1 + this.nivelEnc(this.armor.helmet, 'respiracao') * 0.8
          // Coroa das Cachoeiras: respira embaixo d'agua (folego 6x).
          + (this.armor.helmet === ITEM_IDS.COROA_CACHOEIRAS ? 5 : 0))) * dt);
        // Bolhas de ar subindo da cabeca, igual Minecraft (poucas,
        // reaproveita particula de detrito: leve no Moto G9).
        this.bolhaArTimer -= dt;
        if (this.bolhaArTimer <= 0 && !this.menuOpen) {
          this.bolhaArTimer = this.modoOtimizacao ? 0.5 : 0.28;
          this.spawnBolhasAr();
        }
        if (this.oxygen <= 0) {
          this.drownTimer += dt;
          if (this.drownTimer >= 1.0) {
            this.drownTimer = 0;
            this.applyPlayerDamage(2, 'Você ficou tempo demais submerso e se afogou!');
          }
        }
      } else {
        // Saiu da agua, o ar volta rapidinho (igual Minecraft).
        this.oxygen = Math.min(this.maxOxygen, this.oxygen + 300 * dt);
        this.drownTimer = 0;
      }

      // Lava igual ao Minecraft: dentro dela queima sem parar até
      // morrer se não sair. Dano a cada 0,5 s, armadura protege um
      // pouco (mesma conta do corpo a corpo), criativo não queima.
      const naLava = !this.morto && !this.activeVehicleId && this.isPlayerInLava();
      if (naLava && !this.creativeMode) {
        this.lavaBurnTimer += dt;
        if (this.lavaBurnTimer >= 0.5) {
          this.lavaBurnTimer = 0;
          const def = this.getTotalDefense();
          const nvFogo = this.nivelEncArmadura('protecao_fogo');
          const dmg = Math.max(1, Math.round(3 * (1 - Math.min(0.75, def * 0.042)) * Math.max(0.15, 1 - nvFogo * 0.16)));
          this.applyPlayerDamage(dmg, 'Você se queimou na lava! 🔥');
        }
      } else {
        this.lavaBurnTimer = 0;
      }
      // Gruta Gelada: gelo quebradico sob os pes (parado racha).
      if (!this.menuOpen) this.atualizarGeloQuebradico(dt);
      this.atualizarTntEFolhas(dt);
      // Addon Sobrevivência no Oceano: sede + pescaria (sem addon, nada).
      if (!this.menuOpen) this.tickAddonOceano(dt);
      if (this.pescariaLendaria && this.pescariaAte > 0 && performance.now() >= this.pescariaAte) {
        this.pescariaLendaria = false;
        this.pescariaAte = 0;
        const sorte = Math.random();
        if (sorte < 0.4) {
          this.callbacks.onItemCollected(ITEM_IDS.GOLD_COIN, 12 + Math.floor(Math.random() * 20));
          this.callbacks.onPlayerStatusMsg?.('🎣✨ Vara Lendária: tesouro fisgado — moedas de ouro!');
        } else if (sorte < 0.62) {
          const gemas = [ITEM_IDS.DIAMOND, ITEM_IDS.EMERALD, ITEM_IDS.OPALA, ITEM_IDS.AMETISTA, ITEM_IDS.CRISTAL_ESTELAR];
          this.callbacks.onItemCollected(gemas[Math.floor(Math.random() * gemas.length)], 1);
          this.callbacks.onPlayerStatusMsg?.('🎣✨ Vara Lendária: gema rara fisgada!');
        } else if (sorte < 0.8) {
          this.callbacks.onItemCollected(ITEM_IDS.MACA_DOURADA, 1);
          this.callbacks.onPlayerStatusMsg?.('🎣✨ Vara Lendária: maçã dourada fisgada!');
        } else {
          this.callbacks.onItemCollected(ITEM_IDS.RAW_FISH, 3);
          this.callbacks.onPlayerStatusMsg?.('🎣✨ Vara Lendária: 3 peixes de uma vez!');
        }
        this.handSwing = 1;
        this.pushHudSnapshot(true);
      }
      if (this.vidaDivinaAte > 0 && performance.now() > this.vidaDivinaAte) {
        this.vidaDivinaAte = 0;
        this.maxHp = 20;
        this.hp = Math.min(this.hp, this.maxHp);
        this.callbacks.onPlayerStatusMsg?.('💙 O efeito da Vida Divina acabou.');
        this.pushHudSnapshot(true);
      }
      // Espinho de cacto/mandacaru/xique-xique igual Minecraft:
      // encostou, espetou (1 de dano a cada 0,5 s). Criativo nao.
      if (!this.morto && !this.activeVehicleId && !this.creativeMode) {
        let encostouCacto = false;
        const pcx = Math.floor(this.pos.x);
        const pcz = Math.floor(this.pos.z);
        for (let dx = -1; dx <= 1 && !encostouCacto; dx++) {
          for (let dz = -1; dz <= 1 && !encostouCacto; dz++) {
            // Distancia do centro do jogador ate a caixa do bloco.
            const pertoX = Math.max(pcx + dx, Math.min(this.pos.x, pcx + dx + 1));
            const pertoZ = Math.max(pcz + dz, Math.min(this.pos.z, pcz + dz + 1));
            if (Math.hypot(this.pos.x - pertoX, this.pos.z - pertoZ) > 0.42) continue;
            for (const dy of [0, 1]) {
              if (ehCacto(this.getBlockAt(pcx + dx, Math.floor(this.pos.y) + dy, pcz + dz))) {
                encostouCacto = true;
                break;
              }
            }
          }
        }
        if (encostouCacto) {
          this.cactoTimer += dt;
          if (this.cactoTimer >= 0.5) {
            this.cactoTimer = 0;
            this.applyPlayerDamage(1, 'Você se espetou no cacto! 🌵');
          }
        } else {
          this.cactoTimer = 0.45; // encostar de novo espeta quase na hora
        }
      }

      // Bolhinhas na superfície da lava por perto (mar de lava,
      // vulcão): de tempos em tempos, leve para qualquer celular.
      this.lavaBolhaTimer -= dt;
      if (this.lavaBolhaTimer <= 0 && !this.menuOpen) {
        this.lavaBolhaTimer = this.modoOtimizacao ? 0.9 : 0.45;
        this.spawnBolhasLava();
      }

      // Fome igual Minecraft: com 9+ coxinhas a vida regenera
      // gastando fome; barriga cheia com saturação regenera rápido;
      // fome zerada tira vida até meio coração (não mata de fome).
      const regenTotem = performance.now() < this.totemRegenAte;
      const podeRegenerar = !this.morto && this.hp < this.maxHp
        && (this.creativeMode || this.hunger >= 18 || regenTotem);
      if (podeRegenerar) {
        const rapido = this.creativeMode || (this.hunger >= this.maxHunger && this.saturation > 0);
        this.regenTimer += dt;
        if (this.regenTimer >= (regenTotem ? 0.8 : rapido ? 0.5 : 4.0) && this.damageCooldown <= 0) {
          this.regenTimer = 0;
          this.hp = Math.min(this.maxHp, this.hp + 1);
          if (!this.creativeMode && !regenTotem) this.addExhaustion(rapido ? 4.0 : 6.0);
        }
      } else {
        this.regenTimer = 0;
      }
      if (!this.morto && !this.creativeMode && this.hunger === 0) {
        this.starveTimer += dt;
        if (this.starveTimer >= 4.0) {
          this.starveTimer = 0;
          if (this.hp > 1) {
            this.hp -= 1;
            this.hurtFlashAt = performance.now();
            soundEngine.playHurt();
            this.pushHudSnapshot(true);
          }
        }
      } else {
        this.starveTimer = 0;
      }

      // Luz na mao: TOCHA na mao esquerda (pedido do Gilberto) e na
      // principal acende andando, sem botar no chao; lampiao idem.
      // Tirar/trocar apaga na hora. Tremula de leve; perto do
      // VULTROX a chama enfraquece e treme (habilidade dele).
      const holdsLantern =
        this.heldBlock === BLOCK_IDS.LANTERN ||
        this.offhandItem === BLOCK_IDS.LANTERN ||
        this.heldBlock === BLOCK_IDS.GOLD_EMERALD;
      const seguraTocha = ehTochaAcesa(this.heldBlock) || ehTochaAcesa(this.offhandItem);
      const inCave = this.pos.y < getTerrainHeight(Math.floor(this.pos.x), Math.floor(this.pos.z)) - 3;
      // Tremulacao viva de chama: respira devagar e treme rapido.
      const tremor = 0.93 + Math.sin(elapsed * 5.3) * 0.02 +
        Math.sin(elapsed * 11) * 0.07 + Math.sin(elapsed * 23.7) * 0.045;
      const vultroxPerto = this.mobs.some((m) => m.kind === 'vultrox' &&
        Math.hypot(m.x - this.pos.x, m.z - this.pos.z) < 9);
      if (seguraTocha) {
        // Luz da tocha MAIS VIVA (pedido do Gilberto): mais forte,
        // laranja quente de fogo, alcance maior e queda suave
        // (decay menor) pra iluminar a caverna andando sem virar
        // holofote nem estourar a cor natural do jogo.
        const fraqueza = vultroxPerto ? 0.42 + Math.abs(Math.sin(elapsed * 17)) * 0.3 : 1;
        // Tocha MAIS VIVA na mao (19/12): luz bem mais forte e
        // quente, alcance maior, queda mais suave - ilumina a
        // noite/caverna andando, sem estourar a cor natural.
        this.offhandLight.color.setHex(0xff9a2e);
        this.offhandLight.intensity = 5.2 * tremor * fraqueza;
        this.offhandLight.distance = 24;
        this.offhandLight.decay = 1.05;
        this.offhandLight.position.set(this.pos.x, this.pos.y + 1.45, this.pos.z);
      } else if (holdsLantern) {
        this.offhandLight.color.setHex(0xffedd5);
        this.offhandLight.intensity = 3.2 * tremor;
        this.offhandLight.distance = 18;
        this.offhandLight.decay = 1.5;
        this.offhandLight.position.set(this.pos.x, this.pos.y + 1.45, this.pos.z);
      } else if (inCave) {
        this.offhandLight.color.setHex(0xffedd5);
        this.offhandLight.intensity = 1.05;
        this.offhandLight.distance = 11;
        this.offhandLight.decay = 1.5;
        this.offhandLight.position.set(this.pos.x, this.pos.y + 1.45, this.pos.z);
      } else {
        this.offhandLight.intensity = 0;
      }
      this.atualizarLuzesMundo(dt, elapsed, seguraTocha);

      this.updateChunksAround(this.pos.x, this.pos.z, false);
      // Fila de chunks com orçamento menor por frame: andar pelo mundo
      // não dá mais aquela travadinha de construir vários chunks de uma vez.
      // Chunk novo e o maior pico de frame; com qualidade aliviada,
      // constroi em frames alternados para a camera nao engasgar
      // virando em 1a pessoa (o mundo completa um tiquinho depois).
      // Orcamento pequeno TODO frame: o trabalho de chunk e fatiado,
      // entao nao precisa pular frame nem montar chunk inteiro.
      // Dirigindo/pilotando rapido o orcamento de chunk por frame
      // cai (a fila prioriza a frente e o raio alivia): frame liso
      // vale mais que completar o anel de tras.
      const velAtual = this.velocidadeAtual();
      // Buraco PERTO (anel <=2 sem malha) ganha orcamento maior ate
      // fechar: ver atraves do chao e pior que 3ms a mais no frame.
      // Longe continua o orcamento leve de sempre (sem lag).
      const cabeca = this.chunkQueue[0];
      const anelCabeca = cabeca
        ? Math.max(Math.abs(cabeca.cx - Math.floor(this.pos.x / CHUNK_SIZE)),
                   Math.abs(cabeca.cz - Math.floor(this.pos.z / CHUNK_SIZE)))
        : 99;
      // Otimizado 15/12: orcamentos menores (era 8/5,5/3,2 ms) —
      // montar chunk comia um quarto do frame e a virada em 1a
      // pessoa engasgava no Moto G9. O anel longe completa um
      // tiquinho depois; perto (3x3 ao teleportar) continua na hora.
      // Fluido 16/12 (mecanismo novo): orcamento ADAPTATIVO ao frame.
      // A otimizacao de 15/12 cortou triangulo/orcamento fixo e o
      // travamento continuou nas 3 cameras: era ENGASGO (frame ruim
      // empilhando chunk+fluido+entidade), nao FPS medio. Se o frame
      // recente ja esta pesado, chunk cede a vez e o anel completa
      // nos frames bons; buraco perto (anel<=1) mantem prioridade.
      const fatorFrame = this.frameMsEma > 42 ? 0.35
        : this.frameMsEma > 32 ? 0.6
        : this.frameMsEma > 25 ? 0.8 : 1;
      // Orçamento por aparelho: no fraco a fatia é menor (o anel
      // completa um pouco depois, dentro da névoa, sem pico que
      // congela); no forte pode montar mais rápido. Perto (anel
      // <=1) mantém prioridade pra nunca abrir buraco no pé.
      const fatorAparelho = this.nivelAparelho === 'fraco' ? (this.servidor ? 0.85 : 0.68)
        : this.nivelAparelho === 'forte' ? 1.4 : 1;
      // Piso de orçamento: chunk perto/frente nunca fica faminto
      // quando o frame está pesado (senão abre buraco andando);
      // a fatia continua pequena o bastante pra não congelar.
      const orcamentoChunk = Math.max(
        anelCabeca <= 2 ? 3 : 1.5,
        (anelCabeca <= 1 ? 5 : anelCabeca === 2 ? 3.5
          : velAtual > 45 ? 2.2 : velAtual > 24 ? 2.8
          : this.modoOtimizacao || this.autoNivel >= 1 ? 2.0 : 2.4) * fatorFrame * fatorAparelho,
      );
      this.processChunkQueue(orcamentoChunk);
      this.processarPropsFila(this.nivelAparelho === 'fraco' ? (this.servidor ? 3 : 2) : 5);
      this.processarLodLonge(this.nivelAparelho === 'fraco' ? 1 : 2); // imagem 2D fatiada: sem pico no fraco
      if (this.frameContador % 2 === 0) this.atualizarOndasAgua(elapsed);
      this.atualizarFluidos(dt);
      // Em velocidade, bichos/NPCs/mobs atualizam em frames
      // alternados com o tempo dobrado (ritmo igual, metade do
      // custo) — ninguem percebe a 40 blocos/s e sobra frame.
      // Otimizado 15/12: com a qualidade automatica aliviada (ou
      // Modo de Otimizacao), bichos/NPCs/mobs tambem vao em frames
      // alternados com tempo dobrado — ritmo igual, metade do custo
      // justamente quando o aparelho esta sofrendo.
      const entidadesAlternadas = velAtual > 24 || this.modoOtimizacao || this.autoNivel >= 2 || this.frameMsEma > 32 || this.nivelAparelho === 'fraco';
      if (!entidadesAlternadas || this.frameContador % 2 === 0) {
        const dtEnt = entidadesAlternadas ? dt * 2 : dt;
        this.updateWorldProps(dtEnt, elapsed);
        this.updateNightMobs(dtEnt, elapsed, daylight);
      // Live interativa removida do jogo (Gilberto 18/12): sem custo por frame.
        this.updateGuardioes(dtEnt, elapsed);
        this.updateBauGuardioes(dtEnt, elapsed);
        this.updatePirataCristal(dtEnt, daylight);
        this.updateCheiaPantanal(dtEnt, daylight);
        this.updatePiramideFarao(dtEnt);
        // Fisica na agua dos mobs (empuxo/balanco/correnteza/queda):
        // depois da IA decidir o rumo, a agua decide a altura.
        this.aplicarFisicaAguaNosMobs(dtEnt, elapsed);
      }
      this.updatePlantacoes(dt);
      this.updateServidores(dt, elapsed);
      this.atualizarEnergiaBrasaViva(dt);
      this.atualizarConstrucaoEstrutura();
      if (this.previaAtual?.modo === 'guia') {
        this.plantaGuiaTimer -= dt;
        if (this.plantaGuiaTimer <= 0) {
          this.plantaGuiaTimer = 0.35;
          this.atualizarPlantaGuia();
        }
      }
      this.updateFlechas(dt);
      this.updateBolasGelo(dt);
      this.updateDroppedItems(dt, elapsed);
      this.atualizarFunis(dt);
      this.updateRemoteEntities(dt, elapsed);
      this.updateParticles(dt);
      this.updateSunTracking();

      if (!this.activeVehicleId) {
        this.targetBlock = this.raycastVoxel();
        if (this.targetBlock) {
          const alvoId = this.getBlockAt(this.targetBlock.x, this.targetBlock.y, this.targetBlock.z);
          const lim = this.limitesDoBloco(alvoId);
          this.highlightBox.visible = true;
          this.highlightBox.scale.set(lim.sx / 1.01, lim.sy / 1.01, lim.sz / 1.01);
          this.highlightBox.position.set(
            this.targetBlock.x + 0.5 + lim.ox,
            this.targetBlock.y + 0.5 + lim.oy,
            this.targetBlock.z + 0.5 + lim.oz,
          );
        } else {
          this.highlightBox.visible = false;
        }
      } else {
        this.targetBlock = null;
        this.highlightBox.visible = false;
      }

      // Quebra conta tempo REAL (teto 0,25s): com FPS baixo no
      // celular o dt cortado em 0,05 fazia o bloco demorar o dobro
      // pra quebrar e parecia que nao quebrava.
      this.updateMining(Math.min(0.25, dtBruto));
      // Efeito de chat de voz pelo ambiente: embaixo d'água a voz fica
      // abafada, na caverna ganha eco, fora disso normal. Pega sozinho
      // ao entrar/sair, para a voz dele e de quem fala com ele.
      this.voice.setEnvironment(
        underwater ? 'agua' : inCave || this.dimension === 'sombria' ? 'caverna' : 'normal',
      );
      this.voice.update(this.pos.x, this.pos.y, this.pos.z, this.yaw, this.remotePlayers);

      const now = performance.now();
      if (now - this.lastNetSend > 66 && this.connected && this.playMode === 'online') {
        this.lastNetSend = now;
        if (this.activeVehicleId) {
          const v = this.vehicles.get(this.activeVehicleId);
          if (v) {
            this.sendWs({
              type: 'vehicle:update',
              vehicleId: v.id,
              x: v.x,
              y: v.y,
              z: v.z,
              yaw: v.yaw,
              pitch: v.pitch,
              roll: v.roll,
              speed: v.speed,
            });
          }
        } else {
          const speedXZ = Math.hypot(this.vel.x, this.vel.z);
          this.sendWs({
            type: 'player:move',
            x: this.pos.x,
            y: this.pos.y,
            z: this.pos.z,
            yaw: this.yaw,
            pitch: this.pitch,
            walking: speedXZ > 0.6,
            swimming: this.isPlayerInWater(),
            heldBlock: this.heldBlock,
            offhandItem: this.offhandItem,
            armor: this.armor,
            espectador: this.modoEspectador,
          });
        }
      }

      // HUD (React) atualizado com menos frequência: re-renderizar a tela
      // inteira 10x por segundo pesava no celular.
      if (now - this.lastHudSend > (this.modoOtimizacao || this.autoNivel >= 1 ? 1200 : 1000)) {
        this.lastHudSend = now;
        this.pushHudSnapshot(false);
      }

      // Sombra redesenhada a cada 3 frames (o sol anda devagar); se a
      // qualidade automática aliviou, a cada 6; fundo na caverna, onde
      // a sombra do sol nem aparece, não redesenha à toa.
      const intervaloSombra = velAtual > 24 || this.nivelAparelho === 'fraco'
        ? (this.servidor ? 18 : 30)
        : this.autoNivel >= 2 ? 18 : this.autoNivel === 1 ? 14 : 10;
      if (!inCave && this.frameContador % intervaloSombra === 0) {
        this.renderer.shadowMap.needsUpdate = true;
      }
      this.cullingChunksAtrasDaCamera();
      this.renderer.render(this.scene, this.camera);

      if (this.isSoftwareGl) {
        this.afterDraw(tick);
      } else {
        this.frameId = requestAnimationFrame(tick);
      }
    };

    if (this.isSoftwareGl) {
      this.frameId = window.setTimeout(tick, 16);
    } else {
      this.frameId = requestAnimationFrame(tick);
    }
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private getTimeOfDay(): number {
    if (!this.autoTime) return this.manualTimeOfDay;
    if (this.playMode === 'offline') {
      const elapsedSec = (Date.now() - this.offlineStartMs) / 1000;
      return (0.38 + elapsedSec / DAY_CYCLE_SEC) % 1;
    }
    const serverNow = Date.now() + this.worldTimeOffset + this.sleepShiftMs;
    return (serverNow / (DAY_CYCLE_SEC * 1000) + 0.45) % 1;
  }

  private getTimePhaseLabel(t: number): string {
    if (t < 0.03 || t >= 0.97) return 'Meia-noite';
    if (t < 0.2) return 'Madrugada';
    if (t < 0.3) return 'Amanhecer';
    if (t < 0.46) return 'Manhã';
    if (t < 0.58) return 'Meio-dia';
    if (t < 0.72) return 'Tarde';
    if (t < 0.82) return 'Entardecer';
    return 'Noite';
  }

  private spawnLightningBolt() {
    if (this.lightningBolt) {
      this.scene.remove(this.lightningBolt);
      this.lightningBolt.geometry.dispose();
    }
    const pts: THREE.Vector3[] = [];
    let bx = this.pos.x + (Math.random() - 0.5) * 70;
    let bz = this.pos.z + (Math.random() - 0.5) * 70;
    let by = 60;
    for (let i = 0; i < 9; i++) {
      pts.push(new THREE.Vector3(bx, by, bz));
      bx += (Math.random() - 0.5) * 4.5;
      bz += (Math.random() - 0.5) * 4.5;
      by -= 5.4;
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    this.lightningBolt = new THREE.Line(
      geo,
      new THREE.LineBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.95 }),
    );
    this.scene.add(this.lightningBolt);
    this.lightningBoltLife = 0.22;
  }

  private updateDayNightAndWeather(dt: number, elapsed: number): number {
    const t = this.getTimeOfDay();
    const angle = (t - 0.25) * Math.PI * 2;
    const sunY = Math.sin(angle);
    const sunX = Math.cos(angle);
    const daylight = THREE.MathUtils.clamp((sunY + 0.24) / 1.12, 0, 1);

    if (sunY > 0.15) {
      _skyCol.copy(_dayCol);
    } else if (sunY > -0.15) {
      _skyCol.lerpColors(_sunsetCol, _dayCol, (sunY + 0.15) / 0.3);
    } else {
      _skyCol.lerpColors(_nightCol, _sunsetCol, THREE.MathUtils.clamp((sunY + 0.4) / 0.25, 0, 1));
    }

    let weatherDim = 1.0;
    // Névoa na borda igual Minecraft: fecha conforme a distância
    // de render efetiva, então o chunk novo aparece dentro da
    // névoa (sem corte seco nem buraco) e celular fraco, com raio
    // curto, não mostra a borda do mundo. Perto continua claro.
    const distBorda = (this.raioEfetivoChunks() + 1) * CHUNK_SIZE;
    let targetFog = Math.max(0.0031, 1.05 / distBorda);

    if (this.weather === 'chuva') {
      _skyCol.lerp(_rainCol, 0.58);
      weatherDim = 0.74;
      targetFog = 0.0095;
    } else if (this.weather === 'tempestade') {
      _skyCol.lerp(_stormCol, 0.78);
      weatherDim = 0.54;
      targetFog = 0.0145;

      if (elapsed > this.nextLightningAt) {
        this.lightningFlash = 1.0;
        this.nextLightningAt = elapsed + 5 + Math.random() * 8;
        this.spawnLightningBolt();
        window.setTimeout(() => {
          if (!this.disposed) soundEngine.playThunder();
        }, 250 + Math.random() * 650);
      }
    }

    // Reforma dos biomas (14/12): cada bioma com ceu, neblina e
    // clima proprios (catalogo), cores naturais sem saturacao.
    // Sertao/deserto/caatinga: ceu palido de calor + poeira; mata
    // umida: ar esverdeado e neblina; serra: frio azulado; pantanal:
    // neblina da manha. Custo: 1 lerp de cor por frame.
    if (this.dimension === 'overworld' && daylight > 0.2) {
      const biomaCeu = BIOME_CATALOG[getBiomeAt(this.pos.x, this.pos.z)];
      if (this.weather === 'sol') {
        _skyCol.lerp(_corBioma.set(biomaCeu.corCeu), 0.38 * daylight);
        if (biomaCeu.temperatura >= 35) weatherDim = Math.min(1.1, weatherDim * 1.06);
      }
      // Neblina do bioma (mais forte de manha cedo nos umidos)
      const manha = this.getTimeOfDay() > 0.28 && this.getTimeOfDay() < 0.42;
      const neb = biomaCeu.neblina * (manha && biomaCeu.chanceChuva > 1.2 ? 1.5 : 1);
      targetFog = Math.max(targetFog, this.weather === 'sol' ? neb : neb * 0.8);
      // Particula ambiente do clima: folha caindo na mata, poeira no
      // seco, neve na serra, vagalume no pantanal, cinza no vulcao.
      // Pouquinhas por segundo e teto baixo: nao pesa no Moto G9.
      this.particulaBiomaTimer -= dt;
      if (this.particulaBiomaTimer <= 0 && this.pos.y > getTerrainHeight(Math.floor(this.pos.x), Math.floor(this.pos.z)) - 3 && this.debrisParticles.length < this.tetoFragmentos()) {
        this.particulaBiomaTimer = this.modoOtimizacao ? 1.4 : 0.55;
        const tipo = biomaCeu.particula;
        const noite = daylight < 0.35;
        if (tipo !== 'nenhuma' && (tipo !== 'vagalumes' || noite) && (tipo !== 'neve' || this.pos.y > 26)) {
          const cores: Record<string, string> = {
            folhas: '#4ade80', poeira: '#d6c49a', neve: '#f8fafc',
            vagalumes: '#fde047', cinzas: '#a8a29e',
          };
          const mat = new THREE.MeshBasicMaterial({ color: cores[tipo] });
          const mesh = new THREE.Mesh(this.debrisGeo, mat);
          mesh.scale.setScalar(tipo === 'vagalumes' ? 0.35 : 0.55);
          mesh.position.set(
            this.pos.x + (Math.random() - 0.5) * 14,
            this.pos.y + 2 + Math.random() * 4,
            this.pos.z + (Math.random() - 0.5) * 14,
          );
          this.scene.add(mesh);
          this.debrisParticles.push({
            mesh,
            vx: tipo === 'poeira' || tipo === 'cinzas' ? 1.6 : (Math.random() - 0.5) * 0.7,
            vy: tipo === 'vagalumes' ? (Math.random() - 0.5) * 0.4 : -0.55,
            vz: (Math.random() - 0.5) * 0.7,
            life: 0, maxLife: 3.2, grav: 0.12,
          });
        }
      }
    }

    // Neblina de velocidade: com o raio de chunks aliviado dirigindo
    // rapido, a borda do mundo ganha uma bruma leve em vez de corte
    // seco — e some ao desacelerar.
    const velNeblina = this.velocidadeAtual();
    if (velNeblina > 24 && this.dimension === 'overworld') {
      targetFog = Math.max(targetFog, velNeblina > 45 ? 0.0072 : 0.0052);
    }

    // Escurecer de caverna SO com teto de verdade sobre a cabeca.
    // Antes era so altura do terreno menos pos.y: na ENCOSTA da
    // Serra (amigo no PC/MSI, X-633 Y39 Z431, 03:46) o jogador esta
    // a ceu aberto mas abaixo do pico da coluna, o jogo achava que
    // era caverna funda, apagava sol/luz do ceu, fechava a neblina
    // e a tela ficava TODA PRETA com HUD/minimapa normais. Agora:
    // sem bloco solido sobre a cabeca = ceu aberto, luz cheia.
    const terrainH = getTerrainHeight(Math.floor(this.pos.x), Math.floor(this.pos.z));
    let tetoSobreCabeca = false;
    for (let dy = 2; dy <= 28; dy++) {
      const acima = this.getBlockAt(this.pos.x, this.pos.y + dy, this.pos.z);
      if (BLOCK_DEFS[acima]?.solid) { tetoSobreCabeca = true; break; }
    }
    const caveDepth = tetoSobreCabeca
      ? Math.max(0, terrainH - 3 - this.pos.y)
      : 0;
    const caveDim = THREE.MathUtils.clamp(1 - caveDepth / 14, 0.07, 1);
    if (caveDim < 0.95) {
      _skyCol.lerp(_nightCol, 1 - caveDim);
      targetFog = Math.max(targetFog, 0.012 + (1 - caveDim) * 0.015);
    }

    // Debaixo d'agua igual Minecraft: nevoa azul CLARA e visao
    // aberta o bastante pra ver fundo de areia, coral e peixes
    // (16/12 o Gilberto mandou print: "agua ta muito azul" - a
    // nevoa fechada 0,032 + fundo azul-forte + veu na tela
    // pintava tudo de azul). Agora: cor clara, mistura menor com
    // o ceu e densidade ~0,017 de dia (enxerga dezenas de
    // blocos, longe some no azul igual Minecraft); de noite
    // fecha mais. Vale em mar, rio, lagoa e agua de balde.
    if (!this.morto && this.isHeadUnderwater()) {
      _corAguaTmp.lerpColors(_aguaFundoNoiteCol, _aguaFundoCol, daylight);
      _skyCol.lerp(_corAguaTmp, 0.72);
      targetFog = Math.max(targetFog, 0.030 - daylight * 0.013);
    }

    if (this.lightningFlash > 0) {
      this.lightningFlash = Math.max(0, this.lightningFlash - dt * 4.5);
      _skyCol.lerp(_flashCol, this.lightningFlash * 0.7);
    }
    if (this.lightningBolt) {
      this.lightningBoltLife -= dt;
      if (this.lightningBoltLife <= 0) {
        this.scene.remove(this.lightningBolt);
        this.lightningBolt.geometry.dispose();
        this.lightningBolt = null;
      }
    }

    (this.scene.background as THREE.Color).copy(_skyCol);
    if (this.scene.fog instanceof THREE.FogExp2) {
      this.scene.fog.color.copy(_skyCol);
      // Mergulhou, a nevoa azul fecha rapidinho igual Minecraft;
      // fora d'agua a transicao continua suave.
      const lambdaNevoa = this.isHeadUnderwater() ? 7 : 2.5;
      this.scene.fog.density = THREE.MathUtils.damp(this.scene.fog.density, targetFog, lambdaNevoa, dt);
    }

    // Céu bonito acompanhando o relógio, o clima e a dimensão
    // Debaixo d'agua nao se ve ceu/nuvem/sol (igual Minecraft):
    // so a nevoa azul. Saiu, o ceu volta.
    if (this.ceu) this.ceu.group.visible = !this.isHeadUnderwater() && caveDepth < 6;
    this.ceu?.update(t, this.camera.position, this.weather, this.dimension, elapsed);

    const flashBoost = this.lightningFlash * 2.8;
    // Dia claro igual ao Minecraft: sol e luz do ceu fortes de dia;
    // a noite cai para um luar enxergavel (nunca preto total) e a
    // caverna continua escura pelo caveDim, com a lava aparecendo.
    // --- Raio de sol na água (brilho, cáusticas e feixes) ---
    {
      const u = this.uniformesAguaSol;
      u.uTempoAgua.value = elapsed;
      const sunYAgua = this.dimension === 'sombria' ? -0.65
        : this.dimension === 'tesouro' ? 0.6 : sunY;
      u.uSolDirAgua.value.set(sunX * 0.92, sunYAgua, 0.39).normalize();
      // Forte de dia, dourado e forte no pôr do sol, some de noite e
      // quase some na chuva forte/tempestade e dentro de caverna.
      const porDoSol = Math.max(0, 1 - Math.abs(sunYAgua) / 0.34);
      const climaSol = this.weather === 'sol' ? 1 : this.weather === 'chuva' ? 0.16 : 0.04;
      // Céu aberto sobre a cabeça = sol cheio na água, mesmo em
      // vale/serra (o caveDim pela altura do terreno apagava o
      // brilho em rio de serra). Teto de verdade = caverna, apaga.
      let ceuAberto = true;
      for (let dy = 2; dy <= 9; dy++) {
        const acima = this.getBlockAt(this.pos.x, this.pos.y + dy, this.pos.z);
        if (BLOCK_DEFS[acima]?.solid) { ceuAberto = false; break; }
      }
      const forcaSol = THREE.MathUtils.clamp(
        (daylight * 0.92 + porDoSol * 0.55) * climaSol * (ceuAberto ? 1 : caveDim), 0, 1.15,
      ) * (this.dimension === 'sombria' ? 0 : 1);
      u.uSolForcaAgua.value = forcaSol;
      u.uSolCorAgua.value.setRGB(1, 0.96 - porDoSol * 0.34, 0.86 - porDoSol * 0.52);
      // Cáusticas só perto da água de verdade (dentro, na beira ou
      // voando sobre ela): caverna seca abaixo do nível do rio não
      // ganha luz dançando falsa.
      let pertoDaAgua = this.isPlayerInWater() || this.isHeadUnderwater();
      if (!pertoDaAgua) {
        for (let dy = 1; dy <= 7 && !pertoDaAgua; dy++) {
          pertoDaAgua = this.getBlockAt(this.pos.x, this.pos.y - dy, this.pos.z) === BLOCK_IDS.WATER;
        }
      }
      u.uCausticaForca.value = pertoDaAgua ? 1 : 0;
      // Feixes de luz: só com a cabeça submersa e qualidade normal+.
      const submerso = this.isHeadUnderwater() && !this.morto;
      let superficieY = WATER_LEVEL + 0.86;
      if (pertoDaAgua) {
        // Superfície real da água perto do jogador (rio/lago no nível
        // do mundo, mas também açude, fosso da Capital e piscina
        // elevada): acha a água na coluna do jogador e sobe até o topo.
        let y = Math.floor(this.pos.y + 1.55);
        if (this.getBlockAt(this.pos.x, y, this.pos.z) !== BLOCK_IDS.WATER) {
          for (let dy = 1; dy <= 9; dy++) {
            if (this.getBlockAt(this.pos.x, y - dy, this.pos.z) === BLOCK_IDS.WATER) {
              y -= dy;
              break;
            }
          }
        }
        if (this.getBlockAt(this.pos.x, y, this.pos.z) === BLOCK_IDS.WATER) {
          while (y < WORLD_HEIGHT - 1
            && this.getBlockAt(this.pos.x, y + 1, this.pos.z) === BLOCK_IDS.WATER) y++;
          superficieY = y + 0.86;
          u.uNivelAguaSol.value = superficieY;
        }
      }
      this.raiosAgua?.atualizar(
        dt, elapsed,
        submerso && u.uQualidadeAgua.value > 0.5,
        forcaSol, u.uSolCorAgua.value, u.uSolDirAgua.value,
        this.camera.position, superficieY,
      );
    }
    // Brilho do jogo acima do padrao: levanta o piso da luz no
    // escuro (caverna funda e noite) pra enxergar bem melhor, sem
    // mexer no dia la fora, onde a luz ja passa desse piso.
    const brilhoExtra = Math.max(0, this.brilhoJogo - 0.5) * 2; // 0..1
    const caveDimBrilho = caveDim + (1 - caveDim) * brilhoExtra * 0.75;
    this.sunLight.intensity = (0.42 + daylight * 1.82) * weatherDim * caveDimBrilho + flashBoost;
    this.hemiLight.intensity = Math.max(
      (0.58 + daylight * 0.88) * weatherDim * Math.max(0.12, caveDimBrilho),
      brilhoExtra * 0.8,
    ) + flashBoost * 0.4;
    this.sunLight.position.set(this.pos.x + sunX * 55, Math.max(14, sunY * 75), this.pos.z + 25);

    // Update 3D Rain streaks anchored around camera
    if (this.weather === 'sol' || this.dimension !== 'overworld') {
      this.rainLines.visible = false;
    } else {
      this.rainLines.visible = true;
      const isStorm = this.weather === 'tempestade';
      // Serra alta: a chuva vira NEVE (branca, caindo devagar)
      const nevando = getBiomeAt(this.pos.x, this.pos.z) === 'serra' && this.pos.y > 28;
      (this.rainLines.material as THREE.LineBasicMaterial).color.set(nevando ? 0xffffff : 0xcbd5e1);
      (this.rainLines.material as THREE.LineBasicMaterial).opacity = nevando ? 0.85 : 0.55;
      const fallSpeed = nevando ? 5.5 : isStorm ? 28 : 19;
      const windX = isStorm ? -6.5 : -2.2;
      const streakLen = nevando ? 0.22 : isStorm ? 1.25 : 0.85;
      const cx = this.camera.position.x;
      const cy = this.camera.position.y;
      const cz = this.camera.position.z;

      const arr = this.rainPositions;
      const fatorParticulas =
        this.configRender.particulas === 'baixo' ? 0.35 : this.configRender.particulas === 'medio' ? 0.7 : 1;
      const fatorChuva = this.modoOtimizacao ? 0.35 : this.autoNivel === 2 ? Math.min(fatorParticulas, 0.5) : fatorParticulas;
      const activeCount = Math.floor((isStorm ? RAIN_COUNT : RAIN_COUNT * 0.55) * fatorChuva);
      this.rainLines.geometry.setDrawRange(0, activeCount * 2);

      // Chuva nao atravessa teto (pedido do Gilberto): a gota que
      // chega no topo de um bloco solido (telhado, laje, folha) volta
      // para cima do telhado em vez de cair dentro da casa. Cache por
      // coluna neste frame para nao pesar no celular.
      const tetoColuna = new Map<string, number>();
      const topoSolido = (gx: number, gz: number): number => {
        const chave = `${gx},${gz}`;
        const guardado = tetoColuna.get(chave);
        if (guardado !== undefined) return guardado;
        let topo = -Infinity;
        const yTopo = Math.min(WORLD_HEIGHT - 2, Math.floor(cy) + 20);
        const yBaixo = Math.max(1, Math.floor(cy) - 12);
        for (let yy = yTopo; yy >= yBaixo; yy--) {
          if (this.isSolidAt(gx, yy, gz)) { topo = yy + 1; break; }
        }
        tetoColuna.set(chave, topo);
        return topo;
      };
      for (let i = 0; i < activeCount; i++) {
        const base = i * 6;
        let rx = arr[base] + windX * dt;
        let ry = arr[base + 1] - fallSpeed * dt;
        const topo = topoSolido(Math.floor(rx), Math.floor(arr[base + 2]));
        if (Number.isFinite(topo) && ry < topo && topo > cy - 3) {
          ry = topo + 5 + Math.random() * 7;
        }

        if (ry < cy - 10) {
          ry = cy + 12 + Math.random() * 6;
          rx = cx + (Math.random() - 0.5) * 34;
          arr[base + 2] = cz + (Math.random() - 0.5) * 34;
        }
        if (rx < cx - 17) rx += 34;
        if (rx > cx + 17) rx -= 34;

        arr[base] = rx;
        arr[base + 1] = ry;
        arr[base + 3] = rx + windX * 0.03;
        arr[base + 4] = ry - streakLen;
        arr[base + 5] = arr[base + 2] - 0.05;
      }
      this.rainLines.geometry.attributes.position.needsUpdate = true;
    }

    return daylight;
  }

  private _frenteCamera = new THREE.Vector3();
  private _matrizFrustum = new THREE.Matrix4();
  private _planosFrustum: THREE.Plane[] = Array.from({ length: 6 }, () => new THREE.Plane());
  private _frustumCamera = new THREE.Frustum();

  /**
   * Otimizado 15/12: chunk INTEIRO atras do plano da camera nao
   * desenha. A malha de chunk tem frustumCulled=false (chunk sumia
   * no aparelho do Gilberto com o corte padrao), entao os ~121
   * chunks ao redor desenhavam todo frame, inclusive os das
   * costas virando em 1a pessoa — metade dos draw calls/triangulos
   * era mundo que ninguem estava vendo. Aqui o teste e manual e
   * conservador: so esconde se os 8 cantos da caixa do chunk
   * estiverem atras da camera (matematicamente invisivel, nunca
   * some chunk da frente) e so alem do anel 2 (chunk perto continua
   * projetando sombra pra dentro da tela). Visual identico.
   */

  /**
   * Occlusion Culling 23/12 (pedido do Gilberto): secao de chunk
   * tapada atras do terreno nao desenha. Passe leve a cada 6 frames
   * (ou quando a camera anda/gira), raios ate o topo da secao
   * contra a altura das colunas no caminho (cache por chunk).
   * Conservador: anel <=1 nunca esconde, lava nunca esconde,
   * camera sob teto/caverna desliga, sem dado desenha. One Block/
   * Bed Wars e outras dimensoes nao mudam. Visual identico: so
   * sai o que o terreno ja tapava na tela.
   */
  private passeOclusao(pcx: number, pcz: number) {
    const cam = this.camera.position;
    let dyaw = Math.abs(this.yaw - this.oclusaoYaw);
    if (dyaw > Math.PI) dyaw = Math.PI * 2 - dyaw;
    const moveu = Math.hypot(cam.x - this.oclusaoCamX, cam.y - this.oclusaoCamY, cam.z - this.oclusaoCamZ) > 4 || dyaw > 0.2;
    if (!moveu && this.frameContador - this.ultimoPasseOclusao < 6) return;
    this.ultimoPasseOclusao = this.frameContador;
    this.oclusaoCamX = cam.x; this.oclusaoCamY = cam.y; this.oclusaoCamZ = cam.z;
    this.oclusaoYaw = this.yaw;
    this.malhasOcluidas.clear();
    this.impostoresOcluidos.clear();
    this.occlusionStats = { testadas: 0, ocultas: 0, triangulosOcultos: 0, impostoresOcultos: 0, ativo: false };
    if (this.servidor || this.dimension !== 'overworld') return;
    if (this.alturasOclusao.size > 260) {
      for (const k of this.alturasOclusao.keys()) {
        if (!this.chunkData.has(k.slice(k.indexOf(':') + 1))) this.alturasOclusao.delete(k);
      }
    }
    // Altura da coluna com cache; monta no maximo 3 chunks por passe
    // (sem engasgo) — sem dado o raio e inconclusivo e desenha.
    let orcamento = 3;
    const alturaNaColuna = (wx: number, wz: number): number | null => {
      const cx = Math.floor(wx / CHUNK_SIZE);
      const cz = Math.floor(wz / CHUNK_SIZE);
      const chave = `overworld:${this.chunkKey(cx, cz)}`;
      let alt = this.alturasOclusao.get(chave);
      if (!alt) {
        const data = this.chunkData.get(this.chunkKey(cx, cz));
        if (!data || orcamento <= 0) return null;
        orcamento--;
        alt = alturasOclusaoDoChunk(data);
        this.alturasOclusao.set(chave, alt);
      }
      return alt[(wz - cz * CHUNK_SIZE) * CHUNK_SIZE + (wx - cx * CHUNK_SIZE)];
    };
    // Camera sob teto (caverna, casa, beirada): a coluna nao e solida
    // ate o topo e o teste mentiria — desliga e fica so o frustum.
    const topoCam = alturaNaColuna(Math.floor(cam.x), Math.floor(cam.z));
    if (topoCam !== null && topoCam > cam.y + 2.5) return;
    this.occlusionStats.ativo = true;
    this.camera.getWorldDirection(this._frenteCamera);
    const frente = this._frenteCamera;
    // Capivara-render 24/12: sem copiar/ordenar a lista a cada passe
    // (alocacao + sort no CPU fraco); anel e testado direto no loop.
    for (const cm of this.chunkMeshes.values()) {
      if (Math.max(Math.abs(cm.cx - pcx), Math.abs(cm.cz - pcz)) < 2) continue;
      const anel = Math.max(Math.abs(cm.cx - pcx), Math.abs(cm.cz - pcz));
      const centroX = cm.cx * CHUNK_SIZE + CHUNK_SIZE / 2;
      const centroZ = cm.cz * CHUNK_SIZE + CHUNK_SIZE / 2;
      const distCentro = Math.hypot(centroX - cam.x, centroZ - cam.z) || 1;
      // Atras da camera o frustum ja tira; nao gasta raio.
      if (((centroX - cam.x) * frente.x + (centroZ - cam.z) * frente.z) / distCentro < -0.35) continue;
      for (const item of cm.malhasCulling) {
        if (item.mesh === cm.lavaMesh) continue; // lava nunca some
        let caixa = item.mesh.userData.__occCaixa as number[] | undefined;
        if (!caixa) {
          const geo = item.mesh.geometry as THREE.BufferGeometry;
          if (!geo.boundingBox) geo.computeBoundingBox();
          const bb = geo.boundingBox;
          if (!bb) continue;
          caixa = [
            cm.group.position.x + bb.min.x, bb.min.y, cm.group.position.z + bb.min.z,
            cm.group.position.x + bb.max.x, bb.max.y, cm.group.position.z + bb.max.z,
          ];
          item.mesh.userData.__occCaixa = caixa;
        }
        // Anel 2 normal: so secao bem abaixo da camera (caverna sob
        // o chao); superficie perto continua desenhando (sombra).
        // Anel 2 low poly (fraco/G9) nao projeta sombra: testa tudo.
        if (anel === 2 && !(cm.lod !== undefined && cm.lod >= 1) && caixa[4] >= cam.y - 4) continue;
        this.occlusionStats.testadas++;
        if (caixaTapada(cam.x, cam.y, cam.z, caixa[0], caixa[1], caixa[2], caixa[3], caixa[4], caixa[5], alturaNaColuna, cm.cx, cm.cz)) {
          this.malhasOcluidas.add(item.mesh);
          this.occlusionStats.ocultas++;
          const idx = (item.mesh.geometry as THREE.BufferGeometry).index;
          if (idx) this.occlusionStats.triangulosOcultos += Math.floor(idx.count / 3);
        }
      }
    }
    for (const imp of this.impostoresLonge.values()) {
      const x0 = imp.cx * CHUNK_SIZE;
      const z0 = imp.cz * CHUNK_SIZE;
      if (caixaTapada(cam.x, cam.y, cam.z, x0, 4, z0, x0 + CHUNK_SIZE * 2, imp.topoY, z0 + CHUNK_SIZE * 2, alturaNaColuna, imp.cx, imp.cz)) {
        this.impostoresOcluidos.add(imp);
        this.occlusionStats.impostoresOcultos++;
      }
    }
  }

  private cullingChunksAtrasDaCamera() {
    // Otimizado-live 17/12: antes so chunk ATRAS da camera saia do
    // desenho; os chunks dos LADOS (fora da tela, mas nao atras)
    // desenhavam todo frame nas 3 cameras — triangulo e draw call
    // pagos por mundo que ninguem ve, no Adreno 610. Agora o teste
    // e o frustum inteiro da camera contra a caixa do chunk,
    // conservador: margem de 2 blocos e anel <=2 sempre visivel
    // (sombra/perto nunca some). Chunk fora da tela nao desenha;
    // chunk na tela continua igualzinho. Sem alocacao por frame.
    this.camera.updateMatrixWorld();
    this._matrizFrustum.multiplyMatrices(
      this.camera.projectionMatrix,
      this.camera.matrixWorldInverse,
    );
    this._frustumCamera.setFromProjectionMatrix(this._matrizFrustum);
    const planos = this._frustumCamera.planes;
    const pcx = Math.floor(this.pos.x / CHUNK_SIZE);
    const pcz = Math.floor(this.pos.z / CHUNK_SIZE);
    const margem = 2;
    const raioVisivel = this.raioEfetivoChunks() + 0.75;
    this.passeOclusao(pcx, pcz);
    for (const cm of this.chunkMeshes.values()) {
      const cx = cm.cx;
      const cz = cm.cz;
      // Além da distância efetiva (alívio automático encurtou ou
      // canto do círculo): não desenha, mas a malha fica pronta —
      // quando a distância volta, reaparece sem remontar nada.
      const alemDoRaio = (cx - pcx) * (cx - pcx) + (cz - pcz) * (cz - pcz) > raioVisivel * raioVisivel;
      if (alemDoRaio) {
        for (const item of cm.malhasCulling) {
          if (item.mesh.visible) item.mesh.visible = false;
        }
        continue;
      }
      const margemChunk = Math.max(Math.abs(cx - pcx), Math.abs(cz - pcz)) <= 2 ? 8 : margem;
      const x0 = cx * CHUNK_SIZE - margemChunk;
      const x1 = x0 + CHUNK_SIZE + margemChunk * 2;
      const z0 = cz * CHUNK_SIZE - margemChunk;
      const z1 = z0 + CHUNK_SIZE + margemChunk * 2;
      if (Math.max(Math.abs(cx - pcx), Math.abs(cz - pcz)) <= 1) { // pulo-fps 20/12: anel 2 entra no frustum (margem larga abaixo)
        // Perto: tudo visivel (sombra e buraco nunca somem), menos
        // secao funda longe da altura do jogador: na superficie, a
        // caverna a 60 blocos abaixo nao aparece nem de perto; na
        // caverna, a superficie idem. Margem larga (40) = seguro.
        for (const item of cm.malhasCulling) {
          const margemY = this.nivelAparelho === 'fraco' && !this.servidor ? 28 : 40; // fps-mobile 21/12
          const vis = item.y1 >= this.pos.y - margemY && item.y0 <= this.pos.y + margemY;
          if (item.mesh.visible !== vis) item.mesh.visible = vis;
        }
        continue;
      }
      for (const item of cm.malhasCulling) {
        const y0 = item.y0 - margem;
        const y1 = item.y1 + margem;
        let visivel = true;
        for (let i = 0; i < 6; i++) {
          const pl = planos[i];
          const px = pl.normal.x >= 0 ? x1 : x0;
          const py = pl.normal.y >= 0 ? y1 : y0;
          const pz = pl.normal.z >= 0 ? z1 : z0;
          if (pl.normal.x * px + pl.normal.y * py + pl.normal.z * pz + pl.constant < 0) {
            visivel = false;
            break;
          }
        }
        if (visivel && this.malhasOcluidas.has(item.mesh)) visivel = false;
        if (item.mesh.visible !== visivel) item.mesh.visible = visivel;
      }
    }
    // lod-mundo 19/12: a imagem 2D de longe tambem entra no corte
    // de frustum. Antes os ~16 impostores (32 planos transparentes)
    // desenhavam todo frame, inclusive os das costas e dos lados
    // fora da tela — draw call e overdraw pagos por silhueta que
    // ninguem ve. Mesmo teste conservador dos chunks, com margem:
    // so esconde a caixa 32x32 inteira fora da tela.
    for (const imp of this.impostoresLonge.values()) {
      const x0 = imp.cx * CHUNK_SIZE - margem;
      const x1 = x0 + CHUNK_SIZE * 2 + margem * 2;
      const z0 = imp.cz * CHUNK_SIZE - margem;
      const z1 = z0 + CHUNK_SIZE * 2 + margem * 2;
      const y0 = 4;
      const y1 = imp.topoY + margem;
      let visivel = true;
      for (let i = 0; i < 6; i++) {
        const pl = planos[i];
        const px = pl.normal.x >= 0 ? x1 : x0;
        const py = pl.normal.y >= 0 ? y1 : y0;
        const pz = pl.normal.z >= 0 ? z1 : z0;
        if (pl.normal.x * px + pl.normal.y * py + pl.normal.z * pz + pl.constant < 0) {
          visivel = false;
          break;
        }
      }
      if (visivel && this.impostoresOcluidos.has(imp)) visivel = false;
      for (const filho of imp.group.children) {
        if (filho.visible !== visivel) filho.visible = visivel;
      }
    }
    // Capivara-render 24/12 (arrumar a renderizacao): bicho/NPC/
    // capivara/jacare/aquatico FORA da tela nao desenha. Antes o
    // culling era so por distancia: rig atras da camera ou do lado
    // fora da tela pagava ~25 pecinhas de draw call todo frame
    // (medido 143 draw calls pra 21 chunks). Teste de esfera contra
    // o frustum, conservador: perto (<7 m) nunca esconde, raio
    // largo (2,2; girafa/elefante/guarda-chuva maior), so esconde
    // quem esta inteiro fora da tela e mostra de volta ao entrar.
    // Visual identico: o que sai ja nao aparecia na tela.
    let foraTela = 0; let testadas = 0;
    const testarRig = (group: THREE.Group, x: number, y: number, z: number, raio: number) => {
      const dist = Math.hypot(this.pos.x - x, this.pos.z - z);
      if (dist < 7) {
        if (group.userData.__foraDaTela) { group.userData.__foraDaTela = false; group.visible = true; }
        return;
      }
      if (!group.visible && !group.userData.__foraDaTela) return; // longe/morto: quem manda e o update
      testadas++;
      let dentro = true;
      for (let i = 0; i < 6; i++) {
        const pl = planos[i];
        if (pl.normal.x * x + pl.normal.y * (y + raio * 0.5) + pl.normal.z * z + pl.constant < -raio) { dentro = false; break; }
      }
      if (!dentro) {
        group.visible = false;
        group.userData.__foraDaTela = true;
        foraTela++;
      } else if (group.userData.__foraDaTela) {
        group.userData.__foraDaTela = false;
        group.visible = true;
      }
    };
    for (const an of this.animals) {
      if (!an.morto) testarRig(an.rig.group, an.x, an.y, an.z,
        an.kind === 'girafa' || an.kind === 'elefante' ? 3.4 : an.kind === 'guardaChuvaBrejo' ? 4.5 : 2.2);
    }
    for (const npc of this.npcs) testarRig(npc.rig.group, npc.x, npc.y, npc.z, 2.2);
    for (const cap of this.capybaras) if (cap.mortoTimer <= 0) testarRig(cap.rig.group, cap.x, cap.y, cap.z, 2.0);
    for (const jac of this.jacares) testarRig(jac.rig.group, jac.x, jac.y, jac.z, 2.4);
    for (const aq of this.aquatics) testarRig(aq.rig.group, aq.x, aq.y, aq.z, 2.6);
    this.renderStats = { entidadesForaDaTela: foraTela, entidadesTestadas: testadas };
  }
  private updateSunTracking() {
    this.sunLight.target.position.set(this.pos.x, this.pos.y, this.pos.z);
    this.sunLight.target.updateMatrixWorld();
  }

  /**
   * Sombra de entidade so perto (cameras lisas): a camera de sombra
   * cobre ~34 blocos, mas todo rig (33+ pecinhas com castShadow)
   * entrava na passada de sombra mesmo a 60 m — centenas de
   * desenhos extras a cada redesenho do mapa, nas tres visoes.
   * Longe, as pecas saem da sombra (visual igual: a sombra nem
   * alcancava la); perto, volta tudo.
   */
  /**
   * Otimizado-live 17/12: rig longe (invisivel pelo culling) tinha
   * as ~50 pecinhas recalculando matriz todo frame mesmo sem
   * desenhar — 100+ animais/NPCs no mundo = milhares de matrizes
   * pagas a toa no CPU fraco. Congelado, o Three pula a subarvore;
   * perto, descongela e anima igual. So mexe na transicao.
   */
  private congelarRig(group: THREE.Group, congelar: boolean) {
    if (group.userData.__congelado === congelar) return;
    group.userData.__congelado = congelar;
    group.traverse((o) => { o.matrixAutoUpdate = !congelar; });
    if (!congelar) group.updateMatrixWorld(true);
  }

  private sombraRigPorDistancia(group: THREE.Group, dist: number, detalhe = true) {
    // Render leve, LOD em camadas (perto continua igualzinho):
    // - sombra so ate 34 m (alcance da camera de sombra) e pecinha
    //   pequena nunca entra na passada de sombra (sombra dela nem
    //   se ve, mas custava um desenho por peca);
    // - pecinha pequena (sapato, olho, enfeite) some alem de 18 m;
    // - peca media (manga, orelha, rabo, chapeu) some alem de 36 m,
    //   sobra o corpo/cabeca/pernas — o bicho continua reconhecivel
    //   de longe, com metade dos desenhos.
    // Fluido 16/12: aparelho sofrendo (qualidade aliviada ou frame
    // pesado) aperta o LOD longe — pecinha some mais cedo e sobra
    // draw call; perto continua igualzinho nas 3 cameras.
    // fps-mobile 21/12: celular fraco no mundo NORMAL ja usa o tier
    // apertado (antes so quando a qualidade automatica caia): rig a
    // 20 m+ vira 8 pecas, pecinha some aos 14 m, sombra aos 28 m.
    // Perto (<14 m) continua cheio e igual. One Block/Bed Wars nao muda.
    const sofrendo = this.modoOtimizacao || this.autoNivel >= 1 || this.frameMsEma > 32
      || (this.nivelAparelho === 'fraco' && !this.servidor);
    const perto = dist < (sofrendo ? 28 : 34);
    const detalheCheio = !detalhe || dist <= (sofrendo ? 10 : 18); // capivara-render: pecinha some aos 10 m no fraco
    const medioCheio = !detalhe || dist <= (sofrendo ? 28 : 36);
    const nomeVisivel = dist <= (sofrendo ? 34 : 42);
    // Otimizado-live 17/12: tier LONGE de verdade. Na vila sao
    // 30+ bichos/NPCs visiveis x ~25 pecinhas = centenas de draw
    // calls (medido: 358-445 por frame na 3a pessoa), o maior peso
    // nas 3 cameras. Alem de ~30 m sobram so as 8 pecas maiores
    // (corpo/cabeca/pernas): de longe o bicho continua igual, com
    // menos da metade dos desenhos. Perto, volta tudo.
    const longe = detalhe && dist > (sofrendo ? 14 : 24); // capivara-render: rig simplifica aos 14 m no fraco (vila densa = centenas de draw calls)
    const estado = `${perto ? 1 : 0}${detalheCheio ? 1 : 0}${medioCheio ? 1 : 0}${nomeVisivel ? 1 : 0}${longe ? 1 : 0}`;
    if (group.userData.__lodEstado === estado) return;
    group.userData.__lodEstado = estado;
    let pecas = group.userData.__pecasSombra as THREE.Mesh[] | undefined;
    let pequenas = group.userData.__pecasPequenas as { m: THREE.Mesh; visivel: boolean }[] | undefined;
    let medias = group.userData.__pecasMedias as { m: THREE.Mesh; visivel: boolean }[] | undefined;
    let nomes = group.userData.__nomesRig as THREE.Sprite[] | undefined;
    let todas = group.userData.__pecasTodas as { m: THREE.Mesh; visivel: boolean; maior: number }[] | undefined;
    if (!pecas || !pequenas || !medias || !nomes || !todas) {
      pecas = [];
      pequenas = [];
      medias = [];
      nomes = [];
      todas = [];
      group.traverse((o) => {
        if ((o as THREE.Sprite).isSprite) nomes!.push(o as THREE.Sprite);
        const m = o as THREE.Mesh;
        if (!m.isMesh) return;
        const geo = m.geometry as THREE.BufferGeometry;
        if (!geo.boundingBox) geo.computeBoundingBox();
        const bb = geo.boundingBox;
        const maior = bb
          ? Math.max(bb.max.x - bb.min.x, bb.max.y - bb.min.y, bb.max.z - bb.min.z)
          : 1;
        if (m.castShadow && maior > 0.28) pecas!.push(m);
        else if (m.castShadow) m.castShadow = false;
        // Media = peca fina (orelha, rabo, aba de chapeu, manga
        // curta): cabeca/corpo sao gordinhos e NUNCA somem.
        const dims = bb
          ? [bb.max.x - bb.min.x, bb.max.y - bb.min.y, bb.max.z - bb.min.z].sort((a, b) => a - b)
          : [1, 1, 1];
        if (maior <= 0.28) pequenas!.push({ m, visivel: m.visible });
        else if (maior <= 0.55 && dims[0] <= 0.18) medias!.push({ m, visivel: m.visible });
        todas!.push({ m, visivel: m.visible, maior });
      });
      todas.sort((a, b) => b.maior - a.maior);
      group.userData.__pecasSombra = pecas;
      group.userData.__pecasPequenas = pequenas;
      group.userData.__pecasMedias = medias;
      group.userData.__nomesRig = nomes;
      group.userData.__pecasTodas = todas;
    }
    for (const m of pecas) m.castShadow = perto;
    if (longe) {
      for (let i = 0; i < todas.length; i++) {
        todas[i].m.visible = i < 6 ? todas[i].visivel : false;
      }
    } else {
      for (const p of todas) p.m.visible = p.visivel;
      for (const p of pequenas) p.m.visible = detalheCheio ? p.visivel : false;
      for (const p of medias) p.m.visible = medioCheio ? p.visivel : false;
    }
    for (const n of nomes) n.visible = nomeVisivel;
  }

  private updateWorldProps(dt: number, elapsed: number) {
    this.atualizarAnimaisAmbiente(dt);
    // Rotate underwater shipwreck beacons
    for (const sw of this.shipwrecks) {
      if (!sw.info.looted) {
        sw.rig.beaconOrb.rotation.y = elapsed * 2.1;
        sw.rig.beaconOrb.position.y = 6.2 + Math.sin(elapsed * 2.4) * 0.25;
      }
    }

    // Rotate & collect Biome Trophies
    for (const tr of BIOME_TROPHIES) {
      const rig = this.trophyMeshes.get(tr.id);
      if (!rig || this.collectedTrophies.has(tr.id)) continue;
      rig.cupGroup.rotation.y = elapsed * 1.8;
      rig.cupGroup.position.y = 1.25 + Math.sin(elapsed * 2.8) * 0.14;

      const dist = Math.hypot(
        this.pos.x - rig.group.position.x,
        this.pos.y - rig.group.position.y,
        this.pos.z - rig.group.position.z,
      );
      if (dist < 2.6) {
        this.collectedTrophies.add(tr.id);
        rig.group.visible = false;
        soundEngine.playTrophy();
        this.callbacks.onTrophyCollected(tr.id, tr.name);
        this.pushHudSnapshot(true);
      }
    }

    // Waving Brazil Flag (geometria de 3 em 3 frames: o ondular
    // continua igual e sobra CPU em qualquer celular)
    if (this.frameContador % 3 === 0 && this.flagModel) {
      const flagPos = this.flagModel.flag.geometry.attributes.position;
      for (let i = 0; i < flagPos.count; i++) {
        const fx = flagPos.getX(i);
        const pin = (fx + 1.2) / 2.4;
        flagPos.setZ(i, Math.sin(elapsed * 4.5 - fx * 2.2) * 0.18 * pin);
      }
      flagPos.needsUpdate = true;
    }

    // Circling Toucans (longe, atualiza de 4 em 4 frames com o tempo
    // acumulado — o voo continua no mesmo ritmo)
    for (const b of this.toucans) {
      const distTucano = Math.hypot(this.pos.x - b.cx, this.pos.z - b.cz);
      if (distTucano > this.distCullingEfetiva() && this.frameContador % 4 !== 0) continue;
      const dtTucano = distTucano > this.distCullingEfetiva() ? dt * 4 : dt;
      b.angle += b.speed * dtTucano;
      const nx = b.cx + Math.cos(b.angle) * b.radius;
      const nz = b.cz + Math.sin(b.angle) * b.radius;
      b.rig.group.position.set(nx, b.y + Math.sin(elapsed * 2 + b.angle) * 0.8, nz);
      b.rig.group.rotation.y = -b.angle + (b.speed > 0 ? 0 : Math.PI);
      const flap = Math.sin(elapsed * 12 + b.angle) * 0.55;
      b.rig.leftWing.rotation.z = flap;
      b.rig.rightWing.rotation.z = -flap;
    }

    // Campinho Soccer Ball physics (fixed on the ground, bounces off walls & goalposts)
    const stepDt = Math.min(dt, 0.05);
    // Bola longe do jogador e parada: sem física (ela varria a coluna
    // do chão todo frame mesmo com o jogador do outro lado do mapa).
    const bolaLongeParada =
      Math.hypot(this.pos.x - this.ballPos.x, this.pos.z - this.ballPos.z) > this.distCullingEfetiva() &&
      Math.hypot(this.ballVel.x, this.ballVel.z) < 0.05;
    if (!bolaLongeParada && this.soccerBall) {
    this.ballKickCooldown = Math.max(0, this.ballKickCooldown - stepDt);
    const distBall = Math.hypot(this.pos.x - this.ballPos.x, this.pos.z - this.ballPos.z);
    if (this.ballKickCooldown <= 0 && distBall < 1.15 && Math.abs(this.pos.y + 0.36 - this.ballPos.y) < 1.45) {
      const kx = this.ballPos.x - this.pos.x;
      const kz = this.ballPos.z - this.pos.z;
      const len = Math.max(0.1, Math.hypot(kx, kz));
      this.ballVel.x = (kx / len) * 9.5 + this.vel.x * 0.75;
      this.ballVel.z = (kz / len) * 9.5 + this.vel.z * 0.75;
      this.ballVel.y = 0;
      this.ballKickCooldown = 0.22;
      soundEngine.playKick();
    }

    const curBallFloorY = this.getWalkableGroundY(this.ballPos.x, this.ballPos.z, this.ballPos.y - 0.36);
    const nextBallX = this.ballPos.x + this.ballVel.x * stepDt;
    if (this.canBallOccupy(nextBallX, this.ballPos.z, curBallFloorY)) {
      this.ballPos.x = nextBallX;
    } else {
      this.ballVel.x = -this.ballVel.x * 0.72;
    }

    const nextBallZ = this.ballPos.z + this.ballVel.z * stepDt;
    if (this.canBallOccupy(this.ballPos.x, nextBallZ, curBallFloorY)) {
      this.ballPos.z = nextBallZ;
    } else {
      this.ballVel.z = -this.ballVel.z * 0.72;
    }

    const groundBallY = this.getWalkableGroundY(this.ballPos.x, this.ballPos.z, curBallFloorY) + 0.36;
    if (this.ballPos.y > groundBallY + 0.02) {
      this.ballVel.y -= 24 * stepDt;
      this.ballPos.y += this.ballVel.y * stepDt;
      if (this.ballPos.y <= groundBallY) {
        this.ballPos.y = groundBallY;
        this.ballVel.y = 0;
      }
    } else {
      this.ballPos.y = groundBallY;
      this.ballVel.y = 0;
    }
    this.ballVel.x *= Math.exp(-2.4 * stepDt);
    this.ballVel.z *= Math.exp(-2.4 * stepDt);

    this.soccerBall.position.copy(this.ballPos);
    this.soccerBall.rotation.x += this.ballVel.z * stepDt * 2.2;
    this.soccerBall.rotation.z -= this.ballVel.x * stepDt * 2.2;
    }

    // 3D Brazilian NPCs AI (grounded with obstacle collision & 80m distance culling)
    for (const npc of this.npcs) {
      const distPlayer = Math.hypot(this.pos.x - npc.x, this.pos.z - npc.z);
      if (distPlayer > this.distCullingEfetiva() || this.dimension !== 'overworld') {
        npc.rig.group.visible = false;
        this.congelarRig(npc.rig.group, true);
        continue;
      }
      npc.rig.group.visible = true;
      this.congelarRig(npc.rig.group, false);
      this.sombraRigPorDistancia(npc.rig.group, distPlayer);
      let walking = false;

      if (distPlayer < 4.5 && !this.activeVehicleId && !this.modoEspectador) {
        npc.yaw = Math.atan2(this.pos.x - npc.x, this.pos.z - npc.z);
      } else if (
        npc.profile.id === 'npc-pelezinho' &&
        Math.hypot(this.ballPos.x - npc.profile.homeX, this.ballPos.z - npc.profile.homeZ) < 10
      ) {
        const bx = this.ballPos.x - npc.x;
        const bz = this.ballPos.z - npc.z;
        const db = Math.hypot(bx, bz);
        if (db < 1.25 && this.ballKickCooldown <= 0) {
          const targetGoalX = this.ballPos.x > -12 ? -18 : -6;
          const gx = targetGoalX - this.ballPos.x;
          const gz = -10 + (Math.random() - 0.5) * 2.2 - this.ballPos.z;
          const glen = Math.max(0.2, Math.hypot(gx, gz));
          this.ballVel.x = (gx / glen) * 8.5;
          this.ballVel.z = (gz / glen) * 8.5;
          this.ballVel.y = 0;
          this.ballKickCooldown = 0.45;
          soundEngine.playKick();
        } else if (db >= 1.1) {
          npc.yaw = Math.atan2(bx, bz);
          const nx = npc.x + (bx / db) * 2.8 * stepDt;
          const nz = npc.z + (bz / db) * 2.8 * stepDt;
          const stepY = this.tryEntityStepY(nx, nz, npc.y, npc.homeY, 0.34, { atualX: npc.x, atualZ: npc.z });
          if (stepY !== null) {
            npc.x = nx;
            npc.z = nz;
            npc.y = stepY;
            walking = true;
          } else {
            const slideX = this.tryEntityStepY(nx, npc.z, npc.y, npc.homeY, 0.34, { atualX: npc.x, atualZ: npc.z });
            const slideZ = slideX === null ? this.tryEntityStepY(npc.x, nz, npc.y, npc.homeY, 0.34, { atualX: npc.x, atualZ: npc.z }) : null;
            if (slideX !== null) {
              npc.x = nx;
              npc.y = slideX;
              walking = true;
            } else if (slideZ !== null) {
              npc.z = nz;
              npc.y = slideZ;
              walking = true;
            }
          }
        }
      } else if (npc.waitTimer > 0) {
        npc.waitTimer -= dt;
      } else {
        const dx = npc.targetX - npc.x;
        const dz = npc.targetZ - npc.z;
        const d = Math.hypot(dx, dz);
        if (d < 0.45) {
          const a = Math.random() * Math.PI * 2;
          const r = 1.2 + Math.random() * npc.profile.patrolRadius;
          npc.targetX = npc.profile.homeX + Math.cos(a) * r;
          npc.targetZ = npc.profile.homeZ + Math.sin(a) * r;
          npc.waitTimer = 2.8 + Math.random() * 4.2;
        } else {
          npc.yaw = Math.atan2(dx, dz);
          const nx = npc.x + (dx / d) * 2.0 * stepDt;
          const nz = npc.z + (dz / d) * 2.0 * stepDt;
          const stepY = this.tryEntityStepY(nx, nz, npc.y, npc.homeY, 0.34, { atualX: npc.x, atualZ: npc.z });
          if (stepY !== null) {
            npc.x = nx;
            npc.z = nz;
            npc.y = stepY;
            walking = true;
          } else {
            const a = Math.random() * Math.PI * 2;
            const r = 1.2 + Math.random() * npc.profile.patrolRadius;
            npc.targetX = npc.profile.homeX + Math.cos(a) * r;
            npc.targetZ = npc.profile.homeZ + Math.sin(a) * r;
            npc.waitTimer = 0.6 + Math.random() * 1.4;
          }
        }
      }

      if (walking) npc.y = this.getWalkableGroundYStrict(npc.x, npc.z, npc.y) ?? npc.y;
      npc.rig.group.position.set(npc.x, npc.y, npc.z);
      npc.rig.group.rotation.y = npc.yaw;
      // NPC longe anima 1 em cada 3 frames (nem da pra ver o passo).
      if (distPlayer <= 24 || this.frameContador % 3 === 0) {
        npc.rig.animate(elapsed, walking, false, false, false);
      }
    }

    // 3D Capybaras gentle grounded wander (with 80m culling)
    for (let i = 0; i < this.capybaras.length; i++) {
      const cap = this.capybaras[i];
      if (Math.hypot(this.pos.x - cap.x, this.pos.z - cap.z) > this.distCullingEfetiva() || this.dimension !== 'overworld') {
        cap.rig.group.visible = false;
        this.congelarRig(cap.rig.group, true);
        continue;
      }
      this.congelarRig(cap.rig.group, false);
      if (cap.mortoTimer > 0) {
        cap.mortoTimer -= stepDt;
        cap.rig.group.visible = false;
        if (cap.mortoTimer <= 0) { cap.x = cap.homeX; cap.z = cap.homeZ; cap.y = cap.homeY; }
        continue;
      }
      cap.rig.group.visible = true;
      this.sombraRigPorDistancia(cap.rig.group, Math.hypot(this.pos.x - cap.x, this.pos.z - cap.z));
      // Longe do jogador, atualiza 1 em cada 3 frames (escalonado).
      if (Math.hypot(this.pos.x - cap.x, this.pos.z - cap.z) > 24 && (this.frameContador + i) % 4 !== 0) continue;
      // Comportamento: grupo junto; assustou (jogador perto ou onça
      // caçando), corre pra água da casa e boia até acalmar.
      cap.susto = Math.max(0, cap.susto - stepDt);
      const oncaPerto = this.animals.some((a) => a.kind === 'onca' && !a.morto && Math.hypot(a.x - cap.x, a.z - cap.z) < 13);
      if (Math.hypot(this.pos.x - cap.x, this.pos.z - cap.z) < 2.2 || oncaPerto) cap.susto = 3; // pacifica: so foge encostando ou de onca
      let nx: number; let nz: number;
      if (cap.susto > 0) {
        const dl = Math.max(0.1, Math.hypot(cap.homeX - cap.x, cap.homeZ - cap.z));
        nx = cap.x + ((cap.homeX - cap.x) / dl) * 3.1 * stepDt;
        nz = cap.z + ((cap.homeZ - cap.z) / dl) * 3.1 * stepDt;
        if (dl < 0.6) { nx = cap.x; nz = cap.z; }
      } else {
        // Coesão do grupo: puxa pro centro das capivaras vizinhas.
        let cx = 0; let cz = 0; let cn = 0;
        for (const outra of this.capybaras) {
          if (outra !== cap && outra.mortoTimer <= 0 && Math.hypot(outra.x - cap.x, outra.z - cap.z) < 22) { cx += outra.x; cz += outra.z; cn += 1; }
        }
        const nextAngle = cap.angle + stepDt * 0.42 * cap.dir;
        nx = cap.homeX + Math.cos(nextAngle) * 2.6;
        nz = cap.homeZ + Math.sin(nextAngle * 0.85) * 2.2;
        if (cn > 0) { nx = nx * 0.6 + (cx / cn) * 0.4; nz = nz * 0.6 + (cz / cn) * 0.4; }
        cap.angle = nextAngle;
      }
      const stepY = this.tryEntityStepY(nx, nz, cap.y, cap.homeY, 0.32, { atualX: cap.x, atualZ: cap.z, modoAgua: 'boiar' });
      if (stepY !== null) {
        if (Math.hypot(nx - cap.x, nz - cap.z) > 0.001) cap.yaw = Math.atan2(nx - cap.x, nz - cap.z);
        cap.x = nx;
        cap.z = nz;
        cap.y = stepY;
      } else {
        cap.dir *= -1;
      }
      cap.rig.group.position.set(cap.x, cap.y, cap.z);
      cap.rig.group.rotation.y = cap.yaw;
      const swing = Math.sin(elapsed * 5.2 + i) * 0.32;
      cap.rig.legs[0].rotation.x = swing;
      cap.rig.legs[3].rotation.x = swing;
      cap.rig.legs[1].rotation.x = -swing;
      cap.rig.legs[2].rotation.x = -swing;
    }

    // Jacarés do Pântano — wander mais lento que as capivaras (com 82m culling)
    for (let i = 0; i < this.jacares.length; i++) {
      const jac = this.jacares[i];
      if (Math.hypot(this.pos.x - jac.x, this.pos.z - jac.z) > this.distCullingEfetiva() || this.dimension !== 'overworld') {
        jac.rig.group.visible = false;
        this.congelarRig(jac.rig.group, true);
        continue;
      }
      this.congelarRig(jac.rig.group, false);
      jac.rig.group.visible = true;
      this.sombraRigPorDistancia(jac.rig.group, Math.hypot(this.pos.x - jac.x, this.pos.z - jac.z));
      if (Math.hypot(this.pos.x - jac.x, this.pos.z - jac.z) > 24 && (this.frameContador + i) % 4 !== 0) continue;
      // Comportamento: fica paradão tomando sol na margem; chegou
      // perto demais, dá o bote e morde. Longe, quase não se mexe.
      jac.ataqueCd = Math.max(0, jac.ataqueCd - stepDt);
      const distJac = Math.hypot(this.pos.x - jac.x, this.pos.z - jac.z);
      let nx: number; let nz: number;
      if (distJac < 4.2 && !this.creativeMode && !this.modoEspectador) {
        const dl = Math.max(0.1, distJac);
        nx = jac.x + ((this.pos.x - jac.x) / dl) * 3.4 * stepDt;
        nz = jac.z + ((this.pos.z - jac.z) / dl) * 3.4 * stepDt;
        if (distJac < 1.7 && jac.ataqueCd <= 0) {
          jac.ataqueCd = 1.4;
          this.applyPlayerDamage(3, 'O jacaré te mordeu na margem!');
          this.callbacks.onPlayerStatusMsg?.('🐊 O jacaré deu o bote! Sai da margem dele!');
        }
      } else if (Math.sin(elapsed * 0.11 + i * 2.3) > 0.25) {
        const nextAngle = jac.angle + stepDt * 0.1 * jac.dir;
        jac.angle = nextAngle;
        nx = jac.homeX + Math.cos(nextAngle) * 3.2;
        nz = jac.homeZ + Math.sin(nextAngle * 0.85) * 2.6;
      } else {
        nx = jac.x; nz = jac.z; // paradão no sol
      }
      const stepY = this.tryEntityStepY(nx, nz, jac.y, jac.homeY, 0.32, { atualX: jac.x, atualZ: jac.z, modoAgua: 'boiar' });
      if (stepY !== null) {
        if (Math.hypot(nx - jac.x, nz - jac.z) > 0.001) jac.yaw = Math.atan2(nx - jac.x, nz - jac.z);
        jac.x = nx;
        jac.z = nz;
        jac.y = stepY;
      } else {
        jac.dir *= -1;
      }
      jac.rig.group.position.set(jac.x, jac.y, jac.z);
      jac.rig.group.rotation.y = jac.yaw;
      const swing = Math.sin(elapsed * 5.2 + i) * 0.32;
      jac.rig.legs[0].rotation.x = swing;
      jac.rig.legs[3].rotation.x = swing;
      jac.rig.legs[1].rotation.x = -swing;
      jac.rig.legs[2].rotation.x = -swing;
    }

    this.atualizarProjeteisLama(stepDt);

    // Animais do mundo e da farm — passeio manso (com 82m culling),
    // fuga quando apanha, segue a comida na mão, não atravessa cerca
    // nem portão, galinha/pato bota ovo e abatido renasce em ~1 min.
    for (let i = 0; i < this.animals.length; i++) {
      const an = this.animals[i];
      if (an.morto) {
        an.rig.group.visible = false;
        an.respawnTimer -= stepDt;
        if (an.respawnTimer <= 0) this.renascerAnimal(an);
        continue;
      }
      const distJogador = Math.hypot(this.pos.x - an.x, this.pos.z - an.z);
      if (distJogador > this.distCullingEfetiva() || this.dimension !== 'overworld' || this.pos.y < an.y - 24) {
        an.rig.group.visible = false;
        this.congelarRig(an.rig.group, true);
        continue;
      }
      an.rig.group.visible = true;
      this.congelarRig(an.rig.group, false);
      this.sombraRigPorDistancia(an.rig.group, distJogador);
      // Longe (>38 m): IA/colisão 1 em cada 3 frames, escalonado por animal.
      // Perto (vila/farm) continua todo frame, igual a antes.
      if (distJogador > 24 && (this.frameContador + i) % 4 !== 0) continue;
      const behavior = ANIMAL_BEHAVIOR[an.kind];

      // Galinha e pato botam ovo de vez em quando.
      if (an.kind === 'galinha' || an.kind === 'pato') {
        an.eggTimer -= stepDt;
        if (an.eggTimer <= 0) {
          an.eggTimer = 60 + Math.random() * 90;
          if (distJogador < 45) {
            this.spawnDroppedItem(ITEM_IDS.OVO, 1, an.x, an.y + 0.5, an.z, 0, 1.2, 0, true);
          }
        }
      }

      // Montaria com o jogador em cima: posição/rumo vêm do jogador
      // (updateFootPlayer), aqui só anima as pernas.
      if (this.montadoEm === an && this.montariaControlada) {
        an.rig.group.position.set(an.x, an.y, an.z);
        an.rig.group.rotation.y = an.yaw;
        const galope = Math.hypot(this.vel.x, this.vel.z);
        const swingM = Math.sin(elapsed * (4 + galope * 1.1) + i) * Math.min(0.55, galope * 0.09);
        for (let li = 0; li < an.rig.legs.length; li++) {
          an.rig.legs[li].rotation.x = li % 2 === 0 ? swingM : -swingM;
        }
        continue;
      }
      // Para onde o animal quer ir neste instante.
      let alvoX: number | null = null;
      let alvoZ: number | null = null;
      let velocidade = behavior.speed;
      const ehPetDomado = an.domado && (an.kind === 'cachorro' || an.kind === 'gato');
      if (ehPetDomado && an.sentado) {
        // Sentado esperando o dono: não passeia nem segue.
        alvoX = null; alvoZ = null;
      } else if (ehPetDomado) {
        // Pet domado: morde quem bateu no dono; senão segue o dono.
        an.ataqueCd -= stepDt;
        const agressor = performance.now() < this.ultimoAgressorAte
          ? this.mobs.find((m) => m.id === this.ultimoAgressorId && m.kind !== 'boss' && m.kind !== 'finalboss' && m.kind !== 'goldboss')
          : undefined;
        const distAgressor = agressor ? Math.hypot(agressor.x - an.x, agressor.z - an.z) : 999;
        if (agressor && distAgressor < 16) {
          alvoX = agressor.x; alvoZ = agressor.z;
          velocidade = 5.2;
          if (distAgressor < 1.15 && an.ataqueCd <= 0) {
            an.ataqueCd = 0.9;
            agressor.hp -= an.kind === 'cachorro' ? 4 : 2;
            agressor.hitFlashUntil = performance.now() + 200;
            const kl = Math.max(0.1, distAgressor);
            agressor.vx = ((agressor.x - an.x) / kl) * 3.2;
            agressor.vz = ((agressor.z - an.z) / kl) * 3.2;
            soundEngine.playHitMob();
            if (agressor.hp <= 0) {
              this.scene.remove(agressor.rig.group); descartarGrupo(agressor.rig.group);
              this.mobs = this.mobs.filter((m) => m.id !== agressor.id);
              this.spawnDroppedItem(
                agressor.kind === 'skeleton' ? ITEM_IDS.BONE : agressor.kind === 'spider' ? ITEM_IDS.STRING : ITEM_IDS.RAW_MEAT,
                1, agressor.x, agressor.y + 0.8, agressor.z, 0, 3.2, 0, true,
              );
              this.ultimoAgressorId = null;
              this.callbacks.onPlayerStatusMsg?.(`Teu ${ANIMAL_NAMES[an.kind].toLowerCase()} derrubou o mob que te bateu! 🐾`);
            }
          }
        } else if (distJogador > 26) {
          // Longe demais: aparece pertinho do dono (igual Minecraft).
          const gy = this.findSpawnGroundY(this.pos.x + 1.5, this.pos.z + 1.5);
          an.x = this.pos.x + 1.5; an.z = this.pos.z + 1.5; an.y = gy;
          an.homeX = an.x; an.homeZ = an.z; an.homeY = gy;
        } else if (distJogador > 2.3) {
          alvoX = this.pos.x; alvoZ = this.pos.z;
          velocidade = distJogador > 9 ? 6.2 : 4.3;
        }
      } else if (!an.domado && ['onca','arara','tucano','veado','loboGuara','tamandua','anta','macaco','leao','elefante','girafa','zebra','hipopotamo','crocodilo','urso','lobo','raposa','galinha','cavalo','ursoPolar','pinguim','foca','morsa','raposaArtico','corujaNeve','rena','jacarePantanal','guardaChuvaBrejo'].includes(an.kind)) {
        // ===== Comportamento de verdade (animais-vivos) =====
        const hora = this.getTimeOfDay();
        const ehDia = hora > 0.3 && hora < 0.78;
        const infoMao = getItemInfo(this.heldBlock);
        const jogadorArmado = infoMao?.kind === 'sword' || infoMao?.kind === 'axe';
        an.estadoTimer -= stepDt;
        an.alturaExtra = Math.max(0, an.alturaExtra - stepDt * 2.2);
        const ficar = () => { alvoX = an.x; alvoZ = an.z; velocidade = 0.01; };
        const fugirDe = (fx: number, fz: number, vel: number) => {
          const dl = Math.max(0.1, Math.hypot(an.x - fx, an.z - fz));
          alvoX = an.x + ((an.x - fx) / dl) * 6;
          alvoZ = an.z + ((an.z - fz) / dl) * 6;
          velocidade = vel;
        };
        // Mordida de predador: armadura e escudo reduzem (receberDanoPvP),
        // nunca mata em 1 golpe, com empurrão e aviso na tela.
        const morderJogador = (dano: number, nome: string, emoji: string) => {
          an.ataqueCd -= stepDt;
          if (distJogador < 1.8 && an.ataqueCd <= 0 && !this.creativeMode && !this.modoEspectador) {
            an.ataqueCd = 1.15;
            an.alturaExtra = 0.45; // pula na mordida
            const dl = Math.max(0.1, distJogador);
            this.receberDanoPvP(dano, ((this.pos.x - an.x) / dl) * 4.2, ((this.pos.z - an.z) / dl) * 4.2, 2.2, nome, an.x, an.z);
            this.callbacks.onPlayerStatusMsg?.(`${emoji} ${nome} te atacou! Corre ou luta!`);
          }
        };
        const presaPerto = (kinds: string[]) => {
          let melhor: (typeof this.animals)[number] | null = null; let md = 999;
          for (const outro of this.animals) {
            if (outro.morto || !kinds.includes(outro.kind)) continue;
            const d = Math.hypot(outro.x - an.x, outro.z - an.z);
            if (d < md) { md = d; melhor = outro; }
          }
          return { presa: melhor, dist: md };
        };
        if (an.kind === 'onca') {
          // Caça capivara/veado E o jogador (pedido do Gilberto):
          // espreita agachada e lenta, perto dispara, pula e morde.
          // Não foge só porque o jogador está armado; só recua com
          // HP muito baixo.
          let presaX = 0; let presaZ = 0; let presaDist = 999; let presaCap: (typeof this.capybaras)[number] | null = null; let presaVeado: (typeof this.animals)[number] | null = null;
          for (const cap of this.capybaras) {
            if (cap.mortoTimer > 0) continue;
            const d = Math.hypot(cap.x - an.x, cap.z - an.z);
            if (d < presaDist) { presaDist = d; presaX = cap.x; presaZ = cap.z; presaCap = cap; presaVeado = null; }
          }
          for (const outro of this.animals) {
            if (outro.kind !== 'veado' || outro.morto) continue;
            const d = Math.hypot(outro.x - an.x, outro.z - an.z);
            if (d < presaDist) { presaDist = d; presaX = outro.x; presaZ = outro.z; presaVeado = outro; presaCap = null; }
          }
          void jogadorArmado;
          if (an.hp <= 4 && distJogador < 12) {
            an.estado = 'fugindo'; fugirDe(this.pos.x, this.pos.z, 5.6);
          } else if (distJogador < 17 && !this.creativeMode && !this.modoEspectador && this.dimension === 'overworld') {
            // Espreita o jogador agachada; a menos de 7, dispara.
            alvoX = this.pos.x; alvoZ = this.pos.z;
            if (distJogador > 7) { an.estado = 'espreitando'; velocidade = 1.35; }
            else { an.estado = 'atacando'; velocidade = 5.9; }
            morderJogador(4, 'A onça', '🐆');
          } else if (presaDist < 30) {
            alvoX = presaX; alvoZ = presaZ;
            if (presaDist > 7) { an.estado = 'espreitando'; velocidade = 1.15; }
            else { an.estado = 'cacando'; velocidade = 5.6; }
            if (presaDist < 1.3) {
              if (presaCap) { presaCap.mortoTimer = 70; presaCap.rig.group.visible = false; }
              if (presaVeado) { presaVeado.hp -= 7; presaVeado.fleeTimer = 3; presaVeado.fleeX = presaVeado.x - an.x; presaVeado.fleeZ = presaVeado.z - an.z; if (presaVeado.hp <= 0) this.atacarAnimal(presaVeado, 99); }
              an.estado = 'comeu'; an.estadoTimer = 8;
            }
          } else if (an.estado === 'comeu' && an.estadoTimer > 0) { ficar(); }
          else { an.estado = 'passeio'; }
        } else if (an.kind === 'arara' || an.kind === 'tucano' || an.kind === 'corujaNeve') {
          // Voa entre árvores: pousa, voa em círculo alto, foge voando.
          if (distJogador < 6) {
            an.estado = 'voando'; an.estadoTimer = Math.max(an.estadoTimer, 4);
            fugirDe(this.pos.x, this.pos.z, 6.4); an.alturaExtra = 4.5;
          } else if (an.estadoTimer <= 0) {
            an.estado = an.estado === 'voando' ? 'pousado' : 'voando';
            an.estadoTimer = an.estado === 'voando' ? 6 + Math.random() * 5 : 5 + Math.random() * 6;
          }
          if (an.estado === 'voando') {
            an.alturaExtra = 3.6 + Math.sin(elapsed * 1.3 + i) * 0.7;
            const a = elapsed * 0.35 + i * 1.7;
            alvoX = an.homeX + Math.cos(a) * behavior.radius;
            alvoZ = an.homeZ + Math.sin(a) * behavior.radius;
            velocidade = 5.2;
          } else { an.alturaExtra = 2.3; ficar(); }
        } else if (an.kind === 'ursoPolar') {
          // Urso-polar caca foca/pinguim no gelo e e perigoso de
          // perto (morde sem matar em 1 golpe, igual a onca).
          const { presa, dist: presaDist } = presaPerto(['foca', 'pinguim', 'morsa']);
          if (an.hp <= 6 && distJogador < 12) { an.estado = 'fugindo'; fugirDe(this.pos.x, this.pos.z, 5.2); }
          else if (distJogador < 6 && !this.creativeMode && !this.modoEspectador) {
            an.estado = 'atacando'; alvoX = this.pos.x; alvoZ = this.pos.z; velocidade = 4.6;
            morderJogador(5, 'O urso-polar', '🐻‍❄️');
          } else if (presa && presaDist < 26) {
            alvoX = presa.x; alvoZ = presa.z;
            if (presaDist > 6) { an.estado = 'espreitando'; velocidade = 1.5; }
            else { an.estado = 'cacando'; velocidade = 5.0; }
            if (presaDist < 1.4) {
              presa.hp -= 8; presa.fleeTimer = 3;
              presa.fleeX = presa.x - an.x; presa.fleeZ = presa.z - an.z;
              if (presa.hp <= 0) this.atacarAnimal(presa, 99);
              an.estado = 'comeu'; an.estadoTimer = 8;
            }
          } else if (an.estado === 'comeu' && an.estadoTimer > 0) { ficar(); }
          else an.estado = 'passeio';
        } else if (an.kind === 'pinguim' || an.kind === 'foca' || an.kind === 'morsa') {
          // Bichos do gelo: fogem do urso-polar e do jogador colado.
          const urso = this.animals.find((a) => a.kind === 'ursoPolar' && !a.morto && Math.hypot(a.x - an.x, a.z - an.z) < 14);
          if (urso) { an.estado = 'fugindo'; fugirDe(urso.x, urso.z, an.kind === 'pinguim' ? 4.4 : 3.4); }
          else if (distJogador < 4) { an.estado = 'fugindo'; fugirDe(this.pos.x, this.pos.z, 3.2); }
          else an.estado = 'passeio';
        } else if (an.kind === 'rena') {
          const urso = this.animals.find((a) => a.kind === 'ursoPolar' && !a.morto && Math.hypot(a.x - an.x, a.z - an.z) < 16);
          if (urso) { an.estado = 'fugindo'; fugirDe(urso.x, urso.z, 6.0); an.alturaExtra = Math.abs(Math.sin(elapsed * 7 + i)) * 0.35; }
          else if (distJogador < 8) { an.estado = 'fugindo'; fugirDe(this.pos.x, this.pos.z, 5.4); }
          else if (Math.sin(elapsed * 0.13 + i * 3.1) > 0.55) { an.estado = 'pastando'; ficar(); }
          else an.estado = 'passeio';
        } else if (an.kind === 'macaco') {
          // Pula de galho em galho: saltos com altura, foge pra cima.
          const onca = this.animals.some((a) => a.kind === 'onca' && !a.morto && Math.hypot(a.x - an.x, a.z - an.z) < 11);
          if (distJogador < 5 || onca) { fugirDe(this.pos.x, this.pos.z, 4.6); an.alturaExtra = 1.6; }
          else {
            an.alturaExtra = Math.abs(Math.sin(elapsed * 3.4 + i * 2)) * 0.85;
            const a = elapsed * 0.22 + i * 2.1;
            alvoX = an.homeX + Math.cos(a) * behavior.radius;
            alvoZ = an.homeZ + Math.sin(a) * behavior.radius;
            velocidade = 2.6;
          }
        } else if (an.kind === 'veado') {
          const onca = this.animals.find((a) => (a.kind === 'onca' || a.kind === 'leao') && !a.morto && Math.hypot(a.x - an.x, a.z - an.z) < 16);
          if (onca) { an.estado = 'fugindo'; fugirDe(onca.x, onca.z, 6.0); an.alturaExtra = Math.abs(Math.sin(elapsed * 7 + i)) * 0.35; }
          else if (distJogador < 8) { an.estado = 'fugindo'; fugirDe(this.pos.x, this.pos.z, 5.4); }
          else if (Math.sin(elapsed * 0.13 + i * 3.1) > 0.55) { an.estado = 'pastando'; ficar(); }
          else an.estado = 'passeio';
        } else if (an.kind === 'loboGuara' || an.kind === 'tamandua' || an.kind === 'anta') {
          // Rotina: lobo e tamanduá são da noite/entardecer (dormem de
          // dia), anta descansa no sol forte e vai pra água.
          const dormindo = an.kind === 'anta' ? (hora > 0.5 && hora < 0.68) : ehDia;
          if (dormindo && distJogador > 7) { an.estado = 'dormindo'; ficar(); }
          else if (distJogador < 6) { an.estado = 'fugindo'; fugirDe(this.pos.x, this.pos.z, an.kind === 'loboGuara' ? 5.2 : 3.4); }
          else if (an.kind === 'tamandua' && Math.sin(elapsed * 0.17 + i * 2.7) > 0.35) {
            an.estado = 'farejando'; ficar(); // para e fareja formigueiro
          } else if (an.kind === 'anta') {
            an.estado = 'agua'; alvoX = an.homeX; alvoZ = an.homeZ; velocidade = 1.1;
            if (Math.hypot(an.homeX - an.x, an.homeZ - an.z) < 1.2) ficar();
          } else if (an.kind === 'loboGuara') {
            an.estado = 'trotando';
            const a = elapsed * 0.16 + i * 2.4;
            alvoX = an.homeX + Math.cos(a) * behavior.radius;
            alvoZ = an.homeZ + Math.sin(a) * behavior.radius;
            velocidade = 2.9;
          } else an.estado = 'passeio';
        }
        else if (an.kind === 'leao' || an.kind === 'lobo') {
          // Leão caça em grupo (zebra/veado) e ruge; lobo caça em
          // matilha (ovelha/galinha/veado). Os dois atacam o jogador
          // que chega perto — leão de mais longe, lobo bem de perto.
          const ehLeao = an.kind === 'leao';
          const { presa, dist: pd } = presaPerto(ehLeao ? ['zebra', 'veado'] : ['ovelha', 'galinha', 'veado']);
          const alcanceJogador = ehLeao ? 15 : 8;
          if (an.hp <= 5 && distJogador < 10) { an.estado = 'fugindo'; fugirDe(this.pos.x, this.pos.z, 5.4); }
          else if (distJogador < alcanceJogador && !this.creativeMode && !this.modoEspectador) {
            alvoX = this.pos.x; alvoZ = this.pos.z;
            if (distJogador > 7) {
              an.estado = 'espreitando'; velocidade = 1.5;
              if (ehLeao && an.estadoTimer <= 0) {
                an.estadoTimer = 14;
                this.callbacks.onPlayerStatusMsg?.('🦁 O leão rugiu! Ele tá te espreitando...');
              }
            } else { an.estado = 'atacando'; velocidade = 5.7; }
            morderJogador(ehLeao ? 5 : 3, ehLeao ? 'O leão' : 'O lobo', ehLeao ? '🦁' : '🐺');
          } else if (presa && pd < 32) {
            alvoX = presa.x; alvoZ = presa.z;
            if (pd > 8) { an.estado = 'espreitando'; velocidade = 1.4; }
            else { an.estado = 'cacando'; velocidade = 5.8; }
            if (pd < 1.4) {
              presa.hp -= ehLeao ? 8 : 5; presa.fleeTimer = 3;
              presa.fleeX = presa.x - an.x; presa.fleeZ = presa.z - an.z;
              if (presa.hp <= 0) this.atacarAnimal(presa, 99);
              an.estado = 'comeu'; an.estadoTimer = 9;
            }
          } else if (an.estado === 'comeu' && an.estadoTimer > 0) ficar();
          else if (!ehDia && ehLeao) { an.estado = 'dormindo'; ficar(); }
          else an.estado = 'passeio';
        } else if (an.kind === 'urso') {
          // Urso fareja, dorme de dia longe, e ataca quem chega perto.
          if (ehDia && distJogador > 9) { an.estado = 'dormindo'; ficar(); }
          else if (distJogador < 7 && !this.creativeMode && !this.modoEspectador) {
            an.estado = 'atacando'; alvoX = this.pos.x; alvoZ = this.pos.z; velocidade = 4.6;
            morderJogador(5, 'O urso', '🐻');
          } else if (Math.sin(elapsed * 0.15 + i * 2.2) > 0.4) { an.estado = 'farejando'; ficar(); }
          else an.estado = 'passeio';
        } else if (an.kind === 'guardaChuvaBrejo') {
          // Guarda-Chuva do Brejo: paradão disfarçado de árvore perto
          // de ponte/baú; jogador chegou perto, ele acorda e cospe
          // lama elétrica (projétil que NÃO explode: dano + lentidão
          // leve). Dropa Lama Condutora.
          an.ataqueCd -= stepDt;
          alvoX = this.pos.x; alvoZ = this.pos.z; velocidade = 0.001; // só vira a cara
          if (distJogador < 13 && distJogador > 1.6 && !this.creativeMode && !this.modoEspectador && this.dimension === 'overworld') {
            an.estado = 'atacando';
            if (an.ataqueCd <= 0) {
              an.ataqueCd = 2.4;
              an.alturaExtra = 0.22; // a copa balança ao cuspir
              const ox = an.x; const oy = an.y + 3.15; const oz = an.z;
              const tx = this.pos.x; const ty = this.pos.y + 1.1; const tz = this.pos.z;
              const dl = Math.max(0.5, Math.hypot(tx - ox, ty - oy, tz - oz));
              const vel = 11.5;
              const mesh = new THREE.Mesh(
                new THREE.BoxGeometry(0.34, 0.34, 0.34),
                new THREE.MeshBasicMaterial({ color: '#6b4423' }),
              );
              mesh.position.set(ox, oy, oz);
              this.scene.add(mesh);
              this.projeteisLama.push({
                mesh, x: ox, y: oy, z: oz,
                vx: ((tx - ox) / dl) * vel,
                vy: ((ty - oy) / dl) * vel + dl * 0.32,
                vz: ((tz - oz) / dl) * vel,
                life: 0,
              });
              this.callbacks.onPlayerStatusMsg?.('🌳⚡ O Guarda-Chuva do Brejo acordou e cuspiu lama elétrica!');
            }
          } else {
            an.estado = 'disfarcado';
          }
        } else if (an.kind === 'crocodilo' || an.kind === 'jacarePantanal' || an.kind === 'hipopotamo') {
          // Crocodilo/jacare-do-pantanal paradão na margem dá o bote;
          // hipopótamo mora na água, boia e morde quem encosta.
          const ehCro = an.kind !== 'hipopotamo';
          if (distJogador < (ehCro ? 5 : 4.5) && !this.creativeMode && !this.modoEspectador) {
            an.estado = 'atacando'; alvoX = this.pos.x; alvoZ = this.pos.z; velocidade = ehCro ? 5.2 : 4.2;
            morderJogador(ehCro ? 4 : 5, an.kind === 'jacarePantanal' ? 'O jacaré-do-pantanal' : ehCro ? 'O crocodilo' : 'O hipopótamo', ehCro ? '🐊' : '🦛');
          } else if (ehCro) { an.estado = 'parado'; ficar(); }
          else {
            an.estado = 'agua'; alvoX = an.homeX; alvoZ = an.homeZ; velocidade = 1.0;
            if (Math.hypot(an.homeX - an.x, an.homeZ - an.z) < 1.4) ficar();
          }
        } else if (an.kind === 'elefante' || an.kind === 'girafa' || an.kind === 'zebra') {
          // Savana: elefante pasta devagar e não foge de ninguém;
          // girafa come folha alta; zebra pasta em grupo e foge do leão.
          const leao = this.animals.find((a) => a.kind === 'leao' && !a.morto && Math.hypot(a.x - an.x, a.z - an.z) < 18);
          if (an.kind !== 'elefante' && leao) {
            an.estado = 'fugindo'; fugirDe(leao.x, leao.z, an.kind === 'zebra' ? 6.2 : 5.6);
            an.alturaExtra = Math.abs(Math.sin(elapsed * 6 + i)) * 0.3;
          } else if (an.kind === 'zebra' && distJogador < 6) { an.estado = 'fugindo'; fugirDe(this.pos.x, this.pos.z, 5.8); }
          else if (Math.sin(elapsed * 0.12 + i * 2.9) > 0.45) {
            an.estado = an.kind === 'girafa' ? 'comendo-folha' : 'pastando'; ficar();
          } else an.estado = 'passeio';
        } else if (an.kind === 'raposa') {
          // Raposa pula atrás de galinha e foge de jogador/onça/leão.
          const { presa, dist: pd } = presaPerto(['galinha']);
          const perigo = distJogador < 6 || this.animals.some((a) => (a.kind === 'onca' || a.kind === 'leao') && !a.morto && Math.hypot(a.x - an.x, a.z - an.z) < 10);
          if (perigo) { an.estado = 'fugindo'; fugirDe(this.pos.x, this.pos.z, 5.6); an.alturaExtra = Math.abs(Math.sin(elapsed * 8 + i)) * 0.4; }
          else if (presa && pd < 18) {
            an.estado = 'cacando'; alvoX = presa.x; alvoZ = presa.z; velocidade = 5.0;
            an.alturaExtra = Math.abs(Math.sin(elapsed * 7 + i)) * 0.45;
            if (pd < 1.1) { presa.hp -= 4; presa.fleeTimer = 3; presa.fleeX = presa.x - an.x; presa.fleeZ = presa.z - an.z; if (presa.hp <= 0) this.atacarAnimal(presa, 99); an.estado = 'comeu'; an.estadoTimer = 7; }
          } else if (an.estado === 'comeu' && an.estadoTimer > 0) ficar();
          else an.estado = 'passeio';
        } else if (an.kind === 'galinha') {
          // Galinha cisca o chão, foge batendo asa de raposa/jogador.
          const raposa = this.animals.some((a) => a.kind === 'raposa' && !a.morto && Math.hypot(a.x - an.x, a.z - an.z) < 9);
          if (raposa || distJogador < 3.5) { an.estado = 'fugindo'; fugirDe(this.pos.x, this.pos.z, 4.4); an.alturaExtra = 0.5; }
          else if (Math.sin(elapsed * 0.2 + i * 3.3) > 0.3) { an.estado = 'ciscando'; ficar(); }
          else an.estado = 'passeio';
        } else if (an.kind === 'cavalo') {
          // Cavalo pasta e galopa pra longe de onça/leão.
          const predador = this.animals.some((a) => (a.kind === 'onca' || a.kind === 'leao') && !a.morto && Math.hypot(a.x - an.x, a.z - an.z) < 14);
          if (predador) { an.estado = 'fugindo'; fugirDe(this.pos.x, this.pos.z, 6.4); }
          else if (Math.sin(elapsed * 0.11 + i * 2.5) > 0.5) { an.estado = 'pastando'; ficar(); }
          else an.estado = 'passeio';
        }
        if (alvoX === null && an.estado === 'passeio') {
          // Passeio normal em volta de casa (mesmo do resto).
          const a = an.angle + stepDt * behavior.speed * an.dir;
          an.angle = a;
          alvoX = an.homeX + Math.cos(a) * behavior.radius;
          alvoZ = an.homeZ + Math.sin(a * 0.85) * behavior.radius * 0.85;
          velocidade = behavior.speed * 1.6;
        }
      } else if (an.fleeTimer > 0 && !an.domado) {
        an.fleeTimer -= stepDt;
        const fl = Math.max(0.1, Math.hypot(an.fleeX, an.fleeZ));
        alvoX = an.x + (an.fleeX / fl) * 3;
        alvoZ = an.z + (an.fleeZ / fl) * 3;
        velocidade = behavior.speed * 4.2;
      } else {
        // Com a comida certa na mão, o animal segue o jogador
        // (é assim que ele atrai o bicho para dentro do cercado).
        const comidas = ANIMAL_ATRACT_FOOD[an.kind];
        const seguindo =
          comidas && distJogador < 9 && distJogador > 1.7 &&
          (comidas.includes(this.heldBlock) || comidas.includes(this.offhandItem));
        if (seguindo) {
          alvoX = this.pos.x;
          alvoZ = this.pos.z;
          velocidade = behavior.speed * 3.4;
        }
      }

      // Animal de terra que caiu na agua: nada pra margem mais
      // perto em vez de ficar flutuando/preso no meio (quem boia
      // por natureza — pato/anta/hipopotamo/crocodilo — e predador
      // que nada atras de presa continua no comportamento normal).
      const superficieAqui = this.superficieAguaEm(an.x, an.z, an.y);
      const ehBoiador = an.kind === 'pato' || an.kind === 'anta' || an.kind === 'hipopotamo' || an.kind === 'crocodilo';
      if (
        superficieAqui !== null && an.y < superficieAqui + 0.2 && !ehBoiador &&
        an.kind !== 'onca' && an.kind !== 'leao' && an.kind !== 'guardaChuvaBrejo' && !ehPetDomado && an.fleeTimer <= 0 &&
        an.estado !== 'voando'
      ) {
        let melhor: { x: number; z: number; d: number } | null = null;
        for (let r = 2; r <= 16 && !melhor; r += 2) {
          for (let a = 0; a < 12; a++) {
            const ang = (a / 12) * Math.PI * 2;
            const mx = an.x + Math.cos(ang) * r;
            const mz = an.z + Math.sin(ang) * r;
            const gy = this.getWalkableGroundYStrict(mx, mz, superficieAqui);
            if (gy !== null && gy > superficieAqui - 0.15 && !this.aguaNosPes(mx, gy, mz)) {
              const d = Math.hypot(mx - an.x, mz - an.z);
              if (!melhor || d < melhor.d) melhor = { x: mx, z: mz, d };
            }
          }
        }
        if (melhor) {
          alvoX = melhor.x;
          alvoZ = melhor.z;
          velocidade = Math.max(velocidade, 3.1);
          an.estado = 'nadando';
        }
      }
      if (performance.now() < ((an as unknown as { lentidaoAte?: number }).lentidaoAte ?? 0)) {
        velocidade *= 0.5; // Lama Condutora: lentidão leve
      }
      if (alvoX !== null && alvoZ !== null) {
        const dx = alvoX - an.x;
        const dz = alvoZ - an.z;
        const dl = Math.max(0.05, Math.hypot(dx, dz));
        const nx = an.x + (dx / dl) * velocidade * stepDt;
        const nz = an.z + (dz / dl) * velocidade * stepDt;
        const raioAnimal = ANIMAL_TAMANHO[an.kind].raio;
        // Física: pato boia, pet/fugindo nada atrás, o resto desvia
        // da margem. Parede/cerca/porta barram; encostado, desliza
        // pelo eixo livre em vez de atravessar ou ficar preso.
        const modoAgua = an.kind === 'pato' || an.kind === 'anta' || an.kind === 'hipopotamo' ? 'boiar' as const
          : ehPetDomado || an.fleeTimer > 0 || an.kind === 'onca' || an.kind === 'crocodilo' || an.kind === 'leao' || an.estado === 'nadando' ? 'nadar' as const
          : 'evitar' as const;
        const optsPasso = { atualX: an.x, atualZ: an.z, modoAgua, segueAlvo: true };
        const barrado = this.animalBarradoPorCerca(nx, nz, an.y, dx / dl, dz / dl, raioAnimal);
        const stepY = barrado ? null : this.tryEntityStepY(nx, nz, an.y, an.homeY, raioAnimal, optsPasso);
        if (stepY !== null) {
          an.yaw = Math.atan2(nx - an.x, nz - an.z);
          an.x = nx;
          an.z = nz;
          an.y = stepY;
        } else if (!barrado) {
          const slideX = this.tryEntityStepY(nx, an.z, an.y, an.homeY, raioAnimal, optsPasso);
          if (slideX !== null && Math.abs(nx - an.x) > 0.0001) {
            an.yaw = Math.atan2(nx - an.x, 0);
            an.x = nx;
            an.y = slideX;
          } else {
            const slideZ = this.tryEntityStepY(an.x, nz, an.y, an.homeY, raioAnimal, optsPasso);
            if (slideZ !== null && Math.abs(nz - an.z) > 0.0001) {
              an.yaw = Math.atan2(0, nz - an.z);
              an.z = nz;
              an.y = slideZ;
            }
          }
        }
      } else if (!ehPetDomado) {
        const nextAngle = an.angle + stepDt * behavior.speed * an.dir;
        const nx = an.homeX + Math.cos(nextAngle) * behavior.radius;
        const nz = an.homeZ + Math.sin(nextAngle * 0.85) * (behavior.radius * 0.85);
        const raioAnimal = ANIMAL_TAMANHO[an.kind].raio;
        const stepY = this.tryEntityStepY(nx, nz, an.y, an.homeY, raioAnimal, {
          atualX: an.x,
          atualZ: an.z,
          modoAgua: an.kind === 'pato' || an.kind === 'anta' || an.kind === 'hipopotamo' ? 'boiar' : 'evitar',
        });
        const dlPasseio = Math.max(0.05, Math.hypot(nx - an.x, nz - an.z));
        const barrado = this.animalBarradoPorCerca(
          nx, nz, an.y, (nx - an.x) / dlPasseio, (nz - an.z) / dlPasseio, raioAnimal,
        );
        if (stepY !== null && !barrado) {
          an.angle = nextAngle;
          an.yaw = Math.atan2(nx - an.x, nz - an.z);
          an.x = nx;
          an.z = nz;
          an.y = stepY;
        } else {
          an.dir *= -1;
        }
      }
      an.rig.group.position.set(an.x, an.y + an.alturaExtra, an.z);
      an.rig.group.rotation.y = an.yaw;
      // Pet sentado: corpinho abaixado e inclinado pra trás.
      an.rig.group.rotation.x = an.sentado ? -0.16 : an.estado === 'espreitando' ? 0.14 : 0;
      const asas = (an.rig as { asas?: THREE.Mesh[] }).asas;
      if (asas) {
        const batida = an.estado === 'voando' ? Math.sin(elapsed * 11 + i) * 0.75 : 0.08;
        if (asas[0]) asas[0].rotation.z = batida;
        if (asas[1]) asas[1].rotation.z = -batida;
      }
      // Pisca/pula rapidinho quando apanha.
      const apanhando = performance.now() < an.hitFlashUntil;
      const escalaFlash = apanhando ? 1.12 : 1;
      an.rig.group.scale.set(escalaFlash, escalaFlash * (an.sentado ? 0.8 : an.estado === 'dormindo' ? 0.72 : an.estado === 'espreitando' ? 0.78 : 1), escalaFlash);
      const swing = Math.sin(elapsed * 5.2 + i) * 0.32;
      const legs = an.rig.legs;
      for (let li = 0; li < legs.length; li++) {
        legs[li].rotation.x = li % 2 === 0 ? swing : -swing;
      }
    }

    // Animais aquáticos — nadam em círculos devagar, presos entre o fundo
    // e a superfície da água (com 82 m de culling, igual aos de terra).
    // Se o próximo ponto sair da água (praia/areia), o bicho vira de
    // volta em vez de encalhar na terra.
    for (let i = 0; i < this.aquatics.length; i++) {
      const aq = this.aquatics[i];
      if (Math.hypot(this.pos.x - aq.x, this.pos.z - aq.z) > this.distCullingEfetiva() || this.dimension !== 'overworld') {
        aq.rig.group.visible = false;
        this.congelarRig(aq.rig.group, true);
        continue;
      }
      this.congelarRig(aq.rig.group, false);
      aq.rig.group.visible = true;
      this.sombraRigPorDistancia(aq.rig.group, Math.hypot(this.pos.x - aq.x, this.pos.z - aq.z));
      if (Math.hypot(this.pos.x - aq.x, this.pos.z - aq.z) > 24 && (this.frameContador + i) % 4 !== 0) continue;
      const behavior = AQUATIC_BEHAVIOR[aq.kind];
      // Mar vivo: tubarao perigoso persegue jogador na agua e morde;
      // peixe/tartaruga/polvo fogem de perto; golfinho pula.
      const distJog = Math.hypot(this.pos.x - aq.x, this.pos.z - aq.z);
      const jogadorNaAgua = this.pos.y <= WATER_LEVEL + 0.6 && !this.creativeMode && !this.modoEspectador;
      aq.mordidaCd = Math.max(0, aq.mordidaCd - stepDt);
      if (aq.kind === 'tubarao' && jogadorNaAgua && distJog < 9) {
        aq.homeX += (this.pos.x - aq.homeX) * Math.min(1, stepDt * 1.3);
        aq.homeZ += (this.pos.z - aq.homeZ) * Math.min(1, stepDt * 1.3);
        aq.homeY = Math.max(aq.floorY + 0.6, Math.min(this.pos.y + 0.4, WATER_LEVEL - 0.7));
        if (distJog < 2.1 && Math.abs(this.pos.y + 0.5 - aq.y) < 1.6 && aq.mordidaCd <= 0) {
          aq.mordidaCd = 1.6;
          const kx = (this.pos.x - aq.x) / Math.max(0.3, distJog) * 4;
          const kz = (this.pos.z - aq.z) / Math.max(0.3, distJog) * 4;
          this.receberDanoPvP(5, kx, kz, 1.5, '🦈 Tubarão', aq.x, aq.z);
        }
      } else if ((aq.kind === 'peixe' || aq.kind === 'tartaruga' || aq.kind === 'polvo' || aq.kind === 'cavaloMarinho' || aq.kind === 'camarao') && distJog < 4) {
        aq.susto = 1.2;
        aq.homeX += (aq.x - this.pos.x) * stepDt * 0.8;
        aq.homeZ += (aq.z - this.pos.z) * stepDt * 0.8;
      } else {
        aq.susto = Math.max(0, aq.susto - stepDt);
      }
      const velExtra = aq.susto > 0 ? 2.4 : aq.kind === 'tubarao' && jogadorNaAgua && distJog < 9 ? 1.9 : 1;
      // Casa do aquatico nunca deriva pra terra seca/gelo: se a
      // casa saiu da agua (perseguicao/fuga), ela volta pra agua
      // de verdade mais perto — senao o circulo de nado inteiro
      // ficava sobre a areia (bug visto pelo Gilberto 17/12).
      if (!this.aguaParaNadar(aq.homeX, aq.homeZ)) {
        const spotCasa = this.findWaterSpot(aq.homeX, aq.homeZ);
        if (spotCasa) { aq.homeX = spotCasa.x; aq.homeZ = spotCasa.z; aq.floorY = spotCasa.floorY; }
      }
      // Resgate: se o bicho esta fora da agua agora (encalhou,
      // agua drenou, gelo fechou), volta pra casa na agua; sem
      // agua por perto, some (ambiente) ou espera escondido.
      if (!behavior.floorWalker && !this.aguaParaNadar(aq.x, aq.z)) {
        if (this.aguaParaNadar(aq.homeX, aq.homeZ)) {
          aq.x = aq.homeX; aq.z = aq.homeZ; aq.y = Math.min(aq.homeY, WATER_LEVEL - 0.9);
        } else {
          const spotResgate = this.findWaterSpot(aq.x, aq.z);
          if (spotResgate) {
            aq.x = spotResgate.x; aq.z = spotResgate.z;
            aq.homeX = spotResgate.x; aq.homeZ = spotResgate.z; aq.floorY = spotResgate.floorY;
          } else { aq.rig.group.visible = false; continue; }
        }
      }
      const nextAngle = aq.angle + stepDt * behavior.speed * velExtra * aq.dir;
      const nx = aq.homeX + Math.cos(nextAngle) * behavior.radius;
      const nz = aq.homeZ + Math.sin(nextAngle * 0.85) * (behavior.radius * 0.85);
      const floorNext = this.getSurfaceY(nx, nz);
      // So nada onde tem BLOCO DE AGUA de verdade (nunca sobre
      // areia/terra/gelo): destino seco = vira de volta.
      if (floorNext > WATER_LEVEL - 1.2 || !this.aguaParaNadar(nx, nz)) {
        aq.dir *= -1;
      } else {
        aq.angle = nextAngle;
        aq.yaw = Math.atan2(nx - aq.x, nz - aq.z);
        aq.x = nx;
        aq.z = nz;
        aq.floorY = floorNext;
      }
      let swimY = behavior.floorWalker
        ? aq.floorY + 0.3
        : Math.max(
            aq.floorY + 0.5,
            Math.min(aq.homeY + Math.sin(elapsed * 0.9 + aq.phase) * behavior.bob, WATER_LEVEL - 0.6),
          );
      // Golfinho pulando fora d'agua em arco; tartaruga sobe pra respirar.
      let inclinacao = 0;
      if (aq.kind === 'golfinho') {
        const salto = Math.max(0, Math.sin(elapsed * 0.55 + aq.phase));
        swimY += salto * salto * salto * 1.7;
        inclinacao = Math.cos(elapsed * 0.55 + aq.phase) * salto * 0.7;
      } else if (aq.kind === 'tartaruga') {
        swimY = Math.max(swimY, WATER_LEVEL - 0.55 - Math.abs(Math.sin(elapsed * 0.22 + aq.phase)) * 1.6);
      } else if (aq.kind === 'baleia') {
        // Baleia sobe pra respirar e solta o esguicho (jato de
        // agua) quando o dorso encosta na superficie.
        const ciclo = Math.sin(elapsed * 0.16 + aq.phase);
        swimY = Math.max(swimY, WATER_LEVEL - 1.1 - Math.abs(ciclo) * 2.2);
        if (ciclo > 0.985 && this.debrisParticles.length < this.tetoFragmentos()) {
          for (let p = 0; p < 7; p++) {
            const mat = new THREE.MeshBasicMaterial({ color: '#e0f2fe' });
            const mesh = new THREE.Mesh(this.debrisGeo, mat);
            mesh.position.set(aq.x + (Math.random() - 0.5) * 0.5, WATER_LEVEL + 0.7, aq.z + (Math.random() - 0.5) * 0.5);
            this.scene.add(mesh);
            this.debrisParticles.push({
              mesh,
              vx: (Math.random() - 0.5) * 1.4,
              vy: 3.4 + Math.random() * 1.6,
              vz: (Math.random() - 0.5) * 1.4,
              life: 0, maxLife: 0.7 + Math.random() * 0.4,
            });
          }
        }
      } else if (aq.kind === 'polvo') {
        swimY = Math.max(aq.floorY + 0.45, Math.min(swimY, aq.floorY + 1.1));
      }
      // Altura suave com empuxo (sem pular de altura num frame) e
      // teto na superficie: peixe nao flutua acima da agua; so o
      // golfinho sai no arco do salto e a tartaruga sobe pra
      // respirar com o casco na superficie.
      const tetoAgua = aq.kind === 'golfinho' ? WATER_LEVEL + 1.6 : WATER_LEVEL - 0.28;
      const alvoSwimY = Math.min(swimY, tetoAgua);
      aq.y += (alvoSwimY - aq.y) * Math.min(1, stepDt * 2.6);
      aq.rig.group.position.set(aq.x, aq.y, aq.z);
      aq.rig.group.rotation.y = aq.yaw;
      aq.rig.group.rotation.x = inclinacao;
      const wag = Math.sin(elapsed * 4.2 + aq.phase) * 0.45;
      if (aq.rig.tail) {
        const axis = (aq.rig.tail.userData.wagAxis as 'x' | 'y') ?? 'y';
        aq.rig.tail.rotation[axis] = wag;
      }
      for (const fin of aq.rig.fins) {
        const axis = (fin.userData.wagAxis as 'x' | 'z') ?? 'z';
        const sign = (fin.userData.wagSign as number) ?? 1;
        fin.rotation[axis] = Math.sin(elapsed * 4.2 + aq.phase) * 0.25 * sign;
      }
    }
  }

  /** Linha de visão livre entre dois pontos (parede/gelo bloqueia). */
  private temLinhaDeVisao(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): boolean {
    const dist = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const passos = Math.max(2, Math.ceil(dist / 0.45));
    for (let i = 2; i < passos - 1; i++) {
      const t = i / passos;
      if (this.isSolidAt(Math.floor(x0 + (x1 - x0) * t), Math.floor(y0 + (y1 - y0) * t), Math.floor(z0 + (z1 - z0) * t))) return false;
    }
    return true;
  }

  /** Arco na mao principal? (ataque de distancia do jogador) */
  public arcoNaMao(): boolean {
    return ehArco(this.heldBlock);
  }

  /** Comeca a puxar o arco (segurar direito / tocar Colocar). */
  public comecarPuxarArco(): boolean {
    if (!this.arcoNaMao() || this.menuOpen || this.activeVehicleId || this.morto) return false;
    if (this.arcoPuxandoDesde > 0) return true;
    const temFlecha = this.creativeMode || (this.callbacks.onCheckHasItems?.([ITEM_IDS.FLECHA]) ?? true);
    if (!temFlecha) {
      this.callbacks.onPlayerStatusMsg?.('🏹 Sem flechas! Faz flechas na grade: 1 pedra + 1 graveto + 1 pena = 4 flechas.');
      return false;
    }
    this.arcoPuxandoDesde = performance.now();
    this.handSwing = 0.6;
    this.callbacks.onPlayerStatusMsg?.('🏹 Puxando o arco... solta para atirar! Quanto mais puxar, mais forte.');
    return true;
  }

  /** Solta a flecha: forca pelo tempo puxando, gravidade, dano a distancia. */
  public soltarArco(): boolean {
    if (this.arcoPuxandoDesde <= 0) return false;
    const puxadoMs = performance.now() - this.arcoPuxandoDesde;
    this.arcoPuxandoDesde = 0;
    if (!this.arcoNaMao() || this.menuOpen || this.morto) return false;
    // Infinidade: atirar não gasta flecha (precisa ter pelo menos 1).
    if (!this.creativeMode && !this.temEncantamento(this.heldBlock, 'infinidade')
      && this.callbacks.onConsumeItem && !this.callbacks.onConsumeItem(ITEM_IDS.FLECHA)) {
      this.callbacks.onPlayerStatusMsg?.('🏹 Sem flechas!');
      return false;
    }
    const forca = Math.max(0.25, Math.min(1, puxadoMs / 900));
    const cp = Math.cos(this.pitch);
    const fx = -Math.sin(this.yaw) * cp;
    const fy = Math.sin(this.pitch);
    const fz = -Math.cos(this.yaw) * cp;
    const velocidade = 13 + 23 * forca;
    const ox = this.pos.x + fx * 0.5;
    const oy = this.pos.y + 1.55 + fy * 0.3;
    const oz = this.pos.z + fz * 0.5;
    const mesh = new THREE.Group();
    const haste = new THREE.Mesh(
      new THREE.BoxGeometry(0.035, 0.035, 0.62),
      new THREE.MeshStandardMaterial({ color: '#d6c7a8', roughness: 0.8 }),
    );
    const ponta = new THREE.Mesh(
      new THREE.ConeGeometry(0.055, 0.16, 4),
      new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.3, metalness: 0.5 }),
    );
    ponta.rotation.x = Math.PI / 2;
    ponta.position.z = 0.38;
    mesh.add(haste, ponta);
    for (const px of [-0.055, 0.055]) {
      const pena = new THREE.Mesh(
        new THREE.BoxGeometry(0.09, 0.13, 0.018),
        new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.9 }),
      );
      pena.position.set(px, 0, -0.3);
      pena.rotation.y = px < 0 ? 0.45 : -0.45;
      mesh.add(pena);
    }
    mesh.position.set(ox, oy, oz);
    mesh.lookAt(ox + fx, oy + fy, oz + fz);
    this.scene.add(mesh);
    const nvChama = this.temEncantamento(this.heldBlock, 'chama');
    if (nvChama) {
      const chamaMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 8, 8),
        new THREE.MeshBasicMaterial({ color: '#fb923c' }),
      );
      chamaMesh.position.z = 0.3;
      mesh.add(chamaMesh);
    }
    this.flechas.push({
      doJogador: true,
      fogo: nvChama,
      impacto: this.nivelEnc(this.heldBlock, 'impacto') * 3.2,
      dano: Math.round(3 + 7 * forca) + this.nivelEnc(this.heldBlock, 'poder') * 2,
      mesh, x: ox, y: oy, z: oz,
      vx: fx * velocidade, vy: fy * velocidade, vz: fz * velocidade,
      life: 0, stuck: false,
    });
    this.handSwing = 1.0;
    this.addExhaustion(0.05);
    this.gastarDurabilidade(this.heldBlock);
    soundEngine.playBowShoot();
    return true;
  }

  /** Esqueleto solta a flecha: trajetória com gravidade, mira no
   *  peito do jogador prevendo um pouco o movimento — andar de lado
   *  desvia, igual ao Minecraft. */
  private atirarFlechaDoEsqueleto(m: NightMobEntity, distPlayer: number) {
    if (this.flechas.length >= 40) return;
    const fx = Math.sin(m.yaw);
    const fz = Math.cos(m.yaw);
    const ox = m.x + fx * 0.55;
    const oy = m.y + 1.48;
    const oz = m.z + fz * 0.55;
    const velocidade = 19;
    const tempoVoo = Math.max(0.15, distPlayer / velocidade);
    // Mira um pouco à frente do jogador em movimento + erro pequeno,
    // para dar chance de desviar andando de lado.
    const erro = 0.3 + distPlayer * 0.022;
    const tx = this.pos.x + this.vel.x * tempoVoo * 0.55 + (Math.random() - 0.5) * 2 * erro;
    const tz = this.pos.z + this.vel.z * tempoVoo * 0.55 + (Math.random() - 0.5) * 2 * erro;
    const ty = this.pos.y + 1.05 + (Math.random() - 0.5) * 0.35;
    const dx = tx - ox;
    const dz = tz - oz;
    const distH = Math.max(0.5, Math.hypot(dx, dz));
    const vx = (dx / distH) * velocidade * (distH / Math.max(1, distPlayer));
    const vz = (dz / distH) * velocidade * (distH / Math.max(1, distPlayer));
    const gravidade = 11;
    const vy = (ty - oy + 0.5 * gravidade * tempoVoo * tempoVoo) / tempoVoo;

    const mesh = new THREE.Group();
    const haste = new THREE.Mesh(
      new THREE.BoxGeometry(0.035, 0.035, 0.62),
      new THREE.MeshStandardMaterial({ color: '#d6c7a8', roughness: 0.8 }),
    );
    const ponta = new THREE.Mesh(
      new THREE.ConeGeometry(0.055, 0.16, 4),
      new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.35, metalness: 0.45 }),
    );
    ponta.rotation.x = Math.PI / 2;
    ponta.position.z = 0.38;
    mesh.add(haste, ponta);
    for (const px of [-0.055, 0.055]) {
      const pena = new THREE.Mesh(
        new THREE.BoxGeometry(0.09, 0.13, 0.018),
        new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.9 }),
      );
      pena.position.set(px, 0, -0.3);
      pena.rotation.y = px < 0 ? 0.45 : -0.45;
      mesh.add(pena);
    }
    mesh.position.set(ox, oy, oz);
    this.scene.add(mesh);
    this.flechas.push({ donoId: m.id, mesh, x: ox, y: oy, z: oz, vx, vy, vz, life: 0, stuck: false });
    soundEngine.playBowShoot();
  }

  /** Bola de gelo na mao principal? */
  public bolaGeloNaMao(): boolean {
    return this.heldBlock === ITEM_IDS.BOLA_GELO;
  }

  private meshBolaGelo(x: number, y: number, z: number): THREE.Group {
    const mesh = new THREE.Group();
    const bola = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 10, 8),
      new THREE.MeshStandardMaterial({ color: '#e0f2fe', roughness: 0.25, emissive: '#38bdf8', emissiveIntensity: 0.35 }),
    );
    const brilho = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 8, 8),
      new THREE.MeshBasicMaterial({ color: '#ffffff' }),
    );
    brilho.position.set(-0.06, 0.07, 0.1);
    mesh.add(bola, brilho);
    mesh.position.set(x, y, z);
    this.scene.add(mesh);
    return mesh;
  }

  /** Arremessa a bola de gelo (Colocar / botao direito / controle).
   *  Dano leve (2) + empurrao em outro jogador; gelo atingido
   *  racha em etapas visiveis antes de quebrar. */
  public arremessarBolaGelo(): boolean {
    if (!this.bolaGeloNaMao() || this.menuOpen || this.activeVehicleId || this.morto) return false;
    const agora = performance.now();
    if (agora < this.bolaGeloCdAte) return true;
    if (!this.creativeMode && this.callbacks.onConsumeItem
      && !this.callbacks.onConsumeItem(ITEM_IDS.BOLA_GELO)) {
      this.callbacks.onPlayerStatusMsg?.('🧊 Sem bolas de gelo! Entra no evento do dono (/evento entrar) pra ganhar mais.');
      return true;
    }
    this.bolaGeloCdAte = agora + 280;
    const cp = Math.cos(this.pitch);
    const fx = -Math.sin(this.yaw) * cp;
    const fy = Math.sin(this.pitch);
    const fz = -Math.cos(this.yaw) * cp;
    const vel = 21;
    const ox = this.pos.x + fx * 0.55;
    const oy = this.pos.y + 1.55 + fy * 0.3;
    const oz = this.pos.z + fz * 0.55;
    if (this.bolasGelo.length >= 24) {
      const velha = this.bolasGelo.shift()!;
      this.scene.remove(velha.mesh); descartarGrupo(velha.mesh);
    }
    this.bolasGelo.push({
      mesh: this.meshBolaGelo(ox, oy, oz), x: ox, y: oy, z: oz,
      vx: fx * vel, vy: fy * vel + 1.6, vz: fz * vel, life: 0, minha: true,
    });
    // Outros jogadores veem a bola voando (visual; dano e do arremessador).
    this.sendWs({ type: 'servidor:bola-gelo', x: ox, y: oy, z: oz, vx: fx * vel, vy: fy * vel + 1.6, vz: fz * vel });
    this.handSwing = 1.0;
    soundEngine.playBowShoot();
    return true;
  }

  private estourarBolaGelo(x: number, y: number, z: number) {
    for (let i = 0; i < 7; i++) {
      const a = Math.random() * Math.PI * 2;
      this.particulaQuadrada(x, y, z, i % 2 ? '#e0f2fe' : '#7dd3fc', 0.32,
        Math.cos(a) * 1.6, 1 + Math.random() * 1.6, Math.sin(a) * 1.6, 0.45, 5);
    }
    soundEngine.playArrowHit();
  }

  /** Gelo atingido pela bola: racha 1 -> racha 2 -> quebra (visivel). */
  private racharGeloComBola(bx: number, by: number, bz: number): boolean {
    const id = this.getBlockAt(bx, by, bz);
    let novo = -1;
    if (id === BLOCK_IDS.GELO_QUEBRADICO) novo = BLOCK_IDS.GELO_RACHADO_1;
    else if (id === BLOCK_IDS.GELO_RACHADO_1) novo = BLOCK_IDS.GELO_RACHADO_2;
    else if (id === BLOCK_IDS.GELO_RACHADO_2) novo = BLOCK_IDS.AIR;
    if (novo < 0) return false;
    this.setBlockLocal(bx, by, bz, novo);
    this.sendWs({ type: 'block:set', x: bx, y: by, z: bz, blockId: novo });
    this.callbacks.onPlayerStatusMsg?.(
      novo === BLOCK_IDS.AIR ? '🧊 O gelo rachado quebrou!'
        : novo === BLOCK_IDS.GELO_RACHADO_2 ? '🧊 O gelo rachou mais — quase quebrando!'
        : '🧊 O gelo rachou!',
    );
    return true;
  }

  private updateBolasGelo(dt: number) {
    if (!this.bolasGelo.length) return;
    const stepDt = Math.min(dt, 0.05);
    for (let i = this.bolasGelo.length - 1; i >= 0; i--) {
      const b = this.bolasGelo[i];
      b.life += stepDt;
      let removeu = b.life > 3.5;
      for (let k = 0; k < 3 && !removeu; k++) {
        const sdt = stepDt / 3;
        b.vy -= 13 * sdt;
        b.x += b.vx * sdt; b.y += b.vy * sdt; b.z += b.vz * sdt;
        const bx = Math.floor(b.x), by = Math.floor(b.y), bz = Math.floor(b.z);
        if (this.isSolidAt(bx, by, bz)) {
          if (b.minha) this.racharGeloComBola(bx, by, bz);
          this.estourarBolaGelo(b.x, b.y, b.z);
          removeu = true;
          break;
        }
        if (!b.minha || b.life <= 0.06) continue;
        // Outro jogador: dano leve + empurrao + placar do evento.
        for (const rp of this.remotePlayers.values()) {
          if (rp.espectador) continue;
          if (this.servidor === 'bedwars' && rp.timeBedWars !== undefined
            && rp.timeBedWars === this.bwMeuTime) continue;
          const dh = Math.hypot(rp.x - b.x, rp.z - b.z);
          if (dh < 0.62 && b.y > rp.y - 0.1 && b.y < rp.y + 1.95) {
            const hl = Math.max(0.001, Math.hypot(b.vx, b.vz));
            this.remoteFlashAte.set(rp.id, performance.now() + 250);
            this.sendWs({
              type: 'servidor:dano', alvoId: rp.id, dano: 2, tipo: 'gelo',
              kx: (b.vx / hl) * 4.6, kz: (b.vz / hl) * 4.6, ky: 2.6,
              deX: this.pos.x, deZ: this.pos.z,
            });
            this.alvoBar = { name: `${rp.name} 🧊`, hp: 20, maxHp: 20, ate: performance.now() + 3000 };
            this.callbacks.onAcertoGelo?.(rp.name);
            this.estourarBolaGelo(b.x, b.y, b.z);
            removeu = true;
            break;
          }
        }
        if (removeu) break;
        for (const mob of this.mobs) {
          const dh = Math.hypot(mob.x - b.x, mob.z - b.z);
          if (dh < 0.65 && b.y > mob.y - 0.1 && b.y < mob.y + 2.1) {
            this.aplicarDanoMob(mob, 2, false, 1.2);
            this.estourarBolaGelo(b.x, b.y, b.z);
            removeu = true;
            break;
          }
        }
      }
      if (removeu) {
        this.scene.remove(b.mesh); descartarGrupo(b.mesh);
        this.bolasGelo.splice(i, 1);
        continue;
      }
      b.mesh.position.set(b.x, b.y, b.z);
      b.mesh.rotation.x += stepDt * 9;
    }
  }

  /** Flechas voando: gravidade, crava em bloco, acerta o jogador
   *  (escudo e armadura protegem como no corpo a corpo). */
  private updateFlechas(dt: number) {
    if (!this.flechas.length) return;
    const stepDt = Math.min(dt, 0.05);
    for (let i = this.flechas.length - 1; i >= 0; i--) {
      const f = this.flechas[i];
      f.life += stepDt;
      if (f.stuck) {
        if (f.life > 1.6) {
          this.scene.remove(f.mesh); descartarGrupo(f.mesh);
          this.flechas.splice(i, 1);
        }
        continue;
      }
      if (f.life > 4) {
        this.scene.remove(f.mesh); descartarGrupo(f.mesh);
        this.flechas.splice(i, 1);
        continue;
      }
      // Subpassos para a flecha rápida não atravessar parede nem jogador.
      const sub = 3;
      let removeu = false;
      for (let k = 0; k < sub && !removeu; k++) {
        const sdt = stepDt / sub;
        f.vy -= 11 * sdt;
        f.x += f.vx * sdt;
        f.y += f.vy * sdt;
        f.z += f.vz * sdt;
        if (this.isSolidAt(Math.floor(f.x), Math.floor(f.y), Math.floor(f.z))) {
          f.stuck = true;
          f.life = 0;
          soundEngine.playArrowHit();
          break;
        }
        if (f.doJogador && f.life > 0.05) {
          let acertou = false;
          for (const mob of this.mobs) {
            const dh = Math.hypot(mob.x - f.x, mob.z - f.z);
            const acertouGigante =
              (mob.kind === 'boss' || mob.kind === 'finalboss') &&
              this.pontoCorpoBoitata(mob, f.x, f.y, f.z).distSuperficie < 0.2;
            if (acertouGigante || (dh < 0.65 && f.y > mob.y - 0.1 && f.y < mob.y + 2.1)) {
              soundEngine.playArrowHit();
              if (f.fogo) this.incendiarMob(mob, 5);
              this.aplicarDanoMob(mob, f.dano ?? 5, false, f.impacto || 0);
              acertou = true;
              break;
            }
          }
          if (!acertou) {
            for (const an of this.animals) {
              if (an.morto) continue;
              const dh = Math.hypot(an.x - f.x, an.z - f.z);
              const alt = ANIMAL_TAMANHO[an.kind].alturaMira * 2;
              if (dh < 0.7 && f.y > an.y - 0.1 && f.y < an.y + alt + 0.4) {
                soundEngine.playArrowHit();
                this.atacarAnimal(an, f.dano ?? 5);
                acertou = true;
                break;
              }
            }
          }
          if (acertou) {
            this.scene.remove(f.mesh); descartarGrupo(f.mesh);
            this.flechas.splice(i, 1);
            removeu = true;
          }
        } else if (!f.bloqueada && !this.activeVehicleId && !this.creativeMode && !this.modoEspectador && !this.morto && f.life > 0.08) {
          const dh = Math.hypot(this.pos.x - f.x, this.pos.z - f.z);
          if (dh < 0.5 && f.y > this.pos.y - 0.1 && f.y < this.pos.y + 1.9) {
            const rawDmg = 4;
            // Escudo levantado e flecha vindo de frente: bate no
            // escudo, faz o som de bloqueio, cai no chao e NAO da
            // dano nenhum, igual ao Minecraft.
            if (this.escudoBloqueiaDeFrente(-f.vx, -f.vz)) { this.gastarDurabilidade(getItemInfo(this.offhandItem)?.kind === 'shield' ? this.offhandItem : this.heldBlock);
              soundEngine.playShieldBlock();
              f.bloqueada = true;
              f.vx = -f.vx * 0.22;
              f.vz = -f.vz * 0.22;
              f.vy = 1.1;
              f.life = 0;
              this.callbacks.onPlayerStatusMsg?.('🛡️ Flecha bloqueada pelo escudo!');
              this.pushHudSnapshot(true);
              break;
            } else if (this.damageCooldown <= 0) {
              this.damageCooldown = 0.5;
              const def = this.getTotalDefense();
              const nvProj = this.nivelEncArmadura('protecao_projeteis');
              const finalDmg = Math.max(1, Math.round(rawDmg * (1 - Math.min(0.75, def * 0.042)) * Math.max(0.2, 1 - nvProj * 0.12)));
              this.ultimoAgressorId = f.donoId ?? null;
              this.ultimoAgressorAte = performance.now() + 20000;
              this.applyPlayerDamage(finalDmg, 'Um esqueleto arqueiro derrotou você com uma flecha! 🏹');
            }
            this.scene.remove(f.mesh); descartarGrupo(f.mesh);
            this.flechas.splice(i, 1);
            removeu = true;
          }
        }
      }
      if (removeu) continue;
      f.mesh.position.set(f.x, f.y, f.z);
      if (!f.stuck) {
        f.mesh.lookAt(f.x + f.vx, f.y + f.vy, f.z + f.vz);
      }
    }
  }


  /** Particula quadradinha (chama, fumaca, roxo do VULTROX). */
  private particulaQuadrada(x: number, y: number, z: number, cor: string, escala: number,
    vx: number, vy: number, vz: number, vida: number, grav = -1.2) {
    const dx = x - this.pos.x, dz = z - this.pos.z;
    if (dx * dx + dz * dz > 40 * 40) return;
    const mesh = this.pegarFragmento(cor, true);
    if (!mesh) return;
    mesh.scale.setScalar(escala);
    mesh.position.set(x, y, z);
    this.debrisParticles.push({
      mesh, vx, vy, vz, life: 0, maxLife: vida, grav, escalaBase: escala,
    });
  }

  /** Explosao de particulas roxas (teleporte, morte, invocacao). */
  private explodirRoxo(x: number, y: number, z: number, n = 16) {
    const cores = ['#a855f7', '#c084fc', '#e9d5ff', '#7e22ce'];
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 0.25 + Math.random() * 0.65;
      this.particulaQuadrada(
        x + Math.cos(a) * r, y + Math.random() * 2.1, z + Math.sin(a) * r,
        cores[i % cores.length], 0.45 + Math.random() * 0.5,
        Math.cos(a) * (0.7 + Math.random()), 0.8 + Math.random() * 1.4,
        Math.sin(a) * (0.7 + Math.random()), 0.55 + Math.random() * 0.5, 2.5,
      );
    }
  }

  /** Luzes colocadas no mundo + mao de outro jogador + VULTROX,
   *  com piscina fixa de 5 luzes (2 no modo otimizacao). Varredura
   *  curta de tempos em tempos, nunca todo frame. */
  private atualizarLuzesMundo(dt: number, elapsed: number, seguraTocha: boolean) {
    // Tochas apagadas pelo VULTROX reacendem sozinhas.
    if (this.tochasApagadas.size) {
      const agora = performance.now();
      for (const [chave, ate] of Array.from(this.tochasApagadas.entries())) {
        if (agora < ate) continue;
        this.tochasApagadas.delete(chave);
        const [x, y, z] = chave.split(',').map(Number);
        const atual = this.getBlockAtSemGerar(x, y, z);
        if (ehTochaApagada(atual)) {
          this.setBlockLocal(x, y, z, atual - 5);
          this.sendWs({ type: 'block:set', x, y, z, blockId: atual - 5 });
          this.particulaQuadrada(x + 0.5, y + 0.85, z + 0.5, '#facc15', 0.5, 0, 0.9, 0, 0.4);
        }
      }
    }
    this.luzScanTimer -= dt;
    if (this.luzScanTimer <= 0) {
      this.luzScanTimer = 0.6;
      const px = Math.floor(this.pos.x);
      const py = Math.floor(this.pos.y);
      const pz = Math.floor(this.pos.z);
      const fontes: typeof this.fontesLuz = [];
      for (let dx = -12; dx <= 12; dx++) {
        for (let dz = -12; dz <= 12; dz++) {
          if (dx * dx + dz * dz > 150) continue;
          for (let dy = -6; dy <= 6; dy++) {
            const b = this.getBlockAtSemGerar(px + dx, py + dy, pz + dz);
            if (ehTochaAcesa(b)) fontes.push({ x: px + dx + 0.5, y: py + dy + 0.85, z: pz + dz + 0.5, tipo: 'tocha' });
            else if (b === BLOCK_IDS.LANTERN) fontes.push({ x: px + dx + 0.5, y: py + dy + 0.6, z: pz + dz + 0.5, tipo: 'lampiao' });
            else if (b === BLOCK_IDS.CRISTAL_LUMINOSO && ((px + dx) % 3 === 0) && ((pz + dz) % 3 === 0)) fontes.push({ x: px + dx + 0.5, y: py + dy + 0.7, z: pz + dz + 0.5, tipo: 'cristal' });
            else if (b === BLOCK_IDS.LAVA && ((px + dx) % 3 === 0) && ((pz + dz) % 3 === 0) &&
              this.getBlockAtSemGerar(px + dx, py + dy + 1, pz + dz) === BLOCK_IDS.AIR) {
              fontes.push({ x: px + dx + 0.5, y: py + dy + 1.1, z: pz + dz + 0.5, tipo: 'lava' });
            }
          }
        }
      }
      this.fontesLuz = fontes;
      // Candidatas: fontes do mundo, outros jogadores com tocha/
      // lampiao na mao e o VULTROX (brilho roxo dele).
      type Cand = { x: number; y: number; z: number; cor: number; forca: number; dist: number; decay: number; d: number };
      const cands: Cand[] = fontes.map((f) => ({
        x: f.x, y: f.y, z: f.z,
        // Tocha colocada com a mesma luz viva da mao: laranja
        // quente, mais forte e alcance maior (decay menor).
        cor: f.tipo === 'lava' ? 0xff7a1a : f.tipo === 'lampiao' ? 0xffedd5 : f.tipo === 'cristal' ? 0x67e8f9 : 0xffa63d,
        forca: f.tipo === 'lampiao' ? 2.7 : f.tipo === 'lava' ? 2.5 : f.tipo === 'cristal' ? 2.9 : 3.7,
        dist: f.tipo === 'lampiao' ? 15 : f.tipo === 'lava' ? 14 : 18,
        decay: f.tipo === 'tocha' ? 1.25 : 1.6,
        d: Math.hypot(f.x - this.pos.x, f.y - this.pos.y, f.z - this.pos.z),
      }));
      for (const p of this.remotePlayers.values()) {
        if (ehTochaAcesa(p.heldBlock) || ehTochaAcesa(p.offhandItem) ||
            p.heldBlock === BLOCK_IDS.LANTERN || p.offhandItem === BLOCK_IDS.LANTERN) {
          cands.push({
            x: p.x, y: p.y + 1.45, z: p.z, cor: 0xffa63d, forca: 3.8, dist: 18, decay: 1.25,
            d: Math.hypot(p.x - this.pos.x, p.z - this.pos.z),
          });
        }
      }
      for (const m of this.mobs) {
        if (m.kind === 'vultrox' || m.kind === 'sombra') {
          cands.push({
            x: m.x, y: m.y + 1.5, z: m.z, cor: 0xa855f7,
            forca: m.kind === 'vultrox' ? 2.3 : 1.2, dist: 12, decay: 1.6,
            d: Math.hypot(m.x - this.pos.x, m.z - this.pos.z),
          });
        }
      }
      cands.sort((a, b) => a.d - b.d);
      const teto = this.modoOtimizacao ? 2 : this.luzesMundo.length;
      const escolhidas: Cand[] = [];
      for (const c of cands) {
        if (escolhidas.length >= teto) break;
        if (escolhidas.some((e) => Math.hypot(e.x - c.x, e.y - c.y, e.z - c.z) < 4.5)) continue;
        escolhidas.push(c);
      }
      this.luzesMundo.forEach((luz, i) => {
        const c = escolhidas[i];
        if (!c) { luz.intensity = 0; luz.userData.base = 0; return; }
        luz.position.set(c.x, c.y, c.z);
        luz.color.setHex(c.cor);
        luz.distance = c.dist;
        luz.decay = c.decay;
        luz.userData.base = c.forca;
      });
    }
    // Tremulacao viva das chamas do mundo (cada uma no seu ritmo).
    for (let i = 0; i < this.luzesMundo.length; i++) {
      const luz = this.luzesMundo[i];
      const base = Number(luz.userData.base || 0);
      luz.intensity = base
        ? base * (0.92 + Math.sin(elapsed * 5.1 + i * 1.9) * 0.02 +
            Math.sin(elapsed * 10 + i * 2.7) * 0.08 + Math.sin(elapsed * 23 + i) * 0.05)
        : 0;
    }
    // Chama + fumacinha das tochas colocadas perto e da mao:
    // fagulhas maiores, mais quentes e um pouco mais frequentes
    // (qualidade baixa continua leve, com menos particulas).
    this.chamaTimer -= dt;
    if (this.chamaTimer <= 0 && !this.menuOpen) {
      const poucas = this.modoOtimizacao || this.configRender.particulas === 'baixo';
      this.chamaTimer = poucas ? 0.22 : 0.11;
      const corChama = () => {
        const r = Math.random();
        return r > 0.62 ? '#ff8a1e' : r > 0.28 ? '#ffb020' : '#ffd23e';
      };
      const perto = this.fontesLuz
        .filter((f) => f.tipo === 'tocha' && Math.hypot(f.x - this.pos.x, f.z - this.pos.z) < 16)
        .slice(0, poucas ? 3 : 7);
      for (const f of perto) {
        this.particulaQuadrada(f.x + (Math.random() - 0.5) * 0.14, f.y + 0.12, f.z + (Math.random() - 0.5) * 0.14,
          corChama(), 0.42, (Math.random() - 0.5) * 0.25, 0.9, (Math.random() - 0.5) * 0.25, 0.5);
        if (Math.random() < 0.4) {
          this.particulaQuadrada(f.x, f.y + 0.3, f.z, '#78716c', 0.3,
            (Math.random() - 0.5) * 0.3, 0.95, (Math.random() - 0.5) * 0.3, 0.8);
        }
      }
      if (seguraTocha) {
        const fx = -Math.sin(this.yaw);
        const fz = -Math.cos(this.yaw);
        this.particulaQuadrada(
          this.pos.x + fx * 0.45 + (Math.random() - 0.5) * 0.12,
          this.pos.y + 1.55, this.pos.z + fz * 0.45 + (Math.random() - 0.5) * 0.12,
          corChama(), 0.4,
          (Math.random() - 0.5) * 0.25, 0.95, (Math.random() - 0.5) * 0.25, 0.48,
        );
      }
    }
  }

  /** Raio (em blocos) que tocha/lampião colocado protege do spawn
   *  de mob noturno, igual Minecraft: iluminou em volta, nao nasce. */
  private static readonly RAIO_LUZ_SEGURA_SPAWN = 8;

  /** Há fonte de luz (tocha no chão/parede acesa, lampião, fruta
   *  brilhante, lava) num raio do ponto? Segura spawn de mob
   *  noturno em volta — superfície, caverna e caixa da mob-trap.
   *  Tocha apagada pelo VULTROX nao segura. Le sem gerar chunk. */
  private temLuzPerto(bx: number, by: number, bz: number, raio: number): boolean {
    for (let dx = -raio; dx <= raio; dx++) {
      for (let dy = -4; dy <= 4; dy++) {
        for (let dz = -raio; dz <= raio; dz++) {
          if (dx * dx + dz * dz > raio * raio) continue;
          const b = this.getBlockAtSemGerar(bx + dx, by + dy, bz + dz);
          if (b === BLOCK_IDS.LANTERN || b === BLOCK_IDS.FRUTA_BRILHANTE ||
              b === BLOCK_IDS.CRISTAL_LUMINOSO ||
              b === BLOCK_IDS.LAVA || ehTochaAcesa(b)) return true;
        }
      }
    }
    return false;
  }

  /** Orbezinhos verdes de XP subindo de onde o mob caiu. */
  private particulasXp(x: number, y: number, z: number) {
    for (let i = 0; i < 7; i++) {
      this.particulaQuadrada(
        x + (Math.random() - 0.5) * 0.7, y + Math.random() * 0.4,
        z + (Math.random() - 0.5) * 0.7,
        i % 2 ? '#a3e635' : '#4ade80', 0.13,
        (Math.random() - 0.5) * 0.7, 1.5 + Math.random() * 0.8,
        (Math.random() - 0.5) * 0.7, 0.85,
      );
    }
  }

  /** Escuro de verdade? Teto solido por cima (caixa/plataforma da
   *  mob-trap) ou caverna, sem luz perto. E o que faz mob noturno
   *  spawnar na farm mesmo de dia. */
  private ehEscuroPraSpawn(bx: number, by: number, bz: number): boolean {
    let tetoY = -1;
    for (let y = by + 2; y <= Math.min(WORLD_HEIGHT - 2, by + 5); y++) {
      if (this.isSolidAt(bx, y, bz)) { tetoY = y; break; }
    }
    if (tetoY < 0) return false;
    // Copa de arvore nao e escuro de verdade (de dia embaixo dela
    // nao nasce mob): teto tem que ser fechado 3x3 e sem folha.
    for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
      const b = this.getBlockAt(bx + dx, tetoY, bz + dz);
      if (!this.isSolidAt(bx + dx, tetoY, bz + dz) ||
          b === BLOCK_IDS.LEAVES_GREEN || b === BLOCK_IDS.LEAVES_IPE_YELLOW ||
          b === BLOCK_IDS.LEAVES_IPE_PURPLE) return false;
    }
    return !this.temLuzPerto(bx, by, bz, BrasilWorldEngine.RAIO_LUZ_SEGURA_SPAWN);
  }

  private geradorCd = 0;
  // Mob pequenininho girando dentro do gerador (igual Minecraft),
  // so do gerador mais perto do jogador, pra nao pesar.
  private geradorVisual: { chave: string; kind: NightMobKind; rig: ReturnType<typeof createNightMobModel> } | null = null;

  /** Gerador de monstros da masmorra: com o jogador perto (até 16
   *  blocos) nasce zumbi/esqueleto/aranha em volta dele de tempos
   *  em tempos, igual Minecraft. Quebrar o gerador para tudo;
   *  iluminar a sala com lampião também segura o nascimento. */
  private updateGeradorMasmorra(dt: number) {
    // Gira o mobzinho dentro do gerador todo frame (barato).
    if (this.geradorVisual) {
      this.geradorVisual.rig.group.rotation.y += dt * 2.4;
      this.geradorVisual.rig.animate(performance.now() / 1000, true, false);
    }
    if (this.dimension !== 'overworld' || this.creativeMode || this.morto || this.menuOpen) return;
    this.geradorCd -= dt;
    if (this.geradorCd > 0) return;
    this.geradorCd = 4;
    const px = Math.floor(this.pos.x);
    const py = Math.floor(this.pos.y);
    const pz = Math.floor(this.pos.z);
    if (py > 16) return; // gerador e bem fundo (masmorra/mina)
    let gerador: [number, number, number] | null = null;
    for (let dx = -16; dx <= 16 && !gerador; dx++) {
      for (let dy = -6; dy <= 6 && !gerador; dy++) {
        for (let dz = -16; dz <= 16; dz++) {
          if (this.getBlockAt(px + dx, py + dy, pz + dz) === BLOCK_IDS.GERADOR_MONSTROS) {
            gerador = [px + dx, py + dy, pz + dz];
            break;
          }
        }
      }
    }
    if (!gerador) {
      if (this.geradorVisual) {
        this.scene.remove(this.geradorVisual.rig.group);
        descartarGrupo(this.geradorVisual.rig.group);
        this.geradorVisual = null;
      }
      return;
    }
    const [gx, gy, gz] = gerador;
    // Mina (teia/trilho/tabua em volta) = gerador de ARANHA,
    // igual a mina abandonada do Minecraft; masmorra gira os tres.
    let naMinaGerador = false;
    for (let dx = -3; dx <= 3 && !naMinaGerador; dx++)
      for (let dy = -2; dy <= 2 && !naMinaGerador; dy++)
        for (let dz = -3; dz <= 3; dz++) {
          const bb = this.getBlockAtSemGerar(gx + dx, gy + dy, gz + dz);
          if (bb === BLOCK_IDS.TEIA || bb === BLOCK_IDS.TRILHO ||
              bb === BLOCK_IDS.CARRINHO_BAU) { naMinaGerador = true; break; }
        }
    // Mob girando dentro da grade, igual Minecraft.
    const chaveGerador = `${gx},${gy},${gz}`;
    if (!this.geradorVisual || this.geradorVisual.chave !== chaveGerador) {
      if (this.geradorVisual) {
        this.scene.remove(this.geradorVisual.rig.group);
        descartarGrupo(this.geradorVisual.rig.group);
      }
      const kindVisual: NightMobKind = naMinaGerador ? 'spider' : 'zombie';
      const rig = createNightMobModel(kindVisual);
      rig.group.scale.setScalar(0.42);
      rig.group.position.set(gx + 0.5, gy + 0.18, gz + 0.5);
      this.scene.add(rig.group);
      this.geradorVisual = { chave: chaveGerador, kind: kindVisual, rig };
    }
    // Farm de verdade (Gilberto 18/12: spawner dificil de achar
    // pra fazer farm): perto do gerador ele solta ate 3-4 mobs
    // por vez, com teto de mobs em volta e descanso entre levas.
    // Iluminar em volta (lampiao/tocha) segura, igual Minecraft.
    if (this.temLuzPerto(gx, gy, gz, 6)) return;
    const pertoDoGerador = this.mobs.filter((m) =>
      Math.hypot(m.x - gx, m.z - gz) < 11 && Math.abs(m.y - gy) < 6).length;
    if (pertoDoGerador >= 8 || this.mobs.length >= 14) return;
    const leva = naMinaGerador ? 4 : 3;
    let nascidos = 0;
    for (let t = 0; t < 20 && nascidos < leva; t++) {
      const sx = gx + Math.floor(Math.random() * 9) - 4;
      const sz = gz + Math.floor(Math.random() * 9) - 4;
      for (let y = gy + 2; y >= gy - 3; y--) {
        if (this.isSolidAt(sx, y, sz) && !this.isSolidAt(sx, y + 1, sz) &&
            !this.isSolidAt(sx, y + 2, sz) &&
            !this.temLuzPerto(sx, y + 1, sz, 6)) {
          const kind: NightMobKind = naMinaGerador && Math.random() < 0.75 ? 'spider'
            : (['zombie', 'skeleton', 'spider'] as NightMobKind[])[this.cicloMobCaverna++ % 3];
          const maxHp = kind === 'spider' ? 14 : kind === 'skeleton' ? 16 : 20;
          const rig = createNightMobModel(kind);
          rig.group.position.set(sx + 0.5, y + 1, sz + 0.5);
          this.scene.add(rig.group);
          this.mobs.push({
            id: `mob-${Math.random().toString(36).slice(2, 9)}`,
            kind, rig, x: sx + 0.5, y: y + 1, z: sz + 0.5,
            yaw: 0, hp: maxHp, maxHp, vx: 0, vz: 0,
            attackCd: 0, hitFlashUntil: 0, burnTimer: 0,
          });
          nascidos++;
          break;
        }
      }
    }
    if (nascidos > 0) this.geradorCd = 14; // descanso entre levas
  }

  /** Cria o VULTROX ou uma sombra dele ja flutuando. */
  private criarVultrox(kind: 'vultrox' | 'sombra', x: number, y: number, z: number, donoId?: string): NightMobEntity {
    const rig = createNightMobModel(kind);
    rig.group.position.set(x, y, z);
    this.scene.add(rig.group);
    const maxHp = kind === 'vultrox' ? 160 : 8; // chefe forte (foto 17/12)
    const mob: NightMobEntity = {
      id: `${kind}-${Math.random().toString(36).slice(2, 9)}`,
      kind, rig, x, y, z,
      yaw: Math.atan2(this.pos.x - x, this.pos.z - z),
      hp: maxHp, maxHp, vx: 0, vz: 0,
      attackCd: 0, hitFlashUntil: 0, burnTimer: 0,
      habilidadeCd: 6, teleporteCd: 5, gritoCd: 3,
      sombrasCd: 10, apagarTochaCd: 4, ataqueAnim: 0,
      donoSombraId: donoId,
    };
    this.mobs.push(mob);
    return mob;
  }

  /** Teletransporte roxo: some e reaparece perto do jogador, em
   *  lugar seguro (nunca lava, agua funda, vazio ou dentro da vila). */
  private teleportarVultrox(m: NightMobEntity): boolean {
    for (let t = 0; t < 24; t++) {
      const a = Math.random() * Math.PI * 2;
      const dist = 4 + Math.random() * 3.5;
      const nx = this.pos.x + Math.cos(a) * dist;
      const nz = this.pos.z + Math.sin(a) * dist;
      if (this.dimension === 'overworld' && dentroDaVilaProtegida(nx, nz)) continue;
      const gy = this.getWalkableGroundYStrict(nx, nz, this.pos.y + 1.5);
      if (gy === null) continue;
      const bx = Math.floor(nx); const bz = Math.floor(nz);
      let livre = true;
      for (let dy = 0; dy <= 3; dy++) {
        const b = this.getBlockAt(bx, Math.floor(gy) + dy, bz);
        if (BLOCK_DEFS[b]?.solid || b === BLOCK_IDS.LAVA || b === BLOCK_IDS.WATER) { livre = false; break; }
      }
      if (!livre) continue;
      this.explodirRoxo(m.x, m.y, m.z, 18);
      m.x = nx; m.z = nz; m.y = gy + 0.42; m.vx = 0; m.vz = 0;
      m.yaw = Math.atan2(this.pos.x - m.x, this.pos.z - m.z);
      m.rig.group.position.set(m.x, m.y, m.z);
      this.explodirRoxo(m.x, m.y, m.z, 18);
      soundEngine.playVultroxTeleporte();
      return true;
    }
    return false;
  }

  /** Habilidades do VULTROX com recarga (uma de cada vez, sem travar). */
  private habilidadesVultrox(m: NightMobEntity, dt: number, distPlayer: number) {
    const agora = performance.now();
    m.habilidadeCd = Math.max(0, (m.habilidadeCd || 0) - dt);
    m.teleporteCd = Math.max(0, (m.teleporteCd || 0) - dt);
    m.gritoCd = Math.max(0, (m.gritoCd || 0) - dt);
    m.sombrasCd = Math.max(0, (m.sombrasCd || 0) - dt);
    m.apagarTochaCd = Math.max(0, (m.apagarTochaCd || 0) - dt);
    m.ataqueAnim = Math.max(0, (m.ataqueAnim || 0) - dt * 2.2);
    // Invisibilidade e barreira: liga/desliga no rig so na troca.
    const invisivel = agora < (m.invisivelAte || 0);
    if (invisivel !== Boolean(m.invisivelAtivo)) {
      m.invisivelAtivo = invisivel;
      m.rig.setInvisivel?.(invisivel);
    }
    const barreira = agora < (m.barreiraAte || 0);
    if (barreira !== Boolean(m.barreiraAtiva)) {
      m.barreiraAtiva = barreira;
      m.rig.setBarreira?.(barreira);
    }
    if (distPlayer > 28 || this.creativeMode || this.modoEspectador || this.morto) return; // chefe: raio maior, nunca infinito
    // Apagar tochas proximas (reacendem sozinhas em 8 s).
    if ((m.apagarTochaCd || 0) <= 0) {
      m.apagarTochaCd = 9;
      let apagou = 0;
      const bx = Math.floor(m.x); const by = Math.floor(m.y); const bz = Math.floor(m.z);
      for (let dx = -8; dx <= 8 && apagou < 6; dx++) {
        for (let dz = -8; dz <= 8 && apagou < 6; dz++) {
          for (let dy = -3; dy <= 3 && apagou < 6; dy++) {
            const b = this.getBlockAtSemGerar(bx + dx, by + dy, bz + dz);
            if (!ehTochaAcesa(b)) continue;
            this.setBlockLocal(bx + dx, by + dy, bz + dz, b + 5);
            this.sendWs({ type: 'block:set', x: bx + dx, y: by + dy, z: bz + dz, blockId: b + 5 });
            this.tochasApagadas.set(`${bx + dx},${by + dy},${bz + dz}`, agora + 8000);
            this.particulaQuadrada(bx + dx + 0.5, by + dy + 0.9, bz + dz + 0.5,
              '#a855f7', 0.5, 0, 0.7, 0, 0.6);
            apagou++;
          }
        }
      }
      if (apagou > 0 && distPlayer < 18) {
        this.callbacks.onPlayerStatusMsg?.('👾 O VULTROX apagou as tochas perto dele! Elas reacendem em alguns segundos...');
        this.luzScanTimer = Math.min(this.luzScanTimer, 0.05);
      }
    }
    // Grito sombrio: assusta os animais proximos (fogem).
    if ((m.gritoCd || 0) <= 0 && distPlayer < 24) {
      m.gritoCd = 15;
      soundEngine.playVultroxGrito();
      this.explodirRoxo(m.x, m.y + 1.2, m.z, 8);
      for (const an of this.animals) {
        if (an.morto || an.domado) continue;
        if (Math.hypot(an.x - m.x, an.z - m.z) < 18) {
          an.fleeTimer = 3.2;
          an.fleeX = an.x - m.x;
          an.fleeZ = an.z - m.z;
        }
      }
      if (distPlayer < 16) {
        this.olharAmaldicoadoAte = agora + 1600;
        this.pushHudSnapshot(true);
      }
    }
    // Invocar sombras: no maximo 3, fracas.
    if ((m.sombrasCd || 0) <= 0 && distPlayer < 22) {
      m.sombrasCd = 26;
      const vivas = this.mobs.filter((s) => s.donoSombraId === m.id).length;
      for (let i = vivas; i < Math.min(3, vivas + 2); i++) {
        const a = Math.random() * Math.PI * 2;
        const sx = m.x + Math.cos(a) * 1.8;
        const sz = m.z + Math.sin(a) * 1.8;
        const gy = this.getWalkableGroundYStrict(sx, sz, m.y + 1) ?? m.y;
        const sombra = this.criarVultrox('sombra', sx, gy + 0.35, sz, m.id);
        this.explodirRoxo(sombra.x, sombra.y, sombra.z, 10);
      }
      if (distPlayer < 18) {
        this.callbacks.onPlayerStatusMsg?.('👾 O VULTROX invocou sombras para acompanhar ele!');
      }
    }
    // Ciclo: invisibilidade OU barreira OU teleporte de aproximacao.
    if ((m.habilidadeCd || 0) <= 0 && distPlayer < 24) {
      m.habilidadeCd = 13;
      if (m.hp < m.maxHp * 0.55 && !barreira) {
        m.barreiraAte = agora + 4200;
        this.callbacks.onPlayerStatusMsg?.('🛡️ Proteção sombria: o VULTROX levantou uma barreira roxa!');
      } else if (!invisivel && Math.random() < 0.55) {
        m.invisivelAte = agora + 4200;
        this.explodirRoxo(m.x, m.y, m.z, 14);
        if (distPlayer < 18) {
          this.callbacks.onPlayerStatusMsg?.('👾 O VULTROX ficou invisível... os olhos roxos entregam ele!');
        }
      } else if ((m.teleporteCd || 0) <= 0 && distPlayer > 7) {
        m.teleporteCd = 8;
        this.teleportarVultrox(m);
      }
    }
  }

  /** Cria um Guardiao Caipira guardando os aldeoes perto daqui. */
  private criarGuardiaoCaipira(homeX: number, homeZ: number, nivel = 1) {
    const rig = createGuardiaoCaipiraModel();
    const y = this.findSpawnGroundY(homeX, homeZ);
    rig.group.position.set(homeX, y, homeZ);
    this.scene.add(rig.group);
    const maxHp = 120 + (nivel - 1) * 60;
    this.guardioes.push({
      rig, x: homeX, y, z: homeZ, yaw: 0,
      hp: maxHp, maxHp, nivel,
      homeX, homeZ, attackCd: 0,
      aggroJogadorAte: 0, hitFlashUntil: 0, ataqueAnim: 0,
      vagarTimer: 2, targetX: homeX, targetZ: homeZ,
    });
    return this.guardioes[this.guardioes.length - 1];
  }

  /**
   * Guardiao Caipira (regras do Gilberto): fica perto dos aldeoes e
   * protege; ataca sozinho zumbi/esqueleto/aranha/sombra perto deles;
   * NAO ataca jogador pacifico — so considera inimigo quem atacar
   * primeiro. Se o jogador bater, persegue e ataca ate o jogador se
   * afastar bem ou ser derrotado; depois de um tempo sem ser atacado,
   * acalma e volta a proteger os aldeoes.
   */
  private updateGuardioes(dt: number, elapsed: number) {
    if (this.menuOpen) return;
    const agora = performance.now();
    for (const g of this.guardioes) {
      const distJogador = Math.hypot(this.pos.x - g.x, this.pos.z - g.z);
      const visivel = this.dimension === 'overworld' && !this.servidor && distJogador < this.distanciaCulling;
      g.rig.group.visible = visivel;
      if (!visivel) continue;
      g.attackCd = Math.max(0, g.attackCd - dt);
      g.ataqueAnim = Math.max(0, g.ataqueAnim - dt * 2.2);
      const dano = 9 + (g.nivel - 1) * 5;

      // Alvo: jogador que provocou (aggro dentro do prazo e nao longe
      // demais) OU mob hostil perto dos aldeoes/casa dele.
      const aggroJogador = agora < g.aggroJogadorAte && !this.morto && distJogador < 20; // afastou, acalma e volta
      let alvoMob: NightMobEntity | null = null;
      let melhorDistMob = 26;
      if (!aggroJogador) {
        for (const m of this.mobs) {
          if (m.kind !== 'zombie' && m.kind !== 'skeleton' && m.kind !== 'spider' && m.kind !== 'sombra') continue;
          const dCasa = Math.hypot(m.x - g.homeX, m.z - g.homeZ);
          const dGuardiao = Math.hypot(m.x - g.x, m.z - g.z);
          if (dCasa < 30 && dGuardiao < melhorDistMob) { melhorDistMob = dGuardiao; alvoMob = m; }
        }
      }

      let destinoX = g.targetX;
      let destinoZ = g.targetZ;
      let velocidade = 1.7;
      let andando = false;
      if (aggroJogador) {
        destinoX = this.pos.x; destinoZ = this.pos.z; velocidade = 4.6;
        if (distJogador < 2.6 && g.attackCd <= 0) {
          g.attackCd = 1.1;
          g.ataqueAnim = 1;
          this.applyPlayerDamage(dano, 'O Guardião Caipira te derrotou! Ele só ataca quem provoca ele primeiro. 🌾');
          const kb = 7;
          const dx = (this.pos.x - g.x) / Math.max(0.1, distJogador);
          const dz = (this.pos.z - g.z) / Math.max(0.1, distJogador);
          this.vel.x += dx * kb; this.vel.z += dz * kb; this.vel.y = Math.max(this.vel.y, 4.5);
          soundEngine.playHitMob();
        }
      } else if (alvoMob) {
        destinoX = alvoMob.x; destinoZ = alvoMob.z; velocidade = 4.2;
        if (melhorDistMob < 2.7 && g.attackCd <= 0) {
          g.attackCd = 1.0;
          g.ataqueAnim = 1;
          this.aplicarDanoMob(alvoMob, dano + 4);
          soundEngine.playHitMob();
        }
      } else {
        // Patrulha perto dos aldeoes (casa dele)
        g.vagarTimer -= dt;
        if (g.vagarTimer <= 0 || Math.hypot(g.targetX - g.x, g.targetZ - g.z) < 0.6) {
          const a = Math.random() * Math.PI * 2;
          const r = 2 + Math.random() * 7;
          g.targetX = g.homeX + Math.cos(a) * r;
          g.targetZ = g.homeZ + Math.sin(a) * r;
          g.vagarTimer = 3 + Math.random() * 4;
        }
        destinoX = g.targetX; destinoZ = g.targetZ;
      }

      const dx = destinoX - g.x;
      const dz = destinoZ - g.z;
      const dist = Math.hypot(dx, dz);
      const alcanceParar = aggroJogador || alvoMob ? 2.0 : 0.5;
      if (dist > alcanceParar) {
        g.yaw = Math.atan2(dx, dz);
        const passo = Math.min(dist - alcanceParar + 0.4, velocidade * dt);
        const nx = g.x + (dx / dist) * passo;
        const nz = g.z + (dz / dist) * passo;
        const stepY = this.tryEntityStepY(nx, nz, g.y, g.y, 0.42, { atualX: g.x, atualZ: g.z });
        if (stepY !== null) { g.x = nx; g.z = nz; g.y = stepY; andando = true; }
        else {
          const slideX = this.tryEntityStepY(nx, g.z, g.y, g.y, 0.42, { atualX: g.x, atualZ: g.z });
          const slideZ = slideX === null ? this.tryEntityStepY(g.x, nz, g.y, g.y, 0.42, { atualX: g.x, atualZ: g.z }) : null;
          if (slideX !== null) { g.x = nx; g.y = slideX; andando = true; }
          else if (slideZ !== null) { g.z = nz; g.y = slideZ; andando = true; }
        }
      } else if (aggroJogador || alvoMob) {
        g.yaw = Math.atan2(dx, dz);
      }
      if (andando) g.y = this.getWalkableGroundYStrict(g.x, g.z, g.y) ?? g.y;
      g.rig.group.position.set(g.x, g.y, g.z);
      g.rig.group.rotation.y = g.yaw;
      g.rig.animate(elapsed, andando, agora < g.hitFlashUntil, g.ataqueAnim);
    }
  }

  /** Invoca um mob hostil num lugar (comando/teste do guardiao). */
  private criarMobTeste(kind: NightMobKind, x: number, y: number, z: number) {
    const maxHp = kind === 'farao' ? 320 : kind === 'mumia' ? 100 : kind === 'spider' ? 14 : kind === 'skeleton' ? 16 : 20;
    const rig = createNightMobModel(kind);
    rig.group.position.set(x, y, z);
    this.scene.add(rig.group);
    this.mobs.push({
      id: `mob-${Math.random().toString(36).slice(2, 9)}`,
      kind, rig, x, y, z, yaw: 0, hp: maxHp, maxHp,
      vx: 0, vz: 0, attackCd: 0, hitFlashUntil: 0, burnTimer: 0,
    });
  }

  /** Jogador bateu no guardiao: ele fica agressivo com quem atacou. */
  private baterGuardiao(g: (typeof this.guardioes)[number], dmg: number) {
    g.hp -= dmg;
    g.hitFlashUntil = performance.now() + 220;
    g.aggroJogadorAte = performance.now() + 25000;
    soundEngine.playHitMob();
    if (g.hp <= 0) {
      this.scene.remove(g.rig.group);
      this.guardioes = this.guardioes.filter((x) => x !== g);
      this.spawnDroppedItem(ITEM_IDS.MINERIO_CAIPIRA, 2 + g.nivel, g.x, g.y + 1.2, g.z, 0.2, 2.4, 0.1, true);
      this.spawnDroppedItem(ITEM_IDS.GOLD_INGOT, 3, g.x, g.y + 1.4, g.z, -0.2, 2.4, -0.1, true);
      this.callbacks.onPlayerStatusMsg?.('🌾 O Guardião Caipira caiu! Ele dropou Minério Caipira e ouro. Cria outro com o Escudo Caipira perto dos aldeões.');
      // Um novo guardiao volta a guardar a vila depois de um tempo
      const { homeX, homeZ } = g;
      window.setTimeout(() => {
        if (!this.guardioes.some((x) => x.homeX === homeX && x.homeZ === homeZ)) {
          this.criarGuardiaoCaipira(homeX, homeZ);
        }
      }, 60000);
    } else {
      this.callbacks.onPlayerStatusMsg?.('🌾 O Guardião Caipira ficou agressivo! Ele só ataca quem provoca primeiro — se afasta que ele acalma.');
    }
  }

  // ===== BAU GUARDIAO (imagem do Gilberto, 15/12) =====
  private static BAU_GUARDIAO_STATS: Record<BauGuardiaoTipo, { hp: number; dano: number }> = {
    ouro: { hp: 400, dano: 15 },
    cristal: { hp: 340, dano: 13 },
    lava: { hp: 460, dano: 17 },
    sombrio: { hp: 380, dano: 14 },
  };

  private temChaveGuardiaoNaMao(): boolean {
    return this.heldBlock === ITEM_IDS.CHAVE_GUARDIAO
      || this.offhandItem === ITEM_IDS.CHAVE_GUARDIAO;
  }

  /** Bau lendario trancado: so abre com a chave na mao. Forcar sem
   *  chave acorda o MODO FURIA do guardiao daquele bau. */
  private tentarAbrirBauGuardiao(bauKey: string): boolean {
    const partes = bauKey.split(':');
    if (partes[0] !== 'overworld' || !partes[1]) return true;
    const [x, y, z] = partes[1].split(',').map(Number);
    const site = BAUS_GUARDIAO.find((s) => s.bau.x === x && s.bau.y === y && s.bau.z === z);
    if (!site) return true;
    if (this.creativeMode || this.temChaveGuardiaoNaMao()) {
      this.semearLootBauGuardiao(bauKey, site.tipo);
      this.callbacks.onPlayerStatusMsg?.(`🔑 A Chave do Baú Guardião destrancou o baú lendário do ${site.nome}!`);
      return true;
    }
    const g = this.bauGuardioes.find((b) => b.tipo === site.tipo);
    if (g) {
      g.furiaAte = performance.now() + 30000;
      g.provocadoAte = performance.now() + 30000;
      soundEngine.playHitMob();
    }
    this.callbacks.onPlayerStatusMsg?.(
      `🔒 BAÚ LENDÁRIO TRANCADO! Só abre com a Chave do Baú Guardião na mão — derrota o ${site.nome} pra pegar a chave. Ele entrou em MODO FÚRIA! 🔥`);
    return false;
  }

  private semearLootBauGuardiao(bauKey: string, tipo: BauGuardiaoTipo): void {
    const chave = `brasilcraft_bau_guardiao_${this.worldId}`;
    let semeados: string[] = [];
    try {
      const raw = localStorage.getItem(chave);
      if (raw) semeados = JSON.parse(raw) as string[];
    } catch { /* segue */ }
    if (semeados.includes(bauKey)) return;
    semeados.push(bauKey);
    try { localStorage.setItem(chave, JSON.stringify(semeados)); } catch { /* cheio */ }
    const atual = { ...(this.bausGuardados.get(bauKey) || {}) };
    const por = (id: number, qtd: number) => { atual[id] = (atual[id] || 0) + qtd; };
    por(ITEM_IDS.DIAMOND, tipo === 'lava' ? 8 : 6);
    por(ITEM_IDS.EMERALD, 6);
    por(ITEM_IDS.GOLD_COIN, 120);
    por(ITEM_IDS.GOLD_INGOT, 10);
    por(ITEM_IDS.MACA_DOURADA, 3);
    por(ITEM_IDS.POCAO_CURAR, 2);
    if (tipo === 'ouro') { por(ITEM_IDS.PEITORAL_DOURADO_LENDARIO, 1); por(ITEM_IDS.CRISTAL_ESTELAR, 4); }
    if (tipo === 'cristal') { por(ITEM_IDS.CRISTAL_ESTELAR, 10); por(ITEM_IDS.TOPAZ, 6); }
    if (tipo === 'lava') { por(ITEM_IDS.ESPADA_LENDARIA_TROVAO, 1); por(ITEM_IDS.CRISTAL_ESTELAR, 4); }
    if (tipo === 'sombrio') { por(ITEM_IDS.ESPADA_CAPITAO, 1); por(ITEM_IDS.CRISTAL_ESTELAR, 6); }
    this.bausGuardados.set(bauKey, atual);
    this.salvarBaus();
  }

  private baterBauGuardiao(g: (typeof this.bauGuardioes)[number], dmg: number) {
    g.hp -= dmg;
    g.hitFlashUntil = performance.now() + 220;
    g.provocadoAte = performance.now() + 30000;
    if (g.hp < g.maxHp * 0.35) g.furiaAte = Math.max(g.furiaAte, performance.now() + 20000);
    soundEngine.playHitMob();
    if (g.hp <= 0) {
      this.scene.remove(g.rig.group);
      this.bauGuardioes = this.bauGuardioes.filter((x) => x !== g);
      this.bauGuardiaoRespawn.set(g.tipo, performance.now() + 5 * 60 * 1000);
      this.spawnDroppedItem(ITEM_IDS.CHAVE_GUARDIAO, 1, g.x, g.y + 1.4, g.z, 0.15, 2.6, 0.1, true);
      this.spawnDroppedItem(ITEM_IDS.DIAMOND, 3, g.x, g.y + 1.2, g.z, -0.2, 2.4, -0.1, true);
      this.spawnDroppedItem(ITEM_IDS.GOLD_COIN, 50, g.x, g.y + 1.6, g.z, 0.1, 2.8, -0.15, true);
      this.callbacks.onPlayerStatusMsg?.(
        `👑 ${g.nome} DERROTADO! Ele dropou a Chave do Baú Guardião — pega, bota na mão e abre o baú lendário!`);
    } else {
      this.callbacks.onPlayerStatusMsg?.(
        `💎 ${g.nome}: ${Math.max(0, Math.ceil(g.hp))}/${g.maxHp} HP — ele protege o baú lendário!`);
    }
  }

  private updateBauGuardioes(dt: number, elapsed: number) {
    if (this.menuOpen) return;
    const agora = performance.now();
    // Nasce quando o jogador chega perto do posto (leve: max 1 por
    // tipo, e so anima de perto).
    if (this.dimension === 'overworld' && !this.servidor) {
      for (const site of BAUS_GUARDIAO) {
        if (this.bauGuardioes.some((g) => g.tipo === site.tipo)) continue;
        if (agora < (this.bauGuardiaoRespawn.get(site.tipo) || 0)) continue;
        const d = Math.hypot(this.pos.x - site.bau.x, this.pos.z - site.bau.z);
        if (d > 48) continue;
        const stats = BrasilWorldEngine.BAU_GUARDIAO_STATS[site.tipo];
        const rig = createBauGuardiaoModel(site.tipo);
        rig.group.position.set(site.guarda.x, site.guarda.y, site.guarda.z);
        this.scene.add(rig.group);
        this.bauGuardioes.push({
          rig, tipo: site.tipo, nome: site.nome,
          x: site.guarda.x, y: site.guarda.y, z: site.guarda.z, yaw: 0,
          hp: stats.hp, maxHp: stats.hp, dano: stats.dano,
          bau: { ...site.bau }, casa: { ...site.guarda },
          attackCd: 0, hitFlashUntil: 0, ataqueAnim: 0,
          furiaAte: 0, provocadoAte: 0, avisado: false,
        });
      }
    }
    for (const g of this.bauGuardioes) {
      const distJogador = Math.hypot(this.pos.x - g.x, this.pos.z - g.z);
      const visivel = this.dimension === 'overworld' && !this.servidor && distJogador < this.distanciaCulling;
      g.rig.group.visible = visivel;
      if (!visivel) continue;
      g.attackCd = Math.max(0, g.attackCd - dt);
      g.ataqueAnim = Math.max(0, g.ataqueAnim - dt * 2.0);
      const furia = agora < g.furiaAte;
      const distBauJogador = Math.hypot(this.pos.x - g.bau.x, this.pos.z - g.bau.z);
      if (!g.avisado && distBauJogador < 16) {
        g.avisado = true;
        this.callbacks.onPlayerStatusMsg?.(
          `💎 ${g.nome} (${g.maxHp} HP) guarda o baú lendário! Sem a chave na mão, ele ataca quem chega perto.`);
      }
      // Alvo: monstro perto do bau, ou jogador sem chave perto do
      // bau / que provocou / forcou o bau (furia).
      let alvoMob: NightMobEntity | null = null;
      let melhorMob = 14;
      for (const m of this.mobs) {
        if (m.kind !== 'zombie' && m.kind !== 'skeleton' && m.kind !== 'spider' && m.kind !== 'sombra') continue;
        const dBau = Math.hypot(m.x - g.bau.x, m.z - g.bau.z);
        const dG = Math.hypot(m.x - g.x, m.z - g.z);
        if (dBau < 12 && dG < melhorMob) { melhorMob = dG; alvoMob = m; }
      }
      const jogadorAlvo = !this.morto && !this.creativeMode && !this.modoEspectador
        && !this.temChaveGuardiaoNaMao()
        && (agora < g.provocadoAte || distBauJogador < 9)
        && distJogador < 22; // afastou do bau/guardiao, para de perseguir
      let destinoX = g.casa.x;
      let destinoZ = g.casa.z;
      let velocidade = furia ? 3.4 : 1.9; // lento, furia mais rapido
      let andando = false;
      if (jogadorAlvo) {
        destinoX = this.pos.x; destinoZ = this.pos.z;
        velocidade = furia ? 4.4 : 3.1;
        if (distJogador < 2.9 && Math.abs(this.pos.y - g.y) < 3 && g.attackCd <= 0 && this.damageCooldown <= 0) {
          g.attackCd = furia ? 0.95 : 1.25;
          g.ataqueAnim = 1;
          this.damageCooldown = 0.65;
          const rawDmg = g.dano + (furia ? 3 : 0);
          if (this.escudoBloqueiaDeFrente(g.x - this.pos.x, g.z - this.pos.z)) {
            soundEngine.playShieldBlock();
            const blocked = Math.max(0, Math.floor(rawDmg * 0.2));
            if (blocked > 0) this.applyPlayerDamage(blocked, `O ${g.nome} te derrotou defendendo o baú lendário! 💎`);
            this.callbacks.onPlayerStatusMsg?.('🛡️ Escudo bloqueou o golpe do Baú Guardião!');
          } else {
            const def = this.getTotalDefense();
            const finalDmg = Math.max(1, Math.round(rawDmg * (1 - Math.min(0.75, def * 0.042))));
            this.applyPlayerDamage(finalDmg, `O ${g.nome} te derrotou defendendo o baú lendário! 💎`);
          }
          const kb = 8;
          const dx = (this.pos.x - g.x) / Math.max(0.1, distJogador);
          const dz = (this.pos.z - g.z) / Math.max(0.1, distJogador);
          this.vel.x += dx * kb; this.vel.z += dz * kb;
          this.vel.y = Math.max(this.vel.y, 4.5);
          soundEngine.playHitMob();
        }
      } else if (alvoMob) {
        destinoX = alvoMob.x; destinoZ = alvoMob.z;
        velocidade = furia ? 4.0 : 2.9;
        if (melhorMob < 3.0 && g.attackCd <= 0) {
          g.attackCd = 1.0;
          g.ataqueAnim = 1;
          this.aplicarDanoMob(alvoMob, g.dano);
          soundEngine.playHitMob();
        }
      }
      const dx = destinoX - g.x;
      const dz = destinoZ - g.z;
      const dist = Math.hypot(dx, dz);
      const parar = jogadorAlvo || alvoMob ? 2.2 : 0.4;
      if (dist > parar) {
        g.yaw = Math.atan2(dx, dz);
        const passo = Math.min(dist - parar + 0.4, velocidade * dt);
        const nx = g.x + (dx / dist) * passo;
        const nz = g.z + (dz / dist) * passo;
        const stepY = this.tryEntityStepY(nx, nz, g.y, g.y, 0.42, { atualX: g.x, atualZ: g.z });
        if (stepY !== null) { g.x = nx; g.z = nz; g.y = stepY; andando = true; }
        else {
          const slideX = this.tryEntityStepY(nx, g.z, g.y, g.y, 0.42, { atualX: g.x, atualZ: g.z });
          const slideZ = slideX === null ? this.tryEntityStepY(g.x, nz, g.y, g.y, 0.42, { atualX: g.x, atualZ: g.z }) : null;
          if (slideX !== null) { g.x = nx; g.y = slideX; andando = true; }
          else if (slideZ !== null) { g.z = nz; g.y = slideZ; andando = true; }
        }
      } else if (jogadorAlvo || alvoMob) {
        g.yaw = Math.atan2(dx, dz);
      } else {
        // Parado guardando: encara quem chega perto do bau.
        g.yaw = Math.atan2(this.pos.x - g.x, this.pos.z - g.z);
      }
      if (andando) g.y = this.getWalkableGroundYStrict(g.x, g.z, g.y) ?? g.y;
      g.rig.group.position.set(g.x, g.y, g.z);
      g.rig.group.rotation.y = g.yaw;
      g.rig.animate(elapsed, andando, agora < g.hitFlashUntil, g.ataqueAnim, furia);
    }
  }

  /** Chao livre perto do jogador pra nascer mob/inscrito da live:
   * em volta dele (4 a 7 blocos), nunca dentro de bloco/lava. */
  private lugarPertoDoJogador(): { x: number; y: number; z: number } | null {
    for (let t = 0; t < 28; t++) {
      const ang = Math.random() * Math.PI * 2;
      const dist = 3.5 + Math.random() * 4;
      const sx = this.pos.x + Math.sin(ang) * dist;
      const sz = this.pos.z + Math.cos(ang) * dist;
      const gy = this.getWalkableGroundYStrict(sx, sz, this.pos.y + 1.5);
      if (gy === null || Math.abs(gy - this.pos.y) > 4) continue;
      const bx = Math.floor(sx); const bz = Math.floor(sz);
      if (this.getBlockAt(bx, Math.floor(gy), bz) === BLOCK_IDS.LAVA) continue;
      if (this.isSolidAt(bx, Math.floor(gy) + 1, bz)) continue;
      return { x: sx, y: gy, z: sz };
    }
    return null;
  }

  /** LIVE DO YOUTUBE DENTRO DO JOGO (pedido do Gilberto 17/12,
   * 'dentro do jogo, nao na tela'): nasce a quantidade exata de
   * mobs DE VERDADE no mundo, no chao perto do jogador, andando e
   * atacando como os mobs normais, com o nome de quem chamou em
   * cima da cabeca no mundo 3D. Nada de mob por cima da tela.
   * Inscricao 2 zumbis, like 3 esqueletos, compartilhamento
   * 4 faraos, mensagem no chat 4 pela palavra. */
  public spawnMobsLive(
    kind: 'zombie' | 'skeleton' | 'spider' | 'mumia' | 'farao',
    quantidade: number,
    nome: string,
  ): number {
    let nascidos = 0;
    for (let i = 0; i < quantidade; i++) {
      if (this.spawnMobLive(kind, nome)) nascidos++;
    }
    return nascidos;
  }

  public spawnMobLive(
    kind: 'zombie' | 'skeleton' | 'spider' | 'mumia' | 'farao',
    nomeLive?: string,
  ): boolean {
    // Teto de mobs da live vivos: remove os mais antigos.
    while (this.mobsLiveIds.length >= 20) {
      const velhoId = this.mobsLiveIds.shift()!;
      const idx = this.mobs.findIndex((m) => m.id === velhoId);
      if (idx >= 0) {
        this.scene.remove(this.mobs[idx].rig.group);
        descartarGrupo(this.mobs[idx].rig.group);
        this.mobs.splice(idx, 1);
      }
    }
    if (this.mobs.length >= 28) return false;
    // Escrever FARA0/PIRAMIDE no chat chama o FARAO SUPREMO da
    // piramide (o mesmo
    // chefao que ja existe, sem duplicar sistema): so um por vez.
    const lugar = this.lugarPertoDoJogador();
    if (!lugar) return false;
    const maxHp = kind === 'farao' ? 320 : kind === 'mumia' ? 100 : kind === 'spider' ? 14 : kind === 'skeleton' ? 16 : 20;
    const rig = createNightMobModel(kind);
    if (nomeLive) {
      const placa = criarPlacaNomeLive(nomeLive);
      if (kind === 'farao') placa.position.y = 3.1;
      if (kind === 'spider') placa.position.y = 1.25;
      rig.group.add(placa);
    }
    rig.group.position.set(lugar.x, lugar.y, lugar.z);
    this.scene.add(rig.group);
    const idLive = `live-${kind}-${Math.random().toString(36).slice(2, 9)}`;
    this.mobsLiveIds.push(idLive);
    this.mobs.push({
      id: idLive,
      kind, rig, x: lugar.x, y: lugar.y, z: lugar.z,
      yaw: Math.atan2(this.pos.x - lugar.x, this.pos.z - lugar.z),
      hp: maxHp, maxHp, vx: 0, vz: 0,
      attackCd: 0, hitFlashUntil: 0, burnTimer: 0, ataqueAnim: 0, chamarCd: 18,
      nomeLive: nomeLive || undefined,
    });
    this.explodirRoxo(lugar.x, lugar.y + 1, lugar.z, kind === 'farao' ? 30 : 10);
    return true;
  }

  /** LIVE DO YOUTUBE: inscricao chama o INSCRITO — personagem novo
   * de camisa vermelha com play/sininho, placa INSCRITO e o nome de
   * quem se inscreveu na cabeca. Segue o jogador comemorando por
   * ~90 segundos e some em particulas. */
  public spawnInscritoLive(nomeBruto: string): boolean {
    const nome = (nomeBruto || 'Novo inscrito').trim().slice(0, 24) || 'Novo inscrito';
    const lugar = this.lugarPertoDoJogador();
    if (!lugar) return false;
    // No maximo 6 inscritos de uma vez (celular leve): o mais
    // antigo some pra dar lugar ao novo.
    while (this.inscritosLive.length >= 6) {
      const velho = this.inscritosLive.shift()!;
      this.scene.remove(velho.rig.group); descartarGrupo(velho.rig.group);
    }
    const tons = ['#f2c49b', '#c68652', '#d99e6c', '#8d5524', '#ffdbac'];
    const rig = createCharacterModel(nome, {
      presetName: 'Inscrito da Live',
      skinTone: tons[Math.floor(Math.random() * tons.length)],
      hairColor: '#1f1916',
      hatStyle: 'bone',
      shirtStyle: 'inscrito',
      pantsColor: '#1e3a8a',
    }, true);
    rig.group.add(criarPlacaInscrito());
    rig.group.position.set(lugar.x, lugar.y, lugar.z);
    this.scene.add(rig.group);
    const agora = performance.now();
    this.inscritosLive.push({
      id: `inscrito-${Math.random().toString(36).slice(2, 9)}`,
      nome, rig, x: lugar.x, y: lugar.y, z: lugar.z,
      yaw: Math.atan2(this.pos.x - lugar.x, this.pos.z - lugar.z),
      nasceEm: agora, someEm: agora + 90000,
    });
    this.explodirRoxo(lugar.x, lugar.y + 1.2, lugar.z, 16);
    return true;
  }

  /** Quantos inscritos da live estao no mundo agora (teste/painel). */
  public contarInscritosLive(): number { return this.inscritosLive.length; }
  /** Quantos mobs estao no mundo agora (teste/painel). */
  public contarMobsLive(): number { return this.mobs.length; }
  /** Quantos mobs da live (com nome) estao vivos agora. */
  public contarMobsDaLive(): number {
    return this.mobs.filter((m) => this.mobsLiveIds.includes(m.id)).length;
  }
  /** Lista os mobs da live vivos no mundo (tipo, nome na cabeca,
   * posicao e distancia do jogador) — prova de que nasceram
   * dentro do jogo, nao por cima da tela. */
  public listarMobsLive(): { kind: string; nome: string | null; x: number; y: number; z: number; distancia: number }[] {
    return this.mobs
      .filter((m) => this.mobsLiveIds.includes(m.id))
      .map((m) => ({
        kind: m.kind, nome: m.nomeLive ?? null,
        x: Math.round(m.x * 10) / 10, y: Math.round(m.y * 10) / 10, z: Math.round(m.z * 10) / 10,
        distancia: Math.round(Math.hypot(m.x - this.pos.x, m.z - this.pos.z) * 10) / 10,
      }));
  }
  /** Posicao do jogador no mundo (teste da live). */
  public posicaoJogador(): { x: number; y: number; z: number } {
    return { x: Math.round(this.pos.x * 10) / 10, y: Math.round(this.pos.y * 10) / 10, z: Math.round(this.pos.z * 10) / 10 };
  }

  private updateInscritosLive(dt: number, elapsed: number) {
    if (this.inscritosLive.length === 0) return;
    const agora = performance.now();
    for (let i = this.inscritosLive.length - 1; i >= 0; i--) {
      const ins = this.inscritosLive[i];
      if (agora > ins.someEm || Math.hypot(this.pos.x - ins.x, this.pos.z - ins.z) > 60) {
        this.explodirRoxo(ins.x, ins.y + 1.2, ins.z, 12);
        this.scene.remove(ins.rig.group); descartarGrupo(ins.rig.group);
        this.inscritosLive.splice(i, 1);
        continue;
      }
      const dx = this.pos.x - ins.x;
      const dz = this.pos.z - ins.z;
      const dist = Math.hypot(dx, dz);
      ins.yaw = Math.atan2(dx, dz);
      let andando = false;
      // Segue o jogador mantendo ~2,5 blocos; perto, comemora
      // pulando e balancando os bracos (animacao de andar parado).
      if (dist > 2.6) {
        const velocidade = dist > 10 ? 5.2 : 3.4;
        const passo = Math.min(dist - 2.4, velocidade * dt);
        const nx = ins.x + (dx / Math.max(0.1, dist)) * passo;
        const nz = ins.z + (dz / Math.max(0.1, dist)) * passo;
        const stepY = this.tryEntityStepY(nx, nz, ins.y, ins.y, 0.34, { atualX: ins.x, atualZ: ins.z, modoAgua: 'nadar', segueAlvo: true });
        if (stepY !== null) { ins.x = nx; ins.z = nz; ins.y = stepY; andando = true; }
        else {
          const gy = this.getWalkableGroundYStrict(nx, nz, ins.y + 1.5);
          if (gy !== null && Math.abs(gy - ins.y) <= 2.2) { ins.x = nx; ins.z = nz; ins.y = gy; andando = true; }
        }
      }
      const comemorando = agora - ins.nasceEm < 4000 || dist <= 2.6;
      const pulo = comemorando && !andando ? Math.abs(Math.sin(elapsed * 6 + i)) * 0.32 : 0;
      ins.rig.group.position.set(ins.x, ins.y + pulo, ins.z);
      ins.rig.group.rotation.y = ins.yaw;
      ins.rig.animate(elapsed + i * 1.7, andando || comemorando, false, false);
    }
  }

  private updateNightMobs(dt: number, elapsed: number, daylight: number) {
    if (this.menuOpen) return;
    this.updateGeradorMasmorra(dt);
    // Dimensões não têm sol: mobs da noite agem sempre
    const dayLight = this.dimension === 'overworld' ? daylight : 0;
    const isNight = dayLight < 0.32;
    const playerInCave = this.pos.y < getTerrainHeight(Math.floor(this.pos.x), Math.floor(this.pos.z)) - 4;

    this.mobSpawnTimer -= dt;
    if (this.mobSpawnTimer <= 0) {
      this.mobSpawnTimer = 2.6;
      // Mobs noturnos nas cavernas (pedido do Gilberto): aranha,
      // esqueleto de arco e zumbi nascem no escuro da caverna a
      // qualquer hora, inclusive bem fundo (y<=14, onde antes nem
      // nasciam nem andavam) e na mina abandonada. Várias tentativas
      // de lugar, longe do jogador para não nascer na cara, com teto
      // de mobs para não lotar nem pesar em nenhum celular.
      const tetoMobs = playerInCave ? 10 : 8;
      // Spawn por ESCURIDAO (mob-trap): plataforma/caixa escura que o
      // jogador construir spawna mob noturno a qualquer hora, igual
      // Minecraft — nao so de noite la fora. Teto de mobs segura o
      // Moto G9.
      if (this.dimension === 'overworld' && this.mobs.length < tetoMobs && !this.creativeMode && !this.morto) {
        const tentativas = 60;
        let nascidosNoCiclo = 0;
        for (let t = 0; t < tentativas; t++) {
          const angle = Math.random() * Math.PI * 2;
          // Parte das tentativas perto: quem espera EMBAIXO da farm
          // (22 blocos abaixo) tambem spawna mob na caixa escura.
          // Perto so vale no escuro (nao nasce mob na cara a noite).
          const dist = playerInCave ? 6 + Math.random() * 12
            : Math.random() < 0.45 ? 3 + Math.random() * 7 : 9 + Math.random() * 12;
          const sx = this.pos.x + Math.cos(angle) * dist;
          const sz = this.pos.z + Math.sin(angle) * dist;
          const bx = Math.floor(sx);
          const bz = Math.floor(sz);
          // Procura chão com 2 blocos livres perto da altura do
          // jogador (na caverna, o chão dela; na superfície, o dela).
          // Procura chao com 2 livres numa faixa alta (a plataforma
          // da farm fica ~22 blocos acima de quem espera embaixo),
          // preferindo chao ESCURO (teto por cima, sem luz perto).
          let surfY = -1;
          let surfYEscuro = -1;
          const yTopo = Math.min(WORLD_HEIGHT - 3, Math.floor(this.pos.y + 28));
          const yFundo = Math.max(WORLD_Y_MIN + 2, Math.floor(this.pos.y - 7));
          for (let y = yTopo; y >= yFundo; y--) {
            if (this.isSolidAt(bx, y, bz) && !this.isSolidAt(bx, y + 1, bz) && !this.isSolidAt(bx, y + 2, bz)) {
              if (surfY < 0) surfY = y + 1;
              // Chao escuro bem abaixo do jogador (caverna) so conta
              // se ele estiver na caverna: senao a farm no alto
              // perdia todo spawn pra caverna embaixo da terra.
              if ((y + 1 >= this.pos.y - 2 || playerInCave) &&
                  this.ehEscuroPraSpawn(bx, y + 1, bz)) { surfYEscuro = y + 1; break; }
              if (y < this.pos.y - 2 && !playerInCave) break;
            }
          }
          const escuro = surfYEscuro >= 0;
          if (escuro) surfY = surfYEscuro;
          if (surfY <= WORLD_Y_MIN + 1) continue;
          const pe = this.getBlockAt(bx, surfY, bz);
          const chao = this.getBlockAt(bx, surfY - 1, bz);
          if (pe === BLOCK_IDS.WATER || pe === BLOCK_IDS.LAVA || chao === BLOCK_IDS.LAVA) continue;
          const insideCave = surfY < getTerrainHeight(bx, bz) - 3;
          if (!isNight && !insideCave && !escuro) continue;
          // Jogador na caverna/mina: o spawn e da caverna mesmo
          // (nao gasta a tentativa na superficie la em cima).
          if (playerInCave && !insideCave && !escuro) continue;
          if (dist < 9 && !escuro) continue;
          // Tocha (chao/parede) e lampiao colocados seguram o spawn
          // num raio de 8 blocos em TODO lugar — superficie a noite,
          // caverna e caixa da mob-trap (escuro ja conferiu a luz).
          // Iluminou em volta da casa, mob noturno nao nasce perto.
          if (!escuro && this.temLuzPerto(bx, surfY, bz, BrasilWorldEngine.RAIO_LUZ_SEGURA_SPAWN)) continue;
          if (!insideCave && !escuro && surfY <= WATER_LEVEL) continue;
          // Proteção da Vila Brasilis: mob hostil não nasce dentro da
          // muralha — mas a caixa escura da farm do jogador spawna
          // mesmo dentro da vila, igual Minecraft.
          if (!insideCave && !escuro && dentroDaVilaProtegida(sx, sz)) continue;
          const roll = Math.random();
          // MINA ABANDONADA (Gilberto 18/12: "quero que aparece
          // Aranha nas mina"): trilho/carrinho/teia por perto do
          // ponto = mina, e ai a aranha e a dona do lugar (60%);
          // o resto gira no rodizio. Na caverna comum os tres
          // tipos giram em rodizio (esqueleto de arco, zumbi e
          // aranha): nenhum fica de fora por azar do sorteio.
          // Na superfície continua sorteado.
          let naMina = false;
          if (insideCave) {
            for (let dx = -3; dx <= 3 && !naMina; dx++)
              for (let dy = -1; dy <= 2 && !naMina; dy++)
                for (let dz = -3; dz <= 3; dz++) {
                  const bb = this.getBlockAtSemGerar(bx + dx, surfY + dy, bz + dz);
                  if (bb === BLOCK_IDS.TRILHO || bb === BLOCK_IDS.CARRINHO_BAU ||
                      bb === BLOCK_IDS.CARRINHO_MINA || bb === BLOCK_IDS.TEIA) { naMina = true; break; }
                }
          }
          const kind: NightMobKind = naMina && roll < 0.6 ? 'spider'
            : insideCave
            ? (['skeleton', 'zombie', 'spider'] as NightMobKind[])[this.cicloMobCaverna++ % 3]
            : (roll < 0.45 ? 'zombie' : roll < 0.78 ? 'skeleton' : 'spider');
          const maxHp = kind === 'spider' ? 14 : kind === 'skeleton' ? 16 : 20;
          const rig = createNightMobModel(kind);
          rig.group.position.set(sx, surfY, sz);
          this.scene.add(rig.group);
          this.mobs.push({
            id: `mob-${Math.random().toString(36).slice(2, 9)}`,
            kind,
            rig,
            x: sx,
            y: surfY,
            z: sz,
            yaw: 0,
            hp: maxHp,
            maxHp,
            vx: 0,
            vz: 0,
            attackCd: 0,
            hitFlashUntil: 0,
            burnTimer: 0,
          });
          nascidosNoCiclo++;
          // Caixa escura da farm enche de verdade: ate 3 por ciclo
          // no escuro; caverna/mina ate 2 por ciclo pra povoar
          // logo (teto de mobs continua segurando o celular).
          const limiteCiclo = escuro ? 3 : playerInCave ? 2 : 1;
          if (nascidosNoCiclo >= limiteCiclo || this.mobs.length >= tetoMobs) break;
        }
      }
    }

    // VULTROX (Gilberto 18/12: "nao ta aparecendo vultrox na
    // noite"): a regra antiga empilhava travas — sorteio de 35%
    // por noite, janela curta de madrugada, timer inicial de
    // 180s e nascimento a 28-40 blocos, FORA do raio de aggro
    // (24): mesmo quando nascia, ficava parado longe, sem vagar,
    // e sumia no amanhecer sem o jogador ver. Regra nova, raro
    // mas REAL: sorteio de 60% por noite, noite avancada
    // (t >= 0.88 ou madrugada t < 0.20), dois avisos antes e
    // nascimento a 18-24 blocos (dentro do aggro: ele vem atras),
    // tentativas a cada 12s e, se o lugar falhar, as ultimas
    // tentativas ignoram luz perto pra nao perder a noite.
    // Caverna funda: 90s la embaixo, chance boa por tentativa,
    // a 15-22 blocos. Nunca na vila protegida, no maximo 1,
    // 10 min de descanso depois de um aparecer. 160 HP e drops
    // (Totem garantido + Fragmento Sombrio + 150 XP) intactos.
    {
      const tDia = this.getTimeOfDay();
      const noiteSuperficie = this.dimension === 'overworld' && isNight && !playerInCave;
      if (dayLight > 0.45) {
        this.vultroxNoiteChave = -1;
        this.vultroxNoiteSorteado = false;
        this.vultroxAvisosNoite = 0;
      } else if (noiteSuperficie && this.vultroxNoiteChave !== 1) {
        this.vultroxNoiteChave = 1;
        this.vultroxNoiteSorteado = Math.random() < 0.6;
        this.vultroxAvisosNoite = 0;
      }
      const cavernaFunda = playerInCave && this.pos.y <= 16;
      this.vultroxCavernaDesde = cavernaFunda
        ? (this.vultroxCavernaDesde || performance.now())
        : 0;
      const bemTarde = tDia >= 0.88 || tDia < 0.20;
      if (noiteSuperficie && this.vultroxNoiteSorteado && !this.morto && !this.creativeMode) {
        if (this.vultroxAvisosNoite === 0 && (tDia >= 0.84 || tDia < 0.20)) {
          this.vultroxAvisosNoite = 1;
          this.callbacks.onPlayerStatusMsg?.('🌑 O vento parou de repente... algo sombrio se aproxima na escuridão.');
        } else if (this.vultroxAvisosNoite === 1 && bemTarde) {
          this.vultroxAvisosNoite = 2;
          soundEngine.playVultroxTeleporte();
          this.callbacks.onPlayerStatusMsg?.('👾 Olhos roxos brilham longe, entre as árvores...');
        }
      }
      this.vultroxSpawnTimer -= dt;
      if (this.vultroxSpawnTimer <= 0) {
        this.vultroxSpawnTimer = 12;
        const jaTem = this.mobs.some((m) => m.kind === 'vultrox');
        const descansoOk = performance.now() - this.vultroxUltimoSpawnEm > 10 * 60 * 1000;
        const podeSuperficie = noiteSuperficie && this.vultroxNoiteSorteado
          && bemTarde && this.vultroxAvisosNoite >= 2;
        const podeCaverna = cavernaFunda
          && performance.now() - this.vultroxCavernaDesde > 90 * 1000
          && Math.random() < 0.25;
        if (!jaTem && descansoOk && this.dimension === 'overworld'
            && !this.creativeMode && !this.morto && (podeSuperficie || podeCaverna)) {
          for (let t = 0; t < 24; t++) {
            const a = Math.random() * Math.PI * 2;
            const dist = podeCaverna ? 15 + Math.random() * 7 : 18 + Math.random() * 6;
            const sx = this.pos.x + Math.cos(a) * dist;
            const sz = this.pos.z + Math.sin(a) * dist;
            if (!playerInCave && dentroDaVilaProtegida(sx, sz)) continue;
            const bx = Math.floor(sx); const bz = Math.floor(sz);
            let surfY = -1;
            const yTopo = Math.min(WORLD_HEIGHT - 5, Math.floor(this.pos.y + 6));
            const yFundo = Math.max(WORLD_Y_MIN + 2, Math.floor(this.pos.y - 10));
            for (let y = yTopo; y >= yFundo; y--) {
              if (this.isSolidAt(bx, y, bz) && !this.isSolidAt(bx, y + 1, bz) &&
                  !this.isSolidAt(bx, y + 2, bz) && !this.isSolidAt(bx, y + 3, bz) &&
                  !this.isSolidAt(bx, y + 4, bz)) { surfY = y + 1; break; }
            }
            if (surfY < 2) continue;
            const pe = this.getBlockAt(bx, surfY, bz);
            if (pe === BLOCK_IDS.WATER || pe === BLOCK_IDS.LAVA) continue;
            const insideCave = surfY < getTerrainHeight(bx, bz) - 3;
            if (!isNight && !insideCave) continue;
            // Luz perto segura as primeiras tentativas; nas
            // ultimas (t >= 16) ele surge mesmo assim — noite
            // sorteada nao pode passar em branco por causa de
            // uma tocha.
            if (t < 16 && this.temLuzPerto(bx, surfY, bz, 4)) continue;
            if (!insideCave && surfY <= WATER_LEVEL) continue;
            const v = this.criarVultrox('vultrox', sx, surfY + 0.42, sz);
            this.vultroxUltimoSpawnEm = performance.now();
            this.explodirRoxo(v.x, v.y, v.z, 20);
            soundEngine.playVultroxGrito();
            this.callbacks.onPlayerStatusMsg?.('👾 Um grito sombrio ecoa na escuridão... o VULTROX, Guardião da Escuridão, apareceu longe de você!');
            break;
          }
        }
      }
    }

    const nowMs = performance.now();
    const stepDt = Math.min(dt, 0.05);
    for (let i = this.mobs.length - 1; i >= 0; i--) {
      const m = this.mobs[i];
      const distPlayer = Math.hypot(this.pos.x - m.x, this.pos.z - m.z);
      // AGGRO SO DE PERTO (Gilberto 18/12: "deixa o atacar player
      // perto, quando to longe continua atacando"): antes TODO mob
      // perseguia ate 34 blocos e chefe/mumia/farao nunca sumiam,
      // entao de longe ele continuava vindo/atacando. Agora igual
      // Minecraft: detecta so no raio curto, perde o alvo ao
      // afastar (histerese pequena pra nao piscar na borda) e
      // volta ao normal. Chefe tem raio maior, mas finito.
      const raioDetecta = m.kind === 'boss' || m.kind === 'finalboss' || m.kind === 'goldboss' ? 26
        : m.kind === 'vultrox' ? 24
        : m.kind === 'skeleton' ? 20
        : m.kind === 'mumia' || m.kind === 'farao' || m.kind === 'capitao' || m.kind === 'sombra' ? 18
        : 16;
      const raioPerde = raioDetecta + 4;
      // Online (Gilberto 18/12: "pros players tambem"): o alvo e o
      // jogador MAIS PERTO do mob — eu ou outro player da sala.
      // Ninguem longe vira alvo: detecta/perde pelo mesmo raio
      // curto pra qualquer jogador, sem trocar pra alvo distante.
      let alvoX = this.pos.x; let alvoZ = this.pos.z; let alvoDist = distPlayer; let alvoSouEu = true;
      for (const rp of this.remotePlayers.values()) {
        if (rp.espectador) continue;
        const dRp = Math.hypot(rp.x - m.x, rp.z - m.z);
        if (dRp < alvoDist) { alvoDist = dRp; alvoX = rp.x; alvoZ = rp.z; alvoSouEu = false; }
      }
      const euIndisponivel = this.creativeMode || this.modoEspectador || this.morto || this.activeVehicleId;
      if (euIndisponivel && alvoSouEu) m.aggroPerto = false;
      else if (alvoDist <= raioDetecta) m.aggroPerto = true;
      else if (alvoDist > raioPerde) m.aggroPerto = false;
      if (m.kind === 'vultrox' || m.kind === 'sombra') {
        const naCaverna = m.y < getTerrainHeight(Math.floor(m.x), Math.floor(m.z)) - 3;
        const donoSumiu = m.kind === 'sombra' &&
          !this.mobs.some((o) => o.id === m.donoSombraId);
        if (donoSumiu || (dayLight > 0.45 && !naCaverna && this.dimension === 'overworld')) {
          this.explodirRoxo(m.x, m.y, m.z, 18);
          if (m.kind === 'vultrox' && distPlayer < 30) {
            this.callbacks.onPlayerStatusMsg?.('👾 O sol nasceu e o VULTROX desapareceu em partículas roxas...');
          }
          this.scene.remove(m.rig.group); descartarGrupo(m.rig.group);
          this.mobs.splice(i, 1);
          continue;
        }
        if (m.kind === 'vultrox') this.habilidadesVultrox(m, stepDt, distPlayer);
        else m.ataqueAnim = Math.max(0, (m.ataqueAnim || 0) - stepDt * 2.2);
      }
      if (Math.hypot(alvoDist, this.pos.y - m.y) > 44 && m.kind !== 'boss' && m.kind !== 'finalboss' && m.kind !== 'goldboss' && m.kind !== 'capitao' && m.kind !== 'mumia' && m.kind !== 'farao') {
        this.scene.remove(m.rig.group); descartarGrupo(m.rig.group);
        this.mobs.splice(i, 1);
        continue;
      }

      // Zumbis e esqueletos pegam fogo ao sol, quando estão expostos (fora de caverna, sem teto, fora d'água).
      // Aranha e boss não queimam.
      const terrainY = getTerrainHeight(Math.floor(m.x), Math.floor(m.z));
      const burnKind = m.kind === 'zombie' || m.kind === 'skeleton';
      const bx = Math.floor(m.x);
      const bz = Math.floor(m.z);
      const by = Math.floor(m.y);
      const inWater = m.y <= WATER_LEVEL || this.getBlockAt(bx, by + 1, bz) === BLOCK_IDS.WATER;
      // Teto em qualquer altura acima protege do sol (camara da
      // mob-trap embaixo da caixa nao queima o mob enfraquecido).
      let underRoof = false;
      for (let ry = by + 2; ry <= Math.min(WORLD_HEIGHT - 2, by + 26); ry++) {
        if (this.isSolidAt(bx, ry, bz)) { underRoof = true; break; }
      }
      // Mob dentro da lava queima até morrer, igual ao Minecraft
      // (bosses são imunes: Boitatá é cobra de fogo).
      const naLavaMob =
        m.kind !== 'boss' && m.kind !== 'finalboss' && m.kind !== 'goldboss' &&
        m.kind !== 'vultrox' && m.kind !== 'sombra' &&
        (this.getBlockAt(bx, by, bz) === BLOCK_IDS.LAVA ||
          this.getBlockAt(bx, by + 1, bz) === BLOCK_IDS.LAVA);
      const fogoEncanto = (m.fogoAte || 0) > nowMs && !inWater
        && m.kind !== 'boss' && m.kind !== 'finalboss' && m.kind !== 'goldboss'
        && m.kind !== 'vultrox' && m.kind !== 'sombra';
      const onFire = naLavaMob || fogoEncanto || (burnKind && dayLight > 0.5 && m.y >= terrainY - 1 && !inWater && !underRoof);
      m.rig.setBurning(onFire);
      if (onFire) {
        m.burnTimer += dt;
        m.hitFlashUntil = nowMs + 120;
        // Na lava o dano e continuo e forte ate morrer queimado
        // (zumbi, esqueleto, aranha e outros hostis; bosses imunes).
        m.hp -= (naLavaMob ? MOB_BURN_DPS * 2.5 : MOB_BURN_DPS) * dt;
        if (m.hp <= 0) {
          this.scene.remove(m.rig.group); descartarGrupo(m.rig.group);
          this.mobs.splice(i, 1);
          // Morreu queimado: dropa igual ao Minecraft (carne ja sai
          // assada de quem queimou na lava).
          const dropId =
            m.kind === 'skeleton' ? ITEM_IDS.BONE
            : m.kind === 'spider' ? ITEM_IDS.STRING
            : Math.random() < 0.45 ? ITEM_IDS.IRON_INGOT : ITEM_IDS.COAL;
          this.spawnDroppedItem(dropId, 1, m.x, m.y + 0.8, m.z, 0, 3.2, 0, true);
          if (m.kind === 'skeleton' && Math.random() < 0.25) {
            this.spawnDroppedItem(ITEM_IDS.ARCO, 1, m.x - 0.2, m.y + 0.9, m.z, -0.6, 3.8, 0.2, true);
          }
          if ((m.kind === 'zombie' || m.kind === 'spider') && Math.random() < 0.65) {
            this.spawnDroppedItem(
              naLavaMob ? ITEM_IDS.COOKED_MEAT : ITEM_IDS.RAW_MEAT,
              1, m.x + 0.2, m.y + 0.8, m.z, 0.8, 3.4, 0.4, true,
            );
          }
          if (m.kind === 'spider' && Math.random() < 0.5) {
            this.spawnDroppedItem(ITEM_IDS.OLHO_ARANHA, 1, m.x - 0.2, m.y + 0.9, m.z, -0.6, 3.6, 0.2, true);
          }
          continue;
        }
      } else {
        // Saiu do sol: a queimadura apaga aos poucos
        m.burnTimer = Math.max(0, m.burnTimer - dt * 0.5);
      }

      m.attackCd = Math.max(0, m.attackCd - stepDt);
      if (m.kind === 'zombie' || m.kind === 'skeleton' || m.kind === 'spider') {
        m.somTimer = (m.somTimer ?? (2 + Math.random() * 6)) - stepDt;
        if ((m.somTimer ?? 0) <= 0) {
          m.somTimer = 4.5 + Math.random() * 6;
          const vol = Math.max(0, 1 - distPlayer / 26);
          if (vol > 0.03) {
            if (m.kind === 'zombie') soundEngine.playZombieGroan(vol);
            else if (m.kind === 'skeleton') soundEngine.playSkeletonRattle(vol);
            else soundEngine.playSpiderHiss(vol);
          }
        }
      }
      // Investida do Guardião Dourado: de tempos em tempos ele avança
      // de uma vez para cima do jogador, com rastro dourado.
      if (m.kind === 'goldboss' && !this.activeVehicleId && !this.modoEspectador && distPlayer > 4 && distPlayer < 13 && Math.abs(this.pos.y - m.y) < 3) {
        this.goldBossChargeCd -= stepDt;
        if (this.goldBossChargeCd <= 0) {
          this.goldBossChargeCd = 5 + Math.random() * 2;
          const cdx = (this.pos.x - m.x) / Math.max(0.1, distPlayer);
          const cdz = (this.pos.z - m.z) / Math.max(0.1, distPlayer);
          m.vx = cdx * 11;
          m.vz = cdz * 11;
          this.callbacks.onPlayerStatusMsg?.('O Guardião Dourado fez uma INVESTIDA! Desvia!');
          for (let i = 0; i < 8 && this.debrisParticles.length < this.tetoFragmentos(); i++) {
            const mat = new THREE.MeshBasicMaterial({ color: i % 2 ? '#facc15' : '#fde047', transparent: true, opacity: 0.9 });
            const mesh = new THREE.Mesh(this.debrisGeo, mat);
            mesh.scale.setScalar(0.5);
            mesh.position.set(m.x + (Math.random() - 0.5), m.y + 0.6 + Math.random() * 1.8, m.z + (Math.random() - 0.5));
            this.scene.add(mesh);
            this.debrisParticles.push({ mesh, vx: -cdx * 2, vy: 1.2, vz: -cdz * 2, life: 0, maxLife: 0.6 });
          }
        }
      }
      m.vx *= Math.exp(-8 * stepDt);
      m.vz *= Math.exp(-8 * stepDt);

      let walking = false;
      let moveX = m.vx * stepDt;
      let moveZ = m.vz * stepDt;

      // Esqueleto arqueiro: mantém distância e atira de longe, igual
      // ao Minecraft. Longe demais aproxima, perto demais recua, na
      // distância boa anda de lado puxando o arco e solta a flecha.
      let esqueletoMirando = false;
      // Mob-trap: jogador esperando bem embaixo da caixa escura —
      // o mob nao enxerga ele e VAGA pela plataforma igual
      // Minecraft, ate cair no buraco/canal da farm.
      const vagarNoEscuro =
        (m.kind === 'zombie' || m.kind === 'skeleton' || m.kind === 'spider') &&
        distPlayer < 36 &&
        ((Math.abs(this.pos.y - m.y) > 6 &&
          !this.temLinhaDeVisao(m.x, m.y + 1.5, m.z, this.pos.x, this.pos.y + 1.1, this.pos.z)) ||
         // Caverna/mina: sem aggro ele VAGA devagar pelo escuro
         // (antes ficava parado invisivel e parecia que nao
         // tinha mob na caverna). Atacar continua so de perto.
         (!m.aggroPerto && m.y < getTerrainHeight(Math.floor(m.x), Math.floor(m.z)) - 3));
      m.vagando = vagarNoEscuro;
      if (vagarNoEscuro) {
        m.vagarTimer = (m.vagarTimer ?? 0) - stepDt;
        if ((m.vagarTimer ?? 0) <= 0 || m.vagarDir === undefined) {
          m.vagarTimer = 1.1 + Math.random() * 1.8;
          let melhorDir = Math.random() * Math.PI * 2;
          let melhorNota = -1;
          for (let k = 0; k < 6; k++) {
            const dir = Math.random() * Math.PI * 2;
            let nota = 0;
            for (let passo = 1; passo <= 4; passo++) {
              const ax = m.x + Math.sin(dir) * passo;
              const az = m.z + Math.cos(dir) * passo;
              if (this.isSolidAt(Math.floor(ax), Math.floor(m.y + 0.2), Math.floor(az)) ||
                  this.isSolidAt(Math.floor(ax), Math.floor(m.y + 1.2), Math.floor(az))) break;
              nota++;
              // Buraco/alcapao na frente: caminho da farm, nota alta.
              const abaixo = this.getBlockAt(Math.floor(ax), Math.floor(m.y - 0.1), Math.floor(az));
              if (!this.isSolidAt(Math.floor(ax), Math.floor(m.y - 0.1), Math.floor(az)) ||
                  abaixo === BLOCK_IDS.ALCAPAO) nota += 3;
            }
            if (nota > melhorNota) { melhorNota = nota; melhorDir = dir; }
          }
          m.vagarDir = melhorDir;
        }
        const velVagar = m.aggroPerto ? 3.1 : 1.5;
        moveX += Math.sin(m.vagarDir) * velVagar * stepDt;
        moveZ += Math.cos(m.vagarDir) * velVagar * stepDt;
        m.yaw = m.vagarDir;
        walking = true;
      } else if (m.kind === 'skeleton' && m.aggroPerto && !this.activeVehicleId && !this.creativeMode && !this.modoEspectador && !this.morto) {
        const dx = alvoX - m.x;
        const dz = alvoZ - m.z;
        m.yaw = Math.atan2(dx, dz);
        const ux = dx / Math.max(0.1, alvoDist);
        const uz = dz / Math.max(0.1, alvoDist);
        const temVisao = Math.abs(this.pos.y - m.y) < 7 && this.temLinhaDeVisao(m.x, m.y + 1.5, m.z, this.pos.x, this.pos.y + 1.1, this.pos.z);
        m.shootCd = Math.max(0, (m.shootCd ?? 1.2) - stepDt);
        m.strafeTimer = (m.strafeTimer ?? 0) - stepDt;
        if ((m.strafeTimer ?? 0) <= 0) {
          m.strafeTimer = 1.8 + Math.random() * 2.2;
          m.strafeDir = Math.random() < 0.5 ? -1 : 1;
        }
        if (alvoDist > 14 || !temVisao) {
          // Aproxima até enxergar e entrar no alcance do arco.
          if (alvoDist > 2.2) {
            moveX += ux * 2.7 * stepDt;
            moveZ += uz * 2.7 * stepDt;
            walking = true;
          }
          m.drawTimer = Math.max(0, (m.drawTimer ?? 0) - stepDt * 2);
        } else if (alvoDist < 7) {
          // Jogador chegou perto: recua mantendo a mira.
          moveX -= ux * 2.9 * stepDt;
          moveZ -= uz * 2.9 * stepDt;
          walking = true;
          esqueletoMirando = true;
        } else {
          // Distância boa: passo de lado devagar enquanto mira.
          const dirLado = m.strafeDir ?? 1;
          moveX += -uz * dirLado * 1.05 * stepDt;
          moveZ += ux * dirLado * 1.05 * stepDt;
          walking = true;
          esqueletoMirando = true;
        }
        if (alvoSouEu && esqueletoMirando && temVisao && distPlayer >= 3.5 && distPlayer <= 16) {
          if ((m.shootCd ?? 0) <= 0) {
            m.drawTimer = (m.drawTimer ?? 0) + stepDt;
            if ((m.drawTimer ?? 0) >= 0.85) {
              m.drawTimer = 0;
              m.shootCd = 1.7 + Math.random() * 0.7;
              this.atirarFlechaDoEsqueleto(m, distPlayer);
            }
          }
        } else {
          m.drawTimer = Math.max(0, (m.drawTimer ?? 0) - stepDt * 2.5);
        }
        const alvoMira = esqueletoMirando && temVisao ? Math.min(1, 0.35 + ((m.drawTimer ?? 0) / 0.85) * 0.65) : 0;
        m.aimBlend = (m.aimBlend ?? 0) + (alvoMira - (m.aimBlend ?? 0)) * Math.min(1, stepDt * 7);
      } else if (m.aggroPerto && !this.activeVehicleId && !this.modoEspectador && !this.morto) {
        const dx = alvoX - m.x;
        const dz = alvoZ - m.z;
        m.yaw = Math.atan2(dx, dz);
        // Chefão gigante para com a cabeça perto do jogador, sem
        // enfiar o corpo inteiro em cima dele.
        const distanciaParada = m.kind === 'finalboss' ? 8.4 : m.kind === 'boss' ? 5.0
          : m.kind === 'vultrox' ? 1.9 : m.kind === 'sombra' ? 1.15 : m.kind === 'farao' ? 2.0 : m.kind === 'mumia' ? 1.5 : 1.35;
        if (alvoDist > distanciaParada) {
          const furia = this.weather === 'tempestade' || this.weather === 'chuva';
          const speed = m.kind === 'vultrox' ? (furia ? 4.5 : 3.55)
            : m.kind === 'sombra' ? 3.95
            : m.kind === 'spider' ? 3.8 : m.kind === 'boss' ? 2.7 : m.kind === 'finalboss' ? 3.6 : m.kind === 'goldboss' ? 2.8 : m.kind === 'mumia' ? 3.2 : m.kind === 'farao' ? 3.0 : 3.05;
          const ux = dx / Math.max(0.1, alvoDist);
          const uz = dz / Math.max(0.1, alvoDist);
          moveX += ux * speed * stepDt;
          moveZ += uz * speed * stepDt;
          // Preso em bloco perseguindo: desvia de lado pra contornar
          // (sem ficar parado atacando de cima pra baixo).
          if ((m.desvioTimer ?? 0) > 0) {
            m.desvioTimer = (m.desvioTimer ?? 0) - stepDt;
            const lado = m.desvioLado ?? 1;
            moveX += -uz * lado * speed * 0.95 * stepDt;
            moveZ += ux * lado * speed * 0.95 * stepDt;
          }
          walking = true;
        }
      }

      let nx = m.x + moveX;
      let nz = m.z + moveZ;
      // Proteção da Vila Brasilis: quem está fora da muralha não entra
      // (nem pelo portão — a vila é área segura). Boss de dimensão não
      // é afetado. Se um mob já estiver dentro (ex: nasceu antes da
      // muralha), ele pode sair, mas não voltar.
      if (
        this.dimension === 'overworld' &&
        m.kind !== 'boss' &&
        m.kind !== 'finalboss' &&
        m.kind !== 'goldboss' &&
        !dentroDaVilaProtegida(m.x, m.z) &&
        dentroDaVilaProtegida(nx, nz)
      ) {
        nx = m.x;
        nz = m.z;
        walking = false;
      }
      const yAntes = m.y;
      const xAntes = m.x;
      const zAntes = m.z;
      // Raio de colisão do tamanho do corpo: o gigante não atravessa
      // parede nem fica preso no chão da arena.
      const raioMob = m.kind === 'finalboss' ? 2.3 : m.kind === 'boss' ? 1.35 : 0.34;
      let moveu = false;
      if (m.kind === 'vultrox' || m.kind === 'sombra') {
        // Flutuacao: paira sobre o chao/agua/copa, sobe morro e
        // arvore sem ficar preso; parede alta demais barra (e ele
        // teleporta se ficar preso perseguindo).
        const alturaFlutua = m.kind === 'vultrox' ? 0.42 : 0.32;
        const tentarFlutuar = (tx: number, tz: number): boolean => {
          let topo = Math.floor(m.y + 3.4);
          while (topo > Math.floor(m.y) && this.isSolidAt(Math.floor(tx), topo, Math.floor(tz))) topo--;
          let chao = this.getFloorBelow(tx, topo, tz);
          let desejado = chao + alturaFlutua;
          if (this.getBlockAt(tx, WATER_LEVEL, tz) === BLOCK_IDS.WATER) {
            desejado = Math.max(desejado, WATER_LEVEL + 0.55);
          }
          if (desejado > m.y + 2.9) return false;
          for (const [ox, oz] of [[0, 0], [-0.3, 0], [0.3, 0], [0, -0.3], [0, 0.3]] as const) {
            if (this.isSolidAt(Math.floor(tx + ox), Math.floor(desejado + 0.5), Math.floor(tz + oz)) ||
                this.isSolidAt(Math.floor(tx + ox), Math.floor(desejado + 1.7), Math.floor(tz + oz))) return false;
          }
          m.x = tx; m.z = tz;
          const dy = desejado - m.y;
          m.y += Math.max(-3.2 * stepDt, Math.min(2.8 * stepDt, dy));
          return true;
        };
        if (!tentarFlutuar(nx, nz) && !tentarFlutuar(nx, m.z)) tentarFlutuar(m.x, nz);
        moveu = Math.hypot(m.x - xAntes, m.z - zAntes) > 0.001;
        if (m.kind === 'vultrox' && walking && !moveu && distPlayer > 3) {
          m.presoTimer = (m.presoTimer || 0) + stepDt;
          if ((m.presoTimer || 0) > 1.6 && (m.teleporteCd || 0) <= 0) {
            m.presoTimer = 0;
            m.teleporteCd = 8;
            this.teleportarVultrox(m);
          }
        } else {
          m.presoTimer = 0;
        }
      } else if (((m.vy ?? 0) < -0.5 ||
          this.getBlockAt(Math.floor(m.x), Math.floor(m.y - 0.1), Math.floor(m.z)) === BLOCK_IDS.ALCAPAO) &&
          (m.kind === 'zombie' || m.kind === 'skeleton' || m.kind === 'spider')) {
        // Caindo (mob-trap): continua andando no ar na direcao do
        // jogador, sem atravessar parede do canal.
        const livreNoAr = (tx: number, tz: number) =>
          !this.isSolidAt(Math.floor(tx), Math.floor(m.y + 0.2), Math.floor(tz)) &&
          !this.isSolidAt(Math.floor(tx), Math.floor(m.y + 1.2), Math.floor(tz));
        if (livreNoAr(nx, nz)) { m.x = nx; m.z = nz; }
        else if (livreNoAr(nx, m.z)) m.x = nx;
        else if (livreNoAr(m.x, nz)) m.z = nz;
      } else {
      const stepY = this.tryEntityStepY(nx, nz, m.y, m.y, raioMob, { atualX: m.x, atualZ: m.z, modoAgua: 'nadar', segueAlvo: true });
      if (stepY !== null) {
        m.x = nx;
        m.z = nz;
        m.y = stepY;
        moveu = true;
      } else {
        const sx = this.tryEntityStepY(nx, m.z, m.y, m.y, raioMob, { atualX: m.x, atualZ: m.z, modoAgua: 'nadar', segueAlvo: true });
        if (sx !== null) {
          m.x = nx;
          m.y = sx;
          moveu = true;
        } else {
          const sz = this.tryEntityStepY(m.x, nz, m.y, m.y, raioMob, { atualX: m.x, atualZ: m.z, modoAgua: 'nadar', segueAlvo: true });
          if (sz !== null) {
            m.z = nz;
            m.y = sz;
            moveu = true;
          }
        }
      }
      }
      // Deslizar para o lado sem sair do lugar nao conta como mover:
      // encostado no degrau/parede ele esta preso e precisa pular/escalar.
      moveu = Math.hypot(m.x - xAntes, m.z - zAntes) > 0.001;
      if (m.vagando && !moveu) m.vagarTimer = 0;
      if (walking && !moveu && !m.vagando &&
          (m.kind === 'zombie' || m.kind === 'skeleton' || m.kind === 'spider')) {
        m.presoTimer = (m.presoTimer || 0) + stepDt;
        if ((m.presoTimer || 0) > 0.35 && (m.desvioTimer ?? 0) <= 0) {
          m.presoTimer = 0;
          // Mesmo lado ate contornar (alternar cancelava o desvio).
          m.desvioTimer = 1.7;
          if (m.desvioLado === undefined) m.desvioLado = Math.random() < 0.5 ? -1 : 1;
        }
      } else if (moveu) {
        m.presoTimer = 0;
      }
      // Aranha escala parede e zumbi/esqueleto pulam o degrau, igual
      // ao Minecraft (pedido do Gilberto: nao ficar preso na terra).
      const compMov = Math.hypot(moveX, moveZ);
      if (walking && compMov > 0.0001 && (m.vy ?? 0) >= -0.5 && (m.kind === 'spider' || m.kind === 'zombie' || m.kind === 'skeleton')) {
        const dirX = moveX / compMov;
        const dirZ = moveZ / compMov;
        const frenteX = m.x + dirX * 0.62;
        const frenteZ = m.z + dirZ * 0.62;
        const paredeNaFrente =
          this.isSolidAt(Math.floor(frenteX), Math.floor(m.y + 0.2), Math.floor(frenteZ)) ||
          this.isSolidAt(Math.floor(frenteX), Math.floor(m.y + 1.2), Math.floor(frenteZ));
        const tetoLivre = !this.isSolidAt(Math.floor(m.x), Math.floor(m.y + 2.2), Math.floor(m.z));
        if (m.kind === 'spider') {
          // Bloqueada pela parede (ou jogador acima dela): sobe
          // escalando, encostada na parede, ate alcancar o topo.
          if (paredeNaFrente && tetoLivre && (!moveu || this.pos.y > m.y + 0.6)) {
            const tetoEscalada = Math.max(yAntes, this.pos.y + 0.4);
            // Base e o y de antes: o passo normal puxa de volta para
            // o chao a cada frame e a escalada nunca avancava.
            m.y = Math.min(tetoEscalada, Math.max(m.y, yAntes) + 2.4 * stepDt);
            walking = true;
          } else if (!moveu) {
            // Chegou no topo da parede: passa para cima dela em vez
            // de ficar pendurada na beirada.
            const chaoFrente = this.getWalkableGroundYStrict(frenteX, frenteZ, m.y + 1.2) ?? -999;
            const espacoCabeca =
              !this.isSolidAt(Math.floor(frenteX), Math.floor(chaoFrente + 1), Math.floor(frenteZ));
            if (espacoCabeca && chaoFrente >= m.y - 1.05 && chaoFrente <= m.y + 1.65) {
              m.x = nx;
              m.z = nz;
              m.y = chaoFrente;
              moveu = true;
            }
          }
        } else if (!moveu || m.y > yAntes + 0.55) {
          // Degrau de 1 bloco no caminho: pula para cima dele em vez
          // de ficar preso encostado na terra.
          const chaoFrente = this.getWalkableGroundYStrict(frenteX, frenteZ, m.y + 1.2) ?? -999;
          const espacoCabeca =
            !this.isSolidAt(Math.floor(frenteX), Math.floor(chaoFrente + 1), Math.floor(frenteZ));
          const apoioNaFrente = this.isSolidAt(
            Math.floor(frenteX),
            Math.floor(m.y - 0.5),
            Math.floor(frenteZ),
          );
          if (
            !moveu &&
            espacoCabeca &&
            chaoFrente >= m.y - 1.05 &&
            chaoFrente <= m.y + 1.65 &&
            (paredeNaFrente || apoioNaFrente)
          ) {
            // Pula o degrau e continua andando por cima dele (o
            // teste de cantos prendia o mob na beirada do bloco).
            m.x = nx;
            m.z = nz;
            m.y = chaoFrente;
            moveu = true;
          }
          if (moveu && m.y > yAntes + 0.55 && m.puloT === undefined) m.puloT = 0;
        }
      }
      // MOB-TRAP: mob andando pra cima de buraco fundo ENTRA no
      // buraco e cai (o passo normal rejeitava queda > 1,65 e a
      // farm nunca funcionava). Cai com gravidade e toma dano de
      // queda igual Minecraft (altura - 3), mas a queda sozinha
      // NUNCA mata zumbi/esqueleto/aranha: fica com pelo menos
      // 1 de vida pra pessoa finalizar com um golpe e ganhar XP.
      if (m.kind === 'zombie' || m.kind === 'skeleton' || m.kind === 'spider') {
        const chaoAbaixo = (tx: number, tz: number, deY: number): number => {
          for (let yy = Math.floor(deY - 0.1); yy >= WORLD_Y_MIN; yy--) {
            // Alcapao nao segura mob noturno: pisa e cai direto.
            if (this.getBlockAt(Math.floor(tx), yy, Math.floor(tz)) === BLOCK_IDS.ALCAPAO) continue;
            if (this.isSolidAt(Math.floor(tx), yy, Math.floor(tz))) return yy + 1;
          }
          return WORLD_Y_MIN + 1;
        };
        const chaoAqui = chaoAbaixo(m.x, m.z, m.y);
        const naAguaQueda = this.getBlockAt(Math.floor(m.x), Math.floor(m.y), Math.floor(m.z)) === BLOCK_IDS.WATER;
        if (!moveu && walking && (m.vy ?? 0) >= -0.5 && chaoAqui >= m.y - 0.6) {
          // Bloqueado pelo buraco na frente? Entra nele.
          const chaoFrente = chaoAbaixo(nx, nz, m.y);
          const frenteLivre =
            !this.isSolidAt(Math.floor(nx), Math.floor(m.y + 0.2), Math.floor(nz)) &&
            !this.isSolidAt(Math.floor(nx), Math.floor(m.y + 1.2), Math.floor(nz));
          if (frenteLivre && chaoFrente < m.y - 1.65) {
            m.x = nx;
            m.z = nz;
            moveu = true;
          }
        }
        const chaoAgora = chaoAbaixo(m.x, m.z, m.y);
        if (naAguaQueda) {
          m.vy = 0;
          m.quedaDe = undefined;
        } else if (m.y > chaoAgora + 0.01) {
          if (m.quedaDe === undefined) m.quedaDe = m.y;
          m.vy = Math.max(-26, (m.vy ?? 0) - 24 * stepDt);
          m.y += m.vy * stepDt;
          walking = true;
          if (m.y <= chaoAgora + 0.01) {
            m.y = chaoAgora;
            const alturaQueda = (m.quedaDe ?? chaoAgora) - chaoAgora;
            const danoQueda = Math.floor(alturaQueda) - 3;
            if (danoQueda > 0 && m.hp > 1) {
              m.hp = Math.max(1, m.hp - danoQueda);
              m.hitFlashUntil = nowMs + 220;
              soundEngine.playHitMob();
              this.spawnBlockDebris(Math.floor(m.x), Math.floor(m.y), Math.floor(m.z), BLOCK_IDS.STONE, 7);
              this.alvoBar = {
                name: m.kind === 'skeleton' ? 'Esqueleto' : m.kind === 'spider' ? 'Aranha' : 'Zumbi',
                hp: m.hp, maxHp: m.maxHp, ate: nowMs + 4000,
              };
              this.pushHudSnapshot(true);
            }
            m.vy = 0;
            m.quedaDe = undefined;
          }
        } else {
          m.vy = 0;
          m.quedaDe = undefined;
        }
      }
      // Chefão gigante fica dentro da arena da Dimensão Sombria: o
      // centro é travado para a cauda comprida não entrar na parede.
      if (this.dimension === 'sombria' && (m.kind === 'boss' || m.kind === 'finalboss')) {
        const limiteCentro = m.kind === 'finalboss' ? 11 : 19;
        m.x = Math.max(-limiteCentro, Math.min(limiteCentro, m.x));
        m.z = Math.max(-limiteCentro, Math.min(limiteCentro, m.z));
        if (m.y < 22.5) m.y = 23;
      }
      // Arco do pulo (so visual: a logica usa o y do chao).
      let puloOffset = 0;
      if (m.puloT !== undefined) {
        m.puloT += stepDt / 0.38;
        if (m.puloT >= 1) {
          m.puloT = undefined;
        } else {
          puloOffset = Math.sin(Math.PI * m.puloT) * 0.5;
        }
      }

      // Melee attack against player (mitigated by Shield Blocking + equipped Armor)
      if (m.kind !== 'skeleton' && !this.activeVehicleId && !this.creativeMode && !this.modoEspectador && distPlayer < (m.kind === 'boss' ? 7.0 : m.kind === 'finalboss' ? 11.0 : m.kind === 'goldboss' ? 3.4 : m.kind === 'vultrox' ? 2.35 : m.kind === 'sombra' ? 1.7 : m.kind === 'capitao' ? 2.1 : m.kind === 'farao' ? 2.7 : m.kind === 'mumia' ? 2.05 : 1.65) && Math.abs(this.pos.y - m.y) < (m.kind === 'finalboss' ? 9 : m.kind === 'boss' ? 6 : 2.2) && m.attackCd <= 0 && this.damageCooldown <= 0) {
        m.attackCd = m.kind === 'vultrox' ? 1.4 : 1.25;
        if (m.kind === 'vultrox' || m.kind === 'sombra') {
          m.ataqueAnim = 1;
          this.explodirRoxo(this.pos.x, this.pos.y + 0.6, this.pos.z, 5);
          if (m.kind === 'vultrox') {
            // Olhar amaldicoado: tela roxa ao ser atacado/encarado.
            this.olharAmaldicoadoAte = performance.now() + 2600;
            this.pushHudSnapshot(true);
          }
        }
        this.damageCooldown = 0.65;
        this.ultimoAgressorId = m.id;
        this.ultimoAgressorAte = performance.now() + 20000;
        const furiaAtk = this.weather === 'tempestade' || this.weather === 'chuva';
        const rawDmg = m.kind === 'finalboss' ? 12 : m.kind === 'goldboss' ? 9 : m.kind === 'boss' ? 7
          : m.kind === 'vultrox' ? (furiaAtk ? 8 : 6)
          : m.kind === 'sombra' ? 3
          : m.kind === 'capitao' ? 5
          // Mumie da imagem: dano 8-15 (armadura/escudo reduzem,
          // nao mata em 1 golpe); Farao Supremo bate mais forte.
          : m.kind === 'mumia' ? 8 + Math.floor(Math.random() * 8)
          : m.kind === 'farao' ? 12 + Math.floor(Math.random() * 7)
          : m.kind === 'zombie' ? 3 : 2;
        if (m.kind === 'mumia' || m.kind === 'farao') {
          m.ataqueAnim = 1;
          const jaAmaldicoado = performance.now() < this.maldicaoAte;
          this.maldicaoAte = performance.now() + (m.kind === 'farao' ? 8000 : 6000);
          if (!jaAmaldicoado) {
            this.callbacks.onPlayerStatusMsg?.('🟣 MALDIÇÃO DO DESERTO! Você ficou lento e envenenado por alguns segundos!');
          }
        }
        // Espinhos: quem bate apanha de volta.
        const nvEspinhos = this.nivelEncArmadura('espinhos');
        if (nvEspinhos > 0 && Math.random() < 0.35 + nvEspinhos * 0.15) {
          m.hp -= 1 + nvEspinhos;
          m.hitFlashUntil = performance.now() + 200;
          if (m.hp <= 0) { this.aplicarDanoMob(m, 0); continue; }
        }
        if (this.escudoBloqueiaDeFrente(m.x - this.pos.x, m.z - this.pos.z)) { this.gastarDurabilidade(getItemInfo(this.offhandItem)?.kind === 'shield' ? this.offhandItem : this.heldBlock);
          const blockedDmg = Math.max(0, Math.floor(rawDmg * 0.2));
          soundEngine.playShieldBlock();
          const pushX = m.x - this.pos.x;
          const pushZ = m.z - this.pos.z;
          const pushLen = Math.max(0.1, Math.hypot(pushX, pushZ));
          m.vx = (pushX / pushLen) * 7.5;
          m.vz = (pushZ / pushLen) * 7.5;
          if (blockedDmg > 0) {
            this.applyPlayerDamage(blockedDmg, m.kind === 'goldboss'
              ? 'O Guardião Dourado derrotou você na Dimensão Dourada!'
              : m.kind === 'finalboss'
                ? 'O Rei Boitatá derrotou você na Dimensão Sombria!'
                : m.kind === 'boss'
                  ? 'O Boitatá derrotou você na Dimensão Sombria!'
                  : m.kind === 'vultrox' ? 'O VULTROX, Guardião da Escuridão, derrotou você!'
                  : 'Você foi derrotado pelos mobs!');
          } else {
            this.pushHudSnapshot(true);
          }
        } else {
          const def = this.getTotalDefense();
          const finalDmg = Math.max(1, Math.round(rawDmg * (1 - Math.min(0.75, def * 0.042))));
          this.applyPlayerDamage(finalDmg, m.kind === 'goldboss'
              ? 'O Guardião Dourado derrotou você na Dimensão Dourada!'
              : m.kind === 'finalboss'
                ? 'O Rei Boitatá derrotou você na Dimensão Sombria!'
                : m.kind === 'boss'
                  ? 'O Boitatá derrotou você na Dimensão Sombria!'
                  : m.kind === 'vultrox' ? 'O VULTROX, Guardião da Escuridão, derrotou você!'
                  : 'Você foi derrotado pelos mobs!');
        }
      }

      m.rig.group.position.set(m.x, m.y + puloOffset, m.z);
      m.rig.group.rotation.y = m.yaw;
      // Otimizacao sem enfeiar: mob longe nao anima todo frame
      // (ninguem ve o detalhe), perto anima normal.
      if (Math.hypot(this.pos.x - m.x, this.pos.z - m.z) < 56 || this.frameContador % 6 === 0) {
        this.sombraRigPorDistancia(m.rig.group, distPlayer);
        m.rig.animate(elapsed, walking, nowMs < m.hitFlashUntil,
          m.kind === 'skeleton' ? (m.aimBlend ?? 0)
          : (m.kind === 'vultrox' || m.kind === 'sombra' || m.kind === 'mumia' || m.kind === 'farao') ? (m.ataqueAnim ?? 0) : 0);
      }
    }
  }

  private updateDroppedItems(dt: number, elapsed: number) {
    const dtBaseItem = dt;
    for (const [id, ent] of this.droppedItems.entries()) {
      // Item longe: física de 3 em 3 frames com o tempo acumulado.
      const longeItem = Math.hypot(this.pos.x - ent.state.x, this.pos.z - ent.state.z) > 32;
      if (longeItem && this.frameContador % 3 !== 0) continue;
      dt = longeItem ? dtBaseItem * 3 : dtBaseItem;
      ent.age += dt;
      if (ent.age > 120) {
        this.removeDroppedItem(id);
        continue;
      }
      const s = ent.state;
      s.vy -= 18 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.z += s.vz * dt;
      const floorY = this.getFloorBelow(s.x, s.y, s.z) + 0.14;
      if (s.y <= floorY) {
        s.y = floorY;
        s.vy = Math.abs(s.vy) > 1.2 ? -s.vy * 0.35 : 0;
        s.vx *= Math.exp(-6 * dt);
        s.vz *= Math.exp(-6 * dt);
      }

      if (ent.age > 0.45 && !this.activeVehicleId) {
        const dx = this.pos.x - s.x;
        const dy = this.pos.y + 0.8 - s.y;
        const dz = this.pos.z - s.z;
        const dist = Math.hypot(dx, dy, dz);
        if (dist < 1.05) {
          // Pilha de 64 igual ao Minecraft: so pega o que couber na
          // mochila/barra; o resto fica no chao esperando espaco.
          const coube = this.callbacks.onItemCollected(s.itemId, s.count);
          if (coube >= s.count) {
            soundEngine.playPickup();
            this.sendWs({ type: 'item:pickup', id });
            this.removeDroppedItem(id);
            continue;
          }
          if (coube > 0) {
            soundEngine.playPickup();
            s.count -= coube;
          } else if (performance.now() - this.ultimoAvisoMochilaCheia > 2500) {
            this.ultimoAvisoMochilaCheia = performance.now();
            this.callbacks.onPlayerStatusMsg?.('🎒 Mochila cheia! Pilha máxima de 64 por quadradinho — guarda algo num baú.');
          }
        }
        if (dist < 2.6) {
          const pull = 8.5 * dt;
          s.x += (dx / dist) * pull;
          s.y += (dy / dist) * pull;
          s.z += (dz / dist) * pull;
        }
      }

      ent.mesh.position.set(s.x, s.y + Math.sin(elapsed * 3.5 + ent.age) * 0.08, s.z);
      ent.mesh.rotation.y += dt * 2.4;
    }
  }

  private pollGamepad(dt: number) {
    // Detector nativo Android primeiro (APK); Gamepad API de reserva
    // (navegador/emulador). Um so manda: sem giro/aperto em dobro.
    const gp = this.selecionarGamepad();
    if (!gp) {
      if (this.gamepadConnected) {
        this.gamepadConnected = false;
        this.gamepadName = null;
        this.avisouControle = false;
        this.prevGpAxes = [];
        this.prevGpButtons = [];
        this.callbacks.onPlayerStatusMsg?.('🎮 Controle desconectado — toque, mouse e teclado continuam valendo.');
        if (this.inputSource === 'controle') {
          this.setInputSource(this.fonteAntesControle ??
            (this.mouseDetectado ? 'mouse' : this.tecladoDetectado ? 'teclado' : 'toque'));
        }
        this.pushHudSnapshot(true);
      }
      this.gpMoveX = 0;
      this.gpMoveY = 0;
      this.gpJump = false;
      this.gpDown = false;
      this.gpBoost = false;
      this.gpCamX = 0;
      this.gpCamY = 0;
      return;
    }

    if (!this.gamepadConnected) {
      this.gamepadConnected = true;
      this.gamepadName = gp.id.split('(')[0].trim().slice(0, 26);
      this.prevGpAxes = gp.axes.map((a) => a || 0);
      this.setInputSource('controle');
      if (!this.avisouControle) {
        this.avisouControle = true;
        this.callbacks.onPlayerStatusMsg?.(
          `🎮 Controle conectado: ${this.gamepadName || 'Bluetooth'} — já pode jogar nele!`,
        );
      }
      this.pushHudSnapshot(true);
    }
    // Mexeu no controle de verdade (botão, analógico ou mudança real
    // de eixo — ignora gatilhos parados em -1.0 para não roubar do
    // toque/mouse/teclado).
    const foraDoPadraoAtivo = gp.mapping !== 'standard' && gp.axes.length >= 6;
    const rxAtivo = (foraDoPadraoAtivo ? gp.axes[3] : gp.axes[2]) || 0;
    const ryAtivo = (foraDoPadraoAtivo ? gp.axes[4] : gp.axes[3]) || 0;
    const eixoMexeu = this.prevGpAxes.length === gp.axes.length &&
      gp.axes.some((a, i) => Math.abs((a || 0) - (this.prevGpAxes[i] || 0)) > 0.18);
    const gpAtivo =
      gp.buttons.some((b) => b.pressed) ||
      Math.hypot(gp.axes[0] || 0, gp.axes[1] || 0) > 0.28 ||
      Math.hypot(rxAtivo, ryAtivo) > 0.28 ||
      eixoMexeu;
    this.prevGpAxes = gp.axes.map((a) => a || 0);
    if (gpAtivo) this.setInputSource('controle');

    const dz = (v: number) => {
      const dead = 0.13;
      if (Math.abs(v) < dead) return 0;
      return Math.sign(v) * ((Math.abs(v) - dead) / (1 - dead));
    };
    this.gpRaw = gp.buttons.map((b) => Boolean(b.pressed));

    if (this.padJust('menu')) {
      this.callbacks.onToggleMenu();
    }
    // B do controle cancela o modo mover casa/cama na hora.
    if (this.modoSelecao !== 'nenhum' && gp.buttons[1]?.pressed && !this.prevGpButtons[1]) {
      this.callbacks.onFecharTela?.();
    }

    if (!this.menuOpen && !this.chatFocused) {
      // Left Stick + D-pad
      // Igual Minecraft: quem anda e o analogico esquerdo. D-pad e
      // camera (cima), largar item (baixo) e setinha nos menus.
      const lx = dz(gp.axes[0] || 0);
      const ly = dz(gp.axes[1] || 0);
      this.gpMoveX = THREE.MathUtils.clamp(lx, -1, 1);
      this.gpMoveY = THREE.MathUtils.clamp(ly, -1, 1);

      // Analógico DIREITO vira a câmera/visão, igual ao Minecraft.
      // Controle padrão: eixos 2/3. Controle Bluetooth fora do padrão
      // no Android/WebView pode mandar o analógico direito nos eixos
      // 3/4 ou 4/5 (2/3 viram gatilhos) — por isso, sem mapping
      // 'standard', vale o par de eixos que estiver mais mexido.
      // Fora do padrão com 6+ eixos (comum no Android): analógicos são
      // 0/1 e 3/4, e 2/5 são os gatilhos. Com 4 eixos, vale 2/3.
      const foraDoPadrao = gp.mapping !== 'standard' && gp.axes.length >= 6;
      const brutoX = (foraDoPadrao ? gp.axes[3] : gp.axes[2]) || 0;
      const brutoY = (foraDoPadrao ? gp.axes[4] : gp.axes[3]) || 0;
      // Zona morta radial: parado/desgastado não treme a câmera sozinho.
      const mag = Math.hypot(brutoX, brutoY);
      const zonaMorta = 0.16;
      let rx = 0;
      let ry = 0;
      if (mag > zonaMorta) {
        const escala = Math.min(1, (mag - zonaMorta) / (1 - zonaMorta)) / mag;
        // Curva de sensibilidade: devagarinho no começo (mirar), rápido no fundo.
        const curva = (v: number) => Math.sign(v) * Math.pow(Math.abs(v), 1.35);
        rx = curva(brutoX * escala);
        ry = curva(brutoY * escala);
      }
      // Suaviza um tiquinho para não dar tranco, sem atrasar a mira.
      this.gpCamX += (rx - this.gpCamX) * Math.min(1, dt * 18);
      this.gpCamY += (ry - this.gpCamY) * Math.min(1, dt * 18);
      if (Math.abs(this.gpCamX) > 0.001 || Math.abs(this.gpCamY) > 0.001) {
        this.yaw -= this.gpCamX * 3.1 * dt;
        this.pitch = THREE.MathUtils.clamp(
          this.pitch - this.gpCamY * 2.3 * dt,
          -Math.PI / 2 + 0.05,
          Math.PI / 2 - 0.05,
        );
      }

      this.gpJump = this.padHeld('jump');
      this.gpDown = this.padHeld('down');
      if (this.padJust('down')) this.agacharPendenteAte = performance.now() + 1500;
      this.gpBoost = this.padHeld('boost');

      if (gp.buttons.some((b) => b.pressed)) {
        soundEngine.unlockAudio();
      }
      if (this.padJust('interact')) this.toggleVehicleInteraction();
      if (this.padJust('inventory')) this.callbacks.onToggleInventory?.();
      // D-pad cima = camera (Minecraft); com telhado na mao, o mesmo
      // botao troca a inclinacao (tratado logo abaixo).
      if (!this.telhadoAtivo() && this.padJust('camera')) this.toggleCameraMode();
      if (!this.telhadoAtivo() && !this.activeVehicleId && this.padJust('drop')) this.dropHeldItem();
      if (this.padJust('hotbarPrev')) this.callbacks.onCycleHotbar?.(-1);
      if (this.padJust('hotbarNext')) this.callbacks.onCycleHotbar?.(1);
      if (this.telhadoAtivo() && this.padJust('roofRotate')) this.ciclarTelhado('girar');
      else if (this.padJust('unstuck')) this.unstuck();
      if (this.telhadoAtivo() && this.padJust('roofSlope')) this.ciclarTelhado('inclinacao');
      if (this.telhadoAtivo() && this.padJust('roofPiece')) this.ciclarTelhado('peca');
      // Controle Bluetooth: apertar o analogico direito (R3) troca a segunda mao.
      if (this.padJust('swap') && !this.activeVehicleId) this.callbacks.onSwapOffhand();

      if (!this.activeVehicleId) {
        if (this.padJust('mine')) this.setMiningHeld(true);
        if (this.padReleased('mine')) this.setMiningHeld(false);
        if (this.padReleased('place')) this.soltarArco();
        // Escudo defende apenas ao agachar (igual Minecraft Bedrock), então o
        // botão Colocar/Usar do controle sempre coloca bloco ou come normalmente.
        this.gpShieldHeld = false;
        if (this.padJust('place')) {
          const mainInfoPad = getItemInfo(this.heldBlock);
          const comidaNaPrincipalPad = mainInfoPad?.kind === 'food' || mainInfoPad?.kind === 'potion';
          if (this.arremessarBolaGelo()) { /* bola de gelo no controle */ }
          else if (this.arcoNaMao()) this.comecarPuxarArco();
          else if (this.tentarAbrirLivro()) { /* livro aberto */ }
          else if (this.temItemDeColocarNaMao() && !comidaNaPrincipalPad) this.placeBlockAtTarget();
          else if (this.hasFoodInHands()) this.eatHeldFood();
          else {
            const camaVila = this.camaDaVilaNaMira();
            const bauKey = this.findTargetedBauKey();
            if (camaVila && this.clicarCamaDaVila(camaVila.casaId)) { /* dormiu/marcou spawn */ }
            else if (bauKey) this.abrirBau(bauKey);
            else this.placeBlockAtTarget();
          }
        }
      } else if (this.padJust('horn')) {
        soundEngine.playHorn();
      }
    } else {
      this.gpMoveX = 0;
      this.gpMoveY = 0;
      this.gpJump = false;
      this.gpDown = false;
      this.gpBoost = false;
      this.gpShieldHeld = false;
      // Setinha do controle nas telas, igual ao Minecraft de console:
      // analogico esquerdo ou D-pad move, A confirma (pega/troca o
      // item), B volta/fecha. So aparece com tela aberta.
      if (this.menuOpen || this.telaAbertaControle) {
        if (!this.setinhaEl) {
          const el = document.createElement('div');
          el.textContent = '➤';
          el.style.cssText = 'position:fixed;z-index:99999;pointer-events:none;' +
            'font-size:30px;color:#facc15;text-shadow:0 2px 4px #000;' +
            'transform:rotate(135deg);display:none;';
          document.body.appendChild(el);
          this.setinhaEl = el;
          this.setinhaX = window.innerWidth / 2;
          this.setinhaY = window.innerHeight / 2;
        }
        // Tempo real entre frames (dt do jogo e limitado e a setinha
        // andava devagar demais em aparelho fraco).
        const agoraMs = performance.now();
        const dtSetinha = this.setinhaUltimoMs
          ? Math.min(0.1, Math.max(0.001, (agoraMs - this.setinhaUltimoMs) / 1000))
          : dt;
        this.setinhaUltimoMs = agoraMs;
        const vel = 700 * dtSetinha;
        // Os DOIS analogicos movem a setinha (esquerdo e o de visao,
        // que era o que ele tentava usar) + D-pad.
        const foraDoPadraoSetinha = gp.mapping !== 'standard' && gp.axes.length >= 6;
        const eixoDirX = (foraDoPadraoSetinha ? gp.axes[3] : gp.axes[2]) || 0;
        const eixoDirY = (foraDoPadraoSetinha ? gp.axes[4] : gp.axes[3]) || 0;
        let mx = dz(gp.axes[0] || 0) + dz(eixoDirX);
        let my = dz(gp.axes[1] || 0) + dz(eixoDirY);
        if (this.gpRaw[14]) mx -= 1;
        if (this.gpRaw[15]) mx += 1;
        if (this.gpRaw[12]) my -= 1;
        if (this.gpRaw[13]) my += 1;
        mx = THREE.MathUtils.clamp(mx, -1, 1);
        my = THREE.MathUtils.clamp(my, -1, 1);
        this.setinhaX = THREE.MathUtils.clamp(this.setinhaX + mx * vel, 4, window.innerWidth - 24);
        this.setinhaY = THREE.MathUtils.clamp(this.setinhaY + my * vel, 4, window.innerHeight - 24);
        this.setinhaEl.style.display = 'block';
        this.setinhaEl.style.left = `${this.setinhaX}px`;
        this.setinhaEl.style.top = `${this.setinhaY}px`;
        // Perto da borda, a tela rola junto: e assim que a setinha
        // desce ate a barra de itens embaixo (e volta), em vez de
        // ficar presa no fim da parte visivel.
        const rolarTela = (dx: number, dy: number) => {
          const sob = document.elementFromPoint(this.setinhaX + 6, this.setinhaY + 6) as HTMLElement | null;
          let no: HTMLElement | null = sob;
          while (no) {
            const estilo = getComputedStyle(no);
            const rolaY = dy !== 0 && no.scrollHeight > no.clientHeight + 4 &&
              (estilo.overflowY === 'auto' || estilo.overflowY === 'scroll');
            const rolaX = dx !== 0 && no.scrollWidth > no.clientWidth + 4 &&
              (estilo.overflowX === 'auto' || estilo.overflowX === 'scroll');
            if (rolaY || rolaX) {
              if (rolaY) no.scrollTop += dy;
              if (rolaX) no.scrollLeft += dx;
              return;
            }
            no = no.parentElement;
          }
        };
        if (my > 0.2 && this.setinhaY > window.innerHeight - 110) rolarTela(0, 950 * dtSetinha);
        if (my < -0.2 && this.setinhaY < 110) rolarTela(0, -950 * dtSetinha);
        if (mx > 0.2 && this.setinhaX > window.innerWidth - 110) rolarTela(950 * dtSetinha, 0);
        if (mx < -0.2 && this.setinhaX < 110) rolarTela(-950 * dtSetinha, 0);
        // Destaca a opcao embaixo da setinha para ele ver onde esta.
        const sobSetinha = document.elementFromPoint(this.setinhaX + 6, this.setinhaY + 6) as HTMLElement | null;
        const alvoSetinha = sobSetinha?.closest('button, [role="button"], input, select, a') as HTMLElement | null;
        if (alvoSetinha !== this.setinhaAlvoEl) {
          if (this.setinhaAlvoEl) this.setinhaAlvoEl.style.outline = '';
          this.setinhaAlvoEl = alvoSetinha;
          if (this.setinhaAlvoEl) {
            this.setinhaAlvoEl.style.outline = '3px solid #facc15';
            this.setinhaAlvoEl.style.outlineOffset = '2px';
          }
        }
        const botaoA = gp.buttons[0]?.pressed && !this.prevGpButtons[0];
        const botaoB = gp.buttons[1]?.pressed && !this.prevGpButtons[1];
        if (botaoA) {
          const alvo = document.elementFromPoint(this.setinhaX + 6, this.setinhaY + 6) as HTMLElement | null;
          const clicavel = alvo?.closest('button, [role="button"], input, select, a') as HTMLElement | null;
          (clicavel ?? alvo)?.click?.();
          soundEngine.unlockAudio();
        }
        if (botaoB) {
          if (this.callbacks.onFecharTela) this.callbacks.onFecharTela();
          else if (this.menuOpen) this.callbacks.onToggleMenu();
        }
      } else if (this.setinhaEl) {
        this.setinhaEl.style.display = 'none';
      }
    }

    this.prevGpButtons = gp.buttons.map((b) => Boolean(b.pressed));
  }

  // Água de verdade no corpo do jogador (bloco de água nas pernas ou
  // no peito), em qualquer altura: mar, rio, lagoa, canal da
  // plantação e poça de balde contam; caverna seca abaixo do nível
  // do mar NÃO conta como nadar.
  private isPlayerInWater(): boolean {
    return (
      this.getBlockAt(this.pos.x, this.pos.y + 0.35, this.pos.z) === BLOCK_IDS.WATER ||
      this.getBlockAt(this.pos.x, this.pos.y + 0.95, this.pos.z) === BLOCK_IDS.WATER
    );
  }

  private isHeadUnderwater(): boolean {
    return this.getBlockAt(this.pos.x, this.pos.y + 1.55, this.pos.z) === BLOCK_IDS.WATER;
  }

  // Lava de verdade no corpo do jogador (pernas ou peito), igual à
  // água: mar de lava da caverna, lago/rios do vulcão e lava de balde.
  private isPlayerInLava(): boolean {
    return (
      this.getBlockAt(this.pos.x, this.pos.y + 0.35, this.pos.z) === BLOCK_IDS.LAVA ||
      this.getBlockAt(this.pos.x, this.pos.y + 0.95, this.pos.z) === BLOCK_IDS.LAVA
    );
  }

  // Bolhinhas de lava subindo perto do jogador (superfície da lava
  // num raio curto): poucas partículas laranja/amarelas reaproveitando
  // as de detrito, respeitando partículas / Modo de Otimização.
  private spawnBolhasLava() {
    const poucas = this.modoOtimizacao || this.configRender.particulas === 'baixo';
    const tentativas = poucas ? 4 : 8;
    for (let i = 0; i < tentativas; i++) {
      if (this.debrisParticles.length >= this.tetoFragmentos()) break;
      const bx = Math.floor(this.pos.x) + Math.floor(Math.random() * 13) - 6;
      const bz = Math.floor(this.pos.z) + Math.floor(Math.random() * 13) - 6;
      // Acha a superfície da lava na coluna (perto da altura do jogador)
      for (let by = Math.floor(this.pos.y) + 3; by >= Math.floor(this.pos.y) - 6; by--) {
        if (this.getBlockAt(bx, by, bz) !== BLOCK_IDS.LAVA) continue;
        if (this.getBlockAt(bx, by + 1, bz) !== BLOCK_IDS.AIR) break;
        const mat = new THREE.MeshBasicMaterial({
          color: Math.random() > 0.5 ? '#fbbf24' : '#f97316',
          transparent: true,
          opacity: 0.9,
        });
        const mesh = new THREE.Mesh(this.debrisGeo, mat);
        mesh.scale.setScalar(0.4 + Math.random() * 0.35);
        mesh.position.set(bx + 0.2 + Math.random() * 0.6, by + 0.9, bz + 0.2 + Math.random() * 0.6);
        this.scene.add(mesh);
        this.debrisParticles.push({
          mesh,
          vx: (Math.random() - 0.5) * 0.4,
          vy: 1.1 + Math.random() * 0.9,
          vz: (Math.random() - 0.5) * 0.4,
          life: 0,
          maxLife: 0.5 + Math.random() * 0.4,
        });
        break;
      }
    }
  }

  // Bolhas de ar do jogador mergulhado: sobem da cabeca ate a
  // superficie, igual Minecraft. Poucas e leves.
  private spawnBolhasAr() {
    const count = this.modoOtimizacao || this.configRender.particulas === 'baixo' ? 1 : 2;
    for (let i = 0; i < count; i++) {
      if (this.debrisParticles.length >= this.tetoFragmentos()) break;
      const mat = new THREE.MeshBasicMaterial({
        color: '#bae6fd', transparent: true, opacity: 0.75,
      });
      const mesh = new THREE.Mesh(this.debrisGeo, mat);
      mesh.scale.setScalar(0.32 + Math.random() * 0.25);
      mesh.position.set(
        this.pos.x + (Math.random() - 0.5) * 0.5,
        this.pos.y + 1.45 + Math.random() * 0.2,
        this.pos.z + (Math.random() - 0.5) * 0.5,
      );
      this.scene.add(mesh);
      this.debrisParticles.push({
        mesh,
        vx: (Math.random() - 0.5) * 0.3,
        vy: 1.6 + Math.random() * 0.7,
        vz: (Math.random() - 0.5) * 0.3,
        life: 0, maxLife: 0.9,
      });
    }
  }

  // Respingo leve ao nadar na superfície: poucas gotinhas claras
  // reaproveitando as partículas de detrito, respeitando a
  // configuração de partículas / Modo de Otimização.
  private spawnSwimSplash() {
    const poucas = this.modoOtimizacao || this.configRender.particulas === 'baixo';
    const count = poucas ? 1 : this.configRender.particulas === 'medio' ? 2 : 3;
    for (let i = 0; i < count; i++) {
      if (this.debrisParticles.length >= this.tetoFragmentos()) break;
      const mat = new THREE.MeshBasicMaterial({
        color: i === 0 ? '#e0f2fe' : '#8fc1ff',
        transparent: true,
        opacity: 0.85,
      });
      const mesh = new THREE.Mesh(this.debrisGeo, mat);
      mesh.scale.setScalar(0.55);
      mesh.position.set(
        this.pos.x + (Math.random() - 0.5) * 0.8,
        this.pos.y + 1.05 + Math.random() * 0.25,
        this.pos.z + (Math.random() - 0.5) * 0.8,
      );
      this.scene.add(mesh);
      this.debrisParticles.push({
        mesh,
        vx: (Math.random() - 0.5) * 1.6 - this.vel.x * 0.25,
        vy: 1.4 + Math.random() * 1.1,
        vz: (Math.random() - 0.5) * 1.6 - this.vel.z * 0.25,
        life: 0,
        maxLife: 0.35 + Math.random() * 0.25,
      });
    }
  }

  /**
   * Câmera de terceira pessoa FIXA no personagem, igual Minecraft:
   * distância curta atrás (ou na frente, na 2ª pessoa), altura
   * acompanhando o olho sem subir sozinha. O piso da câmera é o
   * chão LOCAL logo abaixo dela — antes era getWalkableGroundY com
   * reserva de superfície, e a câmera pulava para o topo da coluna
   * ("muito alta pra terra sem explicação"). Parede/teto atrás
   * encurta a distância em vez de atravessar ou subir.
   */
  private posicionarCameraTerceiraPessoa(eyeX: number, eyeY: number, eyeZ: number, dt: number) {
    const dist = 4.0;
    // Pitch da câmera limitado: olhar todo para o chão/céu não
    // joga a câmera 4,5 blocos para cima/baixo do personagem.
    const pitchCam = THREE.MathUtils.clamp(this.pitch, -0.85, 0.85);
    const cp = Math.cos(pitchCam);
    const side = this.cameraMode === 'second' ? -1 : 1;
    const desiredX = eyeX + side * Math.sin(this.yaw) * cp * dist;
    const desiredZ = eyeZ + side * Math.cos(this.yaw) * cp * dist;
    const desiredY = eyeY - Math.sin(pitchCam) * dist + 0.35;
    let camX = desiredX;
    let camY = desiredY;
    let camZ = desiredZ;
    // Colisao barata (cameras lisas): passo de 0,2 bloco, sem reler
    // a mesma celula e sem gerar chunk — antes eram 32 leituras com
    // chave de texto + varredura do piso ate o chao, repetidas a
    // cada subpasso da fisica no mesmo frame.
    const passos = 20;
    let celulaAnterior = '';
    for (let i = 1; i <= passos; i++) {
      const f = i / passos;
      const px = eyeX + (desiredX - eyeX) * f;
      const py = eyeY + (desiredY - eyeY) * f;
      const pz = eyeZ + (desiredZ - eyeZ) * f;
      const celula = `${Math.floor(px)},${Math.floor(py)},${Math.floor(pz)}`;
      if (celula !== celulaAnterior) {
        celulaAnterior = celula;
        if (this.isSolidAtSemGerar(Math.floor(px), Math.floor(py), Math.floor(pz))) {
          const fb = Math.max(0, (i - 2) / passos);
          camX = eyeX + (desiredX - eyeX) * fb;
          camY = eyeY + (desiredY - eyeY) * fb;
          camZ = eyeZ + (desiredZ - eyeZ) * fb;
          break;
        }
      }
      camX = px;
      camY = py;
      camZ = pz;
    }
    // Piso local: só levanta se o chão logo abaixo da câmera (na
    // altura do personagem) estiver acima dela — nunca superfície.
    // So varre a faixa que pode levantar a camera (do olho ate
    // logo abaixo dela), nao a coluna inteira ate o chao.
    {
      const bx = Math.floor(camX);
      const bz = Math.floor(camZ);
      const topo = Math.floor(eyeY + 0.5);
      const fundo = Math.max(Math.floor(camY - 0.3), topo - 4);
      for (let yy = topo; yy >= fundo; yy--) {
        const b = this.getBlockAtSemGerar(bx, yy, bz);
        if (b !== BLOCK_IDS.AIR && b !== BLOCK_IDS.WATER) {
          const chaoLocal = yy + 1;
          if (chaoLocal <= eyeY + 0.5 && camY < chaoLocal + 0.3) camY = chaoLocal + 0.3;
          break;
        }
      }
    }
    // Teto da altura: no máximo ~2,6 acima do olho.
    camY = Math.min(camY, eyeY + 2.6);
    const alvo = _v1.set(camX, camY, camZ);
    // Longe demais (teleporte, queda, troca de modo): encaixa na
    // hora em vez de voar perseguindo o personagem.
    if (this.camera.position.distanceTo(alvo) > dist * 1.9) {
      this.camera.position.copy(alvo);
    } else {
      this.camera.position.lerp(alvo, 1 - Math.exp(-30 * dt));
    }
    this.camera.lookAt(eyeX, eyeY - 0.22, eyeZ);
  }



  /** Muda que a folha dropa (da arvore/bioma dela, igual Minecraft). */
  private mudaDaFolha(x: number, z: number, folhaId: number): number {
    if (folhaId === BLOCK_IDS.LEAVES_IPE_YELLOW || folhaId === BLOCK_IDS.FOLHA_CEREJEIRA) return ITEM_IDS.MUDA_IPE_AMARELO;
    if (folhaId === BLOCK_IDS.LEAVES_IPE_PURPLE) return ITEM_IDS.MUDA_IPE_ROXO;
    if (folhaId === BLOCK_IDS.FOLHA_PINHEIRO) return ITEM_IDS.MUDA_ARAUCARIA;
    if (folhaId === BLOCK_IDS.FOLHA_SECA) return ITEM_IDS.MUDA_UMBUZEIRO;
    if (folhaId === BLOCK_IDS.FOLHA_MANGUE || folhaId === BLOCK_IDS.FOLHA_PANTANAL) return ITEM_IDS.MUDA_MANGUEIRA;
    const bioma = getBiomeAt(x, z);
    return bioma === 'praia' ? ITEM_IDS.MUDA_COQUEIRO
      : bioma === 'serra' ? ITEM_IDS.MUDA_ARAUCARIA
      : bioma === 'sertao' || bioma === 'caatinga' ? ITEM_IDS.MUDA_UMBUZEIRO
      : bioma === 'cerrado' ? ITEM_IDS.MUDA_JATOBA
      : bioma === 'pantanal' ? ITEM_IDS.MUDA_MANGUEIRA
      : ITEM_IDS.MUDA_PAU_BRASIL;
  }

  /** Tree-feller (19/12): quebrou um tronco, a arvore inteira cai
   *  junto (troncos conectados, teto de 120 pra nao travar o G9) e
   *  dropa a madeira; folhas sem tronco somem dropando mudas.
   *  Protecao: so derruba se tiver copa de folhas encostada e a
   *  estrutura couber numa arvore (altura/largura limitadas) —
   *  parede/pilar de tronco de casa nao quebra em cadeia. */
  private derrubarArvore(x: number, y: number, z: number, prevId: number): boolean {
    const visitados = new Set<string>([`${x},${y},${z}`]);
    const fila: [number, number, number][] = [[x, y, z]];
    const troncos: [number, number, number, number][] = [];
    let minX = x, maxX = x, minY = y, maxY = y, minZ = z, maxZ = z;
    let temCopa = false;
    while (fila.length > 0) {
      const [cx, cy, cz] = fila.pop()!;
      const idAqui = cx === x && cy === y && cz === z ? prevId : this.getBlockAtSemGerar(cx, cy, cz);
      troncos.push([cx, cy, cz, idAqui]);
      if (troncos.length > 120) return false;
      minX = Math.min(minX, cx); maxX = Math.max(maxX, cx);
      minY = Math.min(minY, cy); maxY = Math.max(maxY, cy);
      minZ = Math.min(minZ, cz); maxZ = Math.max(maxZ, cz);
      if (maxY - minY > 26 || maxX - minX > 16 || maxZ - minZ > 16) return false;
      for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) {
        if (!dx && !dy && !dz) continue;
        const nx = cx + dx, ny = cy + dy, nz = cz + dz;
        const viz = this.getBlockAtSemGerar(nx, ny, nz);
        if (ehFolhaArvore(viz)) temCopa = true;
        const chave = `${nx},${ny},${nz}`;
        if (visitados.has(chave) || !ehTroncoArvore(viz)) continue;
        visitados.add(chave);
        fila.push([nx, ny, nz]);
      }
    }
    if (!temCopa || troncos.length < 2) return false;
    const drops = new Map<number, number>();
    for (const [cx, cy, cz, id] of troncos) {
      // Fatiado: entra na fila e some nos proximos frames (processar
      // em atualizarTntEFolhas). Drops ja agregados num item so.
      this.filaTroncosArvore.push([cx, cy, cz]);
      drops.set(id, (drops.get(id) ?? 0) + 1);
    }
    soundEngine.playBreak();
    this.addExhaustion(0.02);
    const ferramenta = getItemInfo(this.heldBlock);
    if (ferramenta && ferramenta.kind === 'axe') this.gastarDurabilidade(this.heldBlock);
    this.spawnBlockDebris(x, y, z, prevId, 10); // fragmentos limitados
    for (const [id, qtd] of drops) {
      this.spawnDroppedItem(id, qtd, x + 0.5, y + 0.7, z + 0.5, 0.15, 1.8, 0.1, true);
    }
    // Coqueiro tambem dropa coco/muda igual antes.
    if (prevId === BLOCK_IDS.LOG_PALM && Math.random() < 0.7) {
      this.spawnDroppedItem(ITEM_IDS.COCO_VERDE, 1, x + 0.5, y + 0.9, z + 0.5, 0.2, 0, -0.1, true);
      this.spawnDroppedItem(ITEM_IDS.MUDA_COQUEIRO, 1, x + 0.5, y + 1.1, z + 0.5, -0.1, 0, 0.1, true);
    }
    this.callbacks.onPlayerStatusMsg?.(`🪓 Árvore inteira derrubada! ${troncos.length} troncos — as folhas vão sumir e dropar mudas.`);
    this.agendarQuedaFolhas(minX - 5, minY - 2, minZ - 5, maxX + 5, maxY + 5, maxZ + 5);
    return true;
  }

  /** Marca folhas sem tronco alcancavel (distancia 4 pelas folhas,
   *  igual Minecraft) pra sumirem aos poucos dropando mudas. */
  private agendarQuedaFolhas(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) {
    const suportadas = new Set<string>();
    const fila: [number, number, number, number][] = [];
    for (let cx = x0; cx <= x1; cx++) for (let cy = y0; cy <= y1; cy++) for (let cz = z0; cz <= z1; cz++) {
      if (ehTroncoArvore(this.getBlockAtSemGerar(cx, cy, cz))) fila.push([cx, cy, cz, 0]);
    }
    while (fila.length > 0) {
      const [cx, cy, cz, dist] = fila.shift()!;
      if (dist >= 4) continue;
      for (const [dx, dy, dz] of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]] as const) {
        const nx = cx + dx, ny = cy + dy, nz = cz + dz;
        const chave = `${nx},${ny},${nz}`;
        if (suportadas.has(chave)) continue;
        if (!ehFolhaArvore(this.getBlockAtSemGerar(nx, ny, nz))) continue;
        suportadas.add(chave);
        fila.push([nx, ny, nz, dist + 1]);
      }
    }
    for (let cx = x0; cx <= x1; cx++) for (let cy = y0; cy <= y1; cy++) for (let cz = z0; cz <= z1; cz++) {
      const chave = `${cx},${cy},${cz}`;
      if (suportadas.has(chave) || this.folhasCaindo.has(chave)) continue;
      if (ehFolhaArvore(this.getBlockAtSemGerar(cx, cy, cz))) {
        this.folhasCaindo.set(chave, 0.4 + Math.random() * 3.2);
      }
    }
  }

  /** Acende o pavio da TNT (isqueiro ou explosao vizinha). */
  private acenderTnt(x: number, y: number, z: number, pavioSegundos: number) {
    const id = this.getBlockAtSemGerar(x, y, z);
    if (!ehTnt(id) || ehTntAcesa(id)) return;
    const forte = id === BLOCK_IDS.TNT_FORTE;
    const acesa = forte ? BLOCK_IDS.TNT_FORTE_ACESA : BLOCK_IDS.TNT_MEDIA_ACESA;
    this.setBlockLocal(x, y, z, acesa);
    this.sendWs({ type: 'block:set', x, y, z, blockId: acesa });
    this.tntsAcesas.push({ x, y, z, forte, resta: pavioSegundos, pisca: 0 });
    soundEngine.playPlace();
    this.callbacks.onPlayerStatusMsg?.(forte
      ? '🧨 TNT FORTE ACESA! Corre, vai explodir grande!'
      : '🧨 TNT Média acesa! Sai de perto!');
  }

  /** Explosao da TNT: destroi blocos em esfera (rocha-mae, agua,
   *  lava, portal e bau aguentam), machuca jogador e mobs pela
   *  distancia, acende TNT vizinha e dropa parte dos blocos. */
  private explodirTnt(x: number, y: number, z: number, forte: boolean) {
    const raio = forte ? 6.5 : 3.6;
    const cx = x + 0.5, cy = y + 0.5, cz = z + 0.5;
    this.setBlockLocal(x, y, z, BLOCK_IDS.AIR);
    this.sendWs({ type: 'block:set', x, y, z, blockId: BLOCK_IDS.AIR });
    soundEngine.playThunder();
    this.spawnBlockDebris(x, y, z, forte ? BLOCK_IDS.TNT_FORTE : BLOCK_IDS.TNT_MEDIA, forte ? 42 : 26);
    const cores = ['#f97316', '#facc15', '#ef4444', '#78716c', '#f8fafc'];
    for (let i = 0; i < (forte ? 70 : 40); i++) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.random() * raio * 0.55;
      this.particulaQuadrada(
        cx + Math.cos(a) * r, cy + Math.random() * 2.2, cz + Math.sin(a) * r,
        cores[i % cores.length], 0.5 + Math.random() * 0.7,
        Math.cos(a) * (2 + Math.random() * 4), 2 + Math.random() * 4,
        Math.sin(a) * (2 + Math.random() * 4), 0.7 + Math.random() * 0.6, 3,
      );
    }
    const rInt = Math.ceil(raio);
    const drops = new Map<number, number>();
    for (let bx = x - rInt; bx <= x + rInt; bx++)
    for (let by = y - rInt; by <= y + rInt; by++)
    for (let bz = z - rInt; bz <= z + rInt; bz++) {
      const dist = Math.hypot(bx + 0.5 - cx, by + 0.5 - cy, bz + 0.5 - cz);
      if (dist > raio || (bx === x && by === y && bz === z)) continue;
      const id = this.getBlockAtSemGerar(bx, by, bz);
      if (id === BLOCK_IDS.AIR || id === BLOCK_IDS.WATER || id === BLOCK_IDS.LAVA ||
          id === BLOCK_IDS.ROCHA_MAE || id === BLOCK_IDS.CHEST || id === BLOCK_IDS.BED ||
          id === BLOCK_IDS.BED_CABECEIRA || ehTntAcesa(id)) continue;
      if (ehTnt(id)) { this.acenderTnt(bx, by, bz, 0.4 + Math.random() * 0.8); continue; }
      // Borda da explosao falha as vezes (cratera irregular).
      if (dist > raio - 1.2 && Math.random() < 0.45) continue;
      this.setBlockLocal(bx, by, bz, BLOCK_IDS.AIR);
      this.sendWs({ type: 'block:set', x: bx, y: by, z: bz, blockId: BLOCK_IDS.AIR });
      if (!ehFolhaArvore(id) && Math.random() < 0.3) {
        const dropId = BLOCK_MINING[id]?.dropItemId ?? id;
        drops.set(dropId, (drops.get(dropId) ?? 0) + 1);
      }
    }
    for (const [id, qtd] of drops) {
      this.spawnDroppedItem(id, qtd, cx, cy + 0.4, cz,
        (Math.random() - 0.5) * 2, 3.2, (Math.random() - 0.5) * 2, true);
    }
    // Dano no jogador pela distancia (criativo nao machuca).
    const distJogador = Math.hypot(this.pos.x - cx, this.pos.y + 0.9 - cy, this.pos.z - cz);
    const alcanceDano = raio * 2.1;
    if (!this.creativeMode && distJogador < alcanceDano) {
      const forca = 1 - distJogador / alcanceDano;
      const dano = Math.max(1, Math.round((forte ? 34 : 18) * forca));
      const hl = Math.max(0.001, Math.hypot(this.pos.x - cx, this.pos.z - cz));
      this.vel.x += ((this.pos.x - cx) / hl) * (4 + 9 * forca);
      this.vel.z += ((this.pos.z - cz) / hl) * (4 + 9 * forca);
      this.vel.y = Math.max(this.vel.y, 3 + 6 * forca);
      this.applyPlayerDamage(dano, forte ? '💥 A TNT Forte te pegou!' : '💥 A TNT te pegou!');
    }
    // Dano nos mobs noturnos perto.
    for (const mob of [...this.mobs]) {
      const distMob = Math.hypot(mob.x - cx, mob.y + 0.9 - cy, mob.z - cz);
      if (distMob < alcanceDano) {
        const danoMob = Math.max(2, Math.round((forte ? 40 : 22) * (1 - distMob / alcanceDano)));
        mob.hp -= danoMob;
        mob.vx += (mob.x - cx) * 0.8;
        mob.vz += (mob.z - cz) * 0.8;
        if (mob.hp <= 0) this.aplicarDanoMob(mob, 999, false, 4);
      }
    }
    this.callbacks.onPlayerStatusMsg?.(forte ? '💥💥 BOOM! A TNT Forte explodiu!' : '💥 BOOM! A TNT Média explodiu!');
    this.pushHudSnapshot(true);
  }

  /** Pavio da TNT (pisca branco, solta faisca) + folhas caindo. */
  private atualizarTntEFolhas(dt: number) {
    if (this.tntsAcesas.length > 0) {
      const restantes: typeof this.tntsAcesas = [];
      for (const tnt of this.tntsAcesas) {
        const id = this.getBlockAtSemGerar(tnt.x, tnt.y, tnt.z);
        if (!ehTntAcesa(id)) continue; // sumiu/quebrou: cancela
        tnt.resta -= dt;
        tnt.pisca -= dt;
        if (tnt.pisca <= 0) {
          tnt.pisca = 0.22;
          this.particulaQuadrada(tnt.x + 0.5, tnt.y + 1.15, tnt.z + 0.5,
            Math.random() < 0.5 ? '#facc15' : '#f97316', 0.35, 0, 1.1, 0, 0.32);
          if (tnt.resta < 1.05) soundEngine.playUiClick();
        }
        if (tnt.resta <= 0) this.explodirTnt(tnt.x, tnt.y, tnt.z, tnt.forte);
        else restantes.push(tnt);
      }
      this.tntsAcesas = restantes;
    }
    if (this.filaTroncosArvore.length > 0) {
      const porFrame = this.nivelAparelho === 'fraco' || this.modoOtimizacao ? 8
        : this.configRender.graficos === 'alto' && this.nivelAparelho === 'forte' ? 32 : 16;
      for (let i = 0; i < porFrame && this.filaTroncosArvore.length > 0; i++) {
        const [cx, cy, cz] = this.filaTroncosArvore.shift()!;
        this.setBlockLocal(cx, cy, cz, BLOCK_IDS.AIR);
        this.sendWs({ type: 'block:set', x: cx, y: cy, z: cz, blockId: BLOCK_IDS.AIR });
      }
    }
    if (this.folhasCaindo.size > 0) {
      let processadas = 0;
      const tetoFolhas = this.nivelAparelho === 'fraco' || this.modoOtimizacao ? 12
        : this.configRender.graficos === 'alto' && this.nivelAparelho === 'forte' ? 40 : 24;
      for (const [chave, resta] of [...this.folhasCaindo]) {
        if (processadas >= tetoFolhas) break;
        processadas++;
        const novo = resta - dt;
        if (novo > 0) { this.folhasCaindo.set(chave, novo); continue; }
        this.folhasCaindo.delete(chave);
        const [fx, fy, fz] = chave.split(',').map(Number);
        const id = this.getBlockAtSemGerar(fx, fy, fz);
        if (!ehFolhaArvore(id)) continue;
        this.setBlockLocal(fx, fy, fz, BLOCK_IDS.AIR);
        this.sendWs({ type: 'block:set', x: fx, y: fy, z: fz, blockId: BLOCK_IDS.AIR });
        this.spawnBlockDebris(fx, fy, fz, id, 2);
        if (Math.random() < 0.14) {
          this.spawnDroppedItem(this.mudaDaFolha(fx, fz, id), 1,
            fx + 0.5, fy + 0.4, fz + 0.5, 0.1, 0.4, 0.1, true);
        } else if (id === BLOCK_IDS.LEAVES_GREEN && Math.random() < 0.03) {
          this.spawnDroppedItem(ITEM_IDS.MACA, 1, fx + 0.5, fy + 0.4, fz + 0.5, -0.1, 0.4, 0.1, true);
        }
      }
    }
  }

  /** Gelo quebradico da Gruta Gelada: ficar PARADO em cima faz o
   *  gelo rachar (estagio 1 ~0,9 s, estagio 2 ~1,8 s com aviso) e
   *  quebrar (~2,7 s), caindo na agua gelada embaixo. Andando ou
   *  pulando nao racha; saiu de cima, o gelo recongela em ~6 s. */
  private atualizarGeloQuebradico(dt: number) {
    // Recongelamento dos gelos rachados sem ninguem em cima.
    if (this.gelosRachados.size > 0) {
      for (const [chave, resta] of [...this.gelosRachados]) {
        const novo = resta - dt;
        if (novo > 0) { this.gelosRachados.set(chave, novo); continue; }
        this.gelosRachados.delete(chave);
        const [x, y, z] = chave.split(',').map(Number);
        const atual = this.getBlockAt(x, y, z);
        if (atual === BLOCK_IDS.GELO_RACHADO_1 || atual === BLOCK_IDS.GELO_RACHADO_2) {
          this.setBlockLocal(x, y, z, BLOCK_IDS.GELO_QUEBRADICO);
        }
      }
    }
    if (this.morto || this.isFlying || this.activeVehicleId || !this.onGround) {
      this.geloSobPes = null;
      return;
    }
    const bx = Math.floor(this.pos.x);
    const by = Math.floor(this.pos.y - 0.1);
    const bz = Math.floor(this.pos.z);
    const bloco = this.getBlockAt(bx, by, bz);
    const parado = Math.hypot(this.vel.x, this.vel.z) < 0.9;
    if (!ehGeloQuebradico(bloco) || !parado) {
      this.geloSobPes = null;
      return;
    }
    if (!this.geloSobPes || this.geloSobPes.x !== bx || this.geloSobPes.y !== by || this.geloSobPes.z !== bz) {
      this.geloSobPes = { x: bx, y: by, z: bz, tempo: 0 };
    }
    this.geloSobPes.tempo += dt;
    const t = this.geloSobPes.tempo;
    const chave = `${bx},${by},${bz}`;
    if (t >= 2.7) {
      this.gelosRachados.delete(chave);
      this.geloSobPes = null;
      this.setBlockLocal(bx, by, bz, BLOCK_IDS.AIR);
      soundEngine.playSplash();
      this.callbacks.onPlayerStatusMsg?.('🧊 O gelo quebrou! Você caiu na água gelada da gruta!');
    } else if (t >= 1.8 && bloco !== BLOCK_IDS.GELO_RACHADO_2) {
      this.setBlockLocal(bx, by, bz, BLOCK_IDS.GELO_RACHADO_2);
      this.gelosRachados.set(chave, 6);
      this.callbacks.onPlayerStatusMsg?.('🧊 O gelo está rachando! Sai de cima!');
    } else if (t >= 0.9 && bloco === BLOCK_IDS.GELO_QUEBRADICO) {
      this.setBlockLocal(bx, by, bz, BLOCK_IDS.GELO_RACHADO_1);
      this.gelosRachados.set(chave, 6);
    }
  }

  private updateFootPlayer(dt: number, elapsed: number, atualizarCamera = true, dtFrame?: number) {
    const activeInput = !this.menuOpen && !this.chatFocused && !this.morto;
    let moveF = 0;
    let moveR = 0;
    if (activeInput) {
      if (this.keyHeld('forward')) moveF += 1;
      if (this.keyHeld('back')) moveF -= 1;
      if (this.keyHeld('right')) moveR += 1;
      if (this.keyHeld('left')) moveR -= 1;
      if (Math.abs(this.touchMove.x) > 0.05 || Math.abs(this.touchMove.y) > 0.05) {
        moveR += this.touchMove.x;
        moveF -= this.touchMove.y;
      }
      if (Math.abs(this.gpMoveX) > 0.05 || Math.abs(this.gpMoveY) > 0.05) {
        moveR += this.gpMoveX;
        moveF -= this.gpMoveY;
      }
    }

    const len = Math.hypot(moveF, moveR);
    if (len > 1) {
      moveF /= len;
      moveR /= len;
    }

    // Anti-stuck: se o corpo sobrepor bloco sólido, levanta só até o
    // topo do bloco logo ali — NUNCA teleporta para a superfície.
    // Antes, quando o topo estava longe (ex.: encostado na ilha de
    // basalto dentro do mar de lava, no fundo da caverna), o resgate
    // jogava a pessoa para getSurfaceY: ela aparecia teleportada em
    // terra firme na superfície (bug relatado pelo Gilberto). Agora o
    // resgate é sempre local: sobe no máximo alguns blocos procurando
    // espaço livre na mesma coluna; se não achar, fica onde está.
    if (this.collidesPlayer(this.pos.x, this.pos.y, this.pos.z)) {
      const safeTop = this.findCollisionTopY(this.pos.x, this.pos.y, this.pos.z);
      if (safeTop !== null && safeTop - this.pos.y <= 1.05 && !this.collidesPlayer(this.pos.x, safeTop + 0.005, this.pos.z)) {
        this.pos.y = safeTop + 0.005;
        this.vel.y = Math.max(0, this.vel.y);
        this.onGround = true;
      } else {
        // Sem subir em catraca: a versão antiga subia até 4 blocos
        // por quadro enquanto o corpo encostava na parede — na
        // caverna isso escalava a parede/teto até a superfície
        // (teleporte pra cima relatado). Agora só empurra para o
        // espaço livre do lado, na mesma altura; se não houver,
        // fica onde está e a colisão normal segura.
        const livre = this.posicaoLivrePerto(this.pos.x, this.pos.y, this.pos.z, 1);
        if (livre) {
          this.pos.set(livre.x, livre.y, livre.z);
          this.vel.y = Math.max(0, this.vel.y);
        }
      }
    }

    const bootsBonus =
      this.armor.boots === ITEM_IDS.BOTAS_LENDARIAS_VENTO
        ? 1.55
        : this.armor.boots === ITEM_IDS.BOOTS_TURBO ||
      this.armor.boots === ITEM_IDS.DIAMOND_BOOTS ||
      this.offhandItem === ITEM_IDS.BOOTS_TURBO ||
      this.heldBlock === ITEM_IDS.BOOTS_TURBO
        ? 1.35
        : 1.0;
    const boosted = performance.now() < this.boostUntil;
    const inWater = this.isPlayerInWater();
    if (inWater && !this.wasInWater && this.vel.y < -2.8) {
      soundEngine.playSplash();
    }
    // Lava igual ao Minecraft: entra e se move devagar dentro dela
    // (física igual à da água, só que grossa e queimando).
    const inLava = this.isPlayerInLava();
    if (inLava && !this.wasInLava && !this.creativeMode) {
      soundEngine.playLavaSizzle();
      this.callbacks.onPlayerStatusMsg?.('🔥 Você está na lava! Sai daí!');
    }
    if (inWater || inLava || this.isFlying) {
      this.fallPeakY = this.pos.y;
    }
    this.wasInWater = inWater;
    this.wasInLava = inLava;
    const wantUp = activeInput && (this.keyHeld('jump') || this.gpJump);
    const wantDown = activeInput && (this.keyHeld('down') || this.gpDown);
    // Montaria: sem domar/sela ele empina e derruba; agachar ou cair
    // na água desce; morto também desce.
    if (this.montadoEm) {
      if (this.morto || inWater || inLava) {
        this.desmontar();
      } else if (!this.montariaControlada && performance.now() > this.montariaEmpinaEm) {
        this.desmontar(true);
      } else if (this.agacharPendenteAte > 0 && performance.now() <= this.agacharPendenteAte) {
        this.agacharPendenteAte = 0;
        this.desmontar();
      }
    }
    // Sem controle (domando ou sem sela): jogador fica grudado no
    // animal enquanto ele passeia/empina — não anda por conta própria.
    if (this.montadoEm && !this.montariaControlada) {
      const an = this.montadoEm;
      const alturaSela = an.kind === 'cavalo' ? 1.42 : 1.12;
      this.pos.set(an.x, an.y + alturaSela, an.z);
      this.vel.set(0, 0, 0);
      this.onGround = true;
      this.fallPeakY = this.pos.y;
      const eyeY0 = this.pos.y + 1.62;
      if (!atualizarCamera) return;
      if (this.cameraMode === 'first') {
        this.camera.position.set(this.pos.x, eyeY0, this.pos.z);
        this.camera.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
        this.fpHand.group.visible = true;
        this.localCharRig.group.visible = false;
      } else {
        this.localCharRig.group.visible = true;
        this.localCharRig.group.position.copy(this.pos);
        this.localCharRig.group.rotation.y = this.yaw + Math.PI;
        this.localCharRig.head.rotation.x = -this.pitch * 0.6;
        // Domando/sem sela também vai sentado segurando firme (o
        // animal passeia/empina embaixo dele).
        this.localCharRig.animate(elapsed, false, false, false, false, false, {
          speed: 2.2, airborne: false, turn: 0,
        });
        this.posicionarCameraTerceiraPessoa(this.pos.x, eyeY0, this.pos.z, dtFrame ?? dt);
        this.fpHand.group.visible = false;
      }
      return;
    }
    // Agachar ALTERNANDO: no chão seco, apertar Agachar (botão do
    // celular, C/Ctrl no PC, B no controle) liga/desliga o agachar —
    // sem ficar segurando. Na água/voando o mesmo botão continua sendo
    // Descer segurando (wantDown acima) e NÃO alterna: o aperto é
    // descartado ali e não vira agachar ao pousar/sair da água.
    if (this.onGround) this.ultimoChaoEm = performance.now();
    const chaoRecente = this.onGround || performance.now() - this.ultimoChaoEm < 350;
    if (this.agacharPendenteAte > 0) {
      if (activeInput && performance.now() <= this.agacharPendenteAte && chaoRecente && !inWater && !inLava && !this.isFlying) {
        this.agacharAlternado = !this.agacharAlternado;
        this.agacharPendenteAte = 0;
      } else if (performance.now() > this.agacharPendenteAte) {
        // So descarta quando expira: antes o toque era jogado fora se
        // caia num quadro com onGround piscando falso.
        this.agacharPendenteAte = 0;
      }
    }
    // Correr levanta do agachar; pular agachado continua possivel e
    // ao pousar volta agachado, igual segurar o sneak no Minecraft.
    // Entrar na agua ou voar tambem desliga.
    const querCorrer = activeInput && (this.keyHeld('boost') || this.gpBoost) && (Math.abs(moveF) > 0.05 || Math.abs(moveR) > 0.05);
    if (inWater || inLava || this.isFlying || querCorrer) {
      this.agacharAlternado = false;
    }
    // Agachado no chao (ou chao recente, sem piscar), fora da
    // agua/lava, sem voar e sem estar subindo de pulo.
    this.agachado = this.agacharAlternado && chaoRecente && this.vel.y < 3 && !inWater && !inLava && !this.isFlying;
    this.agacharBlend = THREE.MathUtils.damp(this.agacharBlend, this.agachado ? 1 : 0, 10, dt);
    // Respingo ao nadar se mexendo perto da superfície (cabeça fora).
    this.swimSplashTimer -= dt;
    if (
      inWater &&
      !this.isHeadUnderwater() &&
      Math.hypot(this.vel.x, this.vel.z) > 1.2 &&
      this.swimSplashTimer <= 0
    ) {
      this.swimSplashTimer = 0.16;
      this.spawnSwimSplash();
    }

    const sprinting = !this.agachado && activeInput && (this.keyHeld('boost') || this.gpBoost) && (this.creativeMode || this.hunger > 6);
    const montadoControlado = Boolean(this.montadoEm && this.montariaControlada);
    const cenouraPalito = this.heldBlock === ITEM_IDS.CENOURA_NO_PALITO || this.offhandItem === ITEM_IDS.CENOURA_NO_PALITO;
    const spdMontaria = this.montadoEm?.kind === 'burro'
      ? (cenouraPalito ? 12.5 : sprinting ? 10.5 : 8.5)
      : (cenouraPalito ? 16.5 : sprinting ? 14.5 : 11.5);
    const nvAgilidade = this.nivelEnc(this.armor.boots, 'agilidade_aquatica');
    const baseSpd = montadoControlado ? spdMontaria : this.isFlying ? (sprinting ? 17.0 : 11.2)
      : inLava ? (sprinting ? 3.6 : 2.7)
      : inWater ? (sprinting ? 7.2 : 5.2) * (1 + nvAgilidade * 0.3)
      : sprinting ? 10.6 : 7.0;
    const potionSpeedMult = performance.now() < this.potionVelocidadeUntil ? 1.5 : 1;
    const nvVel = Math.max(this.nivelEnc(this.armor.boots, 'velocidade'), this.nivelEnc(this.heldBlock, 'velocidade'));
    const encantoVelMult = 1 + nvVel * 0.12;
    // Agachado anda devagarinho (pontezinha com calma), igual Minecraft.
    const maldicaoMult = performance.now() < this.maldicaoAte ? 0.55 : 1;
    const lamaMult = performance.now() < this.lentidaoLamaAte ? 0.55 : 1;
    const maxSpeed = (boosted ? baseSpd * 1.45 : baseSpd) * bootsBonus * potionSpeedMult * encantoVelMult * maldicaoMult * lamaMult * (this.agachado ? 0.34 : 1);

    const sinY = Math.sin(this.yaw);
    const cosY = Math.cos(this.yaw);
    let wishX = (-sinY * moveF + cosY * moveR) * maxSpeed;
    let wishZ = (-cosY * moveF - sinY * moveR) * maxSpeed;
    // Correnteza empurra o JOGADOR tambem, igual Minecraft (antes
    // so empurrava mob): agua escorrendo carrega quem esta dentro,
    // e nadar contra ela e mais pesado. Agua parada nao empurra.
    if (inWater && !this.isFlying) {
      const cor = this.correntezaAgua(this.pos.x, this.pos.y, this.pos.z);
      wishX += cor.vx * 3.4;
      wishZ += cor.vz * 3.4;
    }

    this.vel.x = THREE.MathUtils.damp(this.vel.x, wishX, 14, dt);
    this.vel.z = THREE.MathUtils.damp(this.vel.z, wishZ, 14, dt);

    const speedXZ = Math.hypot(this.vel.x, this.vel.z);
    // Fome igual Minecraft: exaustão por METRO andado (correr gasta
    // bastante, nadar pouco, andar quase nada). Montado não gasta.
    if (!this.isFlying && !montadoControlado && speedXZ > 0.6) {
      const metros = speedXZ * dt;
      if (inWater || inLava) this.addExhaustion(0.01 * metros);
      else if (sprinting && this.onGround) this.addExhaustion(0.1 * metros);
      else if (this.onGround) this.addExhaustion(0.002 * metros);
    }

    if (this.isFlying && (this.creativeMode || this.modoEspectador)) {
      this.vel.y = THREE.MathUtils.damp(this.vel.y, (wantUp ? 9.0 : 0) - (wantDown ? 9.0 : 0), 12, dt);
    } else if (inLava) {
      // Nadando na lava: grossa, afunda e sobe bem devagar — dá para
      // tentar sair segurando pular, mas queimando o tempo todo.
      if (wantUp) {
        this.vel.y = THREE.MathUtils.damp(this.vel.y, 2.4, 6, dt);
      } else if (wantDown) {
        this.vel.y = THREE.MathUtils.damp(this.vel.y, -2.0, 6, dt);
      } else {
        this.vel.y -= 1.7 * dt;
        this.vel.y = Math.max(this.vel.y, -1.15);
      }
    } else if (inWater) {
      if (wantUp) {
        this.vel.y = 4.9;
      } else if (wantDown) {
        this.vel.y = -4.8;
      } else {
        this.vel.y -= 3.2 * dt;
        this.vel.y = Math.max(this.vel.y, -2.4);
      }
    } else {
      if (wantUp && this.onGround) {
        this.vel.y = montadoControlado ? 8.8 : boosted ? 9.8 : 8.0; // ~1,25 bloco igual Minecraft
        this.onGround = false;
        // Pular gasta fome; pular correndo gasta bem mais (Minecraft).
        if (!montadoControlado) this.addExhaustion(sprinting ? 0.2 : 0.05);
      }
      this.vel.y -= 23 * dt;
      // Velocidade final da queda: sem teto, cair de muito alto
      // atravessava o chão num quadro só.
      this.vel.y = Math.max(this.vel.y, -42);
    }

    // Agachado na beira NÃO cai da borda (pontezinha): o passo no eixo só
    // anda até onde ainda tem chão embaixo do jogador; o resto é cortado.
    const passoComChao = (dx: number, dz: number): [number, number] => {
      // Protege tambem nos quadros em que o onGround pisca falso
      // andando: basta estar agachado com chao recente e sem subir
      // de pulo (pular agachado pra fora da beirada continua livre).
      if (!this.agacharAlternado || inWater || inLava || this.isFlying || this.vel.y > 3.5 ||
          !(this.onGround || performance.now() - this.ultimoChaoEm < 350)) return [dx, dz];
      for (const f of [1, 0.9, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3, 0.2, 0.1, 0]) {
        if (this.temChaoEmbaixo(this.pos.x + dx * f, this.pos.z + dz * f)) {
          return [dx * f, dz * f];
        }
      }
      return [0, 0];
    };

    // Axis-separated swept AABB X
    const [passoX] = passoComChao(this.vel.x * dt, 0);
    const nextX = this.pos.x + passoX;
    if (!this.collidesPlayer(nextX, this.pos.y, this.pos.z)) {
      this.pos.x = nextX;
      if (passoX === 0 && this.vel.x !== 0) this.vel.x = 0;
    } else if ((this.onGround || inWater || inLava) && !this.collidesPlayer(nextX, this.pos.y + 1.05, this.pos.z) && (this.findCollisionTopY(nextX, this.pos.y, this.pos.z) ?? 0) <= this.pos.y + 1.05
        && ((this.findCollisionTopY(nextX, this.pos.y, this.pos.z) ?? 0) - this.pos.y <= 0.55 || this.puloAutomatico || inWater || inLava)) {
      this.pos.x = nextX;
      // Pulo automático ligado: bloco de 1 de altura vira pulo de
      // verdade; degrau baixinho sobe suave. Desligado, bloco de 1
      // para o jogador na parede (só sobe pulando na mão).
      const alturaDegrauX = (this.findCollisionTopY(nextX, this.pos.y, this.pos.z) ?? this.pos.y) - this.pos.y;
      this.vel.y = Math.max(this.vel.y, alturaDegrauX > 0.55 && this.puloAutomatico && !inWater && !inLava ? 8.0 : 5.5);
      if (alturaDegrauX > 0.55) { this.onGround = false; if (this.puloAutomatico && !inWater && !inLava) this.addExhaustion(sprinting ? 0.2 : 0.05); }
    } else {
      this.vel.x = 0;
    }

    // Axis-separated swept AABB Z
    const [, passoZ] = passoComChao(0, this.vel.z * dt);
    const nextZ = this.pos.z + passoZ;
    if (!this.collidesPlayer(this.pos.x, this.pos.y, nextZ)) {
      this.pos.z = nextZ;
      if (passoZ === 0 && this.vel.z !== 0) this.vel.z = 0;
    } else if ((this.onGround || inWater || inLava) && !this.collidesPlayer(this.pos.x, this.pos.y + 1.05, nextZ) && (this.findCollisionTopY(this.pos.x, this.pos.y, nextZ) ?? 0) <= this.pos.y + 1.05
        && ((this.findCollisionTopY(this.pos.x, this.pos.y, nextZ) ?? 0) - this.pos.y <= 0.55 || this.puloAutomatico || inWater || inLava)) {
      this.pos.z = nextZ;
      const alturaDegrauZ = (this.findCollisionTopY(this.pos.x, this.pos.y, nextZ) ?? this.pos.y) - this.pos.y;
      this.vel.y = Math.max(this.vel.y, alturaDegrauZ > 0.55 && this.puloAutomatico && !inWater && !inLava ? 8.0 : 5.5);
      if (alturaDegrauZ > 0.55) { this.onGround = false; if (this.puloAutomatico && !inWater && !inLava) this.addExhaustion(sprinting ? 0.2 : 0.05); }
    } else {
      this.vel.z = 0;
    }

    // Passos Gelados: botas congelam a superfície e anda sobre a
    // água (agachar desce para nadar, igual ao Minecraft).
    if (!this.isFlying && !this.agachado && this.nivelEnc(this.armor.boots, 'passos_gelados') > 0) {
      const bx = Math.floor(this.pos.x);
      const bz = Math.floor(this.pos.z);
      for (let yy = Math.floor(this.pos.y) + 1; yy >= Math.floor(this.pos.y) - 2; yy--) {
        if (this.getBlockAt(bx, yy, bz) === BLOCK_IDS.WATER
          && this.getBlockAt(bx, yy + 1, bz) !== BLOCK_IDS.WATER) {
          const superficie = yy + 1;
          if (this.pos.y <= superficie + 0.05 && this.pos.y >= superficie - 1.2 && this.vel.y <= 0.5) {
            this.pos.y = superficie + 0.002;
            this.vel.y = 0;
            this.onGround = true;
            this.fallPeakY = this.pos.y;
          }
          break;
        }
      }
    }

    // Axis-separated swept AABB Y (Fall damage on solid ground landing)
    const wasOnGround = this.onGround;
    const nextY = this.pos.y + this.vel.y * dt;
    // Chao logo embaixo dos pes: sem isto o onGround piscava falso
    // andando (a caixa so encostava no bloco a cada poucos quadros),
    // desligando agachado/beirada e fazendo o toque de agachar sumir.
    const topoSobPes = this.modoEspectador ? null : this.vel.y <= 0 ? this.topoChaoSobPes(this.pos.x, this.pos.z, this.pos.y + 0.02) : null;
    const pousaNoChao = topoSobPes !== null && nextY <= topoSobPes + 0.002 && this.pos.y >= topoSobPes - 0.05;
    if (!pousaNoChao && !this.collidesPlayer(this.pos.x, nextY, this.pos.z)) {
      this.pos.y = nextY;
      this.onGround = false;
      if (!inWater && !inLava && !this.isFlying) {
        this.fallPeakY = Math.max(this.fallPeakY, this.pos.y);
      }
    } else {
      if (this.vel.y < 0) {
        const hitTop = this.findCollisionTopY(this.pos.x, nextY, this.pos.z) ?? topoSobPes;
        if (hitTop !== null) {
          this.pos.y = hitTop + 0.002;
        }
        if (!wasOnGround && !inWater && !inLava && !this.isFlying && !this.creativeMode && !this.montadoEm) {
          const drop = this.fallPeakY - this.pos.y;
          // MLG: pousou na agua/cama que tacou caindo = sem dano.
          const agoraMlg = performance.now();
          const bxMlg = Math.floor(this.pos.x);
          const bzMlg = Math.floor(this.pos.z);
          const byMlg = Math.floor(this.pos.y);
          const pertoAgua = [0, -1, 1].some((dy) =>
            this.getBlockAt(bxMlg, byMlg + dy, bzMlg) === BLOCK_IDS.WATER);
          const emCimaCama = [0, -1].some((dy) => {
            const b = this.getBlockAt(bxMlg, byMlg + dy, bzMlg);
            return b === BLOCK_IDS.BED || b === BLOCK_IDS.BED_CABECEIRA;
          });
          const mlgAgua = agoraMlg < this.mlgAguaAte && pertoAgua;
          const mlgCama = agoraMlg < this.mlgCamaAte && emCimaCama;
          if (drop > 3.25 && (mlgAgua || mlgCama)) {
            this.mlgAguaAte = 0;
            this.mlgCamaAte = 0;
            this.callbacks.onPlayerStatusMsg?.(
              mlgAgua ? '💧 MLG DE ÁGUA PERFEITO! Zero dano!' : '🛏️ MLG DE CAMA PERFEITO! Zero dano!',
            );
            soundEngine.playSplash();
          } else if (drop > 3.25) {
            const bootsSave = this.armor.boots > 0 ? 1 : 0;
            const nvQueda = this.nivelEnc(this.armor.boots, 'queda_suave');
            const dmg = Math.max(0, Math.floor((drop - 3.0) * Math.max(0.1, 1 - nvQueda * 0.22)) - bootsSave);
            if (dmg > 0) {
              this.applyPlayerDamage(dmg, 'Você caiu de um lugar muito alto!', 'fall');
            }
          }
        }
        this.fallPeakY = this.pos.y;
        this.onGround = true;
        if (this.isFlying && wantDown && !this.modoEspectador) {
          this.isFlying = false;
        }
      }
      this.vel.y = 0;
    }

    if (this.pos.y < 1.5 && this.dimension !== 'overworld') {
      // Queda no vazio de uma dimensão: dano e volta ao início dela
      this.applyPlayerDamage(6, 'Você caiu no vazio e foi derrotado nesta dimensão.');
      if (!this.morto) {
        const spawn = DIM_SPAWN[this.dimension];
        this.pos.set(spawn.x, this.getSurfaceY(spawn.x, spawn.z) + 0.5, spawn.z);
        this.vel.set(0, 0, 0);
        this.fallPeakY = this.pos.y;
      } else {
        // Morreu no vazio: a tela de morte aparece e o corpo para de cair.
        this.vel.set(0, 0, 0);
      }
    } else if (this.pos.y < WORLD_Y_MIN + 0.2 && !inWater && !inLava) {
      // Caiu para fora do mundo de verdade (buraco na rocha-mãe):
      // pousa no chão logo abaixo daqui, sem teleportar para a
      // superfície. O mar de lava fica em y 1/2 sobre a rocha de
      // y 0 — afundando na lava os pés chegam a y 1 e o resgate
      // antigo (pos.y < 1.5) jogava a pessoa para terra firme na
      // superfície. Dentro da lava/água nunca teleporta.
      this.pos.y = this.getFloorBelow(this.pos.x, this.pos.y + 2, this.pos.z) + 0.05;
      this.fallPeakY = this.pos.y;
      this.vel.y = 0;
    }

    const eyeX = this.pos.x;
    const eyeY = this.pos.y + (this.montadoEm && this.montariaControlada ? (this.montadoEm.kind === 'cavalo' ? 1.42 : 1.12) : 0) + 1.62 - 0.36 * (this.agacharBlend * this.agacharBlend * (3 - 2 * this.agacharBlend));
    const eyeZ = this.pos.z;

    if (!atualizarCamera) return;
    const dtCam = dtFrame ?? dt;
    // HUD-novo-mao-picareta 19/12: o balanco da mao decai em TODAS as
    // visoes. Antes so decaia na 1a pessoa: em 2a/3a o handSwing ficava
    // preso >0.2 e o braco batia sozinho sem parar (bug do Gilberto).
    this.handSwing = Math.max(0, this.handSwing - dtCam * 4.5);
    if (this.cameraMode === 'first') {
      this.camera.position.set(eyeX, eyeY, eyeZ);
      this.camera.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
      const fovNovo = THREE.MathUtils.damp(this.camera.fov, this.fovPrimeiraPessoa + (sprinting && len > 0.2 ? 6 : 0), 8, dtCam);
      if (Math.abs(fovNovo - this.camera.fov) > 0.05) {
        this.camera.fov = fovNovo;
        this.camera.updateProjectionMatrix();
      }

      if (speedXZ > 0.4 && this.onGround) {
        this.walkPhase += dtCam * speedXZ * 1.4;
      }
      // Montado em 1ª pessoa: mãos baixas na frente segurando as
      // rédeas, balançando no ritmo do trote/galope do animal.
      const montadoFp = Boolean(this.montadoEm && this.montariaControlada);
      const bobX = Math.cos(this.walkPhase) * (montadoFp ? 0.03 : 0.018);
      const bobY = Math.abs(Math.sin(this.walkPhase)) * (montadoFp ? 0.045 : 0.022);
      const guardLift = this.shieldBlocking ? 0.14 : 0;
      this.fpHand.rightGroup.position.set(bobX - (montadoFp ? 0.08 : 0), -bobY - this.handSwing * 0.12 - 0.07 * this.agacharBlend - (montadoFp ? 0.1 : 0) + (getItemInfo(this.heldBlock)?.kind === 'shield' ? guardLift : 0), -this.handSwing * 0.14 - (montadoFp ? 0.08 : 0));
      // Picareta igual Minecraft: balanca de lado (gira no eixo Y/Z
      // inclinando a ferramenta) enquanto desce pra bater no bloco.
      const balanco = Math.sin(Math.min(1, this.handSwing) * Math.PI);
      this.fpHand.rightGroup.rotation.set(-balanco * 0.95, -balanco * 0.55, balanco * 0.38);
      this.fpHand.leftGroup.position.set(-bobX * 0.6 + (montadoFp ? 0.08 : 0), -bobY * 0.7 - (montadoFp ? 0.1 : 0) + (getItemInfo(this.offhandItem)?.kind === 'shield' ? guardLift : 0), guardLift * 0.4 - (montadoFp ? 0.08 : 0));
      this.fpHand.group.visible = !this.modoEspectador;
      this.localCharRig.group.visible = false;
    } else {
      // 3ª pessoa volta ao FOV normal (72): o FOV maior é só da 1ª.
      const fovTerceira = THREE.MathUtils.damp(this.camera.fov, 72, 8, dtCam);
      if (Math.abs(fovTerceira - this.camera.fov) > 0.05) {
        this.camera.fov = fovTerceira;
        this.camera.updateProjectionMatrix();
      }
      this.posicionarCameraTerceiraPessoa(eyeX, eyeY, eyeZ, dtCam);
      this.fpHand.group.visible = false;
      this.localCharRig.group.visible = !this.modoEspectador;
      this.localCharRig.group.position.copy(this.pos);
      this.localCharRig.group.position.y += this.montadoEm && this.montariaControlada ? (this.montadoEm.kind === 'cavalo' ? 1.42 : 1.12) : 0;
      this.localCharRig.group.rotation.y = this.yaw + Math.PI;
      this.localCharRig.head.rotation.x = -this.pitch * 0.6;
      // Curva montado: diferença de yaw por segundo (suavizada) para
      // o personagem inclinar para o lado da curva na animação.
      if (this.montariaPrevYaw !== null && dtCam > 0) {
        let dYaw = this.yaw - this.montariaPrevYaw;
        while (dYaw > Math.PI) dYaw -= Math.PI * 2;
        while (dYaw < -Math.PI) dYaw += Math.PI * 2;
        this.montariaTurnRate = THREE.MathUtils.damp(this.montariaTurnRate, dYaw / dtCam, 6, dtCam);
      }
      this.montariaPrevYaw = this.yaw;
      this.localCharRig.animate(
        elapsed,
        speedXZ > 0.5,
        inWater,
        false,
        (this.miningHeld || this.toqueQuebrando) && !this.menuOpen ? true : this.handSwing > 0.05,
        this.agachado && !this.montadoEm,
        this.montadoEm && this.montariaControlada
          ? { speed: speedXZ, airborne: !this.onGround, turn: this.montariaTurnRate }
          : null,
        this.shieldBlocking,
      );
    }
  }

  private getVehicleCollider(type: VehicleType) {
    switch (type) {
      case 'navio_explorador':
        return { halfW: 1.85, halfL: 4.15, height: 2.75, radius: 3.6 };
      case 'lancha':
        return { halfW: 1.05, halfL: 2.25, height: 1.45, radius: 2.1 };
      default:
        return { halfW: 1.05, halfL: 2.25, height: 1.45, radius: 2.1 };
    }
  }

  private isPointInsideVehicleXZ(px: number, pz: number, veh: VehicleState, padding = 0): boolean {
    const col = this.getVehicleCollider(veh.type);
    const dx = px - veh.x;
    const dz = pz - veh.z;
    const cosY = Math.cos(veh.yaw);
    const sinY = Math.sin(veh.yaw);
    const lx = dx * cosY - dz * sinY;
    const lz = dx * sinY + dz * cosY;
    return Math.abs(lx) <= col.halfW + padding && Math.abs(lz) <= col.halfL + padding;
  }

  /** Topo do bloco solido mais alto logo embaixo dos pes (ate yMax). */
  private topoChaoSobPes(x: number, z: number, yMax: number): number | null {
    const r = 0.26;
    let melhor: number | null = null;
    for (let bx = Math.floor(x - r); bx <= Math.floor(x + r); bx++) {
      for (let bz = Math.floor(z - r); bz <= Math.floor(z + r); bz++) {
        for (let by = Math.floor(yMax); by >= Math.floor(yMax) - 2; by--) {
          if (this.isSolidAt(bx, by, bz) && by + 1 <= yMax + 0.001) {
            if (melhor === null || by + 1 > melhor) melhor = by + 1;
            break;
          }
        }
      }
    }
    return melhor;
  }

  /** Tem bloco sólido logo embaixo dos pés nesta posição? (pontezinha) */
  private temChaoEmbaixo(x: number, z: number): boolean {
    const r = 0.26;
    const by = Math.floor(this.pos.y - 0.02);
    for (let bx = Math.floor(x - r); bx <= Math.floor(x + r); bx++) {
      for (let bz = Math.floor(z - r); bz <= Math.floor(z + r); bz++) {
        if (this.isSolidAt(bx, by, bz)) return true;
      }
    }
    return false;
  }

  private collidesPlayer(x: number, y: number, z: number): boolean {
    if (this.modoEspectador) return false; // espectador atravessa tudo
    const r = 0.26;
    const minBx = Math.floor(x - r);
    const maxBx = Math.floor(x + r);
    const minBy = Math.floor(y + 0.02);
    const maxBy = Math.floor(y + 1.72);
    const minBz = Math.floor(z - r);
    const maxBz = Math.floor(z + r);

    for (let bx = minBx; bx <= maxBx; bx++) {
      for (let by = minBy; by <= maxBy; by++) {
        for (let bz = minBz; bz <= maxBz; bz++) {
          if (this.isSolidAt(bx, by, bz)) return true;
        }
      }
    }

    // Solid collision against parked & moving vehicles
    for (const [vid, veh] of this.vehicles.entries()) {
      if (vid === this.activeVehicleId) continue;
      const col = this.getVehicleCollider(veh.type);
      if (y + 1.72 > veh.y + 0.08 && y < veh.y + col.height - 0.08) {
        if (this.isPointInsideVehicleXZ(x, z, veh, 0.28)) return true;
      }
    }
    return false;
  }

  private findCollisionTopY(x: number, y: number, z: number): number | null {
    const r = 0.26;
    const minBx = Math.floor(x - r);
    const maxBx = Math.floor(x + r);
    const minBy = Math.floor(y);
    const maxBy = Math.floor(y + 1.1);
    const minBz = Math.floor(z - r);
    const maxBz = Math.floor(z + r);

    let highest: number | null = null;
    for (let bx = minBx; bx <= maxBx; bx++) {
      for (let by = minBy; by <= maxBy; by++) {
        for (let bz = minBz; bz <= maxBz; bz++) {
          if (this.isSolidAt(bx, by, bz)) {
            const top = by + 1;
            if (highest === null || top > highest) highest = top;
          }
        }
      }
    }

    // Allow jumping/walking cleanly on top of vehicle roofs and boat/ship decks
    for (const [vid, veh] of this.vehicles.entries()) {
      if (vid === this.activeVehicleId) continue;
      if (!this.isPointInsideVehicleXZ(x, z, veh, 0.22)) continue;
      const col = this.getVehicleCollider(veh.type);
      const deckTop = veh.y + col.height;
      if (deckTop >= y - 0.15 && deckTop <= y + 1.25) {
        if (highest === null || deckTop > highest) highest = deckTop;
      }
    }

    return highest;
  }

  private triggerVehicleBumpSound(speed: number) {
    const now = performance.now();
    if (Math.abs(speed) > 2.4 && now - this.lastVehicleBumpAt > 280) {
      this.lastVehicleBumpAt = now;
      soundEngine.playVehicleBump(Math.min(1.6, Math.abs(speed) / 14));
    }
  }

  private sampleVehiclePoints(cx: number, cz: number, yaw: number, halfW: number, halfL: number): [number, number][] {
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const localOffsets: [number, number][] = [
      [0, 0],
      [0, halfL * 0.88],
      [0, -halfL * 0.88],
      [halfW * 0.85, 0],
      [-halfW * 0.85, 0],
      [halfW * 0.78, halfL * 0.78],
      [-halfW * 0.78, halfL * 0.78],
      [halfW * 0.78, -halfL * 0.78],
      [-halfW * 0.78, -halfL * 0.78],
    ];
    return localOffsets.map(([lx, lz]) => [
      cx + lx * cosY + lz * sinY,
      cz - lx * sinY + lz * cosY,
    ]);
  }

  private collidesVehicleWorld(
    veh: VehicleState,
    nx: number,
    ny: number,
    nz: number,
    category: 'barco',
  ): boolean {
    const col = this.getVehicleCollider(veh.type);
    const pts = this.sampleVehiclePoints(nx, nz, veh.yaw, col.halfW, col.halfL);

    if (category === 'barco') {
      const yLow = Math.floor(WATER_LEVEL + 0.55);
      const yHigh = Math.floor(WATER_LEVEL + 1.65);
      for (const [px, pz] of pts) {
        if (this.getSurfaceYVeiculo(px, pz) > WATER_LEVEL + 0.48) return true;
        const bx = Math.floor(px);
        const bz = Math.floor(pz);
        if (this.isSolidAtSemGerar(bx, yLow, bz) || this.isSolidAtSemGerar(bx, yHigh, bz)) return true;
      }
      return false;
    }

    return false;
  }

  private resolveVehicleEntityCollisions(veh: VehicleState) {
    const col = this.getVehicleCollider(veh.type);

    // 1. Vehicle vs other Vehicles
    for (const [otherId, other] of this.vehicles.entries()) {
      if (otherId === veh.id) continue;
      const otherCol = this.getVehicleCollider(other.type);
      if (veh.y + col.height < other.y + 0.1 || other.y + otherCol.height < veh.y + 0.1) continue;
      const dx = veh.x - other.x;
      const dz = veh.z - other.z;
      const dist = Math.hypot(dx, dz);
      const minDist = col.radius * 0.74 + otherCol.radius * 0.74;
      if (dist < minDist) {
        const nx = dist > 0.001 ? dx / dist : 1;
        const nz = dist > 0.001 ? dz / dist : 0;
        const overlap = minDist - dist;
        veh.x += nx * overlap * 0.75;
        veh.z += nz * overlap * 0.75;
        if (!other.driverId && this.playMode === 'offline') {
          const pushX = other.x - nx * overlap * 0.25;
          const pushZ = other.z - nz * overlap * 0.25;
          const otherCat = VEHICLE_CATALOG[other.type].category;
          if (!this.collidesVehicleWorld(other, pushX, other.y, pushZ, otherCat)) {
            other.x = pushX;
            other.z = pushZ;
            const otherRig = this.vehicleRigs.get(otherId);
            if (otherRig) otherRig.group.position.set(other.x, other.y, other.z);
          }
        }
        this.triggerVehicleBumpSound(veh.speed);
        if (Math.abs(veh.speed) > 1.5) {
          veh.speed *= -0.32;
        }
      }
    }

    // 2. Moving Vehicle vs Hostile Mobs
    if (Math.abs(veh.speed) > 3.5) {
      for (let i = this.mobs.length - 1; i >= 0; i--) {
        const mob = this.mobs[i];
        const dx = mob.x - veh.x;
        const dz = mob.z - veh.z;
        const dist = Math.hypot(dx, dz);
        if (dist < col.radius + 0.55 && Math.abs(mob.y - veh.y) < col.height + 0.8) {
          const len = Math.max(0.1, dist);
          const kb = 6.5 + Math.min(8, Math.abs(veh.speed) * 0.35);
          mob.vx = (dx / len) * kb;
          mob.vz = (dz / len) * kb;
          mob.x += (dx / len) * 0.75;
          mob.z += (dz / len) * 0.75;
          mob.hitFlashUntil = performance.now() + 220;
          if (mob.attackCd <= 0.15) {
            const impactDmg = Math.max(2, Math.floor(Math.abs(veh.speed) * 0.32));
            mob.hp -= impactDmg;
            mob.attackCd = 0.55;
            this.triggerVehicleBumpSound(veh.speed);
            if (mob.hp <= 0) {
              if (mob.kind === 'boss') this.handleBossDefeated(mob.x, mob.y, mob.z);
              else if (mob.kind === 'finalboss') this.handleFinalBossDefeated(mob.x, mob.y, mob.z);
              else if (mob.kind === 'goldboss') this.handleGoldBossDefeated(mob.x, mob.y, mob.z);
              this.scene.remove(mob.rig.group); descartarGrupo(mob.rig.group);
              this.mobs.splice(i, 1);
              this.spawnDroppedItem(
                mob.kind === 'skeleton' ? ITEM_IDS.BONE : mob.kind === 'spider' ? ITEM_IDS.STRING : ITEM_IDS.IRON_INGOT,
                1,
                mob.x,
                mob.y + 0.8,
                mob.z,
                0,
                3.2,
                0,
                true,
              );
            }
          }
        }
      }
    }
  }

  private updateActiveVehicle(dt: number, elapsed: number) {
    const veh = this.vehicles.get(this.activeVehicleId!);
    const rig = this.vehicleRigs.get(this.activeVehicleId!);
    if (!veh || !rig) {
      this.activeVehicleId = null;
      return;
    }

    const meta = VEHICLE_CATALOG[veh.type];
    const activeInput = !this.menuOpen && !this.chatFocused;
    let fwdInput =
      (activeInput && (this.keyHeld('forward')) ? 1 : 0) -
      (activeInput && (this.keyHeld('back')) ? 1 : 0);
    let steerInput =
      (activeInput && (this.keyHeld('left')) ? 1 : 0) -
      (activeInput && (this.keyHeld('right')) ? 1 : 0);

    if (activeInput) {
      if (Math.abs(this.touchMove.y) > 0.08) fwdInput -= this.touchMove.y;
      if (Math.abs(this.touchMove.x) > 0.08) steerInput -= this.touchMove.x;
      if (Math.abs(this.gpMoveY) > 0.08) fwdInput -= this.gpMoveY;
      if (Math.abs(this.gpMoveX) > 0.08) steerInput -= this.gpMoveX;
    }
    fwdInput = THREE.MathUtils.clamp(fwdInput, -1, 1);
    steerInput = THREE.MathUtils.clamp(steerInput, -1, 1);

    const boost = activeInput && (this.keyHeld('boost') || this.gpBoost);

    if (meta.category === 'barco') {
      const topSpeed = boost ? meta.maxSpeed * 1.22 : meta.maxSpeed;
      if (Math.abs(fwdInput) > 0.05) {
        veh.speed += fwdInput * 19 * dt;
      } else {
        veh.speed = THREE.MathUtils.damp(veh.speed, 0, 2.1, dt);
      }
      veh.speed = THREE.MathUtils.clamp(veh.speed, -8, topSpeed);

      const steerFactor = Math.min(1, Math.abs(veh.speed) / 3 + 0.25) * (veh.speed >= 0 ? 1 : -1);
      veh.yaw += steerInput * 1.85 * steerFactor * dt;

      const nx = veh.x + Math.sin(veh.yaw) * veh.speed * dt;
      const nz = veh.z + Math.cos(veh.yaw) * veh.speed * dt;

      let collidedShore = false;
      if (!this.collidesVehicleWorld(veh, nx, veh.y, veh.z, 'barco')) {
        veh.x = nx;
      } else {
        collidedShore = true;
      }
      if (!this.collidesVehicleWorld(veh, veh.x, veh.y, nz, 'barco')) {
        veh.z = nz;
      } else {
        collidedShore = true;
      }
      if (collidedShore) {
        this.triggerVehicleBumpSound(veh.speed);
        veh.speed *= -0.32;
      }
      this.resolveVehicleEntityCollisions(veh);

      const groundNext = this.getSurfaceYVeiculo(veh.x, veh.z);
      const bob = Math.sin(elapsed * 2.8) * 0.06;
      const floatY = Math.max(WATER_LEVEL - 0.05, groundNext - 0.15) + bob;
      veh.y = THREE.MathUtils.damp(veh.y, floatY, 10, dt);

      // Planing bow lift at speed + banking in turns
      veh.pitch = THREE.MathUtils.damp(veh.pitch, -Math.max(0, veh.speed) * 0.0045, 6, dt);
      veh.roll = THREE.MathUtils.damp(veh.roll, -steerInput * 0.16 * Math.min(1, Math.abs(veh.speed) / 14), 6, dt);

      if (rig.propeller) {
        rig.propeller.rotation.z += (3 + Math.abs(veh.speed) * 2.4) * dt;
      }
      if (Math.abs(veh.speed) > 10 && Math.floor(elapsed * 20) % 2 === 0) {
        const wakeX = veh.x - Math.sin(veh.yaw) * 2.9;
        const wakeZ = veh.z - Math.cos(veh.yaw) * 2.9;
        this.spawnSmoke(wakeX, WATER_LEVEL + 0.18, wakeZ, 'white');
      }

      const camDist = 8.4;
      const cp = Math.cos(this.pitch);
      const targetCamX = veh.x + Math.sin(this.yaw) * cp * camDist;
      const targetCamZ = veh.z + Math.cos(this.yaw) * cp * camDist;
      const targetCamY = Math.max(
        WATER_LEVEL + 1.4,
        this.getSurfaceYVeiculo(targetCamX, targetCamZ) + 0.9,
        veh.y + 1.7 - Math.sin(this.pitch) * camDist,
      );
      this.camera.position.lerp(_v1.set(targetCamX, targetCamY, targetCamZ), 1 - Math.exp(-12 * dt));
      this.camera.lookAt(veh.x, veh.y + 1.0, veh.z);
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, 72 + Math.min(7, Math.abs(veh.speed) * 0.3), 6, dt);
      this.camera.updateProjectionMatrix();
    }

    rig.group.position.set(veh.x, veh.y, veh.z);
    rig.group.rotation.set(veh.pitch, veh.yaw, veh.roll, 'YXZ');

    this.pos.set(veh.x, veh.y + 0.5, veh.z);
  }

  private updateRemoteEntities(dt: number, elapsed: number) {
    for (const [vid, veh] of this.vehicles.entries()) {
      if (vid === this.activeVehicleId) continue;
      const rig = this.vehicleRigs.get(vid);
      const target = this.vehicleTargets.get(vid);
      if (!rig || !target) continue;

      rig.group.position.x = THREE.MathUtils.damp(rig.group.position.x, target.x, 10, dt);
      rig.group.position.y = THREE.MathUtils.damp(rig.group.position.y, target.y, 10, dt);
      rig.group.position.z = THREE.MathUtils.damp(rig.group.position.z, target.z, 10, dt);
      rig.group.rotation.set(target.pitch, target.yaw, target.roll, 'YXZ');

      if (rig.propeller && (veh.driverId || veh.speed > 2)) {
        rig.propeller.rotation.z += (8 + veh.speed) * dt;
      }
      if (Math.abs(veh.speed) > 0.5) {
        for (const w of rig.wheels) {
          w.rotation.x += veh.speed * dt * 1.5;
        }
      }
    }

    for (const [pid, player] of this.remotePlayers.entries()) {
      const rig = this.remoteRigs.get(pid);
      const target = this.remoteTargets.get(pid);
      if (!rig || !target) continue;

      if (player.vehicleId) {
        const vehRig = this.vehicleRigs.get(player.vehicleId);
        if (vehRig) {
          rig.group.position.copy(vehRig.group.position).add(_v2.set(0, 0.55, 0));
          rig.group.rotation.y = vehRig.group.rotation.y;
          rig.animate(elapsed, false, false, true, false);
        }
      } else {
        rig.group.position.x = THREE.MathUtils.damp(rig.group.position.x, target.x, 12, dt);
        rig.group.position.y = THREE.MathUtils.damp(rig.group.position.y, target.y, 12, dt);
        rig.group.position.z = THREE.MathUtils.damp(rig.group.position.z, target.z, 12, dt);
        rig.group.rotation.y = target.yaw + Math.PI;
        rig.head.rotation.x = -player.pitch * 0.6;
        // Jogador longe: animação de 3 em 3 frames (nem dá para ver).
        const distRemoto = Math.hypot(this.pos.x - target.x, this.pos.z - target.z);
        this.sombraRigPorDistancia(rig.group, distRemoto, false);
        const longeRemoto = distRemoto > this.distanciaCulling;
        if (!longeRemoto || this.frameContador % 3 === 0) {
          rig.animate(elapsed, player.walking, player.swimming, false, false);
        }
        // Pisca vermelho ao apanhar, igual Minecraft.
        const piscando = performance.now() < (this.remoteFlashAte.get(pid) || 0);
        if (piscando !== this.remoteFlashAtivo.has(pid)) {
          if (piscando) this.remoteFlashAtivo.add(pid);
          else this.remoteFlashAtivo.delete(pid);
          rig.group.traverse((obj) => {
            const mesh = obj as THREE.Mesh;
            const mat = mesh.material as THREE.MeshLambertMaterial | undefined;
            if (!mat || !('emissive' in mat)) return;
            if (mat.userData.emissiveOriginal === undefined) {
              mat.userData.emissiveOriginal = mat.emissive.getHex();
            }
            mat.emissive.setHex(piscando ? 0x991b1b : mat.userData.emissiveOriginal);
          });
        }
      }
    }
  }

  private updateParticles(dt: number) {
    for (let i = this.smokeParticles.length - 1; i >= 0; i--) {
      const p = this.smokeParticles[i];
      p.life += dt;
      const k = p.life / p.maxLife;
      if (k >= 1) {
        this.scene.remove(p.mesh);
        this.smokeParticles.splice(i, 1);
      } else {
        const s = 1 + k * 2.2;
        p.mesh.scale.set(s, s, s);
      }
    }

    for (let i = this.debrisParticles.length - 1; i >= 0; i--) {
      const d = this.debrisParticles[i];
      d.life += dt;
      if (d.life >= d.maxLife) {
        this.devolverFragmento(d.mesh);
        this.debrisParticles.splice(i, 1);
      } else {
        d.vy -= (d.grav ?? 16) * dt;
        d.mesh.position.x += d.vx * dt;
        d.mesh.position.y += d.vy * dt;
        d.mesh.position.z += d.vz * dt;
        // Colisao simplificada: quica 1x no chao do bloco quebrado.
        if (d.chaoY !== undefined && d.mesh.position.y < d.chaoY + 0.08 && d.vy < 0) {
          d.mesh.position.y = d.chaoY + 0.08;
          d.vy *= -0.35; d.vx *= 0.6; d.vz *= 0.6;
        }
        d.mesh.rotation.x += dt * 7;
        d.mesh.rotation.y += dt * 5;
        const sc = Math.max(0.12, 1 - d.life / d.maxLife) * (d.escalaBase ?? 1);
        d.mesh.scale.setScalar(sc);
      }
    }
  }

  private pushHudSnapshot(_force: boolean) {
    const biomeId = getBiomeAt(this.pos.x, this.pos.z);
    const biomeBase = BIOME_CATALOG[biomeId];
    // Numa dimensão o chip mostra a dimensão, não o bioma do
    // overworld nas mesmas coordenadas ("Deserto 42°" na Sombria).
    const biome = this.dimension === 'overworld' ? biomeBase : {
      ...biomeBase,
      name: DIM_NAMES[this.dimension],
      subtitle: '',
      temperatura: this.dimension === 'sombria' ? 18 : 26,
      climaRotulo: this.dimension === 'sombria' ? 'Frio e escuro' : 'Brilhante',
      quedaNoite: 0,
    };
    const inVehicle = this.activeVehicleId ? this.vehicles.get(this.activeVehicleId) ?? null : null;
    // Prompt do alvo mirado ganha do veículo perto (igual ao E).
    const interativoMiradoHud = inVehicle ? null : this.interativoValendo();
    // Mirando na cama/porta o prompt é delas, não do veículo do lado.
    const mirandoCamaOuPorta = !inVehicle && (this.camaDaVilaNaMira() !== null ||
      (this.alvoNoAlcance() && this.targetBlock !== null &&
        [BLOCK_IDS.BED, BLOCK_IDS.BED_CABECEIRA, BLOCK_IDS.PORTA, BLOCK_IDS.PORTA_CIMA,
         BLOCK_IDS.PORTA_ABERTA, BLOCK_IDS.PORTA_ABERTA_CIMA]
          .includes(this.getBlockAt(this.targetBlock.x, this.targetBlock.y, this.targetBlock.z) as never)));
    const nearbyVehicle = inVehicle || interativoMiradoHud || mirandoCamaOuPorta ? null : this.findNearbyVehicle();
    const nearbyChest = inVehicle || nearbyVehicle || interativoMiradoHud ? null : this.findNearbyChest();
    // Um prompt só: o interativo mirado e de perto. Mirando na cama
    // ou longe, nenhum prompt de baú/fornalha aparece.
    const interativo = nearbyChest ? null : interativoMiradoHud;
    const nearbyBauKey = interativo?.tipo === 'bau' ? interativo.key : null;
    const nearbyFurnaceKey = interativo?.tipo === 'fornalha' ? interativo.key : null;
    const nearbyMesaKey = interativo?.tipo === 'mesa' ? interativo.key : null;
    const nearbyEncantamentoKey = interativo?.tipo === 'encantamento' ? interativo.key : null;
    const nearbyVitrolaKey = interativo?.tipo === 'vitrola' ? interativo.key : null;
    const nearbyNpc = inVehicle || nearbyVehicle || nearbyChest || interativo ? null : this.findNearbyNpc();

    const allPlayers: PlayerState[] = [
      {
        id: this.localPlayerId || 'local',
        name: this.playerName,
        x: this.pos.x,
        y: this.pos.y,
        z: this.pos.z,
        yaw: this.yaw,
        pitch: this.pitch,
        skin: this.skin,
        vehicleId: this.activeVehicleId,
        walking: false,
        swimming: false,
        heldBlock: this.heldBlock,
        offhandItem: this.offhandItem,
        voiceActive: this.voice.active,
        speaking: this.voice.speaking,
      },
      ...Array.from(this.remotePlayers.values()).filter((pl) => !pl.espectador),
    ];

    const t = this.getTimeOfDay();
    // Temperatura do clima do bioma: cheia de dia, cai a noite
    // (deserto/sertao esfriam muito), chuva refresca.
    const solAlto = Math.max(0, Math.min(1, Math.sin((t - 0.25) * Math.PI * 2) * 1.4 + 0.35));
    const climaTemp = Math.round(
      biome.temperatura - biome.quedaNoite * (1 - solAlto)
      - (this.weather === 'chuva' ? 3 : this.weather === 'tempestade' ? 5 : 0),
    );
    this.callbacks.onHudUpdate({
      x: Math.round(this.pos.x),
      y: Math.round(this.pos.y),
      z: Math.round(this.pos.z),
      yaw: this.yaw,
      biome,
      placeName: this.dimension === 'overworld' ? getPlaceAt(Math.floor(this.pos.x), Math.floor(this.pos.z)) : null,
      cameraMode: this.cameraMode,
      inVehicle,
      nearbyVehicle,
      nearbyNpc,
      playerCount: allPlayers.length,
      players: allPlayers,
      vehicles: Array.from(this.vehicles.values()),
      connected: this.connected,
      worldMode: this.playMode,
      worldSeed: this.worldSeed,
      timeOfDay: t,
      timePhase: this.getTimePhaseLabel(t),
      pointerLocked: this.pointerLocked,
      mouseCaptured: this.mouseCaptured,
      mousePresoReal: this.mousePreso,
      mouseDetectado: this.mouseDetectado,
      tecladoDetectado: this.tecladoDetectado,
      weather: this.weather,
      climaTemp,
      collectedTrophies: Array.from(this.collectedTrophies),
      boostActive: performance.now() < this.boostUntil,
      gamepadConnected: this.gamepadConnected,
      gamepadName: this.gamepadName,
      inputSource: this.inputSource,
      mouseDiag: this.ponteAndroid()
        ? (this.mouseDiagEventos > 0 || this.nativeMouseCaptured
            ? this.mouseDiagTxt
            : `ponte Android SIM · aguardando evento nativo do mouse · captura ${this.nativeMouseCaptured ? 'SIM' : 'não'} · eventos web ${this.mouseWebEventos}`)
        : `ponte Android NÃO encontrada · origem ${typeof location !== 'undefined' ? location.protocol : '?'}${(window as unknown as { __brasilcraftPonteNativa?: string }).__brasilcraftPonteNativa === 'SIM' ? ' (APK sinalizou, objeto não veio)' : location.protocol.startsWith('http') ? ' (navegador: abre pelo aplicativo BrasilCraft)' : ''} · fonte ${this.inputSource} · captura ${this.pointerLocked ? 'SIM (pointer lock)' : 'não'} · mouse ${this.mouseDetectado ? 'detectado' : 'não detectado'} · eventos web ${this.mouseWebEventos}`,
      alvoBar: this.alvoBar && performance.now() < this.alvoBar.ate && this.alvoBar.hp > 0
        ? { name: this.alvoBar.name, hp: Math.max(0, Math.ceil(this.alvoBar.hp)), maxHp: this.alvoBar.maxHp }
        : null,
      voiceActive: this.voice.active,
      voiceSpeaking: this.voice.speaking,
      nearbySpeakers: this.voice.nearbySpeakers,
      diagToque: `vetor ${this.touchMove.x.toFixed(2)},${this.touchMove.y.toFixed(2)} · ${
        Math.hypot(this.touchMove.x, this.touchMove.y) < 0.12 ? 'parado'
        : Math.abs(this.touchMove.y) >= Math.abs(this.touchMove.x)
          ? (this.touchMove.y < 0 ? 'frente' : 'tras')
          : (this.touchMove.x < 0 ? 'esquerda' : 'direita')
      } · Quebrar ${this.miningHeld || this.toqueQuebrando ? 'SEGURADO' : 'solto'} · alvo ${this.targetBlock ? `${this.targetBlock.x},${this.targetBlock.y},${this.targetBlock.z}` : 'nenhum'} · rachadura ${Math.round(this.mineProgress * 100)}% · fonte ${this.inputSource} · captura ${this.nativeMouseCaptured ? 'SIM' : this.capturaPausadaToque ? 'pausada-toque' : 'nao'}`,
      miningProgress: this.mineProgress,
      ataqueRecarga: this.attackCooldown > 0 && this.ultimoGolpeMs > 0
        ? { inicioMs: this.ultimoGolpeMs, duracaoMs: Math.round(this.attackCooldownTotal * 1000) }
        : null,
      hp: this.hp,
      maxHp: this.maxHp,
      defense: this.getTotalDefense(),
      armor: this.armor,
      gameMode: this.gameMode,
      isFlying: this.isFlying,
      hunger: this.hunger,
      sede: this.sede,
      maxSede: this.maxSede,
      addonOceano: this.addonOceanoAtivo,
      maxHunger: this.maxHunger,
      saturation: this.saturation,
      oxygen: Math.round(this.oxygen),
      maxOxygen: this.maxOxygen,
      underwater: !this.activeVehicleId && this.isHeadUnderwater(),
      naLava: !this.activeVehicleId && this.isPlayerInLava(),
      olharAmaldicoado: performance.now() < this.olharAmaldicoadoAte,
      totemAtivou: performance.now() < this.totemAnimAte,
      plantaGuia: this.plantaGuiaInfo,
      agachado: this.agacharAlternado,
      shieldBlocking: this.shieldBlocking,
      nearbyChest,
      nearbyBauKey,
      nearbyFurnaceKey,
      nearbyMesaKey,
      nearbyEncantamentoKey,
      nearbyVitrolaKey,
      vitrolaTocandoNome: this.vitrolaTocador.discoAtual?.nome.replace('Disco: ', '') ?? null,
      hurtFlashAt: this.hurtFlashAt,
      questStage: this.getQuestStage(),
      questLabel: this.getQuestLabel(),
      servidor: this.infoServidorHud(),
      bossBar: this.getBossBar(),
      telhado: this.telhadoHudInfo(),
    });
  }

  public dispose() {
    this.disposed = true;
    this.pararVitrola();
    this.exitPointerLock(true);
    document.documentElement.classList.remove('bc-mouse-sem-cursor');
    soundEngine.stopVehicleAudio();
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    if (this.offlineSaveTimer) clearTimeout(this.offlineSaveTimer);
    this.voice?.dispose();
    if (this.ws) {
      this.ws.onclose = null;
      this.ws.close();
      this.ws = null;
    }

    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('orientationchange', this.onResize);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('gamepadconnected', this.onGamepadChange);
    window.removeEventListener('gamepaddisconnected', this.onGamepadChange);
    this.cancelarRefixarTimers();
    if (this.pointerLockTimer) window.clearTimeout(this.pointerLockTimer);
    document.removeEventListener('pointerlockchange', this.onPointerLockChange);
    document.removeEventListener('pointerlockerror', this.onPointerLockError);
    window.removeEventListener('pointermove', this.onPointerMoveDetect);
    window.removeEventListener('touchstart', this.onJanelaTouchStart, { capture: true } as EventListenerOptions);
    window.removeEventListener('touchend', this.onJanelaTouchEnd, { capture: true } as EventListenerOptions);
    window.removeEventListener('touchcancel', this.onJanelaTouchEnd, { capture: true } as EventListenerOptions);
    try { this.mqPonteiroFino?.removeEventListener?.('change', this.onPonteiroPrincipalMudou); } catch { /* sem matchMedia */ }
    window.removeEventListener('mousemove', this.onMouseMove);
    this.renderer.domElement.removeEventListener('wheel', this.onMouseWheel);
    window.removeEventListener('mouseup', this.onMouseUp);
    this.renderer.domElement.removeEventListener('mousedown', this.onMouseDown);
    this.renderer.domElement.removeEventListener('touchstart', this.onCanvasTouchStart);
    this.renderer.domElement.removeEventListener('touchmove', this.onCanvasTouchMove);
    this.renderer.domElement.removeEventListener('touchend', this.onCanvasTouchEnd);
    this.renderer.domElement.removeEventListener('touchcancel', this.onCanvasTouchEnd);
    this.renderer.domElement.removeEventListener('contextmenu', this.onContextMenu);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.onContextLost);
    this.renderer.domElement.removeEventListener('webglcontextrestored', this.onContextRestored);

    for (const tex of this.crackTextures) tex.dispose();
    for (const id of Array.from(this.droppedItems.keys())) {
      this.removeDroppedItem(id);
    }
    for (const m of this.mobs) {
      this.scene.remove(m.rig.group); descartarGrupo(m.rig.group);
    }
    this.mobs = [];
    for (const cm of this.chunkMeshes.values()) {
      disposeChunkMesh(cm);
    }
    this.chunkMeshes.clear();
    this.renderer.dispose();
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
