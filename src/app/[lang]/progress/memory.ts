import { isLeech, isNewCard, recallChance } from "@/lib/cards";
import type { SM2Card } from "@/types";

const MONTH_MS = 30 * 24 * 60 * 60 * 1000;

/** Under this many words, a chance says nothing of a count. */
const ENOUGH = 20;

/** More would be a list of reproaches. */
const MOST = 5;

/** What the learner should still know, in words: the sum of the chances, not a percentage. Null for too few cards. */
export function memoryOf(cards: SM2Card[], now = Date.now()) {
  const met = cards.filter((card) => !isNewCard(card));
  if (met.length < ENOUGH) return null;
  const known = (at: number) => Math.round(met.reduce((sum, card) => sum + recallChance(card, at), 0));
  const lapses = (card: SM2Card) => card.fsrs?.lapses ?? 0;
  return {
    met: met.length,
    today: known(now),
    inAMonth: known(now + MONTH_MS),
    /** Forgotten again and again, the worst first. */
    stubborn: met
      .filter(isLeech)
      .sort((a, b) => lapses(b) - lapses(a) || recallChance(a, now) - recallChance(b, now))
      .slice(0, MOST),
  };
}
