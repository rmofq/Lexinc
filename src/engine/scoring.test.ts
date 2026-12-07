import { describe, it, expect } from "vitest";
import { scoreWordBreakdown, scoreWord, type WordScoreBreakdown } from "./scoring";

describe("scoreWordBreakdown", () => {
  const base = (word: string): WordScoreBreakdown =>
    scoreWordBreakdown(word, false, 0, 0);

  it("letter sum and tile value bonus", () => {
    const b = base("abc");
    expect(b.letterSum).toBe(1 + 3 + 3);
    expect(b.tileValueBonus).toBe(0);
    expect(b.baseSum).toBe(7);
  });

  it("adds tile value level per letter", () => {
    const b = scoreWordBreakdown("ab", false, 2, 0);
    expect(b.tileValueBonus).toBe(4);
    expect(b.baseSum).toBe(1 + 3 + 4);
  });

  it("applies length multiplier", () => {
    const b = base("ab");
    const c = base("abc");
    expect(c.lengthMult).toBeGreaterThan(b.lengthMult);
  });

  it("category multiplier is 1 when raw not unlocked", () => {
    const b = base("an");
    expect(b.categoryMult).toBe(1);
  });

  it("combines pages, shard, and combo multipliers", () => {
    const b = scoreWordBreakdown("an", false, 0, 0, 1.4, 2, 1.5);
    expect(b.pagesMult).toBe(1.4);
    expect(b.shardWordMult).toBe(2);
    expect(b.comboMult).toBe(1.5);
    expect(b.total).toBeCloseTo(b.baseScore * 1.4 * 2 * 1.5);
  });

  it("total is base score multiplied", () => {
    const b = scoreWordBreakdown("an", false, 0, 0, 1, 1, 1);
    expect(b.total).toBeCloseTo(b.baseScore);
  });

  it("scoreWord matches breakdown total", () => {
    const b = scoreWordBreakdown("abc", false, 1, 0);
    expect(scoreWord("abc", false, 1, 0)).toBeCloseTo(b.total);
  });
});
