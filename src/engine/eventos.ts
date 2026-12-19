// ============================================================================
// Brasilcraft — Sistema de EVENTOS do dono (src/engine/eventos.ts)
// ----------------------------------------------------------------------------
// Pedido do Gilberto (15/12): "/evento tal evento cria eventos no
// BRASILCRAFT evento valendo moedas de ouro de recarga".
//
// COMO FUNCIONA
//   • Só o dono (IIBERTOX) cria:  /evento Corrida 100
//     (nome do evento + prêmio em moedas de ouro; sem número = 100).
//   • O evento é anunciado pra todo mundo online (chat + faixa na tela).
//   • Jogador entra com /evento entrar (ou no botão Participar da faixa).
//   • O dono encerra premiando: /evento encerrar <nick do vencedor>
//     (ou no Painel do Dono, botão Premiar do lado do participante).
//     O vencedor recebe as moedas de ouro na hora se estiver online;
//     se estiver offline, fica pendente no servidor e ele recebe ao
//     entrar (sinal §OURO§, ver recarga.ts + server.ts).
//   • /evento cancelar encerra sem prêmio. /evento sozinho mostra o
//     evento ativo (ou a ajuda).
//   • Sem servidor (offline), o evento funciona local neste aparelho,
//     com aviso claro na tela — ninguém de outro aparelho vê.
//
// O evento viaja pelo chat do servidor com prefixo especial (§EVENTO§),
// igual ao sinal de teleporte: o jogo intercepta e não mostra a linha
// crua. O server.ts guarda o evento ativo e avisa quem entrar depois.
// ============================================================================

export interface EventoAtivo {
  id: string;
  nome: string;
  /** Prêmio em moedas de ouro de recarga. */
  premio: number;
  criadoPor: string;
  criadoEm: number;
  participantes: string[];
  /** 'guerra-gelo': guerra de bolas de gelo do dono (19/12). */
  tipo?: 'normal' | 'guerra-gelo';
  /** Acertos de bola de gelo por nick (guerra-gelo). */
  placar?: Record<string, number>;
}

const EVENTO_KEY = 'brasilcraft_evento_ativo';
const PREFIXO = '§EVENTO§';

export function lerEventoAtivo(): EventoAtivo | null {
  try {
    const raw = localStorage.getItem(EVENTO_KEY);
    if (!raw) return null;
    const ev = JSON.parse(raw) as EventoAtivo;
    if (!ev || typeof ev.nome !== 'string' || !ev.nome) return null;
    return {
      id: String(ev.id || 'evento'),
      nome: ev.nome,
      premio: Math.max(1, Math.min(100000, Math.floor(Number(ev.premio) || 100))),
      criadoPor: String(ev.criadoPor || 'IIBERTOX'),
      criadoEm: Number(ev.criadoEm) || Date.now(),
      participantes: Array.isArray(ev.participantes)
        ? ev.participantes.filter((p): p is string => typeof p === 'string')
        : [],
      tipo: ev.tipo === 'guerra-gelo' ? 'guerra-gelo' : 'normal',
      placar: ev.placar && typeof ev.placar === 'object' ? ev.placar : {},
    };
  } catch {
    return null;
  }
}

export function salvarEventoAtivo(ev: EventoAtivo | null): void {
  try {
    if (ev) localStorage.setItem(EVENTO_KEY, JSON.stringify(ev));
    else localStorage.removeItem(EVENTO_KEY);
  } catch {
    // Sem armazenamento: o evento vale só nesta sessão (estado do App).
  }
}

export type ComandoEvento =
  | { tipo: 'criar'; nome: string; premio: number; eventoTipo?: 'normal' | 'guerra-gelo' }
  | { tipo: 'entrar' }
  | { tipo: 'encerrar'; vencedor: string }
  | { tipo: 'cancelar' }
  | { tipo: 'status' }
  | { tipo: 'erro'; erro: string };

/** Interpreta /evento ... Devolve null quando não é o comando. */
export function interpretarEvento(texto: string): ComandoEvento | null {
  const txt = (texto || '').trim();
  if (!/^\/evento(\s|$)/i.test(txt)) return null;
  const resto = txt.replace(/^\/evento\s*/i, '').trim();
  if (!resto) return { tipo: 'status' };
  const partes = resto.split(/\s+/).filter(Boolean);
  const primeira = partes[0].toLowerCase();
  if (['entrar', 'participar', 'participo'].includes(primeira)) return { tipo: 'entrar' };
  // Guerra de Bolas de Gelo (so o dono ativa): /evento gelo [premio]
  if (['gelo', 'guerra-gelo', 'bolas-de-gelo'].includes(primeira)) {
    const premioGelo = partes[1] && /^\d+$/.test(partes[1]) ? Number(partes[1]) : 100;
    if (!Number.isInteger(premioGelo) || premioGelo < 1 || premioGelo > 100000) {
      return { tipo: 'erro', erro: 'O prêmio tem que ser de 1 a 100000 moedas de ouro.' };
    }
    return { tipo: 'criar', nome: 'Guerra de Bolas de Gelo', premio: premioGelo, eventoTipo: 'guerra-gelo' };
  }
  if (['cancelar', 'fechar'].includes(primeira)) return { tipo: 'cancelar' };
  if (['encerrar', 'terminar', 'premiar'].includes(primeira)) {
    const vencedor = partes.slice(1).join(' ').replace(/^@\s*/, '').trim();
    if (!vencedor) {
      return { tipo: 'erro', erro: 'Uso: /evento encerrar <nick do vencedor> — exemplo: /evento encerrar Maria' };
    }
    return { tipo: 'encerrar', vencedor };
  }
  // Criar: /evento <nome...> [premio]. Último número = prêmio.
  let premio = 100;
  let nomePartes = partes;
  const ultimo = partes[partes.length - 1];
  if (partes.length >= 2 && /^\d+$/.test(ultimo)) {
    premio = Number(ultimo);
    nomePartes = partes.slice(0, -1);
  }
  const nome = nomePartes.join(' ').trim().slice(0, 40);
  if (!nome) {
    return { tipo: 'erro', erro: 'Uso: /evento <nome> <prêmio> — exemplo: /evento Corrida 100' };
  }
  if (!Number.isInteger(premio) || premio < 1 || premio > 100000) {
    return { tipo: 'erro', erro: 'O prêmio tem que ser de 1 a 100000 moedas de ouro.' };
  }
  return { tipo: 'criar', nome, premio };
}

export function novoEvento(nome: string, premio: number, criadoPor: string, tipo: 'normal' | 'guerra-gelo' = 'normal'): EventoAtivo {
  return {
    id: `ev-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    nome: nome.trim().slice(0, 40),
    premio,
    criadoPor,
    criadoEm: Date.now(),
    participantes: [],
    tipo,
    placar: {},
  };
}

/** Adiciona participante (sem repetir). Devolve o evento atualizado. */
export function entrarNoEvento(ev: EventoAtivo, nick: string): EventoAtivo {
  const limpo = nick.trim();
  if (!limpo || ev.participantes.some((p) => p.toLowerCase() === limpo.toLowerCase())) return ev;
  return { ...ev, participantes: [...ev.participantes, limpo] };
}

// ---------------------------------------------------------------------------
// Sinal pelo chat do servidor (interceptado, não aparece cru no chat)
// ---------------------------------------------------------------------------

export type SinalEvento =
  | { tipo: 'criar'; evento: EventoAtivo }
  | { tipo: 'entrar'; eventoId: string; nick: string }
  | { tipo: 'encerrar'; eventoId: string; vencedor: string; premio: number; nome: string }
  | { tipo: 'cancelar'; eventoId: string; nome: string }
  | { tipo: 'acerto'; eventoId: string; de: string; em: string };

function limpo(s: string): string {
  return String(s || '').replace(/§/g, '').trim().slice(0, 60);
}

export function codificarSinalEvento(sinal: SinalEvento): string {
  if (sinal.tipo === 'criar') {
    const e = sinal.evento;
    return `${PREFIXO}criar§${limpo(e.id)}§${limpo(e.nome)}§${e.premio}§${limpo(e.criadoPor)}§${e.tipo === 'guerra-gelo' ? 'guerra-gelo' : 'normal'}`;
  }
  if (sinal.tipo === 'entrar') return `${PREFIXO}entrar§${limpo(sinal.eventoId)}§${limpo(sinal.nick)}`;
  if (sinal.tipo === 'encerrar') {
    return `${PREFIXO}encerrar§${limpo(sinal.eventoId)}§${limpo(sinal.vencedor)}§${sinal.premio}§${limpo(sinal.nome)}`;
  }
  if (sinal.tipo === 'acerto') return `${PREFIXO}acerto§${limpo(sinal.eventoId)}§${limpo(sinal.de)}§${limpo(sinal.em)}`;
  return `${PREFIXO}cancelar§${limpo(sinal.eventoId)}§${limpo(sinal.nome)}`;
}

export function decodificarSinalEvento(texto: string): SinalEvento | null {
  if (!texto.startsWith(PREFIXO)) return null;
  const p = texto.slice(PREFIXO.length).split('§');
  if (p[0] === 'criar' && p[1] && p[2]) {
    const premio = Math.max(1, Math.min(100000, Math.floor(Number(p[3]) || 100)));
    return {
      tipo: 'criar',
      evento: {
        id: p[1], nome: p[2], premio,
        criadoPor: p[4] || 'IIBERTOX', criadoEm: Date.now(), participantes: [],
        tipo: p[5] === 'guerra-gelo' ? 'guerra-gelo' : 'normal', placar: {},
      },
    };
  }
  if (p[0] === 'entrar' && p[1] && p[2]) return { tipo: 'entrar', eventoId: p[1], nick: p[2] };
  if (p[0] === 'encerrar' && p[1] && p[2]) {
    return {
      tipo: 'encerrar', eventoId: p[1], vencedor: p[2],
      premio: Math.max(1, Math.min(100000, Math.floor(Number(p[3]) || 0))),
      nome: p[4] || 'Evento',
    };
  }
  if (p[0] === 'cancelar' && p[1]) return { tipo: 'cancelar', eventoId: p[1], nome: p[2] || 'Evento' };
  if (p[0] === 'acerto' && p[1] && p[2] && p[3]) return { tipo: 'acerto', eventoId: p[1], de: p[2], em: p[3] };
  return null;
}
