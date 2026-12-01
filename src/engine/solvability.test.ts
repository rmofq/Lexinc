import { describe, it, expect, beforeAll } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as dict from "./dictionary";
import { generateBoard } from "./state";

function makeRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

describe("solvability seeded", () => {
  beforeAll(() => {
    const text = readFileSync(resolve(process.cwd(), "public/data/clean.txt"), "utf8");
    dict.loadCleanFromText(text);
  });
  it("2x2: 10000 boards, 0 failures", () => {
    const origRandom = Math.random;
    let failures = 0;
    const t0 = performance.now();
    for (let seed = 0; seed < 10000; seed++) {
      Math.random = makeRng(seed);
      const b = generateBoard(2, 2);
      let ok = false;
      for (let a = 0; a < 4; a++)
        for (let c = 0; c < 4; c++)
          if (a !== c && dict.isWord(b[a] + b[c])) ok = true;
      if (!ok) failures++;
    }
    Math.random = origRandom;
    const dt = performance.now() - t0;
    console.log(`2x2: 10000 boards, failures=${failures}, time=${dt.toFixed(1)}ms`);
    expect(failures).toBe(0);
  }, 60000);
  it("12x12: 1000 boards, 0 failures", () => {
    const origRandom = Math.random;
    let failures = 0;
    const t0 = performance.now();
    for (let seed = 0; seed < 1000; seed++) {
      Math.random = makeRng(seed);
      const b = generateBoard(12, 12);
      let ok = false;
      outer: for (let a = 0; a < b.length; a++) {
        for (let c = 0; c < b.length; c++) {
          if (a !== c && dict.isWord(b[a] + b[c])) { ok = true; break outer; }
        }
      }
      if (!ok) failures++;
    }
    Math.random = origRandom;
    const dt = performance.now() - t0;
    console.log(`12x12: 1000 boards, failures=${failures}, time=${dt.toFixed(1)}ms`);
    expect(failures).toBe(0);
  }, 300000);
});
