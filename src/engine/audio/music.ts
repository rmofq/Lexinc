import { mulberry32 } from "../rng";

export type MusicState = "IDLE" | "TRACK" | "INTERLUDE" | "TRANSITION";

export interface MoodParams {
  readonly baseFreq: number;
  readonly scale: readonly number[];
  readonly bpm: number;
  readonly oscType: OscillatorType;
  readonly reverb: boolean;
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
  readonly currentTrack: string | null;
  readonly secondsRemaining: number;
  readonly shuffleBag: string[];
  readonly volume: number;
  readonly muted: boolean;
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

  private state: MusicState = "IDLE";
  private bag: number[] = [];
  private bagIndex: number = 0;
  private prevTrack: number | null = null;
  private currentTrackIndex: number | null = null;
  private layer: number = 0;
  private planetId: string | null = null;
  private segmentStart: number = 0;
  private segmentDuration: number = 0;

  constructor(config: MusicConfig, now: () => number, seed: number) {
    this.config = config;
    this.now = now;
    this.bag = shuffleBag(seed, config.playlist.length);
  }

  getState(): MusicState {
    return this.state;
  }

  getLayer(): number {
    return this.layer;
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
    this.segmentStart = 0;
    this.segmentDuration = 0;
    const actions: SchedulerActions = {};
    // Fresh save: first segment is always Three_Wooden_Tiles.mp3 (index 0)
    this.currentTrackIndex = 0;
    this.prevTrack = 0;
    this.bag = shuffleBag(Date.now(), this.config.playlist.length - 1);
    // Map bag indices 0..3 to track indices 1..4
    this.bag = this.bag.map((i) => i + 1);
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

  tick(now: number): SchedulerActions | null {
    if (this.state === "IDLE") return null;
    const remaining = this.segmentStart + this.segmentDuration - now;
    if (remaining > this.config.crossfadeSeconds) return null;
    if (remaining > 0) return null;
    const actions: SchedulerActions = {};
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

  getNow(): number {
    return this.now();
  }

  private nextTrackIndex(): number {
    const count = this.config.playlist.length;
    if (this.bagIndex >= this.bag.length) {
      this.bag = shuffleBag(Date.now(), count);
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

  private nextInterludeDuration(): number {
    const span = this.config.interludeMaxSeconds - this.config.interludeMinSeconds;
    return this.config.interludeMinSeconds + mulberry32(Date.now())() * span;
  }
}

interface AudioBoundaries {
  mp3Gain: GainNode;
  synthGain: GainNode;
  musicGain: GainNode;
}

class AudioBufferCache {
  private cache = new Map<string, AudioBuffer>();
  private pending = new Map<string, Promise<AudioBuffer>>();

  async load(ctx: AudioContext, url: string): Promise<AudioBuffer> {
    const cached = this.cache.get(url);
    if (cached) return cached;
    const pending = this.pending.get(url);
    if (pending) return pending;
    const promise = (async () => {
      const res = await fetch(url);
      const ab = await res.arrayBuffer();
      const buf = await ctx.decodeAudioData(ab);
      this.cache.set(url, buf);
      this.pending.delete(url);
      return buf;
    })();
    this.pending.set(url, promise);
    return promise;
  }
}

class MusicEngine {
  private ctx: AudioContext | null = null;
  private cache = new AudioBufferCache();
  private musicGain: GainNode | null = null;
  private mp3Gain: GainNode | null = null;
  private synthGain: GainNode | null = null;
  private currentSource: AudioBufferSourceNode | null = null;
  private volume = 0.5;
  private muted = false;
  private interludeVoices: (AudioBufferSourceNode | OscillatorNode)[] = [];
  private interludeGains: GainNode[] = [];
  private interludeStopTimeout: number | null = null;

  private ensureContext(): AudioContext | null {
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

  stopCurrent(): void {
    if (this.currentSource) {
      try {
        this.currentSource.stop();
      } catch { /* ignore */ }
      this.currentSource = null;
    }
  }

  async playTrack(url: string, onEnd: () => void): Promise<void> {
    this.stopCurrent();
    const ctx = this.ensureContext();
    if (!ctx) return;
    const graph = this.ensureGraph();
    if (!graph) return;
    const source = ctx.createBufferSource();
    const gain = ctx.createGain();
    gain.connect(graph.mp3Gain);
    const buf = await this.cache.load(ctx, url);
    source.buffer = buf;
    source.loop = false;
    source.connect(gain);
    gain.gain.setValueAtTime(1, ctx.currentTime);
    this.currentSource = source;
    const startTime = ctx.currentTime;
    source.start(0);
    source.onended = () => {
      if (this.currentSource === source) {
        this.currentSource = null;
      }
      onEnd();
    };
    const crossfadeAt = startTime + buf.duration - 2.5;
    if (crossfadeAt > ctx.currentTime) {
      window.setTimeout(() => {
        this.startCrossfade(graph.mp3Gain, graph.synthGain, 2.5);
      }, (crossfadeAt - ctx.currentTime) * 1000);
    } else {
      this.startCrossfade(graph.mp3Gain, graph.synthGain, 2.5);
    }
  }

  startInterlude(duration: number, onEnd: () => void): void {
    this.stopCurrent();
    const ctx = this.ensureContext();
    if (!ctx) return;
    const graph = this.ensureGraph();
    if (!graph) return;
    this.scheduleInterlude(duration, graph.synthGain);
    const stopTimeout = window.setTimeout(() => {
      this.stopSynthVoices();
      onEnd();
    }, duration * 1000);
    this.interludeStopTimeout = stopTimeout;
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

  private startCrossfade(from: GainNode | null, to: GainNode | null, duration: number): void {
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

  private scheduleInterlude(duration: number, synthGain: GainNode): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const mood = LAYER_MOODS.get(0) ?? { baseFreq: 261.63, scale: [261.63], bpm: 72, oscType: "sine", reverb: false };
    const rng = mulberry32(Date.now());
    const beat = 60 / mood.bpm;
    let t = ctx.currentTime;
    let count = 0;
    const maxVoices = 40;
    while (t < duration + ctx.currentTime && count < maxVoices) {
      const freq = mood.scale[Math.floor(rng() * mood.scale.length)];
      const noteDur = beat * (0.5 + rng() * 0.5);
      const start = t;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = mood.oscType;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0, start);
      gain.gain.exponentialRampToValueAtTime(0.04, start + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, start + noteDur);
      osc.connect(gain);
      gain.connect(synthGain);
      osc.start(start);
      osc.stop(start + noteDur);
      this.interludeVoices.push(osc);
      this.interludeGains.push(gain);
      count++;
      t += beat * (0.25 + rng() * 0.5);
      if (this.interludeVoices.length > 8) {
        const old = this.interludeVoices.shift();
        if (old) {
          try {
            old.stop();
          } catch { /* ignore */ }
        }
        this.interludeGains.shift();
      }
    }
  }

  getDebugState(): { volume: number; muted: boolean } {
    return { volume: this.volume, muted: this.muted };
  }
}

export class Music {
  private scheduler: MusicScheduler;
  private engine: MusicEngine;
  private boundOnTrackEnd: (() => void) | null = null;
  private boundOnInterludeEnd: (() => void) | null = null;

  constructor(config: MusicConfig = DEFAULT_CONFIG) {
    this.scheduler = new MusicScheduler(config, () => performance.now(), Date.now());
    this.engine = new MusicEngine();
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

  freshStart(): void {
    const actions = this.scheduler.freshStart();
    this.applyActions(actions);
    this.startCurrentSegment();
  }

  getDebugState(): DebugState {
    const sched = this.scheduler;
    const eng = this.engine.getDebugState();
    return {
      state: sched.getState(),
      layer: sched.getLayer(),
      currentTrack: sched.getCurrentTrack(),
      secondsRemaining: sched.getSecondsRemaining(),
      shuffleBag: sched.getShuffleBag(),
      volume: eng.volume,
      muted: eng.muted,
    };
  }

  tick(now: number): void {
    const actions = this.scheduler.tick(now);
    if (actions) this.applyActions(actions);
  }

  private applyActions(actions: SchedulerActions): void {
    if (actions.stop) this.engine.stopCurrent();
    if (actions.playTrack !== undefined) {
      const url = this.scheduler.getCurrentTrack();
      if (url) {
        this.boundOnTrackEnd = () => {
          const next = this.scheduler.tick(this.scheduler.getNow());
          if (next) this.applyActions(next);
        };
        this.engine.playTrack(url, this.boundOnTrackEnd);
      }
    }
    if (actions.playInterlude) {
      this.boundOnInterludeEnd = () => {
        const next = this.scheduler.tick(this.scheduler.getNow());
        if (next) this.applyActions(next);
      };
      this.engine.startInterlude(actions.playInterlude.duration, this.boundOnInterludeEnd);
    }
  }

  private startCurrentSegment(): void {
    const url = this.scheduler.getCurrentTrack();
    if (url) {
      this.boundOnTrackEnd = () => {
        const next = this.scheduler.tick(this.scheduler.getNow());
        if (next) this.applyActions(next);
      };
      this.engine.playTrack(url, this.boundOnTrackEnd);
    }
  }
}

export { MusicScheduler };
export const music = new Music(DEFAULT_CONFIG);
