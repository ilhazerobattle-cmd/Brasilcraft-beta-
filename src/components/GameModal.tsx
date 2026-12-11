import { useEffect, useState, type ReactNode } from 'react';
import {
  Anchor,
  ArrowRight,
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
  type FurnaceState,
  getItemInfo,
  ITEM_DEFS,
  type HatStyle,
  PLACEABLE_BLOCKS,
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
import { ItemIcon } from './ItemIcon.tsx';
import { SkinPreview } from './SkinPreview.tsx';
import { ControlsPanel } from './ControlsPanel.tsx';
import { FriendsPanel } from './FriendsPanel.tsx';
import type { HudSize } from '../engine/touchHudLayout.ts';

export type MenuTab =
  | 'crafting'
  | 'fornalha'
  | 'blocos'
  | 'veiculos'
  | 'personagem'
  | 'mapa'
  | 'controles'
  | 'amigos'
  | 'mundos'
  | 'configuracoes';

interface GameModalProps {
  open: boolean;
  initialTab?: MenuTab;
  onClose: () => void;
  hotbar: number[];
  offhandItem: number;
  activeSlot: number;
  inventory: Record<number, number>;
  armor: ArmorLoadout;
  onEquipArmor: (slot: ArmorSlotType, itemId: number) => void;
  onEquipArmorSet: (setId: number, on: boolean) => void;
  creativeMode: boolean;
  onToggleCreative: () => void;
  onCraft: (recipe: CraftingRecipe) => void;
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
  nameLocked: boolean;
  savedWorlds: SavedWorldMeta[];
  activeWorldId: string | null;
  onDeleteWorld: (id: string) => void;
  onlineNames: string[];
  gamepadConnected: boolean;
  gamepadName: string | null;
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
  /** Sair do mundo e voltar ao lobby (Configurações limpas). */
  onSairDoMundo?: () => void;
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
  nameLocked,
  savedWorlds,
  activeWorldId,
  onDeleteWorld,
  onlineNames,
  gamepadConnected,
  gamepadName,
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
  onSairDoMundo,
}: GameModalProps) {
  const [tab, setTab] = useState<MenuTab>(initialTab);
  const [craftFilter, setCraftFilter] = useState<
    'all' | 'equipamentos' | 'armaduras' | 'materiais' | 'especiais' | 'veiculos'
  >('all');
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

  useEffect(() => {
    if (open) {
      setTab(mesaConstrucao ? 'crafting' : initialTab);
      setDraftName(playerName);
      setDraftSkin(skin);
    }
  }, [open, initialTab, playerName, skin, mesaConstrucao]);

  if (!open) return null;

  const tabs: { id: MenuTab; label: string; icon: typeof Shapes }[] = [
    { id: 'crafting', label: 'Mesa & Crafting', icon: Hammer },
    { id: 'fornalha', label: 'Fornalha', icon: Flame },
    { id: 'blocos', label: 'Inventário', icon: Shapes },
    { id: 'veiculos', label: 'Garagem', icon: Car },
    { id: 'personagem', label: 'Skin', icon: Palette },
    { id: 'mapa', label: 'Mundo & Clima', icon: Compass },
    { id: 'controles', label: 'Teclado & Controle', icon: Keyboard },
    { id: 'amigos', label: 'Amigos', icon: Users },
    { id: 'mundos', label: 'Mundos', icon: Globe },
    { id: 'configuracoes', label: 'Configurações', icon: Settings },
  ];

  const allEquipableIds = [
    ...Object.keys(ITEM_DEFS).map(Number),
    ...PLACEABLE_BLOCKS,
  ];

  const ownedIds = allEquipableIds.filter((id) => (inventory[id] || 0) > 0);
  const visibleRecipes =
    craftFilter === 'all'
      ? CRAFTING_RECIPES
      : CRAFTING_RECIPES.filter((r) => r.category === craftFilter);

  const canCraft = (rec: CraftingRecipe) =>
    rec.ingredients.every((ing) => (inventory[ing.blockId] || 0) >= ing.count);

  // --- Grade de montar receita ---
  const tamanhoGrade = mesaConstrucao ? 3 : 2;
  const celulasGrade = mesaConstrucao ? [0, 1, 2, 3, 4, 5, 6, 7, 8] : [0, 1, 3, 4];
  const naGrade = (id: number) =>
    grade.reduce((soma, c) => soma + (c && c.id === id ? c.count : 0), 0);
  const disponivel = (id: number) =>
    creativeMode ? 99 : Math.max(0, (inventory[id] || 0) - naGrade(id));
  const receitaDaGrade = (() => {
    const postos = new Map<number, number>();
    for (const idx of celulasGrade) {
      const c = grade[idx];
      if (c) postos.set(c.id, (postos.get(c.id) || 0) + c.count);
    }
    if (postos.size === 0) return null;
    return (
      CRAFTING_RECIPES.find(
        (rec) =>
          rec.ingredients.length === postos.size &&
          rec.ingredients.every((ing) => postos.get(ing.blockId) === ing.count),
      ) || null
    );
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
  const montarNaGrade = (rec: CraftingRecipe) => {
    if (!canCraft(rec) && !creativeMode) return;
    const next: ({ id: number; count: number } | null)[] = Array(9).fill(null);
    // Ingrediente único (ex.: 4 madeiras = mesa): espalha 1 por quadradinho.
    if (rec.ingredients.length === 1 && rec.ingredients[0].count <= celulasGrade.length) {
      for (let i = 0; i < rec.ingredients[0].count; i++) {
        next[celulasGrade[i]] = { id: rec.ingredients[0].blockId, count: 1 };
      }
    } else {
      rec.ingredients.slice(0, celulasGrade.length).forEach((ing, i) => {
        next[celulasGrade[i]] = { id: ing.blockId, count: ing.count };
      });
    }
    setGrade(next);
    setCraftMessage(`Receita montada na grade: ${rec.name} — toca no resultado para fabricar!`);
  };
  const fabricarDaGrade = () => {
    if (!receitaDaGrade) return;
    const rec = receitaDaGrade;
    onCraft(rec);
    setGrade(Array(9).fill(null));
    setCraftMessage(`Fabricado na grade: ${rec.name}!`);
    if (rec.outputBlockId) {
      const info = getItemInfo(rec.outputBlockId);
      if (info?.armorSet) onEquipArmorSet(rec.outputBlockId, true);
      else if (info?.kind === 'armor' && info.armorSlot) onEquipArmor(info.armorSlot, rec.outputBlockId);
      else onAssignHotbarSlot(activeSlot, rec.outputBlockId);
    }
    if (rec.spawnVehicle) onClose();
  };

  const totalDefense =
    (getItemInfo(armor.helmet)?.defense || 0) +
    (getItemInfo(armor.chestplate)?.defense || 0) +
    (getItemInfo(armor.leggings)?.defense || 0) +
    (getItemInfo(armor.boots)?.defense || 0) +
    (getItemInfo(offhandItem)?.kind === 'shield' ? getItemInfo(offhandItem)?.defense || 0 : 0);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/80 p-2 sm:p-4">
      <div className="flex max-h-[94dvh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-white/15 bg-slate-900 text-slate-100 shadow-2xl">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-3 py-2.5 sm:px-5 sm:py-3">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-base font-bold tracking-tight text-white whitespace-nowrap shrink-0 sm:text-lg">
              BrasilCraft
            </h2>
            <div className="flex max-w-full items-center gap-1 overflow-x-auto rounded-lg bg-slate-950 p-1">
              {tabs.map((t) => {
                const Icon = t.icon;
                const active = tab === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => setTab(t.id)}
                    className={`flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 sm:px-2.5 sm:py-1.5 sm:text-xs ${
                      active ? 'bg-emerald-600 text-white' : 'text-slate-300 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={onToggleCreative}
              title="Alternar entre Sobrevivência e Criativo (2x Espaço para voar)"
              className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 sm:text-xs ${
                creativeMode
                  ? 'border-sky-400 bg-sky-500/25 text-sky-200'
                  : 'border-amber-400/50 bg-amber-500/15 text-amber-200'
              }`}
            >
              {creativeMode ? 'Criativo (Voar)' : 'Sobrevivência'}
            </button>
            <button
              onClick={onClose}
              aria-label="Fechar menu"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-slate-300 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-5">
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
              <div className="grid grid-cols-1 gap-3 rounded-2xl border border-amber-400/30 bg-gradient-to-br from-amber-950/60 via-slate-950/85 to-emerald-950/50 p-3 sm:grid-cols-[auto_1fr] sm:p-4">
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
                      title={receitaDaGrade ? `Fabricar: ${receitaDaGrade.name}` : 'Monta uma receita na grade'}
                      className={`relative flex h-16 w-16 items-center justify-center rounded-xl border-2 transition-all sm:h-[4.5rem] sm:w-[4.5rem] ${
                        receitaDaGrade
                          ? 'border-emerald-300 bg-emerald-500/25 shadow-[0_0_18px_rgba(52,211,153,0.45)] hover:scale-105'
                          : 'cursor-not-allowed border-white/10 bg-slate-900/70 opacity-60'
                      }`}
                    >
                      {receitaDaGrade?.outputBlockId ? (
                        <ItemIcon itemId={receitaDaGrade.outputBlockId} sizeClass="h-10 w-10" />
                      ) : (
                        <Hammer className="h-7 w-7 text-slate-500" />
                      )}
                      {receitaDaGrade && (receitaDaGrade.outputCount || 1) > 1 && (
                        <span className="font-mono-hud absolute bottom-0.5 right-1.5 text-xs font-black text-emerald-200">
                          x{receitaDaGrade.outputCount}
                        </span>
                      )}
                    </button>
                    <span className="max-w-[7rem] text-center text-[10px] font-semibold leading-tight text-slate-300">
                      {receitaDaGrade ? receitaDaGrade.name : 'resultado'}
                    </span>
                    <button
                      onClick={() => setGrade(Array(9).fill(null))}
                      className="rounded-md border border-white/15 px-2 py-0.5 text-[10px] font-semibold text-slate-300 hover:bg-white/10"
                    >
                      Limpar grade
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
                    Tocar num quadradinho com outro item selecionado tira 1 dele. As receitas prontas continuam aqui embaixo — o botão <b>Montar</b> põe a receita na grade sozinho.
                  </p>
                </div>
              </div>

              {/* Filter Tabs */}
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['all', 'Tudo'],
                    ['equipamentos', 'Ferramentas & Armas'],
                    ['armaduras', 'Armaduras & Escudos'],
                    ['materiais', 'Madeiras & Blocos'],
                    ['especiais', 'Especiais'],
                    ['veiculos', 'Veículos'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    onClick={() => setCraftFilter(id)}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap shrink-0 sm:px-3 sm:py-1.5 sm:text-xs ${
                      craftFilter === id
                        ? 'border-emerald-400 bg-emerald-600/25 text-emerald-200'
                        : 'border-white/10 bg-slate-950 text-slate-300 hover:border-white/25'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {/* Resource Strip */}
              <div>
                <div className="mb-1.5 text-xs font-semibold text-slate-300">Seu Inventário Atual</div>
                {ownedIds.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-white/15 bg-slate-950/50 px-3 py-2 text-xs text-slate-400">
                    Inventário vazio. Quebre árvores, terra ou minérios nas cavernas para coletar os drops no chão!
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {ownedIds.map((id) => {
                      const info = getItemInfo(id);
                      if (!info) return null;
                      return (
                        <div
                          key={id}
                          className="flex items-center gap-1.5 rounded-md border border-white/10 bg-slate-950 px-2 py-1 text-xs"
                        >
                          <ItemIcon itemId={id} sizeClass="h-4 w-4" />
                          <span className="text-slate-200">{info.name}</span>
                          <span className="font-mono-hud font-bold text-emerald-400">
                            {inventory[id] || 0}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Recipes Grid */}
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {visibleRecipes.map((rec) => {
                  const craftable = canCraft(rec);
                  const outInfo = rec.outputBlockId ? getItemInfo(rec.outputBlockId) : null;
                  return (
                    <div
                      key={rec.id}
                      className={`flex flex-col justify-between rounded-xl border p-3.5 ${
                        craftable
                          ? 'border-emerald-500/40 bg-slate-950/85'
                          : 'border-white/10 bg-slate-950/50 opacity-85'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            {rec.outputBlockId ? (
                              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-white/10 bg-slate-900">
                                <ItemIcon itemId={rec.outputBlockId} sizeClass="h-6 w-6" />
                              </div>
                            ) : (
                              <Wrench className="h-4 w-4 text-amber-400" />
                            )}
                            <div>
                              <h3 className="font-display text-sm font-bold text-white">{rec.name}</h3>
                              {outInfo?.defense && (
                                <span className="text-[10px] font-semibold text-sky-300">
                                  +{outInfo.defense} Defesa
                                </span>
                              )}
                              {outInfo?.damage && (
                                <span className="text-[10px] font-semibold text-rose-300">
                                  {outInfo.damage} Dano
                                </span>
                              )}
                            </div>
                          </div>
                          <span className="text-[10px] capitalize text-slate-400">{rec.category}</span>
                        </div>
                        <p className="mt-1.5 text-xs text-slate-400">{rec.description}</p>
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {rec.ingredients.map((ing) => {
                            const info = getItemInfo(ing.blockId);
                            const have = inventory[ing.blockId] || 0;
                            const ok = have >= ing.count;
                            return (
                              <span
                                key={ing.blockId}
                                className={`flex items-center gap-1 rounded border px-1.5 py-0.5 text-[11px] ${
                                  ok
                                    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                                    : 'border-rose-500/30 bg-rose-500/10 text-rose-300'
                                }`}
                              >
                                <ItemIcon itemId={ing.blockId} sizeClass="h-3.5 w-3.5" />
                                <span>
                                  {info?.name || `#${ing.blockId}`} ({have}/{ing.count})
                                </span>
                              </span>
                            );
                          })}
                        </div>
                      </div>

                      <div className="mt-3 flex justify-end gap-1.5 border-t border-white/10 pt-2.5">
                        <button
                          disabled={!craftable}
                          onClick={() => montarNaGrade(rec)}
                          title="Põe os ingredientes na grade de montar receita"
                          className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                            craftable
                              ? 'border-amber-400/60 bg-amber-500/15 text-amber-200 hover:bg-amber-500/30'
                              : 'cursor-not-allowed border-white/5 bg-slate-800 text-slate-500'
                          }`}
                        >
                          Montar na grade
                        </button>
                        <button
                          disabled={!craftable}
                          onClick={() => {
                            onCraft(rec);
                            setCraftMessage(`Fabricado: ${rec.name}!`);
                            if (rec.outputBlockId) {
                              const info = getItemInfo(rec.outputBlockId);
                              if (info?.armorSet) {
                                onEquipArmorSet(rec.outputBlockId, true);
                              } else if (info?.kind === 'armor' && info.armorSlot) {
                                onEquipArmor(info.armorSlot, rec.outputBlockId);
                              } else {
                                onAssignHotbarSlot(activeSlot, rec.outputBlockId);
                              }
                            }
                            if (rec.spawnVehicle) {
                              onClose();
                            }
                          }}
                          className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                            craftable
                              ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                              : 'cursor-not-allowed bg-slate-800 text-slate-500'
                          }`}
                        >
                          {rec.spawnVehicle ? 'Montar & Chamar' : 'Fabricar'}
                        </button>
                      </div>
                    </div>
                  );
                })}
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
            <div className="space-y-4">
              {/* Inventário novo: personagem + grade de quadradinhos */}
              <div className="grid grid-cols-1 gap-3 rounded-2xl border border-emerald-400/25 bg-gradient-to-br from-emerald-950/50 via-slate-950/85 to-sky-950/50 p-3 sm:grid-cols-[180px_1fr] sm:p-4">
                <div className="space-y-2">
                  <SkinPreview skin={skin} name={playerName} armor={armor} compact />
                  <div className="text-center text-[11px] font-semibold text-slate-300">
                    {playerName} · Defesa +{totalDefense}
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="mb-1.5 text-xs font-bold text-white">
                    🎒 Inventário — toca num quadradinho para equipar na mão (slot #{activeSlot + 1})
                  </div>
                  <div className="flex max-h-56 flex-wrap gap-1.5 overflow-y-auto pr-1">
                    {allEquipableIds.map((bid) => {
                      const info = getItemInfo(bid);
                      if (!info) return null;
                      const qty = inventory[bid] || 0;
                      const hasItem = creativeMode || qty > 0;
                      const equipado = hotbar[activeSlot] === bid || offhandItem === bid;
                      return (
                        <button
                          key={bid}
                          disabled={!hasItem}
                          title={`${info.name}${creativeMode ? ' — ∞' : ` — ${qty} un.`}`}
                          onClick={() => {
                            if (info.armorSet) onEquipArmorSet(bid, true);
                            else if (info.kind === 'armor' && info.armorSlot) onEquipArmor(info.armorSlot, bid);
                            else onAssignHotbarSlot(activeSlot, bid);
                          }}
                          className={`relative flex h-11 w-11 items-center justify-center rounded-lg border-2 transition-colors ${
                            equipado
                              ? 'border-emerald-300 bg-emerald-500/25'
                              : 'border-white/12 bg-slate-900/85 hover:border-white/35'
                          } ${!hasItem ? 'cursor-not-allowed opacity-35' : ''}`}
                        >
                          <ItemIcon itemId={bid} sizeClass="h-7 w-7" />
                          <span className="font-mono-hud absolute bottom-0 right-0.5 text-[9px] font-black text-emerald-300">
                            {creativeMode ? '∞' : qty > 0 ? qty : ''}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-1.5 text-[11px] text-slate-400">
                    Armadura veste tocando no quadradinho. Os detalhes de cada item continuam na lista aqui embaixo.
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
                  {creativeMode ? 'Modo Livre: Tudo Infinito' : 'Modo Sobrevivência'}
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

          {tab === 'veiculos' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/10 bg-slate-950/60 p-3">
                <div>
                  <div className="text-sm font-semibold text-white">Cor da Pintura</div>
                  <div className="text-xs text-slate-400">O veículo será criado logo à sua frente no mundo.</div>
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
                  const isPlane = v.category === 'aviao';
                  const isBoat = v.category === 'barco';
                  return (
                    <div
                      key={v.type}
                      className="flex flex-col justify-between rounded-xl border border-white/10 bg-slate-950/70 p-3.5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            {isPlane ? (
                              <Plane className="h-4 w-4 text-sky-400" />
                            ) : isBoat ? (
                              <Anchor className="h-4 w-4 text-cyan-400" />
                            ) : (
                              <Car className="h-4 w-4 text-amber-400" />
                            )}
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
                          {isPlane
                            ? 'W/S acelera · Espaço sobe'
                            : isBoat
                              ? 'WASD navega · Shift turbo'
                              : 'WASD dirige · Shift turbo'}
                        </span>
                        <button
                          onClick={() => {
                            onSpawnVehicle(v.type, selectedColor);
                            onClose();
                          }}
                          className="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 whitespace-nowrap shrink-0"
                        >
                          Chamar Veículo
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
    </div>
  );
}
