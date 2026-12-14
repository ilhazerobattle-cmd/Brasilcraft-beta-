import { useEffect, useRef, useState } from 'react';
import { Camera, Gamepad2, Hand, Keyboard, Maximize2, Mouse, Move, RotateCcw, Smartphone } from 'lucide-react';
import {
  CONTROL_DEFS,
  type ControlAction,
  getBindings,
  getControlDef,
  keyLabel,
  padLabel,
  resetBindings,
  setKeyBinding,
  setPadBinding,
} from '../engine/controls.ts';
import { HUD_SIZE_LABELS, type HudSize } from '../engine/touchHudLayout.ts';

interface ControlsPanelProps {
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
}

type Capture = { action: ControlAction; kind: 'key' | 'pad' } | null;

/** Botoes do controle pelo detector nativo Android (APK), quando o
 *  WebView nao expoe o controle na Gamepad API. */
function botoesControleNativo(): boolean[] | null {
  try {
    const w = window as unknown as Record<string, { getGamepadState?: () => string } | undefined>;
    const bruto = (w.BrasilcraftAndroid || w.BrasilCraftAndroid)?.getGamepadState?.();
    if (!bruto) return null;
    const [ligado, , , botoesTxt] = bruto.split(';');
    if (ligado !== '1') return null;
    return (botoesTxt || '').split(',').map((v) => Number(v) > 0.35);
  } catch { return null; }
}
function botoesControleAtual(): boolean[] {
  const nativo = botoesControleNativo();
  if (nativo) return nativo;
  const rawPads = navigator.getGamepads ? navigator.getGamepads() : [];
  const pads = Array.from(rawPads).filter(
    (g): g is Gamepad => Boolean(g && g.connected && (g.buttons.length >= 4 || g.axes.length >= 2)),
  );
  const ativo =
    pads.find((g) => g.buttons.some((b) => b.pressed)) ||
    pads.find((g) => g.mapping === 'standard') ||
    pads[0] ||
    null;
  return ativo ? ativo.buttons.map((b) => Boolean(b.pressed)) : [];
}

const MOVE_ACTIONS: ControlAction[] = ['forward', 'back', 'left', 'right'];

export function ControlsPanel({
  gamepadConnected,
  gamepadName,
  mouseDetectado = false,
  tecladoDetectado = false,
  mousePresoReal = false,
  inputSource = 'toque',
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
}: ControlsPanelProps) {
  const [, setVersion] = useState(0);
  const [capture, setCapture] = useState<Capture>(null);
  const padAtStart = useRef<boolean[]>([]);
  const bindings = getBindings();

  // Redesenha quando os controles mudam.
  useEffect(() => {
    const bump = () => setVersion((v) => v + 1);
    window.addEventListener('brasilcraft-controls-changed', bump);
    return () => window.removeEventListener('brasilcraft-controls-changed', bump);
  }, []);

  // Captura da próxima tecla pressionada.
  useEffect(() => {
    if (!capture || capture.kind !== 'key') return;
    const onKey = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (e.code === 'Escape') {
        setCapture(null);
        return;
      }
      setKeyBinding(capture.action, e.code);
      setCapture(null);
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [capture]);

  // Captura do próximo botão do controle (ignora botões já apertados ao abrir a troca).
  useEffect(() => {
    if (!capture || capture.kind !== 'pad') return;
    let raf = 0;
    padAtStart.current = botoesControleAtual();
    const loop = () => {
      const botoes = botoesControleAtual();
      if (botoes.length > 0) {
        for (let i = 0; i < botoes.length; i++) {
          if (botoes[i] && !padAtStart.current[i]) {
            setPadBinding(capture.action, i);
            setCapture(null);
            return;
          }
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Escape') setCapture(null);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKey);
    };
  }, [capture]);

  const keyText = (id: ControlAction) => {
    const def = getControlDef(id);
    if (!def.kb) return id === 'mine' ? 'Mouse' : '—';
    const first = bindings.keys[id][0];
    return first ? keyLabel(first) : 'Sem tecla';
  };

  const padText = (id: ControlAction) => {
    const def = getControlDef(id);
    if (!def.pad) return MOVE_ACTIONS.includes(id) ? 'Analógico' : '—';
    const first = bindings.pad[id][0];
    return first !== undefined ? padLabel(first) : 'Sem botão';
  };

  return (
    <div className="space-y-4">
      {/* Ações rápidas que saíram da tela principal */}
      <div className="rounded-xl border border-white/10 bg-slate-950/75 p-3.5">
        <h3 className="font-display text-sm font-bold text-white">Ações rápidas</h3>
        <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <button
            onClick={onToggleCamera}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-slate-900 px-2 py-2 text-xs font-semibold text-slate-100 hover:border-sky-400/60"
          >
            <Camera className="h-3.5 w-3.5 text-sky-400" />
            <span>{cameraLabel}</span>
          </button>
          <button
            onClick={onCycleTouchHud}
            className={`flex items-center justify-center gap-1.5 rounded-lg border px-2 py-2 text-xs font-semibold ${
              touchHudOn
                ? 'border-emerald-400/60 bg-emerald-600/20 text-emerald-200'
                : 'border-white/10 bg-slate-900 text-slate-100 hover:border-emerald-400/60'
            }`}
          >
            <Smartphone className="h-3.5 w-3.5" />
            <span>Botões na tela {touchHudOn ? 'ligados' : 'desligados'}</span>
          </button>
          <button
            onClick={onFullscreen}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-slate-900 px-2 py-2 text-xs font-semibold text-slate-100 hover:border-sky-400/60"
          >
            <Maximize2 className="h-3.5 w-3.5 text-sky-300" />
            <span>Tela cheia</span>
          </button>
          <button
            onClick={onUnstuck}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-slate-900 px-2 py-2 text-xs font-semibold text-slate-100 hover:border-amber-400/60"
          >
            <RotateCcw className="h-3.5 w-3.5 text-amber-300" />
            <span>Destravar</span>
          </button>
        </div>
      </div>

      {/* HUD do celular: tamanho e posição dos botões */}
      <div className="rounded-xl border border-white/10 bg-slate-950/75 p-3.5">
        <h3 className="font-display text-sm font-bold text-white">HUD do celular</h3>
        <p className="mt-1 text-[11px] text-slate-400">
          Tamanho médio deixa a visão mais limpa. Ligue &quot;Mover botões&quot;, feche este menu e
          arraste o analógico e os botões para onde quiser — a posição fica salva.
        </p>
        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-300">Tamanho:</span>
          {(['pequeno', 'medio', 'grande'] as HudSize[]).map((s) => (
            <button
              key={s}
              onClick={() => onHudSizeChange(s)}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
                hudSize === s
                  ? 'border-emerald-400/60 bg-emerald-600/20 text-emerald-200'
                  : 'border-white/10 bg-slate-900 text-slate-100 hover:border-emerald-400/60'
              }`}
            >
              {HUD_SIZE_LABELS[s]}
            </button>
          ))}
        </div>
        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          <button
            onClick={() => onHudEditModeChange(!hudEditMode)}
            className={`flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-semibold ${
              hudEditMode
                ? 'border-amber-400/60 bg-amber-500/20 text-amber-200'
                : 'border-white/10 bg-slate-900 text-slate-100 hover:border-amber-400/60'
            }`}
          >
            <Move className="h-3.5 w-3.5" />
            <span>{hudEditMode ? 'Mover botões: ligado (toque para desligar)' : 'Mover botões'}</span>
          </button>
          <button
            onClick={onResetHudLayout}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-slate-900 px-2.5 py-2 text-xs font-semibold text-slate-100 hover:border-sky-400/60"
          >
            <RotateCcw className="h-3.5 w-3.5 text-sky-300" />
            <span>Restaurar HUD</span>
          </button>
        </div>
        {hudEditMode && (
          <p className="mt-2 text-[11px] font-semibold text-amber-300">
            Modo de mover ligado: feche o menu e arraste o analógico e os botões. Os botões não
            disparam enquanto estiver movendo.
          </p>
        )}
      </div>

      {/* Status do detector (controle Bluetooth, teclado e mouse) */}
      <div className="space-y-2">
        <div
          className={`flex items-center gap-2 rounded-xl border p-3 text-xs ${
            gamepadConnected ? 'border-sky-400/40 bg-sky-950/40 text-sky-200' : 'border-white/10 bg-slate-950/70 text-slate-400'
          }`}
        >
          <Gamepad2 className="h-4 w-4 shrink-0" />
          <span>
            {gamepadConnected
              ? `Controle conectado: ${gamepadName || 'Bluetooth'}`
              : 'Nenhum controle detectado. Ligue o controle Bluetooth e aperte qualquer botão nele.'}
          </span>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <div
            className={`flex items-center gap-2 rounded-xl border p-2.5 text-xs ${
              tecladoDetectado || inputSource === 'teclado'
                ? 'border-emerald-400/40 bg-emerald-950/35 text-emerald-200'
                : 'border-white/10 bg-slate-950/70 text-slate-400'
            }`}
          >
            <Keyboard className="h-4 w-4 shrink-0" />
            <span>
              {tecladoDetectado || inputSource === 'teclado'
                ? 'Teclado físico detectado'
                : 'Teclado físico não detectado (aperte uma tecla)'}
            </span>
          </div>
          <div
            className={`flex items-center gap-2 rounded-xl border p-2.5 text-xs ${
              mouseDetectado || inputSource === 'mouse'
                ? 'border-emerald-400/40 bg-emerald-950/35 text-emerald-200'
                : 'border-white/10 bg-slate-950/70 text-slate-400'
            }`}
          >
            <Mouse className="h-4 w-4 shrink-0" />
            <span>
              {mouseDetectado || inputSource === 'mouse'
                ? `Mouse detectado${mousePresoReal ? ' (capturado)' : ' (livre)'}`
                : 'Mouse não detectado (mexa ou clique)'}
            </span>
          </div>
        </div>
      </div>

      {/* Tabela de troca */}
      <div className="rounded-xl border border-white/10 bg-slate-950/75 p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-sm font-bold text-white">Teclado e controle</h3>
          <button
            onClick={() => {
              resetBindings();
              setCapture(null);
            }}
            className="rounded-md border border-white/15 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:bg-white/10"
          >
            Restaurar padrão
          </button>
        </div>
        <p className="mt-1 text-[11px] text-slate-400">
          Clique em Trocar e aperte a nova tecla ou botão. Se a tecla já era de outra ação, ela passa para esta.
          Esc cancela.
        </p>

        <div className="mt-3 grid grid-cols-[1fr_auto_auto] items-center gap-x-3 gap-y-1.5 text-xs">
          <div className="font-semibold text-slate-400">Ação</div>
          <div className="flex items-center gap-1 font-semibold text-slate-400">
            <Hand className="h-3 w-3" /> Teclado
          </div>
          <div className="flex items-center gap-1 font-semibold text-slate-400">
            <Gamepad2 className="h-3 w-3" /> Controle
          </div>

          {CONTROL_DEFS.map((d) => {
            const kbBusy = capture?.action === d.id && capture.kind === 'key';
            const padBusy = capture?.action === d.id && capture.kind === 'pad';
            return (
              <div key={d.id} className="contents">
                <div className="border-t border-white/5 py-1.5 text-slate-200">{d.label}</div>
                <div className="flex items-center justify-end gap-1.5 border-t border-white/5 py-1.5">
                  <span className="min-w-[4.5rem] text-right font-mono-hud text-slate-300">{keyText(d.id)}</span>
                  {d.kb && (
                    <button
                      onClick={() => setCapture({ action: d.id, kind: 'key' })}
                      className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${
                        kbBusy
                          ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                          : 'border-white/15 text-slate-200 hover:bg-white/10'
                      }`}
                    >
                      {kbBusy ? 'Aperte…' : 'Trocar'}
                    </button>
                  )}
                </div>
                <div className="flex items-center justify-end gap-1.5 border-t border-white/5 py-1.5">
                  <span className="min-w-[4.5rem] text-right font-mono-hud text-slate-300">{padText(d.id)}</span>
                  {d.pad && (
                    <button
                      onClick={() => setCapture({ action: d.id, kind: 'pad' })}
                      className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${
                        padBusy
                          ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                          : 'border-white/15 text-slate-200 hover:bg-white/10'
                      }`}
                    >
                      {padBusy ? 'Aperte…' : 'Trocar'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
