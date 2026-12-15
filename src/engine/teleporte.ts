// Comandos de teleporte no chat, igual servidor de Minecraft
// (pedido do Gilberto: "/Tp @ (usuário) /tpa aceitar tp"):
//   /tp <usuário>    dono teleporta direto; jogador comum manda pedido
//   /tpa <usuário>   manda pedido de teleporte para o outro jogador
//   /tpaccept        aceita o pedido (também "aceitar tp")
//   /tpdeny          recusa o pedido (também "recusar tp")
//   /ajuda           mostra os comandos
//
// O pedido viaja pelo próprio chat do servidor (mensagem com prefixo
// especial que o jogo intercepta e não mostra), então funciona no
// servidor online atual sem precisar trocar o servidor.

export const TP_PRAZO_MS = 60_000;
const PREFIXO = '§TP§';

export type ComandoTp =
  | { tipo: 'tp'; alvo: string }
  | { tipo: 'tpa'; alvo: string }
  | { tipo: 'aceitar' }
  | { tipo: 'recusar' }
  | { tipo: 'ajuda' }
  | { tipo: 'erro'; erro: string };

/** Interpreta o texto do chat como comando de teleporte/ajuda.
 *  Devolve null quando não é comando (o chat segue normal). */
export function interpretarComandoTp(txt: string): ComandoTp | null {
  const limpo = txt.trim();
  const baixo = limpo.toLowerCase();
  if (baixo === 'aceitar tp' || baixo === '/aceitar tp') return { tipo: 'aceitar' };
  if (baixo === 'recusar tp' || baixo === '/recusar tp') return { tipo: 'recusar' };
  if (!baixo.startsWith('/')) return null;
  const partes = limpo.split(/\s+/);
  const cmd = partes[0].toLowerCase();
  // Aceita /tp @Maria, /tp @ Maria e /tp Maria (com e sem @).
  const alvo = partes.slice(1).join(' ').replace(/^@\s*/, '').trim();
  if (cmd === '/tpaccept' || cmd === '/tpaceitar' || cmd === '/aceitar') return { tipo: 'aceitar' };
  if (cmd === '/tpdeny' || cmd === '/tprecusar' || cmd === '/recusar') return { tipo: 'recusar' };
  if (cmd === '/ajuda' || cmd === '/help' || cmd === '/comandos') return { tipo: 'ajuda' };
  if (cmd === '/tp') {
    if (!alvo) return { tipo: 'erro', erro: 'Uso: /tp @<usuário> — exemplo: /tp @Maria (teleporta você até ele)' };
    return { tipo: 'tp', alvo };
  }
  if (cmd === '/tpa') {
    if (!alvo) return { tipo: 'erro', erro: 'Uso: /tpa <usuário> — exemplo: /tpa Maria' };
    return { tipo: 'tpa', alvo };
  }
  return null;
}

export const AJUDA_COMANDOS = [
  '📜 Comandos: /tpa <usuário> pede teleporte · /tpaccept aceita · /tpdeny recusa',
  '/tp @<usuário> — teleporta você até o amigo (dono direto; jogador comum manda pedido). Aceita com/sem @ e nome parcial: /tp @Mar',
  '/darouro <nome> <quantidade> — só o dono dá moedas de ouro (online recebe na hora, offline ao entrar)',
  '/evento <nome> <prêmio> — só o dono cria evento valendo moedas de ouro (ex: /evento Corrida 100)',
  '/evento entrar — participa do evento · /evento encerrar <nick> — dono premia o vencedor',
  '/espectador — só o dono voa invisível vendo os jogadores (de novo pra sair)',
];

export type SinalTp =
  | { tipo: 'pedido'; alvoNome: string; deNome: string }
  | { tipo: 'aceitar'; paraNome: string; x: number; y: number; z: number }
  | { tipo: 'recusar'; paraNome: string };

export function codificarSinalTp(sinal: SinalTp): string {
  if (sinal.tipo === 'pedido') return `${PREFIXO}pedido§${sinal.alvoNome}§${sinal.deNome}`;
  if (sinal.tipo === 'aceitar')
    return `${PREFIXO}aceitar§${sinal.paraNome}§${sinal.x.toFixed(1)}§${sinal.y.toFixed(1)}§${sinal.z.toFixed(1)}`;
  return `${PREFIXO}recusar§${sinal.paraNome}`;
}

/** Devolve o sinal se a mensagem do chat for um sinal de teleporte
 *  (essas mensagens não aparecem no chat), senão null. */
export function decodificarSinalTp(texto: string): SinalTp | null {
  if (!texto.startsWith(PREFIXO)) return null;
  const partes = texto.slice(PREFIXO.length).split('§');
  if (partes[0] === 'pedido' && partes[1] && partes[2])
    return { tipo: 'pedido', alvoNome: partes[1], deNome: partes[2] };
  if (partes[0] === 'aceitar' && partes[1]) {
    const x = Number(partes[2]);
    const y = Number(partes[3]);
    const z = Number(partes[4]);
    if (Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z))
      return { tipo: 'aceitar', paraNome: partes[1], x, y, z };
    return null;
  }
  if (partes[0] === 'recusar' && partes[1]) return { tipo: 'recusar', paraNome: partes[1] };
  return null;
}
