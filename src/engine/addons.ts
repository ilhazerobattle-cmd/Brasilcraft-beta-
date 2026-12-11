// ============================================================================
// Brasilcraft — Sistema de Addons (src/engine/addons.ts)
// ----------------------------------------------------------------------------
// Sistema de addons tipo Minecraft, pronto para receber os addons do
// Gilberto. Funciona assim:
//   • O dono cria um addon na aba "Addons" do Painel do Dono (nome +
//     descrição) — ele fica "pendente".
//   • O dono LIBERA o addon (ou recusa). Só addon liberado pode ficar
//     ATIVO no mundo.
//   • Addon ativo = disponível no mundo. O conteúdo de cada addon (blocos,
//     itens, bichos novos...) vem depois, quando o Gilberto mandar os 3
//     addons que vão para a Loja — aqui fica o framework: lista, liberar,
//     recusar e ativar/desativar.
//   • A Loja reserva 3 espaços para addons ("Addon 1/2/3 — em breve"): os
//     3 addons que o Gilberto escolher ocupam esses espaços.
//
// AVISO: os addons ficam no localStorage DESTE aparelho, como os bans e
// os pedidos da loja — num servidor online, a liberação de verdade
// precisa ir para o servidor.
// ============================================================================

export type AddonStatus = 'pendente' | 'liberado' | 'recusado';

export interface AddonInfo {
  id: string;
  nome: string;
  descricao: string;
  autor: string;
  status: AddonStatus;
  /** true = addon ligado no mundo (só vale para addon liberado). */
  ativo: boolean;
  criadoEm: number;
}

const STORAGE_KEY = 'brasilcraft.addons.v1';

/** Os 3 espaços da Loja reservados para os addons que o Gilberto escolher. */
export const ADDON_SHOP_SLOTS = [
  'Addon 1 — em breve',
  'Addon 2 — em breve',
  'Addon 3 — em breve',
] as const;

export function loadAddons(): AddonInfo[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (a): a is AddonInfo =>
        a && typeof a.id === 'string' && typeof a.nome === 'string',
    );
  } catch {
    return [];
  }
}

export function saveAddons(list: AddonInfo[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Armazenamento indisponível: a lista vale só enquanto a tela estiver aberta.
  }
}

export function criarAddon(nome: string, descricao: string, autor: string): AddonInfo | null {
  const clean = nome.trim();
  if (!clean) return null;
  const list = loadAddons();
  const addon: AddonInfo = {
    id: `addon-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    nome: clean.slice(0, 40),
    descricao: descricao.trim().slice(0, 120),
    autor: autor.trim() || 'IIBERTOX',
    status: 'pendente',
    ativo: false,
    criadoEm: Date.now(),
  };
  saveAddons([...list, addon]);
  return addon;
}

export function liberarAddon(id: string): boolean {
  const list = loadAddons();
  const addon = list.find((a) => a.id === id);
  if (!addon) return false;
  addon.status = 'liberado';
  saveAddons(list);
  return true;
}

export function recusarAddon(id: string): boolean {
  const list = loadAddons();
  const addon = list.find((a) => a.id === id);
  if (!addon) return false;
  addon.status = 'recusado';
  addon.ativo = false;
  saveAddons(list);
  return true;
}

/** Liga/desliga um addon liberado no mundo. */
export function setAddonAtivo(id: string, ativo: boolean): boolean {
  const list = loadAddons();
  const addon = list.find((a) => a.id === id);
  if (!addon || addon.status !== 'liberado') return false;
  addon.ativo = ativo;
  saveAddons(list);
  return true;
}

export function excluirAddon(id: string): boolean {
  const before = loadAddons();
  const next = before.filter((a) => a.id !== id);
  if (next.length === before.length) return false;
  saveAddons(next);
  return true;
}

/** Addons liberados e ativos no mundo agora. */
export function listarAddonsAtivos(): AddonInfo[] {
  return loadAddons().filter((a) => a.status === 'liberado' && a.ativo);
}
