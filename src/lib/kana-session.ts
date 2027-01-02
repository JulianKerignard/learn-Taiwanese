// The daily kana session: what today holds, and the days already done. Pure.

import { allMet, dueSigns, isMet } from "@/lib/mastery";
import { localDayKey, shiftedDayKey } from "@/lib/utils";
import type { Kana, KanaDaily, KanaLesson, KanaProgress } from "@/types/kana";

/** Signs already met whose review is due, the weakest and most overdue first. */
export function dueKana(kana: Kana[], progress: KanaProgress, now: number): Kana[] {
  const byId = new Map(kana.map((k) => [k.id, k]));
  return dueSigns(progress, now).flatMap((id) => byId.get(id) ?? []);
}

/** The next lessons, in learning order, that still hold a sign never answered. */
export const upcomingLessons = (lessons: KanaLesson[], progress: KanaProgress): KanaLesson[] =>
  lessons.filter((lesson) => !allMet(lesson.kana, progress));

export type DailyGoal = KanaDaily["minutes"];

/** Rough cost of each activity, from timing the lesson and drill screens. */
export const SECONDS_PER_REVIEW = 8;
export const SECONDS_PER_NEW_SIGN = 75;

/**
 * Beyond this many signs due, the day is spent consolidating: learning new
 * signs on top of a backlog is how learners end up recognising none of them.
 */
export const BACKLOG_LIMIT = 40;

/** At most this many practice questions, however long the goal: past that, repetition stops paying. */
export const MAX_PRACTICE = 60;
/**
 * Consolidation questions per sign known: 60 questions on the five vowels is
 * rote, not practice. When the cap leaves time over, a further lesson fits.
 */
export const PRACTICE_PER_SIGN = 6;

export interface DailyPlan {
  /** Due signs to review first, weakest first. */
  review: Kana[];
  /** Due signs left for another day because the time budget ran out. */
  deferred: number;
  /** Lessons to learn today, in order. */
  newLessons: KanaLesson[];
  /** Why no new lesson today, when there is none. */
  noNewReason: "backlog" | "finished" | null;
  /**
   * Consolidation questions that fill the rest of the goal, drawn at session
   * time from every sign met so far (today's included), weakest first.
   */
  practice: number;
  estimateSeconds: number;
}

const newSignsIn = (lesson: KanaLesson, progress: KanaProgress) =>
  lesson.kana.filter((id) => !isMet(progress[id])).length;

/**
 * What today's session holds, sized to the learner's goal:
 *
 * 1. the due reviews, weakest first — always the most fragile signs;
 * 2. new lessons in learning order, up to 2 for 15 minutes and 3 for 30, as
 *    long as reviews and lessons stay within 85 % of the goal — the first
 *    lesson always fits, so the learner moves forward every day unless a
 *    backlog says otherwise;
 * 3. consolidation questions until the goal is filled, at most
 *    PRACTICE_PER_SIGN per sign known.
 */
export function planDailySession(
  lessons: KanaLesson[],
  kana: Kana[],
  progress: KanaProgress,
  now: number,
  goal: DailyGoal
): DailyPlan {
  const budget = goal * 60;
  const due = dueKana(kana, progress, now);
  const upcoming = upcomingLessons(lessons, progress);

  const reviewSlots = Math.max(10, Math.floor((budget * 0.6) / SECONDS_PER_REVIEW));
  const review = due.slice(0, reviewSlots);
  let cost = review.length * SECONDS_PER_REVIEW;

  const newLessons: KanaLesson[] = [];
  let noNewReason: DailyPlan["noNewReason"] = null;
  if (upcoming.length === 0) noNewReason = "finished";
  else if (due.length > BACKLOG_LIMIT) noNewReason = "backlog";
  else {
    const maxLessons = goal >= 30 ? 3 : 2;
    for (const lesson of upcoming.slice(0, maxLessons)) {
      const lessonCost = newSignsIn(lesson, progress) * SECONDS_PER_NEW_SIGN;
      if (newLessons.length > 0 && cost + lessonCost > budget * 0.85) break;
      newLessons.push(lesson);
      cost += lessonCost;
    }
  }

  const known =
    Object.values(progress).filter(isMet).length +
    newLessons.reduce((sum, lesson) => sum + newSignsIn(lesson, progress), 0);
  const practiceCount = Math.min(
    MAX_PRACTICE,
    known * PRACTICE_PER_SIGN,
    Math.max(0, Math.floor((budget - cost) / SECONDS_PER_REVIEW))
  );
  return {
    review,
    deferred: due.length - review.length,
    newLessons,
    noNewReason,
    practice: practiceCount,
    estimateSeconds: cost + practiceCount * SECONDS_PER_REVIEW,
  };
}

/** Local calendar day, "YYYY-MM-DD" — the key of KanaDaily.days. */
export const dayKey = (time: number): string => localDayKey(new Date(time));

/**
 * Consecutive days with a finished session, ending today — or yesterday, so the
 * streak is not shown as lost in the morning before today's session.
 */
export function dailyStreak(daily: KanaDaily, now: number): number {
  // Counted in calendar days, so a DST change never skips or repeats one.
  const doneOn = (offset: number) => daily.days[shiftedDayKey(offset, new Date(now))]?.done === true;
  let offset = doneOn(0) ? 0 : -1;
  let streak = 0;
  while (doneOn(offset)) {
    streak++;
    offset--;
  }
  return streak;
}

/** The session left halfway today, if there is one. `kept`: what KEYS.kanaSession holds. */
export const pausedSession = <T extends { day: string }>(kept: T | null, now: number): T | null =>
  kept?.day === dayKey(now) ? kept : null;
