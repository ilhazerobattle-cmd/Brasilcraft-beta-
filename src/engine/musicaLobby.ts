/**
 * musicaLobby.ts — Música do lobby do Brasilcraft (procedural, sem arquivo de áudio)
 * ===============================================================================
 * O que é: uma melodia brasileira alegre em loop, estilo forró / xote simples,
 * tocada só com WebAudio (osciladores + ruído). Não precisa baixar nenhum .mp3:
 * a música é gerada na hora pelo navegador. São 8 compassos em Dó maior,
 * andamento moderado (108 BPM), com três camadas:
 *   - Melodia (sanfona): serra elétrica suave + filtro, frase de 8 compassos
 *     que pergunta nos 4 primeiros e responde nos 4 últimos;
 *   - Baixo: tônica + quinta de cada acorde (C – C – F – C – G – G – F – C);
 *   - Zabumba: grave nos tempos 1 e 3, agudo (ruído) nos contratempos,
 *     mais um triângulo bem baixinho em cada colcheia.
 *
 * COMO INTEGRAR NO App.tsx (ainda NÃO feito — este arquivo sozinho não toca nada):
 * --------------------------------------------------------------------------------
 * 1) Importar no topo de src/App.tsx:
 *      import {
 *        iniciarMusicaLobby,
 *        pararMusicaLobby,
 *        setMusicaLigada,
 *        isMusicaLigada,
 *        setVolumeMusica,
 *        getVolumeMusica,
 *        alternarMusica,
 *      } from './engine/musicaLobby.ts';
 *
 * 2) Iniciar quando o lobby abrir (o lobby é o overlay `!entered`, linha ~1561):
 *      useEffect(() => {
 *        if (!entered) iniciarMusicaLobby();
 *      }, [entered]);
 *    A música só começa de verdade depois de um gesto do usuário (clique/tecla),
 *    porque o navegador bloqueia áudio antes disso — este módulo já arma
 *    sozinho o início no primeiro clique/tecla, então basta chamar
 *    iniciarMusicaLobby() quando o lobby aparecer.
 *
 * 3) Parar quando entrar no jogo, dentro de enterWorld() (linha ~610, junto
 *    ao soundEngine.unlockAudio() que já existe lá — esse é o único caminho
 *    de entrada: "Jogar Agora" passa por enterDefaultWorld -> enterWorld):
 *      pararMusicaLobby();
 *
 * 4) Botão Liga/Desliga + volume no lobby (tela inicial, perto do cartão do
 *    jogador, linhas ~1568, ou dentro de Configurações > "Clima & Áudio",
 *    linhas ~2027, junto ao botão "Som: Mudo" que já existe):
 *      const [musicaOn, setMusicaOn] = useState(isMusicaLigada());
 *      const [volMusica, setVolMusica] = useState(getVolumeMusica());
 *      <button
 *        onClick={() => setMusicaOn(alternarMusica())}
 *        aria-label={musicaOn ? 'Desligar música do lobby' : 'Ligar música do lobby'}
 *      >
 *        {musicaOn ? <Volume2 /> : <VolumeX />} Música
 *      </button>
 *      <input
 *        type="range" min={0} max={1} step={0.05} value={volMusica}
 *        aria-label="Volume da música do lobby"
 *        onChange={(e) => {
 *          const v = Number(e.target.value);
 *          setVolumeMusica(v);
 *          setVolMusica(v);
 *        }}
 *      />
 *
 * AVISOS:
 * - Este módulo cria o PRÓPRIO AudioContext, separado do `soundEngine` de
 *   src/engine/audio.ts (o ctx dele é privado e não pode ser reutilizado).
 *   Por isso o botão "Som: Mudo" do jogo NÃO silencia a música do lobby;
 *   se o Gilberto quiser que o mudo geral cale tudo, é só chamar
 *   setMusicaLigada(false) junto com soundEngine.setMuted(true) no toggleMute.
 * - Não há multiplayer/servidor aqui: é só a música do lobby, local.
 */

// ---------------------------------------------------------------------------
// Preferências salvas (localStorage)
// ---------------------------------------------------------------------------

/** Chave única no localStorage: ligado/desligado + volume da música do lobby. */
const CHAVE_STORAGE = 'brasilcraft_musica_lobby';

/** Volume inicial quando nunca houve preferência salva (0 a 1). */
const VOLUME_PADRAO = 0.5;

interface PreferenciasMusica {
  ligada: boolean;
  volume: number;
}

function carregarPreferencias(): PreferenciasMusica {
  const padrao: PreferenciasMusica = { ligada: true, volume: VOLUME_PADRAO };
  try {
    if (typeof window === 'undefined' || !window.localStorage) return padrao;
    const cru = window.localStorage.getItem(CHAVE_STORAGE);
    if (!cru) return padrao;
    const parsed = JSON.parse(cru) as Partial<PreferenciasMusica>;
    return {
      ligada: typeof parsed.ligada === 'boolean' ? parsed.ligada : padrao.ligada,
      volume:
        typeof parsed.volume === 'number' && Number.isFinite(parsed.volume)
          ? Math.min(1, Math.max(0, parsed.volume))
          : padrao.volume,
    };
  } catch {
    return padrao;
  }
}

function salvarPreferencias(): void {
  try {
    const prefs: PreferenciasMusica = { ligada, volume };
    window.localStorage.setItem(CHAVE_STORAGE, JSON.stringify(prefs));
  } catch {
    // Navegador sem localStorage (modo privado etc.): segue sem salvar.
  }
}

const prefsIniciais = carregarPreferencias();

/** A música do lobby está ligada? (o "mudo" da música — NÃO zera o volume). */
let ligada = prefsIniciais.ligada;

/** Volume da música, de 0 a 1. Guardado separado do ligado/desligado. */
let volume = prefsIniciais.volume;

// ---------------------------------------------------------------------------
// Partitura: forró / xote em Dó maior, 8 compassos, 108 BPM
// ---------------------------------------------------------------------------

/** Andamento moderado, típico de xote. */
const BPM = 108;

/** Cada compasso tem 8 colcheias (4 tempos). */
const PASSOS_POR_COMPASSO = 8;

/** O loop inteiro tem 8 compassos. */
const COMPASSOS = 8;

/** Total de colcheias do loop: 8 compassos x 8 = 64 passos (~18 s). */
const TOTAL_PASSOS = PASSOS_POR_COMPASSO * COMPASSOS;

/** Duração de uma colcheia em segundos. */
const DURACAO_PASSO = 60 / BPM / 2;

/** Converte nota MIDI em frequência (Hz). Ex.: 60 = Dó central (C4). */
function freqMidi(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

interface Nota {
  /** Passo global no loop (0 a 63). */
  passo: number;
  /** Nota MIDI. */
  midi: number;
  /** Duração em passos (colcheias). */
  dur: number;
}

/**
 * Melodia (sanfona), um evento por nota. Compassos 1–4 fazem a pergunta,
 * 5–8 respondem e fecham no Dó. Notas em Dó maior, sem sustenido/bemol.
 *
 *   C1: E5 D5 C5 D5 E5   | C2: G5 E5 D5 E5 C5
 *   F3: A5 G5 F5 E5 D5   | C4: E5 D5 C5 D5 B4 C5
 *   G5: D5 B4 G4 B4 D5   | G6: G5 D5 B4 D5 G4
 *   F7: A5 G5 A5 G5 E5 D5 | C8: E5 D5 C5 (segurado até o fim do loop)
 */
const MELODIA: Nota[] = [
  // Compasso 1 (C)
  { passo: 0, midi: 76, dur: 2 },
  { passo: 2, midi: 74, dur: 1 },
  { passo: 3, midi: 72, dur: 1 },
  { passo: 4, midi: 74, dur: 2 },
  { passo: 6, midi: 76, dur: 2 },
  // Compasso 2 (C)
  { passo: 8, midi: 79, dur: 2 },
  { passo: 10, midi: 76, dur: 1 },
  { passo: 11, midi: 74, dur: 1 },
  { passo: 12, midi: 76, dur: 2 },
  { passo: 14, midi: 72, dur: 2 },
  // Compasso 3 (F)
  { passo: 16, midi: 81, dur: 2 },
  { passo: 18, midi: 79, dur: 1 },
  { passo: 19, midi: 77, dur: 1 },
  { passo: 20, midi: 76, dur: 2 },
  { passo: 22, midi: 74, dur: 2 },
  // Compasso 4 (C)
  { passo: 24, midi: 76, dur: 2 },
  { passo: 26, midi: 74, dur: 1 },
  { passo: 27, midi: 72, dur: 1 },
  { passo: 28, midi: 74, dur: 1 },
  { passo: 29, midi: 71, dur: 1 },
  { passo: 30, midi: 72, dur: 2 },
  // Compasso 5 (G)
  { passo: 32, midi: 74, dur: 2 },
  { passo: 34, midi: 71, dur: 1 },
  { passo: 35, midi: 67, dur: 1 },
  { passo: 36, midi: 71, dur: 2 },
  { passo: 38, midi: 74, dur: 2 },
  // Compasso 6 (G)
  { passo: 40, midi: 79, dur: 2 },
  { passo: 42, midi: 74, dur: 1 },
  { passo: 43, midi: 71, dur: 1 },
  { passo: 44, midi: 74, dur: 2 },
  { passo: 46, midi: 67, dur: 2 },
  // Compasso 7 (F)
  { passo: 48, midi: 81, dur: 2 },
  { passo: 50, midi: 79, dur: 1 },
  { passo: 51, midi: 81, dur: 1 },
  { passo: 52, midi: 79, dur: 1 },
  { passo: 53, midi: 76, dur: 1 },
  { passo: 54, midi: 74, dur: 2 },
  // Compasso 8 (C) — fecha no Dó e descansa 2 passos antes do loop recomeçar
  { passo: 56, midi: 76, dur: 1 },
  { passo: 57, midi: 74, dur: 1 },
  { passo: 58, midi: 72, dur: 4 },
];

/** Acorde de cada compasso (tônica do baixo): C – C – F – C – G – G – F – C. */
const BAIXO_RAIZ = [48, 48, 53, 48, 55, 55, 53, 48]; // C3, C3, F3, C3, G3, G3, F3, C3

/** Quinta de cada acorde (para o baixo alternar tônica/quinta). */
const BAIXO_QUINTA = [55, 55, 60, 55, 62, 62, 60, 55]; // G3, G3, C4, G3, D4, D4, C4, G3

// Índices rápidos: passo -> notas que começam nele.
const MELODIA_POR_PASSO = new Map<number, Nota[]>();
for (const nota of MELODIA) {
  const lista = MELODIA_POR_PASSO.get(nota.passo) ?? [];
  lista.push(nota);
  MELODIA_POR_PASSO.set(nota.passo, lista);
}

// ---------------------------------------------------------------------------
// Motor WebAudio (mesmo padrão do audio.ts: AudioContext próprio, lazy,
// resume() quando suspenso, ganhos com setTargetAtTime para não estalar)
// ---------------------------------------------------------------------------

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noiseBuf: AudioBuffer | null = null;
let timer: ReturnType<typeof setInterval> | null = null;
let tocando = false;
let passoAtual = 0;
let proximoTempo = 0;
let aguardandoGesto = false;
let visibilidadeRegistrada = false;

function criarCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AC =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  const novo = new AC();

  // Ganho geral da música -> compressor leve (evita estouro) -> saída.
  const comp = novo.createDynamicsCompressor();
  comp.threshold.value = -18;
  comp.ratio.value = 4;
  comp.connect(novo.destination);
  const m = novo.createGain();
  m.gain.value = ligada ? volume : 0;
  m.connect(comp);
  master = m;

  // Buffer de ruído branco reutilizável (zabumba agudo / triângulo).
  const buf = novo.createBuffer(1, novo.sampleRate, novo.sampleRate);
  const dados = buf.getChannelData(0);
  for (let i = 0; i < dados.length; i++) dados[i] = Math.random() * 2 - 1;
  noiseBuf = buf;

  return novo;
}

function ensureCtx(): AudioContext | null {
  if (!ctx) ctx = criarCtx();
  if (!ctx) return null;
  // Se o navegador suspendeu o contexto (ex.: sem gesto do usuário ainda),
  // tenta retomar; se bloquear, o catch engole e o início fica para o gesto.
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  if (!visibilidadeRegistrada && typeof document !== 'undefined') {
    visibilidadeRegistrada = true;
    // Pausa o som com a aba escondida e volta quando ela reaparece.
    document.addEventListener('visibilitychange', () => {
      if (!ctx || !tocando) return;
      if (document.hidden) ctx.suspend().catch(() => {});
      else if (ligada) ctx.resume().catch(() => {});
    });
  }
  return ctx;
}

/** Arma o início da música no primeiro clique/tecla (o navegador exige gesto). */
function armarInicioPorInteracao(): void {
  if (aguardandoGesto || typeof window === 'undefined') return;
  aguardandoGesto = true;
  const aoGesto = () => {
    aguardandoGesto = false;
    if (ligada && !tocando) iniciarMusicaLobby();
  };
  window.addEventListener('pointerdown', aoGesto, { once: true });
  window.addEventListener('keydown', aoGesto, { once: true });
}

// ---------------------------------------------------------------------------
// Instrumentos (tudo sintetizado; nenhum arquivo de áudio)
// ---------------------------------------------------------------------------

/** Melodia (sanfona): 2 serras levemente desafinadas + filtro passa-baixa. */
function tocarMelodia(midi: number, t: number, durSeg: number): void {
  if (!ctx || !master) return;
  const f = freqMidi(midi);
  const filtro = ctx.createBiquadFilter();
  filtro.type = 'lowpass';
  filtro.frequency.value = 1500;
  filtro.Q.value = 0.8;
  const ganho = ctx.createGain();
  ganho.gain.setValueAtTime(0.0001, t);
  ganho.gain.linearRampToValueAtTime(0.085, t + 0.015);
  ganho.gain.setValueAtTime(0.085, t + Math.max(0.015, durSeg - 0.06));
  ganho.gain.exponentialRampToValueAtTime(0.001, t + durSeg);
  filtro.connect(ganho);
  ganho.connect(master);
  for (const desafino of [-6, 6]) {
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.value = f;
    osc.detune.value = desafino;
    osc.connect(filtro);
    osc.start(t);
    osc.stop(t + durSeg + 0.05);
  }
}

/** Baixo: seno + triângulo, grave e redondo, tônica/quinta do acorde. */
function tocarBaixo(midi: number, t: number, durSeg: number): void {
  if (!ctx || !master) return;
  const f = freqMidi(midi);
  const filtro = ctx.createBiquadFilter();
  filtro.type = 'lowpass';
  filtro.frequency.value = 320;
  const ganho = ctx.createGain();
  ganho.gain.setValueAtTime(0.0001, t);
  ganho.gain.linearRampToValueAtTime(0.13, t + 0.01);
  ganho.gain.exponentialRampToValueAtTime(0.001, t + durSeg);
  filtro.connect(ganho);
  ganho.connect(master);
  for (const tipo of ['sine', 'triangle'] as const) {
    const osc = ctx.createOscillator();
    osc.type = tipo;
    osc.frequency.value = f;
    osc.connect(filtro);
    osc.start(t);
    osc.stop(t + durSeg + 0.03);
  }
}

/** Zabumba grave ("tum"): seno caindo de 120 Hz para 48 Hz. */
function tocarZabumbaGrave(t: number): void {
  if (!ctx || !master) return;
  const osc = ctx.createOscillator();
  const ganho = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(120, t);
  osc.frequency.exponentialRampToValueAtTime(48, t + 0.16);
  ganho.gain.setValueAtTime(0.3, t);
  ganho.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
  osc.connect(ganho);
  ganho.connect(master);
  osc.start(t);
  osc.stop(t + 0.2);
}

/** Zabumba agudo ("tá"): estalo de ruído com filtro passa-banda. */
function tocarZabumbaAgudo(t: number): void {
  if (!ctx || !master || !noiseBuf) return;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  const filtro = ctx.createBiquadFilter();
  filtro.type = 'bandpass';
  filtro.frequency.value = 5500;
  filtro.Q.value = 1.2;
  const ganho = ctx.createGain();
  ganho.gain.setValueAtTime(0.06, t);
  ganho.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
  src.connect(filtro);
  filtro.connect(ganho);
  ganho.connect(master);
  src.start(t);
  src.stop(t + 0.07);
}

/** Triângulo do forró: pingo agudo bem baixinho em cada colcheia ímpar. */
function tocarTriangulo(t: number): void {
  if (!ctx || !master) return;
  const osc = ctx.createOscillator();
  const ganho = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.value = 5400;
  ganho.gain.setValueAtTime(0.018, t);
  ganho.gain.exponentialRampToValueAtTime(0.001, t + 0.03);
  osc.connect(ganho);
  ganho.connect(master);
  osc.start(t);
  osc.stop(t + 0.04);
}

/** Toca tudo que cai num passo do loop, no instante `t`. */
function tocarPasso(passo: number, t: number): void {
  // Melodia
  for (const nota of MELODIA_POR_PASSO.get(passo) ?? []) {
    tocarMelodia(nota.midi, t, nota.dur * DURACAO_PASSO);
  }
  // Baixo: tônica nos passos 0 e 2, quinta no 4, tônica no 6 (de cada compasso).
  const passoNoCompasso = passo % PASSOS_POR_COMPASSO;
  const compasso = Math.floor(passo / PASSOS_POR_COMPASSO);
  if (passoNoCompasso === 0 || passoNoCompasso === 2 || passoNoCompasso === 6) {
    tocarBaixo(BAIXO_RAIZ[compasso], t, DURACAO_PASSO * 2);
  } else if (passoNoCompasso === 4) {
    tocarBaixo(BAIXO_QUINTA[compasso], t, DURACAO_PASSO * 2);
  }
  // Zabumba: grave nos tempos 1 e 3, agudo nos contratempos.
  if (passoNoCompasso === 0 || passoNoCompasso === 4) tocarZabumbaGrave(t);
  if (passoNoCompasso === 2 || passoNoCompasso === 6) tocarZabumbaAgudo(t);
  // Triângulo nas colcheias ímpares.
  if (passoNoCompasso % 2 === 1) tocarTriangulo(t);
}

/** Agendador com lookahead: agenda os próximos passos 0,30 s à frente. */
function agendar(): void {
  if (!ctx || !tocando) return;
  while (proximoTempo < ctx.currentTime + 0.3) {
    tocarPasso(passoAtual, proximoTempo);
    proximoTempo += DURACAO_PASSO;
    passoAtual = (passoAtual + 1) % TOTAL_PASSOS;
  }
}

// ---------------------------------------------------------------------------
// API pública (mesmo estilo simples do audio.ts)
// ---------------------------------------------------------------------------

/**
 * Começa a música do lobby (em loop). Só toca de verdade depois de um
 * gesto do usuário: se o navegador ainda estiver bloqueando o áudio, o
 * início fica armado para o primeiro clique/tecla e nada trava.
 */
export function iniciarMusicaLobby(): void {
  if (tocando || !ligada) return;
  const c = ensureCtx();
  if (!c) return;
  if (c.state === 'suspended') {
    // Sem gesto ainda: tenta retomar e arma o início no primeiro gesto.
    armarInicioPorInteracao();
    c.resume()
      .then(() => {
        if (ligada && !tocando && c.state === 'running') iniciarMusicaLobby();
      })
      .catch(() => {});
    return;
  }
  passoAtual = 0;
  proximoTempo = c.currentTime + 0.06;
  tocando = true;
  if (master) master.gain.setTargetAtTime(volume, c.currentTime, 0.1);
  agendar();
  timer = setInterval(agendar, 80);
}

/** Para a música do lobby (com fade rápido). O contexto fica vivo p/ voltar. */
export function pararMusicaLobby(): void {
  if (timer !== null) {
    clearInterval(timer);
    timer = null;
  }
  tocando = false;
  passoAtual = 0;
  if (ctx && master) master.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
}

/**
 * Liga/desliga a música do lobby. Desligar NÃO zera o volume salvo:
 * ao ligar de novo, o volume volta igual. Salva a preferência.
 */
export function setMusicaLigada(novaLigada: boolean): void {
  ligada = novaLigada;
  salvarPreferencias();
  if (ligada) {
    iniciarMusicaLobby();
  } else {
    pararMusicaLobby();
  }
}

/** A música do lobby está ligada? (preferência salva, não se está tocando). */
export function isMusicaLigada(): boolean {
  return ligada;
}

/** Liga/desliga e retorna o novo estado — para o botão do lobby. */
export function alternarMusica(): boolean {
  const proximo = !ligada;
  setMusicaLigada(proximo);
  return proximo;
}

/**
 * Volume da música, de 0 a 1 (padrão 0.5). Vale na hora, se estiver
 * tocando, e fica salvo. Não confunde com o "ligado": volume 0 não
 * desliga, e desligar não apaga o volume.
 */
export function setVolumeMusica(novoVolume: number): void {
  if (typeof novoVolume !== 'number' || !Number.isFinite(novoVolume)) return;
  volume = Math.min(1, Math.max(0, novoVolume));
  salvarPreferencias();
  if (ctx && master && ligada && tocando) {
    master.gain.setTargetAtTime(volume, ctx.currentTime, 0.05);
  }
}

/** Volume atual da música (0 a 1). */
export function getVolumeMusica(): number {
  return volume;
}

/** A música está tocando agora? (útil para sincronizar o ícone do botão). */
export function isTocandoMusicaLobby(): boolean {
  return tocando;
}
