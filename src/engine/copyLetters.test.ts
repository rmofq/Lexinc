import { describe, it, expect, beforeEach } from "vitest";
import { setActivePinia, createPinia } from "pinia";
import { useGame } from "./state";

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

describe("copyLetters format", () => {
  beforeEach(() => {
    (globalThis as any).localStorage = makeStorage();
    setActivePinia(createPinia());
  });
  it("2x2", () => {
    const g = useGame();
    g.rows = 2;
    g.cols = 2;
    g.tiles = ["A", "B", "C", "D"];
    expect(g.copyLetters()).toBe("2x2:abcd");
  });
  it("3x4", () => {
    const g = useGame();
    g.rows = 3;
    g.cols = 4;
    g.tiles = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L"];
    expect(g.copyLetters()).toBe("3x4:abcdefghijkl");
  });
});
