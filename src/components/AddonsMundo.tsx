import { Lock, Puzzle, Palette, Check } from 'lucide-react';
import {
  CATALOGO_ADDONS,
  PACOTES_TEXTURA,
  addonLiberadoPara,
} from '../engine/addons.ts';

/**
 * Abas Addons/Texturas do mundo (addon-oceano · 15/12): a pessoa liga
 * no mundo os addons que tem liberados e escolhe o pacote de textura.
 * Addon não liberado aparece trancado com o preço do site.
 */
export function AddonsMundo({
  nick,
  addons,
  textura,
  onChange,
}: {
  nick: string;
  addons: string[];
  textura: string;
  onChange: (addons: string[], textura: string) => void;
}) {
  const alternar = (id: string) => {
    const novos = addons.includes(id)
      ? addons.filter((a) => a !== id)
      : [...addons, id];
    onChange(novos, textura);
  };
  return (
    <div className="mt-2.5 space-y-2.5">
      <div>
        <div className="mb-1 flex items-center gap-1.5 text-[11px] font-bold text-fuchsia-300">
          <Puzzle className="h-3.5 w-3.5" /> Mods / Addons deste mundo
        </div>
        <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3">
          {CATALOGO_ADDONS.map((addon) => {
            const liberado = !addon.emBreve && addonLiberadoPara(nick, addon.id);
            const ligado = liberado && addons.includes(addon.id);
            return (
              <button
                key={addon.id}
                type="button"
                disabled={!liberado}
                onClick={() => alternar(addon.id)}
                className={`rounded-lg border px-2.5 py-2 text-left transition-colors ${
                  ligado
                    ? 'border-fuchsia-400 bg-fuchsia-500/25 text-white'
                    : liberado
                      ? 'border-white/15 bg-slate-900 text-slate-200 hover:border-fuchsia-400/60'
                      : 'border-white/10 bg-slate-950 text-slate-500'
                }`}
              >
                <span className="flex items-center gap-1.5 text-xs font-bold">
                  <span>{addon.icone}</span>
                  <span className="flex-1">{addon.nome}</span>
                  {ligado ? (
                    <Check className="h-3.5 w-3.5 text-fuchsia-300" />
                  ) : !liberado ? (
                    <Lock className="h-3.5 w-3.5" />
                  ) : null}
                </span>
                <span className="mt-0.5 block text-[10px] leading-snug opacity-80">
                  {addon.descricao}
                </span>
                <span className="mt-1 block text-[10px] font-bold">
                  {addon.emBreve
                    ? 'Em breve'
                    : liberado
                      ? ligado
                        ? '✅ Ligado neste mundo'
                        : 'Liberado — toca pra ligar'
                      : `🔒 ${addon.preco} no site do Brasilcraft`}
                </span>
              </button>
            );
          })}
        </div>
      </div>
      <div>
        <div className="mb-1 flex items-center gap-1.5 text-[11px] font-bold text-sky-300">
          <Palette className="h-3.5 w-3.5" /> Textura deste mundo
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {PACOTES_TEXTURA.map((pacote) => (
            <button
              key={pacote.id}
              type="button"
              onClick={() => onChange(addons, pacote.id)}
              className={`rounded-lg border px-2.5 py-2 text-left transition-colors ${
                textura === pacote.id
                  ? 'border-sky-400 bg-sky-500/25 text-white'
                  : 'border-white/15 bg-slate-900 text-slate-200 hover:border-sky-400/60'
              }`}
            >
              <span className="flex items-center gap-1.5 text-xs font-bold">
                <span>{pacote.icone}</span>
                <span className="flex-1">{pacote.nome}</span>
                {textura === pacote.id && <Check className="h-3.5 w-3.5 text-sky-300" />}
              </span>
              <span className="mt-0.5 block text-[10px] leading-snug opacity-80">
                {pacote.descricao}
              </span>
            </button>
          ))}
        </div>
      </div>
      <p className="text-[10px] leading-snug text-slate-400">
        No multiplayer, os addons e a textura do mundo valem pra todo mundo que entrar.
      </p>
    </div>
  );
}
