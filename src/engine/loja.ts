// ============================================================================
// Brasilcraft — Loja (src/engine/loja.ts)
// ----------------------------------------------------------------------------
// O QUE ESTE ARQUIVO FAZ
//   • Catálogo da loja com itens que JÁ EXISTEM no jogo (nomes e ids iguais
//     a ITEM_DEFS / ITEM_IDS em src/shared/types.ts — nada foi inventado).
//   • Pedidos de compra: o jogador compra e o pedido fica PENDENTE.
//   • Liberação pelo dono: só o dono (isDono, de ./dono.ts) libera ou recusa.
//     O item NÃO é entregue na hora da compra — só depois que o dono libera,
//     o jogador retira o item na loja.
//
// COMO FUNCIONA (fluxo)
//   1. Jogador clica em "Comprar"  -> comprarItem(jogador, itemId)
//      cria um pedido PENDENTE em localStorage.
//   2. Dono abre a loja e vê "Pedidos para liberar".
//   3. Dono clica em Liberar      -> liberarPedido(pedidoId, nomeDoDono)
//      o pedido vira LIBERADO e o jogador pode retirar o item.
//   4. Dono clica em Recusar      -> recusarPedido(pedidoId, nomeDoDono).
//   5. Jogador clica em "Retirar" -> retirarPedido(jogador, pedidoId)
//      devolve o item para o App.tsx colocar no inventário.
//
// O QUE JÁ EXISTIA NO JOGO (verificado no repositório main, 2026-12-11)
//   • NÃO existia nenhuma loja (busca por "loja" e "shop" não achou nada).
//   • O jogo já tem crafting, fornalha e baús — a loja é um sistema novo,
//     separado, e não mexe em nenhum deles.
//
// AVISO IMPORTANTE — TUDO LOCAL POR ENQUANTO
//   Pedidos e liberações ficam no localStorage DESTE navegador/dispositivo
//   (chave `brasilcraft_pedidos_loja`). Num servidor online, os pedidos
//   precisariam ir para o server.ts / lobby-server.ts — ainda não feito.
//   As moedas de ouro (GOLD_COIN, id 133) ainda NÃO são descontadas na
//   compra: o App.tsx precisa descontar quando ligar a entrega (ver o
//   comentário de retirarPedido). O preço aqui é o combinado da loja.
// ============================================================================

import { isDono } from './dono.ts';

/** Chave do localStorage onde ficam os pedidos da loja. */
export const PEDIDOS_LOJA_STORAGE_KEY = 'brasilcraft_pedidos_loja';

/** Nome da moeda da loja (item GOLD_COIN, id 133, em src/shared/types.ts). */
export const MOEDA_NOME = 'Moeda de Ouro';

// ---------------------------------------------------------------------------
// Catálogo
// ---------------------------------------------------------------------------

export interface ItemLoja {
  /** Id do item na loja (texto, ex: 'peitoral-ferro'). */
  id: string;
  /** Id do item no jogo (ITEM_IDS em src/shared/types.ts). Para skins
   *  (tipo 'skin') é 0: a skin não vai para o inventário, ela é
   *  desbloqueada (ver desbloquearSkin) e vestida na tela de Skin. */
  itemId: number;
  nome: string;
  /** Preço em moedas de ouro. */
  preco: number;
  descricao: string;
  /** Cor do ícone do item na loja (previewColor de ITEM_DEFS). */
  cor: string;
  /** 'item' = item normal que vai para o inventário. 'skin' = skin que é
   *  desbloqueada para vestir na tela de Skin (não ocupa inventário). */
  tipo?: 'item' | 'skin';
  /** Nome do preset da skin (SKINS_NATAL em src/shared/types.ts) — só
   *  quando tipo é 'skin'. */
  skinPreset?: string;
}

/**
 * Catálogo da loja — só itens que já existem no jogo, com os nomes e ids
 * exatos de ITEM_DEFS em src/shared/types.ts:
 *   Peitoral de Ferro 125 · Elmo de Diamante 129 · Capacete Explorador 109
 *   Pão de Queijo 138 · Moeda de Ouro (GOLD_COIN) 133 · Picareta de Ferro 118
 *   Picareta de Diamante 119 · Espada de Ferro 120 · Espada de Diamante 121
 *   Escudo de Diamante 123 · Peitoral de Diamante 130
 *   Armadura Completa de Diamante 140 (capacete + peitoral + calça + botas
 *   + escudo, tudo junto).
 */
export const ITENS_LOJA: ItemLoja[] = [
  // --- Skins de Natal (50 moedas de ouro cada) ---
  // A skin não vai para o inventário: quando o pedido é liberado e o
  // jogador retira, a skin é desbloqueada e vestida na tela de Skin
  // (ver App.tsx: handleRetirarItemLoja + desbloquearSkin abaixo).
  {
    id: 'skin-papai-noel',
    itemId: 0,
    nome: '🎅 Skin Papai Noel',
    preco: 50,
    descricao: 'Roupa vermelha de Papai Noel, gorro de Natal, barba branca e botas. Veste na tela de Skin.',
    cor: '#dc2626',
    tipo: 'skin',
    skinPreset: 'Papai Noel',
  },
  {
    id: 'skin-mamae-noel',
    itemId: 0,
    nome: '🎅 Skin Mamãe Noel',
    preco: 50,
    descricao: 'Vestido vermelho de Mamãe Noel com gorro de Natal. Veste na tela de Skin.',
    cor: '#dc2626',
    tipo: 'skin',
    skinPreset: 'Mamãe Noel',
  },
  {
    id: 'pao-de-queijo',
    itemId: 138,
    nome: 'Pão de Queijo',
    preco: 8,
    descricao: 'Restaura 5 de fome. Quentinho, direto da fornalha.',
    cor: '#fcd34d',
  },
  {
    id: 'capacete-explorador',
    itemId: 109,
    nome: 'Capacete Explorador',
    preco: 45,
    descricao: 'Capacete de explorador, defesa +2. Para começar a aventura.',
    cor: '#eab308',
  },
  {
    id: 'picareta-ferro',
    itemId: 118,
    nome: 'Picareta de Ferro',
    preco: 70,
    descricao: 'Minera mais rápido que a de pedra. Dano 5.',
    cor: '#e2e8f0',
  },
  {
    id: 'espada-ferro',
    itemId: 120,
    nome: 'Espada de Ferro',
    preco: 90,
    descricao: 'Espada de ferro, dano 10. Para os mobs da noite.',
    cor: '#e2e8f0',
  },
  {
    id: 'peitoral-ferro',
    itemId: 125,
    nome: 'Peitoral de Ferro',
    preco: 120,
    descricao: 'Peitoral de ferro, defesa +5. Protege o peito.',
    cor: '#cbd5e1',
  },
  {
    id: 'escudo-diamante',
    itemId: 123,
    nome: 'Escudo de Diamante',
    preco: 150,
    descricao: 'Escudo de diamante, defesa +8. Segura na mão esquerda.',
    cor: '#38bdf8',
  },
  {
    id: 'espada-diamante',
    itemId: 121,
    nome: 'Espada de Diamante',
    preco: 160,
    descricao: 'Espada de diamante, dano 15. A mais forte da loja.',
    cor: '#38bdf8',
  },
  {
    id: 'picareta-diamante',
    itemId: 119,
    nome: 'Picareta de Diamante',
    preco: 180,
    descricao: 'Picareta de diamante, a mais rápida. Dano 6.',
    cor: '#38bdf8',
  },
  {
    id: 'elmo-diamante',
    itemId: 129,
    nome: 'Elmo de Diamante',
    preco: 200,
    descricao: 'Elmo de diamante, defesa +4. Brilha no sol.',
    cor: '#38bdf8',
  },
  {
    id: 'peitoral-diamante',
    itemId: 130,
    nome: 'Peitoral de Diamante',
    preco: 220,
    descricao: 'Peitoral de diamante, defesa +7. O melhor peitoral.',
    cor: '#38bdf8',
  },
  {
    id: 'armadura-diamante',
    itemId: 140,
    nome: 'Armadura Completa de Diamante',
    preco: 500,
    descricao: 'O conjunto todo: elmo, peitoral, calça, botas e escudo.',
    cor: '#38bdf8',
  },
  {
    id: 'moeda-ouro',
    itemId: 133,
    nome: 'Moeda de Ouro',
    preco: 1,
    descricao: 'A moeda do jogo. Serve para comprar na loja.',
    cor: '#facc15',
  },
];

/** Procura um item do catálogo pelo id da loja. */
export function buscarItemLoja(id: string): ItemLoja | null {
  return ITENS_LOJA.find((i) => i.id === id) ?? null;
}

/** Procura um item do catálogo pelo id do jogo (ITEM_IDS). */
export function buscarItemLojaPorItemId(itemId: number): ItemLoja | null {
  return ITENS_LOJA.find((i) => i.itemId === itemId) ?? null;
}

// ---------------------------------------------------------------------------
// Skins compradas (desbloqueio)
// ---------------------------------------------------------------------------

/** Chave do localStorage onde ficam as skins de Natal já compradas. */
export const SKINS_COMPRADAS_STORAGE_KEY = 'brasilcraft_skins_compradas';

/** Nomes dos presets de skin já comprados neste dispositivo. */
export function listarSkinsCompradas(): string[] {
  try {
    const raw = localStorage.getItem(SKINS_COMPRADAS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as string[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/** true quando o jogador já comprou (desbloqueou) esta skin. */
export function isSkinComprada(presetName: string | undefined): boolean {
  if (!presetName) return false;
  return listarSkinsCompradas().includes(presetName);
}

/** Desbloqueia uma skin comprada (fica vestível na tela de Skin). */
export function desbloquearSkin(presetName: string): void {
  const lista = listarSkinsCompradas();
  if (!lista.includes(presetName)) {
    lista.push(presetName);
    try {
      localStorage.setItem(SKINS_COMPRADAS_STORAGE_KEY, JSON.stringify(lista));
    } catch {
      // Sem espaço no navegador: a skin só vale nesta sessão.
    }
  }
}

// ---------------------------------------------------------------------------
// Pedidos
// ---------------------------------------------------------------------------

export type StatusPedido = 'pendente' | 'liberado' | 'recusado';

export interface PedidoLoja {
  id: string;
  jogador: string;
  /** Id do item no catálogo (ex: 'peitoral-ferro'). */
  itemId: string;
  preco: number;
  status: StatusPedido;
  criadoEm: number;
  /** Quando o pedido foi liberado ou recusado (milissegundos). */
  decididoEm?: number;
  /** Nome de quem liberou ou recusou (o dono). */
  decididoPor?: string;
  /** Quando o jogador retirou o item liberado (milissegundos). */
  retiradoEm?: number;
}

function lerPedidos(): PedidoLoja[] {
  try {
    const raw = localStorage.getItem(PEDIDOS_LOJA_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as PedidoLoja[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function salvarPedidos(lista: PedidoLoja[]): void {
  try {
    localStorage.setItem(PEDIDOS_LOJA_STORAGE_KEY, JSON.stringify(lista));
  } catch {
    // Sem espaço no navegador: o pedido só vale nesta sessão.
  }
}

function novoIdPedido(): string {
  return `pedido-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Cria um pedido PENDENTE. NÃO entrega o item — o dono precisa liberar.
 * Se o jogador já tem um pedido pendente do mesmo item, devolve esse pedido
 * em vez de criar outro. Devolve null se o item não existe no catálogo.
 */
export function comprarItem(jogador: string, itemId: string): PedidoLoja | null {
  const nomeJogador = (jogador || '').trim();
  const item = buscarItemLoja(itemId);
  if (!nomeJogador || !item) return null;

  const pedidos = lerPedidos();
  const existente = pedidos.find(
    (p) =>
      p.jogador.toLowerCase() === nomeJogador.toLowerCase() &&
      p.itemId === item.id &&
      p.status === 'pendente',
  );
  if (existente) return existente;

  const pedido: PedidoLoja = {
    id: novoIdPedido(),
    jogador: nomeJogador,
    itemId: item.id,
    preco: item.preco,
    status: 'pendente',
    criadoEm: Date.now(),
  };
  pedidos.push(pedido);
  salvarPedidos(pedidos);
  return pedido;
}

/** Todos os pedidos que ainda esperam o dono liberar ou recusar. */
export function listarPedidosPendentes(): PedidoLoja[] {
  return lerPedidos()
    .filter((p) => p.status === 'pendente')
    .sort((a, b) => a.criadoEm - b.criadoEm);
}

/** Todos os pedidos (qualquer status), do mais recente para o mais antigo. */
export function listarTodosPedidos(): PedidoLoja[] {
  return lerPedidos().sort((a, b) => b.criadoEm - a.criadoEm);
}

/** Pedidos de um jogador (qualquer status). */
export function listarPedidosDoJogador(jogador: string): PedidoLoja[] {
  return lerPedidos()
    .filter((p) => p.jogador.toLowerCase() === (jogador || '').trim().toLowerCase())
    .sort((a, b) => b.criadoEm - a.criadoEm);
}

/** Pedidos liberados que o jogador ainda não retirou. */
export function pedidosLiberadosParaRetirar(jogador: string): PedidoLoja[] {
  return lerPedidos().filter(
    (p) =>
      p.jogador.toLowerCase() === (jogador || '').trim().toLowerCase() &&
      p.status === 'liberado' &&
      !p.retiradoEm,
  );
}

/** Procura um pedido pelo id. */
export function buscarPedido(pedidoId: string): PedidoLoja | null {
  return lerPedidos().find((p) => p.id === pedidoId) ?? null;
}

export interface ResultadoPedido {
  ok: boolean;
  erro?: string;
  pedido?: PedidoLoja;
}

/**
 * Libera um pedido — SÓ O DONO pode fazer isto. O pedido vira LIBERADO e
 * o jogador pode retirar o item na loja (retirarPedido).
 * `jogadoresOnline` é a lista da sala (App.tsx: hud.players.map(p => p.name))
 * — serve para o caso em que o IIBERTOX não está na sala e o primeiro
 * jogador é o dono (ver isDono em ./dono.ts).
 */
export function liberarPedido(
  pedidoId: string,
  donoNome: string,
  jogadoresOnline: string[] = [],
): ResultadoPedido {
  if (!isDono(donoNome, jogadoresOnline)) {
    return { ok: false, erro: 'Só o dono do jogo pode liberar pedidos.' };
  }
  const pedidos = lerPedidos();
  const pedido = pedidos.find((p) => p.id === pedidoId);
  if (!pedido) return { ok: false, erro: 'Pedido não encontrado.' };
  if (pedido.status !== 'pendente') {
    return { ok: false, erro: `Este pedido já foi ${pedido.status}.` };
  }
  pedido.status = 'liberado';
  pedido.decididoEm = Date.now();
  pedido.decididoPor = donoNome;
  salvarPedidos(pedidos);
  return { ok: true, pedido };
}

/** Recusa um pedido — SÓ O DONO pode fazer isto. O jogador não recebe o item. */
export function recusarPedido(
  pedidoId: string,
  donoNome: string,
  jogadoresOnline: string[] = [],
): ResultadoPedido {
  if (!isDono(donoNome, jogadoresOnline)) {
    return { ok: false, erro: 'Só o dono do jogo pode recusar pedidos.' };
  }
  const pedidos = lerPedidos();
  const pedido = pedidos.find((p) => p.id === pedidoId);
  if (!pedido) return { ok: false, erro: 'Pedido não encontrado.' };
  if (pedido.status !== 'pendente') {
    return { ok: false, erro: `Este pedido já foi ${pedido.status}.` };
  }
  pedido.status = 'recusado';
  pedido.decididoEm = Date.now();
  pedido.decididoPor = donoNome;
  salvarPedidos(pedidos);
  return { ok: true, pedido };
}

/**
 * Exclui (deleta) um pedido da lista. Pode excluir: o dono (qualquer
 * pedido) ou o próprio jogador que fez o pedido. Usado pelo painel de
 * pedidos (botão ADICIONAR da tela inicial). Devolve false se o pedido
 * não existe ou quem pediu não pode excluir.
 */
export function excluirPedido(
  pedidoId: string,
  quem: string,
  jogadoresOnline: string[] = [],
): ResultadoPedido {
  const pedidos = lerPedidos();
  const pedido = pedidos.find((p) => p.id === pedidoId);
  if (!pedido) return { ok: false, erro: 'Pedido não encontrado.' };
  const eDono = isDono(quem, jogadoresOnline);
  const eMeu = pedido.jogador.toLowerCase() === (quem || '').trim().toLowerCase();
  if (!eDono && !eMeu) {
    return { ok: false, erro: 'Só o dono ou quem fez o pedido pode excluir.' };
  }
  salvarPedidos(pedidos.filter((p) => p.id !== pedidoId));
  return { ok: true, pedido };
}

/**
 * Retira um pedido LIBERADO. Devolve o item do catálogo para o App.tsx
 * colocar no inventário do jogador (ex: somar 1 em inventory[item.itemId]).
 * Devolve null se o pedido não está liberado ou já foi retirado.
 *
 * COMO LIGAR NO App.tsx (quando o jogador clica em "Retirar"):
 *   const item = retirarPedido(playerName, pedido.id);
 *   if (item) {
 *     // 1. Dar o item: inventory[item.itemId] += 1 (usar onAssignHotbarSlot
 *     //    ou a função que o App já usa para dar itens).
 *     // 2. Cobrar o preço: tirar `pedido.preco` moedas de ouro (GOLD_COIN,
 *     //    id 133) do inventário do jogador. A cobrança ainda não existe —
 *     //    hoje o jogador só precisa ter as moedas; o desconto precisa ser
 *     //    feito aqui, no App.tsx, na hora da retirada.
 *   }
 */
export function retirarPedido(jogador: string, pedidoId: string): ItemLoja | null {
  const pedidos = lerPedidos();
  const pedido = pedidos.find(
    (p) =>
      p.id === pedidoId &&
      p.jogador.toLowerCase() === (jogador || '').trim().toLowerCase(),
  );
  if (!pedido || pedido.status !== 'liberado' || pedido.retiradoEm) return null;
  const item = buscarItemLoja(pedido.itemId);
  if (!item) return null;
  pedido.retiradoEm = Date.now();
  salvarPedidos(pedidos);
  return item;
}
