"use client";

import type { ReactNode, RefObject } from "react";
import PageHead from "@/components/PageHead";
import { count } from "@/lib/french";
import { LANGUAGES, levelName, type LanguageSegment } from "@/lib/language";
import { getBestResult } from "@/lib/test-storage";
import { useClientState } from "@/lib/use-client-state";
import { formatClock } from "@/lib/utils";
import type { MockTest } from "@/types/test";
import { passingCount } from "./mark";
import { sectionName } from "./print";
import type { Attempt } from "./useMockTest";

const RULES = [
  "Rien n’est corrigé pendant l’épreuve. La correction vient à la fin, question par question.",
  "Tu peux changer de réponse et passer d’une question à l’autre autant que tu veux.",
  "Si tu quittes l’épreuve, le chronomètre s’arrête, et tu reprendras où tu en étais.",
  "À la fin du temps, la copie est ramassée avec les réponses déjà données.",
];

/** The cover of the paper: the time, the pass mark, the rules, the parts, and only then the button that starts the clock. */
export default function TestCover({
  lang,
  test,
  attempt: { draft, copy, startTest, openCopy },
  rootRef,
}: {
  lang: LanguageSegment;
  test: MockTest;
  attempt: Attempt;
  rootRef: RefObject<HTMLDivElement | null>;
}) {
  const language = LANGUAGES[lang];
  const [best] = useClientState(() => getBestResult(test.id), null, test.id);

  return (
    <>
      <PageHead lang={lang} title={levelName(language, test.level)} sign="tests">
        Test blanc de {count(test.totalQuestions, "question")}, en {test.sections.length === 2 ? "deux" : "trois"} parties.
      </PageHead>
      <div
        ref={rootRef}
        tabIndex={-1}
        className="page grid gap-x-16 gap-y-10 focus-visible:outline-none md:grid-cols-2 md:gap-y-12"
      >
        {/* Its rules have been read: taken up again from the top of the page. */}
        {draft && (
          <section className="md:col-span-2">
            <h2 className="text-xl md:text-2xl">Épreuve en pause</h2>
            <p className="mt-2">
              {count(draft.answers.length, "réponse")} sur {test.totalQuestions}, il reste {formatClock(draft.timeRemaining)}.
            </p>
            <div className="mt-5 flex flex-wrap gap-3 max-md:*:flex-1 max-md:*:px-2">
              <button type="button" onClick={() => startTest(draft)} className="btn-primary">
                Reprendre
              </button>
              <button type="button" onClick={() => startTest()} className="btn-secondary whitespace-nowrap">
                Tout recommencer
              </button>
            </div>
          </section>
        )}

        <div className="flex flex-col gap-10">
          <dl className="ruled">
            <Fact label="Durée">{test.timeLimitMinutes} min</Fact>
            <Fact label="Note de passage">
              {Math.round(test.passingScore * 100)} %, soit {passingCount(test)} sur {test.totalQuestions}
            </Fact>
            {best && <Fact label="Ton meilleur résultat">{best.percentage} %</Fact>}
            {copy && (
              <Fact label="Ta dernière épreuve">
                <button type="button" onClick={openCopy} className="link tap-target">
                  Revoir ma copie
                </button>
              </Fact>
            )}
          </dl>
          <section>
            <h2 className="mb-4 text-xl">Règles</h2>
            <ol className="flex flex-col gap-3">
              {RULES.map((rule, i) => (
                <li key={rule} className="flex gap-4">
                  <span className="w-3 shrink-0 font-bold text-spot tabular-nums">{i + 1}</span>
                  {rule}
                </li>
              ))}
            </ol>
          </section>
        </div>

        <div className="flex flex-col items-start gap-8">
          <section className="w-full">
            <h2 className="mb-4 text-xl">Parties</h2>
            <ul className="ruled">
              {test.sections.map((section) => (
                <li key={section.id} className="flex items-baseline gap-4 py-3.5">
                  {sectionName(section)}
                  <span lang={language.contentLang} className="chinese text-soft max-lg:hidden">
                    {section.titleNative}
                  </span>
                  <strong className="ml-auto shrink-0 tabular-nums">{count(section.exercises.length, "question")}</strong>
                </li>
              ))}
            </ul>
          </section>
          {!draft && (
            <button type="button" onClick={() => startTest()} className="btn-primary max-md:w-full">
              Commencer l’épreuve
            </button>
          )}
        </div>
      </div>
    </>
  );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-6 py-3.5">
      <dt>{label}</dt>
      <dd className="shrink-0 text-right font-bold tabular-nums">{children}</dd>
    </div>
  );
}
