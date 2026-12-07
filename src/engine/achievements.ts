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

export const ACHIEVEMENTS = [
  { id: "length-10", name: "Word length 10+" },
  { id: "length-15", name: "Word length 15+" },
  { id: "length-20", name: "Word length 20+" },
  { id: "first-prestige", name: "First prestige" },
  { id: "raw-unlocked", name: "Unlock raw dictionary" },
  { id: "first-word", name: "Submit first word" },
  { id: "first-shard", name: "Earn first shard" },
  { id: "daily-complete", name: "Complete daily board" },
  { id: "challenge-complete", name: "Complete challenge run" },
];

export interface AchievementsContext {
  longestWord: { value: string };
  pages: { value: Break };
  layer: { value: number };
  rawUnlocked: { value: boolean };
  totalWords: { value: number };
  shards: { value: number };
  dailyClaimed: { value: boolean };
  challengeCompleted: { value: boolean };
  achievements: { value: Set<string> };
  syncPagesUpgrades: () => void;
}

export function unlockAchievement(set: Set<string>, ids: string[]) {
  for (const id of ids) set.add(id);
}

export function checkAchievements(ctx: AchievementsContext) {
  ctx.syncPagesUpgrades();
  const len = ctx.longestWord.value.length;
  if (len >= 10) unlockAchievement(ctx.achievements.value, LENGTH10_IDS);
  if (len >= 15) unlockAchievement(ctx.achievements.value, LENGTH15_IDS);
  if (len >= 20) unlockAchievement(ctx.achievements.value, LENGTH20_IDS);
  if (ctx.pages.value.gt(0) || ctx.layer.value >= 1)
    unlockAchievement(ctx.achievements.value, FIRST_PRESTIGE_IDS);
  if (ctx.rawUnlocked.value) unlockAchievement(ctx.achievements.value, RAW_IDS);
  if (ctx.totalWords.value >= 1) unlockAchievement(ctx.achievements.value, FIRST_WORD_IDS);
  if (ctx.shards.value > 0) unlockAchievement(ctx.achievements.value, FIRST_SHARD_IDS);
  if (ctx.dailyClaimed.value) unlockAchievement(ctx.achievements.value, DAILY_IDS);
  if (ctx.challengeCompleted.value) unlockAchievement(ctx.achievements.value, CHALLENGE_IDS);
}

