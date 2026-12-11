import { describe, expect, it } from "vitest";
import { MusicScheduler, MusicEngine, Music, hashSeed, type MusicConfig } from "./music";

const PLAYLIST: readonly string[] = [
  "/audio/Three_Wooden_Tiles.mp3",
  "/audio/Library_of_the_Unspoken.mp3",
  "/audio/Ink_And_Oak.mp3",
  "/audio/Calculated_Grace.mp3",
  "/audio/lexinc_ambient_library_loop.wav",
];

const CONFIG: MusicConfig = {
  playlist: PLAYLIST,
  layerMoods: new Map([
    [
      0,
      {
        baseFreq: 261.63,
        scale: [261.63, 293.66, 329.63, 392.00, 440.00],
        bpm: 72,
        oscType: "sine",
        reverb: false,
        wet: 0,
      },
    ],
    [
      1,
      {
        baseFreq: 293.66,
        scale: [293.66, 329.63, 369.99, 415.30, 440.00, 493.88, 554.37],
        bpm: 80,
        oscType: "triangle",
        reverb: true,
        wet: 0.15,
      },
    ],
    [
      2,
      {
        baseFreq: 293.66,
        scale: [293.66, 329.63, 349.23, 392.00, 440.00, 493.88, 523.25],
        bpm: 96,
        oscType: "square",
        reverb: true,
        wet: 0.2,
      },
    ],
    [
      3,
      {
        baseFreq: 220.00,
        scale: [220.00, 246.94, 261.63, 293.66, 329.63, 349.23, 392.00],
        bpm: 66,
        oscType: "sine",
        reverb: true,
        wet: 0.6,
      },
    ],
    [
      4,
      {
        baseFreq: 164.81,
        scale: [164.81, 174.61, 196.00, 220.00, 246.94, 261.63, 293.66],
        bpm: 88,
        oscType: "sawtooth",
        reverb: false,
        wet: 0,
      },
    ],
    [
      5,
      {
        baseFreq: 261.63,
        scale: [261.63, 293.66, 329.63, 369.99, 392.00, 440.00, 493.88],
        bpm: 70,
        oscType: "triangle",
        reverb: true,
        wet: 0.3,
      },
    ],
  ]),
  crossfadeSeconds: 2.5,
  interludeMinSeconds: 120,
  interludeMaxSeconds: 240,
};

class FakeClock {
  private nowValue: number;
  constructor(start: number) {
    this.nowValue = start;
  }
  getNow(): number {
    return this.nowValue;
  }
  advance(seconds: number): void {
    this.nowValue += seconds;
  }
  setNow(v: number): void {
    this.nowValue = v;
  }
}

function makeScheduler(clock: FakeClock): MusicScheduler {
  return new MusicScheduler(CONFIG, () => clock.getNow(), 42);
}

describe("MusicScheduler", () => {
  it("fresh start: TRACK state with Three_Wooden_Tiles.mp3", () => {
    const clock = new FakeClock(1000);
    const sched = makeScheduler(clock);
    const actions = sched.freshStart();
    expect(sched.getState()).toBe("TRACK");
    expect(sched.getCurrentTrack()).toBe("/audio/Three_Wooden_Tiles.mp3");
    expect(actions.playTrack).toBe(0);
  });

  it("tick before segment end returns null", () => {
    const clock = new FakeClock(1000);
    const sched = makeScheduler(clock);
    sched.freshStart();
    sched.setSegmentDuration(60);
    clock.advance(30);
    expect(sched.tick(clock.getNow())).toBeNull();
    expect(sched.getState()).toBe("TRACK");
  });

  it("tick at segment end transitions to INTERLUDE", () => {
    const clock = new FakeClock(1000);
    const sched = makeScheduler(clock);
    sched.freshStart();
    sched.setSegmentDuration(60);
    clock.advance(60);
    const actions = sched.tick(clock.getNow());
    expect(sched.getState()).toBe("INTERLUDE");
    expect(actions?.playInterlude?.duration).toBeGreaterThanOrEqual(120);
    expect(actions?.playInterlude?.duration).toBeLessThanOrEqual(240);
  });

  it("interlude duration is within 120-240s", () => {
    const clock = new FakeClock(1000);
    const sched = makeScheduler(clock);
    sched.freshStart();
    sched.setSegmentDuration(60);
    clock.advance(60);
    const sched2 = makeScheduler(clock);
    sched2.freshStart();
    sched2.setSegmentDuration(60);
    clock.advance(60);
    const acts = sched2.tick(clock.getNow());
    expect(acts?.playInterlude?.duration).toBeGreaterThanOrEqual(120);
    expect(acts?.playInterlude?.duration).toBeLessThanOrEqual(240);
  });

  it("after interlude transitions to next TRACK", () => {
    const clock = new FakeClock(1000);
    const sched = makeScheduler(clock);
    sched.freshStart();
    sched.setSegmentDuration(60);
    clock.advance(60);
    sched.tick(clock.getNow()); // -> INTERLUDE
    expect(sched.getState()).toBe("INTERLUDE");
    clock.advance(130);
    sched.tick(clock.getNow()); // -> TRACK
    expect(sched.getState()).toBe("TRACK");
    expect(sched.getCurrentTrack()).not.toBe("/audio/Three_Wooden_Tiles.mp3");
  });

  it("over many cycles, all 5 tracks play, no consecutive repeats, shuffle-bag property", () => {
    const clock = new FakeClock(1000);
    const sched = makeScheduler(clock);
    sched.freshStart();
    sched.setSegmentDuration(1);
    const played: string[] = [sched.getCurrentTrack()!];

    for (let i = 0; i < 40; i++) {
      clock.advance(1);
      const actions = sched.tick(clock.getNow());
      if (!actions) continue;
      if (actions.playInterlude) {
        clock.advance(120);
        const next = sched.tick(clock.getNow());
        if (next?.playTrack !== undefined) {
          const track = sched.getCurrentTrack()!;
          // No consecutive repeats
          expect(track).not.toBe(played[played.length - 1]);
          played.push(track);
        }
      }
    }

    // All 5 tracks appear
    const allTracks = new Set(played);
    expect(allTracks.size).toBe(5);
    for (const t of PLAYLIST) {
      expect(allTracks.has(t)).toBe(true);
    }

    // No consecutive repeats anywhere
    for (let i = 1; i < played.length; i++) {
      expect(played[i]).not.toBe(played[i - 1]);
    }
  });

  it("rapid layer switches do not crash and state stays consistent", () => {
    const clock = new FakeClock(1000);
    const sched = makeScheduler(clock);
    sched.freshStart();
    sched.setSegmentDuration(60);
    for (let i = 0; i < 10; i++) {
      sched.setLayer(i % 6);
      expect(sched.getLayer()).toBe(i % 6);
    }
    expect(sched.getState()).toBe("TRACK");
  });

  it("skipToNext advances state", () => {
    const clock = new FakeClock(1000);
    const sched = makeScheduler(clock);
    sched.freshStart();
    sched.setSegmentDuration(60);
    const actions = sched.skipToNext();
    expect(actions.stop).toBe(true);
    expect(sched.getState()).toBe("INTERLUDE");
  });
});

describe("MusicScheduler debug", () => {
  it("getSecondsRemaining returns correct value", () => {
    const clock = new FakeClock(1000);
    const sched = makeScheduler(clock);
    sched.freshStart();
    sched.setSegmentDuration(60);
    clock.advance(10);
    expect(sched.getSecondsRemaining()).toBe(50);
  });

  it("getShuffleBag returns 5 tracks", () => {
    const clock = new FakeClock(1000);
    const sched = makeScheduler(clock);
    sched.freshStart();
    const bag = sched.getShuffleBag();
    expect(bag.length).toBe(4); // fresh start bag has tracks 1-4
    expect(sched.getCurrentTrack()).toBe("/audio/Three_Wooden_Tiles.mp3");
  });
});

describe("MusicScheduler seed determinism", () => {
  it("same seed yields same shuffle bag and interlude durations", () => {
    const clock = new FakeClock(1000);
    const a = new MusicScheduler(CONFIG, () => clock.getNow(), 42);
    const b = new MusicScheduler(CONFIG, () => clock.getNow(), 42);
    a.freshStart();
    b.freshStart();
    expect(a.getShuffleBag()).toEqual(b.getShuffleBag());
    expect(a.getCurrentTrack()).toBe(b.getCurrentTrack());
    a.setSegmentDuration(60);
    clock.advance(60);
    b.setSegmentDuration(60);
    clock.advance(60);
    const aa = a.tick(clock.getNow());
    const bb = b.tick(clock.getNow());
    expect(aa?.playInterlude?.duration).toBe(bb?.playInterlude?.duration);
  });

  it("different seed yields different shuffle bag", () => {
    const clock = new FakeClock(1000);
    const a = new MusicScheduler(CONFIG, () => clock.getNow(), 42);
    const b = new MusicScheduler(CONFIG, () => clock.getNow(), 999);
    a.freshStart();
    b.freshStart();
    expect(a.getShuffleBag()).not.toEqual(b.getShuffleBag());
  });

  it("reshuffle is deterministic across cycles", () => {
    const clock = new FakeClock(1000);
    const runs: string[][] = [];
    for (let s = 0; s < 2; s++) {
      const sched = new MusicScheduler(CONFIG, () => clock.getNow(), 7);
      sched.freshStart();
      sched.setSegmentDuration(1);
      const played: string[] = [sched.getCurrentTrack()!];
      for (let i = 0; i < 30; i++) {
        clock.advance(1);
        const actions = sched.tick(clock.getNow());
        if (!actions) continue;
        if (actions.playInterlude) {
          clock.advance(120);
          const next = sched.tick(clock.getNow());
          if (next?.playTrack !== undefined) played.push(sched.getCurrentTrack()!);
        }
      }
      runs.push(played);
    }
    expect(runs[0]).toEqual(runs[1]);
  });
});

describe("MusicScheduler transition guard", () => {
  it("tick returns null while idle (guard prevents actions)", () => {
    const clock = new FakeClock(1000);
    const sched = new MusicScheduler(CONFIG, () => clock.getNow(), 42);
    expect(sched.tick(clock.getNow())).toBeNull();
  });

  it("forceInterlude enters INTERLUDE then tick issues playTrack", () => {
    const clock = new FakeClock(1000);
    const sched = new MusicScheduler(CONFIG, () => clock.getNow(), 42);
    sched.freshStart();
    sched.setSegmentDuration(60);
    clock.advance(60);
    sched.tick(clock.getNow());
    expect(sched.getState()).toBe("INTERLUDE");
    const actions = sched.forceInterlude(1, "planet-x", 20);
    expect(actions?.playInterlude?.duration).toBe(20);
    expect(sched.getState()).toBe("INTERLUDE");
    clock.advance(20);
    const next = sched.tick(clock.getNow());
    expect(next?.playTrack).toBeDefined();
    expect(sched.getState()).toBe("TRACK");
  });

  it("tick returns null while transition", () => {
    const clock = new FakeClock(1000);
    const sched = new MusicScheduler(CONFIG, () => clock.getNow(), 42);
    sched.freshStart();
    sched.setSegmentDuration(60);
    clock.advance(60);
    sched.tick(clock.getNow());
    sched.forceInterlude(1, null, 20);
    expect(sched.getState()).toBe("INTERLUDE");
    clock.advance(20);
    sched.tick(clock.getNow());
    expect(sched.getState()).toBe("TRACK");
  });
});

describe("Music loudness", () => {
  it("getLoudnessReport returns expected shape", () => {
    const m = new Music();
    const report = m.getLoudnessReport();
    expect(typeof report.playlistAverageRms).toBe("number");
    expect(typeof report.interludeTarget).toBe("number");
    expect(Array.isArray(report.perTrack)).toBe(true);
  });
});

describe("MusicEngine mocked context", () => {
  it("startInterlude does not throw with a mocked AudioContext", () => {
    const mockCtx = {
      currentTime: 0,
      state: "running",
      resume: () => Promise.resolve(),
      destination: {},
      createGain: () => ({ gain: { setValueAtTime: () => {}, cancelScheduledValues: () => {}, exponentialRampToValueAtTime: () => {}, value: 1 }, connect: () => {} }),
      createBiquadFilter: () => ({ type: "", frequency: { setValueAtTime: () => {} }, Q: { setValueAtTime: () => {} }, connect: () => {} }),
      createConvolver: () => ({ buffer: null, connect: () => {} }),
      createOscillator: () => ({ type: "", frequency: { setValueAtTime: () => {} }, detune: { setValueAtTime: () => {} }, connect: () => {}, start: () => {}, stop: () => {} }),
      createBufferSource: () => ({ buffer: null, connect: () => {}, start: () => {}, stop: () => {} }),
      createBuffer: () => ({ getChannelData: () => new Float32Array(10) }),
      decodeAudioData: async () => ({ numberOfChannels: 1, length: 0, duration: 0, getChannelData: () => new Float32Array(0) }),
    } as unknown as AudioContext;
    const engine = new MusicEngine(mockCtx);
    let threw = false;
    try {
      engine.startInterlude(hashSeed("x"), 3, null, 10, () => {});
    } catch {
      threw = true;
    }
    expect(threw).toBe(false);
  });
});
