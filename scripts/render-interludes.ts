import { MusicEngine, hashSeed } from "../src/engine/audio/music";
import { mkdirSync, writeFileSync } from "fs";
import { join } from "path";

const OUT = join(process.cwd(), "render-out");
mkdirSync(OUT, { recursive: true });

const OfflineAudioCtor = (globalThis as { OfflineAudioContext?: unknown }).OfflineAudioContext;

if (!OfflineAudioCtor) {
  console.log("OfflineAudioContext unavailable: install web-audio-api or run in a browser.");
  process.exit(0);
}

const OfflineAudioContext = OfflineAudioCtor as new (channels: number, length: number, sampleRate: number) => { getChannelData(c: number): Float32Array; startRendering(): Promise<AudioBuffer> };

const sampleRate = 44100;
const durationSeconds = 30;

function encodeWAV(channelData: Float32Array[], sampleRate: number): Uint8Array {
  const channels = channelData.length;
  const len = channelData[0].length;
  const dataLen = len * channels * 2;
  const buf = new ArrayBuffer(44 + dataLen);
  const v = new DataView(buf);
  const wstr = (o: number, s: string) => {
    for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i));
  };
  wstr(0, "RIFF");
  v.setUint32(4, 36 + dataLen, true);
  wstr(8, "WAVE");
  wstr(12, "fmt ");
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, channels, true);
  v.setUint32(24, sampleRate, true);
  v.setUint32(28, sampleRate * channels * 2, true);
  v.setUint16(32, channels * 2, true);
  v.setUint16(34, 16, true);
  wstr(36, "data");
  v.setUint32(40, dataLen, true);
  let p = 44;
  for (let i = 0; i < len; i++) {
    for (let c = 0; c < channels; c++) {
      let s = channelData[c][i];
      s = Math.max(-1, Math.min(1, s));
      v.setInt16(p, s < 0 ? s * 32768 : s * 32767, true);
      p += 2;
    }
  }
  return new Uint8Array(buf);
}

async function render(layer: number, planetId: string | null, name: string): Promise<void> {
  const ctx = new OfflineAudioContext(2, durationSeconds * sampleRate, sampleRate);
  const engine = new MusicEngine(ctx);
  const seed = hashSeed(`render-${layer}-${planetId ?? "g"}-0`);
  engine.startInterlude(seed, layer, planetId, durationSeconds, () => {});
  const rendered = await ctx.startRendering();
  const ch0 = rendered.getChannelData(0);
  const ch1 = rendered.getChannelData(1);
  writeFileSync(join(OUT, `${name}.wav`), encodeWAV([ch0, ch1], sampleRate));
  console.log(`wrote ${name}.wav`);
}

async function main(): Promise<void> {
  for (let layer = 0; layer <= 5; layer++) await render(layer, null, `layer${layer}`);
  await render(5, "planet-a", "layer5-planet-a");
  await render(5, "planet-b", "layer5-planet-b");
  console.log("done:", OUT);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
