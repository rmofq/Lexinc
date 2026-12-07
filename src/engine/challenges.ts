export function checkChallengeRestriction(restriction: string, word: string): boolean {
  const n = restriction.toLowerCase().replace(/[^a-z0-9]/g, "");
  const wordUp = word.toUpperCase();
  let ok = true;
  const noE = n.includes("noe") || (n.includes("no") && n.includes("e"));
  const max3 = n.includes("max3") || n.includes("3") || n.includes("three");
  if (noE) ok = ok && !wordUp.includes("E");
  if (max3) ok = ok && wordUp.length <= 3;
  return ok;
}

export function isChallengeWordAllowed(word: string, restriction: string): boolean {
  return checkChallengeRestriction(restriction, word);
}

interface ChallengeContext {
  challengeMode: { value: string | null };
  shards: { value: number };
  challengeReward: { value: number };
  challengeCompleted: { value: boolean };
  dailyMode: { value: boolean };
  dailySeed: { value: number };
  dailyClaimed: { value: boolean };
  dailySeedFor: (date?: Date) => number;
  regenerate: () => void;
  resetCombo: () => void;
  save: () => void;
  checkAchievements: () => void;
}

export function createChallengeActions(ctx: ChallengeContext) {
  function startChallenge(mode?: string) {
    ctx.resetCombo();
    ctx.challengeMode.value = mode ?? "no-e";
    ctx.challengeReward.value = 5;
    ctx.challengeCompleted.value = false;
    ctx.dailyMode.value = false;
    ctx.regenerate();
    ctx.save();
  }

  function completeChallenge() {
    if (!ctx.challengeMode.value) return;
    ctx.resetCombo();
    ctx.shards.value += ctx.challengeReward.value;
    ctx.challengeCompleted.value = true;
    ctx.challengeMode.value = null;
    ctx.checkAchievements();
    ctx.save();
  }

  function endChallenge() {
    ctx.resetCombo();
    ctx.challengeMode.value = null;
    ctx.save();
  }

  function startDaily() {
    ctx.resetCombo();
    ctx.dailyMode.value = true;
    ctx.challengeMode.value = null;
    ctx.dailySeed.value = ctx.dailySeedFor(new Date());
    ctx.dailyClaimed.value = false;
    ctx.regenerate();
    ctx.save();
  }

  return { startChallenge, completeChallenge, endChallenge, startDaily };
}
