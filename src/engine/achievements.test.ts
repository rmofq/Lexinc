import { describe, expect, it, vi } from "vitest";
import Break from "break_infinity.js";
import { ACHIEVEMENTS, checkAchievements, type AchievementsContext } from "./achievements";

function makeContext(): AchievementsContext {
  return {
    points: { value: new Break(0) },
    pages: { value: new Break(0) },
    longestWord: { value: "" },
    layer: { value: 0 },
    rawUnlocked: { value: false },
    totalWords: { value: 0 },
    shards: { value: 0 },
    dailyClaimed: { value: false },
    challengeCompleted: { value: false },
    challengeCount: { value: 0 },
    publishCount: { value: 0 },
    dailyCount: { value: 0 },
    achievements: { value: new Set<string>() },
    syncPagesUpgrades: vi.fn(),
    save: vi.fn(),
    activeTime: { value: 0 },
    idleTime: { value: 0 },
    maxPoints: { value: new Break(0) },
    maxShards: { value: 0 },
    gridSize: { value: 4 },
    idleGrids: { value: 1 },
    idleGridLevels: { value: [0] },
    wordFrequency: { value: new Map() },
    booksPublished: { value: 0 },
  };
}

describe("tiered achievements", () => {
  it("groups word-length tiers from five letters upward", () => {
    const tiers = ACHIEVEMENTS.filter((achievement) => achievement.group === "Word Length");
    expect(tiers.map((achievement) => achievement.id)).toEqual([
      "length-5",
      "length-6",
      "length-7",
      "length-8",
      "length-9",
      "length-10",
      "length-11",
      "length-12",
      "length-13",
      "length-14",
      "length-15",
      "length-16",
      "length-17",
      "length-18",
      "length-19",
      "length-20",
      "length-22",
      "length-25",
      "length-30",
      "length-40",
      "length-45",
    ]);
    expect(tiers.every((achievement) => achievement.reward.amount > 0)).toBe(true);
  });

  it("awards each newly crossed word tier once", () => {
    const ctx = makeContext();
    ctx.longestWord.value = "abcde";

    checkAchievements(ctx);
    expect(ctx.points.value.eq(25)).toBe(true);
    expect(ctx.achievements.value.has("length-5")).toBe(true);

    checkAchievements(ctx);
    expect(ctx.points.value.eq(25)).toBe(true);

    ctx.longestWord.value = "abcdef";
    checkAchievements(ctx);
    expect(ctx.points.value.eq(65)).toBe(true);
    expect(ctx.achievements.value.has("length-6")).toBe(true);
  });

  it("awards rewards in other resources and chains dependent milestones", () => {
    const ctx = makeContext();
    ctx.challengeCompleted.value = true;
    ctx.challengeCount.value = 10;

    checkAchievements(ctx);

    expect(ctx.shards.value).toBe(40);
    expect(ctx.points.value.eq(50)).toBe(true);
    expect(ctx.achievements.value.has("challenge-complete")).toBe(true);
    expect(ctx.achievements.value.has("first-shard")).toBe(true);
    expect(ctx.save).toHaveBeenCalledTimes(1);
  });

  it("grants Pages for the raw dictionary milestone", () => {
    const ctx = makeContext();
    ctx.rawUnlocked.value = true;

    checkAchievements(ctx);

    expect(ctx.pages.value.eq(2)).toBe(true);
    expect(ctx.shards.value).toBe(0);
    expect(ctx.achievements.value.has("raw-unlocked")).toBe(true);
  });

  it("pays the new reward once for a legacy achievement", () => {
    const ctx = makeContext();
    ctx.longestWord.value = "abcdefghij";
    ctx.achievements.value.add("word-10");

    checkAchievements(ctx);

    expect(ctx.achievements.value.has("length-10")).toBe(true);
    expect(ctx.points.value.eq(605)).toBe(true);
  });

  it("pays an existing achievement once when migrating a save", () => {
    const ctx = makeContext();
    ctx.totalWords.value = 1;
    ctx.achievements.value.add("first-word");

    checkAchievements(ctx);
    checkAchievements(ctx);

    expect(ctx.points.value.eq(10)).toBe(true);
    expect(ctx.achievements.value.has("achievement-reward:first-word")).toBe(true);
  });
});