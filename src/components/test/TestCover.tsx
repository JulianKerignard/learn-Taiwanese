"use client";

import type { RefObject } from "react";
import PageHead from "@/components/PageHead";
import { Thumb } from "@/components/Question";
import { LANGUAGES, levelName, type LanguageSegment } from "@/lib/language";
import { getBestResult } from "@/lib/test-storage";
import { useClientState } from "@/lib/use-client-state";
import { formatClock } from "@/lib/utils";
import type { MockTest } from "@/types/test";
import { sectionName } from "./print";
import SheetSquares from "./SheetSquares";
import { passingCount, type Attempt } from "./useMockTest";

const RULES = [
  "Rien n’est corrigé pendant l’épreuve. La correction vient à la fin, question par question.",
  "Tu peux changer de réponse et passer d’une question à l’autre autant que tu veux.",
  "Si tu quittes l’épreuve, le chronomètre s’arrête et tu reprendras où tu en étais.",
  "À la fin du temps, la copie est ramassée avec les réponses déjà données.",
];

/** The cover of the paper: what is in it, the rules, and the button that starts the clock. */
export default function TestCover({
  lang,
  test,
  attempt: { questions, draft, startTest },
  rootRef,
}: {
  lang: LanguageSegment;
  test: MockTest;
  attempt: Attempt;
  rootRef: RefObject<HTMLDivElement | null>;
}) {
  const language = LANGUAGES[lang];
  const [best] = useClientState(() => getBestResult(test.id), null, test.id);
  const answered = new Map(draft?.answers);

  return (
    <>
      <PageHead lang={lang} title={levelName(language, test.level)} above="Test blanc" sign="tests" />
      <div
        ref={rootRef}
        tabIndex={-1}
        className="page grid gap-x-16 gap-y-10 focus-visible:outline-none max-md:pb-40 md:grid-cols-2"
      >
        <div>
          <ul className="ruled">
            {test.sections.map((section) => (
              <li key={section.id} className="flex flex-col gap-3 pt-3.5 pb-5">
                <p className="flex items-baseline justify-between gap-6">
                  <span>
                    {sectionName(section)}{" "}
                    <span lang={language.contentLang} className="chinese whitespace-nowrap text-soft max-lg:block lg:ml-2">
                      {section.titleNative}
                    </span>
                  </span>
                  <strong className="shrink-0 tabular-nums">{section.exercises.length} questions</strong>
                </p>
                <SheetSquares
                  first={questions.indexOf(section.exercises[0]) + 1}
                  squares={section.exercises.map((ex) => (answered.has(ex.id) ? "filled" : "blank"))}
                />
              </li>
            ))}
          </ul>
          <dl className="ruled [&>:first-child]:border-t-0">
            <Fact label="Durée" value={`${test.timeLimitMinutes} min`} />
            <Fact
              label="Note de passage"
              value={`${Math.round(test.passingScore * 100)} %, soit ${passingCount(test)} sur ${test.totalQuestions}`}
            />
            {best && <Fact label="Ton meilleur résultat" value={`${best.percentage} %`} />}
          </dl>
        </div>

        <div className="flex flex-col items-start gap-8">
          <ol className="flex flex-col gap-3">
            {RULES.map((rule, i) => (
              <li key={rule} className="flex gap-4">
                <span className="w-3 shrink-0 font-bold text-spot tabular-nums">{i + 1}</span>
                {rule}
              </li>
            ))}
          </ol>
          <Thumb className="w-full">
            {draft ? (
              <div className="flex flex-col gap-3">
                <p>
                  <strong>Épreuve en pause.</strong> {answered.size} {answered.size > 1 ? "réponses" : "réponse"} sur{" "}
                  {test.totalQuestions}, il reste {formatClock(draft.timeRemaining)}.
                </p>
                <div className="flex gap-2.5 max-md:*:flex-auto max-md:*:px-2">
                  <button type="button" onClick={() => startTest(draft)} className="btn-primary">
                    Reprendre
                  </button>
                  <button type="button" onClick={() => startTest()} className="btn-secondary">
                    Tout recommencer
                  </button>
                </div>
              </div>
            ) : (
              <button type="button" onClick={() => startTest()} className="btn-primary max-md:w-full">
                Commencer l’épreuve
              </button>
            )}
          </Thumb>
        </div>
      </div>
    </>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-6 py-3.5">
      <dt>{label}</dt>
      <dd className="text-right font-bold tabular-nums">{value}</dd>
    </div>
  );
}
