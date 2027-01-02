"use client";

import { useState, type ReactNode } from "react";
import { STRUCK } from "./Reply";
import type { Exercises } from "./use-exercises";
import { useContentLang } from "@/components/ContentLanguage";
import MarkedCopy, { TO_REDO } from "@/components/MarkedCopy";
import Native, { HAND } from "@/components/Native";
import { Inline, PROSE } from "@/components/RichText";
import { AddWords, type Cards } from "@/components/Vocabulary";
import { cn } from "@/lib/cn";
import { BLANK, isNative, missedWords, type Answer, type Asked } from "@/lib/exercises";
import type { LanguageSegment, Sign, SignKey } from "@/lib/language";
import { getCards } from "@/lib/storage";

/** The exercises handed back: the grade, each mistake put right, then going on or doing them again. */
export default function ExerciseCopy({
  lang,
  exercises: { answers, stamped, restart },
  above,
  sign,
  note,
  words,
  figures = [],
  onward,
  onAgain,
}: {
  lang: LanguageSegment;
  exercises: Exercises;
  /** What they are the exercises of. */
  above: ReactNode;
  sign: SignKey | Sign;
  /** What the grade changes. */
  note?: ReactNode;
  /** The words of the lesson: those that were missed can go into the review cards. */
  words?: Cards;
  /** What else it earns. */
  figures?: [label: string, value: string][];
  /** The way on: the main button after a good grade, the other one after a poor grade. */
  onward: (look: string) => ReactNode;
  /** Asks some of them again. */
  onAgain: (questions: Asked[]) => void;
}) {
  const missed = answers.filter((answer) => !answer.right);
  const right = answers.length - missed.length;
  const redo = right / answers.length < TO_REDO;
  const skills = [...new Set(answers.map(({ asked }) => asked.skill))].map((skill): [string, string] => {
    const marked = answers.filter(({ asked }) => asked.skill === skill);
    return [skill, `${marked.filter((answer) => answer.right).length} / ${marked.length}`];
  });
  return (
    <MarkedCopy
      lang={lang}
      title={redo ? "Exercices à refaire" : "Exercices réussis"}
      above={above}
      sign={sign}
      right={right}
      total={answers.length}
      stamped={stamped}
      note={note}
      figures={[...skills, ...figures]}
      actions={
        redo ? (
          <>
            <button type="button" onClick={restart} className="btn-primary">
              Refaire les exercices
            </button>
            {onward("btn-secondary")}
          </>
        ) : (
          <>
            {onward("btn-primary")}
            {missed.length > 0 && (
              <button type="button" onClick={() => onAgain(missed.map(({ asked }) => asked))} className="btn-secondary">
                {missed.length > 1 ? `Refaire ces ${missed.length} questions` : "Refaire cette question"}
              </button>
            )}
          </>
        )
      }
    >
      {missed.length > 0 && (
        <section>
          <h2 className="mb-3 text-xl md:text-2xl">{missed.length > 1 ? "Les réponses à revoir" : "La réponse à revoir"}</h2>
          <ul className="ruled">
            {missed.map((answer) => (
              <Mistake key={answer.asked.id} answer={answer} />
            ))}
          </ul>
          {words && <MissedWords missed={missed.map(({ asked }) => asked)} cards={words} />}
        </section>
      )}
    </MarkedCopy>
  );
}

/** The words behind the mistakes that no card brings back yet. */
function MissedWords({ missed, cards }: { missed: Asked[]; cards: Cards }) {
  const contentLang = useContentLang();
  const [words] = useState(() => {
    const known = new Set(getCards().map((card) => card.front));
    return missedWords(missed, cards.words).filter(({ term }) => !known.has(term));
  });
  if (words.length === 0) return null;
  return (
    <div className="mt-8">
      <h3 className="text-lg">{words.length > 1 ? "Les mots à retenir" : "Le mot à retenir"}</h3>
      <p lang={contentLang} className={cn(HAND, "mt-1 mb-4 text-xl")}>
        {words.map(({ term }) => term).join("、")}
      </p>
      <AddWords {...cards} words={words} look="btn-secondary" />
    </div>
  );
}

/** What was asked, what was answered, struck out, and what was expected beside it. */
function Mistake({ answer: { asked, given } }: { answer: Answer }) {
  const contentLang = useContentLang();
  const { title, subject, spoken, context, answer, hint } = asked;
  const about = subject ?? spoken ?? context;
  return (
    <li className="py-4">
      <div className={cn("text-sm text-soft", PROSE)}>
        {/* "Traduis" goes without saying once it is done; a question does not. */}
        {(!about || /[?？]$/.test(title)) && (
          <p>
            <Inline>{title}</Inline>
          </p>
        )}
        {about && (
          <p>
            <Inline>{about.replace(new RegExp(`(?:${BLANK.source})(?: ?\\.$)?`, "g"), "…")}</Inline>
          </p>
        )}
      </div>
      <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 wrap-anywhere">
        {given && (
          <span lang={isNative(given) ? contentLang : undefined} className={cn(isNative(given) && [HAND, "text-xl"])}>
            <del className={STRUCK}>
              <Inline>{given}</Inline>
            </del>
          </span>
        )}
        <ins className="font-semibold no-underline">{isNative(answer) ? <Native native={answer} /> : <Inline>{answer}</Inline>}</ins>
      </div>
      {hint && (
        <p className={cn("mt-1.5 text-sm", PROSE)}>
          <Inline>{hint}</Inline>
        </p>
      )}
    </li>
  );
}
