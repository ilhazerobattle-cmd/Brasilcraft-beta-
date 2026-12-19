// ============================================================================
// Brasilcraft — Painel do Dono (src/components/PainelDono.tsx)
// ----------------------------------------------------------------------------
// POR QUE ESTE ARQUIVO EXISTE
//   O sistema de dono (banir, arrumar o mundo, mover casas, liberar pedidos)
//   já existia em src/engine/dono.ts e src/engine/loja.ts, mas o App.tsx
//   nunca importava nem renderizava nada dele — só tinha um campo solto
//   "Chave do dono" no lobby. Por isso o Gilberto não via o sistema de dono
//   em lugar nenhum do jogo. Este painel é o que faltava: ele aparece só
//   para o dono (IIBERTOX, ou o primeiro jogador da sala quando ele não
//   está), com um botão 👑 Dono bem visível no HUD do jogo.
//
// COMO O App.tsx USA (ver src/App.tsx):
//   <PainelDono
//     aberta={painelDonoAberto}
//     onFechar={() => setPainelDonoAberto(false)}
//     jogadorNome={playerName}
//     jogadoresOnline={hud.players.map((p) => p.name)}
//     onArrumarMundo={handleArrumarMundo}
//     onIniciarModoMover={iniciarModoMover}
//     onLimparSpawnDe={handleLimparSpawnDe}
//   />
//
//   (A loja NÃO abre mais daqui: ela só abre pelo botão LOJA da tela
//   inicial. Os pedidos continuam sendo liberados/recusados aqui.)
//
// O QUE ESTE PAINEL FAZ
//   • Jogadores online: banir qualquer um (menos o próprio dono).
//   • Banidos: lista com Desbanir.
//   • Arrumar o mundo: mostra o plano e executa (limpa mobs perto,
//     restaura as casas da vila, recarrega os chunks).
//   • Mover casa/cama CLICANDO: o dono aperta o botão, toca na casa ou
//     na cama dentro do mundo e empurra com as setinhas, 1 bloco por
//     toque — sem digitar coordenada nenhuma (o jeito antigo de digitar
//     X/Z foi removido a pedido do Gilberto).
//   • Spawns marcados nas camas: quem clicou numa cama e marcou o spawn
//     nela; o dono pode tirar a marca de qualquer um.
//   • Pedidos da loja: pedidos pendentes com Liberar / Recusar. A loja em
//     si só abre pelo botão LOJA da tela inicial (lobby).
//
// AVISO: bans e pedidos ficam no localStorage DESTE aparelho — num
// servidor online, o banimento de verdade precisa ir para o servidor.
// ============================================================================

import { useEffect, useState } from 'react';
import {
  Ban,
  BedDouble,
  Check,
  Crown,
  Hammer,
  Home,
  MousePointerClick,
  Package,
  Puzzle,
  ShoppingBag,
  Undo2,
  Users,
  Wrench,
  X,
  XCircle,
} from 'lucide-react';
import {
  ADDON_SHOP_SLOTS,
  criarAddon,
  excluirAddon,
  liberarAddon,
  listarAddonsAtivos,
  loadAddons,
  recusarAddon,
  setAddonAtivo,
  ADDON_OCEANO_ID,
  liberarAddonParaJogador,
  revogarAddonDoJogador,
  listarLiberacoesAddons,
  type AddonInfo,
} from '../engine/addons.ts';
import {
  banirJogador,
  desbanirJogador,
  isDono,
  listarBanidos,
  listarSpawnsNasCamas,
  normalizarNome,
  reparosDoMundo,
  type JogadorBanido,
  type SpawnNaCama,
} from '../engine/dono.ts';
import type { EventoAtivo } from '../engine/eventos.ts';
import type { ConfigLiveTiktok, EventoTiktok } from '../engine/liveTiktok.ts';
import {
  buscarItemLoja,
  liberarPedido,
  listarPedidosPendentes,
  recusarPedido,
  type PedidoLoja,
} from '../engine/loja.ts';

interface PainelDonoProps {
  /** true = painel aberto na tela; false = escondido. */
  aberta: boolean;
  onFechar: () => void;
  /** Nome do jogador que está vendo o painel (App.tsx: `playerName`). */
  jogadorNome: string;
  /** Nomes dos jogadores online (App.tsx: hud.players.map(p => p.name)). */
  jogadoresOnline: string[];
  /** Executa o "Arrumar o mundo" e devolve o resumo para mostrar. */
  onArrumarMundo: () => string;
  /** Liga o modo "mover clicando" (o App fecha o painel e o dono toca na casa/cama). */
  onIniciarModoMover: (tipo: 'casa' | 'cama') => void;
  /** O dono tira a marca do spawn na cama de um jogador; devolve a mensagem. */
  onLimparSpawnDe: (jogador: string) => string;
  /** Modo espectador ligado? (voa invisível vendo os jogadores) */
  espectador: boolean;
  onAlternarEspectador: () => void;
  /** Evento ativo valendo moedas de ouro (null = nenhum). */
  evento: EventoAtivo | null;
  onCriarEvento: (nome: string, premio: number) => string;
  onEncerrarEvento: (vencedor: string) => string;
  onCancelarEvento: () => string;
  /** Reseta a senha de um jogador (exige a chave do dono). */
  onResetarSenha: (nick: string, chaveDono: string) => Promise<string>;
  /** Live interativa do TikTok — só o dono vê e usa. */
  configTiktok: ConfigLiveTiktok;
  statusTiktok: string;
  onMudarConfigTiktok: (cfg: ConfigLiveTiktok) => void;
  onTestarTiktok: (ev: EventoTiktok) => void;
}

export function PainelDono({
  aberta,
  onFechar,
  jogadorNome,
  jogadoresOnline,
  onArrumarMundo,
  onIniciarModoMover,
  onLimparSpawnDe,
  espectador,
  onAlternarEspectador,
  evento,
  onCriarEvento,
  onEncerrarEvento,
  onCancelarEvento,
  onResetarSenha,
  configTiktok,
  statusTiktok,
  onMudarConfigTiktok,
  onTestarTiktok,
}: PainelDonoProps) {
  const [banidos, setBanidos] = useState<JogadorBanido[]>([]);
  const [pendentes, setPendentes] = useState<PedidoLoja[]>([]);
  const [spawnsCama, setSpawnsCama] = useState<SpawnNaCama[]>([]);
  const [addons, setAddons] = useState<AddonInfo[]>([]);
  const [addonNome, setAddonNome] = useState('');
  const [addonDesc, setAddonDesc] = useState('');
  const [nickAddon, setNickAddon] = useState('');
  const [liberacoes, setLiberacoes] = useState<{ nick: string; addons: string[] }[]>([]);
  const [motivo, setMotivo] = useState('');
  const [mensagem, setMensagem] = useState<string | null>(null);
  const [eventoNome, setEventoNome] = useState('');
  const [eventoPremio, setEventoPremio] = useState('100');
  const [resetNick, setResetNick] = useState('');
  const [resetChave, setResetChave] = useState('');
  const [resetBusy, setResetBusy] = useState(false);

  const atualizar = () => {
    setBanidos(listarBanidos());
    setPendentes(listarPedidosPendentes());
    setSpawnsCama(listarSpawnsNasCamas());
    setAddons(loadAddons());
    setLiberacoes(listarLiberacoesAddons());
  };

  useEffect(() => {
    if (aberta) {
      setMensagem(null);
      atualizar();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aberta]);

  if (!aberta) return null;

  const outrosOnline = jogadoresOnline.filter(
    (n) => n && normalizarNome(n) !== normalizarNome(jogadorNome),
  );

  const handleBanir = (nome: string) => {
    const res = banirJogador(nome, motivo || 'Sem motivo informado', jogadorNome);
    setMensagem(
      res
        ? `"${res.nome}" foi banido.`
        : 'Não foi possível banir (o dono não pode ser banido).',
    );
    setMotivo('');
    atualizar();
  };

  const handleDesbanir = (nome: string) => {
    setMensagem(
      desbanirJogador(nome) ? `"${nome}" foi desbanido.` : 'Esse jogador não estava banido.',
    );
    atualizar();
  };

  const handleArrumar = () => {
    setMensagem(onArrumarMundo());
    atualizar();
  };

  const handleLimparSpawn = (jogador: string) => {
    setMensagem(onLimparSpawnDe(jogador));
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

  // --- Addons (aba só do dono): criar, liberar, recusar e ligar no mundo ---
  const handleCriarAddon = () => {
    const addon = criarAddon(addonNome, addonDesc, jogadorNome);
    if (!addon) {
      setMensagem('Digite o nome do addon.');
      return;
    }
    setMensagem(`Addon "${addon.nome}" criado e esperando liberação.`);
    setAddonNome('');
    setAddonDesc('');
    atualizar();
  };

  const handleLiberarAddon = (addon: AddonInfo) => {
    setMensagem(
      liberarAddon(addon.id) ? `Addon "${addon.nome}" liberado.` : 'Não foi possível liberar.',
    );
    atualizar();
  };

  const handleRecusarAddon = (addon: AddonInfo) => {
    setMensagem(
      recusarAddon(addon.id) ? `Addon "${addon.nome}" recusado.` : 'Não foi possível recusar.',
    );
    atualizar();
  };

  const handleAtivarAddon = (addon: AddonInfo) => {
    const ok = setAddonAtivo(addon.id, !addon.ativo);
    setMensagem(
      ok
        ? `Addon "${addon.nome}" ${addon.ativo ? 'desligado' : 'ligado'} no mundo.`
        : 'Só addon liberado pode ficar ativo no mundo.',
    );
    atualizar();
  };

  const handleLiberarOceano = () => {
    const ok = liberarAddonParaJogador(nickAddon, ADDON_OCEANO_ID);
    setMensagem(ok
      ? `🌊 Sobrevivência no Oceano liberado pra ${nickAddon.trim()}! Ele liga o addon no mundo dele (🧩).`
      : 'Digite o nick do jogador que pagou no site.');
    if (ok) setNickAddon('');
    atualizar();
  };

  const handleExcluirAddon = (addon: AddonInfo) => {
    setMensagem(
      excluirAddon(addon.id) ? `Addon "${addon.nome}" excluído.` : 'Não foi possível excluir.',
    );
    atualizar();
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/80 p-2 sm:p-4">
      <div className="flex max-h-[94dvh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-amber-400/40 bg-slate-900 text-slate-100 shadow-2xl">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-3 py-2.5 sm:px-5 sm:py-3">
          <div className="flex items-center gap-2">
            <Crown className="h-5 w-5 text-amber-400" />
            <h2 className="font-display text-base font-bold tracking-tight text-white sm:text-lg">
              Painel do Dono
            </h2>
            <span className="rounded-md bg-amber-500/20 px-2 py-0.5 text-[11px] font-bold text-amber-300">
              Só o dono vê isto
            </span>
          </div>
          <button
            onClick={onFechar}
            aria-label="Fechar painel do dono"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-3 sm:p-5">
          <p className="text-xs text-slate-400">
            Logado como <span className="font-bold text-white">{jogadorNome}</span>
            {' — '}
            {isDono(jogadorNome, jogadoresOnline)
              ? 'você é o dono deste mundo.'
              : 'este painel só aparece para o dono.'}
          </p>

          {mensagem && (
            <div className="rounded-lg bg-emerald-600/25 px-3 py-2 text-sm font-semibold text-emerald-300">
              {mensagem}
            </div>
          )}


          {/* Live interativa do TikTok — SÓ o dono (19/12) */}
          <div>
            <h3 className="mb-2 text-sm font-bold text-white">🎵 Live TikTok interativa — só pra ti, dono</h3>
            <p className="mb-2 text-xs text-slate-300">
              Conecta na tua live do TikTok (<b>@iibertox</b>, só pelo nick, sem senha)
              e o que a galera mandar nasce no jogo: presente = esqueletos,
              curtidas = zumbis, comentário = mob com o nome (escreveu
              esqueleto/aranha/múmia/faraó, nasce esse), compartilhar = aranhas.
              Jogador comum não vê isto. O TikTok não tem API oficial: quem lê
              a live é o servidor da pasta <b>servidor-tiktok</b> no Render
              (passo a passo no LEIA-ME dela) — sem ele no ar, só o TESTAR funciona.
              Risco de ban baixo, não zero.
            </p>
            <div className="space-y-2 rounded-lg border border-rose-400/40 bg-rose-500/10 p-3">
              <div className="text-xs font-bold text-rose-200">
                Estado: {statusTiktok}
              </div>
              <input
                type="text"
                value={configTiktok.servidor}
                onChange={(e) => onMudarConfigTiktok({ ...configTiktok, servidor: e.target.value.trim() })}
                placeholder="Endereço do servidor (https://...onrender.com)"
                className="w-full rounded-lg border border-white/15 bg-slate-900 px-3 py-2 text-sm text-white outline-none focus:border-rose-400"
              />
              <button
                onClick={() => onMudarConfigTiktok({ ...configTiktok, ligado: !configTiktok.ligado })}
                className={`w-full rounded-lg border px-4 py-2 text-sm font-extrabold text-white ${configTiktok.ligado ? 'border-rose-300 bg-rose-600' : 'border-emerald-300 bg-emerald-600'}`}
              >
                {configTiktok.ligado ? '🎵 DESLIGAR live TikTok' : '🎵 LIGAR live TikTok (@iibertox)'}
              </button>
              {([
                ['🎁 Presente → esqueletos', 'qtdPresente'],
                ['❤️ Curtidas → zumbis', 'qtdCurtida'],
                ['💬 Comentário → mob', 'qtdComentario'],
                ['🔁 Compartilhar → aranhas', 'qtdCompartilhar'],
              ] as const).map(([rotulo, campo]) => (
                <div key={campo} className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-slate-950/70 px-3 py-1.5">
                  <span className="text-xs font-bold text-white">{rotulo}</span>
                  <span className="flex items-center gap-2">
                    <button
                      onClick={() => onMudarConfigTiktok({ ...configTiktok, [campo]: Math.max(0, configTiktok[campo] - 1) })}
                      className="h-7 w-7 rounded-lg border border-white/20 bg-slate-800 text-base font-extrabold text-white"
                    >−</button>
                    <b className="w-6 text-center text-sm text-white">{configTiktok[campo]}</b>
                    <button
                      onClick={() => onMudarConfigTiktok({ ...configTiktok, [campo]: Math.min(10, configTiktok[campo] + 1) })}
                      className="h-7 w-7 rounded-lg border border-white/20 bg-slate-800 text-base font-extrabold text-white"
                    >+</button>
                  </span>
                </div>
              ))}
              <div className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-slate-950/70 px-3 py-1.5">
                <span className="text-xs font-bold text-white">❤️ Curtidas pra disparar</span>
                <span className="flex items-center gap-2">
                  <button
                    onClick={() => onMudarConfigTiktok({ ...configTiktok, curtidasPorDisparo: Math.max(1, configTiktok.curtidasPorDisparo - 1) })}
                    className="h-7 w-7 rounded-lg border border-white/20 bg-slate-800 text-base font-extrabold text-white"
                  >−</button>
                  <b className="w-6 text-center text-sm text-white">{configTiktok.curtidasPorDisparo}</b>
                  <button
                    onClick={() => onMudarConfigTiktok({ ...configTiktok, curtidasPorDisparo: Math.min(100, configTiktok.curtidasPorDisparo + 1) })}
                    className="h-7 w-7 rounded-lg border border-white/20 bg-slate-800 text-base font-extrabold text-white"
                  >+</button>
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button onClick={() => onTestarTiktok({ tipo: 'presente', nome: 'TestePresente', quantidade: 1, presente: 'Coxinha' })}
                  className="rounded-lg border border-rose-300 bg-rose-600 px-3 py-1.5 text-xs font-bold text-white">🧪 Testar presente</button>
                <button onClick={() => onTestarTiktok({ tipo: 'curtida', nome: 'TesteCurtida', quantidade: configTiktok.curtidasPorDisparo })}
                  className="rounded-lg border border-rose-300 bg-rose-600 px-3 py-1.5 text-xs font-bold text-white">🧪 Testar curtidas</button>
                <button onClick={() => onTestarTiktok({ tipo: 'comentario', nome: 'TesteChat', quantidade: 1, texto: 'zumbi' })}
                  className="rounded-lg border border-rose-300 bg-rose-600 px-3 py-1.5 text-xs font-bold text-white">🧪 Testar comentário</button>
                <button onClick={() => onTestarTiktok({ tipo: 'compartilhamento', nome: 'TesteShare', quantidade: 1 })}
                  className="rounded-lg border border-rose-300 bg-rose-600 px-3 py-1.5 text-xs font-bold text-white">🧪 Testar compartilhar</button>
              </div>
              <p className="text-[11px] text-slate-400">
                Fecha o painel depois de testar pra ver os mobs nascendo perto de ti.
              </p>
            </div>
          </div>

          {/* Modo espectador */}
          <div>
            <h3 className="mb-2 text-sm font-bold text-white">👁️ Modo espectador</h3>
            <p className="mb-2 text-xs text-slate-300">
              Voa invisível vendo os jogadores: mob, NPC e player não te veem
              nem te atacam, e tu atravessa bloco. Sair volta pro mesmo lugar.
              Também pelo comando /espectador.
            </p>
            <button
              onClick={onAlternarEspectador}
              className={`rounded-lg border px-4 py-2 text-sm font-bold text-white ${espectador ? 'border-rose-300 bg-rose-600' : 'border-sky-300 bg-sky-600'}`}
            >
              {espectador ? '👁️ Sair do espectador' : '👁️ Entrar no espectador'}
            </button>
          </div>

          {/* Evento valendo moedas de ouro */}
          <div>
            <h3 className="mb-2 text-sm font-bold text-white">🎉 Evento valendo moedas de ouro</h3>
            {evento ? (
              <div className="space-y-2 rounded-lg border border-amber-400/40 bg-amber-500/10 p-3">
                <div className="text-sm font-bold text-amber-200">
                  🎉 {evento.nome} — prêmio {evento.premio} moedas de ouro
                </div>
                <div className="text-xs text-slate-300">
                  Participantes ({evento.participantes.length}):{' '}
                  {evento.participantes.length ? evento.participantes.join(', ') : 'ninguém ainda — eles entram com /evento entrar'}
                </div>
                {evento.participantes.map((nome) => (
                  <div key={nome} className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-slate-950/70 px-3 py-1.5">
                    <span className="text-sm font-bold text-white">{nome}</span>
                    <button
                      onClick={() => setMensagem(onEncerrarEvento(nome))}
                      className="rounded-lg border border-emerald-300 bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white"
                    >
                      🏆 Premiar {evento.premio} ouros
                    </button>
                  </div>
                ))}
                <button
                  onClick={() => setMensagem(onCancelarEvento())}
                  className="rounded-lg border border-red-400/60 bg-red-600/80 px-3 py-1.5 text-xs font-bold text-white"
                >
                  Cancelar evento sem prêmio
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-2 rounded-lg border border-white/10 bg-slate-950/70 p-3">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={eventoNome}
                    maxLength={40}
                    onChange={(e) => setEventoNome(e.target.value)}
                    placeholder="Nome do evento (ex: Corrida)"
                    className="min-w-0 flex-1 rounded-lg border border-white/15 bg-slate-900 px-3 py-2 text-sm text-white outline-none focus:border-amber-400"
                  />
                  <input
                    type="number"
                    value={eventoPremio}
                    min={1}
                    max={100000}
                    onChange={(e) => setEventoPremio(e.target.value)}
                    placeholder="Prêmio"
                    className="w-24 rounded-lg border border-white/15 bg-slate-900 px-3 py-2 text-sm text-white outline-none focus:border-amber-400"
                  />
                </div>
                <button
                  onClick={() => { setMensagem(onCriarEvento(eventoNome, Number(eventoPremio))); setEventoNome(''); }}
                  className="rounded-lg border border-amber-300 bg-amber-500 px-3 py-2 text-sm font-extrabold text-slate-950"
                >
                  🎉 Criar evento e anunciar pra todos
                </button>
                <p className="text-[11px] text-slate-400">
                  Também pelo chat: /evento Corrida 100 · jogador entra com /evento entrar ·
                  tu encerra com /evento encerrar &lt;nick&gt;.
                </p>
              </div>
            )}
          </div>

          {/* Resetar senha de jogador */}
          <div>
            <h3 className="mb-2 text-sm font-bold text-white">🔑 Resetar senha de jogador</h3>
            <p className="mb-2 text-xs text-slate-300">
              Jogador esqueceu a senha do nick? Reseta aqui: a senha antiga
              apaga e ele cria uma nova na próxima entrada. Precisa da tua
              chave do dono.
            </p>
            <div className="flex flex-col gap-2 rounded-lg border border-white/10 bg-slate-950/70 p-3">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={resetNick}
                  maxLength={16}
                  onChange={(e) => setResetNick(e.target.value)}
                  placeholder="Nick do jogador"
                  className="min-w-0 flex-1 rounded-lg border border-white/15 bg-slate-900 px-3 py-2 text-sm text-white outline-none focus:border-amber-400"
                />
                <input
                  type="password"
                  value={resetChave}
                  onChange={(e) => setResetChave(e.target.value)}
                  placeholder="Chave do dono"
                  className="min-w-0 flex-1 rounded-lg border border-amber-400/40 bg-slate-900 px-3 py-2 text-sm text-white outline-none focus:border-amber-300"
                />
              </div>
              <button
                disabled={resetBusy || !resetNick.trim() || !resetChave.trim()}
                onClick={async () => {
                  setResetBusy(true);
                  setMensagem(await onResetarSenha(resetNick.trim(), resetChave.trim()));
                  setResetChave('');
                  setResetBusy(false);
                }}
                className="rounded-lg border border-sky-300 bg-sky-600 px-3 py-2 text-sm font-bold text-white disabled:opacity-50"
              >
                {resetBusy ? 'Resetando...' : '🔑 Resetar senha desse nick'}
              </button>
            </div>
          </div>

          {/* Jogadores online + banir */}
          <div>
            <h3 className="mb-2 flex items-center gap-2 text-sm font-bold text-white">
              <Users className="h-4 w-4 text-sky-400" /> Jogadores online
            </h3>
            {outrosOnline.length === 0 ? (
              <div className="rounded-lg border border-dashed border-white/15 bg-slate-950/50 px-3 py-2 text-xs text-slate-400">
                Só você está online agora. Quando outros jogadores entrarem, eles
                aparecem aqui para você banir.
              </div>
            ) : (
              <div className="space-y-2">
                {outrosOnline.map((nome) => (
                  <div
                    key={nome}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-slate-950/70 px-3 py-2"
                  >
                    <span className="text-sm font-bold text-white">{nome}</span>
                    <button
                      onClick={() => handleBanir(nome)}
                      className="flex items-center gap-1 rounded-lg border border-red-400/60 bg-red-600/80 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-red-600"
                    >
                      <Ban className="h-3.5 w-3.5" /> Banir
                    </button>
                  </div>
                ))}
              </div>
            )}
            <input
              type="text"
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              className="mt-2 w-full rounded-lg border border-white/15 bg-slate-950 px-3 py-1.5 text-sm text-white outline-none focus:border-amber-400"
              placeholder="Motivo do banimento (opcional)"
            />
          </div>

          {/* Banidos */}
          {banidos.length > 0 && (
            <div>
              <h3 className="mb-2 flex items-center gap-2 text-sm font-bold text-white">
                <Undo2 className="h-4 w-4 text-amber-400" /> Banidos
              </h3>
              <div className="space-y-2">
                {banidos.map((b) => (
                  <div
                    key={b.nome}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-slate-950/70 px-3 py-2"
                  >
                    <div className="text-sm">
                      <span className="font-bold text-white">{b.nome}</span>
                      <span className="text-slate-400"> — {b.motivo}</span>
                    </div>
                    <button
                      onClick={() => handleDesbanir(b.nome)}
                      className="rounded-lg border border-emerald-400 bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-emerald-500"
                    >
                      Desbanir
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Arrumar o mundo */}
          <div>
            <h3 className="mb-2 flex items-center gap-2 text-sm font-bold text-white">
              <Wrench className="h-4 w-4 text-emerald-400" /> Arrumar o mundo
            </h3>
            <ul className="mb-2 list-disc space-y-0.5 pl-5 text-xs text-slate-300">
              {reparosDoMundo().map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
            <button
              onClick={handleArrumar}
              className="flex items-center gap-1.5 rounded-lg border border-emerald-400 bg-emerald-600 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-emerald-500"
            >
              <Hammer className="h-4 w-4" /> Arrumar o mundo
            </button>
          </div>

          {/* Mover casa / cama CLICANDO — sem digitar coordenada nenhuma */}
          <div>
            <h3 className="mb-2 flex items-center gap-2 text-sm font-bold text-white">
              <Home className="h-4 w-4 text-amber-400" /> Mover casa e cama clicando
            </h3>
            <p className="mb-2 text-xs text-slate-300">
              Sem digitar número nenhum: aperta o botão, toca na casa ou na
              cama dentro do mundo e empurra ela com as setinhas, 1 bloco por
              toque — como um bloco de construção. A casa não pode ficar em
              cima de outra casa nem fora da vila, e a cama não sai do quarto.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => onIniciarModoMover('casa')}
                className="flex items-center gap-1.5 rounded-lg border border-amber-400 bg-amber-500 px-4 py-2 text-sm font-bold text-slate-950 transition-colors hover:bg-amber-400"
              >
                <MousePointerClick className="h-4 w-4" /> Mover casa clicando
              </button>
              <button
                onClick={() => onIniciarModoMover('cama')}
                className="flex items-center gap-1.5 rounded-lg border border-sky-400 bg-sky-600 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-sky-500"
              >
                <BedDouble className="h-4 w-4" /> Mover cama clicando
              </button>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              A cama continua com a cor da casa e vai junto quando a casa
              move — mas também pode ser empurrada sozinha dentro do quarto.
            </p>
          </div>

          {/* Spawns marcados nas camas */}
          <div>
            <h3 className="mb-2 flex items-center gap-2 text-sm font-bold text-white">
              <BedDouble className="h-4 w-4 text-sky-400" /> Spawns marcados nas camas
            </h3>
            <p className="mb-2 text-xs text-slate-300">
              Quem clicou numa cama marcou o spawn nela e renasce na cama
              quando morre. O dono pode tirar a marca de qualquer jogador.
            </p>
            {spawnsCama.length === 0 ? (
              <div className="rounded-lg border border-dashed border-white/15 bg-slate-950/50 px-3 py-2 text-xs text-slate-400">
                Ninguém marcou spawn numa cama ainda.
              </div>
            ) : (
              <div className="space-y-2">
                {spawnsCama.map((sp) => (
                  <div
                    key={sp.jogador}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-slate-950/70 px-3 py-2"
                  >
                    <div className="text-sm">
                      <span className="font-bold text-white">{sp.jogador}</span>
                      <span className="text-slate-400"> — cama da {sp.nomeCasa}</span>
                    </div>
                    <button
                      onClick={() => handleLimparSpawn(sp.jogador)}
                      className="rounded-lg border border-red-400/60 bg-red-600/80 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-red-600"
                    >
                      Tirar marca
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Pedidos da loja */}
          <div>
            <h3 className="mb-2 flex items-center gap-2 text-sm font-bold text-white">
              <ShoppingBag className="h-4 w-4 text-amber-400" /> Pedidos da loja para liberar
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
            {/* A loja só abre pelo botão LOJA da tela inicial (lobby) — não há mais botão de loja aqui dentro. */}
          </div>

          {/* Addons — aba só do dono: criar, liberar, recusar e ligar no mundo */}
          <div>
            <h3 className="mb-2 flex items-center gap-2 text-sm font-bold text-white">
              <Puzzle className="h-4 w-4 text-fuchsia-400" /> Addons — só o dono libera
            </h3>
            <p className="mb-2 text-xs text-slate-300">
              Sistema de addons tipo Minecraft. Você cria o addon, libera ele
              aqui e liga no mundo. A Loja reserva 3 espaços para addons
              (Addon 1, 2 e 3 — em breve): os 3 addons que você escolher
              ocupam esses espaços. Addons ativos agora:{' '}
              <span className="font-bold text-white">{listarAddonsAtivos().length}</span>
            </p>
            <div className="mb-2 flex flex-wrap gap-1.5">
              {ADDON_SHOP_SLOTS.map((slot) => (
                <span
                  key={slot}
                  className="rounded-md border border-fuchsia-400/40 bg-fuchsia-500/10 px-2 py-1 text-[11px] font-bold text-fuchsia-200"
                >
                  <Package className="mr-1 inline h-3 w-3" />
                  {slot}
                </span>
              ))}
            </div>
            <div className="mb-3 flex flex-col gap-2 rounded-lg border border-cyan-400/30 bg-cyan-500/10 p-3">
              <div className="text-xs font-bold text-cyan-200">
                🌊 Sobrevivência no Oceano — R$ 2 no site. Pagou? Libera pro nick dele:
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={nickAddon}
                  maxLength={24}
                  onChange={(e) => setNickAddon(e.target.value)}
                  placeholder="Nick do jogador"
                  className="min-w-0 flex-1 rounded-lg border border-white/15 bg-slate-900 px-3 py-2 text-sm text-white outline-none focus:border-cyan-400"
                />
                <button
                  onClick={handleLiberarOceano}
                  className="rounded-lg bg-cyan-600 px-3 py-2 text-xs font-bold text-white hover:bg-cyan-500"
                >
                  Liberar Oceano
                </button>
              </div>
              {liberacoes.length > 0 && (
                <div className="space-y-1">
                  {liberacoes.map(({ nick, addons: ids }) => (
                    <div key={nick} className="flex items-center justify-between gap-2 text-xs text-slate-200">
                      <span>✅ {nick} — {ids.join(', ')}</span>
                      <button
                        onClick={() => { revogarAddonDoJogador(nick, ADDON_OCEANO_ID); atualizar(); }}
                        className="rounded border border-white/15 px-2 py-0.5 text-[11px] font-bold text-slate-300 hover:bg-white/10"
                      >
                        Tirar
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="mb-3 flex flex-col gap-2 rounded-lg border border-white/10 bg-slate-950/70 p-3">
              <input
                type="text"
                value={addonNome}
                maxLength={40}
                onChange={(e) => setAddonNome(e.target.value)}
                placeholder="Nome do addon"
                className="rounded-lg border border-white/15 bg-slate-900 px-3 py-2 text-sm text-white outline-none focus:border-fuchsia-500"
              />
              <input
                type="text"
                value={addonDesc}
                maxLength={120}
                onChange={(e) => setAddonDesc(e.target.value)}
                placeholder="O que esse addon bota no mundo? (opcional)"
                className="rounded-lg border border-white/15 bg-slate-900 px-3 py-2 text-sm text-white outline-none focus:border-fuchsia-500"
              />
              <button
                onClick={handleCriarAddon}
                className="flex items-center justify-center gap-1.5 rounded-lg bg-fuchsia-600 px-3 py-2 text-xs font-bold text-white hover:bg-fuchsia-500"
              >
                <Puzzle className="h-3.5 w-3.5" /> Criar addon
              </button>
            </div>
            {addons.length === 0 ? (
              <div className="rounded-lg border border-dashed border-white/15 bg-slate-950/50 px-3 py-2 text-xs text-slate-400">
                Nenhum addon criado ainda. Crie um acima para liberar depois.
              </div>
            ) : (
              <div className="space-y-2">
                {addons.map((addon) => (
                  <div
                    key={addon.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-slate-950/70 px-3 py-2"
                  >
                    <div className="text-sm">
                      <span className="font-bold text-white">{addon.nome}</span>
                      {addon.descricao && (
                        <span className="text-slate-400"> — {addon.descricao}</span>
                      )}
                      <span
                        className={`ml-2 rounded px-1.5 py-0.5 text-[10px] font-bold ${
                          addon.status === 'liberado'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : addon.status === 'recusado'
                              ? 'bg-red-500/20 text-red-300'
                              : 'bg-amber-500/20 text-amber-300'
                        }`}
                      >
                        {addon.status === 'liberado'
                          ? addon.ativo
                            ? 'Liberado · Ativo no mundo'
                            : 'Liberado · Desligado'
                          : addon.status === 'recusado'
                            ? 'Recusado'
                            : 'Esperando liberação'}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {addon.status === 'pendente' && (
                        <>
                          <button
                            onClick={() => handleLiberarAddon(addon)}
                            className="flex items-center gap-1 rounded-lg border border-emerald-400 bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-500"
                          >
                            <Check className="h-3.5 w-3.5" /> Liberar
                          </button>
                          <button
                            onClick={() => handleRecusarAddon(addon)}
                            className="flex items-center gap-1 rounded-lg border border-red-400/60 bg-red-600/80 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-600"
                          >
                            <XCircle className="h-3.5 w-3.5" /> Recusar
                          </button>
                        </>
                      )}
                      {addon.status === 'liberado' && (
                        <button
                          onClick={() => handleAtivarAddon(addon)}
                          className="rounded-lg border border-fuchsia-400/60 bg-fuchsia-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-fuchsia-500"
                        >
                          {addon.ativo ? 'Desligar' : 'Ligar no mundo'}
                        </button>
                      )}
                      <button
                        onClick={() => handleExcluirAddon(addon)}
                        className="rounded-lg border border-white/15 px-3 py-1.5 text-xs font-bold text-slate-300 hover:bg-white/10"
                      >
                        Excluir
                      </button>
                    </div>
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
