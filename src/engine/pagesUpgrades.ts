import Break from "break_infinity.js";
import { costCurve } from "./upgrades";
import { BALANCE } from "./balance";
import * as dict from "./dictionary";
import { playSound } from "./sound";

export const PAGES_UPGRADE_ALIASES: Record<string, string[]> = {
  multiplier: [
    "multiplier",
    "pageMultiplier",
    "pagesMultiplier",
    "pointsMultiplier",
    "permanentMultiplier",
    "mult",
    "pages-multiplier",
    "page-multiplier",
  ],
  idleAutomation: [
    "idleAutomation",
    "idleAuto",
    "autoIdle",
    "idle-automation",
    "automation",
    "idle-automation-upgrade",
    "idleAutomationUpgrade",
  ],
  unabridged: [
    "unabridged",
    "unabridgedDictionary",
    "unabridged-dictionary",
    "dictionary",
    "unabridgedDictionaryMilestone",
    "rawDictionary",
    "unabridged-dict",
    "unabridgedDictionaryUpgrade",
  ],
  pageGain: ["pageGain", "pagesPerPublish", "pageYield", "printingPress", "editionRun"],
  bookPages: [
    "bookPages",
    "pagesPerBook",
    "bookSize",
    "volume",
    "book-pages",
    "pages-per-book",
    "bookPagesUpgrade",
  ],
  arrangementIntelligence: [
    "arrangementIntelligence",
    "arrangement",
    "intelligence",
    "bookIntelligence",
    "arrangement-intelligence",
    "arrangementIntelligenceUpgrade",
  ],
  marketing: [
    "marketing",
    "promotion",
    "advertising",
    "bookMarketing",
    "marketingUpgrade",
  ],
  design: [
    "design",
    "presentation",
    "layout",
    "coverDesign",
    "bookDesign",
    "designUpgrade",
  ],
};

export function normalizePagesKey(id: string): string {
  return id.toLowerCase().replace(/[^a-z0-9]/g, "");
}

export function pagesCanonical(id: string): string {
  const n = normalizePagesKey(id);
  for (const canon of Object.keys(PAGES_UPGRADE_ALIASES)) {
    if (PAGES_UPGRADE_ALIASES[canon].some((a) => normalizePagesKey(a) === n)) return canon;
  }
  return id;
}

export function isPagesUpgradeAlias(id: string): boolean {
  const n = normalizePagesKey(id);
  return Object.keys(PAGES_UPGRADE_ALIASES).some((c) =>
    PAGES_UPGRADE_ALIASES[c].some((a) => normalizePagesKey(a) === n),
  );
}

interface PagesUpgradeContext {
  pages: { value: Break };
  pagesUpgrades: { value: Record<string, number> };
  rawUnlocked: { value: boolean };
  maxLevel: (id: string) => number;
  checkAchievements: () => void;
  save: () => void;
}

export function createPagesUpgrades(ctx: PagesUpgradeContext) {
  const pagesUpgradeSeen: Record<string, Set<string>> = {};

  function isPagesUpgradeUnlocked(id: string): boolean {
    const canon = pagesCanonical(id);
    const unlockPages = (BALANCE.unlocks.pages as Record<string, number>)[canon] ?? 0;
    return pagesLevel(canon) > 0 || ctx.pages.value.gte(unlockPages);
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
    for (const key of keys) {
      const level = ctx.pagesUpgrades.value[key];
      if (typeof level === "number" && level > max) max = level;
    }
    return max;
  }

  function pagesCost(id: string): number {
    const canon = pagesCanonical(id);
    if (canon === "unabridged" && pagesLevel(canon) >= 1) return Infinity;
    const costs = BALANCE.costs as Record<string, { base: number; growth: number }>;
    const cost = costs[canon];
    return costCurve(cost?.base ?? 10, cost?.growth ?? 2, pagesLevel(canon));
  }

  function syncPagesUpgrades() {
    for (const canon of Object.keys(PAGES_UPGRADE_ALIASES)) {
      const level = pagesLevel(canon);
      if (level > 0) {
        const keys = new Set(pagesAliasKeys(canon));
        keys.add(canon);
        PAGES_UPGRADE_ALIASES[canon].forEach((alias) => keys.add(alias));
        for (const key of keys) ctx.pagesUpgrades.value[key] = level;
        if (canon === "unabridged") {
          dict.unlockRaw();
          ctx.rawUnlocked.value = true;
        }
      }
    }
  }

  function pagesMultiplier(): number {
    return 1 + pagesLevel("multiplier") * 0.3;
  }

  function pagesPerPublishBonus(): number {
    return pagesLevel("pageGain");
  }

  function buyPagesUpgrade(id: string): boolean {
    const canon = pagesCanonical(id);
    if (!isPagesUpgradeUnlocked(canon)) return false;
    const cost = pagesCost(canon);
    if (!Number.isFinite(cost) || ctx.pages.value.lt(cost)) return false;
    if (pagesLevel(canon) >= ctx.maxLevel(canon)) return false;
    ctx.pages.value = ctx.pages.value.sub(cost);
    const keys = new Set(pagesAliasKeys(canon));
    keys.add(id);
    keys.add(canon);
    PAGES_UPGRADE_ALIASES[canon]?.forEach((alias) => keys.add(alias));
    const nextLevel = pagesLevel(canon) + 1;
    for (const key of keys) ctx.pagesUpgrades.value[key] = nextLevel;
    if (canon === "unabridged") {
      dict.unlockRaw();
      ctx.rawUnlocked.value = true;
    }
    ctx.checkAchievements();
    ctx.save();
    playSound("page");
    return true;
  }

  return {
    pagesLevel,
    pagesCost,
    isPagesUpgradeUnlocked,
    syncPagesUpgrades,
    pagesMultiplier,
    pagesPerPublishBonus,
    buyPagesUpgrade,
    pagesAliasKeys,
    isPagesUpgrade(id: string): boolean {
      return isPagesUpgradeAlias(id) || ctx.pagesUpgrades.value[id] !== undefined;
    },
  };
}
