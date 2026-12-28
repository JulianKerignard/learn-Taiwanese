"use client";

import type { CSSProperties } from "react";
import AudioButton from "@/components/AudioButton";
import Mixed from "@/components/Mixed";
import { Tick } from "@/components/RedPen";
import { cn } from "@/lib/cn";
import type { LanguageConfig } from "@/lib/language";
import { SKIP_OFFSCREEN } from "@/lib/offscreen";
import type { Exercise } from "@/types/course";
import Passage from "./Passage";
import { isContent, print } from "./print";
import QuestionNumber from "./QuestionNumber";
import Words, { breaks } from "./Words";

/** A question of the corrected copy: what was answered, what was expected, and why. */
export default function Correction({
  exercise,
  questions,
  given,
  language,
}: {
  exercise: Exercise;
  /** Of the whole test: they number each other. */
  questions: Exercise[];
  given: string | undefined;
  language: LanguageConfig;
}) {
  const printed = print(exercise, questions);
  const right = given === exercise.correctAnswer;

  return (
    <li
      id={exercise.id}
      tabIndex={-1}
      className={cn(SKIP_OFFSCREEN, "flex gap-3 py-6")}
      style={{ "--offscreen-size": "13rem" } as CSSProperties}
    >
      <span className="-mt-1.5 shrink-0 font-bold">
        <QuestionNumber number={questions.indexOf(exercise) + 1} missed={!right} />
      </span>
      <div className="flex min-w-0 flex-1 flex-col items-start gap-4">
        {!printed.routine && (
          <p className="font-semibold">
            <Mixed>{printed.ask}</Mixed>
          </p>
        )}
        {exercise.type === "listen" ? (
          <p className="-mt-1 -ml-1.5 flex items-start gap-1.5">
            <AudioButton text={exercise.question} />
            <span className={cn("chinese pt-0.5 text-lg leading-relaxed", breaks(exercise.question))} lang={language.contentLang}>
              <Words>{exercise.question}</Words>
            </span>
          </p>
        ) : (
          <Passage
            printed={printed}
            exercise={exercise}
            written={({ correctAnswer }) => correctAnswer}
            lang={language.contentLang}
            corrected
          />
        )}
        <dl className="grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-x-5 gap-y-2">
          <dt className="text-sm text-soft">Ta réponse</dt>
          <dd className="flex gap-2">
            {given === undefined ? (
              <span className="text-soft">aucune</span>
            ) : (
              <Answer language={language} struck={!right}>
                {given}
              </Answer>
            )}
            {right && <Tick className="size-5 self-center text-pen" />}
          </dd>
          {!right && (
            <>
              <dt className="text-sm text-soft">Il fallait</dt>
              <dd>
                <Answer language={language}>{exercise.correctAnswer}</Answer>
              </dd>
            </>
          )}
        </dl>
        {printed.hint && (
          <p className="text-sm text-soft">
            <Mixed>{printed.hint}</Mixed>
          </p>
        )}
      </div>
    </li>
  );
}

function Answer({ children, language, struck }: { children: string; language: LanguageConfig; struck?: boolean }) {
  const Tag = struck ? "s" : "span";
  const content = isContent(children);
  return (
    <Tag
      lang={content ? language.contentLang : undefined}
      className={cn(
        content ? "chinese text-lg" : "font-semibold",
        content && breaks(children),
        struck && "decoration-pen decoration-2"
      )}
    >
      {content ? <Words>{children}</Words> : <Mixed>{children}</Mixed>}
    </Tag>
  );
}
