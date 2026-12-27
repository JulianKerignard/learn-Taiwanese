import type { FlashcardData, FSRSCardState, SM2Card } from "@/types";

/**
 * What a page needs to add cards or count them. Kept apart from fsrs.ts: the
 * scheduler it loads (ts-fsrs, 7 KB gzipped) only serves the review session,
 * and every page with an "add to my flashcards" button was shipping it.
 */
export function createCard(data: FlashcardData): SM2Card {
  const now = new Date().toISOString();
  // The state ts-fsrs gives a card never seen: createEmptyCard(new Date()).
  const fsrs: FSRSCardState = {
    due: now,
    stability: 0,
    difficulty: 0,
    elapsed_days: 0,
    scheduled_days: 0,
    learning_steps: 0,
    reps: 0,
    lapses: 0,
    state: 0,
    last_review: undefined,
  };

  return {
    ...data,
    easeFactor: 0,
    interval: 0,
    repetitions: 0,
    nextReview: now,
    fsrs,
  } as SM2Card;
}

export function isDue(card: SM2Card): boolean {
  return new Date(card.nextReview) <= new Date();
}

export function getStats(cards: SM2Card[]) {
  const due = cards.filter(isDue).length;
  const learned = cards.filter((c) => c.repetitions > 0).length;
  const mature = cards.filter((c) => c.interval >= 21).length;
  const newCards = cards.filter((c) => c.repetitions === 0).length;

  return { total: cards.length, due, learned, mature, newCards };
}
