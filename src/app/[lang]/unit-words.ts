import type { SM2Card } from "@/types";
import type { PathProgress } from "@/types/course";

/** Units passed without one of their words in the cards, the last passed first: what they taught never comes back. */
export function wordlessUnits({ completedUnits }: PathProgress, cards: SM2Card[]): string[] {
  // The oldest cards only name their unit in their id.
  const inCards = new Set(cards.map(({ id, lessonId }) => lessonId ?? /^course-(unit-\d+)-/.exec(id)?.[1]));
  return completedUnits.filter((id) => !inCards.has(id)).reverse();
}
