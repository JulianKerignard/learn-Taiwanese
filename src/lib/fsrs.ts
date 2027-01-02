import {
  fsrs,
  createEmptyCard,
  generatorParameters,
  get_fuzz_range,
  Rating,
  State,
  Grades,
  type Card as FSRSCard,
  type FSRSParameters,
  type Grade,
} from "ts-fsrs";
import type { SM2Card, FSRSCardState } from "@/types";
import { DECAY, LEECH_LAPSES, SITTING, isDue, isNewCard, newCardsLeftToday, recallChance } from "@/lib/cards";
import { getCards } from "@/lib/storage";
import { localDayKey, shiftedDayKey, shuffleArray } from "@/lib/utils";

const DAY = 86_400_000;
/** In days. */
const LONGEST = 365;

/**
 * 90 % of the cards remembered when they come back, a year away at most.
 *
 * One learning step: a new word is presented, then asked a few minutes later in
 * the same sitting (lib/review.ts). Known, it leaves for days; missed, it is
 * owed again in ten minutes, and that same sitting asks it once more.
 */
const params: FSRSParameters = generatorParameters({
  request_retention: 0.9,
  maximum_interval: LONGEST,
  // dayFor() moves the intervals, towards a day that has room.
  enable_fuzz: false,
  enable_short_term: true,
  learning_steps: ["10m"],
  relearning_steps: ["10m"],
});

const f = fsrs(params);

export { Rating };
export type { Grade };

/**
 * ts-fsrs counts the days between two reviews on the UTC calendar: an evening
 * and the next morning in America fall on the same one. It is given the local
 * time as if it were UTC.
 */
const onLocalClock = (date: Date) => new Date(date.getTime() - date.getTimezoneOffset() * 60_000);

/** The last review on that clock. Never after `now`, which a device whose clock ran ahead would make it. */
function lastReview(stored: string | undefined, now: Date): Date | undefined {
  const at = Date.parse(stored ?? "");
  return Number.isNaN(at) ? undefined : onLocalClock(new Date(Math.min(at, now.getTime())));
}

/** `due` is not carried over: the scheduler only reads when the card was last seen. */
function cardToFSRS(card: SM2Card, now: Date): FSRSCard {
  const fsrsState = card.fsrs;

  if (fsrsState) {
    return {
      due: now,
      stability: fsrsState.stability,
      difficulty: fsrsState.difficulty,
      elapsed_days: fsrsState.elapsed_days,
      scheduled_days: fsrsState.scheduled_days,
      learning_steps: fsrsState.learning_steps,
      reps: fsrsState.reps,
      lapses: fsrsState.lapses,
      state: fsrsState.state as State,
      last_review: lastReview(fsrsState.last_review, now),
    };
  }

  // Migration from SM-2: create a new FSRS card preserving difficulty
  if (card.repetitions > 0) {
    const emptyCard = createEmptyCard(now);
    // Map SM-2 easeFactor (1.3-2.5) to FSRS difficulty (1-10): lower ease = higher difficulty
    const mappedDifficulty = Math.max(1, Math.min(10, Math.round((2.5 - (card.easeFactor || 2.5)) / 0.12 + 1)));
    return {
      ...emptyCard,
      due: now,
      stability: Math.max(card.interval || 1, 1),
      difficulty: mappedDifficulty,
      reps: card.repetitions,
      state: card.interval >= 1 ? State.Review : State.Learning,
      last_review: lastReview(card.lastReview, now),
    };
  }

  return createEmptyCard(now);
}

function fsrsCardToSM2Fields(
  fsrsCard: FSRSCard
): Pick<SM2Card, "easeFactor" | "interval" | "repetitions" | "nextReview" | "lastReview"> & {
  fsrs: FSRSCardState;
} {
  return {
    easeFactor: fsrsCard.difficulty,
    interval: fsrsCard.scheduled_days,
    repetitions: fsrsCard.reps,
    nextReview: fsrsCard.due.toISOString(),
    lastReview: fsrsCard.last_review?.toISOString(),
    fsrs: {
      due: fsrsCard.due.toISOString(),
      stability: fsrsCard.stability,
      difficulty: fsrsCard.difficulty,
      elapsed_days: fsrsCard.elapsed_days,
      scheduled_days: fsrsCard.scheduled_days,
      learning_steps: fsrsCard.learning_steps,
      reps: fsrsCard.reps,
      lapses: fsrsCard.lapses,
      state: fsrsCard.state,
      last_review: fsrsCard.last_review?.toISOString(),
    },
  };
}

// ── When a card comes back ────────────────────────────────────────────

/** Before this many answers, nothing is known of the learner's memory. */
const ENOUGH = 100;
/** Answers as expected, added to the real ones: a run of luck or of bad days weighs little. */
const PRIOR = 300;

/**
 * By how much to stretch every interval for this learner: 1 is the average
 * memory FSRS assumes. What its curve expected of each review is compared with
 * what came, so a late review, harder, does not count against the learner.
 * Only ever longer: shortened for a learner who forgets more, the intervals
 * cost 5 % of the words known for one point more of right answers.
 */
export function pace(store: SM2Card[]): number {
  let [answers, expected, recalled] = [0, 0, 0];
  for (const { tested } of store) {
    if (!tested) continue;
    answers += tested[0];
    expected += tested[1];
    recalled += tested[2];
  }
  if (answers < ENOUGH) return 1;
  const mean = expected / answers;
  const real = (recalled + PRIOR * mean) / (answers + PRIOR);
  // How long the curve takes to fall to that chance, up to a constant.
  const time = (chance: number) => chance ** (-1 / DECAY) - 1;
  return Math.min(1.25, Math.max(1, time(mean) / time(real)));
}

/** A word forgotten again and again waits a week at least: sooner, it takes the place of words that would stay. */
const LEECH_WAIT = 7;

/** The same spread as ts-fsrs, a few per cent either way; of these days, the one with the fewest cards, then the nearest. */
function dayFor(interval: number, earliest: number, load: (day: number) => number): number {
  const { min_ivl, max_ivl } = interval < 2.5 ? { min_ivl: interval, max_ivl: interval } : get_fuzz_range(interval, 0, LONGEST);
  let best = Math.min(LONGEST, Math.max(earliest, min_ivl));
  const cost = (day: number) => load(day) + Math.abs(day - interval) / LONGEST;
  for (let day = best + 1; day <= max_ivl; day++) if (cost(day) < cost(best)) best = day;
  return best;
}

/** For each grade, the card as it would be, and how long before it comes back, in milliseconds. */
export type Schedule = Record<Grade, { card: SM2Card; wait: number }>;

/**
 * What each grade would make of the card. The buttons show it and the one
 * pressed applies it. `store` is every card of the learner: it says how they
 * remember, and which days are already full.
 */
export function schedule(card: SM2Card, now = new Date(), store = getCards()): Schedule {
  const clock = onLocalClock(now);
  const outcomes = f.repeat(cardToFSRS(card, now), clock);
  const today = localDayKey(now);
  // Only a card never graded before is introduced today: stamping an older
  // card that predates this field would eat today's quota of new cards.
  const introducedOn = card.introducedOn ?? (isNewCard(card) ? today : undefined);

  const stretch = pace(store);
  const loads = new Map<string, number>();
  for (const other of store) {
    if (other.id === card.id || isNewCard(other)) continue;
    const day = localDayKey(new Date(other.nextReview));
    loads.set(day, (loads.get(day) ?? 0) + 1);
  }
  const load = (days: number) => loads.get(shiftedDayKey(days, now)) ?? 0;

  // Asked again the same day, a word proves nothing of what a memory holds.
  const chance = card.lastReview && localDayKey(new Date(card.lastReview)) < today ? recallChance(card, now.getTime()) : 0;
  const tested = (grade: Grade): SM2Card["tested"] => {
    if (chance === 0) return card.tested;
    const [answers, expected, recalled] = card.tested ?? [0, 0, 0];
    return [answers + 1, Number((expected + chance).toFixed(3)), recalled + (grade === Rating.Again ? 0 : 1)];
  };

  let earliest = 1;
  return Object.fromEntries(
    Grades.map((grade) => {
      const { card: next } = outcomes[grade];
      let wait = next.due.getTime() - clock.getTime();
      let due = new Date(now.getTime() + wait);
      if (next.scheduled_days > 0) {
        const least = next.lapses >= LEECH_LAPSES ? LEECH_WAIT : 1;
        const interval = Math.min(LONGEST, Math.max(least, Math.round(next.scheduled_days * stretch)));
        const days = dayFor(interval, Math.max(earliest, least), load);
        // A better grade never brings the card back sooner.
        earliest = days + 1;
        next.scheduled_days = days;
        wait = days * DAY;
        // Owed from the early morning on: "demain" holds whatever the hour.
        due = new Date(now.getFullYear(), now.getMonth(), now.getDate() + days, 4);
      }
      const fields = fsrsCardToSM2Fields({ ...next, due, last_review: now });
      return [grade, { card: { ...card, ...fields, introducedOn, tested: tested(grade) }, wait }];
    })
  ) as Schedule;
}

// ── A sitting ─────────────────────────────────────────────────────────

/**
 * Spread the new cards through the due ones instead of queueing them last.
 * A backlog of eighty reviews otherwise buries every new card past the point
 * where anyone is still working.
 */
function interleave(due: SM2Card[], fresh: SM2Card[]): SM2Card[] {
  if (due.length === 0 || fresh.length === 0) return [...due, ...fresh];

  const gap = Math.max(1, Math.floor(due.length / fresh.length));
  const out: SM2Card[] = [];
  let next = 0;

  due.forEach((card, index) => {
    out.push(card);
    if (next < fresh.length && (index + 1) % gap === 0) {
      out.push(fresh[next]);
      next += 1;
    }
  });

  return [...out, ...fresh.slice(next)];
}

/**
 * The queue for one sitting.
 *
 * `dailyNewCards` is a quota for the calendar day, not for the sitting: three
 * sessions in one evening used to introduce three times the intended load, and
 * the review peak lands a few days later when nobody connects it to the cause.
 *
 * After an absence, more cards are owed than a sitting asks. First come those the
 * learner most likely still knows: a right answer puts them away for weeks, while
 * a word already lost costs the same tomorrow. Those picked are then shuffled: a
 * stable order lets position itself become a cue.
 */
export function composeSession(
  cards: SM2Card[],
  dailyNewCards: number,
  allCards: SM2Card[] = cards
): SM2Card[] {
  const now = Date.now();
  const owed = cards.filter(isDue).map((card) => ({ card, chance: recallChance(card, now) }));
  const due = shuffleArray(owed.sort((a, b) => b.chance - a.chance).slice(0, SITTING).map(({ card }) => card));
  const fresh = cards.filter(isNewCard).slice(0, newCardsLeftToday(allCards, dailyNewCards));

  return interleave(due, fresh);
}
