import { describe, it, expect, beforeEach } from "vitest";
import { TILE_VALUE, scoreWord } from "./scoring";
import { randomLetterImport, generateBoard } from "./boardGeneration";
import * as dict from "./dictionary";

describe("board more", () => {
  beforeEach(() => {
    dict.loadCleanFromText("an\ncat\nword\n");
    dict.loadExtraFromText("ab\n");
    dict.lockRaw();
  });

  it("tileValue A=1, Q=10, Z=10", () => {
    expect(TILE_VALUE["A"]).toBe(1);
    expect(TILE_VALUE["Q"]).toBe(10);
    expect(TILE_VALUE["Z"]).toBe(10);
  });

  it("scoreWord basic positive", () => {
    expect(scoreWord("ab", false, 0, 0)).toBeGreaterThan(0);
  });

  it("raw bonus multiplier 1.5 when rawUnlocked and raw-only", () => {
    dict.unlockRaw();
    const base = scoreWord("ab", false, 0, 0);
    const boosted = scoreWord("ab", true, 0, 0);
    expect(boosted).toBeCloseTo(base * 1.5, 5);
  });

  it("randomLetterImport returns A-Z", () => {
    expect(randomLetterImport()).toMatch(/^[A-Z]$/);
  });

  it("generateBoard returns rows*cols letters", () => {
    const board = generateBoard(2, 3);
    expect(board).toHaveLength(6);
    expect(board.every((l) => /^[A-Z]$/.test(l))).toBe(true);
  });
});

