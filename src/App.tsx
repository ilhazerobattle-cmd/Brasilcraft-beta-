import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Anchor,
  ArrowDown,
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  ArrowUp,
  BedDouble,
  BookOpen,
  Check,
  Move,
  Camera,
  Car,
  CloudLightning,
  CloudRain,
  Dices,
  Download,
  Droplets,
  Feather,
  Flame,
  Gamepad2,
  Gem,
  Globe,
  Hammer,
  HardDrive,
  Heart,
  Maximize2,
  Menu,
  MessageCircle,
  MessageSquare,
  Mic,
  MicOff,
  Palette,
  Plane,
  Play,
  Plus,
  QrCode,
  RotateCcw,
  Send,
  Settings,
  Shield,
  Smartphone,
  Store,
  Sun,
  Trash2,
  Trophy,
  User,
  Utensils,
  Volume2,
  VolumeX,
  X,
  Crown,
  Lock,
  ShoppingCart,
  ClipboardCheck,
  Users,
  Zap,
  Drumstick,
} from 'lucide-react';
import { GameModal, type MenuTab } from './components/GameModal.tsx';
import type { EstruturaPlanta } from './shared/construcoes.ts';
import type { PreviaEstruturaInfo } from './engine/worldEngine.ts';
import { LojaEmBreve } from './components/LojaEmBreve.tsx';
import { AddonsMundo } from './components/AddonsMundo.tsx';
import { ConfigMundo } from './components/ConfigMundo.tsx';
import { ADDON_OCEANO_ID, addonLiberadoPara } from './engine/addons.ts';
import { PainelDono } from './components/PainelDono.tsx';
import { PainelAmizade } from './components/PainelAmizade.tsx';
import { RecargaPix } from './components/RecargaPix.tsx';
import { LobbyNovo } from './components/LobbyNovo.tsx';
import { PAISAGEM_LOBBY } from './assets/lobbyPaisagem.ts';
import {
  codificarSinalOuro, darOuro, decodificarSinalOuro, interpretarDarouro, resgatarPresentesOuro,
} from './engine/recarga.ts';
import {
  codificarSinalEvento, decodificarSinalEvento, entrarNoEvento, interpretarEvento,
  lerEventoAtivo, novoEvento, salvarEventoAtivo, type EventoAtivo,
} from './engine/eventos.ts';
import {
  AJUDA_COMANDOS,
  TP_PRAZO_MS,
  codificarSinalTp,
  decodificarSinalTp,
  interpretarComandoTp,
} from './engine/teleporte.ts';
import {
  buscarCasa,
  consertarMundo,
  definirDeslocamentoCama,
  deslocamentoCama,
  desmarcarSpawnNaCama,
  isDono,
  lerSpawnNaCama,
  limparDeslocamentosCama,
  limparSpawnNaCamaDe,
  marcarSpawnNaCama,
  marcarSpawnNaCamaColocada,
  moverCamaPasso,
  moverCasa,
  moverCasaPasso,
  podeEntrar,
  type SpawnNaCama,
} from './engine/dono.ts';
import type { ItemLoja, PedidoLoja } from './engine/loja.ts';
import { desbloquearSkin, isSkinComprada } from './engine/loja.ts';
import { ItemIcon } from './components/ItemIcon.tsx';
import { Minimap } from './components/Minimap.tsx';
import { SkinPreview } from './components/SkinPreview.tsx';
import { TouchGamepadHud } from './components/TouchGamepadHud.tsx';
import {
  getTouchHudLayout,
  HUD_SIZE_SCALE,
  resetTouchHudLayout,
  saveTouchHudLayout,
  type HudOffset,
  type HudSize,
  type TouchHudLayout,
} from './engine/touchHudLayout.ts';
import {
  alternarMusica,
  getVolumeMusica,
  iniciarMusicaLobby,
  isMusicaLigada,
  pararMusicaLobby,
  setMusicaLigada,
  setVolumeMusica,
} from './engine/musicaLobby.ts';
import { LobbyRoom } from './components/LobbyRoom.tsx';
import { buildLobbyWsUrl, LINK_SERVIDOR, SABOR_APK } from './engine/serverUrl.ts';
import { claimNick, resetarSenhaNick } from './engine/lobbyClient.ts';
import { ehErroDeConexaoNick, getDeviceToken, hashSenhaNick, loadLockedNick, type LockedNick, saveLockedNick } from './engine/nick.ts';
import {
  VERSAO_ATUAL_MARCA,
  aplicarAtualizacaoAutomatica,
  verificarAtualizacao,
  type EstadoAtualizacao,
} from './engine/atualizacao.ts';

const CAMERA_NAMES: Record<CameraMode, string> = { first: '1ª pessoa', second: '2ª pessoa', third: '3ª pessoa' };
const CAMERA_SHORT: Record<CameraMode, string> = { first: '1ª', second: '2ª', third: '3ª' };
import { soundEngine } from './engine/audio.ts';
import { BIOME_CATALOG, generateRandomSeed } from './engine/noise.ts';
import {
  BrasilWorldEngine,
  CONFIG_RENDER_PADRAO,
  type CameraMode,
  type ConfigRenderizacao,
  type HudSnapshot,
  type TimePreset,
} from './engine/worldEngine.ts';

// Presets da Configuração de Renderização (igual ao Minecraft):
// Baixo = bem leve, Médio = padrão otimizado do Moto G9, Alto = bonito.
const PRESETS_RENDER: Record<ConfigRenderizacao['graficos'], ConfigRenderizacao> = {
  baixo: {
    distanciaChunks: 3, graficos: 'baixo', sombras: false, escalaResolucao: 0.85,
    particulas: 'baixo', nuvens: true, aguaBonita: false, distanciaEntidades: 48, fpsMaximo: 30,
  },
  medio: { ...CONFIG_RENDER_PADRAO },
  alto: {
    distanciaChunks: 6, graficos: 'alto', sombras: true, escalaResolucao: 1,
    particulas: 'alto', nuvens: true, aguaBonita: true, distanciaEntidades: 82, fpsMaximo: 0,
  },
};

function carregarConfigRender(): ConfigRenderizacao {
  try {
    const raw = localStorage.getItem('brasilcraft_config_render');
    if (raw) return { ...CONFIG_RENDER_PADRAO, ...(JSON.parse(raw) as Partial<ConfigRenderizacao>) };
  } catch { /* usa o padrão */ }
  return { ...CONFIG_RENDER_PADRAO };
}
import {
  type CraftingRecipe,
  FURNACE_FUELS,
  FURNACE_RECIPES,
  FURNACE_SMELT_SECONDS,
  INITIAL_INVENTORY,
} from './shared/crafting.ts';
import {
  type ArmorLoadout,
  type ArmorSlotType,
  BIOME_TROPHIES,
  BLOCK_IDS,
  type ChatMessage,
  type FurnaceState,
  type GameMode,
  getItemInfo,
  durabilidadeMaxima,
  ENCANTAMENTOS,
  encantamentoAceitaItem,
  nivelEncantamento,
  rotuloEncantamentos,
  ITEM_IDS,
  PILHA_MAXIMA,
  quantoCabe,
  tamanhoDaPilha,
  type HatStyle,
  CONFIG_MUNDO_PADRAO,
  type ConfigMundo as ConfigMundoTipo,
  type SavedWorldMeta,
  type ShipwreckInfo,
  type ShirtStyle,
  SKIN_PRESETS,
  SKINS_NATAL,
  telhadoEquivalente,
  type SkinConfig,
  VEHICLE_CATALOG,
  type VehicleType,
  type WeatherKind,
} from './shared/types.ts';

// Empty starting slots (0 = empty) just like Minecraft survival!
const INITIAL_HOTBAR: number[] = [0, 0, 0, 0, 0, 0, 0, 0, 0];
// Páginas do livro Guia dos Portais — escrito igual ao jogo de verdade:
// receitas do Crafting (Especiais), Altar do Tesouro dropando a Chave
// Sombria ao quebrar, e os portais de retorno que já nascem nas dimensões.
const PAGINAS_LIVRO_PORTAIS: { titulo: string; desenho: string; cor: string; linhas: string[] }[] = [
  {
    titulo: '📖 Guia dos Portais e das Dimensões',
    desenho: '🟨🟨🟨🟨\n🟨🟢🟢🟨\n🟨🟢🟢🟨\n🟨🟨🟨🟨',
    cor: '#facc15',
    linhas: [
      'Neste mundo tem DOIS portais:',
      '🟢 Portal do Tesouro — verde com dourado. Leva para a Dimensão do Tesouro.',
      '🟣 Portal Sombrio — roxo com vermelho. Leva para a Dimensão Sombria, onde mora o Boitatá.',
      'A ordem certa é: primeiro o Tesouro, depois o Sombrio. É no Tesouro que você pega a Chave Sombria.',
      'Vira a página que eu te ensino passo a passo. 👉',
    ],
  },
  {
    titulo: '🟢 Portal do Tesouro — como abrir',
    desenho: '🟨🟨🟨🟨\n🟨🟢🟢🟨\n🟨🟢🟢🟨\n🟨🟨🟨🟨',
    cor: '#22c55e',
    linhas: [
      '1) Junta os materiais:',
      '• 4 Topázios — veio de topázio bem fundo na caverna. Só quebra com Picareta de Diamante.',
      '• 4 Barras de Ouro — veio de ouro na caverna, com Picareta de Ferro. Já cai a barra pronta.',
      '2) Monta na grade 3x3 da Mesa de Construção: 4 topázios + 4 barras de ouro = Portal do Tesouro.',
      '3) Pega o portal na mão, mira no chão e toca em Colocar. Ele monta sozinho com moldura dourada de blocos, igual ao portal do Nether: 4 de largura x 5 de altura. Precisa de espaço livre e chão embaixo!',
      '4) Anda para dentro do miolo verde girando... e você aparece na Dimensão do Tesouro! ✨',
    ],
  },
  {
    titulo: '✨ Dimensão do Tesouro',
    desenho: '🏝️ 💎 🪙',
    cor: '#facc15',
    linhas: [
      'É um céu dourado cheio de ilhas flutuantes.',
      'Nas ilhas tem minério de ouro, diamante e topázio, árvore dourada, Erva Dourada e Cogumelo Dourado (para poções).',
      '⚠️ Cuidado: entre as ilhas é vazio. Se cair, você se machuca. Anda com calma!',
      '🔑 Perto de onde você chega tem o Altar do Tesouro, dourado. Quebra ele com a picareta: cai a CHAVE SOMBRIA. Pega ela!',
      '🔵 Para voltar: entra no Portal de Retorno, o azul, pertinho de onde você chegou. Você volta perto do portal que colocou no mundo.',
    ],
  },
  {
    titulo: '🟣 Portal Sombrio — como abrir',
    desenho: '⬛⬛⬛⬛\n⬛🟣🟣⬛\n⬛🟣🟣⬛\n⬛⬛⬛⬛',
    cor: '#a855f7',
    linhas: [
      '1) Junta os materiais:',
      '• 1 Chave Sombria — a que caiu do Altar do Tesouro (página anterior).',
      '• 8 Topázios — junta nas ilhas da Dimensão do Tesouro, que lá tem bastante.',
      '2) Monta na grade 3x3 da Mesa de Construção: 1 Chave Sombria + 8 topázios = Portal Sombrio.',
      '3) Pega o portal na mão, mira no chão e toca em Colocar. Ele monta sozinho com moldura escura de obsidiana, igual ao portal do Nether: 4 de largura x 5 de altura. Precisa de espaço livre e chão embaixo!',
      '4) Anda para dentro do miolo roxo girando... e você aparece na Dimensão Sombria! 🌑',
      'Antes de ir: leva espada, armadura e comida. Lá tem perigo!',
    ],
  },
  {
    titulo: '🌑 Dimensão Sombria',
    desenho: '🐍🔥 🌌',
    cor: '#a855f7',
    linhas: [
      'É uma arena fechada, de noite roxa para sempre.',
      '🐍 Lá mora o BOITATÁ, a cobra de fogo guardiã da dimensão. Ele vem para cima de você!',
      'Tem Flor da Sombra e Cogumelo Sombrio para fazer poções, e o Altar Final no meio da arena.',
      'Derrotando o Boitatá, ele dropa 12 topázios e acende o Altar Final da Brasil Quest.',
      '🔙 Para voltar: entra no portal VERDE na beira da arena. Ele te leva para a Dimensão do Tesouro. De lá, entra no portal AZUL e volta para o mundo.',
    ],
  },
  {
    titulo: '👑 O Guardião Dourado (lendário!)',
    desenho: '👑⚔️🛡️',
    cor: '#facc15',
    linhas: [
      'Na Dimensão do Tesouro tem um lendário: o GUARDIÃO DOURADO, um cavaleiro de ouro gigante guardando o tesouro maior.',
      '📍 Onde ele fica: na arena dourada colada na ilha principal, do lado de onde você chega. É só andar para o lado do anel dourado com lampiões — sem pular no vazio!',
      '⚔️ Ele tem 300 de vida, bate forte com a espada dourada e faz INVESTIDA: de tempos em tempos avança de uma vez para cima de você. Desvia para o lado!',
      '🏆 Derrotando ele, cai o prêmio lendário dourado: a Espada Dourada Lendária (26 de dano), o Peitoral Dourado Lendário (11 de defesa), o Coração Dourado, 12 topázios e 40 moedas de ouro.',
      '👑 Com o Coração Dourado + 4 topázios, forja a Coroa Dourada (9 de defesa) na grade da Mesa de Construção.',
      'Leva espada boa, armadura, comida e Poção de Força. Boa luta, aventureiro! ✨',
    ],
  },
  {
    titulo: '🏝️ Estruturas do Tesouro',
    desenho: '🏝️🌳✨\n🟨🟨🟨🟨',
    cor: '#f59e0b',
    linhas: [
      'A Dimensão do Tesouro é feita de estruturas flutuando no céu dourado:',
      '🏝️ Ilha principal — onde você chega: tem o Portal de Retorno azul, o Altar do Tesouro (quebra ele e cai a Chave Sombria) e árvore dourada.',
      '👑 Arena do Guardião Dourado — colada na ilha principal, com anel dourado e lampiões nos cantos. É lá que o lendário guarda o prêmio.',
      '✨ Ilhas menores ao redor — com minério de ouro, diamante e topázio dentro da pedra, Erva Dourada e Cogumelo Dourado para poções.',
      '⚠️ Entre as ilhas é vazio: ponte de blocos ou pula com cuidado. Cair machuca!',
    ],
  },
  {
    titulo: '🌑 Estruturas da Sombria',
    desenho: '🟣⬛🟣\n🐍🔥👑',
    cor: '#7c3aed',
    linhas: [
      'A Dimensão Sombria é uma arena fechada de noite roxa, com estruturas no meio do perigo:',
      '🐍 O Boitatá — a cobra de fogo guardiã. Derrotando ele, cai topázio e o caminho da Brasil Quest abre.',
      '🏛️ Altar Final — no meio da arena. Com a Chave do Brasil forjada, é aqui que o final acontece: o Rei Boitatá, de 500 de vida!',
      '🍄 Cogumelo gigante roxo, Flor da Sombra e Cogumelo Sombrio — ingredientes das poções mais fortes.',
      '🟢 Na beira da arena fica o portal verde de saída: ele leva de volta ao Tesouro, e de lá o portal azul volta para o mundo.',
      '🏆 Vencendo o Rei Boitatá: Coroa do Brasil, Espada e Peitoral Lendários e o título Lenda do Brasil!',
    ],
  },
  {
    titulo: '⛏️ Minérios bem fundo',
    desenho: '🪨💎👑',
    cor: '#38bdf8',
    linhas: [
      'Minério bom agora é BEM fundo na caverna, igual ao Minecraft: descer recompensa!',
      '💎 Diamante, topázio, opala, citrino e quartzo rosa: só nas profundezas, perto do Abismo e das poças de lava do fundo.',
      '🟡 Ouro e esmeralda: cavernas fundas. Ferro e carvão: um pouco mais acima, para começar.',
      '🕳️ A entrada da caverna é mais escondida e a descida é longa. Leva tocha/lampião, comida e blocos para voltar subindo!',
      '🪨 Quebrando a Pedra Lisa da caverna cai Pedra (quebrada): coloca de volta e faz ferramenta de pedra com ela. Na fornalha ela vira Pedra Lisa de novo.',
    ],
  },
  {
    titulo: '💡 Dicas dos portais',
    desenho: '📖✨',
    cor: '#38bdf8',
    linhas: [
      '• O portal fica onde você colocou, com moldura e tudo. Quebrando o miolo ou qualquer bloco da moldura, você desmonta e pega o portal de volta para usar em outro lugar.',
      '• Voltando do Tesouro, você aparece pertinho do portal que colocou no mundo. Coloca ele num lugar seguro!',
      '• Os portais funcionam no mundo offline. No online eles ainda não sincronizam.',
      '• Leva comida e poção: Poção de Força (Erva + Cogumelo Dourados) ajuda muito contra o Boitatá.',
      'Boa viagem, aventureiro! 🗺️',
    ],
  },
];

// Id da Moeda de Ouro (GOLD_COIN em src/shared/types.ts) — moeda da loja.
const MOEDA_OURO_ID = 133;

// Trocas dos aldeoes normais igual Minecraft (pedido do Gilberto):
// cada aldeao com sua profissao e trocas proprias; trocar da XP pro
// aldeao, ele sobe de nivel (Novato -> Mestre) e destrava ofertas.
const PROFISSAO_DO_ALDEAO: Record<string, string> = {
  'Aldeão Bibliotecário': 'Bibliotecário',
  'Bibliotecário': 'Bibliotecário',
  'Aldeão Ferreiro': 'Ferreiro',
  'Ferreiro': 'Ferreiro',
  'Agricultor': 'Agricultor',
  'Pescador': 'Pescador',
  'Comerciante': 'Comerciante',
  'Padeiro': 'Padeiro',
  'Cartógrafo': 'Cartógrafo',
  'Pastor': 'Pastor',
  'Sapateiro': 'Sapateiro',
  'Minerador': 'Minerador',
  'Ferreiro do Deserto': 'Ferreiro',
  'Comerciante do Deserto': 'Comerciante',
};
const NIVEIS_ALDEAO = ['Novato', 'Aprendiz', 'Oficial', 'Especialista', 'Mestre'];
const XP_NIVEL_ALDEAO = [0, 10, 30, 60, 100];
function nivelDoAldeao(xp: number): number {
  let n = 1;
  for (let i = 0; i < XP_NIVEL_ALDEAO.length; i++) if (xp >= XP_NIVEL_ALDEAO[i]) n = i + 1;
  return n;
}
const WORLDS_STORAGE_KEY = 'brasilcraft_worlds_v1';

const DEFAULT_WORLDS: SavedWorldMeta[] = [
  {
    id: 'mundo-brasil-1',
    name: 'Meu Mundo Brasil',
    seed: 'BRASIL2026',
    mode: 'offline',
    createdAt: 1730000000000,
  },
];

function loadSavedWorlds(): SavedWorldMeta[] {
  try {
    const raw = localStorage.getItem(WORLDS_STORAGE_KEY);
    if (!raw) return DEFAULT_WORLDS;
    const parsed = JSON.parse(raw) as SavedWorldMeta[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_WORLDS;
  } catch {
    return DEFAULT_WORLDS;
  }
}

const MENU_SPLASHES = [
  'Brasil de verdade!',
  'Jogue com amigos!',
  'Camisa 10!',
  'Construa o Brasil!',
  'Explore a Amazônia!',
  'Feito com amor!',
  'Tem praia também!',
];

const mcButton =
  'flex h-11 w-full items-center justify-center border-2 border-black bg-[#7a7a7a] px-3 text-base font-black uppercase tracking-wide text-white [text-shadow:2px_2px_0_#3a3a3a] shadow-[inset_2px_2px_0_#b5b5b5,inset_-3px_-3px_0_#4a4a4a] transition-colors hover:bg-[#8f8f8f] hover:[text-shadow:2px_2px_0_#3a3a3a,0_0_6px_#ffffff] active:translate-y-px active:shadow-[inset_2px_2px_0_#4a4a4a,inset_-2px_-2px_0_#b5b5b5] disabled:opacity-50 sm:h-12';


/** Listinha de recarga do ataque igual Minecraft Java: barrinha com
 *  espadinha embaixo da mira, enchendo ate o dano ficar cheio.
 *  Anima local com rAF so enquanto recarrega (HUD do motor e 1x/s). */
function IndicadorAtaqueJava({ recarga }: { recarga: { inicioMs: number; duracaoMs: number } | null }) {
  const [fracao, setFracao] = useState(1);
  useEffect(() => {
    if (!recarga) { setFracao(1); return; }
    let raf = 0;
    const passo = () => {
      const f = Math.max(0, Math.min(1, (Date.now() - recarga.inicioMs) / Math.max(1, recarga.duracaoMs)));
      setFracao(f);
      if (f < 1) raf = requestAnimationFrame(passo);
    };
    passo();
    return () => cancelAnimationFrame(raf);
  }, [recarga]);
  if (!recarga || fracao >= 1) {
    return <div className="mt-1.5 h-[13px]" aria-hidden />;
  }
  return (
    <div
      data-ataque-java={Math.round(fracao * 100)}
      className="mt-1.5 flex items-center gap-1"
      title="Recarga do ataque: espera encher pra dano cheio"
    >
      <span className="text-[12px] leading-none" style={{ filter: 'drop-shadow(1px 1px 0 rgba(0,0,0,0.9))' }}>⚔️</span>
      <div className="h-[6px] w-11 overflow-hidden rounded-sm border border-black/80 bg-slate-900/85">
        <div
          className="h-full bg-gradient-to-r from-amber-300 to-emerald-300"
          style={{ width: `${Math.round(fracao * 100)}%` }}
        />
      </div>
    </div>
  );
}

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<BrasilWorldEngine | null>(null);
  // Engine so nasce ao entrar no mundo (clique rapido 18/12):
  // criar no lobby congelava a thread com os botoes na tela.
  const criarEngineRef = useRef<(() => BrasilWorldEngine | null) | null>(null);
  const chatInputRef = useRef<HTMLInputElement | null>(null);

  const [entered, setEntered] = useState(false);
  // Entrando no mundo (online/offline): o toque responde na hora
  // com esta tela pintada ANTES do trabalho pesado de montar o
  // mundo - nada de botao morto esperando servidor/chunk.
  const [entrandoMundo, setEntrandoMundo] = useState<string | null>(null);
  // Dica do mouse aparece UMA vez por sessao (5 s) e some: ficava
  // presa na tela enquanto a captura nao pegava e atrapalhava.
  const [dicaMouseVista, setDicaMouseVista] = useState(false);
  const dicaMouseTimerRef = useRef<number | null>(null);
  // Atualizacao MANUAL (pedido do Gilberto 15/12: "tira essa
  // atualizacao automatico"): o jogo so confere se tem versao nova
  // pra acender o pontinho verde. NUNCA baixa nem instala sozinho -
  // so baixa quando ELE aperta o botao Atualizar nas Configuracoes.
  const [estadoAtualizacao, setEstadoAtualizacao] = useState<EstadoAtualizacao>({ tipo: 'verificando' });
  const [baixandoAtualizacao, setBaixandoAtualizacao] = useState(false);
  // Tela de manutenção/atualizando com progresso real do download.
  const [progressoAtualizacao, setProgressoAtualizacao] = useState<{ estado: string; pct: number; baixado: number; total: number; motivo: string } | null>(null);
  const conferindoRef = useRef(false);
  const conferirAtualizacao = useCallback(async () => {
    // Sem guarda, conferência manual + intervalo de 5 min podiam
    // resolver fora de ordem e apagar o pontinho de atualização nova.
    if (conferindoRef.current) return;
    conferindoRef.current = true;
    try {
      const estado = await verificarAtualizacao();
      setEstadoAtualizacao((anterior) =>
        anterior.tipo === 'nova' && estado.tipo !== 'nova' ? anterior : estado,
      );
      // AUTOMATICA (29/12): achou versao nova, baixa e recarrega
      // sozinho, sem pontinho nem botao. Salva antes; mundo fica.
      if (estado.tipo === 'nova') {
        try { salvarRef.current(); } catch { /* segue */ }
        aplicarAtualizacaoAutomatica(estado.info);
      }
    } finally {
      conferindoRef.current = false;
    }
  }, []);
  useEffect(() => {
    void conferirAtualizacao();
    // Confere de novo logo (a versao pode ficar pronta minutos depois
    // do anuncio) e ao voltar pro jogo, sem esperar 5 minutos.
    const id = window.setInterval(() => void conferirAtualizacao(), 60 * 1000);
    const aoVoltar = () => { if (!document.hidden) void conferirAtualizacao(); };
    document.addEventListener('visibilitychange', aoVoltar);
    window.addEventListener('focus', aoVoltar);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', aoVoltar);
      window.removeEventListener('focus', aoVoltar);
    };
  }, [conferirAtualizacao]);
  const atualizarAgora = () => {
    // SO MANUAL (20/12): nada baixa/instala sozinho. Apertou o
    // botao = abre o download no navegador; instala por cima
    // pelos Downloads, sem desinstalar e sem fechar o jogo.
    if (estadoAtualizacao.tipo !== 'nova') return;
    salvarRef.current(); // salva tudo antes: nada se perde
    aplicarAtualizacaoAutomatica(estadoAtualizacao.info);
  };
  // Progresso da tela de atualização: lê a ponte nativa a cada 400 ms.
  // Estado "preparando" = APK novo ainda não ficou pronto no GitHub
  // (ou sem internet): a ponte tenta de novo sozinha, a tela explica
  // em vez de dar erro em 0% como antes.
  useEffect(() => {
    if (!baixandoAtualizacao) return;
    let ultimoMovimento = Date.now();
    let ultimoBaixado = -1;
    let semPonteDesde = 0;
    const id = window.setInterval(() => {
      const _wPonte = window as unknown as { BrasilcraftAndroid?: Record<string, unknown>; BrasilCraftAndroid?: Record<string, unknown> };
      const ponte = _wPonte.BrasilcraftAndroid ?? _wPonte.BrasilCraftAndroid;
      try {
        const bruto = ponte?.getProgressoAtualizacao != null
          ? String((ponte.getProgressoAtualizacao as () => string)())
          : '';
        if (!bruto) {
          // Navegador sem ponte: o download abriu em outra aba; não
          // prende o jogador numa barra parada.
          if (!semPonteDesde) semPonteDesde = Date.now();
          else if (Date.now() - semPonteDesde > 6000) {
            setProgressoAtualizacao({ estado: 'erro', pct: 0, baixado: 0, total: 0, motivo: 'navegador' });
          }
          return;
        }
        const [estado, baixado, total, motivo] = bruto.split(',');
        const b = Number(baixado) || 0;
        const t = Number(total) || 0;
        const pct = t > 0 ? Math.min(100, Math.round((b / t) * 100)) : 0;
        if (b !== ultimoBaixado) { ultimoBaixado = b; ultimoMovimento = Date.now(); }
        else if (estado === 'baixando' && Date.now() - ultimoMovimento > 60_000) {
          setProgressoAtualizacao({ estado: 'erro', pct, baixado: b, total: t, motivo: 'sem-internet' });
          return;
        }
        if (estado === 'instalando') salvarRef.current(); // ultimo save antes do instalador abrir
        if (estado === 'concluida' || estado === 'cancelada' || estado === 'atualizado') {
          // Instalou, cancelou ou ja estava na versao: a barrinha
          // SOME (antes ficava presa em 100%) e confere de novo.
          setBaixandoAtualizacao(false);
          setProgressoAtualizacao(null);
          setEstadoAtualizacao({ tipo: 'atualizado' });
          window.setTimeout(() => void conferirAtualizacao(), 1500);
          return;
        }
        setProgressoAtualizacao({ estado: estado || 'baixando', pct, baixado: b, total: t, motivo: motivo || '' });
      } catch { /* ponte ocupada: próximo ciclo lê de novo */ }
    }, 400);
    return () => window.clearInterval(id);
  }, [baixandoAtualizacao, conferirAtualizacao]);
  const [lobbyView, setLobbyView] = useState<'home' | 'worlds' | 'skin' | 'settings'>('home');
  const [lockedNick, setLockedNick] = useState<LockedNick | null>(loadLockedNick);
  const [playerName, setPlayerName] = useState(() => loadLockedNick()?.nick ?? 'Brasuca10');
  const [splash] = useState(() => MENU_SPLASHES[Math.floor(Math.random() * MENU_SPLASHES.length)]);
  const [nickDraft, setNickDraft] = useState('');
  const [nickOwnerKey, setNickOwnerKey] = useState('');
  const [nickSenha, setNickSenha] = useState('');
  const [nickSenha2, setNickSenha2] = useState('');
  const [nickError, setNickError] = useState('');
  const [nickBusy, setNickBusy] = useState(false);
  const [skin, setSkin] = useState<SkinConfig>(() => {
    // Skin escolhida fica salva no aparelho (antes voltava à padrão
    // toda vez que fechava o app).
    try {
      const salvo = JSON.parse(localStorage.getItem('brasilcraft_skin') || 'null');
      if (salvo && typeof salvo === 'object' && salvo.presetName) return salvo as SkinConfig;
    } catch { /* skin salva ilegível: usa a padrão */ }
    return SKIN_PRESETS[0];
  });
  useEffect(() => {
    try { localStorage.setItem('brasilcraft_skin', JSON.stringify(skin)); } catch { /* sem espaço */ }
  }, [skin]);
  const [creditsOpen, setCreditsOpen] = useState(false);
  // Brasil Quest: vitória final (Rei Boitatá derrotado)
  const [questComplete, setQuestComplete] = useState(false);
  const [victoryOpen, setVictoryOpen] = useState(false);
  // Tela de morte: causa da morte (null = vivo). Jogar de novo / Sair.
  const [causaMorte, setCausaMorte] = useState<string | null>(null);
  // Fim da partida Bed Wars: tela de vitoria/derrota com botoes.
  const [fimBedWars, setFimBedWars] = useState<{ vitoria: boolean; titulo: string; subtitulo: string } | null>(null);
  const [armor, setArmor] = useState<ArmorLoadout>({ helmet: 0, chestplate: 0, leggings: 0, boots: 0 });
  const armorRef = useRef(armor);
  armorRef.current = armor;
  const [localPlayerId, setLocalPlayerId] = useState<string | null>(null);

  // Worlds & Seed State
  const [savedWorlds, setSavedWorlds] = useState<SavedWorldMeta[]>(loadSavedWorlds);
  const [playMode, setPlayMode] = useState<'offline' | 'online'>('offline');
  // Sem internet: o modo Online fica desligado e o jogo segue só offline
  // (mundos salvos e criação de mundo não dependem da rede).
  const [semRede, setSemRede] = useState(
    () => typeof navigator !== 'undefined' && !navigator.onLine,
  );
  useEffect(() => {
    const atualizar = () => setSemRede(!navigator.onLine);
    window.addEventListener('online', atualizar);
    window.addEventListener('offline', atualizar);
    return () => {
      window.removeEventListener('online', atualizar);
      window.removeEventListener('offline', atualizar);
    };
  }, []);
  useEffect(() => {
    if (semRede && playMode === 'online') setPlayMode('offline');
  }, [semRede, playMode]);
  const [draftGameMode, setDraftGameMode] = useState<GameMode>('survival');
  const [draftWorldName, setDraftWorldName] = useState('Nova Aventura');
  const [draftSeed, setDraftSeed] = useState(() => generateRandomSeed());
  // Addons/textura do mundo novo (addon-oceano · 15/12)
  const [draftAddons, setDraftAddons] = useState<string[]>([]);
  const [draftTextura, setDraftTextura] = useState('padrao');
  const [draftConfig, setDraftConfig] = useState<ConfigMundoTipo>(CONFIG_MUNDO_PADRAO);
  const [configMundoAtual, setConfigMundoAtual] = useState<ConfigMundoTipo>(CONFIG_MUNDO_PADRAO);
  const [engrenagemNovoAberta, setEngrenagemNovoAberta] = useState(false);
  const configMundoAtualRef = useRef<ConfigMundoTipo>(CONFIG_MUNDO_PADRAO);
  const [presente2027Tick, setPresente2027Tick] = useState(0);
  // Virada de ano automática (vc334): contagem nos últimos 60s do ano
  // e fogos por 60s depois da meia-noite, no lobby e dentro do mundo.
  // Teste: abrir com ?virada=10 conta 10s e solta os fogos.
  const [viradaAgora, setViradaAgora] = useState(() => Date.now());
  const viradaAlvoRef = useRef<number | null>(null);
  useEffect(() => {
    try {
      const t = Number(new URLSearchParams(window.location.search).get('virada'));
      if (t > 0 && t <= 3600) viradaAlvoRef.current = Date.now() + t * 1000;
    } catch { /* sem teste */ }
    const id = window.setInterval(() => setViradaAgora(Date.now()), 500);
    return () => window.clearInterval(id);
  }, []);
  const [mundoEditandoAddons, setMundoEditandoAddons] = useState<string | null>(null);
  const [activeWorldName, setActiveWorldName] = useState('Meu Mundo Brasil');
  const [activeWorldId, setActiveWorldId] = useState<string | null>(null);

  // Settings State
  const [timePreset, setTimePreset] = useState<TimePreset>('auto');
  const [autoWeather, setAutoWeather] = useState(true);
  const [configRender, setConfigRender] = useState<ConfigRenderizacao>(carregarConfigRender);
  // Modo de Otimização: escolha do jogador, salva no aparelho. Ligado, o
  // jogo fica bem leve no celular; desligado, volta ao visual bonito.
  // O jogo nunca desfaz essa escolha sozinho.
  const [modoOtimizacao, setModoOtimizacao] = useState<boolean>(() => {
    try {
      return localStorage.getItem('brasilcraft_modo_otimizacao') === '1';
    } catch {
      return false;
    }
  });
  const [landscapeLock, setLandscapeLock] = useState(true);

  const [hotbar, setHotbar] = useState<number[]>(INITIAL_HOTBAR);
  const hotbarRef = useRef(hotbar);
  hotbarRef.current = hotbar;

  const [offhandItem, setOffhandItem] = useState<number>(0);
  const offhandRef = useRef(offhandItem);
  offhandRef.current = offhandItem;

  const [activeSlot, setActiveSlot] = useState(0);
  // Nome do item na mão (igual ao Minecraft): aparece acima da barra de
  // itens quando pega/troca o item e some depois de ~2 segundos.
  const [nomeItemNaMao, setNomeItemNaMao] = useState<{ nome: string; chave: number } | null>(null);
  const activeSlotRef = useRef(activeSlot);
  activeSlotRef.current = activeSlot;

  const [inventory, setInventory] = useState<Record<number, number>>(INITIAL_INVENTORY);
  // Durabilidade igual ao Minecraft: restante por item (ferramenta,
  // arma, arco, escudo, armadura). Sem registro = item novo, cheio.
  const [durabilidade, setDurabilidade] = useState<Record<number, number>>(() => {
    try { return JSON.parse(localStorage.getItem('brasilcraft_durabilidade') || '{}'); }
    catch { return {}; }
  });
  const durabilidadeRef = useRef(durabilidade);
  durabilidadeRef.current = durabilidade;
  const inventoryRef = useRef(inventory);
  inventoryRef.current = inventory;

  // Encantamentos fundidos nos equipamentos (livro + Mesa de Fusão).
  const [encantamentos, setEncantamentos] = useState<Record<number, string[]>>({});
  const encantamentosRef = useRef(encantamentos);
  encantamentosRef.current = encantamentos;
  // Caixõezinhos da morte: itens ficam onde a pessoa morreu.
  type CaixaoMorte = {
    id: string; x: number; y: number; z: number; dimension: string;
    itens: Record<number, number>; criadoEm: number;
  };
  // XP e nivel igual Minecraft: matar mob/animal da XP, a barrinha
  // verde enche e sobe de nivel. Fica salvo no mundo.
  const [xpJogador, setXpJogador] = useState<{ nivel: number; xp: number }>({ nivel: 0, xp: 0 });
  const xpRef = useRef(xpJogador);
  xpRef.current = xpJogador;
  const xpProximoNivel = (nivel: number) => 7 + nivel * 2;
  const [caixoes, setCaixoes] = useState<CaixaoMorte[]>([]);
  const caixoesRef = useRef(caixoes);
  caixoesRef.current = caixoes;
  // Caixãozinho da morte aberto na tela (botão de pegar os itens).
  const [caixaoAbertoId, setCaixaoAbertoId] = useState<string | null>(null);
  const [avisoCaixao, setAvisoCaixao] = useState<string | null>(null);
  // Fornalha entra no save: fechar o app com minério/combustível
  // dentro não pode perder tudo (já foi descontado do inventário).
  const furnaceRef = useRef<FurnaceState | null>(null);
  // Cada fornalha/churrasqueira tem o PRÓPRIO conteúdo, guardado pela
  // chave (dimensão + posição). Antes era um estado global só: abrir
  // outra fornalha mostrava o minério da primeira.
  const fornalhasRef = useRef<Record<string, FurnaceState>>({});
  const abrirFornalhaRef = useRef<(key: string) => void>(() => {});
  const [ultimoCaixao, setUltimoCaixao] = useState<{ x: number; z: number } | null>(null);
  const [trocaAberta, setTrocaAberta] = useState(false);
  const [trocaAldeao, setTrocaAldeao] = useState('Aldeão Bibliotecário');
  // XP de troca de cada aldeao (sobe de nivel e destrava ofertas)
  const [trocaXp, setTrocaXp] = useState<Record<string, number>>(() => {
    try { return JSON.parse(localStorage.getItem('brasilcraft_trocas_aldeao') || '{}'); } catch { return {}; }
  });
  const [fusaoAberta, setFusaoAberta] = useState(false);
  const [fusaoEquip, setFusaoEquip] = useState<number>(0);
  // Salvamento automático por mundo+nick: sair para atualizar NÃO
  // perde item (era o bug: inventário nascia do zero a cada abertura).
  const saveKeyRef = useRef<string | null>(null);
  const enteredRef = useRef(false);
  const salvarAgora = useCallback(() => {
    const chave = saveKeyRef.current;
    if (!chave) return;
    // Fora do mundo (lobby) NÃO salva: era o bug de apagar a posição
    // salva (jogador: null) e de gravar o inventário do lobby por
    // cima do mundo. Moeda/item do lobby vai direto pro save do
    // mundo padrão (ajustarInventarioSaveLobby).
    if (!enteredRef.current) return;
    try {
      const anterior = localStorage.getItem(chave);
      // No lobby (fora do mundo) o save NÃO pode apagar a posição
      // salva: preserva o `jogador` do save anterior. Era o bug de
      // voltar no spawn depois de fechar/atualizar pelo lobby.
      let jogadorAnterior: unknown = null;
      let anteriorValido = false;
      if (anterior) {
        try {
          const parsed = JSON.parse(anterior);
          anteriorValido = Boolean(parsed && typeof parsed === 'object');
          if (anteriorValido) jogadorAnterior = parsed.jogador ?? null;
        } catch { /* save quebrado: não destrói o backup */ }
      }
      // A fornalha aberta entra no mapa antes de salvar (todas vão).
      if (furnaceRef.current) {
        fornalhasRef.current = {
          ...fornalhasRef.current,
          [furnaceRef.current.key]: furnaceRef.current,
        };
      }
      const dados = {
        versao: 1,
        salvoEm: Date.now(),
        inventory: inventoryRef.current,
        hotbar: hotbarRef.current,
        offhandItem: offhandRef.current,
        activeSlot: activeSlotRef.current,
        armor: armorRef.current,
        durabilidade: durabilidadeRef.current,
        encantamentos: encantamentosRef.current,
        caixoes: caixoesRef.current,
        xpJogador: xpRef.current,
        furnace: furnaceRef.current,
        fornalhas: fornalhasRef.current,
        jogador: enteredRef.current
          ? engineRef.current?.dadosParaSalvar() ?? jogadorAnterior
          : jogadorAnterior,
      };
      // Só vira backup um save anterior legível; save quebrado não
      // pode sobrescrever o backup bom.
      if (anterior && anteriorValido) localStorage.setItem(`${chave}_backup`, anterior);
      localStorage.setItem(chave, JSON.stringify(dados));
    } catch { /* storage cheio: tenta de novo no próximo save */ }
  }, []);
  const salvarRef = useRef(salvarAgora);
  salvarRef.current = salvarAgora;
  // Salva ao pegar/trocar item, de 5 em 5 segundos jogando, ao
  // esconder/fechar o app — e antes de atualizar (atualizarAgora).
  useEffect(() => { salvarAgora(); },
    [inventory, hotbar, offhandItem, activeSlot, armor, durabilidade, encantamentos, caixoes, salvarAgora]);
  useEffect(() => {
    const id = window.setInterval(() => { if (enteredRef.current) salvarRef.current(); }, 5000);
    const aoEsconder = () => salvarRef.current();
    document.addEventListener('visibilitychange', aoEsconder);
    window.addEventListener('pagehide', aoEsconder);
    window.addEventListener('beforeunload', aoEsconder);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', aoEsconder);
      window.removeEventListener('pagehide', aoEsconder);
      window.removeEventListener('beforeunload', aoEsconder);
    };
  }, []);

  const [creativeMode, setCreativeMode] = useState(false);
  const creativeRef = useRef(creativeMode);
  creativeRef.current = creativeMode;

  const [menuOpen, setMenuOpen] = useState(false);
  const menuOpenRef = useRef(menuOpen);
  menuOpenRef.current = menuOpen;
  // Mesa de Construção aberta no mundo: grade 3x3 (sem mesa, 2x2).
  const [mesaAberta, setMesaAberta] = useState(false);
  const mesaAbertaRef = useRef(false);
  mesaAbertaRef.current = mesaAberta;
  const [mesaEncantamentoAberta, setMesaEncantamentoAberta] = useState(false);
  const [lojaAberta, setLojaAberta] = useState(false);
  const [lojaBedWarsAberta, setLojaBedWarsAberta] = useState<false | 'equipamentos' | 'blocos'>(false);
  // Recarga via Pix (moedas de ouro) — abre pelo botão do lobby.
  const [recargaAberta, setRecargaAberta] = useState(false);
  // NICK e ADICIONAR agora ficam na tela do lobby (home), como no print
  // do Gilberto — o nick saiu da tela de Skin e a loja saiu do HUD
  // dentro do jogo. ADICIONAR é SÓ para amizade (enviar e aceitar
  // pedido de amizade); os pedidos da loja ficam no Painel do Dono.
  const [nickAberto, setNickAberto] = useState(false);
  const [amizadeAberta, setAmizadeAberta] = useState(false);
  const [painelDonoAberto, setPainelDonoAberto] = useState(false);
  const [eventoAtivo, setEventoAtivo] = useState<EventoAtivo | null>(() => lerEventoAtivo());
  const [espectador, setEspectador] = useState(false);
  const [conferencia, setConferencia] = useState(false);
  const [conferenciaResumo, setConferenciaResumo] = useState({ invisiveis: 0, semColisao: 0, formas: 0, lista: [] as string[] });
  // Mover clicando (jeito novo do Gilberto — sem digitar coordenada):
  // o dono toca na casa/cama no mundo e empurra com as setinhas.
  const [modoMover, setModoMover] = useState<'nenhum' | 'casa' | 'cama'>('nenhum');
  const [alvoMover, setAlvoMover] = useState<{ tipo: 'casa' | 'cama'; casaId: string; nome: string } | null>(null);
  // Posição de onde a casa/cama estava quando foi selecionada (para o Cancelar voltar).
  const [alvoOriginal, setAlvoOriginal] = useState<{ x: number; z: number; dx: number; dz: number } | null>(null);
  // Spawn marcado na cama (clicou na cama = spawn marcado ali).
  const [spawnNaCama, setSpawnNaCama] = useState<SpawnNaCama | null>(null);
  const modoMoverRef = useRef(modoMover);
  modoMoverRef.current = modoMover;
  const cancelarMoverRef = useRef<(() => void) | null>(null);
  const alvoMoverRef = useRef(alvoMover);
  alvoMoverRef.current = alvoMover;
  const alvoOriginalRef = useRef(alvoOriginal);
  alvoOriginalRef.current = alvoOriginal;
  const spawnNaCamaRef = useRef(spawnNaCama);
  const playerNameRef = useRef(playerName);
  playerNameRef.current = playerName;
  spawnNaCamaRef.current = spawnNaCama;
  const repetirMoverRef = useRef<number | null>(null);
  // O motor chama isto quando o jogador toca numa casa/cama no mundo.
  // É uma ref porque o motor é criado uma vez só, no useEffect.
  const pickHandlerRef = useRef<
    ((alvo: { tipo: 'casa' | 'cama'; casaId: string } | null) => void) | null
  >(null);
  const [menuDefaultTab, setMenuDefaultTab] = useState<MenuTab>('crafting');
  const [activeChest, setActiveChest] = useState<ShipwreckInfo | null>(null);
  // Baú de madeira aberto (casa ou colocado): guardar/tirar itens.
  const [activeBau, setActiveBau] = useState<{ key: string; itens: Record<number, number>; duplo?: boolean; capacidade?: number } | null>(null);
  const activeBauRef = useRef(activeBau);
  activeBauRef.current = activeBau;
  // Baú com slots (igual Minecraft): tocar move a pilha; o botão
  // alterna pra mover 1 por vez. Nome do item tocado aparece embaixo.
  const [bauMoverUm, setBauMoverUm] = useState(false);
  const [bauItemNome, setBauItemNome] = useState('');
  // Livro Guia dos Portais aberto (página atual da leitura).
  const [livroPagina, setLivroPagina] = useState<number | null>(null);
  const livroPaginaRef = useRef<number | null>(null);
  livroPaginaRef.current = livroPagina;
  // Livro de Construção/Farms: prévia fantasma esperando confirmar.
  const [previaEstrutura, setPreviaEstrutura] = useState<
    { info: PreviaEstruturaInfo; estrutura?: EstruturaPlanta } | null
  >(null);
  // Painel do telhado: o Gilberto achou grande demais no meio da tela
  // ("não dá para ver quase nada") — agora é barrinha fina na lateral e
  // dá pra esconder (sobra só o botão 🏠 pra reabrir).
  const [painelTelhadoAberto, setPainelTelhadoAberto] = useState(true);
  const telhadoNaMaoAntesRef = useRef(false);
  // Tela de dormindo (cama a noite): escurece, dorme e acorda de manha.
  const [dormindo, setDormindo] = useState(false);
  const [hurtFlashVisible, setHurtFlashVisible] = useState(false);
  const lastHurtAtRef = useRef(0);

  const [furnace, setFurnace] = useState<FurnaceState>({
    key: 'menu',
    inputItem: 0,
    inputCount: 0,
    fuelItem: 0,
    fuelCount: 0,
    outputItem: 0,
    outputCount: 0,
    burnLeft: 0,
    burnTotal: 0,
    smeltProgress: 0,
  });
  furnaceRef.current = furnace;

  // --- Fornalhas por posição (cada uma com seu conteúdo) ---
  const fornalhaVazia = (key: string): FurnaceState => ({
    key, inputItem: 0, inputCount: 0, fuelItem: 0, fuelCount: 0,
    outputItem: 0, outputCount: 0, burnLeft: 0, burnTotal: 0, smeltProgress: 0,
  });
  // Chave antiga (sem dimensão) vira overworld na migração do save.
  const normalizarChaveFornalha = (key: string): string => {
    if (/^grill:-?\d+,-?\d+,-?\d+$/.test(key)) return `grill:overworld:${key.slice(6)}`;
    if (/^-?\d+,-?\d+,-?\d+$/.test(key)) return `overworld:${key}`;
    return key;
  };
  const abrirFornalha = useCallback((keyBruta: string) => {
    const key = normalizarChaveFornalha(keyBruta);
    const mapa = { ...fornalhasRef.current };
    // Guarda a que estava aberta antes de trocar.
    if (furnaceRef.current) mapa[furnaceRef.current.key] = furnaceRef.current;
    let alvo = mapa[key];
    if (!alvo) {
      // Migração: o conteúdo global antigo (chave 'menu') vai para a
      // primeira fornalha de verdade que o jogador abrir.
      const legado = mapa['menu'];
      const legadoTemAlgo = legado && (legado.inputCount > 0 || legado.fuelCount > 0 || legado.outputCount > 0);
      if (legadoTemAlgo && key !== 'menu') {
        alvo = { ...legado, key };
        delete mapa['menu'];
      } else {
        alvo = fornalhaVazia(key);
      }
    }
    mapa[key] = alvo;
    fornalhasRef.current = mapa;
    furnaceRef.current = alvo;
    setFurnace(alvo);
  }, []);
  abrirFornalhaRef.current = abrirFornalha;

  const [muted, setMuted] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [npcDialog, setNpcDialog] = useState<{ name: string; role: string; line: string } | null>(null);
  const [victoryDismissed, setVictoryDismissed] = useState(false);
  const [touchHudMode, setTouchHudMode] = useState<'auto' | 'on' | 'off'>(() => {
    try {
      const salvo = localStorage.getItem('brasilcraft_controles_modo');
      if (salvo === 'on' || salvo === 'off') return salvo;
      // APK PC nasce mobilador (sem toque); celular/auto nasce no detector automático
      // (toque na tela, e troca sozinho ao ligar controle Bluetooth, teclado ou mouse).
      return SABOR_APK === 'pc' ? 'off' : 'auto';
    } catch { return 'auto'; }
  });
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [isPortrait, setIsPortrait] = useState(false);
  // Personalização do HUD do celular (tamanho médio por padrão, posição salva).
  const [touchHudLayout, setTouchHudLayout] = useState<TouchHudLayout>(() => getTouchHudLayout());
  const [hudEditMode, setHudEditMode] = useState(false);

  const handleHudSizeChange = (size: HudSize) => {
    const next = { ...touchHudLayout, size };
    setTouchHudLayout(next);
    saveTouchHudLayout(next);
  };

  const handleHudOffsetChange = (group: 'stick' | 'actions', offset: HudOffset) => {
    const next = { ...touchHudLayout, [group]: offset };
    setTouchHudLayout(next);
    saveTouchHudLayout(next);
  };

  const handleResetHudLayout = () => {
    setTouchHudLayout(resetTouchHudLayout());
    setHudEditMode(false);
  };

  // Música do lobby (forró/xote procedural): toca no lobby, para ao entrar.
  const [musicaOn, setMusicaOn] = useState(() => isMusicaLigada());
  const [volMusica, setVolMusica] = useState(() => getVolumeMusica());
  const [volAmbiente, setVolAmbiente] = useState(() => soundEngine.getVolumeAmbiente());
  // Sensibilidade do mouse (pedido: "visao girando pouco"): slider nas
  // Configuracoes, salvo no aparelho e aplicado no motor na hora.
  const [sensMouse, setSensMouse] = useState(() => {
    try {
      const v = Number(localStorage.getItem('brasilcraft-mouse-sens'));
      return Number.isFinite(v) && v >= 0.4 && v <= 2.5 ? v : 1;
    } catch { return 1; }
  });
  // Pulo automático (igual Bedrock): ligado por padrão no celular;
  // o Gilberto liga/desliga nas Configurações e fica salvo.
  const [puloAutomatico, setPuloAutomatico] = useState<boolean>(() => {
    try { return localStorage.getItem('brasilcraft_pulo_automatico') !== '0'; }
    catch { return true; }
  });
  // Visão (FOV) da 1ª pessoa: padrão 82 pra ver bem melhor; salvo.
  const [fovPrimeiraPessoa, setFovPrimeiraPessoa] = useState<number>(() => {
    try {
      const v = Number(localStorage.getItem('brasilcraft_fov'));
      return Number.isFinite(v) && v >= 70 && v <= 100 ? v : 82;
    } catch { return 82; }
  });
  // Brilho do jogo (igual o brilho do Minecraft): slider nas
  // Configuracoes pra ver bem melhor a caverna. Padrao 50 = visual
  // de sempre; fica salvo no aparelho e aplica na hora.
  const [brilhoJogo, setBrilhoJogo] = useState<number>(() => {
    try {
      const salvo = localStorage.getItem('brasilcraft_brilho');
      const v = salvo === null ? NaN : Number(salvo);
      return Number.isFinite(v) && v >= 0 && v <= 100 ? v : 50;
    } catch { return 50; }
  });
  // Configuracoes novas: chat de voz e comandos no mundo.
  // Padrao ATIVADO (comportamento de hoje); escolha fica salva.
  const [chatVozAtivado, setChatVozAtivado] = useState<boolean>(() => {
    try { return localStorage.getItem('brasilcraft_chat_voz') !== '0'; }
    catch { return true; }
  });
  const [comandosAtivados, setComandosAtivados] = useState<boolean>(() => {
    try { return localStorage.getItem('brasilcraft_comandos') !== '0'; }
    catch { return true; }
  });
  const comandosAtivadosRef = useRef(comandosAtivados);
  comandosAtivadosRef.current = comandosAtivados;
  useEffect(() => {
    engineRef.current?.setChatVozPermitido(chatVozAtivado);
  }, [chatVozAtivado, entered]);
  const alternarChatVoz = () => {
    setChatVozAtivado((prev) => {
      const next = !prev;
      try { localStorage.setItem('brasilcraft_chat_voz', next ? '1' : '0'); } catch { /* sem storage */ }
      engineRef.current?.setChatVozPermitido(next);
      showToast(next
        ? '🎙️ Chat de voz ATIVADO nas Configurações. Toca no microfone pra falar.'
        : '🎙️ Chat de voz DESATIVADO: microfone liberado e você não ouve os outros.');
      return next;
    });
  };
  const alternarComandos = () => {
    setComandosAtivados((prev) => {
      const next = !prev;
      try { localStorage.setItem('brasilcraft_comandos', next ? '1' : '0'); } catch { /* sem storage */ }
      comandosAtivadosRef.current = next;
      const cfg = { ...configMundoAtualRef.current, comandos: next };
      configMundoAtualRef.current = cfg; setConfigMundoAtual(cfg);
      if (activeWorldId) setSavedWorlds((prev) => prev.map((w) => w.id === activeWorldId ? { ...w, config: { ...CONFIG_MUNDO_PADRAO, ...(w.config ?? {}), comandos: next } } : w));
      showToast(next
        ? '⌨️ Comandos no mundo ATIVADOS: /darouro, /tpa e os outros voltaram.'
        : '⌨️ Comandos no mundo DESATIVADOS: comando digitado no chat não executa.');
      return next;
    });
  };


  useEffect(() => {
    if (!entered) iniciarMusicaLobby();
  }, [entered]);

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatDraft, setChatDraft] = useState('');
  const [serverUrl, setServerUrl] = useState<string>(() => {
    try {
      const salvo = localStorage.getItem('brasilcraft_server_url') || '';
      // Link oficial embutido nos dois APKs; endereco antigo morto migra sozinho.
      return !salvo || salvo.includes('run.app') ? LINK_SERVIDOR : salvo;
    } catch {
      return '';
    }
  });

  const [hud, setHud] = useState<HudSnapshot>({
    x: 2,
    y: 19,
    z: 2,
    yaw: 0,
    biome: BIOME_CATALOG.vila,
    cameraMode: 'third',
    inVehicle: null,
    nearbyVehicle: null,
    nearbyNpc: null,
    playerCount: 1,
    players: [],
    vehicles: [],
    connected: false,
    worldMode: 'offline',
    worldSeed: 'BRASIL2026',
    timeOfDay: 0.38,
    diaMundo: 1,
    timePhase: 'Manhã',
    pointerLocked: false,
    mouseCaptured: false,
    mousePresoReal: false,
    mouseDetectado: false,
    tecladoDetectado: false,
    weather: 'sol',
    climaTemp: 28,
    collectedTrophies: [],
    boostActive: false,
    gamepadConnected: false,
    gamepadName: null,
    inputSource: 'toque',
    mouseDiag: 'aguardando sinal do mouse…',
    diagToque: 'vetor 0.00,0.00 · parado · Quebrar solto',
    alvoBar: null,
    voiceActive: false,
    voiceSpeaking: false,
    nearbySpeakers: [],
    miningProgress: 0,
    ataqueRecarga: null,
    hp: 20,
    maxHp: 20,
    defense: 0,
    armor: { helmet: 0, chestplate: 0, leggings: 0, boots: 0 },
    gameMode: 'survival',
    isFlying: false,
    hunger: 20,
    maxHunger: 20,
    sede: 20,
    maxSede: 20,
    addonOceano: false,
    saturation: 5,
    oxygen: 300,
    maxOxygen: 300,
    underwater: false,
    naLava: false,
    olharAmaldicoado: false,
    totemAtivou: false,
    plantaGuia: null,
    agachado: false,
    shieldBlocking: false,
    nearbyChest: null,
    nearbyBauKey: null,
    nearbyFurnaceKey: null,
    nearbyMesaKey: null,
    nearbyEncantamentoKey: null,
    nearbyVitrolaKey: null,
    vitrolaTocandoNome: null,
    hurtFlashAt: 0,
    questStage: 0,
    questLabel: 'Brasil Quest: entre na Dimensão Sombria',
    bossBar: null,
    telhado: null,
    servidor: null,
    placeName: null,
  });
  useEffect(() => {
    if (!entered || dicaMouseVista) return;
    if (hud.inputSource !== 'mouse' && hud.inputSource !== 'teclado') return;
    if (dicaMouseTimerRef.current != null) return;
    dicaMouseTimerRef.current = window.setTimeout(() => setDicaMouseVista(true), 5000);
  }, [entered, dicaMouseVista, hud.inputSource]);

  // Nome do lugar no canto: quando o jogador entra num lugar com nome
  // (vila, pântano, vulcão, mina, cemitério...), o nome aparece no canto
  // superior esquerdo por alguns segundos.
  const [lugarBanner, setLugarBanner] = useState<string | null>(null);
  const lugarAnteriorRef = useRef<string | null>(null);
  useEffect(() => {
    const lugar = hud.placeName;
    if (lugar && lugar !== lugarAnteriorRef.current) {
      lugarAnteriorRef.current = lugar;
      setLugarBanner(lugar);
      const t = window.setTimeout(() => setLugarBanner(null), 4000);
      return () => window.clearTimeout(t);
    }
    if (!lugar) {
      lugarAnteriorRef.current = null;
      setLugarBanner(null);
    }
    return undefined;
  }, [hud.placeName]);

  // Sistema do dono: o painel 👑 Dono só aparece para o dono do mundo.
  // hud.players inclui o jogador local (ver worldEngine.pushHudSnapshot).
  const jogadoresOnline = hud.players.map((pl) => pl.name);
  // Nick travado como dono (selo DONO no lobby) manda: ele é reconhecido
  // como dono já no lobby, sem precisar entrar no mundo. Sem isso, a tela
  // de Recarga Pix não mostrava o campo da chave Pix para o dono.
  // Anti-hacker (18/12): painel do dono, chave Pix e comandos de dono
  // SÓ pro dono autenticado (nick IIBERTOX travado com a chave do dono
  // no servidor). Antes a regra "primeiro da sala vira dono" mostrava
  // o painel da chave Pix pra jogador comum sozinho na sala — acabou.
  // dono-so-servidor 21/12: nick travado SEM servidor (pendenteSync)
  // nao prova nada — qualquer um digita IIBERTOX com o servidor fora
  // do ar. Dono de verdade = servidor confirmou (sem pendenteSync).
  const euSouDono =
    Boolean(lockedNick?.owner) &&
    !lockedNick?.pendenteSync &&
    (lockedNick?.nick ?? '').trim().toLowerCase() === 'iibertox';
  // Espectador/evento: só o dono de verdade (IIBERTOX travado), não o
  // primeiro da sala.
  const souIIBERTOX = euSouDono;

  useEffect(() => {
    try {
      localStorage.setItem(WORLDS_STORAGE_KEY, JSON.stringify(savedWorlds));
    } catch {
      // Ignore storage quota issues
    }
  }, [savedWorlds]);

  useEffect(() => {
    try {
      localStorage.setItem('brasilcraft_server_url', serverUrl);
    } catch {
      // Ignore storage quota issues
    }
  }, [serverUrl]);

  useEffect(() => {
    const checkTouch = () => {
      // Detector igual ao Minecraft: quem manda e o ponteiro real,
      // nao a largura da tela (janela pequena de PC/emulador nao e
      // toque). A fonte ativa (ultimo aparelho usado) vem do motor
      // em hud.inputSource e decide o HUD de toque no modo Auto.
      const hasTouch =
        typeof window !== 'undefined' &&
        (window.matchMedia?.('(pointer: coarse)').matches ||
          ('ontouchstart' in window && !window.matchMedia?.('(pointer: fine)').matches));
      setIsTouchDevice(hasTouch);
      if (typeof window !== 'undefined') {
        setIsPortrait(window.innerHeight > window.innerWidth);
      }
    };
    checkTouch();
    window.addEventListener('resize', checkTouch);
    window.addEventListener('orientationchange', checkTouch);
    return () => {
      window.removeEventListener('resize', checkTouch);
      window.removeEventListener('orientationchange', checkTouch);
    };
  }, []);

  useEffect(() => {
    if (!landscapeLock) return;
    try {
      const orient = screen.orientation as { lock?: (mode: string) => Promise<void> } | undefined;
      orient?.lock?.('landscape').catch(() => {});
    } catch {
      // Ignore if browser blocks orientation lock before user gesture
    }
  }, [landscapeLock]);

  // Fornalhas fundem em segundo plano (tick 250ms): TODAS as que têm
  // conteúdo, não só a aberta — igual ao Minecraft.
  useEffect(() => {
    const passoFornalha = (prev: FurnaceState): FurnaceState => {
      if (prev.burnLeft <= 0 && (prev.inputCount <= 0 || prev.fuelCount <= 0)) {
        if (prev.smeltProgress > 0) return { ...prev, smeltProgress: 0 };
        return prev;
      }
      const dt = 0.25;
      let { inputItem, inputCount, fuelItem, fuelCount, outputItem, outputCount, burnLeft, burnTotal, smeltProgress } = prev;
      const recipe = FURNACE_RECIPES.find((r) => r.inputId === inputItem);
      const canSmelt = Boolean(recipe && inputCount > 0 && (outputItem === 0 || outputItem === recipe.outputId));
      if (canSmelt && burnLeft <= 0 && fuelCount > 0 && FURNACE_FUELS[fuelItem]) {
        fuelCount -= 1;
        burnTotal = FURNACE_FUELS[fuelItem];
        burnLeft = burnTotal;
        if (fuelCount === 0) fuelItem = 0;
      }
      if (burnLeft > 0) {
        burnLeft = Math.max(0, burnLeft - dt);
        if (canSmelt && recipe) {
          smeltProgress += dt;
          if (smeltProgress >= FURNACE_SMELT_SECONDS) {
            smeltProgress = 0;
            inputCount -= 1;
            if (inputCount === 0) inputItem = 0;
            outputItem = recipe.outputId;
            outputCount += recipe.outputCount;
          }
        } else {
          smeltProgress = 0;
        }
      } else {
        smeltProgress = 0;
      }
      return { ...prev, inputItem, inputCount, fuelItem, fuelCount, outputItem, outputCount, burnLeft, burnTotal, smeltProgress };
    };
    const timer = window.setInterval(() => {
      const atual = furnaceRef.current;
      const mapa: Record<string, FurnaceState> = { ...fornalhasRef.current };
      if (atual) mapa[atual.key] = atual;
      let mudou = false;
      for (const [key, f] of Object.entries(mapa)) {
        if (f.burnLeft <= 0 && f.inputCount <= 0 && f.smeltProgress <= 0) continue;
        const novo = passoFornalha(f);
        if (novo !== f) { mapa[key] = novo; mudou = true; }
      }
      if (!mudou) return;
      fornalhasRef.current = mapa;
      if (atual && mapa[atual.key] && mapa[atual.key] !== atual) {
        furnaceRef.current = mapa[atual.key];
        setFurnace(mapa[atual.key]);
      }
    }, 250);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (hud.hurtFlashAt > lastHurtAtRef.current) {
      lastHurtAtRef.current = hud.hurtFlashAt;
      setHurtFlashVisible(true);
      const t = window.setTimeout(() => setHurtFlashVisible(false), 260);
      return () => clearTimeout(t);
    }
  }, [hud.hurtFlashAt]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 3200);
  }, []);

  // Comandos de teleporte (/tp, /tpa, /tpaccept, /tpdeny): o pedido
  // viaja pelo chat do servidor com prefixo especial e o jogo
  // intercepta sem mostrar. Prazo de 60 s para aceitar/recusar.
  const [pedidoTp, setPedidoTp] = useState<{ deNome: string; expiraEm: number } | null>(null);
  const [mapaAberto, setMapaAberto] = useState(false);
  // Marca de local no mapa (28/12): 📍 guardado no aparelho.
  const [marcaLocal, setMarcaLocal] = useState<{ x: number; z: number } | null>(() => {
    try {
      const raw = localStorage.getItem('brasilcraft_marca_local');
      return raw ? (JSON.parse(raw) as { x: number; z: number }) : null;
    } catch { return null; }
  });
  const pedidoTpRef = useRef<{ deNome: string; expiraEm: number } | null>(null);
  pedidoTpRef.current = pedidoTp;
  const aguardandoTpRef = useRef<{ alvoNome: string; expiraEm: number } | null>(null);
  const nomeLocalRef = useRef(playerName);
  nomeLocalRef.current = playerName;
  const eventoRef = useRef(eventoAtivo);
  eventoRef.current = eventoAtivo;
  const hudRef = useRef(hud);
  hudRef.current = hud;
  const localPlayerIdRef = useRef(localPlayerId);
  localPlayerIdRef.current = localPlayerId;

  const mensagemSistemaChat = useCallback((texto: string) => {
    setChatMessages((prev) => [
      ...prev.slice(-45),
      {
        id: `sys-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        senderId: 'system',
        senderName: 'Servidor',
        text: texto,
        timestamp: Date.now(),
        system: true,
      },
    ]);
  }, []);


  // Pedido recebido expira sozinho com aviso.
  useEffect(() => {
    if (!pedidoTp) return undefined;
    const resta = pedidoTp.expiraEm - Date.now();
    const t = window.setTimeout(() => {
      setPedidoTp((atual) => {
        if (atual && atual.deNome === pedidoTp.deNome) {
          mensagemSistemaChat(`⏰ O pedido de teleporte de ${atual.deNome} expirou.`);
          return null;
        }
        return atual;
      });
    }, Math.max(0, resta));
    return () => window.clearTimeout(t);
  }, [pedidoTp, mensagemSistemaChat]);

  const responderPedidoTp = useCallback((aceitar: boolean) => {
    const pedido = pedidoTpRef.current;
    if (!pedido) {
      showToast('Nenhum pedido de teleporte esperando. Usa /tpa <usuário> para pedir.');
      return;
    }
    setPedidoTp(null);
    if (aceitar) {
      const h = hudRef.current;
      engineRef.current?.sendChat(
        codificarSinalTp({ tipo: 'aceitar', paraNome: pedido.deNome, x: h.x, y: h.y, z: h.z }),
      );
      mensagemSistemaChat(`✅ Você aceitou: ${pedido.deNome} teleportou até você.`);
      showToast(`${pedido.deNome} teleportou até você!`);
    } else {
      engineRef.current?.sendChat(codificarSinalTp({ tipo: 'recusar', paraNome: pedido.deNome }));
      mensagemSistemaChat(`❌ Você recusou o teleporte de ${pedido.deNome}.`);
    }
  }, [mensagemSistemaChat, showToast]);
  const responderPedidoTpRef = useRef(responderPedidoTp);
  responderPedidoTpRef.current = responderPedidoTp;



  const requestLandscapeFullscreen = useCallback(() => {
    try {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {});
      }
    } catch {
      // Ignore fullscreen restriction inside iframe
    }
    try {
      const orient = screen.orientation as { lock?: (mode: string) => Promise<void> } | undefined;
      orient?.lock?.('landscape').catch(() => {});
    } catch {
      // Ignore orientation lock restriction
    }
  }, []);

  const ensureInHotbar = useCallback((itemId: number) => {
    if (!itemId) return;
    setHotbar((prev) => {
      if (prev.includes(itemId) || offhandRef.current === itemId) return prev;
      const curActive = prev[activeSlotRef.current];
      const emptyIdx = curActive === 0 ? activeSlotRef.current : prev.indexOf(0);
      if (emptyIdx === -1) return prev;
      const next = [...prev];
      next[emptyIdx] = itemId;
      return next;
    });
  }, []);

  // Guerra de Bolas de Gelo: participante ganha 64 bolas na barra.
  const darBolasGelo = useCallback(() => {
    setInventory((prev) => ({
      ...prev,
      [ITEM_IDS.BOLA_GELO]: Math.max(prev[ITEM_IDS.BOLA_GELO] || 0, 64),
    }));
    ensureInHotbar(ITEM_IDS.BOLA_GELO);
  }, [ensureInHotbar]);

  const handleSwapOffhand = useCallback(() => {
    const slotIdx = activeSlotRef.current;
    const mainId = hotbarRef.current[slotIdx];
    const offId = offhandRef.current;
    setHotbar((prev) => {
      const next = [...prev];
      next[slotIdx] = offId;
      return next;
    });
    setOffhandItem(mainId);
  }, []);

  const handleEquipArmor = useCallback(
    (slot: ArmorSlotType, itemId: number) => {
      const prevItem = armorRef.current[slot];
      if (itemId === prevItem) return;
      const creative = creativeRef.current;
      if (itemId > 0 && !creative) {
        const have = inventoryRef.current[itemId] || 0;
        if (have <= 0) {
          showToast('Você não tem esta armadura no inventário.');
          return;
        }
      }
      if (!creative) {
        setInventory((prevInv) => {
          const next = { ...prevInv };
          if (itemId > 0) next[itemId] = Math.max(0, (next[itemId] || 0) - 1);
          if (prevItem > 0) next[prevItem] = (next[prevItem] || 0) + 1;
          return next;
        });
      }
      setArmor((prev) => {
        const next: ArmorLoadout = { ...prev, [slot]: itemId };
        engineRef.current?.setArmor(next);
        return next;
      });
      if (itemId > 0) {
        const info = getItemInfo(itemId);
        if (info) showToast(`Armadura equipada: ${info.name}`);
      }
    },
    [showToast],
  );

  const handleEquipArmorSet = useCallback(
    (setId: number, on: boolean) => {
      const def = getItemInfo(setId);
      const set = def?.armorSet;
      if (!set) return;
      const prevArmor = armorRef.current;
      const setPieces = [set.helmet, set.chestplate, set.leggings, set.boots];
      const wearingAll = setPieces.every(
        (id, i) => [prevArmor.helmet, prevArmor.chestplate, prevArmor.leggings, prevArmor.boots][i] === id,
      );
      const wearingAny = setPieces.some(
        (id, i) => [prevArmor.helmet, prevArmor.chestplate, prevArmor.leggings, prevArmor.boots][i] === id,
      );
      const creative = creativeRef.current;
      if (on) {
        // Conjunto já todo vestido: não consome outro item do inventário.
        if (wearingAll) return;
        if (!creative && (inventoryRef.current[setId] || 0) <= 0) {
          showToast('Você não tem este conjunto no inventário.');
          return;
        }
      } else {
        // Nenhuma peça do conjunto vestida: nada a remover e nada a devolver.
        if (!wearingAny) return;
      }
      if (!creative) {
        setInventory((prevInv) => {
          const next = { ...prevInv };
          if (on) {
            next[setId] = Math.max(0, (next[setId] || 0) - 1);
            // Peças antigas diferentes das do conjunto voltam ao inventário.
            const oldPieces = [prevArmor.helmet, prevArmor.chestplate, prevArmor.leggings, prevArmor.boots];
            oldPieces.forEach((oldId, i) => {
              if (oldId > 0 && oldId !== setPieces[i]) {
                next[oldId] = (next[oldId] || 0) + 1;
              }
            });
          } else if (wearingAll) {
            // Só devolve o conjunto inteiro se as 4 peças estavam vestidas;
            // peças já removidas antes (uma a uma) já voltaram ao inventário.
            next[setId] = (next[setId] || 0) + 1;
          }
          return next;
        });
      }
      setArmor((prev) => {
        const next: ArmorLoadout = on
          ? { helmet: set.helmet, chestplate: set.chestplate, leggings: set.leggings, boots: set.boots }
          : {
              helmet: prev.helmet === set.helmet ? 0 : prev.helmet,
              chestplate: prev.chestplate === set.chestplate ? 0 : prev.chestplate,
              leggings: prev.leggings === set.leggings ? 0 : prev.leggings,
              boots: prev.boots === set.boots ? 0 : prev.boots,
            };
        engineRef.current?.setArmor(next);
        return next;
      });
      if (on) {
        setOffhandItem(set.shield);
        showToast(`Armadura completa vestida: ${def?.name}`);
      } else {
        setOffhandItem((prev) => (prev === set.shield ? 0 : prev));
        showToast('Armadura completa removida');
      }
    },
    [showToast],
  );

  // --- Baú de madeira: guardar/tirar itens (salva na hora no motor) ---
  const transferirParaBau = useCallback((itemId: number, quantidade: number) => {
    const bau = activeBauRef.current;
    if (!bau) return;
    const tenho = inventoryRef.current[itemId] || 0;
    const cabe = engineRef.current?.quantoCabeNoBau(bau.key, itemId) ?? quantidade;
    const mover = Math.min(quantidade, tenho, cabe);
    if (mover <= 0) {
      showToast(bau.duplo ? '🧰 Baú duplo cheio! Tira alguma coisa ou faz outro baú.' : '🧰 Baú cheio! Coloca outro baú do lado pra virar baú duplo com o dobro de espaço.');
      return;
    }
    const itens = { ...bau.itens, [itemId]: (bau.itens[itemId] || 0) + mover };
    engineRef.current?.definirItensDoBau(bau.key, itens);
    setInventory((prev) => ({ ...prev, [itemId]: Math.max(0, (prev[itemId] || 0) - mover) }));
    if (tenho - mover <= 0) {
      setHotbar((prev) => prev.map((id) => (id === itemId ? 0 : id)));
      setOffhandItem((prev) => (prev === itemId ? 0 : prev));
    }
    setActiveBau({ ...bau, itens });
  }, [showToast]);

  const transferirDoBau = useCallback(
    (itemId: number, quantidade: number) => {
      const bau = activeBauRef.current;
      if (!bau) return;
      const guardado = bau.itens[itemId] || 0;
      const cabeNoInventario = creativeRef.current
        ? quantidade
        : quantoCabe(inventoryRef.current, itemId);
      const mover = Math.min(quantidade, guardado, cabeNoInventario);
      if (mover <= 0) {
        if (guardado > 0) showToast('🎒 Inventário cheio! Guarda alguma coisa no baú pra abrir espaço.');
        return;
      }
      const itens = { ...bau.itens, [itemId]: guardado - mover };
      if (itens[itemId] <= 0) delete itens[itemId];
      engineRef.current?.definirItensDoBau(bau.key, itens);
      setInventory((prev) => ({ ...prev, [itemId]: (prev[itemId] || 0) + mover }));
      ensureInHotbar(itemId);
      setActiveBau({ ...bau, itens });
    },
    [ensureInHotbar, showToast],
  );

  // Botão "Pegar todos os itens" do caixãozinho da morte: transfere
  // tudo de uma vez. Armadura volta direto pro corpo se o slot dela
  // estiver livre; o resto entra na mochila/barra respeitando as
  // pilhas (quantoCabe). O que não couber FICA no caixãozinho e a
  // tela avisa quantos itens ficaram.
  const pegarTodosDoCaixao = useCallback(() => {
    const caixao = caixoesRef.current.find((c) => c.id === caixaoAbertoId);
    if (!caixao) { setCaixaoAbertoId(null); return; }
    const inv = { ...inventoryRef.current };
    const armadura: ArmorLoadout = { ...armorRef.current };
    let segundaMao = offhandRef.current;
    const resto: Record<number, number> = {};
    let pegou = 0;
    let vestiu = 0;
    const entradas = Object.entries(caixao.itens)
      .map(([idStr, qtd]) => [Number(idStr), Math.floor(qtd)] as [number, number])
      .filter(([id, qtd]) => id > 0 && qtd > 0)
      .sort((a, b) => a[0] - b[0]);
    // 1) Armadura primeiro: peça com slot livre volta vestida (não
    //    ocupa quadradinho da mochila). Conjunto completo também.
    const pendentes: [number, number][] = [];
    for (const [id, qtd] of entradas) {
      let restante = qtd;
      const info = getItemInfo(id);
      if (info?.armorSet) {
        const set = info.armorSet;
        const slotsLivres = !armadura.helmet && !armadura.chestplate
          && !armadura.leggings && !armadura.boots;
        if (slotsLivres && restante > 0) {
          armadura.helmet = set.helmet;
          armadura.chestplate = set.chestplate;
          armadura.leggings = set.leggings;
          armadura.boots = set.boots;
          if (!segundaMao && set.shield) segundaMao = set.shield;
          restante -= 1;
          pegou += 1;
          vestiu += 4;
        }
      } else if (info?.kind === 'armor' && info.armorSlot) {
        if (!armadura[info.armorSlot] && restante > 0) {
          armadura[info.armorSlot] = id;
          restante -= 1;
          pegou += 1;
          vestiu += 1;
        }
      }
      if (restante > 0) pendentes.push([id, restante]);
    }
    // 2) O resto pra mochila/barra, respeitando pilha de 64 e os
    //    36 quadradinhos; o que não couber fica no caixãozinho.
    for (const [id, qtd] of pendentes) {
      const cabe = Math.min(qtd, quantoCabe(inv, id));
      if (cabe > 0) { inv[id] = (inv[id] || 0) + cabe; pegou += cabe; ensureInHotbar(id); }
      if (qtd - cabe > 0) resto[id] = qtd - cabe;
    }
    const ficaram = Object.values(resto).reduce((a, b) => a + b, 0);
    inventoryRef.current = inv;
    setInventory(inv);
    armorRef.current = armadura;
    setArmor(armadura);
    engineRef.current?.setArmor(armadura);
    if (segundaMao !== offhandRef.current) {
      offhandRef.current = segundaMao;
      setOffhandItem(segundaMao);
    }
    const novos = ficaram > 0
      ? caixoesRef.current.map((c) => (c.id === caixao.id ? { ...c, itens: resto } : c))
      : caixoesRef.current.filter((c) => c.id !== caixao.id);
    caixoesRef.current = novos;
    setCaixoes(novos);
    engineRef.current?.mostrarCaixoes(novos);
    if (ficaram > 0) {
      // Fica aberto mostrando o resto e quantos ficaram.
      const aviso = pegou > 0
        ? `Pegou ${pegou} ${pegou === 1 ? 'item' : 'itens'}${vestiu > 0 ? ` (${vestiu} de armadura já vestida)` : ''}. Ficaram ${ficaram} ${ficaram === 1 ? 'item' : 'itens'} no caixãozinho — mochila cheia. Esvazia um pouco e aperta o botão de novo.`
        : `Mochila cheia! Ficaram ${ficaram} ${ficaram === 1 ? 'item' : 'itens'} no caixãozinho. Esvazia um pouco e aperta o botão de novo.`;
      setAvisoCaixao(aviso);
      showToast(`⚰️ ${aviso}`);
    } else {
      setAvisoCaixao(null);
      setCaixaoAbertoId(null);
      showToast(`⚰️ Pegou ${pegou} ${pegou === 1 ? 'item' : 'itens'} do caixãozinho!${vestiu > 0 ? ` Armadura de volta no corpo (${vestiu} ${vestiu === 1 ? 'peça' : 'peças'}).` : ''}`);
    }
    salvarRef.current();
  }, [caixaoAbertoId, ensureInHotbar, showToast]);

  useEffect(() => {
    // So registra COMO criar; quem cria e o enterWorld (JOGAR).
    criarEngineRef.current = () => {
      if (engineRef.current) return engineRef.current;
      const el = mountRef.current;
      if (!el) return null;
      const engine = new BrasilWorldEngine(el, loadLockedNick()?.nick ?? 'Brasuca10', SKIN_PRESETS[0], {
      onHudUpdate: (snap) => setHud(snap),
      onBossDefeated: () => setCreditsOpen(true),
      // Zerou o Brasil Quest: abre a tela de vitória com os créditos
      onQuestComplete: () => {
        setQuestComplete(true);
        setVictoryOpen(true);
      },
      // Altar Final: o jogador tem a Chave do Brasil?
      onCheckHasItems: (ids) => ids.every((id) => (inventoryRef.current[id] || 0) > 0),
      onConsumeItems: (ids) => {
        const next = { ...inventoryRef.current };
        for (const id of ids) {
          next[id] = Math.max(0, (next[id] || 0) - 1);
        }
        inventoryRef.current = next;
        setInventory(next);
        setHotbar((prev) => prev.map((id) => (ids.includes(id) && (inventoryRef.current[id] || 0) <= 1 ? 0 : id)));
        setOffhandItem((prev) => (ids.includes(prev) && (inventoryRef.current[prev] || 0) <= 1 ? 0 : prev));
      },
      onChatMessage: (msg) => {
        // Sinal de ouro (/darouro/prêmio): credita se for pra mim.
        const sinalOuro = decodificarSinalOuro(msg.text);
        if (sinalOuro) {
          if (msg.senderId !== localPlayerIdRef.current
            && sinalOuro.alvo.toLowerCase() === nomeLocalRef.current.toLowerCase()) {
            creditarOuroRef.current(sinalOuro.quantidade);
            mensagemSistemaChat(
              `🪙 Você recebeu ${sinalOuro.quantidade} moedas de ouro de ${sinalOuro.de}!`,
            );
          }
          return;
        }
        // Sinal de evento: cria/entra/encerra sem mostrar a linha crua.
        const sinalEv = decodificarSinalEvento(msg.text);
        if (sinalEv) {
          if (msg.senderId === localPlayerIdRef.current) return;
          if (sinalEv.tipo === 'criar') {
            if (!eventoRef.current || eventoRef.current.id !== sinalEv.evento.id) {
              setEventoAtivo(sinalEv.evento);
              salvarEventoAtivo(sinalEv.evento);
              const guerra = sinalEv.evento.tipo === 'guerra-gelo';
              mensagemSistemaChat(guerra
                ? `🧊 GUERRA DE BOLAS DE GELO valendo ${sinalEv.evento.premio} moedas de ouro! Entra com /evento entrar, ganha 64 bolas e arremessa com Colocar/botão direito!`
                : `🎉 EVENTO ${sinalEv.evento.nome} valendo ${sinalEv.evento.premio} moedas de ouro! Entra com /evento entrar`);
              showToast(guerra
                ? `🧊 Guerra de Bolas de Gelo valendo ${sinalEv.evento.premio} ouros! /evento entrar`
                : `🎉 Evento ${sinalEv.evento.nome} valendo ${sinalEv.evento.premio} ouros! /evento entrar`);
            }
          } else if (sinalEv.tipo === 'entrar') {
            const ev = eventoRef.current;
            if (ev && ev.id === sinalEv.eventoId) {
              const atualizado = entrarNoEvento(ev, sinalEv.nick);
              setEventoAtivo(atualizado);
              salvarEventoAtivo(atualizado);
              mensagemSistemaChat(`🎉 ${sinalEv.nick} entrou no evento ${ev.nome}!`);
            }
          } else if (sinalEv.tipo === 'acerto') {
            const ev = eventoRef.current;
            if (ev && ev.id === sinalEv.eventoId && ev.tipo === 'guerra-gelo') {
              const placar = { ...(ev.placar || {}), [sinalEv.de]: ((ev.placar || {})[sinalEv.de] || 0) + 1 };
              const atualizado = { ...ev, placar };
              setEventoAtivo(atualizado);
              salvarEventoAtivo(atualizado);
              mensagemSistemaChat(`🧊 ${sinalEv.de} acertou ${sinalEv.em} com bola de gelo! (${placar[sinalEv.de]} acerto(s))`);
            }
          } else if (sinalEv.tipo === 'encerrar') {
            setEventoAtivo(null);
            salvarEventoAtivo(null);
            mensagemSistemaChat(
              `🏆 Evento ${sinalEv.nome} encerrado! ${sinalEv.vencedor} venceu e ganhou ${sinalEv.premio} moedas de ouro!`,
            );
          } else if (sinalEv.tipo === 'cancelar') {
            setEventoAtivo(null);
            salvarEventoAtivo(null);
            mensagemSistemaChat(`🎉 Evento ${sinalEv.nome} cancelado pelo dono (sem prêmio).`);
          }
          return;
        }
        // Sinal de teleporte: intercepta e não mostra no chat.
        const sinal = decodificarSinalTp(msg.text);
        if (sinal) {
          if (msg.senderId === localPlayerIdRef.current) return;
          const meuNome = nomeLocalRef.current.toLowerCase();
          if (sinal.tipo === 'pedido' && sinal.alvoNome.toLowerCase() === meuNome) {
            setPedidoTp({ deNome: sinal.deNome, expiraEm: Date.now() + TP_PRAZO_MS });
            mensagemSistemaChat(
              `🌀 ${sinal.deNome} quer teleportar até você! Digita /tpaccept para aceitar ou /tpdeny para recusar (60 s).`,
            );
            showToast(`${sinal.deNome} quer teleportar até você! /tpaccept ou /tpdeny`);
          } else if (sinal.tipo === 'aceitar' && sinal.paraNome.toLowerCase() === meuNome) {
            aguardandoTpRef.current = null;
            engine.teleportToPos(sinal.x, sinal.y, sinal.z);
            mensagemSistemaChat('🌀 Pedido aceito! Você teleportou.');
            showToast('🌀 Você teleportou!');
          } else if (sinal.tipo === 'recusar' && sinal.paraNome.toLowerCase() === meuNome) {
            aguardandoTpRef.current = null;
            mensagemSistemaChat('❌ Seu pedido de teleporte foi recusado.');
            showToast('❌ Pedido de teleporte recusado.');
          }
          return;
        }
        setChatMessages((prev) => [...prev.slice(-45), msg]);
      },
      onChatHistory: (msgs) => setChatMessages(msgs.filter((m) => !decodificarSinalTp(m.text) && !decodificarSinalEvento(m.text) && !decodificarSinalOuro(m.text))),
      onPlayerId: (id) => setLocalPlayerId(id),
      onFecharTela: () => {
        // Botao B do controle: no modo mover, cancela ele primeiro.
        if (modoMoverRef.current !== 'nenhum') {
          cancelarMoverRef.current?.();
          return;
        }
        // Botao B do controle: fecha a tela aberta (igual voltar).
        setLivroPagina(null);
        setActiveBau(null);
        setCaixaoAbertoId(null);
        setActiveChest(null);
        setTrocaAberta(false);
        setFusaoAberta(false);
        setLojaBedWarsAberta(false);
        setMapaAberto(false);
        setChatOpen(false);
        engine.setChatFocused(false);
        menuOpenRef.current = false;
        setMenuOpen(false);
        setMesaAberta(false);
        setMesaEncantamentoAberta(false);
        engine.setTelaAbertaControle(false);
        engine.setMenuOpen(false);
      },
      onToggleMenu: () => {
        const next = !menuOpenRef.current;
        menuOpenRef.current = next;
        setMenuOpen(next);
        if (next) {
          engine.setMenuOpen(true);
          engine.exitPointerLock();
        } else {
          setMesaAberta(false);
          setMesaEncantamentoAberta(false);
          if (document.activeElement instanceof HTMLElement && document.activeElement.tagName !== 'CANVAS') {
            document.activeElement.blur();
          }
          engine.setTelaAbertaControle(false, true);
          engine.setMenuOpen(false, true);
          engine.refixarMouseAoVoltar(true);
        }
      },
      // Tecla de inventário (padrão E, configurável): abre direto na
      // aba Inventário; apertar de novo fecha e o mouse refixa sozinho.
      onToggleInventory: () => {
        setMenuDefaultTab('blocos');
        const next = !menuOpenRef.current;
        menuOpenRef.current = next;
        setMenuOpen(next);
        if (next) {
          engine.setMenuOpen(true);
          engine.exitPointerLock();
        } else {
          setMesaAberta(false);
          setMesaEncantamentoAberta(false);
          if (document.activeElement instanceof HTMLElement && document.activeElement.tagName !== 'CANVAS') {
            document.activeElement.blur();
          }
          engine.setTelaAbertaControle(false, true);
          engine.setMenuOpen(false, true);
          engine.refixarMouseAoVoltar(true);
        }
      },
      onFocusChat: () => {
        setChatOpen(true);
        engine.setChatFocused(true);
        setTimeout(() => chatInputRef.current?.focus(), 20);
      },
      onItemCollected: (itemId, count) => {
        // Pilha de 64 igual ao Minecraft, nada infinito: so entra o
        // que couber nos 36 quadradinhos (mochila + barra). O resto
        // fica no chao. Criativo tambem mostra pilha de 64.
        const cabe = creativeRef.current ? count : Math.min(count, quantoCabe(inventoryRef.current, itemId));
        if (cabe > 0) {
          setInventory((prev) => ({
            ...prev,
            [itemId]: (prev[itemId] || 0) + cabe,
          }));
          ensureInHotbar(itemId);
        }
        return cabe;
      },
      onItemDropped: (itemId) => {
        if (creativeRef.current) return true;
        const curr = inventoryRef.current[itemId] || 0;
        if (curr <= 0) return false;
        const remaining = curr - 1;
        setInventory((prev) => ({ ...prev, [itemId]: remaining }));
        if (remaining <= 0) {
          setHotbar((prev) => prev.map((id) => (id === itemId ? 0 : id)));
          setOffhandItem((prev) => (prev === itemId ? 0 : prev));
        }
        return true;
      },
      onBlockPlaced: (blockId, source) => {
        if (creativeRef.current) return true;
        const curr = inventoryRef.current[blockId] || 0;
        if (curr <= 0) {
          showToast('Sem este bloco! Quebre recursos ou fabrique na Mesa de Construção.');
          return false;
        }
        const remaining = curr - 1;
        setInventory((prev) => ({ ...prev, [blockId]: remaining }));
        if (remaining <= 0) {
          if (source === 'offhand') {
            setOffhandItem(0);
          } else {
            setHotbar((prev) => {
              const next = [...prev];
              if (next[activeSlotRef.current] === blockId) next[activeSlotRef.current] = 0;
              return next;
            });
          }
        }
        return true;
      },
      onSwapOffhand: handleSwapOffhand,
      onMiningBlocked: (reason) => {
        showToast(reason);
      },
      onDurabilidade: (itemId) => {
        if (creativeRef.current) return;
        const maxima = durabilidadeMaxima(itemId);
        if (maxima <= 0) return;
        const restante = (durabilidadeRef.current[itemId] ?? maxima) - 1;
        if (restante > 0) {
          const novo = { ...durabilidadeRef.current, [itemId]: restante };
          durabilidadeRef.current = novo;
          setDurabilidade(novo);
          try { localStorage.setItem('brasilcraft_durabilidade', JSON.stringify(novo)); } catch { /* sem espaco */ }
          return;
        }
        // Acabou: o item quebra e some, igual ao Minecraft.
        const nome = getItemInfo(itemId)?.name || 'Item';
        const novo = { ...durabilidadeRef.current };
        delete novo[itemId]; // outra copia (se houver) nasce cheia
        durabilidadeRef.current = novo;
        setDurabilidade(novo);
        try { localStorage.setItem('brasilcraft_durabilidade', JSON.stringify(novo)); } catch { /* sem espaco */ }
        const qtd = inventoryRef.current[itemId] || 0;
        setInventory((prev) => ({ ...prev, [itemId]: Math.max(0, (prev[itemId] || 0) - 1) }));
        if (qtd <= 1) {
          setHotbar((prev) => prev.map((id) => (id === itemId ? 0 : id)));
          setOffhandItem((prev) => (prev === itemId ? 0 : prev));
          setArmor((prev) => ({
            helmet: prev.helmet === itemId ? 0 : prev.helmet,
            chestplate: prev.chestplate === itemId ? 0 : prev.chestplate,
            leggings: prev.leggings === itemId ? 0 : prev.leggings,
            boots: prev.boots === itemId ? 0 : prev.boots,
          }));
        }
        soundEngine.playBreak();
        showToast(`💥 Sua ${nome} quebrou! Faz outra na Mesa de Construção.`);
      },
      onRepararItem: (itemId, quantidade) => {
        // Remendo: derrotar mob/minerar conserta o item encantado.
        const maxima = durabilidadeMaxima(itemId);
        if (maxima <= 0) return;
        const atual = durabilidadeRef.current[itemId];
        if (atual === undefined || atual >= maxima) return;
        const novo = { ...durabilidadeRef.current, [itemId]: Math.min(maxima, atual + quantidade) };
        durabilidadeRef.current = novo;
        setDurabilidade(novo);
        try { localStorage.setItem('brasilcraft_durabilidade', JSON.stringify(novo)); } catch { /* sem espaco */ }
      },
      onTrophyCollected: (_id, name) => {
        showToast(`Troféu coletado: ${name}!`);
      },
      onVehicleUsed: () => {},
      onNpcTalk: (name, role, line) => {
        if (PROFISSAO_DO_ALDEAO[name]) {
          setTrocaAldeao(name);
          setTrocaAberta(true);
          engine.setMenuOpen(true);
          return;
        }
        setNpcDialog({ name, role, line });
        window.setTimeout(() => {
          setNpcDialog((curr) => (curr && curr.line === line ? null : curr));
        }, 6500);
      },
      onAbrirLojaBedWars: (tipo) => {
        setLojaBedWarsAberta(tipo);
        engine.setMenuOpen(true);
      },
      onFimBedWars: (info) => {
        setLojaBedWarsAberta(false);
        setFimBedWars(info);
      },
      onCycleHotbar: (dir) => {
        setActiveSlot((prev) => (prev + (dir > 0 ? 1 : 8)) % 9);
      },
      onAcertoGelo: (nomeAlvo) => {
        const ev = eventoRef.current;
        if (!ev || ev.tipo !== 'guerra-gelo') return;
        const eu = nomeLocalRef.current;
        const placar = { ...(ev.placar || {}), [eu]: ((ev.placar || {})[eu] || 0) + 1 };
        const atualizado = { ...ev, placar };
        setEventoAtivo(atualizado);
        salvarEventoAtivo(atualizado);
        engineRef.current?.sendChat(codificarSinalEvento({ tipo: 'acerto', eventoId: ev.id, de: eu, em: nomeAlvo }));
        showToast(`🧊 Acertou ${nomeAlvo}! Teus acertos: ${placar[eu]}`);
        mensagemSistemaChat(`🧊 ${eu} acertou ${nomeAlvo} com bola de gelo! (${placar[eu]} acerto(s))`);
      },
      onPlayerStatusMsg: (msg) => {
        showToast(msg);
      },
      onPreviaTelhado: (info) => {
        setPreviaEstrutura({ info });
      },
      onPlantaGuiaFim: () => {
        setPreviaEstrutura(null);
      },
      onPlayerDeath: (causa) => {
        // Caixãozinho da morte: os itens ficam onde a pessoa caiu,
        // para voltar e pegar. Criativo não perde nada.
        if (!creativeRef.current && !configMundoAtualRef.current.manterInventario) {
          const itens: Record<number, number> = {};
          for (const [id, qtd] of Object.entries(inventoryRef.current)) {
            if (qtd > 0) itens[Number(id)] = qtd;
          }
          for (const peca of [armorRef.current.helmet, armorRef.current.chestplate, armorRef.current.leggings, armorRef.current.boots]) {
            if (peca > 0) itens[peca] = (itens[peca] || 0) + 1;
          }
          const pos = engine.dadosParaSalvar();
          if (Object.keys(itens).length > 0) {
            const caixao: CaixaoMorte = {
              id: `caixao-${Date.now()}`,
              x: Math.round(pos.x * 10) / 10, y: Math.round(pos.y * 10) / 10,
              z: Math.round(pos.z * 10) / 10, dimension: pos.dimension,
              itens, criadoEm: Date.now(),
            };
            const novos = [...caixoesRef.current, caixao];
            caixoesRef.current = novos;
            setCaixoes(novos);
            engine.mostrarCaixoes(novos);
            setUltimoCaixao({ x: Math.round(pos.x), z: Math.round(pos.z) });
          } else {
            setUltimoCaixao(null);
          }
          inventoryRef.current = {};
          setInventory({});
          hotbarRef.current = INITIAL_HOTBAR;
          setHotbar(INITIAL_HOTBAR);
          offhandRef.current = 0;
          setOffhandItem(0);
          const semArmadura = { helmet: 0, chestplate: 0, leggings: 0, boots: 0 };
          armorRef.current = semArmadura;
          setArmor(semArmadura);
          engine.setArmor(semArmadura);
        }
        setCausaMorte(causa);
        salvarRef.current();
      },
      onOpenFusao: () => {
        setFusaoAberta(true);
        engine.setMenuOpen(true);
      },
      onAbrirCaixao: (caixaoId) => {
        // Abre a tela do caixãozinho com a lista dos itens e o
        // botão grande "Pegar todos os itens" (antes pegava tudo
        // direto ao encostar, sem botão nenhum).
        const caixao = caixoesRef.current.find((c) => c.id === caixaoId);
        if (!caixao) return;
        setAvisoCaixao(null);
        setCaixaoAbertoId(caixaoId);
      },
      // O dono tocou numa casa/cama no mundo (ou qualquer jogador tocou numa cama).
      onPickCasaOuCama: (alvo) => {
        pickHandlerRef.current?.(alvo);
      },
      // O jogador quebrou a cama de uma casa segurando o botão de quebrar.
      onBedBroken: (casaId) => {
        const spawn = spawnNaCamaRef.current;
        if (spawn && spawn.casaId === casaId) {
          desmarcarSpawnNaCama(spawn.jogador);
          engineRef.current?.limparSpawnNaCama();
          setSpawnNaCama(null);
          showToast('🛏️ Você quebrou a cama e pegou ela! O spawn marcado nela foi desmarcado.');
        } else {
          showToast('🛏️ Você quebrou a cama e pegou ela!');
        }
      },
      // Clicou na cama inteira que ele colocou: spawn marcado + dormir.
      onCamaColocadaClicada: (info) => {
        const reg = marcarSpawnNaCamaColocada(
          playerNameRef.current, info.centroX, info.centroZ, info.y, info.chave,
        );
        setSpawnNaCama(reg);
        engine.definirSpawnNaCama(reg.x, reg.z, reg.casaId, reg.y);
        dormirNaCama(
          '🌅 Você dormiu na sua cama e acordou de manhã, recuperado! Spawn marcado nela.',
          '🛏️ Spawn marcado nesta cama! Só dá para dormir à noite — de dia não dá.',
        );
      },
      onOpenChest: (chest) => {
        setActiveChest(chest);
      },
      onOpenBook: () => {
        setLivroPagina(0);
      },
      // Tecla L: fecha se algum livro esta aberto; senao abre o
      // livro da mao (Construcao/Farms/Guia) ou o Guia dos Portais.
      // Cursor segue a regra dos menus: aberto aparece, fechou some.
      onToggleBook: () => {
        if (livroPaginaRef.current !== null) {
          setLivroPagina(null);
          return;
        }
        if (menuOpenRef.current) {
          menuOpenRef.current = false;
          setMenuOpen(false);
          setMesaAberta(false);
          setMesaEncantamentoAberta(false);
          engine.setMenuOpen(false, true);
          engine.refixarMouseAoVoltar(true);
          return;
        }
        if (!engine.tentarAbrirLivro()) setLivroPagina(0);
      },
      onOpenLivroConstrucao: () => {
        setMesaAberta(false);
        setMesaEncantamentoAberta(false);
        setMenuDefaultTab('construcao');
        setMenuOpen(true);
        engine.setMenuOpen(true);
      },
      onOpenLivroFarms: () => {
        setMesaAberta(false);
        setMesaEncantamentoAberta(false);
        setMenuDefaultTab('farms');
        setMenuOpen(true);
        engine.setMenuOpen(true);
      },
      onOpenBau: (bauKey) => {
        setActiveBau({
          key: bauKey,
          itens: engine.itensDoBau(bauKey),
          duplo: engine.bauEhDuplo(bauKey),
          capacidade: engine.capacidadeBau(bauKey),
        });
      },
      onGanharXp: (quantidade) => {
        setXpJogador((prev) => {
          let { nivel, xp } = prev;
          xp += quantidade;
          let subiu = false;
          while (xp >= xpProximoNivel(nivel)) {
            xp -= xpProximoNivel(nivel);
            nivel += 1;
            subiu = true;
          }
          const novo = { nivel, xp };
          xpRef.current = novo;
          if (subiu) {
            showToast(`⭐ Você subiu para o nível ${nivel}!`);
            soundEngine.playLevelUp();
          }
          return novo;
        });
      },
      onFunilEspiarFornalha: (furnaceKey) => {
        const f = fornalhasRef.current[furnaceKey] ||
          (furnaceRef.current?.key === furnaceKey ? furnaceRef.current : null);
        return f && f.outputCount > 0 ? f.outputItem : 0;
      },
      onFunilPuxarFornalha: (furnaceKey, itemId) => {
        const atual = fornalhasRef.current[furnaceKey] ||
          (furnaceRef.current?.key === furnaceKey ? furnaceRef.current : null);
        if (!atual || atual.outputItem !== itemId || atual.outputCount <= 0) return false;
        const novo: FurnaceState = {
          ...atual,
          outputCount: atual.outputCount - 1,
          outputItem: atual.outputCount - 1 <= 0 ? 0 : atual.outputItem,
        };
        fornalhasRef.current = { ...fornalhasRef.current, [furnaceKey]: novo };
        if (furnaceRef.current?.key === furnaceKey) {
          furnaceRef.current = novo;
          setFurnace(novo);
        }
        return true;
      },
      onOpenFurnace: (furnaceKey) => {
        abrirFornalhaRef.current(furnaceKey);
        setMenuDefaultTab('fornalha');
        setMenuOpen(true);
        engine.setMenuOpen(true);
      },
      onOpenMesa: () => {
        setMesaAberta(true);
        setMesaEncantamentoAberta(false);
        setMenuDefaultTab('crafting');
        setMenuOpen(true);
        engine.setMenuOpen(true);
      },
      onOpenEncantamento: () => {
        setMesaEncantamentoAberta(true);
        setMesaAberta(false);
        setMenuDefaultTab('encantamento');
        setMenuOpen(true);
        engine.setMenuOpen(true);
      },
      onBucketSwap: (fromId, toId, source) => {
        // Balde encheu/esvaziou: troca o item na mão e ajusta as contagens
        if (!creativeRef.current) {
          const curr = inventoryRef.current[fromId] || 0;
          if (curr <= 0) return false;
          const novoInv = {
            ...inventoryRef.current,
            [fromId]: (inventoryRef.current[fromId] || 0) - 1,
            [toId]: (inventoryRef.current[toId] || 0) + 1,
          };
          inventoryRef.current = novoInv;
          setInventory(novoInv);
        }
        if (source === 'offhand') {
          setOffhandItem(toId);
        } else {
          setHotbar((prev) => {
            const next = [...prev];
            if (next[activeSlotRef.current] === fromId) next[activeSlotRef.current] = toId;
            return next;
          });
        }
        return true;
      },
      onConsumeItem: (itemId) => {
        if (creativeRef.current) return true;
        const curr = inventoryRef.current[itemId] || 0;
        if (curr <= 0) return false;
        const remaining = curr - 1;
        setInventory((prev) => ({ ...prev, [itemId]: remaining }));
        if (remaining <= 0) {
          setHotbar((prev) => prev.map((id) => (id === itemId ? 0 : id)));
          setOffhandItem((prev) => (prev === itemId ? 0 : prev));
        }
        return true;
      },
      });
      engineRef.current = engine;
      engine.setMenuOpen(true);
      // Gancho de teste/diagnostico (prints e prova no navegador).
      (window as unknown as { __brasilcraftEngine?: unknown }).__brasilcraftEngine = engine;
      return engine;
    };
  }, [ensureInHotbar, handleSwapOffhand, showToast]);

  useEffect(() => () => {
    engineRef.current?.dispose();
    engineRef.current = null;
  }, []);

  useEffect(() => {
    engineRef.current?.setHeldBlock(hotbar[activeSlot]);
  }, [hotbar, activeSlot]);

  // Mostra o nome do item na mão ao pegar/trocar de slot (some em ~2 s).
  const itemNaMaoId = hotbar[activeSlot];
  useEffect(() => {
    if (!entered || !itemNaMaoId) {
      setNomeItemNaMao(null);
      return;
    }
    const info = getItemInfo(itemNaMaoId);
    if (!info) {
      setNomeItemNaMao(null);
      return;
    }
    setNomeItemNaMao({ nome: info.name, chave: Date.now() });
    const t = window.setTimeout(() => setNomeItemNaMao(null), 2200);
    return () => window.clearTimeout(t);
  }, [itemNaMaoId, entered]);

  useEffect(() => {
    engineRef.current?.setOffhandItem(offhandItem);
  }, [offhandItem]);

  useEffect(() => {
    engineRef.current?.setCreativeMode(creativeMode);
  }, [creativeMode]);

  // Voltou ao jogo (fechou menu/chat/bau/livro): o mouse refixa
  // sozinho na visao, sem precisar clicar na tela — igual Minecraft.
  useEffect(() => {
    if (!entered) return;
    // TODA tela conta (menu/mapa/configurações, chat, baú, livro,
    // troca com aldeão, fusão, dormindo e a tela de morte): aberta,
    // cursor aparece para clicar; fechou a última, refixa sozinho.
    // A tela de morte faltava aqui — era o cursor ficando aparecendo
    // depois de morrer e apertar Jogar de novo.
    // FONTE UNICA DO CURSOR (18/12): a lista de menus abertos e
    // quem decide - nenhum aberto = cursor escondido/travado na
    // sobrevivencia; qualquer um aberto (mesa de construcao,
    // inventario, armadura/equipamento nas abas do menu, fornalha,
    // bau, chat...) = cursor visivel; fechou o ultimo = some.
    // CAUSA DO BUG DA MESA: mesaAberta/mesaEncantamentoAberta
    // ficavam ligadas depois de fechar o menu, esta lista dizia
    // "tela aberta" pra sempre e o cursor ficava visivel no mundo.
    // Mesa/fornalha sao abas DENTRO do menu: so contam com o menu
    // aberto, e as flags resetam ao fechar (handlers abaixo).
    const menus: string[] = [];
    if (menuOpen) menus.push('menu-inventario-mesa-fornalha-armadura');
    if (menuOpen && mesaAberta) menus.push('mesa-construcao');
    if (menuOpen && mesaEncantamentoAberta) menus.push('mesa-encantamento');
    if (chatOpen) menus.push('chat');
    if (activeChest) menus.push('bau-naufragio');
    if (activeBau) menus.push('bau');
    if (livroPagina !== null) menus.push('livro');
    if (trocaAberta) menus.push('troca-aldeao');
    if (fusaoAberta) menus.push('fusao');
    if (lojaBedWarsAberta) menus.push('loja-bedwars');
    if (dormindo) menus.push('dormindo');
    if (causaMorte) menus.push('morte');
    if (fimBedWars) menus.push('fim-bedwars');
    if (caixaoAbertoId) menus.push('caixao');
    if (mapaAberto) menus.push('mapa');
    if (painelDonoAberto) menus.push('painel-dono');
    if (creditsOpen) menus.push('creditos');
    if (victoryOpen) menus.push('vitoria');
    if (lojaAberta) menus.push('loja');
    if (recargaAberta) menus.push('recarga-pix');
    if (nickAberto) menus.push('nick');
    if (amizadeAberta) menus.push('amizade');
    if (hudEditMode) menus.push('editar-hud');
    engineRef.current?.setMenusAbertos(menus);
    engineRef.current?.setTelaAbertaControle(menus.length > 0);
    if (menus.length > 0) return;
    // Nenhum menu: menu/chat internos do motor tambem fechados,
    // sem dessincronia segurando o cursor visivel no mundo.
    engineRef.current?.setMenuOpen(false);
    engineRef.current?.setChatFocused(false);
    if (!engineRef.current?.mousePreso) {
      engineRef.current?.refixarMouseAoVoltar();
    }
  }, [entered, menuOpen, chatOpen, activeChest, activeBau, livroPagina, trocaAberta, fusaoAberta, lojaBedWarsAberta, dormindo, causaMorte, caixaoAbertoId, mapaAberto, painelDonoAberto, creditsOpen, victoryOpen, mesaAberta, mesaEncantamentoAberta, lojaAberta, recargaAberta, nickAberto, amizadeAberta, hudEditMode, fimBedWars]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!entered || menuOpen || chatOpen) return;
      const digito = e.code?.startsWith('Digit') ? e.code.replace('Digit', '') : /^[1-9]$/.test(e.key || '') ? e.key : '';
      if (digito) {
        const idx = Number(digito) - 1;
        if (idx >= 0 && idx < 9) setActiveSlot(idx);
      }
    };
    const onWheel = (e: WheelEvent) => {
      if (!entered || menuOpen || chatOpen) return;
      setActiveSlot((prev) => (prev + (e.deltaY > 0 ? 1 : 8)) % 9);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('wheel', onWheel, { passive: true });
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('wheel', onWheel);
    };
  }, [entered, menuOpen, chatOpen]);

  // Dormir na cama igual ao Minecraft: a noite, tela de dormindo e
  // acorda de manha recuperado; de dia avisa que so a noite.
  const dormindoRef = useRef(false);
  const dormirNaCama = useCallback((msgAcordou: string, msgDia: string) => {
    const engine = engineRef.current;
    if (!engine || dormindoRef.current) return;
    if (!engine.podeDormirAgora()) {
      showToast(msgDia);
      return;
    }
    dormindoRef.current = true;
    setDormindo(true);
    window.setTimeout(() => {
      dormindoRef.current = false;
      setDormindo(false);
      // Amanheceu/morreu/saiu no meio dos 1,9 s: não finge que dormiu.
      if (engine.tentarDormirNaCama()) {
        // Dormiu: o ciclo volta pro automatico (preset congelado em
        // Noite nao pode prender o jogo no escuro ao entrar de novo).
        setTimePreset('auto');
        showToast(msgAcordou);
      }
    }, 1900);
  }, [showToast]);

  const enterWorldAgora = useCallback(
    (world: { mode: 'offline' | 'online'; seed: string; id: string; name: string; gameMode?: GameMode; servidor?: 'bedwars' | 'oneblock'; addons?: string[]; textura?: string; sementeV2?: boolean; config?: ConfigMundoTipo }) => {
      criarEngineRef.current?.();
      soundEngine.unlockAudio();
      pararMusicaLobby();
      if (landscapeLock) {
        requestLandscapeFullscreen();
      }
      const clean = playerName.trim() || 'Brasuca10';
      // Sistema do dono: jogador banido não entra no mundo.
      if (!podeEntrar(clean)) {
        showToast('Você foi banido deste mundo.');
        return;
      }
      const targetMode: GameMode = world.gameMode || draftGameMode;
      const configEntrada = { ...CONFIG_MUNDO_PADRAO, ...(world.config ?? {}), criadoEm: (world as SavedWorldMeta).createdAt || world.config?.criadoEm };
      configMundoAtualRef.current = configEntrada;
      setConfigMundoAtual(configEntrada);
      comandosAtivadosRef.current = configEntrada.comandos !== false;
      setComandosAtivados(configEntrada.comandos !== false);
      setPlayerName(clean);
      setActiveWorldName(world.name);
      setActiveWorldId(world.id);
      setCreativeMode(targetMode === 'creative');
      setActiveChest(null);
      setActiveBau(null);
      setCaixaoAbertoId(null);
      setCausaMorte(null);
      setFimBedWars(null);
      setPreviaEstrutura(null);
      engineRef.current?.cancelarPreviaEstrutura();
      // Painel do lobby aberto não pode ficar por cima do mundo.
      setLobbyView('home');
      setLojaAberta(false);
      setRecargaAberta(false);
      setNickAberto(false);
      setAmizadeAberta(false);
      setCreditsOpen(false);
      setEntered(true);
      enteredRef.current = true;
      setMenuOpen(false);
      // Salvamento: volta exatamente como estava (inventário, barra,
      // segunda mão, armadura, moedas, encantamentos, caixões).
      // Atualizar o jogo por cima não apaga nada disto.
      let posSalva: { x: number; y: number; z: number; yaw?: number; pitch?: number; hp?: number; hunger?: number; saturation?: number; timeOfDay?: number; dimension?: string } | null = null;
      let carregouSave = false;
      try {
        const chave = `brasilcraft_save_${world.id}_${clean.toLowerCase()}`;
        saveKeyRef.current = chave;
        // Save principal quebrado não pode esconder o backup bom:
        // tenta o principal, se o JSON falhar tenta o backup.
        let dados: Record<string, any> | null = null;
        for (const candidato of [localStorage.getItem(chave), localStorage.getItem(`${chave}_backup`)]) {
          if (!candidato) continue;
          try {
            const parsed = JSON.parse(candidato);
            if (parsed && typeof parsed === 'object') { dados = parsed; break; }
          } catch { /* tenta o próximo (backup) */ }
        }
        if (dados) {
          carregouSave = true;
          {
            // Telhado inclinado removido: item antigo salvo vira o
            // bloco cheio equivalente, sem perder quantidade.
            if (dados.inventory && typeof dados.inventory === 'object') {
              const convertido: Record<number, number> = {};
              for (const [idBruto, qtdBruta] of Object.entries(dados.inventory as Record<string, number>)) {
                const id = telhadoEquivalente(Number(idBruto));
                const qtd = Math.floor(Number(qtdBruta));
                if (id > 0 && qtd > 0) convertido[id] = (convertido[id] || 0) + qtd;
              }
              dados.inventory = convertido;
            }
            if (Array.isArray(dados.hotbar)) {
              dados.hotbar = dados.hotbar.map((id: number) => telhadoEquivalente(Number(id) || 0));
            }
            if (typeof dados.offhandItem === 'number') {
              dados.offhandItem = telhadoEquivalente(dados.offhandItem);
            }
            if (dados.inventory) { inventoryRef.current = dados.inventory; setInventory(dados.inventory); }
            if (Array.isArray(dados.hotbar)) { hotbarRef.current = dados.hotbar; setHotbar(dados.hotbar); }
            if (typeof dados.offhandItem === 'number') { offhandRef.current = dados.offhandItem; setOffhandItem(dados.offhandItem); }
            if (typeof dados.activeSlot === 'number') { activeSlotRef.current = dados.activeSlot; setActiveSlot(dados.activeSlot); }
            if (dados.armor) { armorRef.current = dados.armor; setArmor(dados.armor); }
            if (dados.durabilidade) { durabilidadeRef.current = dados.durabilidade; setDurabilidade(dados.durabilidade); }
            if (dados.encantamentos) { encantamentosRef.current = dados.encantamentos; setEncantamentos(dados.encantamentos); }
            if (Array.isArray(dados.caixoes)) { caixoesRef.current = dados.caixoes; setCaixoes(dados.caixoes); }
            if (dados.xpJogador && typeof dados.xpJogador.nivel === 'number') {
              const xpSalvo = { nivel: Math.max(0, Math.floor(dados.xpJogador.nivel)), xp: Math.max(0, Math.floor(dados.xpJogador.xp || 0)) };
              xpRef.current = xpSalvo; setXpJogador(xpSalvo);
            } else { xpRef.current = { nivel: 0, xp: 0 }; setXpJogador({ nivel: 0, xp: 0 }); }
            {
              // Fornalhas por posição; save antigo (uma fornalha
              // global) migra sem perder o conteúdo.
              const mapa: Record<string, FurnaceState> = {};
              if (dados.fornalhas && typeof dados.fornalhas === 'object') {
                for (const [k, v] of Object.entries(dados.fornalhas as Record<string, FurnaceState>)) {
                  if (v && typeof v === 'object') {
                    const nk = normalizarChaveFornalha(k);
                    mapa[nk] = { ...v, key: nk };
                  }
                }
              }
              if (dados.furnace && typeof dados.furnace === 'object') {
                const nk = normalizarChaveFornalha(String(dados.furnace.key || 'menu'));
                if (!mapa[nk]) mapa[nk] = { ...dados.furnace, key: nk };
              }
              fornalhasRef.current = mapa;
              const chaveAtual = dados.furnace?.key
                ? normalizarChaveFornalha(String(dados.furnace.key))
                : 'menu';
              const atual = mapa[chaveAtual] ?? fornalhaVazia('menu');
              furnaceRef.current = atual;
              setFurnace(atual);
            }
            if (dados.jogador && typeof dados.jogador.x === 'number') posSalva = dados.jogador;
          }
        }
      } catch { /* save ilegível: cai no reset abaixo */ }
      if (!carregouSave) {
        // Mundo sem save (novo, outra sala, outro nick): nasce do
        // zero. Sem isto, herdava inventário/armadura/caixões do
        // mundo anterior e o autosave gravava a herança no mundo novo.
        inventoryRef.current = {}; setInventory({});
        hotbarRef.current = [...INITIAL_HOTBAR]; setHotbar([...INITIAL_HOTBAR]);
        offhandRef.current = 0; setOffhandItem(0);
        activeSlotRef.current = 0; setActiveSlot(0);
        const semArmadura = { helmet: 0, chestplate: 0, leggings: 0, boots: 0 };
        armorRef.current = semArmadura; setArmor(semArmadura);
        encantamentosRef.current = {}; setEncantamentos({});
        caixoesRef.current = []; setCaixoes([]);
        xpRef.current = { nivel: 0, xp: 0 }; setXpJogador({ nivel: 0, xp: 0 });
        const vazia = fornalhaVazia('menu');
        fornalhasRef.current = {};
        furnaceRef.current = vazia; setFurnace(vazia);
      }
      // Em cada mundo a pessoa tem um livro: na primeira vez que
      // entra neste mundo, nasce com o Guia dos Portais e das
      // Dimensoes no inventario (e na barra). Nas casas da vila
      // tambem tem um no bau de cada casa.
      try {
        const chaveLivro = `brasilcraft_livro_mundo_${world.id}`;
        if (!localStorage.getItem(chaveLivro)) {
          localStorage.setItem(chaveLivro, '1');
          setInventory((prev) => ({
            ...prev,
            [ITEM_IDS.LIVRO_PORTAIS]: (prev[ITEM_IDS.LIVRO_PORTAIS] || 0) + 1,
          }));
          ensureInHotbar(ITEM_IDS.LIVRO_PORTAIS);
          showToast('📖 Você ganhou o Guia dos Portais e das Dimensões! Pega ele na mão e lê.');
        }
      } catch { /* storage cheio: segue sem o livro */ }
      // Mesa de Construcao NAO vem pronta (20/12): nada de mesa de
      // presente no inventario. Igual Minecraft: quebra arvore,
      // faz tabuas e crafta a mesa com 4 tabuas no craft basico
      // (aba Criacao), coloca no chao e abre ela. Inventario e so
      // inventario. Mesa que ja esta no save/mundo continua valendo.
      // Livro de Construção + Livro de Farms: todo mundo ganha os
      // dois uma vez em cada mundo (inclusive mundo antigo salvo).
      try {
        const chaveLivros = `brasilcraft_livros_construcao_${world.id}`;
        if (!localStorage.getItem(chaveLivros)) {
          localStorage.setItem(chaveLivros, '1');
          setInventory((prev) => ({
            ...prev,
            [ITEM_IDS.LIVRO_CONSTRUCAO]: (prev[ITEM_IDS.LIVRO_CONSTRUCAO] || 0) + 1,
            [ITEM_IDS.LIVRO_FARMS]: (prev[ITEM_IDS.LIVRO_FARMS] || 0) + 1,
          }));
          ensureInHotbar(ITEM_IDS.LIVRO_CONSTRUCAO);
          ensureInHotbar(ITEM_IDS.LIVRO_FARMS);
          showToast('📕📗 Você ganhou o Livro de Construção e o Livro de Farms! Pega um na mão e abre.');
        }
      } catch { /* storage cheio: segue sem os livros */ }
      // /darouro: presentes de ouro guardados para este jogador entram agora.
      const ouroPresente = resgatarPresentesOuro(clean);
      if (ouroPresente > 0) {
        setInventory((prev) => ({
          ...prev,
          [MOEDA_OURO_ID]: (prev[MOEDA_OURO_ID] || 0) + ouroPresente,
        }));
        showToast(`Você recebeu ${ouroPresente} moedas de ouro do dono!`);
      }
      // Baú bônus (vc332): só na primeira entrada neste mundo.
      if (world.config?.bauBonus) {
        try {
          const chaveBau = `brasilcraft_bau_bonus_${world.id}_${clean.toLowerCase()}`;
          if (!localStorage.getItem(chaveBau)) {
            localStorage.setItem(chaveBau, '1');
            setInventory((prev) => ({
              ...prev,
              [BLOCK_IDS.TOCHA]: (prev[BLOCK_IDS.TOCHA] || 0) + 8,
              [ITEM_IDS.PAO]: (prev[ITEM_IDS.PAO] || 0) + 3,
              [ITEM_IDS.MACA]: (prev[ITEM_IDS.MACA] || 0) + 2,
            }));
            ensureInHotbar(BLOCK_IDS.TOCHA);
            showToast('🎁 Baú bônus: 8 tochas, 3 pães e 2 maçãs!');
          }
        } catch { /* storage cheio */ }
      }
      if (engineRef.current) {
        engineRef.current.configureWorld({
          mode: world.mode,
          seed: world.seed,
          worldId: world.id,
          gameMode: targetMode,
          serverUrl,
          servidor: world.servidor,
          addons: (world.addons ?? []).filter(
            (id) => world.mode === 'online' || addonLiberadoPara(clean, id),
          ),
          textura: world.textura ?? 'padrao',
          config: configEntrada,
          spawnDaSemente: Boolean(world.sementeV2) && !world.servidor,
        });
        engineRef.current.setTimeConfig(timePreset);
        engineRef.current.setAutoWeather(autoWeather);
        engineRef.current.setConfigRenderizacao(configRender);
        engineRef.current.setMouseSensitivity(sensMouse);
        engineRef.current.setPuloAutomatico(puloAutomatico);
        engineRef.current.setFovPrimeiraPessoa(fovPrimeiraPessoa);
        engineRef.current.setBrilhoJogo(brilhoJogo / 100);
        engineRef.current.setModoOtimizacao(modoOtimizacao);
        engineRef.current.setArmor(armorRef.current);
        engineRef.current.setEncantamentos(encantamentosRef.current);
        engineRef.current.mostrarCaixoes(caixoesRef.current);
        engineRef.current.setModoManualToque(touchHudMode === 'on');
        engineRef.current.setMenuOpen(false);
        engineRef.current.setEnteredWorld(true);
        if (world.servidor) {
          // Bed Wars/One Block (Gilberto 18/12: clicava e caia no
          // mundo normal): entra na arena/ilha DEPOIS do
          // configureWorld, senao ele zera servidor/dimensao e o
          // jogador nasce no overworld. Save/cama do mundo normal
          // nao puxam ele de volta.
          engineRef.current.entrarServidor(world.servidor);
        } else if (posSalva) engineRef.current.restaurarDoSave(posSalva);
        engineRef.current.updateLocalLook(clean, skin);
        // Addon Sobrevivência no Oceano: primeira entrada neste mundo
        // (sem save) acorda na jangada com kit de sobrevivência.
        if ((world.addons ?? []).includes(ADDON_OCEANO_ID) && !carregouSave && !world.servidor) {
          const kitOceano: Record<number, number> = {
            [ITEM_IDS.VARA_PESCA]: 1,
            [ITEM_IDS.GARRAFA_VAZIA]: 2,
            [ITEM_IDS.GARRAFA_AGUA_POTAVEL]: 1,
            [ITEM_IDS.MACA]: 2,
            [BLOCK_IDS.WOOD_PLANKS]: 12,
            [ITEM_IDS.COAL]: 2,
          };
          setInventory((prev) => {
            const novo = { ...prev };
            for (const [id, qtd] of Object.entries(kitOceano)) {
              novo[Number(id)] = (novo[Number(id)] || 0) + qtd;
            }
            inventoryRef.current = novo;
            return novo;
          });
          ensureInHotbar(ITEM_IDS.VARA_PESCA);
          ensureInHotbar(ITEM_IDS.GARRAFA_AGUA_POTAVEL);
          ensureInHotbar(ITEM_IDS.GARRAFA_VAZIA);
          engineRef.current.iniciarAddonOceano();
        }
        // Spawn marcado na cama: o jogador acorda na cama, não na Amazônia.
        const spawnCama = world.servidor ? null : lerSpawnNaCama(clean);
        if (spawnCama) {
          engineRef.current.definirSpawnNaCama(spawnCama.x, spawnCama.z, spawnCama.casaId, spawnCama.y);
          engineRef.current.irParaSpawnNaCama();
          setSpawnNaCama(spawnCama);
        }
      }
      showToast(
        `${targetMode === 'creative' ? 'Criativo' : 'Sobrevivência'} · ${world.mode === 'offline' ? 'Offline' : 'Online'} · Seed ${world.seed}`,
      );
    },
    [
      armor,
      autoWeather,
      draftGameMode,
      configRender,
      landscapeLock,
      modoOtimizacao,
      playerName,
      puloAutomatico,
      fovPrimeiraPessoa,
      brilhoJogo,
      sensMouse,
      requestLandscapeFullscreen,
      serverUrl,
      showToast,
      skin,
      timePreset,
    ],
  );

  const enterWorld = useCallback(
    (world: Parameters<typeof enterWorldAgora>[0]) => {
      setEntrandoMundo(world.mode === 'online' ? 'Entrando no mundo online…' : 'Entrando no mundo…');
      // Dois frames pra tela de entrada PINTAR antes de montar o
      // mundo (configureWorld gera chunk sincrono): o toque no
      // JOGAR responde no encostar, online e offline.
      requestAnimationFrame(() => requestAnimationFrame(() => {
        window.setTimeout(() => {
          try {
            enterWorldAgora(world);
          } catch (erro) {
            // Nunca tela preta sem saida: se montar o mundo falhar,
            // volta pro lobby com o motivo em vez de congelar.
            console.error('Falha ao entrar no mundo', erro);
            enteredRef.current = false;
            setEntered(false);
            setLobbyView('home');
            showToast('⚠️ Não consegui abrir o mundo agora. Tenta de novo — teu save não foi apagado.');
          } finally { setEntrandoMundo(null); }
        }, 30);
      }));
    },
    [enterWorldAgora, showToast],
  );

  const handleCreateAndPlay = useCallback(() => {
    // Limite de 12 mundos: avisa em vez de apagar o mais antigo
    // escondido (o save dele ficava órfão e o mundo sumia da lista).
    if (savedWorlds.length >= 12) {
      showToast('Você já tem 12 mundos! Apaga um mundo antigo pra criar outro — nenhum foi apagado sozinho.');
      return;
    }
    // Semente so com numeros igual Minecraft: letra nao entra;
    // vazio/invalido sorteia um numero grande.
    const soNumeros = draftSeed.trim().replace(/(?!^-)[^0-9]/g, '');
    const cleanSeed = /^-?\d+$/.test(soNumeros) ? soNumeros : generateRandomSeed();
    const cleanName = draftWorldName.trim() || `Mundo ${cleanSeed.slice(0, 4)}`;
    const newWorld: SavedWorldMeta = {
      id: `world-${Date.now()}`,
      name: cleanName,
      // Semente aleatoria igual Minecraft (16/12): vale offline e
      // online (online, quem entra primeiro define a do servidor e
      // todo mundo gera o mesmo mundo por ela).
      seed: cleanSeed,
      sementeV2: true,
      mode: playMode,
      gameMode: draftGameMode,
      createdAt: Date.now(),
      addons: draftAddons.filter((id) =>
        addonLiberadoPara(playerName.trim() || 'Brasuca10', id)),
      textura: draftTextura,
      config: draftConfig,
    };
    setSavedWorlds((prev) => [newWorld, ...prev.slice(0, 11)]);
    // Proximo mundo ja nasce com outra semente sorteada.
    setDraftSeed(generateRandomSeed());
    enterWorld(newWorld);
  }, [draftAddons, draftConfig, draftGameMode, draftSeed, draftTextura, draftWorldName, enterWorld, playMode, playerName, savedWorlds.length, showToast]);

  const handleDeleteWorld = useCallback((id: string) => {
    try {
      localStorage.removeItem(`brasilcraft_edits_${id}`);
      localStorage.removeItem(`brasilcraft_chests_${id}`);
      localStorage.removeItem(`brasilcraft_baus_${id}`);
      localStorage.removeItem(`brasilcraft_livro_mundo_${id}`);
      localStorage.removeItem(`brasilcraft_livros_construcao_${id}`);
      // Save do jogador (todos os nicks) + backup: sem apagar, o
      // mundo renascia com inventário/posição antigos e terreno zerado.
      const prefixo = `brasilcraft_save_${id}_`;
      for (const chave of Object.keys(localStorage)) {
        if (chave.startsWith(prefixo)) localStorage.removeItem(chave);
      }
    } catch {
      // Ignore
    }
    setSavedWorlds((prev) => {
      const next = prev.filter((w) => w.id !== id);
      return next.length > 0 ? next : DEFAULT_WORLDS;
    });
  }, []);

  const enterDefaultWorld = useCallback(() => enterWorld(savedWorlds[0]), [enterWorld, savedWorlds]);

  // Servidores (pedido do Gilberto): Bed Wars PVP e One Block entram
  // como mundos separados (save/inventario proprios), sem tocar no
  // mundo normal dele.
  const enterServidor = useCallback((modo: 'bedwars' | 'oneblock') => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setPlayMode('offline');
      setLobbyView('worlds');
      showToast('📴 Sem internet agora. Bed Wars e One Block são online — joga no Offline, no teu mundo salvo!');
      return;
    }
    // ONLINE de verdade no servidor dele: sala Bed Wars / One Block
    // com jogadores reais (bot completa vaga). Se o servidor cair,
    // o jogo segue local com bots e reconecta sozinho.
    enterWorld({
      mode: 'online',
      seed: modo === 'bedwars' ? 'BEDWARS' : 'ONEBLOCK',
      id: modo === 'bedwars' ? 'servidor-bedwars' : 'servidor-oneblock',
      name: modo === 'bedwars' ? 'Bed Wars Online' : 'One Block Online',
      gameMode: 'survival',
      servidor: modo,
    });
    if (modo === 'bedwars') {
      // Kit da partida (inventario do servidor, nao do mundo normal)
      const kit: Record<number, number> = {
        [ITEM_IDS.WOOD_SWORD]: 1,
        [ITEM_IDS.LA_BRANCA]: 48,
        [BLOCK_IDS.WOOD_PLANKS]: 16,
        [ITEM_IDS.WATER_BUCKET]: 1,
        [BLOCK_IDS.BED]: 1,
        [ITEM_IDS.MACA]: 4,
        [ITEM_IDS.IRON_PICKAXE]: 1,
      };
      inventoryRef.current = kit;
      setInventory(kit);
      const barra = [ITEM_IDS.WOOD_SWORD, ITEM_IDS.LA_BRANCA, BLOCK_IDS.WOOD_PLANKS,
        ITEM_IDS.WATER_BUCKET, BLOCK_IDS.BED, ITEM_IDS.MACA, ITEM_IDS.IRON_PICKAXE, 0, 0];
      hotbarRef.current = barra;
      setHotbar(barra);
      setActiveSlot(0);
      activeSlotRef.current = 0;
      engineRef.current?.setHeldBlock(ITEM_IDS.WOOD_SWORD);
    } else if (Object.keys(inventoryRef.current).length === 0) {
      const kit: Record<number, number> = { [ITEM_IDS.STONE_PICKAXE]: 1, [ITEM_IDS.MACA]: 3, [BLOCK_IDS.MESA_CONSTRUCAO]: 1 };
      inventoryRef.current = kit;
      setInventory(kit);
      const barra = [ITEM_IDS.STONE_PICKAXE, ITEM_IDS.MACA, BLOCK_IDS.MESA_CONSTRUCAO, 0, 0, 0, 0, 0, 0];
      hotbarRef.current = barra;
      setHotbar(barra);
      engineRef.current?.setHeldBlock(ITEM_IDS.STONE_PICKAXE);
    }
    // entrarServidor de verdade acontece no enterWorldAgora, depois
    // do configureWorld (chamar aqui era antes da engine/mundo e
    // o configure zerava o modo: caia no mundo normal).
  }, [enterWorld]);

  // SAIR do lobby novo: fecha o app de verdade (Capacitor no celular);
  // no navegador tenta fechar a aba e avisa se nao der.
  const sairDoJogo = useCallback(() => {
    const cap = (window as unknown as {
      Capacitor?: { Plugins?: { App?: { exitApp?: () => void } } };
    }).Capacitor;
    if (cap?.Plugins?.App?.exitApp) {
      cap.Plugins.App.exitApp();
      return;
    }
    window.close();
    showToast('Para sair, feche o app Brasilcraft.');
  }, [showToast]);

  const openMenuTab = useCallback((tab: MenuTab) => {
    setMesaAberta(false);
    setMesaEncantamentoAberta(false);
    setMenuDefaultTab(tab);
    menuOpenRef.current = true;
    setMenuOpen(true);
    if (engineRef.current) {
      engineRef.current.setMenuOpen(true);
      engineRef.current.exitPointerLock();
    }
  }, []);

  // Sair do mundo: volta ao lobby (botão nas Configurações limpas).
  const sairDoMundo = useCallback(() => {
    salvarRef.current();
    if (engineRef.current?.modoEspectador) {
      engineRef.current.setModoEspectador(false);
      setEspectador(false);
    }
    enteredRef.current = false;
    // Prévia fantasma não atravessa pro lobby/outro mundo.
    engineRef.current?.cancelarPreviaEstrutura();
    setPreviaEstrutura(null);
    setMenuOpen(false);
    setMesaAberta(false);
    if (engineRef.current) {
      engineRef.current.setMenuOpen(true);
      engineRef.current.setEnteredWorld(false);
    }
    setEntered(false);
    setLobbyView('home');
  }, []);

  // --- Sistema do Dono (Painel do Dono) ---
  const handleArrumarMundo = useCallback(() => {
    // "Arrumar o mundo" volta as camas para o lugar padrão da casa.
    limparDeslocamentosCama();
    const plano = consertarMundo({
      jogadorX: hud.x,
      jogadorZ: hud.z,
      limparMobsPerto: (raio) => engineRef.current?.limparMobsPerto(raio) ?? 0,
      restaurarPracaEVila: () => engineRef.current?.restaurarPracaEVila() ?? 0,
      recarregarChunks: (x, z) => engineRef.current?.recarregarChunksAoRedor(x, z),
    });
    // Se o spawn estava marcado numa cama, a marca acompanha a cama
    // de volta para o lugar padrão.
    const spawn = spawnNaCamaRef.current;
    if (spawn) {
      const novo = marcarSpawnNaCama(playerName, spawn.casaId);
      if (novo) {
        setSpawnNaCama(novo);
        engineRef.current?.definirSpawnNaCama(novo.x, novo.z, novo.casaId, novo.y);
      }
    }
    showToast(plano.resumo);
    return plano.resumo;
  }, [hud.x, hud.z, playerName, showToast]);

  // --- Mover clicando + spawn na cama (jeito novo, sem coordenada) ---
  const motorBlocos = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return undefined;
    return {
      lerBloco: (x: number, y: number, z: number) => engine.lerBloco(x, y, z),
      colocarBloco: (x: number, y: number, z: number, b: number) => engine.colocarBloco(x, y, z, b),
      aplicarEmLote: (blocos: { x: number; y: number; z: number; bloco: number }[]) =>
        engine.aplicarBlocosEmLote(blocos),
    };
  }, []);

  const sairModoMover = useCallback(() => {
    if (repetirMoverRef.current !== null) {
      window.clearInterval(repetirMoverRef.current);
      repetirMoverRef.current = null;
    }
    setModoMover('nenhum');
    setAlvoMover(null);
    setAlvoOriginal(null);
    engineRef.current?.limparDestaque();
    if (engineRef.current) engineRef.current.modoSelecao = 'nenhum';
  }, []);

  /** Dono aperta "Mover casa clicando" / "Mover cama clicando" no Painel do Dono. */
  const iniciarModoMover = useCallback(
    (tipo: 'casa' | 'cama') => {
      if (!euSouDono) {
        showToast('Só o dono pode mover casas e camas.');
        return;
      }
      sairModoMover();
      setModoMover(tipo);
      setPainelDonoAberto(false);
      if (engineRef.current) engineRef.current.modoSelecao = tipo;
      showToast(
        tipo === 'casa'
          ? '🏠 Toque numa casa da vila para selecionar ela.'
          : '🛏️ Toque numa cama dentro de uma casa para selecionar ela.',
      );
    },
    [euSouDono, sairModoMover, showToast],
  );

  /** Empurra a casa/cama selecionada 1 bloco para o lado (setinha). */
  const empurrarAlvoMover = useCallback(
    (dx: number, dz: number) => {
      const alvo = alvoMoverRef.current;
      const engine = engineRef.current;
      if (!alvo || !engine) return;
      if (alvo.tipo === 'casa') {
        const plano = moverCasaPasso(alvo.casaId, dx, dz, motorBlocos());
        if (!plano.ok) {
          showToast(plano.erro ?? 'Não dá para mover para aí.');
          return;
        }
        engine.atualizarCamasDasCasas();
        engine.definirDestaque(alvo);
      } else {
        const res = moverCamaPasso(alvo.casaId, dx, dz);
        if (!res.ok) {
          showToast(res.erro ?? 'Não dá para mover a cama para aí.');
          return;
        }
        engine.atualizarCamasDasCasas();
        engine.definirDestaque(alvo);
      }
      // A cama vai junto com a casa (ou foi ela que andou): se o spawn
      // estava marcado nesta cama, a marca acompanha a cama nova.
      const spawn = spawnNaCamaRef.current;
      if (spawn && spawn.casaId === alvo.casaId) {
        const novo = marcarSpawnNaCama(playerName, alvo.casaId);
        if (novo) {
          setSpawnNaCama(novo);
          engine.definirSpawnNaCama(novo.x, novo.z, novo.casaId, novo.y);
        }
      }
    },
    [motorBlocos, playerName, showToast],
  );

  /** Segurar a setinha empurra várias vezes (1 bloco a cada 200 ms). */
  const iniciarRepetirEmpurrar = useCallback(
    (dx: number, dz: number) => {
      empurrarAlvoMover(dx, dz);
      if (repetirMoverRef.current !== null) window.clearInterval(repetirMoverRef.current);
      repetirMoverRef.current = window.setInterval(() => empurrarAlvoMover(dx, dz), 200);
    },
    [empurrarAlvoMover],
  );

  const pararRepetirEmpurrar = useCallback(() => {
    if (repetirMoverRef.current !== null) {
      window.clearInterval(repetirMoverRef.current);
      repetirMoverRef.current = null;
    }
  }, []);

  /** Confirmar: a casa/cama fica onde está (já foi salva a cada empurrão). */
  const confirmarModoMover = useCallback(() => {
    const alvo = alvoMoverRef.current;
    sairModoMover();
    showToast(
      alvo
        ? alvo.tipo === 'casa'
          ? `🏠 "${alvo.nome}" ficou no lugar novo!`
          : `🛏️ Cama da "${alvo.nome}" ficou no lugar novo!`
        : 'Modo mover fechado.',
    );
  }, [sairModoMover, showToast]);

  /** Cancelar: volta a casa/cama para onde estava quando foi selecionada. */
  const cancelarModoMover = useCallback(() => {
    const alvo = alvoMoverRef.current;
    const orig = alvoOriginalRef.current;
    const engine = engineRef.current;
    if (alvo && orig && engine) {
      if (alvo.tipo === 'casa') {
        moverCasa(alvo.casaId, orig.x, orig.z, motorBlocos());
        engine.atualizarCamasDasCasas();
      } else {
        definirDeslocamentoCama(alvo.casaId, orig.dx, orig.dz);
        engine.atualizarCamasDasCasas();
      }
    }
    sairModoMover();
    showToast('Cancelado — a casa/cama voltou para onde estava.');
  }, [motorBlocos, sairModoMover, showToast]);

  cancelarMoverRef.current = cancelarModoMover;

  // Esc cancela o modo mover casa/cama na hora.
  useEffect(() => {
    if (modoMover === 'nenhum') return;
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === 'Escape') cancelarModoMover();
    };
    window.addEventListener('keydown', aoTeclar);
    return () => window.removeEventListener('keydown', aoTeclar);
  }, [modoMover, cancelarModoMover]);

  /** O dono (ou qualquer jogador) tocou numa casa/cama no mundo. */
  const handlePickCasaOuCama = useCallback(
    (alvo: { tipo: 'casa' | 'cama'; casaId: string } | null) => {
      const modo = modoMoverRef.current;
      const engine = engineRef.current;
      // Modo mover: selecionar a casa ou a cama tocada.
      if (modo !== 'nenhum') {
        if (!alvo) {
          showToast('Não achei casa nem cama aí — toca na casa ou na cama.');
          return;
        }
        if (alvo.tipo !== modo) {
          showToast(
            modo === 'casa'
              ? 'Isso é uma cama — para mover a casa, toca na parede ou no telhado dela.'
              : 'Isso é uma casa — para mover a cama, entra na casa e toca na cama.',
          );
          return;
        }
        const casa = buscarCasa(alvo.casaId);
        if (!casa) return;
        const nome = alvo.tipo === 'casa' ? casa.nome : `Cama da ${casa.nome}`;
        setAlvoMover({ tipo: alvo.tipo, casaId: alvo.casaId, nome });
        if (alvo.tipo === 'casa') {
          setAlvoOriginal({ x: casa.x, z: casa.z, dx: 0, dz: 0 });
        } else {
          const d = deslocamentoCama(alvo.casaId);
          setAlvoOriginal({ x: casa.x, z: casa.z, dx: d.dx, dz: d.dz });
        }
        engine?.definirDestaque(alvo);
        showToast(
          alvo.tipo === 'casa'
            ? `🏠 "${casa.nome}" selecionada! Empurra com as setinhas, 1 bloco por toque.`
            : `🛏️ Cama da "${casa.nome}" selecionada! Empurra com as setinhas, 1 bloco por toque.`,
        );
        return;
      }
      // Jogo normal: clicou na cama = spawn marcado naquela cama, na hora.
      if (alvo?.tipo === 'cama') {
        const reg = marcarSpawnNaCama(playerName, alvo.casaId);
        if (!reg) return;
        setSpawnNaCama(reg);
        engine?.definirSpawnNaCama(reg.x, reg.z, reg.casaId, reg.y);
        dormirNaCama(
          `🌅 Você dormiu e acordou de manhã, recuperado! Spawn marcado nesta cama (${reg.nomeCasa}).`,
          `🛏️ Spawn marcado nesta cama (${reg.nomeCasa})! Só dá para dormir à noite — de dia não dá.`,
        );
      }
    },
    [playerName, showToast],
  );

  // O motor (criado uma vez só) chama sempre a versão atual deste handler.
  pickHandlerRef.current = handlePickCasaOuCama;

  /** Tirar a marca do spawn na cama (botão no chip do HUD). */
  const handleDesmarcarSpawn = useCallback(() => {
    desmarcarSpawnNaCama(playerName);
    engineRef.current?.limparSpawnNaCama();
    setSpawnNaCama(null);
    showToast('Spawn na cama desmarcado — você volta a nascer na Amazônia.');
  }, [playerName, showToast]);

  /** O dono tira a marca do spawn na cama de outro jogador (Painel do Dono). */
  const handleLimparSpawnDe = useCallback(
    (jogadorAlvo: string) => {
      const tirou = limparSpawnNaCamaDe(jogadorAlvo);
      if (tirou && spawnNaCamaRef.current?.jogador.toLowerCase() === jogadorAlvo.toLowerCase()) {
        engineRef.current?.limparSpawnNaCama();
        setSpawnNaCama(null);
      }
      return tirou
        ? `Spawn na cama de "${jogadorAlvo}" desmarcado.`
        : `"${jogadorAlvo}" não tinha spawn marcado na cama.`;
    },
    [],
  );

  // No LOBBY, inventário de verdade é o save do mundo padrão: o
  // estado React nasce vazio e o enterWorld sobrescreve com o save.
  // Moeda/item ganho ou gasto no lobby tem que ir direto pro save,
  // senão some ao entrar no mundo (Pix resgatado, item da Loja).
  const ajustarInventarioSaveLobby = useCallback(
    (mudancas: Record<number, number>) => {
      if (enteredRef.current) return;
      try {
        const mundo = savedWorlds[0];
        if (!mundo) return;
        const clean = (playerName.trim() || 'Brasuca10').toLowerCase();
        const chave = `brasilcraft_save_${mundo.id}_${clean}`;
        let dados: Record<string, any> = {};
        try { dados = JSON.parse(localStorage.getItem(chave) || '{}') || {}; } catch { dados = {}; }
        const inv = (dados.inventory && typeof dados.inventory === 'object') ? dados.inventory : {};
        for (const [id, delta] of Object.entries(mudancas)) {
          inv[id] = Math.max(0, (Number(inv[id]) || 0) + delta);
        }
        dados.inventory = inv;
        localStorage.setItem(chave, JSON.stringify(dados));
      } catch { /* storage cheio: fica só no estado da sessão */ }
    },
    [playerName, savedWorlds],
  );
  const moedasNoSaveLobby = useCallback(() => {
    try {
      const mundo = savedWorlds[0];
      if (!mundo) return 0;
      const clean = (playerName.trim() || 'Brasuca10').toLowerCase();
      const dados = JSON.parse(localStorage.getItem(`brasilcraft_save_${mundo.id}_${clean}`) || '{}');
      return Number(dados?.inventory?.[MOEDA_OURO_ID]) || 0;
    } catch { return 0; }
  }, [playerName, savedWorlds]);
  // CLIQUE-MINECRAFT (18/12): moedas do lobby sem parsear o save
  // inteiro a cada render do App (recalcula so quando fecha loja/
  // recarga ou volta pro lobby).
  // Moedas da BASE (vc334, pedido do Gilberto): o presente de 1000
  // fica só na base/lobby (saldo fora do mundo), nunca no inventário.
  const chaveMoedasBase = `brasilcraft_moedas_base_${(playerName.trim() || 'Brasuca10').toLowerCase()}`;
  const lerMoedasBase = useCallback(() => {
    try { return Math.max(0, Math.floor(Number(localStorage.getItem(chaveMoedasBase)) || 0)); }
    catch { return 0; }
  }, [chaveMoedasBase]);
  const somarMoedasBase = useCallback((delta: number) => {
    try {
      const novo = Math.max(0, lerMoedasBase() + delta);
      localStorage.setItem(chaveMoedasBase, String(novo));
      return novo;
    } catch { return lerMoedasBase(); }
  }, [chaveMoedasBase, lerMoedasBase]);
  // Migração vc334: quem já resgatou na vc332/333 recebeu no inventário
  // do save; move até 1000 de lá pra base, uma vez só.
  useEffect(() => {
    const clean = (playerName.trim() || 'Brasuca10').toLowerCase();
    try {
      if (!localStorage.getItem(`brasilcraft_ano_novo_2027_${clean}`)) return;
      if (localStorage.getItem(`brasilcraft_ano_novo_2027_base_${clean}`)) return;
      let restante = 1000; let movido = 0;
      for (const mundo of savedWorlds) {
        if (restante <= 0) break;
        const chave = `brasilcraft_save_${mundo.id}_${clean}`;
        let dados: Record<string, any> = {};
        try { dados = JSON.parse(localStorage.getItem(chave) || '{}') || {}; } catch { continue; }
        const inv = dados.inventory;
        if (!inv || typeof inv !== 'object') continue;
        const tem = Math.max(0, Math.floor(Number(inv[MOEDA_OURO_ID]) || 0));
        const tirar = Math.min(tem, restante);
        if (tirar > 0) {
          inv[MOEDA_OURO_ID] = tem - tirar;
          dados.inventory = inv;
          localStorage.setItem(chave, JSON.stringify(dados));
          restante -= tirar; movido += tirar;
        }
      }
      if (movido > 0) somarMoedasBase(movido);
      localStorage.setItem(`brasilcraft_ano_novo_2027_base_${clean}`, String(movido));
      setPresente2027Tick((t) => t + 1);
    } catch { /* tenta de novo na próxima abertura */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playerName, savedWorlds.length]);
  const moedasBase = useMemo(() => {
    void presente2027Tick;
    return entered ? 0 : lerMoedasBase();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entered, lojaAberta, recargaAberta, presente2027Tick, lerMoedasBase]);
  const moedasLobby = useMemo(
    () => (entered ? 0 : moedasBase + moedasNoSaveLobby()),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [entered, lojaAberta, recargaAberta, moedasBase, moedasNoSaveLobby],
  );

  // Presente de Feliz Ano Novo 2027 (vc332): 1000 moedas de ouro,
  // uma vez por jogador neste aparelho, resgatado no lobby.
  const presente2027Resgatado = (() => {
    void presente2027Tick;
    try {
      return Boolean(localStorage.getItem(
        `brasilcraft_ano_novo_2027_${(playerName.trim() || 'Brasuca10').toLowerCase()}`));
    } catch { return false; }
  })();
  const resgatarPresente2027 = useCallback(() => {
    const chave = `brasilcraft_ano_novo_2027_${(playerName.trim() || 'Brasuca10').toLowerCase()}`;
    try {
      if (localStorage.getItem(chave)) { showToast('🎆 Você já resgatou o presente de 2027!'); return; }
      localStorage.setItem(chave, '1');
    } catch { /* segue */ }
    // vc334: cai na BASE (lobby), não no inventário nem dentro do mundo.
    somarMoedasBase(1000);
    try {
      localStorage.setItem(
        `brasilcraft_ano_novo_2027_base_${(playerName.trim() || 'Brasuca10').toLowerCase()}`, '1000');
    } catch { /* segue */ }
    setPresente2027Tick((t) => t + 1);
    showToast('🎆 Feliz Ano Novo 2027! +1000 moedas na base 🎁');
  }, [somarMoedasBase, playerName, showToast]);

  // --- Loja "EM BREVE" ---
  // Antes de retirar: o jogador precisa ter as moedas de ouro do pedido.
  // Devolve a mensagem de erro (e a retirada não acontece) ou null.
  const handleAntesDeRetirarLoja = useCallback((item: ItemLoja, pedido: PedidoLoja) => {
    if (creativeRef.current) return null;
    // No lobby as moedas moram no save, não no estado (que nasce vazio).
    const moedas = enteredRef.current
      ? inventoryRef.current[MOEDA_OURO_ID] || 0
      : lerMoedasBase() + moedasNoSaveLobby();
    if (moedas < pedido.preco) {
      return `Você precisa de ${pedido.preco} moedas de ouro para retirar "${item.nome}" (você tem ${moedas}).`;
    }
    return null;
  }, [lerMoedasBase, moedasNoSaveLobby]);

  // Cobrar na loja: primeiro as moedas da base (lobby), depois o save.
  const cobrarMoedasLoja = useCallback((preco: number) => {
    if (creativeRef.current) return;
    const daBase = Math.min(lerMoedasBase(), preco);
    if (daBase > 0) somarMoedasBase(-daBase);
    const resto = preco - daBase;
    if (resto > 0) {
      setInventory((prev) => ({
        ...prev,
        [MOEDA_OURO_ID]: Math.max(0, (prev[MOEDA_OURO_ID] || 0) - resto),
      }));
      ajustarInventarioSaveLobby({ [MOEDA_OURO_ID]: -resto });
    }
    setPresente2027Tick((t) => t + 1);
  }, [ajustarInventarioSaveLobby, lerMoedasBase, somarMoedasBase]);

  // Retirar: dá o item no inventário e cobra as moedas de ouro.
  // Skin de Natal (tipo 'skin'): não vai para o inventário — desbloqueia
  // a skin (localStorage), veste na hora e cobra as 50 moedas de ouro.
  const handleRetirarItemLoja = useCallback(
    (item: ItemLoja, pedido: PedidoLoja) => {
      if (item.tipo === 'skin' && item.skinPreset) {
        const preset = SKINS_NATAL.find((p) => p.presetName === item.skinPreset);
        desbloquearSkin(item.skinPreset);
        if (preset) {
          setSkin(preset);
          engineRef.current?.updateLocalLook(playerName, preset);
        }
        cobrarMoedasLoja(pedido.preco);
        showToast(`Skin "${item.nome}" desbloqueada e vestida! 🎅`);
        return;
      }
      setInventory((prev) => ({ ...prev, [item.itemId]: (prev[item.itemId] || 0) + 1 }));
      ajustarInventarioSaveLobby({ [item.itemId]: 1 });
      cobrarMoedasLoja(pedido.preco);
      ensureInHotbar(item.itemId);
      showToast(`"${item.nome}" no inventário!`);
    },
    [ajustarInventarioSaveLobby, cobrarMoedasLoja, ensureInHotbar, playerName, showToast],
  );

  // Recarga via Pix: o jogador resgatou moedas de ouro confirmadas pelo dono.
  const handleCreditarOuro = useCallback(
    (quantidade: number) => {
      setInventory((prev) => ({
        ...prev,
        [MOEDA_OURO_ID]: (prev[MOEDA_OURO_ID] || 0) + quantidade,
      }));
      ensureInHotbar(MOEDA_OURO_ID);
      ajustarInventarioSaveLobby({ [MOEDA_OURO_ID]: quantidade });
      showToast(`+${quantidade} moedas de ouro!`);
    },
    [ajustarInventarioSaveLobby, ensureInHotbar, showToast],
  );
  const creditarOuroRef = useRef(handleCreditarOuro);
  creditarOuroRef.current = handleCreditarOuro;

  // --- Espectador + Evento + reset de senha (dono, 15/12) ---
  const alternarEspectador = useCallback((): string => {
    if (!souIIBERTOX) return 'Só o dono (IIBERTOX) pode usar o modo espectador.';
    const engine = engineRef.current;
    if (!engine) return 'Entra no mundo primeiro pra usar o espectador.';
    const ligado = engine.setModoEspectador(!engine.modoEspectador);
    setEspectador(ligado);
    setPainelDonoAberto(false);
    const msg = ligado
      ? '👁️ Modo espectador LIGADO: voa invisível (subir/descer nos botões de voo), ninguém te vê. /espectador ou o botão na tela pra sair.'
      : '👁️ Modo espectador desligado: voltou pro mesmo lugar, normal de novo.';
    showToast(msg);
    mensagemSistemaChat(msg);
    return msg;
  }, [souIIBERTOX, showToast, mensagemSistemaChat]);

  // Conferência de blocos (vc335): só dono confirmado pelo servidor.
  const alternarConferencia = useCallback((): string => {
    if (!souIIBERTOX) return 'Só o dono confirmado pelo servidor pode usar a conferência de blocos.';
    const engine = engineRef.current;
    if (!engine) return 'Entra no mundo primeiro pra conferir os blocos.';
    const ligado = engine.setConferenciaDono(!engine.conferenciaDono, souIIBERTOX);
    setConferencia(ligado);
    setConferenciaResumo({ ...engine.conferenciaResumo });
    setPainelDonoAberto(false);
    const msg = ligado
      ? '🔍 Conferência LIGADA: vermelho invisível, amarelo sem colisão, ciano caixa da forma. Só tu vês.'
      : '🔍 Conferência desligada.';
    showToast(msg);
    return msg;
  }, [souIIBERTOX, showToast]);

  // Resumo da conferência atualiza enquanto ligada (painel reaberto).
  useEffect(() => {
    if (!conferencia) return undefined;
    const t = window.setInterval(() => {
      const engine = engineRef.current;
      if (engine) setConferenciaResumo({ ...engine.conferenciaResumo });
    }, 800);
    return () => window.clearInterval(t);
  }, [conferencia]);

  const anunciarEvento = useCallback((texto: string) => {
    mensagemSistemaChat(texto);
    showToast(texto);
    // Anúncio visível pra quem está online (clientes antigos inclusive).
    engineRef.current?.sendChat(texto);
  }, [mensagemSistemaChat, showToast]);

  const criarEventoDono = useCallback((nome: string, premio: number, eventoTipo: 'normal' | 'guerra-gelo' = 'normal'): string => {
    if (!souIIBERTOX) return 'Só o dono (IIBERTOX) pode criar evento. Ex: /evento Corrida 100';
    if (eventoRef.current) return `Já tem evento ativo: ${eventoRef.current.nome}. Encerra ele primeiro (/evento encerrar <nick> ou /evento cancelar).`;
    const nomeLimpo = (nome || '').trim().slice(0, 40);
    const premioOk = Math.floor(Number(premio));
    if (!nomeLimpo) return 'Dá um nome pro evento. Ex: /evento Corrida 100';
    if (!Number.isInteger(premioOk) || premioOk < 1 || premioOk > 100000) {
      return 'O prêmio tem que ser de 1 a 100000 moedas de ouro.';
    }
    const ev = novoEvento(nomeLimpo, premioOk, playerName, eventoTipo);
    setEventoAtivo(ev);
    salvarEventoAtivo(ev);
    engineRef.current?.sendChat(codificarSinalEvento({ tipo: 'criar', evento: ev }));
    const online = hudRef.current.connected && hudRef.current.worldMode === 'online';
    if (eventoTipo === 'guerra-gelo') darBolasGelo();
    anunciarEvento(eventoTipo === 'guerra-gelo'
      ? `🧊 GUERRA DE BOLAS DE GELO valendo ${ev.premio} moedas de ouro! Entra com /evento entrar, ganha 64 bolas e arremessa com Colocar/botão direito!${online ? '' : ' (offline: vale só neste aparelho)'}`
      : `🎉 EVENTO ${ev.nome} valendo ${ev.premio} moedas de ouro! Entra com /evento entrar${online ? '' : ' (offline: vale só neste aparelho)'}`);
    return eventoTipo === 'guerra-gelo'
      ? `🧊 Guerra de Bolas de Gelo ativada, valendo ${ev.premio} moedas de ouro! Tu já ganhou 64 bolas. Encerra premiando o vencedor no Painel do Dono ou /evento encerrar <nick>.`
      : `🎉 Evento ${ev.nome} criado, valendo ${ev.premio} moedas de ouro!`;
  }, [souIIBERTOX, playerName, anunciarEvento, darBolasGelo]);

  const participarEvento = useCallback((): string => {
    const ev = eventoRef.current;
    if (!ev) return 'Nenhum evento ativo agora. Quando o dono criar, entra com /evento entrar.';
    if (ev.participantes.some((n) => n.toLowerCase() === playerName.toLowerCase())) {
      return `Tu já está participando do evento ${ev.nome}! Boa sorte 🍀`;
    }
    const atualizado = entrarNoEvento(ev, playerName);
    setEventoAtivo(atualizado);
    salvarEventoAtivo(atualizado);
    if (ev.tipo === 'guerra-gelo') darBolasGelo();
    engineRef.current?.sendChat(
      codificarSinalEvento({ tipo: 'entrar', eventoId: ev.id, nick: playerName }),
    );
    const msg = ev.tipo === 'guerra-gelo'
      ? `🧊 ${playerName} entrou na Guerra de Bolas de Gelo e ganhou 64 bolas! Bola na mão + Colocar/botão direito arremessa. Prêmio ${ev.premio} moedas de ouro!`
      : `🎉 ${playerName} entrou no evento ${ev.nome} (prêmio ${ev.premio} moedas de ouro)!`;
    mensagemSistemaChat(msg);
    showToast(msg);
    return msg;
  }, [playerName, mensagemSistemaChat, showToast, darBolasGelo]);

  const encerrarEventoDono = useCallback((vencedor: string): string => {
    if (!souIIBERTOX) return 'Só o dono (IIBERTOX) pode encerrar o evento.';
    const ev = eventoRef.current;
    if (!ev) return 'Nenhum evento ativo pra encerrar.';
    const vencedorLimpo = (vencedor || '').trim();
    if (!vencedorLimpo) return 'Uso: /evento encerrar <nick do vencedor>';
    setEventoAtivo(null);
    salvarEventoAtivo(null);
    engineRef.current?.sendChat(codificarSinalEvento({
      tipo: 'encerrar', eventoId: ev.id, vencedor: vencedorLimpo, premio: ev.premio, nome: ev.nome,
    }));
    if (vencedorLimpo.toLowerCase() === playerName.toLowerCase()) {
      handleCreditarOuro(ev.premio);
    } else if (hudRef.current.connected && hudRef.current.worldMode === 'online') {
      // Online: sinal entrega na hora; offline dele, servidor guarda.
      engineRef.current?.sendChat(codificarSinalOuro(vencedorLimpo, ev.premio, playerName));
    } else {
      darOuro(playerName, vencedorLimpo, ev.premio, jogadoresOnline);
    }
    anunciarEvento(
      `🏆 Evento ${ev.nome} encerrado! ${vencedorLimpo} venceu e ganhou ${ev.premio} moedas de ouro!`,
    );
    return `🏆 ${vencedorLimpo} premiado com ${ev.premio} moedas de ouro!`;
  }, [souIIBERTOX, playerName, jogadoresOnline, anunciarEvento, handleCreditarOuro]);

  const cancelarEventoDono = useCallback((): string => {
    if (!souIIBERTOX) return 'Só o dono (IIBERTOX) pode cancelar o evento.';
    const ev = eventoRef.current;
    if (!ev) return 'Nenhum evento ativo pra cancelar.';
    setEventoAtivo(null);
    salvarEventoAtivo(null);
    engineRef.current?.sendChat(
      codificarSinalEvento({ tipo: 'cancelar', eventoId: ev.id, nome: ev.nome }),
    );
    anunciarEvento(`🎉 Evento ${ev.nome} cancelado pelo dono (sem prêmio).`);
    return `Evento ${ev.nome} cancelado.`;
  }, [souIIBERTOX, anunciarEvento]);

  const resetarSenhaDono = useCallback(async (nick: string, chave: string): Promise<string> => {
    try {
      const res = await resetarSenhaNick(buildLobbyWsUrl(serverUrl), chave, nick);
      return `🔑 Senha de ${res.nick} resetada! Ele cria uma senha nova na próxima entrada (tela NICK).`;
    } catch (err) {
      return err instanceof Error ? err.message : 'Não foi possível resetar a senha.';
    }
  }, [serverUrl]);

  const handleFurnaceAddInput = useCallback(
    (itemId: number, count = 1) => {
      // Churrasqueira assa comida; minerio funde na fornalha.
      if (furnace.key.startsWith('grill:')) {
        const comidaCrua = [ITEM_IDS.RAW_FISH, ITEM_IDS.RAW_MEAT, ITEM_IDS.BIFE_CRU,
          ITEM_IDS.PORCO_CRU, ITEM_IDS.FRANGO_CRU, ITEM_IDS.CARNEIRO_CRU, ITEM_IDS.BATATA];
        if (!comidaCrua.includes(itemId as never)) {
          showToast('🍖 Na churrasqueira só assa comida! Minério funde na fornalha.');
          return;
        }
      }
      if (!creativeRef.current) {
        const have = inventoryRef.current[itemId] || 0;
        if (have < count) return;
      }
      if (furnace.inputCount > 0 && furnace.inputItem !== itemId) {
        showToast('Retire ou termine o item atual da fornalha primeiro!');
        return;
      }
      // Entrada cujo resultado difere da saída guardada nunca funde
      // e ainda queimava o combustível até acabar: bloqueia antes.
      const receitaEntrada = FURNACE_RECIPES.find((r) => r.inputId === itemId);
      if (furnace.outputCount > 0 && furnace.outputItem > 0 && receitaEntrada && receitaEntrada.outputId !== furnace.outputItem) {
        showToast('Retire o item pronto da fornalha antes de fundir outra coisa!');
        return;
      }
      if (!creativeRef.current) {
        setInventory((prev) => {
          const rem = Math.max(0, (prev[itemId] || 0) - count);
          if (rem === 0) {
            setHotbar((h) => h.map((id) => (id === itemId ? 0 : id)));
            setOffhandItem((o) => (o === itemId ? 0 : o));
          }
          return { ...prev, [itemId]: rem };
        });
      }
      setFurnace((prev) => ({
        ...prev,
        inputItem: itemId,
        inputCount: prev.inputCount + count,
      }));
    },
    [furnace.inputCount, furnace.inputItem, furnace.key, showToast],
  );

  const handleFurnaceAddFuel = useCallback(
    (itemId: number, count = 1) => {
      if (!creativeRef.current) {
        const have = inventoryRef.current[itemId] || 0;
        if (have < count) return;
      }
      if (furnace.fuelCount > 0 && furnace.fuelItem !== itemId) {
        showToast('Retire ou termine o combustível atual primeiro!');
        return;
      }
      if (!creativeRef.current) {
        setInventory((prev) => {
          const rem = Math.max(0, (prev[itemId] || 0) - count);
          if (rem === 0) {
            setHotbar((h) => h.map((id) => (id === itemId ? 0 : id)));
            setOffhandItem((o) => (o === itemId ? 0 : o));
          }
          return { ...prev, [itemId]: rem };
        });
      }
      setFurnace((prev) => ({
        ...prev,
        fuelItem: itemId,
        fuelCount: prev.fuelCount + count,
      }));
    },
    [furnace.fuelCount, furnace.fuelItem, showToast],
  );

  const handleFurnaceCollect = useCallback(() => {
    if (furnace.outputCount <= 0 || !furnace.outputItem) return;
    const itemId = furnace.outputItem;
    const count = furnace.outputCount;
    setInventory((prev) => ({ ...prev, [itemId]: (prev[itemId] || 0) + count }));
    ensureInHotbar(itemId);
    soundEngine.playPickup();
    setFurnace((prev) => ({ ...prev, outputItem: 0, outputCount: 0 }));
    const info = getItemInfo(itemId);
    if (info) showToast(`Coletado da Fornalha: ${count}x ${info.name}`);
  }, [ensureInHotbar, furnace.outputCount, furnace.outputItem, showToast]);

  const handleFurnaceClear = useCallback(() => {
    setFurnace((prev) => {
      if (prev.inputCount > 0 && prev.inputItem) {
        setInventory((inv) => ({ ...inv, [prev.inputItem]: (inv[prev.inputItem] || 0) + prev.inputCount }));
        ensureInHotbar(prev.inputItem);
      }
      if (prev.fuelCount > 0 && prev.fuelItem) {
        setInventory((inv) => ({ ...inv, [prev.fuelItem]: (inv[prev.fuelItem] || 0) + prev.fuelCount }));
        ensureInHotbar(prev.fuelItem);
      }
      return { ...prev, inputItem: 0, inputCount: 0, fuelItem: 0, fuelCount: 0, smeltProgress: 0 };
    });
  }, [ensureInHotbar]);

  const retomarJogoComGesto = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;
    if (document.activeElement instanceof HTMLElement && document.activeElement.tagName !== 'CANVAS') {
      document.activeElement.blur();
    }
    engine.setTelaAbertaControle(false, true);
    engine.setMenuOpen(false, true);
    engine.setChatFocused(false, true);
    engine.refixarMouseAoVoltar(true);
  }, []);

  const handleToggleMenu = useCallback(() => {
    const next = !menuOpenRef.current;
    menuOpenRef.current = next;
    setMenuOpen(next);
    const engine = engineRef.current;
    if (!engine) return;
    if (next) {
      engine.setMenuOpen(true);
      engine.exitPointerLock();
    } else {
      setMesaAberta(false);
      setMesaEncantamentoAberta(false);
      if (document.activeElement instanceof HTMLElement && document.activeElement.tagName !== 'CANVAS') {
        document.activeElement.blur();
      }
      engine.setTelaAbertaControle(false, true);
      engine.setMenuOpen(false, true);
      engine.refixarMouseAoVoltar(true);
    }
  }, []);

  // --- Livro de Construção/Farms: prévia fantasma e construção ---
  const handlePreviaEstrutura = useCallback(
    (estrutura: EstruturaPlanta) => {
      const info = engineRef.current?.mostrarPreviaEstrutura(estrutura);
      if (!info) {
        showToast('Não deu para mostrar a prévia agora. Sai do veículo e tenta de novo.');
        return;
      }
      setPreviaEstrutura({ info, estrutura });
      setMenuOpen(false);
      engineRef.current?.setMenuOpen(false);
      showToast(
        `${estrutura.emoji} Planta de ${estrutura.nome} na sua frente! ` +
          'Fixa a planta e constrói bloco por bloco seguindo o fantasma nítido.',
      );
    },
    [showToast],
  );

  const handleCancelarPrevia = useCallback(() => {
    engineRef.current?.cancelarPreviaEstrutura();
    setPreviaEstrutura(null);
    showToast('Prévia cancelada. Nenhum material foi gasto.');
  }, [showToast]);

  const handleConfirmarPrevia = useCallback(() => {
    if (!previaEstrutura) return;
    const { estrutura, info } = previaEstrutura;
    // Livro de Construcao/Farms: NAO constroi sozinho nem cobra
    // tudo de uma vez. Confirmar fixa a planta fantasma nitida e o
    // jogador coloca bloco por bloco (cada bloco gasta o item dele
    // ao colocar, igual Minecraft Java com schematic).
    if (estrutura) {
      if (!engineRef.current?.confirmarPreviaEstrutura()) {
        showToast('A planta sumiu. Abre o livro e escolhe a estrutura de novo.');
        setPreviaEstrutura(null);
      }
      return;
    }
    const materiais = info.materiais ?? [];
    const nomePrevia = info.nome;
    if (!creativeRef.current) {
      const faltando = materiais.filter(
        (m) => (inventoryRef.current[m.itemId] || 0) < m.quantidade,
      );
      if (faltando.length > 0) {
        const lista = faltando
          .slice(0, 3)
          .map((m) => `${getItemInfo(m.itemId)?.name || 'item'} ${inventoryRef.current[m.itemId] || 0}/${m.quantidade}`)
          .join(', ');
        showToast(`Ainda falta material para ${nomePrevia}: ${lista}. Junta tudo e confirma de novo.`);
        return;
      }
    }
    // Confirma no motor ANTES de cobrar: se já há construção em
    // andamento, a confirmação falha e nada pode ser cobrado.
    if (!engineRef.current?.confirmarPreviaEstrutura()) {
      showToast('A prévia sumiu. Abre o livro e escolhe a estrutura de novo.');
      setPreviaEstrutura(null);
      return;
    }
    if (!creativeRef.current) {
      // Cobra tudo de uma vez (tudo-ou-nada). Balde de água volta vazio.
      setInventory((prev) => {
        const next = { ...prev };
        for (const m of materiais) {
          next[m.itemId] = Math.max(0, (next[m.itemId] || 0) - m.quantidade);
          if (m.itemId === ITEM_IDS.WATER_BUCKET) {
            next[ITEM_IDS.BUCKET] = (next[ITEM_IDS.BUCKET] || 0) + m.quantidade;
          }
        }
        return next;
      });
    }
    setPreviaEstrutura(null);
  }, [previaEstrutura, showToast]);

  // Enter confirma a prévia, Esc cancela (no PC o mouse fica preso).
  useEffect(() => {
    if (!previaEstrutura) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Enter' || e.key === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        handleConfirmarPrevia();
      } else if (e.code === 'Escape' || e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        handleCancelarPrevia();
      }
    };
    // Capture: o Enter da previa nao pode abrir o chat junto.
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [previaEstrutura, handleConfirmarPrevia, handleCancelarPrevia]);

  // Painel do telhado reabre sozinho quando ele pega o Montador/item de
  // telhado ou quando uma prévia abre (ele esconde de novo se quiser ver
  // a casa sem nada na frente).
  useEffect(() => {
    const naMao = !!hud.telhado;
    if (naMao && !telhadoNaMaoAntesRef.current) setPainelTelhadoAberto(true);
    telhadoNaMaoAntesRef.current = naMao;
  }, [hud.telhado]);
  useEffect(() => {
    if (previaEstrutura) setPainelTelhadoAberto(true);
  }, [previaEstrutura]);

  const handleAssignHotbar = useCallback((slotIdx: number, itemId: number) => {
    setHotbar((prev) => {
      const next = [...prev];
      next[slotIdx] = itemId;
      return next;
    });
  }, []);

  const handleCraft = useCallback(
    (recipe: CraftingRecipe, vezes = 1) => {
      // vc325: equipamento e todo o resto SO na Mesa de Construcao
      // aberta no mundo. Excecao basica preservada: tabuas e a
      // propria mesa (4 tabuas) no craft basico sem mesa.
      const RECEITAS_BASICAS = ['rec-madeira', 'rec-madeira-coqueiro', 'rec-bambu-tabuas', 'rec-mesa-construcao'];
      if (!mesaAbertaRef.current && !RECEITAS_BASICAS.includes(recipe.id)) {
        showToast('🪵 Isso só faz na Mesa de Construção: 4 tábuas fazem a mesa, coloca no chão e abre ela!');
        return false;
      }
      // Craft em massa: pilha de 64 troncos na grade faz 256 madeiras
      // de uma vez (sobra ocupa outros quadradinhos de 64 na mochila).
      const curr = inventoryRef.current;
      if (!creativeRef.current) {
        for (const ing of recipe.ingredients) {
          if ((curr[ing.blockId] || 0) < ing.count * vezes) return false;
        }
      }
      // Calcula e grava na ref na hora: equipar a armadura recém-
      // fabricada lia a ref velha (sem a peça) e falhava com toast
      // de "você não tem esta armadura".
      const next = { ...curr };
      if (!creativeRef.current) {
        for (const ing of recipe.ingredients) {
          next[ing.blockId] = Math.max(0, (next[ing.blockId] || 0) - ing.count * vezes);
        }
      }
      if (recipe.outputBlockId && recipe.outputCount) {
        next[recipe.outputBlockId] = (next[recipe.outputBlockId] || 0) + recipe.outputCount * vezes;
      }
      inventoryRef.current = next;
      setInventory(next);
      soundEngine.playCraft();

      if (recipe.outputBlockId) {
        const info = getItemInfo(recipe.outputBlockId);
        if (info?.armorSet) {
          handleEquipArmorSet(recipe.outputBlockId, true);
        } else if (info?.kind === 'armor' && info.armorSlot) {
          handleEquipArmor(info.armorSlot, recipe.outputBlockId);
        }
        // Bug de modificar (28/12): fabricar NÃO joga o item na
        // barra nem faz aparecer na mão — fica guardado na mochila
        // e ele põe na barra quando quiser.
      }

      if (recipe.spawnVehicle) {
        engineRef.current?.spawnVehicleAhead(recipe.spawnVehicle);
        showToast(`${VEHICLE_CATALOG[recipe.spawnVehicle].label} montado à sua frente!`);
      } else if (recipe.specialEffect === 'turbo_boots') {
        engineRef.current?.activateBoost(60);
        showToast('Elixir ativado! Super velocidade e salto por 60s.');
      } else {
        showToast(vezes > 1 ? `Fabricado: ${recipe.name} x${vezes}` : `Fabricado: ${recipe.name}`);
      }
      return true;
    },
    [ensureInHotbar, handleEquipArmor, handleEquipArmorSet, showToast],
  );

  // Funde livro encantado no equipamento (Mesa de Fusão e Mesa de
  // Encantamento): mesmo livro de novo sobe o nível até o máximo,
  // respeitando equipamento certo e conflitos do Minecraft.
  const fundirLivro = useCallback((equipId: number, tipo: string) => {
    const def = ENCANTAMENTOS.find((e) => e.tipo === tipo);
    if (!def || !equipId) return;
    if (!encantamentoAceitaItem(def, equipId)) {
      showToast(`📖 ${def.nome} entra em: ${def.ondeEntra}.`);
      return;
    }
    const atuais = encantamentosRef.current[equipId] || [];
    const nivelAtual = nivelEncantamento(atuais, tipo);
    if (nivelAtual >= def.maxNivel) {
      showToast(`✨ ${def.nome} já está no nível máximo (${def.maxNivel})!`);
      return;
    }
    const conflito = (def.conflitos || []).find((c) => nivelEncantamento(atuais, c) > 0);
    if (conflito) {
      const nomeConflito = ENCANTAMENTOS.find((e) => e.tipo === conflito)?.nome || conflito;
      showToast(`⚠️ ${def.nome} não combina com ${nomeConflito} no mesmo item!`);
      return;
    }
    if ((inventoryRef.current[def.livroId] || 0) <= 0) {
      showToast(`📖 Você não tem o Livro de ${def.nome}. Troca com o aldeão!`);
      return;
    }
    setInventory((prev) => ({ ...prev, [def.livroId]: Math.max(0, (prev[def.livroId] || 0) - 1) }));
    const novoNivel = nivelAtual + 1;
    const semAntigo = atuais.filter((e) => {
      const t = e.split(':')[0];
      return t !== tipo && !(tipo === 'afiacao' && t === 'dano') && !(tipo === 'inquebravel' && t === 'durabilidade');
    });
    const next = { ...encantamentosRef.current, [equipId]: [...semAntigo, `${tipo}:${novoNivel}`] };
    encantamentosRef.current = next;
    setEncantamentos(next);
    engineRef.current?.setEncantamentos(next);
    const romanos = ['', 'I', 'II', 'III', 'IV', 'V'];
    showToast(`✨ ${getItemInfo(equipId)?.name} encantado com ${def.nome}${def.maxNivel > 1 ? ' ' + romanos[novoNivel] : ''}!`);
  }, [showToast]);

  const handleEncantar = useCallback(() => {
    if (!creativeRef.current) {
      if ((inventoryRef.current[142] || 0) < 1) {
        showToast('Precisa de 1 Topázio para encantar!');
        return;
      }
      setInventory((prev) => ({ ...prev, 142: Math.max(0, (prev[142] || 0) - 1) }));
    }
    engineRef.current?.aplicarEncantamento();
    showToast('✨ Encantado! Dano dobrado e velocidade por 3 minutos!');
  }, [showToast]);

  const handleSpawnVehicle = useCallback((type: VehicleType, color: string) => {
    engineRef.current?.spawnVehicleAhead(type, color);
  }, []);

  const handleSaveLook = useCallback(
    (newName: string, newSkin: SkinConfig) => {
      // Com nick travado, o nome é sempre o travado.
      const clean = lockedNick ? lockedNick.nick : newName.trim() || 'Brasuca10';
      setPlayerName(clean);
      setSkin(newSkin);
      engineRef.current?.updateLocalLook(clean, newSkin);
    },
    [lockedNick],
  );

  const handleClaimNick = useCallback(async () => {
    const nick = nickDraft.trim();
    if (nick.length < 3 || nickBusy) return;
    // Senha do nick (15/12): criar nick pede criar senha + confirmar;
    // nick que já tem senha pede a senha pra entrar (outro aparelho).
    if (nickSenha.length < 4) {
      setNickError('Cria uma senha pro teu nick (mínimo 4 letras/números). Se o nick já é teu, digita tua senha.');
      return;
    }
    if (nickSenha2 && nickSenha2 !== nickSenha) {
      setNickError('As senhas não batem. Digita a mesma senha nos dois campos.');
      return;
    }
    setNickBusy(true);
    setNickError('');
    try {
      const res = await claimNick(
        buildLobbyWsUrl(serverUrl), getDeviceToken(), nick, nickOwnerKey.trim(), nickSenha,
      );
      const travado: LockedNick = {
        nick: res.nick, owner: res.owner, temSenha: res.temSenha,
        senhaHash: await hashSenhaNick(nickSenha),
      };
      saveLockedNick(travado);
      setLockedNick(travado);
      setPlayerName(res.nick);
      setNickDraft('');
      setNickOwnerKey('');
      setNickSenha('');
      setNickSenha2('');
      engineRef.current?.updateLocalLook(res.nick, skin);
      showToast(`🔑 Nick travado com senha: ${res.nick}`);
    } catch (err) {
      if (ehErroDeConexaoNick(err)) {
        // Servidor fora do ar: trava neste aparelho mesmo assim, com a
        // senha só como hash, e sincroniza quando o servidor voltar.
        const ehDono = nick.toLowerCase() === 'iibertox';
        const offline: LockedNick = {
          nick,
          // Sem servidor ninguem vira dono neste aparelho: o selo e o
          // painel so voltam quando o servidor confirmar com a chave.
          owner: false,
          pendenteSync: true,
          temSenha: true,
          senhaHash: await hashSenhaNick(nickSenha),
        };
        saveLockedNick(offline);
        setLockedNick(offline);
        setPlayerName(nick);
        setNickDraft('');
        setNickOwnerKey('');
        setNickSenha('');
        setNickSenha2('');
        engineRef.current?.updateLocalLook(nick, skin);
        showToast(
          ehDono
            ? `👑 Nick travado neste aparelho: ${nick}. O servidor está fora do ar: o Painel do Dono só abre depois que o servidor confirmar com tua chave. Quando ele voltar, sincroniza na tela NICK.`
            : `Nick travado neste aparelho: ${nick}. O servidor está fora do ar; quando ele voltar, sincroniza com tua senha.`,
        );
      } else {
        setNickError(err instanceof Error ? err.message : 'Não foi possível travar o nick.');
      }
    } finally {
      setNickBusy(false);
    }
  }, [nickDraft, nickOwnerKey, nickSenha, nickSenha2, nickBusy, serverUrl, skin, showToast]);

  // Nick antigo sem senha (migração): cria a senha agora, na tela NICK.
  const handleCriarSenhaNick = useCallback(async () => {
    const atual = loadLockedNick();
    if (!atual || nickBusy) return;
    if (nickSenha.length < 4) {
      setNickError('Cria uma senha (mínimo 4 letras/números) e confirma ela.');
      return;
    }
    if (nickSenha2 !== nickSenha) {
      setNickError('As senhas não batem. Digita a mesma senha nos dois campos.');
      return;
    }
    setNickBusy(true);
    setNickError('');
    try {
      const res = await claimNick(
        buildLobbyWsUrl(serverUrl), getDeviceToken(), atual.nick, nickOwnerKey.trim(), nickSenha,
      );
      const atualizado: LockedNick = {
        nick: res.nick, owner: res.owner, temSenha: true,
        senhaHash: await hashSenhaNick(nickSenha),
      };
      saveLockedNick(atualizado);
      setLockedNick(atualizado);
      setNickSenha('');
      setNickSenha2('');
      setNickOwnerKey('');
      showToast(`🔑 Senha criada pro nick ${res.nick}! Agora ninguém entra com ele sem a senha.`);
    } catch (err) {
      if (ehErroDeConexaoNick(err)) {
        const atualizado: LockedNick = {
          ...atual, temSenha: true, pendenteSync: true,
          senhaHash: await hashSenhaNick(nickSenha),
        };
        saveLockedNick(atualizado);
        setLockedNick(atualizado);
        setNickSenha('');
        setNickSenha2('');
        showToast('🔑 Senha guardada neste aparelho. Quando o servidor voltar, sincroniza na tela NICK.');
      } else {
        setNickError(err instanceof Error ? err.message : 'Não foi possível criar a senha.');
      }
    } finally {
      setNickBusy(false);
    }
  }, [nickSenha, nickSenha2, nickOwnerKey, nickBusy, serverUrl, showToast]);

  // Nick travado offline esperando o servidor: tenta registrar quando der.
  // Precisa da senha digitada de novo (a senha nunca fica salva pura);
  // o do dono também precisa da chave. Se o servidor recusar, o aparelho
  // NÃO destrava: guarda o aviso para mostrar na tela do nick.
  const sincronizarNickPendente = useCallback(
    async (chaveDono: string, senha = ''): Promise<boolean> => {
      const atual = loadLockedNick();
      if (!atual?.pendenteSync) return true;
      try {
        const res = await claimNick(
          buildLobbyWsUrl(serverUrl), getDeviceToken(), atual.nick, chaveDono, senha,
        );
        const sincronizado: LockedNick = {
          nick: res.nick, owner: res.owner, senhaHash: atual.senhaHash,
          temSenha: res.temSenha || atual.temSenha,
        };
        saveLockedNick(sincronizado);
        setLockedNick(sincronizado);
        setPlayerName(res.nick);
        showToast(`✅ Nick ${res.nick} sincronizado com o servidor!`);
        return true;
      } catch (err) {
        if (!ehErroDeConexaoNick(err)) {
          const aviso: LockedNick = {
            ...atual,
            syncErro: err instanceof Error ? err.message : 'O servidor recusou a sincronização.',
          };
          saveLockedNick(aviso);
          setLockedNick(aviso);
        }
        return false;
      }
    },
    [serverUrl, showToast],
  );

  useEffect(() => {
    const atual = loadLockedNick();
    // Com senha, sincronizar precisa da senha digitada (tela NICK).
    if (!atual?.pendenteSync || atual.owner || atual.temSenha) return;
    let vivo = true;
    const tentar = () => {
      if (vivo) void sincronizarNickPendente('');
    };
    const timer = window.setTimeout(tentar, 4000);
    window.addEventListener('online', tentar);
    return () => {
      vivo = false;
      window.clearTimeout(timer);
      window.removeEventListener('online', tentar);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleTeleport = useCallback((x: number, z: number) => {
    engineRef.current?.teleportTo(x, z);
  }, []);

  const handleChangeWeather = useCallback((w: WeatherKind) => {
    engineRef.current?.setWeather(w, true);
  }, []);

  const handleChangeTimePreset = useCallback((p: TimePreset) => {
    setTimePreset(p);
    engineRef.current?.setTimeConfig(p);
  }, []);

  const handleToggleAutoWeather = useCallback(() => {
    setAutoWeather((prev) => {
      const next = !prev;
      engineRef.current?.setAutoWeather(next);
      return next;
    });
  }, []);

  // Configuração de Renderização: salva e aplica na hora, sem sair do jogo.
  const aplicarConfigRender = useCallback((cfg: ConfigRenderizacao) => {
    setConfigRender(cfg);
    try {
      localStorage.setItem('brasilcraft_config_render', JSON.stringify(cfg));
    } catch { /* vale só nesta sessão */ }
    engineRef.current?.setConfigRenderizacao(cfg);
  }, []);

  const handlePresetRender = useCallback(
    (g: ConfigRenderizacao['graficos']) => aplicarConfigRender({ ...PRESETS_RENDER[g] }),
    [aplicarConfigRender],
  );

  // Modo de Otimização integrado: ligar baixa tudo de uma vez para o leve
  // (preset Baixo) guardando a configuração anterior; desligar restaura.
  const handleToggleModoOtimizacao = useCallback(() => {
    setModoOtimizacao((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('brasilcraft_modo_otimizacao', next ? '1' : '0');
        if (next) {
          localStorage.setItem('brasilcraft_config_antes_modo', JSON.stringify(configRender));
        }
      } catch { /* sem armazenamento */ }
      if (next) {
        aplicarConfigRender({ ...PRESETS_RENDER.baixo });
      } else {
        let anterior: ConfigRenderizacao = { ...CONFIG_RENDER_PADRAO };
        try {
          const raw = localStorage.getItem('brasilcraft_config_antes_modo');
          if (raw) anterior = { ...CONFIG_RENDER_PADRAO, ...(JSON.parse(raw) as Partial<ConfigRenderizacao>) };
        } catch { /* padrão */ }
        aplicarConfigRender(anterior);
      }
      engineRef.current?.setModoOtimizacao(next);
      return next;
    });
  }, [aplicarConfigRender, configRender]);

  const cycleWeather = () => {
    const order: WeatherKind[] = ['sol', 'chuva', 'tempestade'];
    const next = order[(order.indexOf(hud.weather) + 1) % order.length];
    handleChangeWeather(next);
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    const txt = chatDraft.trim();
    if (txt) {
      // Configuracao: comandos desativados = nao executa e avisa.
      if (txt.startsWith('/') && !comandosAtivadosRef.current) {
        const aviso = '⌨️ Comandos estão desativados nas Configurações. Ativa lá pra usar comando no mundo.';
        showToast(aviso);
        mensagemSistemaChat(aviso);
      } else if (/^\/espectador(\s|$)/i.test(txt)) {
        alternarEspectador();
      } else if (interpretarEvento(txt)) {
        const cmdEv = interpretarEvento(txt)!;
        let resposta = '';
        if (cmdEv.tipo === 'erro') resposta = cmdEv.erro;
        else if (cmdEv.tipo === 'criar') resposta = criarEventoDono(cmdEv.nome, cmdEv.premio, cmdEv.eventoTipo || 'normal');
        else if (cmdEv.tipo === 'entrar') resposta = participarEvento();
        else if (cmdEv.tipo === 'encerrar') resposta = encerrarEventoDono(cmdEv.vencedor);
        else if (cmdEv.tipo === 'cancelar') resposta = cancelarEventoDono();
        else {
          const ev = eventoRef.current;
          resposta = ev
            ? `🎉 Evento ativo: ${ev.nome} valendo ${ev.premio} moedas de ouro. Participantes: ${ev.participantes.join(', ') || 'ninguém ainda'}.${ev.tipo === 'guerra-gelo' ? ` Placar: ${Object.entries(ev.placar || {}).sort((a, b) => b[1] - a[1]).map(([n, q]) => `${n} ${q}`).join(' · ') || 'sem acertos ainda'}.` : ''} Entra com /evento entrar`
            : 'Nenhum evento ativo. Dono cria com /evento <nome> <prêmio> (ex: /evento Corrida 100) ou /evento gelo 100 pra Guerra de Bolas de Gelo.';
          mensagemSistemaChat(resposta);
        }
        if (resposta && (cmdEv.tipo === 'erro' || /^(Só|Já|Nenhum|Uso|Dá|O prêmio)/.test(resposta))) { showToast(resposta); mensagemSistemaChat(resposta); }
      } else {
      // Comandos de teleporte (/tp, /tpa, /tpaccept, /tpdeny, /ajuda).
      const comandoTp = interpretarComandoTp(txt);
      if (comandoTp) {
        if (comandoTp.tipo === 'erro') {
          showToast(comandoTp.erro);
          mensagemSistemaChat(comandoTp.erro);
        } else if (comandoTp.tipo === 'ajuda') {
          AJUDA_COMANDOS.forEach((linha) => mensagemSistemaChat(linha));
        } else if (comandoTp.tipo === 'aceitar') {
          responderPedidoTp(true);
        } else if (comandoTp.tipo === 'recusar') {
          responderPedidoTp(false);
        } else {
          const outros = hud.players.filter((pl) => pl.id !== localPlayerId);
          // Nome exato, ou parcial unico (/tp @Mar acha a Maria).
          const buscaTp = comandoTp.alvo.toLowerCase();
          const alvo =
            outros.find((pl) => pl.name.toLowerCase() === buscaTp) ||
            (() => {
              const parciais = outros.filter((pl) => pl.name.toLowerCase().startsWith(buscaTp));
              return parciais.length === 1 ? parciais[0] : undefined;
            })();
          if (!hud.connected || hud.worldMode !== 'online' || outros.length === 0) {
            const aviso =
              '🌀 Teleporte só funciona no modo online com outro jogador no mundo. Entra em Jogar Online com alguém para usar /tpa.';
            showToast(aviso);
            mensagemSistemaChat(aviso);
          } else if (comandoTp.alvo.toLowerCase() === playerName.toLowerCase()) {
            showToast('Você já está aí! 😄 Pede para outro jogador: /tpa <usuário>');
          } else if (!alvo) {
            const aviso = `🌀 Jogador "${comandoTp.alvo}" não está online. Online agora: ${outros.map((pl) => pl.name).join(', ')}`;
            showToast(aviso);
            mensagemSistemaChat(aviso);
          } else if (comandoTp.tipo === 'tp' && euSouDono) {
            engineRef.current?.teleportToPos(alvo.x, alvo.y, alvo.z);
            mensagemSistemaChat(`🌀 Você teleportou até ${alvo.name}.`);
            showToast(`🌀 Teleportou até ${alvo.name}!`);
          } else {
            // /tpa, ou /tp de jogador comum: manda o pedido.
            engineRef.current?.sendChat(
              codificarSinalTp({ tipo: 'pedido', alvoNome: alvo.name, deNome: playerName }),
            );
            aguardandoTpRef.current = { alvoNome: alvo.name, expiraEm: Date.now() + TP_PRAZO_MS };
            window.setTimeout(() => {
              if (aguardandoTpRef.current?.alvoNome === alvo.name) {
                aguardandoTpRef.current = null;
                mensagemSistemaChat(`⏰ ${alvo.name} não respondeu ao pedido de teleporte (expirou).`);
              }
            }, TP_PRAZO_MS);
            const aviso =
              comandoTp.tipo === 'tp'
                ? `🌀 /tp direto é só do dono — mandei pedido para ${alvo.name}. Ele aceita com /tpaccept.`
                : `🌀 Pedido de teleporte enviado para ${alvo.name}. Ele aceita com /tpaccept (60 s).`;
            showToast(aviso);
            mensagemSistemaChat(aviso);
          }
        }
      } else {
      // Comando /darouro — só o dono dá moedas de ouro para um jogador
      // (ex: /darouro Maria 100). Não vai para o chat como mensagem.
      const comando = interpretarDarouro(txt);
      if (comando) {
        if ('erro' in comando) {
          showToast(comando.erro);
        } else {
          const r = euSouDono
            ? darOuro(playerName, comando.alvo, comando.quantidade, jogadoresOnline, !(hud.connected && hud.worldMode === 'online'))
            : { ok: false as const, erro: 'Só o dono do jogo pode usar /darouro.' };
          if (!r.ok) {
            showToast(r.erro ?? 'Não foi possível dar as moedas de ouro.');
          } else if (r.paraSiMesmo) {
            handleCreditarOuro(comando.quantidade);
          } else if (hud.connected && hud.worldMode === 'online') {
            // Online: entrega na hora pra quem está no mundo; quem está
            // offline recebe ao entrar (servidor guarda o pendente).
            engineRef.current?.sendChat(
              codificarSinalOuro(comando.alvo, comando.quantidade, playerName),
            );
            const alvoOnline = jogadoresOnline.some(
              (n) => n.toLowerCase() === comando.alvo.toLowerCase(),
            );
            const aviso = alvoOnline
              ? `🪙 ${comando.quantidade} moedas de ouro entregues pra ${comando.alvo} agora!`
              : `🪙 ${comando.quantidade} moedas de ouro guardadas pra ${comando.alvo}: ele recebe ao entrar.`;
            showToast(aviso);
            mensagemSistemaChat(aviso);
          } else {
            showToast(
              `${comando.quantidade} moedas de ouro guardadas para "${comando.alvo}" neste aparelho. Ele recebe ao entrar neste aparelho; online, recebe em qualquer um.`,
            );
          }
        }
      } else {
        engineRef.current?.sendChat(txt);
      }
      }
      }
    }
    setChatDraft('');
    setChatOpen(false);
    if (engineRef.current) {
      engineRef.current.setTelaAbertaControle(false, true);
      engineRef.current.setChatFocused(false, true);
    }
  };

  const toggleMute = () => {
    const next = !soundEngine.muted;
    soundEngine.setMuted(next);
    setMuted(next);
    // O mudo geral também cala a música do lobby (ela usa outro AudioContext).
    // Parar não apaga a preferência: ao desmutar no lobby, a música volta
    // só se o jogador não tinha desligado ela no botão de música.
    if (next) {
      pararMusicaLobby();
    } else if (!entered && isMusicaLigada()) {
      iniciarMusicaLobby();
    }
  };

  const handleToggleVoice = async () => {
    if (!chatVozAtivado) {
      showToast('🎙️ Chat de voz está desativado nas Configurações. Ativa lá pra falar.');
      return;
    }
    if (!engineRef.current) return;
    const ok = await engineRef.current.toggleVoiceChat();
    if (!ok && !hud.voiceActive) {
      showToast('Permita o uso do microfone para conversar por aproximação!');
    } else if (ok) {
      // Honestidade: voz entre jogadores só no mundo ONLINE conectado.
      // No offline o microfone liga, mas não tem ninguém pra ouvir.
      if (hud.worldMode === 'online' && hud.connected) {
        showToast('🎙️ Chat de voz ativado! Quem estiver perto (28m) no mundo online te ouve.');
      } else {
        showToast('🎙️ Microfone ligado — mas o chat de voz só funciona no mundo ONLINE, com outros jogadores perto.');
      }
    } else {
      showToast('Microfone desligado.');
    }
  };

  const timeLabel = (() => {
    const h = Math.floor(hud.timeOfDay * 24);
    const m = Math.floor(((hud.timeOfDay * 24) % 1) * 60);
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  })();

  const weatherLabel =
    hud.weather === 'sol' ? 'Sol' : hud.weather === 'chuva' ? 'Chuva' : 'Tempestade';

  const WeatherIcon =
    hud.weather === 'sol' ? Sun : hud.weather === 'chuva' ? CloudRain : CloudLightning;

  const wonGame = hud.collectedTrophies.length >= BIOME_TROPHIES.length;
  // Detecção automática: no modo Auto, o HUD de toque só aparece quando o
  // último aparelho usado foi o toque. Mouse, teclado ou controle
  // Bluetooth escondem os botões na hora; tocar na tela traz de volta.
  const showTouchHud =
    touchHudMode === 'on' ||
    (touchHudMode === 'auto' && (hud.inputSource ? hud.inputSource === 'toque' : isTouchDevice));

  const cycleTouchHud = () => {
    setTouchHudMode((prev) => {
      const next = prev === 'auto' ? 'on' : prev === 'on' ? 'off' : 'auto';
      try { localStorage.setItem('brasilcraft_controles_modo', next); } catch { /* sem storage */ }
      engineRef.current?.setModoManualToque(next === 'on');
      showToast(
        next === 'on'
          ? '📱 Modo Manual: só o dedo manda (sem mobilador).'
          : next === 'off'
            ? '🖱️🎮 Modo Mobilador/Controle: sem botões de toque.'
            : '🔄 Controles Automáticos: toque, mobilador e controle trocam sozinhos.',
      );
      return next;
    });
  };

  // Modo Manual salvo vale desde a abertura (engine nasce depois).
  useEffect(() => {
    if (entered) engineRef.current?.setModoManualToque(touchHudMode === 'on');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entered]);

  const offhandInfo = getItemInfo(offhandItem);
  const mainInfo = getItemInfo(hotbar[activeSlot]);
  const holdingFood = mainInfo?.kind === 'food' || offhandInfo?.kind === 'food';
  const holdingPotion = mainInfo?.kind === 'potion' || offhandInfo?.kind === 'potion';
  const hasShield = mainInfo?.kind === 'shield' || offhandInfo?.kind === 'shield';
  const offhandCount = offhandItem === 0 ? '' : Math.min(PILHA_MAXIMA, creativeMode ? PILHA_MAXIMA : inventory[offhandItem] || 0);
  const heartsCount = Math.ceil(hud.hp / 2);
  const bubblesCount = Math.ceil((hud.oxygen / Math.max(1, hud.maxOxygen)) * 10);

  // Configurações completas (as mesmas do lobby): uma fonte só, usada no
  // lobby e dentro do jogo (menu ⚙️). Mudou num lugar, vale no outro,
  // aplica na hora e fica salvo neste aparelho.
  const painelConfiguracoes = (
  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
    {/* vc326: botoes que sairam do HUD perto do minimapa moram aqui
        (Configuracoes / tres pontinhos), sem perder funcao. */}
    <div className="rounded-xl border-2 border-sky-400/60 bg-slate-950/80 p-3 sm:col-span-2" data-config-atalhos-vc326="1">
      <div className="text-sm font-extrabold text-white">🧭 Loja, Missões e mais</div>
      <p className="mt-0.5 text-[11px] text-slate-400">Saíram da tela pra deixar o HUD limpo — ficam aqui nas Configurações.</p>
      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
        <button onClick={() => setLojaAberta(true)} data-config-atalho="loja" className="min-h-[48px] rounded-xl border border-amber-400/60 bg-slate-900 px-3 py-2 text-sm font-extrabold text-amber-200">🛒 Loja</button>
        <button onClick={() => showToast(`🏆 Missão: ${hud.questLabel}`)} data-config-atalho="missoes" className="min-h-[48px] rounded-xl border border-amber-400/60 bg-slate-900 px-3 py-2 text-sm font-extrabold text-amber-200">🏆 Missões</button>
        <button onClick={() => setAmizadeAberta(true)} data-config-atalho="amigos" className="min-h-[48px] rounded-xl border border-cyan-400/60 bg-slate-900 px-3 py-2 text-sm font-extrabold text-cyan-200">👥 Amigos</button>
        <button onClick={handleToggleMenu} data-config-atalho="menu" className="min-h-[48px] rounded-xl border border-emerald-400/60 bg-slate-900 px-3 py-2 text-sm font-extrabold text-emerald-200">☰ Menu</button>
        {euSouDono ? (
          <button onClick={() => setPainelDonoAberto(true)} data-config-atalho="dono" className="min-h-[48px] rounded-xl border border-amber-400 bg-amber-500 px-3 py-2 text-sm font-extrabold text-slate-950">👑 Painel do Dono</button>
        ) : (
          <button onClick={toggleMute} data-config-atalho="som" className="min-h-[48px] rounded-xl border border-sky-400/60 bg-slate-900 px-3 py-2 text-sm font-extrabold text-sky-200">{muted ? '🔇 Som: desligado' : '🔊 Som: ligado'}</button>
        )}
        <button onClick={requestLandscapeFullscreen} data-config-atalho="tela-cheia" className="min-h-[48px] rounded-xl border border-cyan-400/60 bg-slate-900 px-3 py-2 text-sm font-extrabold text-cyan-200">⛶ Tela cheia</button>
      </div>
      <p className="mt-2 text-[11px] text-slate-400">🎮 Gráficos ficam aqui embaixo, em Configuração de Renderização.</p>
    </div>
    {/* Atualizacao MANUAL: so baixa quando ele aperta o botao */}
    <div className="rounded-xl border-2 border-cyan-400/60 bg-slate-950/80 p-3 sm:col-span-2">
      <div className="text-sm font-extrabold text-white">🔄 Atualização automática</div>
      <p className="mt-0.5 text-[11px] text-slate-400">
        Versão atual: <b className="text-cyan-200">{VERSAO_ATUAL_MARCA}</b>. Igual
        o Fortaleza Royale: ao abrir, o jogo confere, baixa a versão nova e
        atualiza sozinho, sem fechar e sem apagar teu mundo. Sem internet,
        abre a última versão baixada.
      </p>
      {estadoAtualizacao.tipo === 'nova' ? (
        <>
          <p className="mt-1 text-[12px] font-bold text-emerald-200">
            ✨ Nova versão disponível: {estadoAtualizacao.info.marca}
            {estadoAtualizacao.info.novidades ? ` — ${estadoAtualizacao.info.novidades}` : ''}
          </p>
          <p className="mt-1 text-[12px] font-semibold text-cyan-100">
            ⬇️ Baixando e atualizando sozinho… o jogo recarrega já na versão nova.
          </p>
        </>
      ) : (
        <p className="mt-1 text-[12px] font-semibold text-slate-200">
          {estadoAtualizacao.tipo === 'atualizado'
            ? '✅ Você está na versão mais nova.'
            : estadoAtualizacao.tipo === 'verificando'
              ? 'Conferindo se tem versão nova…'
              : 'Sem internet agora — quando conectar, aperta Conferir agora.'}
        </p>
      )}
      <button
        onClick={() => void conferirAtualizacao()}
        className="mt-2 rounded-lg border border-white/15 bg-slate-900 px-3 py-1.5 text-[12px] font-bold text-cyan-100"
      >
        Conferir agora
      </button>
    </div>
    {/* Modo de Otimização — bem visível, no topo das Configurações */}
    <div className="rounded-xl border-2 border-emerald-400/60 bg-slate-950/80 p-3 sm:col-span-2">
      <div className="text-sm font-extrabold text-white">🚀 Modo de Otimização</div>
      <p className="mt-0.5 text-[11px] text-slate-400">
        Se o jogo estiver lagado no celular, liga este modo: sombra desligada,
        resolução e visão menores, céu e chuva simplificados — o jogo fica bem
        leve. Desligado, volta ao visual bonito normal. A tua escolha fica salva.
      </p>
      <button
        onClick={handleToggleModoOtimizacao}
        aria-label={modoOtimizacao ? 'Desligar Modo de Otimização' : 'Ligar Modo de Otimização'}
        className={`mt-2 w-full rounded-lg border px-3 py-2 text-sm font-extrabold ${
          modoOtimizacao
            ? 'border-emerald-400 bg-emerald-500/25 text-emerald-100'
            : 'border-white/15 bg-slate-900 text-slate-200'
        }`}
      >
        {modoOtimizacao ? '🚀 Modo de Otimização: LIGADO' : 'Modo de Otimização: Desligado'}
      </button>
    </div>

    {/* Chat de voz + Comandos no mundo: interruptores grandes */}
    <div className="rounded-xl border-2 border-violet-400/60 bg-slate-950/80 p-3">
      <div className="text-sm font-extrabold text-white">🎙️ Chat de Voz</div>
      <p className="mt-0.5 text-[11px] text-slate-400">
        Desativado, o microfone nem liga (sem pedir permissão), o botão de voz
        some da tela e você não ouve os outros. Vale na hora, sem reiniciar.
      </p>
      <button
        onClick={alternarChatVoz}
        aria-pressed={chatVozAtivado}
        aria-label={chatVozAtivado ? 'Desativar chat de voz' : 'Ativar chat de voz'}
        className={`mt-2 min-h-[56px] w-full rounded-xl border-2 px-3 py-3 text-base font-extrabold ${
          chatVozAtivado
            ? 'border-emerald-400 bg-emerald-500/25 text-emerald-100'
            : 'border-white/20 bg-slate-900 text-slate-300'
        }`}
      >
        {chatVozAtivado ? '🎙️ Chat de Voz: ATIVADO' : '🔇 Chat de Voz: DESATIVADO'}
      </button>
    </div>
    <div className="rounded-xl border-2 border-amber-400/60 bg-slate-950/80 p-3">
      <div className="text-sm font-extrabold text-white">⌨️ Comandos no Mundo</div>
      <p className="mt-0.5 text-[11px] text-slate-400">
        Desativado, comando digitado no chat (ex.: /darouro, /tpa) não executa
        e o jogo avisa. Ativado, funciona como sempre — comando de Dono
        continua só pro dono.
      </p>
      <button
        onClick={alternarComandos}
        aria-pressed={comandosAtivados}
        aria-label={comandosAtivados ? 'Desativar comandos no mundo' : 'Ativar comandos no mundo'}
        className={`mt-2 min-h-[56px] w-full rounded-xl border-2 px-3 py-3 text-base font-extrabold ${
          comandosAtivados
            ? 'border-emerald-400 bg-emerald-500/25 text-emerald-100'
            : 'border-white/20 bg-slate-900 text-slate-300'
        }`}
      >
        {comandosAtivados ? '⌨️ Comandos: ATIVADOS' : '⌨️ Comandos: DESATIVADOS'}
      </button>
    </div>

    {/* Configuração de Renderização — igual à do Minecraft */}
    <div className="rounded-xl border border-sky-400/40 bg-slate-950/80 p-3 sm:col-span-2">
      <div className="text-sm font-extrabold text-white">🖥️ Configuração de Renderização</div>
      <p className="mt-0.5 text-[11px] text-slate-400">
        Ajusta os gráficos do jogo. Aplica na hora e fica salvo neste aparelho.
      </p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-semibold text-slate-300">Gráficos:</span>
        {(
          [
            ['baixo', 'Baixo (leve)'],
            ['medio', 'Médio (otimizado)'],
            ['alto', 'Alto (bonito)'],
          ] as [ConfigRenderizacao['graficos'], string][]
        ).map(([g, label]) => (
          <button
            key={g}
            onClick={() => handlePresetRender(g)}
            className={`rounded border px-2.5 py-1 text-[11px] font-bold ${
              configRender.graficos === g
                ? 'border-sky-400 bg-sky-500/25 text-sky-100'
                : 'border-white/10 bg-slate-900 text-slate-300'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="text-[11px] font-semibold text-slate-300">
          Distância de renderização: {configRender.distanciaChunks} chunks
          <input
            type="range" min={2} max={7} step={1}
            value={configRender.distanciaChunks}
            aria-label="Distância de renderização em chunks"
            onChange={(e) => aplicarConfigRender({ ...configRender, distanciaChunks: Number(e.target.value) })}
            className="mt-1 w-full accent-sky-500"
          />
        </label>
        <label className="text-[11px] font-semibold text-slate-300">
          Resolução: {Math.round(configRender.escalaResolucao * 100)}%
          <input
            type="range" min={50} max={100} step={10}
            value={Math.round(configRender.escalaResolucao * 100)}
            aria-label="Escala de resolução"
            onChange={(e) => aplicarConfigRender({ ...configRender, escalaResolucao: Number(e.target.value) / 100 })}
            className="mt-1 w-full accent-sky-500"
          />
        </label>
        <label className="text-[11px] font-semibold text-slate-300">
          Animais e entidades longe: até {configRender.distanciaEntidades} m
          <input
            type="range" min={32} max={96} step={8}
            value={configRender.distanciaEntidades}
            aria-label="Distância das entidades"
            onChange={(e) => aplicarConfigRender({ ...configRender, distanciaEntidades: Number(e.target.value) })}
            className="mt-1 w-full accent-sky-500"
          />
        </label>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-semibold text-slate-300">FPS máximo:</span>
          {[30, 60, 0].map((f) => (
            <button
              key={f}
              onClick={() => aplicarConfigRender({ ...configRender, fpsMaximo: f })}
              className={`rounded border px-2 py-0.5 text-[11px] font-bold ${
                configRender.fpsMaximo === f
                  ? 'border-sky-400 bg-sky-500/25 text-sky-100'
                  : 'border-white/10 bg-slate-900 text-slate-300'
              }`}
            >
              {f === 0 ? 'Livre' : f}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          onClick={() => aplicarConfigRender({ ...configRender, sombras: !configRender.sombras })}
          className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold ${configRender.sombras ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200' : 'border-white/10 bg-slate-900 text-slate-300'}`}
        >
          Sombras: {configRender.sombras ? 'Ligadas' : 'Desligadas'}
        </button>
        <button
          onClick={() => aplicarConfigRender({ ...configRender, nuvens: !configRender.nuvens })}
          className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold ${configRender.nuvens ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200' : 'border-white/10 bg-slate-900 text-slate-300'}`}
        >
          Nuvens: {configRender.nuvens ? 'Ligadas' : 'Desligadas'}
        </button>
        <button
          onClick={() => aplicarConfigRender({ ...configRender, aguaBonita: !configRender.aguaBonita })}
          className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold ${configRender.aguaBonita ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200' : 'border-white/10 bg-slate-900 text-slate-300'}`}
        >
          Água: {configRender.aguaBonita ? 'Bonita' : 'Simples'}
        </button>
        <span className="flex items-center gap-1 text-[11px] font-semibold text-slate-300">
          Partículas:
          {(
            [
              ['baixo', 'Poucas'],
              ['medio', 'Médias'],
              ['alto', 'Muitas'],
            ] as [ConfigRenderizacao['particulas'], string][]
          ).map(([pp, label]) => (
            <button
              key={pp}
              onClick={() => aplicarConfigRender({ ...configRender, particulas: pp })}
              className={`rounded border px-2 py-0.5 text-[11px] font-bold ${
                configRender.particulas === pp
                  ? 'border-sky-400 bg-sky-500/25 text-sky-100'
                  : 'border-white/10 bg-slate-900 text-slate-300'
              }`}
            >
              {label}
            </button>
          ))}
        </span>
      </div>
    </div>
    {/* Landscape Fullscreen */}
    <div className="rounded-xl border border-white/10 bg-slate-950/80 p-3">
      <div className="text-xs font-bold text-white">Tela Paisagem (Horizontal)</div>
      <p className="mt-0.5 text-[11px] text-slate-400">
        Ativa tela cheia e trava em paisagem ao entrar.
      </p>
      <div className="mt-2 flex items-center gap-2">
        <button
          onClick={() => setLandscapeLock((v) => !v)}
          className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold ${
            landscapeLock
              ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
              : 'border-white/10 bg-slate-900 text-slate-300'
          }`}
        >
          {landscapeLock ? 'Auto Paisagem: Ligado' : 'Auto Paisagem: Desligado'}
        </button>
        <button
          onClick={requestLandscapeFullscreen}
          className="rounded-md border border-sky-400/40 bg-sky-600/20 px-2.5 py-1 text-[11px] font-semibold text-sky-200"
        >
          Ativar Agora
        </button>
      </div>
    </div>

    {/* Time of Day */}
    <div className="rounded-xl border border-white/10 bg-slate-950/80 p-3">
      <div className="text-xs font-bold text-white">Ciclo Dia / Noite</div>
      <div className="mt-2 flex flex-wrap gap-1">
        {(
          [
            ['auto', 'Automático'],
            ['amanhecer', 'Amanhecer'],
            ['meio-dia', 'Meio-dia'],
            ['tarde', 'Tarde'],
            ['noite', 'Noite'],
            ['meia-noite', 'Meia-noite'],
          ] as [TimePreset, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            onClick={() => handleChangeTimePreset(id)}
            className={`rounded border px-2 py-1 text-[10px] font-semibold ${
              timePreset === id
                ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                : 'border-white/10 bg-slate-900 text-slate-300'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
    </div>

    {/* Auto Weather & Sound */}
    <div className="rounded-xl border border-white/10 bg-slate-950/80 p-3">
      <div className="text-xs font-bold text-white">🎵 Som, Música & Ambiente</div>
      <p className="mt-0.5 text-[11px] text-slate-400">
        Aumenta ou abaixa a música e o som do ambiente (chuva, natureza,
        passarinhos). Fica salvo neste aparelho, para cada jogador.
        No chat de voz, o efeito pega sozinho: eco na caverna e voz
        abafada embaixo d'água.
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        <button
          onClick={handleToggleAutoWeather}
          className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold ${
            autoWeather
              ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
              : 'border-white/10 bg-slate-900 text-slate-300'
          }`}
        >
          {autoWeather ? 'Clima Automático: On' : 'Clima Automático: Off'}
        </button>
        <button
          onClick={toggleMute}
          className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold ${
            !muted
              ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
              : 'border-rose-400/50 bg-rose-500/20 text-rose-200'
          }`}
        >
          {muted ? 'Som: Mudo' : 'Som: Ativado'}
        </button>
        <button
          onClick={() => setMusicaOn(alternarMusica())}
          aria-label={musicaOn ? 'Desligar música do lobby' : 'Ligar música do lobby'}
          className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold ${
            musicaOn
              ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
              : 'border-white/10 bg-slate-900 text-slate-300'
          }`}
        >
          {musicaOn ? 'Música do lobby: Ligada' : 'Música do lobby: Desligada'}
        </button>
        <label className="flex w-full items-center gap-1.5 text-[11px] font-semibold text-slate-300">
          🎵 Volume da música: {Math.round(volMusica * 100)}%
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={volMusica}
            aria-label="Volume da música"
            onChange={(e) => {
              const v = Number(e.target.value);
              setVolumeMusica(v);
              setVolMusica(v);
            }}
            className="min-w-0 flex-1 accent-emerald-500"
          />
        </label>
        <label className="flex w-full items-center gap-1.5 text-[11px] font-semibold text-slate-300">
          🌧️ Volume do ambiente: {Math.round(volAmbiente * 100)}%
          <input
            type="range"
            min={0}
            max={1.5}
            step={0.05}
            value={volAmbiente}
            aria-label="Volume do som do ambiente"
            onChange={(e) => {
              const v = Number(e.target.value);
              soundEngine.setVolumeAmbiente(v);
              setVolAmbiente(v);
            }}
            className="min-w-0 flex-1 accent-sky-500"
          />
        </label>
      </div>
    </div>

    {/* Render Distance & Touch HUD */}
    <div className="rounded-xl border border-white/10 bg-slate-950/80 p-3">
      <div className="text-xs font-bold text-white">Desempenho & Controles</div>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button
          onClick={cycleTouchHud}
          className="rounded border border-white/15 bg-slate-900 px-2 py-0.5 text-[11px] font-semibold text-sky-200"
        >
          📱 Controles: {touchHudMode === 'auto' ? 'Automático (toque/mobilador/controle)' : touchHudMode === 'on' ? 'Manual (só toque, sem mobilador)' : 'Mobilador/Controle (sem toque)'}
        </button>
      </div>
      <label className="mt-2 flex w-full items-center gap-1.5 text-[11px] font-semibold text-slate-300">
        🖱️ Sensibilidade do mouse: {Math.round(sensMouse * 100)}%
        <input
          type="range"
          min={0.4}
          max={2.5}
          step={0.1}
          value={sensMouse}
          aria-label="Sensibilidade do mouse"
          onChange={(e) => {
            const v = Number(e.target.value);
            setSensMouse(v);
            engineRef.current?.setMouseSensitivity(v);
          }}
          className="min-w-0 flex-1 accent-sky-500"
        />
      </label>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button
          onClick={() => {
            const novo = !puloAutomatico;
            setPuloAutomatico(novo);
            try { localStorage.setItem('brasilcraft_pulo_automatico', novo ? '1' : '0'); } catch { /* sem espaço */ }
            engineRef.current?.setPuloAutomatico(novo);
          }}
          className="rounded border border-white/15 bg-slate-900 px-2 py-0.5 text-[11px] font-semibold text-emerald-200"
        >
          🦘 Pulo automático: {puloAutomatico ? 'Ligado' : 'Desligado'}
        </button>
      </div>
      <label className="mt-2 flex w-full items-center gap-1.5 text-[11px] font-semibold text-slate-300">
        👁️ Visão (1ª pessoa): {fovPrimeiraPessoa}°
        <input
          type="range"
          min={70}
          max={100}
          step={1}
          value={fovPrimeiraPessoa}
          aria-label="Campo de visão da primeira pessoa"
          onChange={(e) => {
            const v = Number(e.target.value);
            setFovPrimeiraPessoa(v);
            try { localStorage.setItem('brasilcraft_fov', String(v)); } catch { /* sem espaço */ }
            engineRef.current?.setFovPrimeiraPessoa(v);
          }}
          className="min-w-0 flex-1 accent-emerald-500"
        />
      </label>
      <div className="mt-2 rounded-lg border border-amber-400/40 bg-amber-950/50 px-2.5 py-2">
        <label className="block text-[12px] font-bold text-amber-100">
          💡 Brilho do jogo: {brilhoJogo}%
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={brilhoJogo}
            aria-label="Brilho do jogo"
            onChange={(e) => {
              const v = Number(e.target.value);
              setBrilhoJogo(v);
              try { localStorage.setItem('brasilcraft_brilho', String(v)); } catch { /* sem espaço */ }
              engineRef.current?.setBrilhoJogo(v / 100);
            }}
            className="mt-1 h-9 w-full accent-amber-400"
          />
        </label>
        <div className="text-[11px] leading-snug text-amber-200/80">
          Aumenta o brilho pra ver bem melhor a caverna e a noite, igual ao
          Minecraft. 50% é o visual de sempre; fica salvo neste aparelho.
        </div>
      </div>
      <div className="mt-2 rounded-lg border border-sky-400/30 bg-sky-950/60 px-2 py-1.5 text-[11px] leading-snug text-sky-100">
        🖱️ <b>Diagnóstico do mouse:</b> {hud.mouseDiag}
        <div className="text-sky-300/80">Se o mouse não girar a visão, manda um print desta caixinha.</div>
      </div>
    </div>
  </div>
  );

  return (
    <div className="relative h-[100dvh] w-screen overflow-hidden bg-slate-950">
      {/* Tela de manutenção: atualizando dentro do jogo, sem zip/site */}
      {baixandoAtualizacao && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-950/92 p-4">
          <div className="w-[min(92vw,420px)] rounded-3xl border-2 border-cyan-300 bg-slate-900 p-5 text-center shadow-2xl">
            <div className="text-4xl">🛠️</div>
            <div className="mt-2 text-xl font-black text-white">Manutenção</div>
            <div className="mt-1 text-sm font-semibold text-cyan-200">
              {progressoAtualizacao?.estado === 'instalando'
                ? 'Baixou! Abrindo a instalação por cima…'
                : progressoAtualizacao?.estado === 'erro'
                  ? progressoAtualizacao.motivo === 'sem-internet'
                    ? 'Sem internet pra baixar. Confere a conexão e tenta de novo.'
                    : progressoAtualizacao.motivo === 'instalacao'
                      ? 'Baixou, mas o Android não abriu a instalação. Tenta de novo.'
                      : progressoAtualizacao.motivo === 'navegador'
                        ? 'O download abriu fora do jogo (navegador).'
                        : 'Não conseguiu baixar agora. Tenta de novo daqui a pouco.'
                  : progressoAtualizacao?.estado === 'preparando'
                    ? progressoAtualizacao.motivo === 'sem-internet'
                      ? 'Sem internet agora — tentando de novo sozinho…'
                      : 'A versão nova ainda está sendo preparada — tentando de novo sozinho, não precisa sair daqui.'
                    : 'Baixando a versão nova…'}
            </div>
            <div className="mt-4 h-4 overflow-hidden rounded-full border border-white/20 bg-slate-950">
              <div
                className="h-full rounded-full bg-emerald-400 transition-all duration-500"
                style={{ width: `${progressoAtualizacao?.estado === 'instalando' ? 100 : (progressoAtualizacao?.pct ?? 0)}%` }}
              />
            </div>
            <div className="mt-2 text-[12px] font-bold text-slate-300">
              {progressoAtualizacao?.estado === 'instalando'
                ? '100%'
                : `${progressoAtualizacao?.pct ?? 0}%${(progressoAtualizacao?.total ?? 0) > 0 ? ` · ${((progressoAtualizacao?.baixado ?? 0) / 1048576).toFixed(1).replace('.', ',')} de ${((progressoAtualizacao?.total ?? 0) / 1048576).toFixed(1).replace('.', ',')} MB` : ''}`}
            </div>
            <p className="mt-3 text-[11px] leading-snug text-slate-400">
              Não precisa descompactar nada nem sair do jogo. Quando terminar de
              baixar, o Android pede um toque para instalar por cima — teu mundo
              e teus itens ficam salvos.
            </p>
            <div className="mt-3 flex justify-center gap-2">
              {progressoAtualizacao?.estado === 'erro' && (
                <button
                  onClick={() => atualizarAgora()}
                  className="rounded-lg border border-emerald-300 bg-emerald-600 px-4 py-2 text-sm font-extrabold text-white"
                >
                  🔄 Tentar de novo
                </button>
              )}
              <button
                onClick={() => { setBaixandoAtualizacao(false); setProgressoAtualizacao(null); }}
                className="rounded-lg border border-white/20 bg-slate-800 px-4 py-2 text-sm font-bold text-white"
              >
                {progressoAtualizacao?.estado === 'erro' ? 'Fechar' : 'Fechar e continuar jogando'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Pedido de teleporte recebido (/tpa) */}
      {entered && pedidoTp && (
        <div className="fixed left-1/2 top-3 z-[150] w-[min(92vw,430px)] -translate-x-1/2 rounded-2xl border-2 border-violet-300 bg-slate-950/95 p-3 text-center shadow-2xl">
          <div className="text-base font-black text-white">🌀 {pedidoTp.deNome} quer teleportar até você!</div>
          <div className="mt-0.5 text-[12px] font-semibold text-violet-200">
            Aceita com /tpaccept ou aqui embaixo (vale por 60 s)
          </div>
          <div className="mt-2 flex gap-2">
            <button
              onClick={() => responderPedidoTp(true)}
              className="flex-1 rounded-lg border border-emerald-300 bg-emerald-600 px-3 py-2 text-sm font-extrabold text-white active:scale-95"
            >
              ✅ Aceitar tp
            </button>
            <button
              onClick={() => responderPedidoTp(false)}
              className="flex-1 rounded-lg border border-red-300 bg-red-700 px-3 py-2 text-sm font-extrabold text-white active:scale-95"
            >
              ❌ Recusar
            </button>
          </div>
        </div>
      )}
      {entrandoMundo && (
        <div className="fixed inset-0 z-[190] flex items-center justify-center bg-slate-950/80 p-4">
          <div className="rounded-3xl border-2 border-emerald-300 bg-slate-900 px-6 py-5 text-center shadow-2xl">
            <div className="text-4xl">🌍</div>
            <div className="mt-2 text-xl font-black text-white">{entrandoMundo}</div>
            <div className="mx-auto mt-3 h-3 w-56 overflow-hidden rounded-full border border-white/20 bg-slate-950">
              <div className="h-full w-1/2 animate-pulse rounded-full bg-emerald-400" />
            </div>
          </div>
        </div>
      )}

      {/* Dedicated WebGL Mount Container */}
      <div ref={mountRef} className="fixed inset-0 z-0" />

      {/* Underwater Blue Atmosphere Tint */}
      {entered && hud.underwater && (
        <div className="pointer-events-none fixed inset-0 z-10 bg-sky-500/10 ring-inset ring-8 ring-cyan-300/10" />
      )}

      {/* Dentro da lava: brilho laranja de queimadura na tela */}
      {entered && hud.naLava && (
        <div className="pointer-events-none fixed inset-0 z-10 bg-orange-600/35 ring-inset ring-8 ring-orange-400/40" />
      )}

      {/* Olhar amaldiçoado do VULTROX: tela roxa temporária */}
      {entered && hud.olharAmaldicoado && (
        <div
          className="pointer-events-none fixed inset-0 z-10"
          style={{ background: 'radial-gradient(ellipse at center, rgba(88,28,135,0.18) 0%, rgba(59,7,100,0.55) 78%, rgba(46,16,101,0.85) 100%)' }}
        />
      )}

      {/* Totem da Imortalidade salvou: brilho dourado + totem na tela */}
      {entered && hud.totemAtivou && (
        <div className="pointer-events-none fixed inset-0 z-20 flex items-center justify-center"
          style={{ background: 'radial-gradient(ellipse at center, rgba(250,204,21,0.10) 0%, rgba(250,204,21,0.38) 75%, rgba(22,101,52,0.45) 100%)' }}>
          <div className="text-center drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)]">
            <div className="text-7xl">🗿</div>
            <div className="mt-1 text-lg font-black text-yellow-200">TOTEM DA IMORTALIDADE!</div>
          </div>
        </div>
      )}

      {/* Brief Damage Red Vignette */}
      {entered && hurtFlashVisible && (
        <div className="pointer-events-none fixed inset-0 z-10 bg-rose-600/30 transition-opacity" />
      )}


      {/* Trocas dos aldeoes normais igual Minecraft: profissao,
          nivel que sobe trocando e ofertas novas destravando */}
      {entered && trocaAberta && (() => {
        const profissao = PROFISSAO_DO_ALDEAO[trocaAldeao] ?? 'Comerciante';
        const xp = trocaXp[trocaAldeao] || 0;
        const nivel = nivelDoAldeao(xp);
        const xpProx = nivel < 5 ? XP_NIVEL_ALDEAO[nivel] : null;
        type Troca = { nivel: number; recebe: number; qtd: number; nome: string; detalhe?: string; custo: { id: number; qtd: number; rotulo: string }[] };
        const moeda = (qtd: number) => [{ id: MOEDA_OURO_ID, qtd, rotulo: `${qtd} moedas de ouro` }];
        const item = (id: number, qtd: number, rotulo: string) => [{ id, qtd, rotulo }];
        const OFERTAS: Record<string, Troca[]> = {
          'Agricultor': [
            { nivel: 1, recebe: MOEDA_OURO_ID, qtd: 6, nome: '6 Moedas de Ouro', detalhe: 'Ele compra teu trigo', custo: item(ITEM_IDS.TRIGO, 8, '8 trigos') },
            { nivel: 1, recebe: ITEM_IDS.SEMENTE_MILHO, qtd: 6, nome: '6 Sementes de Milho', custo: moeda(3) },
            { nivel: 2, recebe: ITEM_IDS.PAO, qtd: 4, nome: '4 Pães', custo: moeda(4) },
            { nivel: 2, recebe: MOEDA_OURO_ID, qtd: 10, nome: '10 Moedas de Ouro', detalhe: 'Ele compra tua mandioca', custo: item(ITEM_IDS.MANDIOCA, 8, '8 mandiocas') },
            { nivel: 3, recebe: ITEM_IDS.MUDA_PAU_BRASIL, qtd: 2, nome: '2 Mudas de Pau-Brasil', custo: moeda(6) },
            { nivel: 3, recebe: ITEM_IDS.FARINHA_OSSO, qtd: 6, nome: '6 Farinhas de Osso', detalhe: 'Cresce muda, plantação e cana', custo: moeda(5) },
            { nivel: 4, recebe: ITEM_IDS.MACA_DOURADA, qtd: 1, nome: 'Maçã Dourada', custo: moeda(18) },
            { nivel: 5, recebe: ITEM_IDS.FEIJOADA, qtd: 2, nome: '2 Feijoadas', detalhe: 'Comida de mestre', custo: moeda(14) },
          ],
          'Pescador': [
            { nivel: 1, recebe: MOEDA_OURO_ID, qtd: 6, nome: '6 Moedas de Ouro', detalhe: 'Ele compra teu peixe cru', custo: item(ITEM_IDS.RAW_FISH, 6, '6 peixes crus') },
            { nivel: 1, recebe: ITEM_IDS.COOKED_FISH, qtd: 3, nome: '3 Peixes Assados', custo: moeda(4) },
            { nivel: 2, recebe: ITEM_IDS.STRING, qtd: 8, nome: '8 Fios', detalhe: 'Pra vara e arco', custo: moeda(4) },
            { nivel: 3, recebe: ITEM_IDS.BUSSOLA, qtd: 1, nome: 'Bússola', custo: moeda(12) },
            { nivel: 4, recebe: MOEDA_OURO_ID, qtd: 16, nome: '16 Moedas de Ouro', detalhe: 'Ele compra teu peixe assado', custo: item(ITEM_IDS.COOKED_FISH, 8, '8 peixes assados') },
            { nivel: 5, recebe: ITEM_IDS.MACA_DOURADA, qtd: 1, nome: 'Maçã Dourada', custo: moeda(16) },
          ],
          'Padeiro': [
            { nivel: 1, recebe: ITEM_IDS.PAO, qtd: 4, nome: '4 Pães', custo: moeda(3) },
            { nivel: 1, recebe: ITEM_IDS.BISCOITO, qtd: 6, nome: '6 Biscoitos', custo: moeda(3) },
            { nivel: 2, recebe: ITEM_IDS.PAO_DE_QUEIJO, qtd: 4, nome: '4 Pães de Queijo', custo: moeda(4) },
            { nivel: 3, recebe: ITEM_IDS.BOLO, qtd: 1, nome: 'Bolo', custo: moeda(10) },
            { nivel: 4, recebe: ITEM_IDS.BRIGADEIRO, qtd: 4, nome: '4 Brigadeiros', custo: moeda(8) },
            { nivel: 5, recebe: ITEM_IDS.TORTA_ABOBORA, qtd: 2, nome: '2 Tortas de Abóbora', custo: moeda(12) },
          ],
          'Pastor': [
            { nivel: 1, recebe: MOEDA_OURO_ID, qtd: 6, nome: '6 Moedas de Ouro', detalhe: 'Ele compra tua lã', custo: item(ITEM_IDS.LA_BRANCA, 8, '8 lãs brancas') },
            { nivel: 1, recebe: ITEM_IDS.TESOURA, qtd: 1, nome: 'Tesoura', detalhe: 'Tosa ovelha igual Minecraft', custo: moeda(6) },
            { nivel: 2, recebe: ITEM_IDS.COURO, qtd: 6, nome: '6 Couros', custo: moeda(5) },
            { nivel: 3, recebe: ITEM_IDS.LA_DOURADA, qtd: 4, nome: '4 Lãs Douradas', custo: moeda(10) },
            { nivel: 4, recebe: ITEM_IDS.SELA_COURO, qtd: 1, nome: 'Sela de Couro', detalhe: 'Pra montar cavalo', custo: moeda(16) },
            { nivel: 5, recebe: ITEM_IDS.COLEIRA, qtd: 1, nome: 'Coleira Vermelha', custo: moeda(12) },
          ],
          'Sapateiro': [
            { nivel: 1, recebe: ITEM_IDS.BOOTS_TURBO, qtd: 1, nome: 'Botas Turbo', custo: moeda(8) },
            { nivel: 2, recebe: ITEM_IDS.IRON_BOOTS, qtd: 1, nome: 'Botas de Ferro', custo: moeda(14) },
            { nivel: 3, recebe: ITEM_IDS.COURO, qtd: 8, nome: '8 Couros', custo: moeda(6) },
            { nivel: 4, recebe: ITEM_IDS.DIAMOND_BOOTS, qtd: 1, nome: 'Botas de Diamante', custo: moeda(30) },
            { nivel: 5, recebe: ITEM_IDS.BOTAS_LENDARIAS_VENTO, qtd: 1, nome: 'Botas Lendárias do Vento', detalhe: 'Corre muito mais rápido', custo: moeda(60) },
          ],
          'Cartógrafo': [
            { nivel: 1, recebe: ITEM_IDS.PAPEL, qtd: 8, nome: '8 Papéis', custo: moeda(3) },
            { nivel: 1, recebe: MOEDA_OURO_ID, qtd: 8, nome: '8 Moedas de Ouro', detalhe: 'Ele compra teu papel', custo: item(ITEM_IDS.PAPEL, 12, '12 papéis') },
            { nivel: 2, recebe: ITEM_IDS.MAPA_ITEM, qtd: 1, nome: 'Mapa', custo: moeda(10) },
            { nivel: 3, recebe: ITEM_IDS.BUSSOLA, qtd: 1, nome: 'Bússola', custo: moeda(12) },
            { nivel: 4, recebe: ITEM_IDS.RELOGIO, qtd: 1, nome: 'Relógio', custo: moeda(14) },
            { nivel: 5, recebe: ITEM_IDS.LIVRO_PORTAIS, qtd: 1, nome: 'Guia dos Portais', detalhe: 'Livro dos portais do Tesouro e Sombrio', custo: moeda(25) },
          ],
          'Minerador': [
            { nivel: 1, recebe: MOEDA_OURO_ID, qtd: 8, nome: '8 Moedas de Ouro', detalhe: 'Ele compra teu carvão', custo: item(ITEM_IDS.COAL, 12, '12 carvões') },
            { nivel: 1, recebe: ITEM_IDS.IRON_PICKAXE, qtd: 1, nome: 'Picareta de Ferro', custo: moeda(12) },
            { nivel: 2, recebe: MOEDA_OURO_ID, qtd: 14, nome: '14 Moedas de Ouro', detalhe: 'Ele compra teu ferro', custo: item(ITEM_IDS.IRON_INGOT, 6, '6 barras de ferro') },
            { nivel: 3, recebe: ITEM_IDS.TOPAZ, qtd: 2, nome: '2 Topázios', custo: moeda(20) },
            { nivel: 4, recebe: ITEM_IDS.DIAMOND_PICKAXE, qtd: 1, nome: 'Picareta de Diamante', custo: moeda(30) },
            { nivel: 5, recebe: ITEM_IDS.CRISTAL_BRASA_VIVA, qtd: 4, nome: '4 Pós de Brasa Viva', custo: moeda(28) },
          ],
          'Comerciante': [
            { nivel: 1, recebe: ITEM_IDS.MACA, qtd: 4, nome: '4 Maçãs', custo: moeda(4) },
            { nivel: 1, recebe: MOEDA_OURO_ID, qtd: 6, nome: '6 Moedas de Ouro', detalhe: 'Ele compra teu coco', custo: item(ITEM_IDS.COCO_VERDE, 6, '6 cocos verdes') },
            { nivel: 2, recebe: ITEM_IDS.ESPETINHO, qtd: 3, nome: '3 Espetinhos', custo: moeda(6) },
            { nivel: 3, recebe: ITEM_IDS.PASTEL, qtd: 3, nome: '3 Pastéis', custo: moeda(7) },
            { nivel: 4, recebe: ITEM_IDS.ACAI, qtd: 2, nome: '2 Açaís', custo: moeda(10) },
            { nivel: 5, recebe: ITEM_IDS.GUARANA, qtd: 2, nome: '2 Guaranás', custo: moeda(10) },
          ],
          'Ferreiro': [
            { nivel: 1, recebe: ITEM_IDS.IRON_SHIELD, qtd: 1, nome: 'Escudo de Ferro', detalhe: 'Defende flecha de frente', custo: moeda(10) },
            { nivel: 1, recebe: ITEM_IDS.FLECHA, qtd: 16, nome: '16 Flechas', custo: moeda(4) },
            { nivel: 1, recebe: MOEDA_OURO_ID, qtd: 8, nome: '8 Moedas de Ouro', detalhe: 'Ele compra teu ferro', custo: item(ITEM_IDS.IRON_INGOT, 4, '4 barras de ferro') },
            { nivel: 2, recebe: ITEM_IDS.IRON_SWORD, qtd: 1, nome: 'Espada de Ferro', custo: moeda(14) },
            { nivel: 2, recebe: ITEM_IDS.IRON_CHESTPLATE, qtd: 1, nome: 'Peitoral de Ferro', custo: moeda(18) },
            { nivel: 3, recebe: ITEM_IDS.DIAMOND_PICKAXE, qtd: 1, nome: 'Picareta de Diamante', custo: moeda(25) },
            { nivel: 3, recebe: MOEDA_OURO_ID, qtd: 20, nome: '20 Moedas de Ouro', detalhe: 'Ele compra teu diamante', custo: item(ITEM_IDS.DIAMOND, 2, '2 diamantes') },
            { nivel: 4, recebe: ITEM_IDS.DIAMOND_SWORD, qtd: 1, nome: 'Espada de Diamante', custo: moeda(32) },
            { nivel: 4, recebe: ITEM_IDS.DIAMOND_CHESTPLATE, qtd: 1, nome: 'Peitoral de Diamante', custo: moeda(38) },
            { nivel: 5, recebe: ITEM_IDS.DIAMOND_SHIELD, qtd: 1, nome: 'Escudo de Diamante', custo: moeda(45) },
            ...ENCANTAMENTOS.filter((e) => ['afiacao', 'eficiencia', 'fortuna', 'remendo', 'inquebravel', 'protecao'].includes(e.tipo)).map((e, i) => ({
              nivel: Math.min(5, 2 + Math.floor(i / 2)), recebe: e.livroId, qtd: 1,
              nome: `Livro de ${e.nome}${e.maxNivel > 1 ? ` (até nível ${e.maxNivel})` : ''}`,
              detalhe: `${e.ondeEntra} · ${e.efeito}`, custo: moeda(e.preco),
            })),
          ],
          'Bibliotecário': ENCANTAMENTOS.filter((e) => e.tipo !== 'forca_cachoeira').map((e, i) => ({
            nivel: Math.min(5, 1 + Math.floor(i / Math.max(1, Math.ceil(ENCANTAMENTOS.length / 5)))),
            recebe: e.livroId, qtd: 1,
            nome: `Livro de ${e.nome}${e.maxNivel > 1 ? ` (até nível ${e.maxNivel})` : ''}`,
            detalhe: `${e.ondeEntra} · ${e.efeito}`, custo: moeda(e.preco),
          })),
        };
        const trocas = OFERTAS[profissao] ?? OFERTAS['Comerciante'];
        const emojiProf: Record<string, string> = {
          'Agricultor': '🧑‍🌾', 'Pescador': '🎣', 'Padeiro': '🍞', 'Pastor': '🐑',
          'Sapateiro': '👢', 'Cartógrafo': '🗺️', 'Minerador': '⛏️',
          'Comerciante': '🛒', 'Ferreiro': '🔨', 'Bibliotecário': '📚',
        };
        return (
        <div className="fixed inset-0 z-[130] flex items-center justify-center bg-black/60 px-4">
          <div className="max-h-[88vh] w-full max-w-md overflow-y-auto rounded-2xl border-2 border-amber-700 bg-[#1c1410] p-5 text-white shadow-2xl">
            <div className="text-xl font-black">{emojiProf[profissao] ?? '🧑'} {trocaAldeao}</div>
            <p className="mt-1 text-sm text-amber-100/80">
              {profissao} · Nível {nivel} — {NIVEIS_ALDEAO[nivel - 1]}
              {xpProx !== null ? ` · troca pra subir (${xp}/${xpProx} XP) e destravar oferta nova` : ' · nível máximo!'}
            </p>
            <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-black/60">
              <div className="h-full bg-emerald-400" style={{ width: `${xpProx !== null ? Math.min(100, (xp / xpProx) * 100) : 100}%` }} />
            </div>
            <div className="mt-4 flex flex-col gap-2">
              {trocas.map((troca, idx) => {
                const destravada = nivel >= troca.nivel;
                const pode = destravada && troca.custo.every((c) => (inventory[c.id] || 0) >= c.qtd);
                return (
                  <button key={`${troca.recebe}-${idx}`} disabled={!pode}
                    onClick={() => {
                      setInventory((prev) => {
                        const next = { ...prev };
                        for (const c of troca.custo) next[c.id] = Math.max(0, (next[c.id] || 0) - c.qtd);
                        next[troca.recebe] = (next[troca.recebe] || 0) + troca.qtd;
                        return next;
                      });
                      ensureInHotbar(troca.recebe);
                      const xpNovo = xp + 5;
                      const nivelNovo = nivelDoAldeao(xpNovo);
                      setTrocaXp((prev) => {
                        const next = { ...prev, [trocaAldeao]: xpNovo };
                        try { localStorage.setItem('brasilcraft_trocas_aldeao', JSON.stringify(next)); } catch { /* segue */ }
                        return next;
                      });
                      showToast(nivelNovo > nivel
                        ? `🎉 ${trocaAldeao} subiu pro nível ${nivelNovo} (${NIVEIS_ALDEAO[nivelNovo - 1]})! Oferta nova destravada!`
                        : `🤝 Troca feita: ${troca.nome}! (+5 XP do aldeão)`);
                    }}
                    className="flex items-center justify-between gap-2 rounded-xl border border-amber-800 bg-black/40 px-3 py-2 text-left font-bold disabled:opacity-40">
                    <span>{destravada ? troca.nome : `🔒 ${troca.nome}`}
                      <span className="block text-xs font-semibold text-amber-100/60">
                        {destravada ? (troca.detalhe ?? `Oferta de ${NIVEIS_ALDEAO[troca.nivel - 1]}`) : `Destrava no nível ${troca.nivel} (${NIVEIS_ALDEAO[troca.nivel - 1]})`}
                      </span>
                    </span>
                    <span className="shrink-0 text-sm text-amber-300">{troca.custo.map((c) => c.rotulo).join(' + ')}</span>
                  </button>
                );
              })}
            </div>
            <button onClick={() => { setTrocaAberta(false); retomarJogoComGesto(); }}
              className="mt-4 h-11 w-full rounded-xl bg-slate-800 font-black">Fechar</button>
          </div>
        </div>
        );
      })()}

      {/* Mesa de Fusão: funde o livro encantado no equipamento */}
      {entered && fusaoAberta && (
        <div className="fixed inset-0 z-[130] flex items-center justify-center bg-black/60 px-4">
          <div className="max-h-[88vh] w-full max-w-md overflow-y-auto rounded-2xl border-2 border-slate-600 bg-[#10151d] p-5 text-white shadow-2xl">
            <div className="text-xl font-black">🔨 Mesa de Fusão</div>
            <p className="mt-1 text-sm text-slate-300">Escolhe o equipamento e depois o livro para fundir nele. O mesmo livro de novo sobe o nível (I–V). O 💎 Cristal da Cachoeira também funde aqui e deixa o equipamento um pouco mais forte!</p>
            <div className="mt-3 text-sm font-black text-slate-400">EQUIPAMENTO</div>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {[...new Set([...hotbar, offhandItem, armor.helmet, armor.chestplate, armor.leggings, armor.boots,
                ...Object.keys(inventory).map(Number)])]
                .filter((id) => id > 0 && (['sword', 'pickaxe', 'axe', 'shovel', 'armor', 'shield'].includes(getItemInfo(id)?.kind || '') || id === ITEM_IDS.ARCO)
                  && ((inventory[id] || 0) > 0 || [armor.helmet, armor.chestplate, armor.leggings, armor.boots].includes(id)))
                .map((id) => (
                  <button key={id} onClick={() => setFusaoEquip(id)}
                    className={`rounded-lg border px-2 py-1.5 text-sm font-bold ${fusaoEquip === id ? 'border-amber-400 bg-amber-500/25' : 'border-slate-700 bg-black/40'}`}>
                    {getItemInfo(id)?.name}{rotuloEncantamentos(encantamentos[id]) ? ` ✨${rotuloEncantamentos(encantamentos[id])}` : ''}
                  </button>
                ))}
            </div>
            <div className="mt-4 text-sm font-black text-slate-400">LIVRO ENCANTADO</div>
            <div className="mt-1 flex flex-col gap-2">
              {ENCANTAMENTOS.map((e) => {
                const tem = (inventory[e.livroId] || 0) > 0;
                const nivelAtual = fusaoEquip ? nivelEncantamento(encantamentos[fusaoEquip], e.tipo) : 0;
                const noMaximo = nivelAtual >= e.maxNivel;
                const aceita = fusaoEquip > 0 && encantamentoAceitaItem(e, fusaoEquip);
                const romanos = ['', 'I', 'II', 'III', 'IV', 'V'];
                return (
                  <button key={e.tipo} disabled={!tem || !fusaoEquip || noMaximo || !aceita}
                    onClick={() => fundirLivro(fusaoEquip, e.tipo)}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-700 bg-black/40 px-3 py-2 text-left font-bold disabled:opacity-40">
                                          <span>{e.tipo === 'forca_cachoeira' ? '💎' : '📖'} {e.nome}{e.maxNivel > 1 ? ` ${romanos[Math.min(5, nivelAtual + 1)]}` : ''}
                      <span className="block text-xs font-semibold text-slate-400">{e.ondeEntra} · {e.efeito}</span>
                    </span>
                    <span className="shrink-0 text-sm text-slate-400">
                      {noMaximo ? 'nível máximo' : !aceita && fusaoEquip ? 'não entra aqui' : `tenho ${inventory[e.livroId] || 0}`}
                    </span>
                  </button>
                );
              })}
            </div>
            {!fusaoEquip && <p className="mt-2 text-sm text-amber-300">Escolhe um equipamento primeiro.</p>}
            <button onClick={() => { setFusaoAberta(false); retomarJogoComGesto(); }}
              className="mt-4 h-11 w-full rounded-xl bg-slate-800 font-black">Fechar</button>
          </div>
        </div>
      )}

      {/* Tela de morte (igual Minecraft): causa + Jogar de novo / Sair */}
      {entered && causaMorte && (
        <div className="fixed inset-0 z-[140] flex flex-col items-center justify-center bg-red-950/70 px-6 text-center backdrop-blur-[1px]">
          <div className="mb-3 text-6xl">💀</div>
          <div className="font-display text-4xl font-black tracking-wide text-white [text-shadow:3px_3px_0_#7f1d1d] sm:text-5xl">
            Você morreu!
          </div>
          <div className="mt-4 max-w-md text-base font-semibold text-red-100 sm:text-lg">
            {causaMorte}
          </div>
          {ultimoCaixao && (
            <div className="mt-3 max-w-md rounded-xl bg-black/50 px-4 py-2 text-sm font-bold text-amber-200">
              ⚰️ Teus itens ficaram num caixãozinho em X {ultimoCaixao.x}, Z {ultimoCaixao.z}.
              Volta lá, aperta E nele e toca em "Pegar todos os itens" para pegar de volta!
            </div>
          )}
          <div className="mt-10 flex w-full max-w-xs flex-col gap-3">
            <button
              onClick={() => {
                engineRef.current?.renascerAposMorte();
                setCausaMorte(null);
                retomarJogoComGesto();
              }}
              className="h-14 rounded-xl border-2 border-emerald-300 bg-emerald-600 text-lg font-black text-white shadow-2xl active:scale-95"
            >
              ▶ Jogar de novo
            </button>
            <button
              onClick={() => {
                salvarRef.current();
                enteredRef.current = false;
                engineRef.current?.prepararSaidaAposMorte();
                engineRef.current?.cancelarPreviaEstrutura();
                setPreviaEstrutura(null);
                if (engineRef.current) { engineRef.current.setMenuOpen(true); engineRef.current.setEnteredWorld(false); }
                setCausaMorte(null);
                setMenuOpen(false);
                setEntered(false);
                setLobbyView('home');
              }}
              className="h-14 rounded-xl border-2 border-white/40 bg-slate-900/90 text-lg font-black text-white shadow-2xl active:scale-95"
            >
              Sair
            </button>
          </div>
        </div>
      )}

      {/* Fim da partida Bed Wars: imagem de vitoria + Sair / Jogar outra */}
      {entered && fimBedWars && (
        <div className="fixed inset-0 z-[145] flex flex-col items-center justify-center overflow-hidden px-6 text-center">
          <img src={PAISAGEM_LOBBY} alt="" className="absolute inset-0 h-full w-full object-cover" />
          <div className={`absolute inset-0 ${fimBedWars.vitoria ? 'bg-emerald-950/55' : 'bg-red-950/65'}`} />
          <div className="relative flex flex-col items-center">
            <div className="text-5xl drop-shadow-[0_6px_0_rgba(0,0,0,0.45)] sm:text-6xl">
              {fimBedWars.vitoria ? '🏆' : '🏳️'}
            </div>
            <div className="font-display mt-1 text-4xl font-black tracking-wide text-amber-300 [text-shadow:3px_3px_0_#7c2d12] sm:text-5xl">
              {fimBedWars.titulo}
            </div>
            <div className="mt-2 max-w-md rounded-2xl bg-black/60 px-5 py-2 text-sm font-bold text-white sm:text-base">
              {fimBedWars.subtitulo}
            </div>
            <div className="mt-4 flex w-full max-w-xs flex-col gap-2">
              <button
                onClick={() => {
                  engineRef.current?.pedirNovaPartidaBedWars();
                  setFimBedWars(null);
                  enterServidor('bedwars');
                }}
                className="h-14 rounded-xl border-2 border-emerald-300 bg-emerald-600 text-lg font-black text-white shadow-2xl active:scale-95"
              >
                🔄 Jogar outra partida
              </button>
              <button
                onClick={() => { setFimBedWars(null); sairDoMundo(); }}
                className="h-14 rounded-xl border-2 border-white/40 bg-slate-900/90 text-lg font-black text-white shadow-2xl active:scale-95"
              >
                Sair pro lobby
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Ponto de indicação do amigo (pedido do Gilberto): setinha na
          borda da tela apontando para cada jogador online, com nome e
          distância em blocos. Offline/sem amigo, não mostra nada. */}
      {entered && !menuOpen && hud.worldMode === 'online' && hud.connected &&
        hud.players
          .filter((pl) => pl.id !== localPlayerId)
          .map((amigo) => {
            const dx = amigo.x - hud.x;
            const dz = amigo.z - hud.z;
            const dy = amigo.y - hud.y;
            const distancia = Math.round(Math.hypot(dx, dy, dz));
            // Frente do jogador: (-sin yaw, -cos yaw); direita: (cos yaw, -sin yaw).
            const frente = dx * -Math.sin(hud.yaw) + dz * -Math.cos(hud.yaw);
            const direita = dx * Math.cos(hud.yaw) + dz * -Math.sin(hud.yaw);
            const angulo = Math.atan2(direita, frente);
            const esquerdaPct = 50 + 43 * Math.sin(angulo);
            const topoPct = 50 - 39 * Math.cos(angulo);
            const altura = dy > 3 ? ' ⬆' : dy < -3 ? ' ⬇' : '';
            return (
              <div
                key={amigo.id}
                data-amigo-ponto={amigo.name}
                className="pointer-events-none fixed z-20 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
                style={{ left: `${esquerdaPct}%`, top: `${topoPct}%` }}
              >
                <div
                  className="text-xl font-black leading-none text-emerald-300 [text-shadow:0_1px_3px_rgba(0,0,0,0.9)]"
                  style={{ transform: `rotate(${(angulo * 180) / Math.PI}deg)` }}
                >
                  ▲
                </div>
                <div className="mt-0.5 whitespace-nowrap rounded-full border border-emerald-300/70 bg-slate-950/85 px-2 py-0.5 text-[11px] font-extrabold text-white shadow-xl">
                  🟢 {amigo.name} · {distancia} blocos{altura}
                </div>
              </div>
            );
          })}

      {/* Center Crosshair + listinha de ataque igual Minecraft Java:
          a espadinha enche embaixo da mira; cheia = dano cheio. */}
      {entered && !menuOpen && !chatOpen && !hud.inVehicle && (
        <div className="pointer-events-none fixed inset-0 z-10 flex items-center justify-center">
          <div className="flex flex-col items-center">
            <div className="relative h-8 w-8 drop-shadow-[0_0_2px_rgba(0,0,0,0.95)]">
              <div className="absolute left-1/2 top-0 h-8 w-[3px] -translate-x-1/2 border-x border-black/70 bg-white" />
              <div className="absolute left-0 top-1/2 h-[3px] w-8 -translate-y-1/2 border-y border-black/70 bg-white" />
            </div>
            <IndicadorAtaqueJava recarga={hud.ataqueRecarga} />
          </div>
        </div>
      )}

      {creditsOpen && (
        <div className="fixed inset-0 z-[120] overflow-hidden bg-black text-center text-white">
          <div className="credits-roll absolute inset-x-0 bottom-0 px-6 font-display">
            <div className="mb-16 text-4xl font-black text-emerald-300">BrasilCraft</div>
            <div className="mb-10 text-xl">Você zerou o BrasilCraft!</div>
            <div className="mb-3 text-sm text-slate-400">Criado por</div>
            <div className="mb-2 text-2xl font-bold">@IIBERTOX-YT</div>
            <div className="mb-10 text-sm text-slate-400">Brasilcraft — criado por @IIBERTOX-YT — © 2026 @IIBERTOX-YT. Todos os direitos reservados.</div>
            <div className="mb-3 text-sm text-slate-400">Dimensões, portais e o Boitatá</div>
            <div className="mb-10 text-lg">Obrigado por explorar cada canto</div>
            <div className="mb-16 text-xl">Obrigado por jogar!</div>
          </div>
          <button
            onClick={() => { setCreditsOpen(false); retomarJogoComGesto(); }}
            className="absolute bottom-4 right-4 rounded-lg border border-white/20 bg-slate-900/80 px-4 py-2 text-sm font-semibold"
          >
            Voltar ao jogo
          </button>
        </div>
      )}
      {/* Vitória do Brasil Quest: zerou o jogo — prêmios lendários + créditos */}
      {victoryOpen && (
        <div className="fixed inset-0 z-[130] overflow-y-auto bg-black/95 px-6 py-10 text-center text-white">
          <div className="mx-auto max-w-lg">
            <div className="mb-2 text-5xl">🏆</div>
            <div className="mb-2 font-display text-3xl font-black text-amber-300">VOCÊ ZEROU O BRASIL QUEST!</div>
            <div className="mb-6 text-lg text-emerald-300">O Rei Boitatá caiu. Você é uma Lenda do Brasil!</div>
            <div className="mb-2 text-sm text-slate-400">Recompensas lendárias (pegue os itens que caíram do Rei Boitatá):</div>
            <div className="mb-6 space-y-1 text-base font-bold">
              <div>👑 Coroa do Brasil</div>
              <div>⚔️ Espada Lendária do Brasil</div>
              <div>🛡️ Peitoral Lendário do Brasil</div>
              <div className="text-amber-300">★ Título: Lenda do Brasil ★</div>
            </div>
            <div className="mb-2 text-2xl font-black">BrasilCraft</div>
            <div className="mb-1 text-sm text-slate-400">Criado por</div>
            <div className="mb-1 text-xl font-bold">@IIBERTOX-YT</div>
            <div className="mb-8 text-xs text-slate-400">Brasilcraft — criado por @IIBERTOX-YT — © 2026 @IIBERTOX-YT. Todos os direitos reservados.</div>
            <button
              onClick={() => setVictoryOpen(false)}
              className="rounded-lg border border-amber-400/60 bg-amber-500/20 px-6 py-2.5 text-sm font-bold text-amber-200 hover:bg-amber-500/30"
            >
              Voltar ao jogo
            </button>
          </div>
        </div>
      )}

      {/* Landscape Prompt when held vertically on Mobile */}
      {isTouchDevice && isPortrait && landscapeLock && (
        <button
          onClick={requestLandscapeFullscreen}
          className="fixed inset-0 z-[90] flex flex-col items-center justify-center gap-3 bg-slate-950/92 px-6 text-center"
        >
          <span className="text-5xl">📱↔️</span>
          <span className="font-display text-xl font-black text-white">Vira o celular deitado</span>
          <span className="max-w-[280px] text-sm font-semibold text-amber-200">
            O BrasilCraft joga em tela cheia e paisagem. Toca aqui pra deitar a tela.
          </span>
        </button>
      )}

      {/* Nome do lugar no canto superior esquerdo */}
      {entered && lugarBanner && (
        <div className="pointer-events-none fixed left-2 top-[62px] z-30 max-w-[42vw] rounded-lg border border-amber-400/60 bg-slate-950/90 px-3 py-1.5 shadow-xl sm:left-3.5 sm:top-20">
          <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
            📍 Você chegou em
          </div>
          <div className="font-display text-base font-black text-white sm:text-lg">
            {lugarBanner}
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="pointer-events-none fixed left-1/2 top-[108px] z-30 max-w-[92vw] -translate-x-1/2 rounded-lg border border-emerald-400/50 bg-slate-950/95 px-3.5 py-1.5 text-center text-xs font-semibold text-emerald-300 shadow-xl">
          {toast}
        </div>
      )}


      {/* Evento ativo + espectador: faixinhas pequenas, sem cobrir a tela */}
      {entered && eventoAtivo && (
        <div className="fixed left-1/2 top-[76px] z-30 flex max-w-[92vw] -translate-x-1/2 items-center gap-2 rounded-full border border-amber-300/70 bg-slate-950/90 py-1 pl-3 pr-1 text-[11px] font-extrabold text-amber-200 shadow-xl">
          <span className="truncate">🎉 {eventoAtivo.nome} · {eventoAtivo.premio} ouros · {eventoAtivo.participantes.length} dentro</span>
          {eventoAtivo.participantes.some((n) => n.toLowerCase() === playerName.toLowerCase()) ? (
            <span className="shrink-0 rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] text-white">✅ participando</span>
          ) : (
            <button
              type="button"
              onClick={() => participarEvento()}
              className="shrink-0 rounded-full bg-amber-500 px-2.5 py-0.5 text-[10px] font-extrabold text-slate-950"
            >
              Participar
            </button>
          )}
        </div>
      )}
      {entered && conferencia && euSouDono && (
          <div data-conferencia-faixa="1" className="pointer-events-none fixed left-1/2 top-14 z-30 -translate-x-1/2 rounded-full border border-cyan-300/60 bg-slate-950/85 px-3 py-1 text-[11px] font-extrabold text-cyan-100">
            🔍 Conferência: {conferenciaResumo.invisiveis} invisível · {conferenciaResumo.semColisao} sem colisão · {conferenciaResumo.formas} forma certa
          </div>
        )}
        {entered && espectador && (
        <button
          type="button"
          onClick={() => alternarEspectador()}
          className="fixed bottom-[118px] left-1/2 z-30 -translate-x-1/2 rounded-full border border-sky-300/70 bg-slate-950/90 px-3 py-1 text-[11px] font-extrabold text-sky-200 shadow-xl"
        >
          👁️ ESPECTADOR invisível — toca pra sair
        </button>
      )}

      {/* Placar dos servidores Bed Wars / One Block */}
      {entered && hud.servidor && (
        <div className="pointer-events-none fixed left-1/2 top-[42px] z-20 w-max max-w-[36vw] -translate-x-1/2 rounded-md border border-black/70 bg-slate-950/80 px-2 py-0.5 text-center shadow-lg lg:top-28">
          <div className="truncate text-[10px] font-black leading-tight tracking-wide text-white [text-shadow:1px_1px_0_#000] lg:text-[11px]">
            {hud.servidor.titulo}
          </div>
          {hud.servidor.linhas.map((linha) => (
            <div key={linha} className="truncate text-[10px] font-bold leading-tight text-slate-200 lg:text-[11px]">{linha}</div>
          ))}
          {hud.servidor.modo === 'bedwars' && (
            <div className="mt-0.5 truncate text-[9px] font-bold text-amber-200">
              🛒 Loja nos aldeões da ilha: ⚔️ equipamentos · 🧱 blocos
            </div>
          )}
        </div>
      )}
      {entered && lojaBedWarsAberta && hud.servidor?.modo === 'bedwars' && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/70 p-4">
          <div className="max-h-[94dvh] w-full max-w-sm overflow-y-auto rounded-2xl border border-white/15 bg-slate-900/95 p-3 shadow-2xl">
            <div className="mb-1 flex items-center justify-between gap-2">
              <h2 className="text-base font-extrabold text-white">
                {lojaBedWarsAberta === 'blocos' ? '🧱 Aldeão de Blocos' : '⚔️ Aldeão de Equipamentos'}
              </h2>
              <button
                onClick={() => { setLojaBedWarsAberta(false); retomarJogoComGesto(); }}
                aria-label="Sair da loja"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-black/70 bg-red-600 text-white shadow-lg active:translate-y-[1px]"
              >
                <X className="h-7 w-7" strokeWidth={3} />
              </button>
            </div>
            <p className="mb-3 text-xs font-bold text-slate-300">
              Você tem: ⛓️ {inventory[ITEM_IDS.IRON_INGOT] || 0} ferro · 🥇 {inventory[ITEM_IDS.GOLD_INGOT] || 0} ouro · 💎 {inventory[ITEM_IDS.DIAMOND] || 0} diamante
            </p>
            <div className="flex flex-col gap-2">
              {([
                { nome: '🧶 Lã x16 (ponte)', categoria: 'blocos', precoId: ITEM_IDS.IRON_INGOT, preco: 4, itemId: ITEM_IDS.LA_BRANCA, qtd: 16 },
                { nome: '🪵 Tábuas x16', categoria: 'blocos', precoId: ITEM_IDS.IRON_INGOT, preco: 6, itemId: BLOCK_IDS.WOOD_PLANKS, qtd: 16 },
                { nome: '🪨 Pedra Quebrada x16', categoria: 'blocos', precoId: ITEM_IDS.IRON_INGOT, preco: 8, itemId: BLOCK_IDS.PEDRA_QUEBRADA, qtd: 16 },
                { nome: '🛏️ Cama (MLG)', categoria: 'blocos', precoId: ITEM_IDS.IRON_INGOT, preco: 6, itemId: BLOCK_IDS.BED, qtd: 1 },
                { nome: '⚔️ Espada de Ferro', categoria: 'equipamentos', precoId: ITEM_IDS.GOLD_INGOT, preco: 7, itemId: ITEM_IDS.IRON_SWORD, qtd: 1 },
                { nome: '🛡️ Peitoral de Ferro', categoria: 'equipamentos', precoId: ITEM_IDS.GOLD_INGOT, preco: 12, itemId: ITEM_IDS.IRON_CHESTPLATE, qtd: 1 },
                { nome: '🏹 Arco + 8 Flechas', categoria: 'equipamentos', precoId: ITEM_IDS.GOLD_INGOT, preco: 12, itemId: ITEM_IDS.ARCO, qtd: 1, extraId: ITEM_IDS.FLECHA, extraQtd: 8 },
                { nome: '⛏️ Picareta de Ferro', categoria: 'equipamentos', precoId: ITEM_IDS.IRON_INGOT, preco: 10, itemId: ITEM_IDS.IRON_PICKAXE, qtd: 1 },
                { nome: '🪣 Balde de Água (MLG)', categoria: 'equipamentos', precoId: ITEM_IDS.IRON_INGOT, preco: 8, itemId: ITEM_IDS.WATER_BUCKET, qtd: 1 },
                { nome: '🍎 Maçã Dourada', categoria: 'equipamentos', precoId: ITEM_IDS.GOLD_INGOT, preco: 3, itemId: ITEM_IDS.MACA_DOURADA, qtd: 1 },
                { nome: '💎 Espada de Diamante', categoria: 'equipamentos', precoId: ITEM_IDS.DIAMOND, preco: 4, itemId: ITEM_IDS.DIAMOND_SWORD, qtd: 1 },
              ] as { nome: string; categoria: 'equipamentos' | 'blocos'; precoId: number; preco: number; itemId: number; qtd: number; extraId?: number; extraQtd?: number }[])
                .filter((oferta) => oferta.categoria === lojaBedWarsAberta)
                .map((oferta) => {
                const tem = (inventory[oferta.precoId] || 0) >= oferta.preco;
                const moeda = oferta.precoId === ITEM_IDS.IRON_INGOT ? 'ferro'
                  : oferta.precoId === ITEM_IDS.GOLD_INGOT ? 'ouro' : 'diamante';
                return (
                  <button
                    key={oferta.nome}
                    disabled={!tem}
                    onClick={() => {
                      setInventory((prev) => {
                        const novo = { ...prev };
                        novo[oferta.precoId] = (novo[oferta.precoId] || 0) - oferta.preco;
                        novo[oferta.itemId] = (novo[oferta.itemId] || 0) + oferta.qtd;
                        if (oferta.extraId) novo[oferta.extraId] = (novo[oferta.extraId] || 0) + (oferta.extraQtd || 0);
                        inventoryRef.current = novo;
                        return novo;
                      });
                      ensureInHotbar(oferta.itemId);
                      showToast(`Comprou ${oferta.nome}!`);
                    }}
                    className={`flex items-center justify-between rounded-md border-2 border-black/70 px-3 py-2 text-left text-[13px] font-black text-white ${tem ? 'bg-slate-800 active:translate-y-[1px]' : 'bg-slate-800/50 opacity-50'}`}
                  >
                    <span>{oferta.nome}</span>
                    <span>{oferta.preco} {moeda}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Barra de vida do boss (Guardião Dourado / Boitatá / Rei Boitatá) */}
      {entered && hud.bossBar && (
        <div className="pointer-events-none fixed inset-x-0 top-[108px] z-20 flex justify-center px-4 lg:top-20">
          <div className="w-full max-w-sm rounded-md border border-black/70 bg-slate-950/85 px-2 py-1 shadow-lg">
            <div className="text-center text-[11px] font-black tracking-wide text-white [text-shadow:1px_1px_0_#000] sm:text-xs">
              {hud.bossBar.name} · {hud.bossBar.hp}/{hud.bossBar.maxHp}
            </div>
            <div className="mt-1 h-3 overflow-hidden rounded-sm border border-black bg-slate-800">
              <div
                className="h-full transition-[width] duration-200"
                style={{
                  width: `${Math.max(0, Math.min(100, (hud.bossBar.hp / hud.bossBar.maxHp) * 100))}%`,
                  background: hud.bossBar.color,
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Barra de vida do mob/animal atingido (combate igual Minecraft) */}
      {entered && hud.alvoBar && !hud.bossBar && (
        <div className="pointer-events-none fixed inset-x-0 top-[108px] z-20 flex justify-center px-4 lg:top-20">
          <div className="w-full max-w-[240px] rounded-md border border-black/70 bg-slate-950/85 px-2 py-1 shadow-lg">
            <div className="text-center text-[11px] font-black tracking-wide text-white [text-shadow:1px_1px_0_#000]">
              ⚔️ {hud.alvoBar.name} · {hud.alvoBar.hp}/{hud.alvoBar.maxHp}
            </div>
            <div className="mt-1 h-2.5 overflow-hidden rounded-sm border border-black bg-slate-800">
              <div
                className="h-full bg-red-500 transition-[width] duration-200"
                style={{ width: `${Math.max(0, Math.min(100, (hud.alvoBar.hp / hud.alvoBar.maxHp) * 100))}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Top HUD Bar */}
      {entered && (
        <div className="bc-safe-x bc-safe-top pointer-events-none fixed inset-x-0 top-0 z-20 flex flex-col gap-1 pb-2 sm:pb-3.5">
          {/* HUD vc324 (referencia do Gilberto, desenho proprio):
              coracoes topo esquerda, chat/pausa/personagem topo
              centro, fome topo direita. Minimapa, Loja/Missoes/
              Amigos/Config e fileiras 123/456 continuam na
              fileira de baixo, sem perder funcao. */}
          <div data-hud-topo-vc324="1" className="flex items-start justify-between gap-2">
            <div className="flex min-w-[180px] flex-col gap-0.5">
              {!creativeMode && (
                <div className="flex items-center gap-[1px]" title={`Vida: ${hud.hp}/${hud.maxHp}`} data-hud-coracoes="1">
                  {Array.from({ length: 10 }).map((_, idx) => {
                    const fracao = Math.max(0, Math.min(1, (hud.hp - idx * 2) / 2));
                    const treme = hud.hp <= 6 && fracao > 0;
                    return (
                      <span key={idx} className={`relative inline-block h-[22px] w-[22px] ${treme ? 'fome-treme' : ''}`}
                        style={treme ? { animationDelay: `${idx * 0.05}s` } : undefined}>
                        <Heart className="absolute inset-0 h-full w-full fill-slate-900 text-black drop-shadow-[0_1px_1px_rgba(0,0,0,0.9)]" />
                        {fracao > 0 && (
                          <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${fracao * 100}%` }}>
                            <Heart className="h-[22px] w-[22px] fill-red-600 text-red-950" />
                          </span>
                        )}
                      </span>
                    );
                  })}
                </div>
              )}
              {!creativeMode && hud.defense > 0 && (
                <div className="flex items-center gap-[1px]" title={`Armadura: ${hud.defense}`}>
                  {Array.from({ length: 10 }).map((_, idx) => {
                    const fracao = Math.max(0, Math.min(1, (hud.defense - idx * 2) / 2));
                    return (
                      <span key={idx} className="relative inline-block h-4 w-4">
                        <Shield className="absolute inset-0 h-full w-full fill-slate-800 text-slate-600" />
                        {fracao > 0 && (
                          <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${fracao * 100}%` }}>
                            <Shield className="h-4 w-4 fill-slate-200 text-slate-400" />
                          </span>
                        )}
                      </span>
                    );
                  })}
                </div>
              )}
            </div>
            <div className="pointer-events-auto flex items-start gap-1.5" data-hud-centro-vc324="1">
              <button aria-label="Chat" title="Chat" data-hud-centro="chat"
                onClick={() => { setChatOpen(true); if (engineRef.current) { engineRef.current.setChatFocused(true); engineRef.current.exitPointerLock(); } setTimeout(() => chatInputRef.current?.focus(), 20); }}
                className="bc-botao-pedra flex h-11 w-11 items-center justify-center active:scale-95">
                <MessageSquare className="h-6 w-6 text-white" />
              </button>
              <button aria-label="Pausa / Menu" title="Pausa / Menu" data-hud-centro="pausa"
                onClick={handleToggleMenu}
                className="bc-botao-pedra flex h-11 w-11 items-center justify-center active:scale-95">
                <span className="flex gap-1.5"><span className="h-6 w-2 bg-white shadow-[1px_1px_0_rgba(0,0,0,0.8)]" /><span className="h-6 w-2 bg-white shadow-[1px_1px_0_rgba(0,0,0,0.8)]" /></span>
              </button>
              <button aria-label="Personagem" title="Personagem / Armadura" data-hud-centro="personagem"
                onClick={() => openMenuTab('blocos')}
                className="bc-botao-pedra flex h-11 w-11 items-center justify-center active:scale-95">
                <User className="h-6 w-6 text-white" />
              </button>
            </div>
            <div className="flex min-w-[180px] flex-col items-end gap-0.5">
              {!creativeMode && (
                <div className="flex items-center gap-[1px]" title={`Energia/Fome: ${hud.hunger}/${hud.maxHunger}`} data-hud-fome="1">
                  {Array.from({ length: 10 }).map((_, idx) => {
                    const fracao = Math.max(0, Math.min(1, (hud.hunger - idx * 2) / 2));
                    const treme = hud.saturation <= 0 && hud.hunger < hud.maxHunger;
                    return (
                      <span key={idx} className={`relative inline-block h-[22px] w-[22px] ${treme ? 'fome-treme' : ''}`}
                        style={treme ? { animationDelay: `${idx * 0.05}s` } : undefined}>
                        <Drumstick className="absolute inset-0 h-full w-full fill-slate-900 text-black drop-shadow-[0_1px_1px_rgba(0,0,0,0.9)]" />
                        {fracao > 0 && (
                          <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${fracao * 100}%` }}>
                            <Drumstick className="h-[22px] w-[22px] fill-amber-700 text-amber-950" />
                          </span>
                        )}
                      </span>
                    );
                  })}
                </div>
              )}
              {(hud.underwater || hud.oxygen < hud.maxOxygen) && !creativeMode && (
                <div className="flex items-center gap-px" title="Oxigenio">
                  {Array.from({ length: 10 }).map((_, idx) => (
                    <Droplets key={idx} className={`h-3 w-3 ${idx < bubblesCount ? 'fill-cyan-400 text-cyan-300' : 'text-slate-700'}`} />
                  ))}
                </div>
              )}
            </div>
          </div>
          <div className="flex items-start justify-between gap-2">
          {/* Top-Left: Biome, Clock/Phase, Coordinates, Seed/Mode */}
          <div className="bc-bioma pointer-events-auto flex max-w-[31vw] flex-col gap-0.5 lg:max-w-none rounded-md border border-white/15 bg-slate-950/88 px-2 py-1 shadow-lg sm:px-2 sm:py-1">
            <div className="flex flex-wrap items-center gap-1 text-[10px] font-medium text-slate-200 sm:text-[11px]">
              <span className="font-display font-bold text-white">{activeWorldName}</span>
              <span className="text-slate-500">·</span>
              <span className="font-semibold" style={{ color: hud.biome.accent }}>
                {hud.biome.name}
              </span>
              <span className="text-slate-500">·</span>
              <span className="font-mono-hud text-amber-200">
                {timeLabel} ({hud.timePhase})
              </span>
              {configMundoAtual.dias !== false && <span data-dia-mundo="1" className="font-bold text-sky-200">📅 Dia {hud.diaMundo}</span>}
            </div>
            <div className="mt-0.5 hidden items-center gap-1 text-[9px] font-semibold text-orange-200 lg:flex lg:text-[10px]">
              <span>
                {hud.weather === 'tempestade' ? '⛈️' : hud.weather === 'chuva' ? '🌧️' : '☀️'}{' '}
                {hud.climaTemp}° · {hud.biome.climaRotulo}
              </span>
            </div>
            <div className="mt-0.5 hidden items-center gap-1 text-[9px] font-bold text-amber-300 lg:flex lg:text-[10px]">
              <span>🏆 {hud.questLabel}</span>
            </div>
            {hud.placeName && (
              <div className="mt-0.5 flex items-center gap-1 text-[9px] font-bold text-sky-200 sm:text-[10px]">
                <span>📍 {hud.placeName}</span>
              </div>
            )}
            <div className="hidden flex-wrap items-center gap-x-2 gap-y-0 text-[9px] text-slate-400 lg:flex lg:text-[10px]">
{configMundoAtual.coordenadas !== false && <span data-coordenadas="1" className="font-mono-hud text-slate-200">
                X {hud.x} · Y {hud.y} · Z {hud.z}
              </span>}
              <button
                onClick={() => openMenuTab('mapa')}
                className="flex items-center gap-1 font-mono-hud text-amber-300 hover:text-amber-200"
              >
                <Trophy className="h-3 w-3" />
                <span>{hud.collectedTrophies.length}/5</span>
              </button>
              {hud.worldMode === 'online' && (
                <span className={hud.connected ? 'text-emerald-400' : 'text-amber-400'}>
                  {hud.connected ? `${hud.playerCount} online` : 'Reconectando'}
                </span>
              )}
              {hud.gamepadConnected && (
                <span title={hud.gamepadName || 'Controle Bluetooth'} className="text-sky-300">
                  <Gamepad2 className="h-3 w-3" />
                </span>
              )}
              {hud.boostActive && <span className="font-semibold text-fuchsia-300">Turbo</span>}
            </div>

            {spawnNaCama && (
              <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10px] font-bold text-sky-200">
                <BedDouble className="h-3 w-3 text-sky-300" />
                <span>🛏️ Spawn marcado: {spawnNaCama.nomeCasa}</span>
                <button
                  onClick={handleDesmarcarSpawn}
                  className="rounded border border-sky-400/50 bg-sky-950/80 px-1.5 py-0.5 text-[9px] font-bold text-sky-200 hover:bg-sky-900"
                >
                  Tirar
                </button>
              </div>
            )}

            {hud.nearbySpeakers.length > 0 && (
              <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10px] text-emerald-300">
                <Mic className="h-3 w-3" />
                <span>{hud.nearbySpeakers.map((s) => `${s.name} (${s.distance}m)`).join(', ')}</span>
              </div>
            )}
          </div>

          {/* Top-Right: Action Controls & Radar Minimap */}
          {/* pointer-events-none: o vazio ao lado dos botoes/minimapa
              NAO rouba o toque de arrastar a visao no celular; so os
              botoes e o minimapa em si recebem toque. */}
          <div className="pointer-events-none flex flex-row items-start justify-end gap-1.5 [&_button]:pointer-events-auto">
            {/* HUD novo 19/12 (print do Gilberto): Loja/Missões/Amigos/
                Config. + minimapa quadrado no topo direito. */}
            <div className="flex items-start justify-end gap-1.5">
              {/* vc326 HUD limpo: Loja/Missoes/Amigos/Config sairam da tela, ficam nas Configuracoes (pausa/tres pontinhos). */}
              <div data-minimapa-wrap="1" className="bc-minimapa-wrap pointer-events-auto"><div data-minimapa="1" className="bc-minimapa">
                <Minimap playerX={hud.x} playerZ={hud.z} playerYaw={hud.yaw} players={hud.players}
                  vehicles={hud.vehicles} localPlayerId={localPlayerId} collectedTrophies={hud.collectedTrophies}
                  tamanho={showTouchHud ? 100 : 128} marca={marcaLocal} onClick={() => setMapaAberto(true)} />
                {configMundoAtual.coordenadas !== false && <div data-coordenadas="1" className="bc-coords mt-0.5 rounded-md bg-slate-950/85 px-1 py-0.5 text-center font-mono-hud text-[11px] font-bold text-white">X: {hud.x} Y: {hud.y} Z: {hud.z}</div>}
              </div></div>
            </div>
            {/* Botoes LA EM CIMA em fileiras (correcao dele 19/12
                21:23: "eu quero la em cima, em fileira em cima e em
                baixo"): grade order-first na mesma linha do topo, a
                esquerda do Loja/Missoes/Amigos/Config. - vc326: so voz, camera (trocar visao) e martelinho ficam;
                menu/dono/som/tela cheia foram pras Configuracoes. */}
            <div data-hud-util="1" className="bc-hud-util order-first grid shrink-0 grid-cols-3 gap-1.5">
                <button
                  onClick={handleToggleVoice}
                  title="Chat de Voz por Aproximação"
                  aria-label="Chat de voz"
                  data-hud-util-botao="voz"
                  className={`flex h-8 w-8 items-center justify-center rounded-lg border text-[11px] font-semibold shrink-0 ${
                    hud.voiceActive
                      ? hud.voiceSpeaking
                        ? 'border-emerald-400 bg-emerald-500/35 text-emerald-100'
                        : 'border-emerald-400/60 bg-emerald-600/20 text-emerald-200'
                      : 'border-white/15 bg-slate-950/88 text-slate-200 hover:bg-slate-900'
                  }`}
                >
                  {hud.voiceActive ? (
                    <Mic className="h-4 w-4 text-emerald-400" />
                  ) : (
                    <MicOff className="h-4 w-4 text-slate-400" />
                  )}
                </button>
                <button
                  onClick={() => engineRef.current?.toggleCameraMode()}
                  title={`Câmera: ${CAMERA_NAMES[hud.cameraMode]} (trocar)`}
                  aria-label={`Câmera: ${CAMERA_NAMES[hud.cameraMode]} (trocar)`}
                  data-hud-util-botao="camera"
                  className="relative flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-slate-950/88 text-slate-200 hover:bg-slate-900 shrink-0"
                >
                  <Camera className="h-4 w-4 text-sky-400" />
                  <span className="absolute bottom-0 right-0.5 font-mono-hud text-[8px] font-bold leading-none text-sky-200">{CAMERA_SHORT[hud.cameraMode]}</span>
                </button>
                <button
                  onClick={() => openMenuTab('crafting')}
                  title="Criação — craftar só na Mesa de Construção"
                  aria-label="Criação"
                  data-hud-util-botao="picareta"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-slate-950/88 text-[10px] font-semibold text-white hover:bg-slate-900 shrink-0"
                >
                  <Hammer className="h-4 w-4 text-amber-400" />
                </button>
            </div>
          </div>
          </div>
        </div>
      )}

      {/* Mapa grande (tocar no minimapa abre; tocar fora ou Fechar volta) */}
      {entered && mapaAberto && (
        <div
          className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center bg-slate-950/70 p-3"
          onClick={() => { setMapaAberto(false); retomarJogoComGesto(); }}
          data-mapa-grande="1"
        >
          <div className="flex flex-col items-center gap-2" onClick={(e) => e.stopPropagation()}>
            <div className="text-sm font-extrabold text-white">🗺️ Mapa — você, amigos, vila e norte</div>
            <Minimap
              playerX={hud.x}
              playerZ={hud.z}
              playerYaw={hud.yaw}
              players={hud.players}
              vehicles={hud.vehicles}
              localPlayerId={localPlayerId}
              collectedTrophies={hud.collectedTrophies}
              tamanho={340}
              alcance={260}
              marca={marcaLocal}
              onClick={() => { setMapaAberto(false); retomarJogoComGesto(); }}
            />
            <div className="flex gap-2">
              <button
                data-marcar-local="1"
                onClick={() => {
                  const marca = { x: hud.x, z: hud.z };
                  setMarcaLocal(marca);
                  try { localStorage.setItem('brasilcraft_marca_local', JSON.stringify(marca)); } catch { /* cheio */ }
                  showToast(`📍 Local marcado em X ${marca.x}, Z ${marca.z} — o pin fica no minimapa!`);
                }}
                className="rounded-lg border border-rose-300/50 bg-rose-950 px-4 py-2 text-sm font-bold text-white"
              >
                📍 Marcar aqui
              </button>
              {marcaLocal && (
                <button
                  onClick={() => {
                    setMarcaLocal(null);
                    try { localStorage.removeItem('brasilcraft_marca_local'); } catch { /* segue */ }
                  }}
                  className="rounded-lg border border-white/20 bg-slate-900 px-4 py-2 text-sm font-bold text-white"
                >
                  Apagar marca
                </button>
              )}
              <button
                onClick={() => { setMapaAberto(false); retomarJogoComGesto(); }}
                className="rounded-lg border border-white/20 bg-slate-900 px-4 py-2 text-sm font-bold text-white"
              >
                Fechar mapa
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FPS pequeno embaixo na esquerda (pedido do Gilberto):
          o motor escreve direto neste elemento a cada 0,5 s, sem
          re-renderizar o React. */}
      {entered && (
        <div
          id="fps-visivel"
          className="pointer-events-none fixed bottom-1.5 z-30 rounded-full border border-emerald-400/50 bg-slate-950/85 px-2.5 py-0.5 text-[11px] font-extrabold text-white shadow-lg"
          style={{ left: 'max(0.5rem, env(safe-area-inset-left))' }}
        >
          -- FPS
        </div>
      )}

      {/* Bottom-Left: Live Multiplayer Chat */}
      {entered && (
        <div
          className={`bc-chat bc-safe-left pointer-events-auto fixed left-0 z-20 flex w-[190px] max-w-[26vw] flex-col gap-1 ${
            showTouchHud ? 'bottom-[136px]' : 'bottom-9'
          }`}
        >
          {chatMessages.length > 0 && (
          <div className="max-h-14 space-y-0.5 overflow-y-auto rounded-lg border border-white/10 bg-slate-950/70 p-1 text-[9px] leading-tight">
            {chatMessages.slice(-3).map((m) => (
              <div key={m.id} className="leading-snug">
                {m.system ? (
                  <span className="text-amber-300">{m.text}</span>
                ) : (
                  <>
                    <span className="font-semibold text-emerald-400">{m.senderName}: </span>
                    <span className="text-slate-100">{m.text}</span>
                  </>
                )}
              </div>
            ))}
          </div>
          )}

          {chatOpen ? (
            <form onSubmit={handleSendChat} className="flex items-center gap-1.5">
              <input
                ref={chatInputRef}
                type="text"
                value={chatDraft}
                maxLength={180}
                onChange={(e) => setChatDraft(e.target.value)}
                onBlur={() => {
                  setChatOpen(false);
                  if (engineRef.current) engineRef.current.setChatFocused(false);
                }}
                onKeyDown={(e) => {
                  // Esc fecha o chat de verdade (App + motor juntos):
                  // antes so o motor soltava o foco, o chat continuava
                  // aberto por cima e o mouse nunca recapturava.
                  if (e.key === 'Escape') {
                    e.preventDefault();
                    e.stopPropagation();
                    setChatOpen(false);
                    (e.target as HTMLInputElement).blur();
                    if (engineRef.current) {
                      engineRef.current.setTelaAbertaControle(false, true);
                      engineRef.current.setChatFocused(false, true);
                    }
                  }
                }}
                placeholder="Chat ou comando: /tpa <usuário> · /ajuda"
                className="flex-1 rounded-lg border border-emerald-500/60 bg-slate-950/95 px-2.5 py-1.5 text-xs text-white outline-none"
              />
              <button
                type="submit"
                aria-label="Enviar mensagem"
                className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600 text-white hover:bg-emerald-500"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          ) : showTouchHud ? null : (
            <button
              onClick={() => {
                setChatOpen(true);
                if (engineRef.current) {
                  engineRef.current.setChatFocused(true);
                  engineRef.current.exitPointerLock();
                }
                setTimeout(() => chatInputRef.current?.focus(), 20);
              }}
              className="flex w-fit items-center gap-1.5 rounded-lg border border-white/10 bg-slate-950/82 px-2.5 py-1 text-[11px] text-slate-300 hover:text-white"
            >
              <MessageSquare className="h-3 w-3" />
              <span>Chat (T)</span>
            </button>
          )}
        </div>
      )}

      {/* Mouse/teclado detectado e mouse ainda solto: dica igual Minecraft */}
      {entered && !menuOpen && !chatOpen && !hud.mouseCaptured && !dicaMouseVista &&
        (hud.inputSource === 'mouse' || hud.inputSource === 'teclado') && (
          <div className="pointer-events-none fixed left-1/2 top-[62%] z-20 -translate-x-1/2 rounded-lg border border-white/15 bg-slate-950/80 px-3 py-1.5 text-center text-[11px] font-semibold text-slate-100">
            🖱️ Mexeu o mouse, a visão vira sozinha — esquerdo quebra · direito coloca · WASD anda · Esc abre o menu
          </div>
        )}
      {/* Diagnóstico fotografável: mouse em uso mas captura real não
          pegou - caixinha discreta pra ele mandar print e a próxima
          rodada não ser no escuro. Some quando a captura pega. */}
      {/* HUD clean 19/12: diagnostico do mouse fora da tela. */}
      {entered && hud.inputSource === 'controle' && hud.gamepadConnected && (
        <div className="bc-safe-left pointer-events-none fixed left-0 top-[104px] z-20 max-w-[30vw] rounded-lg border border-sky-400/40 bg-sky-950/80 px-2.5 py-1 text-[11px] font-bold text-sky-200">
          🎮 Controle conectado{hud.gamepadName ? `: ${hud.gamepadName}` : ''}
        </div>
      )}

      {/* Mobile & Emulator Touch HUD */}
      <TouchGamepadHud
        visible={entered && !menuOpen && !chatOpen && !activeChest && !activeBau && !caixaoAbertoId && showTouchHud}
        inVehicle={hud.inVehicle}
        hasNearbyAction={Boolean(hud.nearbyVehicle || hud.nearbyChest || hud.nearbyBauKey || hud.nearbyFurnaceKey || hud.nearbyMesaKey || hud.nearbyVitrolaKey || hud.nearbyNpc)}
        nearbyLabel={
          hud.nearbyVehicle
            ? 'Entrar (E)'
            : hud.nearbyChest || hud.nearbyBauKey
              ? 'Abrir Baú (E)'
              : hud.nearbyFurnaceKey
                ? 'Fornalha (E)'
                : hud.nearbyVitrolaKey
                  ? 'Vitrola (E)'
                  : 'Falar (E)'
        }
        creativeMode={creativeMode}
        isFlying={hud.isFlying}
        underwater={hud.underwater}
        agachado={hud.agachado}
        holdingFood={holdingFood || holdingPotion}
        hasShield={hasShield}
        hudScale={HUD_SIZE_SCALE[touchHudLayout.size]}
        editMode={hudEditMode}
        stickOffset={touchHudLayout.stick}
        actionsOffset={touchHudLayout.actions}
        onOffsetChange={handleHudOffsetChange}
        onMove={(mx, my) => engineRef.current?.setTouchInput(mx, my)}
        onBreakHold={(held) => engineRef.current?.setMiningHeld(held)}
        onVirtualKey={(code, pressed) => engineRef.current?.setVirtualKey(code, pressed)}
        onAction={(action) => engineRef.current?.triggerTouchAction(action)}
        diagToque={hud.diagToque}
      />

      {/* Painel do telhado PEQUENO na lateral esquerda, translúcido
          (pedido do Gilberto: o painel grande no meio tampava o jogo).
          Botão 🙈 esconde tudo e sobra só o 🏠 pra reabrir; com a prévia
          aberta ele esconde pra ver a casa e reabre pra confirmar. */}
      {entered && !hud.inVehicle && (hud.telhado || previaEstrutura) && (
        <div className="pointer-events-none fixed left-1.5 top-[36%] z-30 flex max-w-[94vw] flex-col items-start gap-1">
          {!painelTelhadoAberto ? (
            <button
              onClick={() => setPainelTelhadoAberto(true)}
              aria-label="Mostrar painel do telhado"
              className="pointer-events-auto flex h-11 w-11 touch-manipulation items-center justify-center rounded-full border border-amber-400/60 bg-slate-950/70 text-lg shadow-xl backdrop-blur-sm active:scale-95"
            >
              🏠
            </button>
          ) : (
            <>
              {hud.telhado && (
                <div className="pointer-events-auto flex flex-wrap items-center gap-1 rounded-xl border border-amber-400/50 bg-slate-950/70 p-1 shadow-2xl backdrop-blur-sm">
                  <button
                    onClick={() => setPainelTelhadoAberto(false)}
                    aria-label="Esconder painel do telhado"
                    className="min-h-[38px] touch-manipulation rounded-lg bg-slate-800/90 px-2 text-[11px] font-extrabold text-slate-200 active:scale-95"
                  >
                    🙈
                  </button>
                  <button
                    onClick={() => engineRef.current?.ciclarTelhado('girar')}
                    className="min-h-[38px] touch-manipulation rounded-lg bg-amber-600/90 px-2 text-[11px] font-extrabold text-white active:scale-95"
                  >
                    ↻ Girar{(showTouchHud || isTouchDevice) ? '' : ' (R)'}
                  </button>
                  <button
                    onClick={() => engineRef.current?.ciclarTelhado('inclinacao')}
                    className="min-h-[38px] touch-manipulation rounded-lg bg-sky-700/90 px-2 text-[11px] font-extrabold text-white active:scale-95"
                  >
                    📐 {hud.telhado.inclinacaoNome}{(showTouchHud || isTouchDevice) ? '' : ' (Y)'}
                  </button>
                  {hud.telhado.modo === 'montador' ? (
                    <>
                      <button
                        onClick={() => engineRef.current?.ciclarTelhado('estilo')}
                        className="min-h-[38px] touch-manipulation rounded-lg bg-emerald-700/90 px-2 text-[11px] font-extrabold text-white active:scale-95"
                      >
                        🏠 {hud.telhado.estiloNome.replace('Camadas Hytale', 'Camadas').replace('Quatro águas', '4 águas').replace('Duas águas', '2 águas')}{(showTouchHud || isTouchDevice) ? '' : ' (U)'}
                      </button>
                      <button
                        onClick={() => engineRef.current?.ciclarTelhado('material')}
                        className="min-h-[38px] touch-manipulation rounded-lg bg-rose-700/90 px-2 text-[11px] font-extrabold text-white active:scale-95"
                      >
                        🎨 {hud.telhado.materialNome}
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => engineRef.current?.ciclarTelhado('peca')}
                      className="min-h-[38px] touch-manipulation rounded-lg bg-emerald-700/90 px-2 text-[11px] font-extrabold text-white active:scale-95"
                    >
                      🧩 {hud.telhado.pecaNome}{(showTouchHud || isTouchDevice) ? '' : ' (U)'}
                    </button>
                  )}
                </div>
              )}
              {previaEstrutura && (
                <div className="pointer-events-auto flex max-w-[92vw] flex-wrap items-center gap-1 rounded-xl border border-amber-300/60 bg-slate-950/70 p-1 shadow-2xl backdrop-blur-sm">
                  {!hud.telhado && (
                    <button
                      onClick={() => setPainelTelhadoAberto(false)}
                      aria-label="Esconder painel da planta"
                      className="min-h-[40px] touch-manipulation rounded-lg bg-slate-800/90 px-2 text-[11px] font-extrabold text-slate-200 active:scale-95"
                    >
                      🙈
                    </button>
                  )}
                  <span className="px-1 text-[11px] font-extrabold text-amber-200">
                    {previaEstrutura.info.estruturaId === 'telhado-inteligente'
                      ? '🏠 Custa:'
                      : `${previaEstrutura.info.emoji} ${previaEstrutura.info.nome} ·`}
                    {hud.plantaGuia && previaEstrutura.estrutura ? (
                      <>
                        {` ${hud.plantaGuia.feitos}/${hud.plantaGuia.total} blocos`}
                        {hud.plantaGuia.errados > 0 && (
                          <span className="text-red-300">{` · ${hud.plantaGuia.errados} errado(s) em vermelho`}</span>
                        )}
                        {hud.plantaGuia.materiaisRestantes.length > 0 && (
                          <>
                            {' · falta: '}
                            {hud.plantaGuia.materiaisRestantes.slice(0, 4).map((m, i) => (
                              <span
                                key={m.itemId}
                                className={
                                  !creativeMode && (inventory[m.itemId] || 0) < m.quantidade
                                    ? 'text-red-300'
                                    : 'text-emerald-300'
                                }
                              >
                                {i > 0 ? ', ' : ''}
                                {m.quantidade}x {getItemInfo(m.itemId)?.name || 'item'}
                                {!creativeMode && ` (tem ${inventory[m.itemId] || 0})`}
                              </span>
                            ))}
                            {hud.plantaGuia.materiaisRestantes.length > 4 &&
                              ` +${hud.plantaGuia.materiaisRestantes.length - 4} tipos`}
                          </>
                        )}
                      </>
                    ) : (
                      (previaEstrutura.info.materiais?.length ?? 0) > 0 && (
                        <>
                          {' · '}
                          {previaEstrutura.info.materiais!.slice(0, 4).map((m, i) => (
                            <span
                              key={m.itemId}
                              className={
                                !creativeMode && (inventory[m.itemId] || 0) < m.quantidade
                                  ? 'text-red-300'
                                  : 'text-emerald-300'
                              }
                            >
                              {i > 0 ? ', ' : ''}
                              {m.quantidade}x {getItemInfo(m.itemId)?.name || 'item'}
                              {!creativeMode && ` (tem ${inventory[m.itemId] || 0})`}
                            </span>
                          ))}
                        </>
                      )
                    )}
                  </span>
                  {(!previaEstrutura.estrutura || !hud.plantaGuia?.fixada) && (
                    <button
                      onClick={handleConfirmarPrevia}
                      className="min-h-[40px] touch-manipulation rounded-lg bg-emerald-600/95 px-2.5 text-[11px] font-extrabold text-white active:scale-95"
                    >
                      {previaEstrutura.estrutura
                        ? `📌 Fixar planta${(showTouchHud || isTouchDevice) ? '' : ' (Enter)'}`
                        : `✅ Construir${(showTouchHud || isTouchDevice) ? '' : ' (Enter)'}`}
                    </button>
                  )}
                  <button
                    onClick={handleCancelarPrevia}
                    className="min-h-[40px] touch-manipulation rounded-lg bg-red-700/95 px-2.5 text-[11px] font-extrabold text-white active:scale-95"
                  >
                    {hud.plantaGuia?.fixada ? '✖ Encerrar planta' : `❌${(showTouchHud || isTouchDevice) ? '' : ' (Esc)'}`}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Bottom-Center: Nearby Prompts + Hearts/Hunger/Oxygen + Left-Hand Offhand & Hotbar */}
      {entered && (
        <div className="bc-safe-bottom pointer-events-none fixed bottom-0 left-1/2 z-30 flex w-full max-w-[98vw] -translate-x-1/2 flex-col items-center gap-1 sm:w-auto">
          {npcDialog && (
            <div className="pointer-events-auto flex max-w-md items-start gap-2.5 rounded-xl border border-emerald-400/50 bg-slate-950/95 px-3.5 py-2.5 shadow-2xl">
              <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-display font-bold text-emerald-300">{npcDialog.name}</span>
                  <span className="text-slate-400">· {npcDialog.role}</span>
                </div>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-100">{npcDialog.line}</p>
              </div>
              <button
                onClick={() => setNpcDialog(null)}
                aria-label="Fechar conversa"
                className="text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Avisos [E] são só dica visual (pointer-events-none): eles
              ficavam no meio da tela pegando o toque, e segurar o dedo
              sobre cama/baú/tocha não chegava no jogo pra quebrar.
              Usar continua no toque rápido no bloco, no E e no botão
              de ação do HUD de toque. */}
          {hud.nearbyVehicle && !hud.inVehicle && (
            <button
              onClick={() => engineRef.current?.triggerTouchAction('vehicle')}
              className="pointer-events-none flex items-center gap-2 rounded-lg border border-amber-400/50 bg-slate-950/92 px-3.5 py-1.5 text-xs font-semibold text-amber-300 shadow-lg hover:bg-slate-900"
            >
              <Anchor className="h-3.5 w-3.5" />
              <span>
                [E] Entrar no {VEHICLE_CATALOG[hud.nearbyVehicle.type].label}
              </span>
            </button>
          )}

          {modoMover !== 'nenhum' && (
            <div className="pointer-events-none flex flex-col items-center gap-1 rounded-lg border border-amber-400/50 bg-slate-950/90 px-2 py-1.5 shadow-xl">
              <div className="flex items-center gap-1 text-[11px] font-bold text-amber-200">
                <Move className="h-4 w-4 text-amber-400" />
                <span>
                  {alvoMover
                    ? `${alvoMover.tipo === 'casa' ? '🏠' : '🛏️'} ${alvoMover.nome} — empurra com as setinhas`
                    : modoMover === 'casa'
                      ? '🏠 Toque numa casa da vila para selecionar ela'
                      : '🛏️ Entre numa casa e toque na cama para selecionar ela'}
                </span>
              </div>
              {alvoMover && (
                <>
                  <div className="grid grid-cols-3 gap-1">
                    <span />
                    <button
                      aria-label="Mover para trás (norte)"
                      onPointerDown={() => iniciarRepetirEmpurrar(0, -1)}
                      onPointerUp={pararRepetirEmpurrar}
                      onPointerLeave={pararRepetirEmpurrar}
                      onPointerCancel={pararRepetirEmpurrar}
                      onContextMenu={(e) => e.preventDefault()}
                      className="flex h-8 w-8 items-center justify-center rounded-md border border-amber-400/60 bg-amber-500/20 text-amber-200 active:bg-amber-500/50"
                    >
                      <ArrowUp className="h-5 w-5" />
                    </button>
                    <span />
                    <button
                      aria-label="Mover para a esquerda (oeste)"
                      onPointerDown={() => iniciarRepetirEmpurrar(-1, 0)}
                      onPointerUp={pararRepetirEmpurrar}
                      onPointerLeave={pararRepetirEmpurrar}
                      onPointerCancel={pararRepetirEmpurrar}
                      onContextMenu={(e) => e.preventDefault()}
                      className="flex h-8 w-8 items-center justify-center rounded-md border border-amber-400/60 bg-amber-500/20 text-amber-200 active:bg-amber-500/50"
                    >
                      <ArrowLeft className="h-5 w-5" />
                    </button>
                    <button
                      aria-label="Mover para baixo (sul)"
                      onPointerDown={() => iniciarRepetirEmpurrar(0, 1)}
                      onPointerUp={pararRepetirEmpurrar}
                      onPointerLeave={pararRepetirEmpurrar}
                      onPointerCancel={pararRepetirEmpurrar}
                      onContextMenu={(e) => e.preventDefault()}
                      className="flex h-8 w-8 items-center justify-center rounded-md border border-amber-400/60 bg-amber-500/20 text-amber-200 active:bg-amber-500/50"
                    >
                      <ArrowDown className="h-5 w-5" />
                    </button>
                    <button
                      aria-label="Mover para a direita (leste)"
                      onPointerDown={() => iniciarRepetirEmpurrar(1, 0)}
                      onPointerUp={pararRepetirEmpurrar}
                      onPointerLeave={pararRepetirEmpurrar}
                      onPointerCancel={pararRepetirEmpurrar}
                      onContextMenu={(e) => e.preventDefault()}
                      className="flex h-8 w-8 items-center justify-center rounded-md border border-amber-400/60 bg-amber-500/20 text-amber-200 active:bg-amber-500/50"
                    >
                      <ArrowRight className="h-5 w-5" />
                    </button>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={confirmarModoMover}
                      className="flex items-center gap-1 rounded-md border border-emerald-400 bg-emerald-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-500"
                    >
                      <Check className="h-4 w-4" /> Confirmar
                    </button>
                    <button
                      onClick={cancelarModoMover}
                      className="flex items-center gap-1 rounded-md border border-red-400/60 bg-red-600/80 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-red-600"
                    >
                      <X className="h-4 w-4" /> Cancelar
                    </button>
                  </div>
                </>
              )}
              {!alvoMover && (
                <button
                  onClick={sairModoMover}
                  className="flex items-center gap-1 rounded-lg border border-white/15 bg-slate-950 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800"
                >
                  <X className="h-3.5 w-3.5" /> Sair do modo mover
                </button>
              )}
            </div>
          )}

          {!hud.inVehicle && !hud.nearbyVehicle && hud.nearbyChest && (
            <button
              onClick={() => setActiveChest(hud.nearbyChest)}
              className="pointer-events-none flex items-center gap-2 rounded-lg border border-amber-400/60 bg-amber-950/95 px-3.5 py-1.5 text-xs font-bold text-amber-200 shadow-lg hover:bg-amber-900"
            >
              <Gem className="h-3.5 w-3.5 text-amber-400" />
              <span>
                [E] {hud.nearbyChest.looted ? `Baú Saqueado (${hud.nearbyChest.name})` : `Abrir Tesouro: ${hud.nearbyChest.name}`}
              </span>
            </button>
          )}

          {!hud.inVehicle && !hud.nearbyVehicle && !hud.nearbyChest && hud.nearbyBauKey && (
            <button
              onClick={() => engineRef.current?.abrirBau(hud.nearbyBauKey!)}
              className="pointer-events-none flex items-center gap-2 rounded-lg border border-amber-400/60 bg-amber-950/95 px-3.5 py-1.5 text-xs font-bold text-amber-200 shadow-lg hover:bg-amber-900"
            >
              <Gem className="h-3.5 w-3.5 text-amber-400" />
              <span>[E] Abrir Baú — guardar / tirar itens</span>
            </button>
          )}

          {!hud.inVehicle && !hud.nearbyVehicle && !hud.nearbyChest && !hud.nearbyBauKey && hud.nearbyFurnaceKey && (
            <button
              onClick={() => { abrirFornalha(hud.nearbyFurnaceKey!); openMenuTab('fornalha'); }}
              className="pointer-events-none flex items-center gap-2 rounded-lg border border-orange-400/60 bg-slate-950/92 px-3.5 py-1.5 text-xs font-bold text-orange-300 shadow-lg hover:bg-slate-900"
            >
              <Flame className="h-3.5 w-3.5 text-orange-400" />
              <span>[E / Dir.] Abrir Fornalha de Pedra</span>
            </button>
          )}

          {!hud.inVehicle && !hud.nearbyVehicle && !hud.nearbyChest && !hud.nearbyBauKey && !hud.nearbyFurnaceKey && hud.nearbyMesaKey && (
            <button
              onClick={() => {
                setMesaAberta(true);
                setMenuDefaultTab('crafting');
                setMenuOpen(true);
                if (engineRef.current) engineRef.current.setMenuOpen(true);
              }}
              className="pointer-events-none flex items-center gap-2 rounded-lg border border-amber-400/60 bg-amber-950/95 px-3.5 py-1.5 text-xs font-bold text-amber-200 shadow-lg hover:bg-amber-900"
            >
              <Hammer className="h-3.5 w-3.5 text-amber-400" />
              <span>[E] Abrir Mesa de Construção — grade 3x3</span>
            </button>
          )}

          {!hud.inVehicle && !hud.nearbyVehicle && !hud.nearbyChest && !hud.nearbyBauKey && !hud.nearbyFurnaceKey && !hud.nearbyMesaKey && hud.nearbyEncantamentoKey && (
            <button
              onClick={() => {
                setMesaEncantamentoAberta(true);
                setMesaAberta(false);
                setMenuDefaultTab('encantamento');
                setMenuOpen(true);
                if (engineRef.current) engineRef.current.setMenuOpen(true);
              }}
              className="pointer-events-none flex items-center gap-2 rounded-lg border border-violet-400/60 bg-violet-950/95 px-3.5 py-1.5 text-xs font-bold text-violet-200 shadow-lg hover:bg-violet-900"
            >
              <span>[E] Abrir Mesa de Encantamento ✨</span>
            </button>
          )}

          {!hud.inVehicle && !hud.nearbyVehicle && !hud.nearbyChest && !hud.nearbyBauKey && !hud.nearbyFurnaceKey && !hud.nearbyMesaKey && !hud.nearbyEncantamentoKey && hud.nearbyVitrolaKey && (
            <button
              onClick={() => engineRef.current?.alternarVitrolaNaChave(hud.nearbyVitrolaKey!)}
              className="pointer-events-none flex items-center gap-2 rounded-lg border border-green-400/60 bg-green-950/95 px-3.5 py-1.5 text-xs font-bold text-green-200 shadow-lg hover:bg-green-900"
            >
              <span>
                {hud.vitrolaTocandoNome
                  ? `[E] 🎵 Tocando: ${hud.vitrolaTocandoNome} — tocar para desligar`
                  : '[E] 🎵 Ligar a Vitrola de Forró (discos do baú encostado)'}
              </span>
            </button>
          )}

          {!hud.inVehicle && !hud.nearbyVehicle && !hud.nearbyChest && !hud.nearbyBauKey && !hud.nearbyFurnaceKey && !hud.nearbyMesaKey && !hud.nearbyEncantamentoKey && hud.nearbyNpc && (
            <button
              onClick={() => engineRef.current?.talkToNearbyNpc()}
              className="pointer-events-none flex items-center gap-2 rounded-lg border border-emerald-400/50 bg-slate-950/92 px-3.5 py-1.5 text-xs font-semibold text-emerald-300 shadow-lg hover:bg-slate-900"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>[E] Falar</span>
            </button>
          )}

          {!hud.inVehicle && (itemNaMaoId === ITEM_IDS.LIVRO_PORTAIS || offhandItem === ITEM_IDS.LIVRO_PORTAIS) && (
            <button
              onPointerDown={(e) => { e.preventDefault(); e.stopPropagation(); setLivroPagina(0); }}
              className="bc-livro pointer-events-auto touch-none select-none flex items-center gap-1.5 rounded-lg border border-amber-400/60 bg-amber-950/95 px-2 py-1 text-[10px] font-extrabold text-amber-200 shadow-lg hover:bg-amber-900"
            >
              <BookOpen className="h-3.5 w-3.5 text-amber-400" />
              <span>📖 Guia dos Portais</span>
            </button>
          )}

          {!hud.inVehicle && (itemNaMaoId === ITEM_IDS.LIVRO_CONSTRUCAO || offhandItem === ITEM_IDS.LIVRO_CONSTRUCAO) && (
            <button
              onPointerDown={(e) => { e.preventDefault(); e.stopPropagation(); openMenuTab('construcao'); }}
              className="bc-livro pointer-events-auto touch-none select-none flex items-center gap-1.5 rounded-lg border border-amber-400/60 bg-amber-950/95 px-2 py-1 text-[10px] font-extrabold text-amber-200 shadow-lg hover:bg-amber-900"
            >
              <BookOpen className="h-3.5 w-3.5 text-amber-400" />
              <span>📕 Livro de Construção</span>
            </button>
          )}

          {!hud.inVehicle && (itemNaMaoId === ITEM_IDS.LIVRO_FARMS || offhandItem === ITEM_IDS.LIVRO_FARMS) && (
            <button
              onPointerDown={(e) => { e.preventDefault(); e.stopPropagation(); openMenuTab('farms'); }}
              className="bc-livro pointer-events-auto touch-none select-none flex items-center gap-1.5 rounded-lg border border-emerald-400/60 bg-emerald-950/95 px-2 py-1 text-[10px] font-extrabold text-emerald-200 shadow-lg hover:bg-emerald-900"
            >
              <BookOpen className="h-3.5 w-3.5 text-emerald-400" />
              <span>📗 Livro de Farms</span>
            </button>
          )}

          {!hud.inVehicle && (holdingFood || holdingPotion) && (
            <button
              onClick={() => engineRef.current?.eatHeldFood()}
              className="pointer-events-none flex items-center gap-1.5 rounded-lg border border-orange-400/50 bg-orange-950/90 px-3 py-1 text-[11px] font-bold text-orange-200 hover:bg-orange-900"
            >
              <Utensils className="h-3 w-3 text-orange-400" />
              <span>
                [Dir. / Q] {holdingPotion ? `Usar ${mainInfo?.kind === 'potion' ? mainInfo.name : offhandInfo?.name}` : `Comer ${mainInfo?.kind === 'food' ? mainInfo.name : offhandInfo?.name}`}
              </span>
            </button>
          )}

          {hud.inVehicle ? (
            <div className="pointer-events-none flex items-center gap-4 rounded-xl border border-white/15 bg-slate-950/92 px-4 py-2 shadow-xl sm:gap-5 sm:px-5 sm:py-2.5">
              <div>
                <div className="text-[10px] font-medium text-slate-400">Barco/Lancha</div>
                <div className="font-display text-xs font-bold text-white sm:text-sm">
                  {VEHICLE_CATALOG[hud.inVehicle.type].label}
                </div>
              </div>
              <div className="h-7 w-px bg-white/10" />
              <div>
                <div className="text-[10px] font-medium text-slate-400">Velocidade</div>
                <div className="font-mono-hud text-sm font-bold text-emerald-400 sm:text-base">
                  {Math.round(Math.abs(hud.inVehicle.speed) * 3.6)} km/h
                </div>
              </div>
              <button
                onClick={() => engineRef.current?.triggerTouchAction('vehicle')}
                className="pointer-events-auto rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-500 whitespace-nowrap shrink-0"
              >
                Sair (E)
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-1">
              {/* Survival Hearts, Armor Defense, Shield Guard, Hunger & Underwater Oxygen */}
              <div className="pointer-events-none flex w-[min(96vw,520px)] flex-nowrap items-center gap-1 px-0.5 lg:w-[580px]">
                {hud.addonOceano && !creativeMode && (
                  <div
                    className="flex items-center gap-px"
                    title={`Sede: ${hud.sede}/${hud.maxSede} — beba água purificada`}
                  >
                    {Array.from({ length: 10 }).map((_, idx) => {
                      const fracao = Math.max(0, Math.min(1, (hud.sede - idx * 2) / 2));
                      return (
                        <span key={idx} className="relative inline-block h-[9px] w-[9px] lg:h-[11px] lg:w-[11px]">
                          <Droplets className="absolute inset-0 h-full w-full text-slate-700" />
                          {fracao > 0 && (
                            <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${fracao * 100}%` }}>
                              <Droplets className={`h-2.5 w-2.5 sm:h-3 sm:w-3 ${hud.sede <= 6 ? 'fill-sky-300 text-sky-200' : 'fill-cyan-400 text-cyan-300'}`} />
                            </span>
                          )}
                        </span>
                      );
                    })}
                  </div>
                )}

                <button
                  onClick={() => openMenuTab('blocos')}
                  title="Abrir Armadura 3D & Modo de Jogo"
                  className="flex items-center gap-0.5 rounded bg-slate-950/70 px-1 py-px text-[9px] font-bold text-sky-300 hover:text-sky-200"
                >
                  <Shield className="h-3 w-3 text-sky-400" />
                  <span className="font-mono-hud">+{hud.defense}</span>
                </button>

                {hud.shieldBlocking && (
                  <span className="text-[10px] font-extrabold text-cyan-300">Defendendo</span>
                )}
                {creativeMode && (
                  <button
                    onClick={() => engineRef.current?.toggleFly()}
                    className="flex items-center gap-0.5 rounded bg-slate-950/70 px-1 py-px text-[9px] font-bold text-sky-300"
                  >
                    <Feather className="h-3 w-3" />
                    <span>{hud.isFlying ? 'Voando' : 'Criativo'}</span>
                  </button>
                )}
              </div>

              {/* Barra de XP igual Minecraft: nivel verde no centro
                  acima da barra fina segmentada, colada na hotbar */}
              {!creativeMode && (
                <div className="pointer-events-none relative w-[min(96vw,520px)] lg:w-[580px]" title={`Nível ${xpJogador.nivel} · XP ${xpJogador.xp}/${xpProximoNivel(xpJogador.nivel)}`}>
                  <span className="absolute -top-4 left-1/2 -translate-x-1/2 text-[13px] font-extrabold text-lime-400"
                    style={{ textShadow: '1px 1px 0 rgba(0,0,0,0.95), -1px 1px 0 rgba(0,0,0,0.95), 1px -1px 0 rgba(0,0,0,0.95), -1px -1px 0 rgba(0,0,0,0.95)' }}>
                    {xpJogador.nivel}
                  </span>
                  <div className="bc-xp-barra h-[7px] overflow-hidden border border-black/80 bg-[#223d10]/90">
                    <div className="h-full bg-lime-500 transition-[width] duration-300"
                      style={{ width: `${Math.min(100, (xpJogador.xp / xpProximoNivel(xpJogador.nivel)) * 100)}%` }} />
                  </div>
                </div>
              )}

              {/* Nome do item na mão (aparece ao pegar/trocar, igual ao Minecraft) */}
              <div className="pointer-events-none flex h-5 items-end justify-center">
                {nomeItemNaMao && (
                  <span
                    key={nomeItemNaMao.chave}
                    className="rounded-md bg-slate-950/75 px-2.5 py-0.5 font-display text-xs font-bold text-white shadow-lg sm:text-sm"
                    style={{ textShadow: '1px 1px 0 rgba(0,0,0,0.8)' }}
                  >
                    {nomeItemNaMao.nome}
                  </span>
                )}
              </div>

              {/* Left-Hand Offhand & 9 Hotbar Slots — tamanho médio único (32 px) */}
              <div data-hotbar-nova="1" className="bc-hotbar-mc pointer-events-auto flex max-w-[98vw] items-center gap-0 border-2 border-black/80 bg-slate-800/70 p-[3px]">
                <button
                  onClick={handleSwapOffhand}
                  title={`Mão Esquerda (F): ${offhandInfo?.name || 'Vazia'}`}
                  className="bc-slot-mc relative mr-1.5 flex h-8 w-8 items-center justify-center lg:h-9 lg:w-9"
                >
                  {offhandItem ? (
                    <ItemIcon itemId={offhandItem} sizeClass="h-6 w-6" />
                  ) : (
                    <Shield className="h-4 w-4 text-sky-400/60" />
                  )}
                  <span className="font-mono-hud absolute left-1 top-0.5 text-[9px] font-bold text-sky-300">
                    F
                  </span>
                  {offhandCount !== '' && (
                    <span className="font-mono-hud absolute bottom-0.5 right-1 text-[9px] font-bold text-sky-200">
                      {offhandCount}
                    </span>
                  )}
                </button>

                <button
                  onClick={handleSwapOffhand}
                  title="Trocar mão direita/esquerda (F)"
                  className="hidden h-8 w-4 items-center justify-center text-slate-400 hover:text-white sm:flex"
                >
                  <ArrowLeftRight className="h-3 w-3" />
                </button>

                {hotbar.slice(0, 8).map((bid, idx) => {
                  const info = getItemInfo(bid);
                  const active = idx === activeSlot;
                  const count = bid === 0 ? '' : Math.min(PILHA_MAXIMA, creativeMode ? PILHA_MAXIMA : inventory[bid] || 0);
                  return (
                    <button
                      key={idx}
                      onClick={() => setActiveSlot(idx)}
                      title={info ? `${info.name} (${count})` : `Slot ${idx + 1} (Vazio)`}
                      className={`bc-slot-mc relative flex h-[52px] w-[52px] items-center justify-center sm:h-[60px] sm:w-[60px] ${
                        active ? 'bc-slot-mc-ativo' : ''
                      }`}
                    >
                      {bid > 0 && <ItemIcon itemId={bid} sizeClass="h-9 w-9" />}
                      {count !== '' && (
                        <span className="font-mono-hud absolute bottom-0 right-0.5 text-[11px] font-extrabold text-white" style={{ textShadow: '1px 1px 0 rgba(0,0,0,0.95)' }}>
                          {count}
                        </span>
                      )}
                      {bid > 0 && durabilidadeMaxima(bid) > 0 && (durabilidade[bid] ?? durabilidadeMaxima(bid)) < durabilidadeMaxima(bid) && (
                        <span className="absolute bottom-0 left-0.5 right-0.5 h-[3px] overflow-hidden rounded bg-black/70">
                          <span
                            className="block h-full"
                            style={{
                              width: `${Math.max(4, ((durabilidade[bid] ?? durabilidadeMaxima(bid)) / durabilidadeMaxima(bid)) * 100)}%`,
                              background: (durabilidade[bid] ?? 0) / durabilidadeMaxima(bid) > 0.35 ? '#4ade80' : '#ef4444',
                            }}
                          />
                        </span>
                      )}
                    </button>
                  );
                })}
                <button onClick={() => openMenuTab('blocos')} aria-label="Abrir inventário" title="Inventário (slot 9 e mochila)"
                  className="bc-slot-mc flex h-[52px] w-[52px] items-center justify-center text-2xl font-extrabold tracking-widest text-white active:scale-95 sm:h-[60px] sm:w-[60px]">
                  ...
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Victory Modal when all 5 Biome Trophies are collected */}
      {wonGame && !victoryDismissed && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4">
          <div className="w-full max-w-md rounded-2xl border border-amber-400/50 bg-slate-900 p-5 text-center shadow-2xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-500/20 text-amber-400">
              <Trophy className="h-8 w-8" />
            </div>
            <h2 className="font-display mt-3 text-xl font-extrabold text-white">
              Você Venceu o BrasilCraft!
            </h2>
            <p className="mt-1.5 text-xs text-slate-300 sm:text-sm">
              Parabéns, <span className="font-semibold text-emerald-400">{playerName}</span>! Você conquistou todos os 5 Troféus dos Biomas Brasileiros.
            </p>
            <div className="mt-5 flex items-center justify-center gap-3">
              <button
                onClick={() => setVictoryDismissed(true)}
                className="rounded-lg border border-white/15 bg-slate-800 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-700"
              >
                Continuar Explorando
              </button>
              <button
                onClick={() => {
                  engineRef.current?.resetTrophies();
                  setVictoryDismissed(false);
                }}
                className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
              >
                Jogar Novamente
              </button>
            </div>
          </div>
        </div>
      )}

      {(() => {
        const agora = new Date(viradaAgora);
        const alvo = viradaAlvoRef.current
          ?? new Date(agora.getFullYear() + 1, 0, 1, 0, 0, 0).getTime();
        const faltaMs = alvo - viradaAgora;
        const anoNovo = viradaAlvoRef.current ? agora.getFullYear() + 1 : new Date(alvo).getFullYear();
        if (faltaMs > 60000 || faltaMs < -60000) return null;
        const contando = faltaMs > 0;
        const segundos = Math.ceil(faltaMs / 1000);
        const fogos = Array.from({ length: 90 }, (_, i) => ({
          left: (i * 37) % 100, top: (i * 53) % 55,
          delay: (i % 18) * 0.35, cor: ['#facc15', '#38bdf8', '#f472b6', '#4ade80', '#ffffff'][i % 5],
          tam: 6 + (i % 4) * 4,
        }));
        return (
          <div className="pointer-events-none fixed inset-0 z-[90] flex items-start justify-center overflow-hidden">
            {!contando && fogos.map((f, i) => (
              <span key={i} className="bc-fogo-virada absolute rounded-full"
                style={{ left: `${f.left}%`, top: `${f.top}%`, width: f.tam, height: f.tam,
                  background: f.cor, boxShadow: `0 0 ${f.tam * 2}px ${f.cor}`,
                  animationDelay: `${f.delay}s` }} />
            ))}
            <div className="mt-[12vh] rounded-2xl border border-amber-300/70 bg-slate-950/80 px-6 py-4 text-center shadow-2xl">
              <div className="text-sm font-bold text-amber-200">
                {contando ? `🎆 Contagem pra virada de ${anoNovo} 🎆` : `🎆 FELIZ ANO NOVO ${anoNovo}! 🎆`}
              </div>
              <div className="font-display text-6xl font-extrabold text-white" style={{ textShadow: '0 0 24px #f59e0b' }}>
                {contando ? segundos : anoNovo}
              </div>
              {!contando && <div className="text-xs font-bold text-amber-100">Feliz Ano Novo, Brasilcraft! 🎁</div>}
            </div>
          </div>
        );
      })()}

      {/* Lobby novo igual a imagem do Gilberto (logo, plaquinha,
          botoes grandes, moedas, SKIN com personagem em cima) */}
      {!entered && lobbyView === 'home' && (
        <LobbyNovo
          playerName={playerName}
          dono={euSouDono}
          moedas={moedasLobby}
          skin={skin}
          armor={armor}
          atualizacaoDisponivel={false}
          marcaAtualizacao={estadoAtualizacao.tipo === 'nova' ? estadoAtualizacao.info.marca : undefined}
          onAtualizarApk={() => atualizarAgora()}
          semRede={semRede}
          onJogarOffline={() => { setPlayMode('offline'); setLobbyView('worlds'); }}
          onJogarOnline={() => {
            if (semRede) {
              setPlayMode('offline');
              showToast('📴 Sem internet agora. Joga no Offline, no teu mundo salvo!');
              setLobbyView('worlds');
              return;
            }
            setPlayMode('online');
            setLobbyView('worlds');
          }}
          onConfiguracao={() => setLobbyView('settings')}
          onSair={sairDoJogo}
          onSkin={() => setLobbyView('skin')}
          onNick={() => setNickAberto(true)}
          onLoja={() => setLojaAberta(true)}
          onRecarga={() => setRecargaAberta(true)}
          onAdicionar={() => setAmizadeAberta(true)}
          onBedWars={() => enterServidor('bedwars')}
          onOneBlock={() => enterServidor('oneblock')}
        />
      )}

      {/* Painel NICK — abre pelo botão NICK da tela inicial (o nick saiu da tela de Skin) */}
      {!entered && lobbyView === 'home' && nickAberto && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/70 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-white/15 bg-slate-900/95 p-4 shadow-2xl">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-extrabold text-white">
                <User className="h-5 w-5 text-sky-400" /> Seu Nick
              </h2>
              <button
                onClick={() => setNickAberto(false)}
                aria-label="Fechar nick"
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/15 bg-slate-950 text-slate-200 hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {lockedNick ? (
              <div className="space-y-2">
                <div className="flex items-center gap-2 rounded-lg border border-amber-400/40 bg-slate-950 px-3 py-1.5 text-sm">
                  <Lock className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                  <span className="truncate font-bold text-white">{lockedNick.nick}</span>
                  {euSouDono && (
                    <span className="rounded bg-amber-400/20 px-1.5 py-0.5 text-[10px] font-extrabold text-amber-300">DONO</span>
                  )}
                  <span className="ml-auto text-[11px] text-slate-400">
                    {lockedNick.temSenha ? '🔑 com senha' : 'travado'}
                  </span>
                </div>
                {!lockedNick.temSenha && (
                  <div className="space-y-2 rounded-lg border border-sky-400/40 bg-sky-500/10 p-2">
                    <p className="text-[11px] leading-snug text-sky-100">
                      🔑 Teu nick ainda não tem senha. Cria uma agora: é ela que
                      protege tua conta e deixa entrar em outro aparelho.
                    </p>
                    <input
                      type="password"
                      value={nickSenha}
                      onChange={(e) => { setNickSenha(e.target.value); setNickError(''); }}
                      className="w-full rounded-lg border border-white/15 bg-slate-950 px-3 py-1.5 text-sm text-white outline-none focus:border-sky-400"
                      placeholder="Criar senha (mínimo 4)"
                    />
                    <input
                      type="password"
                      value={nickSenha2}
                      onChange={(e) => { setNickSenha2(e.target.value); setNickError(''); }}
                      className="w-full rounded-lg border border-white/15 bg-slate-950 px-3 py-1.5 text-sm text-white outline-none focus:border-sky-400"
                      placeholder="Confirmar senha"
                    />
                    {lockedNick.nick.trim().toLowerCase() === 'iibertox' && (
                      <input
                        type="password"
                        value={nickOwnerKey}
                        onChange={(e) => setNickOwnerKey(e.target.value)}
                        className="w-full rounded-lg border border-amber-400/40 bg-slate-950 px-3 py-1.5 text-sm text-white outline-none focus:border-amber-300"
                        placeholder="Chave do dono"
                      />
                    )}
                    <button
                      type="button"
                      disabled={nickBusy || nickSenha.length < 4}
                      onClick={handleCriarSenhaNick}
                      className="w-full rounded-lg bg-sky-600 px-3 py-2 text-xs font-extrabold text-white disabled:opacity-50"
                    >
                      {nickBusy ? 'Criando...' : '🔑 Criar senha do nick'}
                    </button>
                    {nickError && <p className="text-xs text-amber-300">{nickError}</p>}
                  </div>
                )}
                {lockedNick.pendenteSync && (
                  <>
                    <p className="text-[11px] leading-snug text-amber-200">
                      🔒 Travado neste aparelho. O servidor está fora do ar, então ainda falta
                      sincronizar — quando ele voltar, o nick registra lá também. Poder de
                      dono só vale depois que o servidor confirmar.
                    </p>
                    {lockedNick.syncErro && (
                      <p className="text-[11px] leading-snug text-rose-300">
                        ⚠️ O servidor respondeu: “{lockedNick.syncErro}” Seu nick continua
                        travado neste aparelho.
                      </p>
                    )}
                    <div className="space-y-2">
                      <input
                        type="password"
                        value={nickSenha}
                        onChange={(e) => setNickSenha(e.target.value)}
                        className="w-full rounded-lg border border-white/15 bg-slate-950 px-3 py-1.5 text-sm text-white outline-none focus:border-sky-400"
                        placeholder="Senha do nick (pra sincronizar)"
                      />
                      {lockedNick.nick.trim().toLowerCase() === 'iibertox' && (
                        <input
                          type="password"
                          value={nickOwnerKey}
                          onChange={(e) => setNickOwnerKey(e.target.value)}
                          className="w-full rounded-lg border border-amber-400/40 bg-slate-950 px-3 py-1.5 text-sm text-white outline-none focus:border-amber-300"
                          placeholder="Chave do dono (pra sincronizar)"
                        />
                      )}
                      <button
                        type="button"
                        disabled={nickBusy || nickSenha.length < 4 || (lockedNick.nick.trim().toLowerCase() === 'iibertox' && !nickOwnerKey.trim())}
                        onClick={async () => {
                          setNickBusy(true);
                          const ok = await sincronizarNickPendente(nickOwnerKey.trim(), nickSenha);
                          if (!ok) {
                            setNickError('Ainda sem conexão (ou senha errada). Seu nick segue travado neste aparelho.');
                          } else {
                            setNickError('');
                            setNickOwnerKey('');
                            setNickSenha('');
                          }
                          setNickBusy(false);
                        }}
                        className="w-full rounded-lg bg-amber-500 px-3 py-2 text-xs font-extrabold text-slate-950 disabled:opacity-50"
                      >
                        {nickBusy ? 'Sincronizando...' : 'Sincronizar com o servidor'}
                      </button>
                    </div>
                    {nickError && <p className="text-xs text-amber-300">{nickError}</p>}
                  </>
                )}
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    maxLength={16}
                    value={nickDraft}
                    onChange={(e) => {
                      setNickDraft(e.target.value);
                      setNickError('');
                    }}
                    className="min-w-0 flex-1 rounded-lg border border-white/15 bg-slate-950 px-3 py-1.5 text-sm text-white outline-none focus:border-emerald-500"
                    placeholder="3 a 16 letras ou números"
                  />
                  <button
                    type="button"
                    onClick={handleClaimNick}
                    disabled={nickBusy || nickDraft.trim().length < 3}
                    className="flex shrink-0 items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-50"
                  >
                    <Lock className="h-3.5 w-3.5" />
                    <span>{nickBusy ? 'Travando...' : 'Travar nick'}</span>
                  </button>
                </div>
                <input
                  type="password"
                  value={nickSenha}
                  onChange={(e) => { setNickSenha(e.target.value); setNickError(''); }}
                  className="w-full rounded-lg border border-white/15 bg-slate-950 px-3 py-1.5 text-sm text-white outline-none focus:border-sky-400"
                  placeholder="🔑 Criar senha (ou tua senha, se o nick já é teu)"
                />
                <input
                  type="password"
                  value={nickSenha2}
                  onChange={(e) => { setNickSenha2(e.target.value); setNickError(''); }}
                  className="w-full rounded-lg border border-white/15 bg-slate-950 px-3 py-1.5 text-sm text-white outline-none focus:border-sky-400"
                  placeholder="Confirmar senha (nick novo)"
                />
                {nickDraft.trim().toLowerCase() === 'iibertox' && (
                  <input
                    type="password"
                    value={nickOwnerKey}
                    onChange={(e) => setNickOwnerKey(e.target.value)}
                    className="w-full rounded-lg border border-amber-400/40 bg-slate-950 px-3 py-1.5 text-sm text-white outline-none focus:border-amber-300"
                    placeholder="Chave do dono"
                  />
                )}
                {nickError && <p className="text-xs text-amber-300">{nickError}</p>}
                <p className="text-[11px] text-slate-400">
                  Nick novo pede criar senha. Nick que já é teu: digita a senha
                  pra entrar neste aparelho. Esqueceu? O dono reseta no Painel
                  do Dono. A senha nunca aparece no chat.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {!entered && lobbyView !== 'home' && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/70 p-2 sm:p-4">
          <div className="flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-slate-900/95 shadow-2xl">
            {/* Compact Lobby Top Bar */}
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
              <div className="flex items-center gap-2.5">
                {(
                  <button
                    onClick={() => setLobbyView('home')}
                    className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/15 bg-slate-950 text-slate-200 hover:bg-white/10"
                    aria-label="Voltar ao início"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                )}
                <div>
                  <h1 className="font-display text-lg font-extrabold tracking-tight text-white sm:text-xl">
                    BrasilCraft
                  </h1>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs">
                <span className="hidden rounded-md border border-white/10 bg-slate-950 px-2 py-1 font-mono-hud text-[11px] text-slate-300 sm:inline">
                  {playerName || 'Brasuca10'}
                </span>
              </div>
            </div>

            {/* Lobby Body */}
            <div className="flex-1 overflow-y-auto p-3.5 sm:p-5">
              {lobbyView === 'worlds' && (
                <div className="space-y-4">
                  {semRede && (
                    <div className="rounded-xl border border-amber-400/50 bg-amber-500/15 px-3 py-2 text-xs font-bold text-amber-200">
                      📴 Sem internet agora — o modo Online volta quando a internet voltar. Toca em <b>Jogar Offline</b> e entra no teu mundo salvo, sem servidor e sem login.
                    </div>
                  )}
                  <div className="rounded-xl border border-amber-300/60 bg-gradient-to-r from-amber-500/25 via-yellow-400/15 to-sky-500/20 px-3 py-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-xs font-bold text-amber-100">
                        🎆 Feliz Ano Novo 2027! 🎁
                        <span className="block text-[11px] font-semibold text-amber-200/90">
                          Presente do Brasilcraft: 1000 moedas na base (lobby), fora do inventário. Saldo da base: {moedasBase} 🪙
                        </span>
                      </div>
                      <button
                        type="button"
                        disabled={presente2027Resgatado}
                        onClick={resgatarPresente2027}
                        className={presente2027Resgatado
                          ? 'rounded-lg bg-slate-700 px-3 py-2 text-xs font-bold text-slate-300'
                          : 'rounded-lg bg-amber-500 px-3 py-2 text-xs font-bold text-white hover:bg-amber-400'}
                      >
                        {presente2027Resgatado ? '✅ Resgatado' : '🎁 Resgatar 1000 moedas'}
                      </button>
                    </div>
                  </div>
                  {/* Offline vs Online Selector */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => setPlayMode('offline')}
                      className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-bold transition-colors sm:text-sm ${
                        playMode === 'offline'
                          ? 'border-emerald-400 bg-emerald-600/25 text-white'
                          : 'border-white/10 bg-slate-950 text-slate-300'
                      }`}
                    >
                      <HardDrive className="h-4 w-4 text-emerald-400" />
                      <span>Jogar Offline</span>
                    </button>
                    <button
                      onClick={() => { if (semRede) { setPlayMode('offline'); showToast('📴 Sem internet agora. Joga no Offline, no teu mundo salvo!'); } else setPlayMode('online'); }}
                      title={semRede ? 'Sem internet: jogue offline' : undefined}
                      className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-bold transition-colors sm:text-sm ${
                        semRede
                          ? 'border-amber-400/50 bg-amber-500/15 text-amber-200'
                          : playMode === 'online'
                            ? 'border-sky-400 bg-sky-600/25 text-white'
                            : 'border-white/10 bg-slate-950 text-slate-300'
                      }`}
                    >
                      <Globe className="h-4 w-4 text-sky-400" />
                      <span>
                        {semRede
                          ? 'Online (sem internet)'
                          : `Jogar Online (${hud.connected ? `${hud.playerCount} online` : 'Multiplayer'})`}
                      </span>
                    </button>
                  </div>

                  {playMode === 'online' && (
                    <LobbyRoom
                      url={buildLobbyWsUrl(serverUrl)}
                      playerName={playerName || 'Brasuca10'}
                      avatar={skin.presetName}
                      onStart={(g) =>
                        enterWorld({
                          mode: 'online',
                          seed: 'BRASIL2026',
                          id: `sala-${g.gameCode}`,
                          name: `Sala ${g.gameCode}`,
                          gameMode: draftGameMode,
                        })
                      }
                    />
                  )}

                  {/* Create New World + Random Seed + Survival/Creative Mode */}
                  <div className="rounded-xl border border-white/10 bg-slate-950/80 p-3.5">
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-white">
                        {playMode === 'offline'
                          ? 'Criar Novo Mundo Offline (Montanhas, Biomas, Cavernas & Naufrágios)'
                          : 'Entrar no Servidor Multiplayer Online'}
                      </span>
                      <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-slate-900 p-0.5 text-[11px]">
                        <button
                          type="button"
                          onClick={() => setDraftGameMode('survival')}
                          className={`rounded-md px-2.5 py-1 font-bold transition-colors ${
                            draftGameMode === 'survival'
                              ? 'bg-amber-600 text-white'
                              : 'text-slate-300 hover:text-white'
                          }`}
                        >
                          Sobrevivência
                        </button>
                        <button
                          type="button"
                          onClick={() => setDraftGameMode('creative')}
                          className={`rounded-md px-2.5 py-1 font-bold transition-colors ${
                            draftGameMode === 'creative'
                              ? 'bg-sky-600 text-white'
                              : 'text-slate-300 hover:text-white'
                          }`}
                        >
                          Criativo
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-[1fr_1fr_auto]">
                      <input
                        type="text"
                        maxLength={24}
                        value={draftWorldName}
                        onChange={(e) => setDraftWorldName(e.target.value)}
                        placeholder="Nome do Mundo"
                        className="rounded-lg border border-white/15 bg-slate-900 px-3 py-2 text-xs text-white outline-none focus:border-emerald-500"
                      />
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={19}
                          value={draftSeed}
                          onChange={(e) => setDraftSeed(e.target.value.replace(/(?!^-)[^0-9]/g, ''))}
                          placeholder="Semente só números (vazio = aleatória)"
                          className="w-full rounded-lg border border-white/15 bg-slate-900 px-3 py-2 font-mono-hud text-xs text-amber-200 outline-none focus:border-emerald-500"
                        />
                        {(
                          <button
                            type="button"
                            onClick={() => setDraftSeed(generateRandomSeed())}
                            title="Gerar Semente Aleatória"
                            className="flex h-8 w-9 shrink-0 items-center justify-center rounded-lg border border-amber-400/40 bg-amber-500/20 text-amber-300 hover:bg-amber-500/30"
                          >
                            <Dices className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                      <button
                        onClick={handleCreateAndPlay}
                        className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500 whitespace-nowrap shrink-0"
                      >
                        {playMode === 'offline' ? 'Criar & Jogar' : 'Conectar & Jogar'}
                      </button>
                    </div>
                    <div className="mt-1.5 text-[11px] font-semibold text-amber-200/90">
                      🌱 Semente só com números, igual Minecraft. Nasce longe das vilas, num bioma da semente. Mesma semente = mesmo mundo. Semente rara é bem difícil de cair no sorteio.
                    </div>
                    <button type="button" data-engrenagem-novo="1" onClick={() => setEngrenagemNovoAberta((v) => !v)} className="mt-2.5 flex w-full items-center justify-between rounded-lg border border-amber-400/50 bg-slate-900 px-3 py-2 text-left text-xs font-bold text-white">
                      <span>⚙️ Configuração do mundo</span><span>{engrenagemNovoAberta ? 'Fechar' : 'Abrir'}</span>
                    </button>
                    {engrenagemNovoAberta && (<>
                    <AddonsMundo
                      nick={playerName.trim() || 'Brasuca10'}
                      addons={draftAddons}
                      textura={draftTextura}
                      onChange={(addons, textura) => {
                        setDraftAddons(addons);
                        setDraftTextura(textura);
                      }}
                    />
                    <ConfigMundo config={draftConfig} onChange={setDraftConfig} />
                    </>)}
                    {playMode === 'online' && (
                      <div className="mt-2.5 flex flex-col gap-1 sm:flex-row sm:items-center">
                        <span className="text-[11px] font-semibold text-sky-300 whitespace-nowrap">
                          Servidor (APK / Amigos):
                        </span>
                        <input
                          type="text"
                          value={serverUrl}
                          onChange={(e) => setServerUrl(e.target.value)}
                          placeholder="Automático (ou cole ex.: https://seu-servidor.com / 192.168.0.10:3000)"
                          className="w-full rounded-lg border border-sky-400/30 bg-slate-900 px-3 py-1.5 font-mono-hud text-[11px] text-sky-100 outline-none focus:border-sky-400"
                        />
                      </div>
                    )}
                  </div>

                  {/* Saved Worlds List */}
                  <div className="space-y-1.5">
                    <div className="text-xs font-semibold text-slate-300">Seus Mundos Salvos</div>
                    <div className="grid max-h-40 grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2">
                      {savedWorlds.map((w) => (
                        <div
                          key={w.id}
                          className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-slate-950/75 px-3 py-2"
                        >
                          <div className="min-w-0">
                            <div className="truncate text-xs font-bold text-white">{w.name}</div>
                            <div className="font-mono-hud text-[10px] text-slate-400">
                              {w.gameMode === 'creative' ? 'Criativo' : 'Sobrev.'} · {w.mode === 'offline' ? 'Offline' : 'Online'} · {w.seed}
                              {(w.addons ?? []).includes(ADDON_OCEANO_ID) ? ' · 🌊 Oceano' : ''}
                              {w.textura === 'oceano' ? ' · 🏝️ Textura Oceano' : ''}
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => enterWorld(semRede && w.mode === 'online' ? { ...w, mode: 'offline' } : w)}
                              className="rounded-md bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-500"
                            >
                              Jogar
                            </button>
                            <button
                              onClick={() => setMundoEditandoAddons(
                                mundoEditandoAddons === w.id ? null : w.id,
                              )}
                              className="rounded-md border border-fuchsia-400/50 bg-fuchsia-500/15 px-2 py-1 text-[11px] font-bold text-fuchsia-200 hover:bg-fuchsia-500/30"
                              title="⚙️ Configuração do mundo"
                            >
                              ⚙️
                            </button>
                            {savedWorlds.length > 1 && (
                              <button
                                onClick={() => handleDeleteWorld(w.id)}
                                aria-label="Excluir mundo"
                                className="rounded-md border border-white/10 p-1 text-slate-400 hover:text-rose-400"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                    {mundoEditandoAddons && (() => {
                      const mundo = savedWorlds.find((w) => w.id === mundoEditandoAddons);
                      if (!mundo) return null;
                      return (
                        <div className="rounded-xl border border-fuchsia-400/30 bg-slate-950/80 p-3">
                          <div className="text-xs font-bold text-white">
                            ⚙️ Configuração do mundo — {mundo.name}
                          </div>
                          <AddonsMundo
                            nick={playerName.trim() || 'Brasuca10'}
                            addons={mundo.addons ?? []}
                            textura={mundo.textura ?? 'padrao'}
                            onChange={(addons, textura) => {
                              setSavedWorlds((prev) => prev.map((w) =>
                                w.id === mundo.id ? { ...w, addons, textura } : w));
                            }}
                          />
                          <ConfigMundo
                            config={{ ...CONFIG_MUNDO_PADRAO, ...(mundo.config ?? {}) }}
                            onChange={(config) => {
                              setSavedWorlds((prev) => prev.map((w) =>
                                w.id === mundo.id ? { ...w, config } : w));
                            }}
                          />
                        </div>
                      );
                    })()}
                  </div>
                </div>
              )}

              {lobbyView === 'skin' && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-[190px_1fr]">
                  <SkinPreview skin={skin} name={playerName} armor={armor} compact />
                  <div className="space-y-3">
                    <div>
                      <div className="mb-1 text-xs font-semibold text-slate-300">Skins Prontas</div>
                      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                        {SKIN_PRESETS.map((preset) => (
                          <button
                            key={preset.presetName}
                            onClick={() => setSkin(preset)}
                            className={`rounded-lg border px-2 py-1.5 text-left text-[11px] font-medium ${
                              skin.presetName === preset.presetName
                                ? 'border-emerald-500 bg-emerald-500/20 text-white'
                                : 'border-white/10 bg-slate-950 text-slate-300'
                            }`}
                          >
                            {preset.presetName}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Skins de Natal — à venda na Loja por 50 moedas de ouro
                        cada. Sem comprar, o botão abre a Loja. */}
                    <div>
                      <div className="mb-1 text-xs font-semibold text-slate-300">
                        🎅 Skins de Natal — GRÁTIS 🎁
                      </div>
                      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                        {SKINS_NATAL.map((preset) => {
                          const comprada = isSkinComprada(preset.presetName);
                          return (
                            <button
                              key={preset.presetName}
                              onClick={() => {
                                if (comprada) setSkin(preset);
                                else setLojaAberta(true);
                              }}
                              className={`rounded-lg border px-2 py-1.5 text-left text-[11px] font-medium ${
                                skin.presetName === preset.presetName
                                  ? 'border-emerald-500 bg-emerald-500/20 text-white'
                                  : comprada
                                    ? 'border-white/10 bg-slate-950 text-slate-300'
                                    : 'border-red-400/50 bg-red-500/10 text-red-200'
                              }`}
                            >
                              {comprada ? `🎅 ${preset.presetName}` : `🎅 ${preset.presetName} — GRÁTIS`}
                            </button>
                          );
                        })}
                      </div>
                      <div className="mt-1 text-[10px] text-slate-400">
                        Trajes grátis pra todo mundo: toca e veste na hora, sem moedas.
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <div className="mb-1 text-[11px] font-semibold text-slate-300">Chapéu</div>
                        <div className="flex flex-wrap gap-1">
                          {(
                            [
                              ['none', 'Nenhum'],
                              ['bone', 'Boné'],
                              ['palha', 'Palha'],
                              ['cangaceiro', 'Cangaceiro'],
                              ['piloto', 'Piloto'],
                            ] as [HatStyle, string][]
                          ).map(([id, label]) => (
                            <button
                              key={id}
                              onClick={() => setSkin({ ...skin, hatStyle: id, presetName: 'Personalizado' })}
                              className={`rounded border px-1.5 py-0.5 text-[10px] ${
                                skin.hatStyle === id
                                  ? 'border-emerald-400 bg-emerald-600 text-white'
                                  : 'border-white/10 bg-slate-950 text-slate-300'
                              }`}
                            >
                              {label}
                            </button>
                          ))}
                          {/* Gorro de Natal: só depois de comprar uma skin de Natal */}
                          {isSkinComprada('Papai Noel') || isSkinComprada('Mamãe Noel') ? (
                            <button
                              key="gorro_natal"
                              onClick={() => setSkin({ ...skin, hatStyle: 'gorro_natal', presetName: 'Personalizado' })}
                              className={`rounded border px-1.5 py-0.5 text-[10px] ${
                                skin.hatStyle === 'gorro_natal'
                                  ? 'border-emerald-400 bg-emerald-600 text-white'
                                  : 'border-white/10 bg-slate-950 text-slate-300'
                              }`}
                            >
                              Gorro Natal
                            </button>
                          ) : (
                            <button
                              key="gorro_natal_locked"
                              onClick={() => setLojaAberta(true)}
                              className="rounded border border-red-400/50 bg-red-500/10 px-1.5 py-0.5 text-[10px] text-red-200"
                            >
                              Gorro Natal 🎁
                            </button>
                          )}
                        </div>
                      </div>

                      <div>
                        <div className="mb-1 text-[11px] font-semibold text-slate-300">Camisa</div>
                        <div className="flex flex-wrap gap-1">
                          {(
                            [
                              ['selecao', 'Brasil 10'],
                              ['floral', 'Praia'],
                              ['rubronegro', 'Rubro'],
                              ['explorador', 'Selva'],
                              ['aviador', 'Piloto'],
                              ['camiseta_azul', 'Camiseta Azul'],
                              ['camisa_xadrez', 'Xadrez'],
                              ['moletom_verde', 'Moletom'],
                              ['blusa_verde', 'Blusa Verde'],
                              ['blusa_saia', 'Blusa + Saia'],
                              ['vestido_floral', 'Vestido Floral'],
                              ['blusa_rosa', 'Blusa Rosa'],
                              ['jaqueta_vaqueira', 'Jaqueta Vaqueira'],
                            ] as [ShirtStyle, string][]
                          ).map(([id, label]) => (
                            <button
                              key={id}
                              onClick={() => setSkin({ ...skin, shirtStyle: id, presetName: 'Personalizado' })}
                              className={`rounded border px-1.5 py-0.5 text-[10px] ${
                                skin.shirtStyle === id
                                  ? 'border-emerald-400 bg-emerald-600 text-white'
                                  : 'border-white/10 bg-slate-950 text-slate-300'
                              }`}
                            >
                              {label}
                            </button>
                          ))}
                          {/* Camisas de Natal: só depois de comprar a skin de cada uma */}
                          {isSkinComprada('Papai Noel') ? (
                            <button
                              key="papai_noel"
                              onClick={() => setSkin({ ...skin, shirtStyle: 'papai_noel', presetName: 'Personalizado' })}
                              className={`rounded border px-1.5 py-0.5 text-[10px] ${
                                skin.shirtStyle === 'papai_noel'
                                  ? 'border-emerald-400 bg-emerald-600 text-white'
                                  : 'border-white/10 bg-slate-950 text-slate-300'
                              }`}
                            >
                              Papai Noel
                            </button>
                          ) : (
                            <button
                              key="papai_noel_locked"
                              onClick={() => setLojaAberta(true)}
                              className="rounded border border-red-400/50 bg-red-500/10 px-1.5 py-0.5 text-[10px] text-red-200"
                            >
                              🔒 Papai Noel
                            </button>
                          )}
                          {isSkinComprada('Mamãe Noel') ? (
                            <button
                              key="mamae_noel"
                              onClick={() => setSkin({ ...skin, shirtStyle: 'mamae_noel', presetName: 'Personalizado' })}
                              className={`rounded border px-1.5 py-0.5 text-[10px] ${
                                skin.shirtStyle === 'mamae_noel'
                                  ? 'border-emerald-400 bg-emerald-600 text-white'
                                  : 'border-white/10 bg-slate-950 text-slate-300'
                              }`}
                            >
                              Mamãe Noel
                            </button>
                          ) : (
                            <button
                              key="mamae_noel_locked"
                              onClick={() => setLojaAberta(true)}
                              className="rounded border border-red-400/50 bg-red-500/10 px-1.5 py-0.5 text-[10px] text-red-200"
                            >
                              🔒 Mamãe Noel
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <div className="mb-1 text-[11px] font-semibold text-slate-300">Personagem</div>
                        <div className="flex flex-wrap gap-1">
                          {([['masculino', '👦 Masculino'], ['feminino', '👧 Feminino']] as const).map(([id, label]) => (
                            <button
                              key={id}
                              onClick={() => setSkin({ ...skin, genero: id, cabelo: id === 'feminino' ? (skin.cabelo ?? 'longo') : 'curto', presetName: 'Personalizado' })}
                              className={`rounded border px-1.5 py-0.5 text-[10px] ${
                                (skin.genero ?? 'masculino') === id
                                  ? 'border-emerald-400 bg-emerald-600 text-white'
                                  : 'border-white/10 bg-slate-950 text-slate-300'
                              }`}
                            >
                              {label}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <div className="mb-1 text-[11px] font-semibold text-slate-300">Cabelo</div>
                        <div className="flex flex-wrap gap-1">
                          {([['curto', 'Curto'], ['longo', 'Longo'], ['cacheado', 'Cacheado'], ['coque', 'Coque']] as const).map(([id, label]) => (
                            <button
                              key={id}
                              onClick={() => setSkin({ ...skin, cabelo: id, genero: id === 'curto' ? skin.genero : 'feminino', presetName: 'Personalizado' })}
                              className={`rounded border px-1.5 py-0.5 text-[10px] ${
                                (skin.cabelo ?? 'curto') === id
                                  ? 'border-emerald-400 bg-emerald-600 text-white'
                                  : 'border-white/10 bg-slate-950 text-slate-300'
                              }`}
                            >
                              {label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end pt-1">
                      <button
                        onClick={() => setLobbyView('home')}
                        className="rounded-lg bg-emerald-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-emerald-500"
                      >
                        Salvar & Voltar
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {lobbyView === 'settings' && painelConfiguracoes}
            </div>
          </div>
        </div>
      )}

      {/* Sunken Shipwreck Treasure Chest Modal (Rare Minerals & Gold ONLY) */}
      {activeChest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4">
          <div className="w-full max-w-md rounded-2xl border border-amber-400/50 bg-slate-900 p-5 shadow-2xl">
            <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Gem className="h-5 w-5 text-amber-400" />
                <div>
                  <h3 className="font-display text-sm font-bold text-white sm:text-base">{activeChest.name}</h3>
                  <p className="text-[11px] text-amber-300">Baú do Naufrágio — Minérios Raros & Moedas de Ouro</p>
                </div>
              </div>
              <button
                onClick={() => { setActiveChest(null); retomarJogoComGesto(); }}
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 text-slate-300 hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2">
              {activeChest.loot.map((item) => {
                const info = getItemInfo(item.itemId);
                if (!info) return null;
                return (
                  <div
                    key={item.itemId}
                    className="flex items-center justify-between rounded-xl border border-amber-400/20 bg-slate-950 px-3 py-2"
                  >
                    <div className="flex items-center gap-2.5">
                      <ItemIcon itemId={item.itemId} sizeClass="h-7 w-7" />
                      <span className="text-xs font-bold text-white sm:text-sm">{info.name}</span>
                    </div>
                    <span className="font-mono-hud rounded bg-amber-500/20 px-2 py-0.5 text-xs font-extrabold text-amber-300">
                      x{item.count}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                onClick={() => setActiveChest(null)}
                className="rounded-lg border border-white/15 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-white/10"
              >
                Fechar
              </button>
              <button
                disabled={activeChest.looted}
                onClick={() => {
                  const ok = engineRef.current?.collectShipwreckChest(activeChest.id);
                  if (ok) {
                    showToast(`Tesouro coletado de ${activeChest.name}!`);
                  }
                  setActiveChest(null);
                }}
                className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-400 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
              >
                {activeChest.looted ? 'Tesouro Já Coletado' : 'Coletar Todo o Tesouro'}
              </button>
            </div>
          </div>
        </div>
      )}


      {/* Dormindo na cama: tela escura com lua, acorda de manhã */}
      {dormindo && (
        <div className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-[#050914]/95 p-4 text-center">
          <div className="text-6xl">🌙</div>
          <div className="font-display mt-3 text-2xl font-black text-indigo-100">Dormindo...</div>
          <div className="mt-1 text-sm font-semibold text-indigo-300">💤 Boa noite! Você acorda de manhã, recuperado.</div>
        </div>
      )}

      {/* Livro Guia dos Portais: leitura com páginas para folhear */}
      {livroPagina !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3">
          <div className="flex max-h-[92vh] w-full max-w-md flex-col rounded-2xl border-4 border-amber-700 bg-[#fdf6d8] p-4 shadow-2xl sm:p-5">
            <div className="flex items-start justify-between gap-2 border-b-2 border-amber-700/30 pb-2">
              <h3 className="font-display text-base font-extrabold text-amber-900 sm:text-lg">
                {PAGINAS_LIVRO_PORTAIS[livroPagina].titulo}
              </h3>
              <button
                onClick={() => { setLivroPagina(null); retomarJogoComGesto(); }}
                aria-label="Fechar livro"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-amber-700/40 text-amber-900 hover:bg-amber-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div
              className="my-3 whitespace-pre-line rounded-xl border-2 py-3 text-center text-3xl leading-tight"
              style={{ borderColor: PAGINAS_LIVRO_PORTAIS[livroPagina].cor, background: '#fffbeb' }}
            >
              {PAGINAS_LIVRO_PORTAIS[livroPagina].desenho}
            </div>
            <div className="min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
              {PAGINAS_LIVRO_PORTAIS[livroPagina].linhas.map((linha, i) => (
                <p key={i} className="text-sm font-semibold leading-relaxed text-amber-950">
                  {linha}
                </p>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between gap-2 border-t-2 border-amber-700/30 pt-3">
              <button
                onClick={() => setLivroPagina((p) => Math.max(0, (p ?? 0) - 1))}
                disabled={livroPagina === 0}
                className="flex items-center gap-1 rounded-lg border border-amber-700/50 px-3 py-2 text-xs font-extrabold text-amber-900 enabled:hover:bg-amber-200 disabled:opacity-40"
              >
                <ArrowLeft className="h-4 w-4" /> Anterior
              </button>
              <span className="text-xs font-extrabold text-amber-800">
                Página {livroPagina + 1} de {PAGINAS_LIVRO_PORTAIS.length}
              </span>
              {livroPagina < PAGINAS_LIVRO_PORTAIS.length - 1 ? (
                <button
                  onClick={() => setLivroPagina((p) => Math.min(PAGINAS_LIVRO_PORTAIS.length - 1, (p ?? 0) + 1))}
                  className="flex items-center gap-1 rounded-lg bg-amber-600 px-3 py-2 text-xs font-extrabold text-white hover:bg-amber-500"
                >
                  Próxima <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  onClick={() => { setLivroPagina(null); retomarJogoComGesto(); }}
                  className="flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-extrabold text-white hover:bg-emerald-500"
                >
                  <Check className="h-4 w-4" /> Fechar livro
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Baú de madeira igual Minecraft: grade de slots do baú em cima,
          inventário embaixo (mochila + barra), tocar move a pilha. */}
      {activeBau && (() => {
        const capacidade = activeBau.capacidade ?? (activeBau.duplo ? 54 : 27);
        type Pilha = { itemId: number; qtd: number };
        const pilhasDe = (itens: Record<number, number>): Pilha[] => {
          const pilhas: Pilha[] = [];
          for (const [idStr, total] of Object.entries(itens)
            .filter(([, q]) => q > 0)
            .sort((a, b) => Number(a[0]) - Number(b[0]))) {
            const itemId = Number(idStr);
            if (!getItemInfo(itemId)) continue;
            const tam = tamanhoDaPilha(itemId);
            let resto = Math.floor(total);
            while (resto > 0) {
              const qtd = Math.min(tam, resto);
              pilhas.push({ itemId, qtd });
              resto -= qtd;
            }
          }
          return pilhas;
        };
        const pilhasBau = pilhasDe(activeBau.itens);
        const slotsBau: (Pilha | null)[] = Array.from(
          { length: capacidade },
          (_, i) => pilhasBau[i] ?? null,
        );
        // Inventário: barra (hotbar) na última fileira, mochila nas 3
        // de cima; pilha que não couber na mochila ocupa slot livre da
        // barra pra nenhum item sumir da tela.
        const pilhasInv = pilhasDe(inventory);
        const slotsBarra: (Pilha | null)[] = Array.from({ length: 9 }, () => null);
        const restantes: Pilha[] = [];
        for (const pilha of pilhasInv) {
          const idx = hotbar.indexOf(pilha.itemId);
          if (idx >= 0 && idx < 9 && !slotsBarra[idx]) slotsBarra[idx] = pilha;
          else restantes.push(pilha);
        }
        const slotsMochila: (Pilha | null)[] = Array.from({ length: 27 }, () => null);
        let sobra = 0;
        for (const pilha of restantes) {
          const livreMochila = slotsMochila.indexOf(null);
          if (livreMochila >= 0) { slotsMochila[livreMochila] = pilha; continue; }
          const livreBarra = slotsBarra.indexOf(null);
          if (livreBarra >= 0) { slotsBarra[livreBarra] = pilha; continue; }
          sobra += 1;
        }
        const fecharBau = () => { setActiveBau(null); setBauItemNome(''); retomarJogoComGesto(); };
        const slot = (pilha: Pilha | null, origem: 'bau' | 'inv', chave: string) => {
          const info = pilha ? getItemInfo(pilha.itemId) : null;
          return (
            <button
              key={chave}
              type="button"
              disabled={!pilha}
              title={info ? `${info.name} x${pilha!.qtd}` : undefined}
              aria-label={info ? `${info.name}, ${pilha!.qtd}` : 'Slot vazio'}
              onMouseEnter={() => info && setBauItemNome(`${info.name} x${pilha!.qtd}`)}
              onFocus={() => info && setBauItemNome(`${info.name} x${pilha!.qtd}`)}
              onContextMenu={(e) => {
                e.preventDefault();
                if (!pilha) return;
                setBauItemNome(`${info?.name ?? ''} x${pilha.qtd}`);
                if (origem === 'bau') transferirDoBau(pilha.itemId, 1);
                else transferirParaBau(pilha.itemId, 1);
              }}
              onClick={() => {
                if (!pilha) return;
                setBauItemNome(`${info?.name ?? ''} x${pilha.qtd}`);
                const qtd = bauMoverUm ? 1 : pilha.qtd;
                if (origem === 'bau') transferirDoBau(pilha.itemId, qtd);
                else transferirParaBau(pilha.itemId, qtd);
              }}
              className="relative aspect-square w-full select-none bg-[#8b8b8b] shadow-[inset_2px_2px_0_#373737,inset_-2px_-2px_0_#ffffff] enabled:hover:bg-[#a8c8a8] enabled:active:bg-[#7fa87f] disabled:cursor-default"
            >
              {pilha && (
                <>
                  <span className="absolute inset-0 flex items-center justify-center p-[12%]">
                    <ItemIcon itemId={pilha.itemId} sizeClass="h-full w-full" />
                  </span>
                  {pilha.qtd > 1 && (
                    <span className="absolute bottom-0 right-[3px] text-[11px] font-extrabold leading-none text-white [text-shadow:1px_1px_0_#3f3f3f] sm:text-xs">
                      {pilha.qtd}
                    </span>
                  )}
                </>
              )}
            </button>
          );
        };
        const grade = (slots: (Pilha | null)[], origem: 'bau' | 'inv', prefixo: string) => (
          <div className="grid grid-cols-9 gap-[3px]">
            {slots.map((pilha, i) => slot(pilha, origem, `${prefixo}-${i}`))}
          </div>
        );
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-2">
            <div
              className="flex max-h-[96vh] flex-col overflow-y-auto rounded-[4px] border-2 border-black bg-[#c6c6c6] p-3 text-[#3f3f3f] shadow-[inset_2px_2px_0_#ffffff,inset_-2px_-2px_0_#555555] sm:p-4"
              style={{ width: activeBau.duplo ? 'min(520px, 96vw, 66vh)' : 'min(520px, 96vw, 90vh)' }}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold sm:text-base">
                    {activeBau.duplo ? 'Baú Grande' : 'Baú'}
                  </h3>
                  <p className="whitespace-nowrap text-[11px] leading-tight">
                    Toca pra mover {bauMoverUm ? '1' : 'a pilha'} • Pilhas: {pilhasBau.length}/{capacidade}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setBauMoverUm((v) => !v)}
                    className="rounded-[3px] border border-[#555555] bg-[#8b8b8b] px-2 py-1 text-[11px] font-bold text-white shadow-[inset_1px_1px_0_#ffffff,inset_-1px_-1px_0_#373737] hover:bg-[#9a9a9a]"
                  >
                    Mover: {bauMoverUm ? '1 por vez' : 'pilha'}
                  </button>
                  <button
                    type="button"
                    onClick={fecharBau}
                    aria-label="Fechar baú"
                    className="flex h-7 w-7 items-center justify-center rounded-[3px] border border-[#555555] bg-[#8b8b8b] font-bold text-white shadow-[inset_1px_1px_0_#ffffff,inset_-1px_-1px_0_#373737] hover:bg-[#9a9a9a]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="mt-2">{grade(slotsBau, 'bau', 'bau')}</div>

              <h4 className="mb-1 mt-2 text-sm font-bold leading-tight">Inventário</h4>
              {grade(slotsMochila, 'inv', 'mochila')}
              <div className="mt-2">{grade(slotsBarra, 'inv', 'barra')}</div>

              <div className="mt-2 flex min-h-5 items-center justify-between gap-2">
                <span className="truncate text-xs font-bold">
                  {bauItemNome || (pilhasBau.length === 0 ? 'Baú vazio — toca num item do inventário pra guardar.' : '')}
                  {sobra > 0 ? ` (+${sobra} pilha(s) fora da grade)` : ''}
                </span>
                <button
                  type="button"
                  onClick={fecharBau}
                  className="shrink-0 rounded-[3px] border border-[#555555] bg-[#8b8b8b] px-3 py-1 text-xs font-bold text-white shadow-[inset_1px_1px_0_#ffffff,inset_-1px_-1px_0_#373737] hover:bg-[#9a9a9a]"
                >
                  Fechar
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Caixãozinho da morte: lista os itens e o botão grande de pegar tudo */}
      {caixaoAbertoId && (() => {
        const caixao = caixoes.find((c) => c.id === caixaoAbertoId);
        if (!caixao) return null;
        const itensCaixao = Object.entries(caixao.itens)
          .filter(([, q]) => q > 0)
          .sort((a, b) => Number(a[0]) - Number(b[0]));
        const totalCaixao = itensCaixao.reduce((a, [, q]) => a + q, 0);
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3">
            <div className="flex max-h-[94dvh] w-full max-w-lg flex-col rounded-2xl border border-amber-400/50 bg-slate-900 p-3 shadow-2xl sm:p-4">
              <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2">
                <div>
                  <h3 className="font-display text-base font-bold text-white sm:text-lg">⚰️ Caixãozinho da morte</h3>
                  <p className="text-xs text-amber-300">
                    Teus itens de quando tu morreu: {totalCaixao} {totalCaixao === 1 ? 'item' : 'itens'}.
                    Armadura volta vestida se o slot estiver livre.
                  </p>
                </div>
                <button
                  onClick={() => { setCaixaoAbertoId(null); retomarJogoComGesto(); }}
                  aria-label="Fechar caixãozinho"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-white/10 text-slate-300 hover:bg-white/10"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-2 min-h-[52px] flex-1 space-y-1.5 overflow-y-auto pr-1">
                {itensCaixao.length === 0 ? (
                  <p className="rounded-xl border border-white/10 bg-slate-950 px-3 py-2 text-sm text-slate-400">
                    Caixãozinho vazio — já pegou tudo.
                  </p>
                ) : itensCaixao.map(([idStr, qtd]) => {
                  const itemId = Number(idStr);
                  const info = getItemInfo(itemId);
                  if (!info) return null;
                  const vaiProCorpo = Boolean(
                    (info.kind === 'armor' && info.armorSlot && !armor[info.armorSlot])
                    || (info.armorSet && !armor.helmet && !armor.chestplate && !armor.leggings && !armor.boots),
                  );
                  return (
                    <div key={itemId} className="flex items-center justify-between gap-2 rounded-xl border border-amber-400/20 bg-slate-950 px-3 py-1.5">
                      <div className="flex min-w-0 items-center gap-2">
                        <ItemIcon itemId={itemId} sizeClass="h-7 w-7" />
                        <span className="truncate text-sm font-bold text-white">{info.name}</span>
                        {vaiProCorpo && (
                          <span className="shrink-0 rounded bg-sky-500/20 px-1.5 py-0.5 text-[11px] font-extrabold text-sky-300">vai pro corpo</span>
                        )}
                      </div>
                      <span className="shrink-0 rounded bg-amber-500/20 px-2 py-0.5 text-sm font-extrabold text-amber-300">x{qtd}</span>
                    </div>
                  );
                })}
              </div>

              {avisoCaixao && (
                <p className="mt-2 shrink-0 rounded-xl border border-red-400/40 bg-red-950/60 px-3 py-1.5 text-[13px] font-bold leading-snug text-red-200">
                  ⚠️ {avisoCaixao}
                </p>
              )}

              <button
                onClick={pegarTodosDoCaixao}
                disabled={totalCaixao === 0}
                className="mt-3 flex min-h-[58px] w-full shrink-0 items-center justify-center gap-2 rounded-2xl border-2 border-emerald-300 bg-emerald-600 px-4 py-3 text-lg font-black text-white shadow-2xl active:scale-[0.98] disabled:opacity-40 sm:text-xl"
              >
                ⚰️ Pegar todos os itens{totalCaixao > 0 ? ` (${totalCaixao})` : ''}
              </button>
              <button
                onClick={() => { setCaixaoAbertoId(null); retomarJogoComGesto(); }}
                className="mt-2 flex min-h-[44px] w-full shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-slate-800 px-4 py-2 text-base font-extrabold text-white active:scale-[0.98]"
              >
                Fechar
              </button>
            </div>
          </div>
        );
      })()}

      {/* Unified Menu Modal */}
      <GameModal
        open={menuOpen}
        initialTab={menuDefaultTab}
        onClose={handleToggleMenu}
        hotbar={hotbar}
        offhandItem={offhandItem}
        activeSlot={activeSlot}
        inventory={inventory}
        durabilidade={durabilidade}
        armor={armor}
        onEquipArmor={handleEquipArmor}
        onEquipArmorSet={handleEquipArmorSet}
        creativeMode={creativeMode}
        onToggleCreative={() => setCreativeMode((c) => !c)}
        onCraft={handleCraft}
        furnace={furnace}
        onFurnaceAddInput={handleFurnaceAddInput}
        onFurnaceAddFuel={handleFurnaceAddFuel}
        onFurnaceCollect={handleFurnaceCollect}
        onFurnaceClear={handleFurnaceClear}
        onAssignHotbarSlot={handleAssignHotbar}
        onAssignOffhand={(itemId) => setOffhandItem(itemId)}
        onSpawnVehicle={handleSpawnVehicle}
        playerName={playerName}
        skin={skin}
        onSaveLook={handleSaveLook}
        onTeleport={handleTeleport}
        weather={hud.weather}
        onChangeWeather={handleChangeWeather}
        autoWeather={autoWeather}
        onToggleAutoWeather={handleToggleAutoWeather}
        timePreset={timePreset}
        onChangeTimePreset={handleChangeTimePreset}
        worldMode={hud.worldMode}
        worldSeed={hud.worldSeed}
        collectedTrophies={hud.collectedTrophies}
        xpJogador={xpJogador}
        nameLocked={Boolean(lockedNick)}
        savedWorlds={savedWorlds}
        activeWorldId={activeWorldId}
        onDeleteWorld={handleDeleteWorld}
        onlineNames={hud.players.map((p) => p.name)}
        gamepadConnected={hud.gamepadConnected}
        gamepadName={hud.gamepadName}
        mouseDetectado={hud.mouseDetectado}
        tecladoDetectado={hud.tecladoDetectado}
        mousePresoReal={hud.mousePresoReal}
        inputSource={hud.inputSource}
        cameraLabel={`Câmera: ${CAMERA_NAMES[hud.cameraMode]}`}
        touchHudOn={showTouchHud}
        onToggleCamera={() => engineRef.current?.toggleCameraMode()}
        onCycleTouchHud={cycleTouchHud}
        onFullscreen={requestLandscapeFullscreen}
        onUnstuck={() => engineRef.current?.unstuck()}
        hudSize={touchHudLayout.size}
        onHudSizeChange={handleHudSizeChange}
        hudEditMode={hudEditMode}
        onHudEditModeChange={setHudEditMode}
        onResetHudLayout={handleResetHudLayout}
        painelConfiguracoes={painelConfiguracoes}
        mesaConstrucao={mesaAberta}
        mesaEncantamento={mesaEncantamentoAberta}
        onEncantar={handleEncantar}
        encantamentos={encantamentos}
        onFundirLivro={fundirLivro}
        onSairDoMundo={sairDoMundo}
        onPreviaEstrutura={handlePreviaEstrutura}
        vida={hud.hp}
        vidaMax={hud.maxHp}
        fome={hud.hunger}
        fomeMax={hud.maxHunger}
      />

      {/* Loja "EM BREVE" — só abre pelo botão LOJA da tela inicial (lobby) */}
      <LojaEmBreve
        aberta={lojaAberta}
        onFechar={() => setLojaAberta(false)}
        jogadorNome={playerName}
        isDono={euSouDono}
        jogadoresOnline={jogadoresOnline}
        onRetirarItem={handleRetirarItemLoja}
        antesDeRetirar={handleAntesDeRetirarLoja}
      />

      {/* Recarga via Pix — abre pelo botão do lobby, ao lado da Loja */}
      <RecargaPix
        aberta={recargaAberta}
        onFechar={() => setRecargaAberta(false)}
        jogadorNome={playerName}
        isDono={euSouDono}
        jogadoresOnline={jogadoresOnline}
        onCreditarOuro={handleCreditarOuro}
      />

      {/* Painel de amizade (ADICIONAR) — só para amizade: enviar e aceitar
          pedido de amizade. Os pedidos da loja ficam no Painel do Dono. */}
      <PainelAmizade
        aberta={amizadeAberta}
        onFechar={() => setAmizadeAberta(false)}
        jogadorNome={playerName}
        jogadoresOnline={jogadoresOnline}
      />

      {/* Painel do Dono — só abre pelo botão 👑 Dono, que só o dono vê */}
      <PainelDono
        aberta={painelDonoAberto && euSouDono}
        onFechar={() => setPainelDonoAberto(false)}
        jogadorNome={playerName}
        jogadoresOnline={jogadoresOnline}
        onArrumarMundo={handleArrumarMundo}
        onIniciarModoMover={iniciarModoMover}
        onLimparSpawnDe={handleLimparSpawnDe}
        espectador={espectador}
        onAlternarEspectador={alternarEspectador}
        conferencia={conferencia && euSouDono}
        conferenciaResumo={conferenciaResumo}
        onAlternarConferencia={alternarConferencia}
        evento={eventoAtivo}
        onCriarEvento={criarEventoDono}
        onEncerrarEvento={encerrarEventoDono}
        onCancelarEvento={cancelarEventoDono}
        onResetarSenha={resetarSenhaDono}
      />
    </div>
  );
}
