import { mulberry32 } from "../rng";

export type MusicState = "IDLE" | "TRACK" | "INTERLUDE" | "TRANSITION";

export interface MoodParams {
  readonly baseFreq: number;
  readonly scale: readonly number[];
  readonly bpm: number;
  readonly oscType: OscillatorType;
  readonly reverb: boolean;
  readonly wet: number;
}

export interface MusicConfig {
  readonly playlist: readonly string[];
  readonly layerMoods: ReadonlyMap<number, MoodParams>;
  readonly crossfadeSeconds: number;
  readonly interludeMinSeconds: number;
  readonly interludeMaxSeconds: number;
}

export interface DebugState {
  readonly state: MusicState;
  readonly layer: number;
  readonly planetId: string | null;
  readonly currentTrack: string | null;
  readonly secondsRemaining: number;
  readonly shuffleBag: string[];
  readonly volume: number;
  readonly muted: boolean;
  readonly audioState: string;
  readonly loudness: { playlistAverageRms: number; interludeTarget: number; perTrack: [string, number][] };
  readonly decodeStatus: Record<string, 'ok' | 'failed'>;
}

export function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const PLAYLIST: readonly string[] = [
  "/audio/Three_Wooden_Tiles.mp3",
  "/audio/Library_of_the_Unspoken.mp3",
  "/audio/Ink_And_Oak.mp3",
  "/audio/Calculated_Grace.mp3",
  "/audio/lexinc_ambient_library_loop.wav",
];

const CROSSFADE_SECONDS = 2.5;
const INTERLUDE_MIN_SECONDS = 120;
const INTERLUDE_MAX_SECONDS = 240;

const noteFreq = (name: string): number => {
  const notes: Record<string, number> = {
    C3: 130.81, Cs3: 138.59, D3: 146.83, Ds3: 155.56, E3: 164.81, F3: 174.61,
    Fs3: 185.00, G3: 196.00, Gs3: 207.65, A3: 220.00, As3: 233.08, B3: 246.94,
    C4: 261.63, Cs4: 277.18, D4: 293.66, Ds4: 311.13, E4: 329.63, F4: 349.23,
    Fs4: 369.99, G4: 392.00, Gs4: 415.30, A4: 440.00, As4: 466.16, B4: 493.88,
    C5: 523.25, Cs5: 554.37, D5: 587.33, Ds5: 622.25, E5: 659.25, F5: 698.46,
    Fs5: 739.99, G5: 783.99, Gs5: 830.61, A5: 880.00, As5: 932.33, B5: 987.77,
  };
  return notes[name] ?? 261.63;
};

const LAYER_MOODS: ReadonlyMap<number, MoodParams> = new Map([
  [
    0,
    {
      baseFreq: noteFreq("C4"),
      scale: [noteFreq("C4"), noteFreq("D4"), noteFreq("E4"), noteFreq("G4"), noteFreq("A4")],
      bpm: 72,
      oscType: "sine",
      reverb: false,
      wet: 0,
    },
  ],
  [
    1,
    {
      baseFreq: noteFreq("D4"),
      scale: [noteFreq("D4"), noteFreq("E4"), noteFreq("Fs4"), noteFreq("Gs4"), noteFreq("A4"), noteFreq("B4"), noteFreq("Cs5")],
      bpm: 80,
      oscType: "triangle",
      reverb: true,
      wet: 0.15,
    },
  ],
  [
    2,
    {
      baseFreq: noteFreq("D4"),
      scale: [noteFreq("D4"), noteFreq("E4"), noteFreq("F4"), noteFreq("G4"), noteFreq("A4"), noteFreq("B4"), noteFreq("C5")],
      bpm: 96,
      oscType: "square",
      reverb: true,
      wet: 0.2,
    },
  ],
  [
    3,
    {
      baseFreq: noteFreq("A3"),
      scale: [noteFreq("A3"), noteFreq("B3"), noteFreq("C4"), noteFreq("D4"), noteFreq("E4"), noteFreq("F4"), noteFreq("G4")],
      bpm: 66,
      oscType: "sine",
      reverb: true,
      wet: 0.6,
    },
  ],
  [
    4,
    {
      baseFreq: noteFreq("E3"),
      scale: [noteFreq("E3"), noteFreq("F3"), noteFreq("G3"), noteFreq("A3"), noteFreq("B3"), noteFreq("C4"), noteFreq("D4")],
      bpm: 88,
      oscType: "sawtooth",
      reverb: false,
      wet: 0,
    },
  ],
  [
    5,
    {
      baseFreq: noteFreq("C4"),
      scale: [noteFreq("C4"), noteFreq("D4"), noteFreq("E4"), noteFreq("Fs4"), noteFreq("G4"), noteFreq("A4"), noteFreq("B4")],
      bpm: 70,
      oscType: "triangle",
      reverb: true,
      wet: 0.3,
    },
  ],
]);

const DEFAULT_CONFIG: MusicConfig = {
  playlist: PLAYLIST,
  layerMoods: LAYER_MOODS,
  crossfadeSeconds: CROSSFADE_SECONDS,
  interludeMinSeconds: INTERLUDE_MIN_SECONDS,
  interludeMaxSeconds: INTERLUDE_MAX_SECONDS,
};

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function shuffleBag(seed: number, count: number): number[] {
  const bag: number[] = Array.from({ length: count }, (_, i) => i);
  const rng = mulberry32(seed);
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = bag[i];
    bag[i] = bag[j];
    bag[j] = tmp;
  }
  return bag;
}

export interface SchedulerActions {
  playTrack?: number;
  playInterlude?: { layer: number; planetId: string | null; duration: number };
  stop?: boolean;
}

class MusicScheduler {
  private readonly config: MusicConfig;
  private readonly now: () => number;
  private seed: number;

  private state: MusicState = "IDLE";
  private bag: number[] = [];
  private bagIndex: number = 0;
  private prevTrack: number | null = null;
  private currentTrackIndex: number | null = null;
  private layer: number = 0;
  private planetId: string | null = null;
  private segmentStart: number = 0;
  private segmentDuration: number = 0;
  private interludeCounter: number = 0;

  constructor(config: MusicConfig, now: () => number, seed: number) {
    this.config = config;
    this.now = now;
    this.seed = seed;
  }

  setSeed(seed: number): void {
    this.seed = seed;
  }

  getState(): MusicState {
    return this.state;
  }

  getLayer(): number {
    return this.layer;
  }

  getPlanetId(): string | null {
    return this.planetId;
  }

  getCurrentTrack(): string | null {
    if (this.currentTrackIndex === null) return null;
    return this.config.playlist[this.currentTrackIndex];
  }

  getSecondsRemaining(): number {
    const remaining = this.segmentStart + this.segmentDuration - this.now();
    return remaining > 0 ? remaining : 0;
  }

  getShuffleBag(): string[] {
    return this.bag.map((i) => this.config.playlist[i]);
  }

  freshStart(): SchedulerActions {
    this.state = "IDLE";
    this.bagIndex = 0;
    this.prevTrack = null;
    this.currentTrackIndex = null;
    this.segmentStart = this.now();
    this.segmentDuration = Infinity;
    this.interludeCounter = 0;
    const actions: SchedulerActions = {};
    this.currentTrackIndex = 0;
    this.prevTrack = 0;
    this.bag = shuffleBag(this.seed, this.config.playlist.length - 1).map((i) => i + 1);
    this.state = "TRACK";
    actions.playTrack = 0;
    return actions;
  }

  setLayer(layerId: number, planetId?: string): SchedulerActions {
    this.layer = layerId;
    this.planetId = planetId ?? null;
    const actions: SchedulerActions = {};
    if (this.state === "INTERLUDE") {
      actions.playInterlude = {
        layer: layerId,
        planetId: planetId ?? null,
        duration: this.nextInterludeDuration(),
      };
    }
    return actions;
  }

  forceInterlude(layerId: number, planetId: string | null = null, duration: number = 15): SchedulerActions | null {
    this.layer = layerId;
    this.planetId = planetId ?? null;
    this.state = "INTERLUDE";
    this.interludeCounter++;
    return {
      playInterlude: {
        layer: layerId,
        planetId: planetId ?? null,
        duration,
      },
    };
  }

  tick(now: number, force: boolean = false): SchedulerActions | null {
    if (this.state === "IDLE" || this.state === "TRANSITION") return null;
    if (!force) {
      const remaining = this.segmentStart + this.segmentDuration - now;
      if (remaining > this.config.crossfadeSeconds * 1000) return null;
      if (remaining > 0) return null;
    }
    const actions: SchedulerActions = {};
    if (this.state === "TRACK") {
      this.state = "INTERLUDE";
      this.interludeCounter++;
      actions.playInterlude = {
        layer: this.layer,
        planetId: this.planetId,
        duration: this.nextInterludeDuration(this.interludeCounter),
      };
    } else if (this.state === "INTERLUDE") {
      this.state = "TRACK";
      actions.playTrack = this.nextTrackIndex();
    }
    return actions;
  }

  skipToNext(): SchedulerActions {
    const actions: SchedulerActions = { stop: true };
    if (this.state === "TRACK") {
      this.state = "INTERLUDE";
      actions.playInterlude = {
        layer: this.layer,
        planetId: this.planetId,
        duration: this.nextInterludeDuration(),
      };
    } else if (this.state === "INTERLUDE") {
      this.state = "TRACK";
      actions.playTrack = this.nextTrackIndex();
    }
    return actions;
  }

  setSegmentDuration(duration: number): void {
    this.segmentStart = this.now();
    this.segmentDuration = duration;
  }

  setBagPosition(position: number): number | null {
    if (this.bag.length === 0) return null;
    const idx = clamp(position, 0, this.bag.length - 1);
    this.bagIndex = idx;
    const trackIndex = this.bag[idx];
    this.currentTrackIndex = trackIndex;
    this.prevTrack = trackIndex;
    return trackIndex;
  }

  getNow(): number {
    return this.now();
  }

  private nextTrackIndex(): number {
    const count = this.config.playlist.length;
    if (this.bagIndex >= this.bag.length) {
      this.bag = shuffleBag(hashSeed(`${this.seed}-reshuffle-${this.bag.length}`), count);
      this.bagIndex = 0;
    }
    let index = this.bag[this.bagIndex];
    this.bagIndex++;
    if (this.prevTrack !== null && index === this.prevTrack && this.bagIndex < this.bag.length) {
      const tmp = this.bag[this.bagIndex];
      this.bag[this.bagIndex] = index;
      this.bag[this.bagIndex - 1] = tmp;
      index = this.bag[this.bagIndex - 1];
    }
    this.prevTrack = index;
    this.currentTrackIndex = index;
    return index;
  }

  private nextInterludeDuration(interludeNum: number = 0): number {
    const span = this.config.interludeMaxSeconds - this.config.interludeMinSeconds;
    return this.config.interludeMinSeconds + mulberry32(this.hashForInterlude(interludeNum))() * span;
  }

  private hashForInterlude(interludeNum: number): number {
    return hashSeed(`${this.seed}-${this.layer}-${this.planetId ?? "g"}-${interludeNum}`);
  }
}

interface AudioBoundaries {
  mp3Gain: GainNode;
  synthGain: GainNode;
  musicGain: GainNode;
}

class AudioBufferCache {
  private cache = new Map<string, AudioBuffer>();
  private pending = new Map<string, Promise<AudioBuffer | null>>();
  private rmsCache = new Map<string, number>();
  private decodeStatus = new Map<string, 'ok' | 'failed'>();

  async load(ctx: AudioContext, url: string): Promise<AudioBuffer | null> {
    const cached = this.cache.get(url);
    if (cached) return cached;
    const pending = this.pending.get(url);
    if (pending) return pending;
    const promise = (async () => {
      const res = await fetch(url);
      if (!res.ok) {
        this.pending.delete(url);
        this.decodeStatus.set(url, 'failed');
        return null;
      }
      const ab = await res.arrayBuffer();
      let buf: AudioBuffer;
      try {
        buf = await ctx.decodeAudioData(ab);
      } catch (e) {
        this.pending.delete(url);
        this.decodeStatus.set(url, 'failed');
        return null;
      }
      this.cache.set(url, buf);
      this.decodeStatus.set(url, 'ok');
      this.pending.delete(url);
      this.rmsCache.set(url, this.computeRms(buf));
      return buf;
    })();
    this.pending.set(url, promise);
    return promise;
  }

  getRms(url: string): number | undefined {
    return this.rmsCache.get(url);
  }

  getDecodeStatus(): Record<string, 'ok' | 'failed'> {
    return Object.fromEntries(this.decodeStatus);
  }

  getPlaylistAverageRms(): number {
    if (this.rmsCache.size === 0) return 0.15;
    let sum = 0;
    for (const v of this.rmsCache.values()) sum += v;
    return sum / this.rmsCache.size;
  }

  getMeasured(): [string, number][] {
    return Array.from(this.rmsCache.entries());
  }

  private computeRms(buf: AudioBuffer): number {
    let sum = 0;
    let count = 0;
    for (let c = 0; c < buf.numberOfChannels; c++) {
      const data = buf.getChannelData(c);
      for (let i = 0; i < data.length; i++) {
        sum += data[i] * data[i];
        count++;
      }
    }
    return Math.sqrt(sum / Math.max(count, 1));
  }
}

class MusicEngine {
  private ctx: AudioContext | null = null;
  private readonly externalCtx: AudioContext | null;
  private cache = new AudioBufferCache();
  private musicGain: GainNode | null = null;
  private mp3Gain: GainNode | null = null;
  private synthGain: GainNode | null = null;
  private currentSource: AudioBufferSourceNode | null = null;
  private volume = 0.5;
  private muted = false;
  private interludeNodes: AudioNode[] = [];
  private interludeStopTimeout: number | null = null;
  private pendingTimers: ReturnType<typeof setTimeout>[] = [];
  private playlistAverageRms = 0;
  private interludeTarget = 0.15;

  constructor(externalCtx: AudioContext | null = null) {
    this.externalCtx = externalCtx;
  }

  private ensureContext(): AudioContext | null {
    if (this.externalCtx) return this.externalCtx;
    if (!this.ctx) {
      const AC =
        typeof window !== "undefined"
          ? (window.AudioContext ??
            (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext)
          : null;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private ensureGraph(): AudioBoundaries | null {
    const ctx = this.ensureContext();
    if (!ctx) return null;
    if (this.musicGain) {
      return { mp3Gain: this.mp3Gain!, synthGain: this.synthGain!, musicGain: this.musicGain };
    }
    this.musicGain = ctx.createGain();
    this.musicGain.connect(ctx.destination);
    this.mp3Gain = ctx.createGain();
    this.mp3Gain.connect(this.musicGain);
    this.synthGain = ctx.createGain();
    this.synthGain.connect(this.musicGain);
    this.updateMasterGain();
    return { mp3Gain: this.mp3Gain, synthGain: this.synthGain, musicGain: this.musicGain };
  }

  private updateMasterGain(): void {
    if (!this.musicGain || !this.ctx) return;
    this.musicGain.gain.cancelScheduledValues(this.ctx.currentTime);
    this.musicGain.gain.setValueAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime);
  }

  getVolume(): number {
    return this.volume;
  }

  isMuted(): boolean {
    return this.muted;
  }

  getMp3Gain(): GainNode | null {
    return this.mp3Gain;
  }

  getSynthGain(): GainNode | null {
    return this.synthGain;
  }

  setVolume(v: number): void {
    this.volume = clamp(v, 0, 1);
    this.ensureGraph();
    this.updateMasterGain();
  }

  setMuted(m: boolean): void {
    this.muted = m;
    this.ensureGraph();
    this.updateMasterGain();
  }

  unlock(): boolean {
    const ctx = this.ensureContext();
    if (!ctx) return false;
    const graph = this.ensureGraph();
    if (!graph) return false;
    return true;
  }

  getPlaylistAverageRms(): number {
    return this.playlistAverageRms;
  }

  getInterludeTarget(): number {
    return this.interludeTarget;
  }

  getLoudnessReport(): { playlistAverageRms: number; interludeTarget: number; perTrack: [string, number][] } {
    return {
      playlistAverageRms: this.playlistAverageRms,
      interludeTarget: this.interludeTarget,
      perTrack: this.cache.getMeasured(),
    };
  }

  private noteLoaded(url: string): void {
    const rms = this.cache.getRms(url);
    if (rms !== undefined) {
      this.playlistAverageRms = this.cache.getPlaylistAverageRms();
      const target = clamp(this.playlistAverageRms, 0.02, 0.4);
      this.interludeTarget = target;
      const ctx = this.ensureContext();
      if (this.synthGain && ctx) {
        this.synthGain.gain.cancelScheduledValues(ctx.currentTime);
        this.synthGain.gain.setValueAtTime(target, ctx.currentTime);
      }
    }
  }

  stopCurrent(): void {
    this.clearAllTimers();
    if (this.currentSource) {
      try {
        this.currentSource.stop();
      } catch { /* ignore */ }
      this.currentSource = null;
    }
    for (const node of this.interludeNodes) {
      try {
        if (node instanceof AudioBufferSourceNode || node instanceof OscillatorNode) {
          node.stop();
        }
      } catch { /* ignore */ }
      try {
        node.disconnect();
      } catch { /* ignore */ }
    }
    this.interludeNodes = [];
    this.stopSynthVoices();
  }

  private clearAllTimers(): void {
    for (const id of this.pendingTimers) {
      clearTimeout(id);
    }
    this.pendingTimers = [];
  }

  async playTrack(url: string, onEnd: () => void, onDecoded?: (duration: number) => void): Promise<void> {
    this.stopCurrent();
    const ctx = this.ensureContext();
    if (!ctx) return;
    const graph = this.ensureGraph();
    if (!graph) return;
    const source = ctx.createBufferSource();
    const gain = ctx.createGain();
    gain.connect(graph.mp3Gain);
    const buf = await this.cache.load(ctx, url);
    if (!buf) {
      onEnd();
      return;
    }
    this.noteLoaded(url);
    if (this.currentSource !== null) {
      return;
    }
    source.buffer = buf;
    source.loop = false;
    source.connect(gain);
    gain.gain.setValueAtTime(1, ctx.currentTime);
    this.currentSource = source;
    const startTime = ctx.currentTime;
    if (ctx.state === "suspended") {
      try {
        await ctx.resume();
      } catch {
        this.currentSource = null;
        return;
      }
    }
    try {
      source.start(0);
    } catch {
      this.currentSource = null;
      return;
    }
    onDecoded?.(buf.duration);
    source.onended = () => {
      if (this.currentSource === source) {
        this.currentSource = null;
      }
      onEnd();
    };
    const crossfadeSeconds = this.configCrossfade();
    const crossfadeAt = startTime + buf.duration - crossfadeSeconds;
    const crossfadeTimer = setTimeout(() => {
      this.stateTransition(graph.mp3Gain, graph.synthGain, crossfadeSeconds);
    }, Math.max(0, crossfadeAt - ctx.currentTime) * 1000);
    this.pendingTimers.push(crossfadeTimer);
  }

  private configCrossfade(): number {
    return CROSSFADE_SECONDS;
  }

  private stateTransition(from: GainNode | null, to: GainNode | null, duration: number): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    if (from) {
      from.gain.cancelScheduledValues(now);
      from.gain.setValueAtTime(from.gain.value, now);
      from.gain.exponentialRampToValueAtTime(0.001, now + duration);
    }
    if (to) {
      to.gain.cancelScheduledValues(now);
      to.gain.setValueAtTime(0.001, now);
      to.gain.exponentialRampToValueAtTime(1, now + duration);
    }
  }

  async startInterlude(seed: number, layerId: number, planetId: string | null, duration: number, onEnd: () => void): Promise<void> {
    this.stopCurrent();
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === "suspended") {
      try {
        await ctx.resume();
      } catch {
        return;
      }
    }
    const graph = this.ensureGraph();
    if (!graph) return;
    const mood = LAYER_MOODS.get(layerId) ?? { baseFreq: 261.63, scale: [261.63], bpm: 72, oscType: "sine", reverb: false, wet: 0 };
    const rng = mulberry32(seed);
    const now = ctx.currentTime;
    const beat = 60 / mood.bpm;
    const end = now + duration;

    const wet = mood.reverb ? mood.wet : 0;

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.value = layerId === 4 ? 3000 : layerId === 2 ? 2500 : 1800;
    lowpass.Q.value = 1;

    const convolver = ctx.createConvolver();
    convolver.buffer = this.generateImpulseResponse(ctx, 1.0 + wet);
    const dryGain = ctx.createGain();
    dryGain.gain.value = 1 - wet;
    const wetGain = ctx.createGain();
    wetGain.gain.value = wet;

    this.interludeNodes.push(lowpass, convolver, dryGain, wetGain);

    lowpass.connect(dryGain);
    dryGain.connect(graph.synthGain);
    lowpass.connect(wetGain);
    wetGain.connect(convolver);
    convolver.connect(graph.synthGain);

    const interludeTarget = this.interludeTarget;
    const scale = Array.from(mood.scale);
    const rootOffset = layerId === 5 && planetId ? hashSeed(planetId) % scale.length : 0;
    const oscType = layerId === 5 && planetId ? (hashSeed(`${planetId}-osc`) % 2 === 0 ? "sine" : mood.oscType) : mood.oscType;

    const chordTemplates: number[][] = [[0, 2, 4], [2, 4, 6], [3, 5, 0], [5, 2, 6]];

    const addVoice = (osc: OscillatorNode | AudioBufferSourceNode, gain: GainNode): void => {
      osc.connect(gain);
      gain.connect(lowpass);
      this.interludeNodes.push(osc, gain);
    };

    let t = now;
    let chordIdx = 0;
    while (t < end) {
      const chordDegrees = chordTemplates[chordIdx % 4];
      const chord = chordDegrees.map((d) => scale[(d + rootOffset) % scale.length]);
      const padDur = beat * 2;

      for (const f of chord) {
        for (let d = 0; d < 3; d++) {
          const detune = (d - 1) * 6;
          const osc = ctx.createOscillator();
          osc.type = oscType;
          osc.frequency.setValueAtTime(f * (1 + detune / 1200), t);
          osc.detune.setValueAtTime(detune, t);
          const g = ctx.createGain();
          g.gain.setValueAtTime(0, t);
          g.gain.exponentialRampToValueAtTime(interludeTarget * 0.025, t + 0.7);
          g.gain.exponentialRampToValueAtTime(interludeTarget * 0.012, t + padDur);
          osc.start(t);
          osc.stop(t + padDur);
          addVoice(osc, g);
        }
      }

      if (rng() < 0.7) {
        const pool = chordIdx % 2 === 0 ? chordDegrees : scale.map((_, i) => i);
        const degree = pool[Math.floor(rng() * pool.length)];
        const freq = scale[(degree + rootOffset) % scale.length];
        const noteDur = beat * (0.5 + rng());
        if (rng() < 0.85) {
          const mosc = ctx.createOscillator();
          mosc.type = layerId === 3 ? "sine" : oscType;
          mosc.frequency.setValueAtTime(freq, t);
          const mg = ctx.createGain();
          mg.gain.setValueAtTime(0, t);
          mg.gain.exponentialRampToValueAtTime(interludeTarget * 0.05, t + 0.02);
          mg.gain.exponentialRampToValueAtTime(0.001, t + noteDur);
          mosc.start(t);
          mosc.stop(t + noteDur);
          addVoice(mosc, mg);
        }
      }

      if (layerId === 2 && t % beat < 0.01) {
        const dosc = ctx.createOscillator();
        dosc.type = "sine";
        dosc.frequency.setValueAtTime(110, t);
        dosc.frequency.exponentialRampToValueAtTime(55, t + 0.15);
        const dg = ctx.createGain();
        dg.gain.setValueAtTime(interludeTarget * 0.1, t);
        dg.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
        dosc.start(t);
        dosc.stop(t + 0.2);
        addVoice(dosc, dg);
      }
      if (layerId === 4) {
        const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * 0.1));
        const nb = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = nb.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = rng() * 2 - 1;
        const nsrc = ctx.createBufferSource();
        nsrc.buffer = nb;
        const nf = ctx.createBiquadFilter();
        nf.type = "highpass";
        nf.frequency.value = 4000;
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(interludeTarget * 0.05, t);
        ng.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
        nsrc.connect(nf);
        nf.connect(ng);
        ng.connect(graph.synthGain);
        this.interludeNodes.push(nsrc, nf, ng);
        nsrc.start(t);
        nsrc.stop(t + 0.1);
      }
      if (layerId === 1 && rng() < 0.5) {
        const csc = ctx.createOscillator();
        csc.type = "sine";
        csc.frequency.setValueAtTime(scale[0], t);
        const cg = ctx.createGain();
        cg.gain.setValueAtTime(interludeTarget * 0.03, t);
        cg.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
        csc.connect(cg);
        cg.connect(lowpass);
        this.interludeNodes.push(csc, cg);
        csc.start(t);
        csc.stop(t + 0.05);
      }
      if (layerId === 3 && rng() < 0.3) {
        const bosc = ctx.createOscillator();
        bosc.type = "sine";
        bosc.frequency.setValueAtTime(scale[scale.length - 1] * 1.5, t);
        const bg = ctx.createGain();
        bg.gain.setValueAtTime(interludeTarget * 0.04, t);
        bg.gain.exponentialRampToValueAtTime(0.001, t + 1);
        bosc.connect(bg);
        bg.connect(lowpass);
        this.interludeNodes.push(bosc, bg);
        bosc.start(t);
        bosc.stop(t + 1);
      }

      t += beat;
      chordIdx++;
    }

    const crossfadeSeconds = CROSSFADE_SECONDS;
    const cfStart = Math.max(now, end - crossfadeSeconds);
    const cfTimer = setTimeout(() => {
      this.stateTransition(graph.synthGain, graph.mp3Gain, crossfadeSeconds);
    }, (cfStart - now) * 1000);
    const stopTimer = setTimeout(() => {
      this.stopInterludeGraph();
      onEnd();
    }, duration * 1000);
    this.pendingTimers.push(cfTimer, stopTimer);
  }

  private stopInterludeGraph(): void {
    for (const node of this.interludeNodes) {
      try {
        if (node instanceof AudioBufferSourceNode || node instanceof OscillatorNode) {
          node.stop();
        }
      } catch { /* ignore */ }
      try {
        node.disconnect();
      } catch { /* ignore */ }
    }
    this.interludeNodes = [];
    this.stopSynthVoices();
  }

  private stopSynthVoices(): void {
    for (const v of this.interludeVoices) {
      try {
        v.stop();
      } catch { /* ignore */ }
    }
    this.interludeVoices = [];
    for (const g of this.interludeGains) {
      try {
        g.disconnect();
      } catch { /* ignore */ }
    }
    this.interludeGains = [];
  }

  private interludeVoices: (AudioBufferSourceNode | OscillatorNode)[] = [];
  private interludeGains: GainNode[] = [];

  private generateImpulseResponse(ctx: AudioContext, duration: number): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const length = Math.max(1, Math.floor(sampleRate * duration));
    const buf = ctx.createBuffer(2, length, sampleRate);
    const decay = 1 / length;
    for (let c = 0; c < 2; c++) {
      const data = buf.getChannelData(c);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i * decay);
      }
    }
    return buf;
  }

  getDebugState(): { volume: number; muted: boolean; audioState: string; decodeStatus: Record<string, 'ok' | 'failed'> } {
    return {
      volume: this.volume,
      muted: this.muted,
      audioState: this.ctx ? this.ctx.state : "unavailable",
      decodeStatus: this.cache.getDecodeStatus(),
    };
  }

  getDecodeStatus(): Record<string, 'ok' | 'failed'> {
    return this.cache.getDecodeStatus();
  }
}

export class Music {
  private scheduler: MusicScheduler;
  private engine: MusicEngine;
  private seed: number;
  private boundOnTrackEnd: (() => void) | null = null;
  private boundOnInterludeEnd: (() => void) | null = null;

  constructor(config: MusicConfig = DEFAULT_CONFIG, seed: number = hashSeed("lexinc-music")) {
    this.seed = seed;
    this.scheduler = new MusicScheduler(config, () => performance.now(), seed);
    this.engine = new MusicEngine();
  }

  setSeed(seed: number): void {
    this.seed = seed;
    this.scheduler.setSeed(seed);
  }

  init(): void {
    this.engine.unlock();
  }

  unlock(): boolean {
    return this.engine.unlock();
  }

  setLayer(layerId: number, planetId?: string): void {
    const actions = this.scheduler.setLayer(layerId, planetId);
    this.applyActions(actions);
  }

  playInterludeNow(layerId: number, planetId?: string, duration: number = 15): void {
    const actions = this.scheduler.forceInterlude(layerId, planetId, duration);
    if (actions) this.applyActions(actions);
  }

  setVolume(v: number): void {
    this.engine.setVolume(v);
  }

  setMuted(m: boolean): void {
    this.engine.setMuted(m);
  }

  skipToNext(): void {
    const actions = this.scheduler.skipToNext();
    this.applyActions(actions);
  }

  prepare(): SchedulerActions {
    return this.scheduler.freshStart();
  }

  setBagPosition(position: number): void {
    this.scheduler.setBagPosition(position);
  }

  startPlayback(): void {
    const url = this.scheduler.getCurrentTrack();
    if (url) {
      this.scheduler.setSegmentDuration(Infinity);
      this.playTrackUrl(url);
    }
  }

  freshStart(): void {
    const actions = this.prepare();
    this.applyActions(actions);
    this.startCurrentSegment();
  }

  getDebugState(): DebugState {
    const sched = this.scheduler;
    const eng = this.engine.getDebugState();
    const loudness = this.engine.getLoudnessReport();
    return {
      state: sched.getState(),
      layer: sched.getLayer(),
      planetId: sched.getPlanetId(),
      currentTrack: sched.getCurrentTrack(),
      secondsRemaining: sched.getSecondsRemaining(),
      shuffleBag: sched.getShuffleBag(),
      volume: eng.volume,
      muted: eng.muted,
      audioState: eng.audioState,
      decodeStatus: eng.decodeStatus,
      loudness,
    };
  }

  getLoudnessReport() {
    return this.engine.getLoudnessReport();
  }

  tick(now: number): void {
    const actions = this.scheduler.tick(now);
    if (actions) this.applyActions(actions);
  }

  private applyActions(actions: SchedulerActions): void {
    if (actions.stop) this.engine.stopCurrent();
    if (actions.playTrack !== undefined) {
      const url = this.scheduler.getCurrentTrack();
      if (url) this.playTrackUrl(url);
    }
    if (actions.playInterlude) {
      this.scheduler.setSegmentDuration(actions.playInterlude.duration * 1000);
      const interludeSeed = hashSeed(`${this.seed}-${actions.playInterlude.layer}-${actions.playInterlude.planetId ?? "g"}`);
      this.boundOnInterludeEnd = () => {
        const next = this.scheduler.tick(this.scheduler.getNow(), true);
        if (next) this.applyActions(next);
      };
      this.engine.startInterlude(
        interludeSeed,
        actions.playInterlude.layer,
        actions.playInterlude.planetId,
        actions.playInterlude.duration,
        this.boundOnInterludeEnd,
      );
    }
  }

  private playTrackUrl(url: string): void {
    this.scheduler.setSegmentDuration(Infinity);
    this.boundOnTrackEnd = () => {
      const next = this.scheduler.tick(this.scheduler.getNow(), true);
      if (next) this.applyActions(next);
    };
    this.engine.playTrack(url, this.boundOnTrackEnd, (duration: number) => {
      this.scheduler.setSegmentDuration(duration * 1000);
    });
  }

  resumeFrom(position: number): void {
    const trackIndex = this.scheduler.setBagPosition(position);
    if (trackIndex === null) return;
    const url = this.scheduler.getCurrentTrack();
    if (url) this.playTrackUrl(url);
  }

  private startCurrentSegment(): void {
    const url = this.scheduler.getCurrentTrack();
    if (url) {
      this.scheduler.setSegmentDuration(Infinity);
      this.boundOnTrackEnd = () => {
        const next = this.scheduler.tick(this.scheduler.getNow(), true);
        if (next) this.applyActions(next);
      };
      this.engine.playTrack(url, this.boundOnTrackEnd, (duration: number) => {
        this.scheduler.setSegmentDuration(duration * 1000);
      });
    }
  }
}

export { MusicScheduler, MusicEngine };
export const music = new Music(DEFAULT_CONFIG);
