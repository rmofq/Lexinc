import { describe, it, expect, beforeEach } from "vitest";
import { setActivePinia, createPinia } from "pinia";
import { useGame } from "./state";
import Break from "break_infinity.js";
import { BALANCE } from "./balance";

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

describe("prestige", () => {
  beforeEach(() => {
    globalThis.localStorage = makeStorage();
    setActivePinia(createPinia());
  });
  it("Pages formula and reset", () => {
    const g = useGame();
    g.points = new Break(5500);
    g.pages = new Break(2);
    g.pagesUpgrades = { pageGain: 1 };
    g.shardNodes = new Set(["primer", "marginalia", "readingLamp", "pagePress"]);
    g.rows = 5;
    g.cols = 5;
    g.upgrades = { grid: 3, tileValue: 2, lengthMult: 1, reroll: 0, wildcard: 0, idleGrids: 3, idleSpeed: 2 };
    g.idleGrids = 3;
    const gained = Math.max(1, Math.floor(Math.sqrt(5500 / BALANCE.pagesDivisor)));
    g.prestige();
    expect(g.pages.eq(new Break(2 + gained + 1))).toBe(true);
    expect(g.points.eq(new Break(50))).toBe(true);
    expect(g.shards).toBe(18);
    expect(g.rows).toBe(2);
    expect(g.cols).toBe(2);
    expect(g.upgrades.grid).toBe(0);
    expect(g.upgrades.idleGrids).toBe(1);
    expect(g.idleGrids).toBe(1);
    expect(g.pagesLevel("pageGain")).toBe(1);
    expect(g.shardNodes.has("pagePress")).toBe(true);
  });
});
