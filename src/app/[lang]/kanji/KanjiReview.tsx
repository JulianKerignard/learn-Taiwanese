"use client";

import QuizSitting from "@/components/signs/QuizSitting";
import { NextStep } from "@/components/signs/NextLesson";
import type { useQuiz } from "@/components/signs/useQuiz";
import type { LanguageSegment } from "@/lib/language";
import { NOUN, entryOf, oneMore, redoQuestions, reviewQuestions, type KanjiCourse, type PageLesson } from "./kanji-ui";
import type { KanjiProgress } from "@/types/kanji";

/** The review's name in the URL: Back leaves it, not the page. */
export const REVIEW_VIEW = "revoir";

/** Asked in one go. Past that, the rest waits for the learner to want more. */
const SITTING = 30;
/** Two lines of squares. */
const SHOWN = 10;

/** The kanji due, the most fragile first: how many, then the quiz that goes over them. */
export default function KanjiReview({
  lang,
  course,
  progress,
  due,
  next,
  sitting,
  open,
  onStage,
}: {
  lang: LanguageSegment;
  course: KanjiCourse;
  progress: KanjiProgress;
  due: string[];
  /** The lesson to take after it. */
  next: PageLesson | undefined;
  sitting: ReturnType<typeof useQuiz>;
  open: (view: string | null) => void;
  onStage: boolean;
}) {
  const inOneGo = Math.min(due.length, SITTING);
  function review() {
    sitting.start(reviewQuestions(due.slice(0, SITTING), course, progress, Math.random));
    open(REVIEW_VIEW);
  }
  const lesson = next && { label: `Leçon ${next.number}\u00a0: ${next.unitTitle}`, onClick: () => open(next.unitId) };

  if (onStage) {
    const leave = { label: "Terminer", onClick: () => open(null) };
    return (
      <QuizSitting
        sitting={sitting}
        title="Kanji à revoir"
        copyTitle="Révision terminée"
        ask={(id) => oneMore(id, course, progress, Math.random)}
        onExit={() => open(null)}
        lang={lang}
        head="kanji"
        noun={NOUN}
        signs={course.kanji.map((card) => entryOf(card, course.words))}
        progress={progress}
        actions={() =>
          due.length > 0 ? [{ label: due.length > 1 ? `Revoir les ${inOneGo} suivants` : "Revoir le suivant", onClick: review }, leave]
          : lesson ? [leave, { ...lesson, label: "Apprendre de nouveaux kanji" }]
          : [leave]
        }
        onRedo={(ids) => sitting.start(redoQuestions(ids, course, progress, Math.random))}
      />
    );
  }

  return (
    <NextStep
      above="Avant d’en apprendre d’autres"
      title={`${due.length} kanji à revoir`}
      text={`Retrouve-les avant de les oublier.${due.length > SITTING ? ` Les ${SITTING} plus fragiles d’abord.` : ""}`}
      signs={due.slice(0, SHOWN).map((char) => ({ id: char, text: char }))}
      progress={progress}
      action={
        <div className="grid justify-items-start gap-4 max-md:justify-items-stretch">
          <button type="button" onClick={review} className="btn-primary">
            {due.length > 1 ? `Revoir ${inOneGo} kanji` : "Revoir ce kanji"}
          </button>
          {lesson && (
            <button type="button" onClick={lesson.onClick} className="link tap-target justify-self-start text-left text-sm">
              {lesson.label}
            </button>
          )}
        </div>
      }
    />
  );
}
