import { describe, it, expect, beforeEach, vi } from "vitest";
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

describe("save round trip", () => {
  beforeEach(() => {
    globalThis.localStorage = makeStorage();
    setActivePinia(createPinia());
  });
  it("restores state", () => {
    const now = 1_700_000_000_000;
    vi.spyOn(Date, "now").mockReturnValue(now);
    const g = useGame();
    g.points = new Break("123.45");
    g.pages = new Break("7");
    g.pagesUpgrades = { pageGain: 1, multiplier: 1 };
    g.rows = 3;
    g.cols = 4;
    g.tiles = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L"];
    g.upgrades = { grid: 2, tileValue: 1, lengthMult: 0, reroll: 0, wildcard: 0, idleGrids: 2, idleSpeed: 1 };
    g.idleGrids = 2;
    g.totalWords = 5;
    g.longestWord = "HELLO";
    g.codex = new Set(["hello", "world"]);
    g.layer = 1;
    g.rawUnlocked = true;
    g.shards = 2;
    g.shardNodes = new Set(["primer", "pagePress", "word0", "idle0"]);
    g.achievements = new Set([
      "length-5",
      "first-word",
      "first-prestige",
      "raw-unlocked",
      "first-shard",
      "achievement-reward:length-5",
      "achievement-reward:first-word",
      "achievement-reward:first-prestige",
      "achievement-reward:raw-unlocked",
      "achievement-reward:first-shard",
      "achievement-reward:points-1k",
      "achievement-reward:points-10k",
      "achievement-reward:prestige-5",
      "achievement-reward:prestige-10",
      "achievement-reward:shards-1",
      "achievement-reward:shards-5",
      "achievement-reward:shards-10",
      "achievement-reward:idle-grids-2",
    ]);
    g.activeTime = 1000;
    g.idleTime = 500;
    g.maxPoints = new Break("10000");
    g.maxShards = 10;
    g.save();

    g.points = new Break(0);
    g.pages = new Break(0);
    g.pagesUpgrades = {};
    g.rows = 2;
    g.cols = 2;
    g.tiles = ["Z"];
    g.upgrades = { grid: 0, tileValue: 0, lengthMult: 0, reroll: 0, wildcard: 0, idleGrids: 1, idleSpeed: 0 };
    g.idleGrids = 1;
    g.totalWords = 0;
    g.longestWord = "";
    g.codex = new Set();
    g.layer = 0;
    g.rawUnlocked = false;
    g.shards = 0;
    g.shardNodes = new Set();
    g.achievements = new Set();
    g.activeTime = 0;
    g.idleTime = 0;
    g.maxPoints = new Break(0);
    g.maxShards = 0;

    const ok = g.load();
    expect(ok).toBe(true);
    expect(g.points.eq(new Break("123.45"))).toBe(true);
    expect(g.pages.eq(new Break("7"))).toBe(true);
    expect(g.pagesUpgrades.pageGain).toBe(1);
    expect(g.rows).toBe(3);
    expect(g.cols).toBe(4);
    expect(g.tiles).toEqual(["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L"]);
    expect(g.upgrades).toEqual({ grid: 2, tileValue: 1, lengthMult: 0, reroll: 0, wildcard: 0, idleGrids: 2, idleSpeed: 1 });
    expect(g.idleGrids).toBe(2);
    expect(g.totalWords).toBe(5);
    expect(g.longestWord).toBe("HELLO");
    expect([...g.codex].sort()).toEqual(["hello", "world"]);
    expect(g.layer).toBe(1);
    expect(g.rawUnlocked).toBe(true);
    expect(g.shards).toBe(2);
    expect(g.shardNodes).toEqual(new Set(["primer", "pagePress", "word0", "idle0"]));
    expect(g.achievements.has("first-word")).toBe(true);
    expect(g.activeTime).toBe(1000);
    expect(g.idleTime).toBe(500);
    expect(g.maxPoints.eq(new Break("10000"))).toBe(true);
    expect(g.maxShards).toBe(10);
    vi.restoreAllMocks();
  });
});

describe("old-version save fixture", () => {
  beforeEach(() => {
    globalThis.localStorage = makeStorage();
    setActivePinia(createPinia());
  });
  it("v0 save (no v) loads with defaults", () => {
    globalThis.localStorage.setItem("lexinc-save", JSON.stringify({}));
    const g = useGame();
    const ok = g.load();
    expect(ok).toBe(true);
    expect(g.points.eq(new Break(0))).toBe(true);
    expect(g.pages.eq(new Break(0))).toBe(true);
    expect(g.rows).toBe(2);
    expect(g.cols).toBe(2);
    expect(g.tiles).toEqual([]);
    expect(g.idleGrids).toBe(1);
    expect(g.layer).toBe(0);
    expect(g.shardNodes.size).toBe(0);
  });

  it("migrates v1 saves to the v3 Shard tree schema", () => {
    globalThis.localStorage.setItem(
      "lexinc-save",
      JSON.stringify({ v: 1, points: "0", pages: "0", shards: 0, publishCount: 0 }),
    );
    const g = useGame();

    expect(g.load()).toBe(true);
    expect(g.shardNodes.size).toBe(0);
    expect(g.l1Unlocked).toBe(false);

    g.save();
    expect(JSON.parse(localStorage.getItem("lexinc-save") ?? "{}").v).toBe(3);
  });
});

describe("offline cap", () => {
  beforeEach(() => {
    globalThis.localStorage = makeStorage();
    setActivePinia(createPinia());
  });
  it("applies only the offline cap for a longer idle", () => {
    const now0 = 1_700_000_000_000;
    vi.spyOn(Date, "now").mockReturnValue(now0);
    const g = useGame();
    g.points = new Break(0);
    g.idleGrids = 1;
    g.upgrades = { grid: 0, tileValue: 0, lengthMult: 0, reroll: 0, wildcard: 0, idleGrids: 1, idleSpeed: 0 };
    g.save();

    vi.spyOn(Date, "now").mockReturnValue(now0 + 10 * 3600 * 1000);
    const ok = g.load();
    expect(ok).toBe(true);
    expect(g.points.toNumber()).toBeCloseTo(1 * BALANCE.idle.ratePerGrid * 1 * BALANCE.offlineCapSeconds * BALANCE.offlineRate, 3);
    vi.restoreAllMocks();
  });
});