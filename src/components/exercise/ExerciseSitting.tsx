"use client";

import { useState, type ComponentProps } from "react";
import ExerciseCopy from "./ExerciseCopy";
import ExerciseRunner from "./ExerciseRunner";
import { useExercises } from "./use-exercises";
import type { Asked } from "@/lib/exercises";

type Props = Omit<ComponentProps<typeof ExerciseCopy>, "onAgain"> & {
  /** What the questions are about, over each of them. */
  title: string;
  /** Leaves before the end. */
  exit: () => void;
};

/** Exercises from the first question to the marked copy, whatever list they come from. */
export default function ExerciseSitting({ title, exit, ...copy }: Props) {
  const [missed, setMissed] = useState<Asked[]>();
  if (missed) return <Again {...copy} title={title} questions={missed} exit={() => setMissed(undefined)} />;
  if (copy.exercises.done) return <ExerciseCopy {...copy} onAgain={setMissed} />;
  return <ExerciseRunner title={title} exercises={copy.exercises} exit={exit} />;
}

/** The questions missed, asked again on their own. What the first copy earned stays as it is. */
function Again({ questions, ...sitting }: Omit<Props, "exercises"> & { questions: Asked[] }) {
  return <ExerciseSitting {...sitting} exercises={useExercises(questions)} figures={undefined} />;
}
