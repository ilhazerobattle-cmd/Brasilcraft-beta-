import type { VehicleType, WeatherKind } from '../shared/types.ts';
import type { BiomeId } from './noise.ts';

class SoundEngine {
  private ctx: AudioContext | null = null;
  public muted = false;
  private rainGain: GainNode | null = null;
  private rainFilter: BiquadFilterNode | null = null;
  private natureGain: GainNode | null = null;
  private natureFilter: BiquadFilterNode | null = null;
  private vehicleOsc1: OscillatorNode | null = null;
  private vehicleOsc2: OscillatorNode | null = null;
  private vehicleFilter: BiquadFilterNode | null = null;
  private vehicleGain: GainNode | null = null;
  private wakeFilter: BiquadFilterNode | null = null;
  private wakeGain: GainNode | null = null;
  private currentWeather: WeatherKind = 'sol';
  // Volume do som do ambiente (chuva, natureza, passarinhos, trovão):
  // escolha do jogador, salva neste aparelho — vale para qualquer
  // celular, cada jogador ajusta o seu. 1 = como sempre foi; dá para
  // aumentar até 1.5 ou abaixar até 0 sem mexer nos outros sons.
  private volumeAmbiente = SoundEngine.carregarVolumeAmbiente();
  private ambienteGain: GainNode | null = null;

  private static carregarVolumeAmbiente(): number {
    try {
      const v = Number(localStorage.getItem('brasilcraft_volume_ambiente'));
      if (Number.isFinite(v) && v >= 0) return Math.min(1.5, v);
    } catch { /* sem localStorage: usa o padrão */ }
    return 1;
  }

  public getVolumeAmbiente(): number {
    return this.volumeAmbiente;
  }

  public setVolumeAmbiente(v: number) {
    if (typeof v !== 'number' || !Number.isFinite(v)) return;
    this.volumeAmbiente = Math.min(1.5, Math.max(0, v));
    try {
      localStorage.setItem('brasilcraft_volume_ambiente', String(this.volumeAmbiente));
    } catch { /* salva se der */ }
    if (this.ctx && this.ambienteGain) {
      this.ambienteGain.gain.setTargetAtTime(this.volumeAmbiente, this.ctx.currentTime, 0.05);
    }
  }

  /** Saída dos sons de ambiente: passa pelo volume do ambiente. */
  private destinoAmbiente(): AudioNode | null {
    if (!this.ctx) return null;
    if (!this.ambienteGain) {
      this.ambienteGain = this.ctx.createGain();
      this.ambienteGain.gain.value = this.volumeAmbiente;
      this.ambienteGain.connect(this.ctx.destination);
    }
    return this.ambienteGain;
  }
  private currentBiome: BiomeId = 'vila';
  private biomeTimer = 1.2;

  public unlockAudio() {
    this.ensureCtx();
  }

  private ensureCtx(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (this.ctx && !this.rainGain) {
      this.initAmbientChannels(this.ctx);
    }
    return this.ctx;
  }

  private initAmbientChannels(ctx: AudioContext) {
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    // Pink-ish ambient noise
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.95 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2 + white * 0.18) * 0.5;
    }

    // 1. Rain / Storm channel
    const rainSrc = ctx.createBufferSource();
    rainSrc.buffer = buffer;
    rainSrc.loop = true;

    const rainFilter = ctx.createBiquadFilter();
    rainFilter.type = 'bandpass';
    rainFilter.frequency.value = 1100;
    rainFilter.Q.value = 0.6;

    const rainGain = ctx.createGain();
    rainGain.gain.value = 0;

    rainSrc.connect(rainFilter);
    rainFilter.connect(rainGain);
    rainGain.connect(this.destinoAmbiente() ?? ctx.destination);
    rainSrc.start();

    this.rainFilter = rainFilter;
    this.rainGain = rainGain;

    // 2. Biome Surf / Wind channel (waves in Praia, pine wind in Serra)
    const natureSrc = ctx.createBufferSource();
    natureSrc.buffer = buffer;
    natureSrc.loop = true;

    const natureFilter = ctx.createBiquadFilter();
    natureFilter.type = 'lowpass';
    natureFilter.frequency.value = 340;
    natureFilter.Q.value = 0.8;

    const natureGain = ctx.createGain();
    natureGain.gain.value = 0;

    natureSrc.connect(natureFilter);
    natureFilter.connect(natureGain);
    natureGain.connect(this.destinoAmbiente() ?? ctx.destination);
    natureSrc.start();

    this.natureFilter = natureFilter;
    this.natureGain = natureGain;

    // 3. Continuous Vehicle Engine / Propeller / Boat Wake channels
    const vOsc1 = ctx.createOscillator();
    const vOsc2 = ctx.createOscillator();
    const vFilter = ctx.createBiquadFilter();
    const vGain = ctx.createGain();
    vOsc1.type = 'sawtooth';
    vOsc2.type = 'triangle';
    vOsc1.frequency.value = 55;
    vOsc2.frequency.value = 110;
    vFilter.type = 'lowpass';
    vFilter.frequency.value = 260;
    vFilter.Q.value = 1.4;
    vGain.gain.value = 0;

    vOsc1.connect(vFilter);
    vOsc2.connect(vFilter);
    vFilter.connect(vGain);
    vGain.connect(ctx.destination);
    vOsc1.start();
    vOsc2.start();

    this.vehicleOsc1 = vOsc1;
    this.vehicleOsc2 = vOsc2;
    this.vehicleFilter = vFilter;
    this.vehicleGain = vGain;

    const wakeSrc = ctx.createBufferSource();
    wakeSrc.buffer = buffer;
    wakeSrc.loop = true;
    const wFilter = ctx.createBiquadFilter();
    wFilter.type = 'bandpass';
    wFilter.frequency.value = 780;
    wFilter.Q.value = 0.7;
    const wGain = ctx.createGain();
    wGain.gain.value = 0;
    wakeSrc.connect(wFilter);
    wFilter.connect(wGain);
    wGain.connect(ctx.destination);
    wakeSrc.start();

    this.wakeFilter = wFilter;
    this.wakeGain = wGain;
  }

  public updateVehicleAudio(
    category: 'carro' | 'barco' | 'aviao' | null,
    type: VehicleType | null,
    speed: number,
    maxSpeed: number,
    boost = false,
  ) {
    if (!this.ctx || !this.vehicleGain || !this.vehicleOsc1 || !this.vehicleOsc2 || !this.vehicleFilter || !this.wakeGain || !this.wakeFilter) {
      return;
    }
    const now = this.ctx.currentTime;
    if (this.muted || !category || !type || this.ctx.state !== 'running') {
      this.vehicleGain.gain.setTargetAtTime(0, now, 0.12);
      this.wakeGain.gain.setTargetAtTime(0, now, 0.12);
      return;
    }

    const ratio = Math.min(1.25, Math.abs(speed) / Math.max(1, maxSpeed));
    if (category === 'carro') {
      const isTuned = type === 'fusca_tunado';
      const isPickup = type === 'pickup';
      const baseF = isPickup ? 44 : isTuned ? 56 : 50;
      const freq1 = baseF + ratio * (isTuned ? 115 : 88) + (boost ? 18 : 0);
      const freq2 = freq1 * (isTuned ? 1.5 : 2.0);
      this.vehicleOsc1.frequency.setTargetAtTime(freq1, now, 0.08);
      this.vehicleOsc2.frequency.setTargetAtTime(freq2, now, 0.08);
      this.vehicleFilter.frequency.setTargetAtTime((isTuned ? 320 : 240) + ratio * 480, now, 0.1);
      this.vehicleGain.gain.setTargetAtTime(0.032 + ratio * 0.048, now, 0.08);
      this.wakeGain.gain.setTargetAtTime(0, now, 0.1);
    } else if (category === 'aviao') {
      const isJet = type === 'tucano';
      const freq1 = (isJet ? 78 : 62) + ratio * (isJet ? 120 : 85);
      const freq2 = freq1 * (isJet ? 2.5 : 1.75);
      this.vehicleOsc1.frequency.setTargetAtTime(freq1, now, 0.09);
      this.vehicleOsc2.frequency.setTargetAtTime(freq2, now, 0.09);
      this.vehicleFilter.frequency.setTargetAtTime(340 + ratio * 760, now, 0.12);
      this.vehicleGain.gain.setTargetAtTime(0.036 + ratio * 0.055, now, 0.1);
      // Propeller wind rush noise
      this.wakeFilter.frequency.setTargetAtTime(520 + ratio * 900, now, 0.12);
      this.wakeGain.gain.setTargetAtTime(0.015 + ratio * 0.05, now, 0.12);
    } else {
      // Barco / Navio Explorador
      const isShip = type === 'navio_explorador';
      const freq1 = (isShip ? 42 : 58) + ratio * (isShip ? 52 : 76);
      const freq2 = freq1 * 1.5;
      this.vehicleOsc1.frequency.setTargetAtTime(freq1, now, 0.1);
      this.vehicleOsc2.frequency.setTargetAtTime(freq2, now, 0.1);
      this.vehicleFilter.frequency.setTargetAtTime((isShip ? 190 : 280) + ratio * 340, now, 0.12);
      this.vehicleGain.gain.setTargetAtTime(0.028 + ratio * 0.042, now, 0.1);
      // Ocean wake / hull splash noise
      this.wakeFilter.frequency.setTargetAtTime(640 + ratio * 520, now, 0.12);
      this.wakeGain.gain.setTargetAtTime(ratio > 0.06 ? 0.014 + ratio * 0.055 : 0.004, now, 0.15);
    }
  }

  public stopVehicleAudio() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.vehicleGain?.gain.setTargetAtTime(0, now, 0.1);
    this.wakeGain?.gain.setTargetAtTime(0, now, 0.1);
  }

  public setWeatherAudio(weather: WeatherKind) {
    this.currentWeather = weather;
    if (!this.ctx || !this.rainGain || !this.rainFilter) return;
    const now = this.ctx.currentTime;
    if (this.muted || weather === 'sol') {
      this.rainGain.gain.setTargetAtTime(0, now, 0.5);
    } else if (weather === 'chuva') {
      this.rainFilter.frequency.setTargetAtTime(1400, now, 0.5);
      this.rainGain.gain.setTargetAtTime(0.06, now, 0.6);
    } else {
      this.rainFilter.frequency.setTargetAtTime(850, now, 0.5);
      this.rainGain.gain.setTargetAtTime(0.14, now, 0.5);
    }
  }

  public updateBiomeAmbience(dt: number, biome: BiomeId, timeOfDay: number, weather: WeatherKind) {
    this.currentBiome = biome;
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;

    const now = this.ctx.currentTime;
    if (this.natureGain && this.natureFilter) {
      if (biome === 'praia') {
        // Gentle rhythmic ocean surf swell
        const wave = 0.028 + (Math.sin(now * 0.55) * 0.5 + 0.5) * 0.032;
        this.natureFilter.frequency.setTargetAtTime(360 + Math.sin(now * 0.55) * 140, now, 0.2);
        this.natureGain.gain.setTargetAtTime(wave, now, 0.25);
      } else if (biome === 'serra') {
        const gust = 0.018 + (Math.sin(now * 0.35) * 0.5 + 0.5) * 0.022;
        this.natureFilter.frequency.setTargetAtTime(520 + Math.sin(now * 0.4) * 180, now, 0.3);
        this.natureGain.gain.setTargetAtTime(gust, now, 0.3);
      } else if (biome === 'amazonia') {
        this.natureFilter.frequency.setTargetAtTime(650, now, 0.4);
        this.natureGain.gain.setTargetAtTime(0.012, now, 0.4);
      } else {
        this.natureGain.gain.setTargetAtTime(0.004, now, 0.4);
      }
    }

    this.biomeTimer -= dt;
    if (this.biomeTimer > 0) return;

    if (weather === 'tempestade') {
      this.biomeTimer = 3.2;
      return;
    }

    if (biome === 'amazonia') {
      // Mata Atlântica / Amazônia: Bem-te-vi e Sabiá
      if (Math.random() < 0.55) this.playBemTeVi();
      else this.playTropicalBird();
      this.biomeTimer = 1.9 + Math.random() * 2.4;
    } else if (biome === 'sertao' || biome === 'caatinga' || biome === 'deserto') {
      // Caatinga / Sertão / Deserto: Grilos e cigarras no calor
      const isEvening = timeOfDay < 0.22 || timeOfDay > 0.72;
      if (isEvening || Math.random() < 0.72) this.playCricket();
      else this.playCicada();
      this.biomeTimer = 1.4 + Math.random() * 1.9;
    } else if (biome === 'praia') {
      // Praia dos Coqueiros: Gaivotas
      this.playSeagull();
      this.biomeTimer = 3.4 + Math.random() * 3.2;
    } else if (biome === 'serra') {
      // Serra das Araucárias: Pássaro da serra / Coruja
      this.playSerraBird();
      this.biomeTimer = 2.8 + Math.random() * 2.8;
    } else {
      // Vila Brasilis: Canário suave da praça
      this.playTropicalBird(0.032);
      this.biomeTimer = 3.2 + Math.random() * 3.0;
    }
  }

  private playBemTeVi() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    // Iconic 3-syllable "Bem-te-vi!" whistle
    const notes = [
      { f1: 1850, f2: 1920, t: 0, dur: 0.085 },
      { f1: 2150, f2: 2050, t: 0.13, dur: 0.085 },
      { f1: 2250, f2: 2720, t: 0.25, dur: 0.16 },
    ];
    for (const n of notes) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(n.f1, now + n.t);
      osc.frequency.exponentialRampToValueAtTime(n.f2, now + n.t + n.dur);
      gain.gain.setValueAtTime(0.001, now + n.t);
      gain.gain.linearRampToValueAtTime(0.042, now + n.t + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.001, now + n.t + n.dur);
      osc.connect(gain);
      gain.connect(this.destinoAmbiente() ?? this.ctx.destination);
      osc.start(now + n.t);
      osc.stop(now + n.t + n.dur + 0.01);
    }
  }

  private playTropicalBird(vol = 0.045) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const baseFreq = 1600 + Math.random() * 900;
    const chirps = 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < chirps; i++) {
      const t = now + i * 0.11;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, t);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * (1.22 + Math.random() * 0.18), t + 0.05);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.9, t + 0.09);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(vol, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      osc.connect(gain);
      gain.connect(this.destinoAmbiente() ?? this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.095);
    }
  }

  private playCricket() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const carrierFreq = 4150 + Math.random() * 350;
    const pulses = 3 + Math.floor(Math.random() * 2);
    for (let p = 0; p < pulses; p++) {
      const t = now + p * 0.055;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(carrierFreq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.028, t + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.036);
      osc.connect(gain);
      gain.connect(this.destinoAmbiente() ?? this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.04);
    }
  }

  private playCicada() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    const mainGain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(3400, now);

    lfo.frequency.setValueAtTime(28, now);
    lfoGain.gain.setValueAtTime(0.01, now);

    mainGain.gain.setValueAtTime(0.001, now);
    mainGain.gain.linearRampToValueAtTime(0.018, now + 0.15);
    mainGain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 3600;
    filter.Q.value = 3.5;

    lfo.connect(lfoGain);
    lfoGain.connect(mainGain.gain);
    osc.connect(filter);
    filter.connect(mainGain);
    mainGain.connect(this.destinoAmbiente() ?? this.ctx.destination);

    osc.start(now);
    lfo.start(now);
    osc.stop(now + 0.86);
    lfo.stop(now + 0.86);
  }

  private playSeagull() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1450, now);
    osc.frequency.exponentialRampToValueAtTime(1950, now + 0.12);
    osc.frequency.exponentialRampToValueAtTime(1150, now + 0.42);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.032, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
    osc.connect(gain);
    gain.connect(this.destinoAmbiente() ?? this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.45);
  }

  private playSerraBird() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    for (const [offset, freq] of [
      [0, 620],
      [0.24, 540],
    ] as [number, number][]) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + offset);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.88, now + offset + 0.18);
      gain.gain.setValueAtTime(0.001, now + offset);
      gain.gain.linearRampToValueAtTime(0.035, now + offset + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.2);
      osc.connect(gain);
      gain.connect(this.destinoAmbiente() ?? this.ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.21);
    }
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (this.ctx) {
      const now = this.ctx.currentTime;
      if (muted) {
        this.rainGain?.gain.setTargetAtTime(0, now, 0.15);
        this.natureGain?.gain.setTargetAtTime(0, now, 0.15);
        this.vehicleGain?.gain.setTargetAtTime(0, now, 0.1);
        this.wakeGain?.gain.setTargetAtTime(0, now, 0.1);
      } else {
        this.setWeatherAudio(this.currentWeather);
        this.updateBiomeAmbience(0, this.currentBiome, 0.5, this.currentWeather);
      }
    }
  }

  public playThunder() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = 2.4;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) {
      const env = Math.exp((-i / ctx.sampleRate) * 1.45);
      ch[i] = (Math.random() * 2 - 1) * env;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(220, now);
    filter.frequency.exponentialRampToValueAtTime(55, now + dur);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.destinoAmbiente() ?? ctx.destination);
    src.start(now);
  }

  public playMiningHit() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(140 + Math.random() * 30, now);
    osc.frequency.exponentialRampToValueAtTime(70, now + 0.045);
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  public playPickup() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.065);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  public playBreak() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.09);
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.095);
  }

  /** Motor da motosserra cortando (zumbido serrilhado curtinho). */
  public playChainsaw() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(85, now);
    osc.frequency.linearRampToValueAtTime(150, now + 0.09);
    osc.frequency.linearRampToValueAtTime(120, now + 0.17);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 900;
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.19);
  }

  /** Árvore tombando: rangido descendo + baque quando bate no chão. */
  public playTreeFall() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(45, now + 0.9);
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.0);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 1.05);
  }

  public playTreeThud() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(75, now);
    osc.frequency.exponentialRampToValueAtTime(32, now + 0.28);
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.32);
  }

  public playPlace() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.07);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  /** Clique da placa de pressao da Brasa Viva (pisou/saiu). */
  public playPlacaPressao(ligando = true) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(ligando ? 620 : 420, now);
    osc.frequency.exponentialRampToValueAtTime(ligando ? 880 : 300, now + 0.05);
    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  /** Pistao esticando/recolhendo: empurrao mecanico com cristal. */
  public playPistao(esticando = true) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(esticando ? 90 : 150, now);
    osc.frequency.linearRampToValueAtTime(esticando ? 170 : 75, now + 0.16);
    filter.type = 'lowpass';
    filter.frequency.value = 700;
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.21);
    // Tinido do cristal de Brasa Viva no fim do movimento.
    const sino = ctx.createOscillator();
    const sinoGain = ctx.createGain();
    sino.type = 'sine';
    sino.frequency.setValueAtTime(esticando ? 1320 : 990, now + 0.13);
    sinoGain.gain.setValueAtTime(0.045, now + 0.13);
    sinoGain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    sino.connect(sinoGain);
    sinoGain.connect(ctx.destination);
    sino.start(now + 0.13);
    sino.stop(now + 0.29);
  }

  public playCraft() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [440, 554, 659];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.06);
      gain.gain.setValueAtTime(0.11, now + i * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.06);
      osc.stop(now + i * 0.06 + 0.17);
    });
  }

  public playTrophy() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.085);
      gain.gain.setValueAtTime(0.14, now + i * 0.085);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.085 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.085);
      osc.stop(now + i * 0.085 + 0.36);
    });
  }

  public playKick() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.12);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  public playHorn() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    for (const offset of [0, 0.16]) {
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      osc1.type = 'sawtooth';
      osc2.type = 'sawtooth';
      osc1.frequency.setValueAtTime(370, now + offset);
      osc2.frequency.setValueAtTime(466, now + offset);
      gain.gain.setValueAtTime(0.08, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.12);
      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);
      osc1.start(now + offset);
      osc2.start(now + offset);
      osc1.stop(now + offset + 0.13);
      osc2.stop(now + offset + 0.13);
    }
  }

  public playEnterVehicle() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(85, now);
    osc.frequency.exponentialRampToValueAtTime(150, now + 0.22);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  public playHitMob() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(90, now + 0.085);
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.095);
  }

  /** Subiu de nivel (XP): arpejinho alegre igual Minecraft. */
  public playLevelUp() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [659, 880, 1319].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.09);
      gain.gain.setValueAtTime(0.0001, now + i * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.12, now + i * 0.09 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.09 + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.09);
      osc.stop(now + i * 0.09 + 0.36);
    });
  }

  /** Grito sombrio do VULTROX: grave, descendo, com eco de duas vozes. */
  public playVultroxGrito() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    for (const [tipo, f0, f1, vol, atraso] of [
      ['sawtooth', 220, 55, 0.16, 0],
      ['triangle', 330, 82, 0.1, 0.06],
      ['sawtooth', 147, 49, 0.12, 0.12],
    ] as [OscillatorType, number, number, number, number][]) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filtro = ctx.createBiquadFilter();
      filtro.type = 'lowpass'; filtro.frequency.value = 900;
      osc.type = tipo;
      osc.frequency.setValueAtTime(f0, now + atraso);
      osc.frequency.exponentialRampToValueAtTime(f1, now + atraso + 0.85);
      gain.gain.setValueAtTime(0.0001, now + atraso);
      gain.gain.exponentialRampToValueAtTime(vol, now + atraso + 0.09);
      gain.gain.exponentialRampToValueAtTime(0.001, now + atraso + 0.95);
      osc.connect(filtro); filtro.connect(gain); gain.connect(ctx.destination);
      osc.start(now + atraso); osc.stop(now + atraso + 1);
    }
  }

  /** Teleporte roxo do VULTROX: varredura aguda curta. */
  public playVultroxTeleporte() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1400, now);
    osc.frequency.exponentialRampToValueAtTime(180, now + 0.28);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(now); osc.stop(now + 0.32);
  }

  public playHurt() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(62, now + 0.14);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  public playSplash() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = 0.28;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.exp((-i / ctx.sampleRate) * 9);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(900, now);
    filter.frequency.exponentialRampToValueAtTime(340, now + dur);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
  }

  // Chiado da lava ao entrar nela (fritura curta, igual ao Minecraft).
  public playLavaSizzle() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = 0.55;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.exp((-i / ctx.sampleRate) * 5);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(1800, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
  }

  public playFallDamage() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(125, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.16);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.19);
  }

  public playCritHit() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    for (const [offset, f1, f2] of [
      [0, 320, 680],
      [0.05, 520, 190],
    ] as [number, number, number][]) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(f1, now + offset);
      osc.frequency.exponentialRampToValueAtTime(f2, now + offset + 0.09);
      gain.gain.setValueAtTime(0.14, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.1);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.11);
    }
  }

  public playShieldBlock() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.14);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  public playEat() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    for (let i = 0; i < 3; i++) {
      const t = now + i * 0.08;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(210 + i * 45, t);
      osc.frequency.exponentialRampToValueAtTime(110, t + 0.06);
      gain.gain.setValueAtTime(0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.065);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.07);
    }
  }

  public playChestOpen() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [392, 523.25, 659.25, 783.99];
    notes.forEach((f, i) => {
      const t = now + i * 0.055;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.23);
    });
  }

  /** Arco soltando a flecha: estalo da corda + assobio curto. */
  public playBowShoot() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.12);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
    const dur = 0.22;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * Math.exp((-i / ctx.sampleRate) * 14);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2400, now);
    filter.frequency.exponentialRampToValueAtTime(1100, now + dur);
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.07, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(filter); filter.connect(ng); ng.connect(ctx.destination);
    src.start(now);
  }

  /** Flecha cravando em bloco/escudo: toc seco. */
  public playArrowHit() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(120, now + 0.07);
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  /** Gemido de zumbi estilo Minecraft (sintetizado, original):
   *  voz grave arrastada com tremida. vol 0..1 pela distancia. */
  public playZombieGroan(vol = 1) {
    const ctx = this.ensureCtx();
    if (!ctx || vol <= 0.02) return;
    const now = ctx.currentTime;
    const base = 82 + Math.random() * 36;
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(base * 1.25, now);
    osc.frequency.exponentialRampToValueAtTime(base, now + 0.32);
    osc.frequency.exponentialRampToValueAtTime(base * 0.82, now + 0.72);
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 11 + Math.random() * 5;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = base * 0.16;
    lfo.connect(lfoGain); lfoGain.connect(osc.frequency);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass'; filter.frequency.value = 520; filter.Q.value = 2.2;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.14 * vol, now + 0.09);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.78);
    osc.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
    osc.start(now); lfo.start(now); osc.stop(now + 0.8); lfo.stop(now + 0.8);
  }

  /** Osso chacoalhando do esqueleto: cliques secos filtrados. */
  public playSkeletonRattle(vol = 1) {
    const ctx = this.ensureCtx();
    if (!ctx || vol <= 0.02) return;
    const now = ctx.currentTime;
    const cliques = 3 + Math.floor(Math.random() * 3);
    for (let i = 0; i < cliques; i++) {
      const t = now + i * (0.07 + Math.random() * 0.05);
      const dur = 0.045;
      const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let j = 0; j < ch.length; j++) ch[j] = (Math.random() * 2 - 1) * Math.exp((-j / ctx.sampleRate) * 90);
      const src = ctx.createBufferSource(); src.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass'; filter.frequency.value = 1700 + Math.random() * 1400; filter.Q.value = 5;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.16 * vol, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
      src.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
      src.start(t);
    }
  }

  /** Chiado da aranha. */
  public playSpiderHiss(vol = 1) {
    const ctx = this.ensureCtx();
    if (!ctx || vol <= 0.02) return;
    const now = ctx.currentTime;
    const dur = 0.4;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) {
      const t = i / ctx.sampleRate;
      ch[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * Math.min(1, t / dur)) * 0.7;
    }
    const src = ctx.createBufferSource(); src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass'; filter.frequency.value = 3200;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.07 * vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
    src.start(now);
  }

  /** Mob apanhou: gemido curto do zumbi / osso do esqueleto. */
  public playMobHurt(kind: string, vol = 1) {
    if (kind === 'skeleton') this.playSkeletonRattle(Math.min(1, vol * 1.1));
    else if (kind === 'spider') this.playSpiderHiss(vol);
    else if (kind === 'zombie') this.playZombieGroan(Math.min(1, vol * 0.85));
  }

  /** Mob morreu: gemido caindo / ossos desmontando. */
  public playMobDeath(kind: string, vol = 1) {
    const ctx = this.ensureCtx();
    if (!ctx || vol <= 0.02) return;
    if (kind === 'skeleton') { this.playSkeletonRattle(vol); return; }
    if (kind === 'spider') { this.playSpiderHiss(vol); return; }
    if (kind !== 'zombie') return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.65);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass'; filter.frequency.value = 460;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.15 * vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
    osc.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
    osc.start(now); osc.stop(now + 0.72);
  }

  public playVehicleBump(strength = 1) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const vol = Math.min(0.24, 0.08 + strength * 0.07);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(118, now);
    osc.frequency.exponentialRampToValueAtTime(44, now + 0.14);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.16);
  }
}

export const soundEngine = new SoundEngine();

