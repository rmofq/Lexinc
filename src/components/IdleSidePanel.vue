<template>
  <section
    class="rounded-xl border border-slate-700 p-3 flex flex-col gap-2 font-['Trebuchet_MS',sans-serif] relative"
  >
    <header class="flex items-center justify-between">
      <h2 class="text-xl font-bold font-['Georgia',serif]">
        Idle Side
      </h2>
      <button
        v-if="!l1Unlocked"
        class="px-3 py-1.5 rounded bg-slate-600/50 text-sm text-slate-400 cursor-not-allowed touch-target"
        title="Purchase 'Page Press' in the Shard Tree (Primer -> Marginalia -> Reading Lamp -> Page Press) to unlock Publish"
        @click="emit('action-blocked', 'Unlock Page Press in Shard Tree: buy Primer -> Marginalia -> Reading Lamp -> Page Press (7 Shards total)')"
      >
        Prestige (Publish)
      </button>
      <button
        v-else-if="!canPrestige"
        class="px-3 py-1.5 rounded bg-purple-600/50 text-sm text-purple-200 cursor-not-allowed touch-target animate-pulse"
        :title="`Need ${formatNumber(pointsNeededForPublish)} more points to Publish`"
        @click="emit('action-blocked', `Need ${formatNumber(pointsNeededForPublish)} more points to Publish`)"
      >
        Prestige (Publish)
      </button>
      <button
        v-else
        class="px-3 py-1.5 rounded bg-purple-600 text-sm font-bold text-white touch-target animate-glow"
        @click="prestige"
      >
        Prestige (Publish)
      </button>
    </header>
    <p class="text-sm text-slate-400">
      Mini-grids: {{ idleGrids }} ({{ formatNumber(idleSpeed) }}x speed)
    </p>
    <p class="text-sm text-slate-500">
      Points: {{ formatNumber(points) }}
    </p>
    <p class="text-sm text-slate-500">
      Shards: {{ formatNumber(shards) }}
    </p>
    <div class="mt-2 flex gap-2 flex-wrap" v-if="layer >= 1">
      <button
        v-if="!challengeMode"
        class="px-3 py-1 rounded bg-purple-600 text-sm"
        @click="l1Unlocked ? (challengeSelected = challengeSelected ? null : 'challenges') : emit('action-blocked', 'Complete first Publish to unlock Challenges')"
      >
        Challenge
      </button>
      <div v-if="challengeSelected === 'challenges'" class="flex flex-col gap-1">
        <button
          v-for="c in CHALLENGES"
          :key="c.id"
          class="px-3 py-1 rounded bg-purple-600/80 text-xs hover:bg-purple-600"
          @click="startChallenge(c.id); challengeSelected = null"
        >
          {{ c.name }} - {{ c.description }}
        </button>
        <button
          class="px-3 py-1 rounded bg-slate-700 text-xs"
          @click="challengeSelected = null"
        >
          Cancel
        </button>
      </div>
      <button
        v-if="!challengeMode"
        class="px-3 py-1 rounded bg-cyan-600 text-sm"
        @click="l1Unlocked ? startDaily() : emit('action-blocked', 'Complete first Publish to unlock Daily')"
      >
        Daily
      </button>
      <button
        v-if="challengeMode"
        class="px-3 py-1 rounded bg-amber-600 text-sm"
        @click="completeChallenge"
      >
        Complete Challenge (+{{ challengeReward }} shards)
      </button>
      <button
        v-if="challengeMode"
        class="px-3 py-1 rounded bg-slate-700 text-sm"
        @click="endChallenge"
      >
        Abandon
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
    <div
      v-if="idleGridLevels.length"
      class="idle-grid-strip mt-2 grid grid-cols-3 gap-2 pb-2"
      aria-label="Idle grid activity"
    >
      <article
        v-for="(lvl, i) in idleGridLevels"
        :key="i"
        class="idle-grid-card rounded-lg border border-cyan-700/60 bg-slate-950/70 p-2"
        :style="{ gridRow: Math.floor(i / 3) + 1, gridColumn: (i % 3) + 1 }"
      >
        <h3 class="mb-1 text-xs font-semibold text-cyan-200">
          Grid {{ i + 1 }} <span class="text-slate-400">Int {{ lvl }}</span>
        </h3>
        <div class="idle-grid-scene">
          <div
            class="idle-mini-board"
            :style="{ gridTemplateColumns: `repeat(${miniGridSize(lvl)}, minmax(0, 1fr))` }"
          >
            <span
              v-for="cell in miniGridCells(lvl)"
              :key="cell"
              class="idle-mini-tile"
              :class="(cell + i) % 2 ? 'idle-mini-tile-dark' : 'idle-mini-tile-light'"
            />
          </div>
          <span
            v-for="(bubble, b) in bubbleCount(lvl)"
            :key="b"
            class="idle-word-bubble"
            :style="{ animationDelay: `${((i * 0.37 + b * 0.68) % 2.6)}s` }"
          >
            {{ idleWords[i]?.[b] ?? "AN" }}
          </span>
          <span
            class="idle-drop-target"
            aria-hidden="true"
          />
        </div>
      </article>
    </div>
    <div class="flex gap-2 flex-wrap mt-2">
      <button
        v-for="tab in tabs"
        :key="tab"
        class="px-3 py-1 rounded text-sm"
        :class="
          activeTab === tab
            ? tab === 'pages'
              ? 'l1-tab-active'
              : 'bg-indigo-600'
            : 'bg-slate-700'
        "
        @click="activeTab = tab"
      >
        {{ tabLabel(tab) }}
      </button>
    </div>
    <div
      v-if="activeTab === 'idle'"
      class="mt-2"
    >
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
        <transition name="fade" mode="out-in">
          <button
            v-if="points.gte(costGridIntelligence(i))"
            key="intel-btn-{{ i }}"
            class="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-sm"
            :disabled="lvl >= 5"
            @click="lvl >= 5 ? emit('action-blocked', 'Max intelligence level (5) reached') : upgradeGridIntelligence(i)"
          >
            Upgrade intelligence - cost {{ formatNumber(costGridIntelligence(i)) }}
          </button>
        </transition>
      </div>
      <button
        v-if="game.isUpgradeUnlocked('idleGrids')"
        class="mt-2 px-3 py-1 rounded bg-slate-600 disabled:opacity-40 text-sm"
        :disabled="idleGrids >= MAX_IDLE_GRIDS || points.lt(game.cost('idleGrids'))"
        @click="idleGrids >= MAX_IDLE_GRIDS ? emit('action-blocked', `Max idle grids (${MAX_IDLE_GRIDS}) reached`) : points.lt(game.cost('idleGrids')) ? emit('action-blocked', `Need ${formatNumber(game.cost('idleGrids') - points.toNumber())} more points`) : buyIdleGrid()"
      >
        Buy new grid - cost {{ formatNumber(game.cost("idleGrids")) }}
      </button>
      <p
        v-else
        class="mt-2 text-xs text-slate-500"
      >
        A new grid unlocks at {{ formatNumber(unlockPoints("idleGrids")) }} points.
      </p>
    </div>
    <div
      v-if="activeTab === 'upgrades'"
      class="mt-2"
    >
      <h3 class="text-base font-bold mb-1 font-['Georgia',serif]">
        Upgrades
      </h3>
      <div class="flex flex-col gap-1">
        <button
          v-for="u in visibleUpgradeList"
          :key="u.id"
          class="text-left px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-sm"
          :disabled="!canBuy(u.id)"
          :title="`${u.desc}`"
          @click="!canBuy(u.id) ? emit('action-blocked', `Need ${formatNumber(cost(u.id) - points.toNumber())} more points for ${u.name}`) : buy(u.id)"
        >
          {{ u.name }} (Lv {{ level(u.id) }}) - cost {{ formatNumber(cost(u.id)) }}
        </button>
      </div>
      <p
        v-if="nextUpgrade"
        class="mt-2 text-xs text-slate-500"
      >
        Next: {{ nextUpgrade.name }} at {{ formatNumber(unlockPoints(nextUpgrade.id)) }} points.
      </p>
    </div>
    <button
      v-if="canPrestige"
      class="mt-3 px-3 py-1 rounded bg-amber-600 text-sm"
      @click="prestige"
    >
      Prestige (Publish)
    </button>
    <div
      v-if="activeTab === 'pages'"
      class="l1-page-surface mt-2 rounded-xl border p-3"
    >
      <div class="l1-page-header mb-3 flex items-center gap-3 rounded-lg p-2">
        <svg
          class="l1-page-icon h-10 w-10 shrink-0"
          viewBox="0 0 48 48"
          fill="none"
          aria-hidden="true"
        >
          <path d="M7 9.5c6-2 11-1 17 2v28c-6-3-11-4-17-2v-28Z" />
          <path d="M41 9.5c-6-2-11-1-17 2v28c6-3 11-4 17-2v-28Z" />
          <path d="M12 16c3-.5 6 0 9 1.3M12 21c3-.5 6 0 9 1.3M36 16c-3-.5-6 0-9 1.3M36 21c-3-.5-6 0-9 1.3" />
        </svg>
        <div>
          <p class="text-[10px] font-bold uppercase tracking-[0.18em] text-amber-200/70">
            Layer 1 / Publish
          </p>
          <h3 class="text-lg font-bold font-['Georgia',serif] text-amber-100">
            The Archive
          </h3>
        </div>
      </div>
      <p class="mb-2 text-xs text-slate-500">
        Publish resets L0 progress for Pages. These permanent upgrades improve future L0 runs and Pages earnings.
      </p>
      <div class="flex flex-col gap-1">
        <button
          v-for="u in visiblePagesUpgradeList"
          :key="u.id"
          class="l1-upgrade-button text-left px-2 py-1 rounded disabled:opacity-40 text-sm"
          :disabled="!canBuyPages(u.id)"
          :title="u.description"
          @click="!canBuyPages(u.id) ? emit('action-blocked', `Need ${formatNumber(pageCost(u.id) - game.pages.toNumber())} more Pages for ${u.name}`) : buyPages(u.id)"
        >
          <span class="block">
            {{ u.name }} (Lv {{ pageLevel(u.id) }}) - cost {{ formatNumber(pageCost(u.id)) }} Pages
          </span>
          <span class="block text-xs text-slate-400">
            {{ u.description }}
          </span>
        </button>
      </div>
      <p
        v-if="nextPagesUpgrade"
        class="mt-2 text-xs text-slate-500"
      >
        Next: {{ nextPagesUpgrade.name }} at {{ formatNumber(unlockPages(nextPagesUpgrade.id)) }} Pages.
      </p>
    </div>
    <ShardTree
      v-if="activeTab === 'shards'"
      @unlock-guidance="emit('action-blocked', 'Unlock Page Press in Shard Tree: buy Primer -> Marginalia -> Reading Lamp -> Page Press (7 Shards total)')"
    />
    <div
      v-if="activeTab === 'achievements'"
      class="mt-3"
    >
      <h3 class="text-base font-bold mb-1 font-['Georgia',serif]">
        Achievements
      </h3>
      <section
        v-for="group in achievementGroups"
        :key="group.name"
        class="mb-3"
      >
        <h4 class="mb-1 font-semibold text-indigo-200">
          {{ group.name }}
        </h4>
        <ol class="flex flex-col gap-2">
          <li
            v-for="a in group.highestTier"
            :key="a.id"
            class="rounded bg-slate-900/70 px-2 py-1"
          >
            <p :class="achievements.has(a.id) ? 'text-emerald-400' : 'text-slate-300'">
              Tier {{ a.tier }}: {{ a.name }}
            </p>
            <p class="text-xs text-slate-500">
              {{ a.description }}
            </p>
            <p class="text-xs text-amber-300">
              Reward: {{ formatNumber(a.reward.amount) }} {{ rewardLabel(a.reward.resource) }}
            </p>
          </li>
        </ol>
      </section>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from "vue";
import { storeToRefs } from "pinia";
import { useGame, ACHIEVEMENTS, MAX_IDLE_GRIDS, CHALLENGES } from "../engine/state";
import { BALANCE } from "../engine/balance";
import * as dict from "../engine/dictionary";
import type { AchievementDefinition } from "../engine/achievements";
import { formatNumber } from "../formatNumber";
import ShardTree from "./ShardTree.vue";

const emit = defineEmits<{
  "action-blocked": [reason: string];
}>();

const game = useGame();
const { points, shards, idleGrids, idleGridLevels, achievements, layer, challengeMode, challengeReward, l1Unlocked } =
  storeToRefs(game);

const activeTab = ref("upgrades");
const tabs = computed(() => ["upgrades", "idle", "achievements", "shards", ...(l1Unlocked.value ? ["pages"] : [])]);
const challengeSelected = ref<string | null>(null);

const publishThreshold = computed(() => game.publishThreshold());

const pointsNeededForPublish = computed(() => {
  if (l1Unlocked.value && !canPrestige.value) {
    return Math.max(0, publishThreshold.value - game.points.toNumber());
  }
  return 0;
});

const upgradeList = [
  { id: "grid", name: "Grid Growth", desc: "Grow the active board" },
  { id: "tileValue", name: "Tile Value", desc: "+1 base tile value" },
  { id: "idleGrids", name: "Idle Grid", desc: "+1 mini-grid" },
  { id: "lengthMult", name: "Length Multiplier", desc: "+0.1 length exponent" },
  { id: "idleSpeed", name: "Idle Speed", desc: "Idle grids tick faster" },
  { id: "reroll", name: "Reroll Cooldown", desc: "Re-roll board (cooldown)" },
  { id: "wildcard", name: "Wildcard Chance", desc: "+1% wildcard tiles" },
];
const pagesUpgradeList = [
  { id: "pageGain", name: "Printing Press", description: "+1 Page on each Publish per level." },
  { id: "multiplier", name: "Page Multiplier", description: "+50% word and idle points per level." },
  { id: "idleAutomation", name: "Idle Automation", description: "+50% idle income per level." },
  { id: "unabridged", name: "Unabridged Dictionary", description: "Add rare raw-only words to the dictionary." },
  { id: "bookPages", name: "Book Pages", description: "More pages per book = more Pages income per sell." },
  { id: "arrangementIntelligence", name: "Arrangement Intelligence", description: "Higher intelligence = higher sellability multiplier." },
  { id: "marketing", name: "Marketing", description: "Multiplier on Pages gained per sell." },
  { id: "design", name: "Design", description: "Better presentation quality affects sellability and Pages per sell." },
];
const visibleUpgradeList = computed(() => upgradeList.filter((u) => game.isUpgradeUnlocked(u.id)));
const nextUpgrade = computed(() => upgradeList.find((u) => !game.isUpgradeUnlocked(u.id)) ?? null);
const visiblePagesUpgradeList = computed(() =>
  pagesUpgradeList.filter((u) => game.isPagesUpgradeUnlocked(u.id)),
);
const nextPagesUpgrade = computed(
  () => pagesUpgradeList.find((u) => !game.isPagesUpgradeUnlocked(u.id)) ?? null,
);

const achievementGroups = computed(() => {
  const groups = new Map<string, AchievementDefinition[]>();
  for (const achievement of ACHIEVEMENTS) {
    const group = groups.get(achievement.group) ?? [];
    group.push(achievement);
    groups.set(achievement.group, group);
  }
  return [...groups].map(([name, groupAchievements]) => {
    const sorted = [...groupAchievements].sort((a, b) => a.tier - b.tier);
    const unlocked = sorted.filter((a) => game.achievements.has(a.id));
    const highestUnlocked = unlocked.length > 0 ? unlocked[unlocked.length - 1] : sorted[0];
    return { name, achievements: sorted, highestTier: [highestUnlocked] };
  });
});

const idleSpeed = computed(() => 1 + game.level("idleSpeed") * 0.25);
const idleWords = ref<string[][]>([]);
const fallbackWords = ["AN", "CAT", "WORD", "GRID", "WORDS", "LEXICON", "THOUGHT", "PUZZLES"];
let idleWordTimers: number[] = [];

const ANIMATION_DURATION = 2600;
const STAGGER_BASE = 370;

function sampleIdleWord(level: number) {
  const minLength = Math.min(2 + level, 9);
  const maxLength = Math.min(4 + level, 12);
  const submittedWords = [...game.codex].filter(
    (word) => word.length >= minLength && word.length <= maxLength,
  );
  const fallbacks = fallbackWords.filter(
    (word) => word.length >= minLength && word.length <= maxLength,
  );
  const fallbackWord = fallbacks[Math.floor(Math.random() * fallbacks.length)];
  const word = submittedWords.length
    ? submittedWords[Math.floor(Math.random() * submittedWords.length)]
    : dict.cleanSize() > 0
      ? dict.sampleWord(minLength, maxLength)
      : null;
  return (word ?? fallbackWord ?? "an").toUpperCase();
}

function refreshIdleWords(gridIndex: number, level: number) {
  const bubbleCt = bubbleCount(level);
  const newWords: string[] = [];
  for (let b = 0; b < bubbleCt; b++) {
    newWords.push(sampleIdleWord(level));
  }
  const current = [...idleWords.value];
  current[gridIndex] = newWords;
  idleWords.value = current;
}

function startIdleWordTimers() {
  idleWordTimers.forEach((t) => window.clearInterval(t));
  idleWordTimers = [];
  idleGridLevels.value.forEach((level, i) => {
    const stagger = (i * STAGGER_BASE) % ANIMATION_DURATION;
    refreshIdleWords(i, level);
    setTimeout(() => {
      const timer = window.setInterval(() => refreshIdleWords(i, level), ANIMATION_DURATION);
      idleWordTimers.push(timer);
    }, stagger);
  });
}

onMounted(() => {
  startIdleWordTimers();
});

onUnmounted(() => {
  idleWordTimers.forEach((t) => window.clearInterval(t));
});

function miniGridSize(level: number) {
  return Math.min(4, 2 + level);
}
function miniGridCells(level: number) {
  return Array.from({ length: miniGridSize(level) ** 2 }, (_, index) => index);
}
function bubbleCount(level: number) {
  return Math.min(3, 1 + Math.floor(level / 2));
}
function unlockPoints(id: string) {
  return (BALANCE.unlocks.points as Record<string, number>)[id] ?? 0;
}
function unlockPages(id: string) {
  return (BALANCE.unlocks.pages as Record<string, number>)[id] ?? 0;
}
function rewardLabel(resource: string) {
  return resource === "points" ? "points" : resource;
}
function tabLabel(tab: string) {
  if (tab === "shards") return "Shard Tree";
  if (tab === "pages") return "L1 Pages";
  return tab.charAt(0).toUpperCase() + tab.slice(1);
}
function costGridIntelligence(i: number) {
  return game.costGridIntelligence(i);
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
function startChallenge(id: string) {
  game.startChallengeRun(id);
}
function startDaily() {
  game.startDaily();
}
function completeChallenge() {
  game.completeChallenge();
}
function endChallenge() {
  game.endChallenge();
}
function autoSolve() {
  game.autoSolve();
}
function autoSubmit() {
  game.autoSubmit();
}
</script>

<style scoped>
.idle-grid-card {
  width: 148px;
}

.idle-grid-scene {
  position: relative;
  height: 92px;
  overflow: hidden;
}

.idle-mini-board {
  position: absolute;
  top: 3px;
  left: 50%;
  display: grid;
  width: 68px;
  height: 68px;
  transform: translateX(-50%);
  border: 1px solid rgb(148 163 184 / 60%);
  box-shadow: 0 4px 10px rgb(0 0 0 / 35%);
}

.idle-mini-tile {
  border: 1px solid rgb(15 23 42 / 65%);
}

.idle-mini-tile-light {
  background: #cbd5e1;
}

.idle-mini-tile-dark {
  background: #64748b;
}

.idle-word-bubble {
  position: absolute;
  top: 8px;
  left: 50%;
  z-index: 1;
  padding: 2px 6px;
  border: 1px solid rgb(103 232 249 / 65%);
  border-radius: 999px;
  background: rgb(8 47 73 / 95%);
  color: #cffafe;
  font-size: 9px;
  font-weight: 700;
  opacity: 0;
  animation: idle-word-drop 2.6s ease-in infinite;
  white-space: nowrap;
}

.idle-drop-target {
  position: absolute;
  right: 6px;
  bottom: 4px;
  left: 6px;
  border-bottom: 1px dashed rgb(103 232 249 / 40%);
}

@keyframes idle-word-drop {
  0% {
    transform: translate(-50%, -8px) scale(0.75);
    opacity: 1;
  }
  70% {
    transform: translate(-50%, 68px) scale(1);
    opacity: 1;
  }
  85% {
    transform: translate(-50%, 68px) scale(1);
    opacity: 1;
  }
  100% {
    transform: translate(-50%, 78px) scale(0.85);
    opacity: 0;
  }
}

.l1-tab-active {
  border: 1px solid rgb(245 158 11 / 60%);
  background: linear-gradient(135deg, #92400e, #78350f);
  color: #fef3c7;
  box-shadow: inset 0 0 12px rgb(251 191 36 / 12%);
}

.l1-page-surface {
  border-color: rgb(180 83 9 / 55%);
  background:
    radial-gradient(ellipse at 15% 0%, rgb(245 158 11 / 10%), transparent 50%),
    linear-gradient(155deg, rgb(41 30 21 / 96%), rgb(15 23 42 / 96%) 72%);
  box-shadow: inset 0 1px rgb(253 230 138 / 8%), 0 12px 32px rgb(0 0 0 / 18%);
}

.l1-page-header {
  border: 1px solid rgb(217 119 6 / 35%);
  background: linear-gradient(110deg, rgb(120 53 15 / 35%), rgb(41 30 21 / 5%));
}

.l1-page-icon {
  stroke: #fbbf24;
  stroke-width: 1.7;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.l1-upgrade-button {
  border: 1px solid rgb(180 83 9 / 30%);
  background: rgb(68 45 27 / 70%);
}

.l1-upgrade-button:hover {
  background: rgb(92 55 25 / 85%);
}

@media (prefers-reduced-motion: reduce) {
  .idle-word-bubble {
    animation-duration: 7s;
  }
}
.fade-enter-active, .fade-leave-active {
  transition: opacity 0.3s ease;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
}
</style>