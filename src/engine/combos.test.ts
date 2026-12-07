import { describe, expect, it } from "vitest";
import { COMBO_MAX_MULTIPLIER, COMBO_WINDOW_MS, createComboActions } from "./combos";

function makeCombo() {
  const context = {
    nowMs: { value: 0 },
    streak: { value: 0 },
    lastWord: { value: "" },
    lastLength: { value: 0 },
    lastSubmittedAt: { value: null as number | null },
    multiplier: { value: 1 },
  };
  return { context, combo: createComboActions(context) };
}

describe("word combos", () => {
  it("combines unique-word, repeated-length, increasing-length, and cadence bonuses", () => {
    const { context, combo } = makeCombo();
    expect(combo.record("cats", true)).toBeCloseTo(1.1);

    context.nowMs.value += 5000;
    expect(combo.record("dogs", true)).toBeCloseTo(1.2);

    context.nowMs.value += 5000;
    expect(combo.record("dogs", false)).toBeCloseTo(1.15);

    context.nowMs.value += 5000;
    expect(combo.record("longer", true)).toBeCloseTo(1.35);
  });

  it("breaks the chain after eight seconds and resets cleanly", () => {
    const { context, combo } = makeCombo();
    combo.record("cat", true);
    context.nowMs.value += COMBO_WINDOW_MS + 1;
    expect(combo.status()).toEqual({ streak: 0, multiplier: 1, bonusPercent: 0, remainingMs: 0 });
    expect(combo.record("dog", true)).toBeCloseTo(1.1);

    combo.reset();
    expect(combo.status()).toEqual({ streak: 0, multiplier: 1, bonusPercent: 0, remainingMs: 0 });
  });

  it("caps the combo multiplier", () => {
    const { context, combo } = makeCombo();
    let maxMultiplier = 1;
    for (let index = 0; index < 30; index++) {
      context.nowMs.value += 1000;
      maxMultiplier = Math.max(maxMultiplier, combo.record(`word${index}`, true));
    }
    expect(maxMultiplier).toBe(COMBO_MAX_MULTIPLIER);
  });
});
