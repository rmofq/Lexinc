import { describe, it, expect } from "vitest";
import { tileValue, scoreWord, randomLetter, generateBoard } from "./board";

describe("board more", () => {
  it("tileValue A=1, Q=10, Z=10", () => {
    expect(tileValue("A")).toBe(1);
    expect(tileValue("Q")).toBe(10);
    expect(tileValue("Z")).toBe(10);
  });
  it("scoreWord basic positive", () => {
    expect(scoreWord("ab", false)).toBeGreaterThan(0);
  });
  it("raw bonus multiplier 1.5 when rawUnlocked", () => {
    const base = scoreWord("ab", false);
    const boosted = scoreWord("ab", true);
    expect(boosted).toBeCloseTo(base * 1.5, 5);
  });
  it("randomLetter returns A-Z", () => {
    expect(randomLetter()).toMatch(/^[A-Z]$/);
  });
  it("generateBoard returns rows*cols letters", () => {
    const board = generateBoard(2, 3, new Set(["an"]));
    expect(board).toHaveLength(6);
    expect(board.every((l) => /^[A-Z]$/.test(l))).toBe(true);
  });
});
