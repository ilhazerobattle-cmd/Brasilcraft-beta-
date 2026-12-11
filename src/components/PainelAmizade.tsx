// ============================================================================
// Brasilcraft — Painel de Amizade (src/components/PainelAmizade.tsx)
// ----------------------------------------------------------------------------
// É o que abre no botão ADICIONAR (+) da tela inicial (lobby).
// ADICIONAR é SÓ para amizade — os pedidos da loja NÃO ficam mais aqui:
//   • Enviar pedido de amizade: digita o nome do jogador e envia.
//   • Pedidos recebidos: quem mandou pedido para você — Aceitar ou Recusar.
//   • Pedidos enviados: esperando o outro jogador aceitar (dá para cancelar).
//   • Meus amigos: lista de amigos, com quem está online e Remover.
// Os pedidos ficam no localStorage DESTE aparelho (ver friends.ts).
// ============================================================================

import { useEffect, useState, type FormEvent } from 'react';
import { Check, UserMinus, UserPlus, Users, X, XCircle } from 'lucide-react';
import {
  aceitarPedidoAmizade,
  cancelarPedidoAmizade,
  enviarPedidoAmizade,
  listarPedidosEnviados,
  listarPedidosRecebidos,
  loadFriends,
  recusarPedidoAmizade,
  saveFriends,
  type FriendRequest,
} from '../engine/friends.ts';

interface PainelAmizadeProps {
  aberta: boolean;
  onFechar: () => void;
  jogadorNome: string;
  jogadoresOnline: string[];
}

export function PainelAmizade({ aberta, onFechar, jogadorNome, jogadoresOnline }: PainelAmizadeProps) {
  const [friends, setFriends] = useState<string[]>([]);
  const [recebidos, setRecebidos] = useState<FriendRequest[]>([]);
  const [enviados, setEnviados] = useState<FriendRequest[]>([]);
  const [draft, setDraft] = useState('');
  const [mensagem, setMensagem] = useState<string | null>(null);

  const atualizar = () => {
    setFriends(loadFriends());
    setRecebidos(listarPedidosRecebidos(jogadorNome));
    setEnviados(listarPedidosEnviados(jogadorNome));
  };

  useEffect(() => {
    if (aberta) {
      setMensagem(null);
      atualizar();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aberta]);

  if (!aberta) return null;

  const online = new Set(jogadoresOnline.map((n) => n.toLowerCase()));

  const handleEnviar = (e: FormEvent) => {
    e.preventDefault();
    const res = enviarPedidoAmizade(jogadorNome, draft);
    if (res.ok) {
      setMensagem(`Pedido de amizade enviado para "${draft.trim()}".`);
      setDraft('');
    } else {
      setMensagem(res.erro ?? 'Não foi possível enviar o pedido.');
    }
    atualizar();
  };

  const handleAceitar = (req: FriendRequest) => {
    setMensagem(
      aceitarPedidoAmizade(req.id, jogadorNome)
        ? `"${req.de}" agora é seu amigo!`
        : 'Não foi possível aceitar.',
    );
    atualizar();
  };

  const handleRecusar = (req: FriendRequest) => {
    setMensagem(
      recusarPedidoAmizade(req.id, jogadorNome)
        ? `Pedido de "${req.de}" recusado.`
        : 'Não foi possível recusar.',
    );
    atualizar();
  };

  const handleCancelar = (req: FriendRequest) => {
    setMensagem(
      cancelarPedidoAmizade(req.id, jogadorNome)
        ? `Pedido para "${req.para}" cancelado.`
        : 'Não foi possível cancelar.',
    );
    atualizar();
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/80 p-2 sm:p-4">
      <div className="flex max-h-[94dvh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-emerald-400/40 bg-slate-900 text-slate-100 shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-3 py-2.5 sm:px-5 sm:py-3">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-emerald-400" />
            <h2 className="font-display text-base font-bold tracking-tight text-white sm:text-lg">
              Adicionar — Amigos
            </h2>
            <span className="rounded-md bg-emerald-500/20 px-2 py-0.5 text-[11px] font-bold text-emerald-300">
              Enviar e aceitar pedidos de amizade
            </span>
          </div>
          <button
            onClick={onFechar}
            aria-label="Fechar painel de amizade"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-3 sm:p-5">
          {mensagem && (
            <div className="rounded-lg bg-emerald-600/25 px-3 py-2 text-sm font-semibold text-emerald-300">
              {mensagem}
            </div>
          )}

          {/* Enviar pedido de amizade */}
          <div>
            <h3 className="mb-2 flex items-center gap-2 text-sm font-bold text-white">
              <UserPlus className="h-4 w-4 text-emerald-400" /> Enviar pedido de amizade
            </h3>
            <form onSubmit={handleEnviar} className="flex items-center gap-2">
              <input
                type="text"
                value={draft}
                maxLength={16}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Nome do jogador"
                className="flex-1 rounded-lg border border-white/15 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
              />
              <button
                type="submit"
                className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-500"
              >
                <UserPlus className="h-3.5 w-3.5" /> Enviar pedido
              </button>
            </form>
          </div>

          {/* Pedidos recebidos — aceitar ou recusar */}
          <div>
            <h3 className="mb-2 text-sm font-bold text-white">
              Pedidos recebidos ({recebidos.length})
            </h3>
            {recebidos.length === 0 ? (
              <p className="rounded-lg border border-dashed border-white/10 p-4 text-center text-xs text-slate-500">
                Nenhum pedido de amizade esperando você.
              </p>
            ) : (
              <div className="space-y-2">
                {recebidos.map((req) => (
                  <div
                    key={req.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-slate-950/70 px-3 py-2"
                  >
                    <span className="text-sm font-bold text-white">{req.de}</span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleAceitar(req)}
                        className="flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-500"
                      >
                        <Check className="h-3.5 w-3.5" /> Aceitar
                      </button>
                      <button
                        onClick={() => handleRecusar(req)}
                        className="flex items-center gap-1 rounded-lg border border-red-400/60 bg-red-600/80 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-600"
                      >
                        <XCircle className="h-3.5 w-3.5" /> Recusar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Pedidos enviados — esperando aceitar */}
          <div>
            <h3 className="mb-2 text-sm font-bold text-white">
              Pedidos enviados ({enviados.length})
            </h3>
            {enviados.length === 0 ? (
              <p className="rounded-lg border border-dashed border-white/10 p-4 text-center text-xs text-slate-500">
                Você não enviou nenhum pedido ainda.
              </p>
            ) : (
              <div className="space-y-2">
                {enviados.map((req) => (
                  <div
                    key={req.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-slate-950/70 px-3 py-2"
                  >
                    <span className="text-sm text-slate-300">
                      Para <span className="font-bold text-white">{req.para}</span> — esperando aceitar
                    </span>
                    <button
                      onClick={() => handleCancelar(req)}
                      className="rounded-lg border border-white/15 px-3 py-1.5 text-xs font-bold text-slate-300 hover:bg-white/10"
                    >
                      Cancelar
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Meus amigos */}
          <div>
            <h3 className="mb-2 text-sm font-bold text-white">Meus amigos ({friends.length})</h3>
            {friends.length === 0 ? (
              <p className="rounded-lg border border-dashed border-white/10 p-4 text-center text-xs text-slate-500">
                Nenhum amigo ainda. Envie um pedido acima!
              </p>
            ) : (
              <div className="space-y-2">
                {friends.map((f) => (
                  <div
                    key={f}
                    className="flex items-center justify-between rounded-lg border border-white/10 bg-slate-950/70 px-3 py-2"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`h-2 w-2 rounded-full ${online.has(f.toLowerCase()) ? 'bg-emerald-400' : 'bg-slate-600'}`}
                      />
                      <span className="text-sm font-semibold text-white">{f}</span>
                      <span className="text-[11px] text-slate-500">
                        {online.has(f.toLowerCase()) ? 'Online agora' : 'Offline'}
                      </span>
                    </div>
                    <button
                      onClick={() => {
                        const next = friends.filter((x) => x !== f);
                        setFriends(next);
                        saveFriends(next);
                      }}
                      aria-label={`Remover ${f}`}
                      className="flex items-center gap-1 rounded border border-white/15 px-2 py-1 text-[11px] font-medium text-slate-300 hover:bg-rose-500/20 hover:text-rose-200"
                    >
                      <UserMinus className="h-3 w-3" /> Remover
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
