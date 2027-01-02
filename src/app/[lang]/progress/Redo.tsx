"use client";

import { useState } from "react";
import ExerciseSitting from "@/components/exercise/ExerciseSitting";
import { useExercises } from "@/components/exercise/use-exercises";
import PageHead from "@/components/PageHead";
import SittingHead from "@/components/SittingHead";
import { askExercise } from "@/lib/exercises";
import { count } from "@/lib/french";
import { LANGUAGES, type LanguageSegment } from "@/lib/language";
import { useClientState } from "@/lib/use-client-state";
import { PER_SITTING, addMistake, countDueMistakes, markUnitRecalled, settleMistake } from "@/lib/mistakes";
import { shuffleArray } from "@/lib/utils";
import { NOBODY, readLearner, type Learner } from "./learner";
import { missedToday, pastQuestions, useQuestionIndex } from "./mistakes";
import type { QuestionIndex } from "./questions/route";

const TITLE = "Questions à reprendre";

interface Props {
  lang: LanguageSegment;
  onExit: () => void;
}

/** Asks again what was missed, then passed units. It reads for itself what there is to ask: its address can be reloaded. */
export default function Redo({ lang, onExit }: Props) {
  const [learner, , ready] = useClientState(readLearner, NOBODY);
  const index = useQuestionIndex(lang);
  if (!ready || !index) return <SittingHead title={TITLE} exit={onExit} lang={LANGUAGES[lang].contentLang} />;
  return <Sitting lang={lang} index={index} learner={learner} onExit={onExit} />;
}

function Back({ onExit, look }: { onExit: () => void; look: string }) {
  return (
    <button type="button" onClick={onExit} className={look}>
      Voir le bulletin
    </button>
  );
}

function Sitting({ lang, index, learner, onExit }: Props & { index: QuestionIndex; learner: Learner }) {
  const [{ questions, unitOf }] = useState(() => {
    const missed = missedToday(index, learner).slice(0, PER_SITTING);
    const past = pastQuestions(index, learner).slice(0, PER_SITTING - missed.length);
    return {
      // Mixed: where a question comes from would say half of its answer.
      questions: shuffleArray([...missed, ...past].map(({ exercise }) => askExercise(exercise))),
      unitOf: new Map(past.map(({ unitId, exercise }) => [exercise.id, unitId])),
    };
  });
  const exercises = useExercises(questions, {
    onAnswer: ({ asked, right }) => {
      const unit = unitOf.get(asked.id);
      if (unit) markUnitRecalled(unit);
      if (right) settleMistake(asked.answer);
      else addMistake(asked.answer);
    },
  });
  if (questions.length === 0) {
    return (
      <>
        <PageHead lang={lang} title="Rien à reprendre aujourd’hui" sign="progress" tabs={null} />
        <div className="page">
          <Back onExit={onExit} look="btn-primary" />
        </div>
      </>
    );
  }
  return (
    <ExerciseSitting
      lang={lang}
      title={TITLE}
      exercises={exercises}
      exit={onExit}
      above={TITLE}
      sign="progress"
      note={<Left />}
      onward={(look) => <Back onExit={onExit} look={look} />}
    />
  );
}

/** What is still due, once this sitting has taken its share. */
function Left() {
  const [left] = useState(countDueMistakes);
  return left > 0
    ? `Il reste ${count(left, "question")} à reprendre aujourd’hui.`
    : "C’est tout pour aujourd’hui. Une question ratée revient dès demain, une question réussie un peu plus tard.";
}
