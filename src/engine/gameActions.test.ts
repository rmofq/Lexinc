import { beforeEach, describe, expect, it } from "vitest";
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

  it("completes a challenge reward and starts daily mode", () => {
    const game = useGame();
    game.startChallenge("no-e");
    const rewardsBefore = game.shards;

    game.completeChallenge();
    expect(game.shards).toBe(rewardsBefore + 5);
    expect(game.challengeMode).toBe(null);
    expect(game.challengeCompleted).toBe(true);

    game.startDaily();
    expect(game.dailyMode).toBe(true);
    expect(game.challengeMode).toBe(null);
    expect(game.dailyClaimed).toBe(false);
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
