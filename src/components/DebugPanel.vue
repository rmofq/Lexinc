<template>
  <div
    v-if="show"
    class="fixed bottom-2 right-2 bg-slate-900 border border-slate-600 rounded p-2 text-xs z-50 max-w-xs"
  >
    <div class="font-bold mb-1">
      Debug
    </div>
    <div class="flex flex-col gap-1">
      <button
        class="px-2 py-0.5 bg-slate-700 rounded"
        @click="skip(60)"
      >
        +1 min
      </button>
      <button
        class="px-2 py-0.5 bg-slate-700 rounded"
        @click="skip(3600)"
      >
        +1 hour
      </button>
      <button
        class="px-2 py-0.5 bg-slate-700 rounded"
        @click="skip(86400)"
      >
        +1 day
      </button>
      <button
        class="px-2 py-0.5 bg-slate-700 rounded"
        @click="grant"
      >
        +100000 pts
      </button>
      <button
        class="px-2 py-0.5 bg-slate-700 rounded"
        @click="grantShards"
      >
        +50 shards
      </button>
      <button
        class="px-2 py-0.5 bg-slate-700 rounded"
        @click="unlockAll"
      >
        Unlock all upgrades
      </button>
      <button
        class="px-2 py-0.5 bg-slate-700 rounded"
        @click="unlockL1"
      >
        Unlock L1 (Page Press)
      </button>
      <button
        class="px-2 py-0.5 bg-slate-700 rounded"
        @click="resetSave"
      >
        Reset save
      </button>
      <button
        class="px-2 py-0.5 bg-slate-700 rounded"
        @click="checkWord"
      >
        Check word
      </button>
      <div class="mt-3 pt-2 border-t border-slate-600">
        <div class="font-bold mb-1 text-xs uppercase text-slate-400">Layout</div>
        <button
          class="px-2 py-0.5 bg-slate-700 rounded text-xs"
          @click="captureLayout"
        >
          Capture layout
        </button>
        <pre class="mt-1 text-[10px] leading-tight text-slate-300 bg-slate-950 p-1 rounded overflow-auto max-h-[120px]">{{ layoutText }}</pre>
      </div>
      <div class="mt-3 pt-2 border-t border-slate-600">
        <div class="font-bold mb-1 text-xs uppercase text-slate-400">Music</div>
        <div class="text-[10px] text-slate-400 mb-1">{{ musicLine() }}</div>
        <div class="flex flex-wrap gap-1 mb-1">
          <button
            v-for="(n, i) in 6"
            :key="i"
            class="px-2 py-0.5 bg-slate-700 rounded text-xs"
            @click="playInterludeLayer(i)"
          >
            L{{ i }}
          </button>
          <input
            v-model="planetInput"
            type="text"
            placeholder="planet"
            class="w-16 text-xs bg-slate-800 border border-slate-600 rounded"
          />
          <button
            class="px-2 py-0.5 bg-slate-700 rounded text-xs"
            @click="skipSegment"
          >
            Skip segment
          </button>
          <button
            class="px-2 py-0.5 bg-slate-700 rounded text-xs"
            @click="freshStartMusic"
          >
            Fresh start
          </button>
        </div>
        <div class="text-[10px] text-slate-400">{{ loudnessLine() }}</div>
        <div class="text-[10px] text-slate-400">{{ decodeLine() }}</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from "vue";
import { useGame, setAutosave } from "../engine/state";
import * as dict from "../engine/dictionary";
import type { DebugState } from "../engine/audio/music";

const show = ref(new URLSearchParams(location.search).has("debug"));
const game = useGame();
const layoutText = ref("");
const musicDebug = ref<DebugState | null>(null);
const planetInput = ref("");
let musicInterval: ReturnType<typeof setInterval> | null = null;

function refreshMusicDebug() {
  musicDebug.value = game.music.getDebugState();
}

function musicLine(): string {
  const d = musicDebug.value;
  if (!d) return "-";
  return `state: ${d.state} | layer: ${d.layer} | planet: ${d.planetId ?? "-"} | track: ${d.currentTrack ?? "-"} | remaining: ${Math.max(0, d.secondsRemaining).toFixed(0)}s | bag: ${d.shuffleBag.join(",")} | ctx: ${d.audioState}`;
}

function loudnessLine(): string {
  const d = musicDebug.value;
  if (!d) return "-";
  return `vol: ${(d.volume * 100).toFixed(0)}% | muted: ${d.muted} | playlistRMS: ${d.loudness.playlistAverageRms.toFixed(3)} | target: ${d.loudness.interludeTarget.toFixed(3)}`;
}

function decodeLine(): string {
  const d = musicDebug.value;
  if (!d) return "-";
  const status = Object.entries(d.decodeStatus)
    .map(([url, ok]) => `${ok === "ok" ? "✓" : "✗"} ${url.split("/").pop()}`)
    .join("  ");
  return `decode: ${status}`;
}

function playInterludeLayer(n: number) {
  game.music.playInterludeNow(n, planetInput.value || undefined);
  refreshMusicDebug();
}

function skipSegment() {
  game.music.skipToNext();
  refreshMusicDebug();
}

function freshStartMusic() {
  game.music.freshStart();
  refreshMusicDebug();
}

onMounted(() => {
  refreshMusicDebug();
  musicInterval = setInterval(refreshMusicDebug, 1000);
});

onUnmounted(() => {
  if (musicInterval) clearInterval(musicInterval);
});

function captureLayout() {
  const w = window.innerWidth;
  const h = window.innerHeight;
    const rect = (sel: string) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) };
  };
  layoutText.value = `window ${w}x${h}\nboard-frame ${JSON.stringify(rect(".board-frame"))}\ngrid ${JSON.stringify(rect(".board-frame .grid"))}\n`;
}

function skip(sec: number) {
  for (let i = 0; i < sec; i++) game.tick();
}
function grant() {
  game.points = game.points.add(100000);
}
function grantShards() {
  game.grantShards(50);
}
function unlockAll() {
  game.points = game.points.add(1_000_000_000);
  for (const k of Object.keys(game.upgrades)) {
    while (game.level(k) < game.maxLevel(k) && game.cost(k) <= game.points.toNumber()) {
      const currentLevel = game.level(k);
      game.buy(k);
      if (game.level(k) === currentLevel) break;
    }
  }
}
function unlockL1() {
  game.grantShards(10);
  game.buyShardNode("primer");
  game.buyShardNode("pagePress");
  game.save();
  alert("L1 unlocked - Page Press purchased");
}
function resetSave() {
  setAutosave(false);
  localStorage.removeItem("lexinc-save");
  sessionStorage.removeItem("lexinc-save");
  location.reload();
}
function checkWord() {
  const w = prompt("word?");
  if (w) alert(w + " => " + (dict.isWord(w) ? "valid" : "invalid"));
}
</script>
