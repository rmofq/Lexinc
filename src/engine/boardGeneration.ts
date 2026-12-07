import * as dict from "./dictionary";
import { mulberry32 } from "./rng";
import { BALANCE } from "./balance";

export function randomLetterImport(): string {
  const bag =
    "AAAAAAAAABBCCDDDDEEEEEEEEEEEEFFGGGHHIIIIIIIIIJKLLLLMMNNNNNNOOOOOOOOPPQRRRRRSSSSTTTTTTUUUUVVWWXYYZ";
  return bag[Math.floor(Math.random() * bag.length)];
}

export function wildcardRoll(letter: string, wildcardLevel: number): string {
  const chance = Math.min(BALANCE.wildcard.perLevel * wildcardLevel, BALANCE.wildcard.max);
  return chance > 0 && Math.random() < chance ? "?" : letter;
}

export function hasAnyWord(letters: string[]): boolean {
  const n = letters.length;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (i === j) continue;
      const pair = letters[i] + letters[j];
      if (pair.includes("?") ? dict.isWordWithWildcards(pair) : dict.isWord(pair)) return true;
    }
  }
  return false;
}

export function generateBoard(rows: number, cols: number, seed?: number): string[] {
  const rng = seed === undefined ? Math.random.bind(Math) : mulberry32(seed);
  const randomLetter = () => {
    const bag =
      "AAAAAAAAABBCCDDDDEEEEEEEEEEEEFFGGGHHIIIIIIIIIJKLLLLMMNNNNNNOOOOOOOOPPQRRRRRSSSSTTTTTTUUUUVVWWXYYZ";
    return bag[Math.floor(rng() * bag.length)];
  };
  const out: string[] = [];
  let attempts = 0;
  while (attempts < 100) {
    attempts++;
    out.length = 0;
    for (let i = 0; i < rows * cols; i++) out.push(randomLetter());
    if (hasAnyWord(out)) return out;
  }
  const word = dict.sampleWord(2, Math.min(4, rows * cols)) ?? "an";
  out.length = 0;
  for (let i = 0; i < rows * cols; i++) {
    if (i < word.length) out.push(word[i].toUpperCase());
    else out.push(randomLetter());
  }
  return out;
}
