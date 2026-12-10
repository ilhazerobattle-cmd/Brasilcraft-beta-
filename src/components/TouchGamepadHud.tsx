import { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeftRight,
  ArrowUp,
  Box,
  Feather,
  Hammer,
  Hand,
  PackageMinus,
  Shield,
  Utensils,
  Volume2,
  Zap,
} from 'lucide-react';
import { VEHICLE_CATALOG, type VehicleState } from '../shared/types.ts';

interface TouchGamepadHudProps {
  visible: boolean;
  inVehicle: VehicleState | null;
  hasNearbyAction: boolean;
  nearbyLabel?: string;
  creativeMode: boolean;
  isFlying: boolean;
  underwater: boolean;
  holdingFood: boolean;
  hasShield: boolean;
  onMove: (mx: number, my: number) => void;
  onBreakHold: (held: boolean) => void;
  onShieldHold: (held: boolean) => void;
  onVirtualKey: (code: string, pressed: boolean) => void;
  onAction: (
    action: 'jump' | 'break' | 'place' | 'vehicle' | 'horn' | 'camera' | 'unstuck' | 'swap' | 'drop' | 'eat' | 'fly',
  ) => void;
}

export function TouchGamepadHud({
  visible,
  inVehicle,
  hasNearbyAction,
  nearbyLabel = 'Entrar / Usar (E)',
  creativeMode,
  isFlying,
  underwater,
  holdingFood,
  hasShield,
  onMove,
  onBreakHold,
  onShieldHold,
  onVirtualKey,
  onAction,
}: TouchGamepadHudProps) {
  const padRef = useRef<HTMLDivElement | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });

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

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-12 z-20 flex items-end justify-between px-3 sm:bottom-16 sm:px-6">
      {/* Left: Virtual Analog Stick */}
      <div
        ref={padRef}
        onPointerDown={(e) => {
          e.preventDefault();
          e.currentTarget.setPointerCapture(e.pointerId);
          updateStick(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (e.buttons === 0 && e.pointerType === 'mouse') return;
          if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            updateStick(e.clientX, e.clientY);
          }
        }}
        onPointerUp={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId);
          }
          resetStick();
        }}
        onPointerCancel={resetStick}
        className="pointer-events-auto relative flex h-24 w-24 touch-none select-none items-center justify-center rounded-full border-2 border-white/25 bg-slate-950/75 shadow-xl sm:h-28 sm:w-28"
      >
        <div className="pointer-events-none absolute inset-2.5 rounded-full border border-white/10" />
        <span className="pointer-events-none absolute top-1 text-[9px] font-bold text-slate-400">W</span>
        <span className="pointer-events-none absolute bottom-1 text-[9px] font-bold text-slate-400">S</span>
        <span className="pointer-events-none absolute left-1.5 text-[9px] font-bold text-slate-400">A</span>
        <span className="pointer-events-none absolute right-1.5 text-[9px] font-bold text-slate-400">D</span>
        <div
          className="pointer-events-none h-9 w-9 rounded-full border-2 border-emerald-400 bg-emerald-500/80 shadow-lg sm:h-11 sm:w-11"
          style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }}
        />
      </div>

      {/* Right: Action Buttons */}
      <div className="pointer-events-auto grid grid-cols-2 gap-1.5 touch-none select-none sm:gap-2">
        {inVehicle ? (
          isPlane ? (
            <>
              <button
                onPointerDown={() => onVirtualKey('Space', true)}
                onPointerUp={() => onVirtualKey('Space', false)}
                onPointerCancel={() => onVirtualKey('Space', false)}
                className="flex h-9 min-w-[60px] items-center justify-center gap-1 rounded-xl border border-sky-400/50 bg-sky-600/85 px-2 text-[11px] font-bold text-white active:scale-95 sm:h-11 sm:min-w-[66px] sm:text-xs"
              >
                <ArrowUp className="h-3.5 w-3.5" />
                <span>Subir</span>
              </button>
              <button
                onPointerDown={() => onVirtualKey('KeyC', true)}
                onPointerUp={() => onVirtualKey('KeyC', false)}
                onPointerCancel={() => onVirtualKey('KeyC', false)}
                className="flex h-9 min-w-[60px] items-center justify-center gap-1 rounded-xl border border-white/20 bg-slate-900/90 px-2 text-[11px] font-bold text-slate-100 active:scale-95 sm:h-11 sm:min-w-[66px] sm:text-xs"
              >
                <ArrowDown className="h-3.5 w-3.5" />
                <span>Descer</span>
              </button>
            </>
          ) : (
            <>
              <button
                onPointerDown={() => onVirtualKey('ShiftLeft', true)}
                onPointerUp={() => onVirtualKey('ShiftLeft', false)}
                onPointerCancel={() => onVirtualKey('ShiftLeft', false)}
                className="flex h-9 min-w-[60px] items-center justify-center gap-1 rounded-xl border border-amber-400/50 bg-amber-600/85 px-2 text-[11px] font-bold text-white active:scale-95 sm:h-11 sm:min-w-[66px] sm:text-xs"
              >
                <Zap className="h-3.5 w-3.5" />
                <span>Turbo</span>
              </button>
              <button
                onClick={() => onAction('horn')}
                className="flex h-9 min-w-[60px] items-center justify-center gap-1 rounded-xl border border-white/20 bg-slate-900/90 px-2 text-[11px] font-bold text-slate-100 active:scale-95 sm:h-11 sm:min-w-[66px] sm:text-xs"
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
                className="col-span-2 flex h-8 items-center justify-center gap-1 rounded-xl border border-orange-400/60 bg-orange-600/85 px-2 text-[11px] font-bold text-white active:scale-95"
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
                className="col-span-2 flex h-8 items-center justify-center gap-1 rounded-xl border border-sky-400/60 bg-sky-700/85 px-2 text-[11px] font-bold text-white active:scale-95"
              >
                <Shield className="h-3.5 w-3.5" />
                <span>Defender (Segurar)</span>
              </button>
            )}
            <button
              onPointerDown={(e) => {
                e.preventDefault();
                e.currentTarget.setPointerCapture(e.pointerId);
                onBreakHold(true);
              }}
              onPointerUp={() => onBreakHold(false)}
              onPointerCancel={() => onBreakHold(false)}
              className="flex h-9 min-w-[60px] items-center justify-center gap-1 rounded-xl border border-rose-400/40 bg-slate-950/90 px-2 text-[11px] font-bold text-rose-300 active:scale-95 sm:h-11 sm:min-w-[66px] sm:text-xs"
            >
              <Hammer className="h-3.5 w-3.5" />
              <span>Quebrar</span>
            </button>
            <button
              onPointerDown={(e) => {
                e.preventDefault();
                onAction('place');
              }}
              className="flex h-9 min-w-[60px] items-center justify-center gap-1 rounded-xl border border-emerald-400/40 bg-slate-950/90 px-2 text-[11px] font-bold text-emerald-300 active:scale-95 sm:h-11 sm:min-w-[66px] sm:text-xs"
            >
              <Box className="h-3.5 w-3.5" />
              <span>Colocar</span>
            </button>
            <button
              onPointerDown={(e) => {
                e.preventDefault();
                onAction('swap');
              }}
              className="flex h-8 min-w-[60px] items-center justify-center gap-1 rounded-xl border border-sky-400/35 bg-slate-950/90 px-2 text-[10px] font-bold text-sky-300 active:scale-95 sm:h-10 sm:min-w-[66px] sm:text-[11px]"
            >
              <ArrowLeftRight className="h-3 w-3" />
              <span>Mão Esq.</span>
            </button>
            <button
              onPointerDown={(e) => {
                e.preventDefault();
                onAction('drop');
              }}
              className="flex h-8 min-w-[60px] items-center justify-center gap-1 rounded-xl border border-white/20 bg-slate-950/90 px-2 text-[10px] font-bold text-slate-200 active:scale-95 sm:h-10 sm:min-w-[66px] sm:text-[11px]"
            >
              <PackageMinus className="h-3 w-3 text-amber-300" />
              <span>Soltar</span>
            </button>
            <button
              onPointerDown={(e) => {
                e.preventDefault();
                onVirtualKey('ShiftLeft', true);
              }}
              onPointerUp={() => onVirtualKey('ShiftLeft', false)}
              onPointerCancel={() => onVirtualKey('ShiftLeft', false)}
              className="flex h-9 min-w-[60px] items-center justify-center gap-1 rounded-xl border border-white/20 bg-slate-950/90 px-2 text-[11px] font-bold text-slate-200 active:scale-95 sm:h-11 sm:min-w-[66px] sm:text-xs"
            >
              <Zap className="h-3.5 w-3.5 text-amber-300" />
              <span>Correr</span>
            </button>
            <button
              onPointerDown={(e) => {
                e.preventDefault();
                if (isFlying || underwater) {
                  onVirtualKey('Space', true);
                } else {
                  onAction('jump');
                }
              }}
              onPointerUp={() => onVirtualKey('Space', false)}
              onPointerCancel={() => onVirtualKey('Space', false)}
              className="flex h-9 min-w-[60px] items-center justify-center gap-1 rounded-xl border border-sky-400/50 bg-sky-600/85 px-2 text-[11px] font-bold text-white active:scale-95 sm:h-11 sm:min-w-[66px] sm:text-xs"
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
                className={`flex h-8 min-w-[60px] items-center justify-center gap-1 rounded-xl border px-2 text-[10px] font-bold active:scale-95 sm:h-9 ${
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
                  onVirtualKey('KeyC', true);
                }}
                onPointerUp={() => onVirtualKey('KeyC', false)}
                onPointerCancel={() => onVirtualKey('KeyC', false)}
                className="flex h-8 min-w-[60px] items-center justify-center gap-1 rounded-xl border border-white/20 bg-slate-950/90 px-2 text-[10px] font-bold text-slate-200 active:scale-95 sm:h-9"
              >
                <ArrowDown className="h-3 w-3 text-cyan-300" />
                <span>Descer</span>
              </button>
            )}
          </>
        )}

        {(hasNearbyAction || inVehicle) && (
          <button
            onClick={() => onAction('vehicle')}
            className="col-span-2 flex h-9 items-center justify-center gap-1.5 rounded-xl border border-amber-400/60 bg-amber-500/90 px-3 text-[11px] font-extrabold text-slate-950 active:scale-95 sm:h-10 sm:text-xs"
          >
            <Hand className="h-3.5 w-3.5" />
            <span>{inVehicle ? 'Sair (E)' : nearbyLabel}</span>
          </button>
        )}
      </div>
    </div>
  );
}
