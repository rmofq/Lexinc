<template>
  <section class="rounded-xl border border-slate-700 p-3 flex flex-col font-['Trebuchet_MS',sans-serif]" :style="{ borderColor: theme.accent }">
    <div v-if="flashActive" class="publish-flash absolute inset-0 z-50 pointer-events-none" :class="{ active: flashActive }" />
    <div class="publish-books absolute inset-0 z-49 pointer-events-none">
      <div
        v-for="(b, i) in publishBooks"
        :key="i"
        class="publish-book absolute text-[clamp(1.5rem,6vw,3rem)] pointer-events-none"
        :style="{
          left: b.left + 'px',
          top: b.top + 'px',
          opacity: flashActive ? 1 : 0,
          transform: flashActive ? 'translateY(-120px) scale(1.2)' : 'translateY(0) scale(0.8)',
          transition: flashActive ? 'opacity 0.6s ease-out, transform 0.6s ease-out' : 'opacity 0.3s ease-out, transform 0.3s ease-out',
        }"
      >
        📖
      </div>
    </div>
    <header class="flex items-center justify-between mb-3">
      <h2 class="font-bold text-[clamp(1rem,4vw,1.5rem)]">
        <span :style="{ color: theme.accent }">{{ theme.name }}</span> - Active Board ({{ rows }}x{{ cols }})
      </h2>
      <div class="flex items-center gap-2">
        <label class="text-[clamp(0.75rem,3vw,1rem)] flex items-center gap-2">
          <input v-model="cleanBoard" type="checkbox"> Clean board
        </label>
        <div class="flex items-center gap-1">
          <button
            v-for="l in layerButtons"
            :key="l.id"
            class="px-2 py-1 rounded text-[clamp(0.7rem,2.5vw,0.8rem)] font-semibold touch-target transition"
            :class="[
              l.locked ? 'bg-slate-600/50 text-slate-400 cursor-not-allowed' : 'bg-slate-700 hover:bg-slate-600 text-slate-100'
            ]"
            :style="l.id === layer ? { backgroundColor: theme.accent, color: '#ffffff', boxShadow: `0 0 12px ${theme.accent}30` } : ''"
            :title="l.locked ? 'Locked — complete previous layers' : `Switch to Layer ${l.id}`"
            @click="switchLayer(l.id)"
          >
            {{ l.locked ? '?' : `L${l.id}` }}
          </button>
        </div>
        <button class="text-[clamp(0.75rem,3vw,1rem)] px-2 py-1 rounded bg-slate-700 hover:bg-slate-600 touch-target" @click="toggleFullscreen" title="Fullscreen">
          ⛶
        </button>
      </div>
    </header>
    <div v-if="comboStatus.bonusPercent > 0" class="combo-notification mb-2 px-3 py-1 rounded-lg bg-cyan-900/40 border border-cyan-400/30 text-cyan-300 text-sm font-mono text-center shadow-lg animate-fade-in">
      Combo +{{ comboStatus.bonusPercent }}% · {{ comboStatus.streak }}-chain
    </div>

    <div class="flex flex-col md:flex-row gap-4">
      <div class="flex flex-col items-center gap-3 flex-1 min-w-0">
          <div class="relative board-frame aspect-square w-full max-w-[min(360px,45vw)] shrink-0 p-6 overflow-hidden rounded-3xl border-2" :style="{ borderColor: theme.accent, boxShadow: boardShadow }" data-tutorial-target="board">
          <div class="grid w-full h-full rounded-3xl p-2" :style="{
            gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))`,
            gridTemplateRows: `repeat(${rows}, minmax(0,1fr))`,
            gap: Math.max(2, Math.min(8, 360 / Math.max(cols, rows) * 0.12)) + 'px',
          }">
            <button
              v-for="(t, i) in tiles"
              :key="i"
              class="flex items-center justify-center transition bg-cover bg-center bg-no-repeat text-white text-[clamp(12px,4vw,28px)] font-bold drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] relative disabled:opacity-60 disabled:bg-[url('/art/tiles/tile_edge_disabled.svg')]"
              :class="
                [
                  selected.includes(i) ? 'selected' : '',
                  selectionValid && selected.includes(i) ? 'valid' : '',
                  cleanBoard
                    ? 'bg-[url(\'/art/tiles/tile_edge_normal.svg\')]'
                    : 'bg-[url(\'/art/tiles/tile_edge_normal.svg\')] hover:bg-[url(\'/art/tiles/tile_edge_hover.svg\')]'
                ].join(' ')
              "
              @click="select(i)"
            >
              {{ selected.includes(i) ? "" : t }}
            </button>
          </div>
          <div v-if="!cleanBoard" class="absolute inset-0 pointer-events-none" :style="{ background: theme.tint, mixBlendMode: 'overlay' }" />
          <img v-if="!cleanBoard" src="/art/frames/frame_board.svg" class="absolute inset-0 w-full h-full pointer-events-none" alt="" />
        </div>

        <div ref="rackEl" class="w-full max-w-[min(360px,45vw)] flex flex-nowrap justify-center gap-1.5 min-h-[52px]" aria-label="Selected tiles" aria-live="polite">
          <button
            v-for="(tileIndex, position) in selected"
            :key="`${tileIndex}-${position}`"
            class="rack-tile flex h-14 min-w-0 flex-shrink items-center justify-center rounded-lg border border-indigo-300/70 bg-indigo-950/80 px-3 font-bold text-indigo-100 shadow-lg touch-target"
            :class="{ valid: selectionValid }"
            :style="rackTileStyle"
            @click="select(tileIndex)"
          >
            {{ tiles[tileIndex] }}
          </button>
          <span v-if="!selected.length" class="text-slate-500 text-[clamp(0.75rem,2.5vw,0.875rem)] self-center">No tiles selected</span>
        </div>
      </div>

      <aside class="md:w-[min(248px,26vw)] w-full flex flex-col gap-3 shrink-0">
        <div class="flex flex-col gap-2">
          <div class="flex gap-2 flex-wrap">
            <button class="flex-1 min-w-0 min-h-[48px] px-4 py-2 rounded bg-indigo-700 disabled:opacity-40 text-[clamp(0.875rem,3.5vw,1rem)] touch-target" :disabled="!canShuffle" @click="shuffle">Shuffle</button>
            <button class="flex-1 min-w-0 min-h-[48px] px-4 py-2 rounded bg-slate-600 text-[clamp(0.875rem,3.5vw,1rem)] touch-target" @click="clear">Clear</button>
            <button class="flex-1 min-w-0 min-h-[48px] px-4 py-2 rounded bg-emerald-600 text-[clamp(0.875rem,3.5vw,1rem)] touch-target" data-tutorial-target="submit" @click="submit">Submit</button>
          </div>
            <details class="group">
            <summary class="flex gap-2">
              <button class="flex-1 min-w-0 min-h-[48px] px-4 py-2 rounded bg-slate-700 hover:bg-slate-600 text-[clamp(0.875rem,3.5vw,1rem)] touch-target" @click="copyLetters">Copy letters</button>
              <span class="text-xs text-slate-400 self-center">▼</span>
            </summary>
            <div class="mt-1 flex flex-col gap-1 pl-2 border-l border-slate-700">
              <button class="w-full min-h-[44px] px-3 py-1.5 rounded bg-slate-700 hover:bg-slate-600 text-[clamp(0.875rem,3vw,0.9rem)] touch-target" @click="exportSave">Export save</button>
              <button class="w-full min-h-[44px] px-3 py-1.5 rounded bg-slate-700 hover:bg-slate-600 text-[clamp(0.875rem,3vw,0.9rem)] touch-target" @click="importSave">Import save</button>
              <button class="w-full min-h-[44px] px-3 py-1.5 rounded bg-slate-700 hover:bg-slate-600 text-[clamp(0.875rem,3vw,0.9rem)] touch-target" @click="unlockRaw">Unlock Raw</button>
            </div>
          </details>
        </div>

          <div class="bg-slate-900/50 rounded-lg p-3 space-y-2">
            <div class="grid grid-cols-2 gap-2 text-[clamp(0.875rem,3vw,1rem)]">
              <div class="text-slate-400">Points</div>
              <div class="font-mono text-right text-slate-100" data-tutorial-target="points-display">{{ formatNumber(points) }}</div>
              <div class="text-slate-400">Pages</div>
              <div class="font-mono text-right text-slate-100">{{ formatNumber(pages) }}</div>
              <div class="text-slate-400">Shards</div>
              <div class="font-mono text-right text-slate-100">{{ formatNumber(shards) }}</div>
              <div class="text-slate-400">Idle income/s</div>
              <div class="font-mono text-right text-cyan-300">{{ idleRatePerSec.toFixed(1) }}</div>
            </div>
            <div class="border-t border-slate-700 pt-2 space-y-1 text-[clamp(0.75rem,2.5vw,0.875rem)]">
            <p v-if="l1Unlocked" class="text-amber-200/80">L1 / Next Publish: {{ formatNumber(publishThreshold) }} pts → +{{ formatNumber(nextPages) }} Pages</p>
            <p v-if="comboStatus.bonusPercent > 0" class="text-cyan-200 font-semibold">Combo +{{ comboStatus.bonusPercent }}% / {{ comboStatus.streak }}-chain / {{ Math.ceil(comboStatus.remainingMs / 1000) }}s</p>
            <p class="text-slate-400">Words: {{ totalWords }} | Longest: {{ longestWord || "—" }} | Codex: {{ codex.size }}</p>
            <p class="text-slate-400">Grid: {{ rows }}x{{ cols }} ({{ rows * cols }} tiles)</p>
            <p class="text-slate-400">Upgrades: {{ Object.values(upgrades).reduce((a,b)=>a+b,0) }} total levels</p>
            <p v-if="challengeMode" class="text-amber-400">Challenge: {{ challengeMode }}</p>
            <p v-if="dailyMode" class="text-cyan-400">Daily: {{ dailySeed }} {{ dailyClaimed ? "(claimed)" : "" }}</p>
          </div>
          <div class="border-t border-slate-700 pt-2 space-y-1" v-if="l1Unlocked">
            <div class="text-amber-300 font-semibold text-[clamp(0.75rem,2vw,0.875rem)] mb-1">Current Book</div>
            <div class="grid grid-cols-2 gap-2 text-[clamp(0.7rem,2.5vw,0.875rem)]">
              <div class="text-slate-400">Words</div>
              <div class="font-mono text-right text-slate-100">{{ currentBookWords.length }}</div>
              <div class="text-slate-400">Sellability</div>
              <div class="font-mono text-right text-cyan-300">{{ currentSellability.toFixed(2) }}</div>
              <div class="text-slate-400">Est. Pages</div>
              <div class="font-mono text-right text-amber-300">{{ formatNumber(estimatedPages) }}</div>
            </div>
            <p v-if="booksPublished > 0" class="text-slate-500 text-xs mt-1">Books published: {{ booksPublished }} | Total words: {{ totalWordsPublished }} | Total Pages from books: {{ formatNumber(totalPagesFromBooks) }}</p>
          </div>
          <div class="border-t border-slate-700 pt-2 space-y-1">
            <div v-if="bestWord" class="flex items-center justify-between text-[clamp(0.75rem,2vw,0.875rem)] font-semibold text-amber-300 mb-1">
              <span>Best word</span>
              <span class="font-mono">{{ formatNumber(bestWord.points) }}</span>
            </div>
            <div v-if="bestWord" class="flex items-center justify-between gap-2 text-[clamp(0.75rem,2vw,0.875rem)] px-2 py-2 rounded bg-amber-900/20 border border-amber-500/30">
              <span class="text-amber-200 truncate">{{ bestWord.word }}</span>
              <span class="font-mono text-right min-w-[40px] text-amber-400">{{ formatNumber(bestWord.points) }}</span>
            </div>
            <div class="flex items-center justify-between text-[clamp(0.75rem,2vw,0.875rem)] font-semibold text-slate-300 mb-1 mt-2">
              <span>Word History</span>
              <span>{{ wordHistory.length }}</span>
            </div>
            <div class="space-y-0.5 max-h-[120px] overflow-y-auto pr-1">
              <div
                v-for="(entry, i) in wordHistory"
                :key="i"
                class="flex items-center justify-between gap-2 text-[clamp(0.75rem,2vw,0.875rem)] px-2 py-2 rounded hover:bg-slate-800/50 cursor-pointer touch-target"
                @click="toggleBreakdown(i)"
              >
                <span class="text-slate-200 truncate">{{ entry.word }}</span>
                <span
                  :class="showBreakdown === i ? 'text-cyan-400 underline' : 'text-slate-400'"
                  class="font-mono text-right min-w-[40px]"
                >{{ formatNumber(entry.points) }}</span>
                <span
                  v-if="showBreakdown === i"
                  class="text-[clamp(0.7rem,2vw,0.8rem)] text-slate-400 ml-2 whitespace-pre-wrap"
                >{{ breakdownText(entry.breakdown) }}</span>
              </div>
            </div>
            <p v-if="showBreakdown !== null" class="text-[clamp(0.7rem,2vw,0.8rem)] text-slate-500 mt-1">
              (^ = to the power of)
            </p>
          </div>
        </div>
      </aside>
    </div>
  </section>
</template>

<style scoped>
.touch-target {
  touch-action: manipulation;
  min-height: 44px;
  min-width: 44px;
}
button.touch-target:active {
  opacity: 0.8;
}
.hide-scrollbar {
  scrollbar-width: none;
}
.hide-scrollbar::-webkit-scrollbar {
  display: none;
}
.board-frame {
  touch-action: none;
  overscroll-behavior: contain;
}
.board-frame::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}
.board-frame::-webkit-scrollbar-track {
  background: rgba(15, 23, 42, 0.5);
}
.board-frame::-webkit-scrollbar-thumb {
  background: #475569;
  border-radius: 4px;
}
.board-frame::-webkit-scrollbar-thumb:hover {
    background: #64748b;
  }
  .board-frame button {
    border: 2px solid rgba(255, 255, 255, 0.3);
    box-shadow: inset 0 2px 4px rgba(255, 255, 255, 0.2),
                inset 0 -2px 4px rgba(0, 0, 0, 0.3),
                0 4px 6px rgba(0, 0, 0, 0.4);
    background-clip: padding-box;
  }
  .board-frame button:not(:disabled):hover {
    border-color: rgba(255, 255, 255, 0.6);
    box-shadow: inset 0 2px 4px rgba(255, 255, 255, 0.3),
                inset 0 -2px 4px rgba(0, 0, 0, 0.2),
                0 6px 12px rgba(0, 0, 0, 0.5);
  }
  .board-frame button.selected {
    border-color: #6366f1;
    box-shadow: inset 0 2px 4px rgba(99, 102, 241, 0.3),
                inset 0 -2px 4px rgba(0, 0, 0, 0.3),
                0 0 12px rgba(99, 102, 241, 0.6);
  }
  .board-frame button.valid {
    border-color: #34d399;
    box-shadow: inset 0 2px 4px rgba(52, 211, 153, 0.35),
                inset 0 -2px 4px rgba(0, 0, 0, 0.3),
                0 0 16px rgba(52, 211, 153, 0.7);
  }
  .rack-tile {
    font-size: clamp(1.5rem, 5vw, 2.5rem);
    transition: box-shadow 0.18s ease, border-color 0.18s ease, background-color 0.18s ease, color 0.18s ease;
  }
  .rack-tile.valid {
    border-color: #34d399;
    background: rgba(6, 78, 59, 0.9);
    color: #d1fae5;
    box-shadow: 0 0 14px rgba(52, 211, 153, 0.6), inset 0 0 8px rgba(52, 211, 153, 0.35);
  }
  @keyframes fade-in {
  from { opacity: 0; transform: translateY(-10px); }
  to { opacity: 1; transform: translateY(0); }
}
.animate-fade-in {
  animation: fade-in 0.3s ease-out forwards;
}
  @media (pointer: coarse) {
    .board-frame button {
      min-height: 64px;
      min-width: 64px;
    }
    .board-frame .grid {
      gap: 2px;
    }
    aside {
      min-width: 280px;
    }
  }
  .publish-flash {
    position: absolute;
    inset: 0;
    background: radial-gradient(circle at center, rgba(255, 212, 59, 0.35) 0%, transparent 70%);
    mix-blend-mode: screen;
    opacity: 0;
    transition: opacity 0.3s ease-out;
    pointer-events: none;
  }
  .publish-flash.active {
    opacity: 1;
  }
  .publish-books {
    position: absolute;
    inset: 0;
  }
  .publish-book {
    color: #fbbf24;
    filter: drop-shadow(0 2px 4px rgba(0,0,0,0.8));
  }
</style>

<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted, watch } from "vue";
import { storeToRefs } from "pinia";
import { useGame, wordHistory } from "../engine/state";
import { layerThemeFor } from "../engine/themes";
import { formatNumber } from "../formatNumber";
import type { WordScoreBreakdown } from "../engine/scoring";
import { playSound } from "../engine/sound";
import { isWordWithWildcards } from "../engine/dictionary";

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
  upgrades,
  idleRatePerSec,
  booksPublished,
  totalWordsPublished,
  totalPagesFromBooks,
  publishFlash,
  bookPagesLevel,
  arrangementIntelligenceLevel,
  marketingLevel,
  designLevel,
  pageGainLevel,
} = storeToRefs(game);
const props = defineProps<{ cleanBoard: boolean }>();
const emit = defineEmits<{
  "update:cleanBoard": [value: boolean];
  "invalid-word": [];
  "action-blocked": [reason: string];
}>();
const cleanBoard = computed({
  get: () => props.cleanBoard,
  set: (value: boolean) => emit("update:cleanBoard", value),
});
const theme = computed(() => layerThemeFor(layer.value));

const flashActive = ref(false);
const publishBooks = ref<{ left: number; top: number }[]>([]);

watch(publishFlash, () => {
  flashActive.value = true;
  const rect = document.querySelector(".board-frame")?.getBoundingClientRect();
  const w = rect ? rect.width : 360;
  const h = rect ? rect.height : 360;
  publishBooks.value = Array.from({ length: 6 }, () => ({
    left: w * 0.2 + Math.random() * w * 0.6,
    top: h * 0.3 + Math.random() * h * 0.4,
  }));
  setTimeout(() => {
    flashActive.value = false;
  }, 700);
});

const layerButtons = computed(() => {
  const maxLayer = 5;
  const buttons = [];
  for (let l = 0; l <= maxLayer; l++) {
    if (l === 0) {
      buttons.push({ id: 0, locked: false });
    } else if (l === 1) {
      buttons.push({ id: 1, locked: !l1Unlocked.value });
    } else {
      // Only show next locked layer as "?"
      const prevUnlocked = l === 2 ? l1Unlocked.value : false; // L2+ not implemented yet
      buttons.push({ id: l, locked: !prevUnlocked });
    }
  }
  return buttons;
});

function switchLayer(targetLayer: number) {
  if (targetLayer === 0) {
    game.layer = 0;
  } else if (targetLayer === 1 && l1Unlocked.value) {
    game.layer = 1;
  } else if (targetLayer === 1 && !l1Unlocked.value) {
    emit("action-blocked", "Complete first Publish to unlock Layer 1");
  } else if (targetLayer >= 2 && !l1Unlocked.value) {
    emit("action-blocked", "Complete first Publish to unlock Layer 2+");
  } else {
    // L2+ not implemented yet
    emit("action-blocked", "Layers 2+ are not implemented yet");
  }
  playSound("purchase");
}

const showBreakdown = ref<number | null>(null);
const isFullscreen = ref(false);
function toggleBreakdown(i: number) { showBreakdown.value = showBreakdown.value === i ? null : i; }
function toggleFullscreen() {
  const el = document.documentElement;
  if (!isFullscreen.value) {
    el.requestFullscreen().catch(() => {});
  } else {
    document.exitFullscreen().catch(() => {});
  }
}
onMounted(() => {
  document.addEventListener("fullscreenchange", onFullscreenChange);
  if (rackEl.value && typeof ResizeObserver !== "undefined") {
    rackWidth.value = rackEl.value.clientWidth || 360;
    rackObserver = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width;
      if (w) rackWidth.value = w;
    });
    rackObserver.observe(rackEl.value);
  }
});
onUnmounted(() => {
  document.removeEventListener("fullscreenchange", onFullscreenChange);
  rackObserver?.disconnect();
  rackObserver = null;
});
function onFullscreenChange() {
  isFullscreen.value = !!document.fullscreenElement;
}
const lastComboStreak = ref(0);
watch(comboStatus, (newStatus) => {
  if (newStatus.bonusPercent > 0 && newStatus.streak > lastComboStreak.value) {
    lastComboStreak.value = newStatus.streak;
    playSound("combo", newStatus.streak);
  } else if (newStatus.bonusPercent === 0) {
    lastComboStreak.value = 0;
  }
});
const bestWord = computed(() => {
  if (wordHistory.value.length === 0) return null;
  return [...wordHistory.value].sort((a, b) => b.points - a.points)[0];
});
function breakdownText(b: WordScoreBreakdown): string {
  return [
    `base ${b.baseSum.toFixed(0)} × len^${b.lengthMult.toFixed(2)} × cat ${b.categoryMult.toFixed(2)}`,
    `pages ×${b.pagesMult.toFixed(2)} shard ×${b.shardWordMult.toFixed(2)} combo ×${b.comboMult.toFixed(2)}`,
    `total ${b.total.toFixed(0)}`,
  ].join("  •  ");
}
const publishThreshold = computed(() => game.publishThreshold());
const nextPages = computed(() => game.pagesForPoints(points.value.toNumber()));
const boardShadow = computed(() =>
  cleanBoard.value
    ? "none"
    : `inset 0 0 24px ${theme.value.tint}, 0 0 18px ${theme.value.tint}`,
);

const selectedWord = computed(() => selected.value.map((i) => tiles.value[i]).join(""));
const selectionValid = computed(
  () => selectedWord.value.length >= 2 && isWordWithWildcards(selectedWord.value),
);

const rackEl = ref<HTMLElement | null>(null);
const rackWidth = ref(360);
let rackObserver: ResizeObserver | null = null;

const rackTileStyle = computed(() => {
  const n = selected.value.length;
  if (n === 0) return undefined;
  const W = rackWidth.value || 360;
  const gap = 6;
  const per = Math.max(12, (W - (n - 1) * gap) / n);
  const pad = Math.min(12, Math.max(3, per * 0.18));
  const font = Math.min(40, Math.max(13, (per - 2 * pad) / 0.62));
  if (font >= 40) return undefined;
  return { fontSize: font + "px", paddingLeft: pad + "px", paddingRight: pad + "px" };
});

const currentBookWords = computed(() => wordHistory.value.map((entry) => entry.word));
const currentBookFrequency = computed(() => {
  const freq = new Map<string, number>();
  for (const word of currentBookWords.value) {
    const normalized = word.toLowerCase();
    freq.set(normalized, (freq.get(normalized) ?? 0) + 1);
  }
  return freq;
});
const currentSellability = computed(() => {
  if (currentBookWords.value.length === 0) return 0;
  return game.calculateBookSellability(
    currentBookWords.value,
    currentBookFrequency.value,
    bookPagesLevel.value,
    arrangementIntelligenceLevel.value,
    marketingLevel.value,
    designLevel.value,
    pageGainLevel.value,
  ).sellability;
});
const estimatedPages = computed(() => {
  if (currentBookWords.value.length === 0) return 0;
  return game.calculateBookSellability(
    currentBookWords.value,
    currentBookFrequency.value,
    bookPagesLevel.value,
    arrangementIntelligenceLevel.value,
    marketingLevel.value,
    designLevel.value,
    pageGainLevel.value,
  ).pagesGained;
});

function select(i: number) { game.select(i); }
function clear() { game.clear(); }
function submit() { if (!game.submit()) emit("invalid-word"); }
function shuffle() {
  if (!game.canShuffle) {
    emit("action-blocked", "Shuffle on cooldown or not available in Daily mode");
    return;
  }
  game.shuffle();
}
function copyLetters() { navigator.clipboard.writeText(game.copyLetters()).catch(() => {}); }
function exportSave() { const b64 = game.exportSave(); navigator.clipboard.writeText(b64).catch(() => {}); alert("Save copied to clipboard"); }
function importSave() { const b64 = prompt("Paste save:"); if (b64) { const ok = game.importSave(b64); alert(ok ? "Imported" : "Failed"); } }
function unlockRaw() { game.unlockRaw(); }
</script>

<style scoped>
.hide-scrollbar {
  scrollbar-width: none;
}
.hide-scrollbar::-webkit-scrollbar {
  display: none;
}
</style>