import {
  fsrs,
  createEmptyCard,
  generatorParameters,
  Rating,
  State,
  Grades,
  type Card as FSRSCard,
  type FSRSParameters,
  type Grade,
} from "ts-fsrs";
import type { SM2Card, FSRSCardState } from "@/types";
import { isDue, isNewCard, newCardsLeftToday } from "@/lib/cards";
import { localDayKey, shuffleArray } from "@/lib/utils";

/**
 * 90 % of the cards remembered when they come back, a year away at most.
 *
 * One learning step: a new word is presented, then asked a few minutes later in
 * the same sitting (lib/review.ts). Known, it leaves for days; missed, it is
 * owed again in ten minutes, and that same sitting asks it once more.
 */
const params: FSRSParameters = generatorParameters({
  request_retention: 0.9,
  maximum_interval: 365,
  enable_fuzz: true,
  enable_short_term: true,
  learning_steps: ["10m"],
  relearning_steps: ["10m"],
});

const f = fsrs(params);

export { Rating };
export type { Grade };

function cardToFSRS(card: SM2Card): FSRSCard {
  const fsrsState = (card as SM2Card & { fsrs?: FSRSCardState }).fsrs;

  if (fsrsState) {
    return {
      due: new Date(fsrsState.due),
      stability: fsrsState.stability,
      difficulty: fsrsState.difficulty,
      elapsed_days: fsrsState.elapsed_days,
      scheduled_days: fsrsState.scheduled_days,
      learning_steps: fsrsState.learning_steps,
      reps: fsrsState.reps,
      lapses: fsrsState.lapses,
      state: fsrsState.state as State,
      last_review: fsrsState.last_review
        ? new Date(fsrsState.last_review)
        : undefined,
    };
  }

  // Migration from SM-2: create a new FSRS card preserving difficulty
  if (card.repetitions > 0) {
    const emptyCard = createEmptyCard(new Date());
    // Map SM-2 easeFactor (1.3-2.5) to FSRS difficulty (1-10): lower ease = higher difficulty
    const mappedDifficulty = Math.max(1, Math.min(10, Math.round((2.5 - (card.easeFactor || 2.5)) / 0.12 + 1)));
    return {
      ...emptyCard,
      due: new Date(card.nextReview),
      stability: Math.max(card.interval || 1, 1),
      difficulty: mappedDifficulty,
      reps: card.repetitions,
      state: card.interval >= 1 ? State.Review : State.Learning,
      last_review: card.lastReview ? new Date(card.lastReview) : undefined,
    };
  }

  return createEmptyCard(new Date());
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

/** For each grade, the card as it would be, and how long before it comes back, in milliseconds. */
export type Schedule = Record<Grade, { card: SM2Card; wait: number }>;

/**
 * What each grade would make of the card. The buttons show it and the one
 * pressed applies it: drawn twice, the random part of an interval would give
 * the card another date than the one just read.
 */
export function schedule(card: SM2Card, now = new Date()): Schedule {
  const outcomes = f.repeat(cardToFSRS(card), now);
  // Only a card never graded before is introduced today: stamping an older
  // card that predates this field would eat today's quota of new cards.
  const introducedOn = card.introducedOn ?? (isNewCard(card) ? localDayKey(now) : undefined);
  return Object.fromEntries(
    Grades.map((grade) => {
      const { card: next } = outcomes[grade];
      return [grade, { card: { ...card, ...fsrsCardToSM2Fields(next), introducedOn }, wait: next.due.getTime() - now.getTime() }];
    })
  ) as Schedule;
}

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
 * Due cards are shuffled rather than kept in `nextReview` order — they are all
 * owed today, and a stable order lets position itself become a cue.
 */
export function composeSession(
  cards: SM2Card[],
  dailyNewCards: number,
  allCards: SM2Card[] = cards
): SM2Card[] {
  const due = shuffleArray(cards.filter(isDue));
  const fresh = cards.filter(isNewCard).slice(0, newCardsLeftToday(allCards, dailyNewCards));

  return interleave(due, fresh);
}
