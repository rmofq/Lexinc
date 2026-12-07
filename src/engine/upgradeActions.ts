import Break from "break_infinity.js";
import { BALANCE } from "./balance";
import { playSound } from "./sound";

interface UpgradeActionsContext {
  points: { value: Break };
  upgrades: { value: Record<string, number> };
  idleGrids: { value: number };
  idleGridLevels: { value: number[] };
  maxIdleGrids: number;
  level: (id: string) => number;
  cost: (id: string) => number;
  maxLevel: (id: string) => number;
  pointCostMultiplier: () => number;
  isPagesUpgrade: (id: string) => boolean;
  buyPagesUpgrade: (id: string) => boolean;
  growGrid: () => void;
  save: () => void;
}

export function createUpgradeActions(ctx: UpgradeActionsContext) {
  function isUnlocked(id: string): boolean {
    const unlockPoints = (BALANCE.unlocks.points as Record<string, number>)[id] ?? 0;
    const level = ctx.level(id);
    const hasPurchased = id === "idleGrids" ? level > 1 : level > 0;
    return hasPurchased || ctx.points.value.gte(unlockPoints);
  }

  function buy(id: string) {
    if (ctx.isPagesUpgrade(id)) {
      ctx.buyPagesUpgrade(id);
      return;
    }
    if (!isUnlocked(id)) return;
    if (ctx.level(id) >= ctx.maxLevel(id)) return;
    if (id === "idleGrids" && ctx.idleGrids.value >= ctx.maxIdleGrids) return;
    const cost = ctx.cost(id);
    if (ctx.points.value.lt(cost)) return;
    ctx.points.value = ctx.points.value.sub(cost);
    ctx.upgrades.value[id] = ctx.level(id) + 1;
    if (id === "grid") ctx.growGrid();
    playSound("purchase");
    if (id === "idleGrids" && ctx.idleGrids.value < ctx.maxIdleGrids) {
      ctx.idleGrids.value++;
      ctx.idleGridLevels.value = [...ctx.idleGridLevels.value, 0];
    }
    ctx.save();
  }

  function buyIdleGrid(): boolean {
    if (!isUnlocked("idleGrids")) return false;
    if (ctx.idleGrids.value >= ctx.maxIdleGrids) return false;
    const cost = ctx.cost("idleGrids");
    if (ctx.points.value.lt(cost)) return false;
    ctx.points.value = ctx.points.value.sub(cost);
    ctx.upgrades.value.idleGrids = ctx.level("idleGrids") + 1;
    ctx.idleGrids.value++;
    ctx.idleGridLevels.value = [...ctx.idleGridLevels.value, 0];
    ctx.save();
    return true;
  }

  function costGridIntelligence(index: number): number {
    if (index < 0 || index >= ctx.idleGridLevels.value.length) return 0;
    const level = ctx.idleGridLevels.value[index] ?? 0;
    return Math.max(
      1,
      Math.floor(
        BALANCE.costs.intelligence.base *
          Math.pow(BALANCE.costs.intelligence.growth, level) *
          (index + 1) *
          ctx.pointCostMultiplier(),
      ),
    );
  }

  function upgradeGridIntelligence(index: number) {
    if (index < 0 || index >= ctx.idleGridLevels.value.length) return;
    const level = ctx.idleGridLevels.value[index] ?? 0;
    if (level >= BALANCE.caps.intelligence) return;
    const cost = costGridIntelligence(index);
    if (ctx.points.value.lt(cost)) return;
    ctx.points.value = ctx.points.value.sub(cost);
    ctx.idleGridLevels.value[index] = level + 1;
    ctx.idleGridLevels.value = [...ctx.idleGridLevels.value];
    ctx.save();
  }

  return { buy, isUnlocked, buyIdleGrid, costGridIntelligence, upgradeGridIntelligence };
}
