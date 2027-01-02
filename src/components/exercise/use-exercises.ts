"use client";

import { askAgain, isRight, type Answer, type Asked } from "@/lib/exercises";
import { KEYS, stampDay, storageGet, storageSet } from "@/lib/storage";
import { useClientState } from "@/lib/use-client-state";

interface Sitting {
  /** In the order they are asked. */
  questions: Asked[];
  answers: Answer[];
  /** The question it is open at, answered or not. */
  page: number;
  /** Its end is the first of the day. */
  stamped: boolean;
}

const blank = (questions: Asked[]): Sitting => ({ questions, answers: [], page: 0, stamped: false });

/** What the learner answered, by set of exercises, then by question, in the order they were asked. */
type Kept = Record<string, Record<string, string>>;

const kept = () => storageGet<Kept>(KEYS.exercises, {});

const mark = (asked: Asked, given: string): Answer => ({ asked, given, right: isRight(asked, given) });

/** The sitting as it was left: what was answered, then the questions still open. */
function takeUp(questions: Asked[], id?: string): Sitting {
  const given = (id && kept()[id]) || {};
  const answers = Object.keys(given).flatMap((key) => {
    const asked = questions.find((question) => question.id === key);
    return asked ? [mark(asked, given[key])] : [];
  });
  const open = questions.filter((asked) => given[asked.id] === undefined);
  return { ...blank([...answers.map(({ asked }) => asked), ...open]), answers, page: answers.length };
}

/**
 * Any list of questions, answered one by one (ExerciseRunner), then handed back
 * (ExerciseCopy). Under an `id`, the answers are kept: the learner who leaves
 * finds them again.
 */
export function useExercises(
  list: Asked[],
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
  const [{ questions, answers, page, stamped }, setSitting] = useClientState(() => takeUp(list, id), blank(list));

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
      setSitting({ questions, answers: all, page, stamped: last && stampDay() });
      if (last) onEnd?.(all);
    },
    turn() {
      setSitting((sitting) => ({ ...sitting, page: sitting.page + 1 }));
    },
    restart() {
      keep([]);
      setSitting(blank(askAgain(answers)));
    },
  };
}

export type Exercises = ReturnType<typeof useExercises>;
