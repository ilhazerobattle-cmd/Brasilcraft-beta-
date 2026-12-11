// ============================================================================
// Brasilcraft — Recarga via Pix (src/components/RecargaPix.tsx)
// ----------------------------------------------------------------------------
// COMO INTEGRAR NO App.tsx (copiar estes passos):
//
//   1. Importar no topo de src/App.tsx:
//        import { RecargaPix } from './components/RecargaPix.tsx';
//
//   2. Criar o estado (perto do `lojaAberta`):
//        const [recargaAberta, setRecargaAberta] = useState(false);
//
//   3. Abrir com um botão "Recarga Pix" no lobby, ao lado da Loja:
//        <button onClick={() => setRecargaAberta(true)}>Recarga Pix</button>
//
//   4. Renderizar (perto do <LojaEmBreve ... />):
//        <RecargaPix
//          aberta={recargaAberta}
//          onFechar={() => setRecargaAberta(false)}
//          jogadorNome={playerName}
//          isDono={euSouDono}
//          jogadoresOnline={jogadoresOnline}
//          onCreditarOuro={(qtd) => { /* somar qtd em inventory[133] */ }}
//        />
//
// O QUE ESTA TELA FAZ
//   • Pacotes de recarga em reais -> moedas de ouro (a moeda do Brasilcraft).
//   • "Criar pedido" gera um pedido PENDENTE com um código (ex: BC-4F8K2Q).
//   • Mostra a chave Pix do dono (cadastrada pelo dono aqui mesmo) para o
//     jogador pagar; sem chave cadastrada, avisa para pedir ao dono.
//   • "Minhas recargas": o jogador acompanha o pedido e clica em Resgatar
//     quando o dono confirmar — aí o App.tsx coloca as moedas no inventário.
//   • Se quem está vendo for o dono, mostra "Recargas para confirmar" com
//     Confirmar / Recusar, e o campo para cadastrar a chave Pix dele.
//
// AVISO: não há pagamento real automático aqui — o dono confirma o Pix que
// recebeu na conta dele. Nenhuma chave Pix real foi inventada.
// ESTILO: igual ao LojaEmBreve.tsx (fundo escuro, painel slate-900, botões
// verde-esmeralda, texto branco) para combinar com o resto do jogo.
// ============================================================================

import { useEffect, useState } from 'react';
import { Check, Coins, Copy, QrCode, X, XCircle } from 'lucide-react';
import {
  PACOTES_RECARGA,
  confirmarRecarga,
  criarRecarga,
  lerChavePixDono,
  listarRecargasDoJogador,
  listarRecargasPendentes,
  recusarRecarga,
  resgatarRecarga,
  salvarChavePixDono,
  type RecargaPix as RecargaPixPedido,
} from '../engine/recarga.ts';

interface RecargaPixProps {
  /** true = tela aberta; false = escondida. */
  aberta: boolean;
  onFechar: () => void;
  /** Nome do jogador que está vendo a tela (App.tsx: `playerName`). */
  jogadorNome: string;
  /** true quando quem está vendo é o dono (App.tsx: isDono(...)). */
  isDono: boolean;
  /** Nomes dos jogadores online (opcional — usado para confirmar recargas). */
  jogadoresOnline?: string[];
  /** Chamado quando o jogador resgata moedas confirmadas: o App.tsx soma
   *  `quantidade` em inventory[133] (Moeda de Ouro). */
  onCreditarOuro?: (quantidade: number) => void;
}

export function RecargaPix({
  aberta,
  onFechar,
  jogadorNome,
  isDono,
  jogadoresOnline = [],
  onCreditarOuro,
}: RecargaPixProps) {
  const [minhasRecargas, setMinhasRecargas] = useState<RecargaPixPedido[]>([]);
  const [pendentes, setPendentes] = useState<RecargaPixPedido[]>([]);
  const [chavePix, setChavePix] = useState('');
  const [chaveDraft, setChaveDraft] = useState('');
  const [mensagem, setMensagem] = useState<string | null>(null);
  const [copiado, setCopiado] = useState('');
  const [chaveSalva, setChaveSalva] = useState(false);

  const atualizar = () => {
    setMinhasRecargas(listarRecargasDoJogador(jogadorNome));
    setPendentes(listarRecargasPendentes());
    setChavePix(lerChavePixDono());
    setChaveDraft(lerChavePixDono());
  };

  useEffect(() => {
    if (aberta) {
      setMensagem(null);
      setCopiado('');
      setChaveSalva(false);
      atualizar();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aberta, jogadorNome]);

  if (!aberta) return null;

  const copiar = async (texto: string, oQue: string) => {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(oQue);
      window.setTimeout(() => setCopiado((c) => (c === oQue ? '' : c)), 2000);
    } catch {
      setMensagem('Não consegui copiar. Copia o texto à mão.');
    }
  };

  const handleCriar = (pacoteId: string) => {
    const recarga = criarRecarga(jogadorNome, pacoteId);
    if (!recarga) {
      setMensagem('Não foi possível criar a recarga. Tente de novo.');
      return;
    }
    setMensagem(
      `Pedido criado! Código ${recarga.codigo} — paga R$ ${recarga.reais.toFixed(2)} no Pix e manda o código + o comprovante para o dono.`,
    );
    atualizar();
  };

  const handleConfirmar = (recarga: RecargaPixPedido) => {
    const r = confirmarRecarga(recarga.id, jogadorNome, jogadoresOnline);
    if (!r.ok) {
      setMensagem(r.erro ?? 'Não foi possível confirmar.');
      return;
    }
    setMensagem(`Recarga de "${recarga.jogador}" confirmada! Ele já pode resgatar ${recarga.ouro} moedas de ouro.`);
    atualizar();
  };

  const handleRecusar = (recarga: RecargaPixPedido) => {
    const r = recusarRecarga(recarga.id, jogadorNome, jogadoresOnline);
    if (!r.ok) {
      setMensagem(r.erro ?? 'Não foi possível recusar.');
      return;
    }
    setMensagem(`Recarga de "${recarga.jogador}" recusada.`);
    atualizar();
  };

  const handleResgatar = (recarga: RecargaPixPedido) => {
    const ouro = resgatarRecarga(jogadorNome, recarga.id);
    if (ouro <= 0) {
      setMensagem('Não foi possível resgatar. Tente de novo.');
      return;
    }
    onCreditarOuro?.(ouro);
    setMensagem(`+${ouro} moedas de ouro no inventário!`);
    atualizar();
  };

  const handleSalvarChave = () => {
    const chave = chaveDraft.trim();
    if (!chave) {
      setChaveSalva(false);
      setMensagem('Digita a tua chave Pix primeiro (e-mail, CPF, telefone ou chave aleatória) e toca em Salvar.');
      return;
    }
    salvarChavePixDono(chave);
    setChavePix(chave);
    setChaveDraft(chave);
    setChaveSalva(true);
    setMensagem('✅ Chave Pix salva! Ela já aparece aqui embaixo, em "Pagar no Pix", para os jogadores pagarem.');
  };

  const statusTexto = (status: RecargaPixPedido['status']) =>
    status === 'pendente'
      ? 'Aguardando confirmação do dono'
      : status === 'confirmada'
        ? 'Confirmada — pode resgatar'
        : 'Recusada pelo dono';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3">
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-lg border-2 border-black bg-slate-900 p-4 text-white shadow-2xl">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-black uppercase">
            <QrCode className="h-5 w-5 text-emerald-400" /> Recarga via Pix
          </h2>
          <button
            onClick={onFechar}
            className="rounded border border-slate-600 bg-slate-800 p-1.5 hover:bg-slate-700"
            aria-label="Fechar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mb-3 text-sm text-slate-300">
          Recarrega <span className="font-bold text-amber-300">moedas de ouro</span> pagando no
          Pix. Escolhe um pacote, paga com a chave Pix do dono e manda o código + o comprovante
          para ele confirmar.
        </p>

        {mensagem && (
          <p className="mb-3 rounded border border-emerald-700 bg-emerald-900/40 px-3 py-2 text-sm">
            {mensagem}
          </p>
        )}

        {/* Dono: botar a chave Pix — NO TOPO, bem visível, para o dono achar
            logo ao abrir a tela (antes ficava escondido no fim da tela). */}
        {isDono ? (
          <div className="mb-4 rounded-lg border-2 border-amber-400 bg-amber-900/30 p-3">
            <h3 className="mb-1 text-base font-black uppercase text-amber-300">
              👑 Dono — Minha chave Pix
            </h3>
            <p className="mb-2 text-sm text-amber-100">
              Bota aqui a tua chave Pix e toca em <span className="font-black">Salvar chave Pix</span>.
              É essa chave que os jogadores veem para te pagar.
            </p>
            <div className="flex gap-2">
              <input
                value={chaveDraft}
                onChange={(e) => {
                  setChaveDraft(e.target.value);
                  setChaveSalva(false);
                }}
                placeholder="Ex: email, CPF, telefone ou chave aleatória"
                className="min-w-0 flex-1 rounded border border-amber-500/60 bg-slate-800 px-2 py-2 text-sm text-white placeholder:text-slate-500"
              />
              <button
                onClick={handleSalvarChave}
                className="shrink-0 rounded bg-amber-500 px-3 py-2 text-sm font-black text-black hover:bg-amber-400"
              >
                Salvar chave Pix
              </button>
            </div>
            {chaveSalva && chavePix ? (
              <p className="mt-2 rounded border border-emerald-600 bg-emerald-900/50 px-2 py-1.5 text-sm font-bold text-emerald-200">
                ✅ Chave Pix salva: <span className="break-all font-mono">{chavePix}</span>
              </p>
            ) : chavePix ? (
              <p className="mt-2 text-xs text-amber-200">
                Chave Pix já cadastrada: <span className="break-all font-mono font-bold">{chavePix}</span>
                {' '}— para trocar, digita a nova e toca em Salvar chave Pix.
              </p>
            ) : (
              <p className="mt-2 text-xs font-bold text-amber-200">
                ⚠️ Ainda não tem chave Pix cadastrada — bota a tua aqui em cima.
              </p>
            )}
          </div>
        ) : (
          <p className="mb-4 rounded border border-slate-700 bg-slate-800/70 px-3 py-2 text-xs text-slate-300">
            👑 Se você é o dono e quer botar a chave Pix: entra com o nick{' '}
            <span className="font-black text-amber-300">IIBERTOX</span> e abre esta tela de novo —
            o campo <span className="font-bold">“👑 Dono — Minha chave Pix”</span> aparece aqui no topo.
          </p>
        )}

        {/* Pacotes */}
        <h3 className="mb-2 text-sm font-black uppercase text-emerald-300">Pacotes</h3>
        <div className="mb-4 grid grid-cols-2 gap-2">
          {PACOTES_RECARGA.map((pacote) => (
            <div key={pacote.id} className="rounded border border-slate-700 bg-slate-800 p-3">
              <p className="text-base font-black text-amber-300">
                <Coins className="mr-1 inline h-4 w-4" />
                {pacote.ouro} moedas de ouro
              </p>
              <p className="text-sm text-slate-300">
                R$ {pacote.reais.toFixed(2)}
                {pacote.bonus ? ` · ${pacote.bonus}` : ''}
              </p>
              <button
                onClick={() => handleCriar(pacote.id)}
                className="mt-2 w-full rounded bg-emerald-600 px-2 py-1.5 text-sm font-bold hover:bg-emerald-500"
              >
                Criar pedido
              </button>
            </div>
          ))}
        </div>

        {/* Chave Pix do dono */}
        <h3 className="mb-2 text-sm font-black uppercase text-emerald-300">Pagar no Pix</h3>
        {chavePix ? (
          <div className="mb-4 rounded border border-slate-700 bg-slate-800 p-3">
            <p className="text-sm text-slate-300">Chave Pix do dono:</p>
            <p className="break-all font-mono text-sm font-bold text-white">{chavePix}</p>
            <button
              onClick={() => copiar(chavePix, 'chave')}
              className="mt-2 flex items-center gap-1 rounded bg-slate-700 px-2 py-1 text-xs font-bold hover:bg-slate-600"
            >
              <Copy className="h-3.5 w-3.5" /> {copiado === 'chave' ? 'Copiado!' : 'Copiar chave Pix'}
            </button>
          </div>
        ) : (
          <p className="mb-4 rounded border border-amber-700 bg-amber-900/30 px-3 py-2 text-sm text-amber-200">
            O dono ainda não cadastrou a chave Pix. Pede para ele entrar como IIBERTOX e cadastrar no topo desta tela, em “👑 Dono — Minha chave Pix”.
          </p>
        )}

        {/* Minhas recargas */}
        <h3 className="mb-2 text-sm font-black uppercase text-emerald-300">Minhas recargas</h3>
        {minhasRecargas.length === 0 ? (
          <p className="mb-4 text-sm text-slate-400">Você ainda não fez nenhuma recarga.</p>
        ) : (
          <ul className="mb-4 space-y-2">
            {minhasRecargas.map((r) => (
              <li key={r.id} className="rounded border border-slate-700 bg-slate-800 p-3 text-sm">
                <p className="font-bold">
                  R$ {r.reais.toFixed(2)} → {r.ouro} moedas de ouro
                </p>
                <p className="text-slate-300">
                  Código: <span className="font-mono font-bold text-white">{r.codigo}</span>
                  {' · '}
                  {statusTexto(r.status)}
                </p>
                <div className="mt-2 flex gap-2">
                  <button
                    onClick={() => copiar(r.codigo, r.id)}
                    className="flex items-center gap-1 rounded bg-slate-700 px-2 py-1 text-xs font-bold hover:bg-slate-600"
                  >
                    <Copy className="h-3.5 w-3.5" /> {copiado === r.id ? 'Copiado!' : 'Copiar código'}
                  </button>
                  {r.status === 'confirmada' && !r.resgatadoEm && (
                    <button
                      onClick={() => handleResgatar(r)}
                      className="flex items-center gap-1 rounded bg-emerald-600 px-2 py-1 text-xs font-bold hover:bg-emerald-500"
                    >
                      <Check className="h-3.5 w-3.5" /> Resgatar {r.ouro} moedas de ouro
                    </button>
                  )}
                  {r.resgatadoEm && (
                    <span className="rounded bg-emerald-900/60 px-2 py-1 text-xs font-bold text-emerald-300">
                      Resgatado!
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}

        {/* Dono: recargas para confirmar */}
        {isDono && (
          <>
            <h3 className="mb-2 text-sm font-black uppercase text-amber-300">
              Recargas para confirmar (só o dono)
            </h3>
            {pendentes.length === 0 ? (
              <p className="mb-4 text-sm text-slate-400">Nenhuma recarga esperando confirmação.</p>
            ) : (
              <ul className="mb-4 space-y-2">
                {pendentes.map((r) => (
                  <li key={r.id} className="rounded border border-slate-700 bg-slate-800 p-3 text-sm">
                    <p className="font-bold">
                      {r.jogador} — R$ {r.reais.toFixed(2)} → {r.ouro} moedas de ouro
                    </p>
                    <p className="text-slate-300">
                      Código: <span className="font-mono font-bold text-white">{r.codigo}</span>
                    </p>
                    <div className="mt-2 flex gap-2">
                      <button
                        onClick={() => handleConfirmar(r)}
                        className="flex items-center gap-1 rounded bg-emerald-600 px-2 py-1 text-xs font-bold hover:bg-emerald-500"
                      >
                        <Check className="h-3.5 w-3.5" /> Confirmar
                      </button>
                      <button
                        onClick={() => handleRecusar(r)}
                        className="flex items-center gap-1 rounded bg-red-700 px-2 py-1 text-xs font-bold hover:bg-red-600"
                      >
                        <XCircle className="h-3.5 w-3.5" /> Recusar
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </div>
  );
}
