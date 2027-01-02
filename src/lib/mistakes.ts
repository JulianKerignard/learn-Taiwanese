// What the learner got wrong in the exercises, and what has been made up for since.

import { KEYS, storageGet, storageSet } from "@/lib/storage";

export function getMistakes(): Record<string, number> {
  return storageGet<Record<string, number>>(KEYS.mistakes, {});
}

export function addMistake(word: string): void {
  const data = getMistakes();
  data[word] = (data[word] || 0) + 1;
  storageSet(KEYS.mistakes, data);
}

/** Before an answer, in the same map: how many of its misses a right answer has made up for. */
export const SETTLED = "settled:";

/**
 * A right answer settles the misses counted so far. Two devices keep the higher
 * of each count, so nothing can be taken away from one: hence a key of its own.
 * Missed again, the question comes back.
 */
export function settleMistake(word: string): void {
  const data = getMistakes();
  if (!data[word] || data[SETTLED + word] === data[word]) return;
  data[SETTLED + word] = data[word];
  storageSet(KEYS.mistakes, data);
}

/** Answers missed and not made up for yet, the most often missed first. */
export function unsettled(mistakes: Record<string, number>): [answer: string, times: number][] {
  return Object.entries(mistakes)
    .filter(([answer, times]) => !answer.startsWith(SETTLED) && times > (mistakes[SETTLED + answer] ?? 0))
    .sort(([, a], [, b]) => b - a);
}

/** How many of them are worth asking again today. */
export const countDueMistakes = (): number => unsettled(getMistakes()).length;
