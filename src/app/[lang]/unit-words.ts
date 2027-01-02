import type { SM2Card } from "@/types";
import type { PathProgress } from "@/types/course";

/** How many words of each unit are in the cards. */
export function cardsByUnit(cards: SM2Card[]): Record<string, number> {
  const units: Record<string, number> = {};
  for (const { id, lessonId } of cards) {
    // The oldest cards only name their unit in their id.
    const unit = lessonId ?? /^course-(unit-\d+)-/.exec(id)?.[1];
    if (unit) units[unit] = (units[unit] ?? 0) + 1;
  }
  return units;
}

/** Units passed without one of their words in the cards, the last passed first: what they taught never comes back. */
export function wordlessUnits({ completedUnits }: PathProgress, cards: SM2Card[]): string[] {
  const inCards = cardsByUnit(cards);
  return completedUnits.filter((id) => !inCards[id]).reverse();
}
