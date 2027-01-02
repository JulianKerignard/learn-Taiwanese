"use client";

/* What the listening exercises of both editions share: the run of questions,
   the word that is heard, the answers that are drawings, and the copy at the end. */

import { useEffect, useRef, useState, type ComponentProps, type KeyboardEvent, type ReactNode } from "react";
import { Choice } from "@/components/Choices";
import MarkedCopy, { TO_REDO } from "@/components/MarkedCopy";
import { Thumb } from "@/components/Question";
import { cn } from "@/lib/cn";
import type { LanguageSegment } from "@/lib/language";
import { stampDay } from "@/lib/storage";

export interface Answer<Q> {
  question: Q;
  picked: string;
  right: boolean;
}

/** `draw` makes the questions, at random: mount what calls this in the browser only. */
export function useSitting<Q>(draw: () => Q[]) {
  const [questions, setQuestions] = useState(draw);
  const [answers, setAnswers] = useState<Answer<Q>[]>([]);
  const [index, setIndex] = useState(0);
  const [stamped, setStamped] = useState(false);
  const answer: Answer<Q> | undefined = answers[index];

  return {
    index,
    total: questions.length,
    /** Undefined once the last answer has been read: time for the copy. */
    question: questions[index] as Q | undefined,
    upcoming: questions[index + 1] as Q | undefined,
    answer,
    answers,
    /** Brought to its end, it was the first of the day. */
    stamped,
    pick(picked: string, right: boolean) {
      if (answer) return;
      setAnswers([...answers, { question: questions[index], picked, right }]);
      if (index === questions.length - 1) setStamped(stampDay());
    },
    next: () => setIndex(index + 1),
    /** Another sitting, on other questions. */
    start(others: Q[]) {
      setQuestions(others);
      setAnswers([]);
      setIndex(0);
    },
  };
}

/** "3 / 5". */
export const scoreOn = (answers: Answer<unknown>[]) => `${answers.filter(({ right }) => right).length} / ${answers.length}`;

type Sitting<Q> = ReturnType<typeof useSitting<Q>>;

/** A view that replaces another starts at its top, and takes the focus: the button that led here is gone. */
export function Arrival({ className, ...props }: ComponentProps<"div">) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    window.scrollTo(0, 0);
    root.current?.focus({ preventScroll: true });
  }, []);
  return <div ref={root} tabIndex={-1} className={cn("focus-visible:outline-none", className)} {...props} />;
}

/** One question, keyed by its number. Space says the word again, from wherever no control has the focus. */
export function Stage({ children }: { children: ReactNode }) {
  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget || (event.key !== " " && event.key !== "Enter")) return;
    event.preventDefault();
    event.currentTarget.querySelector<HTMLButtonElement>("[data-reveal]")?.click();
  }

  return (
    <Arrival onKeyDown={onKeyDown} className="page max-md:pt-6 max-md:pb-40">
      {children}
    </Arrival>
  );
}

/**
 * On the grid that holds a Listen: what is written when there is no sound takes
 * the whole width, under the rest. In the column of the speaker it would push
 * the drawing aside, and the answers off the screen.
 */
export const SOUNDLESS =
  "[&>[role=alert]]:col-span-full [&>[role=alert]]:row-start-3 [&>[role=alert]]:pt-2 [&>[role=alert]]:text-sm";

/**
 * An answer that is a drawing. Marked, it is black: a red melody in the green
 * frame of the right answer would say two things. The mark of the verdict has
 * its place from the start: the drawing would shrink to make room for it.
 */
export function DrawnChoice({ state, children, ...choice }: ComponentProps<typeof Choice>) {
  const marked = state === "right" || state === "wrong";
  return (
    <Choice state={state} {...choice}>
      <span className={cn("block", marked ? "text-ink" : "mr-9")}>
        <span className="block [container-type:inline-size]">{children}</span>
      </span>
    </Choice>
  );
}

export function Next({ last, onClick }: { last: boolean; onClick: () => void }) {
  return (
    <Thumb>
      <button type="button" autoFocus onClick={onClick} className="btn-primary max-md:w-full">
        {last ? "Voir le résultat" : "Mot suivant"}
      </button>
    </Thumb>
  );
}

/** What was answered by mistake, crossed out in red. The right answer stands beside it, in black. */
export function Struck({ children }: { children: ReactNode }) {
  return (
    <del className="decoration-pen decoration-2">
      <span className="sr-only">Ta réponse&nbsp;:{" "}</span>
      {children}
    </del>
  );
}

/** The exercise handed back: the words missed, a sitting on them alone, and the way out. */
export function EarCopy<Q>({
  lang,
  above,
  sitting: { answers, stamped, start },
  retry,
  draw,
  note,
  figures,
  exit,
  children,
}: {
  lang: LanguageSegment;
  /** What it was the exercise of. */
  above: string;
  sitting: Sitting<Q>;
  /** The questions missed, ready to be asked again. */
  retry: (missed: Q[]) => Q[];
  /** Other questions. */
  draw: () => Q[];
  note?: ReactNode;
  figures: [label: ReactNode, value: string][];
  exit: { label: string; onClick: () => void };
  /** One correction. */
  children: (answer: Answer<Q>) => ReactNode;
}) {
  const missed = answers.filter((answer) => !answer.right);
  const right = answers.length - missed.length;
  const redo = right / answers.length < TO_REDO;
  const leave = (
    <button type="button" onClick={exit.onClick} className={cn("text-balance", redo ? "btn-secondary" : "btn-primary")}>
      {exit.label}
    </button>
  );
  return (
    <MarkedCopy
      lang={lang}
      title={redo ? "Exercice à refaire" : "Exercice réussi"}
      above={above}
      sign="phonology"
      right={right}
      total={answers.length}
      stamped={stamped}
      note={note}
      figures={figures}
      actions={
        <>
          {!redo && leave}
          <button
            type="button"
            onClick={() => start(missed.length ? retry(missed.map((answer) => answer.question)) : draw())}
            className={cn("text-balance", redo ? "btn-primary" : "btn-secondary")}
          >
            {missed.length > 1 ? `Reprendre ces ${missed.length} mots` : missed.length ? "Reprendre ce mot" : "D’autres mots"}
          </button>
          {redo && leave}
        </>
      }
    >
      {missed.length > 0 && (
        <section>
          <h2 className="mb-3 text-xl md:text-2xl">{missed.length > 1 ? "Les mots à reprendre" : "Le mot à reprendre"}</h2>
          <ul className="ruled">{missed.map(children)}</ul>
        </section>
      )}
    </MarkedCopy>
  );
}
