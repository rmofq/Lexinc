import { describe, it, expect, beforeEach } from "vitest";
import { normalizeEntry } from "./normalize";
import { scoreWord, TILE_VALUE } from "./scoring";
import { randomLetterImport, generateBoard } from "./boardGeneration";
import * as dict from "./dictionary";

describe("normalization vectors", () => {
  const vectors: [string, string | null][] = [
    ["couldn't", "couldnt"], ["o'clock", "oclock"], ["it's", null], ["a's", null],
    ["aaberg's", null], ["dogs'", "dogs"], ["London", "london"], ["NASA", "nasa"],
    ["mother-in-law", "motherinlaw"], ["by-law", "bylaw"], ["x-ray", "xray"],
    ["café", "cafe"], ["naïve", "naive"], ["O'Brien", "obrien"], ["a.m.", "am"],
    ["U.S.A.", "usa"], ["a", null], ["straße", null], ["3d", null],
    ["rock 'n' roll", null], ["pneumonoultramicroscopicsilicovolcanoconiosis", "pneumonoultramicroscopicsilicovolcanoconiosis"],
  ];
  for (const [input, expected] of vectors) {
    it(`${input} -> ${expected}`, () => {
      expect(normalizeEntry(input)).toBe(expected);
    });
  }
});

describe("scoring", () => {
  beforeEach(() => {
    dict.loadCleanFromText("an\ncat\nword\n");
    dict.loadExtraFromText("aaberg\n");
    dict.lockRaw();
  });

  it("TILE_VALUE A=1, Q=10", () => {
    expect(TILE_VALUE["A"]).toBe(1);
    expect(TILE_VALUE["Q"]).toBe(10);
  });

  it("scoreWord basic", () => {
    const s = scoreWord("ab", false, 0, 0);
    expect(s).toBeGreaterThan(0);
  });

  it("raw-only bonus applies when unlocked", () => {
    dict.unlockRaw();
    const base = scoreWord("aaberg", false, 0, 0);
    const boosted = scoreWord("aaberg", true, 0, 0);
    expect(boosted).toBeCloseTo(base * 1.5, 5);
  });

  it("no raw-only bonus when not raw word", () => {
    dict.unlockRaw();
    const base = scoreWord("cat", false, 0, 0);
    const boosted = scoreWord("cat", true, 0, 0);
    expect(boosted).toBeCloseTo(base, 5);
  });
});

describe("board generation", () => {
  it("randomLetterImport returns a letter", () => {
    const l = randomLetterImport();
    expect(l).toMatch(/^[A-Z?]$/);
  });

  it("generateBoard returns rows*cols letters", () => {
    const board = generateBoard(2, 3);
    expect(board).toHaveLength(6);
    expect(board.every((l) => /^[A-Z?]$/.test(l))).toBe(true);
  });
});

