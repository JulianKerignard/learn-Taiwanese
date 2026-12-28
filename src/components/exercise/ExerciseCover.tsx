"use client";

import type { CSSProperties, ReactNode } from "react";
import { STRUCK } from "./Reply";
import type { Exercises } from "./use-exercises";
import { useContentLang } from "@/components/ContentLanguage";
import { Stamp } from "@/components/RedPen";
import { cn } from "@/lib/cn";
import { signOf } from "@/lib/exercises";
import { LANGUAGES, type LanguageSegment } from "@/lib/language";

/** Before the sitting: the squares to fill in, and what the questions practise. */
export default function ExerciseCover({ exercises, title, children }: { exercises: Exercises; title: string; children: ReactNode }) {
  const { questions } = exercises;
  const skills = new Map<string, number>();
  for (const { skill } of questions) skills.set(skill, (skills.get(skill) ?? 0) + 1);
  return (
    <div className="grid gap-x-16 gap-y-10 md:grid-cols-2">
      <div className="flex flex-col items-start gap-5">
        <AnswerLine exercises={exercises} />
        <h2 className="text-2xl md:text-3xl">{title}</h2>
        {children}
      </div>
      <dl className="ruled self-start">
        {[...skills].map(([skill, count]) => (
          <div key={skill} className="flex justify-between gap-6 py-3">
            <dt>{skill}</dt>
            <dd className="font-bold tabular-nums">{count}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** One square per question, written in as they are answered; a miss is crossed out. */
function AnswerLine({ exercises: { questions, answers } }: { exercises: Exercises }) {
  const contentLang = useContentLang();
  const perLine = Math.min(questions.length, 10);
  return (
    <span aria-hidden="true" lang={contentLang} className="squares-fit block">
      <span
        className="squares flex-wrap"
        style={{ "--n": perLine, "--size": "4rem", width: `calc(var(--cell) * ${perLine} + 1px)` } as CSSProperties}
      >
        {questions.map((question, i) => (
          <span key={question.id} className={cn(answers[i] && !answers[i].right && STRUCK)}>
            {answers[i] && signOf(question)}
          </span>
        ))}
      </span>
    </span>
  );
}

/** What leads to the exercises, at the foot of a lesson and on their cover. */
export function Invitation({
  lang,
  exercises,
  done,
  fresh,
  note,
  locked,
  onOpen,
  children,
}: {
  lang: LanguageSegment;
  exercises: Exercises;
  /** What the teacher's seal says, once it is there. */
  done?: string;
  /** It has just been earned. */
  fresh?: boolean;
  /** The best grade, or what it takes to pass. */
  note?: string;
  /** Something else comes first. */
  locked?: boolean;
  /** Opens the sitting, or the copy it ended on. */
  onOpen: () => void;
  /** The other way on: the main one, once the exercises are done. */
  children?: ReactNode;
}) {
  const { marks, contentLang } = LANGUAGES[lang];
  const { answers, page } = exercises;
  const label =
    answers.length > 0 && !exercises.done
      ? `Reprendre à la question ${page + 1}`
      : done || exercises.done
        ? "Refaire les exercices"
        : locked
          ? "Faire quand même les exercices"
          : "Commencer les exercices";

  function start() {
    if (exercises.done) exercises.restart();
    onOpen();
  }

  return (
    <div className="flex flex-col items-start gap-5">
      {done ? (
        <div className="flex items-center gap-5">
          <Stamp char={marks.stamp} lang={contentLang} size="4rem" fresh={fresh} className="shrink-0" />
          <div>
            <p id="verdict" tabIndex={-1} className="text-lg font-bold focus-visible:outline-none">
              {done}
            </p>
            {note && <p>{note}</p>}
          </div>
        </div>
      ) : (
        note && <p className="max-w-[62ch]">{note}</p>
      )}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        {done && children}
        <button type="button" onClick={start} className={done || locked ? "btn-secondary" : "btn-primary"}>
          {label}
        </button>
        {exercises.done && (
          <button type="button" onClick={onOpen} className="link tap-target">
            Revoir ma copie
          </button>
        )}
        {!done && children}
      </div>
    </div>
  );
}
