"use client";

/* What the listening exercises of both editions share: the run of questions,
   the word that is heard, and the marked copy. */

import { useCallback, useEffect, useRef, useState, type ComponentProps, type KeyboardEvent, type ReactNode } from "react";
import { Speaker } from "@/components/AudioButton";
import { Choice } from "@/components/Choices";
import PageHead from "@/components/PageHead";
import { Thumb } from "@/components/Question";
import { ScoreMark, TopMark } from "@/components/RedPen";
import { cn } from "@/lib/cn";
import { LANGUAGES, type LanguageSegment } from "@/lib/language";
import { initVoices, speak } from "@/lib/tts";

export interface Answer<Q> {
  question: Q;
  picked: string;
  right: boolean;
}

/**
 * The browser's own voices, the last resort of speak(), load late. Asked for as
 * the page opens, they are known by the first word: with none for the language,
 * speak() then says so instead of leaving a silence.
 */
export function useBrowserVoices() {
  useEffect(() => {
    initVoices();
  }, []);
}

/** `draw` makes the questions, at random: mount what calls this in the browser only. */
export function useSitting<Q>(draw: () => Q[]) {
  const [questions, setQuestions] = useState(draw);
  const [answers, setAnswers] = useState<Answer<Q>[]>([]);
  const [index, setIndex] = useState(0);
  const answer: Answer<Q> | undefined = answers[index];

  return {
    index,
    total: questions.length,
    /** Undefined once the last answer has been read: time for the copy. */
    question: questions[index] as Q | undefined,
    upcoming: questions[index + 1] as Q | undefined,
    answer,
    answers,
    pick(picked: string, right: boolean) {
      if (!answer) setAnswers([...answers, { question: questions[index], picked, right }]);
    },
    next: () => setIndex(index + 1),
    again() {
      setQuestions(draw());
      setAnswers([]);
      setIndex(0);
    },
  };
}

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
    <Arrival onKeyDown={onKeyDown} className="page pb-40 md:pt-12">
      {children}
    </Arrival>
  );
}

/** The word to recognise, said as the question appears and again at each press. */
export function Listen({ text, rate, spelt }: { text: string; rate?: number; spelt: string }) {
  const [playing, setPlaying] = useState(true);
  const [silent, setSilent] = useState(false);
  const request = useRef(0);

  const say = useCallback(() => {
    const id = ++request.current;
    speak(text, rate)
      .catch(() => false)
      .then((heard) => {
        if (id !== request.current) return;
        setPlaying(false);
        setSilent(!heard);
      });
  }, [text, rate]);

  useEffect(say, [say]);

  return (
    <>
      <button
        type="button"
        data-reveal=""
        onClick={() => {
          setPlaying(true);
          say();
        }}
        aria-label="Réécouter le mot"
        className="grid size-28 cursor-pointer place-items-center rounded-md bg-spot text-white transition-colors hover:bg-spot-ink md:size-36"
      >
        <Speaker playing={playing} className="size-14 md:size-16" />
      </button>
      {/* Without sound the question cannot be answered: read what it would have said. */}
      {silent && (
        <p role="alert" className="mt-2 text-sm">
          Son indisponible. Tu aurais entendu <strong>{spelt}</strong>
        </p>
      )}
    </>
  );
}

/**
 * An answer that is a drawing. The mark of the verdict has its place from the
 * start: a drawing would shrink to make room for it.
 */
export function DrawnChoice({ state, children, ...choice }: ComponentProps<typeof Choice>) {
  const marked = state === "right" || state === "wrong";
  return (
    <Choice state={state} {...choice}>
      <span className={cn("block", !marked && "mr-9")}>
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

/** The exercise handed back: the grade in red, a table of figures, then the corrections. */
export function MarkedCopy({
  lang,
  right,
  total,
  figures,
  advice,
  onAgain,
  exit,
  children,
}: {
  lang: LanguageSegment;
  right: number;
  total: number;
  figures: [label: ReactNode, value: string][];
  advice?: ReactNode;
  onAgain: () => void;
  exit: ReactNode;
  children: ReactNode;
}) {
  const language = LANGUAGES[lang];
  return (
    <Arrival>
      <PageHead lang={lang} title="Exercice corrigé" sign="phonology" tabs={null} />
      <div className="page">
        <div className="grid gap-x-16 gap-y-10 md:grid-cols-2">
          <div className="flex flex-col items-start gap-8">
            {right === total ? (
              <TopMark language={language} />
            ) : (
              <ScoreMark value={right} total={total} lang={language.contentLang} />
            )}
            {advice && <p className="max-w-[44ch]">{advice}</p>}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <button type="button" onClick={onAgain} className="btn-primary">
                Refaire {total} mots
              </button>
              {exit}
            </div>
          </div>
          <dl className="ruled self-start">
            {figures.map(([label, value], i) => (
              <div key={i} className="flex justify-between gap-6 py-3">
                <dt>{label}</dt>
                <dd className="shrink-0 font-bold tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        {right < total && (
          <section className="mt-14">
            <h2 className="mb-3 text-xl md:text-2xl">{total - right > 1 ? "Les mots à reprendre" : "Le mot à reprendre"}</h2>
            <ul className="ruled">{children}</ul>
          </section>
        )}
      </div>
    </Arrival>
  );
}
