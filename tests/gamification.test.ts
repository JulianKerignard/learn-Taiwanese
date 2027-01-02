import assert from "node:assert/strict";
import { test } from "node:test";
import { MAX_XP_HISTORY, calculateXP, checkAchievements, getDefaultGamificationData, getLevelFromTotalXP, recordXpEvent } from "@/lib/gamification";

test("points: the grade, a harder mode, the streak", () => {
  assert.equal(calculateXP(3, "recognize", 0).total, 10);
  assert.equal(calculateXP(1, "recognize", 0).total, 2);
  assert.equal(calculateXP(3, "writing", 7).total, 23);
  assert.equal(calculateXP(4, "recall", 30).total, 40);
});

test("levels change on their threshold and stop at 60", () => {
  const levels = [0, 99, 100, 299, 300, 999, 1000, 4500, 19000, 1e9].map((xp) => getLevelFromTotalXP(xp).level);
  assert.deepEqual(levels, [1, 1, 2, 2, 3, 4, 5, 10, 20, 60]);
});

test("a full history drops its oldest event, never the total", () => {
  const data = getDefaultGamificationData();
  for (let i = 0; i < MAX_XP_HISTORY + 5; i++) recordXpEvent(data, { ...calculateXP(3, "recognize", 0), timestamp: String(i) });
  assert.deepEqual([data.xpHistory.length, data.xpHistory[0].timestamp, data.totalXP], [MAX_XP_HISTORY, "5", (MAX_XP_HISTORY + 5) * 10]);
});

test("a seal is given once, for what it names", () => {
  const data = { ...getDefaultGamificationData(), totalTermsLearned: 10, currentStreak: 7, totalXP: 1000, totalReviews: 100, lastSessionPerfect: true };
  const earned = checkAchievements(data);
  assert.deepEqual(earned.map(({ id }) => id).sort(), ["char_10", "first_char", "level_5", "perfect_session", "review_100", "streak_7"]);
  data.achievements.push(...earned);
  assert.deepEqual(checkAchievements(data), []);
});
