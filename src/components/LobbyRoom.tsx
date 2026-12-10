import { useEffect, useRef, useState } from 'react';
import { Copy, Crown, LogOut, Play, Users } from 'lucide-react';
import { LobbyClient, type LobbyGame } from '../engine/lobbyClient.ts';
import { getDeviceToken } from '../engine/nick.ts';

interface LobbyRoomProps {
  url: string;
  playerName: string;
  avatar: string;
  /** Chamado quando o host inicia a sala: todos entram no mundo online. */
  onStart: (game: LobbyGame) => void;
}

export function LobbyRoom({ url, playerName, avatar, onStart }: LobbyRoomProps) {
  const [connected, setConnected] = useState(false);
  const [game, setGame] = useState<LobbyGame | null>(null);
  const [you, setYou] = useState<string | undefined>(undefined);
  const [codeDraft, setCodeDraft] = useState('');
  const [error, setError] = useState('');
  const clientRef = useRef<LobbyClient | null>(null);
  const startedRef = useRef(false);

  useEffect(() => {
    const client = new LobbyClient(url, {
      onUpdate: ({ game: g, you: y }) => {
        setGame(g.ended ? null : g);
        setYou(y);
        setError('');
        if (!g.started) startedRef.current = false;
        if (g.started && !startedRef.current) {
          startedRef.current = true;
          onStart(g);
        }
      },
      onError: (message) => setError(message),
      onStatus: setConnected,
    });
    clientRef.current = client;
    client.connect();
    return () => {
      client.close();
      clientRef.current = null;
    };
    // A conexão é única por montagem do painel; onStart muda pouco e não deve reconectar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url]);

  const isHost = Boolean(game && you && game.hostId === you);

  const copyCode = async () => {
    if (!game) return;
    try {
      await navigator.clipboard.writeText(game.gameCode);
    } catch {
      // Sem permissão de área de transferência: o código continua visível na tela.
    }
  };

  if (!game) {
    return (
      <div className="rounded-xl border border-sky-400/35 bg-sky-950/30 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display text-sm font-bold text-white">Sala com amigos</h3>
          <span className={`text-[11px] font-semibold ${connected ? 'text-emerald-300' : 'text-amber-300'}`}>
            {connected ? 'Conectado' : 'Conectando...'}
          </span>
        </div>
        <p className="mt-1 text-xs text-slate-400">
          Crie uma sala e mande o código para os amigos, ou entre numa sala com o código deles.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            disabled={!connected}
            onClick={() => {
              setError('');
              clientRef.current?.send({ type: 'create', name: playerName, avatar, token: getDeviceToken() });
            }}
            className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-500 disabled:opacity-50"
          >
            <Users className="h-3.5 w-3.5" />
            <span>Criar sala</span>
          </button>
          <form
            className="flex items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              const code = codeDraft.trim().toUpperCase();
              if (!code) return;
              setError('');
              clientRef.current?.send({ type: 'join', gameCode: code, name: playerName, avatar, token: getDeviceToken() });
            }}
          >
            <input
              value={codeDraft}
              maxLength={5}
              onChange={(e) => setCodeDraft(e.target.value.toUpperCase())}
              placeholder="Código"
              className="w-28 rounded-lg border border-white/15 bg-slate-900 px-2.5 py-2 font-mono-hud text-sm tracking-widest text-white outline-none focus:border-sky-400"
            />
            <button
              type="submit"
              disabled={!connected}
              className="rounded-lg border border-sky-400/50 bg-sky-600/25 px-3 py-2 text-xs font-bold text-sky-100 hover:bg-sky-600/40 disabled:opacity-50"
            >
              Entrar
            </button>
          </form>
        </div>
        {error && <p className="mt-2 text-xs text-amber-300">{error}</p>}
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-emerald-400/35 bg-emerald-950/25 p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-[11px] text-slate-400">Código da sala</div>
          <button
            onClick={copyCode}
            className="flex items-center gap-2 font-mono-hud text-2xl font-bold tracking-[0.3em] text-white"
            title="Copiar código"
          >
            {game.gameCode}
            <Copy className="h-4 w-4 text-slate-400" />
          </button>
        </div>
        <button
          onClick={() => {
            clientRef.current?.send({ type: 'leave' });
            setGame(null);
          }}
          className="flex items-center gap-1.5 rounded-lg border border-white/15 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:bg-rose-500/20 hover:text-rose-200"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Sair da sala</span>
        </button>
      </div>

      <div className="mt-3 space-y-1.5">
        {game.players.map((p) => (
          <div
            key={p.playerId}
            className="flex items-center justify-between rounded-lg border border-white/10 bg-slate-950/70 px-3 py-1.5"
          >
            <span className="flex items-center gap-1.5 text-sm font-semibold text-white">
              {p.name}
              {p.owner && (
                <span className="rounded bg-amber-400/20 px-1.5 py-0.5 text-[10px] font-extrabold tracking-wide text-amber-300">DONO</span>
              )}
              {p.playerId === you && <span className="ml-1.5 text-[11px] text-slate-400">(você)</span>}
            </span>
            {p.playerId === game.hostId && (
              <span className="flex items-center gap-1 text-[11px] font-semibold text-amber-300">
                <Crown className="h-3 w-3" /> criador
              </span>
            )}
          </div>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] text-slate-400">
          {game.players.length}/8 jogadores · {isHost ? 'Você inicia a partida' : 'Esperando o criador iniciar'}
        </span>
        {isHost && (
          <button
            onClick={() => clientRef.current?.send({ type: 'start' })}
            className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500"
          >
            <Play className="h-3.5 w-3.5 fill-white" />
            <span>Iniciar jogo</span>
          </button>
        )}
      </div>
      {error && <p className="mt-2 text-xs text-amber-300">{error}</p>}
    </div>
  );
}
