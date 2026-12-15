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
  'Sobrevivência no Oceano — R$ 2 no site',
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

// ============================================================================
// Catálogo oficial de addons + texturas por mundo (addon-oceano · 15/12)
// ----------------------------------------------------------------------------
// Addon 1 nomeado pelo Gilberto: Sobrevivência no Oceano — R$ 2 no site.
// Quem pagou no site, o dono libera aqui pra o nick da pessoa (aba do
// dono); a liberação fica neste aparelho, igual pedidos da loja/recarga.
// Dono IIBERTOX tem tudo liberado. Cada mundo guarda quais addons estão
// ligados nele e qual pacote de textura usa (SavedWorldMeta).
// ============================================================================

export const ADDON_OCEANO_ID = 'sobrevivencia-oceano';

export interface AddonCatalogo {
  id: string;
  nome: string;
  descricao: string;
  preco: string;
  emBreve: boolean;
  icone: string;
}

export const CATALOGO_ADDONS: AddonCatalogo[] = [
  {
    id: ADDON_OCEANO_ID,
    nome: 'Sobrevivência no Oceano',
    descricao: 'Começa numa jangada no meio do mar: pescaria, sede, purificar água do mar e sobreviver no oceano.',
    preco: 'R$ 2',
    emBreve: false,
    icone: '🌊',
  },
  { id: 'addon-2', nome: 'Addon 2', descricao: 'Em breve — o dono ainda vai revelar.', preco: '', emBreve: true, icone: '🧩' },
  { id: 'addon-3', nome: 'Addon 3', descricao: 'Em breve — o dono ainda vai revelar.', preco: '', emBreve: true, icone: '🧩' },
];

export interface PacoteTextura {
  id: string;
  nome: string;
  descricao: string;
  icone: string;
}

export const PACOTES_TEXTURA: PacoteTextura[] = [
  { id: 'padrao', nome: 'Brasilcraft Padrão', descricao: 'As texturas de sempre do jogo, claras e naturais.', icone: '🇧🇷' },
  { id: 'oceano', nome: 'Oceano Tropical', descricao: 'Água mais azul-turquesa, areia clarinha e madeira de jangada — clima de praia sem escurecer o jogo.', icone: '🏝️' },
];

const LIBERADOS_KEY = 'brasilcraft_addons_liberados_v1';

function loadLiberados(): Record<string, string[]> {
  try {
    const parsed = JSON.parse(localStorage.getItem(LIBERADOS_KEY) || '{}');
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveLiberados(mapa: Record<string, string[]>) {
  try {
    localStorage.setItem(LIBERADOS_KEY, JSON.stringify(mapa));
  } catch { /* sem espaço */ }
}

const chaveNick = (nick: string) => nick.trim().toLowerCase();

/** Dono tem tudo; os outros só o que o dono liberou pra o nick deles. */
export function addonLiberadoPara(nick: string, addonId: string): boolean {
  if (chaveNick(nick) === 'iibertox') return true;
  const lista = loadLiberados()[chaveNick(nick)] || [];
  return lista.includes(addonId);
}

export function liberarAddonParaJogador(nick: string, addonId: string): boolean {
  const chave = chaveNick(nick);
  if (!chave || !CATALOGO_ADDONS.some((a) => a.id === addonId && !a.emBreve)) return false;
  const mapa = loadLiberados();
  const lista = new Set(mapa[chave] || []);
  lista.add(addonId);
  mapa[chave] = [...lista];
  saveLiberados(mapa);
  return true;
}

export function revogarAddonDoJogador(nick: string, addonId: string): boolean {
  const chave = chaveNick(nick);
  const mapa = loadLiberados();
  if (!mapa[chave]?.includes(addonId)) return false;
  mapa[chave] = mapa[chave].filter((id) => id !== addonId);
  saveLiberados(mapa);
  return true;
}

/** Lista "nick → addons liberados" para o painel do dono. */
export function listarLiberacoesAddons(): { nick: string; addons: string[] }[] {
  return Object.entries(loadLiberados())
    .filter(([, addons]) => Array.isArray(addons) && addons.length > 0)
    .map(([nick, addons]) => ({ nick, addons }));
}
