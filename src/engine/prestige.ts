import Break from "break_infinity.js";
import type { SoundType } from "./sound";

export function publishThreshold(base: number, growth: number, publishCount: number): number {
  return base * Math.pow(growth, publishCount);
}

export function pagesForPoints(points: number, divisor: number): number {
  return Math.max(1, Math.floor(Math.sqrt(points / divisor)));
}

export function canPrestige(
  points: { gte: (value: number) => boolean },
  threshold: number,
): boolean {
  return points.gte(threshold);
}

interface PrestigeContext {
  points: { value: Break };
  pages: { value: Break };
  shards: { value: number };
  publishCount: { value: number };
  rows: { value: number };
  cols: { value: number };
  upgrades: { value: Record<string, number> };
  idleGrids: { value: number };
  idleGridLevels: { value: number[] };
  tiles: { value: string[] };
  layer: { value: number };
  canPrestige: () => boolean;
  pagesForPoints: (points: number) => number;
  regenerate: () => void;
  checkAchievements: () => void;
  save: () => void;
  playSound: (type: SoundType) => void;
  resetCombo: () => void;
}

export function createPrestigeActions(ctx: PrestigeContext) {
  function prestige() {
    if (!ctx.canPrestige()) return;
    ctx.resetCombo();
    const gained = ctx.pagesForPoints(ctx.points.value.toNumber());
    ctx.pages.value = ctx.pages.value.add(gained);
    ctx.publishCount.value += 1;
    ctx.shards.value += 1 + Math.floor(ctx.publishCount.value / 2);
    ctx.points.value = new Break(0);
    ctx.rows.value = 2;
    ctx.cols.value = 2;
    ctx.upgrades.value = {
      grid: 0,
      tileValue: 0,
      lengthMult: 0,
      reroll: 0,
      wildcard: 0,
      idleGrids: 1,
      idleSpeed: 0,
    };
    ctx.idleGrids.value = 1;
    ctx.idleGridLevels.value = [0];
    ctx.tiles.value = [];
    ctx.regenerate();
    ctx.layer.value = 1;
    ctx.checkAchievements();
    ctx.playSound("publish");
    ctx.save();
  }

  return { prestige };
}
