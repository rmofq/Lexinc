export type SoundType = "valid" | "invalid" | "shuffle" | "publish" | "purchase" | "ping" | "page" | "unlock" | "combo";

let ctx: AudioContext | null = null;
let muted: boolean | null = null;
let ambientOsc: OscillatorNode | null = null;
let ambientGain: GainNode | null = null;
let ambientEnabled: boolean = false;
function readMuted(): boolean {
  if (muted === null) {
    try {
      muted = typeof localStorage !== "undefined" && localStorage.getItem("lexinc-muted") === "1";
    } catch {
      muted = false;
    }
  }
  return muted as boolean;
}

function getContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (readMuted()) return null;
  if (ctx) return ctx;
  try {
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    return ctx;
  } catch {
    return null;
  }
}

export function setMuted(value: boolean) {
  muted = value;
  try {
    if (typeof localStorage !== "undefined")
      localStorage.setItem("lexinc-muted", value ? "1" : "0");
  } catch {
    /* ignore */
  }
}

export function isMuted(): boolean {
  return muted === null ? readMuted() : (muted as boolean);
}

export function toggleMute(): boolean {
  setMuted(!readMuted());
  return isMuted();
}

export function isAmbientOn(): boolean {
  return ambientEnabled;
}

export function toggleAmbient(): boolean {
  const c = getContext();
  if (!c) return false;
  ambientEnabled = !ambientEnabled;
  if (ambientEnabled) {
    startAmbient(c);
  } else {
    stopAmbient();
  }
  return ambientEnabled;
}

function startAmbient(c: AudioContext) {
  if (ambientOsc) return;
  const now = c.currentTime;
  ambientOsc = c.createOscillator();
  ambientGain = c.createGain();
  ambientOsc.type = "sine";
  ambientOsc.frequency.setValueAtTime(110, now); // A2, soft drone
  ambientGain.gain.setValueAtTime(0.015, now);
  ambientOsc.connect(ambientGain);
  ambientGain.connect(c.destination);
  ambientOsc.start(now);
}

function stopAmbient() {
  if (!ambientOsc) return;
  const now = (ambientOsc.context as AudioContext).currentTime;
  ambientGain?.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
  ambientOsc.stop(now + 0.5);
  ambientOsc = null;
  ambientGain = null;
}

function tone(
  ctx: AudioContext,
  freq: number,
  start: number,
  dur: number,
  vol: number,
  type: OscillatorType = "sine",
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(vol, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + dur);
}

export function playSound(type: SoundType, streak = 0) {
  const c = getContext();
  if (!c) return;
  if (c.state === "suspended") c.resume().catch(() => {});
  const now = c.currentTime;
  switch (type) {
    case "valid":
      tone(c, 523.25, now, 0.1, 0.2);
      tone(c, 783.99, now + 0.1, 0.1, 0.2);
      break;
    case "invalid":
      tone(c, 150, now, 0.15, 0.2, "sawtooth");
      break;
    case "shuffle": {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(800, now);
      osc.frequency.exponentialRampToValueAtTime(150, now + 0.2);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.2);
      break;
    }
    case "publish":
      tone(c, 523.25, now, 0.5, 0.25);
      tone(c, 659.25, now, 0.5, 0.25);
      tone(c, 783.99, now, 0.5, 0.25);
      break;
    case "purchase":
      tone(c, 1200, now, 0.05, 0.15);
      break;
    case "page":
      tone(c, 659.25, now, 0.12, 0.09, "triangle");
      tone(c, 987.77, now + 0.08, 0.18, 0.08, "sine");
      break;
    case "unlock":
      tone(c, 392, now, 0.24, 0.13, "triangle");
      tone(c, 523.25, now + 0.12, 0.3, 0.14, "triangle");
      tone(c, 659.25, now + 0.24, 0.42, 0.15, "sine");
      tone(c, 783.99, now + 0.36, 0.56, 0.17, "sine");
      break;
    case "ping":
      tone(c, 880, now, 0.08, 0.06);
      break;
    case "combo": {
      const freq = 400 + streak * 90;
      const vol = Math.min(0.4, 0.12 + streak * 0.04);
      tone(c, freq, now, 0.12, vol);
      break;
    }
  }
}
