"use client";

import type { ComponentProps } from "react";
import { resultsOf, type QuizItem } from "./quiz";
import SignCopy from "./SignCopy";
import SignQuiz from "./SignQuiz";
import type { useQuiz } from "./useQuiz";

type Copy = Omit<ComponentProps<typeof SignCopy>, "title" | "results" | "stamped">;

/** A quiz on its own, then its copy. */
export default function QuizSitting({
  sitting: { quiz, stamped, over, change, handIn },
  title,
  copyTitle,
  ask,
  onExit,
  ...copy
}: Copy & {
  sitting: ReturnType<typeof useQuiz>;
  title: string;
  copyTitle: string;
  ask: (id: string) => QuizItem | undefined;
  onExit: () => void;
}) {
  if (over) return <SignCopy {...copy} title={copyTitle} results={resultsOf(quiz)} stamped={stamped} />;
  return <SignQuiz title={title} quiz={quiz} last="Voir ma copie" ask={ask} onChange={change} onDone={handIn} onExit={onExit} />;
}
