// ============================================================================
// Brasilcraft — Recarga via Pix + comando /darouro (src/engine/recarga.ts)
// ----------------------------------------------------------------------------
// O QUE ESTE ARQUIVO FAZ
//   • Recarga via Pix das MOEDAS DE OURO (a moeda do Brasilcraft, GOLD_COIN
//     id 133 — NÃO é UniGema nem Cosmos, que são do Universo Chat).
//   • Comando /darouro: o dono dá moedas de ouro para um jogador.
//     Exemplo: /darouro Maria 100  ->  Maria ganha 100 moedas de ouro.
//
// COMO FUNCIONA A RECARGA VIA PIX (igual ao fluxo do Universo Chat,
// mas com as moedas do Brasilcraft)
//   1. O jogador escolhe um pacote (R$ 2, R$ 4, R$ 5 ou R$ 6) na tela
//      de Recarga Pix (lobby) e cria um pedido PENDENTE com um código
//      (ex: BC-4F8K2Q).
//   2. O jogador paga o Pix no valor do pacote usando a chave Pix que o
//      DONO cadastrou na tela (o dono cadastra a chave dele — NÃO existe
//      chave Pix inventada aqui; sem chave cadastrada, a tela avisa para
//      pedir ao dono). Depois ele manda o código + o comprovante para o
//      dono.
//   3. O dono abre a tela de Recarga Pix, vê os pedidos pendentes e clica
//      em Confirmar (ou Recusar). Só o dono (isDono, de ./dono.ts) confirma.
//   4. O pedido vira CONFIRMADO e o jogador clica em "Resgatar" na tela:
//      o App.tsx coloca as moedas de ouro no inventário dele.
//
// AVISO IMPORTANTE — SEM PAGAMENTO REAL AUTOMÁTICO
//   Não há integração com banco, gateway ou API de Pix neste jogo, e
//   nenhuma chave Pix real foi inventada. O pagamento é confirmado pelo
//   DONO, que vê o Pix na conta dele e confirma o pedido — igual à
//   liberação de pedidos da loja (src/engine/loja.ts). Tudo fica no
//   localStorage DESTE navegador/dispositivo (chaves abaixo). Num servidor
//   online, os pedidos precisariam ir para o server.ts / lobby-server.ts.
// ============================================================================

import { isDono } from './dono.ts';

/** Nome da moeda do Brasilcraft — usada em todas as mensagens. */
export const MOEDA_OURO_NOME = 'moedas de ouro';

/** Chave do localStorage onde ficam os pedidos de recarga via Pix. */
export const RECARGAS_PIX_STORAGE_KEY = 'brasilcraft_recargas_pix';

/** Chave do localStorage onde o dono cadastra a chave Pix dele. */
export const PIX_DONO_STORAGE_KEY = 'brasilcraft_pix_dono';

/** Chave do localStorage onde ficam os presentes de ouro do /darouro. */
export const PRESENTES_OURO_STORAGE_KEY = 'brasilcraft_presentes_ouro';

// ---------------------------------------------------------------------------
// Pacotes de recarga
// ---------------------------------------------------------------------------

export interface PacoteRecarga {
  id: string;
  /** Valor em reais que o jogador paga no Pix. */
  reais: number;
  /** Moedas de ouro que ele ganha (já com o bônus, quando tem). */
  ouro: number;
  /** Texto do bônus, ex: "+20 de bônus". Vazio quando não tem bônus. */
  bonus: string;
}

export const PACOTES_RECARGA: PacoteRecarga[] = [
  { id: 'pix-2', reais: 2, ouro: 50, bonus: '' },
  { id: 'pix-4', reais: 4, ouro: 110, bonus: '' },
  { id: 'pix-5', reais: 5, ouro: 190, bonus: '' },
  { id: 'pix-6', reais: 6, ouro: 300, bonus: '' },
];

export function buscarPacoteRecarga(id: string): PacoteRecarga | null {
  return PACOTES_RECARGA.find((p) => p.id === id) ?? null;
}

// ---------------------------------------------------------------------------
// Chave Pix do dono (cadastrada pelo dono na tela de recarga)
// ---------------------------------------------------------------------------

export function lerChavePixDono(): string {
  try {
    return (localStorage.getItem(PIX_DONO_STORAGE_KEY) || '').trim();
  } catch {
    return '';
  }
}

export function salvarChavePixDono(chave: string): void {
  try {
    localStorage.setItem(PIX_DONO_STORAGE_KEY, (chave || '').trim());
  } catch {
    // Sem espaço no navegador: a chave só vale nesta sessão.
  }
}

// ---------------------------------------------------------------------------
// Pedidos de recarga via Pix
// ---------------------------------------------------------------------------

export type StatusRecarga = 'pendente' | 'confirmada' | 'recusada';

export interface RecargaPix {
  id: string;
  jogador: string;
  pacoteId: string;
  reais: number;
  ouro: number;
  /** Código que o jogador manda para o dono junto com o comprovante. */
  codigo: string;
  status: StatusRecarga;
  criadoEm: number;
  decididoEm?: number;
  decididoPor?: string;
  /** Quando o jogador resgatou as moedas confirmadas. */
  resgatadoEm?: number;
}

function lerRecargas(): RecargaPix[] {
  try {
    const raw = localStorage.getItem(RECARGAS_PIX_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as RecargaPix[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function salvarRecargas(lista: RecargaPix[]): void {
  try {
    localStorage.setItem(RECARGAS_PIX_STORAGE_KEY, JSON.stringify(lista));
  } catch {
    // Sem espaço no navegador: o pedido só vale nesta sessão.
  }
}

function novoCodigoRecarga(): string {
  const letras = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let codigo = '';
  for (let i = 0; i < 6; i += 1) {
    codigo += letras[Math.floor(Math.random() * letras.length)];
  }
  return `BC-${codigo}`;
}

/**
 * Cria um pedido de recarga PENDENTE. NÃO dá as moedas na hora — o dono
 * precisa confirmar o pagamento. Devolve null se o pacote não existe.
 */
export function criarRecarga(jogador: string, pacoteId: string): RecargaPix | null {
  const nomeJogador = (jogador || '').trim();
  const pacote = buscarPacoteRecarga(pacoteId);
  if (!nomeJogador || !pacote) return null;
  const recargas = lerRecargas();
  const recarga: RecargaPix = {
    id: `recarga-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    jogador: nomeJogador,
    pacoteId: pacote.id,
    reais: pacote.reais,
    ouro: pacote.ouro,
    codigo: novoCodigoRecarga(),
    status: 'pendente',
    criadoEm: Date.now(),
  };
  recargas.push(recarga);
  salvarRecargas(recargas);
  return recarga;
}

/** Recargas de um jogador (qualquer status), do mais recente para o mais antigo. */
export function listarRecargasDoJogador(jogador: string): RecargaPix[] {
  return lerRecargas()
    .filter((r) => r.jogador.toLowerCase() === (jogador || '').trim().toLowerCase())
    .sort((a, b) => b.criadoEm - a.criadoEm);
}

/** Recargas que ainda esperam o dono confirmar ou recusar. */
export function listarRecargasPendentes(): RecargaPix[] {
  return lerRecargas()
    .filter((r) => r.status === 'pendente')
    .sort((a, b) => a.criadoEm - b.criadoEm);
}

/** Recargas confirmadas que o jogador ainda não resgatou. */
export function recargasParaResgatar(jogador: string): RecargaPix[] {
  return lerRecargas().filter(
    (r) =>
      r.jogador.toLowerCase() === (jogador || '').trim().toLowerCase() &&
      r.status === 'confirmada' &&
      !r.resgatadoEm,
  );
}

export interface ResultadoRecarga {
  ok: boolean;
  erro?: string;
  recarga?: RecargaPix;
}

/**
 * Confirma uma recarga — SÓ O DONO pode fazer isto. O jogador pode então
 * resgatar as moedas de ouro na tela de recarga (resgatarRecarga).
 */
export function confirmarRecarga(
  recargaId: string,
  donoNome: string,
  jogadoresOnline: string[] = [],
): ResultadoRecarga {
  if (!isDono(donoNome, jogadoresOnline)) {
    return { ok: false, erro: 'Só o dono do jogo pode confirmar recargas.' };
  }
  const recargas = lerRecargas();
  const recarga = recargas.find((r) => r.id === recargaId);
  if (!recarga) return { ok: false, erro: 'Recarga não encontrada.' };
  if (recarga.status !== 'pendente') {
    return { ok: false, erro: `Esta recarga já foi ${recarga.status}.` };
  }
  recarga.status = 'confirmada';
  recarga.decididoEm = Date.now();
  recarga.decididoPor = donoNome;
  salvarRecargas(recargas);
  return { ok: true, recarga };
}

/** Recusa uma recarga — SÓ O DONO pode fazer isto. O jogador não recebe as moedas. */
export function recusarRecarga(
  recargaId: string,
  donoNome: string,
  jogadoresOnline: string[] = [],
): ResultadoRecarga {
  if (!isDono(donoNome, jogadoresOnline)) {
    return { ok: false, erro: 'Só o dono do jogo pode recusar recargas.' };
  }
  const recargas = lerRecargas();
  const recarga = recargas.find((r) => r.id === recargaId);
  if (!recarga) return { ok: false, erro: 'Recarga não encontrada.' };
  if (recarga.status !== 'pendente') {
    return { ok: false, erro: `Esta recarga já foi ${recarga.status}.` };
  }
  recarga.status = 'recusada';
  recarga.decididoEm = Date.now();
  recarga.decididoPor = donoNome;
  salvarRecargas(recargas);
  return { ok: true, recarga };
}

/**
 * Resgata uma recarga CONFIRMADA. Devolve quantas moedas de ouro o App.tsx
 * deve colocar no inventário do jogador, ou 0 se não pode resgatar.
 */
export function resgatarRecarga(jogador: string, recargaId: string): number {
  const recargas = lerRecargas();
  const recarga = recargas.find(
    (r) =>
      r.id === recargaId &&
      r.jogador.toLowerCase() === (jogador || '').trim().toLowerCase(),
  );
  if (!recarga || recarga.status !== 'confirmada' || recarga.resgatadoEm) return 0;
  recarga.resgatadoEm = Date.now();
  salvarRecargas(recargas);
  return recarga.ouro;
}

// ---------------------------------------------------------------------------
// Comando /darouro — o dono dá moedas de ouro para um jogador
//   Uso: /darouro <nome> <quantidade>   (ex: /darouro Maria 100)
//   Só o dono pode usar. Quantidade de 1 a 100000.
// ---------------------------------------------------------------------------

export interface PresenteOuro {
  id: string;
  de: string;
  para: string;
  quantidade: number;
  criadoEm: number;
}

function lerPresentes(): PresenteOuro[] {
  try {
    const raw = localStorage.getItem(PRESENTES_OURO_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as PresenteOuro[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function salvarPresentes(lista: PresenteOuro[]): void {
  try {
    localStorage.setItem(PRESENTES_OURO_STORAGE_KEY, JSON.stringify(lista));
  } catch {
    // Sem espaço no navegador: o presente só vale nesta sessão.
  }
}

/**
 * Interpreta o texto do chat como /darouro. Devolve null quando o texto
 * não é o comando (o chat segue normal). Quando é o comando, devolve o
 * alvo e a quantidade — ou um erro de uso (ex: faltou a quantidade).
 */
export function interpretarDarouro(
  texto: string,
): { alvo: string; quantidade: number } | { erro: string } | null {
  const txt = (texto || '').trim();
  if (!txt.toLowerCase().startsWith('/darouro')) return null;
  const partes = txt.split(/\s+/).filter(Boolean);
  if (partes.length < 3) {
    return { erro: 'Uso: /darouro <nome> <quantidade> — exemplo: /darouro Maria 100' };
  }
  const quantidade = Number(partes[2]);
  if (!Number.isInteger(quantidade) || quantidade < 1 || quantidade > 100000) {
    return { erro: 'A quantidade tem que ser um número inteiro de 1 a 100000.' };
  }
  const alvo = partes[1].trim();
  if (!alvo) {
    return { erro: 'Uso: /darouro <nome> <quantidade> — exemplo: /darouro Maria 100' };
  }
  return { alvo, quantidade };
}

export interface ResultadoDarouro {
  ok: boolean;
  erro?: string;
  /** true quando o presente é para o próprio dono (crédito na hora). */
  paraSiMesmo?: boolean;
}

/**
 * Dá moedas de ouro — SÓ O DONO pode fazer isto. Se o alvo é o próprio
 * dono, o App.tsx credita na hora (paraSiMesmo = true). Se é outro jogador,
 * o presente fica guardado e o jogador recebe ao entrar no mundo
 * (resgatarPresentesOuro) — porque cada dispositivo tem seu inventário.
 */
export function darOuro(
  donoNome: string,
  alvo: string,
  quantidade: number,
  jogadoresOnline: string[] = [],
  guardarPendenteLocal = true,
): ResultadoDarouro {
  if (!isDono(donoNome, jogadoresOnline)) {
    return { ok: false, erro: 'Só o dono do jogo pode usar /darouro.' };
  }
  const alvoLimpo = (alvo || '').trim();
  if (!alvoLimpo) return { ok: false, erro: 'Uso: /darouro <nome> <quantidade>' };
  if (!Number.isInteger(quantidade) || quantidade < 1 || quantidade > 100000) {
    return { ok: false, erro: 'A quantidade tem que ser um número inteiro de 1 a 100000.' };
  }
  if (alvoLimpo.toLowerCase() === (donoNome || '').trim().toLowerCase()) {
    return { ok: true, paraSiMesmo: true };
  }
  if (!guardarPendenteLocal) return { ok: true, paraSiMesmo: false };
  const presentes = lerPresentes();
  presentes.push({
    id: `ouro-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    de: donoNome.trim(),
    para: alvoLimpo,
    quantidade,
    criadoEm: Date.now(),
  });
  salvarPresentes(presentes);
  return { ok: true, paraSiMesmo: false };
}

/**
 * Resgata os presentes de ouro do /darouro que estão guardados para este
 * jogador. Devolve o total de moedas de ouro para o App.tsx colocar no
 * inventário (0 quando não tem nada). Chamado ao entrar no mundo.
 */
export function resgatarPresentesOuro(jogador: string): number {
  const nome = (jogador || '').trim().toLowerCase();
  if (!nome) return 0;
  const presentes = lerPresentes();
  const meus = presentes.filter((p) => p.para.toLowerCase() === nome);
  if (meus.length === 0) return 0;
  const total = meus.reduce((soma, p) => soma + p.quantidade, 0);
  salvarPresentes(presentes.filter((p) => p.para.toLowerCase() !== nome));
  return total;
}

// ---------------------------------------------------------------------------
// Sinal de ouro pelo chat do servidor (§OURO§) — /darouro e prêmio de
// evento chegam NA HORA pra quem está online; quem está offline recebe
// ao entrar, porque o server.ts guarda o pendente por nick (só aceita
// sinal vindo do nick IIBERTOX). O jogo intercepta e não mostra cru.
// ---------------------------------------------------------------------------

const PREFIXO_OURO = '§OURO§';

export function codificarSinalOuro(alvo: string, quantidade: number, de: string): string {
  const limpo = (s: string) => String(s || '').replace(/§/g, '').trim().slice(0, 40);
  return `${PREFIXO_OURO}${limpo(alvo)}§${Math.floor(quantidade)}§${limpo(de)}`;
}

export function decodificarSinalOuro(
  texto: string,
): { alvo: string; quantidade: number; de: string } | null {
  if (!texto.startsWith(PREFIXO_OURO)) return null;
  const p = texto.slice(PREFIXO_OURO.length).split('§');
  const quantidade = Math.floor(Number(p[1]));
  if (!p[0] || !Number.isInteger(quantidade) || quantidade < 1 || quantidade > 100000) return null;
  return { alvo: p[0], quantidade, de: p[2] || 'IIBERTOX' };
}
