import { useState, type FormEvent } from 'react';
import { UserPlus, UserMinus } from 'lucide-react';
import { loadFriends, MAX_FRIEND_NAME, MAX_FRIENDS, saveFriends } from '../engine/friends.ts';

interface FriendsPanelProps {
  playerName: string;
  /** Nomes dos jogadores online agora nesta partida. */
  onlineNames: string[];
}

export function FriendsPanel({ playerName, onlineNames }: FriendsPanelProps) {
  const [friends, setFriends] = useState<string[]>(loadFriends);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');

  const online = new Set(onlineNames.map((n) => n.toLowerCase()));

  const update = (next: string[]) => {
    setFriends(next);
    saveFriends(next);
  };

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    const name = draft.trim();
    if (!name) return;
    const lower = name.toLowerCase();
    if (lower === playerName.trim().toLowerCase()) {
      setError('Esse é o seu próprio nome.');
      return;
    }
    if (friends.some((f) => f.toLowerCase() === lower)) {
      setError('Esse amigo já está na lista.');
      return;
    }
    if (friends.length >= MAX_FRIENDS) {
      setError(`Limite de ${MAX_FRIENDS} amigos.`);
      return;
    }
    update([...friends, name]);
    setDraft('');
    setError('');
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-white/10 bg-slate-950/75 p-3.5">
        <h3 className="font-display text-sm font-bold text-white">Adicionar amigo</h3>
        <p className="mt-1 text-xs text-slate-400">
          Digite o nome exato do jogador. A lista fica salva neste aparelho e mostra quem está online na partida.
        </p>
        <form onSubmit={handleAdd} className="mt-2.5 flex items-center gap-2">
          <input
            type="text"
            value={draft}
            maxLength={MAX_FRIEND_NAME}
            onChange={(e) => {
              setDraft(e.target.value);
              setError('');
            }}
            placeholder="Nome do jogador"
            className="flex-1 rounded-lg border border-white/15 bg-slate-900 px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
          />
          <button
            type="submit"
            className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-500"
          >
            <UserPlus className="h-3.5 w-3.5" />
            <span>Adicionar</span>
          </button>
        </form>
        {error && <p className="mt-2 text-xs text-amber-300">{error}</p>}
      </div>

      <div>
        <h3 className="mb-2 font-display text-sm font-bold text-white sm:text-base">
          Meus amigos ({friends.length})
        </h3>
        {friends.length === 0 ? (
          <p className="rounded-lg border border-dashed border-white/10 p-4 text-center text-xs text-slate-500">
            Nenhum amigo ainda.
          </p>
        ) : (
          <div className="space-y-2">
            {friends.map((f) => {
              const isOnline = online.has(f.toLowerCase());
              return (
                <div
                  key={f}
                  className="flex items-center justify-between rounded-lg border border-white/10 bg-slate-950/70 px-3 py-2"
                >
                  <div className="flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${isOnline ? 'bg-emerald-400' : 'bg-slate-600'}`} />
                    <span className="text-sm font-semibold text-white">{f}</span>
                    <span className={`text-[11px] ${isOnline ? 'text-emerald-300' : 'text-slate-500'}`}>
                      {isOnline ? 'Online agora' : 'Offline'}
                    </span>
                  </div>
                  <button
                    onClick={() => update(friends.filter((x) => x !== f))}
                    aria-label={`Remover ${f}`}
                    className="flex items-center gap-1 rounded border border-white/15 px-2 py-1 text-[11px] font-medium text-slate-300 hover:bg-rose-500/20 hover:text-rose-200"
                  >
                    <UserMinus className="h-3 w-3" />
                    <span>Remover</span>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
