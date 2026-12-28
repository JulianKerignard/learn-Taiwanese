"use client";

import { useEffect, type RefObject } from "react";
import AudioButton from "@/components/AudioButton";
import { Choice, Choices } from "@/components/Choices";
import Mixed from "@/components/Mixed";
import Question, { Thumb } from "@/components/Question";
import SittingHead from "@/components/SittingHead";
import { cn } from "@/lib/cn";
import { LANGUAGES, langHref, levelName, type LanguageSegment } from "@/lib/language";
import { formatClock } from "@/lib/utils";
import type { MockTest } from "@/types/test";
import AnswerSheet from "./AnswerSheet";
import Passage from "./Passage";
import { isContent, print, sectionName } from "./print";
import type { Attempt } from "./useMockTest";

/** The test under way: one question at a time, the clock, the answer sheet. Nothing is corrected here. */
export default function TestPaper({
  lang,
  test,
  attempt,
  rootRef,
}: {
  lang: LanguageSegment;
  test: MockTest;
  attempt: Attempt;
  rootRef: RefObject<HTMLDivElement | null>;
}) {
  const language = LANGUAGES[lang];
  const { contentLang } = language;
  const { questions, currentIndex, answers, timeRemaining, sheetOpen, goTo, openSheet } = attempt;
  const current = questions[currentIndex];
  const last = currentIndex === questions.length - 1;

  // The digits pick an answer; the arrows turn the page.
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      if (!step || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || !questions[currentIndex + step]) return;
      goTo(currentIndex + step);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [currentIndex, goTo, questions]);

  return (
    <>
      <div className="sticky top-0 z-30">
        <SittingHead
          title={levelName(language, test.level)}
          exit={langHref(lang, "/tests")}
          lang={contentLang}
          aside={
            <div className="flex shrink-0 items-center gap-6">
              {!sheetOpen && (
                <button type="button" onClick={openSheet} className="tap-target cursor-pointer font-semibold underline decoration-1 underline-offset-4 hover:decoration-2 max-lg:hidden">
                  Rendre la copie
                </button>
              )}
              <p className={cn("rounded-sm text-lg font-bold tabular-nums", timeRemaining <= 300 && "bg-white px-2 text-spot-ink")}>
                <span className="sr-only">Temps restant : </span>
                {formatClock(timeRemaining)}
              </p>
            </div>
          }
        >
          {!sheetOpen && (
            <div className="mt-3 max-lg:hidden">
              <AnswerSheet test={test} answers={answers} current={currentIndex} onGo={goTo} variant="head" />
            </div>
          )}
        </SittingHead>
      </div>

      {/* Announced twice, not every second */}
      <p role="status" className="sr-only">
        {timeRemaining <= 60
          ? "Il reste moins d’une minute"
          : timeRemaining <= 300
            ? "Il reste moins de cinq minutes"
            : ""}
      </p>

      <div ref={rootRef} tabIndex={-1} className="page focus-visible:outline-none max-md:pt-5 max-md:pb-32">
        {sheetOpen ? (
          <HandIn test={test} attempt={attempt} />
        ) : (
          <>
            <p role="status" className="mb-4 text-sm text-soft">
              <span className="sr-only">
                Question {currentIndex + 1} sur {questions.length},{" "}
              </span>
              {sectionName(test.sections.find((section) => section.exercises.includes(current))!)}
            </p>
            <PaperQuestion key={current.id} language={language} attempt={attempt} />
            <Thumb className="md:mt-10">
              <div className="flex gap-2.5 md:justify-end">
                <button
                  type="button"
                  onClick={() => goTo(currentIndex - 1)}
                  disabled={currentIndex === 0}
                  className="btn-secondary max-md:px-3.5"
                >
                  <svg viewBox="0 0 24 24" className="size-5 md:hidden" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M14.500 5 7.500 12l7 7" />
                  </svg>
                  <span className="max-md:sr-only">Précédente</span>
                </button>
                <button type="button" onClick={openSheet} className="btn-secondary px-3 tabular-nums max-md:flex-1 lg:hidden">
                  Réponses {answers.size}/{questions.length}
                </button>
                <button type="button" onClick={() => (last ? openSheet() : goTo(currentIndex + 1))} className="btn-primary min-w-32">
                  {last ? "Terminer" : "Suivante"}
                </button>
              </div>
            </Thumb>
          </>
        )}
      </div>
    </>
  );
}

function PaperQuestion({ language, attempt }: { language: (typeof LANGUAGES)[LanguageSegment]; attempt: Attempt }) {
  const { questions, currentIndex, answers, shownOptions, answer } = attempt;
  const current = questions[currentIndex];
  const printed = print(current);
  const given = answers.get(current.id);

  return (
    <Question
      title={
        <span className="flex gap-3">
          <span className="-mt-0.5 grid h-8 min-w-8 shrink-0 place-items-center border border-spot px-1 text-base text-spot tabular-nums">
            {currentIndex + 1}
          </span>
          <span className="min-w-0">
            <Mixed>{printed.ask}</Mixed>
          </span>
        </span>
      }
      answer={
        <Choices>
          {(shownOptions.get(current.id) ?? []).map((option, i) => (
            <Choice
              key={option}
              digit={i + 1}
              state={given === option ? "picked" : "idle"}
              lang={isContent(language, option) ? language.contentLang : undefined}
              onClick={() => answer(option)}
            >
              {option}
            </Choice>
          ))}
        </Choices>
      }
    >
      {current.type === "listen" ? (
        <AudioButton
          text={current.question}
          size="lg"
          className="size-28 bg-spot text-white ring-0 hover:bg-spot-ink md:size-36 [&_svg]:size-14"
        />
      ) : (
        <Passage printed={printed} answer={current.type === "fill-blank" ? given : undefined} language={language} />
      )}
      {printed.hint && (
        <details>
          <summary className="link tap-target w-fit list-none [&::-webkit-details-marker]:hidden">Voir l’indice</summary>
          <p className="mt-2 max-w-[62ch]">
            <Mixed>{printed.hint}</Mixed>
          </p>
        </details>
      )}
    </Question>
  );
}

/** The answer sheet on its own: a last look before handing in. */
function HandIn({ test, attempt }: { test: MockTest; attempt: Attempt }) {
  const { questions, currentIndex, answers, goTo, handleSubmit } = attempt;
  const firstEmpty = questions.findIndex((ex) => !answers.has(ex.id));
  const unanswered = questions.filter((ex) => !answers.has(ex.id)).length;

  return (
    <>
      <h2 className="text-xl md:text-2xl">Ta feuille de réponses</h2>
      <p role="alert" className="mt-2 max-w-[62ch]">
        {unanswered === 0
          ? "Toutes les questions ont une réponse. Une fois la copie rendue, tu ne pourras plus rien changer."
          : unanswered === 1
            ? "Une question n’a pas de réponse : elle sera comptée fausse."
            : `${unanswered} questions n’ont pas de réponse : elles seront comptées fausses.`}
      </p>
      <button type="button" onClick={() => goTo(currentIndex)} className="link tap-target mt-2">
        Revenir à la question {currentIndex + 1}
      </button>
      <div className="mt-8">
        <AnswerSheet test={test} answers={answers} current={currentIndex} onGo={goTo} variant="page" />
      </div>
      <Thumb className="md:mt-10">
        <div className="flex gap-2.5 max-md:*:flex-1">
          {unanswered === 0 ? (
            <button type="button" autoFocus onClick={handleSubmit} className="btn-primary">
              Rendre la copie
            </button>
          ) : (
            <>
              <button type="button" autoFocus onClick={() => goTo(firstEmpty)} className="btn-primary max-md:px-2">
                Répondre à la {firstEmpty + 1}
              </button>
              <button type="button" onClick={handleSubmit} className="btn-secondary max-md:px-2">
                Rendre ainsi
              </button>
            </>
          )}
        </div>
      </Thumb>
    </>
  );
}
