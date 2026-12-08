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

/**
 * Common English function words weighted higher for book sellability.
 * These are common connecting words users naturally use; they make a
 * book feel more "coherent" and thus more sellable under the
 * Infinite Monkey Theorem publish model.
 */
export const COMMON_WORDS: Set<string> = new Set([
  "the","be","to","of","and","a","in","that","have","I","it","for","not","on","with","he","as","you","do","at","this","but","his","by","from","or","one","had","words","what","all","were","we","when","your","can","said","there","use","an","each","which","she","do","how","their","if","will","up","other","about","out","many","then","them","these","so","some","her","would","make","like","him","into","time","has","look","two","more","write","go","see","number","no","way","could","people","my","than","first","water","been","called","who","am","its","now","find","long","down","day","did","get","come","made","may","part"
]);

/**
 * Commonness weight for a word. Common short function words get higher
 * weight because they make a book read more naturally / coherently,
 * increasing sellability under the Infinite Monkey Theorem model.
 * Rare or obscure words get lower weight.
 */
export function commonnessWeight(word: string): number {
  const w = word.toLowerCase();
  if (COMMON_WORDS.has(w)) return 2.0;
  // Very short words (2-3 letters) that aren't in the common list still
  // get a slight boost because they function as connectors.
  if (w.length <= 3) return 1.25;
  return 1.0;
}

/**
 * Calculate the sellability of a compiled book and the Pages it yields.
 *
 * sellability = (sum(commonness_weight[w] * freq[w]) / total_words)
 *               × arrangement_intelligence × book_pages × marketing_factor × design_factor
 *
 * pages_gained = sellability × page_gain_level
 *
 * @param words - all words submitted during the current L0 session
 * @param frequency - map of word -> submission count
 * @param bookPages - book pages upgrade level (1 = 1 page, higher = more pages per book)
 * @param arrangementIntelligence - arrangement intelligence upgrade level
 * @param marketingLevel - marketing upgrade level
 * @param designLevel - design upgrade level
 * @param pageGainLevel - page gain upgrade level (multiplier on final Pages)
 */
export function calculateBookSellability(
  words: string[],
  frequency: Map<string, number>,
  bookPages: number,
  arrangementIntelligence: number,
  marketingLevel: number,
  designLevel: number,
  pageGainLevel: number,
): { sellability: number; pagesGained: number } {
  const totalWords = words.length;
  if (totalWords === 0) return { sellability: 0, pagesGained: 0 };

  let weightedSum = 0;
  for (const w of words) {
    const freq = frequency.get(w) ?? 1;
    weightedSum += commonnessWeight(w) * freq;
  }
  const avgWeight = weightedSum / totalWords;

  const arrangementFactor = 1 + arrangementIntelligence * 0.2;
  const marketingFactor = 1 + marketingLevel * 0.10;
  const designFactor = 1 + designLevel * 0.15;

  const sellability = avgWeight * arrangementFactor * bookPages * marketingFactor * designFactor;
  const pagesGained = Math.floor(sellability * pageGainLevel);

  return { sellability, pagesGained };
}
