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
const FULL_VOLUME_DISTANCE = 4;

export class ProximityVoiceManager {
  private ctx: AudioContext | null = null;
  private localStream: MediaStream | null = null;
  private analyser: AnalyserNode | null = null;
  private analyserBins: Uint8Array<ArrayBuffer> | null = null;
  private peers = new Map<string, PeerEntry>();

  public active = false;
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
    if (this.active) return true;
    if (!navigator.mediaDevices?.getUserMedia) {
      return false;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
        video: false,
      });
      this.localStream = stream;
      const ctx = this.ensureAudioContext();
      if (ctx) {
        const src = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        src.connect(analyser);
        this.analyser = analyser;
        this.analyserBins = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
      }
      this.active = true;
      this.speaking = false;
      this.onStatusChange(true, false);

      for (const [, peer] of this.peers) {
        for (const track of stream.getAudioTracks()) {
          peer.pc.addTrack(track, stream);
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
    if (this.localStream) {
      for (const track of this.localStream.getTracks()) {
        track.stop();
      }
      this.localStream = null;
    }
    this.analyser = null;
    this.analyserBins = null;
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
    panner.connect(ctx.destination);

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

    if (this.localStream) {
      for (const track of this.localStream.getAudioTracks()) {
        pc.addTrack(track, this.localStream);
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
        if (peer && !existed && this.localId && this.localId < pid && this.localStream) {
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

    // 2. Spatial proximity gain + stereo pan for all remote peers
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
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
