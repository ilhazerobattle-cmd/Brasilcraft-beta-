// ============================================================================
// Brasilcraft — Painel de pedidos (src/components/PainelPedidos.tsx)
// ----------------------------------------------------------------------------
// POR QUE ESTE ARQUIVO EXISTE
//   O Gilberto pediu, com print da tela inicial: na direita do lobby, um
//   botão ADICIONAR (+) que abre o sistema todo de pedidos da loja —
//   adicionar um pedido, deletar um pedido e aceitar (liberar) um pedido.
//   Antes só dava para criar pedido comprando na loja e liberar/recusar no
//   Painel do Dono; não havia como adicionar um pedido para outro jogador
//   nem deletar um pedido.
//
// COMO O App.tsx USA (ver src/App.tsx):
//   <PainelPedidos
//     aberta={pedidosAberto}
//     onFechar={() => setPedidosAberto(false)}
//     jogadorNome={playerName}
//     isDono={euSouDono}
//     jogadoresOnline={jogadoresOnline}
//   />
//
// O QUE DÁ PARA FAZER AQUI
//   • Adicionar pedido: escolhe um item do catálogo e o jogador (por
//     padrão, você mesmo) — cria um pedido PENDENTE, igual a comprar na
//     loja. O item só é entregue depois que o dono aceitar e o jogador
//     retirar na loja.
//   • Aceitar pedido: só o dono — libera o pedido (igual ao Liberar do
//     Painel do Dono). Para quem não é dono, o botão fica desligado.
//   • Deletar pedido: o dono pode deletar qualquer pedido; cada jogador
//     pode deletar os próprios pedidos.
//
// AVISO: pedidos ficam no localStorage DESTE aparelho — igual à loja.
// ============================================================================

import { useEffect, useState } from 'react';
import { Check, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import {
  ITENS_LOJA,
  buscarItemLoja,
  comprarItem,
  excluirPedido,
  liberarPedido,
  listarTodosPedidos,
  type PedidoLoja,
} from '../engine/loja.ts';

interface PainelPedidosProps {
  aberta: boolean;
  onFechar: () => void;
  jogadorNome: string;
  isDono: boolean;
  jogadoresOnline: string[];
}

const STATUS_TEXTO: Record<PedidoLoja['status'], string> = {
  pendente: 'Esperando o dono',
  liberado: 'Aceito — pode retirar na loja',
  recusado: 'Recusado pelo dono',
};

export function PainelPedidos({
  aberta,
  onFechar,
  jogadorNome,
  isDono,
  jogadoresOnline,
}: PainelPedidosProps) {
  const [pedidos, setPedidos] = useState<PedidoLoja[]>([]);
  const [itemId, setItemId] = useState(ITENS_LOJA[0]?.id ?? '');
  const [jogadorPedido, setJogadorPedido] = useState('');
  const [mensagem, setMensagem] = useState<string | null>(null);

  const atualizar = () => setPedidos(listarTodosPedidos());

  useEffect(() => {
    if (aberta) {
      setMensagem(null);
      setJogadorPedido(jogadorNome);
      atualizar();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aberta]);

  if (!aberta) return null;

  const handleAdicionar = () => {
    const nome = (jogadorPedido || '').trim() || jogadorNome;
    const pedido = comprarItem(nome, itemId);
    if (!pedido) {
      setMensagem('Não foi possível criar o pedido. Confira o item e o jogador.');
      return;
    }
    const item = buscarItemLoja(itemId);
    setMensagem(`Pedido de "${item?.nome ?? itemId}" criado para ${nome}. Esperando o dono aceitar.`);
    atualizar();
  };

  const handleAceitar = (pedido: PedidoLoja) => {
    const res = liberarPedido(pedido.id, jogadorNome, jogadoresOnline);
    setMensagem(
      res.ok
        ? `Pedido aceito! ${pedido.jogador} já pode retirar o item na loja.`
        : (res.erro ?? 'Não foi possível aceitar o pedido.'),
    );
    atualizar();
  };

  const handleDeletar = (pedido: PedidoLoja) => {
    const res = excluirPedido(pedido.id, jogadorNome, jogadoresOnline);
    setMensagem(res.ok ? 'Pedido deletado.' : (res.erro ?? 'Não foi possível deletar o pedido.'));
    atualizar();
  };

  const podeDeletar = (pedido: PedidoLoja) =>
    isDono || pedido.jogador.toLowerCase() === (jogadorNome || '').trim().toLowerCase();

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/70 p-2 sm:p-4">
      <div className="flex max-h-[92dvh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-white/15 bg-slate-900/95 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-white">
            <ShoppingBag className="h-5 w-5 text-amber-400" /> Pedidos da loja
          </h2>
          <button
            onClick={onFechar}
            aria-label="Fechar pedidos"
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/15 bg-slate-950 text-slate-200 hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 overflow-y-auto p-4">
          <p className="text-xs text-slate-300">
            Aqui você adiciona um pedido, aceita (libera) ou deleta. Só o dono
            pode aceitar — {isDono ? 'você é o dono.' : 'você não é o dono, então o botão Aceitar fica desligado.'}
          </p>

          {/* Adicionar pedido */}
          <div className="rounded-xl border border-emerald-400/30 bg-slate-950/70 p-3">
            <h3 className="mb-2 flex items-center gap-2 text-sm font-bold text-white">
              <Plus className="h-4 w-4 text-emerald-400" /> Adicionar pedido
            </h3>
            <div className="space-y-2">
              <select
                value={itemId}
                onChange={(e) => setItemId(e.target.value)}
                className="w-full rounded-lg border border-white/15 bg-slate-950 px-3 py-1.5 text-sm text-white outline-none focus:border-emerald-500"
              >
                {ITENS_LOJA.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.nome} — {item.preco} moedas de ouro
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={jogadorPedido}
                onChange={(e) => setJogadorPedido(e.target.value)}
                placeholder="Jogador (deixe vazio para você mesmo)"
                className="w-full rounded-lg border border-white/15 bg-slate-950 px-3 py-1.5 text-sm text-white outline-none focus:border-emerald-500"
              />
              <button
                onClick={handleAdicionar}
                className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-bold text-white hover:bg-emerald-500"
              >
                <Plus className="h-4 w-4" /> Adicionar pedido
              </button>
            </div>
          </div>

          {mensagem && (
            <p className="rounded-lg border border-sky-400/30 bg-sky-950/60 px-3 py-2 text-xs text-sky-200">
              {mensagem}
            </p>
          )}

          {/* Lista de pedidos */}
          <div>
            <h3 className="mb-2 text-sm font-bold text-white">Todos os pedidos</h3>
            {pedidos.length === 0 ? (
              <div className="rounded-lg border border-dashed border-white/15 bg-slate-950/50 px-3 py-2 text-xs text-slate-400">
                Nenhum pedido ainda. Adicione o primeiro acima.
              </div>
            ) : (
              <div className="space-y-2">
                {pedidos.map((pedido) => {
                  const item = buscarItemLoja(pedido.itemId);
                  return (
                    <div
                      key={pedido.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-slate-950/70 px-3 py-2"
                    >
                      <div className="text-sm">
                        <span className="font-bold text-white">{pedido.jogador}</span>
                        <span className="text-slate-400"> quer </span>
                        <span className="font-bold text-white">{item?.nome ?? pedido.itemId}</span>
                        <span className="text-slate-400"> — {pedido.preco} moedas</span>
                        <div className="text-[11px] text-slate-400">
                          {STATUS_TEXTO[pedido.status]}
                          {pedido.retiradoEm ? ' · já retirado' : ''}
                        </div>
                      </div>
                      <div className="flex gap-1.5">
                        {pedido.status === 'pendente' && (
                          <button
                            onClick={() => handleAceitar(pedido)}
                            disabled={!isDono}
                            title={isDono ? 'Aceitar (liberar) o pedido' : 'Só o dono pode aceitar pedidos'}
                            className="flex items-center gap-1 rounded-lg border border-emerald-400 bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-emerald-500 disabled:opacity-40"
                          >
                            <Check className="h-3.5 w-3.5" /> Aceitar
                          </button>
                        )}
                        {podeDeletar(pedido) && (
                          <button
                            onClick={() => handleDeletar(pedido)}
                            title="Deletar este pedido"
                            className="flex items-center gap-1 rounded-lg border border-red-400/60 bg-red-600/80 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" /> Deletar
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
