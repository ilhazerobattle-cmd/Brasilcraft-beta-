import { useEffect, useState, type ReactNode } from 'react';
import {
  Anchor,
  Backpack,
  Drumstick,
  Gem,
  Heart,
  Shirt,
  Sparkles,
  Star,
  ArrowRight,
  BookOpen,
  Sprout,
  Car,
  CheckCircle2,
  Clock,
  CloudLightning,
  CloudRain,
  Compass,
  Download,
  Flame,
  Globe,
  Hammer,
  Keyboard,
  MapPin,
  Palette,
  Plane,
  Shapes,
  Settings,
  Shield,
  Sun,
  Trophy,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { TELEPORT_LOCATIONS } from '../engine/noise.ts';
import type { TimePreset } from '../engine/worldEngine.ts';
import {
  CRAFTING_RECIPES,
  type CraftingRecipe,
  FURNACE_FUELS,
  FURNACE_RECIPES,
  FURNACE_SMELT_SECONDS,
} from '../shared/crafting.ts';
import {
  type ArmorLoadout,
  type ArmorSlotType,
  BIOME_TROPHIES,
  BLOCK_DEFS,
  BLOCK_IDS,
  type FurnaceState,
  getItemInfo,
  durabilidadeMaxima,
  ENCANTAMENTOS,
  encantamentoAceitaItem,
  nivelEncantamento,
  rotuloEncantamentos,
  ITEM_DEFS,
  ITEM_IDS,
  type HatStyle,
  PILHA_MAXIMA,
  PLACEABLE_BLOCKS,
  quadradinhosUsados,
  QUADRADINHOS_TOTAL,
  tamanhoDaPilha,
  type SavedWorldMeta,
  type ShirtStyle,
  SKIN_PRESETS,
  SKINS_NATAL,
  type SkinConfig,
  VEHICLE_CATALOG,
  type VehicleType,
  type WeatherKind,
} from '../shared/types.ts';
import { isSkinComprada } from '../engine/loja.ts';
import {
  estruturasDoLivro,
  type EstruturaPlanta,
  type LivroEstrutura,
} from '../shared/construcoes.ts';
import { ItemIcon } from './ItemIcon.tsx';
import { SkinPreview } from './SkinPreview.tsx';
import { ControlsPanel } from './ControlsPanel.tsx';
import { FriendsPanel } from './FriendsPanel.tsx';
import type { HudSize } from '../engine/touchHudLayout.ts';

export type MenuTab =
  | 'armadura'
  | 'colecao'
  | 'conquistas'
  | 'crafting'
  | 'fornalha'
  | 'blocos'
  | 'veiculos'
  | 'personagem'
  | 'mapa'
  | 'controles'
  | 'amigos'
  | 'mundos'
  | 'configuracoes'
  | 'encantamento'
  | 'construcao'
  | 'farms';

interface GameModalProps {
  open: boolean;
  initialTab?: MenuTab;
  onClose: () => void;
  hotbar: number[];
  offhandItem: number;
  activeSlot: number;
  inventory: Record<number, number>;
  durabilidade?: Record<number, number>;
  armor: ArmorLoadout;
  onEquipArmor: (slot: ArmorSlotType, itemId: number) => void;
  onEquipArmorSet: (setId: number, on: boolean) => void;
  creativeMode: boolean;
  onToggleCreative: () => void;
  onCraft: (recipe: CraftingRecipe, vezes?: number) => boolean;
  furnace: FurnaceState;
  onFurnaceAddInput: (itemId: number, count?: number) => void;
  onFurnaceAddFuel: (itemId: number, count?: number) => void;
  onFurnaceCollect: () => void;
  onFurnaceClear: () => void;
  onAssignHotbarSlot: (slotIdx: number, itemId: number) => void;
  onAssignOffhand: (itemId: number) => void;
  onSpawnVehicle: (type: VehicleType, color: string) => void;
  playerName: string;
  skin: SkinConfig;
  onSaveLook: (name: string, skin: SkinConfig) => void;
  onTeleport: (x: number, z: number) => void;
  weather: WeatherKind;
  onChangeWeather: (w: WeatherKind) => void;
  autoWeather: boolean;
  onToggleAutoWeather: () => void;
  timePreset: TimePreset;
  onChangeTimePreset: (p: TimePreset) => void;
  worldMode: 'offline' | 'online';
  worldSeed: string;
  collectedTrophies: string[];
  xpJogador?: { nivel: number; xp: number };
  nameLocked: boolean;
  savedWorlds: SavedWorldMeta[];
  activeWorldId: string | null;
  onDeleteWorld: (id: string) => void;
  onlineNames: string[];
  gamepadConnected: boolean;
  gamepadName: string | null;
  mouseDetectado?: boolean;
  tecladoDetectado?: boolean;
  mousePresoReal?: boolean;
  inputSource?: 'toque' | 'mouse' | 'teclado' | 'controle';
  cameraLabel: string;
  touchHudOn: boolean;
  onToggleCamera: () => void;
  onCycleTouchHud: () => void;
  onFullscreen: () => void;
  onUnstuck: () => void;
  hudSize: HudSize;
  onHudSizeChange: (size: HudSize) => void;
  hudEditMode: boolean;
  onHudEditModeChange: (editing: boolean) => void;
  onResetHudLayout: () => void;
  // Painel de configurações do lobby, reusado dentro do jogo (mesma fonte).
  painelConfiguracoes?: ReactNode;
  /** Mesa de Construção aberta no mundo: grade 3x3 (sem mesa, 2x2). */
  mesaConstrucao?: boolean;
  /** Mesa de Encantamento aberta no mundo. */
  mesaEncantamento?: boolean;
  /** Encantar na mesa (custa 1 topazio, cobrado pelo App). */
  onEncantar?: () => void;
  /** Encantamentos fundidos por item (livro + mesa). */
  encantamentos?: Record<number, string[]>;
  /** Funde livro encantado no equipamento (mesa de encantamento). */
  onFundirLivro?: (equipId: number, tipo: string) => void;
  /** Sair do mundo e voltar ao lobby (Configurações limpas). */
  onSairDoMundo?: () => void;
  /** Livro de Construção/Farms: ver a prévia fantasma no terreno. */
  onPreviaEstrutura?: (estrutura: EstruturaPlanta) => void;
  /** Status real do jogador pro painel da direita. */
  vida?: number;
  vidaMax?: number;
  fome?: number;
  fomeMax?: number;
}

const VEHICLE_COLORS = ['#eab308', '#16a34a', '#0284c7', '#ea580c', '#dc2626', '#f8fafc', '#1e293b'];
const SKIN_TONES = ['#f2c8a2', '#d99e6c', '#c68652', '#a86b3e', '#7d4d31', '#4d2e1e'];
const PANTS_COLORS = ['#1d4ed8', '#1e293b', '#365314', '#5c4028', '#f8fafc', '#7c2d12'];

const TIME_OPTIONS: { id: TimePreset; label: string }[] = [
  { id: 'auto', label: 'Automático' },
  { id: 'amanhecer', label: 'Amanhecer' },
  { id: 'manha', label: 'Manhã' },
  { id: 'meio-dia', label: 'Meio-dia' },
  { id: 'tarde', label: 'Tarde' },
  { id: 'noite', label: 'Noite' },
  { id: 'meia-noite', label: 'Meia-noite' },
];

export function GameModal({
  open,
  initialTab = 'crafting',
  onClose,
  hotbar,
  offhandItem,
  activeSlot,
  inventory,
  durabilidade,
  armor,
  onEquipArmor,
  onEquipArmorSet,
  creativeMode,
  onToggleCreative,
  onCraft,
  furnace,
  onFurnaceAddInput,
  onFurnaceAddFuel,
  onFurnaceCollect,
  onFurnaceClear,
  onAssignHotbarSlot,
  onAssignOffhand,
  onSpawnVehicle,
  playerName,
  skin,
  onSaveLook,
  onTeleport,
  weather,
  onChangeWeather,
  autoWeather,
  onToggleAutoWeather,
  timePreset,
  onChangeTimePreset,
  worldMode,
  worldSeed,
  collectedTrophies,
  xpJogador,
  nameLocked,
  savedWorlds,
  activeWorldId,
  onDeleteWorld,
  onlineNames,
  gamepadConnected,
  gamepadName,
  mouseDetectado,
  tecladoDetectado,
  mousePresoReal,
  inputSource,
  cameraLabel,
  touchHudOn,
  onToggleCamera,
  onCycleTouchHud,
  onFullscreen,
  onUnstuck,
  hudSize,
  onHudSizeChange,
  hudEditMode,
  onHudEditModeChange,
  onResetHudLayout,
  painelConfiguracoes,
  mesaConstrucao = false,
  mesaEncantamento = false,
  onEncantar,
  encantamentos = {},
  onFundirLivro,
  onSairDoMundo,
  onPreviaEstrutura,
  vida = 20,
  vidaMax = 20,
  fome = 20,
  fomeMax = 20,
}: GameModalProps) {
  const [tab, setTab] = useState<MenuTab>(initialTab);
  const [selectedColor, setSelectedColor] = useState('#eab308');
  const [draftName, setDraftName] = useState(playerName);

  const [draftSkin, setDraftSkin] = useState<SkinConfig>(skin);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [craftMessage, setCraftMessage] = useState<string | null>(null);
  // Grade de montar receita (Mesa de Construção 3x3 / inventário 2x2):
  // cada quadradinho guarda um item com quantidade; tocar no item do
  // inventário seleciona, tocar no quadradinho põe 1 dele ali.
  const [grade, setGrade] = useState<({ id: number; count: number } | null)[]>(Array(9).fill(null));
  const [itemSelecionado, setItemSelecionado] = useState<number>(0);
  // Trocar itens mochila <-> barra principal (igual Minecraft): tocar
  // num item pega ele, tocar noutro quadradinho troca os dois de
  // lugar, tocar em vazio move. O item pego continua no lugar dele
  // ate a troca fechar - fechar o inventario no meio nao some com
  // nada, nao duplica e nao muda quantidade nenhuma.
  const [pegado, setPegado] = useState<
    | { origem: 'mochila' | 'barra' | 'esquerda'; itemId: number; slot?: number }
    | null
  >(null);
  const [trocaMensagem, setTrocaMensagem] = useState<string | null>(null);
  // Guia de craft (livro de receitas): mostra o desenho na grade para
  // ele aprender e montar ele mesmo - nao fabrica direto pela lista.
  const [buscaGuia, setBuscaGuia] = useState('');
  const [equipEncanto, setEquipEncanto] = useState<number>(0);
  const [categoriaGuia, setCategoriaGuia] = useState<string>('todas');
  const [receitaGuiaId, setReceitaGuiaId] = useState<string>('rec-mesa-construcao');
  const [estruturaId, setEstruturaId] = useState<string>('casa-medieval');

  useEffect(() => {
    if (open) {
      setTab(mesaEncantamento ? 'encantamento' : mesaConstrucao ? 'crafting' : initialTab);
      setDraftName(playerName);
      setDraftSkin(skin);
      setPegado(null);
      setTrocaMensagem(null);
    }
  }, [open, initialTab, playerName, skin, mesaConstrucao, mesaEncantamento]);

  // Trocar 3x3 -> 2x2 limpa as células que somem: item escondido na
  // grade reservava quantidade e parecia sumido da mochila.
  useEffect(() => {
    if (mesaConstrucao) return;
    setGrade((prev) => prev.map((c, i) => ([0, 1, 3, 4].includes(i) ? c : null)));
  }, [mesaConstrucao]);

  if (!open) return null;

  // Menu da esquerda igual a imagem do Gilberto (sem o nome):
  // 6 abas grandes + as outras telas do jogo embaixo, menores.
  const abasPrincipais: { id: MenuTab; label: string; icon: typeof Shapes }[] = [
    { id: 'blocos', label: 'Inventário', icon: Backpack },
    { id: 'armadura', label: 'Armadura', icon: Shirt },
    { id: 'crafting', label: 'Criação', icon: Hammer },
    { id: 'colecao', label: 'Coleção', icon: Star },
    { id: 'conquistas', label: 'Conquistas', icon: Trophy },
    { id: 'configuracoes', label: 'Configuração', icon: Settings },
  ];
  const tabs: { id: MenuTab; label: string; icon: typeof Shapes }[] = [
    { id: 'fornalha', label: 'Fornalha', icon: Flame },
    { id: 'encantamento', label: 'Encantamento', icon: Sparkles },
    { id: 'construcao', label: 'Livro de Construção', icon: BookOpen },
    { id: 'farms', label: 'Livro de Farms', icon: Sprout },
    { id: 'veiculos', label: 'Porto', icon: Anchor },
    { id: 'personagem', label: 'Skin', icon: Palette },
    { id: 'mapa', label: 'Mundo & Clima', icon: Compass },
    { id: 'controles', label: 'Teclado & Controle', icon: Keyboard },
    { id: 'amigos', label: 'Amigos', icon: Users },
    { id: 'mundos', label: 'Mundos', icon: Globe },
  ];

  const allEquipableIds = [
    ...Object.keys(ITEM_DEFS).map(Number),
    ...PLACEABLE_BLOCKS,
  ];

  const ownedIds = allEquipableIds.filter((id) => (inventory[id] || 0) > 0);

  // --- Trocar itens: mochila <-> barra principal <-> mao esquerda ---
  const nomeItem = (id: number) => getItemInfo(id)?.name || 'item';
  // Poe o item num slot da barra tirando ele dos outros lugares
  // (sem duplicar a referencia); o item deslocado volta pra mochila,
  // que guarda as quantidades - nada some nem muda de quantidade.
  const colocarNaBarra = (slot: number, itemId: number) => {
    const deslocado = hotbar[slot] || 0;
    hotbar.forEach((id, idx) => {
      if (idx !== slot && id === itemId) onAssignHotbarSlot(idx, 0);
    });
    if (offhandItem === itemId) onAssignOffhand(deslocado);
    onAssignHotbarSlot(slot, itemId);
    return deslocado;
  };
  const colocarNaEsquerda = (itemId: number) => {
    const deslocado = offhandItem || 0;
    let jaTrocou = false;
    hotbar.forEach((id, idx) => {
      if (id === itemId) {
        onAssignHotbarSlot(idx, jaTrocou ? 0 : deslocado);
        jaTrocou = true;
      }
    });
    onAssignOffhand(itemId);
    return deslocado;
  };
  const tocarMochila = (itemId: number) => {
    if (!pegado) {
      setPegado({ origem: 'mochila', itemId });
      setTrocaMensagem(`Pegou ${nomeItem(itemId)} da mochila — toca num slot da barra pra trocar.`);
      return;
    }
    if (pegado.origem === 'mochila') {
      if (pegado.itemId === itemId) {
        setPegado(null);
        setTrocaMensagem(null);
      } else {
        setPegado({ origem: 'mochila', itemId });
        setTrocaMensagem(`Pegou ${nomeItem(itemId)} da mochila — toca num slot da barra pra trocar.`);
      }
      return;
    }
    if (pegado.origem === 'barra' && pegado.slot !== undefined) {
      colocarNaBarra(pegado.slot, itemId);
      setTrocaMensagem(`Trocou: ${nomeItem(itemId)} foi pra barra #${pegado.slot + 1} e ${nomeItem(pegado.itemId)} voltou pra mochila.`);
      setPegado(null);
      return;
    }
    // pegado da mao esquerda, tocou num item da mochila: troca
    colocarNaEsquerda(itemId);
    setTrocaMensagem(`Trocou: ${nomeItem(itemId)} foi pra mão esquerda e ${nomeItem(pegado.itemId)} voltou pra mochila.`);
    setPegado(null);
  };
  const tocarMochilaVazia = () => {
    if (!pegado) return;
    if (pegado.origem === 'barra' && pegado.slot !== undefined) {
      onAssignHotbarSlot(pegado.slot, 0);
      setTrocaMensagem(`Moveu ${nomeItem(pegado.itemId)} da barra #${pegado.slot + 1} pra mochila.`);
    } else if (pegado.origem === 'esquerda') {
      onAssignOffhand(0);
      setTrocaMensagem(`Moveu ${nomeItem(pegado.itemId)} da mão esquerda pra mochila.`);
    } else {
      setTrocaMensagem(`${nomeItem(pegado.itemId)} já está na mochila.`);
    }
    setPegado(null);
  };
  const tocarBarra = (slot: number) => {
    const itemId = hotbar[slot] || 0;
    if (!pegado) {
      if (!itemId) return;
      setPegado({ origem: 'barra', itemId, slot });
      setTrocaMensagem(`Pegou ${nomeItem(itemId)} da barra #${slot + 1} — toca na mochila ou noutro slot pra trocar.`);
      return;
    }
    if (pegado.origem === 'barra' && pegado.slot === slot) {
      setPegado(null);
      setTrocaMensagem(null);
      return;
    }
    if (pegado.origem === 'barra' && pegado.slot !== undefined) {
      onAssignHotbarSlot(pegado.slot, itemId);
      onAssignHotbarSlot(slot, pegado.itemId);
      setTrocaMensagem(
        itemId
          ? `Trocou ${nomeItem(pegado.itemId)} (barra #${pegado.slot + 1}) com ${nomeItem(itemId)} (barra #${slot + 1}).`
          : `Moveu ${nomeItem(pegado.itemId)} pra barra #${slot + 1}.`,
      );
      setPegado(null);
      return;
    }
    if (pegado.origem === 'esquerda') {
      const deslocado = itemId;
      hotbar.forEach((id, idx) => {
        if (idx !== slot && id === pegado.itemId) onAssignHotbarSlot(idx, 0);
      });
      onAssignHotbarSlot(slot, pegado.itemId);
      onAssignOffhand(deslocado);
      setTrocaMensagem(
        deslocado
          ? `Trocou ${nomeItem(pegado.itemId)} (mão esquerda) com ${nomeItem(deslocado)} (barra #${slot + 1}).`
          : `Moveu ${nomeItem(pegado.itemId)} da mão esquerda pra barra #${slot + 1}.`,
      );
      setPegado(null);
      return;
    }
    // pegado da mochila, tocou num slot da barra: troca/move
    const deslocado = colocarNaBarra(slot, pegado.itemId);
    setTrocaMensagem(
      deslocado
        ? `Trocou: ${nomeItem(pegado.itemId)} foi pra barra #${slot + 1} e ${nomeItem(deslocado)} voltou pra mochila.`
        : `Moveu ${nomeItem(pegado.itemId)} da mochila pra barra #${slot + 1}.`,
    );
    setPegado(null);
  };
  const tocarEsquerda = () => {
    if (!pegado) {
      if (!offhandItem) return;
      setPegado({ origem: 'esquerda', itemId: offhandItem });
      setTrocaMensagem(`Pegou ${nomeItem(offhandItem)} da mão esquerda — toca na mochila ou na barra pra trocar.`);
      return;
    }
    if (pegado.origem === 'esquerda') {
      setPegado(null);
      setTrocaMensagem(null);
      return;
    }
    if (pegado.origem === 'barra' && pegado.slot !== undefined) {
      const deslocado = offhandItem || 0;
      onAssignHotbarSlot(pegado.slot, deslocado);
      onAssignOffhand(pegado.itemId);
      setTrocaMensagem(
        deslocado
          ? `Trocou ${nomeItem(pegado.itemId)} (barra #${pegado.slot + 1}) com ${nomeItem(deslocado)} (mão esquerda).`
          : `Moveu ${nomeItem(pegado.itemId)} da barra #${pegado.slot + 1} pra mão esquerda.`,
      );
      setPegado(null);
      return;
    }
    const deslocado = colocarNaEsquerda(pegado.itemId);
    setTrocaMensagem(
      deslocado
        ? `Trocou: ${nomeItem(pegado.itemId)} foi pra mão esquerda e ${nomeItem(deslocado)} voltou pra mochila.`
        : `Moveu ${nomeItem(pegado.itemId)} da mochila pra mão esquerda.`,
    );
    setPegado(null);
  };

  // --- Grade de montar receita ---
  const tamanhoGrade = mesaConstrucao ? 3 : 2;
  const celulasGrade = mesaConstrucao ? [0, 1, 2, 3, 4, 5, 6, 7, 8] : [0, 1, 3, 4];
  const naGrade = (id: number) =>
    celulasGrade.reduce((soma, idx) => {
      const c = grade[idx];
      return soma + (c && c.id === id ? c.count : 0);
    }, 0);
  const disponivel = (id: number) =>
    creativeMode ? PILHA_MAXIMA : Math.max(0, (inventory[id] || 0) - naGrade(id));
  const receitaDaGrade = (() => {
    const postos = new Map<number, number>();
    for (const idx of celulasGrade) {
      const c = grade[idx];
      if (c) postos.set(c.id, (postos.get(c.id) || 0) + c.count);
    }
    if (postos.size === 0) return null;
    // Forma desenhada na grade (1 item por quadradinho), recortada
    // nas bordas - receitas com formaGrade (mesmos ingredientes de
    // outra) so valem no formato certo, igual ao Minecraft.
    const celulas: { r: number; c: number; id: number }[] = [];
    let formaValida = true;
    for (const idx of celulasGrade) {
      const cel = grade[idx];
      if (!cel) continue;
      if (cel.count !== 1) formaValida = false;
      celulas.push({ r: Math.floor(idx / 3), c: idx % 3, id: cel.id });
    }
    const desenhos: string[] = [];
    if (formaValida && celulas.length) {
      const r0 = Math.min(...celulas.map((x) => x.r));
      const c0 = Math.min(...celulas.map((x) => x.c));
      const r1 = Math.max(...celulas.map((x) => x.r));
      const c1 = Math.max(...celulas.map((x) => x.c));
      const montar = (espelhar: boolean) => {
        const linhas: string[] = [];
        for (let r = r0; r <= r1; r++) {
          let linha = '';
          for (let c = c0; c <= c1; c++) {
            const cc = espelhar ? c0 + c1 - c : c;
            const cel = celulas.find((x) => x.r === r && x.c === cc);
            linha += cel ? `#${cel.id};` : '.';
          }
          linhas.push(linha);
        }
        return linhas.join('/');
      };
      desenhos.push(montar(false), montar(true));
    }
    const formaBate = (rec: CraftingRecipe) => {
      if (!rec.formaGrade) return true;
      const esperado = rec.formaGrade
        .map((linha) => [...linha].map((ch) => (ch === '.' ? '.' : `#${rec.ingredients[Number(ch) - 1].blockId};`)).join(''))
        .join('/');
      return desenhos.includes(esperado);
    };
    // Receita EXATA primeiro (vezes = 1): 4 madeiras na grade 2x2 e a
    // Mesa de Construcao, NAO 2 receitas de graveto. O craft em massa
    // roubava a mesa porque graveto (2 madeiras) vem antes na lista e
    // 4/2 = 2 receitas inteiras - foi o "tirou o craft da mesa".
    // Receita COM forma desenhada que bate ganha da sem forma com os
    // mesmos ingredientes: 6 tábuas em escadinha é Telhado de
    // Madeira (não Porta) e 2 tábuas lado a lado é Placa de Pressão
    // (não Gravetos). Empilhado num quadradinho continua o de sempre.
    for (const comForma of [true, false]) {
      for (const rec of CRAFTING_RECIPES) {
        if (Boolean(rec.formaGrade) !== comForma) continue;
        if (rec.ingredients.length !== postos.size) continue;
        if (!rec.ingredients.every((ing) => postos.get(ing.blockId) === ing.count)) continue;
        if (rec.formaGrade && !formaBate(rec)) continue;
        return { rec, vezes: 1 };
      }
    }
    // Craft em massa: pilha na grade vale varias receitas de uma vez
    // (64 troncos = 64 receitas = 256 madeiras), igual ao Minecraft.
    // Receita com forma desenhada continua 1 por quadradinho.
    for (const rec of CRAFTING_RECIPES) {
      if (rec.ingredients.length !== postos.size) continue;
      if (rec.formaGrade) continue;
      const vezes = postos.get(rec.ingredients[0].blockId)! / rec.ingredients[0].count;
      if (
        Number.isInteger(vezes) &&
        vezes > 1 &&
        rec.ingredients.every((ing) => postos.get(ing.blockId) === ing.count * vezes)
      ) {
        return { rec, vezes };
      }
    }
    return null;
  })();
  const tocarCelula = (idx: number) => {
    setGrade((prev) => {
      const next = [...prev];
      const cel = next[idx];
      if (itemSelecionado && disponivel(itemSelecionado) > 0 && (!cel || cel.id === itemSelecionado)) {
        next[idx] = { id: itemSelecionado, count: (cel?.count || 0) + 1 };
      } else if (cel) {
        next[idx] = cel.count > 1 ? { ...cel, count: cel.count - 1 } : null;
      }
      return next;
    });
  };
  const fabricarDaGrade = () => {
    if (!receitaDaGrade) return;
    const { rec, vezes } = receitaDaGrade;
    // Só comemora/limpa a grade se fabricou de verdade (ingrediente
    // pode ter sido gasto fora da grade entre montar e tocar).
    if (!onCraft(rec, vezes)) {
      setCraftMessage('Falta ingrediente na mochila para fabricar isso agora.');
      return;
    }
    setGrade(Array(9).fill(null));
    setCraftMessage(
      vezes > 1
        ? `Fabricado na grade: ${rec.name} x${vezes} receitas de uma vez!`
        : `Fabricado na grade: ${rec.name}!`,
    );
    // Armadura/conjunto: quem equipa é o handleCraft (App), uma vez
    // só. Equipar aqui de novo consumia um segundo conjunto.
    if (rec.outputBlockId) {
      const info = getItemInfo(rec.outputBlockId);
      if (!info?.armorSet && !(info?.kind === 'armor' && info.armorSlot)) {
        onAssignHotbarSlot(activeSlot, rec.outputBlockId);
      }
    }
    if (rec.spawnVehicle) onClose();
  };

  // --- Guia de craft: desenho da receita na grade ---
  const desenhoDaReceita = (rec: CraftingRecipe) => {
    if (rec.formaGrade) {
      const linhas = rec.formaGrade;
      const cols = Math.max(...linhas.map((l) => l.length));
      const tamanho = Math.max(linhas.length, cols) > 2 ? 3 : 2;
      const celulas: ({ id: number; count: number } | null)[] = Array(tamanho * tamanho).fill(null);
      linhas.forEach((linha, r) => {
        [...linha].forEach((ch, c) => {
          if (ch !== '.') celulas[r * tamanho + c] = { id: rec.ingredients[Number(ch) - 1].blockId, count: 1 };
        });
      });
      return { tamanho, celulas };
    }
    const total = rec.ingredients.reduce((soma, ing) => soma + ing.count, 0);
    if (total <= 9) {
      // Desenho expandido, 1 item por quadradinho (4 madeiras = 2x2).
      const tamanho = total <= 4 ? 2 : 3;
      const celulas: ({ id: number; count: number } | null)[] = Array(tamanho * tamanho).fill(null);
      let i = 0;
      for (const ing of rec.ingredients) {
        for (let k = 0; k < ing.count; k++) celulas[i++] = { id: ing.blockId, count: 1 };
      }
      return { tamanho, celulas };
    }
    if (rec.ingredients.length <= 9) {
      // Receita grande: um quadradinho por ingrediente, com a quantidade.
      const tamanho = rec.ingredients.length <= 4 ? 2 : 3;
      const celulas: ({ id: number; count: number } | null)[] = Array(tamanho * tamanho).fill(null);
      rec.ingredients.forEach((ing, i) => {
        celulas[i] = { id: ing.blockId, count: ing.count };
      });
      return { tamanho, celulas };
    }
    return null; // receita gigante (barco/lancha): so a lista de ingredientes
  };
  const temIngredientes = (rec: CraftingRecipe) =>
    creativeMode || rec.ingredients.every((ing) => (inventory[ing.blockId] || 0) >= ing.count);
  const montarNaGrade = (rec: CraftingRecipe) => {
    const desenho = desenhoDaReceita(rec);
    if (!desenho) return;
    if (desenho.tamanho > tamanhoGrade) {
      setCraftMessage(`"${rec.name}" precisa da grade 3x3: coloca a Mesa de Construção no mundo e abre ela.`);
      return;
    }
    if (!temIngredientes(rec)) {
      setCraftMessage(`Falta ingrediente para "${rec.name}" — olha a lista do guia.`);
      return;
    }
    const nova: ({ id: number; count: number } | null)[] = Array(9).fill(null);
    desenho.celulas.forEach((cel, i) => {
      if (!cel) return;
      const r = Math.floor(i / desenho.tamanho);
      const c = i % desenho.tamanho;
      nova[r * 3 + c] = { ...cel };
    });
    // Receita de um ingrediente so (tronco -> madeira): monta a
    // pilha inteira que ele tem, ate 64, para craftar tudo de uma vez.
    // So receita de 1 item por vez (tronco -> madeira) monta a pilha;
    // receita de 4 madeiras (mesa) fica no desenho 2x2, senao com
    // 5 madeiras no inventario o montar quebrava a receita.
    if (rec.ingredients.length === 1 && rec.ingredients[0].count === 1 && !rec.formaGrade) {
      const ing = rec.ingredients[0];
      const pilha = creativeMode ? PILHA_MAXIMA : Math.min(PILHA_MAXIMA, inventory[ing.blockId] || 0);
      if (pilha > ing.count) nova[0] = { id: ing.blockId, count: pilha };
    }
    setGrade(nova);
    setCraftMessage(`Montado na grade: ${rec.name} — agora toca no resultado para fabricar!`);
  };
  const semAcento = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const receitasGuia = CRAFTING_RECIPES.filter((rec) => {
    if (categoriaGuia !== 'todas' && rec.category !== categoriaGuia) return false;
    const busca = semAcento(buscaGuia.trim());
    if (!busca) return true;
    const texto = semAcento(
      `${rec.name} ${rec.description} ${rec.ingredients.map((ing) => nomeItem(ing.blockId)).join(' ')}`,
    );
    return texto.includes(busca);
  });
  const receitaGuia = CRAFTING_RECIPES.find((rec) => rec.id === receitaGuiaId) || receitasGuia[0] || null;
  const desenhoGuia = receitaGuia ? desenhoDaReceita(receitaGuia) : null;

  const vidaPct = Math.max(0, Math.min(100, Math.round((vida / Math.max(1, vidaMax)) * 100)));
  const fomePct = Math.max(0, Math.min(100, Math.round((fome / Math.max(1, fomeMax)) * 100)));
  // Nivel de XP igual Minecraft (matar mob/animal, mob-trap).
  const nivelJogador = xpJogador?.nivel ?? 0;
  const nivelPct = Math.round(((xpJogador?.xp ?? 0) / (7 + nivelJogador * 2)) * 100);
  const totalDefense =
    (getItemInfo(armor.helmet)?.defense || 0) +
    (getItemInfo(armor.chestplate)?.defense || 0) +
    (getItemInfo(armor.leggings)?.defense || 0) +
    (getItemInfo(armor.boots)?.defense || 0) +
    (getItemInfo(offhandItem)?.kind === 'shield' ? getItemInfo(offhandItem)?.defense || 0 : 0);
  const defesaPct = Math.max(0, Math.min(100, Math.round((totalDefense / 37) * 100)));

  // --- Livro de Construção + Livro de Farms ---
  const renderLivroEstruturas = (livro: LivroEstrutura) => {
    const lista = estruturasDoLivro(livro);
    const escolhida = lista.find((e) => e.id === estruturaId) || lista[0];
    const faltando = escolhida.materiais.filter(
      (m) => !creativeMode && (inventory[m.itemId] || 0) < m.quantidade,
    );
    return (
      <div className="space-y-4">
        <div className="rounded-lg border border-amber-400/30 bg-amber-500/10 p-3">
          <div className="text-sm font-bold text-amber-200">
            {livro === 'construcao' ? '📕 Livro de Construção' : '📗 Livro de Farms'}
          </div>
          <div className="mt-1 text-xs text-slate-300">
            Escolhe uma estrutura, confere os materiais e toca em
            <b> Ver planta no terreno</b>. A planta fantasma nítida aparece
            na sua frente igual ao Minecraft Java: fixa a planta e
            <b> constrói bloco por bloco seguindo o fantasma</b> — ele some
            onde você colocar certo e mostra o que ainda falta. Nada se
            constrói sozinho{creativeMode ? ' (no Criativo os blocos são grátis)' : ''}.
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {lista.map((e) => {
            const ativa = e.id === escolhida.id;
            const falta = e.materiais.some(
              (m) => !creativeMode && (inventory[m.itemId] || 0) < m.quantidade,
            );
            return (
              <button
                key={e.id}
                onClick={() => setEstruturaId(e.id)}
                className={`rounded-lg border p-2.5 text-left transition-colors ${
                  ativa
                    ? 'border-amber-300 bg-amber-500/20'
                    : 'border-white/10 bg-slate-950/70 hover:bg-white/5'
                }`}
              >
                <div className="text-2xl">{e.emoji}</div>
                <div className="mt-1 text-xs font-bold text-white">{e.nome}</div>
                <div className="text-[11px] text-slate-400">
                  {e.largura}x{e.profundidade} · altura {e.altura}
                </div>
                <div className={`text-[11px] font-semibold ${falta ? 'text-red-300' : 'text-emerald-300'}`}>
                  {creativeMode ? 'Grátis no Criativo' : falta ? 'Falta material' : 'Tem tudo!'}
                </div>
              </button>
            );
          })}
        </div>
        <div className="grid gap-3 rounded-lg border border-white/10 bg-slate-950/70 p-3 sm:grid-cols-2">
          <div>
            <div className="text-base font-bold text-white">
              {escolhida.emoji} {escolhida.nome}
            </div>
            <p className="mt-1 text-xs text-slate-300">{escolhida.descricao}</p>
            <div className="mt-2 text-[11px] font-semibold text-slate-400">
              Prévia de cima (D = porta/portão, ^ = telhado, ~ = água, * = planta):
            </div>
            <pre className="mt-1 overflow-x-auto rounded bg-black/50 p-2 font-mono text-[11px] leading-tight text-amber-200">
              {escolhida.previa.join('\n')}
            </pre>
          </div>
          <div>
            <div className="text-sm font-bold text-white">Materiais para construir</div>
            <div className="mt-2 max-h-56 space-y-1 overflow-y-auto pr-1">
              {escolhida.materiais.map((m) => {
                const tem = inventory[m.itemId] || 0;
                const ok = creativeMode || tem >= m.quantidade;
                return (
                  <div
                    key={m.itemId}
                    className={`flex items-center justify-between gap-2 rounded px-2 py-1 text-xs ${
                      ok ? 'bg-emerald-500/10 text-emerald-200' : 'bg-red-500/10 text-red-200'
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      <ItemIcon itemId={m.itemId} sizeClass="h-5 w-5" />
                      {nomeItem(m.itemId)}
                    </span>
                    <span className="font-bold">
                      {creativeMode ? `x${m.quantidade}` : `${tem}/${m.quantidade}`}
                    </span>
                  </div>
                );
              })}
            </div>
            <button
              onClick={() => onPreviaEstrutura?.(escolhida)}
              className="mt-3 w-full rounded-lg bg-emerald-600 px-3 py-2.5 text-sm font-bold text-white hover:bg-emerald-500"
            >
              👀 Ver planta no terreno
            </button>
            {!creativeMode && faltando.length > 0 && (
              <div className="mt-2 text-center text-[11px] text-red-300">
                Ainda falta material — dá para fixar a planta e ir
                construindo conforme juntar os blocos (ou no Criativo).
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/80 p-1.5 sm:p-3">
      <div className="relative flex h-[97dvh] w-full max-w-6xl overflow-hidden rounded-2xl border-2 border-sky-400/70 bg-[#0a1628] text-slate-100 shadow-[0_0_35px_rgba(56,189,248,0.35)]">
        {/* X vermelho de fechar, igual a imagem */}
        <button
          onClick={onClose}
          aria-label="Fechar menu"
          className="absolute right-2 top-2 z-20 flex h-10 w-10 items-center justify-center rounded-lg border-2 border-red-300/70 bg-red-600 text-white shadow-lg transition-transform hover:scale-105"
        >
          <X className="h-6 w-6" strokeWidth={3} />
        </button>
        {/* Menu vertical da esquerda (sem nome/logo) */}
        <nav className="flex w-[132px] shrink-0 flex-col gap-1.5 overflow-y-auto border-r-2 border-sky-400/40 bg-[#0d1d38] p-2 sm:w-[168px]">
          {abasPrincipais.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex min-h-[46px] items-center gap-2 rounded-xl border-2 px-2.5 py-2 text-left text-[13px] font-bold transition-all sm:text-sm ${
                  active
                    ? 'border-sky-300 bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-[0_0_16px_rgba(56,189,248,0.75)]'
                    : 'border-sky-400/25 bg-slate-900/80 text-slate-200 hover:border-sky-300/60 hover:bg-slate-800'
                }`}
              >
                <Icon className={`h-6 w-6 shrink-0 ${active ? 'text-white' : 'text-sky-300'}`} />
                <span className="leading-tight">{t.label}</span>
              </button>
            );
          })}
          <div className="my-1 border-t border-sky-400/25" />
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-1.5 rounded-lg border px-2 py-1.5 text-left text-[11px] font-semibold transition-colors ${
                  active
                    ? 'border-sky-300 bg-sky-500/30 text-white'
                    : 'border-white/10 bg-slate-950/60 text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0 text-sky-300" />
                <span className="leading-tight">{t.label}</span>
              </button>
            );
          })}
          <button
            onClick={onToggleCreative}
            title="Alternar entre Sobrevivência e Criativo (2x Espaço para voar)"
            className={`mt-auto rounded-lg border px-2 py-2 text-[11px] font-bold transition-colors ${
              creativeMode
                ? 'border-sky-400 bg-sky-500/25 text-sky-200'
                : 'border-amber-400/50 bg-amber-500/15 text-amber-200'
            }`}
          >
            {creativeMode ? 'Criativo (Voar)' : 'Sobrevivência'}
          </button>
        </nav>
        {/* Centro */}
        <div className="flex min-w-0 flex-1 flex-col">
        {/* Content */}
        <div className="min-h-0 flex-1 overflow-y-auto p-2.5 pr-12 sm:p-3.5 sm:pr-14">
          {tab === 'crafting' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-slate-950/70 p-3">
                <div>
                  <div className="text-sm font-semibold text-white">
                    {mesaConstrucao ? '🪵 Mesa de Construção — grade 3x3' : '🎒 Inventário — grade 2x2'}
                  </div>
                  <div className="text-xs text-slate-400">
                    {mesaConstrucao
                      ? 'Monta a receita nos quadradinhos com os mesmos itens do jogo e toca no resultado para fabricar.'
                      : 'Grade pequena do inventário. Para a grade 3x3, faz a Mesa de Construção com 4 madeiras, coloca no mundo e abre ela.'}
                  </div>
                </div>
                {craftMessage && (
                  <div className="rounded-md bg-emerald-600/25 px-3 py-1 text-xs font-semibold text-emerald-300">
                    {craftMessage}
                  </div>
                )}
              </div>

              {/* Grade de montar receita + inventário em quadradinhos */}
              <div className="grid grid-cols-1 gap-3 rounded-2xl border border-amber-400/30 bg-gradient-to-br from-amber-950/60 via-slate-950/85 to-emerald-950/50 p-3 min-[980px]:grid-cols-[auto_1fr] min-[980px]:p-4">
                <div className="flex items-center justify-center gap-3">
                  <div
                    className="grid gap-1.5 rounded-xl border border-amber-200/25 bg-[#3a2413]/80 p-2 shadow-inner"
                    style={{ gridTemplateColumns: `repeat(${tamanhoGrade}, minmax(0,1fr))` }}
                  >
                    {celulasGrade.map((idx) => {
                      const cel = grade[idx];
                      const info = cel ? getItemInfo(cel.id) : null;
                      return (
                        <button
                          key={idx}
                          onClick={() => tocarCelula(idx)}
                          title={info ? `${info.name} x${cel!.count} — toca para pôr/tirar` : 'Quadradinho vazio — seleciona um item e toca aqui'}
                          className={`relative flex h-12 w-12 items-center justify-center rounded-lg border-2 transition-colors sm:h-14 sm:w-14 ${
                            cel
                              ? 'border-amber-300/70 bg-amber-400/15'
                              : 'border-white/15 bg-slate-900/80 hover:border-amber-300/50'
                          }`}
                        >
                          {cel && <ItemIcon itemId={cel.id} sizeClass="h-8 w-8" />}
                          {cel && cel.count > 1 && (
                            <span className="font-mono-hud absolute bottom-0.5 right-1 text-[11px] font-black text-amber-200">
                              {cel.count}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex flex-col items-center gap-1.5">
                    <ArrowRight className="h-6 w-6 text-amber-300" />
                    <button
                      onClick={fabricarDaGrade}
                      disabled={!receitaDaGrade}
                      title={receitaDaGrade ? `Fabricar: ${receitaDaGrade.rec.name}${receitaDaGrade.vezes > 1 ? ` x${receitaDaGrade.vezes}` : ''}` : 'Monta uma receita na grade'}
                      className={`relative flex h-16 w-16 items-center justify-center rounded-xl border-2 transition-all sm:h-[4.5rem] sm:w-[4.5rem] ${
                        receitaDaGrade
                          ? 'border-emerald-300 bg-emerald-500/25 shadow-[0_0_18px_rgba(52,211,153,0.45)] hover:scale-105'
                          : 'cursor-not-allowed border-white/10 bg-slate-900/70 opacity-60'
                      }`}
                    >
                      {receitaDaGrade?.rec.outputBlockId ? (
                        <ItemIcon itemId={receitaDaGrade.rec.outputBlockId} sizeClass="h-10 w-10" />
                      ) : (
                        <Hammer className="h-7 w-7 text-slate-500" />
                      )}
                      {receitaDaGrade && (receitaDaGrade.rec.outputCount || 1) * receitaDaGrade.vezes > 1 && (
                        <span className="font-mono-hud absolute bottom-0.5 right-1.5 text-xs font-black text-emerald-200">
                          x{(receitaDaGrade.rec.outputCount || 1) * receitaDaGrade.vezes}
                        </span>
                      )}
                    </button>
                    <span className="max-w-[7rem] text-center text-[10px] font-semibold leading-tight text-slate-300">
                      {receitaDaGrade ? `${receitaDaGrade.rec.name}${receitaDaGrade.vezes > 1 ? ` (${receitaDaGrade.vezes}x)` : ''}` : 'resultado'}
                    </span>
                    <button
                      onClick={() => setGrade(Array(9).fill(null))}
                      className="rounded-md border border-white/15 px-2 py-0.5 text-[10px] font-semibold text-slate-300 hover:bg-white/10"
                    >
                      Limpar grade
                    </button>
                    <button
                      onClick={() => {
                        if (!itemSelecionado) return;
                        const qtd = Math.min(PILHA_MAXIMA, disponivel(itemSelecionado) + naGrade(itemSelecionado));
                        if (qtd <= 0) return;
                        setGrade((prev) => {
                          const next = [...prev];
                          const idx = celulasGrade.find((i) => !next[i] || next[i]!.id === itemSelecionado);
                          if (idx === undefined) return prev;
                          next[idx] = { id: itemSelecionado, count: qtd };
                          return next;
                        });
                      }}
                      disabled={!itemSelecionado}
                      title="Põe a pilha inteira do item selecionado num quadradinho (ex: 64 troncos = 256 madeiras)"
                      className="rounded-md border border-sky-400/40 bg-sky-500/15 px-2 py-0.5 text-[10px] font-bold text-sky-200 hover:bg-sky-500/30 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      📦 Pilha inteira
                    </button>
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-white">🎒 Teus itens — toca num item, depois nos quadradinhos</span>
                    {itemSelecionado > 0 && (
                      <span className="rounded bg-amber-500/25 px-2 py-0.5 text-[11px] font-bold text-amber-200">
                        Na mão: {getItemInfo(itemSelecionado)?.name}
                      </span>
                    )}
                  </div>
                  {ownedIds.length === 0 && !creativeMode ? (
                    <div className="rounded-lg border border-dashed border-white/15 bg-slate-950/50 px-3 py-2 text-xs text-slate-400">
                      Inventário vazio. Quebra uma árvore: 1 tronco vira 4 madeiras, e 4 madeiras fazem a Mesa de Construção!
                    </div>
                  ) : (
                    <div className="flex max-h-40 flex-wrap gap-1.5 overflow-y-auto pr-1">
                      {(creativeMode ? allEquipableIds : ownedIds).map((id) => {
                        const info = getItemInfo(id);
                        if (!info) return null;
                        const livre = disponivel(id);
                        return (
                          <button
                            key={id}
                            onClick={() => setItemSelecionado(itemSelecionado === id ? 0 : id)}
                            title={`${info.name} — ${creativeMode ? '∞' : livre} livre(s)`}
                            className={`relative flex h-11 w-11 items-center justify-center rounded-lg border-2 transition-colors ${
                              itemSelecionado === id
                                ? 'border-amber-300 bg-amber-400/25'
                                : 'border-white/12 bg-slate-900/85 hover:border-white/35'
                            } ${livre <= 0 ? 'opacity-40' : ''}`}
                          >
                            <ItemIcon itemId={id} sizeClass="h-7 w-7" />
                            <span className="font-mono-hud absolute bottom-0 right-0.5 text-[9px] font-black text-emerald-300">
                              {creativeMode ? '∞' : livre}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                  <p className="mt-1.5 text-[11px] text-slate-400">
                    Exemplo: põe <b className="text-amber-200">4 madeiras</b> na grade e sai a <b className="text-amber-200">Mesa de Construção</b>.
                    Tocar num quadradinho com outro item selecionado tira 1 dele. É só na grade, igual ao Minecraft. Não sabe uma receita? Olha o 📖 Guia de Craft aqui embaixo: ele mostra o desenho na grade. Receita com formato (picareta, machado, peitoral, calça) monta no desenho certo, 1 item por quadradinho.
                  </p>
                </div>
              </div>

              {/* Guia de craft: livro de receitas com o desenho na grade */}
              <div className="rounded-2xl border border-sky-400/30 bg-gradient-to-br from-sky-950/60 via-slate-950/85 to-amber-950/40 p-3 sm:p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold text-white">📖 Guia de Craft — como fazer cada item</div>
                    <div className="text-xs text-slate-400">
                      Toca num item para ver o desenho na grade. O guia só ensina: quem monta e fabrica na grade é você.
                    </div>
                    <div className="mt-1 text-xs text-amber-200">
                      ⛏️ Minério igual ao Minecraft: carvão e ferro só dropam com <b>picareta de pedra</b> ou melhor,
                      ouro com <b>picareta de ferro</b> ou melhor, e diamante, topázio, opala, citrino e quartzo rosa
                      só com <b>picareta de diamante</b> ou melhor. Picareta fraca quebra devagar e não dropa nada!
                      Os veios ficam espalhados pela caverna, e os raros só bem no fundo.
                    </div>
                  </div>
                  <input
                    value={buscaGuia}
                    onChange={(e) => setBuscaGuia(e.target.value)}
                    placeholder="🔎 Buscar item... (porta, picareta, cama)"
                    className="w-full rounded-lg border border-white/15 bg-slate-900 px-3 py-2 text-sm text-white placeholder:text-slate-500 sm:w-72"
                  />
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {[
                    ['todas', 'Todas'],
                    ['materiais', '🪵 Materiais'],
                    ['equipamentos', '⛏️ Equipamentos'],
                    ['armaduras', '🛡️ Armaduras'],
                    ['especiais', '✨ Especiais'],
                    ['veiculos', '⛵ Barcos e Lanchas'],
                  ].map(([id, label]) => (
                    <button
                      key={id}
                      onClick={() => setCategoriaGuia(id)}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors ${
                        categoriaGuia === id ? 'bg-sky-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                  <span className="ml-auto self-center text-[11px] text-slate-400">{receitasGuia.length} receita(s)</span>
                </div>

                {receitaGuia && (
                  <div className="mt-3 grid grid-cols-1 gap-3 rounded-xl border border-white/10 bg-slate-950/70 p-3 sm:grid-cols-[auto_1fr]">
                    <div className="flex items-center justify-center gap-3">
                      {desenhoGuia ? (
                        <div
                          className="grid gap-1.5 rounded-xl border border-sky-200/25 bg-[#132238]/80 p-2 shadow-inner"
                          style={{ gridTemplateColumns: `repeat(${desenhoGuia.tamanho}, minmax(0,1fr))` }}
                        >
                          {desenhoGuia.celulas.map((cel, i) => (
                            <div
                              key={i}
                              title={cel ? nomeItem(cel.id) : 'vazio'}
                              className={`relative flex h-11 w-11 items-center justify-center rounded-lg border-2 sm:h-12 sm:w-12 ${
                                cel ? 'border-sky-300/70 bg-sky-400/15' : 'border-white/10 bg-slate-900/80'
                              }`}
                            >
                              {cel && <ItemIcon itemId={cel.id} sizeClass="h-7 w-7" />}
                              {cel && cel.count > 1 && (
                                <span className="font-mono-hud absolute bottom-0.5 right-1 text-[11px] font-black text-sky-200">
                                  {cel.count}
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="max-w-[10rem] text-center text-[11px] text-slate-400">
                          Receita grande de barco/lancha: junta todos os ingredientes da lista.
                        </div>
                      )}
                      <div className="flex flex-col items-center gap-1.5">
                        <ArrowRight className="h-6 w-6 text-sky-300" />
                        <div className="relative flex h-14 w-14 items-center justify-center rounded-xl border-2 border-emerald-300/70 bg-emerald-500/20">
                          {receitaGuia.outputBlockId ? (
                            <ItemIcon itemId={receitaGuia.outputBlockId} sizeClass="h-9 w-9" />
                          ) : (
                            <Anchor className="h-8 w-8 text-emerald-300" />
                          )}
                          {(receitaGuia.outputCount || 1) > 1 && (
                            <span className="font-mono-hud absolute bottom-0.5 right-1.5 text-xs font-black text-emerald-200">
                              x{receitaGuia.outputCount}
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] font-semibold text-slate-300">
                          grade {desenhoGuia ? `${desenhoGuia.tamanho}x${desenhoGuia.tamanho}` : '—'}
                        </span>
                      </div>
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-white">{receitaGuia.name}</div>
                      <p className="mt-0.5 text-xs text-slate-400">{receitaGuia.description}</p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {receitaGuia.ingredients.map((ing) => {
                          const tem = creativeMode ? ing.count : inventory[ing.blockId] || 0;
                          const ok = tem >= ing.count;
                          return (
                            <span
                              key={ing.blockId}
                              className={`flex items-center gap-1.5 rounded-lg border px-2 py-1 text-[11px] font-semibold ${
                                ok
                                  ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                                  : 'border-red-400/40 bg-red-500/10 text-red-200'
                              }`}
                            >
                              <ItemIcon itemId={ing.blockId} sizeClass="h-5 w-5" />
                              {nomeItem(ing.blockId)}: {creativeMode ? '∞' : tem}/{ing.count} {ok ? '✓' : '✗'}
                            </span>
                          );
                        })}
                      </div>
                      {desenhoGuia && desenhoGuia.tamanho > tamanhoGrade ? (
                        <p className="mt-2 text-[11px] font-semibold text-amber-300">
                          ⚠️ Precisa da grade 3x3: faz a Mesa de Construção (4 madeiras), coloca no mundo e abre ela.
                        </p>
                      ) : desenhoGuia ? (
                        <button
                          onClick={() => montarNaGrade(receitaGuia)}
                          disabled={!temIngredientes(receitaGuia)}
                          className={`mt-2.5 rounded-lg px-4 py-2 text-xs font-black transition-all ${
                            temIngredientes(receitaGuia)
                              ? 'bg-sky-600 text-white shadow-[0_0_14px_rgba(56,189,248,0.45)] hover:bg-sky-500'
                              : 'cursor-not-allowed bg-slate-800 text-slate-500'
                          }`}
                        >
                          🧩 Montar na grade (eu fabrico depois)
                        </button>
                      ) : null}
                    </div>
                  </div>
                )}

                <div className="mt-3 grid max-h-72 grid-cols-2 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-3 lg:grid-cols-4">
                  {receitasGuia.map((rec) => {
                    const pode = temIngredientes(rec);
                    const ativa = receitaGuia?.id === rec.id;
                    return (
                      <button
                        key={rec.id}
                        onClick={() => setReceitaGuiaId(rec.id)}
                        title={rec.description}
                        className={`flex items-center gap-2 rounded-lg border-2 px-2 py-1.5 text-left transition-colors ${
                          ativa
                            ? 'border-sky-300 bg-sky-500/25'
                            : 'border-white/10 bg-slate-900/85 hover:border-white/35'
                        }`}
                      >
                        {rec.outputBlockId ? (
                          <ItemIcon itemId={rec.outputBlockId} sizeClass="h-7 w-7 shrink-0" />
                        ) : (
                          <Anchor className="h-7 w-7 shrink-0 text-slate-300" />
                        )}
                        <span className="min-w-0 flex-1 truncate text-[11px] font-semibold text-slate-100">{rec.name}</span>
                        <span title={pode ? 'Você tem os ingredientes' : 'Falta ingrediente'} className="shrink-0 text-[10px]">
                          {pode ? '🟢' : '⚪'}
                        </span>
                      </button>
                    );
                  })}
                  {receitasGuia.length === 0 && (
                    <div className="col-span-full rounded-lg border border-dashed border-white/15 px-3 py-3 text-center text-xs text-slate-400">
                      Nenhum item com esse nome. Tenta "porta", "picareta", "cama", "arco"...
                    </div>
                  )}
                </div>
                <p className="mt-2 text-[11px] text-slate-400">
                  🟢 = você já tem os ingredientes. Funciona com toque, mouse e a setinha do controle Bluetooth.
                </p>
                {/* Fornalha: carne crua esquenta e vira comida boa */}
                <div className="mt-3 rounded-xl border border-orange-400/30 bg-orange-950/30 p-3">
                  <div className="text-xs font-bold text-orange-200">🔥 Na fornalha — funde minério e assa comida</div>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    Põe na fornalha com carvão ou madeira: minério vira barra/gema e comida crua assa. Comida também assa na churrasqueira 🍖:
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {FURNACE_RECIPES.filter((rec) => {
                      const busca = semAcento(buscaGuia.trim());
                      if (!busca) return true;
                      return semAcento(`${nomeItem(rec.inputId)} ${rec.label}`).includes(busca);
                    }).map((rec) => (
                      <span
                        key={rec.inputId}
                        className="flex items-center gap-1.5 rounded-lg border border-orange-400/25 bg-slate-950/70 px-2 py-1 text-[11px] font-semibold text-slate-200"
                      >
                        <ItemIcon itemId={rec.inputId} sizeClass="h-5 w-5" />
                        {nomeItem(rec.inputId)}
                        <ArrowRight className="h-3.5 w-3.5 text-orange-300" />
                        <ItemIcon itemId={rec.outputId} sizeClass="h-5 w-5" />
                        {rec.label}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

            </div>
          )}

          {tab === 'construcao' && renderLivroEstruturas('construcao')}
          {tab === 'farms' && renderLivroEstruturas('farms')}
          {tab === 'encantamento' && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-violet-400/40 bg-gradient-to-br from-violet-950/70 via-slate-950/85 to-amber-950/50 p-4 text-center">
                <div className="text-4xl">✨📖✨</div>
                <h3 className="font-display mt-2 text-base font-bold text-white">Mesa de Encantamento</h3>
                <p className="mx-auto mt-1 max-w-md text-xs text-slate-300">
                  Encanta você igual ao espírito do Minecraft: <b className="text-violet-200">dano dobrado</b> e{' '}
                  <b className="text-violet-200">velocidade</b> por 3 minutos, com cura leve. Custa{' '}
                  <b className="text-amber-200">1 Topázio</b> (você tem {inventory[142] || 0}).
                </p>
                <button
                  onClick={() => onEncantar?.()}
                  disabled={!creativeMode && (inventory[142] || 0) < 1}
                  className={`mt-3 rounded-xl px-5 py-2.5 text-sm font-black transition-all ${
                    creativeMode || (inventory[142] || 0) >= 1
                      ? 'bg-violet-600 text-white shadow-[0_0_18px_rgba(167,139,250,0.55)] hover:bg-violet-500'
                      : 'cursor-not-allowed bg-slate-800 text-slate-500'
                  }`}
                >
                  ✨ Encantar (1 Topázio)
                </button>
                <p className="mt-2 text-[11px] text-slate-400">
                  Sem mesa ainda? Faz na grade 3x3 da Mesa de Construção: 4 basaltos + 2 diamantes + 1 topázio.
                </p>
              </div>

              {/* Fundir livro encantado na armadura/equipamento */}
              <div className="rounded-2xl border border-amber-400/40 bg-slate-950/85 p-4">
                <h3 className="font-display text-base font-bold text-white">📖 Fundir Livro Encantado</h3>
                <p className="mt-1 text-xs text-slate-300">
                  Escolhe a armadura ou equipamento e o livro. O mesmo livro de novo sobe o nível (I–V), igual ao Minecraft.
                  Livro troca com o <b className="text-amber-200">Aldeão Bibliotecário</b> e o <b className="text-amber-200">Aldeão Ferreiro</b> na vila.
                </p>
                <div className="mt-3 text-[11px] font-black text-slate-400">EQUIPAMENTO</div>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {[...new Set([...hotbar, offhandItem, armor.helmet, armor.chestplate, armor.leggings, armor.boots,
                    ...Object.keys(inventory).map(Number)])]
                    .filter((id) => id > 0 && (['sword', 'pickaxe', 'axe', 'shovel', 'armor', 'shield'].includes(getItemInfo(id)?.kind || '') || id === ITEM_IDS.ARCO)
                      && ((inventory[id] || 0) > 0 || [armor.helmet, armor.chestplate, armor.leggings, armor.boots].includes(id)))
                    .map((id) => (
                      <button key={id} onClick={() => setEquipEncanto(id)}
                        className={`rounded-lg border px-2 py-1.5 text-sm font-bold text-white ${equipEncanto === id ? 'border-amber-400 bg-amber-500/25' : 'border-slate-700 bg-black/40'}`}>
                        {getItemInfo(id)?.name}{rotuloEncantamentos(encantamentos[id]) ? ` ✨${rotuloEncantamentos(encantamentos[id])}` : ''}
                      </button>
                    ))}
                </div>
                <div className="mt-3 text-[11px] font-black text-slate-400">LIVRO ENCANTADO</div>
                <div className="mt-1 flex flex-col gap-1.5">
                  {ENCANTAMENTOS.map((e) => {
                    const tem = (inventory[e.livroId] || 0) > 0;
                    const nivelAtual = equipEncanto ? nivelEncantamento(encantamentos[equipEncanto], e.tipo) : 0;
                    const noMaximo = nivelAtual >= e.maxNivel;
                    const aceita = equipEncanto > 0 && encantamentoAceitaItem(e, equipEncanto);
                    const romanos = ['', 'I', 'II', 'III', 'IV', 'V'];
                    return (
                      <button key={e.tipo} disabled={!tem || !equipEncanto || noMaximo || !aceita}
                        onClick={() => onFundirLivro?.(equipEncanto, e.tipo)}
                        className="flex items-center justify-between gap-2 rounded-xl border border-slate-700 bg-black/40 px-3 py-2 text-left text-sm font-bold text-white disabled:opacity-40">
                        <span>📖 {e.nome}{e.maxNivel > 1 ? ` ${romanos[Math.min(5, nivelAtual + 1)]}` : ''}
                          <span className="block text-xs font-semibold text-slate-400">{e.ondeEntra} · {e.efeito} · {e.preco} moedas no aldeão</span>
                        </span>
                        <span className="shrink-0 text-xs text-slate-400">
                          {noMaximo ? 'nível máximo' : !aceita && equipEncanto ? 'não entra aqui' : `tenho ${inventory[e.livroId] || 0}`}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {!equipEncanto && <p className="mt-2 text-xs text-amber-300">Escolhe um equipamento primeiro.</p>}
              </div>
            </div>
          )}

          {tab === 'fornalha' && (() => {
            const inputInfo = getItemInfo(furnace.inputItem);
            const fuelInfo = getItemInfo(furnace.fuelItem);
            const outInfo = getItemInfo(furnace.outputItem);
            const smeltPct = Math.min(100, Math.round((furnace.smeltProgress / FURNACE_SMELT_SECONDS) * 100));
            const burnPct = furnace.burnTotal > 0 ? Math.min(100, Math.round((furnace.burnLeft / furnace.burnTotal) * 100)) : 0;
            const fuelIds = Object.keys(FURNACE_FUELS).map(Number);

            return (
              <div className="space-y-4">
                <div className="rounded-xl border border-orange-400/35 bg-slate-950/80 p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-display text-sm font-bold text-white sm:text-base">
                        Fornalha de Pedra — Assar Comidas & Fundir Minérios
                      </h3>
                      <p className="text-xs text-slate-400">
                        Coloque carnes, peixes ou minérios na entrada e Carvão ou Madeira como combustível.
                      </p>
                    </div>
                    <span className="font-mono-hud rounded bg-orange-500/20 px-2 py-0.5 text-[11px] font-semibold text-orange-300">
                      {furnace.burnLeft > 0 ? `Fogo aceso (${Math.ceil(furnace.burnLeft)}s)` : 'Apagada'}
                    </span>
                  </div>

                  {/* Active Smelting Workbench */}
                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
                    <div className="space-y-2 rounded-lg border border-white/10 bg-slate-900 p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-slate-400">Entrada</span>
                        <span className="font-mono-hud text-xs font-bold text-amber-300">
                          {furnace.inputCount > 0 ? `x${furnace.inputCount}` : 'Vazio'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        {inputInfo && furnace.inputCount > 0 ? (
                          <>
                            <ItemIcon itemId={inputInfo.id} sizeClass="h-7 w-7" />
                            <span className="text-xs font-semibold text-white">{inputInfo.name}</span>
                          </>
                        ) : (
                          <span className="text-xs text-slate-500">Selecione um item abaixo</span>
                        )}
                      </div>

                      <div className="border-t border-white/10 pt-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-semibold text-slate-400">Combustível</span>
                          <span className="font-mono-hud text-xs font-bold text-orange-300">
                            {furnace.fuelCount > 0 ? `x${furnace.fuelCount}` : 'Vazio'}
                          </span>
                        </div>
                        <div className="mt-1 flex items-center gap-2">
                          {fuelInfo && furnace.fuelCount > 0 ? (
                            <>
                              <ItemIcon itemId={fuelInfo.id} sizeClass="h-6 w-6" />
                              <span className="text-xs text-slate-200">{fuelInfo.name}</span>
                            </>
                          ) : (
                            <span className="text-xs text-slate-500">Sem combustível</span>
                          )}
                        </div>
                        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                          <div
                            className="h-full bg-gradient-to-r from-orange-600 to-amber-400 transition-all"
                            style={{ width: `${burnPct}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-center gap-1.5 px-2">
                      <Flame className={`h-6 w-6 ${furnace.burnLeft > 0 ? 'text-orange-400 animate-pulse' : 'text-slate-600'}`} />
                      <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-800">
                        <div
                          className="h-full bg-emerald-500 transition-all"
                          style={{ width: `${smeltPct}%` }}
                        />
                      </div>
                      <span className="font-mono-hud text-[10px] text-slate-300">{smeltPct}%</span>
                    </div>

                    <div className="flex flex-col justify-between gap-2 rounded-lg border border-emerald-500/30 bg-slate-900 p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-slate-400">Resultado Pronto</span>
                        <span className="font-mono-hud text-xs font-bold text-emerald-300">
                          {furnace.outputCount > 0 ? `x${furnace.outputCount}` : 'Vazio'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        {outInfo && furnace.outputCount > 0 ? (
                          <>
                            <ItemIcon itemId={outInfo.id} sizeClass="h-8 w-8" />
                            <span className="text-xs font-bold text-white">{outInfo.name}</span>
                          </>
                        ) : (
                          <span className="text-xs text-slate-500">Aguardando cozimento...</span>
                        )}
                      </div>
                      <div className="flex gap-1.5 pt-1">
                        <button
                          disabled={furnace.outputCount <= 0}
                          onClick={onFurnaceCollect}
                          className="flex-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-500 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
                        >
                          Coletar Prontos
                        </button>
                        <button
                          disabled={furnace.inputCount <= 0 && furnace.fuelCount <= 0}
                          onClick={onFurnaceClear}
                          className="rounded-lg border border-white/15 px-2.5 py-1.5 text-[11px] font-semibold text-slate-300 hover:bg-white/10 disabled:opacity-40"
                        >
                          Retirar
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Add Input & Fuel Buttons */}
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <div className="rounded-xl border border-white/10 bg-slate-950/75 p-3">
                    <div className="mb-2 text-xs font-bold text-white">Colocar na Entrada</div>
                    <div className="space-y-1.5">
                      {FURNACE_RECIPES.map((rec) => {
                        const info = getItemInfo(rec.inputId);
                        const qty = creativeMode ? 99 : inventory[rec.inputId] || 0;
                        if (!info) return null;
                        return (
                          <div
                            key={rec.inputId}
                            className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 ${
                              qty > 0 ? 'border-white/15 bg-slate-900' : 'border-white/5 bg-slate-900/40 opacity-55'
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <ItemIcon itemId={rec.inputId} sizeClass="h-5 w-5" />
                              <div className="min-w-0">
                                <div className="truncate text-xs font-semibold text-white">{info.name}</div>
                                <div className="flex items-center gap-1 text-[10px] text-emerald-300">
                                  <ArrowRight className="h-2.5 w-2.5" />
                                  <span>{rec.label}</span>
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <span className="font-mono-hud text-[11px] text-slate-300">
                                {creativeMode ? '∞' : qty}
                              </span>
                              <button
                                disabled={qty <= 0}
                                onClick={() => onFurnaceAddInput(rec.inputId, 1)}
                                className="rounded bg-amber-600 px-2 py-1 text-[11px] font-bold text-white hover:bg-amber-500 disabled:bg-slate-800 disabled:text-slate-500"
                              >
                                +1
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-slate-950/75 p-3">
                    <div className="mb-2 text-xs font-bold text-white">Adicionar Combustível</div>
                    <div className="space-y-1.5">
                      {fuelIds.map((fid) => {
                        const info = getItemInfo(fid);
                        const qty = creativeMode ? 99 : inventory[fid] || 0;
                        if (!info) return null;
                        return (
                          <div
                            key={fid}
                            className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 ${
                              qty > 0 ? 'border-white/15 bg-slate-900' : 'border-white/5 bg-slate-900/40 opacity-55'
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <ItemIcon itemId={fid} sizeClass="h-5 w-5" />
                              <div className="min-w-0">
                                <div className="truncate text-xs font-semibold text-white">{info.name}</div>
                                <div className="text-[10px] text-orange-300">
                                  Dura {Math.round(FURNACE_FUELS[fid])}s ({Math.floor(FURNACE_FUELS[fid] / FURNACE_SMELT_SECONDS)} itens)
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <span className="font-mono-hud text-[11px] text-slate-300">
                                {creativeMode ? '∞' : qty}
                              </span>
                              <button
                                disabled={qty <= 0}
                                onClick={() => onFurnaceAddFuel(fid, 1)}
                                className="rounded bg-orange-600 px-2 py-1 text-[11px] font-bold text-white hover:bg-orange-500 disabled:bg-slate-800 disabled:text-slate-500"
                              >
                                +1
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

          {tab === 'blocos' && (
            <div className="space-y-3">
              {/* Inventario estilo imagem: personagem + armadura + criacao 2x2 */}
              <div className="rounded-2xl border-2 border-sky-400/40 bg-[#0d1d38] p-2.5">
                <div className="flex flex-nowrap items-start gap-2">
                  <div className="flex items-start gap-2">
                    <div className="flex h-[142px] w-[92px] shrink-0 items-start justify-center overflow-hidden rounded-xl border border-sky-400/30 bg-slate-950/80">
                      <div className="origin-top scale-[0.78]">
                        <SkinPreview skin={skin} name={playerName} armor={armor} compact bare />
                      </div>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      {(
                        [
                          ['helmet', 'Capacete', armor.helmet],
                          ['chestplate', 'Peitoral', armor.chestplate],
                          ['leggings', 'Calça', armor.leggings],
                          ['boots', 'Botas', armor.boots],
                        ] as [ArmorSlotType, string, number][]
                      ).map(([slot, label, itemId]) => (
                        <button
                          key={slot}
                          onClick={() => itemId && onEquipArmor(slot, 0)}
                          title={itemId ? `Tirar ${nomeItem(itemId)}` : `${label}: vazio — veste na aba Armadura`}
                          className={`flex h-10 w-10 items-center justify-center rounded-lg border-2 ${
                            itemId
                              ? 'border-sky-300 bg-sky-500/25'
                              : 'border-sky-400/30 bg-slate-900/80'
                          }`}
                        >
                          {itemId ? (
                            <ItemIcon itemId={itemId} sizeClass="h-7 w-7" />
                          ) : (
                            <Shirt className="h-5 w-5 text-slate-500" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 text-sm font-bold text-white">Criação</div>
                    <div className="flex items-center gap-2">
                      <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-sky-400/30 bg-slate-950/80 p-1.5">
                        {[0, 1, 3, 4].map((idx) => {
                          const cel = grade[idx];
                          return (
                            <button
                              key={idx}
                              onClick={() => tocarCelula(idx)}
                              aria-label={`Grade de criação ${idx}`}
                              title={cel ? `${nomeItem(cel.id)} x${cel.count}` : 'Toca num item da mochila e depois aqui'}
                              className={`relative flex h-11 w-11 items-center justify-center rounded-lg border-2 ${
                                cel ? 'border-sky-300 bg-sky-500/20' : 'border-white/15 bg-slate-900/80'
                              }`}
                            >
                              {cel && <ItemIcon itemId={cel.id} sizeClass="h-8 w-8" />}
                              {cel && cel.count > 1 && (
                                <span className="font-mono-hud absolute bottom-0 right-1 text-[11px] font-black text-white">
                                  {cel.count}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                      <ArrowRight className="h-7 w-7 shrink-0 text-slate-400" />
                      <button
                        onClick={fabricarDaGrade}
                        disabled={!receitaDaGrade}
                        aria-label="Resultado da criação"
                        title={receitaDaGrade ? `Fabricar: ${receitaDaGrade.rec.name}` : 'Monta uma receita na grade 2x2'}
                        className={`relative flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border-2 ${
                          receitaDaGrade
                            ? 'border-emerald-300 bg-emerald-500/25 shadow-[0_0_16px_rgba(52,211,153,0.5)]'
                            : 'cursor-not-allowed border-white/15 bg-slate-900/80 opacity-70'
                        }`}
                      >
                        {receitaDaGrade?.rec.outputBlockId ? (
                          <ItemIcon itemId={receitaDaGrade.rec.outputBlockId} sizeClass="h-10 w-10" />
                        ) : null}
                        {receitaDaGrade && (receitaDaGrade.rec.outputCount || 1) * receitaDaGrade.vezes > 1 && (
                          <span className="font-mono-hud absolute bottom-0 right-1 text-xs font-black text-white">
                            {(receitaDaGrade.rec.outputCount || 1) * receitaDaGrade.vezes}
                          </span>
                        )}
                      </button>
                    </div>
                    <div className="mt-1 text-[11px] leading-tight text-slate-300">
                      {receitaDaGrade
                        ? `Toca no resultado: ${receitaDaGrade.rec.name}`
                        : 'Toca num item da mochila, põe na grade 2x2 e fabrica. Ex.: carvão em cima do graveto = 4 tochas!'}
                    </div>
                    {craftMessage && (
                      <div className="mt-1 rounded-md bg-emerald-600/25 px-2 py-0.5 text-[11px] font-semibold text-emerald-200">
                        {craftMessage}
                      </div>
                    )}
                    <div className="mt-1 text-[11px] font-semibold text-sky-200">
                      {playerName} · Defesa +{totalDefense} ({defesaPct}%)
                    </div>
                  </div>
                </div>
                <div className="mt-2 min-w-0">
                  <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-white">
                      🎒 Mochila ⇄ Barra principal — toca pra pegar, toca noutro quadradinho pra trocar
                    </span>
                    {pegado && (
                      <span className="rounded bg-amber-500/25 px-2 py-0.5 text-[11px] font-bold text-amber-200">
                        Na mão: {nomeItem(pegado.itemId)}
                      </span>
                    )}
                  </div>
                  {trocaMensagem && (
                    <div className="mb-1.5 rounded-md bg-emerald-600/20 px-2.5 py-1 text-[11px] font-semibold text-emerald-200">
                      {trocaMensagem}
                    </div>
                  )}
                  <div className="mb-1 text-[10px] font-bold uppercase tracking-wide text-slate-400">Mochila — pilha máxima de 64 por quadradinho ({quadradinhosUsados(inventory)}/{QUADRADINHOS_TOTAL} quadradinhos)</div>
                  <div className="flex max-h-44 flex-wrap gap-1.5 overflow-y-auto pr-1">
                    {(creativeMode ? allEquipableIds : ownedIds).flatMap((bid) => {
                      const info = getItemInfo(bid);
                      if (!info) return [];
                      const pilha = tamanhoDaPilha(bid);
                      const total = creativeMode ? pilha : inventory[bid] || 0;
                      const nPilhas = Math.max(1, Math.ceil(total / pilha));
                      return Array.from({ length: nPilhas }, (_, pi) => {
                      const qty = Math.min(pilha, total - pi * pilha);
                      const slotNaBarra = hotbar.indexOf(bid);
                      const estaPegado = pegado?.origem === 'mochila' && pegado.itemId === bid;
                      return (
                        <button
                          key={`${bid}-${pi}`}
                          title={`Mochila: ${info.name} — pilha de ${qty}${slotNaBarra >= 0 ? ` — na barra #${slotNaBarra + 1}` : ''}`}
                          onClick={() => { setItemSelecionado(bid); tocarMochila(bid); }}
                          className={`relative flex h-11 w-11 items-center justify-center rounded-lg border-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
                            estaPegado
                              ? 'scale-110 border-amber-300 bg-amber-400/30 shadow-[0_0_14px_rgba(251,191,36,0.55)]'
                              : slotNaBarra >= 0 || offhandItem === bid
                                ? 'border-emerald-300/70 bg-emerald-500/20 hover:border-amber-300/70'
                                : 'border-white/12 bg-slate-900/85 hover:border-amber-300/60'
                          }`}
                        >
                          <ItemIcon itemId={bid} sizeClass="h-7 w-7" />
                          <span className="font-mono-hud absolute bottom-0 right-0.5 text-[9px] font-black text-emerald-300">
                            {qty > 1 ? qty : ''}
                          </span>
                          {durabilidadeMaxima(bid) > 0 && ((durabilidade?.[bid] ?? durabilidadeMaxima(bid)) < durabilidadeMaxima(bid)) && (
                            <span className="absolute bottom-0 left-0.5 right-0.5 h-[3px] overflow-hidden rounded bg-black/70">
                              <span className="block h-full" style={{
                                width: `${Math.max(4, ((durabilidade?.[bid] ?? durabilidadeMaxima(bid)) / durabilidadeMaxima(bid)) * 100)}%`,
                                background: (durabilidade?.[bid] ?? 0) / durabilidadeMaxima(bid) > 0.35 ? '#4ade80' : '#ef4444',
                              }} />
                            </span>
                          )}
                          {slotNaBarra >= 0 && pi === 0 && (
                            <span className="absolute left-0.5 top-0 text-[8px] font-black text-sky-300">
                              #{slotNaBarra + 1}
                            </span>
                          )}
                        </button>
                      );
                      });
                    })}
                    {Array.from({ length: 6 }).map((_, i) => (
                      <button
                        key={`vazio-${i}`}
                        title="Mochila vazia — toca aqui pra guardar o item pego"
                        onClick={tocarMochilaVazia}
                        className="flex h-11 w-11 items-center justify-center rounded-lg border-2 border-dashed border-white/15 bg-slate-950/60 transition-colors hover:border-amber-300/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                      />
                    ))}
                  </div>
                  {!creativeMode && ownedIds.length === 0 && (
                    <p className="mt-1 text-[11px] text-slate-400">
                      Mochila vazia por enquanto. Quebra uma árvore ou pega um item no mundo!
                    </p>
                  )}
                  <div className="mb-1 mt-2.5 text-[10px] font-bold uppercase tracking-wide text-slate-400">
                    Barra principal (item na mão: slot #{activeSlot + 1})
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {hotbar.map((bid, idx) => {
                      const info = bid ? getItemInfo(bid) : null;
                      const qty = bid ? inventory[bid] || 0 : 0;
                      const estaPegado = pegado?.origem === 'barra' && pegado.slot === idx;
                      return (
                        <button
                          key={idx}
                          title={`Barra principal ${idx + 1}: ${info ? info.name : 'vazio'}`}
                          onClick={() => tocarBarra(idx)}
                          className={`relative flex h-12 w-12 items-center justify-center rounded-lg border-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
                            estaPegado
                              ? 'scale-110 border-amber-300 bg-amber-400/30 shadow-[0_0_14px_rgba(251,191,36,0.55)]'
                              : idx === activeSlot
                                ? 'border-emerald-300 bg-emerald-500/25'
                                : bid
                                  ? 'border-white/25 bg-slate-900/90 hover:border-amber-300/70'
                                  : 'border-dashed border-white/15 bg-slate-950/60 hover:border-amber-300/60'
                          }`}
                        >
                          {bid ? <ItemIcon itemId={bid} sizeClass="h-8 w-8" /> : null}
                          <span className="absolute left-1 top-0.5 text-[9px] font-black text-slate-400">
                            {idx + 1}
                          </span>
                          {bid > 0 && (
                            <span className="font-mono-hud absolute bottom-0 right-0.5 text-[9px] font-black text-emerald-300">
                              {Math.min(PILHA_MAXIMA, creativeMode ? PILHA_MAXIMA : qty)}
                            </span>
                          )}
                        </button>
                      );
                    })}
                    <span className="mx-0.5 text-slate-500">|</span>
                    <button
                      title={`Mão esquerda: ${offhandItem ? nomeItem(offhandItem) : 'vazio'}`}
                      onClick={tocarEsquerda}
                      className={`relative flex h-12 w-12 items-center justify-center rounded-lg border-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
                        pegado?.origem === 'esquerda'
                          ? 'scale-110 border-amber-300 bg-amber-400/30 shadow-[0_0_14px_rgba(251,191,36,0.55)]'
                          : offhandItem
                            ? 'border-sky-400/70 bg-sky-500/20 hover:border-amber-300/70'
                            : 'border-dashed border-white/15 bg-slate-950/60 hover:border-amber-300/60'
                      }`}
                    >
                      {offhandItem ? <ItemIcon itemId={offhandItem} sizeClass="h-8 w-8" /> : <Shield className="h-5 w-5 text-slate-500" />}
                      <span className="absolute bottom-0 left-1 text-[8px] font-black text-sky-300">ESQ</span>
                    </button>
                  </div>
                  <p className="mt-1.5 text-[11px] text-slate-400">
                    Igual ao Minecraft: toca num item da <b className="text-amber-200">mochila</b>, depois num slot da{' '}
                    <b className="text-amber-200">barra principal</b> — os dois trocam de lugar. Quadradinho vazio move o item pra lá.
                    Tocar no item pego de novo solta ele. Armadura veste na lista aqui embaixo.
                  </p>
                </div>
              </div>

              {/* Equipped 3D Armor Slots */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sky-400/25 bg-slate-950/85 p-3">
                <div className="flex items-center gap-2">
                  <Shield className="h-4 w-4 text-sky-400" />
                  <div>
                    <div className="text-xs font-bold text-white">Armadura 3D Equipada</div>
                    <div className="text-[11px] text-sky-300">Defesa total: +{totalDefense}</div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      ['helmet', 'Capacete', armor.helmet],
                      ['chestplate', 'Peitoral', armor.chestplate],
                      ['leggings', 'Calça', armor.leggings],
                      ['boots', 'Botas', armor.boots],
                    ] as [ArmorSlotType, string, number][]
                  ).map(([slot, label, itemId]) => {
                    const info = getItemInfo(itemId);
                    return (
                      <button
                        key={slot}
                        onClick={() => itemId && onEquipArmor(slot, 0)}
                        title={info ? `Remover ${info.name}` : `Slot ${label} vazio`}
                        className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs ${
                          itemId
                            ? 'border-sky-400/60 bg-sky-500/15 text-white hover:bg-rose-500/20'
                            : 'border-white/10 bg-slate-900 text-slate-400'
                        }`}
                      >
                        {itemId ? (
                          <ItemIcon itemId={itemId} sizeClass="h-5 w-5" />
                        ) : (
                          <div className="h-5 w-5 rounded border border-dashed border-slate-600" />
                        )}
                        <div className="text-left">
                          <div className="text-[10px] text-slate-400">{label}</div>
                          <div className="text-[11px] font-semibold">
                            {info ? info.name : 'Vazio'}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-slate-300 sm:text-sm">
                  Clique no item para equipar no slot{' '}
                  <span className="font-mono-hud font-bold text-emerald-400">#{activeSlot + 1}</span>{' '}
                  ou equipe armadura / mão esquerda.
                </p>
                <button
                  onClick={onToggleCreative}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    creativeMode
                      ? 'border-emerald-500 bg-emerald-600/25 text-emerald-300'
                      : 'border-white/15 bg-slate-950 text-slate-300'
                  }`}
                >
                  {creativeMode ? 'Criativo: pilha de 64' : 'Modo Sobrevivência'}
                </button>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3">
                {allEquipableIds.map((bid) => {
                  const info = getItemInfo(bid);
                  if (!info) return null;
                  const inSlot = hotbar[activeSlot] === bid;
                  const inOffhand = offhandItem === bid;
                  const isArmor = info.kind === 'armor' && info.armorSlot;
                  const armorEquipped = isArmor && armor[info.armorSlot!] === bid;
                  const armorSet = info.armorSet;
                  const setEquipped =
                    Boolean(armorSet) &&
                    armor.helmet === armorSet!.helmet &&
                    armor.chestplate === armorSet!.chestplate &&
                    armor.leggings === armorSet!.leggings &&
                    armor.boots === armorSet!.boots &&
                    offhandItem === armorSet!.shield;
                  const qty = inventory[bid] || 0;
                  const hasItem = creativeMode || qty > 0;
                  return (
                    <div
                      key={bid}
                      className={`flex items-center justify-between gap-2 rounded-lg border p-2 transition-colors ${
                        inSlot || armorEquipped || setEquipped
                          ? 'border-emerald-500 bg-emerald-500/15'
                          : 'border-white/10 bg-slate-950/70'
                      } ${!hasItem ? 'opacity-50' : ''}`}
                    >
                      <button
                        onClick={() => {
                          if (!hasItem) return;
                          if (armorSet) {
                            onEquipArmorSet(bid, !setEquipped);
                          } else if (isArmor && info.armorSlot) {
                            onEquipArmor(info.armorSlot, armorEquipped ? 0 : bid);
                          } else {
                            onAssignHotbarSlot(activeSlot, bid);
                          }
                        }}
                        disabled={!hasItem}
                        className="flex min-w-0 flex-1 items-center gap-2 text-left"
                      >
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded border border-white/10 bg-slate-900">
                          <ItemIcon itemId={bid} sizeClass="h-7 w-7" />
                        </div>
                        <div className="min-w-0">
                          <div className="truncate text-xs font-semibold text-white">{info.name}</div>
                          <div className="font-mono-hud text-[10px] text-slate-400">
                            {creativeMode ? '∞ livre' : `${qty} un.`}
                            {info.defense ? ` · +${info.defense} def` : ''}
                            {info.damage ? ` · ${info.damage} atk` : ''}
                          </div>
                        </div>
                      </button>

                      {armorSet || (isArmor && info.armorSlot) ? (
                        <button
                          disabled={!hasItem}
                          onClick={() =>
                            armorSet
                              ? onEquipArmorSet(bid, !setEquipped)
                              : onEquipArmor(info.armorSlot!, armorEquipped ? 0 : bid)
                          }
                          className={`flex h-7 items-center gap-1 rounded border px-2 text-[10px] font-semibold whitespace-nowrap shrink-0 ${
                            armorEquipped || setEquipped
                              ? 'border-emerald-400 bg-emerald-500/25 text-emerald-200'
                              : hasItem
                                ? 'border-sky-400/40 bg-slate-900 text-sky-200 hover:bg-sky-500/20'
                                : 'cursor-not-allowed border-white/5 bg-slate-900/40 text-slate-600'
                          }`}
                        >
                          <span>{armorEquipped || setEquipped ? 'Vestida' : 'Vestir'}</span>
                        </button>
                      ) : (
                        <button
                          disabled={!hasItem}
                          onClick={() => onAssignOffhand(bid)}
                          title="Equipar na Mão Esquerda"
                          className={`flex h-7 items-center gap-1 rounded border px-2 text-[10px] font-semibold whitespace-nowrap shrink-0 ${
                            inOffhand
                              ? 'border-sky-400 bg-sky-500/25 text-sky-200'
                              : hasItem
                                ? 'border-white/15 bg-slate-900 text-slate-300 hover:border-sky-400/50'
                                : 'cursor-not-allowed border-white/5 bg-slate-900/40 text-slate-600'
                          }`}
                        >
                          <Shield className="h-3 w-3" />
                          <span>Esq.</span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'armadura' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-start gap-3 rounded-2xl border-2 border-sky-400/40 bg-[#0d1d38] p-3">
                <div className="flex h-[168px] w-[118px] items-start justify-center overflow-hidden rounded-xl border border-sky-400/30 bg-slate-950/80">
                  <div className="origin-top scale-[0.94]">
                    <SkinPreview skin={skin} name={playerName} armor={armor} compact bare />
                  </div>
                </div>
                <div className="min-w-[200px] flex-1">
                  <div className="text-sm font-bold text-white">Armadura equipada</div>
                  <div className="text-xs text-sky-200">Defesa total: +{totalDefense} ({defesaPct}%) · toca numa peça vestida pra tirar</div>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {(
                      [
                        ['helmet', 'Capacete', armor.helmet],
                        ['chestplate', 'Peitoral', armor.chestplate],
                        ['leggings', 'Calça', armor.leggings],
                        ['boots', 'Botas', armor.boots],
                      ] as [ArmorSlotType, string, number][]
                    ).map(([slot, label, itemId]) => (
                      <button
                        key={slot}
                        onClick={() => itemId && onEquipArmor(slot, 0)}
                        className={`flex items-center gap-2 rounded-xl border-2 p-2 text-left ${
                          itemId ? 'border-sky-300 bg-sky-500/20' : 'border-white/15 bg-slate-950/70'
                        }`}
                      >
                        {itemId ? <ItemIcon itemId={itemId} sizeClass="h-9 w-9" /> : <Shirt className="h-7 w-7 text-slate-500" />}
                        <span className="min-w-0 leading-tight">
                          <span className="block text-[10px] font-semibold uppercase tracking-wide text-slate-400">{label}</span>
                          <span className="block truncate text-xs font-bold text-white">
                            {itemId ? nomeItem(itemId) : 'Vazio'}
                          </span>
                          {itemId > 0 && (
                            <span className="block text-[10px] text-sky-300">+{getItemInfo(itemId)?.defense || 0} defesa</span>
                          )}
                        </span>
                      </button>
                    ))}
                  </div>
                  <div className="mt-2 flex items-center gap-2 rounded-xl border border-white/10 bg-slate-950/70 p-2">
                    {offhandItem ? <ItemIcon itemId={offhandItem} sizeClass="h-8 w-8" /> : <Shield className="h-6 w-6 text-slate-500" />}
                    <div className="text-xs leading-tight">
                      <div className="font-bold text-white">Mão esquerda: {offhandItem ? nomeItem(offhandItem) : 'vazia'}</div>
                      <div className="text-slate-400">Tocha na mão esquerda ilumina andando! Troca no Inventário.</div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="text-xs font-bold uppercase tracking-wide text-slate-400">Peças e conjuntos pra vestir</div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {allEquipableIds
                  .filter((bid) => {
                    const info = getItemInfo(bid);
                    return info && (info.armorSet || (info.kind === 'armor' && info.armorSlot));
                  })
                  .map((bid) => {
                    const info = getItemInfo(bid)!;
                    const qty = inventory[bid] || 0;
                    const hasItem = creativeMode || qty > 0;
                    const vestida = info.armorSet
                      ? armor.helmet === info.armorSet.helmet && armor.chestplate === info.armorSet.chestplate &&
                        armor.leggings === info.armorSet.leggings && armor.boots === info.armorSet.boots
                      : armor[info.armorSlot!] === bid;
                    return (
                      <div key={bid} className={`flex items-center justify-between gap-2 rounded-xl border p-2 ${vestida ? 'border-sky-300 bg-sky-500/20' : 'border-white/10 bg-slate-950/70'} ${!hasItem ? 'opacity-50' : ''}`}>
                        <div className="flex min-w-0 items-center gap-2">
                          <ItemIcon itemId={bid} sizeClass="h-9 w-9" />
                          <div className="min-w-0 leading-tight">
                            <div className="truncate text-xs font-bold text-white">{info.name}</div>
                            <div className="text-[10px] text-slate-400">
                              {creativeMode ? '∞ livre' : `${qty} un.`}{info.defense ? ` · +${info.defense} defesa` : ''}
                            </div>
                          </div>
                        </div>
                        <button
                          disabled={!hasItem}
                          onClick={() => info.armorSet
                            ? onEquipArmorSet(bid, !vestida)
                            : onEquipArmor(info.armorSlot!, vestida ? 0 : bid)}
                          className={`shrink-0 rounded-lg border px-3 py-2 text-xs font-bold ${vestida ? 'border-emerald-300 bg-emerald-500/25 text-emerald-200' : hasItem ? 'border-sky-300 bg-sky-500/25 text-sky-100' : 'cursor-not-allowed border-white/10 text-slate-500'}`}
                        >
                          {vestida ? 'Vestida' : 'Vestir'}
                        </button>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

          {tab === 'colecao' && (
            <div className="space-y-3">
              <div className="rounded-2xl border-2 border-sky-400/40 bg-[#0d1d38] p-3">
                <div className="flex items-center gap-2 text-sm font-bold text-white">
                  <Star className="h-5 w-5 fill-yellow-300 text-yellow-300" />
                  Coleção — Troféus do Brasil ({collectedTrophies.length}/5)
                </div>
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {BIOME_TROPHIES.map((tr) => {
                    const got = collectedTrophies.includes(tr.id);
                    return (
                      <div key={tr.id} className={`flex items-center gap-2 rounded-xl border p-2.5 ${got ? 'border-yellow-300/60 bg-yellow-500/15' : 'border-white/10 bg-slate-950/70 opacity-70'}`}>
                        <Trophy className="h-8 w-8 shrink-0" style={{ color: got ? '#facc15' : tr.color }} />
                        <div className="leading-tight">
                          <div className="text-xs font-bold text-white">{tr.name}</div>
                          <div className="text-[11px] text-slate-400">{got ? 'Coletado! ⭐' : `${tr.biomeName} · X ${tr.x} / Z ${tr.z}`}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="rounded-2xl border-2 border-purple-400/40 bg-[#160b2e] p-3">
                <div className="flex items-center gap-2 text-sm font-bold text-white">
                  <Gem className="h-5 w-5 text-purple-300" />
                  Tesouros raros na mochila
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {ownedIds
                    .filter((id) => {
                      const info = getItemInfo(id);
                      return info && (BLOCK_DEFS[id]?.category === 'especial' || id === ITEM_IDS.FRAGMENTO_SOMBRIO);
                    })
                    .slice(0, 40)
                    .map((id) => (
                      <div key={id} className="relative flex h-12 w-12 items-center justify-center rounded-lg border border-purple-300/40 bg-slate-950/80" title={nomeItem(id)}>
                        <ItemIcon itemId={id} sizeClass="h-9 w-9" />
                        <span className="font-mono-hud absolute bottom-0 right-1 text-[10px] font-black text-white">{inventory[id]}</span>
                      </div>
                    ))}
                  {ownedIds.filter((id) => BLOCK_DEFS[id]?.category === 'especial').length === 0 && (
                    <div className="text-xs text-slate-400">
                      Nada raro ainda. Derrota o VULTROX de noite pra pegar o Fragmento Sombrio roxo!
                    </div>
                  )}
                </div>
                <div className="mt-2 text-[11px] text-slate-400">
                  Tipos de item na mochila: <b className="text-white">{ownedIds.length}</b>
                </div>
              </div>
            </div>
          )}

          {tab === 'conquistas' && (
            <div className="space-y-2">
              <div className="rounded-2xl border-2 border-sky-400/40 bg-[#0d1d38] p-3">
                <div className="flex items-center gap-2 text-sm font-bold text-white">
                  <Trophy className="h-5 w-5 text-yellow-300" />
                  Conquistas — Nível {nivelJogador}
                </div>
                <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-slate-800">
                  <div className="h-full rounded-full bg-emerald-400" style={{ width: `${Math.max(4, nivelPct)}%` }} />
                </div>
                <div className="mt-1 text-[11px] text-slate-400">
                  O nível sobe com XP: mata mob noturno (5 XP) e animal (2 XP) — monta uma mob-trap! Troféus do Brasil: {collectedTrophies.length}/5.
                </div>
              </div>
              {[
                ...BIOME_TROPHIES.map((tr) => ({
                  nome: tr.name,
                  desc: `Troféu de ${tr.biomeName}`,
                  feita: collectedTrophies.includes(tr.id),
                })),
                {
                  nome: 'Fragmento Sombrio',
                  desc: 'Derrota o VULTROX, Guardião da Escuridão',
                  feita: (inventory[ITEM_IDS.FRAGMENTO_SOMBRIO] || 0) > 0,
                },
                {
                  nome: 'Luz na mão',
                  desc: 'Tenha uma tocha na mochila (carvão em cima do graveto)',
                  feita: (inventory[BLOCK_IDS.TOCHA] || 0) > 0 || offhandItem === BLOCK_IDS.TOCHA || hotbar.includes(BLOCK_IDS.TOCHA),
                },
                {
                  nome: 'Colecionador',
                  desc: 'Tenha 25 tipos de item na mochila',
                  feita: ownedIds.length >= 25,
                },
                {
                  nome: 'Blindado',
                  desc: 'Chegue a 50% de defesa com armadura',
                  feita: defesaPct >= 50,
                },
              ].map((c) => (
                <div key={c.nome} className={`flex items-center gap-2.5 rounded-xl border p-2.5 ${c.feita ? 'border-emerald-300/50 bg-emerald-500/15' : 'border-white/10 bg-slate-950/70'}`}>
                  {c.feita
                    ? <CheckCircle2 className="h-7 w-7 shrink-0 text-emerald-400" />
                    : <Trophy className="h-7 w-7 shrink-0 text-slate-500" />}
                  <div className="leading-tight">
                    <div className="text-xs font-bold text-white">{c.nome}</div>
                    <div className="text-[11px] text-slate-400">{c.desc}{c.feita ? ' · Feita! 🎉' : ''}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'veiculos' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/10 bg-slate-950/60 p-3">
                <div>
                  <div className="text-sm font-semibold text-white">Cor da Pintura</div>
                  <div className="text-xs text-slate-400">O barco ou a lancha será criado logo à sua frente no mundo.</div>
                </div>
                <div className="flex items-center gap-2">
                  {VEHICLE_COLORS.map((c) => (
                    <button
                      key={c}
                      onClick={() => setSelectedColor(c)}
                      aria-label={`Selecionar cor ${c}`}
                      className={`h-7 w-7 rounded-md border-2 transition-transform ${
                        selectedColor === c ? 'scale-110 border-white' : 'border-white/20'
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {Object.values(VEHICLE_CATALOG).map((v) => {
                  return (
                    <div
                      key={v.type}
                      className="flex flex-col justify-between rounded-xl border border-white/10 bg-slate-950/70 p-3.5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <Anchor className="h-4 w-4 text-cyan-400" />
                            <h3 className="font-display text-sm font-bold text-white sm:text-base">{v.label}</h3>
                          </div>
                          <p className="mt-1 text-xs text-slate-400">{v.description}</p>
                        </div>
                        <span className="font-mono-hud text-xs font-semibold text-slate-300">
                          {Math.round(v.maxSpeed * 3.6)} km/h
                        </span>
                      </div>

                      <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5">
                        <span className="text-[11px] text-slate-400">
                          {'WASD navega · Shift turbo'}
                        </span>
                        <button
                          onClick={() => {
                            onSpawnVehicle(v.type, selectedColor);
                            onClose();
                          }}
                          className="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 whitespace-nowrap shrink-0"
                        >
                          Chamar Barco/Lancha
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'personagem' && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-[220px_1fr]">
              <div className="space-y-3">
                <SkinPreview skin={draftSkin} name={draftName} armor={armor} compact />
                <button
                  onClick={() => {
                    onSaveLook(draftName, draftSkin);
                    onClose();
                  }}
                  className="w-full rounded-lg bg-emerald-600 py-2 text-xs font-bold text-white hover:bg-emerald-500"
                >
                  Aplicar Skin & Voltar
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-300">
                    {nameLocked ? 'Nick (travado neste aparelho)' : 'Nome do Jogador'}
                  </label>
                  <input
                    type="text"
                    maxLength={18}
                    value={draftName}
                    disabled={nameLocked}
                    onChange={(e) => setDraftName(e.target.value)}
                    className="w-full rounded-lg border border-white/15 bg-slate-950 px-3 py-1.5 text-sm text-white outline-none focus:border-emerald-500 disabled:opacity-70"
                    placeholder="Seu apelido"
                  />
                </div>

                <div>
                  <div className="mb-1.5 text-xs font-semibold text-slate-300">Estilos Prontos</div>
                  <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                    {SKIN_PRESETS.map((preset) => (
                      <button
                        key={preset.presetName}
                        onClick={() => setDraftSkin(preset)}
                        className={`rounded-lg border px-2.5 py-1.5 text-left text-xs font-medium transition-colors ${
                          draftSkin.presetName === preset.presetName
                            ? 'border-emerald-500 bg-emerald-500/15 text-white'
                            : 'border-white/10 bg-slate-950 text-slate-300 hover:border-white/25'
                        }`}
                      >
                        {preset.presetName}
                      </button>
                    ))}
                    {/* Skins de Natal — só vestem depois de comprar na Loja
                        por 50 moedas de ouro cada (a Loja só abre no lobby). */}
                    {SKINS_NATAL.map((preset) => {
                      const comprada = isSkinComprada(preset.presetName);
                      return (
                        <button
                          key={preset.presetName}
                          disabled={!comprada}
                          title={
                            comprada
                              ? preset.presetName
                              : `${preset.presetName} — compre na Loja (lobby) por 50 moedas de ouro`
                          }
                          onClick={() => setDraftSkin(preset)}
                          className={`rounded-lg border px-2.5 py-1.5 text-left text-xs font-medium transition-colors ${
                            draftSkin.presetName === preset.presetName
                              ? 'border-emerald-500 bg-emerald-500/15 text-white'
                              : comprada
                                ? 'border-white/10 bg-slate-950 text-slate-300 hover:border-white/25'
                                : 'border-red-400/50 bg-red-500/10 text-red-200 opacity-80'
                          }`}
                        >
                          {comprada ? `🎅 ${preset.presetName}` : `🔒 ${preset.presetName} — Loja: 50 🪙`}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <div className="mb-1.5 text-xs font-semibold text-slate-300">Chapéu</div>
                    <div className="flex flex-wrap gap-1.5">
                      {(
                        [
                          ['none', 'Sem chapéu'],
                          ['bone', 'Boné Brasil'],
                          ['palha', 'Palha'],
                          ['cangaceiro', 'Cangaceiro'],
                          ['piloto', 'Piloto'],
                          ['touca_aventureiro', 'Touca Aventureiro'],
                        ] as [HatStyle, string][]
                      ).map(([id, label]) => (
                        <button
                          key={id}
                          onClick={() => setDraftSkin({ ...draftSkin, hatStyle: id, presetName: 'Personalizado' })}
                          className={`rounded-md border px-2 py-1 text-[11px] font-medium ${
                            draftSkin.hatStyle === id
                              ? 'border-emerald-500 bg-emerald-600 text-white'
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
                          onClick={() => setDraftSkin({ ...draftSkin, hatStyle: 'gorro_natal', presetName: 'Personalizado' })}
                          className={`rounded-md border px-2 py-1 text-[11px] font-medium ${
                            draftSkin.hatStyle === 'gorro_natal'
                              ? 'border-emerald-500 bg-emerald-600 text-white'
                              : 'border-white/10 bg-slate-950 text-slate-300'
                          }`}
                        >
                          Gorro Natal
                        </button>
                      ) : (
                        <button
                          key="gorro_natal_locked"
                          disabled
                          title="Gorro de Natal — compre uma skin de Natal na Loja (lobby) por 50 moedas de ouro"
                          className="rounded-md border border-red-400/50 bg-red-500/10 px-2 py-1 text-[11px] font-medium text-red-200 opacity-80"
                        >
                          🔒 Gorro Natal
                        </button>
                      )}
                    </div>
                  </div>

                  <div>
                    <div className="mb-1.5 text-xs font-semibold text-slate-300">Camisa / Uniforme</div>
                    <div className="flex flex-wrap gap-1.5">
                      {(
                        [
                          ['selecao', 'Canarinha 10'],
                          ['floral', 'Floral Praia'],
                          ['rubronegro', 'Rubro-Negro'],
                          ['explorador', 'Explorador'],
                          ['aviador', 'Esquadrilha'],
                          ['branca', 'Branca'],
                          ['aventureiro', 'Aventureiro Azul'],
                        ] as [ShirtStyle, string][]
                      ).map(([id, label]) => (
                        <button
                          key={id}
                          onClick={() => setDraftSkin({ ...draftSkin, shirtStyle: id, presetName: 'Personalizado' })}
                          className={`rounded-md border px-2 py-1 text-[11px] font-medium ${
                            draftSkin.shirtStyle === id
                              ? 'border-emerald-500 bg-emerald-600 text-white'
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
                          onClick={() => setDraftSkin({ ...draftSkin, shirtStyle: 'papai_noel', presetName: 'Personalizado' })}
                          className={`rounded-md border px-2 py-1 text-[11px] font-medium ${
                            draftSkin.shirtStyle === 'papai_noel'
                              ? 'border-emerald-500 bg-emerald-600 text-white'
                              : 'border-white/10 bg-slate-950 text-slate-300'
                          }`}
                        >
                          Papai Noel
                        </button>
                      ) : (
                        <button
                          key="papai_noel_locked"
                          disabled
                          title="Camisa Papai Noel — compre a skin na Loja (lobby) por 50 moedas de ouro"
                          className="rounded-md border border-red-400/50 bg-red-500/10 px-2 py-1 text-[11px] font-medium text-red-200 opacity-80"
                        >
                          🔒 Papai Noel
                        </button>
                      )}
                      {isSkinComprada('Mamãe Noel') ? (
                        <button
                          key="mamae_noel"
                          onClick={() => setDraftSkin({ ...draftSkin, shirtStyle: 'mamae_noel', presetName: 'Personalizado' })}
                          className={`rounded-md border px-2 py-1 text-[11px] font-medium ${
                            draftSkin.shirtStyle === 'mamae_noel'
                              ? 'border-emerald-500 bg-emerald-600 text-white'
                              : 'border-white/10 bg-slate-950 text-slate-300'
                          }`}
                        >
                          Mamãe Noel
                        </button>
                      ) : (
                        <button
                          key="mamae_noel_locked"
                          disabled
                          title="Camisa Mamãe Noel — compre a skin na Loja (lobby) por 50 moedas de ouro"
                          className="rounded-md border border-red-400/50 bg-red-500/10 px-2 py-1 text-[11px] font-medium text-red-200 opacity-80"
                        >
                          🔒 Mamãe Noel
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <div className="mb-1.5 text-xs font-semibold text-slate-300">Tom de Pele</div>
                    <div className="flex gap-2">
                      {SKIN_TONES.map((tone) => (
                        <button
                          key={tone}
                          onClick={() => setDraftSkin({ ...draftSkin, skinTone: tone, presetName: 'Personalizado' })}
                          className={`h-6 w-6 rounded border-2 ${
                            draftSkin.skinTone === tone ? 'border-white' : 'border-white/20'
                          }`}
                          style={{ backgroundColor: tone }}
                        />
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="mb-1.5 text-xs font-semibold text-slate-300">Calça / Bermuda</div>
                    <div className="flex gap-2">
                      {PANTS_COLORS.map((pc) => (
                        <button
                          key={pc}
                          onClick={() => setDraftSkin({ ...draftSkin, pantsColor: pc, presetName: 'Personalizado' })}
                          className={`h-6 w-6 rounded border-2 ${
                            draftSkin.pantsColor === pc ? 'border-white' : 'border-white/20'
                          }`}
                          style={{ backgroundColor: pc }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'controles' && (
            <ControlsPanel
              gamepadConnected={gamepadConnected}
              gamepadName={gamepadName}
              mouseDetectado={mouseDetectado}
              tecladoDetectado={tecladoDetectado}
              mousePresoReal={mousePresoReal}
              inputSource={inputSource}
              cameraLabel={cameraLabel}
              touchHudOn={touchHudOn}
              onToggleCamera={onToggleCamera}
              onCycleTouchHud={onCycleTouchHud}
              onFullscreen={onFullscreen}
              onUnstuck={onUnstuck}
              hudSize={hudSize}
              onHudSizeChange={onHudSizeChange}
              hudEditMode={hudEditMode}
              onHudEditModeChange={onHudEditModeChange}
              onResetHudLayout={onResetHudLayout}
            />
          )}

          {tab === 'configuracoes' && (
            <div className="space-y-3">
              {/* Configurações limpas: Jogar / Sair do mundo bem visíveis */}
              <div className="rounded-2xl border border-white/12 bg-slate-950/85 p-3 sm:p-4">
                <h3 className="font-display text-base font-bold text-white">⚙️ Configurações</h3>
                <p className="mt-1 text-xs text-slate-400">
                  As mesmas configurações do lobby, sem sair do jogo. Mudou aqui, aplica
                  na hora na partida e fica salvo — vale também no lobby.
                </p>
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button
                    onClick={onClose}
                    className="rounded-xl bg-emerald-600 px-4 py-3 text-base font-black text-white shadow-lg transition-colors hover:bg-emerald-500"
                  >
                    ▶ Jogar
                  </button>
                  <button
                    onClick={() => onSairDoMundo?.()}
                    className="rounded-xl border border-rose-400/60 bg-rose-600/20 px-4 py-3 text-base font-black text-rose-200 transition-colors hover:bg-rose-600/40"
                  >
                    Sair do mundo
                  </button>
                </div>
              </div>
              {painelConfiguracoes}
            </div>
          )}

          {tab === 'amigos' && <FriendsPanel playerName={playerName} onlineNames={onlineNames} />}

          {tab === 'mundos' && (
            <div className="space-y-3">
              <div className="rounded-xl border border-white/10 bg-slate-950/75 p-3.5">
                <h3 className="font-display text-sm font-bold text-white">Meus mundos</h3>
                <p className="mt-1 text-xs text-slate-400">
                  Cada mundo tem a sua semente. Excluir apaga as edições e os baús salvos nele. O mundo em que você
                  está jogando agora não pode ser excluído.
                </p>
              </div>
              <div className="space-y-2">
                {savedWorlds.map((w) => {
                  const isActive = w.id === activeWorldId;
                  const confirming = confirmDeleteId === w.id;
                  return (
                    <div
                      key={w.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-slate-950/70 px-3 py-2.5"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-sm font-semibold text-white">{w.name}</span>
                          {isActive && (
                            <span className="rounded bg-emerald-600/30 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-200">
                              Jogando
                            </span>
                          )}
                        </div>
                        <div className="font-mono-hud text-[11px] text-slate-400">
                          {w.gameMode === 'creative' ? 'Criativo' : 'Sobrevivência'} ·{' '}
                          {w.mode === 'offline' ? 'Offline' : 'Online'} · Semente {w.seed}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {confirming ? (
                          <>
                            <button
                              onClick={() => {
                                onDeleteWorld(w.id);
                                setConfirmDeleteId(null);
                              }}
                              className="rounded border border-rose-400 bg-rose-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-rose-500"
                            >
                              Confirmar exclusão
                            </button>
                            <button
                              onClick={() => setConfirmDeleteId(null)}
                              className="rounded border border-white/15 px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:bg-white/10"
                            >
                              Cancelar
                            </button>
                          </>
                        ) : (
                          <button
                            disabled={isActive}
                            onClick={() => setConfirmDeleteId(w.id)}
                            className="rounded border border-white/15 px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:bg-rose-500/20 hover:text-rose-200 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            Excluir
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'mapa' && (
            <div className="space-y-4">
              {/* World seed & Time of day */}
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <div className="rounded-xl border border-white/10 bg-slate-950/75 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-amber-300" />
                      <h3 className="font-display text-sm font-bold text-white">Horário (Dia / Noite)</h3>
                    </div>
                    <span className="font-mono-hud text-[11px] text-emerald-300">
                      {worldMode === 'offline' ? 'Offline' : 'Online'} · Seed {worldSeed}
                    </span>
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {TIME_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        onClick={() => onChangeTimePreset(opt.id)}
                        className={`rounded-md border px-2 py-1 text-[11px] font-semibold ${
                          timePreset === opt.id
                            ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                            : 'border-white/10 bg-slate-900 text-slate-300 hover:border-white/25'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Weather Control */}
                <div className="rounded-xl border border-white/10 bg-slate-950/75 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-sm font-bold text-white">Clima & Tempestades</h3>
                    <button
                      onClick={onToggleAutoWeather}
                      className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                        autoWeather
                          ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-200'
                          : 'border-white/10 bg-slate-900 text-slate-300'
                      }`}
                    >
                      {autoWeather ? 'Clima Auto: On' : 'Clima Auto: Off'}
                    </button>
                  </div>
                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                    {(
                      [
                        ['sol', 'Sol Tropical', Sun],
                        ['chuva', 'Chuva', CloudRain],
                        ['tempestade', 'Tempestade', CloudLightning],
                      ] as [WeatherKind, string, typeof Sun][]
                    ).map(([wId, label, Icon]) => (
                      <button
                        key={wId}
                        onClick={() => onChangeWeather(wId)}
                        className={`flex items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-semibold ${
                          weather === wId
                            ? 'border-sky-400 bg-sky-500/20 text-white'
                            : 'border-white/10 bg-slate-900 text-slate-300 hover:border-white/25'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        <span>{label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* 5 Biome Trophies Goal */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="font-display text-sm font-bold text-white sm:text-base">
                    Os 5 Troféus do Brasil ({collectedTrophies.length}/5)
                  </h3>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {BIOME_TROPHIES.map((tr) => {
                    const got = collectedTrophies.includes(tr.id);
                    return (
                      <div
                        key={tr.id}
                        className={`flex items-center justify-between rounded-lg border px-3 py-2 ${
                          got
                            ? 'border-emerald-500/50 bg-emerald-500/15'
                            : 'border-white/10 bg-slate-950/70'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          {got ? (
                            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                          ) : (
                            <Trophy className="h-4 w-4" style={{ color: tr.color }} />
                          )}
                          <div>
                            <div className="text-xs font-semibold text-white">{tr.name}</div>
                            <div className="text-[11px] text-slate-400">
                              {tr.biomeName} · X {tr.x} / Z {tr.z}
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            onTeleport(tr.x - 3, tr.z - 3);
                            onClose();
                          }}
                          className="rounded border border-white/15 px-2 py-1 text-[11px] font-medium text-slate-200 hover:bg-white/10"
                        >
                          Ir perto
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Teleports */}
              <div>
                <h3 className="mb-2 font-display text-sm font-bold text-white sm:text-base">
                  Viajar Rápido pelos Biomas & Montanhas
                </h3>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3">
                  {TELEPORT_LOCATIONS.map((loc) => (
                    <button
                      key={loc.name}
                      onClick={() => {
                        onTeleport(loc.x, loc.z);
                        onClose();
                      }}
                      className="flex items-start gap-2.5 rounded-lg border border-white/10 bg-slate-950/70 p-2.5 text-left hover:border-emerald-500/60 hover:bg-slate-800"
                    >
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                      <div>
                        <div className="text-xs font-semibold text-white sm:text-sm">{loc.name}</div>
                        <div className="mt-0.5 text-[11px] text-slate-400">{loc.desc}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
        </div>
        {/* Painel de status da direita (valores reais, sem nome) */}
        <aside className="hidden w-[138px] shrink-0 flex-col gap-2 overflow-y-auto border-l-2 border-sky-400/40 bg-[#0d1d38] p-2 pt-14 min-[700px]:flex sm:w-[152px]">
          <div className="flex flex-col items-center rounded-xl border-2 border-sky-400/50 bg-slate-950/70 px-2 py-3">
            <Shield className="h-12 w-12 text-sky-400 drop-shadow-[0_0_10px_rgba(56,189,248,0.8)]" />
            <div className="mt-1 text-center text-[11px] font-semibold leading-tight text-sky-200">
              Jogue, Explore,<br />Se Divirta!
            </div>
          </div>
          <div className="space-y-2.5 rounded-xl border-2 border-sky-400/40 bg-slate-950/70 p-2.5">
            <div className="flex items-center gap-2">
              <Heart className="h-6 w-6 shrink-0 fill-red-500 text-red-500" />
              <div className="leading-tight">
                <div className="text-[11px] font-semibold text-slate-300">Vida</div>
                <div className="text-sm font-black text-emerald-400">{vidaPct}%</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Drumstick className="h-6 w-6 shrink-0 text-amber-500" />
              <div className="leading-tight">
                <div className="text-[11px] font-semibold text-slate-300">Fome</div>
                <div className="text-sm font-black text-yellow-300">{fomePct}%</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Shield className="h-6 w-6 shrink-0 fill-sky-500/40 text-sky-400" />
              <div className="leading-tight">
                <div className="text-[11px] font-semibold text-slate-300">Defesa</div>
                <div className="text-sm font-black text-sky-300">{defesaPct}%</div>
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <Star className="h-6 w-6 shrink-0 fill-emerald-400 text-emerald-400" />
                <div className="leading-tight">
                  <div className="text-[11px] font-semibold text-slate-300">Nível</div>
                  <div className="text-sm font-black text-emerald-400">{nivelJogador}</div>
                </div>
              </div>
              <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-slate-800">
                <div className="h-full rounded-full bg-emerald-400" style={{ width: `${Math.max(4, nivelPct)}%` }} />
              </div>
              <div className="mt-0.5 text-[10px] text-slate-400">Troféus {collectedTrophies.length}/5</div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
