"use client";

import IntentLink from "@/components/IntentLink";
import PageHead from "@/components/PageHead";
import PassSeal from "@/components/test/PassSeal";
import { cn } from "@/lib/cn";
import { LANGUAGES, langHref, levelName, levelShortName, type LanguageSegment } from "@/lib/language";
import { COPY_VIEW, getBestResult, getTestCopy, getTestDraft, type TestDraft } from "@/lib/test-storage";
import { useStoredState } from "@/lib/use-client-state";
import { formatClock } from "@/lib/utils";
import type { MockTest, TestResult } from "@/types/test";

/** A test without its questions, which weigh 34 KB for the Japanese N5 alone: see ./page.tsx. */
export type TestSummary = Pick<MockTest, "id" | "level" | "titleNative" | "totalQuestions" | "timeLimitMinutes" | "passingScore">;

interface Attempts {
  best: TestResult | null;
  /** Left unfinished. */
  draft: TestDraft | null;
  /** The last copy handed in can be read again. */
  kept: boolean;
}

export default function TestsContent({
  lang,
  tests,
  missing,
}: {
  lang: LanguageSegment;
  tests: TestSummary[];
  /** The levels of the course that have no test yet. */
  missing: number[];
}) {
  const language = LANGUAGES[lang];
  const [attempts, , ready] = useStoredState<Record<string, Attempts>>(
    () =>
      Object.fromEntries(
        tests.map(({ id }) => [id, { best: getBestResult(id), draft: getTestDraft(id), kept: getTestCopy(id) !== null }])
      ),
    {}
  );
  const next = tests.find(({ id }) => attempts[id]?.draft) ?? tests.find(({ id }) => !attempts[id]?.best?.passed);

  return (
    <>
      <PageHead lang={lang} title={`Tests ${language.levels.code}`} sign="tests">
        Des épreuves entières, chronométrées et corrigées.
      </PageHead>
      <div className="page">
        <ul className="grid gap-x-16 gap-y-12 lg:grid-cols-2">
          {tests.map((test) => (
            <Test key={test.id} lang={lang} test={test} {...attempts[test.id]} next={test === next} ready={ready} />
          ))}
        </ul>
        {missing.length > 0 && (
          <p className="mt-12 border-t border-rule pt-4 text-sm text-soft">
            Pas encore de test pour {missing.map((level) => `le ${levelShortName(language, level)}`).join(" et ")}.
          </p>
        )}
      </div>
    </>
  );
}

function Test({
  lang,
  test,
  best,
  draft,
  kept,
  next,
  ready,
}: Partial<Attempts> & {
  lang: LanguageSegment;
  test: TestSummary;
  /** The one to take now: the only filled button of the page. */
  next: boolean;
  ready: boolean;
}) {
  const language = LANGUAGES[lang];
  const name = levelName(language, test.level);
  const facts = [
    draft ? ["Réponses", `${draft.answers.length} / ${test.totalQuestions}`] : ["Questions", test.totalQuestions],
    draft ? ["Temps restant", formatClock(draft.timeRemaining)] : ["Durée", `${test.timeLimitMinutes} min`],
    ["Note de passage", `${Math.round(test.passingScore * 100)} %`],
    ...(best ? [[best.passed ? "Réussi avec" : "Meilleure note", `${best.percentage} %`]] : []),
  ];

  return (
    <li className="group relative grid grid-cols-[auto_1fr] gap-x-5 gap-y-4 md:gap-x-8">
      <div className="relative aspect-[1/1.4] w-[36vw] border-[1.5px] border-spot transition-colors [container-type:inline-size] group-hover:bg-wash md:row-span-2 md:w-64">
        <div className="flex h-full flex-col p-[9cqw]">
          <h2 className="[font-stretch:88%]">
            <span className="block text-[12cqw] leading-none">{name.split(" ")[0]}</span>{" "}
            <span className="mt-[3cqw] -ml-[3.5cqw] block text-[64cqw] leading-[0.8] text-spot">{name.split(" ")[1]}</span>
          </h2>
          {/* keep-all: it breaks at its spaces, not inside 模擬試験. */}
          <p
            className="chinese mt-auto max-w-[8em] text-[max(0.8125rem,8cqw)] leading-snug [word-break:keep-all]"
            lang={language.contentLang}
          >
            {test.titleNative}
          </p>
        </div>
        {best && (
          <span
            aria-hidden="true"
            className="chinese absolute top-[7cqw] right-[8cqw] -rotate-3 text-[15cqw] leading-none text-pen"
          >
            {best.percentage} %
          </span>
        )}
        {best?.passed && (
          <PassSeal lang={language.contentLang} size="16cqw" className="absolute right-[-8cqw] bottom-[24cqw] bg-white" />
        )}
      </div>
      <dl className="self-start max-md:text-sm">
        {facts.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-3 border-b border-rule py-2 first:pt-0 md:py-3">
            <dt>{label}</dt>
            <dd className="shrink-0 font-bold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <div className={cn("flex flex-wrap items-center gap-x-6 gap-y-4 self-end max-md:col-span-2", !ready && "until-ready")}>
        <IntentLink
          href={langHref(lang, `/tests/${test.id}`)}
          className={cn(next ? "btn-primary" : "btn-secondary", "after:absolute after:inset-0 max-md:flex-1")}
        >
          {draft ? "Reprendre" : "Ouvrir"} le {levelShortName(language, test.level)}
        </IntentLink>
        {kept && (
          // Over the first link, which covers the whole test.
          <IntentLink href={`${langHref(lang, `/tests/${test.id}`)}#${COPY_VIEW}`} className="link relative z-10 py-2.5">
            Revoir ma copie<span className="sr-only"> du {levelShortName(language, test.level)}</span>
          </IntentLink>
        )}
      </div>
    </li>
  );
}
