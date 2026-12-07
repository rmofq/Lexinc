import { describe, expect, it } from "vitest";
import { checkChallengeRestriction, isChallengeWordAllowed } from "./challenges";
import { idleIncome } from "./idle";
import { canPrestige, pagesForPoints, publishThreshold } from "./prestige";

describe("challenge restrictions", () => {
  it("applies no-E and maximum-length restrictions", () => {
    expect(checkChallengeRestriction("no-e", "worde")).toBe(false);
    expect(checkChallengeRestriction("no-e", "cat")).toBe(true);
    expect(checkChallengeRestriction("max-3", "four")).toBe(false);
    expect(checkChallengeRestriction("max-3", "cat")).toBe(true);
    expect(checkChallengeRestriction("unrestricted", "longword")).toBe(true);
  });
});

describe("challenge word allowance", () => {
  it("delegates to challenge restriction check", () => {
    expect(isChallengeWordAllowed("cat", "no-e")).toBe(true);
    expect(isChallengeWordAllowed("worde", "no-e")).toBe(false);
  });
});

describe("idle income calculation", () => {
  it("combines grid levels, speed, automation, and page multiplier", () => {
    const income = idleIncome(2, 2, [0, 1], 2, 1, 1.5, 0.5);
    expect(income).toBeCloseTo(7.425);
    expect(idleIncome(2, 2, [0, 1], 2, 1, 1.5, 0.5, 1.25)).toBeCloseTo(9.28125);
  });
});

describe("prestige calculations", () => {
  it("scales thresholds by publish count and maps points to pages", () => {
    expect(publishThreshold(2000, 1.4, 2)).toBeCloseTo(3920);
    expect(pagesForPoints(3200, 800)).toBe(2);
    expect(canPrestige({ gte: (value) => 4000 >= value }, 3920)).toBe(true);
    expect(canPrestige({ gte: (value) => 3000 >= value }, 3920)).toBe(false);
  });
});
