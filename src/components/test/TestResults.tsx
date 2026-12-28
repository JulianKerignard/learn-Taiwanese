"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import MarkedCopy, { TO_REDO } from "@/components/MarkedCopy";
import { ScoreMark, TopMark } from "@/components/RedPen";
import Tabs from "@/components/Tabs";
import { cn } from "@/lib/cn";
import { count, fullDate } from "@/lib/french";
import { LANGUAGES, langHref, levelName, type LanguageSegment } from "@/lib/language";
import { layOutEverything } from "@/lib/offscreen";
import type { TestCopy } from "@/lib/test-storage";
import { formatDuration, localDayKey } from "@/lib/utils";
import type { MockTest } from "@/types/test";
import Correction from "./Correction";
import { markCopy, passingCount } from "./mark";
import PassSeal from "./PassSeal";
import { sectionName } from "./print";
import QuestionNumber from "./QuestionNumber";
import type { Attempt } from "./useMockTest";

/** The corrected copy: the grade and the seal, the mistakes, then the sections with their numbers. */
export default function TestResults({
  lang,
  test,
  copy,
  attempt: { questions, stamped, closeCopy },
}: {
  lang: LanguageSegment;
  test: MockTest;
  copy: TestCopy;
  attempt: Attempt;
}) {
  const language = LANGUAGES[lang];
  const answers = new Map(copy.answers);
  const { totalCorrect, totalQuestions, percentage, passed, sectionResults } = markCopy(test, answers);
  const missed = questions.filter((ex) => answers.get(ex.id) !== ex.correctAnswer);
  const [shown, setShown] = useState<"missed" | "all">(missed.length > 0 ? "missed" : "all");
  const redo = totalCorrect / totalQuestions < TO_REDO;

  const again = (
    <button key="again" type="button" onClick={closeCopy} className={cn(redo ? "btn-primary" : "btn-secondary", "max-md:px-2")}>
      Refaire l’épreuve
    </button>
  );
  const back = (
    <Link key="back" href={langHref(lang, "/tests")} className={cn(redo ? "btn-secondary" : "btn-primary", "max-md:px-2")}>
      Retour aux tests
    </Link>
  );

  /** The mistakes are in both lists: no tab to change. */
  function goToCorrection(id: string) {
    layOutEverything();
    const row = document.getElementById(id);
    row?.scrollIntoView();
    row?.focus({ preventScroll: true });
  }

  const sections = test.sections.map((section, i): [ReactNode, ReactNode] => [
    <div key={section.id}>
      <p>{sectionName(section)}</p>
      <ul className="mt-1 -ml-2.5 flex flex-wrap text-soft">
        {section.exercises.map((exercise) => {
          const number = questions.indexOf(exercise) + 1;
          return (
            <li key={exercise.id}>
              {missed.includes(exercise) ? (
                <button
                  type="button"
                  onClick={() => goToCorrection(exercise.id)}
                  aria-label={`Question ${number}\u00a0: voir la correction`}
                  className="block cursor-pointer rounded-full font-bold text-ink transition-colors hover:bg-wash"
                >
                  <QuestionNumber number={number} missed />
                </button>
              ) : (
                <QuestionNumber number={number} missed={false} />
              )}
            </li>
          );
        })}
      </ul>
    </div>,
    `${sectionResults[i].correct} / ${sectionResults[i].total}`,
  ]);

  return (
    <MarkedCopy
      lang={lang}
      title="Copie corrigée"
      above={`${levelName(language, test.level)}, le ${fullDate(localDayKey(new Date(copy.date)))}`}
      sign="tests"
      right={totalCorrect}
      total={totalQuestions}
      mark={
        <div className="flex items-center gap-6 md:gap-10">
          {missed.length > 0 ? (
            <ScoreMark value={totalCorrect} total={totalQuestions} lang={language.contentLang} />
          ) : (
            <TopMark language={language} />
          )}
          {passed && <PassSeal lang={language.contentLang} size="clamp(2.5rem, 12vw, 3.25rem)" fresh />}
        </div>
      }
      stamped={stamped}
      note={
        <div className="flex flex-col gap-3">
          {copy.timeUsedSeconds >= test.timeLimitMinutes * 60 && (
            <p>Temps écoulé&nbsp;: la copie a été ramassée avec les réponses déjà données.</p>
          )}
          {passed ? (
            <p>
              <strong>Test réussi.</strong> C’est ce que dit le sceau{" "}
              <span className="whitespace-nowrap">
                <span className="chinese" lang={language.contentLang}>
                  合格
                </span>
                ,
              </span>{" "}
              {language.code === "ja" ? "gōkaku" : "hégé"}.
            </p>
          ) : (
            <p>
              <strong>Pas encore réussi.</strong> Il manque{" "}
              {count(passingCount(test) - totalCorrect, "bonne réponse", "bonnes réponses")} pour atteindre la note de passage.
            </p>
          )}
        </div>
      }
      actions={redo ? [again, back] : [back, again]}
      figures={[
        ...sections,
        ["Ta note", `${percentage} %`],
        ["Note de passage", `${Math.round(test.passingScore * 100)} %`],
        ["Temps", `${formatDuration(copy.timeUsedSeconds)} sur ${test.timeLimitMinutes} min`],
      ]}
    >
      <section>
        <h2 className="sr-only">Correction</h2>
        {missed.length > 0 && (
          <Tabs
            label="Questions à montrer"
            items={[
              { id: "missed", label: `Tes erreurs (${missed.length})` },
              { id: "all", label: `Toute la copie (${questions.length})` },
            ]}
            value={shown}
            onChange={setShown}
          />
        )}
        <div {...(missed.length > 0 && { id: `panel-${shown}`, role: "tabpanel", "aria-label": "Questions corrigées" })}>
          <ol className="ruled [&>:first-child]:border-t-0">
            {(shown === "missed" ? missed : questions).map((exercise) => (
              <Correction
                key={exercise.id}
                exercise={exercise}
                questions={questions}
                given={answers.get(exercise.id)}
                language={language}
              />
            ))}
          </ol>
        </div>
      </section>
    </MarkedCopy>
  );
}
