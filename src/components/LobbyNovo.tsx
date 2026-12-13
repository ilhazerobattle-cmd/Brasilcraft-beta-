import { useEffect, useState } from 'react';
import { LogOut, Play, Plus, QrCode, Settings, Shirt, Store, User, Users } from 'lucide-react';
import { SkinPreview } from './SkinPreview.tsx';
import type { ArmorLoadout, SkinConfig } from '../shared/types.ts';

// Lobby novo igual a imagem do Gilberto: logo BRASILCRAFT grande com
// ilha flutuante e bandeira do Brasil, plaquinha "Jogue com amigos!",
// ceu azul com nuvens quadradas e sol, casinha de madeira a esquerda,
// torre de pedra com bandeira + portal roxo + cachoeira a direita,
// caminho de pedra no meio, botoes cinza grandes no centro
// (JOGAR verde, CONFIGURACAO, SAIR), moedas no topo direito com +,
// SKIN embaixo na esquerda com o PERSONAGEM EM PE EM CIMA da opcao
// skin (pedido explicito dele) e Online com pontinho verde embaixo
// na direita. Os acessos antigos continuam: nick, Loja, Recarga Pix
// e ADICIONAR em botoes menores nas laterais.

interface LobbyNovoProps {
  playerName: string;
  dono: boolean;
  moedas: number;
  skin: SkinConfig;
  armor?: ArmorLoadout;
  atualizacaoDisponivel: boolean;
  mundoPadrao: string;
  onJogar: () => void;
  onJogarAgora: () => void;
  onConfiguracao: () => void;
  onSair: () => void;
  onSkin: () => void;
  onNick: () => void;
  onLoja: () => void;
  onRecarga: () => void;
  onAdicionar: () => void;
}

const botaoGrande =
  'relative flex h-[11vh] min-h-[42px] max-h-[58px] w-full items-center justify-center gap-3 border-[3px] border-black bg-[#7a7a7a] px-4 text-[clamp(17px,4.6vh,26px)] font-black uppercase tracking-wide text-white [text-shadow:2px_2px_0_#3a3a3a] shadow-[inset_3px_3px_0_#b5b5b5,inset_-4px_-4px_0_#4a4a4a] transition-colors hover:bg-[#8f8f8f] active:translate-y-px';
const botaoPequeno =
  'flex h-9 items-center gap-1.5 border-2 border-black bg-[#2b2b2b]/85 px-2.5 text-[13px] font-black uppercase text-white [text-shadow:1px_1px_0_#000] shadow-[inset_2px_2px_0_#4a4a4a] transition-colors hover:bg-[#3d3d3d] active:translate-y-px';

/** Cena de fundo desenhada no estilo da imagem (ceu, casinha, torre,
 * portal roxo, cachoeira, caminho de pedra e ilha flutuante). */
function CenaLobby() {
  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full"
      viewBox="0 0 1280 720"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="ceuLobby" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0b6fe0" />
          <stop offset="55%" stopColor="#2f9bf0" />
          <stop offset="100%" stopColor="#9fdcff" />
        </linearGradient>
        <radialGradient id="portalLobby" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f0abfc" />
          <stop offset="45%" stopColor="#d946ef" />
          <stop offset="100%" stopColor="#7e22ce" />
        </radialGradient>
      </defs>
      <rect width="1280" height="720" fill="url(#ceuLobby)" />
      {/* Sol quadrado com brilho */}
      <circle cx="185" cy="128" r="86" fill="#fde047" opacity="0.35" />
      <circle cx="185" cy="128" r="58" fill="#fef08a" opacity="0.55" />
      <rect x="150" y="93" width="70" height="70" fill="#fff7cc" />
      {/* Nuvens quadradas */}
      {[
        [70, 60], [300, 42], [880, 52], [1080, 120], [1010, 210], [210, 205], [430, 130], [760, 150],
      ].map(([x, y], i) => (
        <g key={i} fill="#ffffff" opacity="0.95">
          <rect x={x} y={y} width="118" height="34" />
          <rect x={x + 22} y={y - 18} width="70" height="24" />
          <rect x={x + 14} y={y + 30} width="84" height="14" opacity="0.8" />
        </g>
      ))}
      {/* Morros e arvores ao fundo */}
      <rect x="0" y="470" width="1280" height="90" fill="#3f9e4d" />
      {[
        [40, 430], [330, 445], [470, 455], [790, 450], [1240, 435],
      ].map(([x, y], i) => (
        <g key={i}>
          <rect x={x + 18} y={y + 34} width="16" height="46" fill="#6b4423" />
          <rect x={x} y={y} width="52" height="44" fill="#2e8b3a" />
          <rect x={x + 8} y={y - 16} width="36" height="24" fill="#37a047" />
        </g>
      ))}
      {/* Ilha flutuante com bandeira atras do logo */}
      <g transform="translate(0 52)">
        <rect x="636" y="18" width="7" height="86" fill="#5b3a22" />
        <rect x="643" y="20" width="104" height="66" fill="#16a34a" />
        <polygon points="695,28 735,53 695,78 655,53" fill="#facc15" />
        <circle cx="695" cy="53" r="15" fill="#1d4ed8" />
        <rect x="468" y="104" width="344" height="30" fill="#37a047" />
        <rect x="468" y="104" width="344" height="10" fill="#4cc35e" />
        <polygon points="488,134 792,134 716,214 640,244 562,214" fill="#7a5230" />
        <polygon points="540,134 740,134 690,196 640,216 590,196" fill="#8a6540" />
        <rect x="500" y="82" width="52" height="28" fill="#2e8b3a" />
        <rect x="726" y="78" width="58" height="32" fill="#2e8b3a" />
      </g>
      {/* Casinha de madeira a esquerda */}
      <g>
        <rect x="96" y="430" width="270" height="150" fill="#9a6a3b" />
        {[452, 482, 512, 542].map((y) => (
          <rect key={y} x="96" y={y} width="270" height="6" fill="#7c5327" />
        ))}
        <polygon points="72,436 390,436 330,352 132,352" fill="#6b4423" />
        <polygon points="72,436 390,436 366,404 96,404" fill="#7c5327" />
        <rect x="96" y="548" width="270" height="42" fill="#8a8f98" />
        <rect x="212" y="492" width="44" height="98" fill="#5b3a22" />
        <rect x="220" y="502" width="28" height="36" fill="#fbbf24" />
        {[126, 292].map((x) => (
          <g key={x}>
            <rect x={x} y="462" width="42" height="42" fill="#f59e0b" />
            <rect x={x + 18} y="462" width="6" height="42" fill="#7c5327" />
            <rect x={x} y="480" width="42" height="6" fill="#7c5327" />
          </g>
        ))}
        <rect x="150" y="372" width="34" height="34" fill="#f59e0b" />
        <rect x="282" y="372" width="34" height="34" fill="#f59e0b" />
      </g>
      {/* Torre de pedra + portal roxo + cachoeira a direita */}
      <g>
        <rect x="1052" y="150" width="118" height="300" fill="#8a8f98" />
        {[150, 196, 242, 288, 334, 380].map((y) => (
          <rect key={y} x="1052" y={y} width="118" height="7" fill="#6f747d" />
        ))}
        {[1052, 1088, 1124].map((x) => (
          <rect key={x} x={x} y="118" width="30" height="40" fill="#7c828c" />
        ))}
        <rect x="1084" y="196" width="54" height="86" fill="#16a34a" />
        <polygon points="1111,208 1132,239 1111,270 1090,239" fill="#facc15" />
        <circle cx="1111" cy="239" r="10" fill="#1d4ed8" />
        <rect x="892" y="392" width="210" height="198" fill="#8a8f98" />
        {[392, 438, 484, 530].map((y) => (
          <rect key={y} x="892" y={y} width="210" height="7" fill="#6f747d" />
        ))}
        <path d="M936 590 L936 452 Q997 408 1058 452 L1058 590 Z" fill="url(#portalLobby)" />
        <ellipse cx="997" cy="508" rx="34" ry="52" fill="none" stroke="#f5d0fe" strokeWidth="7" opacity="0.8" />
        <ellipse cx="997" cy="508" rx="17" ry="30" fill="none" stroke="#fae8ff" strokeWidth="6" opacity="0.9" />
        <rect x="872" y="452" width="20" height="34" fill="#f59e0b" />
        <rect x="1102" y="452" width="20" height="34" fill="#f59e0b" />
        <rect x="1162" y="300" width="76" height="290" fill="#38bdf8" />
        {[1176, 1196, 1216].map((x) => (
          <rect key={x} x={x} y="300" width="9" height="290" fill="#bae6fd" opacity="0.85" />
        ))}
        <ellipse cx="1200" cy="596" rx="62" ry="16" fill="#7dd3fc" />
      </g>
      {/* Chao de grama e caminho de pedra no meio */}
      <rect x="0" y="586" width="1280" height="134" fill="#45a84e" />
      <rect x="0" y="586" width="1280" height="16" fill="#57c261" />
      <polygon points="520,720 760,720 692,586 588,586" fill="#9aa0a8" />
      {[612, 648, 688].map((y, i) => (
        <rect key={y} x={560 - i * 22} y={y} width={160 + i * 44} height="7" fill="#7c828c" />
      ))}
      <polygon points="636,720 644,720 642,586 638,586" fill="#7c828c" />
      {/* Cercas e flores */}
      {[70, 150, 230, 1010, 1090, 1170].map((x) => (
        <g key={x} fill="#8a5a2b">
          <rect x={x} y="600" width="12" height="56" />
          <rect x={x - 34} y="612" width="80" height="10" />
          <rect x={x - 34} y="634" width="80" height="10" />
        </g>
      ))}
      {[
        [120, 676, '#ef4444'], [300, 692, '#facc15'], [430, 668, '#ffffff'],
        [860, 684, '#ef4444'], [1060, 670, '#f472b6'], [1180, 696, '#ffffff'],
      ].map(([x, y, cor], i) => (
        <g key={i}>
          <rect x={Number(x)} y={Number(y)} width="12" height="12" fill={String(cor)} />
          <rect x={Number(x) + 4} y={Number(y) + 12} width="4" height="14" fill="#2e8b3a" />
        </g>
      ))}
      {/* Arvores grandes nas bordas */}
      {[
        [-30, 250], [1218, 238],
      ].map(([x, y], i) => (
        <g key={i}>
          <rect x={x + 38} y={y + 130} width="26" height="210" fill="#6b4423" />
          <rect x={x} y={y} width="104" height="104" fill="#2e8b3a" />
          <rect x={x + 16} y={y - 34} width="72" height="48" fill="#37a047" />
          <rect x={x + 10} y={y + 92} width="84" height="42" fill="#359544" />
        </g>
      ))}
    </svg>
  );
}

export function LobbyNovo(props: LobbyNovoProps) {
  const [onlineRede, setOnlineRede] = useState(
    () => typeof navigator === 'undefined' || navigator.onLine,
  );
  useEffect(() => {
    const atualizar = () => setOnlineRede(navigator.onLine);
    window.addEventListener('online', atualizar);
    window.addEventListener('offline', atualizar);
    atualizar();
    return () => {
      window.removeEventListener('online', atualizar);
      window.removeEventListener('offline', atualizar);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-30 select-none overflow-hidden font-display text-white">
      <CenaLobby />

      {/* Topo esquerdo: jogador + acessos menores (nick, loja) */}
      <div className="absolute left-3 top-3 flex flex-col items-start gap-2">
        <button
          onClick={props.onNick}
          className="flex items-center gap-2 border-2 border-black bg-[#2b2b2b]/85 px-2.5 py-1.5 text-sm font-bold shadow-[inset_2px_2px_0_#4a4a4a]"
          aria-label="Seu nick"
        >
          <span className="flex h-7 w-7 items-center justify-center bg-[#3aa0ff] text-xs font-black">
            {(props.playerName || 'B').charAt(0).toUpperCase()}
          </span>
          <span className="max-w-[130px] truncate">{props.playerName}</span>
          {props.dono && (
            <span className="bg-amber-400 px-1 text-[10px] font-black text-black">DONO</span>
          )}
        </button>
        <div className="flex gap-2">
          <button onClick={props.onNick} className={botaoPequeno}>
            <User className="h-4 w-4" /> Nick
          </button>
          <button onClick={props.onLoja} className={botaoPequeno}>
            <Store className="h-4 w-4" /> Loja
          </button>
        </div>
      </div>

      {/* Topo direito: moedas de ouro + recarga, ADICIONAR embaixo */}
      <div className="absolute right-3 top-3 flex flex-col items-end gap-2">
        <div className="flex items-center overflow-hidden border-2 border-black bg-[#12233f]/90 shadow-[inset_2px_2px_0_rgba(255,255,255,0.25)]">
          <span className="flex h-9 w-9 items-center justify-center">
            <span className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#b45309] bg-[#fbbf24] text-[13px] font-black text-[#92400e]">
              $
            </span>
          </span>
          <span className="min-w-[44px] pr-2 text-right text-lg font-black">
            {props.moedas}
          </span>
          <button
            onClick={props.onRecarga}
            aria-label="Recarga Pix"
            className="flex h-9 w-10 items-center justify-center bg-[#22c55e] text-white shadow-[inset_2px_2px_0_#86efac,inset_-2px_-2px_0_#15803d] active:translate-y-px"
          >
            <Plus className="h-6 w-6" strokeWidth={3.5} />
          </button>
        </div>
        <div className="flex gap-2">
          <button onClick={props.onRecarga} className={botaoPequeno}>
            <QrCode className="h-4 w-4" /> Recarga Pix
          </button>
          <button onClick={props.onAdicionar} className={botaoPequeno}>
            <Users className="h-4 w-4" /> Adicionar
          </button>
        </div>
      </div>

      {/* Centro: logo, plaquinha e botoes grandes */}
      <div className="absolute inset-x-0 top-[7vh] flex flex-col items-center px-4">
        <h1 className="text-center text-[clamp(38px,11vh,84px)] font-black uppercase leading-none tracking-wide [text-shadow:5px_5px_0_#1f2937,0_0_26px_rgba(0,0,0,0.35)]">
          <span className="text-white">Brasil</span>
          <span className="text-[#65d61f]">Craft</span>
        </h1>
        <div className="mt-1 flex items-center gap-2 border-[3px] border-[#5b3a22] bg-[#a06a35] px-4 py-1 shadow-[inset_2px_2px_0_#c98f4e,inset_-3px_-3px_0_#7c5327]">
          <span className="text-[clamp(14px,3.4vh,22px)] text-[#fde047] [text-shadow:1px_1px_0_#92400e]">★</span>
          <span className="text-[clamp(15px,3.8vh,24px)] font-black text-white [text-shadow:2px_2px_0_#5b3a22]">
            Jogue com amigos!
          </span>
          <span className="text-[clamp(14px,3.4vh,22px)] text-[#fde047] [text-shadow:1px_1px_0_#92400e]">★</span>
        </div>

        <div className="mt-[3.5vh] flex w-[min(52vw,430px)] min-w-[250px] flex-col gap-[1.6vh]">
          <button onClick={props.onJogar} className={botaoGrande}>
            <Play className="h-[4.6vh] max-h-8 min-h-6 w-auto fill-[#22c55e] text-[#16a34a]" />
            Jogar
          </button>
          <button onClick={props.onConfiguracao} className={botaoGrande}>
            <Settings className="h-[4.2vh] max-h-7 min-h-6 w-auto text-[#d1d5db]" />
            Configuração
            {props.atualizacaoDisponivel && (
              <span
                className="absolute right-2 top-2 h-3 w-3 rounded-full border-2 border-black bg-emerald-400"
                aria-label="Atualização disponível"
              />
            )}
          </button>
          <button onClick={props.onSair} className={botaoGrande}>
            <LogOut className="h-[4.2vh] max-h-7 min-h-6 w-auto text-[#d1d5db]" />
            Sair
          </button>
        </div>
        <button
          onClick={props.onJogarAgora}
          className="mt-[1.6vh] border-2 border-black bg-[#2b2b2b]/85 px-3 py-1 text-[13px] font-black uppercase text-white [text-shadow:1px_1px_0_#000] shadow-[inset_2px_2px_0_#4a4a4a] active:translate-y-px"
        >
          ▶ Jogar agora · {props.mundoPadrao}
        </button>
      </div>

      {/* Embaixo na esquerda: PERSONAGEM EM PE EM CIMA da opcao SKIN */}
      <div className="absolute bottom-3 left-3 flex w-[168px] flex-col items-center">
        <div className="pointer-events-none relative z-10 -mb-3 origin-bottom scale-[0.88] [@media(max-height:430px)]:scale-[0.7]">
          <SkinPreview skin={props.skin} name={props.playerName} armor={props.armor} compact bare />
        </div>
        <div className="h-3 w-[132px] border-2 border-black bg-[#8a8f98] shadow-[inset_2px_2px_0_#c3c8cf,inset_-2px_-2px_0_#5f646d]" />
        <button
          onClick={props.onSkin}
          className="flex h-11 w-full items-center justify-center gap-2 border-[3px] border-black bg-[#7a7a7a] text-lg font-black uppercase tracking-wide text-white [text-shadow:2px_2px_0_#3a3a3a] shadow-[inset_3px_3px_0_#b5b5b5,inset_-4px_-4px_0_#4a4a4a] transition-colors hover:bg-[#8f8f8f] active:translate-y-px"
        >
          <Shirt className="h-6 w-6 text-[#e5e7eb]" /> Skin
        </button>
      </div>

      {/* Embaixo na direita: online de verdade (verde) ou offline */}
      <div className="absolute bottom-3 right-3 flex items-center gap-2 border-2 border-black bg-[#12233f]/90 px-3 py-1.5 text-[15px] font-black shadow-[inset_2px_2px_0_rgba(255,255,255,0.2)]">
        <span
          className={`h-3.5 w-3.5 rounded-full border border-black ${onlineRede ? 'bg-[#22c55e]' : 'bg-[#9ca3af]'}`}
        />
        {onlineRede ? 'Online' : 'Offline'}
      </div>
    </div>
  );
}
