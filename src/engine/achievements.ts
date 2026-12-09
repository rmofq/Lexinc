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
  activeTime: { value: number };
  idleTime: { value: number };
  maxPoints: { value: Break };
  maxShards: { value: number };
  gridSize: { value: number };
  idleGrids: { value: number };
  publishCount: { value: number };
  challengeCount: { value: number };
  dailyCount: { value: number };
  idleGridLevels: { value: number[] };
  wordFrequency: { value: Map<string, number> };
  booksPublished: { value: number };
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
  lengthAchievement(11, 7, 350),
  lengthAchievement(12, 8, 500),
  lengthAchievement(13, 9, 750),
  lengthAchievement(14, 10, 1200),
  lengthAchievement(15, 11, 2000),
  lengthAchievement(16, 12, 3000),
  lengthAchievement(17, 13, 4500),
  lengthAchievement(18, 14, 7000),
  lengthAchievement(19, 15, 10000),
  lengthAchievement(20, 16, 15000),
  lengthAchievement(22, 17, 25000),
  lengthAchievement(25, 18, 50000),
  lengthAchievement(30, 19, 100000),
  lengthAchievement(40, 20, 250000),
  lengthAchievement(45, 21, 500000),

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
    id: "words-1000",
    name: "Vocabulary master",
    description: "Submit 1,000 valid words.",
    group: "Words Submitted",
    tier: 5,
    reward: pointReward(5000),
    legacyIds: ["words-1000"],
    isUnlocked: (ctx) => ctx.totalWords.value >= 1000,
  },
  {
    id: "words-2500",
    name: "Dictionary devotee",
    description: "Submit 2,500 valid words.",
    group: "Words Submitted",
    tier: 6,
    reward: pointReward(15000),
    legacyIds: ["words-2500"],
    isUnlocked: (ctx) => ctx.totalWords.value >= 2500,
  },
  {
    id: "words-5000",
    name: "Lexical legend",
    description: "Submit 5,000 valid words.",
    group: "Words Submitted",
    tier: 7,
    reward: pointReward(40000),
    legacyIds: ["words-5000"],
    isUnlocked: (ctx) => ctx.totalWords.value >= 5000,
  },
  {
    id: "words-10000",
    name: "Word oracle",
    description: "Submit 10,000 valid words.",
    group: "Words Submitted",
    tier: 8,
    reward: pointReward(100000),
    legacyIds: ["words-10000"],
    isUnlocked: (ctx) => ctx.totalWords.value >= 10000,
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
    id: "prestige-5",
    name: "Serial publisher",
    description: "Publish 5 times.",
    group: "Milestones",
    tier: 4,
    reward: shardReward(5),
    legacyIds: ["prestige-5"],
    isUnlocked: (ctx) => ctx.layer.value >= 1 && ctx.publishCount.value >= 5,
  },
  {
    id: "prestige-10",
    name: "Prolific publisher",
    description: "Publish 10 times.",
    group: "Milestones",
    tier: 5,
    reward: shardReward(10),
    legacyIds: ["prestige-10"],
    isUnlocked: (ctx) => ctx.layer.value >= 1 && ctx.publishCount.value >= 10,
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
  {
    id: "challenges-5",
    name: "Challenge seeker",
    description: "Complete 5 challenge runs.",
    group: "Challenges",
    tier: 3,
    reward: shardReward(10),
    legacyIds: ["challenges-5"],
    isUnlocked: (ctx) => ctx.challengeCount.value >= 5,
  },
  {
    id: "challenges-10",
    name: "Challenge master",
    description: "Complete 10 challenge runs.",
    group: "Challenges",
    tier: 4,
    reward: shardReward(25),
    legacyIds: ["challenges-10"],
    isUnlocked: (ctx) => ctx.challengeCount.value >= 10,
  },
  {
    id: "dailies-7",
    name: "Weekly warrior",
    description: "Complete 7 daily boards.",
    group: "Challenges",
    tier: 3,
    reward: shardReward(5),
    legacyIds: ["dailies-7"],
    isUnlocked: (ctx) => ctx.dailyCount.value >= 7,
  },
  {
    id: "dailies-30",
    name: "Monthly master",
    description: "Complete 30 daily boards.",
    group: "Challenges",
    tier: 4,
    reward: shardReward(15),
    legacyIds: ["dailies-30"],
    isUnlocked: (ctx) => ctx.dailyCount.value >= 30,
  },

  {
    id: "points-1k",
    name: "Thousandaire",
    description: "Reach 1,000 total points.",
    group: "Points Reached",
    tier: 1,
    reward: shardReward(1),
    legacyIds: ["points-1k"],
    isUnlocked: (ctx) => ctx.maxPoints.value.gte(1000),
  },
  {
    id: "points-10k",
    name: "Ten thousand club",
    description: "Reach 10,000 total points.",
    group: "Points Reached",
    tier: 2,
    reward: shardReward(2),
    legacyIds: ["points-10k"],
    isUnlocked: (ctx) => ctx.maxPoints.value.gte(10000),
  },
  {
    id: "points-100k",
    name: "Hundred thousand club",
    description: "Reach 100,000 total points.",
    group: "Points Reached",
    tier: 3,
    reward: shardReward(3),
    legacyIds: ["points-100k"],
    isUnlocked: (ctx) => ctx.maxPoints.value.gte(100000),
  },
  {
    id: "points-1m",
    name: "Millionaire",
    description: "Reach 1,000,000 total points.",
    group: "Points Reached",
    tier: 4,
    reward: shardReward(5),
    legacyIds: ["points-1m"],
    isUnlocked: (ctx) => ctx.maxPoints.value.gte(1000000),
  },
  {
    id: "points-10m",
    name: "Ten million",
    description: "Reach 10,000,000 total points.",
    group: "Points Reached",
    tier: 5,
    reward: shardReward(8),
    legacyIds: ["points-10m"],
    isUnlocked: (ctx) => ctx.maxPoints.value.gte(10000000),
  },
  {
    id: "points-100m",
    name: "Hundred million",
    description: "Reach 100,000,000 total points.",
    group: "Points Reached",
    tier: 6,
    reward: shardReward(12),
    legacyIds: ["points-100m"],
    isUnlocked: (ctx) => ctx.maxPoints.value.gte(100000000),
  },
  {
    id: "points-1b",
    name: "Billionaire",
    description: "Reach 1,000,000,000 total points.",
    group: "Points Reached",
    tier: 7,
    reward: shardReward(20),
    legacyIds: ["points-1b"],
    isUnlocked: (ctx) => ctx.maxPoints.value.gte(1000000000),
  },
  {
    id: "points-10b",
    name: "Ten billion",
    description: "Reach 10,000,000,000 total points.",
    group: "Points Reached",
    tier: 8,
    reward: shardReward(30),
    legacyIds: ["points-10b"],
    isUnlocked: (ctx) => ctx.maxPoints.value.gte(10000000000),
  },
  {
    id: "points-100b",
    name: "Hundred billion",
    description: "Reach 100,000,000,000 total points.",
    group: "Points Reached",
    tier: 9,
    reward: shardReward(50),
    legacyIds: ["points-100b"],
    isUnlocked: (ctx) => ctx.maxPoints.value.gte(100000000000),
  },
  {
    id: "points-1t",
    name: "Trillionaire",
    description: "Reach 1,000,000,000,000 total points.",
    group: "Points Reached",
    tier: 10,
    reward: shardReward(100),
    legacyIds: ["points-1t"],
    isUnlocked: (ctx) => ctx.maxPoints.value.gte(1000000000000),
  },

  {
    id: "shards-1",
    name: "Shard novice",
    description: "Earn 1 total shard.",
    group: "Shards Earned",
    tier: 1,
    reward: pointReward(100),
    legacyIds: ["shards-1"],
    isUnlocked: (ctx) => ctx.maxShards.value >= 1,
  },
  {
    id: "shards-5",
    name: "Shard collector",
    description: "Earn 5 total shards.",
    group: "Shards Earned",
    tier: 2,
    reward: pointReward(500),
    legacyIds: ["shards-5"],
    isUnlocked: (ctx) => ctx.maxShards.value >= 5,
  },
  {
    id: "shards-10",
    name: "Shard enthusiast",
    description: "Earn 10 total shards.",
    group: "Shards Earned",
    tier: 3,
    reward: pointReward(2000),
    legacyIds: ["shards-10"],
    isUnlocked: (ctx) => ctx.maxShards.value >= 10,
  },
  {
    id: "shards-25",
    name: "Shard aficionado",
    description: "Earn 25 total shards.",
    group: "Shards Earned",
    tier: 4,
    reward: pointReward(10000),
    legacyIds: ["shards-25"],
    isUnlocked: (ctx) => ctx.maxShards.value >= 25,
  },
  {
    id: "shards-50",
    name: "Shard connoisseur",
    description: "Earn 50 total shards.",
    group: "Shards Earned",
    tier: 5,
    reward: pointReward(50000),
    legacyIds: ["shards-50"],
    isUnlocked: (ctx) => ctx.maxShards.value >= 50,
  },
  {
    id: "shards-100",
    name: "Shard master",
    description: "Earn 100 total shards.",
    group: "Shards Earned",
    tier: 6,
    reward: pointReward(250000),
    legacyIds: ["shards-100"],
    isUnlocked: (ctx) => ctx.maxShards.value >= 100,
  },

  {
    id: "playtime-active-1h",
    name: "Getting started",
    description: "Play actively for 1 hour.",
    group: "Active Playtime",
    tier: 1,
    reward: pointReward(500),
    legacyIds: ["playtime-active-1h"],
    isUnlocked: (ctx) => ctx.activeTime.value >= 3600,
  },
  {
    id: "playtime-active-5h",
    name: "Dedicated player",
    description: "Play actively for 5 hours.",
    group: "Active Playtime",
    tier: 2,
    reward: pointReward(2500),
    legacyIds: ["playtime-active-5h"],
    isUnlocked: (ctx) => ctx.activeTime.value >= 18000,
  },
  {
    id: "playtime-active-10h",
    name: "Word enthusiast",
    description: "Play actively for 10 hours.",
    group: "Active Playtime",
    tier: 3,
    reward: shardReward(2),
    legacyIds: ["playtime-active-10h"],
    isUnlocked: (ctx) => ctx.activeTime.value >= 36000,
  },
  {
    id: "playtime-active-25h",
    name: "Lexical scholar",
    description: "Play actively for 25 hours.",
    group: "Active Playtime",
    tier: 4,
    reward: shardReward(5),
    legacyIds: ["playtime-active-25h"],
    isUnlocked: (ctx) => ctx.activeTime.value >= 90000,
  },
  {
    id: "playtime-active-50h",
    name: "Master wordsmith",
    description: "Play actively for 50 hours.",
    group: "Active Playtime",
    tier: 5,
    reward: shardReward(10),
    legacyIds: ["playtime-active-50h"],
    isUnlocked: (ctx) => ctx.activeTime.value >= 180000,
  },
  {
    id: "playtime-active-100h",
    name: "Grand lexicographer",
    description: "Play actively for 100 hours.",
    group: "Active Playtime",
    tier: 6,
    reward: shardReward(25),
    legacyIds: ["playtime-active-100h"],
    isUnlocked: (ctx) => ctx.activeTime.value >= 360000,
  },

  {
    id: "playtime-idle-1h",
    name: "Idle observer",
    description: "Accumulate 1 hour of idle time.",
    group: "Idle Playtime",
    tier: 1,
    reward: pointReward(500),
    legacyIds: ["playtime-idle-1h"],
    isUnlocked: (ctx) => ctx.idleTime.value >= 3600,
  },
  {
    id: "playtime-idle-5h",
    name: "Patient watcher",
    description: "Accumulate 5 hours of idle time.",
    group: "Idle Playtime",
    tier: 2,
    reward: pointReward(2500),
    legacyIds: ["playtime-idle-5h"],
    isUnlocked: (ctx) => ctx.idleTime.value >= 18000,
  },
  {
    id: "playtime-idle-10h",
    name: "Idle scholar",
    description: "Accumulate 10 hours of idle time.",
    group: "Idle Playtime",
    tier: 3,
    reward: shardReward(2),
    legacyIds: ["playtime-idle-10h"],
    isUnlocked: (ctx) => ctx.idleTime.value >= 36000,
  },
  {
    id: "playtime-idle-25h",
    name: "Eternal reader",
    description: "Accumulate 25 hours of idle time.",
    group: "Idle Playtime",
    tier: 4,
    reward: shardReward(5),
    legacyIds: ["playtime-idle-25h"],
    isUnlocked: (ctx) => ctx.idleTime.value >= 90000,
  },
  {
    id: "playtime-idle-50h",
    name: "Timeless sage",
    description: "Accumulate 50 hours of idle time.",
    group: "Idle Playtime",
    tier: 5,
    reward: shardReward(10),
    legacyIds: ["playtime-idle-50h"],
    isUnlocked: (ctx) => ctx.idleTime.value >= 180000,
  },
  {
    id: "playtime-idle-100h",
    name: "Infinite archivist",
    description: "Accumulate 100 hours of idle time.",
    group: "Idle Playtime",
    tier: 6,
    reward: shardReward(25),
    legacyIds: ["playtime-idle-100h"],
    isUnlocked: (ctx) => ctx.idleTime.value >= 360000,
  },

  {
    id: "grid-4x4",
    name: "Growing grid",
    description: "Reach a 4x4 active grid.",
    group: "Grid Growth",
    tier: 1,
    reward: pointReward(200),
    legacyIds: ["grid-4x4"],
    isUnlocked: (ctx) => ctx.gridSize.value >= 16,
  },
  {
    id: "grid-6x6",
    name: "Expanding mind",
    description: "Reach a 6x6 active grid.",
    group: "Grid Growth",
    tier: 2,
    reward: pointReward(1000),
    legacyIds: ["grid-6x6"],
    isUnlocked: (ctx) => ctx.gridSize.value >= 36,
  },
  {
    id: "grid-8x8",
    name: "Spacious thinker",
    description: "Reach an 8x8 active grid.",
    group: "Grid Growth",
    tier: 3,
    reward: shardReward(2),
    legacyIds: ["grid-8x8"],
    isUnlocked: (ctx) => ctx.gridSize.value >= 64,
  },
  {
    id: "grid-10x10",
    name: "Vast vocabulary",
    description: "Reach a 10x10 active grid.",
    group: "Grid Growth",
    tier: 4,
    reward: shardReward(5),
    legacyIds: ["grid-10x10"],
    isUnlocked: (ctx) => ctx.gridSize.value >= 100,
  },
  {
    id: "grid-12x12",
    name: "Limitless library",
    description: "Reach the maximum 12x12 active grid.",
    group: "Grid Growth",
    tier: 5,
    reward: shardReward(10),
    legacyIds: ["grid-12x12"],
    isUnlocked: (ctx) => ctx.gridSize.value >= 144,
  },

  {
    id: "idle-grids-2",
    name: "Second study",
    description: "Own 2 idle grids.",
    group: "Idle Expansion",
    tier: 1,
    reward: pointReward(300),
    legacyIds: ["idle-grids-2"],
    isUnlocked: (ctx) => ctx.idleGrids.value >= 2,
  },
  {
    id: "idle-grids-4",
    name: "Quad research",
    description: "Own 4 idle grids.",
    group: "Idle Expansion",
    tier: 2,
    reward: pointReward(1500),
    legacyIds: ["idle-grids-4"],
    isUnlocked: (ctx) => ctx.idleGrids.value >= 4,
  },
  {
    id: "idle-grids-6",
    name: "Academy builder",
    description: "Own 6 idle grids.",
    group: "Idle Expansion",
    tier: 3,
    reward: shardReward(3),
    legacyIds: ["idle-grids-6"],
    isUnlocked: (ctx) => ctx.idleGrids.value >= 6,
  },
  {
    id: "idle-grids-8",
    name: "University founder",
    description: "Own the maximum 8 idle grids.",
    group: "Idle Expansion",
    tier: 4,
    reward: shardReward(8),
    legacyIds: ["idle-grids-8"],
    isUnlocked: (ctx) => ctx.idleGrids.value >= 8,
  },

  {
    id: "intel-max-1",
    name: "Brilliant mind",
    description: "Max intelligence on 1 idle grid.",
    group: "Intelligence",
    tier: 1,
    reward: pointReward(500),
    legacyIds: ["intel-max-1"],
    isUnlocked: (ctx) => ctx.idleGridLevels.value.filter((lvl) => lvl >= 5).length >= 1,
  },
  {
    id: "intel-max-4",
    name: "Genius cluster",
    description: "Max intelligence on 4 idle grids.",
    group: "Intelligence",
    tier: 2,
    reward: shardReward(3),
    legacyIds: ["intel-max-4"],
    isUnlocked: (ctx) => ctx.idleGridLevels.value.filter((lvl) => lvl >= 5).length >= 4,
  },
  {
    id: "intel-max-8",
    name: "Omniscient network",
    description: "Max intelligence on all 8 idle grids.",
    group: "Intelligence",
    tier: 3,
    reward: shardReward(10),
    legacyIds: ["intel-max-8"],
    isUnlocked: (ctx) => ctx.idleGridLevels.value.filter((lvl) => lvl >= 5).length >= 8,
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