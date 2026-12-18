// Mapeamento de controles (teclado e controle Bluetooth/USB) configurável pelo jogador.
// Só guarda as trocas feitas pelo jogador; o que não foi trocado usa o padrão abaixo.

export type ControlAction =
  | 'forward'
  | 'back'
  | 'left'
  | 'right'
  | 'jump'
  | 'down'
  | 'boost'
  | 'interact'
  | 'inventory'
  | 'place'
  | 'swap'
  | 'drop'
  | 'horn'
  | 'camera'
  | 'book'
  | 'unstuck'
  | 'menu'
  | 'chat'
  | 'mine'
  | 'hotbarPrev'
  | 'hotbarNext'
  | 'roofRotate'
  | 'roofSlope'
  | 'roofPiece';

export interface ControlDef {
  id: ControlAction;
  label: string;
  /** Pode ser trocada no teclado. */
  kb: boolean;
  /** Pode ser trocada no controle. */
  pad: boolean;
  keysDefault: string[];
  padDefault: number[];
}

// Padrão do controle igual Minecraft Bedrock: analógico esquerdo anda,
// direito gira a visão; A pular, B agachar, X usar/interagir, Y inventário,
// LB/RB trocar slot, LT colocar/usar, RT quebrar/atacar, L3 correr,
// R3 trocar segunda mão, D-pad cima câmera e D-pad baixo largar item.
// Com telhado na mão, D-pad cima/baixo volta a ser inclinação/peça.
export const CONTROL_DEFS: ControlDef[] = [
  { id: 'forward', label: 'Andar para frente', kb: true, pad: false, keysDefault: ['KeyW', 'ArrowUp'], padDefault: [] },
  { id: 'back', label: 'Andar para trás', kb: true, pad: false, keysDefault: ['KeyS', 'ArrowDown'], padDefault: [] },
  { id: 'left', label: 'Andar para esquerda', kb: true, pad: false, keysDefault: ['KeyA', 'ArrowLeft'], padDefault: [] },
  { id: 'right', label: 'Andar para direita', kb: true, pad: false, keysDefault: ['KeyD', 'ArrowRight'], padDefault: [] },
  { id: 'jump', label: 'Pular / Subir', kb: true, pad: true, keysDefault: ['Space'], padDefault: [0] },
  { id: 'down', label: 'Agachar / Descer', kb: true, pad: true, keysDefault: ['KeyC', 'ControlLeft'], padDefault: [1] },
  { id: 'boost', label: 'Correr / Turbo', kb: true, pad: true, keysDefault: ['ShiftLeft', 'ShiftRight'], padDefault: [10] },
  { id: 'interact', label: 'Entrar / Usar', kb: true, pad: true, keysDefault: ['KeyE'], padDefault: [2] },
  // Inventario igual ao Minecraft: padrao E, a MESMA tecla de interagir.
  // Perto de bau/fornalha/aldeao o E interage; sem alvo perto, abre o
  // inventario. Da para trocar a tecla aqui no configurar teclado.
  { id: 'inventory', label: 'Abrir inventário', kb: true, pad: true, keysDefault: ['KeyE'], padDefault: [3] },
  { id: 'place', label: 'Colocar bloco / Comer', kb: true, pad: true, keysDefault: ['KeyQ'], padDefault: [6] },
  { id: 'mine', label: 'Quebrar bloco', kb: false, pad: true, keysDefault: [], padDefault: [7] },
  { id: 'swap', label: 'Trocar segunda mão (aperte o analógico direito)', kb: true, pad: true, keysDefault: ['KeyF'], padDefault: [11] },
  { id: 'drop', label: 'Largar item', kb: true, pad: true, keysDefault: ['KeyG'], padDefault: [13] },
  { id: 'horn', label: 'Buzina (barco/lancha)', kb: true, pad: true, keysDefault: ['KeyB'], padDefault: [11] },
  { id: 'camera', label: 'Trocar câmera (F5)', kb: true, pad: true, keysDefault: ['KeyV', 'F5'], padDefault: [12] },
  { id: 'book', label: 'Abrir/fechar livro (L)', kb: true, pad: false, keysDefault: ['KeyL'], padDefault: [] },
  { id: 'unstuck', label: 'Destravar personagem', kb: true, pad: true, keysDefault: ['KeyR'], padDefault: [8] },
  { id: 'hotbarPrev', label: 'Slot anterior da barra', kb: false, pad: true, keysDefault: [], padDefault: [4] },
  { id: 'hotbarNext', label: 'Próximo slot da barra', kb: false, pad: true, keysDefault: [], padDefault: [5] },
  { id: 'menu', label: 'Abrir menu', kb: true, pad: true, keysDefault: ['Tab', 'KeyI'], padDefault: [9] },
  { id: 'chat', label: 'Abrir chat', kb: true, pad: false, keysDefault: ['KeyT', 'Enter'], padDefault: [] },
  // Telhado novo estilo Hytale (com o item/Montador na mao o R gira a
  // peca em vez de destravar; sem telhado na mao o R destrava normal).
  { id: 'roofRotate', label: 'Telhado: girar peça', kb: true, pad: true, keysDefault: ['KeyR'], padDefault: [8] },
  { id: 'roofSlope', label: 'Telhado: trocar inclinação', kb: true, pad: true, keysDefault: ['KeyY'], padDefault: [12] },
  { id: 'roofPiece', label: 'Telhado: forçar peça/estilo', kb: true, pad: true, keysDefault: ['KeyU'], padDefault: [13] },
];

export interface ControlBindings {
  keys: Record<ControlAction, string[]>;
  pad: Record<ControlAction, number[]>;
}

const STORAGE_KEY = 'brasilcraft.controls.v1';

const DEFAULT_BINDINGS: ControlBindings = (() => {
  const keys = {} as Record<ControlAction, string[]>;
  const pad = {} as Record<ControlAction, number[]>;
  for (const d of CONTROL_DEFS) {
    keys[d.id] = [...d.keysDefault];
    pad[d.id] = [...d.padDefault];
  }
  return { keys, pad };
})();

interface StoredOverrides {
  keys?: Partial<Record<ControlAction, string[]>>;
  pad?: Partial<Record<ControlAction, number[]>>;
}

function readStored(): StoredOverrides {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as StoredOverrides;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeStored(data: StoredOverrides) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Armazenamento indisponível (modo privado): a troca vale só nesta sessão.
  }
}

let overrides: StoredOverrides = readStored();
let current: ControlBindings = buildBindings(overrides);

function buildBindings(o: StoredOverrides): ControlBindings {
  const keys = {} as Record<ControlAction, string[]>;
  const pad = {} as Record<ControlAction, number[]>;
  for (const d of CONTROL_DEFS) {
    keys[d.id] = o.keys?.[d.id] ? [...o.keys[d.id]!] : [...DEFAULT_BINDINGS.keys[d.id]];
    pad[d.id] = o.pad?.[d.id] ? [...o.pad[d.id]!] : [...DEFAULT_BINDINGS.pad[d.id]];
  }
  return { keys, pad };
}

/** Mapa atual de controles. O motor lê isso a cada quadro. */
export function getBindings(): ControlBindings {
  return current;
}

export function getControlDef(id: ControlAction): ControlDef {
  return CONTROL_DEFS.find((d) => d.id === id)!;
}

/** Nome legível de uma tecla (e.code) para mostrar na tela. */
export function keyLabel(code: string): string {
  if (!code) return '—';
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Digit')) return code.slice(5);
  const names: Record<string, string> = {
    Space: 'Espaço',
    ShiftLeft: 'Shift esq.',
    ShiftRight: 'Shift dir.',
    ControlLeft: 'Ctrl esq.',
    ControlRight: 'Ctrl dir.',
    AltLeft: 'Alt esq.',
    AltRight: 'Alt dir.',
    ArrowUp: 'Seta cima',
    ArrowDown: 'Seta baixo',
    ArrowLeft: 'Seta esq.',
    ArrowRight: 'Seta dir.',
    Tab: 'Tab',
    Enter: 'Enter',
    Escape: 'Esc',
    Backspace: 'Backspace',
  };
  return names[code] || code;
}

/** Nome legível de um botão do controle (índice padrão do Gamepad API). */
export function padLabel(index: number): string {
  const names = [
    'A',
    'B',
    'X',
    'Y',
    'LB',
    'RB',
    'LT',
    'RT',
    'Select',
    'Start',
    'L3',
    'R3',
    'Cima',
    'Baixo',
    'Esq.',
    'Dir.',
  ];
  return names[index] ?? `Botão ${index}`;
}

/**
 * Define uma tecla ou botão para uma ação. Se essa tecla/botão já estava em outra
 * ação do mesmo tipo, ela é removida de lá para não disparar duas ações ao mesmo tempo.
 * As outras teclas/botões que a ação já tinha são mantidas (ex.: trocar o W de
 * "andar para frente" não apaga a seta para cima).
 */
export function setKeyBinding(action: ControlAction, code: string) {
  const next: StoredOverrides = {
    keys: { ...(overrides.keys || {}) },
    pad: { ...(overrides.pad || {}) },
  };
  for (const d of CONTROL_DEFS) {
    if (!d.kb || d.id === action) continue;
    // Interagir e inventário PODEM dividir a mesma tecla (padrão E):
    // perto de baú/aldeão interage, sem alvo abre o inventário.
    if ((action === 'inventory' && d.id === 'interact') ||
        (action === 'interact' && d.id === 'inventory')) continue;
    const list = next.keys![d.id] ?? current.keys[d.id];
    if (list.includes(code)) next.keys![d.id] = list.filter((c) => c !== code);
  }
  // Inventário é tecla única: trocar substitui (não fica E+U abrindo).
  const kept = action === 'inventory' ? [] : (current.keys[action] || []).filter((c) => c !== code);
  next.keys![action] = [code, ...kept];
  commit(next);
}

export function setPadBinding(action: ControlAction, index: number) {
  const next: StoredOverrides = {
    keys: { ...(overrides.keys || {}) },
    pad: { ...(overrides.pad || {}) },
  };
  for (const d of CONTROL_DEFS) {
    if (!d.pad || d.id === action) continue;
    const list = next.pad![d.id] ?? current.pad[d.id];
    if (list.includes(index)) next.pad![d.id] = list.filter((i) => i !== index);
  }
  const kept = (current.pad[action] || []).filter((i) => i !== index);
  next.pad![action] = [index, ...kept];
  commit(next);
}

/** Volta todos os controles ao padrão. */
export function resetBindings() {
  commit({});
}

function commit(next: StoredOverrides) {
  overrides = next;
  current = buildBindings(overrides);
  writeStored(overrides);
  try {
    window.dispatchEvent(new Event('brasilcraft-controls-changed'));
  } catch {
    // ignore
  }
}
