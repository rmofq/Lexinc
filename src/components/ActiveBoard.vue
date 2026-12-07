<template>
  <section class="rounded-xl border border-slate-700 p-3 flex flex-col overflow-auto font-['Trebuchet_MS',sans-serif]">
    <h2 class="text-lg font-bold mb-2">
      <span :style="{ color: theme.accent }">{{ theme.name }}</span> - Active Board ({{ rows }}x{{
        cols
      }})
    </h2>
    <div
      class="relative board-frame rounded"
      :style="{ width: '360px', height: '360px', boxShadow: boardShadow }"
    >
      <div
        class="grid w-full h-full"
        :style="{
          gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))`,
          gridTemplateRows: `repeat(${rows}, minmax(0,1fr))`,
        }"
      >
        <button
          v-for="(t, i) in tiles"
          :key="i"
          class="flex items-center justify-center transition bg-cover bg-center bg-no-repeat text-slate-900 disabled:opacity-60 disabled:bg-[url('/art/tiles/tile_edge_disabled.svg')]"
          :style="{ fontSize: Math.max(12, Math.min(360 / cols, 360 / rows) * 0.55) + 'px' }"
          :class="
            selected.includes(i)
              ? 'bg-[url(\'/art/tiles/tile_edge_selected.svg\')]'
              : cleanBoard
                ? 'bg-[url(\'/art/tiles/tile_edge_normal.svg\')]'
                : 'bg-[url(\'/art/tiles/tile_edge_normal.svg\')] hover:bg-[url(\'/art/tiles/tile_edge_hover.svg\')]'
          "
          @click="select(i)"
        >
          {{ selected.includes(i) ? "" : t }}
        </button>
      </div>
      <div
        v-if="!cleanBoard"
        class="absolute inset-0 pointer-events-none rounded"
        :style="{ background: theme.tint, mixBlendMode: 'overlay' }"
      />
      <img
        v-if="!cleanBoard"
        src="/art/frames/frame_board.svg"
        class="absolute inset-0 w-full h-full pointer-events-none"
        alt=""
      >
    </div>
    <div class="mt-3 flex gap-2 flex-wrap">
      <button
        class="px-3 py-1 rounded bg-indigo-700 disabled:opacity-40"
        :disabled="!canShuffle"
        @click="shuffle"
      >
        Shuffle
      </button>
      <button
        class="px-3 py-1 rounded bg-slate-600"
        @click="clear"
      >
        Clear
      </button>
      <button
        class="px-3 py-1 rounded bg-emerald-600"
        @click="submit"
      >
        Submit
      </button>
      <button
        class="px-3 py-1 rounded bg-indigo-600"
        @click="copyLetters"
      >
        Copy letters
      </button>
      <button
        class="px-3 py-1 rounded bg-slate-600"
        @click="exportSave"
      >
        Export save
      </button>
      <button
        class="px-3 py-1 rounded bg-slate-600"
        @click="importSave"
      >
        Import save
      </button>
      <button
        class="px-3 py-1 rounded bg-slate-600"
        @click="unlockRaw"
      >
        Unlock Raw
      </button>
    </div>
    <p class="mt-2 text-base">
      Word: <span class="font-mono">{{ word }}</span>
    </p>
    <p class="text-base">
      Points: {{ formatPoints(points) }} | Pages: {{ pages }} | Shards: {{ shards }}
    </p>
    <p class="text-sm text-slate-500">
      Words: {{ totalWords }} | Longest: {{ longestWord }} | Codex: {{ codex.size }}
    </p>
    <p
      v-if="challengeMode"
      class="text-sm text-amber-400"
    >
      Challenge: {{ challengeMode }}
    </p>
    <p
      v-if="dailyMode"
      class="text-sm text-cyan-400"
    >
      Daily: {{ dailySeed }} {{ dailyClaimed ? "(claimed)" : "" }}
    </p>
    <label class="mt-2 text-sm flex items-center gap-2">
      <input
        v-model="cleanBoard"
        type="checkbox"
      > Clean board
    </label>
  </section>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { storeToRefs } from "pinia";
import { useGame } from "../engine/state";
import { layerThemeFor } from "../engine/themes";

const game = useGame();
const {
  points,
  pages,
  rows,
  cols,
  tiles,
  selected,
  word,
  totalWords,
  longestWord,
  codex,
  shards,
  challengeMode,
  dailySeed,
  dailyMode,
  dailyClaimed,
  canShuffle,
  layer,
} = storeToRefs(game);
const props = defineProps<{ cleanBoard: boolean }>();
const emit = defineEmits<{
  "update:cleanBoard": [value: boolean];
  "invalid-word": [];
}>();
const cleanBoard = computed({
  get: () => props.cleanBoard,
  set: (value: boolean) => emit("update:cleanBoard", value),
});

const theme = computed(() => layerThemeFor(layer.value));
const boardShadow = computed(() =>
  cleanBoard.value
    ? "none"
    : `inset 0 0 0 2px ${theme.value.accent}, inset 0 0 24px ${theme.value.tint}, 0 0 18px ${theme.value.tint}`,
);

function formatPoints(v: unknown) {
  const o = v as { toNumber?: () => number } | null;
  const n = typeof o?.toNumber === "function" ? o.toNumber()! : Number(v);
  if (n < 1e6) return String(Math.floor(n));
  return n.toExponential(2).replace(/e\+/, "e");
}
function select(i: number) {
  game.select(i);
}
function clear() {
  game.clear();
}
function submit() {
  if (!game.submit()) emit("invalid-word");
}
function shuffle() {
  game.shuffle();
}
function copyLetters() {
  navigator.clipboard.writeText(game.copyLetters()).catch(() => {});
}
function exportSave() {
  const b64 = game.exportSave();
  navigator.clipboard.writeText(b64).catch(() => {});
  alert("Save copied to clipboard");
}
function importSave() {
  const b64 = prompt("Paste save:");
  if (b64) {
    const ok = game.importSave(b64);
    alert(ok ? "Imported" : "Failed");
  }
}
function unlockRaw() {
  game.unlockRaw();
}
</script>
