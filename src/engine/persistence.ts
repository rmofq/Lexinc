import Break from "break_infinity.js";
import { hashSeed } from "./audio/music";

export interface PersistenceContext {
  isAutosaveEnabled: () => boolean;
  musicVolume: { value: number };
  musicMuted: { value: boolean };
  musicBagPosition: { value: number };
  musicSeed: { value: number };
  points: { value: Break };
  pages: { value: Break };
  rows: { value: number };
  cols: { value: number };
  tiles: { value: string[] };
  rawUnlocked: { value: boolean };
  upgrades: { value: Record<string, number> };
  pagesUpgrades: { value: Record<string, number> };
  idleGrids: { value: number };
  idleGridLevels: { value: number[] };
  totalWords: { value: number };
  longestWord: { value: string };
  codex: { value: Set<string> };
  layer: { value: number };
  shards: { value: number };
  shardNodes: { value: Set<string> };
  challengeMode: { value: string | null };
  dailySeed: { value: number };
  dailySeedFor: () => number;
  achievements: { value: Set<string> };
  dailyClaimed: { value: boolean };
  dailyMode: { value: boolean };
  challengeReward: { value: number };
  challengeCompleted: { value: boolean };
  publishCount: { value: number };
  tutorialStep: { value: number };
  unlockRaw: () => void;
  syncPagesUpgrades: () => void;
  checkAchievements: () => void;
  idleIncome: (dt: number) => number;
  offlineCapSeconds: number;
  offlineRate: number;
  activeTime: { value: number };
  idleTime: { value: number };
  maxPoints: { value: Break };
  maxShards: { value: number };
  wordFrequency: { value: Map<string, number> };
  booksPublished: { value: number };
  totalWordsPublished: { value: number };
  totalPagesFromBooks: { value: number };
  bookPagesLevel: { value: number };
  arrangementIntelligenceLevel: { value: number };
  marketingLevel: { value: number };
  designLevel: { value: number };
  pageGainLevel: { value: number };
}

export function migrateSave(d: Record<string, unknown>): Record<string, unknown> {
  let version = (d.v as number) ?? 0;
  if (version < 1) {
    d.v = 1;
    version = 1;
  }
  if (version < 2) {
    d.shardNodes = (d.shardNodes as string[] | undefined) ?? [];
    d.v = 2;
  }
  if (version < 3) {
    d.activeTime = (d.activeTime as number) ?? 0;
    d.idleTime = (d.idleTime as number) ?? 0;
    d.maxPoints = (d.maxPoints as string) ?? "0";
    d.maxShards = (d.maxShards as number) ?? 0;
    d.v = 3;
  }
  if (version < 4) {
    d.tutorialStep = (d.tutorialStep as number) ?? 0;
    d.v = 4;
  }
  if (version < 5) {
    d.musicVolume = (d.musicVolume as number) ?? 0.5;
    d.musicMuted = (d.musicMuted as boolean) ?? false;
    d.musicBagPosition = (d.musicBagPosition as number) ?? 0;
    d.v = 5;
  }
  if (version < 6) {
    d.musicSeed = (d.musicSeed as number) ?? hashSeed("lexinc-music");
    d.v = 6;
  }
  return d;
}

function snapshot(ctx: PersistenceContext) {
  return {
    points: ctx.points.value.toString(),
    pages: ctx.pages.value.toString(),
    rows: ctx.rows.value,
    cols: ctx.cols.value,
    tiles: ctx.tiles.value,
    rawUnlocked: ctx.rawUnlocked.value,
    upgrades: ctx.upgrades.value,
    pagesUpgrades: ctx.pagesUpgrades.value,
    idleGrids: ctx.idleGrids.value,
    idleGridLevels: [...ctx.idleGridLevels.value],
    totalWords: ctx.totalWords.value,
    longestWord: ctx.longestWord.value,
    codex: [...ctx.codex.value],
    layer: ctx.layer.value,
    shards: ctx.shards.value,
    shardNodes: [...ctx.shardNodes.value],
    challengeMode: ctx.challengeMode.value,
    dailySeed: ctx.dailySeed.value,
    achievements: [...ctx.achievements.value],
    dailyClaimed: ctx.dailyClaimed.value,
    dailyMode: ctx.dailyMode.value,
    challengeReward: ctx.challengeReward.value,
    challengeCompleted: ctx.challengeCompleted.value,
    publishCount: ctx.publishCount.value,
    tutorialStep: ctx.tutorialStep.value,
    activeTime: ctx.activeTime.value,
    idleTime: ctx.idleTime.value,
    maxPoints: ctx.maxPoints.value.toString(),
    maxShards: ctx.maxShards.value,
    wordFrequency: [...ctx.wordFrequency.value.entries()],
    booksPublished: ctx.booksPublished.value,
    totalWordsPublished: ctx.totalWordsPublished.value,
    totalPagesFromBooks: ctx.totalPagesFromBooks.value,
    bookPagesLevel: ctx.bookPagesLevel.value,
    arrangementIntelligenceLevel: ctx.arrangementIntelligenceLevel.value,
    marketingLevel: ctx.marketingLevel.value,
    designLevel: ctx.designLevel.value,
    pageGainLevel: ctx.pageGainLevel.value,
    lastSave: Date.now(),
    v: 6,
    musicVolume: ctx.musicVolume.value,
    musicMuted: ctx.musicMuted.value,
    musicBagPosition: ctx.musicBagPosition.value,
    musicSeed: ctx.musicSeed.value,
  };
}

export function save(ctx: PersistenceContext) {
  if (!ctx.isAutosaveEnabled()) return;
  const data = snapshot(ctx);
  try {
    localStorage.setItem("lexinc-save", JSON.stringify(data));
  } catch {
    /* ignore */
  }
}

function hydrate(ctx: PersistenceContext, d: Record<string, unknown>) {
  ctx.points.value = new Break((d.points as string) ?? "0");
  ctx.pages.value = new Break((d.pages as string) ?? "0");
  ctx.rows.value = (d.rows as number) ?? 2;
  ctx.cols.value = (d.cols as number) ?? 2;
  ctx.tiles.value = (d.tiles as string[]) ?? [];
  ctx.rawUnlocked.value = (d.rawUnlocked as boolean) ?? false;
  if (ctx.rawUnlocked.value) {
    ctx.unlockRaw();
  }
  ctx.upgrades.value = (d.upgrades as Record<string, number>) ?? ctx.upgrades.value;
  ctx.pagesUpgrades.value = (d.pagesUpgrades as Record<string, number>) ?? {};
  ctx.idleGrids.value = (d.idleGrids as number) ?? 1;
  const _levels = (d.idleGridLevels as number[]) ?? [0];
  ctx.idleGridLevels.value = Array.from({ length: ctx.idleGrids.value }, (_, i) =>
    Math.max(0, Math.min(5, _levels[i] ?? 0)),
  );
  ctx.totalWords.value = (d.totalWords as number) ?? 0;
  ctx.longestWord.value = (d.longestWord as string) ?? "";
  ctx.codex.value = new Set((d.codex as string[]) ?? []);
  ctx.layer.value = (d.layer as number) ?? 0;
  ctx.shards.value = (d.shards as number) ?? 0;
  ctx.shardNodes.value = new Set((d.shardNodes as string[]) ?? []);
  ctx.challengeMode.value = (d.challengeMode as string | null) ?? null;
  ctx.dailySeed.value = (d.dailySeed as number) ?? ctx.dailySeedFor();
  ctx.achievements.value = new Set((d.achievements as string[]) ?? []);
  ctx.dailyClaimed.value = (d.dailyClaimed as boolean) ?? false;
  ctx.dailyMode.value = (d.dailyMode as boolean) ?? false;
  ctx.challengeReward.value = (d.challengeReward as number) ?? 5;
  ctx.publishCount.value = (d.publishCount as number) ?? 0;
  ctx.tutorialStep.value = (d.tutorialStep as number) ?? 0;
  ctx.challengeCompleted.value = (d.challengeCompleted as boolean) ?? false;
  ctx.activeTime.value = (d.activeTime as number) ?? 0;
  ctx.idleTime.value = (d.idleTime as number) ?? 0;
  ctx.maxPoints.value = new Break((d.maxPoints as string) ?? "0");
  ctx.maxShards.value = (d.maxShards as number) ?? 0;
  ctx.wordFrequency.value = new Map((d.wordFrequency as [string, number][]) ?? []);
  ctx.booksPublished.value = (d.booksPublished as number) ?? 0;
  ctx.totalWordsPublished.value = (d.totalWordsPublished as number) ?? 0;
  ctx.totalPagesFromBooks.value = (d.totalPagesFromBooks as number) ?? 0;
  ctx.bookPagesLevel.value = (d.bookPagesLevel as number) ?? 1;
  ctx.arrangementIntelligenceLevel.value = (d.arrangementIntelligenceLevel as number) ?? 0;
  ctx.marketingLevel.value = (d.marketingLevel as number) ?? 0;
  ctx.designLevel.value = (d.designLevel as number) ?? 0;
  ctx.pageGainLevel.value = (d.pageGainLevel as number) ?? 1;
  ctx.musicVolume.value = (d.musicVolume as number) ?? 0.5;
  ctx.musicMuted.value = (d.musicMuted as boolean) ?? false;
  ctx.musicBagPosition.value = (d.musicBagPosition as number) ?? 0;
  ctx.musicSeed.value = (d.musicSeed as number) ?? hashSeed("lexinc-music");
  ctx.syncPagesUpgrades();
}

export function load(ctx: PersistenceContext): boolean {
  const raw = typeof localStorage !== "undefined" ? localStorage.getItem("lexinc-save") : null;
  if (!raw) return false;
  try {
    const d = migrateSave(JSON.parse(raw)) as Record<string, unknown>;
    hydrate(ctx, d);
    if (d.lastSave) {
      const dt = Math.min((Date.now() - (d.lastSave as number)) / 1000, ctx.offlineCapSeconds);
      if (dt > 0) ctx.points.value = ctx.points.value.add(ctx.idleIncome(dt) * ctx.offlineRate);
    }
    ctx.checkAchievements();
    return true;
  } catch {
    return false;
  }
}

export function exportSave(ctx: PersistenceContext): string {
  return btoa(
    JSON.stringify({
      points: ctx.points.value.toString(),
      pages: ctx.pages.value.toString(),
      rows: ctx.rows.value,
      cols: ctx.cols.value,
      tiles: ctx.tiles.value,
      rawUnlocked: ctx.rawUnlocked.value,
      upgrades: ctx.upgrades.value,
      pagesUpgrades: ctx.pagesUpgrades.value,
      idleGrids: ctx.idleGrids.value,
      idleGridLevels: [...ctx.idleGridLevels.value],
      totalWords: ctx.totalWords.value,
      longestWord: ctx.longestWord.value,
      codex: [...ctx.codex.value],
      layer: ctx.layer.value,
      shards: ctx.shards.value,
      shardNodes: [...ctx.shardNodes.value],
      challengeMode: ctx.challengeMode.value,
      dailySeed: ctx.dailySeed.value,
      achievements: [...ctx.achievements.value],
      dailyClaimed: ctx.dailyClaimed.value,
      dailyMode: ctx.dailyMode.value,
      challengeReward: ctx.challengeReward.value,
      challengeCompleted: ctx.challengeCompleted.value,
      publishCount: ctx.publishCount.value,
      tutorialStep: ctx.tutorialStep.value,
      activeTime: ctx.activeTime.value,
      idleTime: ctx.idleTime.value,
      maxPoints: ctx.maxPoints.value.toString(),
      maxShards: ctx.maxShards.value,
      wordFrequency: [...ctx.wordFrequency.value.entries()],
      booksPublished: ctx.booksPublished.value,
      totalWordsPublished: ctx.totalWordsPublished.value,
      totalPagesFromBooks: ctx.totalPagesFromBooks.value,
      bookPagesLevel: ctx.bookPagesLevel.value,
      arrangementIntelligenceLevel: ctx.arrangementIntelligenceLevel.value,
      marketingLevel: ctx.marketingLevel.value,
      designLevel: ctx.designLevel.value,
    pageGainLevel: ctx.pageGainLevel.value,
    musicVolume: ctx.musicVolume.value,
    musicMuted: ctx.musicMuted.value,
    musicBagPosition: ctx.musicBagPosition.value,
    musicSeed: ctx.musicSeed.value,
    v: 6,
  }),
  );
}

export function importSave(ctx: PersistenceContext, b64: string): boolean {
  try {
    const d = migrateSave(JSON.parse(atob(b64))) as Record<string, unknown>;
    hydrate(ctx, d);
    save(ctx);
    return true;
  } catch {
    return false;
  }
}