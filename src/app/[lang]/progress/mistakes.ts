import { useEffect, useState } from "react";
import { langHref, type LanguageSegment } from "@/lib/language";
import { PER_UNIT, dueMistakes, forgetMistakes, unitsToRecall, unsettled } from "@/lib/mistakes";
import { getCards } from "@/lib/storage";
import { shuffleArray } from "@/lib/utils";
import type { SM2Card } from "@/types";
import type { Exercise } from "@/types/course";
import type { Learner } from "./learner";
import type { CourseQuestion, QuestionIndex } from "./questions/route";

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
    index = fetch(langHref(lang, "/progress/questions"))
      .then((res): Promise<QuestionIndex> => (res.ok ? res.json() : Promise.reject(res.status)))
      .then((found) => {
        const fronts = new Set(getCards().map((card) => card.front));
        forgetMistakes((answer) => answer in found || fronts.has(answer));
        return found;
      });
    indexes.set(lang, index);
    index.catch(() => indexes.delete(lang));
  }
  return index;
}

/** The exercises of the course by right answer. null until they are there, or while they are not `wanted`. */
export function useQuestionIndex(lang: LanguageSegment, wanted = true): QuestionIndex | null {
  const [index, setIndex] = useState<QuestionIndex | null>(null);
  useEffect(() => {
    if (!wanted) return;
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
  }, [lang, wanted]);
  return index;
}

/** What was missed and is due today, the most often missed first. */
export function missedToday(index: QuestionIndex, { mistakes, cards, path }: Learner): Missed[] {
  const reached = ({ unitId }: CourseQuestion) => unitId === path.currentUnit || path.completedUnits.includes(unitId);
  return dueMistakes(mistakes).flatMap(([answer, times]): Missed[] => {
    // Among the exercises that share an answer, one of a unit the learner has reached.
    const asked = index[answer]?.find(reached) ?? index[answer]?.[0];
    if (asked) return [{ answer, times, ...asked }];
    const at = cards.findIndex((card) => card.front === answer);
    return at < 0 ? [] : [{ answer, times, exercise: askCard(cards, at) }];
  });
}

/** Questions of the passed units whose turn has come. Those already missed have their own. */
export function pastQuestions(index: QuestionIndex, { mistakes, path }: Learner): CourseQuestion[] {
  const missed = new Set(unsettled(mistakes).map(([answer]) => answer));
  const all = shuffleArray(Object.values(index).flat()).filter(({ exercise }) => !missed.has(exercise.correctAnswer));
  return unitsToRecall(path, mistakes).flatMap((id) => all.filter(({ unitId }) => unitId === id).slice(0, PER_UNIT));
}

/** For an answer no exercise of the course expects any more: its card, among its neighbours in the pile. */
function askCard(cards: SM2Card[], at: number): Exercise {
  const { front, back } = cards[at];
  const others = [...cards.slice(at + 1), ...cards.slice(0, at)].filter((card) => card.front !== front && card.back !== back);
  return {
    id: front,
    type: "translate",
    question: `Traduis\u00a0: «\u00a0${back} »`,
    options: [front, ...new Set(others.slice(0, 3).map((card) => card.front))],
    correctAnswer: front,
  };
}
