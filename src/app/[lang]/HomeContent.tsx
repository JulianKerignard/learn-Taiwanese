"use client";

import ContentsRow from "@/components/ContentsRow";
import IntentLink from "@/components/IntentLink";
import Mixed from "@/components/Mixed";
import { Glyph } from "@/components/Squares";
import StampCard from "@/components/StampCard";
import { cn } from "@/lib/cn";
import { LANGUAGES, langHref, type LanguageConfig, type LanguageSegment } from "@/lib/language";
import { nextReturn, returning } from "@/lib/schedule";
import { useStoredState } from "@/lib/use-client-state";
import { localDayKey } from "@/lib/utils";
import CourseContents, { type CourseChapter } from "./CourseContents";
import Hero from "./Hero";
import { FIRST_VISIT, readStore } from "./home-store";
import { planToday, type Headline, type HomeCourse, type Learner, type Step } from "./today";

export interface HomeTheme {
  id: string;
  slug: string;
  title: string;
  titleNative: string;
  glyph: string;
  words: number;
}

export default function HomeContent({
  lang,
  course,
  chapters,
  themes,
}: {
  lang: LanguageSegment;
  course: HomeCourse;
  chapters: CourseChapter[];
  themes: HomeTheme[];
}) {
  const language = LANGUAGES[lang];
  // The prerender is the page of someone who has never been here. An empty
  // localStorage at build time is an absence of data, not a learner at zero.
  const [{ learner, cards, dailyNewCards, streak, lessonsCompleted, days }, , ready] = useStoredState(readStore, FIRST_VISIT);
  // A returning learner's page starts blank rather than as a first visitor's.
  const wait = ready ? undefined : "until-ready";

  const steps = planToday(language, course, learner, days ? localDayKey(new Date()) : "");
  const next = steps.find((step) => step.headline && !step.done && !step.optional);
  const started =
    learner.path.completedUnits.length > 0 || cards.length > 0 || Object.keys(learner.kana).length > 0 || (days?.size ?? 0) > 0;

  return (
    <>
      {next?.headline ? (
        <Hero lang={lang} headline={next.headline} className={wait} />
      ) : (
        <Hero lang={lang} headline={goodbye(language, course, learner, steps, nextReturn(cards, dailyNewCards))} quiet className={wait} />
      )}

      <div className="page grid gap-x-16 gap-y-14 lg:grid-cols-[1.35fr_1fr]">
        <section className={wait}>
          {started ? (
            <>
              <h2 className="mb-3 text-xl md:text-2xl">Aujourd’hui</h2>
              <ol className="ruled">
                {steps.map((step) => (
                  <StepRow key={step.key} step={step} contentLang={language.contentLang} />
                ))}
              </ol>
            </>
          ) : (
            <CourseContents lang={lang} chapters={chapters} />
          )}
        </section>

        <section>
          <div className="mb-3 flex items-baseline justify-between gap-4">
            <h2 className={cn("text-xl md:text-2xl", wait)}>{streak > 1 ? `${streak} jours d’affilée` : "Un tampon par jour"}</h2>
            <IntentLink href={langHref(lang, "/progress")} className="link tap-target text-sm">
              Progression
            </IntentLink>
          </div>
          <StampCard studied={days} language={language} />
          {ready && !started && <p className="mt-3 text-sm text-soft">Étudie aujourd’hui et tu gagnes le premier.</p>}
        </section>

        <section className="lg:col-span-2">
          <h2 className="mb-3 text-xl md:text-2xl">Mots par thème</h2>
          <div className="grid gap-x-16 md:grid-cols-2">
            {themes.map((theme) => {
              const done = ready && lessonsCompleted.includes(theme.id);
              return (
                <ContentsRow
                  key={theme.id}
                  href={langHref(lang, `/lessons/${theme.slug}`)}
                  glyph={theme.glyph}
                  contentLang={language.contentLang}
                  title={theme.title}
                  native={theme.titleNative}
                  aside={done ? "terminé" : `${theme.words} mots`}
                  tone={done ? "done" : "open"}
                  className="border-b border-rule"
                />
              );
            })}
          </div>
        </section>
      </div>
    </>
  );
}

/** Everything the day asked for is done: when to come back, and the next unit for whoever wants more. */
function goodbye(
  { segment, farewell }: LanguageConfig,
  { units, firstUnit }: HomeCourse,
  { path }: Learner,
  steps: Step[],
  back: ReturnType<typeof nextReturn>
): Headline {
  const signOff = { title: "C’est fini pour aujourd’hui", word: farewell.term, caption: farewell };
  const pile = steps.find(({ key, done }) => key === "review" && !done);
  if (pile) return { ...signOff, note: "Le reste de tes cartes peut attendre demain.", href: pile.href, action: "Réviser encore" };

  const id = units[path.currentUnit] ? path.currentUnit : firstUnit;
  const more = path.completedUnits.includes(id)
    ? { href: langHref(segment, "/reading"), action: "Lire un texte" }
    : {
        href: langHref(segment, `/path/${id}`),
        action: `${path.completedUnits.length > 0 ? "Continuer" : "Ouvrir"} l’unité ${units[id].position}`,
      };
  return { ...signOff, note: back ? returning(back) : undefined, ...more };
}

function StepRow({ step, contentLang }: { step: Step; contentLang: string }) {
  return (
    <li>
      <IntentLink href={step.href} className="group flex items-center gap-4 py-3.5 hover:bg-wash">
        <span className="relative shrink-0">
          <Glyph char={step.glyph} lang={contentLang} />
          {step.done && (
            <svg
              viewBox="0 0 30 30"
              className="pointer-events-none absolute -inset-2 size-[calc(100%+1rem)] text-pen"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.3"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M21 4C13 .8 3.6 6 3.6 15s8 12.4 14.4 11.4 10.4-8 8.4-14.4S18 2.4 11.6 3.6" />
            </svg>
          )}
        </span>
        <span className="min-w-0 flex-1">
          <span className={cn("block text-lg leading-tight font-bold", step.done ? "text-soft" : "group-hover:text-spot")}>
            {step.title}
          </span>
          <span className="mt-0.5 block text-sm text-soft">
            <Mixed>{step.note}</Mixed>
          </span>
        </span>
        <span className="shrink-0 text-sm text-soft tabular-nums">{step.done ? "fait" : step.aside}</span>
      </IntentLink>
    </li>
  );
}
