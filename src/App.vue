<template>
  <div class="h-full grid grid-cols-2 gap-4 p-4">
    <section class="rounded-xl border border-slate-700 p-3 flex flex-col gap-2">
      <h2 class="text-lg font-bold">Idle Side</h2>
      <p class="text-sm text-slate-400">Mini-grids: {{ idleGrids }} ({{ idleSpeed }}x speed)</p>
      <p class="text-xs text-slate-500">Points: {{ points }}</p>
      <div class="mt-2">
        <h3 class="text-sm font-bold mb-1">Upgrades</h3>
        <div class="flex flex-col gap-1">
          <button
            v-for="u in upgradeList"
            :key="u.id"
            class="text-left px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-xs"
            :disabled="!canBuy(u.id)"
            @click="buy(u.id)"
          >
            {{ u.name }} (Lv {{ level(u.id) }}) — cost {{ cost(u.id) }}
          </button>
        </div>
      </div>
      <button v-if="canPrestige" class="mt-3 px-3 py-1 rounded bg-amber-600" @click="prestige">
        Prestige (Publish)
      </button>
    </section>
    <section class="rounded-xl border border-slate-700 p-3 flex flex-col">
      <h2 class="text-lg font-bold mb-2">Active Board ({{ rows }}x{{ cols }})</h2>
      <div class="board-frame border-2 border-indigo-500 rounded" style="width:480px;height:480px;">
        <div class="grid w-full h-full" :style="{ gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))`, gridTemplateRows: `repeat(${rows}, minmax(0,1fr))` }">
          <button
            v-for="(t, i) in tiles"
            :key="i"
            class="flex items-center justify-center transition"
            :style="{ fontSize: Math.max(10, Math.min(480/cols, 480/rows) * 0.5) + 'px' }"
            :class="selected.includes(i) ? 'bg-indigo-900/40 text-transparent border border-indigo-500' : 'bg-slate-800 hover:bg-slate-700'"
            @click="select(i)"
          >{{ selected.includes(i) ? '' : t }}</button>
        </div>
      </div>
      <div class="mt-3 flex gap-2 flex-wrap">
        <button class="px-3 py-1 rounded bg-slate-600" @click="clear">Clear</button>
        <button class="px-3 py-1 rounded bg-emerald-600" @click="submit">Submit</button>
        <button class="px-3 py-1 rounded bg-indigo-600" @click="copyLetters">Copy letters</button>
        <button class="px-3 py-1 rounded bg-slate-600" @click="exportSave">Export save</button>
        <button class="px-3 py-1 rounded bg-slate-600" @click="importSave">Import save</button>
        <button class="px-3 py-1 rounded bg-slate-600" @click="unlockRaw">Unlock Raw</button>
      </div>
      <p class="mt-2 text-sm">
        Word: <span class="font-mono">{{ word }}</span>
      </p>
      <p class="text-sm">Points: {{ points }} | Pages: {{ pages }}</p>
      <p class="text-xs text-slate-500">Words: {{ totalWords }} | Longest: {{ longestWord }}</p>
      <label class="mt-2 text-xs flex items-center gap-2">
        <input type="checkbox" v-model="cleanBoard" /> Clean board
      </label>
    </section>
  </div>
  <DebugPanel />
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from "vue";
import { storeToRefs } from "pinia";
import { useGame } from "./engine/state";
import DebugPanel from "./components/DebugPanel.vue";
// in template, add <DebugPanel /> at end

const game = useGame();
const { points, pages, rows, cols, tiles, selected, word, totalWords, longestWord, idleGrids } = storeToRefs(game);
const cleanBoard = ref(false);

const upgradeList = [
  { id: "grid", name: "Grid Growth" },
  { id: "tileValue", name: "Tile Value" },
  { id: "lengthMult", name: "Length Multiplier" },
  { id: "idleGrids", name: "Idle Grids" },
  { id: "idleSpeed", name: "Idle Speed" },
];

const idleSpeed = computed(() => 1 + game.level("idleSpeed") * 0.25);

onMounted(() => {
  game.init();
});

function select(i: number) {
  game.select(i);
}
function clear() {
  game.clear();
}
function submit() {
  game.submit();
}
function copyLetters() {
  navigator.clipboard.writeText(game.copyLetters()).catch(() => {});
}
function exportSave() { const b64 = game.exportSave(); navigator.clipboard.writeText(b64).catch(() => {}); alert("Save copied to clipboard"); }
function importSave() { const b64 = prompt("Paste save:"); if (b64) { const ok = game.importSave(b64); alert(ok ? "Imported" : "Failed"); } }
function unlockRaw() {
  game.unlockRaw();
}
function buy(id: string) {
  game.buy(id);
}
function level(id: string) {
  return game.level(id);
}
function cost(id: string) {
  return game.cost(id);
}
function canBuy(id: string) {
  return game.points.gte(cost(id));
}
function prestige() {
  game.prestige();
}
const canPrestige = computed(() => game.canPrestige());
</script>
