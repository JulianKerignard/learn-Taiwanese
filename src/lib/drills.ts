// What is drilled over and over (the words of the games, the tones, the accent), drawn for what the learner knows least.

import { storageGet, storageSet } from "@/lib/storage";
import { shuffleArray } from "@/lib/utils";

/** A random order, where twice the need is twice the chance of coming out first. */
export function shuffleByNeed<T>(items: readonly T[], need: (item: T) => number): T[] {
  return items
    .map((item) => ({ item, at: -Math.log(1 - Math.random()) / Math.max(need(item), 0.001) }))
    .sort((a, b) => a.at - b.at)
    .map(({ item }) => item);
}

export interface Tries {
  correct: number;
  total: number;
}

/** What is stored of a drill: the tries of each item, by its id. */
export type DrillProgress = Record<string, Tries>;

/** Counted from what is stored now: another tab may have answered since. */
export function recordTry(key: string, id: string, right: boolean): DrillProgress {
  const progress = storageGet<DrillProgress>(key, {});
  const { correct, total } = progress[id] ?? { correct: 0, total: 0 };
  const updated = { ...progress, [id]: { correct: correct + (right ? 1 : 0), total: total + 1 } };
  storageSet(key, updated);
  return updated;
}

export const ACQUIRED = { answers: 3, rate: 80 };

export const isAcquired = (tries: Tries | undefined) =>
  !!tries && tries.correct >= ACQUIRED.answers && tries.correct / tries.total >= ACQUIRED.rate / 100;

/** The share of a sitting kept for the items that are not the weakest. */
const OTHERS = 0.3;

/**
 * The items of one sitting, in any order. Most are those with the fewest right
 * answers. The others come from all the rest, the most often missed first: what
 * is acquired would otherwise never be heard again until everything is.
 */
export function drawDrill<T>(items: T[], triesOf: (item: T) => Tries | undefined, length: number): T[] {
  const known = (item: T) => (isAcquired(triesOf(item)) ? Number.MAX_VALUE : (triesOf(item)?.correct ?? 0));
  const weakestFirst = shuffleArray(items).sort((a, b) => known(a) - known(b));
  const weakest = weakestFirst.splice(0, Math.ceil(length * (1 - OTHERS)));
  const missRate = (item: T) => {
    const { correct, total } = triesOf(item) ?? { correct: 0, total: 0 };
    return (total - correct + 1) / (total + 2);
  };
  return shuffleArray([...weakest, ...shuffleByNeed(weakestFirst, missRate).slice(0, length - weakest.length)]);
}
