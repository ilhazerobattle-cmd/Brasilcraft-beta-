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
  Swords,
  ChevronsUp,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { type VehicleState } from '../shared/types.ts';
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
  onVirtualKey: (code: string, pressed: boolean) => void;
  onAction: (
    action: 'jump' | 'break' | 'place' | 'vehicle' | 'horn' | 'camera' | 'unstuck' | 'swap' | 'drop' | 'eat' | 'fly',
  ) => void;
  /** Diagnóstico fotografável do toque (vetor/Quebrar/fonte). */
  diagToque?: string;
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
  onVirtualKey,
  onAction,
  diagToque,
}: TouchGamepadHudProps) {
  const padRef = useRef<HTMLDivElement | null>(null);
  const stickPointerId = useRef<number | null>(null);
  const ultimoToqueEm = useRef(0);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const dpadRef = useRef<Set<string>>(new Set());
  const [dpadAtivo, setDpadAtivo] = useState<Set<string>>(new Set());
  const [drag, setDrag] = useState<DragState | null>(null);

  if (!visible) return null;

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

  // D-PAD vc324 (referencia do Gilberto): setas esquerda no lugar
  // do analogico redondo, mesmo canal de toque nativo multi-dedo.
  // Combinacao diagonal funciona (frente+lado juntos); centro
  // losango = correr segurando.
  const dpadMover = () => {
    const d = dpadRef.current;
    onMove((d.has('direita') ? 1 : 0) - (d.has('esquerda') ? 1 : 0),
           (d.has('baixo') ? 1 : 0) - (d.has('cima') ? 1 : 0));
    setDpadAtivo(new Set(d));
  };
  const dpadSegurar = (dir: string) => ({
    onTouchStart: (e: React.TouchEvent) => { e.preventDefault(); e.stopPropagation(); dpadRef.current.add(dir); dpadMover(); },
    onTouchEnd: (e: React.TouchEvent) => { e.preventDefault(); dpadRef.current.delete(dir); dpadMover(); },
    onTouchCancel: () => { dpadRef.current.delete(dir); dpadMover(); },
    onPointerDown: (e: React.PointerEvent) => { if (e.pointerType !== 'mouse') { dpadRef.current.add(dir); dpadMover(); } },
    onPointerUp: (e: React.PointerEvent) => { if (e.pointerType !== 'mouse') { dpadRef.current.delete(dir); dpadMover(); } },
    onPointerCancel: () => { dpadRef.current.delete(dir); dpadMover(); },
    onMouseDown: (e: React.MouseEvent) => { e.preventDefault(); dpadRef.current.add(dir); dpadMover(); },
    onMouseUp: () => { dpadRef.current.delete(dir); dpadMover(); },
    onMouseLeave: () => { if (dpadRef.current.delete(dir)) dpadMover(); },
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  });

  // MECANISMO NOVO (14/12, falha repetida no Moto G9: analogico so
  // pra frente, Quebrar/atacar mortos no toque): Pointer Events +
  // setPointerCapture saiem do HUD. No aparelho dele, com a captura
  // nativa do mouse ligada por cima, os pointer events do dedo
  // chegavam convertidos/cancelados - so o primeiro vetor (frente)
  // registrava. Agora e Touch Events nativos com identifier (o
  // mesmo canal da camera no canvas, que funciona no aparelho) +
  // mouse pro emulador/PC. Cada dedo manda no seu botao.
  const segurar = (fn: (held: boolean) => void) => ({
    onTouchStart: (e: React.TouchEvent) => { e.preventDefault(); e.stopPropagation(); fn(true); },
    onTouchEnd: (e: React.TouchEvent) => { e.preventDefault(); fn(false); },
    onTouchCancel: () => fn(false),
    // Reserva: se o touch for convertido/cancelado no aparelho, o
    // pointer do dedo ainda segura o Quebrar (duplicado e inofensivo).
    onPointerDown: (e: React.PointerEvent) => { if (e.pointerType !== 'mouse') fn(true); },
    onPointerUp: (e: React.PointerEvent) => { if (e.pointerType !== 'mouse') fn(false); },
    onPointerCancel: () => fn(false),
    onMouseDown: (e: React.MouseEvent) => { e.preventDefault(); fn(true); },
    onMouseUp: () => fn(false),
    onMouseLeave: () => fn(false),
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  });
  // BUG 19/12 (Gilberto): coletar agua recolocava a agua no bloco.
  // O toque disparava touchstart E o mousedown sintetico atras dele
  // chamava a acao de novo (encher -> despejar no mesmo toque).
  // Agora o mouse sintetico ate 700 ms depois do toque e ignorado;
  // mouse de verdade (sem toque antes) continua funcionando.
  const tocar = (fn: () => void) => ({
    onTouchStart: (e: React.TouchEvent) => { e.preventDefault(); e.stopPropagation(); ultimoToqueEm.current = performance.now(); fn(); },
    onMouseDown: (e: React.MouseEvent) => { e.preventDefault(); if (performance.now() - ultimoToqueEm.current < 700) return; fn(); },
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  });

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
  // HUD direita 19/12: quadradinhos um pouco pequenos, icone em cima
  // e rotulo embaixo, todos na direita (estilo da referencia dele).
  const btnPrimary =
    'bc-acao bc-botao-pedra flex h-[64px] w-[70px] touch-none select-none flex-col items-center justify-center gap-0.5 px-1 text-[12px] font-extrabold leading-none text-white active:scale-95';
  const btnSecondary =
    'bc-acao bc-botao-pedra flex h-[64px] w-[70px] touch-none select-none flex-col items-center justify-center gap-0.5 px-1 text-[12px] font-extrabold leading-none text-white active:scale-95';

  return (
    <div className="bc-touch-hud pointer-events-none bc-safe-x fixed inset-x-0 bottom-[50px] z-20 flex items-end justify-between">
      {/* HUD clean 19/12: faixa de diagnostico (vetor/Quebrar) fora
          da tela do jogador - era debug fotografavel, poluicao. */}
      {/* Left: Virtual Analog Stick */}
      <div style={{ transform: `translate(${stickOff.x}px, ${-stickOff.y}px)` }}>
        <div
          style={{ transform: `scale(${hudScale})`, transformOrigin: 'bottom left' }}
          className="relative"
        >
          <div data-hud-dpad="1" className="bc-dpad pointer-events-auto relative grid grid-cols-3 gap-1 touch-none select-none" style={{ width: 168 }}>
            <span />
            <button {...dpadSegurar('cima')} aria-label="Andar para frente" data-dpad="cima"
              className={`bc-dpad-btn flex h-[54px] items-center justify-center ${dpadAtivo.has('cima') ? 'brightness-125' : ''}`}>
              <span className="block h-0 w-0 border-x-[13px] border-b-[20px] border-x-transparent border-b-neutral-900" />
            </button>
            <span />
            <button {...dpadSegurar('esquerda')} aria-label="Andar para esquerda" data-dpad="esquerda"
              className={`bc-dpad-btn flex h-[54px] items-center justify-center ${dpadAtivo.has('esquerda') ? 'brightness-125' : ''}`}>
              <span className="block h-0 w-0 border-y-[13px] border-r-[20px] border-y-transparent border-r-neutral-900" />
            </button>
            <button {...segurar((h) => onVirtualKey('boost', h))} aria-label="Correr (segurar)" data-dpad="centro"
              className="bc-dpad-btn flex h-[54px] items-center justify-center">
              <span className="block h-5 w-5 rotate-45 border-[3px] border-neutral-900" />
            </button>
            <button {...dpadSegurar('direita')} aria-label="Andar para direita" data-dpad="direita"
              className={`bc-dpad-btn flex h-[54px] items-center justify-center ${dpadAtivo.has('direita') ? 'brightness-125' : ''}`}>
              <span className="block h-0 w-0 border-y-[13px] border-l-[20px] border-y-transparent border-l-neutral-900" />
            </button>
            <span />
            <button {...dpadSegurar('baixo')} aria-label="Andar para tras" data-dpad="baixo"
              className={`bc-dpad-btn flex h-[54px] items-center justify-center ${dpadAtivo.has('baixo') ? 'brightness-125' : ''}`}>
              <span className="block h-0 w-0 border-x-[13px] border-t-[20px] border-x-transparent border-t-neutral-900" />
            </button>
            <span />
            {editMode && (
              <div
                onPointerDown={startDrag('stick')}
                onPointerMove={moveDrag}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                className="pointer-events-auto absolute -inset-1 flex touch-none items-center justify-center rounded-2xl border-2 border-dashed border-amber-400/80 bg-amber-400/10"
                title="Arraste para mover o D-pad"
              >
                <span className="flex items-center gap-1 rounded bg-slate-950/90 px-1.5 py-0.5 text-[9px] font-bold text-amber-200">
                  <Move className="h-[15px] w-[15px]" /> Mover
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
          <div data-hud-acoes="1" className="bc-acoes pointer-events-auto relative grid grid-cols-2 gap-[6px] touch-none select-none">
            {inVehicle ? (
              <>
                  <button
                    {...segurar((h) => onVirtualKey('boost', h))}
                    className={`${btnPrimary} border-amber-400/50 bg-amber-600/85`}
                  >
                    <Zap className="h-[17px] w-[17px]" />
                    <span>Turbo</span>
                  </button>
                  <button
                    {...tocar(() => onAction('horn'))}
                    className={`${btnPrimary} border-white/20 bg-slate-900/90 text-slate-100`}
                  >
                    <Volume2 className="h-[17px] w-[17px] text-sky-400" />
                    <span>Buzina</span>
                  </button>
              </>
            ) : (
              <>
                {holdingFood && (
                  <button
                    {...tocar(() => onAction('eat'))}
                    className="absolute right-full top-0 mr-2 flex h-[33px] touch-none select-none items-center justify-center gap-1 whitespace-nowrap rounded-xl border border-orange-400/60 bg-orange-600/85 px-2 text-[10px] font-bold text-white active:scale-95"
                  >
                    <Utensils className="h-[17px] w-[17px]" />
                    <span>Comer</span>
                  </button>
                )}
                <button
                  {...tocar(() => onAction('place'))}
                  className={`${btnPrimary} border-emerald-400/40 bg-slate-950/90 text-emerald-300`}
                >
                  <Box className="h-[17px] w-[17px]" />
                  <span className="text-center">Colocar<br/>Bloco</span>
                </button>
                {/* PULO PRESO (15/12): soltar SEMPRE limpa a tecla virtual.
                    Antes, apertar Subir na agua e soltar ja fora dela
                    nao limpava nada (o handler de soltar olhava o estado
                    novo) e o personagem ficava pulando sozinho a cada
                    pouso. */}
                <button
                  {...segurar((h) => { if (h) { if (isFlying || underwater) onVirtualKey('jump', true); else onAction('jump'); } else onVirtualKey('jump', false); })}
                  className="bc-acao-grande bc-botao-pedra flex h-[72px] w-[72px] touch-none select-none flex-col items-center justify-center gap-0.5 text-white active:scale-95"
                >
                  <ChevronsUp className="h-[30px] w-[30px]" />
                  <span className="text-[12px] font-extrabold leading-none">{isFlying || underwater ? 'Subir' : 'Pular'}</span>
                </button>
                <button
                  {...segurar(onBreakHold)} aria-label="Quebrar / atacar" data-acao="atacar"
                  className="bc-acao-grande bc-botao-pedra flex h-[72px] w-[72px] touch-none select-none flex-col items-center justify-center gap-0.5 text-white active:scale-95"
                >
                  <Swords className="h-[30px] w-[30px]" />
                  <span className="text-[12px] font-extrabold leading-none">Atacar</span>
                </button>
                <button
                  {...tocar(() => onAction('swap'))}
                  className={`${btnSecondary} border-sky-400/35 bg-slate-950/90 text-sky-300`}
                >
                  <ArrowLeftRight className="h-[15px] w-[15px]" />
                  <span>Mão Esq.</span>
                </button>
                <button
                  {...tocar(() => onAction('drop'))}
                  className={`${btnSecondary} border-white/20 bg-slate-950/90 text-slate-200`}
                >
                  <PackageMinus className="h-[15px] w-[15px] text-amber-300" />
                  <span>Soltar</span>
                </button>
                {!isFlying && !underwater && (
                  // Agachar ALTERNANDO: tocar uma vez liga (fica agachado
                  // sem segurar, botão aceso — com escudo, também defende),
                  // tocar de novo levanta. O motor alterna no aperto; soltar não faz nada.
                  <button
                    {...segurar((h) => onVirtualKey('down', h))}
                    data-acao="agachar" className={`${btnPrimary} ${
                      agachado
                        ? hasShield
                          ? 'border-cyan-300 bg-cyan-500/90 text-slate-950'
                          : 'border-amber-300 bg-amber-500/90 text-slate-950'
                        : 'border-amber-400/50 bg-slate-950/90 text-amber-200'
                    }`}
                  >
                    {hasShield ? <Shield className="h-[17px] w-[17px]" /> : <ArrowDown className="h-[17px] w-[17px]" />}
                    <span>{agachado && hasShield ? 'Defendendo' : 'Agachar'}</span>
                  </button>
                )}
                <button
                  {...segurar((h) => onVirtualKey('boost', h))}
                  className={`${btnPrimary} border-white/20 bg-slate-950/90 text-slate-200`}
                >
                  <Zap className="h-[17px] w-[17px] text-amber-300" />
                  <span>Correr</span>
                </button>
                {creativeMode && (
                  <button
                    {...tocar(() => onAction('fly'))}
                    className={`${btnSecondary} ${
                      isFlying
                        ? 'border-sky-400 bg-sky-500/35 text-white'
                        : 'border-white/20 bg-slate-950/90 text-slate-200'
                    }`}
                  >
                    <Feather className="h-[15px] w-[15px] text-sky-300" />
                    <span>{isFlying ? 'Voando' : 'Voar'}</span>
                  </button>
                )}
                {(isFlying || underwater) && (
                  <button
                    {...segurar((h) => onVirtualKey('down', h))}
                    className={`${btnSecondary} border-white/20 bg-slate-950/90 text-slate-200`}
                  >
                    <ArrowDown className="h-[15px] w-[15px] text-cyan-300" />
                    <span>Descer</span>
                  </button>
                )}
              </>
            )}

            {(hasNearbyAction || inVehicle) ? (
              <button
                {...tocar(() => onAction('vehicle'))}
                className="absolute bottom-0 right-full mr-2 flex h-[35px] touch-none select-none items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-amber-400/60 bg-amber-500/90 px-3 text-[12px] font-extrabold text-slate-950 active:scale-95"
              >
                <Hand className="h-[17px] w-[17px]" />
                <span>{inVehicle ? 'Sair (E)' : nearbyLabel}</span>
              </button>
            ) : null}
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
                <Move className="h-[15px] w-[15px]" /> Arraste para mover
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
