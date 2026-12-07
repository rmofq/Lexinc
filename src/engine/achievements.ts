import Break from "break_infinity.js";
export const LENGTH10_IDS = [
  "length-10",
  "word-10",
  "len-10",
  "achievement-length-10",
  "ach-length-10",
  "length_10",
  "word_10",
  "len_10",
  "10-letter",
  "10_letters",
  "length10",
  "word10",
  "ach_length_10",
  "achievement_length_10",
];
export const LENGTH15_IDS = [
  "length-15",
  "word-15",
  "len-15",
  "achievement-length-15",
  "ach-length-15",
  "length_15",
  "word_15",
  "len_15",
  "15-letter",
  "15_letters",
  "length15",
  "word15",
  "ach_length_15",
  "achievement_length_15",
];
export const LENGTH20_IDS = [
  "length-20",
  "word-20",
  "len-20",
  "achievement-length-20",
  "ach-length-20",
  "length_20",
  "word_20",
  "len_20",
  "20-letter",
  "20_letters",
  "length20",
  "word20",
  "ach_length_20",
  "achievement_length_20",
];
export const FIRST_PRESTIGE_IDS = [
  "first-prestige",
  "prestige-1",
  "first-prestige-achievement",
  "first_prestige",
  "firstPrestige",
  "prestige1",
  "publish-1",
  "publish1",
];
export const RAW_IDS = [
  "raw-unlocked",
  "unlock-raw",
  "raw-dictionary",
  "raw_unlocked",
  "rawUnlocked",
  "unlock_raw",
];
export const FIRST_WORD_IDS = [
  "first-word",
  "first-submission",
  "first_word",
  "firstWord",
  "first_submit",
];
export const FIRST_SHARD_IDS = [
  "first-shard",
  "first-shards",
  "first_shard",
  "firstShard",
  "first_shards",
];
export const DAILY_IDS = [
  "daily-complete",
  "daily",
  "daily-board",
  "daily_complete",
  "dailyComplete",
  "daily_board",
];
export const CHALLENGE_IDS = [
  "challenge-complete",
  "challenge",
  "challenge-run",
  "challenge_complete",
  "challengeComplete",
  "challenge_run",
];

export interface AchievementReward {
  resource: "points" | "pages" | "shards";
  amount: number;
}

export interface AchievementsContext {
  points: { value: Break };
  pages: { value: Break };
  longestWord: { value: string };
  layer: { value: number };
  rawUnlocked: { value: boolean };
  totalWords: { value: number };
  shards: { value: number };
  dailyClaimed: { value: boolean };
  challengeCompleted: { value: boolean };
  achievements: { value: Set<string> };
  syncPagesUpgrades: () => void;
  save: () => void;
}

export interface AchievementDefinition {
  id: string;
  name: string;
  description: string;
  group: string;
  tier: number;
  reward: AchievementReward;
  legacyIds: string[];
  isUnlocked: (ctx: AchievementsContext) => boolean;
}

const pointReward = (amount: number): AchievementReward => ({ resource: "points", amount });
const pageReward = (amount: number): AchievementReward => ({ resource: "pages", amount });
const shardReward = (amount: number): AchievementReward => ({ resource: "shards", amount });

function lengthAchievement(length: number, tier: number, amount: number): AchievementDefinition {
  const legacyIds =
    length === 10
      ? LENGTH10_IDS
      : length === 15
        ? LENGTH15_IDS
        : length === 20
          ? LENGTH20_IDS
          : [`length-${length}`];
  return {
    id: `length-${length}`,
    name: `${length}-letter word`,
    description: `Submit a word at least ${length} letters long.`,
    group: "Word Length",
    tier,
    reward: pointReward(amount),
    legacyIds,
    isUnlocked: (ctx) => ctx.longestWord.value.length >= length,
  };
}

export const ACHIEVEMENTS: AchievementDefinition[] = [
  lengthAchievement(5, 1, 25),
  lengthAchievement(6, 2, 40),
  lengthAchievement(7, 3, 65),
  lengthAchievement(8, 4, 100),
  lengthAchievement(9, 5, 150),
  lengthAchievement(10, 6, 225),
  lengthAchievement(12, 7, 400),
  lengthAchievement(15, 8, 900),
  lengthAchievement(20, 9, 2500),
  {
    id: "first-word",
    name: "First word",
    description: "Submit your first valid word.",
    group: "Words Submitted",
    tier: 1,
    reward: pointReward(10),
    legacyIds: FIRST_WORD_IDS,
    isUnlocked: (ctx) => ctx.totalWords.value >= 1,
  },
  {
    id: "words-25",
    name: "Regular reader",
    description: "Submit 25 valid words.",
    group: "Words Submitted",
    tier: 2,
    reward: pointReward(100),
    legacyIds: ["words-25"],
    isUnlocked: (ctx) => ctx.totalWords.value >= 25,
  },
  {
    id: "words-100",
    name: "Word collector",
    description: "Submit 100 valid words.",
    group: "Words Submitted",
    tier: 3,
    reward: pointReward(400),
    legacyIds: ["words-100"],
    isUnlocked: (ctx) => ctx.totalWords.value >= 100,
  },
  {
    id: "words-500",
    name: "Lexicon keeper",
    description: "Submit 500 valid words.",
    group: "Words Submitted",
    tier: 4,
    reward: pointReward(2000),
    legacyIds: ["words-500"],
    isUnlocked: (ctx) => ctx.totalWords.value >= 500,
  },
  {
    id: "first-shard",
    name: "First shard",
    description: "Earn your first shard.",
    group: "Milestones",
    tier: 1,
    reward: pointReward(50),
    legacyIds: FIRST_SHARD_IDS,
    isUnlocked: (ctx) => ctx.shards.value > 0,
  },
  {
    id: "first-prestige",
    name: "First prestige",
    description: "Publish for the first time.",
    group: "Milestones",
    tier: 2,
    reward: shardReward(2),
    legacyIds: FIRST_PRESTIGE_IDS,
    isUnlocked: (ctx) => ctx.layer.value >= 1,
  },
  {
    id: "raw-unlocked",
    name: "Unabridged reader",
    description: "Unlock the raw dictionary.",
    group: "Milestones",
    tier: 3,
    reward: pageReward(2),
    legacyIds: RAW_IDS,
    isUnlocked: (ctx) => ctx.rawUnlocked.value,
  },
  {
    id: "daily-complete",
    name: "Daily dedication",
    description: "Submit a valid word on a daily board.",
    group: "Challenges",
    tier: 1,
    reward: shardReward(2),
    legacyIds: DAILY_IDS,
    isUnlocked: (ctx) => ctx.dailyClaimed.value,
  },
  {
    id: "challenge-complete",
    name: "Challenge accepted",
    description: "Complete a challenge run.",
    group: "Challenges",
    tier: 2,
    reward: shardReward(5),
    legacyIds: CHALLENGE_IDS,
    isUnlocked: (ctx) => ctx.challengeCompleted.value,
  },
];

export function unlockAchievement(set: Set<string>, ids: string[]) {
  for (const id of ids) set.add(id);
}

function grantReward(ctx: AchievementsContext, reward: AchievementReward) {
  if (reward.resource === "points") ctx.points.value = ctx.points.value.add(reward.amount);
  else if (reward.resource === "pages") ctx.pages.value = ctx.pages.value.add(reward.amount);
  else ctx.shards.value += reward.amount;
}

export function checkAchievements(ctx: AchievementsContext) {
  ctx.syncPagesUpgrades();
  let changed = false;
  let unlockedThisPass: boolean;
  do {
    unlockedThisPass = false;
    for (const achievement of ACHIEVEMENTS) {
      if (!achievement.isUnlocked(ctx)) continue;
      const ids = achievement.legacyIds.length ? achievement.legacyIds : [achievement.id];
      const alreadyUnlocked = ids.some((id) => ctx.achievements.value.has(id));
      const rewardMarker = `achievement-reward:${achievement.id}`;
      if (!ctx.achievements.value.has(rewardMarker)) {
        grantReward(ctx, achievement.reward);
        ctx.achievements.value.add(rewardMarker);
        unlockedThisPass = true;
        changed = true;
      }
      const previousSize = ctx.achievements.value.size;
      unlockAchievement(ctx.achievements.value, ids);
      if (!alreadyUnlocked) unlockedThisPass = true;
      if (ctx.achievements.value.size !== previousSize) changed = true;
    }
  } while (unlockedThisPass);
  if (changed) ctx.save();
}

