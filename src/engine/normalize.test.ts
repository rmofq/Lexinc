import { describe, it, expect } from "vitest";
import { normalizeEntry } from "./normalize";

const vectors: [string, string | null][] = [
  ["couldn't", "couldnt"],
  ["o'clock", "oclock"],
  ["it's", null],
  ["a's", null],
  ["aaberg's", null],
  ["dogs'", "dogs"],
  ["London", "london"],
  ["NASA", "nasa"],
  ["mother-in-law", "motherinlaw"],
  ["by-law", "bylaw"],
  ["x-ray", "xray"],
  ["café", "cafe"],
  ["naïve", "naive"],
  ["O'Brien", "obrien"],
  ["a.m.", "am"],
  ["U.S.A.", "usa"],
  ["a", null],
  ["straße", null],
  ["3d", null],
  ["rock 'n' roll", null],
  ["pneumonoultramicroscopicsilicovolcanoconiosis", "pneumonoultramicroscopicsilicovolcanoconiosis"],
];

describe("normalization vectors", () => {
  for (const [input, expected] of vectors) {
    it(`${input} -> ${expected}`, () => {
      expect(normalizeEntry(input)).toBe(expected);
    });
  }
});
