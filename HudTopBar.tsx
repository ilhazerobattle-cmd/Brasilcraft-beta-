import { Camera, Gamepad2, Hammer, Maximize2, Menu, Mic, MicOff, RotateCcw, Smartphone, Trophy, Volume2, VolumeX } from 'lucide-react';
import type { HudSnapshot } from '../engine/worldEngine.ts';
import type { MenuTab } from './GameModal.tsx';
import { Minimap } from './Minimap.tsx';

const CAMERA_NAMES = { first: '1ª pessoa', second: '2ª pessoa', third: '3ª pessoa' } as const;
const CAMERA_SHORT = { first: '1ª', second: '2ª', third: '3ª' } as const;

export interface HudTopBarProps {
  worldName: string;
  hud: HudSnapshot;
  timeLabel: string;
  localPlayerId: string | null;
  muted: boolean;
  touchHudMode: 'auto' | 'on' | 'off';
  showTouchHud: boolean;
  onOpenMenu: (tab: MenuTab) => void;
  onToggleMenu: () => void;
  onToggleCamera: () => void;
  onToggleVoice: () => void;
  onCycleTouchHud: () => void;
  onFullscreen: () => void;
  onUnstuck: () => void;
  onToggleMute: () => void;
}

const textBtn =
  'flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-slate-950/90 px-3 text-xs font-semibold text-white shadow-md transition-colors hover:bg-slate-900 active:bg-slate-800';
const iconBtn =
  'flex h-8 min-w-8 items-center justify-center gap-1 rounded-md px-1.5 text-slate-200 transition-colors hover:bg-white/10 active:bg-white/15';

export function HudTopBar({
  worldName,
  hud,
  timeLabel,
  localPlayerId,
  muted,
  touchHudMode,
  showTouchHud,
  onOpenMenu,
  onToggleMenu,
  onToggleCamera,
  onToggleVoice,
  onCycleTouchHud,
  onFullscreen,
  onUnstuck,
  onToggleMute,
}: HudTopBarProps) {
  const trophies = hud.collectedTrophies.length;
  const touchLabel =
    touchHudMode === 'auto' ? 'automático' : touchHudMode === 'on' ? 'ligados' : 'desligados';
  const hasChips =
    hud.worldMode === 'online' ||
    hud.gamepadConnected ||
    hud.boostActive ||
    hud.nearbySpeakers.length > 0;

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-20 flex items-start justify-between gap-2 p-2 sm:p-3">
      {/* Esquerda: identidade do mundo, bioma, hora e posição */}
      <div className="pointer-events-auto flex min-w-0 max-w-[62vw] flex-col gap-1 rounded-xl border border-white/10 bg-slate-950/88 px-3 py-2 shadow-lg sm:max-w-sm">
        <div className="truncate font-display text-sm font-bold text-white" title={`Seed ${hud.worldSeed}`}>
          {worldName}
        </div>

        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-300">
          <span className="flex items-center gap-1.5 font-semibold" style={{ color: hud.biome.accent }}>
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: hud.biome.accent }} />
            {hud.biome.name}
          </span>
          <span className="text-slate-600">|</span>
          <span className="font-mono-hud text-amber-200">
            {timeLabel} · {hud.timePhase}
          </span>
        </div>

        <div className="flex items-center gap-2 text-[11px] text-slate-400">
          <span className="font-mono-hud text-slate-300">
            X {hud.x} · Y {hud.y} · Z {hud.z}
          </span>
          <button
            onClick={() => onOpenMenu('mapa')}
            title="Ver troféus e mapa"
            className="flex items-center gap-1 rounded px-1 font-mono-hud text-amber-300 hover:bg-white/10 hover:text-amber-200"
          >
            <Trophy className="h-3 w-3" />
            <span>{trophies}/5</span>
          </button>
        </div>

        {hasChips && (
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            {hud.worldMode === 'online' && (
              <span
                className={`rounded-md bg-slate-900 px-1.5 py-px text-[10px] font-semibold ${
                  hud.connected ? 'text-emerald-400' : 'text-amber-400'
                }`}
              >
                {hud.connected ? `${hud.playerCount} online` : 'Reconectando'}
              </span>
            )}
            {hud.gamepadConnected && (
              <span
                title={hud.gamepadName || 'Controle Bluetooth'}
                className="flex items-center gap-1 rounded-md bg-slate-900 px-1.5 py-px text-[10px] text-sky-300"
              >
                <Gamepad2 className="h-3 w-3" />
              </span>
            )}
            {hud.boostActive && (
              <span className="rounded-md bg-slate-900 px-1.5 py-px text-[10px] font-semibold text-fuchsia-300">
                Turbo
              </span>
            )}
            {hud.nearbySpeakers.length > 0 && (
              <span className="flex items-center gap-1 rounded-md bg-slate-900 px-1.5 py-px text-[10px] text-emerald-300">
                <Mic className="h-3 w-3" />
                {hud.nearbySpeakers.map((s) => `${s.name} (${s.distance}m)`).join(', ')}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Direita: ações principais, controles agrupados e minimapa */}
      <div className="pointer-events-auto flex flex-col items-end gap-1.5">
        <div className="flex items-center gap-1.5">
          <button onClick={() => onOpenMenu('crafting')} className={textBtn}>
            <Hammer className="h-3.5 w-3.5 text-amber-400" />
            <span>Crafting</span>
          </button>
          <button onClick={onToggleMenu} className={textBtn}>
            <Menu className="h-3.5 w-3.5 text-emerald-400" />
            <span>Menu</span>
          </button>
        </div>

        <div className="flex items-center gap-0.5 rounded-lg border border-white/10 bg-slate-950/90 p-0.5 shadow-md">
          <button
            onClick={onToggleCamera}
            title={`Câmera: ${CAMERA_NAMES[hud.cameraMode]} (trocar)`}
            aria-label={`Câmera: ${CAMERA_NAMES[hud.cameraMode]} (trocar)`}
            className={iconBtn}
          >
            <Camera className="h-3.5 w-3.5 text-sky-400" />
            <span className="font-mono-hud text-[10px] font-bold text-sky-200">{CAMERA_SHORT[hud.cameraMode]}</span>
          </button>

          <button
            onClick={onToggleVoice}
            title="Chat de voz por aproximação"
            aria-label={hud.voiceActive ? 'Desligar microfone' : 'Ligar microfone'}
            className={`${iconBtn} ${
              hud.voiceActive
                ? hud.voiceSpeaking
                  ? 'bg-emerald-500/35 text-emerald-100'
                  : 'bg-emerald-600/20 text-emerald-200'
                : ''
            }`}
          >
            {hud.voiceActive ? (
              <Mic className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <MicOff className="h-3.5 w-3.5 text-slate-400" />
            )}
          </button>

          <button
            onClick={onCycleTouchHud}
            title={`Botões na tela: ${touchLabel} (trocar)`}
            aria-label={`Botões na tela: ${touchLabel} (trocar)`}
            className={`${iconBtn} ${showTouchHud ? 'bg-emerald-600/25 text-emerald-200' : ''}`}
          >
            <Smartphone className="h-3.5 w-3.5" />
          </button>

          <span className="mx-0.5 h-5 w-px bg-white/10" aria-hidden />

          <button onClick={onFullscreen} title="Tela cheia em paisagem" aria-label="Tela cheia em paisagem" className={iconBtn}>
            <Maximize2 className="h-3.5 w-3.5 text-sky-300" />
          </button>
          <button onClick={onUnstuck} title="Destravar personagem (R)" aria-label="Destravar personagem" className={iconBtn}>
            <RotateCcw className="h-3.5 w-3.5 text-amber-300" />
          </button>
          <button
            onClick={onToggleMute}
            aria-label={muted ? 'Ativar som' : 'Silenciar som'}
            title={muted ? 'Ativar som' : 'Silenciar som'}
            className={iconBtn}
          >
            {muted ? (
              <VolumeX className="h-3.5 w-3.5 text-rose-400" />
            ) : (
              <Volume2 className="h-3.5 w-3.5 text-emerald-400" />
            )}
          </button>
        </div>

        <div className={showTouchHud ? 'hidden' : 'hidden sm:block'}>
          <Minimap
            playerX={hud.x}
            playerZ={hud.z}
            playerYaw={hud.yaw}
            players={hud.players}
            vehicles={hud.vehicles}
            localPlayerId={localPlayerId}
            collectedTrophies={hud.collectedTrophies}
          />
        </div>
      </div>
    </div>
  );
}
