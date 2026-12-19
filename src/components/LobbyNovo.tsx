import React, { useEffect, useState } from 'react';
import { Globe, HardDrive, LogOut, Plus, QrCode, Settings, Shirt, Store, User, Users } from 'lucide-react';
import { SkinPreview } from './SkinPreview.tsx';
import { soundEngine } from '../engine/audio.ts';
import { PAISAGEM_LOBBY as paisagemLobby } from '../assets/lobbyPaisagem.ts';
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
// CLIQUE-MINECRAFT (18/12): a correcao de 17/12 (pointerdown) NAO
// resolveu no Moto G9 nem no amigo porque a thread principal estava
// ocupada renderizando/simulando o MUNDO atras do lobby (engine
// nascia gerando chunk e rodava a 60fps atras da imagem opaca, HUD
// re-renderizando o App 1x/s, personagem 3D animando). Agora a
// engine dorme fora do mundo, nao gera chunk no lobby e o
// personagem e foto parada — thread livre pro toque, igual menu
// do Minecraft. Botao com som de clique e afunda no toque.
//
// DEMORA PRA CLICAR (Gilberto 17/12, print do lobby): era so
// onClick (acao ao soltar o dedo) sem touch-action, com o fundo em
// zoom animado infinito, backdrop-blur nos botoes e o personagem 3D
// a 60fps — no Moto G9 a tela repintava sem parar e o toque
// enfileirava. Agora: acao no pointerdown, fundo parado, sem blur,
// transicao so de transform e area de toque maior.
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
  marcaAtualizacao?: string;
  onAtualizarApk?: () => void;
  onJogarOffline: () => void;
  onJogarOnline: () => void;
  semRede?: boolean;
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

// TOQUE IMEDIATO (Gilberto 17/12: "opcoes demorando para clicar"):
// antes era so onClick — a acao so acontecia ao SOLTAR o dedo, e sem
// touch-action o WebView ainda esperava pra descartar rolagem/zoom.
// Agora a acao dispara no pointerdown (encostou, respondeu), com
// feedback visual na hora; o click que vem depois e ignorado pra nao
// disparar duas vezes nem clicar na tela seguinte. Teclado (Enter/
// Espaco) continua pelo onClick, que nao tem pointerdown antes.
let ultimoToqueLobbyEm = 0;
function toqueImediato(acao: () => void) {
  return {
    onPointerDown: (e: React.PointerEvent) => {
      if (e.button !== undefined && e.button !== 0) return;
      ultimoToqueLobbyEm = performance.now();
      acao();
      // Clique igual Minecraft (som curtinho), depois da acao pra
      // nunca atrasar a abertura da tela.
      window.setTimeout(() => soundEngine.playUiClick(), 0);
    },
    onClick: () => {
      if (performance.now() - ultimoToqueLobbyEm < 700) return;
      acao();
    },
  };
}

const botaoBase =
  'pointer-events-auto relative flex h-[44px] w-full items-center justify-center gap-[10px] rounded-md border-[3px] border-black/80 px-[14px] text-[22px] font-black uppercase tracking-wide text-white transition-transform duration-75 hover:brightness-110 active:translate-y-[2px]';
const botaoJogar = `${botaoBase} bg-gradient-to-b from-[#4ade80] via-[#22c55e] to-[#15803d] [text-shadow:2px_2px_0_#14532d] shadow-[inset_3px_3px_0_rgba(255,255,255,0.45),inset_-4px_-5px_0_rgba(0,0,0,0.35),0_6px_18px_rgba(21,128,61,0.45)]`;
const botaoPedra = `${botaoBase} bg-gradient-to-b from-[#9aa3ad] via-[#6b7280] to-[#4b5563] [text-shadow:2px_2px_0_#1f2937] shadow-[inset_3px_3px_0_rgba(255,255,255,0.35),inset_-4px_-5px_0_rgba(0,0,0,0.4),0_5px_14px_rgba(0,0,0,0.35)]`;
const botaoPequeno =
  'pointer-events-auto flex h-[40px] items-center gap-[6px] rounded-md border-2 border-black/70 bg-slate-950/85 px-[12px] text-[12px] font-black uppercase text-white shadow-[inset_2px_2px_0_rgba(255,255,255,0.18),0_3px_8px_rgba(0,0,0,0.35)] transition-transform duration-75 hover:bg-slate-900/90 active:translate-y-[2px]';

/** Fundo do lobby: paisagem caprichada do Brasilcraft (vila, castelo
 * com bandeira do Brasil, rio com cachoeira, ipes e palmeiras).
 * Imagem leve (1600x900) com zoom lento bem suave e sombra leve no
 * centro pra logo/botoes lerem bem - nada do desenho antigo. */
function CenaLobby() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <img
        src={paisagemLobby}
        alt=""
        draggable={false}
        className="h-full w-full scale-[1.03] object-cover object-center"
      />
      {/* Sombra suave no centro (logo/botoes) e nas bordas */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_58%_72%_at_50%_46%,rgba(2,24,12,0.34),rgba(2,24,12,0)_72%)]" />
      <div className="absolute inset-x-0 top-0 h-[18%] bg-gradient-to-b from-black/25 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-[16%] bg-gradient-to-t from-black/30 to-transparent" />
    </div>
  );
}

export function LobbyNovo(props: LobbyNovoProps) {
  const [avisoSemInternet, setAvisoSemInternet] = useState(false);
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
    <div className="fixed inset-0 z-30 select-none overflow-hidden font-display text-white [touch-action:manipulation] [-webkit-tap-highlight-color:transparent]">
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
          {...toqueImediato(props.onNick)}
          className="pointer-events-auto flex min-h-[40px] items-center gap-[8px] rounded-md border-2 border-black/70 bg-slate-950/85 px-[10px] py-[6px] text-[14px] font-bold shadow-[inset_2px_2px_0_rgba(255,255,255,0.18),0_3px_8px_rgba(0,0,0,0.35)] active:translate-y-[2px]"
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
          <button {...toqueImediato(props.onNick)} className={botaoPequeno}>
            <User className="h-[15px] w-[15px] text-sky-300" /> Nick
          </button>
          <button {...toqueImediato(props.onLoja)} className={botaoPequeno}>
            <Store className="h-[15px] w-[15px] text-amber-300" /> Loja
          </button>
        </div>
      </div>

      {/* Topo direito: moedas + Recarga Pix/ADICIONAR */}
      <div className="pointer-events-none absolute right-[10px] top-[10px] z-20 flex flex-col items-end gap-[7px]">
        <div className="pointer-events-none flex items-center overflow-hidden rounded-md border-2 border-black/70 bg-slate-950/88 shadow-[inset_2px_2px_0_rgba(255,255,255,0.2),0_3px_8px_rgba(0,0,0,0.35)]">
          <span className="flex h-[36px] w-[36px] items-center justify-center">
            <span className="flex h-[26px] w-[26px] items-center justify-center rounded-full border-2 border-[#b45309] bg-gradient-to-b from-[#fde68a] to-[#f59e0b] text-[14px] font-black text-[#92400e] shadow">
              $
            </span>
          </span>
          <span className="min-w-[40px] pr-[8px] text-right text-[17px] font-black">
            {props.moedas}
          </span>
          <button
            {...toqueImediato(props.onRecarga)}
            aria-label="Recarga Pix"
            className="pointer-events-auto flex h-[40px] w-[44px] items-center justify-center bg-gradient-to-b from-[#4ade80] to-[#16a34a] text-white shadow-[inset_2px_2px_0_rgba(255,255,255,0.45),inset_-2px_-3px_0_rgba(0,0,0,0.3)] active:translate-y-[2px]"
          >
            <Plus className="h-[22px] w-[22px]" strokeWidth={3.5} />
          </button>
        </div>
        <div className="flex gap-[7px]">
          <button {...toqueImediato(props.onRecarga)} className={botaoPequeno}>
            <QrCode className="h-[15px] w-[15px] text-emerald-300" /> Recarga Pix
          </button>
          <button {...toqueImediato(props.onAdicionar)} className={botaoPequeno}>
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

        {props.atualizacaoDisponivel && props.onAtualizarApk && (
          <div className="pointer-events-auto mt-[10px] flex w-[330px] items-center gap-[8px] rounded-md border-2 border-emerald-300 bg-emerald-700/95 px-[10px] py-[8px] shadow">
            <span className="flex-1 text-[13px] font-black leading-tight text-white">
              ✨ Versão nova{props.marcaAtualizacao ? `: ${props.marcaAtualizacao}` : ''}!
            </span>
            <button
              {...toqueImediato(props.onAtualizarApk)}
              className="rounded-md border-2 border-black/70 bg-gradient-to-b from-[#22c55e] to-[#15803d] px-[12px] py-[8px] text-[14px] font-black uppercase text-white shadow active:translate-y-[2px]"
            >
              ⬇️ Atualizar APK
            </button>
          </div>
        )}

        <div className="mt-[10px] flex w-[330px] flex-col gap-[6px]">
          {/* OFFLINE x ONLINE (19/12): escolha clara logo no lobby.
              Offline joga sem internet no mundo salvo; online e o
              multiplayer de sempre. Sem internet, tocar em Online
              avisa e oferece o Offline em vez de travar. */}
          <div className="flex gap-[6px]">
            <button {...toqueImediato(props.onJogarOffline)} className={`${botaoJogar} flex-1 whitespace-nowrap !gap-[6px] !px-[4px] !text-[15px]`}>
              <HardDrive className="h-[18px] w-[18px] shrink-0 drop-shadow" />
              Jogar Offline
            </button>
            <button
              {...toqueImediato(() => {
                if (props.semRede || !onlineRede) { setAvisoSemInternet(true); return; }
                props.onJogarOnline();
              })}
              className={`${botaoBase} flex-1 whitespace-nowrap !gap-[6px] !px-[4px] !text-[15px] bg-gradient-to-b from-[#38bdf8] via-[#0284c7] to-[#075985] [text-shadow:2px_2px_0_#082f49] shadow-[inset_3px_3px_0_rgba(255,255,255,0.45),inset_-4px_-5px_0_rgba(0,0,0,0.35),0_6px_18px_rgba(2,132,199,0.45)]`}
            >
              <Globe className="h-[18px] w-[18px] shrink-0 drop-shadow" />
              Jogar Online
            </button>
          </div>
          {avisoSemInternet && (
            <div className="pointer-events-auto flex items-center gap-[8px] rounded-md border-2 border-amber-300 bg-amber-700/95 px-[10px] py-[7px] shadow">
              <span className="flex-1 text-[13px] font-black leading-tight text-white">
                📴 Sem internet agora. Joga no Offline, no teu mundo salvo!
              </span>
              <button
                {...toqueImediato(props.onJogarOffline)}
                className="shrink-0 rounded-md border-2 border-black/70 bg-gradient-to-b from-[#22c55e] to-[#15803d] px-[10px] py-[7px] text-[13px] font-black uppercase text-white shadow active:translate-y-[2px]"
              >
                Jogar Offline
              </button>
            </div>
          )}
          <button {...toqueImediato(props.onConfiguracao)} className={botaoPedra}>
            <Settings className="h-[22px] w-[22px] text-[#e5e7eb]" />
            Configuração
            {props.atualizacaoDisponivel && (
              <span
                className="absolute right-[8px] top-[8px] h-[13px] w-[13px] rounded-full border-2 border-black bg-emerald-400 shadow"
                aria-label="Atualização disponível"
              />
            )}
          </button>
          <button {...toqueImediato(props.onSair)} className={botaoPedra}>
            <LogOut className="h-[22px] w-[22px] text-[#fecaca]" />
            Sair
          </button>
        </div>
        {/* Servidores (pedido do Gilberto): Bed Wars PVP e One Block */}
        <div className="pointer-events-none mt-[6px] flex gap-[8px]">
          <button
            {...toqueImediato(props.onBedWars)}
            className="pointer-events-auto rounded-md border-2 border-black/70 bg-gradient-to-b from-[#ef4444] to-[#991b1b] px-[14px] py-[9px] text-[13px] font-black uppercase text-white shadow-[inset_2px_2px_0_rgba(255,255,255,0.3),0_3px_8px_rgba(0,0,0,0.35)] active:translate-y-[2px]"
          >
            🛏️⚔️ Bed Wars PVP
          </button>
          <button
            {...toqueImediato(props.onOneBlock)}
            className="pointer-events-auto rounded-md border-2 border-black/70 bg-gradient-to-b from-[#a16207] to-[#713f12] px-[14px] py-[9px] text-[13px] font-black uppercase text-white shadow-[inset_2px_2px_0_rgba(255,255,255,0.3),0_3px_8px_rgba(0,0,0,0.35)] active:translate-y-[2px]"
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
          {...toqueImediato(props.onSkin)}
          className="pointer-events-auto mt-[4px] flex h-[40px] w-full items-center justify-center gap-[8px] rounded-md border-[3px] border-black/80 bg-gradient-to-b from-[#9aa3ad] via-[#6b7280] to-[#4b5563] text-[17px] font-black uppercase tracking-wide text-white [text-shadow:2px_2px_0_#1f2937] shadow-[inset_3px_3px_0_rgba(255,255,255,0.35),inset_-4px_-5px_0_rgba(0,0,0,0.4),0_5px_14px_rgba(0,0,0,0.35)] transition-transform duration-75 hover:brightness-110 active:translate-y-[2px]"
        >
          <Shirt className="h-[22px] w-[22px] text-[#fde68a]" /> Skin
        </button>
      </div>

      {/* Embaixo na direita: online de verdade (verde) ou offline */}
      <div className="pointer-events-none absolute bottom-[10px] right-[10px] z-20 flex items-center gap-[8px] rounded-md border-2 border-black/70 bg-slate-950/88 px-[11px] py-[6px] text-[14px] font-black shadow-[inset_2px_2px_0_rgba(255,255,255,0.2),0_3px_8px_rgba(0,0,0,0.35)]">
        <span
          className={`h-[13px] w-[13px] rounded-full border border-black ${onlineRede ? 'bg-[#22c55e] shadow-[0_0_8px_#22c55e]' : 'bg-[#9ca3af]'}`}
        />
        {onlineRede ? 'Online' : 'Offline'}
      </div>
      </div>
    </div>
  );
}
