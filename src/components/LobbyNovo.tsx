import { useEffect, useState } from 'react';
import { LogOut, Play, Plus, QrCode, Settings, Shirt, Store, User, Users } from 'lucide-react';
import { SkinPreview } from './SkinPreview.tsx';
import type { ArmorLoadout, SkinConfig } from '../shared/types.ts';

// Lobby bonito (pedido do Gilberto: "arruma esse lobby tá feio" +
// "não consigo clicar em recarga nem adicionar nem loja e skin").
// Cena desenhada caprichada em 1600x720 (paisagem do Moto G9 sem
// cortar): ceu com sol e nuvens quadradas, ilha flutuante com
// bandeira ao lado do logo (nunca atras do texto), casinha de
// madeira com janelas acesas a esquerda, torre de pedra com portal
// roxo brilhando e cachoeira a direita, caminho de pedra, cercas e
// flores. Logo BRASILCRAFT grande e legivel, plaquinha de madeira,
// botoes grandes (JOGAR verde, CONFIGURACAO, SAIR), moedas no topo,
// SKIN embaixo na esquerda com o PERSONAGEM EM PE EM CIMA da opcao
// e Online embaixo na direita. Sem caixa de versao no lobby.
//
// CLIQUE (bug provado com elementFromPoint): a coluna central era
// uma camada transparente de largura total POR CIMA dos botoes das
// laterais e roubava o toque de Nick/Loja/Recarga/Adicionar. Agora
// toda camada decorativa e pointer-events-none e SO os botoes
// recebem toque - nada invisivel por cima de botao nenhum.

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
  onBedWars: () => void;
  onOneBlock: () => void;
}

// Palco fixo 800x360 em PX (nada de rem/vh): no celular do Gilberto o
// layout inflava (fonte/display grande do aparelho) e os botoes
// ficavam gigantes sobrepostos. Agora a UI inteira vive num palco
// 800x360 que encolhe pra caber em qualquer tela - nada sobrepoe.
const botaoBase =
  'pointer-events-auto relative flex h-[44px] w-full items-center justify-center gap-[10px] rounded-md border-[3px] border-black/80 px-[14px] text-[22px] font-black uppercase tracking-wide text-white transition hover:brightness-110 active:translate-y-[2px]';
const botaoJogar = `${botaoBase} bg-gradient-to-b from-[#4ade80] via-[#22c55e] to-[#15803d] [text-shadow:2px_2px_0_#14532d] shadow-[inset_3px_3px_0_rgba(255,255,255,0.45),inset_-4px_-5px_0_rgba(0,0,0,0.35),0_6px_18px_rgba(21,128,61,0.45)]`;
const botaoPedra = `${botaoBase} bg-gradient-to-b from-[#9aa3ad] via-[#6b7280] to-[#4b5563] [text-shadow:2px_2px_0_#1f2937] shadow-[inset_3px_3px_0_rgba(255,255,255,0.35),inset_-4px_-5px_0_rgba(0,0,0,0.4),0_5px_14px_rgba(0,0,0,0.35)]`;
const botaoPequeno =
  'pointer-events-auto flex h-[36px] items-center gap-[6px] rounded-md border-2 border-black/70 bg-slate-950/75 px-[10px] text-[12px] font-black uppercase text-white shadow-[inset_2px_2px_0_rgba(255,255,255,0.18),0_3px_8px_rgba(0,0,0,0.35)] backdrop-blur-[2px] transition hover:bg-slate-900/85 active:translate-y-[2px]';

/** Cena de fundo: ceu, ilha, casinha, torre com portal e caminho. */
function CenaLobby() {
  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full"
      viewBox="0 0 1600 720"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="ceuLobby" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0369c9" />
          <stop offset="45%" stopColor="#1d9bf0" />
          <stop offset="78%" stopColor="#7dd3fc" />
          <stop offset="100%" stopColor="#cffafe" />
        </linearGradient>
        <linearGradient id="gramaLobby" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#5ecb57" />
          <stop offset="100%" stopColor="#2f8f3e" />
        </linearGradient>
        <linearGradient id="madeiraLobby" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#b07a42" />
          <stop offset="100%" stopColor="#8a5a2b" />
        </linearGradient>
        <radialGradient id="portalLobby" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#fae8ff" />
          <stop offset="35%" stopColor="#e879f9" />
          <stop offset="72%" stopColor="#a855f7" />
          <stop offset="100%" stopColor="#6b21a8" />
        </radialGradient>
        <radialGradient id="brilhoSol" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fef9c3" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#fef9c3" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="1600" height="720" fill="url(#ceuLobby)" />
      <circle cx="300" cy="118" r="150" fill="url(#brilhoSol)" />
      <rect x="262" y="80" width="76" height="76" fill="#fff7cc" />
      <rect x="262" y="80" width="76" height="14" fill="#ffffff" />

      {/* Nuvens quadradas em duas camadas */}
      {[
        [90, 70, 1], [470, 46, 0.8], [1120, 58, 1], [1400, 128, 0.85],
        [250, 196, 0.65], [1250, 216, 0.6], [640, 120, 0.55],
      ].map(([x, y, esc], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${esc})`} fill="#ffffff">
          <rect x="0" y="18" width="150" height="36" opacity="0.95" />
          <rect x="28" y="0" width="88" height="26" opacity="0.95" />
          <rect x="18" y="50" width="108" height="14" opacity="0.75" />
        </g>
      ))}

      {/* Morros ao fundo */}
      <polygon points="0,520 260,420 520,520" fill="#3d9b4f" opacity="0.75" />
      <polygon points="1040,520 1330,408 1600,520" fill="#359146" opacity="0.75" />
      <rect x="0" y="500" width="1600" height="70" fill="#43a854" />

      {/* Ilha flutuante com bandeira, ao lado do logo (sem cobrir texto) */}
      <g>
        <rect x="1136" y="66" width="8" height="104" fill="#5b3a22" />
        <rect x="1144" y="68" width="118" height="76" fill="#16a34a" />
        <polygon points="1203,78 1250,106 1203,134 1156,106" fill="#facc15" />
        <circle cx="1203" cy="106" r="17" fill="#1d4ed8" />
        <path d="M1188 100 Q1203 92 1218 100" stroke="#ffffff" strokeWidth="4" fill="none" />
        <rect x="1018" y="170" width="360" height="34" fill="#37a047" />
        <rect x="1018" y="170" width="360" height="12" fill="#5ecb57" />
        <polygon points="1044,204 1352,204 1262,300 1198,332 1132,300" fill="#7a5230" />
        <polygon points="1106,204 1290,204 1240,278 1198,298 1154,278" fill="#8a6540" />
        <rect x="1052" y="138" width="58" height="36" fill="#2e8b3a" />
        <rect x="1066" y="120" width="32" height="24" fill="#37a047" />
        <rect x="1296" y="132" width="62" height="42" fill="#2e8b3a" />
        <rect x="1312" y="112" width="34" height="26" fill="#37a047" />
        {/* Cachoeirinha da ilha */}
        <rect x="1188" y="204" width="20" height="150" fill="#38bdf8" opacity="0.85" />
        <rect x="1194" y="204" width="6" height="150" fill="#e0f2fe" opacity="0.9" />
      </g>
      {/* Ilhinha menor a esquerda */}
      <g>
        <rect x="150" y="252" width="190" height="24" fill="#37a047" />
        <rect x="150" y="252" width="190" height="9" fill="#5ecb57" />
        <polygon points="168,276 322,276 272,338 244,354 216,338" fill="#7a5230" />
        <rect x="216" y="206" width="16" height="48" fill="#6b4423" />
        <rect x="188" y="164" width="72" height="52" fill="#2e8b3a" />
        <rect x="202" y="142" width="44" height="30" fill="#37a047" />
      </g>

      {/* Casinha de madeira a esquerda */}
      <g>
        <rect x="120" y="452" width="300" height="150" fill="url(#madeiraLobby)" />
        {[478, 510, 542, 574].map((y) => (
          <rect key={y} x="120" y={y} width="300" height="6" fill="#7c5327" />
        ))}
        {[120, 404].map((x) => (
          <rect key={x} x={x} y="452" width="16" height="150" fill="#6b4423" />
        ))}
        <polygon points="92,458 448,458 378,368 162,368" fill="#5b3a22" />
        <polygon points="92,458 448,458 420,424 120,424" fill="#7c5327" />
        <rect x="352" y="330" width="34" height="62" fill="#8a8f98" />
        <rect x="346" y="320" width="46" height="14" fill="#6f747d" />
        <circle cx="372" cy="296" r="15" fill="#ffffff" opacity="0.8" />
        <circle cx="390" cy="268" r="20" fill="#ffffff" opacity="0.65" />
        <rect x="120" y="574" width="300" height="34" fill="#8a8f98" />
        {[150, 220, 290, 360].map((x) => (
          <rect key={x} x={x} y="574" width="6" height="34" fill="#6f747d" />
        ))}
        <rect x="246" y="508" width="50" height="100" fill="#5b3a22" />
        <rect x="254" y="518" width="34" height="40" fill="#fbbf24" />
        <circle cx="288" cy="562" r="4" fill="#facc15" />
        {[156, 336].map((x) => (
          <g key={x}>
            <rect x={x} y="478" width="48" height="48" fill="#fbbf24" />
            <rect x={x} y="478" width="48" height="10" fill="#fde68a" />
            <rect x={x + 21} y="478" width="6" height="48" fill="#7c5327" />
            <rect x={x} y="499" width="48" height="6" fill="#7c5327" />
            <rect x={x - 4} y="526" width="56" height="8" fill="#6b4423" />
          </g>
        ))}
        <rect x="196" y="392" width="36" height="36" fill="#fbbf24" />
        <rect x="310" y="392" width="36" height="36" fill="#fbbf24" />
      </g>

      {/* Torre de pedra + portal roxo + cachoeira a direita */}
      <g>
        <rect x="1330" y="196" width="132" height="330" fill="#9399a3" />
        {[196, 248, 300, 352, 404, 456].map((y) => (
          <rect key={y} x="1330" y={y} width="132" height="7" fill="#767d88" />
        ))}
        {[1330, 1372, 1414].map((x) => (
          <rect key={x} x={x} y="158" width="34" height="44" fill="#7c828c" />
        ))}
        <rect x="1364" y="248" width="64" height="98" fill="#16a34a" />
        <polygon points="1396,262 1422,297 1396,332 1370,297" fill="#facc15" />
        <circle cx="1396" cy="297" r="12" fill="#1d4ed8" />
        <rect x="1150" y="424" width="236" height="184" fill="#9399a3" />
        {[424, 472, 520, 568].map((y) => (
          <rect key={y} x="1150" y={y} width="236" height="7" fill="#767d88" />
        ))}
        <ellipse cx="1268" cy="522" rx="92" ry="96" fill="#c026d3" opacity="0.35" />
        <path d="M1198 608 L1198 478 Q1268 428 1338 478 L1338 608 Z" fill="url(#portalLobby)" />
        <ellipse cx="1268" cy="530" rx="40" ry="58" fill="none" stroke="#f5d0fe" strokeWidth="8" opacity="0.85" />
        <ellipse cx="1268" cy="530" rx="19" ry="34" fill="none" stroke="#ffffff" strokeWidth="6" opacity="0.9" />
        <rect x="1124" y="472" width="22" height="38" fill="#f59e0b" />
        <rect x="1390" y="472" width="22" height="38" fill="#f59e0b" />
        <rect x="1466" y="330" width="84" height="278" fill="#38bdf8" />
        {[1482, 1506, 1530].map((x) => (
          <rect key={x} x={x} y="330" width="10" height="278" fill="#bae6fd" opacity="0.9" />
        ))}
        <ellipse cx="1508" cy="614" rx="70" ry="17" fill="#7dd3fc" />
        <ellipse cx="1508" cy="610" rx="42" ry="10" fill="#e0f2fe" />
      </g>

      {/* Chao, caminho de pedra, cercas, flores e arvores */}
      <rect x="0" y="602" width="1600" height="118" fill="url(#gramaLobby)" />
      <rect x="0" y="602" width="1600" height="14" fill="#6fd668" />
      <polygon points="660,720 940,720 862,602 738,602" fill="#a7adb6" />
      {[626, 656, 690].map((y, i) => (
        <rect key={y} x={716 - i * 26} y={y} width={168 + i * 52} height="7" fill="#7c828c" />
      ))}
      <polygon points="796,720 804,720 802,602 798,602" fill="#7c828c" />
      {[90, 190, 290, 1240, 1340, 1440].map((x) => (
        <g key={x} fill="#8a5a2b">
          <rect x={x} y="616" width="13" height="58" />
          <rect x={x - 38} y="628" width="88" height="10" />
          <rect x={x - 38} y="650" width="88" height="10" />
        </g>
      ))}
      {[
        [150, 688, '#ef4444'], [360, 700, '#facc15'], [540, 682, '#ffffff'],
        [1080, 692, '#ef4444'], [1300, 682, '#f472b6'], [1500, 700, '#ffffff'],
      ].map(([x, y, cor], i) => (
        <g key={i}>
          <rect x={Number(x)} y={Number(y)} width="13" height="13" fill={String(cor)} />
          <rect x={Number(x) + 4} y={Number(y) + 13} width="5" height="15" fill="#2e8b3a" />
        </g>
      ))}
      {[
        [-24, 300], [1518, 286],
      ].map(([x, y], i) => (
        <g key={i}>
          <rect x={x + 42} y={y + 140} width="28" height="190" fill="#6b4423" />
          <rect x={x} y={y} width="112" height="112" fill="#2e8b3a" />
          <rect x={x + 18} y={y - 36} width="78" height="52" fill="#37a047" />
          <rect x={x + 10} y={y + 98} width="92" height="46" fill="#359544" />
        </g>
      ))}
    </svg>
  );
}

export function LobbyNovo(props: LobbyNovoProps) {
  const [onlineRede, setOnlineRede] = useState(
    () => typeof navigator === 'undefined' || navigator.onLine,
  );
  // PC/emulador (MSI App Player 5: 1280x720, 1600x900, 1920x1080):
  // o teto antigo de 1.75 deixava o lobby pequeno no meio da tela
  // grande. Agora o palco cresce ate preencher a largura (1920 =
  // escala 2.4); no celular nada muda (800x360 = escala 1).
  const [escalaPalco, setEscalaPalco] = useState(() =>
    typeof window === 'undefined'
      ? 1
      : Math.min(window.innerWidth / 800, window.innerHeight / 360, 2.6),
  );
  useEffect(() => {
    const ajustar = () =>
      setEscalaPalco(Math.min(window.innerWidth / 800, window.innerHeight / 360, 2.6));
    ajustar();
    window.addEventListener('resize', ajustar);
    window.addEventListener('orientationchange', ajustar);
    return () => {
      window.removeEventListener('resize', ajustar);
      window.removeEventListener('orientationchange', ajustar);
    };
  }, []);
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
      {/* Vinheta suave nas bordas (decorativa, nao rouba toque) */}
      <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_90px_rgba(2,32,71,0.45)]" />
      {/* Palco 800x360 que encolhe pra caber na tela (celular incluso) */}
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 h-[360px] w-[800px]"
        style={{ transform: `translate(-50%, -50%) scale(${escalaPalco})` }}
      >

      {/* Topo esquerdo: jogador + Nick/Loja (so botoes recebem toque) */}
      <div className="pointer-events-none absolute left-[10px] top-[10px] z-20 flex flex-col items-start gap-[7px]">
        <button
          onClick={props.onNick}
          className="pointer-events-auto flex items-center gap-[8px] rounded-md border-2 border-black/70 bg-slate-950/75 px-[9px] py-[5px] text-[14px] font-bold shadow-[inset_2px_2px_0_rgba(255,255,255,0.18),0_3px_8px_rgba(0,0,0,0.35)] backdrop-blur-[2px] active:translate-y-[2px]"
          aria-label="Seu nick"
        >
          <span className="flex h-[26px] w-[26px] items-center justify-center rounded bg-gradient-to-b from-sky-400 to-blue-600 text-[11px] font-black">
            {(props.playerName || 'B').charAt(0).toUpperCase()}
          </span>
          <span className="max-w-[130px] truncate">{props.playerName}</span>
          {props.dono && (
            <span className="rounded bg-amber-400 px-[4px] text-[9px] font-black text-black">DONO</span>
          )}
        </button>
        <div className="flex gap-[7px]">
          <button onClick={props.onNick} className={botaoPequeno}>
            <User className="h-[15px] w-[15px] text-sky-300" /> Nick
          </button>
          <button onClick={props.onLoja} className={botaoPequeno}>
            <Store className="h-[15px] w-[15px] text-amber-300" /> Loja
          </button>
        </div>
      </div>

      {/* Topo direito: moedas + Recarga Pix/ADICIONAR */}
      <div className="pointer-events-none absolute right-[10px] top-[10px] z-20 flex flex-col items-end gap-[7px]">
        <div className="pointer-events-none flex items-center overflow-hidden rounded-md border-2 border-black/70 bg-slate-950/80 shadow-[inset_2px_2px_0_rgba(255,255,255,0.2),0_3px_8px_rgba(0,0,0,0.35)] backdrop-blur-[2px]">
          <span className="flex h-[36px] w-[36px] items-center justify-center">
            <span className="flex h-[26px] w-[26px] items-center justify-center rounded-full border-2 border-[#b45309] bg-gradient-to-b from-[#fde68a] to-[#f59e0b] text-[14px] font-black text-[#92400e] shadow">
              $
            </span>
          </span>
          <span className="min-w-[40px] pr-[8px] text-right text-[17px] font-black">
            {props.moedas}
          </span>
          <button
            onClick={props.onRecarga}
            aria-label="Recarga Pix"
            className="pointer-events-auto flex h-[36px] w-[40px] items-center justify-center bg-gradient-to-b from-[#4ade80] to-[#16a34a] text-white shadow-[inset_2px_2px_0_rgba(255,255,255,0.45),inset_-2px_-3px_0_rgba(0,0,0,0.3)] active:translate-y-[2px]"
          >
            <Plus className="h-[22px] w-[22px]" strokeWidth={3.5} />
          </button>
        </div>
        <div className="flex gap-[7px]">
          <button onClick={props.onRecarga} className={botaoPequeno}>
            <QrCode className="h-[15px] w-[15px] text-emerald-300" /> Recarga Pix
          </button>
          <button onClick={props.onAdicionar} className={botaoPequeno}>
            <Users className="h-[15px] w-[15px] text-violet-300" /> Adicionar
          </button>
        </div>
      </div>

      {/* Centro: logo, plaquinha e botoes grandes. A camada e
          pointer-events-none (era ela que roubava o toque dos botoes
          das laterais); so os botoes recebem toque. */}
      <div className="pointer-events-none absolute inset-x-0 top-[6px] z-10 flex flex-col items-center px-[16px]">
        <h1 className="text-center text-[50px] font-black uppercase leading-none tracking-wide [text-shadow:4px_4px_0_#14532d,8px_8px_0_rgba(0,0,0,0.35),0_0_30px_rgba(255,255,255,0.35)]">
          <span className="text-white">Brasil</span>
          <span className="text-[#7ee82e]">Craft</span>
        </h1>
        <div className="mt-[4px] flex items-center gap-[8px] rounded-md border-[3px] border-[#5b3a22] bg-gradient-to-b from-[#b57e42] to-[#8a5a2b] px-[14px] py-[3px] shadow-[inset_2px_2px_0_#d9a05b,inset_-3px_-3px_0_#6b4423,0_4px_10px_rgba(0,0,0,0.35)]">
          <span className="text-[17px] text-[#fde047] [text-shadow:1px_1px_0_#92400e]">★</span>
          <span className="text-[19px] font-black text-white [text-shadow:2px_2px_0_#5b3a22]">
            Jogue com amigos!
          </span>
          <span className="text-[17px] text-[#fde047] [text-shadow:1px_1px_0_#92400e]">★</span>
        </div>

        <div className="mt-[10px] flex w-[330px] flex-col gap-[6px]">
          <button onClick={props.onJogar} className={botaoJogar}>
            <Play className="h-[24px] w-[24px] fill-white text-white drop-shadow" />
            Jogar
          </button>
          <button onClick={props.onConfiguracao} className={botaoPedra}>
            <Settings className="h-[22px] w-[22px] text-[#e5e7eb]" />
            Configuração
            {props.atualizacaoDisponivel && (
              <span
                className="absolute right-[8px] top-[8px] h-[13px] w-[13px] rounded-full border-2 border-black bg-emerald-400 shadow"
                aria-label="Atualização disponível"
              />
            )}
          </button>
          <button onClick={props.onSair} className={botaoPedra}>
            <LogOut className="h-[22px] w-[22px] text-[#fecaca]" />
            Sair
          </button>
        </div>
        <button
          onClick={props.onJogarAgora}
          className="pointer-events-auto mt-[6px] rounded-md border-2 border-black/70 bg-slate-950/75 px-[12px] py-[5px] text-[12px] font-black uppercase text-white shadow-[inset_2px_2px_0_rgba(255,255,255,0.18),0_3px_8px_rgba(0,0,0,0.35)] backdrop-blur-[2px] transition hover:bg-slate-900/85 active:translate-y-[2px]"
        >
          ▶ Jogar agora · {props.mundoPadrao}
        </button>
        {/* Servidores (pedido do Gilberto): Bed Wars PVP e One Block */}
        <div className="pointer-events-none mt-[6px] flex gap-[8px]">
          <button
            onClick={props.onBedWars}
            className="pointer-events-auto rounded-md border-2 border-black/70 bg-gradient-to-b from-[#ef4444] to-[#991b1b] px-[12px] py-[7px] text-[13px] font-black uppercase text-white shadow-[inset_2px_2px_0_rgba(255,255,255,0.3),0_3px_8px_rgba(0,0,0,0.35)] active:translate-y-[2px]"
          >
            🛏️⚔️ Bed Wars PVP
          </button>
          <button
            onClick={props.onOneBlock}
            className="pointer-events-auto rounded-md border-2 border-black/70 bg-gradient-to-b from-[#a16207] to-[#713f12] px-[12px] py-[7px] text-[13px] font-black uppercase text-white shadow-[inset_2px_2px_0_rgba(255,255,255,0.3),0_3px_8px_rgba(0,0,0,0.35)] active:translate-y-[2px]"
          >
            🧱 One Block
          </button>
        </div>
      </div>

      {/* Embaixo na esquerda: PERSONAGEM EM PE EM CIMA da opcao SKIN */}
      <div className="pointer-events-none absolute bottom-[10px] left-[10px] z-20 flex w-[140px] flex-col items-center">
        <div className="pointer-events-none relative z-10 -mb-[20px] origin-bottom scale-[0.58]">
          <SkinPreview skin={props.skin} name={props.playerName} armor={props.armor} compact bare />
        </div>
        <div className="pointer-events-none h-[10px] w-[110px] rounded-sm border-2 border-black/70 bg-gradient-to-b from-[#c3c8cf] to-[#7c828c] shadow-[0_4px_8px_rgba(0,0,0,0.35)]" />
        <button
          onClick={props.onSkin}
          className="pointer-events-auto mt-[4px] flex h-[40px] w-full items-center justify-center gap-[8px] rounded-md border-[3px] border-black/80 bg-gradient-to-b from-[#9aa3ad] via-[#6b7280] to-[#4b5563] text-[17px] font-black uppercase tracking-wide text-white [text-shadow:2px_2px_0_#1f2937] shadow-[inset_3px_3px_0_rgba(255,255,255,0.35),inset_-4px_-5px_0_rgba(0,0,0,0.4),0_5px_14px_rgba(0,0,0,0.35)] transition hover:brightness-110 active:translate-y-[2px]"
        >
          <Shirt className="h-[22px] w-[22px] text-[#fde68a]" /> Skin
        </button>
      </div>

      {/* Embaixo na direita: online de verdade (verde) ou offline */}
      <div className="pointer-events-none absolute bottom-[10px] right-[10px] z-20 flex items-center gap-[8px] rounded-md border-2 border-black/70 bg-slate-950/80 px-[11px] py-[6px] text-[14px] font-black shadow-[inset_2px_2px_0_rgba(255,255,255,0.2),0_3px_8px_rgba(0,0,0,0.35)] backdrop-blur-[2px]">
        <span
          className={`h-[13px] w-[13px] rounded-full border border-black ${onlineRede ? 'bg-[#22c55e] shadow-[0_0_8px_#22c55e]' : 'bg-[#9ca3af]'}`}
        />
        {onlineRede ? 'Online' : 'Offline'}
      </div>
      </div>
    </div>
  );
}
