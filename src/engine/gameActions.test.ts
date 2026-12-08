import { beforeEach, describe, expect, it, vi } from "vitest";
import { createPinia, setActivePinia } from "pinia";
import Break from "break_infinity.js";
import * as dict from "./dictionary";
import { useGame } from "./state";

function makeStorage() {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
    removeItem: (key: string) => values.delete(key),
    clear: () => values.clear(),
    key: (index: number) => [...values.keys()][index] ?? null,
    get length() {
      return values.size;
    },
  } as Storage;
}

describe("extracted game actions", () => {
  beforeEach(() => {
    globalThis.localStorage = makeStorage();
    setActivePinia(createPinia());
    dict.lockRaw();
    dict.loadCleanFromText("an\ncat\nword\n");
  });

  it("submits a valid board word and updates progress", () => {
    const game = useGame();
    game.tiles = ["A", "N"];
    game.selected = [0, 1];

    expect(game.submit()).toBe(true);
    expect(game.totalWords).toBe(1);
    expect(game.codex.has("an")).toBe(true);
    expect(game.points.gt(0)).toBe(true);
  });

  it("selects the next available matching tile and backspaces in selection order", () => {
    const game = useGame();
    game.tiles = ["A", "A", "T"];

    expect(game.selectLetter("a")).toBe(true);
    expect(game.selectLetter("A")).toBe(true);
    expect(game.selectLetter("a")).toBe(false);
    expect(game.selectLetter("z")).toBe(false);
    expect(game.selected).toEqual([0, 1]);

    expect(game.deselectLast()).toBe(true);
    expect(game.selected).toEqual([0]);
    expect(game.deselectLast()).toBe(true);
    expect(game.deselectLast()).toBe(false);
    expect(game.selected).toEqual([]);
  });

  it("creates a starter grid before waiting for dictionary loading", async () => {
    class WorkerStub {
      onmessage: ((event: MessageEvent<{ words: string[] }>) => void) | null = null;
      onerror: ((event: ErrorEvent) => void) | null = null;
      terminate() {}
      postMessage() {
        this.onmessage?.({ data: { words: ["an", "cat", "word"] } } as MessageEvent<{
          words: string[];
        }>);
      }
    }

    vi.stubGlobal("Worker", WorkerStub);
    vi.stubGlobal("requestAnimationFrame", () => 1);
    const game = useGame();
    const initializing = game.init();

    expect(game.rows).toBe(2);
    expect(game.cols).toBe(2);
    expect(game.tiles).toHaveLength(4);

    await initializing;
    expect(game.tiles).toHaveLength(4);
    expect(localStorage.getItem("lexinc-save")).not.toBeNull();
    vi.unstubAllGlobals();
  });

  it("completes a challenge reward and starts daily mode", () => {
    const game = useGame();
    game.startChallenge("no-e");
    const rewardsBefore = game.shards;

    game.completeChallenge();
    expect(game.shards).toBe(rewardsBefore + 45);
    expect(game.challengeMode).toBe(null);
    expect(game.challengeCompleted).toBe(true);

    game.startDaily();
    expect(game.dailyMode).toBe(true);
    expect(game.challengeMode).toBe(null);
    expect(game.dailyClaimed).toBe(false);
  });

  it("uses Shard nodes to open the Pages-based Layer 1 loop", () => {
    const game = useGame();
    game.shards = 20;
    game.points = new Break(5500);

    expect(game.l1Unlocked).toBe(false);
    expect(game.canPrestige()).toBe(false);
    expect(game.buyShardNode("primer")).toBe(true);
    expect(game.buyShardNode("pagePress")).toBe(true);
    expect(game.buyShardNode("word0")).toBe(true);
    expect(game.buyShardNode("idle0")).toBe(true);
    expect(game.l1Unlocked).toBe(true);
    expect(game.shardWordMultiplier()).toBeGreaterThan(1.1);
    expect(game.shardIdleMultiplier()).toBeGreaterThan(1.1);

    // Submit words to build a book
    game.points = new Break(0);
    game.tiles = ["A", "N"];
    game.selected = [0, 1];
    game.submit();
    game.tiles = ["C", "A", "T"];
    game.selected = [0, 1, 2];
    game.submit();

    game.points = new Break(5500);
    expect(game.canPrestige()).toBe(true);

    game.prestige();
    expect(game.points.eq(new Break(0))).toBe(true);
    expect(game.publishCount).toBe(1);

    // Submit words for second book
    game.points = new Break(0);
    game.tiles = ["D", "O", "G"];
    game.selected = [0, 1, 2];
    game.submit();

    game.points = new Break(7700);
    game.prestige();
    expect(game.publishCount).toBe(2);
    expect(game.shardNodes.has("pagePress")).toBe(true);
  });

  it("buys a pages upgrade and round-trips an exported save", () => {
    const game = useGame();
    game.pages = new Break(10);

    expect(game.buyPagesUpgrade("unabridged")).toBe(true);
    expect(game.rawUnlocked).toBe(true);
    expect(game.pagesUpgrades.unabridged).toBe(1);

    game.points = new Break(123);
    const exported = game.exportSave();
    game.points = new Break(0);
    expect(game.importSave(exported)).toBe(true);
    expect(game.points.eq(123)).toBe(true);
    expect(game.rawUnlocked).toBe(true);
  });
});
