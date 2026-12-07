import { describe, it, expect, beforeEach } from "vitest";
import { setActivePinia, createPinia } from "pinia";
import { useGame } from "./state";
import { costCurve } from "./upgrades";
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

