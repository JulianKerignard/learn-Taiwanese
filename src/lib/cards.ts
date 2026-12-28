import type { FlashcardData, FSRSCardState, SM2Card } from "@/types";
import { localDayKey } from "@/lib/utils";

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

/** Never graded yet. Its `nextReview` is its creation date: it says nothing about being owed. */
export function isNewCard(card: SM2Card): boolean {
  return !(card.repetitions > 0) && !card.lastReview;
}

/** A card already in rotation and owed now. An unreadable date counts as owed: hidden, it would never come back. */
export function isDue(card: SM2Card): boolean {
  if (isNewCard(card)) return false;
  const at = Date.parse(card.nextReview);
  return Number.isNaN(at) || at <= Date.now();
}

/** Cards first graded today, whatever their state since. */
export function countIntroducedToday(cards: SM2Card[]): number {
  const today = localDayKey(new Date());
  return cards.filter((c) => c.introducedOn === today).length;
}

/**
 * New cards still allowed today. `allCards` is the whole store, never a topic:
 * counting inside one topic handed out a fresh quota per topic.
 */
export function newCardsLeftToday(allCards: SM2Card[], dailyNewCards: number): number {
  return Math.max(0, dailyNewCards - countIntroducedToday(allCards));
}

/** What a session over `cards` would serve: the cards owed, plus the new ones the quota still allows. */
export function countToReview(cards: SM2Card[], newLeft: number): number {
  return cards.filter(isDue).length + Math.min(newLeft, cards.filter(isNewCard).length);
}

/** How long a session takes: 14 s a card, grade included, and 8 s more to meet each new one. */
export const reviewMinutes = (cards: number, fresh = 0): number => Math.max(1, Math.round((cards * 14 + fresh * 8) / 60));

/** `due` is what today's session serves, so the count on a button matches the session it opens; `fresh`, the new ones in it. */
export function getStats(cards: SM2Card[], dailyNewCards: number) {
  const fresh = Math.min(newCardsLeftToday(cards, dailyNewCards), cards.filter(isNewCard).length);
  const due = cards.filter(isDue).length + fresh;
  const learned = cards.filter((c) => c.repetitions > 0).length;
  const mature = cards.filter((c) => c.interval >= 21).length;
  const newCards = cards.filter((c) => c.repetitions === 0).length;

  return { total: cards.length, due, fresh, learned, mature, newCards };
}
