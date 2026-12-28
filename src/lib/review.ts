// The plan of a review sitting, and what an answer changes in the store. No UI.

import { isNewCard } from "@/lib/cards";
import { calculateXP, checkAchievements, getLevelFromTotalXP, recordXpEvent } from "@/lib/gamification";
import {
  addStudyTime,
  getCards,
  getGamification,
  saveGamification,
  saveProgress,
  stampDay,
  getProgress,
  upsertCard,
} from "@/lib/storage";
import { shuffleArray } from "@/lib/utils";
import type { Achievement, ReviewMode, SM2Card, SM2Grade } from "@/types";

/** One screen of a sitting. A new word is met before it is asked. */
export type Step =
  | { kind: "meet"; card: SM2Card }
  /** `again`: missed earlier in this sitting. */
  | { kind: "ask"; card: SM2Card; mode: ReviewMode; again?: boolean };

const MODES: ReviewMode[] = ["recognize", "recall", "listening", "writing"];

/** The characters a learner traces for one card, at most: past them, finding the word is exercise enough. */
const TRACEABLE = 4;

function modeFor(card: SM2Card, index: number): ReviewMode {
  if (isNewCard(card)) return "recognize";
  // Another way each time the card comes back, and from one card to the next.
  const mode = MODES[(card.repetitions + index) % MODES.length];
  return mode === "writing" && [...card.front].length > TRACEABLE ? "recall" : mode;
}

/** How many screens go by between meeting a word and being asked it: enough to have to remember it. */
const GAP = 4;

/** The cards of the day, in screens: each new word is shown, then asked a little later. */
export function planSitting(queue: SM2Card[]): Step[] {
  const steps: Step[] = [];
  const waiting: { step: Step; from: number }[] = [];
  queue.forEach((card, i) => {
    while (waiting[0]?.from <= steps.length) steps.push(waiting.shift()!.step);
    const ask: Step = { kind: "ask", card, mode: modeFor(card, i) };
    if (isNewCard(card)) {
      steps.push({ kind: "meet", card });
      waiting.push({ step: ask, from: steps.length + GAP });
    } else {
      steps.push(ask);
    }
  });
  return [...steps, ...waiting.map(({ step }) => step)];
}

// ── Wrong answers to choose from ──────────────────────────────────────

const senses = (meaning: string) =>
  meaning
    .toLowerCase()
    .replace(/\([^)]*\)/g, " ")
    .split(/[,;/]/)
    .map((sense) => sense.trim().replace(/^(?:l['’]|(?:les?|la|une?|des|du) )/, ""))
    .filter(Boolean);

const sound = (card: SM2Card) => (card.reading || card.romanization).replace(/\s/g, "").toLowerCase();

/** True when one would be a right answer to a question about the other: 他 and 她 sound the same. */
function interchangeable(a: SM2Card, b: SM2Card): boolean {
  return a.front === b.front || sound(a) === sound(b) || senses(a.back).some((sense) => senses(b.back).includes(sense));
}

/** Up to three cards whose word and meaning are wrong for this one, and for each other. `pool` in order of preference. */
export function distractorsFor(card: SM2Card, pool: SM2Card[]): SM2Card[] {
  const length = [...card.front].length;
  // A sentence among words gives itself away.
  const alike = ({ front }: SM2Card) => Math.abs([...front].length - length) <= 2;
  const picked = [card];
  for (const other of [...pool.filter(alike), ...pool.filter((c) => !alike(c))]) {
    if (picked.length > 3) break;
    if (picked.every((p) => !interchangeable(p, other))) picked.push(other);
  }
  return picked.slice(1);
}

/** The deck first, then every other card: two words of a unit are more easily confused than two at random. */
export function distractorPool(deck: SM2Card[], store: SM2Card[]): SM2Card[] {
  const own = new Set(deck.map(({ id }) => id));
  return [...shuffleArray(deck), ...shuffleArray(store.filter(({ id }) => !own.has(id)))];
}

// ── An answer ─────────────────────────────────────────────────────────

/** Past this, in seconds, the learner has gone to do something else. */
const IDLE = 60;

export interface Graded {
  /** The card as it was asked, and as the grade leaves it. */
  card: SM2Card;
  next: SM2Card;
  grade: SM2Grade;
  mode: ReviewMode;
  /** Asked before in this sitting: the card is counted once. */
  again?: boolean;
  /** Since the question appeared. */
  seconds: number;
  /** The last answer of a sitting without a mistake. */
  perfect: boolean;
}

/** Writes an answer down at once: a sitting left halfway keeps what was done. */
export function recordAnswer({ card, next, grade, mode, again, seconds, perfect }: Graded): {
  /** This answer is the first work of the day. */
  stamped: boolean;
  achievements: Achievement[];
} {
  upsertCard(next);
  addStudyTime(Math.min(seconds, IDLE) / 60);

  const stamped = stampDay();
  const progress = getProgress();
  if (!again) progress.todayReviewedCards += 1;
  if (isNewCard(card)) progress.todayNewCards += 1;
  progress.termsLearned = Math.max(progress.termsLearned, getCards().filter((c) => c.repetitions > 0).length);

  const gamification = getGamification();
  const event = calculateXP(grade, mode, progress.currentStreak);
  recordXpEvent(gamification, event);
  gamification.totalReviews += 1;
  gamification.totalTermsLearned = progress.termsLearned;
  gamification.currentStreak = progress.currentStreak;
  gamification.lastSessionPerfect = perfect;
  const achievements = checkAchievements(gamification);
  gamification.achievements.push(...achievements);
  saveGamification(gamification);

  progress.level = getLevelFromTotalXP(gamification.totalXP).level;
  saveProgress(progress);
  return { stamped, achievements };
}
