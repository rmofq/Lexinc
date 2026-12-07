<template>
  <section
    class="rounded-xl border border-slate-700 p-3 flex flex-col overflow-auto font-['Trebuchet_MS',sans-serif]"
  >
    <h2 class="text-lg font-bold mb-2">
      <span :style="{ color: theme.accent }">{{ theme.name }}</span> - Active Board ({{ rows }}x{{
        cols
      }})
    </h2>
    <div class="flex flex-wrap items-start gap-4">
      <div
        class="relative board-frame aspect-square w-full max-w-[360px] shrink-0 rounded"
        :style="{ boxShadow: boardShadow }"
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
      <div
        class="flex min-h-20 max-w-full flex-wrap content-start gap-2"
        aria-label="Selected tiles"
        aria-live="polite"
      >
        <span
          v-for="(tileIndex, position) in selected"
          :key="`${tileIndex}-${position}`"
          class="flex h-14 min-w-12 items-center justify-center rounded-lg border border-indigo-300/70 bg-indigo-950/80 px-3 text-3xl font-bold text-indigo-100 shadow-lg"
        >
          {{ tiles[tileIndex] }}
        </span>
      </div>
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
    <p class="text-base">
      Points: {{ formatNumber(points) }} | Pages: {{ formatNumber(pages) }} | Shards:
      {{ formatNumber(shards) }}
    </p>
    <p
      v-if="!l1Unlocked"
      class="text-sm text-violet-300"
    >
      Unlock Page Press in the Shard Tree to enter Layer 1 Publish.
    </p>
    <p
      v-else
      class="text-xs text-amber-200/80"
    >
      Layer 1 / next Publish at {{ formatNumber(publishThreshold) }} points / +{{ formatNumber(nextPages) }} Pages
    </p>
    <p
      v-if="comboStatus.bonusPercent > 0"
      class="text-xs font-semibold text-cyan-200"
    >
      Word combo +{{ comboStatus.bonusPercent }}% / {{ comboStatus.streak }}-word chain / {{ Math.ceil(comboStatus.remainingMs / 1000) }}s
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
import { formatNumber } from "../formatNumber";

const game = useGame();
const {
  points,
  pages,
  rows,
  cols,
  tiles,
  selected,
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
  l1Unlocked,
  comboStatus,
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
const publishThreshold = computed(() => game.publishThreshold());
const nextPages = computed(() => game.pagesForPoints(points.value.toNumber()));
const boardShadow = computed(() =>
  cleanBoard.value
    ? "none"
    : `inset 0 0 0 2px ${theme.value.accent}, inset 0 0 24px ${theme.value.tint}, 0 0 18px ${theme.value.tint}`,
);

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
