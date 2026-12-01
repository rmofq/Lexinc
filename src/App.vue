<template>
  <div class="relative min-h-screen w-full">
  <div v-if="toast" class="fixed top-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded bg-red-600 text-white">{{ toast }}</div>
  <button class="absolute top-2 right-2 z-20 px-2 py-1 rounded bg-slate-700" @click="onToggleMute">{{ muted ? "??" : "??" }}</button>
    <div class="absolute inset-0 bg-[url('/art/backgrounds/bg_main.png')] bg-cover bg-center" />
    <div
            v-if="!cleanBoard"
            class="absolute inset-0 bg-black/50"
          />
    <div class="relative z-10 h-full grid grid-cols-2 gap-4 p-4">
      <section class="rounded-xl border border-slate-700 p-3 flex flex-col gap-2">
        <h2 class="text-lg font-bold">
          Idle Side
        </h2>
        <p class="text-sm text-slate-400">
          Mini-grids: {{ idleGrids }} ({{ idleSpeed }}x speed)
        </p>
        <p class="text-xs text-slate-500">
          Points: {{ formatPoints(points) }}
        </p>
        <p class="text-xs text-slate-500">
          Shards: {{ shards }}
        </p>
        <div class="mt-2 flex gap-2 flex-wrap">
          <button
            class="px-3 py-1 rounded bg-purple-600"
            @click="startChallenge"
          >
            Challenge
          </button>
          <button
            class="px-3 py-1 rounded bg-cyan-600"
            @click="startDaily"
          >
            Daily
          </button>
          <button
            v-if="challengeMode"
            class="px-3 py-1 rounded bg-amber-600"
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
            class="px-3 py-1 rounded bg-slate-600"
            @click="autoSolve"
          >
            Auto-solve (stub)
          </button>
          <button
            class="px-3 py-1 rounded bg-slate-600"
            @click="autoSubmit"
          >
            Auto-submit (stub)
          </button>
        </div>
        <div class="mt-2">
          <h3 class="text-sm font-bold mb-1">
            Mini-grids (max {{ MAX_IDLE_GRIDS }})
          </h3>
          <p class="text-xs text-slate-500">
            Mini-grids: {{ idleGrids }} / {{ MAX_IDLE_GRIDS }}
          </p>
          <div
            v-for="(lvl, i) in idleGridLevels"
            :key="i"
            class="flex items-center gap-2 text-xs mt-1"
          >
            <span>Grid {{ i + 1 }}: intelligence Lv {{ lvl }}</span>
            <button
              class="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40"
              :disabled="lvl >= 5 || !canUpgradeIntelligence(i)"
              @click="upgradeGridIntelligence(i)"
            >
              Upgrade intelligence - cost {{ costGridIntelligence(i) }}
            </button>
          </div>
          <button
            class="mt-2 px-3 py-1 rounded bg-slate-600 disabled:opacity-40"
            :disabled="idleGrids >= MAX_IDLE_GRIDS || points.lt(game.cost('idleGrids'))"
            @click="buyIdleGrid"
          >
            Buy new grid - cost {{ game.cost('idleGrids') }}
          </button>
        </div>
        <div class="mt-2">
          <h3 class="text-sm font-bold mb-1">
            Upgrades
          </h3>
          <div class="flex flex-col gap-1">
            <button
              v-for="u in upgradeList"
              :key="u.id"
              class="text-left px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-xs"
              :disabled="!canBuy(u.id)"
              @click="buy(u.id)"
            >
              {{ u.name }} (Lv {{ level(u.id) }}) - cost {{ cost(u.id) }}
            </button>
          </div>
        </div>
        <button
          v-if="canPrestige"
          class="mt-3 px-3 py-1 rounded bg-amber-600"
          @click="prestige"
        >
          Prestige (Publish)
        </button>
        <div class="mt-2">
          <h3 class="text-sm font-bold mb-1">
            Pages Upgrades
          </h3>
          <div class="flex flex-col gap-1">
            <button
              v-for="u in pagesUpgradeList"
              :key="u.id"
              class="text-left px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-xs"
              :disabled="!canBuyPages(u.id)"
              @click="buyPages(u.id)"
            >
              {{ u.name }} (Lv {{ pageLevel(u.id) }}) - cost {{ pageCost(u.id) }} pages
            </button>
          </div>
        </div>
        <div class="mt-3">
          <h3 class="text-sm font-bold mb-1">
            Achievements
          </h3>
          <ul class="text-xs flex flex-col gap-1">
            <li
              v-for="a in achievementsList"
              :key="a.id"
            >
              <span :class="achievements.has(a.id) ? 'text-emerald-400' : 'text-slate-500'">
                {{ achievements.has(a.id) ? '[x]' : '[ ]' }} {{ a.name }}
              </span>
            </li>
          </ul>
        </div>
      </section>
      <section class="rounded-xl border border-slate-700 p-3 flex flex-col">
        <h2 class="text-lg font-bold mb-2">
          <span :style="{ color: theme.accent }">{{ theme.name }}</span> - Active Board ({{ rows }}x{{ cols }})
        </h2>
        <div
          class="relative board-frame rounded"
          :style="{ width: '480px', height: '480px', boxShadow: boardShadow }"
        >
          <div
            class="grid w-full h-full"
            :style="{ gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))`, gridTemplateRows: `repeat(${rows}, minmax(0,1fr))` }"
          >
            <button
              v-for="(t, i) in tiles"
              :key="i"
              class="flex items-center justify-center transition bg-cover bg-center bg-no-repeat text-slate-900 disabled:opacity-60 disabled:bg-[url('/art/tiles/tile_edge_disabled.svg')]"
              :style="{ fontSize: Math.max(10, Math.min(480/cols, 480/rows) * 0.5) + 'px' }"
              :class="selected.includes(i) ? 'bg-[url(\'/art/tiles/tile_edge_selected.svg\')]' : (cleanBoard ? 'bg-[url(\'/art/tiles/tile_edge_normal.svg\')]' : 'bg-[url(\'/art/tiles/tile_edge_normal.svg\')] hover:bg-[url(\'/art/tiles/tile_edge_hover.svg\')]')"
              @click="select(i)"
            >
              {{ selected.includes(i) ? '' : t }}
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
        <p class="mt-2 text-sm">
          Word: <span class="font-mono">{{ word }}</span>
        </p>
        <p class="text-sm">
          Points: {{ formatPoints(points) }} | Pages: {{ pages }} | Shards: {{ shards }}
        </p>
        <p class="text-xs text-slate-500">
          Words: {{ totalWords }} | Longest: {{ longestWord }} | Codex: {{ codex.size }}
        </p>
        <p
          v-if="challengeMode"
          class="text-xs text-amber-400"
        >
          Challenge: {{ challengeMode }}
        </p>
        <p
          v-if="dailyMode"
          class="text-xs text-cyan-400"
        >
          Daily: {{ dailySeed }} {{ dailyClaimed ? '(claimed)' : '' }}
        </p>
        <label class="mt-2 text-xs flex items-center gap-2">
          <input
            v-model="cleanBoard"
            type="checkbox"
          > Clean board
        </label>
      </section>
    </div>
  </div>
  <DebugPanel />
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from "vue";
import { storeToRefs } from "pinia";
import { useGame, ACHIEVEMENTS, MAX_IDLE_GRIDS } from "./engine/state";
import { layerThemeFor } from "./engine/themes";
import { isMuted, toggleMute } from "./engine/sound";
import DebugPanel from "./components/DebugPanel.vue";

const game = useGame();
const { points, pages, rows, cols, tiles, selected, word, totalWords, longestWord, codex, idleGrids, idleGridLevels, shards, challengeMode, dailySeed, dailyMode, dailyClaimed, achievements, layer, canShuffle } = storeToRefs(game);
const cleanBoard = ref(false);
const toast = ref<string | null>(null);
let toastTimer: ReturnType<typeof setTimeout> | null = null;
function showToast(msg: string, ms = 2000) {
  toast.value = msg;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.value = null; }, ms);
}
const muted = ref(isMuted());
function onToggleMute() { toggleMute(); muted.value = isMuted(); }
const theme = computed(() => layerThemeFor(layer.value));
const boardShadow = computed(() =>
  cleanBoard.value
    ? "none"
    : `inset 0 0 0 2px ${theme.value.accent}, inset 0 0 24px ${theme.value.tint}, 0 0 18px ${theme.value.tint}`,
);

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
function formatPoints(v: any) { const n = typeof v?.toNumber === "function" ? v.toNumber() : Number(v); if (n < 1e6) return String(Math.floor(n)); return n.toExponential(2).replace(/e\+/, "e"); }

function costGridIntelligence(i: number) { return game.costGridIntelligence(i); }
function canUpgradeIntelligence(i: number) { return game.points.gte(costGridIntelligence(i)); }
function upgradeGridIntelligence(i: number) { game.upgradeGridIntelligence(i); }
function buyIdleGrid() { game.buyIdleGrid(); }
function shuffle() { game.shuffle(); }

function pageLevel(id: string) { return game.pagesLevel(id); }
function pageCost(id: string) { return game.pagesCost(id); }
function canBuyPages(id: string) { return game.pages.gte(pageCost(id)); }
function buyPages(id: string) { game.buyPagesUpgrade(id); }

function onKeydown(e: KeyboardEvent) { if (e.target instanceof HTMLInputElement) return; if (e.key === "Enter") { e.preventDefault(); submit(); } }

onMounted(() => {
  game.init();
  window.addEventListener("keydown", onKeydown);
});

onUnmounted(() => {
  window.removeEventListener("keydown", onKeydown);
});

function select(i: number) { game.select(i); }
function clear() { game.clear(); }
function submit() { const ok = game.submit(); if (!ok) showToast("Not a valid word"); }
function copyLetters() { navigator.clipboard.writeText(game.copyLetters()).catch(() => {}); }
function exportSave() { const b64 = game.exportSave(); navigator.clipboard.writeText(b64).catch(() => {}); alert("Save copied to clipboard"); }
function importSave() { const b64 = prompt("Paste save:"); if (b64) { const ok = game.importSave(b64); alert(ok ? "Imported" : "Failed"); } }
function unlockRaw() { game.unlockRaw(); }
function buy(id: string) { game.buy(id); }
function level(id: string) { return game.level(id); }
function cost(id: string) { return game.cost(id); }
function canBuy(id: string) { return game.points.gte(cost(id)); }
function prestige() { game.prestige(); }
const canPrestige = computed(() => game.canPrestige());
function startChallenge() { game.startChallenge(); }
function startDaily() { game.startDaily(); }
function completeChallenge() { game.completeChallenge(); }
function autoSolve() { game.autoSolve(); }
function autoSubmit() { game.autoSubmit(); }
</script>



