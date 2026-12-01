// Letter generation and scoring for the Active Board.
// Scrabble distribution (out of 98 tiles).
const TILE_BAG =
  "AAAAAAAAABBCCDDDDEEEEEEEEEEEEFFGGGHHIIIIIIIIIJKLLLLMMNNNNNNOOOOOOOOPPQRRRRRSSSSTTTTTTUUUUVVWWXYYZ";

export function randomLetter(): string {
  return TILE_BAG[Math.floor(Math.random() * TILE_BAG.length)];
}

// Tile values (letter rarity), Scrabble-like.
const TILE_VALUE: Record<string, number> = {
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

export function scoreWord(word: string, rawUnlocked: boolean, tileValueLevel = 0, lengthLevel = 0, rawBonus = 1.5): number {
  const letters = word.toUpperCase().split("");
  const TILE_VALUE: Record<string, number> = { A:1,B:3,C:3,D:2,E:1,F:4,G:2,H:4,I:1,J:8,K:5,L:1,M:3,N:1,O:1,P:3,Q:10,R:1,S:1,T:1,U:1,V:4,W:4,X:8,Y:4,Z:10 };
  const sum = letters.reduce((a, l) => a + (TILE_VALUE[l] ?? 1), 0) + tileValueLevel * letters.length;
  const lengthMult = Math.pow(word.length, 1.3 + lengthLevel * 0.1);
  const categoryMult = rawUnlocked ? rawBonus : 1;
  return sum * lengthMult * categoryMult;
}

export function scoreWord(word: string, rawUnlocked: boolean, rawBonus: number = 1.5): number {
  const letters = word.toUpperCase().split("");
  const sum = letters.reduce((a, l) => a + tileValue(l), 0);
  const lengthMult = Math.pow(word.length, 1.3);
  const categoryMult = rawUnlocked && isRawOnly(word) ? rawBonus : 1;
  return sum * lengthMult * categoryMult;
}

// raw-only check is injected; default false.
let rawOnlySet: Set<string> | null = null;
export function setRawOnlySet(s: Set<string> | null) {
  rawOnlySet = s;
}
export function isRawOnly(word: string): boolean {
  return rawOnlySet !== null && rawOnlySet.has(word.toLowerCase());
}

export function hasValidWord(letters: string[]): boolean {
  // brute-force check for any 2+ letter word present as subsequence?
  // Simpler: check all 2-letter and 3-letter combos exist in a tiny built-in set.
  // Real validation uses the dictionary; here just ensure not all consonants.
  return letters.some((l) => "AEIOU".includes(l));
}

export function generateBoard(rows: number, cols: number, dict: Set<string>): string[] {
  const out: string[] = [];
  let attempts = 0;
  while (attempts < 100) {
    attempts++;
    out.length = 0;
    for (let i = 0; i < rows * cols; i++) out.push(randomLetter());
    if (hasAnyWord(out, dict)) return out;
  }
  return out;
}

function hasAnyWord(letters: string[], dict: Set<string>): boolean {
  // check all 2..4 letter contiguous? Game allows any order selection, so check if any subset forms a word.
  // For performance, just check all 2-letter and 3-letter combinations of distinct indices.
  const n = letters.length;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (i === j) continue;
      const w2 = (letters[i] + letters[j]).toLowerCase();
      if (dict.has(w2)) return true;
      for (let k = 0; k < n; k++) {
        if (k === i || k === j) continue;
        const w3 = (letters[i] + letters[j] + letters[k]).toLowerCase();
        if (dict.has(w3)) return true;
      }
    }
  }
  return false;
}
