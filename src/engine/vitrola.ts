/**
 * vitrola.ts — Vitrola de forró do Brasilcraft (pedido do Gilberto)
 * =================================================================
 * A vitrola colocada em casa toca EM SEQUÊNCIA os discos guardados
 * no baú ligado a ela (baú encostado), passando pro próximo disco
 * sozinha, sem troca manual, e volta pro primeiro no fim da lista.
 *
 * Os discos são colecionáveis de exploração (baú da vila, casinha de
 * taipa do sertão, salão real da Capital, mina/masmorra, navio
 * naufragado e drop raro do VULTROX) — nada de Loja. Cada disco tem
 * nome, rótulo colorido e música ORIGINAL gerada na hora com
 * WebAudio (sanfona + baixo + zabumba + triângulo sintetizados, no
 * mesmo espírito do forró do lobby em musicaLobby.ts). Nenhum
 * arquivo de áudio e nenhuma música protegida.
 *
 * O motor (worldEngine) liga/desliga, informa a lista de discos do
 * baú e ajusta o volume pela distância do jogador.
 */
import { ITEM_IDS } from '../shared/types.ts';

export interface DiscoDef {
  itemId: number;
  nome: string;
  estilo: string;
  /** Cor do rótulo do disco (ícone e disco girando na vitrola). */
  rotulo: string;
  bpm: number;
  /** Nota MIDI da tônica da melodia. */
  raiz: number;
  /** Escala em semitons a partir da tônica (graus 1..8). */
  escala: number[];
  /** Melodia original: [grau (0 = pausa), duração em colcheias]. */
  melodia: [number, number][];
  /** Acorde de cada compasso (semitons a partir da tônica do baixo). */
  acordes: number[];
  /** Padrão de percussão por compasso (8 colcheias): grave/agudo/triângulo. */
  grave: number[];
  agudo: number[];
  triangulo: number[];
  /** Timbre da melodia: sanfona (serra), metal (frevo) ou suave (bossa). */
  timbre: 'sanfona' | 'metal' | 'suave';
}

const MAIOR = [0, 2, 4, 5, 7, 9, 11, 12];
const MENOR = [0, 2, 3, 5, 7, 8, 10, 12];

/**
 * Catálogo dos discos colecionáveis. As melodias são frases originais
 * de 8 compassos compostas para o jogo (pergunta e resposta), cada
 * uma no andamento e no balanço do seu ritmo brasileiro.
 */
export const DISCOS: DiscoDef[] = [
  {
    itemId: ITEM_IDS.DISCO_FORRO_VILA,
    nome: 'Disco: Forró da Vila',
    estilo: 'Forró',
    rotulo: '#16a34a',
    bpm: 112,
    raiz: 72,
    escala: MAIOR,
    melodia: [
      [5, 2], [4, 1], [3, 1], [4, 2], [5, 2],
      [8, 2], [5, 1], [4, 1], [5, 2], [3, 2],
      [6, 2], [8, 1], [6, 1], [5, 2], [4, 2],
      [5, 2], [4, 1], [3, 1], [2, 1], [3, 1], [1, 2],
      [4, 2], [2, 1], [3, 1], [4, 2], [5, 2],
      [8, 2], [6, 1], [5, 1], [4, 2], [2, 2],
      [3, 2], [5, 1], [6, 1], [5, 2], [4, 2],
      [5, 1], [4, 1], [3, 4], [0, 2],
    ],
    acordes: [0, 0, 5, 0, 7, 7, 5, 0],
    grave: [0, 4], agudo: [2, 6], triangulo: [0, 1, 2, 3, 4, 5, 6, 7],
    timbre: 'sanfona',
  },
  {
    itemId: ITEM_IDS.DISCO_BAIAO_SERTAO,
    nome: 'Disco: Baião do Sertão',
    estilo: 'Baião',
    rotulo: '#d97706',
    bpm: 104,
    raiz: 69,
    escala: MENOR,
    melodia: [
      [1, 1], [3, 1], [5, 2], [4, 1], [3, 1], [2, 2],
      [1, 1], [3, 1], [5, 2], [8, 2], [5, 2],
      [6, 2], [5, 1], [4, 1], [3, 2], [2, 2],
      [3, 1], [2, 1], [1, 2], [0, 2], [2, 2],
      [5, 1], [5, 1], [8, 2], [6, 1], [5, 1], [4, 2],
      [3, 2], [4, 1], [3, 1], [2, 2], [1, 2],
      [2, 1], [3, 1], [4, 2], [5, 2], [3, 2],
      [2, 1], [3, 1], [1, 6],
    ],
    acordes: [0, 0, 5, 7, 0, 5, 7, 0],
    grave: [0, 3, 6], agudo: [4], triangulo: [0, 2, 3, 5, 6],
    timbre: 'sanfona',
  },
  {
    itemId: ITEM_IDS.DISCO_XOTE_CAPITAL,
    nome: 'Disco: Xote da Capital',
    estilo: 'Xote',
    rotulo: '#2563eb',
    bpm: 96,
    raiz: 74,
    escala: MAIOR,
    melodia: [
      [3, 3], [5, 1], [5, 2], [4, 2],
      [3, 3], [2, 1], [3, 4],
      [6, 3], [8, 1], [6, 2], [5, 2],
      [5, 3], [4, 1], [3, 4],
      [4, 3], [6, 1], [8, 2], [6, 2],
      [5, 3], [4, 1], [2, 4],
      [3, 2], [5, 2], [6, 2], [5, 2],
      [4, 1], [3, 1], [1, 6],
    ],
    acordes: [0, 7, 5, 0, 5, 7, 5, 0],
    grave: [0, 4], agudo: [6], triangulo: [0, 2, 4, 6],
    timbre: 'sanfona',
  },
  {
    itemId: ITEM_IDS.DISCO_FREVO_FESTA,
    nome: 'Disco: Frevo da Festa',
    estilo: 'Frevo',
    rotulo: '#dc2626',
    bpm: 144,
    raiz: 72,
    escala: MAIOR,
    melodia: [
      [1, 1], [3, 1], [5, 1], [8, 1], [5, 1], [3, 1], [5, 2],
      [6, 1], [8, 1], [6, 1], [5, 1], [4, 2], [2, 2],
      [3, 1], [5, 1], [8, 1], [8, 1], [6, 1], [5, 1], [3, 2],
      [4, 1], [3, 1], [2, 1], [3, 1], [1, 4],
      [5, 1], [8, 1], [5, 1], [8, 1], [6, 2], [8, 2],
      [6, 1], [5, 1], [4, 1], [5, 1], [2, 2], [4, 2],
      [3, 1], [4, 1], [5, 1], [6, 1], [8, 2], [6, 2],
      [5, 1], [4, 1], [3, 1], [2, 1], [1, 4],
    ],
    acordes: [0, 5, 0, 7, 0, 7, 5, 0],
    grave: [0, 2, 4, 6], agudo: [1, 3, 5, 7], triangulo: [0, 1, 2, 3, 4, 5, 6, 7],
    timbre: 'metal',
  },
  {
    itemId: ITEM_IDS.DISCO_SAMBA_RIO,
    nome: 'Disco: Samba do Rio',
    estilo: 'Samba',
    rotulo: '#7c3aed',
    bpm: 122,
    raiz: 70,
    escala: MAIOR,
    melodia: [
      [5, 1], [0, 1], [5, 1], [6, 1], [5, 2], [3, 2],
      [4, 1], [0, 1], [4, 1], [5, 1], [3, 2], [2, 2],
      [6, 1], [0, 1], [6, 1], [8, 1], [6, 2], [5, 2],
      [5, 1], [4, 1], [3, 2], [0, 2], [3, 2],
      [8, 1], [0, 1], [8, 1], [6, 1], [5, 2], [6, 2],
      [5, 1], [0, 1], [4, 1], [3, 1], [2, 4],
      [3, 1], [5, 1], [6, 1], [5, 1], [4, 2], [2, 2],
      [3, 1], [2, 1], [1, 6],
    ],
    acordes: [0, 7, 5, 0, 5, 7, 5, 0],
    grave: [0, 3, 4, 7], agudo: [2, 6], triangulo: [0, 1, 2, 3, 4, 5, 6, 7],
    timbre: 'sanfona',
  },
  {
    itemId: ITEM_IDS.DISCO_BOSSA_PRAIA,
    nome: 'Disco: Bossa da Praia',
    estilo: 'Bossa Nova',
    rotulo: '#0891b2',
    bpm: 84,
    raiz: 71,
    escala: MAIOR,
    melodia: [
      [5, 3], [6, 1], [5, 2], [3, 2],
      [4, 3], [3, 1], [2, 4],
      [3, 3], [5, 1], [6, 2], [8, 2],
      [6, 3], [5, 1], [3, 4],
      [6, 3], [8, 1], [6, 2], [5, 2],
      [4, 3], [5, 1], [2, 4],
      [3, 2], [4, 2], [5, 2], [4, 2],
      [3, 1], [2, 1], [1, 6],
    ],
    acordes: [0, 7, 5, 0, 5, 7, 5, 0],
    grave: [0, 6], agudo: [3], triangulo: [2, 5],
    timbre: 'suave',
  },
];

export const DISCO_POR_ITEM: Record<number, DiscoDef> = Object.fromEntries(
  DISCOS.map((d) => [d.itemId, d]),
);

export function ehDisco(itemId: number): boolean {
  return itemId in DISCO_POR_ITEM;
}

/** Discos guardados num baú, na ordem do catálogo (sem repetir). */
export function discosDoBau(itens: Record<number, number>): DiscoDef[] {
  return DISCOS.filter((d) => (itens[d.itemId] || 0) > 0);
}

const PASSOS_POR_COMPASSO = 8;
const COMPASSOS = 8;
const TOTAL_PASSOS = PASSOS_POR_COMPASSO * COMPASSOS;

function freqMidi(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/**
 * Tocador da vitrola: agenda as notas com antecedência (lookahead),
 * avança sozinho pro próximo disco da lista e avisa o motor a cada
 * troca para mostrar o nome do disco na tela.
 */
export class TocadorVitrola {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private lista: DiscoDef[] = [];
  private indice = 0;
  private passo = 0;
  private proximoTempo = 0;
  private volumeAlvo = 0.9;
  /** Chamado quando um disco começa (inclusive o primeiro). */
  onTrocarDisco: ((disco: DiscoDef, indice: number, total: number) => void) | null = null;

  get tocando(): boolean {
    return this.timer !== null && this.lista.length > 0;
  }

  get discoAtual(): DiscoDef | null {
    return this.tocando ? this.lista[this.indice] : null;
  }

  /** Começa a sequência do primeiro disco da lista. */
  iniciar(discos: DiscoDef[]): boolean {
    this.parar();
    if (discos.length === 0) return false;
    const ctx = this.ensureCtx();
    if (!ctx) return false;
    this.lista = discos;
    this.indice = 0;
    this.passo = 0;
    this.proximoTempo = ctx.currentTime + 0.08;
    this.onTrocarDisco?.(this.lista[0], 0, this.lista.length);
    this.timer = setInterval(() => this.agendar(), 90);
    this.agendar();
    return true;
  }

  parar(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    this.lista = [];
    this.indice = 0;
    this.passo = 0;
  }

  /** Volume pela distância (0 a 1), suave para não estalar. */
  setVolume(v: number): void {
    this.volumeAlvo = Math.min(1, Math.max(0, v));
    if (this.ctx && this.master) {
      this.master.gain.setTargetAtTime(this.volumeAlvo, this.ctx.currentTime, 0.12);
    }
  }

  private ensureCtx(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC = window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      const ctx = new AC();
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -18;
      comp.ratio.value = 4;
      comp.connect(ctx.destination);
      const master = ctx.createGain();
      master.gain.value = this.volumeAlvo;
      master.connect(comp);
      const buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const dados = buf.getChannelData(0);
      for (let i = 0; i < dados.length; i++) dados[i] = Math.random() * 2 - 1;
      this.ctx = ctx;
      this.master = master;
      this.noiseBuf = buf;
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    return this.ctx;
  }

  private agendar(): void {
    const ctx = this.ctx;
    if (!ctx || this.lista.length === 0) return;
    while (this.proximoTempo < ctx.currentTime + 0.28) {
      const disco = this.lista[this.indice];
      const durPasso = 60 / disco.bpm / 2;
      this.tocarPasso(disco, this.passo, this.proximoTempo, durPasso);
      this.proximoTempo += durPasso;
      this.passo++;
      if (this.passo >= TOTAL_PASSOS) {
        // Fim do disco: passa pro próximo sozinho (e volta pro
        // primeiro quando a lista acaba) — sem troca manual.
        this.passo = 0;
        this.indice = (this.indice + 1) % this.lista.length;
        const proximo = this.lista[this.indice];
        const atrasoMs = Math.max(0, (this.proximoTempo - ctx.currentTime) * 1000);
        const indice = this.indice;
        const total = this.lista.length;
        setTimeout(() => {
          if (this.tocando) this.onTrocarDisco?.(proximo, indice, total);
        }, atrasoMs);
      }
    }
  }

  private tocarPasso(disco: DiscoDef, passo: number, t: number, durPasso: number): void {
    const compasso = Math.floor(passo / PASSOS_POR_COMPASSO);
    const passoNoCompasso = passo % PASSOS_POR_COMPASSO;

    // Melodia: acha a nota que começa neste passo.
    let cursor = 0;
    for (const [grau, dur] of disco.melodia) {
      if (cursor === passo) {
        if (grau > 0) {
          const midi = disco.raiz + disco.escala[(grau - 1) % disco.escala.length] +
            12 * Math.floor((grau - 1) / disco.escala.length);
          this.tocarMelodia(disco, midi, t, dur * durPasso);
        }
        break;
      }
      cursor += dur;
      if (cursor > passo) break;
    }

    // Baixo: tônica nos tempos fortes, quinta no contratempo.
    const raizBaixo = disco.raiz - 24 + disco.acordes[compasso % disco.acordes.length];
    if (passoNoCompasso === 0 || passoNoCompasso === 4) {
      this.tocarBaixo(raizBaixo, t, durPasso * 1.8);
    } else if (passoNoCompasso === 6) {
      this.tocarBaixo(raizBaixo + 7, t, durPasso * 1.4);
    }

    // Percussão do ritmo (zabumba grave/agudo + triângulo).
    if (disco.grave.includes(passoNoCompasso)) this.tocarZabumbaGrave(t);
    if (disco.agudo.includes(passoNoCompasso)) this.tocarZabumbaAgudo(t);
    if (disco.triangulo.includes(passoNoCompasso)) this.tocarTriangulo(t);
  }

  private tocarMelodia(disco: DiscoDef, midi: number, t: number, durSeg: number): void {
    if (!this.ctx || !this.master) return;
    const ctx = this.ctx;
    const filtro = ctx.createBiquadFilter();
    filtro.type = 'lowpass';
    filtro.frequency.value = disco.timbre === 'suave' ? 1100 : disco.timbre === 'metal' ? 2600 : 1600;
    filtro.Q.value = 0.8;
    const ganho = ctx.createGain();
    const pico = disco.timbre === 'suave' ? 0.07 : 0.085;
    ganho.gain.setValueAtTime(0.0001, t);
    ganho.gain.linearRampToValueAtTime(pico, t + 0.015);
    ganho.gain.setValueAtTime(pico, t + Math.max(0.015, durSeg - 0.06));
    ganho.gain.exponentialRampToValueAtTime(0.001, t + durSeg);
    filtro.connect(ganho);
    ganho.connect(this.master);
    const tipo: OscillatorType = disco.timbre === 'suave' ? 'triangle'
      : disco.timbre === 'metal' ? 'square' : 'sawtooth';
    const desafinos = disco.timbre === 'sanfona' ? [-6, 6] : [0];
    for (const desafino of desafinos) {
      const osc = ctx.createOscillator();
      osc.type = tipo;
      osc.frequency.value = freqMidi(midi);
      osc.detune.value = desafino;
      osc.connect(filtro);
      osc.start(t);
      osc.stop(t + durSeg + 0.05);
    }
  }

  private tocarBaixo(midi: number, t: number, durSeg: number): void {
    if (!this.ctx || !this.master) return;
    const ctx = this.ctx;
    const filtro = ctx.createBiquadFilter();
    filtro.type = 'lowpass';
    filtro.frequency.value = 320;
    const ganho = ctx.createGain();
    ganho.gain.setValueAtTime(0.0001, t);
    ganho.gain.linearRampToValueAtTime(0.12, t + 0.01);
    ganho.gain.exponentialRampToValueAtTime(0.001, t + durSeg);
    filtro.connect(ganho);
    ganho.connect(this.master);
    for (const tipo of ['sine', 'triangle'] as const) {
      const osc = ctx.createOscillator();
      osc.type = tipo;
      osc.frequency.value = freqMidi(midi);
      osc.connect(filtro);
      osc.start(t);
      osc.stop(t + durSeg + 0.03);
    }
  }

  private tocarZabumbaGrave(t: number): void {
    if (!this.ctx || !this.master) return;
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const ganho = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(120, t);
    osc.frequency.exponentialRampToValueAtTime(48, t + 0.14);
    ganho.gain.setValueAtTime(0.16, t);
    ganho.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    osc.connect(ganho);
    ganho.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.18);
  }

  private tocarRuido(t: number, durSeg: number, freq: number, pico: number, tipo: BiquadFilterType): void {
    if (!this.ctx || !this.master || !this.noiseBuf) return;
    const ctx = this.ctx;
    const fonte = ctx.createBufferSource();
    fonte.buffer = this.noiseBuf;
    fonte.loop = true;
    const filtro = ctx.createBiquadFilter();
    filtro.type = tipo;
    filtro.frequency.value = freq;
    const ganho = ctx.createGain();
    ganho.gain.setValueAtTime(pico, t);
    ganho.gain.exponentialRampToValueAtTime(0.001, t + durSeg);
    fonte.connect(filtro);
    filtro.connect(ganho);
    ganho.connect(this.master);
    fonte.start(t, Math.random());
    fonte.stop(t + durSeg + 0.02);
  }

  private tocarZabumbaAgudo(t: number): void {
    this.tocarRuido(t, 0.07, 1800, 0.05, 'bandpass');
  }

  private tocarTriangulo(t: number): void {
    if (!this.ctx || !this.master) return;
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const ganho = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 6600;
    ganho.gain.setValueAtTime(0.018, t);
    ganho.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
    osc.connect(ganho);
    ganho.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.1);
  }
}
