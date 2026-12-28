"use client";

import { useEffect, useRef } from "react";
import PageHead from "@/components/PageHead";
import Tabs from "@/components/Tabs";
import { cn } from "@/lib/cn";
import { count } from "@/lib/french";
import { LANGUAGES, type LanguageSegment } from "@/lib/language";
import { useStoredState } from "@/lib/use-client-state";
import { localDayKey } from "@/lib/utils";
import type { UserProgress } from "@/types";
import { studyDays } from "./Attendance";
import Bulletin from "./Bulletin";
import { NOBODY, readLearner } from "./learner";
import Settings, { type SampleWord } from "./Settings";
import StartOver, { ERASED } from "./StartOver";
import type { Course } from "./Subjects";

/** The settings are a view of their own, at an address other pages link to: /progress#reglages. */
const SETTINGS = "reglages";
const REPORT = "bulletin";
const VIEWS = [
  { id: REPORT, label: "Bulletin" },
  { id: SETTINGS, label: "Réglages" },
];

export default function Report({
  lang,
  course,
  sample,
  view: hash,
  onView,
  onRedo,
  redone,
}: {
  lang: LanguageSegment;
  course: Course;
  sample: SampleWord | null;
  view: string | null;
  onView: (view: string | null) => void;
  onRedo: () => void;
  /** Back from going over the mistakes. */
  redone: boolean;
}) {
  const language = LANGUAGES[lang];
  const view = hash === SETTINGS ? SETTINGS : REPORT;

  // The prerender is the page of someone who has never been here. An empty
  // store at build time is an absence of data, not a learner at zero.
  const [learner, , ready] = useStoredState(readLearner, NOBODY);
  const { progress, gamification, path, days } = learner;
  const started = !!progress.lastStudyDate || days.size > 0 || path.completedUnits.length > 0 || gamification.totalXP > 0;
  const erased = hash === ERASED && ready && !started;
  const wait = !ready && "until-ready";

  const { readingCourse, kanjiCourse, phonology } = language;
  const subjects = [readingCourse, kanjiCourse, course.tonePairs > 0 ? phonology : null];

  // The sitting, or the button that erases, took the focus away with it.
  const head = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (redone) document.getElementById(`tab-${REPORT}`)?.focus({ preventScroll: true });
  }, [redone]);
  useEffect(() => {
    if (erased) head.current?.focus();
  }, [erased]);

  const shortName = language.shortName.toLowerCase();
  return (
    <>
      <div
        ref={head}
        tabIndex={-1}
        className={cn(
          "focus-visible:outline-none",
          // One line, over the margin beside it if need be: the tabs keep their place from one view to the other.
          progress.currentStreak < 100 ? "[&_h1]:whitespace-nowrap" : "min-[24rem]:[&_h1]:whitespace-nowrap",
          wait && "[[data-returning]_&_h1]:invisible"
        )}
      >
        <PageHead
          lang={lang}
          sign="progress"
          above="Progression"
          title={view === SETTINGS ? "Réglages" : started ? rhythm(progress, days) : "Aucun tampon"}
          tabs={
            <Tabs
              variant="head"
              label="Vues de la page"
              items={VIEWS}
              value={view}
              onChange={(id) => onView(id === SETTINGS ? SETTINGS : null)}
            />
          }
        >
          {/* Two lines on a phone, whatever it says. */}
          <p className={cn("max-md:min-h-[2lh]", wait)}>
            {view === SETTINGS
              ? `Enregistrés dès que tu les changes, pour le ${shortName} seulement.`
              : erased
                ? `Ta progression en ${shortName} est effacée.`
                : started
                  ? encourage(progress)
                  : "Tes jours d’étude et tes erreurs à reprendre s’inscrivent ici."}
          </p>
        </PageHead>
      </div>

      <div id={`panel-${view}`} role="tabpanel" aria-labelledby={`tab-${view}`} className="page">
        {view === SETTINGS ? (
          <>
            <Settings language={language} sample={sample} />
            <StartOver
              lang={lang}
              subjects={subjects.flatMap((subject) => (subject ? [subject.label.toLowerCase()] : [])).join(", ")}
              atStake={{ cards: learner.cards.length, units: path.completedUnits.length, streak: progress.currentStreak }}
            />
          </>
        ) : (
          <Bulletin lang={lang} course={course} learner={learner} onRedo={onRedo} className={wait || undefined} />
        )}
      </div>
    </>
  );
}

/** Whether the learner keeps the rhythm, in three words. */
function rhythm(progress: UserProgress, days: Set<string>): string {
  if (progress.currentStreak > 1) return `${progress.currentStreak} jours d’affilée`;
  return `${count(studyDays(progress, days), "jour")} d’étude`;
}

/** What keeps the streak going. */
function encourage({ currentStreak, longestStreak, lastStudyDate }: UserProgress): string {
  if (lastStudyDate < localDayKey(new Date())) {
    return `Une séance aujourd’hui suffit pour ${currentStreak > 0 ? `passer à\u00a0${currentStreak + 1}` : "lancer une série"}.`;
  }
  if (currentStreak < 2) return "Étudie aussi demain pour lancer une série.";
  return currentStreak >= longestStreak ? "C’est ton record." : "La journée est tamponnée.";
}
