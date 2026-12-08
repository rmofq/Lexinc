import { describe, it, expect, beforeEach } from "vitest";
import { setActivePinia, createPinia } from "pinia";
import { useGame } from "./state";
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

describe("prestige", () => {
  beforeEach(() => {
    globalThis.localStorage = makeStorage();
    setActivePinia(createPinia());
  });
  it("Pages formula and reset", () => {
    const g = useGame();
    g.shardNodes = new Set(["primer", "marginalia", "readingLamp", "pagePress"]);
    g.rows = 5;
    g.cols = 5;
    g.shards = 17;

    g.tiles = ["A", "N"];
    g.selected = [0, 1];
    g.submit();

    g.points = new Break(5500);
    expect(() => g.prestige()).not.toThrow();
    expect(g.shards).toBeGreaterThan(17);
    expect(g.rows).toBe(2);
    expect(g.cols).toBe(2);
    expect(g.upgrades.grid).toBe(0);
    expect(g.upgrades.idleGrids).toBe(1);
    expect(g.idleGrids).toBe(1);
    expect(g.shardNodes.has("pagePress")).toBe(true);
  });
});
