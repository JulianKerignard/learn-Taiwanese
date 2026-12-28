"use client";

import { isRight, type Answer, type Asked } from "@/lib/exercises";
import { KEYS, stampDay, storageGet, storageSet } from "@/lib/storage";
import { useClientState } from "@/lib/use-client-state";

interface Sitting {
  answers: Answer[];
  /** The question it is open at, answered or not. */
  page: number;
  /** Its end is the first of the day. */
  stamped: boolean;
}

const BLANK: Sitting = { answers: [], page: 0, stamped: false };

/** What the learner answered, by set of exercises, then by question. */
type Kept = Record<string, Record<string, string>>;

const kept = () => storageGet<Kept>(KEYS.exercises, {});

const mark = (asked: Asked, given: string): Answer => ({ asked, given, right: isRight(asked, given) });

/** The sitting as it was left, up to its first open question. */
function takeUp(questions: Asked[], id?: string): Sitting {
  const given = (id && kept()[id]) || {};
  const open = questions.findIndex((asked) => given[asked.id] === undefined);
  const answers = questions.slice(0, open < 0 ? questions.length : open).map((asked) => mark(asked, given[asked.id]));
  return { ...BLANK, answers, page: answers.length };
}

/**
 * Any list of questions, answered one by one (ExerciseRunner), then handed back
 * (ExerciseCopy). Under an `id`, the answers are kept: the learner who leaves
 * finds them again.
 */
export function useExercises(
  questions: Asked[],
  {
    id,
    onAnswer,
    onEnd,
  }: {
    id?: string;
    onAnswer?: (answer: Answer) => void;
    /** With the last answer, once the day is stamped: what the sitting earns is saved before anyone can leave. */
    onEnd?: (answers: Answer[]) => void;
  } = {}
) {
  const [{ answers, page, stamped }, setSitting] = useClientState(() => takeUp(questions, id), BLANK);

  function keep(all: Answer[]) {
    if (id) storageSet<Kept>(KEYS.exercises, { ...kept(), [id]: Object.fromEntries(all.map(({ asked, given }) => [asked.id, given])) });
  }

  return {
    questions,
    answers,
    page,
    stamped,
    /** The last answer has been read over. */
    done: questions.length > 0 && page >= questions.length,
    answer(given: string) {
      const answer = mark(questions[page], given);
      const all = [...answers, answer];
      const last = all.length === questions.length;
      keep(all);
      onAnswer?.(answer);
      setSitting({ answers: all, page, stamped: last && stampDay() });
      if (last) onEnd?.(all);
    },
    turn() {
      setSitting((sitting) => ({ ...sitting, page: sitting.page + 1 }));
    },
    restart() {
      keep([]);
      setSitting(BLANK);
    },
  };
}

export type Exercises = ReturnType<typeof useExercises>;
