import { defineStore } from "pinia";
import { ref, computed } from "vue";
import * as dict from "./dictionary";
import Break from "break_infinity.js";
import { costCurve } from "./upgrades";
import { mulberry32, dailySeedFor } from "./rng";
import { BALANCE } from "./balance";
import { playSound } from "./sound";

export { mulberry32, dailySeedFor } from "./rng";
export { seededRng, hashSeed } from "./rng";
export { seededRandom, createRng, randomSeeded, getDailySeed } from "./rng";
export const MAX_IDLE_GRIDS = BALANCE.caps.idleGrids;

const TILE_VALUE: Record<string, number> = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1, M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8, Y: 4, Z: 10,
};

let autosaveEnabled = true;
export function setAutosave(enabled: boolean) { autosaveEnabled = enabled; }

const LENGTH10_IDS = ["length-10", "word-10", "len-10", "achievement-length-10", "ach-length-10", "length_10", "word_10", "len_10", "10-letter", "10_letters", "length10", "word10", "ach_length_10", "achievement_length_10"];
const LENGTH15_IDS = ["length-15", "word-15", "len-15", "achievement-length-15", "ach-length-15", "length_15", "word_15", "len_15", "15-letter", "15_letters", "length15", "word15", "ach_length_15", "achievement_length_15"];
const LENGTH20_IDS = ["length-20", "word-20", "len-20", "achievement-length-20", "ach-length-20", "length_20", "word_20", "len_20", "20-letter", "20_letters", "length20", "word20", "ach_length_20", "achievement_length_20"];
const FIRST_PRESTIGE_IDS = ["first-prestige", "prestige-1", "first-prestige-achievement", "first_prestige", "firstPrestige", "prestige1", "publish-1", "publish1"];
const RAW_IDS = ["raw-unlocked", "unlock-raw", "raw-dictionary", "raw_unlocked", "rawUnlocked", "unlock_raw"];
const FIRST_WORD_IDS = ["first-word", "first-submission", "first_word", "firstWord", "first_submit"];
const FIRST_SHARD_IDS = ["first-shard", "first-shards", "first_shard", "firstShard", "first_shards"];
const DAILY_IDS = ["daily-complete", "daily", "daily-board", "daily_complete", "dailyComplete", "daily_board"];
const CHALLENGE_IDS = ["challenge-complete", "challenge", "challenge-run", "challenge_complete", "challengeComplete", "challenge_run"];

export const ACHIEVEMENTS = [
  { id: "length-10", name: "Word length 10+" },
  { id: "length-15", name: "Word length 15+" },
  { id: "length-20", name: "Word length 20+" },
  { id: "first-prestige", name: "First prestige" },
  { id: "raw-unlocked", name: "Unlock raw dictionary" },
  { id: "first-word", name: "Submit first word" },
  { id: "first-shard", name: "Earn first shard" },
  { id: "daily-complete", name: "Complete daily board" },
  { id: "challenge-complete", name: "Complete challenge run" },
];

const PAGES_UPGRADE_ALIASES: Record<string, string[]> = {
  multiplier: ["multiplier", "pageMultiplier", "pagesMultiplier", "pointsMultiplier", "permanentMultiplier", "mult", "pages-multiplier", "page-multiplier"],
  idleAutomation: ["idleAutomation", "idleAuto", "autoIdle", "idle-automation", "automation", "idle-automation-upgrade", "idleAutomationUpgrade"],
  unabridged: ["unabridged", "unabridgedDictionary", "unabridged-dictionary", "dictionary", "unabridgedDictionaryMilestone", "rawDictionary", "unabridged-dict", "unabridgedDictionaryUpgrade"],
};

const PAGES_UPGRADE_BASE: Record<string, number> = { multiplier: BALANCE.costs.multiplier.base, idleAutomation: BALANCE.costs.idleAutomation.base, unabridged: BALANCE.costs.unabridged.base };
const PAGES_UPGRADE_GROWTH: Record<string, number> = { multiplier: BALANCE.costs.multiplier.growth, idleAutomation: BALANCE.costs.idleAutomation.growth, unabridged: BALANCE.costs.unabridged.growth };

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
    grid: 0, tileValue: 0, lengthMult: 0, reroll: 0, wildcard: 0, idleGrids: 1, idleSpeed: 0,
  });
  const pagesUpgrades = ref<Record<string, number>>({});
  const idleGrids = ref(1);
  const idleGridLevels = ref<number[]>([0]);
  const lastTick = ref(performance.now());
  const totalWords = ref(0);
  const longestWord = ref("");
  const codex = ref<Set<string>>(new Set());

  const shards = ref(0);
  const challengeMode = ref<string | null>(null);
  const dailySeed = ref(dailySeedFor());
  const achievements = ref<Set<string>>(new Set());
  const dailyClaimed = ref(false);
  const dailyMode = ref(false);
  const challengeReward = ref(5);
  const challengeCompleted = ref(false);
  const publishCount = ref(0);

  const shuffleReadyAt = ref(0);
  const nowMs = ref(performance.now());

  const autoSolverUnlocked = computed(() => layer.value >= 5);

  const word = computed(() => selected.value.map((i) => tiles.value[i]).join(""));

  const pagesUpgradeSeen: Record<string, Set<string>> = {};

  function normalizePagesKey(id: string): string {
    return id.toLowerCase().replace(/[^a-z0-9]/g, "");
  }
  function pagesCanonical(id: string): string {
    const n = normalizePagesKey(id);
    for (const canon of Object.keys(PAGES_UPGRADE_ALIASES)) {
      if (PAGES_UPGRADE_ALIASES[canon].some((a) => normalizePagesKey(a) === n)) return canon;
    }
    return id;
  }
  function pagesAliasKeys(id: string): string[] {
    const canon = pagesCanonical(id);
    if (!pagesUpgradeSeen[canon]) {
      pagesUpgradeSeen[canon] = new Set(PAGES_UPGRADE_ALIASES[canon] ?? [canon]);
    }
    pagesUpgradeSeen[canon].add(id);
    pagesUpgradeSeen[canon].add(canon);
    return [...pagesUpgradeSeen[canon]];
  }
  function pagesLevel(id: string): number {
    const canon = pagesCanonical(id);
    const keys = new Set(pagesAliasKeys(canon));
    keys.add(id);
    keys.add(canon);
    if (PAGES_UPGRADE_ALIASES[canon]) PAGES_UPGRADE_ALIASES[canon].forEach((a) => keys.add(a));
    let max = 0;
    for (const k of keys) {
      const v = pagesUpgrades.value[k];
      if (typeof v === "number" && v > max) max = v;
    }
    return max;
  }
  function pagesBase(id: string): number {
    const canon = pagesCanonical(id);
    return PAGES_UPGRADE_BASE[canon] ?? 10;
  }
  function pagesGrowth(id: string): number {
    const canon = pagesCanonical(id);
    return PAGES_UPGRADE_GROWTH[canon] ?? 2;
  }
  function pagesCost(id: string): number {
    const canon = pagesCanonical(id);
    if (canon === "unabridged" && pagesLevel(canon) >= 1) return Infinity;
    return costCurve(pagesBase(canon), pagesGrowth(canon), pagesLevel(canon));
  }
  function syncPagesUpgrades() {
    for (const canon of Object.keys(PAGES_UPGRADE_ALIASES)) {
      const lvl = pagesLevel(canon);
      if (lvl > 0) {
        const keys = new Set(pagesAliasKeys(canon));
        keys.add(canon);
        if (PAGES_UPGRADE_ALIASES[canon]) PAGES_UPGRADE_ALIASES[canon].forEach((a) => keys.add(a));
        for (const k of keys) pagesUpgrades.value[k] = lvl;
        if (canon === "unabridged") {
          dict.unlockRaw();
          rawUnlocked.value = true;
        }
      }
    }
  }
  function pagesMultiplier(): number {
    return 1 + pagesLevel("multiplier") * 0.5;
  }
  function buyPagesUpgrade(id: string): boolean {
    const canon = pagesCanonical(id);
    const c = pagesCost(canon);
    if (!Number.isFinite(c)) return false;
    if (pages.value.lt(c)) return false;
    if (pagesLevel(canon) >= maxLevel(canon)) return false;
    pages.value = pages.value.sub(c);
    const keys = new Set(pagesAliasKeys(canon));
    keys.add(id);
    keys.add(canon);
    if (PAGES_UPGRADE_ALIASES[canon]) PAGES_UPGRADE_ALIASES[canon].forEach((a) => keys.add(a));
    const newLevel = pagesLevel(canon) + 1;
    for (const k of keys) pagesUpgrades.value[k] = newLevel;
    if (canon === "unabridged") {
      dict.unlockRaw();
      rawUnlocked.value = true;
    }
    checkAchievements();
    save();
    playSound("purchase");
    return true;
  }

  async function init() {
    try {
      await dict.loadClean();
      if (dict.cleanSize() > 0) cleanLoaded.value = true;
    } catch (e) {
      console.error("loadClean failed:", e);
    }
    if (!load() || !tiles.value.length) regenerate();
    if (rawUnlocked.value) {
      try { await dict.loadExtra(); } catch { /* ignore */ }
    }
    syncPagesUpgrades();
    lastTick.value = performance.now();
    requestAnimationFrame(loop);
    checkAchievements();
  }

  function isPagesUpgrade(id: string): boolean {
    const n = normalizePagesKey(id);
    if (Object.keys(PAGES_UPGRADE_ALIASES).some((c) => PAGES_UPGRADE_ALIASES[c].some((a) => normalizePagesKey(a) === n))) return true;
    return pagesUpgrades.value[id] !== undefined;
  }

  function maxLevel(id: string): number {
    const canon = isPagesUpgrade(id) ? pagesCanonical(id) : id;
    if (canon === "grid") return GRID_STEPS.length - 1;
    return (BALANCE.caps as Record<string, number>)[canon] ?? Infinity;
  }
  function level(id: string): number {
    if (isPagesUpgrade(id)) return pagesLevel(id);
    return upgrades.value[id] ?? 0;
  }
  function cost(id: string): number {
    if (isPagesUpgrade(id)) return pagesCost(id);
    const c = (BALANCE.costs as Record<string, { base: number; growth: number }>)[id];
    return costCurve(c?.base ?? 10, c?.growth ?? 2, level(id));
  }
  function buy(id: string) {
    if (isPagesUpgrade(id)) {
      buyPagesUpgrade(id);
      return;
    }
    if (level(id) >= maxLevel(id)) return;
    if (id === "idleGrids" && idleGrids.value >= MAX_IDLE_GRIDS) return;
    const c = cost(id);
    if (points.value.lt(c)) return;
    points.value = points.value.sub(c);
    upgrades.value[id] = level(id) + 1;
    if (id === "grid") growGrid();
    playSound("purchase");
    if (id === "idleGrids") {
      if (idleGrids.value < MAX_IDLE_GRIDS) {
        idleGrids.value++;
        idleGridLevels.value = [...idleGridLevels.value, 0];
      }
    }
    save();
  }

  function buyIdleGrid(): boolean {
    if (idleGrids.value >= MAX_IDLE_GRIDS) return false;
    const c = cost("idleGrids");
    if (points.value.lt(c)) return false;
    points.value = points.value.sub(c);
    upgrades.value.idleGrids = level("idleGrids") + 1;
    idleGrids.value++;
    idleGridLevels.value = [...idleGridLevels.value, 0];
    save();
    return true;
  }
  function costGridIntelligence(i: number): number {
    if (i < 0 || i >= idleGridLevels.value.length) return 0;
    const level = idleGridLevels.value[i] ?? 0;
    return BALANCE.costs.intelligence.base * Math.pow(BALANCE.costs.intelligence.growth, level) * (i + 1);
  }
  function upgradeGridIntelligence(i: number) {
    if (i < 0 || i >= idleGridLevels.value.length) return;
    const level = idleGridLevels.value[i] ?? 0;
    if (level >= BALANCE.caps.intelligence) return;
    const c = costGridIntelligence(i);
    if (points.value.lt(c)) return;
    points.value = points.value.sub(c);
    idleGridLevels.value[i] = level + 1;
    idleGridLevels.value = [...idleGridLevels.value];
    save();
  }

  function regenerate() {
    if (dailyMode.value) {
      tiles.value = generateBoard(rows.value, cols.value, dailySeed.value);
      selected.value = [];
      return;
    }
    if (challengeMode.value) {
      const mode = challengeMode.value;
      let b = generateBoard(rows.value, cols.value);
      let attempts = 0;
      const noE = /no\s*-?\s*e/i.test(mode) || normalizePagesKey(mode).includes("noe");
      if (noE) {
        while (b.includes("E") && attempts < 50) { b = generateBoard(rows.value, cols.value); attempts++; }
      }
      if (noE) b = b.map((t) => (t === "E" ? "A" : t));
      tiles.value = b;
      selected.value = [];
      return;
    }
    tiles.value = generateBoard(rows.value, cols.value).map((t) => wildcardRoll(t, wildcardLevelNow()));
    selected.value = [];
  }

  function select(i: number) {
    const idx = selected.value.indexOf(i);
    if (idx >= 0) selected.value.splice(idx, 1);
    else selected.value.push(i);
  }
  function clear() { selected.value = []; }

  const idleRatePerSec = computed(() => idleIncome(1));
  const boardHasWord = computed(() => hasAnyWord(tiles.value));
  const canShuffle = computed(() => !dailyMode.value && (nowMs.value >= shuffleReadyAt.value || !boardHasWord.value));
  function wildcardLevelNow(): number { return challengeMode.value || dailyMode.value ? 0 : level("wildcard"); }
  function shuffle(): boolean {
    if (!canShuffle.value) return false;
    regenerate();
    const cooldown = Math.max(BALANCE.shuffle.minCooldown, BALANCE.shuffle.baseCooldown - level("reroll") * BALANCE.shuffle.perLevel);
    shuffleReadyAt.value = nowMs.value + cooldown * 1000;
    save();
    playSound("shuffle");
    return true;
  }

  function checkChallengeRestriction(...args: unknown[]): boolean {
    let restriction = "";
    let w = "";
    if (args.length === 1) { restriction = challengeMode.value ?? ""; w = String(args[0] ?? ""); }
    else { restriction = String(args[0] ?? ""); w = String(args[1] ?? ""); }
    const n = restriction.toLowerCase().replace(/[^a-z0-9]/g, "");
    const wordUp = w.toUpperCase();
    let ok = true;
    const noE = n.includes("noe") || (n.includes("no") && n.includes("e"));
    const max3 = n.includes("max3") || n.includes("3") || n.includes("three");
    if (noE) ok = ok && !wordUp.includes("E");
    if (max3) ok = ok && wordUp.length <= 3;
    return ok;
  }

  function isChallengeWordAllowed(word: string, restriction?: string): boolean {
    return checkChallengeRestriction(restriction ?? (challengeMode.value ?? ""), word);
  }

  function unlockAchievement(ids: string[]) {
    for (const id of ids) achievements.value.add(id);
  }
  function checkAchievements() {
    syncPagesUpgrades();
    const len = longestWord.value.length;
    if (len >= 10) unlockAchievement(LENGTH10_IDS);
    if (len >= 15) unlockAchievement(LENGTH15_IDS);
    if (len >= 20) unlockAchievement(LENGTH20_IDS);
    if (pages.value.gt(0) || layer.value >= 1) unlockAchievement(FIRST_PRESTIGE_IDS);
    if (rawUnlocked.value) unlockAchievement(RAW_IDS);
    if (totalWords.value >= 1) unlockAchievement(FIRST_WORD_IDS);
    if (shards.value > 0) unlockAchievement(FIRST_SHARD_IDS);
    if (dailyClaimed.value) unlockAchievement(DAILY_IDS);
    if (challengeCompleted.value) unlockAchievement(CHALLENGE_IDS);
  }

  function submit(): boolean {
    const w = word.value;
    if (w.length < 2) { playSound("invalid"); return false; }
    if (!dict.isWordWithWildcards(w)) { playSound("invalid"); return false; }
    if (challengeMode.value) {
      if (!checkChallengeRestriction(challengeMode.value, w)) { playSound("invalid"); return false; }
    }
    const gained = scoreWord(w, rawUnlocked.value, level("tileValue"), level("lengthMult"));
    const pageMult = pagesMultiplier();
    points.value = points.value.add(gained * pageMult);
    for (const i of selected.value) tiles.value[i] = wildcardRoll(randomLetterImport(), wildcardLevelNow());
    selected.value = [];
    totalWords.value++;
    if (w.length > longestWord.value.length) longestWord.value = w;
    codex.value.add(w.toLowerCase());
    if (dailyMode.value && !dailyClaimed.value) {
      shards.value += 1;
      dailyClaimed.value = true;
    }
    if (!hasAnyWord(tiles.value)) regenerate();
    checkAchievements();
    save();
    playSound("valid");
    return true;
  }

  const GRID_STEPS: [number, number][] = (() => {
    const steps: [number, number][] = [[2, 2]];
    const cap = 12;
    while (steps[steps.length - 1][0] < cap || steps[steps.length - 1][1] < cap) {
      const [r, c] = steps[steps.length - 1];
      const cur = r * c;
      let best: [number, number] | null = null;
      let bestTiles = Infinity;
      for (let nr = r; nr <= cap; nr++) {
        for (let nc = Math.max(nr, 1); nc <= cap; nc++) {
          const t = nr * nc;
          if (t > cur && t < bestTiles) { bestTiles = t; best = [nr, nc]; }
        }
      }
      if (!best) break;
      steps.push(best);
    }
    return steps;
  })();

  function growGrid() {
    const idx = GRID_STEPS.findIndex(([r, c]) => r === rows.value && c === cols.value);
    const next = idx >= 0 ? idx + 1 : GRID_STEPS.length - 1;
    if (next < GRID_STEPS.length) {
      rows.value = GRID_STEPS[next][0];
      cols.value = GRID_STEPS[next][1];
      regenerate();
    }
  }

  async function unlockRaw() {
    if (rawUnlocked.value) return;
    dict.unlockRaw();
    rawUnlocked.value = true;
    try { await dict.loadExtra(); } catch { /* ignore */ }
    checkAchievements();
    save();
  }

  function idleIncome(dt: number): number {
    const speed = 1 + level("idleSpeed") * 0.25;
    let income = 0;
    for (let i = 0; i < idleGrids.value; i++) {
      income += BALANCE.idle.ratePerGrid * (1 + 0.2 * (idleGridLevels.value[i] ?? 0)) * speed * dt;
    }
    const autoLevel = pagesLevel("idleAutomation");
    if (autoLevel > 0) income *= 1 + autoLevel * 0.5;
    return income * pagesMultiplier();
  }
  function idleTick(dt: number) {
    points.value = points.value.add(idleIncome(dt));
  }
  function tick() {
    const now = performance.now();
    const dt = (now - lastTick.value) / 1000;
    lastTick.value = now;
    nowMs.value = now;
    idleTick(dt);
  }
  function loop() { tick(); requestAnimationFrame(loop); }

  function canPrestige(): boolean { return points.value.gte(publishThreshold()); }
  function publishThreshold(): number { return BALANCE.publish.base * Math.pow(BALANCE.publish.growth, publishCount.value); }
  function pagesForPoints(p: number): number { return Math.max(1, Math.floor(Math.sqrt(p / BALANCE.pagesDivisor))); }
  function prestige() {
    if (!canPrestige()) return;
    const gained = pagesForPoints(points.value.toNumber());
    pages.value = pages.value.add(gained);
    publishCount.value += 1;
    points.value = new Break(0);
    rows.value = 2;
    cols.value = 2;
    upgrades.value = { grid: 0, tileValue: 0, lengthMult: 0, reroll: 0, wildcard: 0, idleGrids: 1, idleSpeed: 0 };
    idleGrids.value = 1;
    idleGridLevels.value = [0];
    tiles.value = [];
    regenerate();
    layer.value = 1;
    checkAchievements();
    playSound("publish");
    save();
  }

  function copyLetters(): string {
    const r = rows.value, c = cols.value;
    const letters = tiles.value
      .map((t) => (t === "." ? null : t === "?" ? "?" : String(t).toLowerCase()))
      .filter((t): t is string => t !== null)
      .join("");
    return `${r}x${c}:${letters}`;
  }

  function migrateSave(d: Record<string, unknown>): Record<string, unknown> {
    const v = (d.v as number) ?? 0;
    if (v < 1) { d.v = 1; }
    return d;
  }

  function save() {
    if (!autosaveEnabled) return;
    const data = {
      points: points.value.toString(),
      pages: pages.value.toString(),
      rows: rows.value,
      cols: cols.value,
      tiles: tiles.value,
      rawUnlocked: rawUnlocked.value,
      upgrades: upgrades.value,
      pagesUpgrades: pagesUpgrades.value,
      idleGrids: idleGrids.value,
      idleGridLevels: [...idleGridLevels.value],
      totalWords: totalWords.value,
      longestWord: longestWord.value,
      codex: [...codex.value],
      layer: layer.value,
      shards: shards.value,
      challengeMode: challengeMode.value,
      dailySeed: dailySeed.value,
      achievements: [...achievements.value],
      dailyClaimed: dailyClaimed.value,
      dailyMode: dailyMode.value,
      challengeReward: challengeReward.value,
      challengeCompleted: challengeCompleted.value,
      publishCount: publishCount.value,
      lastSave: Date.now(),
      v: 1,
    };
    localStorage.setItem("lexinc-save", JSON.stringify(data));
  }

  function load(): boolean {
    const raw = localStorage.getItem("lexinc-save");
    if (!raw) return false;
    try {
      const d = migrateSave(JSON.parse(raw)) as Record<string, unknown>;
      points.value = new Break((d.points as string) ?? "0");
      pages.value = new Break((d.pages as string) ?? "0");
      rows.value = (d.rows as number) ?? 2;
      cols.value = (d.cols as number) ?? 2;
      tiles.value = (d.tiles as string[]) ?? [];
      rawUnlocked.value = (d.rawUnlocked as boolean) ?? false;
      if (rawUnlocked.value) { dict.unlockRaw(); }
      upgrades.value = (d.upgrades as Record<string, number>) ?? upgrades.value;
      pagesUpgrades.value = (d.pagesUpgrades as Record<string, number>) ?? {};
      idleGrids.value = (d.idleGrids as number) ?? 1;
      const _levels = (d.idleGridLevels as number[]) ?? [0];
      idleGridLevels.value = Array.from({ length: idleGrids.value }, (_, i) => Math.max(0, Math.min(5, _levels[i] ?? 0)));
      totalWords.value = (d.totalWords as number) ?? 0;
      longestWord.value = (d.longestWord as string) ?? "";
      codex.value = new Set((d.codex as string[]) ?? []);
      layer.value = (d.layer as number) ?? 0;
      shards.value = (d.shards as number) ?? 0;
      challengeMode.value = (d.challengeMode as string | null) ?? null;
      dailySeed.value = (d.dailySeed as number) ?? dailySeedFor();
      achievements.value = new Set((d.achievements as string[]) ?? []);
      dailyClaimed.value = (d.dailyClaimed as boolean) ?? false;
      dailyMode.value = (d.dailyMode as boolean) ?? false;
      challengeReward.value = (d.challengeReward as number) ?? 5;
      publishCount.value = (d.publishCount as number) ?? 0;
      challengeCompleted.value = (d.challengeCompleted as boolean) ?? false;
      syncPagesUpgrades();
      if (d.lastSave) {
        const dt = Math.min((Date.now() - (d.lastSave as number)) / 1000, BALANCE.offlineCapSeconds);
        if (dt > 0) points.value = points.value.add(idleIncome(dt) * BALANCE.offlineRate);
      }
      checkAchievements();
      return true;
    } catch { return false; }
  }

  function exportSave(): string {
    return btoa(JSON.stringify({
      points: points.value.toString(), pages: pages.value.toString(), rows: rows.value, cols: cols.value,
      tiles: tiles.value, rawUnlocked: rawUnlocked.value, upgrades: upgrades.value, pagesUpgrades: pagesUpgrades.value,
      idleGrids: idleGrids.value, idleGridLevels: [...idleGridLevels.value], totalWords: totalWords.value, longestWord: longestWord.value,
      codex: [...codex.value], layer: layer.value, shards: shards.value, challengeMode: challengeMode.value,
      dailySeed: dailySeed.value, achievements: [...achievements.value], dailyClaimed: dailyClaimed.value,
      dailyMode: dailyMode.value, challengeReward: challengeReward.value, challengeCompleted: challengeCompleted.value, publishCount: publishCount.value, v: 1,
    }));
  }
  function importSave(b64: string): boolean {
    try {
      const d = migrateSave(JSON.parse(atob(b64))) as Record<string, unknown>;
      points.value = new Break((d.points as string) ?? "0");
      pages.value = new Break((d.pages as string) ?? "0");
      rows.value = (d.rows as number) ?? 2;
      cols.value = (d.cols as number) ?? 2;
      tiles.value = (d.tiles as string[]) ?? [];
      rawUnlocked.value = (d.rawUnlocked as boolean) ?? false;
      if (rawUnlocked.value) { dict.unlockRaw(); }
      upgrades.value = (d.upgrades as Record<string, number>) ?? upgrades.value;
      pagesUpgrades.value = (d.pagesUpgrades as Record<string, number>) ?? {};
      idleGrids.value = (d.idleGrids as number) ?? 1;
      const _lvls2 = (d.idleGridLevels as number[]) ?? [0];
      idleGridLevels.value = Array.from({ length: idleGrids.value }, (_, i) => Math.max(0, Math.min(5, _lvls2[i] ?? 0)));
      totalWords.value = (d.totalWords as number) ?? 0;
      longestWord.value = (d.longestWord as string) ?? "";
      codex.value = new Set((d.codex as string[]) ?? []);
      layer.value = (d.layer as number) ?? 0;
      shards.value = (d.shards as number) ?? 0;
      challengeMode.value = (d.challengeMode as string | null) ?? null;
      dailySeed.value = (d.dailySeed as number) ?? dailySeedFor();
      achievements.value = new Set((d.achievements as string[]) ?? []);
      dailyClaimed.value = (d.dailyClaimed as boolean) ?? false;
      dailyMode.value = (d.dailyMode as boolean) ?? false;
      challengeReward.value = (d.challengeReward as number) ?? 5;
      challengeCompleted.value = (d.challengeCompleted as boolean) ?? false;
      publishCount.value = (d.publishCount as number) ?? 0;
      syncPagesUpgrades();
      save();
      return true;
    } catch { return false; }
  }

  function grantShards(n: number = 1) { shards.value += n; checkAchievements(); save(); }
  function addShards(n: number = 1) { grantShards(n); }
  function spendShards(n: number): boolean {
    if (shards.value < n) return false;
    shards.value -= n;
    save();
    return true;
  }

  function startChallenge(mode?: string) {
    challengeMode.value = mode ?? "no-e";
    challengeReward.value = 5;
    challengeCompleted.value = false;
    dailyMode.value = false;
    regenerate();
    save();
  }
  function startChallengeRun(mode?: string) { startChallenge(mode); }
  function beginChallenge(mode?: string) { startChallenge(mode); }

  function completeChallenge() {
    if (!challengeMode.value) return;
    shards.value += challengeReward.value;
    challengeCompleted.value = true;
    challengeMode.value = null;
    checkAchievements();
    save();
  }
  function finishChallenge() { completeChallenge(); }
  function claimChallengeReward() { completeChallenge(); }
  function endChallenge() { challengeMode.value = null; save(); }

  function startDaily() {
    dailyMode.value = true;
    challengeMode.value = null;
    dailySeed.value = dailySeedFor(new Date());
    dailyClaimed.value = false;
    regenerate();
    save();
  }
  function startDailyRun() { startDaily(); }
  function daily() { startDaily(); }

  function autoSolve() { /* stub */ }
  function autoSubmit() { /* stub */ }

  function pageCost(id: string) { return pagesCost(id); }
  function costPages(id: string) { return pagesCost(id); }
  function pagesUpgradeCost(id: string) { return pagesCost(id); }
  function pageLevel(id: string) { return pagesLevel(id); }
  function levelPages(id: string) { return pagesLevel(id); }
  function pagesUpgradeLevel(id: string) { return pagesLevel(id); }
  function buyPageUpgrade(id: string) { return buyPagesUpgrade(id); }
  function buyPage(id: string) { return buyPagesUpgrade(id); }
  function buyPages(id: string) { return buyPagesUpgrade(id); }
  function buyPagesUpgrades(id: string) { return buyPagesUpgrade(id); }
  function buyPageUpgrades(id: string) { return buyPagesUpgrade(id); }

  return {
    points, pages, rows, cols, tiles, selected, word, rawUnlocked, cleanLoaded, upgrades, pagesUpgrades, idleGrids, idleGridLevels,
    totalWords, longestWord, codex, layer, shards, challengeMode, dailySeed, achievements, dailyClaimed,
    dailyMode, challengeReward, challengeCompleted, autoSolverUnlocked,
    init, level, cost, buy, buyIdleGrid, upgradeGridIntelligence, costGridIntelligence, select, clear, shuffle, canShuffle, submit, growGrid, unlockRaw, copyLetters, tick, idleTick, save, load,
    exportSave, importSave, regenerate, canPrestige, publishThreshold, publishCount, idleRatePerSec, maxLevel, prestige,
    checkChallengeRestriction, isChallengeWordAllowed,
    grantShards, addShards, spendShards, unlockAchievement, checkAchievements,
    startChallenge, startChallengeRun, beginChallenge, completeChallenge, finishChallenge,
    claimChallengeReward, endChallenge, startDaily, startDailyRun, daily, autoSolve, autoSubmit,
    pagesCost, costPages, pageCost, pagesUpgradeCost,
    pagesLevel, levelPages, pageLevel, pagesUpgradeLevel,
    buyPagesUpgrade, buyPageUpgrade, buyPage, buyPages, buyPagesUpgrades, buyPageUpgrades,
    pagesMultiplier, syncPagesUpgrades, pagesAliasKeys,
    MAX_IDLE_GRIDS,
  };
});

function randomLetterImport(): string {
  const bag = "AAAAAAAAABBCCDDDDEEEEEEEEEEEEFFGGGHHIIIIIIIIIJKLLLLMMNNNNNNOOOOOOOOPPQRRRRRSSSSTTTTTTUUUUVVWWXYYZ";
  return bag[Math.floor(Math.random() * bag.length)];
}

function wildcardRoll(letter: string, wildcardLevel: number): string {
  const chance = Math.min(BALANCE.wildcard.perLevel * wildcardLevel, BALANCE.wildcard.max);
  return chance > 0 && Math.random() < chance ? "?" : letter;
}

function hasAnyWord(letters: string[]): boolean {
  const n = letters.length;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (i === j) continue;
      const pair = letters[i] + letters[j];
      if (pair.includes("?") ? dict.isWordWithWildcards(pair) : dict.isWord(pair)) return true;
    }
  }
  return false;
}

export function generateBoard(rows: number, cols: number, seed?: number): string[] {
  const rng = seed === undefined ? Math.random.bind(Math) : mulberry32(seed);
  const randomLetter = () => {
    const bag = "AAAAAAAAABBCCDDDDEEEEEEEEEEEEFFGGGHHIIIIIIIIIJKLLLLMMNNNNNNOOOOOOOOPPQRRRRRSSSSTTTTTTUUUUVVWWXYYZ";
    return bag[Math.floor(rng() * bag.length)];
  };
  const out: string[] = [];
  let attempts = 0;
  while (attempts < 100) {
    attempts++;
    out.length = 0;
    for (let i = 0; i < rows * cols; i++) out.push(randomLetter());
    if (hasAnyWord(out)) return out;
  }
  const word = dict.sampleWord(2, Math.min(4, rows * cols)) ?? "an";
  out.length = 0;
  for (let i = 0; i < rows * cols; i++) {
    if (i < word.length) out.push(word[i].toUpperCase());
    else out.push(randomLetter());
  }
  return out;
}

function scoreWord(word: string, rawUnlocked: boolean, tileValueLevel: number, lengthLevel: number): number {
  const letters = word.toUpperCase().split("");
  const sum = letters.reduce((a, l) => a + (TILE_VALUE[l] ?? 1), 0) + tileValueLevel * letters.length;
  const lengthMult = Math.pow(word.length, 1.3 + lengthLevel * 0.1);
  const categoryMult = rawUnlocked && dict.isRawOnly(word) ? 1.5 : 1;
  return sum * lengthMult * categoryMult;
}





