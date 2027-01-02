// What the learner got wrong in the exercises, and when to ask it again.
//
// One map for everything, text → number, and two devices keep the higher number
// of each entry: an entry may only grow. Besides the answers and how often each
// was missed, it holds, under the prefix that older versions of the app skip:
//   settled:<answer>        the misses made up for
//   settled:recall:<answer> how far the answer is on its way back (Recall)
//   settled:unit:<unit>     the day a passed unit was last asked again

import { getPathProgress } from "@/lib/progress";
import { KEYS, storageGet, storageSet } from "@/lib/storage";
import type { PathProgress } from "@/types/course";

export type Mistakes = Record<string, number>;

export const SETTLED = "settled:";
const RECALL = `${SETTLED}recall:`;
const UNIT = `${SETTLED}unit:`;

/** Days before a missed question comes back, then after each right answer. Past the last one, it is known. */
export const WAITS = [1, 3, 7];

/** The most a sitting asks again at once. */
export const PER_SITTING = 8;
/** What a passed unit is asked again each time. */
export const PER_UNIT = 2;
/** Days before a passed unit is asked again. */
const UNIT_WAIT = 7;
/** For a unit passed before its day was kept. */
const OLD_UNIT_WAIT = 30;

export function getMistakes(): Mistakes {
  return storageGet<Mistakes>(KEYS.mistakes, {});
}

/** The learner's calendar day, as a number. */
const dayOf = (date: Date) => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000;

interface Recall {
  /** The misses it makes up for: one more, and it starts again. */
  times: number;
  /** Right answers so far, each on a day it was due. */
  step: number;
  /** When it was last answered. 0, a mistake made before days were kept: it is due. */
  day: number;
}

// Packed into one number, which grows with every miss, then every step: the
// device that is further ahead wins whole.
const DAYS = 1e5;
const STEPS = 10;
const pack = ({ times, step, day }: Recall) => (times * STEPS + step) * DAYS + day;

function recallOf(mistakes: Mistakes, answer: string): Recall {
  const packed = mistakes[RECALL + answer] ?? 0;
  const steps = Math.floor(packed / DAYS);
  const times = mistakes[answer];
  // Missed since on a device that keeps no days.
  if (Math.floor(steps / STEPS) !== times) return { times, step: 0, day: 0 };
  return { times, step: steps % STEPS, day: packed % DAYS };
}

const isOwed = ({ step, day }: Recall, now: Date) => dayOf(now) >= day + (WAITS[step] ?? 0);

/** A miss: the question comes back from tomorrow on. */
export function addMistake(answer: string, now = new Date()): void {
  const data = getMistakes();
  const times = (data[answer] || 0) + 1;
  data[answer] = times;
  data[RECALL + answer] = pack({ times, step: 0, day: dayOf(now) });
  storageSet(KEYS.mistakes, data);
}

/**
 * A right answer to a question that was missed takes it a step further, if it
 * was due: the same day, it only says that the correction has just been read.
 */
export function settleMistake(answer: string, now = new Date()): void {
  const data = getMistakes();
  if (!isUnsettled(data, answer)) return;
  const recall = recallOf(data, answer);
  if (!isOwed(recall, now)) return;
  const step = recall.step + 1;
  if (step < WAITS.length) data[RECALL + answer] = pack({ ...recall, step, day: dayOf(now) });
  else data[SETTLED + answer] = recall.times;
  storageSet(KEYS.mistakes, data);
}

/** Drops the mistakes nothing can ask again: an answer the course no longer expects would be owed for ever. */
export function forgetMistakes(canAsk: (answer: string) => boolean): void {
  const data = getMistakes();
  const lost = unsettled(data).filter(([answer]) => !canAsk(answer));
  if (lost.length === 0) return;
  for (const [answer, times] of lost) data[SETTLED + answer] = times;
  storageSet(KEYS.mistakes, data);
}

const isUnsettled = (mistakes: Mistakes, answer: string) =>
  !answer.startsWith(SETTLED) && mistakes[answer] > (mistakes[SETTLED + answer] ?? 0);

/** Answers missed and not known yet, due or not, the most often missed first. */
export function unsettled(mistakes: Mistakes): [answer: string, times: number][] {
  return Object.entries(mistakes)
    .filter(([answer]) => isUnsettled(mistakes, answer))
    .sort(([, a], [, b]) => b - a);
}

/** Those to ask again today. */
export const dueMistakes = (mistakes: Mistakes, now = new Date()) =>
  unsettled(mistakes).filter(([answer]) => isOwed(recallOf(mistakes, answer), now));

/** How many of them are worth asking again today. */
export const countDueMistakes = (): number => dueMistakes(getMistakes()).length;

/** A passed unit has been asked again. */
export function markUnitRecalled(unitId: string, now = new Date()): void {
  const data = getMistakes();
  data[UNIT + unitId] = dayOf(now);
  storageSet(KEYS.mistakes, data);
}

/**
 * The passed units to ask again today, the most overdue first. Each waits a
 * week, then as long again as it has already been kept: 7 days after it was
 * passed, then 14, 28, 56… Once one has been asked, the day has had its share.
 */
export function unitsToRecall({ completedUnits, completedOn = {} }: PathProgress, mistakes: Mistakes, now = new Date()): string[] {
  const today = dayOf(now);
  if (completedUnits.some((id) => mistakes[UNIT + id] === today)) return [];
  return completedUnits
    .map((id) => {
      const passed = completedOn[id] ? Date.parse(completedOn[id]) / 86_400_000 : 0;
      const recalled = mistakes[UNIT + id] ?? 0;
      const wait = !recalled ? UNIT_WAIT : passed ? Math.max(UNIT_WAIT, recalled - passed) : OLD_UNIT_WAIT;
      return { id, late: (today - (recalled || passed)) / wait };
    })
    .filter(({ late }) => late >= 1)
    .sort((a, b) => b.late - a.late)
    .slice(0, PER_SITTING / PER_UNIT)
    .map(({ id }) => id);
}

/** How many questions the sitting of the progress page (`/progress#refaire`) asks now: what was missed, then passed units in the room left. */
export function countToRedo(mistakes = getMistakes(), path = getPathProgress(), now = new Date()): number {
  return Math.min(PER_SITTING, dueMistakes(mistakes, now).length + unitsToRecall(path, mistakes, now).length * PER_UNIT);
}
