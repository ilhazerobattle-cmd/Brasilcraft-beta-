import { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeftRight,
  ArrowUp,
  Box,
  Feather,
  Hammer,
  Hand,
  Move,
  PackageMinus,
  Shield,
  Utensils,
  Volume2,
  Zap,
} from 'lucide-react';
import { VEHICLE_CATALOG, type VehicleState } from '../shared/types.ts';
import type { HudOffset } from '../engine/touchHudLayout.ts';

interface TouchGamepadHudProps {
  visible: boolean;
  inVehicle: VehicleState | null;
  hasNearbyAction: boolean;
  nearbyLabel?: string;
  creativeMode: boolean;
  isFlying: boolean;
  underwater: boolean;
  /** Agachar alternando ligado: botão Agachar fica aceso. */
  agachado: boolean;
  holdingFood: boolean;
  hasShield: boolean;
  /** Escala do HUD (0.78 pequeno, 0.88 médio, 1.05 grande). */
  hudScale: number;
  /** Quando ligado, os botões não disparam: arrastar move os grupos. */
  editMode: boolean;
  stickOffset: HudOffset;
  actionsOffset: HudOffset;
  onOffsetChange: (group: 'stick' | 'actions', offset: HudOffset) => void;
  onMove: (mx: number, my: number) => void;
  onBreakHold: (held: boolean) => void;
  onShieldHold: (held: boolean) => void;
  onVirtualKey: (code: string, pressed: boolean) => void;
  onAction: (
    action: 'jump' | 'break' | 'place' | 'vehicle' | 'horn' | 'camera' | 'unstuck' | 'swap' | 'drop' | 'eat' | 'fly',
  ) => void;
}

type DragState = {
  group: 'stick' | 'actions';
  startX: number;
  startY: number;
  base: HudOffset;
  cur: HudOffset;
};

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

export function TouchGamepadHud({
  visible,
  inVehicle,
  hasNearbyAction,
  nearbyLabel = 'Entrar / Usar (E)',
  creativeMode,
  isFlying,
  underwater,
  agachado,
  holdingFood,
  hasShield,
  hudScale,
  editMode,
  stickOffset,
  actionsOffset,
  onOffsetChange,
  onMove,
  onBreakHold,
  onShieldHold,
  onVirtualKey,
  onAction,
}: TouchGamepadHudProps) {
  const padRef = useRef<HTMLDivElement | null>(null);
  const quebrarPointerId = useRef<number | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const [drag, setDrag] = useState<DragState | null>(null);

  if (!visible) return null;

  const isPlane = inVehicle ? VEHICLE_CATALOG[inVehicle.type].category === 'aviao' : false;

  const updateStick = (clientX: number, clientY: number) => {
    const el = padRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.36;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    setKnob({ x: dx, y: dy });
    onMove(dx / maxR, dy / maxR);
  };

  const resetStick = () => {
    setKnob({ x: 0, y: 0 });
    onMove(0, 0);
  };

  // --- Modo de edição: arrastar os grupos (analógico / botões) para mover ---
  const offsetFor = (group: 'stick' | 'actions'): HudOffset => {
    if (drag && drag.group === group) return drag.cur;
    return group === 'stick' ? stickOffset : actionsOffset;
  };

  const startDrag = (group: 'stick' | 'actions') => (e: React.PointerEvent<HTMLDivElement>) => {
    if (!editMode) return;
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    const base = group === 'stick' ? stickOffset : actionsOffset;
    setDrag({ group, startX: e.clientX, startY: e.clientY, base, cur: base });
  };

  const moveDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!drag) return;
    const cur = {
      x: clamp(drag.base.x + (e.clientX - drag.startX), -160, 160),
      y: clamp(drag.base.y + (drag.startY - e.clientY), -160, 200),
    };
    setDrag({ ...drag, cur });
  };

  const endDrag = () => {
    if (!drag) return;
    onOffsetChange(drag.group, drag.cur);
    setDrag(null);
  };

  const stickOff = offsetFor('stick');
  const actionsOff = offsetFor('actions');

  // Tamanho médio: analógico e botões menores que antes, para a visão ficar
  // mais limpa. O tamanho exato vem de hudScale (Pequeno / Médio / Grande).
  const btnPrimary =
    'flex h-8 min-w-[54px] items-center justify-center gap-1 rounded-xl border px-2 text-[10px] font-bold text-white active:scale-95';
  const btnSecondary =
    'flex h-7 min-w-[54px] items-center justify-center gap-1 rounded-xl border px-2 text-[10px] font-bold active:scale-95';

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-12 z-20 flex items-end justify-between px-3 sm:bottom-16 sm:px-6">
      {/* Left: Virtual Analog Stick */}
      <div style={{ transform: `translate(${stickOff.x}px, ${-stickOff.y}px)` }}>
        <div
          style={{ transform: `scale(${hudScale})`, transformOrigin: 'bottom left' }}
          className="relative"
        >
          <div
            ref={padRef}
            onPointerDown={(e) => {
              if (editMode) return;
              e.preventDefault();
              e.currentTarget.setPointerCapture(e.pointerId);
              updateStick(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (editMode) return;
              if (e.buttons === 0 && e.pointerType === 'mouse') return;
              if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                updateStick(e.clientX, e.clientY);
              }
            }}
            onPointerUp={(e) => {
              if (editMode) return;
              if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                e.currentTarget.releasePointerCapture(e.pointerId);
              }
              resetStick();
            }}
            onPointerCancel={resetStick}
            className="pointer-events-auto relative flex h-20 w-20 touch-none select-none items-center justify-center rounded-full border-2 border-white/25 bg-slate-950/75 shadow-xl"
          >
            <div className="pointer-events-none absolute inset-2.5 rounded-full border border-white/10" />
            <span className="pointer-events-none absolute top-1 text-[9px] font-bold text-slate-400">W</span>
            <span className="pointer-events-none absolute bottom-1 text-[9px] font-bold text-slate-400">S</span>
            <span className="pointer-events-none absolute left-1.5 text-[9px] font-bold text-slate-400">A</span>
            <span className="pointer-events-none absolute right-1.5 text-[9px] font-bold text-slate-400">D</span>
            <div
              className="pointer-events-none h-8 w-8 rounded-full border-2 border-emerald-400 bg-emerald-500/80 shadow-lg"
              style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }}
            />
            {editMode && (
              <div
                onPointerDown={startDrag('stick')}
                onPointerMove={moveDrag}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                className="pointer-events-auto absolute -inset-1 flex touch-none items-center justify-center rounded-full border-2 border-dashed border-amber-400/80 bg-amber-400/10"
                title="Arraste para mover o analógico"
              >
                <span className="flex items-center gap-1 rounded bg-slate-950/90 px-1.5 py-0.5 text-[9px] font-bold text-amber-200">
                  <Move className="h-3 w-3" /> Mover
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Right: Action Buttons */}
      <div style={{ transform: `translate(${actionsOff.x}px, ${-actionsOff.y}px)` }}>
        <div
          style={{ transform: `scale(${hudScale})`, transformOrigin: 'bottom right' }}
          className="relative"
        >
          <div className="pointer-events-auto grid grid-cols-2 gap-1.5 touch-none select-none">
            {inVehicle ? (
              isPlane ? (
                <>
                  <button
                    onPointerDown={() => onVirtualKey('jump', true)}
                    onPointerUp={() => onVirtualKey('jump', false)}
                    onPointerCancel={() => onVirtualKey('jump', false)}
                    className={`${btnPrimary} border-sky-400/50 bg-sky-600/85`}
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                    <span>Subir</span>
                  </button>
                  <button
                    onPointerDown={() => onVirtualKey('down', true)}
                    onPointerUp={() => onVirtualKey('down', false)}
                    onPointerCancel={() => onVirtualKey('down', false)}
                    className={`${btnPrimary} border-white/20 bg-slate-900/90 text-slate-100`}
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                    <span>Descer</span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    onPointerDown={() => onVirtualKey('boost', true)}
                    onPointerUp={() => onVirtualKey('boost', false)}
                    onPointerCancel={() => onVirtualKey('boost', false)}
                    className={`${btnPrimary} border-amber-400/50 bg-amber-600/85`}
                  >
                    <Zap className="h-3.5 w-3.5" />
                    <span>Turbo</span>
                  </button>
                  <button
                    onClick={() => onAction('horn')}
                    className={`${btnPrimary} border-white/20 bg-slate-900/90 text-slate-100`}
                  >
                    <Volume2 className="h-3.5 w-3.5 text-sky-400" />
                    <span>Buzina</span>
                  </button>
                </>
              )
            ) : (
              <>
                {holdingFood && (
                  <button
                    onPointerDown={(e) => {
                      e.preventDefault();
                      onAction('eat');
                    }}
                    className="col-span-2 flex h-7 items-center justify-center gap-1 rounded-xl border border-orange-400/60 bg-orange-600/85 px-2 text-[10px] font-bold text-white active:scale-95"
                  >
                    <Utensils className="h-3.5 w-3.5" />
                    <span>Comer</span>
                  </button>
                )}
                {hasShield && (
                  <button
                    onPointerDown={(e) => {
                      e.preventDefault();
                      e.currentTarget.setPointerCapture(e.pointerId);
                      onShieldHold(true);
                    }}
                    onPointerUp={() => onShieldHold(false)}
                    onPointerCancel={() => onShieldHold(false)}
                    className="col-span-2 flex h-7 items-center justify-center gap-1 rounded-xl border border-sky-400/60 bg-sky-700/85 px-2 text-[10px] font-bold text-white active:scale-95"
                  >
                    <Shield className="h-3.5 w-3.5" />
                    <span>Defender (Segurar)</span>
                  </button>
                )}
                <button
                  onPointerDown={(e) => {
                    e.preventDefault();
                    quebrarPointerId.current = e.pointerId;
                    e.currentTarget.setPointerCapture(e.pointerId);
                    onBreakHold(true);
                  }}
                  onPointerUp={(e) => {
                    // Só o dedo que apertou solta a quebra: outro toque
                    // (girar a câmera/analógico) não cancela no meio.
                    if (quebrarPointerId.current !== e.pointerId) return;
                    quebrarPointerId.current = null;
                    onBreakHold(false);
                  }}
                  onPointerCancel={(e) => {
                    if (quebrarPointerId.current !== e.pointerId) return;
                    quebrarPointerId.current = null;
                    onBreakHold(false);
                  }}
                  className={`${btnPrimary} border-rose-400/40 bg-slate-950/90 text-rose-300`}
                >
                  <Hammer className="h-3.5 w-3.5" />
                  <span>Quebrar</span>
                </button>
                <button
                  onPointerDown={(e) => {
                    e.preventDefault();
                    onAction('place');
                  }}
                  className={`${btnPrimary} border-emerald-400/40 bg-slate-950/90 text-emerald-300`}
                >
                  <Box className="h-3.5 w-3.5" />
                  <span>Colocar</span>
                </button>
                <button
                  onPointerDown={(e) => {
                    e.preventDefault();
                    onAction('swap');
                  }}
                  className={`${btnSecondary} border-sky-400/35 bg-slate-950/90 text-sky-300`}
                >
                  <ArrowLeftRight className="h-3 w-3" />
                  <span>Mão Esq.</span>
                </button>
                <button
                  onPointerDown={(e) => {
                    e.preventDefault();
                    onAction('drop');
                  }}
                  className={`${btnSecondary} border-white/20 bg-slate-950/90 text-slate-200`}
                >
                  <PackageMinus className="h-3 w-3 text-amber-300" />
                  <span>Soltar</span>
                </button>
                {!isFlying && !underwater && (
                  // Agachar ALTERNANDO: tocar uma vez liga (fica agachado
                  // sem segurar, botão aceso), tocar de novo levanta. O
                  // motor alterna no aperto; soltar não faz nada.
                  <button
                    onPointerDown={(e) => {
                      e.preventDefault();
                      e.currentTarget.setPointerCapture(e.pointerId);
                      onVirtualKey('down', true);
                    }}
                    onPointerUp={() => onVirtualKey('down', false)}
                    onPointerCancel={() => onVirtualKey('down', false)}
                    className={`${btnPrimary} ${
                      agachado
                        ? 'border-amber-300 bg-amber-500/90 text-slate-950'
                        : 'border-amber-400/50 bg-slate-950/90 text-amber-200'
                    }`}
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                    <span>Agachar</span>
                  </button>
                )}
                <button
                  onPointerDown={(e) => {
                    e.preventDefault();
                    onVirtualKey('boost', true);
                  }}
                  onPointerUp={() => onVirtualKey('boost', false)}
                  onPointerCancel={() => onVirtualKey('boost', false)}
                  className={`${btnPrimary} border-white/20 bg-slate-950/90 text-slate-200`}
                >
                  <Zap className="h-3.5 w-3.5 text-amber-300" />
                  <span>Correr</span>
                </button>
                <button
                  onPointerDown={(e) => {
                    e.preventDefault();
                    if (isFlying || underwater) {
                      onVirtualKey('jump', true);
                    } else {
                      onAction('jump');
                    }
                  }}
                  onPointerUp={() => onVirtualKey('jump', false)}
                  onPointerCancel={() => onVirtualKey('jump', false)}
                  className={`${btnPrimary} border-sky-400/50 bg-sky-600/85`}
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                  <span>{isFlying || underwater ? 'Subir' : 'Pular'}</span>
                </button>
                {creativeMode && (
                  <button
                    onPointerDown={(e) => {
                      e.preventDefault();
                      onAction('fly');
                    }}
                    className={`${btnSecondary} ${
                      isFlying
                        ? 'border-sky-400 bg-sky-500/35 text-white'
                        : 'border-white/20 bg-slate-950/90 text-slate-200'
                    }`}
                  >
                    <Feather className="h-3 w-3 text-sky-300" />
                    <span>{isFlying ? 'Voando' : 'Voar'}</span>
                  </button>
                )}
                {(isFlying || underwater) && (
                  <button
                    onPointerDown={(e) => {
                      e.preventDefault();
                      onVirtualKey('down', true);
                    }}
                    onPointerUp={() => onVirtualKey('down', false)}
                    onPointerCancel={() => onVirtualKey('down', false)}
                    className={`${btnSecondary} border-white/20 bg-slate-950/90 text-slate-200`}
                  >
                    <ArrowDown className="h-3 w-3 text-cyan-300" />
                    <span>Descer</span>
                  </button>
                )}
              </>
            )}

            {(hasNearbyAction || inVehicle) ? (
              <button
                onClick={() => onAction('vehicle')}
                className="col-span-2 flex h-8 items-center justify-center gap-1.5 rounded-xl border border-amber-400/60 bg-amber-500/90 px-3 text-[10px] font-extrabold text-slate-950 active:scale-95"
              >
                <Hand className="h-3.5 w-3.5" />
                <span>{inVehicle ? 'Sair (E)' : nearbyLabel}</span>
              </button>
            ) : (
              // Espaço reservado: sem ele, o botão de ação (Abrir Baú
              // etc.) aparecia e empurrava o botão Quebrar pra cima
              // bem na hora de segurar pra quebrar cama/baú/tocha.
              <div aria-hidden className="pointer-events-none col-span-2 h-8" />
            )}
          </div>
          {editMode && (
            <div
              onPointerDown={startDrag('actions')}
              onPointerMove={moveDrag}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              className="pointer-events-auto absolute -inset-1.5 touch-none rounded-2xl border-2 border-dashed border-amber-400/80 bg-amber-400/10"
              title="Arraste para mover os botões"
            >
              <span className="absolute -top-2.5 left-1/2 flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded bg-slate-950/90 px-1.5 py-0.5 text-[9px] font-bold text-amber-200">
                <Move className="h-3 w-3" /> Arraste para mover
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
