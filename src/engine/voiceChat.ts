import type { PlayerState } from '../shared/types.ts';

export interface VoiceSignalPayload {
  sdp?: RTCSessionDescriptionInit;
  candidate?: RTCIceCandidateInit;
}

interface PeerEntry {
  pc: RTCPeerConnection;
  audioEl: HTMLAudioElement;
  source: MediaStreamAudioSourceNode | null;
  gain: GainNode;
  panner: StereoPannerNode;
  makingOffer: boolean;
}

const RTC_CONFIG: RTCConfiguration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ],
};

const MAX_VOICE_DISTANCE = 28;

/** Ambiente de quem está falando/ouvindo: muda o efeito da voz sozinho. */
export type VoiceEnvironment = 'normal' | 'caverna' | 'agua';

interface VoiceFxChain {
  input: GainNode;
  lowpass: BiquadFilterNode;
  dry: GainNode;
  convolver: ConvolverNode;
  wet: GainNode;
}
const FULL_VOLUME_DISTANCE = 4;

export class ProximityVoiceManager {
  private ctx: AudioContext | null = null;
  private localStream: MediaStream | null = null;
  private analyser: AnalyserNode | null = null;
  private analyserBins: Uint8Array<ArrayBuffer> | null = null;
  private peers = new Map<string, PeerEntry>();
  // Efeito de ambiente da voz (pedido do Gilberto): na caverna a voz
  // ganha eco/reverb; embaixo d'água fica abafada; fora disso, normal.
  // Vale para a voz que chega (quem fala com ele) e para a voz que sai
  // (a dele, processada antes de enviar). Leve: um filtro + um reverb
  // curtinho por cadeia, sem atrasar a voz. Para todos os celulares.
  private environment: VoiceEnvironment = 'normal';
  private fxIn: VoiceFxChain | null = null;
  private fxOut: VoiceFxChain | null = null;
  private fxOutDest: MediaStreamAudioDestinationNode | null = null;
  private micSource: MediaStreamAudioSourceNode | null = null;
  private updateCounter = 0;

  public active = false;
  // Configuracao do jogador: chat de voz desativado = microfone
  // nem liga (sem pedir permissao) e nao ouve os outros.
  public permitido = true;

  public setPermitido(on: boolean) {
    this.permitido = on;
    if (!on) {
      this.stop();
      for (const [, entry] of this.peers) {
        try { entry.source?.disconnect(); } catch { /* fechando */ }
        try { entry.pc.close(); } catch { /* fechando */ }
        entry.audioEl.srcObject = null;
      }
      this.peers.clear();
      this.nearbySpeakers = [];
    }
  }
  public speaking = false;
  public nearbySpeakers: { id: string; name: string; distance: number }[] = [];

  private localId: string | null = null;
  private onSendSignal: (targetId: string, signal: VoiceSignalPayload) => void;
  private onStatusChange: (active: boolean, speaking: boolean) => void;
  private lastSpokeAt = 0;

  constructor(
    onSendSignal: (targetId: string, signal: VoiceSignalPayload) => void,
    onStatusChange: (active: boolean, speaking: boolean) => void,
  ) {
    this.onSendSignal = onSendSignal;
    this.onStatusChange = onStatusChange;
  }

  /** Resposta de impulso curtinha (1,8 s) para o eco de caverna. */
  private makeCaveImpulse(ctx: AudioContext): AudioBuffer {
    const rate = ctx.sampleRate;
    const len = Math.floor(rate * 1.8);
    const buffer = ctx.createBuffer(2, len, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        const t = i / len;
        // Eco que some aos poucos, com umas repetições de pedra.
        const echo = 0.55 * Math.exp(-t * 4.2) + 0.3 * Math.exp(-Math.abs(t - 0.18) * 22) + 0.18 * Math.exp(-Math.abs(t - 0.42) * 26);
        data[i] = (Math.random() * 2 - 1) * echo;
      }
    }
    return buffer;
  }

  private makeFxChain(ctx: AudioContext, destination: AudioNode): VoiceFxChain {
    const input = ctx.createGain();
    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 18000;
    const dry = ctx.createGain();
    dry.gain.value = 1;
    const convolver = ctx.createConvolver();
    convolver.buffer = this.makeCaveImpulse(ctx);
    const wet = ctx.createGain();
    wet.gain.value = 0;
    input.connect(lowpass);
    lowpass.connect(dry);
    dry.connect(destination);
    lowpass.connect(convolver);
    convolver.connect(wet);
    wet.connect(destination);
    const chain = { input, lowpass, dry, convolver, wet };
    this.applyEnvironmentToChain(chain, ctx);
    return chain;
  }

  private applyEnvironmentToChain(chain: VoiceFxChain, ctx: AudioContext) {
    const now = ctx.currentTime;
    // Caverna: eco de pedra. Água: abafado (corta o agudo). Normal: limpo.
    const cfg =
      this.environment === 'caverna'
        ? { freq: 6500, dry: 0.85, wet: 0.5 }
        : this.environment === 'agua'
          ? { freq: 420, dry: 0.95, wet: 0.06 }
          : { freq: 18000, dry: 1, wet: 0 };
    chain.lowpass.frequency.setTargetAtTime(cfg.freq, now, 0.12);
    chain.dry.gain.setTargetAtTime(cfg.dry, now, 0.12);
    chain.wet.gain.setTargetAtTime(cfg.wet, now, 0.12);
  }

  /** O motor chama isto conforme o lugar: caverna, embaixo d'água ou normal. */
  public setEnvironment(env: VoiceEnvironment) {
    if (env === this.environment) return;
    this.environment = env;
    if (!this.ctx) return;
    if (this.fxIn) this.applyEnvironmentToChain(this.fxIn, this.ctx);
    if (this.fxOut) this.applyEnvironmentToChain(this.fxOut, this.ctx);
  }

  public getEnvironment(): VoiceEnvironment {
    return this.environment;
  }

  /** Stream que vai para os outros: a voz já com o efeito do ambiente. */
  private streamParaEnviar(): MediaStream | null {
    return this.fxOutDest?.stream ?? this.localStream;
  }

  private ensureAudioContext(): AudioContext | null {
    if (!this.ctx && typeof window !== 'undefined') {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public async toggle(): Promise<boolean> {
    if (this.active) {
      this.stop();
      return false;
    }
    return this.start();
  }

  public async start(): Promise<boolean> {
    if (!this.permitido) return false;
    if (this.active) return true;
    if (!navigator.mediaDevices?.getUserMedia) {
      return false;
    }
    try {
      // Captura CRUA, sem filtros: com echoCancellation/noiseSuppression
      // o Android trata a captura como ligação de voz e MUTA o som do
      // jogo (lição do Apex Drop BR). Sem filtro, o jogo continua
      // tocando junto com a voz.
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
        video: false,
      });
      this.localStream = stream;
      const ctx = this.ensureAudioContext();
      if (ctx) {
        const src = ctx.createMediaStreamSource(stream);
        this.micSource = src;
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        src.connect(analyser);
        this.analyser = analyser;
        this.analyserBins = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
        // Voz que sai passa pelo efeito do ambiente antes de enviar.
        try {
          this.fxOutDest = ctx.createMediaStreamDestination();
          this.fxOut = this.makeFxChain(ctx, this.fxOutDest);
          src.connect(this.fxOut.input);
        } catch {
          this.fxOut = null;
          this.fxOutDest = null;
        }
      }
      this.active = true;
      this.speaking = false;
      this.onStatusChange(true, false);

      const enviar = this.streamParaEnviar() ?? stream;
      for (const [, peer] of this.peers) {
        // Sem duplicar sender ao religar o microfone.
        const jaTem = peer.pc.getSenders().some((sd) => sd.track && sd.track.kind === 'audio');
        if (jaTem) continue;
        for (const track of enviar.getAudioTracks()) {
          peer.pc.addTrack(track, enviar);
        }
      }
      return true;
    } catch {
      this.active = false;
      this.speaking = false;
      this.onStatusChange(false, false);
      return false;
    }
  }

  public stop() {
    this.active = false;
    this.speaking = false;
    // Tira a voz dos peers e libera o stream: desligar é desligar
    // (o Android solta o microfone e o som do jogo volta ao normal).
    for (const [, peer] of this.peers) {
      for (const sender of peer.pc.getSenders()) {
        try { peer.pc.removeTrack(sender); } catch { /* peer fechando */ }
      }
    }
    if (this.localStream) {
      for (const track of this.localStream.getTracks()) {
        track.stop();
      }
      this.localStream = null;
    }
    this.analyser = null;
    this.analyserBins = null;
    try { this.micSource?.disconnect(); } catch { /* já desligado */ }
    this.micSource = null;
    this.fxOut = null;
    this.fxOutDest = null;
    this.onStatusChange(false, false);
  }

  public setLocalId(id: string | null) {
    this.localId = id;
  }

  private getOrCreatePeer(remoteId: string): PeerEntry | null {
    const existing = this.peers.get(remoteId);
    if (existing) return existing;

    const ctx = this.ensureAudioContext();
    if (!ctx) return null;

    const pc = new RTCPeerConnection(RTC_CONFIG);
    const gain = ctx.createGain();
    gain.gain.value = 0;
    const panner = ctx.createStereoPanner();
    panner.pan.value = 0;
    gain.connect(panner);
    if (!this.fxIn) this.fxIn = this.makeFxChain(ctx, ctx.destination);
    panner.connect(this.fxIn.input);

    // Muted hidden <audio> keeps Chrome decoding incoming WebRTC RTP audio streams
    const audioEl = document.createElement('audio');
    audioEl.autoplay = true;
    audioEl.muted = true;
    audioEl.setAttribute('playsinline', 'true');

    const entry: PeerEntry = {
      pc,
      audioEl,
      source: null,
      gain,
      panner,
      makingOffer: false,
    };

    const enviar = this.streamParaEnviar();
    if (enviar) {
      for (const track of enviar.getAudioTracks()) {
        pc.addTrack(track, enviar);
      }
    }

    pc.onnegotiationneeded = async () => {
      try {
        entry.makingOffer = true;
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        if (pc.localDescription) {
          this.onSendSignal(remoteId, { sdp: pc.localDescription.toJSON() });
        }
      } catch {
        // Ignore transient negotiation race
      } finally {
        entry.makingOffer = false;
      }
    };

    pc.onicecandidate = (ev) => {
      if (ev.candidate) {
        this.onSendSignal(remoteId, { candidate: ev.candidate.toJSON() });
      }
    };

    pc.ontrack = (ev) => {
      const stream = ev.streams[0] || new MediaStream([ev.track]);
      audioEl.srcObject = stream;
      audioEl.play().catch(() => {});
      try {
        entry.source?.disconnect();
        const src = ctx.createMediaStreamSource(stream);
        src.connect(entry.gain);
        entry.source = src;
      } catch {
        // Fallback: unmute HTML audio element if MediaStreamAudioSource fails
        audioEl.muted = false;
      }
    };

    this.peers.set(remoteId, entry);
    return entry;
  }

  public syncPeers(remotePlayers: Map<string, PlayerState>) {
    if (!this.permitido) return;
    // Cleanup departed players
    for (const [pid, entry] of this.peers.entries()) {
      if (!remotePlayers.has(pid)) {
        entry.source?.disconnect();
        entry.gain.disconnect();
        entry.panner.disconnect();
        entry.pc.close();
        entry.audioEl.srcObject = null;
        this.peers.delete(pid);
      }
    }

    // Only establish peers when someone is using voice (local or remote)
    for (const [pid, p] of remotePlayers.entries()) {
      if (this.active || p.voiceActive) {
        const existed = this.peers.has(pid);
        const peer = this.getOrCreatePeer(pid);
        if (peer && !existed && this.localId && this.localId < pid && this.streamParaEnviar()) {
          // Deterministic polite/impolite offerer order prevents glare
          peer.pc.createOffer()
            .then((offer) => peer.pc.setLocalDescription(offer))
            .then(() => {
              if (peer.pc.localDescription) {
                this.onSendSignal(pid, { sdp: peer.pc.localDescription.toJSON() });
              }
            })
            .catch(() => {});
        }
      }
    }
  }

  public async handleSignal(fromId: string, signal: VoiceSignalPayload) {
    if (!this.permitido) return;
    const peer = this.getOrCreatePeer(fromId);
    if (!peer) return;
    const { pc } = peer;

    try {
      if (signal.sdp) {
        const desc = new RTCSessionDescription(signal.sdp);
        const polite = !this.localId || this.localId > fromId;
        const offerCollision =
          desc.type === 'offer' && (peer.makingOffer || pc.signalingState !== 'stable');
        if (offerCollision && !polite) {
          return;
        }
        await pc.setRemoteDescription(desc);
        if (desc.type === 'offer') {
          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);
          if (pc.localDescription) {
            this.onSendSignal(fromId, { sdp: pc.localDescription.toJSON() });
          }
        }
      } else if (signal.candidate) {
        await pc.addIceCandidate(new RTCIceCandidate(signal.candidate));
      }
    } catch {
      // Ignore stale ICE / SDP errors
    }
  }

  public update(
    listenerX: number,
    listenerY: number,
    listenerZ: number,
    listenerYaw: number,
    remotePlayers: Map<string, PlayerState>,
  ) {
    // 1. Detect local voice activity
    if (this.active && this.analyser && this.analyserBins) {
      this.analyser.getByteFrequencyData(this.analyserBins);
      let sum = 0;
      for (let i = 0; i < this.analyserBins.length; i++) {
        sum += this.analyserBins[i];
      }
      const avg = sum / this.analyserBins.length;
      const now = performance.now();
      if (avg > 12) {
        this.lastSpokeAt = now;
      }
      const isSpeaking = now - this.lastSpokeAt < 380;
      if (isSpeaking !== this.speaking) {
        this.speaking = isSpeaking;
        this.onStatusChange(this.active, this.speaking);
      }
    }

    // 2. Spatial proximity gain + stereo pan for all remote peers.
    // Espaçado de 3 em 3 frames: o volume/pan anda suave do mesmo
    // jeito (setTargetAtTime) e sobra CPU em qualquer celular.
    this.updateCounter++;
    if (this.updateCounter % 3 !== 0) return;
    const nearby: { id: string; name: string; distance: number }[] = [];
    const rightX = Math.cos(listenerYaw);
    const rightZ = -Math.sin(listenerYaw);

    for (const [pid, player] of remotePlayers.entries()) {
      const dx = player.x - listenerX;
      const dy = player.y - listenerY;
      const dz = player.z - listenerZ;
      const dist = Math.hypot(dx, dy, dz);

      if (player.speaking && dist <= MAX_VOICE_DISTANCE) {
        nearby.push({ id: pid, name: player.name, distance: Math.round(dist) });
      }

      const peer = this.peers.get(pid);
      if (peer && this.ctx) {
        let vol = 0;
        if (dist <= FULL_VOLUME_DISTANCE) {
          vol = 1;
        } else if (dist < MAX_VOICE_DISTANCE) {
          const t = 1 - (dist - FULL_VOLUME_DISTANCE) / (MAX_VOICE_DISTANCE - FULL_VOLUME_DISTANCE);
          vol = t * t;
        }
        const horizLen = Math.max(0.01, Math.hypot(dx, dz));
        const pan = Math.max(-0.9, Math.min(0.9, (dx * rightX + dz * rightZ) / horizLen));

        peer.gain.gain.setTargetAtTime(vol, this.ctx.currentTime, 0.08);
        peer.panner.pan.setTargetAtTime(pan, this.ctx.currentTime, 0.08);
        if (peer.audioEl && !peer.source) {
          peer.audioEl.volume = vol;
        }
      }
    }

    this.nearbySpeakers = nearby;
  }

  public dispose() {
    this.stop();
    for (const [, entry] of this.peers) {
      entry.source?.disconnect();
      entry.gain.disconnect();
      entry.panner.disconnect();
      entry.pc.close();
      entry.audioEl.srcObject = null;
    }
    this.peers.clear();
    this.fxIn = null;
    this.fxOut = null;
    this.fxOutDest = null;
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
