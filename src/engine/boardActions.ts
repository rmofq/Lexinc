import Break from "break_infinity.js";
import * as dict from "./dictionary";
import { generateBoard, hasAnyWord, randomLetterImport, wildcardRoll } from "./boardGeneration";
import * as scoring from "./scoring";
import { BALANCE } from "./balance";
import type { SoundType } from "./sound";
import { checkChallengeRestriction } from "./challenges";

export const GRID_STEPS: [number, number][] = (() => {
  const steps: [number, number][] = [[2, 2]];
  const cap = 12;
  while (steps[steps.length - 1][0] < cap || steps[steps.length - 1][1] < cap) {
    const [rows, cols] = steps[steps.length - 1];
    const currentTiles = rows * cols;
    let best: [number, number] | null = null;
    let bestTiles = Infinity;
    for (let nextRows = rows; nextRows <= cap; nextRows++) {
      for (let nextCols = Math.max(nextRows, 1); nextCols <= cap; nextCols++) {
        const count = nextRows * nextCols;
        if (count > currentTiles && count < bestTiles) {
          bestTiles = count;
          best = [nextRows, nextCols];
        }
      }
    }
    if (!best) break;
    steps.push(best);
  }
  return steps;
})();

interface BoardActionsContext {
  rows: { value: number };
  cols: { value: number };
  tiles: { value: string[] };
  selected: { value: number[] };
  dailyMode: { value: boolean };
  dailySeed: { value: number };
  challengeMode: { value: string | null };
  rawUnlocked: { value: boolean };
  points: { value: Break };
  totalWords: { value: number };
  longestWord: { value: string };
  codex: { value: Set<string> };
  shards: { value: number };
  pages: { value: Break };
  dailyClaimed: { value: boolean };
  dailyCount: { value: number };
  shuffleReadyAt: { value: number };
  nowMs: { value: number };
  canShuffle: { value: boolean };
  level: (id: string) => number;
  pagesMultiplier: () => number;
  shardWordMultiplier: () => number;
  recordCombo: (word: string, isUnique: boolean) => number;
  recordWord: (word: string, pointsGained: number, breakdown: scoring.WordScoreBreakdown) => void;
  recordWordFrequency: (word: string) => void;
  resetCombo: () => void;
  save: () => void;
  checkAchievements: () => void;
  playSound: (type: SoundType) => void;
}

export function createBoardActions(ctx: BoardActionsContext) {
  function wildcardLevelNow(): number {
    return ctx.challengeMode.value || ctx.dailyMode.value ? 0 : ctx.level("wildcard");
  }

  function regenerate() {
    if (ctx.dailyMode.value) {
      ctx.tiles.value = generateBoard(ctx.rows.value, ctx.cols.value, ctx.dailySeed.value);
      ctx.selected.value = [];
      return;
    }
    if (ctx.challengeMode.value) {
      const mode = ctx.challengeMode.value;
      let board = generateBoard(ctx.rows.value, ctx.cols.value);
      let attempts = 0;
      const normalizedMode = mode.toLowerCase().replace(/[^a-z0-9]/g, "");
      const noE = /no\s*-?\s*e/i.test(mode) || normalizedMode.includes("noe");
      if (noE) {
        while (board.includes("E") && attempts < 50) {
          board = generateBoard(ctx.rows.value, ctx.cols.value);
          attempts++;
        }
      }
      if (noE) board = board.map((tile) => (tile === "E" ? "A" : tile));
      ctx.tiles.value = board;
      ctx.selected.value = [];
      return;
    }
    ctx.tiles.value = generateBoard(ctx.rows.value, ctx.cols.value).map((tile) =>
      wildcardRoll(tile, wildcardLevelNow()),
    );
    ctx.selected.value = [];
  }

  function select(index: number) {
    const selectedIndex = ctx.selected.value.indexOf(index);
    if (selectedIndex >= 0) ctx.selected.value.splice(selectedIndex, 1);
    else ctx.selected.value.push(index);
    ctx.playSound("ping");
  }

  function selectLetter(letter: string): boolean {
    const target = letter.toUpperCase();
    const index = ctx.tiles.value.findIndex(
      (tile, i) => tile.toUpperCase() === target && !ctx.selected.value.includes(i),
    );
    if (index < 0) return false;
    select(index);
    return true;
  }

  function deselectLast(): boolean {
    const index = ctx.selected.value[ctx.selected.value.length - 1];
    if (index === undefined) return false;
    select(index);
    return true;
  }

  function clear() {
    ctx.selected.value = [];
  }

  function shuffle(): boolean {
    if (!ctx.canShuffle.value) return false;
    regenerate();
    const cooldown = Math.max(
      BALANCE.shuffle.minCooldown,
      BALANCE.shuffle.baseCooldown - ctx.level("reroll") * BALANCE.shuffle.perLevel,
    );
    ctx.shuffleReadyAt.value = ctx.nowMs.value + cooldown * 1000;
    ctx.save();
    ctx.playSound("shuffle");
    return true;
  }

  function submit(): boolean {
    const word = ctx.selected.value.map((index) => ctx.tiles.value[index]).join("");
    if (word.length < 2 || !dict.isWordWithWildcards(word)) {
      ctx.playSound("invalid");
      return false;
    }
    if (ctx.challengeMode.value && !checkChallengeRestriction(ctx.challengeMode.value, word)) {
      ctx.playSound("invalid");
      return false;
    }
    const normalizedWord = word.toLowerCase();
    const comboMultiplier = ctx.recordCombo(word, !ctx.codex.value.has(normalizedWord));
    const breakdown = scoring.scoreWordBreakdown(
      word,
      ctx.rawUnlocked.value,
      ctx.level("tileValue"),
      ctx.level("lengthMult"),
      ctx.pagesMultiplier(),
      ctx.shardWordMultiplier(),
      comboMultiplier,
    );
    const gained = breakdown.total;
    ctx.points.value = ctx.points.value.add(gained);
    ctx.recordWord(word, gained, breakdown);
    ctx.recordWordFrequency(word);
    for (const index of ctx.selected.value) {
      ctx.tiles.value[index] = wildcardRoll(randomLetterImport(), wildcardLevelNow());
    }
    ctx.selected.value = [];
    ctx.totalWords.value++;
    if (word.length > ctx.longestWord.value.length) ctx.longestWord.value = word;
    ctx.codex.value.add(normalizedWord);
    let claimedDaily = false;
    if (ctx.dailyMode.value && !ctx.dailyClaimed.value) {
      ctx.pages.value = ctx.pages.value.add(ctx.pagesMultiplier());
      ctx.dailyClaimed.value = true;
      ctx.dailyCount.value += 1;
      claimedDaily = true;
    }
    if (!hasAnyWord(ctx.tiles.value)) regenerate();
    ctx.checkAchievements();
    if (claimedDaily) ctx.resetCombo();
    ctx.save();
    return true;
  }

  function growGrid() {
    const currentIndex = GRID_STEPS.findIndex(
      ([rows, cols]) => rows === ctx.rows.value && cols === ctx.cols.value,
    );
    const nextIndex = currentIndex >= 0 ? currentIndex + 1 : GRID_STEPS.length - 1;
    if (nextIndex < GRID_STEPS.length) {
      ctx.rows.value = GRID_STEPS[nextIndex][0];
      ctx.cols.value = GRID_STEPS[nextIndex][1];
      regenerate();
    }
  }

  return { regenerate, select, selectLetter, deselectLast, clear, shuffle, submit, growGrid };
}
