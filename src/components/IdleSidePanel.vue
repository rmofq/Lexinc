<template>
  <section class="rounded-xl border border-slate-700 p-3 flex flex-col gap-2 overflow-auto max-h-screen font-['Trebuchet_MS',sans-serif]">
    <h2 class="text-xl font-bold font-['Georgia',serif]">
      Idle Side
    </h2>
    <p class="text-sm text-slate-400">
      Mini-grids: {{ idleGrids }} ({{ idleSpeed }}x speed)
    </p>
    <p class="text-sm text-slate-500">
      Points: {{ formatPoints(points) }}
    </p>
    <p class="text-sm text-slate-500">
      Shards: {{ shards }}
    </p>
    <div class="mt-2 flex gap-2 flex-wrap">
      <button
        class="px-3 py-1 rounded bg-purple-600 text-sm"
        aria-label="Challenge"
        @click="startChallenge"
      >
        Challenge
      </button>
      <button
        class="px-3 py-1 rounded bg-cyan-600 text-sm"
        @click="startDaily"
      >
        Daily
      </button>
      <button
        v-if="challengeMode"
        class="px-3 py-1 rounded bg-amber-600 text-sm"
        @click="completeChallenge"
      >
        Complete Challenge
      </button>
    </div>
    <div
      v-if="layer >= 5"
      class="mt-2 flex gap-2 flex-wrap"
    >
      <button
        class="px-3 py-1 rounded bg-slate-600 text-sm"
        @click="autoSolve"
      >
        Auto-solve (stub)
      </button>
      <button
        class="px-3 py-1 rounded bg-slate-600 text-sm"
        @click="autoSubmit"
      >
        Auto-submit (stub)
      </button>
    </div>
    <div class="flex gap-2 flex-wrap mt-2">
      <button v-for="tab in ['upgrades','pages','idle','achievements']" :key="tab" class="px-3 py-1 rounded text-sm" :class="activeTab===tab?'bg-indigo-600':'bg-slate-700'" @click="activeTab=tab">{{ tab }}</button>
    </div>
    <div v-if="activeTab==='idle'" class="mt-2">
      <h3 class="text-base font-bold mb-1 font-['Georgia',serif]">
        Mini-grids (max {{ MAX_IDLE_GRIDS }})
      </h3>
      <p class="text-sm text-slate-500">
        Mini-grids: {{ idleGrids }} / {{ MAX_IDLE_GRIDS }}
      </p>
      <div
        v-for="(lvl, i) in idleGridLevels"
        :key="i"
        class="flex items-center gap-2 text-sm mt-1"
      >
        <span>Grid {{ i + 1 }}: intelligence Lv {{ lvl }}</span>
        <button
          class="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-sm"
          :disabled="lvl >= 5 || !canUpgradeIntelligence(i)"
          @click="upgradeGridIntelligence(i)"
        >
          Upgrade intelligence - cost {{ costGridIntelligence(i) }}
        </button>
      </div>
      <button
        class="mt-2 px-3 py-1 rounded bg-slate-600 disabled:opacity-40 text-sm"
        :disabled="idleGrids >= MAX_IDLE_GRIDS || points.lt(game.cost('idleGrids'))"
        @click="buyIdleGrid"
      >
        Buy new grid - cost {{ game.cost("idleGrids") }}
      </button>
    </div>
    <div v-if="activeTab==='upgrades'" class="mt-2">
      <h3 class="text-base font-bold mb-1 font-['Georgia',serif]">
        Upgrades
      </h3>
      <div class="flex flex-col gap-1">
        <button
          v-for="u in upgradeList"
          :key="u.id"
          class="text-left px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-sm"
          :disabled="!canBuy(u.id)"
          @click="buy(u.id)"
        >
          {{ u.name }} (Lv {{ level(u.id) }}) - cost {{ cost(u.id) }}
        </button>
      </div>
    </div>
    <button
      v-if="canPrestige"
      class="mt-3 px-3 py-1 rounded bg-amber-600 text-sm"
      @click="prestige"
    >
      Prestige (Publish)
    </button>
    <div v-if="activeTab==='pages'" class="mt-2">
      <h3 class="text-base font-bold mb-1 font-['Georgia',serif]">
        Pages Upgrades
      </h3>
      <div class="flex flex-col gap-1">
        <button
          v-for="u in pagesUpgradeList"
          :key="u.id"
          class="text-left px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-sm"
          :disabled="!canBuyPages(u.id)"
          @click="buyPages(u.id)"
        >
          {{ u.name }} (Lv {{ pageLevel(u.id) }}) - cost {{ pageCost(u.id) }} pages
        </button>
      </div>
    </div>
    <div v-if="activeTab==='achievements'" class="mt-3">
      <h3 class="text-base font-bold mb-1 font-['Georgia',serif]">
        Achievements
      </h3>
      <ul class="text-sm flex flex-col gap-1">
        <li
          v-for="a in achievementsList"
          :key="a.id"
        >
          <span :class="achievements.has(a.id) ? 'text-emerald-400' : 'text-slate-500'">{{ achievements.has(a.id) ? "[x]" : "[ ]" }} {{ a.name }}</span>
        </li>
      </ul>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import { storeToRefs } from "pinia";
import { useGame, ACHIEVEMENTS, MAX_IDLE_GRIDS } from "../engine/state";

const game = useGame();
const { points, shards, idleGrids, idleGridLevels, achievements, layer, challengeMode } =
  storeToRefs(game);

const activeTab = ref("upgrades");

const upgradeList = [
  { id: "grid", name: "Grid Growth" },
  { id: "tileValue", name: "Tile Value" },
  { id: "lengthMult", name: "Length Multiplier" },
  { id: "idleSpeed", name: "Idle Speed" },
  { id: "idleGrids", name: "Idle Grid" },
  { id: "reroll", name: "Reroll Cooldown" },
  { id: "wildcard", name: "Wildcard Chance" },
];
const pagesUpgradeList = [
  { id: "multiplier", name: "Page Multiplier" },
  { id: "idleAutomation", name: "Idle Automation" },
  { id: "unabridged", name: "Unabridged Dictionary" },
];
const achievementsList = ACHIEVEMENTS;

const idleSpeed = computed(() => 1 + game.level("idleSpeed") * 0.25);
function formatPoints(v: unknown) {
  const o = v as { toNumber?: () => number } | null;
  const n = typeof o?.toNumber === "function" ? o.toNumber()! : Number(v);
  if (n < 1e6) return String(Math.floor(n));
  return n.toExponential(2).replace(/e\+/, "e");
}
function costGridIntelligence(i: number) {
  return game.costGridIntelligence(i);
}
function canUpgradeIntelligence(i: number) {
  return game.points.gte(costGridIntelligence(i));
}
function upgradeGridIntelligence(i: number) {
  game.upgradeGridIntelligence(i);
}
function buyIdleGrid() {
  game.buyIdleGrid();
}
function pageLevel(id: string) {
  return game.pagesLevel(id);
}
function pageCost(id: string) {
  return game.pagesCost(id);
}
function canBuyPages(id: string) {
  return game.pages.gte(pageCost(id));
}
function buyPages(id: string) {
  game.buyPagesUpgrade(id);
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
function startChallenge() {
  game.startChallenge();
}
function startDaily() {
  game.startDaily();
}
function completeChallenge() {
  game.completeChallenge();
}
function autoSolve() {
  game.autoSolve();
}
function autoSubmit() {
  game.autoSubmit();
}
</script>
