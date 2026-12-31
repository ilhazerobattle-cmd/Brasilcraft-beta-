import { Settings2 } from 'lucide-react';
import type { ConfigMundo as ConfigMundoTipo } from '../shared/types.ts';

/** Configuração do mundo igual Minecraft (vc336): engrenagem igual Minecraft,
 * layout original — coordenadas, dias, comandos, manter inventário,
 * dificuldade, ciclo, clima e baú bônus — vale neste mundo. */
export function ConfigMundo({
  config,
  onChange,
}: {
  config: ConfigMundoTipo;
  onChange: (config: ConfigMundoTipo) => void;
}) {
  const opcoes: { id: ConfigMundoTipo['dificuldade']; nome: string }[] = [
    { id: 'pacifico', nome: '🕊️ Pacífico' },
    { id: 'facil', nome: '🙂 Fácil' },
    { id: 'normal', nome: '⚔️ Normal' },
    { id: 'dificil', nome: '💀 Difícil' },
  ];
  const interruptores: { chave: 'coordenadas' | 'dias' | 'comandos' | 'manterInventario' | 'cicloDia' | 'clima' | 'bauBonus'; nome: string; desc: string }[] = [
    { chave: 'coordenadas', nome: '📍 Mostrar coordenadas', desc: 'X, Y e Z aparecem na tela neste mundo.' },
    { chave: 'dias', nome: '📅 Mostrar dias', desc: 'Contador Dia 1, Dia 2... aparece na tela.' },
    { chave: 'comandos', nome: '⌨️ Ativar comandos', desc: 'Comandos com / funcionam neste mundo.' },
    { chave: 'manterInventario', nome: '🎒 Manter inventário', desc: 'Ao morrer, não perde os itens.' },
    { chave: 'cicloDia', nome: '☀️ Ciclo de dia', desc: 'Dia e noite passam. Desligado fica sempre de manhã.' },
    { chave: 'clima', nome: '🌦️ Clima', desc: 'Chuva e tempo mudando. Desligado fica sempre limpo.' },
    { chave: 'bauBonus', nome: '🎁 Baú bônus', desc: 'Começa com tochas, pão e maçã na primeira entrada.' },
  ];
  return (
    <div className="mt-2.5" data-engrenagem-mundo="1">
      <div className="mb-1 flex items-center gap-1.5 text-[11px] font-bold text-amber-300">
        <Settings2 className="h-3.5 w-3.5" /> Configuração do mundo
      </div>
      <div className="mb-1 text-[10px] font-bold text-slate-300">Dificuldade</div>
      <div className="grid grid-cols-4 gap-1.5">
        {opcoes.map((o) => (
          <button
            key={o.id}
            type="button"
            onClick={() => onChange({ ...config, dificuldade: o.id })}
            className={`rounded-lg border px-1 py-1.5 text-[11px] font-bold transition-colors ${
              config.dificuldade === o.id
                ? 'border-amber-400 bg-amber-500/25 text-white'
                : 'border-white/15 bg-slate-900 text-slate-200'
            }`}
          >
            {o.nome}
          </button>
        ))}
      </div>
      <div className="mt-1.5 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
        {interruptores.map((i) => (
          <button
            key={i.chave}
            type="button"
            onClick={() => onChange({ ...config, [i.chave]: !(config[i.chave] ?? true) })}
            className={`rounded-lg border px-2.5 py-2 text-left transition-colors ${
              (config[i.chave] ?? true)
                ? 'border-emerald-400 bg-emerald-500/20 text-white'
                : 'border-white/15 bg-slate-900 text-slate-300'
            }`}
          >
            <span className="flex items-center justify-between text-xs font-bold">
              <span>{i.nome}</span>
              <span data-config-mundo={i.chave}>{(config[i.chave] ?? true) ? '✅ Ligado' : 'Desligado'}</span>
            </span>
            <span className="mt-0.5 block text-[10px] leading-snug opacity-80">{i.desc}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
