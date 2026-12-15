// ============================================================================
// Brasilcraft — Loja "EM BREVE" (src/components/LojaEmBreve.tsx)
// ----------------------------------------------------------------------------
// COMO INTEGRAR NO App.tsx (copiar estes passos):
//
//   1. Importar no topo de src/App.tsx:
//        import { LojaEmBreve } from './components/LojaEmBreve.tsx';
//
//   2. Criar o estado (perto dos outros `useState` do App):
//        const [lojaAberta, setLojaAberta] = useState(false);
//
//   3. Abrir com um botão "Loja" no HUD/menu (perto do botão do menu):
//        <button onClick={() => setLojaAberta(true)}>Loja</button>
//
//   4. Renderizar o componente (perto do <GameModal ... />):
//        <LojaEmBreve
//          aberta={lojaAberta}
//          onFechar={() => setLojaAberta(false)}
//          jogadorNome={playerName}
//          isDono={isDono(playerName, hud.players.map((p) => p.name))}
//          jogadoresOnline={hud.players.map((p) => p.name)}
//          onRetirarItem={(item) => {
//            // Dar o item no inventário (ver retirarPedido em ../engine/loja.ts).
//          }}
//        />
//      O `isDono` vem de '../engine/dono.ts'. `jogadoresOnline` e
//      `onRetirarItem` são opcionais.
//
// O QUE ESTA TELA FAZ
//   • Mostra "EM BREVE" bem grande no meio (é o nome/estado da loja por
//     enquanto — a loja abre de verdade quando o dono liberar).
//   • Lista os itens do catálogo (ITENS_LOJA) com o preço em moedas de ouro.
//   • "Comprar" cria um pedido PENDENTE (não entrega o item na hora).
//   • Se quem está vendo for o dono, mostra "Pedidos para liberar" com os
//     botões Liberar / Recusar.
//   • Mostra "Meus pedidos" com o estado de cada pedido e o botão Retirar
//     quando o dono liberou.
//
// ESTILO: igual ao GameModal.tsx (fundo escuro, painel slate-900, botões
// verde-esmeralda, texto branco) para combinar com o resto do jogo.
// ============================================================================

import { useEffect, useState } from 'react';
import { Check, Coins, Crown, Package, ShoppingBag, Store, X, XCircle } from 'lucide-react';
import {
  buscarItemLoja,
  comprarItem,
  isSkinComprada,
  listarPedidosDoJogador,
  listarPedidosPendentes,
  liberarPedido,
  recusarPedido,
  retirarPedido,
  ITENS_LOJA,
  type ItemLoja,
  type PedidoLoja,
} from '../engine/loja.ts';
import { CATALOGO_ADDONS, addonLiberadoPara } from '../engine/addons.ts';

interface LojaEmBreveProps {
  /** true = loja aberta na tela; false = escondida. */
  aberta: boolean;
  onFechar: () => void;
  /** Nome do jogador que está vendo a loja (App.tsx: `playerName`). */
  jogadorNome: string;
  /** true quando quem está vendo é o dono (App.tsx: isDono(...)). */
  isDono: boolean;
  /** Nomes dos jogadores online (opcional — usado para liberar pedidos quando
   *  o dono é o primeiro da sala e não o IIBERTOX). App.tsx: hud.players. */
  jogadoresOnline?: string[];
  /** Chamado quando o jogador retira um item liberado (opcional — o App.tsx
   *  usa isto para colocar o item no inventário e cobrar as moedas). */
  onRetirarItem?: (item: ItemLoja, pedido: PedidoLoja) => void;
  /** Opcional — chamado ANTES de retirar: devolve uma mensagem de erro
   *  (ex: "faltam moedas") para cancelar a retirada sem consumir o pedido,
   *  ou null para deixar retirar. O App.tsx usa isto para cobrar as moedas
   *  de ouro antes de entregar o item. */
  antesDeRetirar?: (item: ItemLoja, pedido: PedidoLoja) => string | null;
}

export function LojaEmBreve({
  aberta,
  onFechar,
  jogadorNome,
  isDono,
  jogadoresOnline = [],
  onRetirarItem,
  antesDeRetirar,
}: LojaEmBreveProps) {
  const [pendentes, setPendentes] = useState<PedidoLoja[]>([]);
  const [meusPedidos, setMeusPedidos] = useState<PedidoLoja[]>([]);
  const [mensagem, setMensagem] = useState<string | null>(null);

  const atualizar = () => {
    setPendentes(listarPedidosPendentes());
    setMeusPedidos(listarPedidosDoJogador(jogadorNome));
  };

  useEffect(() => {
    if (aberta) {
      setMensagem(null);
      atualizar();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aberta, jogadorNome]);

  if (!aberta) return null;

  const pedidoPendenteDoItem = (itemId: string) =>
    meusPedidos.find((p) => p.itemId === itemId && p.status === 'pendente');

  const handleComprar = (item: ItemLoja) => {
    const pedido = comprarItem(jogadorNome, item.id);
    if (!pedido) {
      setMensagem('Não foi possível criar o pedido. Tente de novo.');
      return;
    }
    setMensagem(`Pedido de "${item.nome}" criado! Aguardando liberação do dono.`);
    atualizar();
  };

  const handleLiberar = (pedido: PedidoLoja) => {
    const res = liberarPedido(pedido.id, jogadorNome, jogadoresOnline);
    setMensagem(
      res.ok
        ? `Pedido de "${buscarItemLoja(pedido.itemId)?.nome ?? pedido.itemId}" liberado para ${pedido.jogador}.`
        : res.erro ?? 'Não foi possível liberar.',
    );
    atualizar();
  };

  const handleRecusar = (pedido: PedidoLoja) => {
    const res = recusarPedido(pedido.id, jogadorNome, jogadoresOnline);
    setMensagem(
      res.ok
        ? `Pedido de "${buscarItemLoja(pedido.itemId)?.nome ?? pedido.itemId}" recusado.`
        : res.erro ?? 'Não foi possível recusar.',
    );
    atualizar();
  };

  const handleRetirar = (pedido: PedidoLoja) => {
    const item = buscarItemLoja(pedido.itemId);
    if (!item) {
      setMensagem('Este pedido não está liberado ou já foi retirado.');
      return;
    }
    // Checa antes de consumir o pedido (ex: o jogador precisa ter as
    // moedas de ouro). Se voltar uma mensagem, não retira nada.
    if (antesDeRetirar) {
      const erro = antesDeRetirar(item, pedido);
      if (erro) {
        setMensagem(erro);
        return;
      }
    }
    const retirado = retirarPedido(jogadorNome, pedido.id);
    if (!retirado) {
      setMensagem('Este pedido não está liberado ou já foi retirado.');
      return;
    }
    if (onRetirarItem) {
      onRetirarItem(item, pedido);
      setMensagem(
        item.tipo === 'skin'
          ? `"${item.nome}" desbloqueada! Veste na tela de Skin.`
          : `"${item.nome}" retirado! Está no seu inventário.`,
      );
    } else {
      // Sem o onRetirarItem o App.tsx ainda não liga a entrega: o pedido
      // fica marcado como retirado, mas o item não entra no inventário.
      setMensagem(
        `"${item.nome}" liberado! A entrega no inventário ainda precisa ser ligada no App.tsx (onRetirarItem).`,
      );
    }
    atualizar();
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/80 p-2 sm:p-4">
      <div className="flex max-h-[94dvh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-white/15 bg-slate-900 text-slate-100 shadow-2xl">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-3 py-2.5 sm:px-5 sm:py-3">
          <div className="flex items-center gap-2">
            <Store className="h-5 w-5 text-amber-400" />
            <h2 className="font-display text-base font-bold tracking-tight text-white sm:text-lg">
              Loja do Brasilcraft
            </h2>
            {isDono && (
              <span className="flex items-center gap-1 rounded-md bg-amber-500/20 px-2 py-0.5 text-[11px] font-bold text-amber-300">
                <Crown className="h-3.5 w-3.5" /> Dono
              </span>
            )}
          </div>
          <button
            onClick={onFechar}
            aria-label="Fechar loja"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Conteúdo */}
        <div className="flex-1 space-y-5 overflow-y-auto p-3 sm:p-5">
          {/* EM BREVE — bem grande no meio da tela */}
          <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 px-4 py-8 text-center">
            <div className="text-5xl font-black tracking-wide text-amber-300 sm:text-7xl">
              EM BREVE
            </div>
            <p className="mt-3 text-sm text-slate-300">
              A loja está chegando! Por enquanto você já pode pedir os itens
              abaixo — o dono libera cada pedido e você retira depois.
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Logado como <span className="font-bold text-white">{jogadorNome}</span>
              {isDono ? ' (dono do jogo)' : ''}
            </p>
          </div>

          {mensagem && (
            <div className="rounded-lg bg-emerald-600/25 px-3 py-2 text-sm font-semibold text-emerald-300">
              {mensagem}
            </div>
          )}

          {/* Catálogo */}
          <div>
            <h3 className="mb-2 flex items-center gap-2 text-sm font-bold text-white">
              <ShoppingBag className="h-4 w-4 text-emerald-400" /> Itens à venda
            </h3>
            <div className="grid gap-2 sm:grid-cols-2">
              {ITENS_LOJA.map((item) => {
                const pendente = pedidoPendenteDoItem(item.id);
                // Skin de Natal já comprada: não vende de novo.
                const skinJaComprada = item.tipo === 'skin' && isSkinComprada(item.skinPreset);
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-slate-950/70 p-3"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className="h-9 w-9 shrink-0 rounded-md border border-white/15"
                        style={{ backgroundColor: item.cor }}
                        title={item.nome}
                      />
                      <div className="min-w-0">
                        <div className="truncate text-sm font-bold text-white">{item.nome}</div>
                        <div className="text-xs text-slate-400">{item.descricao}</div>
                        <div className="mt-0.5 flex items-center gap-1 text-xs font-bold text-amber-300">
                          <Coins className="h-3.5 w-3.5" />
                          {item.preco} {item.preco === 1 ? 'moeda de ouro' : 'moedas de ouro'}
                        </div>
                      </div>
                    </div>
                    {skinJaComprada ? (
                      <span className="shrink-0 rounded-lg border border-emerald-400/50 bg-emerald-500/15 px-3 py-1.5 text-center text-[11px] font-bold text-emerald-200">
                        ✓ Já comprada
                      </span>
                    ) : pendente ? (
                      <span className="shrink-0 rounded-lg border border-amber-400/50 bg-amber-500/15 px-3 py-1.5 text-center text-[11px] font-bold text-amber-200">
                        Aguardando liberação do dono
                      </span>
                    ) : (
                      <button
                        onClick={() => handleComprar(item)}
                        className="shrink-0 rounded-lg border border-emerald-400 bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-emerald-500"
                      >
                        Comprar
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Addons (addon-oceano · 15/12): compra no site, dono libera */}
          <div>
            <h3 className="mb-2 flex items-center gap-2 text-sm font-bold text-white">
              🧩 Addons
            </h3>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {CATALOGO_ADDONS.map((addon) => {
                const liberado = !addon.emBreve && addonLiberadoPara(jogadorNome, addon.id);
                return (
                  <div key={addon.id} className="rounded-xl border border-fuchsia-400/25 bg-slate-900 p-3">
                    <div className="text-sm font-bold text-white">{addon.icone} {addon.nome}</div>
                    <div className="mt-1 text-[11px] leading-snug text-slate-400">{addon.descricao}</div>
                    <div className="mt-2 text-xs font-bold">
                      {addon.emBreve ? (
                        <span className="text-slate-500">Em breve</span>
                      ) : liberado ? (
                        <span className="text-emerald-300">✅ Liberado pra você — liga no seu mundo (🧩)</span>
                      ) : (
                        <span className="text-fuchsia-300">{addon.preco} no site do Brasilcraft — o dono libera aqui</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Meus pedidos */}
          {meusPedidos.length > 0 && (
            <div>
              <h3 className="mb-2 flex items-center gap-2 text-sm font-bold text-white">
                <Package className="h-4 w-4 text-sky-400" /> Meus pedidos
              </h3>
              <div className="space-y-2">
                {meusPedidos.map((pedido) => {
                  const item = buscarItemLoja(pedido.itemId);
                  return (
                    <div
                      key={pedido.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-slate-950/70 px-3 py-2"
                    >
                      <div className="text-sm">
                        <span className="font-bold text-white">{item?.nome ?? pedido.itemId}</span>
                        <span className="text-slate-400"> — {pedido.preco} moedas de ouro — </span>
                        {pedido.status === 'pendente' && (
                          <span className="font-semibold text-amber-300">Aguardando liberação do dono</span>
                        )}
                        {pedido.status === 'liberado' && !pedido.retiradoEm && (
                          <span className="font-semibold text-emerald-300">Liberado! Pode retirar.</span>
                        )}
                        {pedido.status === 'liberado' && pedido.retiradoEm && (
                          <span className="font-semibold text-slate-400">Retirado.</span>
                        )}
                        {pedido.status === 'recusado' && (
                          <span className="font-semibold text-red-300">Recusado pelo dono.</span>
                        )}
                      </div>
                      {pedido.status === 'liberado' && !pedido.retiradoEm && (
                        <button
                          onClick={() => handleRetirar(pedido)}
                          className="rounded-lg border border-emerald-400 bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-emerald-500"
                        >
                          {item?.tipo === 'skin' ? 'Retirar skin' : 'Retirar item'}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Pedidos para liberar — só o dono vê */}
          {isDono && (
            <div>
              <h3 className="mb-2 flex items-center gap-2 text-sm font-bold text-white">
                <Crown className="h-4 w-4 text-amber-400" /> Pedidos para liberar
              </h3>
              {pendentes.length === 0 ? (
                <div className="rounded-lg border border-dashed border-white/15 bg-slate-950/50 px-3 py-2 text-xs text-slate-400">
                  Nenhum pedido esperando liberação.
                </div>
              ) : (
                <div className="space-y-2">
                  {pendentes.map((pedido) => {
                    const item = buscarItemLoja(pedido.itemId);
                    return (
                      <div
                        key={pedido.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-400/30 bg-slate-950/70 px-3 py-2"
                      >
                        <div className="text-sm">
                          <span className="font-bold text-white">{pedido.jogador}</span>
                          <span className="text-slate-400"> quer </span>
                          <span className="font-bold text-white">{item?.nome ?? pedido.itemId}</span>
                          <span className="text-slate-400"> — {pedido.preco} moedas de ouro</span>
                        </div>
                        <div className="flex gap-1.5">
                          <button
                            onClick={() => handleLiberar(pedido)}
                            className="flex items-center gap-1 rounded-lg border border-emerald-400 bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-emerald-500"
                          >
                            <Check className="h-3.5 w-3.5" /> Liberar
                          </button>
                          <button
                            onClick={() => handleRecusar(pedido)}
                            className="flex items-center gap-1 rounded-lg border border-red-400/60 bg-red-600/80 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-red-600"
                          >
                            <XCircle className="h-3.5 w-3.5" /> Recusar
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
