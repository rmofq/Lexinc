import { describe, it, expect, beforeEach } from "vitest";
import { setActivePinia, createPinia } from "pinia";
import { useGame } from "./state";
import { costCurve, UPGRADE_DEFS } from "./upgrades";
import { BALANCE } from "./balance";
import Break from "break_infinity.js";

function makeStorage() {
  const store = new Map<string, string>();
  return {
    getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
    setItem: (k: string, v: string) => { store.set(k, v); },
    removeItem: (k: string) => { store.delete(k); },
    clear: () => { store.clear(); },
    key: (i: number) => [...store.keys()][i] ?? null,
    get length() { return store.size; },
  } as Storage;
}

describe("upgrade costs", () => {
  beforeEach(() => {
    globalThis.localStorage = makeStorage();
    setActivePinia(createPinia());
  });
  it("monotonic", () => {
    const g = useGame();
    for (const id of ["grid", "tileValue", "lengthMult", "reroll", "wildcard", "idleGrids", "idleSpeed"]) {
      g.upgrades = { ...g.upgrades, [id]: 0 };
      const c0 = g.cost(id);
      g.upgrades = { ...g.upgrades, [id]: 1 };
      const c1 = g.cost(id);
      g.upgrades = { ...g.upgrades, [id]: 2 };
      const c2 = g.cost(id);
      expect(c1).toBeGreaterThan(c0);
      expect(c2).toBeGreaterThan(c1);
    }
  });
  it("introduces point upgrades at balance thresholds", () => {
    const g = useGame();
    expect(g.isUpgradeUnlocked("grid")).toBe(true);
    expect(g.isUpgradeUnlocked("tileValue")).toBe(false);

    g.points = new Break(99);
    g.buy("tileValue");
    expect(g.level("tileValue")).toBe(0);

    g.points = new Break(100);
    expect(g.isUpgradeUnlocked("tileValue")).toBe(true);
    g.buy("tileValue");
    expect(g.level("tileValue")).toBe(0);

    g.points = new Break(5000);
    g.buy("tileValue");
    expect(g.level("tileValue")).toBe(1);
    expect(g.isUpgradeUnlocked("tileValue")).toBe(true);

    g.points = new Break(249);
    expect(g.isUpgradeUnlocked("idleGrids")).toBe(false);
    expect(g.buyIdleGrid()).toBe(false);
    g.points = new Break(5000);
    expect(g.buyIdleGrid()).toBe(true);
    expect(g.isUpgradeUnlocked("idleGrids")).toBe(true);
  });

  it("introduces Pages upgrades at Pages thresholds", () => {
    const g = useGame();
    expect(g.isPagesUpgradeUnlocked("multiplier")).toBe(false);
    expect(g.buyPagesUpgrade("multiplier")).toBe(false);

    g.pages = new Break(3);
    expect(g.isPagesUpgradeUnlocked("multiplier")).toBe(true);
    expect(g.buyPagesUpgrade("multiplier")).toBe(true);
    expect(g.isPagesUpgradeUnlocked("multiplier")).toBe(true);
    expect(g.isPagesUpgradeUnlocked("idleAutomation")).toBe(false);
  });
  it("uses the tuned cost curves for the four progression upgrades", () => {
    const g = useGame();
    expect(g.cost("grid")).toBe(125000);
    g.upgrades.grid = 3;
    expect(g.cost("grid")).toBe(5359375);

    expect(g.cost("tileValue")).toBe(5000);
    g.upgrades.tileValue = 1;
    expect(g.cost("tileValue")).toBe(17500);

    expect(g.cost("reroll")).toBe(12500);
    g.upgrades.reroll = 2;
    expect(g.cost("reroll")).toBe(112500);

    expect(g.costGridIntelligence(0)).toBe(800);
    g.idleGridLevels[0] = 2;
    expect(g.costGridIntelligence(0)).toBe(3200);
    g.idleGrids = 2;
    g.idleGridLevels = [2, 0];
    expect(g.costGridIntelligence(1)).toBe(1600);
  });
  it("keeps exported upgrade definitions aligned with balance costs", () => {
    for (const id of ["grid", "tileValue", "lengthMult", "reroll", "wildcard", "idleGrids", "idleSpeed"] as const) {
      expect(UPGRADE_DEFS.find((upgrade) => upgrade.id === id)).toMatchObject(BALANCE.costs[id]);
    }
  });
  it("grid max 12x12", () => {
    const g = useGame();
    g.points = new Break(1e15);
    for (let i = 0; i < 100; i++) g.buy("grid");
    expect(g.rows).toBeLessThanOrEqual(12);
    expect(g.cols).toBeLessThanOrEqual(12);
  });
});

describe("costCurve", () => {
  it("monotonic (cost increases with level)", () => {
    const c0 = costCurve(10, 2.5, 0);
    const c1 = costCurve(10, 2.5, 1);
    const c2 = costCurve(10, 2.5, 2);
    expect(c1).toBeGreaterThan(c0);
    expect(c2).toBeGreaterThan(c1);
  });
  it("increasing across levels", () => {
    const values = [0, 1, 2, 3, 4].map((l) => costCurve(10, 2.5, l));
    for (let i = 1; i < values.length; i++) {
      expect(values[i]).toBeGreaterThan(values[i - 1]);
    }
  });
});

