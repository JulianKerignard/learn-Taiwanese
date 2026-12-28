import type { GamificationData, Achievement, XPEvent } from "@/types";

// XP rewards per grade
const XP_BY_GRADE: Record<number, number> = {
  0: 2,  // Again still earns a little: the attempt is the habit
  1: 2,
  2: 5,  // Hard
  3: 10, // Good
  4: 15, // Easy
  5: 15,
};

// Bonus XP for difficult modes
const HARD_MODE_BONUS = 5;
const HARD_MODES = new Set(["writing", "recall"]);

/**
 * The progress chart only reads the last seven days, but the history is also
 * what a user would lose on a device swap, so it keeps far more than that.
 * It still needs a ceiling: the whole gamification blob is synced as one key
 * and rejected past 2 MB server-side.
 */
export const MAX_XP_HISTORY = 2000;

// Level thresholds: level N requires 100 * N XP (cumulative)
const MAX_LEVEL = 60;

export function xpForLevel(level: number): number {
  return 100 * level;
}

export function totalXpForLevel(level: number): number {
  // Sum of 100*1 + 100*2 + ... + 100*level = 100 * level*(level+1)/2
  return 100 * (level * (level + 1)) / 2;
}

export function getLevelFromTotalXP(totalXP: number): { level: number; currentLevelXP: number; xpToNextLevel: number; progress: number } {
  let level = 1;
  let accum = 0;

  while (level < MAX_LEVEL) {
    const needed = xpForLevel(level);
    if (accum + needed > totalXP) {
      const currentLevelXP = totalXP - accum;
      return {
        level,
        currentLevelXP,
        xpToNextLevel: needed - currentLevelXP,
        progress: currentLevelXP / needed,
      };
    }
    accum += needed;
    level++;
  }

  return {
    level: MAX_LEVEL,
    currentLevelXP: totalXP - totalXpForLevel(MAX_LEVEL - 1),
    xpToNextLevel: 0,
    progress: 1,
  };
}

export function getStreakMultiplier(streak: number): number {
  if (streak >= 30) return 2.0;
  if (streak >= 7) return 1.5;
  return 1.0;
}

export function recordXpEvent(data: GamificationData, event: XPEvent): void {
  data.totalXP += event.total;
  data.xpHistory.push(event);
  if (data.xpHistory.length > MAX_XP_HISTORY) {
    data.xpHistory.splice(0, data.xpHistory.length - MAX_XP_HISTORY);
  }
}

export function calculateXP(
  grade: number,
  reviewMode: string,
  streak: number
): XPEvent {
  const baseXP = XP_BY_GRADE[grade] ?? 5;
  const modeBonus = HARD_MODES.has(reviewMode) ? HARD_MODE_BONUS : 0;
  const multiplier = getStreakMultiplier(streak);
  const total = Math.round((baseXP + modeBonus) * multiplier);

  return {
    base: baseXP,
    modeBonus,
    streakMultiplier: multiplier,
    total,
    timestamp: new Date().toISOString(),
  };
}

/**
 * What can be earned, named after what it counts: `name` under a stamp,
 * `description` in a sentence. The ids and conditions are stored, and keep their
 * first names: a level stands for a number of points, see totalXpForLevel().
 */
export const ACHIEVEMENT_DEFS: Omit<Achievement, "unlockedAt">[] = [
  { id: "first_char", name: "Premier mot", description: "Un premier mot révisé", icon: "sparkles", condition: "characters_1" },
  { id: "char_10", name: "10 mots", description: "10 mots révisés", icon: "book", condition: "characters_10" },
  { id: "char_50", name: "50 mots", description: "50 mots révisés", icon: "trophy", condition: "characters_50" },
  { id: "char_100", name: "100 mots", description: "100 mots révisés", icon: "star", condition: "characters_100" },
  { id: "char_500", name: "500 mots", description: "500 mots révisés", icon: "crown", condition: "characters_500" },
  { id: "streak_7", name: "7 jours d’affilée", description: "7 jours d’étude d’affilée", icon: "flame", condition: "streak_7" },
  { id: "streak_30", name: "30 jours d’affilée", description: "30 jours d’étude d’affilée", icon: "flame", condition: "streak_30" },
  { id: "streak_100", name: "100 jours d’affilée", description: "100 jours d’étude d’affilée", icon: "flame", condition: "streak_100" },
  { id: "level_5", name: "1\u00a0000 points", description: "1\u00a0000 points gagnés", icon: "zap", condition: "level_5" },
  { id: "level_10", name: "4\u00a0500 points", description: "4\u00a0500 points gagnés", icon: "zap", condition: "level_10" },
  { id: "level_20", name: "19\u00a0000 points", description: "19\u00a0000 points gagnés", icon: "zap", condition: "level_20" },
  { id: "review_100", name: "100 réponses", description: "100 réponses données en révision", icon: "repeat", condition: "reviews_100" },
  { id: "review_1000", name: "1\u00a0000 réponses", description: "1\u00a0000 réponses données en révision", icon: "repeat", condition: "reviews_1000" },
  { id: "perfect_session", name: "Sans faute", description: "Une révision sans faute", icon: "check-circle", condition: "perfect_session" },
];

export function checkAchievements(data: GamificationData): Achievement[] {
  const newAchievements: Achievement[] = [];
  const unlockedIds = new Set(data.achievements.map((a) => a.id));

  for (const def of ACHIEVEMENT_DEFS) {
    if (unlockedIds.has(def.id)) continue;

    let earned = false;
    const [type, valueStr] = def.condition.split("_");
    const value = parseInt(valueStr, 10);

    switch (type) {
      case "characters":
        earned = data.totalTermsLearned >= value;
        break;
      case "streak":
        earned = data.currentStreak >= value;
        break;
      case "level":
        earned = getLevelFromTotalXP(data.totalXP).level >= value;
        break;
      case "reviews":
        earned = data.totalReviews >= value;
        break;
      case "perfect":
        earned = data.lastSessionPerfect === true;
        break;
    }

    if (earned) {
      newAchievements.push({ ...def, unlockedAt: new Date().toISOString() });
    }
  }

  return newAchievements;
}

export function getDefaultGamificationData(): GamificationData {
  return {
    totalXP: 0,
    totalReviews: 0,
    totalTermsLearned: 0,
    currentStreak: 0,
    achievements: [],
    lastSessionPerfect: false,
    xpHistory: [],
  };
}

