import { useEffect, useState } from "react";
import { langHref, type LanguageSegment } from "@/lib/language";
import { KEYS, getMistakes, storageSet } from "@/lib/storage";
import type { SM2Card } from "@/types";
import type { Exercise } from "@/types/course";
import type { Learner } from "./learner";
import type { CourseQuestion, QuestionIndex } from "./questions/route";

/** What a sitting asks again at once: the most often missed. */
export const PER_SITTING = 8;

/**
 * A right answer settles the misses counted so far, under a key of its own in
 * the same map: two devices keep the higher of each count, so nothing can be
 * taken away from one. Missed again, the question comes back.
 */
const SETTLED = "settled:";

export function settle(answer: string): void {
  const mistakes = getMistakes();
  storageSet(KEYS.mistakes, { ...mistakes, [SETTLED + answer]: mistakes[answer] ?? 0 });
}

export function unsettled(mistakes: Record<string, number>): [answer: string, times: number][] {
  return Object.entries(mistakes)
    .filter(([answer, times]) => !answer.startsWith(SETTLED) && times > (mistakes[SETTLED + answer] ?? 0))
    .sort(([, a], [, b]) => b - a);
}

/** A question the learner has missed. */
export interface Missed {
  answer: string;
  times: number;
  exercise: Exercise;
  /** None for a word only its card remembers. */
  unitId?: string;
}

/** The exercises of the course by right answer, fetched once per edition. */
const indexes = new Map<LanguageSegment, Promise<QuestionIndex>>();

function loadIndex(lang: LanguageSegment): Promise<QuestionIndex> {
  let index = indexes.get(lang);
  if (!index) {
    index = fetch(langHref(lang, "/progress/questions")).then((res) => (res.ok ? res.json() : Promise.reject(res.status)));
    indexes.set(lang, index);
    index.catch(() => indexes.delete(lang));
  }
  return index;
}

/** What there is to go over again, the most often missed first. null until the questions are there. */
export function useMissed(lang: LanguageSegment, { mistakes, cards, path }: Learner): Missed[] | null {
  const [index, setIndex] = useState<QuestionIndex | null>(null);
  const left = unsettled(mistakes);
  const none = left.length === 0;

  useEffect(() => {
    if (none) return;
    let gone = false;
    loadIndex(lang)
      // Offline, a word can still be asked from its card.
      .catch(() => ({}))
      .then((found) => {
        if (!gone) setIndex(found);
      });
    return () => {
      gone = true;
    };
  }, [lang, none]);

  if (none) return [];
  if (!index) return null;

  const reached = ({ unitId }: CourseQuestion) => unitId === path.currentUnit || path.completedUnits.includes(unitId);
  return left.flatMap(([answer, times]): Missed[] => {
    // Among the exercises that share an answer, one of a unit the learner has reached.
    const asked = index[answer]?.find(reached) ?? index[answer]?.[0];
    if (asked) return [{ answer, times, ...asked }];
    const at = cards.findIndex((card) => card.front === answer);
    return at < 0 ? [] : [{ answer, times, exercise: askCard(cards, at) }];
  });
}

/** For an answer no exercise of the course expects any more: its card, among its neighbours in the pile. */
function askCard(cards: SM2Card[], at: number): Exercise {
  const { front, back } = cards[at];
  const others = [...cards.slice(at + 1), ...cards.slice(0, at)].filter((card) => card.front !== front && card.back !== back);
  return {
    id: front,
    type: "translate",
    question: `Traduis : « ${back} »`,
    options: [front, ...new Set(others.slice(0, 3).map((card) => card.front))],
    correctAnswer: front,
  };
}
