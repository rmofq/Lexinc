import { defineStore } from "pinia";
import { ref, computed } from "vue";
import * as dict from "./dictionary";
import Break from "break_infinity.js";
import { costCurve } from "./upgrades";
import { dailySeedFor } from "./rng";
import { BALANCE } from "./balance";
import { playSound } from "./sound";
import { hasAnyWord } from "./boardGeneration";
import { copyLetters as copyLettersImpl, type WordScoreBreakdown, calculateBookSellability } from "./scoring";
import { createBoardActions, GRID_STEPS } from "./boardActions";
import { createUpgradeActions } from "./upgradeActions";
import { createPagesUpgrades, pagesCanonical } from "./pagesUpgrades";
import {
  checkAchievements as checkAchievementsImpl,
  unlockAchievement as unlockAchievementImpl,
} from "./achievements";
import {
  checkChallengeRestriction as checkChallengeRestrictionImpl,
  isChallengeWordAllowed as isChallengeWordAllowedImpl,
  createChallengeActions,
} from "./challenges";
import {
  save as saveImpl,
  load as loadImpl,
  exportSave as exportSaveImpl,
  importSave as importSaveImpl,
  type PersistenceContext,
} from "./persistence";
import { createIdleActions, idleIncome as calculateIdleIncome } from "./idle";
import { createShardTree, SHARD_BRANCHES, SHARD_NODES } from "./shardTree";
import { createComboActions } from "./combos";
import {
  canPrestige as canPrestigeImpl,
  pagesForPoints as pagesForPointsImpl,
  publishThreshold as publishThresholdImpl,
} from "./prestige";

export { ACHIEVEMENTS } from "./achievements";
export { CHALLENGES } from "./challenges";
export { generateBoard } from "./boardGeneration";
export { mulberry32, dailySeedFor } from "./rng";
export { seededRng, hashSeed } from "./rng";
export { seededRandom, createRng, randomSeeded, getDailySeed } from "./rng";
export const MAX_IDLE_GRIDS = BALANCE.caps.idleGrids;
export { SHARD_BRANCHES, SHARD_NODES };

export interface WordHistoryEntry {
  word: string;
  points: number;
  breakdown: WordScoreBreakdown;
}

export const wordHistory = ref<WordHistoryEntry[]>([]);

let autosaveEnabled = true;
export function setAutosave(enabled: boolean) {
  autosaveEnabled = enabled;
}

export const useGame = defineStore("game", () => {
  const points = ref(new Break(0));
  const pages = ref(new Break(0));
  const rows = ref(2);
  const cols = ref(2);
  const tiles = ref<string[]>([]);
  const selected = ref<number[]>([]);
  const rawUnlocked = ref(false);
  const cleanLoaded = ref(false);
  const layer = ref(0);
  const upgrades = ref<Record<string, number>>({
    grid: 0,
    tileValue: 0,
    lengthMult: 0,
    reroll: 0,
    wildcard: 0,
    idleGrids: 1,
    idleSpeed: 0,
  });
  const pagesUpgrades = ref<Record<string, number>>({});
  const idleGrids = ref(1);
  const idleGridLevels = ref<number[]>([0]);
  const lastTick = ref(performance.now());
  const totalWords = ref(0);
  const longestWord = ref("");
  const codex = ref<Set<string>>(new Set());
  const wordFrequency = ref<Map<string, number>>(new Map());
  const booksPublished = ref(0);
  const totalWordsPublished = ref(0);
  const totalPagesFromBooks = ref(0);
  const bookPagesLevel = ref(1);
  const arrangementIntelligenceLevel = ref(0);
  const marketingLevel = ref(0);
  const designLevel = ref(0);
  const pageGainLevel = ref(1);

  const shards = ref(0);
  const shardNodes = ref<Set<string>>(new Set());
  const challengeMode = ref<string | null>(null);
  const dailySeed = ref(dailySeedFor());
  const achievements = ref<Set<string>>(new Set());
  const dailyClaimed = ref(false);
  const dailyMode = ref(false);
  const challengeReward = ref(5);
  const challengeCompleted = ref(false);
  const publishCount = ref(0);

  const activeTime = ref(0);
  const idleTime = ref(0);
  const maxPoints = ref(new Break(0));
  const maxShards = ref(0);
  const lastActiveTick = ref(performance.now());
  const isActive = ref(true);

  const shuffleReadyAt = ref(0);
  const nowMs = ref(performance.now());
  const comboStreak = ref(0);
  const comboLastWord = ref("");
  const comboLastLength = ref(0);
  const comboLastSubmittedAt = ref<number | null>(null);
  const comboMultiplier = ref(1);
  const comboActions = createComboActions({
    nowMs,
    streak: comboStreak,
    lastWord: comboLastWord,
    lastLength: comboLastLength,
    lastSubmittedAt: comboLastSubmittedAt,
    multiplier: comboMultiplier,
  });
  const comboStatus = computed(() => comboActions.status());

  const autoSolverUnlocked = computed(() => layer.value >= 5);

  const word = computed(() => selected.value.map((i) => tiles.value[i]).join(""));

  const {
    pagesLevel,
    pagesCost,
    isPagesUpgradeUnlocked,
    syncPagesUpgrades,
    pagesMultiplier,
    pagesPerPublishBonus,
    buyPagesUpgrade,
    pagesAliasKeys,
    isPagesUpgrade,
  } = createPagesUpgrades({ pages, pagesUpgrades, rawUnlocked, maxLevel, checkAchievements, save });
  const shardTree = createShardTree({ shards, unlockedNodes: shardNodes, pages, publishCount, layer, save, playSound });
  const l1Unlocked = computed(() => shardTree.isL1Unlocked());
  async function init() {
    const loaded = load();
    if (!loaded || !tiles.value.length) regenerate();
    try {
      await dict.loadClean();
      if (dict.cleanSize() > 0) cleanLoaded.value = true;
    } catch (e) {
      console.error("loadClean failed:", e);
    }
    if (rawUnlocked.value) {
      try {
        await dict.loadExtra();
      } catch {
        /* ignore */
      }
    }
    syncPagesUpgrades();
    lastTick.value = performance.now();
    requestAnimationFrame(loop);
    checkAchievements();
    save();
  }

  function maxLevel(id: string): number {
    const canon = isPagesUpgrade(id) ? pagesCanonical(id) : id;
    if (canon === "grid") {
      if (layer.value >= 5) return GRID_STEPS.length - 1;
      return 9;
    }
    return (BALANCE.caps as Record<string, number>)[canon] ?? Infinity;
  }
  function level(id: string): number {
    if (isPagesUpgrade(id)) return pagesLevel(id);
    return upgrades.value[id] ?? 0;
  }
  function cost(id: string): number {
    if (isPagesUpgrade(id)) return pagesCost(id);
    const c = (BALANCE.costs as Record<string, { base: number; growth: number }>)[id];
    return Math.max(
      1,
      Math.floor(costCurve(c?.base ?? 10, c?.growth ?? 2, level(id)) * shardTree.pointCostMultiplier()),
    );
  }
  const idleRatePerSec = computed(() => idleIncome(1));
  const boardHasWord = computed(() => hasAnyWord(tiles.value));
  const canShuffle = computed(
    () => !dailyMode.value && (nowMs.value >= shuffleReadyAt.value || !boardHasWord.value),
  );
  const { regenerate, select, selectLetter, deselectLast, clear, shuffle, submit, growGrid } = createBoardActions({
    rows,
    cols,
    tiles,
    selected,
    dailyMode,
    dailySeed,
    challengeMode,
    rawUnlocked,
    points,
    totalWords,
    longestWord,
    codex,
    shards,
    dailyClaimed,
    shuffleReadyAt,
    nowMs,
    canShuffle,
    level,
    pagesMultiplier,
    shardWordMultiplier: shardTree.wordMultiplier,
    recordCombo: comboActions.record,
    recordWord,
    recordWordFrequency,
    resetCombo: comboActions.reset,
    save,
    checkAchievements,
    playSound,
  });
  const { buy, isUnlocked, buyIdleGrid, costGridIntelligence, upgradeGridIntelligence } = createUpgradeActions({
    points,
    upgrades,
    idleGrids,
    idleGridLevels,
    maxIdleGrids: MAX_IDLE_GRIDS,
    level,
    cost,
    maxLevel,
    pointCostMultiplier: shardTree.pointCostMultiplier,
    isPagesUpgrade,
    buyPagesUpgrade,
    growGrid,
    save,
  });
  const { startChallenge, completeChallenge, endChallenge, startDaily } = createChallengeActions({
    challengeMode,
    shards,
    challengeReward,
    challengeCompleted,
    dailyMode,
    dailySeed,
    dailyClaimed,
    dailySeedFor,
    regenerate,
    save,
    checkAchievements,
    resetCombo: comboActions.reset,
  });

  function checkChallengeRestriction(...args: unknown[]): boolean {
    let restriction = "";
    let w = "";
    if (args.length === 1) {
      restriction = challengeMode.value ?? "";
      w = String(args[0] ?? "");
    } else {
      restriction = String(args[0] ?? "");
      w = String(args[1] ?? "");
    }
    return checkChallengeRestrictionImpl(restriction, w);
  }

  function isChallengeWordAllowed(word: string, restriction?: string): boolean {
    return isChallengeWordAllowedImpl(word, restriction ?? challengeMode.value ?? "");
  }

  function unlockAchievement(ids: string[]) {
    unlockAchievementImpl(achievements.value, ids);
  }
  function checkAchievements() {
    checkAchievementsImpl({
      points,
      pages,
      longestWord,
      layer,
      rawUnlocked,
      totalWords,
      shards,
      dailyClaimed,
      challengeCompleted,
      achievements,
      syncPagesUpgrades,
      save,
      activeTime,
      idleTime,
      maxPoints,
    maxShards,
    gridSize: computed(() => rows.value * cols.value),
    idleGrids,
    wordFrequency,
    booksPublished,
  });
  }

  async function unlockRaw() {
    if (rawUnlocked.value) return;
    dict.unlockRaw();
    rawUnlocked.value = true;
    try {
      await dict.loadExtra();
    } catch {
      /* ignore */
    }
    checkAchievements();
    save();
  }

  function idleIncome(dt: number): number {
    return calculateIdleIncome(
      dt,
      idleGrids.value,
      idleGridLevels.value,
      level("idleSpeed"),
      pagesLevel("idleAutomation"),
      pagesMultiplier(),
      BALANCE.idle.ratePerGrid,
      shardTree.idleMultiplier(),
    );
  }
  function recordWord(word: string, pointsGained: number, breakdown: WordScoreBreakdown): void {
    wordHistory.value.unshift({ word, points: pointsGained, breakdown });
    if (wordHistory.value.length > 50) wordHistory.value.pop();
  }
  function recordWordFrequency(word: string): void {
    const normalized = word.toLowerCase();
    wordFrequency.value.set(normalized, (wordFrequency.value.get(normalized) ?? 0) + 1);
  }
  function buyBookPages(): boolean {
    const cost = Math.floor(50 * Math.pow(2, bookPagesLevel.value - 1));
    if (pages.value.lt(cost)) return false;
    pages.value = pages.value.sub(cost);
    bookPagesLevel.value++;
    checkAchievements();
    save();
    playSound("page");
    return true;
  }
  function buyArrangementIntelligence(): boolean {
    const cost = Math.floor(100 * Math.pow(2, arrangementIntelligenceLevel.value));
    if (pages.value.lt(cost)) return false;
    pages.value = pages.value.sub(cost);
    arrangementIntelligenceLevel.value++;
    checkAchievements();
    save();
    playSound("page");
    return true;
  }
  function buyMarketing(): boolean {
    const cost = Math.floor(75 * Math.pow(2, marketingLevel.value));
    if (pages.value.lt(cost)) return false;
    pages.value = pages.value.sub(cost);
    marketingLevel.value++;
    checkAchievements();
    save();
    playSound("page");
    return true;
  }
  function buyDesign(): boolean {
    const cost = Math.floor(150 * Math.pow(2, designLevel.value));
    if (pages.value.lt(cost)) return false;
    pages.value = pages.value.sub(cost);
    designLevel.value++;
    checkAchievements();
    save();
    playSound("page");
    return true;
  }
  function buyPageGain(): boolean {
    const cost = Math.floor(200 * Math.pow(2, pageGainLevel.value - 1));
    if (pages.value.lt(cost)) return false;
    pages.value = pages.value.sub(cost);
    pageGainLevel.value++;
    checkAchievements();
    save();
    playSound("page");
    return true;
  }
  const { idleTick, tick, loop } = createIdleActions({
    points,
    lastTick,
    nowMs,
    idleIncome,
    activeTime,
    idleTime,
    lastActiveTick,
    isActive,
    maxPoints,
    maxShards,
    shards,
  });

  function canPrestige(): boolean {
    return l1Unlocked.value && canPrestigeImpl(points.value, publishThreshold());
  }
  function publishThreshold(): number {
    return publishThresholdImpl(BALANCE.publish.base, BALANCE.publish.growth, publishCount.value);
  }
  function pagesForPoints(p: number): number {
    const basePages = pagesForPointsImpl(p, BALANCE.pagesDivisor);
    const boostedPages = Math.max(1, Math.floor(basePages * shardTree.pageYieldMultiplier()));
    return boostedPages + pagesPerPublishBonus();
  }
  function publishBook(): void {
    const words = wordHistory.value.map((entry) => entry.word);
    const { pagesGained } = calculateBookSellability(
      words,
      wordFrequency.value,
      bookPagesLevel.value,
      arrangementIntelligenceLevel.value,
      marketingLevel.value,
      designLevel.value,
      pageGainLevel.value,
    );
    if (pagesGained <= 0) {
      comboActions.reset();
      save();
      playSound("publish");
      return;
    }
    pages.value = pages.value.add(pagesGained);
    booksPublished.value++;
    totalWordsPublished.value += wordFrequency.value.size;
    totalPagesFromBooks.value += pagesGained;
    wordFrequency.value.clear();
    wordHistory.value = [];
    comboActions.reset();
    checkAchievements();
    save();
    playSound("publish");
  }
  function prestige() {
    publishBook();
    points.value = new Break(0);
    rows.value = 2;
    cols.value = 2;
    upgrades.value = {
      grid: 0,
      tileValue: 0,
      lengthMult: 0,
      reroll: 0,
      wildcard: 0,
      idleGrids: 1,
      idleSpeed: 0,
    };
    idleGrids.value = 1;
    idleGridLevels.value = [0];
    tiles.value = [];
    regenerate();
    layer.value = 1;
    publishCount.value += 1;
    shards.value += 1;
    checkAchievements();
    save();
  }

  function copyLetters(): string {
    return copyLettersImpl(rows.value, cols.value, tiles.value);
  }

  function persistenceContext(): PersistenceContext {
    return {
      isAutosaveEnabled: () => autosaveEnabled,
      points,
      pages,
      rows,
      cols,
      tiles,
      rawUnlocked,
      upgrades,
      pagesUpgrades,
      idleGrids,
      idleGridLevels,
      totalWords,
      longestWord,
      codex,
      layer,
      shards,
      shardNodes,
      challengeMode,
      dailySeed,
      dailySeedFor,
      achievements,
      dailyClaimed,
      dailyMode,
      challengeReward,
      challengeCompleted,
      publishCount,
      unlockRaw: () => {
        dict.unlockRaw();
      },
      syncPagesUpgrades,
      checkAchievements,
      idleIncome,
      offlineCapSeconds: BALANCE.offlineCapSeconds,
      offlineRate: BALANCE.offlineRate,
      activeTime,
      idleTime,
      maxPoints,
      maxShards,
      wordFrequency,
      booksPublished,
      totalWordsPublished,
      totalPagesFromBooks,
      bookPagesLevel,
      arrangementIntelligenceLevel,
      marketingLevel,
      designLevel,
      pageGainLevel,
    };
  }

  function save() {
    saveImpl(persistenceContext());
  }

  function load(): boolean {
    return loadImpl(persistenceContext());
  }

  function exportSave(): string {
    return exportSaveImpl(persistenceContext());
  }

  function importSave(b64: string): boolean {
    return importSaveImpl(persistenceContext(), b64);
  }

  function grantShards(n: number = 1) {
    shards.value += n;
    checkAchievements();
    save();
  }
  function addShards(n: number = 1) {
    grantShards(n);
  }
  function spendShards(n: number): boolean {
    if (shards.value < n) return false;
    shards.value -= n;
    save();
    return true;
  }

  function startChallengeRun(mode?: string) {
    startChallenge(mode);
  }
  function beginChallenge(mode?: string) {
    startChallenge(mode);
  }

  function finishChallenge() {
    completeChallenge();
  }
  function claimChallengeReward() {
    completeChallenge();
  }
  function startDailyRun() {
    startDaily();
  }
  function daily() {
    startDaily();
  }

  function autoSolve() {
    /* stub */
  }
  function autoSubmit() {
    /* stub */
  }

  function pageCost(id: string) {
    return pagesCost(id);
  }
  function costPages(id: string) {
    return pagesCost(id);
  }
  function pagesUpgradeCost(id: string) {
    return pagesCost(id);
  }
  function pageLevel(id: string) {
    return pagesLevel(id);
  }
  function levelPages(id: string) {
    return pagesLevel(id);
  }
  function pagesUpgradeLevel(id: string) {
    return pagesLevel(id);
  }
  function buyPageUpgrade(id: string) {
    return buyPagesUpgrade(id);
  }
  function buyPage(id: string) {
    return buyPagesUpgrade(id);
  }
  function buyPages(id: string) {
    return buyPagesUpgrade(id);
  }
  function buyPagesUpgrades(id: string) {
    return buyPagesUpgrade(id);
  }
  function buyPageUpgrades(id: string) {
    return buyPagesUpgrade(id);
  }

  return {
    points,
    pages,
    rows,
    cols,
    tiles,
    selected,
    word,
    rawUnlocked,
    cleanLoaded,
    upgrades,
    pagesUpgrades,
    idleGrids,
    idleGridLevels,
    totalWords,
    longestWord,
    codex,
    layer,
    shards,
    shardNodes,
    l1Unlocked,
    comboStatus,
    challengeMode,
    dailySeed,
    achievements,
    dailyClaimed,
    dailyMode,
    challengeReward,
    challengeCompleted,
    activeTime,
    idleTime,
    maxPoints,
    maxShards,
    autoSolverUnlocked,
    init,
    level,
    cost,
    isUpgradeUnlocked: isUnlocked,
    buy,
    buyIdleGrid,
    upgradeGridIntelligence,
    costGridIntelligence,
    select,
    selectLetter,
    deselectLast,
    clear,
    shuffle,
    canShuffle,
    submit,
    growGrid,
    unlockRaw,
    copyLetters,
    tick,
    idleTick,
    save,
    load,
    exportSave,
    importSave,
    regenerate,
    canPrestige,
    isShardNodeOwned: shardTree.isNodeOwned,
    canPurchaseShardNode: shardTree.canPurchaseNode,
    buyShardNode: shardTree.purchaseNode,
    getVisibleNodes: shardTree.getVisibleNodes,
    shardWordMultiplier: shardTree.wordMultiplier,
    shardIdleMultiplier: shardTree.idleMultiplier,
    publishThreshold,
    pagesForPoints,
    publishCount,
    idleRatePerSec,
    maxLevel,
    prestige,
    checkChallengeRestriction,
    isChallengeWordAllowed,
    grantShards,
    addShards,
    spendShards,
    unlockAchievement,
    checkAchievements,
    startChallenge,
    startChallengeRun,
    beginChallenge,
    completeChallenge,
    finishChallenge,
    claimChallengeReward,
    endChallenge,
    startDaily,
    startDailyRun,
    daily,
    autoSolve,
    autoSubmit,
    pagesCost,
    isPagesUpgradeUnlocked,
    costPages,
    pageCost,
    pagesUpgradeCost,
    pagesLevel,
    levelPages,
    pageLevel,
    pagesUpgradeLevel,
    buyPagesUpgrade,
    buyPageUpgrade,
    buyPage,
    buyPages,
    buyPagesUpgrades,
    buyPageUpgrades,
    pagesMultiplier,
    syncPagesUpgrades,
    pagesAliasKeys,
    MAX_IDLE_GRIDS,
    wordFrequency,
    booksPublished,
    totalWordsPublished,
    totalPagesFromBooks,
    bookPagesLevel,
    arrangementIntelligenceLevel,
    marketingLevel,
    designLevel,
    pageGainLevel,
    calculateBookSellability,
    publishBook,
    recordWordFrequency,
    buyBookPages,
    buyArrangementIntelligence,
    buyMarketing,
    buyDesign,
    buyPageGain,
  };
});
