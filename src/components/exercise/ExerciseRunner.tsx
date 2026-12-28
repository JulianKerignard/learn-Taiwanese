"use client";

import { useEffect } from "react";
import ExerciseQuestion from "./ExerciseQuestion";
import type { Exercises } from "./use-exercises";
import { useContentLang } from "@/components/ContentLanguage";
import SittingHead from "@/components/SittingHead";
import Stage from "@/components/signs/Stage";
import { signOf } from "@/lib/exercises";
import { prefetchSpeech } from "@/lib/tts";

/** Ref callback: the answer just pressed is off, or gone, and the focus with it. Reply does the scrolling. */
const focusOnMount = (button: HTMLButtonElement | null) => button?.focus({ preventScroll: true });

/** The questions one at a time, each marked before the next. */
export default function ExerciseRunner({ title, exercises, exit }: { title: string; exercises: Exercises; exit: () => void }) {
  const contentLang = useContentLang();
  const { questions, answers, page } = exercises;
  const asked = questions[page];
  const answer = answers[page];

  useEffect(() => {
    prefetchSpeech([questions[page]?.spoken, questions[page + 1]?.spoken].filter((text): text is string => !!text));
  }, [questions, page]);

  function leave() {
    exit();
    // The sitting takes the focus away with it: back to the view it was opened from.
    requestAnimationFrame(() => document.querySelector<HTMLElement>("[role=tab][aria-selected=true]")?.focus());
  }

  if (!asked) return null;

  return (
    <>
      <SittingHead
        title={title}
        exit={leave}
        written={questions.slice(0, page).map((question) => signOf(question) ?? "・")}
        total={questions.length}
        lang={contentLang}
      />
      <Stage at={page}>
        <p role="status" className="sr-only">
          {answer && (answer.right ? "Bonne réponse" : `Mauvaise réponse. La bonne réponse était\u00a0: ${asked.answer}`)}
        </p>
        <ExerciseQuestion
          key={page}
          asked={asked}
          answer={answer}
          onAnswer={exercises.answer}
          next={
            <button ref={focusOnMount} type="button" data-next="" onClick={exercises.turn} className="btn-primary max-md:w-full">
              {page + 1 === questions.length ? "Voir ma copie" : "Suivant"}
            </button>
          }
        />
      </Stage>
    </>
  );
}
