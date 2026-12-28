"use client";

import { useState, type CSSProperties, type RefObject } from "react";
import Link from "next/link";
import AudioButton from "@/components/AudioButton";
import Mixed from "@/components/Mixed";
import PageHead from "@/components/PageHead";
import { ScoreMark, Tick } from "@/components/RedPen";
import Tabs from "@/components/Tabs";
import Tally from "@/components/Tally";
import { cn } from "@/lib/cn";
import { LANGUAGES, langHref, levelName, type LanguageConfig, type LanguageSegment } from "@/lib/language";
import { SKIP_OFFSCREEN } from "@/lib/offscreen";
import { formatDuration } from "@/lib/utils";
import type { Exercise } from "@/types/course";
import type { MockTest, TestResult } from "@/types/test";
import Passage from "./Passage";
import PassSeal from "./PassSeal";
import { isContent, print, sectionName } from "./print";
import { passingCount, type Attempt } from "./useMockTest";

/** The corrected copy: the grade, the seal, each section, then every question. */
export default function TestResults({
  lang,
  test,
  attempt: { questions, answers, timeRemaining, resetTest },
  result,
  rootRef,
}: {
  lang: LanguageSegment;
  test: MockTest;
  attempt: Attempt;
  result: TestResult;
  rootRef: RefObject<HTMLDivElement | null>;
}) {
  const language = LANGUAGES[lang];
  const missed = questions.filter((ex) => answers.get(ex.id) !== ex.correctAnswer);
  const [shown, setShown] = useState<"missed" | "all">(missed.length > 0 ? "missed" : "all");
  const passMark = Math.round(test.passingScore * 100);
  const short = passingCount(test) - result.totalCorrect;

  return (
    <>
      <PageHead lang={lang} title="Copie corrigée" above={`${levelName(language, test.level)}, test blanc`} sign="tests" />
      <div ref={rootRef} tabIndex={-1} className="page focus-visible:outline-none">
        {timeRemaining === 0 && (
          <p role="status" className="mb-8 font-semibold">
            Temps écoulé : la copie a été ramassée avec les réponses déjà données.
          </p>
        )}
        <div className="grid gap-x-16 gap-y-10 md:grid-cols-2">
          <div className="flex flex-col items-start gap-8">
            <div className="flex items-center gap-10">
              <ScoreMark value={result.totalCorrect} total={result.totalQuestions} lang={language.contentLang} />
              {result.passed && <PassSeal lang={language.contentLang} fresh />}
            </div>
            <p className="max-w-[40ch] text-lg">
              {result.passed ? (
                <>
                  <strong>Reçu.</strong> C’est ce que dit le sceau{" "}
                  <span className="chinese" lang={language.contentLang}>
                    合格
                  </span>
                  , {language.code === "ja" ? "gōkaku" : "hégé"}.
                </>
              ) : (
                <>
                  <strong>Pas encore reçu.</strong> Il manque {short} {short > 1 ? "bonnes réponses" : "bonne réponse"} pour atteindre la note de
                  passage.
                </>
              )}
            </p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link href={langHref(lang, "/tests")} className="btn-primary">
                Retour aux tests
              </Link>
              <button type="button" onClick={resetTest} className="link tap-target">
                Repasser l’épreuve
              </button>
            </div>
          </div>
          <dl className="ruled self-start">
            {[
              ["Ta note", `${result.percentage} %`],
              ["Note de passage", `${passMark} %`],
              ["Temps", `${formatDuration(result.timeUsedSeconds)} sur ${test.timeLimitMinutes} min`],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between gap-6 py-3">
                <dt>{label}</dt>
                <dd className="text-right font-bold tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <section className="mt-14">
          <h2 className="mb-5 text-xl md:text-2xl">Par section</h2>
          <ul className="grid gap-x-12 gap-y-8 md:grid-cols-3">
            {result.sectionResults.map((section, i) => (
              <li key={section.sectionId} className="flex flex-col gap-2.5">
                <p className="flex items-baseline justify-between gap-4">
                  <span className="font-semibold">{sectionName(test.sections[i])}</span>
                  <span className="shrink-0 tabular-nums">
                    {section.correct} / {section.total}
                  </span>
                </p>
                <Tally value={section.correct} max={section.total} label={`${section.correct} bonnes réponses sur ${section.total}`} />
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-14">
          <h2 className="mb-3 text-xl md:text-2xl">Correction</h2>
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
          <ol id={`panel-${shown}`} role={missed.length > 0 ? "tabpanel" : undefined} aria-label="Correction" className="ruled [&>:first-child]:border-t-0">
            {(shown === "missed" ? missed : questions).map((exercise) => (
              <CorrectedQuestion
                key={exercise.id}
                number={questions.indexOf(exercise) + 1}
                exercise={exercise}
                given={answers.get(exercise.id)}
                language={language}
              />
            ))}
          </ol>
        </section>
      </div>
    </>
  );
}

function CorrectedQuestion({
  number,
  exercise,
  given,
  language,
}: {
  number: number;
  exercise: Exercise;
  given: string | undefined;
  language: LanguageConfig;
}) {
  const printed = print(exercise);
  const right = given === exercise.correctAnswer;
  const text = (value: string) => ({
    lang: isContent(language, value) ? language.contentLang : undefined,
    className: isContent(language, value) ? "chinese text-lg" : "font-semibold",
  });

  return (
    <li className={cn(SKIP_OFFSCREEN, "grid gap-x-16 gap-y-4 py-6 md:grid-cols-2")} style={{ "--offscreen-size": "11rem" } as CSSProperties}>
      <div className="flex gap-4">
        <span className={cn("grid h-8 min-w-8 shrink-0 place-items-center border px-1 font-bold tabular-nums", right ? "border-rule" : "border-pen text-pen")}>
          {number}
        </span>
        <div className="flex min-w-0 flex-col items-start gap-2.5">
          <p className="font-semibold">
            <Mixed>{printed.ask}</Mixed>
          </p>
          {exercise.type === "listen" ? (
            <p className="flex items-start gap-2">
              <AudioButton text={exercise.question} />
              <span className="chinese pt-0.5 text-lg leading-relaxed" lang={language.contentLang}>
                {exercise.question}
              </span>
            </p>
          ) : (
            <Passage printed={printed} answer={exercise.type === "fill-blank" ? exercise.correctAnswer : undefined} language={language} small />
          )}
        </div>
      </div>
      <dl className="grid grid-cols-[auto_1fr] content-start items-baseline gap-x-5 gap-y-2">
        <dt className="text-sm text-soft">Ta réponse</dt>
        <dd className="flex gap-2">
          {given === undefined ? (
            <span className="text-soft">aucune</span>
          ) : right ? (
            <>
              <span {...text(given)}>{given}</span>
              <Tick className="size-5 self-center" />
            </>
          ) : (
            <s {...text(given)} className={cn(text(given).className, "decoration-pen decoration-2")}>
              {given}
            </s>
          )}
        </dd>
        {!right && (
          <>
            <dt className="text-sm text-soft">Il fallait</dt>
            <dd {...text(exercise.correctAnswer)} className={cn(text(exercise.correctAnswer).className, "text-pen")}>
              {exercise.correctAnswer}
            </dd>
          </>
        )}
        {printed.hint && (
          <dd className="col-span-2 mt-1 text-sm text-soft">
            <Mixed>{printed.hint}</Mixed>
          </dd>
        )}
      </dl>
    </li>
  );
}
