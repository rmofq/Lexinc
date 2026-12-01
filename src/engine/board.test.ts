import { describe, it, expect } from "vitest";
import { normalizeEntry } from "./normalize";
import { scoreWord, randomLetter, tileValue } from "./board";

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
  it("tileValue A=1, Q=10", () => {
    expect(tileValue("A")).toBe(1);
    expect(tileValue("Q")).toBe(10);
  });
  it("scoreWord basic", () => {
    const s = scoreWord("ab", false, 0, 0);
    expect(s).toBeGreaterThan(0);
  });
  it("raw-only bonus applies when unlocked", () => {
    const base = scoreWord("aaberg", false, 0, 0);
    const boosted = scoreWord("aaberg", true, 0, 0);
    // aaberg is raw-only; with rawUnlocked true categoryMult 1.5
    expect(boosted).toBeCloseTo(base * 1.5, 5);
  });
});

describe("board generation", () => {
  it("randomLetter returns a letter", () => {
    const l = randomLetter();
    expect(l).toMatch(/^[A-Z]$/);
  });
});
