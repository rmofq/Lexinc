import * as dict from "./dictionary";

export const TILE_VALUE: Record<string, number> = {
  A: 1,
  B: 3,
  C: 3,
  D: 2,
  E: 1,
  F: 4,
  G: 2,
  H: 4,
  I: 1,
  J: 8,
  K: 5,
  L: 1,
  M: 3,
  N: 1,
  O: 1,
  P: 3,
  Q: 10,
  R: 1,
  S: 1,
  T: 1,
  U: 1,
  V: 4,
  W: 4,
  X: 8,
  Y: 4,
  Z: 10,
};

export function scoreWord(
  word: string,
  rawUnlocked: boolean,
  tileValueLevel: number,
  lengthLevel: number,
): number {
  return scoreWordBreakdown(word, rawUnlocked, tileValueLevel, lengthLevel).total;
}

export interface WordScoreBreakdown {
  word: string;
  letterSum: number;
  tileValueBonus: number;
  baseSum: number;
  lengthMult: number;
  categoryMult: number;
  baseScore: number;
  pagesMult: number;
  shardWordMult: number;
  comboMult: number;
  total: number;
}

export function scoreWordBreakdown(
  word: string,
  rawUnlocked: boolean,
  tileValueLevel: number,
  lengthLevel: number,
  pagesMult = 1,
  shardWordMult = 1,
  comboMult = 1,
): WordScoreBreakdown {
  const letters = word.toUpperCase().split("");
  const letterSum = letters.reduce((a, l) => a + (TILE_VALUE[l] ?? 1), 0);
  const tileValueBonus = tileValueLevel * letters.length;
  const baseSum = letterSum + tileValueBonus;
  const lengthMult = Math.pow(word.length, 1.3 + lengthLevel * 0.1);
  const categoryMult = rawUnlocked && dict.isRawOnly(word) ? 1.5 : 1;
  const baseScore = baseSum * lengthMult * categoryMult;
  const total = baseScore * pagesMult * shardWordMult * comboMult;
  return {
    word,
    letterSum,
    tileValueBonus,
    baseSum,
    lengthMult,
    categoryMult,
    baseScore,
    pagesMult,
    shardWordMult,
    comboMult,
    total,
  };
}

export function copyLetters(rows: number, cols: number, tiles: string[]): string {
  const letters = tiles
    .map((t) => (t === "." ? null : t === "?" ? "?" : String(t).toLowerCase()))
    .filter((t): t is string => t !== null)
    .join("");
  return `${rows}x${cols}:${letters}`;
}
