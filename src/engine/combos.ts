export const COMBO_WINDOW_MS = 8_000;
export const COMBO_MAX_MULTIPLIER = 1.7;

export interface ComboStatus {
  streak: number;
  multiplier: number;
  bonusPercent: number;
  remainingMs: number;
}

interface ComboContext {
  nowMs: { value: number };
  streak: { value: number };
  lastWord: { value: string };
  lastLength: { value: number };
  lastSubmittedAt: { value: number | null };
  multiplier: { value: number };
}

export function createComboActions(ctx: ComboContext) {
  function isActive(): boolean {
    const lastAt = ctx.lastSubmittedAt.value;
    return lastAt !== null && ctx.nowMs.value >= lastAt && ctx.nowMs.value - lastAt <= COMBO_WINDOW_MS;
  }

  function record(word: string, isUnique: boolean): number {
    const normalizedWord = word.toLowerCase();
    const active = isActive();
    const previousWord = ctx.lastWord.value;
    const previousLength = ctx.lastLength.value;
    const streak = active ? ctx.streak.value + 1 : 1;

    let multiplier = 1 + Math.min(0.5, (streak - 1) * 0.05);
    if (isUnique) multiplier += 0.1;
    if (active) {
      if (normalizedWord === previousWord) multiplier += 0.05;
      else if (word.length === previousLength) multiplier += 0.05;
      else if (word.length > previousLength) multiplier += 0.1;
    }

    multiplier = Math.min(COMBO_MAX_MULTIPLIER, multiplier);
    ctx.streak.value = streak;
    ctx.lastWord.value = normalizedWord;
    ctx.lastLength.value = word.length;
    ctx.lastSubmittedAt.value = ctx.nowMs.value;
    ctx.multiplier.value = multiplier;
    return multiplier;
  }

  function reset() {
    ctx.streak.value = 0;
    ctx.lastWord.value = "";
    ctx.lastLength.value = 0;
    ctx.lastSubmittedAt.value = null;
    ctx.multiplier.value = 1;
  }

  function status(): ComboStatus {
    const lastAt = ctx.lastSubmittedAt.value;
    const remainingMs = lastAt === null ? 0 : Math.max(0, COMBO_WINDOW_MS - (ctx.nowMs.value - lastAt));
    if (remainingMs === 0) {
      return { streak: 0, multiplier: 1, bonusPercent: 0, remainingMs: 0 };
    }
    return {
      streak: ctx.streak.value,
      multiplier: ctx.multiplier.value,
      bonusPercent: Math.round((ctx.multiplier.value - 1) * 100),
      remainingMs,
    };
  }

  return { record, reset, status };
}
