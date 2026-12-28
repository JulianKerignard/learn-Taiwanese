"use client";

import { useEffect, type RefObject } from "react";
import { Choice, Choices } from "@/components/Choices";
import Listen from "@/components/Listen";
import Mixed from "@/components/Mixed";
import Question, { Thumb } from "@/components/Question";
import SittingHead from "@/components/SittingHead";
import { cn } from "@/lib/cn";
import { LANGUAGES, langHref, levelName, type LanguageSegment } from "@/lib/language";
import { prefetchSpeech, stopSpeech } from "@/lib/tts";
import { formatClock } from "@/lib/utils";
import type { MockTest } from "@/types/test";
import AnswerSheet from "./AnswerSheet";
import { shuffledOptions } from "./mark";
import Passage from "./Passage";
import { isContent, print, sectionName } from "./print";
import type { Attempt } from "./useMockTest";
import Words, { breaks } from "./Words";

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

  // The digits pick an answer; the arrows turn the page.
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      if (
        !step ||
        sheetOpen ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        event.shiftKey ||
        !questions[currentIndex + step]
      )
        return;
      goTo(currentIndex + step);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [currentIndex, goTo, questions, sheetOpen]);

  // What is about to be heard is fetched while this question is being answered.
  const upcoming = questions[currentIndex + 1];
  const toHear = upcoming?.type === "listen" ? upcoming.question : null;
  useEffect(() => {
    if (toHear) prefetchSpeech([toHear]);
  }, [toHear]);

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
                <button
                  type="button"
                  onClick={openSheet}
                  className="tap-target cursor-pointer font-semibold underline decoration-1 underline-offset-4 hover:decoration-2 max-lg:hidden"
                >
                  Rendre la copie
                </button>
              )}
              <p
                className={cn("rounded-sm text-lg font-bold tabular-nums", timeRemaining <= 300 && "bg-white px-2 text-spot-ink")}
              >
                <span className="sr-only">Temps restant&nbsp;:{" "}</span>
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
        {timeRemaining <= 60 ? "Il reste moins d’une minute" : timeRemaining <= 300 ? "Il reste moins de cinq minutes" : ""}
      </p>

      <div ref={rootRef} tabIndex={-1} className="page focus-visible:outline-none max-md:pt-5 max-md:pb-32">
        {sheetOpen ? (
          <HandIn test={test} attempt={attempt} />
        ) : (
          <>
            {/* On a wide screen, the strip already says where this is. */}
            <p role="status" className="mb-4 text-sm text-soft lg:sr-only">
              <span className="sr-only">
                Question {currentIndex + 1} sur {questions.length},{" "}
              </span>
              {sectionName(test.sections.find((section) => section.exercises.includes(current))!)}
            </p>
            <PaperQuestion lang={contentLang} attempt={attempt} />
          </>
        )}
      </div>
    </>
  );
}

function PaperQuestion({ lang, attempt }: { lang: string; attempt: Attempt }) {
  const { questions, currentIndex, answers, seed, answer } = attempt;
  const current = questions[currentIndex];
  const printed = print(current, questions);
  const given = answers.get(current.id);

  return (
    <Question
      title={
        <span className="flex gap-3">
          <span className="shrink-0 text-spot tabular-nums">{currentIndex + 1}</span>
          <span className="min-w-0">
            <Mixed>{printed.ask}</Mixed>
          </span>
        </span>
      }
      answer={
        <>
          <Choices>
            {shuffledOptions(current, seed + currentIndex).map((option, i) => (
              <Choice key={option} state={given === option ? "picked" : "idle"} onClick={() => answer(option)}>
                <Option number={i + 1} picked={given === option} lang={lang}>
                  {option}
                </Option>
              </Choice>
            ))}
          </Choices>
          <TurnPage attempt={attempt} />
        </>
      }
    >
      {current.type === "listen" ? (
        <Heard key={current.id} text={current.question} />
      ) : (
        <Passage printed={printed} exercise={current} written={({ id }) => answers.get(id)} lang={lang} />
      )}
    </Question>
  );
}

/** Said as the question appears, and no longer than it stays. */
function Heard({ text }: { text: string }) {
  useEffect(() => stopSpeech, []);
  return <Listen text={text} spelt={text} />;
}

/** An answer and its number, ringed and filled in with the pen as on the answer sheet of an exam. */
function Option({ number, picked, lang, children }: { number: number; picked: boolean; lang: string; children: string }) {
  const content = isContent(children);
  return (
    <span className="flex items-center gap-4">
      <span
        aria-hidden="true"
        className={cn(
          "grid size-8 shrink-0 place-items-center rounded-full border-[1.5px] tabular-nums transition-colors",
          picked ? "border-spot bg-spot text-white" : "border-soft/60 font-normal text-soft"
        )}
      >
        {number}
      </span>
      <span
        lang={content ? lang : undefined}
        className={cn("min-w-0", content && "chinese text-xl", content && breaks(children))}
      >
        {content ? <Words>{children}</Words> : <Mixed>{children}</Mixed>}
      </span>
    </span>
  );
}

/** Under the answers rather than under the text, so that "Suivante" stays put from one question to the next. */
function TurnPage({ attempt: { questions, currentIndex, answers, goTo, openSheet } }: { attempt: Attempt }) {
  const last = currentIndex === questions.length - 1;
  return (
    <Thumb>
      <div className="flex gap-2 md:justify-end md:gap-2.5">
        <button
          type="button"
          onClick={() => goTo(currentIndex - 1)}
          disabled={currentIndex === 0}
          className="btn-secondary max-md:px-3.5"
        >
          <svg
            viewBox="0 0 24 24"
            className="size-5 md:hidden"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M14.5 5 7.5 12l7 7" />
          </svg>
          <span className="max-md:sr-only">Précédente</span>
        </button>
        <button
          type="button"
          onClick={openSheet}
          className="btn-secondary px-2 whitespace-nowrap tabular-nums max-md:flex-1 max-md:text-sm md:px-5 lg:hidden"
        >
          Réponses {answers.size} / {questions.length}
        </button>
        <button
          type="button"
          onClick={() => (last ? openSheet() : goTo(currentIndex + 1))}
          className="btn-primary min-w-28 md:min-w-32"
        >
          {last ? "Terminer" : "Suivante"}
        </button>
      </div>
    </Thumb>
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
            ? "Une question n’a pas de réponse\u00a0: elle sera comptée fausse."
            : `${unanswered} questions n’ont pas de réponse\u00a0: elles seront comptées fausses.`}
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
                {/* One child: the button puts a gap between its children. */}
                <span>
                  Répondre à la <span className="max-md:hidden">question </span>
                  {firstEmpty + 1}
                </span>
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
