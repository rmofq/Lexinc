import Break from "break_infinity.js";

export function checkChallengeRestriction(restriction: string, word: string): boolean {
  const n = restriction.toLowerCase().replace(/[^a-z0-9]/g, "");
  const wordUp = word.toUpperCase();
  let ok = true;
  const noE = n.includes("noe") || (n.includes("no") && n.includes("e"));
  const noA = n.includes("noa") || (n.includes("no") && n.includes("a"));
  const noI = n.includes("noi") || (n.includes("no") && n.includes("i"));
  const noO = n.includes("noo") || (n.includes("no") && n.includes("o"));
  const noU = n.includes("nou") || (n.includes("no") && n.includes("u"));
  const max3 = n.includes("max3") || n.includes("3") || n.includes("three");
  const max4 = n.includes("max4") || n.includes("4") || n.includes("four");
  const max5 = n.includes("max5") || n.includes("5") || n.includes("five");
  if (noE) ok = ok && !wordUp.includes("E");
  if (noA) ok = ok && !wordUp.includes("A");
  if (noI) ok = ok && !wordUp.includes("I");
  if (noO) ok = ok && !wordUp.includes("O");
  if (noU) ok = ok && !wordUp.includes("U");
  if (max3) ok = ok && wordUp.length <= 3;
  if (max4) ok = ok && wordUp.length <= 4;
  if (max5) ok = ok && wordUp.length <= 5;
  return ok;
}

export interface ChallengeDefinition {
  id: string;
  name: string;
  description: string;
  restriction: string;
  reward: number;
}

export const _CHALLENGES: ChallengeDefinition[] = [
  { id: "no-e", name: "No E", description: "Words cannot contain the letter E.", restriction: "no-e", reward: 8 },
  { id: "no-a", name: "No A", description: "Words cannot contain the letter A.", restriction: "no-a", reward: 8 },
  { id: "no-i", name: "No I", description: "Words cannot contain the letter I.", restriction: "no-i", reward: 8 },
  { id: "no-o", name: "No O", description: "Words cannot contain the letter O.", restriction: "no-o", reward: 8 },
  { id: "no-u", name: "No U", description: "Words cannot contain the letter U.", restriction: "no-u", reward: 8 },
  { id: "max-3", name: "Short Words", description: "Words must be 3 letters or fewer.", restriction: "max-3", reward: 10 },
  { id: "max-4", name: "Medium Words", description: "Words must be 4 letters or fewer.", restriction: "max-4", reward: 8 },
  { id: "max-5", name: "Long Words", description: "Words must be 5 letters or fewer.", restriction: "max-5", reward: 6 },
];

export { _CHALLENGES as CHALLENGES };

export function isChallengeWordAllowed(word: string, restriction: string): boolean {
  return checkChallengeRestriction(restriction, word);
}

interface ChallengeContext {
  challengeMode: { value: string | null };
  pages: { value: Break };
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
  function startChallenge(modeOrId?: string) {
    const challenge = modeOrId ? _CHALLENGES.find((c) => c.id === modeOrId || c.name === modeOrId) : _CHALLENGES[0];
    const restriction = challenge?.restriction ?? "no-e";
    const reward = challenge?.reward ?? 5;
    ctx.resetCombo();
    ctx.challengeMode.value = restriction;
    ctx.challengeReward.value = reward;
    ctx.challengeCompleted.value = false;
    ctx.dailyMode.value = false;
    ctx.regenerate();
    ctx.save();
  }

  function completeChallenge() {
    if (!ctx.challengeMode.value) return;
    ctx.resetCombo();
    ctx.pages.value = ctx.pages.value.add(ctx.challengeReward.value);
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
