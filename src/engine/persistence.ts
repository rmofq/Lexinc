import Break from "break_infinity.js";

export interface PersistenceContext {
  isAutosaveEnabled: () => boolean;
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
  challengeMode: { value: string | null };
  dailySeed: { value: number };
  dailySeedFor: () => number;
  achievements: { value: Set<string> };
  dailyClaimed: { value: boolean };
  dailyMode: { value: boolean };
  challengeReward: { value: number };
  challengeCompleted: { value: boolean };
  publishCount: { value: number };
  unlockRaw: () => void;
  syncPagesUpgrades: () => void;
  checkAchievements: () => void;
  idleIncome: (dt: number) => number;
  offlineCapSeconds: number;
  offlineRate: number;
}

export function migrateSave(d: Record<string, unknown>): Record<string, unknown> {
  const v = (d.v as number) ?? 0;
  if (v < 1) {
    d.v = 1;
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
    challengeMode: ctx.challengeMode.value,
    dailySeed: ctx.dailySeed.value,
    achievements: [...ctx.achievements.value],
    dailyClaimed: ctx.dailyClaimed.value,
    dailyMode: ctx.dailyMode.value,
    challengeReward: ctx.challengeReward.value,
    challengeCompleted: ctx.challengeCompleted.value,
    publishCount: ctx.publishCount.value,
    lastSave: Date.now(),
    v: 1,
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

export function load(ctx: PersistenceContext): boolean {
  const raw = typeof localStorage !== "undefined" ? localStorage.getItem("lexinc-save") : null;
  if (!raw) return false;
  try {
    const d = migrateSave(JSON.parse(raw)) as Record<string, unknown>;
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
    ctx.challengeMode.value = (d.challengeMode as string | null) ?? null;
    ctx.dailySeed.value = (d.dailySeed as number) ?? ctx.dailySeedFor();
    ctx.achievements.value = new Set((d.achievements as string[]) ?? []);
    ctx.dailyClaimed.value = (d.dailyClaimed as boolean) ?? false;
    ctx.dailyMode.value = (d.dailyMode as boolean) ?? false;
    ctx.challengeReward.value = (d.challengeReward as number) ?? 5;
    ctx.publishCount.value = (d.publishCount as number) ?? 0;
    ctx.challengeCompleted.value = (d.challengeCompleted as boolean) ?? false;
    ctx.syncPagesUpgrades();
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
      challengeMode: ctx.challengeMode.value,
      dailySeed: ctx.dailySeed.value,
      achievements: [...ctx.achievements.value],
      dailyClaimed: ctx.dailyClaimed.value,
      dailyMode: ctx.dailyMode.value,
      challengeReward: ctx.challengeReward.value,
      challengeCompleted: ctx.challengeCompleted.value,
      publishCount: ctx.publishCount.value,
      v: 1,
    }),
  );
}

export function importSave(ctx: PersistenceContext, b64: string): boolean {
  try {
    const d = migrateSave(JSON.parse(atob(b64))) as Record<string, unknown>;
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
    const _lvls2 = (d.idleGridLevels as number[]) ?? [0];
    ctx.idleGridLevels.value = Array.from({ length: ctx.idleGrids.value }, (_, i) =>
      Math.max(0, Math.min(5, _lvls2[i] ?? 0)),
    );
    ctx.totalWords.value = (d.totalWords as number) ?? 0;
    ctx.longestWord.value = (d.longestWord as string) ?? "";
    ctx.codex.value = new Set((d.codex as string[]) ?? []);
    ctx.layer.value = (d.layer as number) ?? 0;
    ctx.shards.value = (d.shards as number) ?? 0;
    ctx.challengeMode.value = (d.challengeMode as string | null) ?? null;
    ctx.dailySeed.value = (d.dailySeed as number) ?? ctx.dailySeedFor();
    ctx.achievements.value = new Set((d.achievements as string[]) ?? []);
    ctx.dailyClaimed.value = (d.dailyClaimed as boolean) ?? false;
    ctx.dailyMode.value = (d.dailyMode as boolean) ?? false;
    ctx.challengeReward.value = (d.challengeReward as number) ?? 5;
    ctx.challengeCompleted.value = (d.challengeCompleted as boolean) ?? false;
    ctx.publishCount.value = (d.publishCount as number) ?? 0;
    ctx.syncPagesUpgrades();
    save(ctx);
    return true;
  } catch {
    return false;
  }
}
