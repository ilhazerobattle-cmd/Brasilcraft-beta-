// Personalização do HUD do celular (analógico + botões de ação).
// Guarda o tamanho e a posição dos dois grupos de botões no aparelho do
// jogador (localStorage). Só guarda o que o jogador mudou; sem mudança,
// vale o padrão médio, que deixa a visão mais limpa.

export type HudSize = 'pequeno' | 'medio' | 'grande';

/** Escala aplicada ao analógico e aos botões de ação. */
export const HUD_SIZE_SCALE: Record<HudSize, number> = {
  pequeno: 0.78,
  medio: 0.88,
  grande: 1.05,
};

export const HUD_SIZE_LABELS: Record<HudSize, string> = {
  pequeno: 'Pequeno',
  medio: 'Médio',
  grande: 'Grande',
};

export interface HudOffset {
  x: number;
  y: number;
}

export interface TouchHudLayout {
  size: HudSize;
  /** Deslocamento em pixels do analógico em relação ao canto inferior esquerdo. */
  stick: HudOffset;
  /** Deslocamento em pixels dos botões de ação em relação ao canto inferior direito. */
  actions: HudOffset;
}

export const DEFAULT_TOUCH_HUD_LAYOUT: TouchHudLayout = {
  size: 'medio',
  stick: { x: 0, y: 0 },
  actions: { x: 0, y: 0 },
};

const STORAGE_KEY = 'brasilcraft.touchhud.v1';

function isOffset(v: unknown): v is HudOffset {
  return (
    !!v &&
    typeof v === 'object' &&
    typeof (v as HudOffset).x === 'number' &&
    typeof (v as HudOffset).y === 'number' &&
    Number.isFinite((v as HudOffset).x) &&
    Number.isFinite((v as HudOffset).y)
  );
}

function clampOffset(o: HudOffset): HudOffset {
  return {
    x: Math.max(-160, Math.min(160, Math.round(o.x))),
    y: Math.max(-160, Math.min(200, Math.round(o.y))),
  };
}

export function getTouchHudLayout(): TouchHudLayout {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_TOUCH_HUD_LAYOUT };
    const parsed = JSON.parse(raw) as Partial<TouchHudLayout>;
    if (!parsed || typeof parsed !== 'object') return { ...DEFAULT_TOUCH_HUD_LAYOUT };
    return {
      size:
        parsed.size === 'pequeno' || parsed.size === 'medio' || parsed.size === 'grande'
          ? parsed.size
          : 'medio',
      stick: isOffset(parsed.stick) ? clampOffset(parsed.stick) : { x: 0, y: 0 },
      actions: isOffset(parsed.actions) ? clampOffset(parsed.actions) : { x: 0, y: 0 },
    };
  } catch {
    return { ...DEFAULT_TOUCH_HUD_LAYOUT };
  }
}

export function saveTouchHudLayout(layout: TouchHudLayout): void {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        size: layout.size,
        stick: clampOffset(layout.stick),
        actions: clampOffset(layout.actions),
      }),
    );
    window.dispatchEvent(new Event('brasilcraft-touchhud-changed'));
  } catch {
    // Armazenamento indisponível (modo privado): a troca vale só nesta sessão.
  }
}

export function resetTouchHudLayout(): TouchHudLayout {
  const def = { ...DEFAULT_TOUCH_HUD_LAYOUT, stick: { x: 0, y: 0 }, actions: { x: 0, y: 0 } };
  saveTouchHudLayout(def);
  return def;
}
