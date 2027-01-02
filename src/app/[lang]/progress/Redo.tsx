"use client";

import { useState } from "react";
import ExerciseCopy from "@/components/exercise/ExerciseCopy";
import ExerciseRunner from "@/components/exercise/ExerciseRunner";
import { useExercises } from "@/components/exercise/use-exercises";
import PageHead from "@/components/PageHead";
import SittingHead from "@/components/SittingHead";
import { askExercise } from "@/lib/exercises";
import { count } from "@/lib/french";
import { LANGUAGES, type LanguageSegment } from "@/lib/language";
import { useClientState } from "@/lib/use-client-state";
import { addMistake, getMistakes, settleMistake, unsettled } from "@/lib/mistakes";
import { NOBODY, readLearner } from "./learner";
import { PER_SITTING, useMissed, type Missed } from "./mistakes";

const TITLE = "Questions à reprendre";

interface Props {
  lang: LanguageSegment;
  onExit: () => void;
}

/** Asks again what is most often missed. It reads for itself what there is to ask: its address can be reloaded. */
export default function Redo({ lang, onExit }: Props) {
  const [learner, , ready] = useClientState(readLearner, NOBODY);
  const missed = useMissed(lang, learner);
  if (!ready || !missed) return <SittingHead title={TITLE} exit={onExit} lang={LANGUAGES[lang].contentLang} />;
  if (missed.length === 0) {
    return (
      <>
        <PageHead lang={lang} title="Rien à reprendre" sign="progress" tabs={null} />
        <div className="page">
          <Back onExit={onExit} look="btn-primary" />
        </div>
      </>
    );
  }
  return <Sitting lang={lang} missed={missed} onExit={onExit} />;
}

function Back({ onExit, look }: { onExit: () => void; look: string }) {
  return (
    <button type="button" onClick={onExit} className={look}>
      Voir le bulletin
    </button>
  );
}

function Sitting({ lang, missed, onExit }: Props & { missed: Missed[] }) {
  const [questions, setQuestions] = useState(() => missed.slice(0, PER_SITTING).map(({ exercise }) => askExercise(exercise)));
  const exercises = useExercises(questions, {
    onAnswer: ({ asked, right }) => (right ? settleMistake(asked.answer) : addMistake(asked.answer)),
  });
  if (!exercises.done) return <ExerciseRunner title={TITLE} exercises={exercises} exit={onExit} />;
  return (
    <ExerciseCopy
      lang={lang}
      exercises={exercises}
      above={TITLE}
      sign="progress"
      note={<Left missed={missed} />}
      onward={(look) => <Back onExit={onExit} look={look} />}
      onAgain={(again) => {
        setQuestions(again);
        exercises.restart();
      }}
    />
  );
}

/** What the list still holds, once this sitting has settled its share. */
function Left({ missed }: { missed: Missed[] }) {
  const [left] = useState(() => {
    const still = new Set(unsettled(getMistakes()).map(([answer]) => answer));
    return missed.filter(({ answer }) => still.has(answer)).length;
  });
  return left > 0 ? `Il reste ${count(left, "question")} à reprendre.` : "Il n’y a plus rien à reprendre.";
}
