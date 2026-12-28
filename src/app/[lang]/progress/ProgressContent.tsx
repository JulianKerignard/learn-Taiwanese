"use client";

import Link from "next/link";
import PageHead from "@/components/PageHead";
import Tabs from "@/components/Tabs";
import { pathOrder } from "@/data/meta";
import { getStats } from "@/lib/cards";
import { cn } from "@/lib/cn";
import { readSettings } from "@/lib/display";
import { count, fullDate } from "@/lib/french";
import { getDefaultGamificationData } from "@/lib/gamification";
import { LANGUAGES, langHref, type LanguageSegment } from "@/lib/language";
import { EMPTY_PATH_PROGRESS, getPathProgress } from "@/lib/progress";
import { KEYS, defaultProgress, getCards, getGamification, getMistakes, getProgress, getStudyTime, storageGet } from "@/lib/storage";
import { readStudyDays } from "@/lib/study-days";
import { getTestResults } from "@/lib/test-storage";
import { useStoredState } from "@/lib/use-client-state";
import { useHashView } from "@/lib/use-hash-view";
import { localDayKey } from "@/lib/utils";
import type { GamificationData, SM2Card, UserProgress } from "@/types";
import type { PathProgress } from "@/types/course";
import Attendance from "./Attendance";
import Chapters from "./Chapters";
import Corrections from "./Corrections";
import FirstStamp from "./FirstStamp";
import LastWeek from "./LastWeek";
import Seals from "./Seals";
import Settings, { type SampleWord } from "./Settings";
import StartOver from "./StartOver";
import Subjects, { type Course, type Studied } from "./Subjects";

interface Learner {
  progress: UserProgress;
  gamification: GamificationData;
  path: PathProgress;
  studyTime: Record<string, number>;
  mistakes: Record<string, number>;
  cards: SM2Card[];
  toReview: number;
  /** null as long as the reader's calendar is unknown. */
  days: Set<string> | null;
  studied: Studied;
}

function readLearner(): Learner {
  const progress = getProgress();
  const cards = getCards();
  return {
    progress,
    gamification: getGamification(),
    path: getPathProgress(),
    studyTime: getStudyTime(),
    mistakes: getMistakes(),
    cards,
    toReview: getStats(cards, readSettings().dailyNewCards).due,
    days: readStudyDays(),
    studied: {
      kana: storageGet(KEYS.kanaProgress, {}),
      kanji: storageGet(KEYS.kanjiProgress, {}),
      tones: storageGet(KEYS.toneDrillProgress, {}),
      themes: progress.lessonsCompleted,
      texts: storageGet<string[]>(KEYS.readingCompleted, []),
      tests: getTestResults(),
    },
  };
}

const NOBODY: Learner = {
  progress: defaultProgress,
  gamification: getDefaultGamificationData(),
  path: EMPTY_PATH_PROGRESS,
  studyTime: {},
  mistakes: {},
  cards: [],
  toReview: 0,
  days: null,
  studied: { kana: {}, kanji: {}, tones: {}, themes: [], texts: [], tests: [] },
};

/** The settings are a view of their own, at an address other pages link to: /progress#reglages. */
const SETTINGS = "reglages";
const VIEWS = [
  { id: "bulletin", label: "Bulletin" },
  { id: SETTINGS, label: "Réglages" },
];

export default function ProgressContent({
  lang,
  course,
  sample,
}: {
  lang: LanguageSegment;
  course: Course;
  sample: SampleWord | null;
}) {
  const language = LANGUAGES[lang];
  const [hash, open] = useHashView();
  const view = hash === SETTINGS ? SETTINGS : "bulletin";

  // The prerender is the page of someone who has never been here. An empty
  // store at build time is an absence of data, not a learner at zero.
  const [learner, , ready] = useStoredState(readLearner, NOBODY);
  const { progress, gamification, path, days, toReview } = learner;
  const started = !!progress.lastStudyDate || !!days?.size || path.completedUnits.length > 0 || gamification.totalXP > 0;
  const wait = !ready && "until-ready";

  // A stamp takes a minute of reading; the streak wants a card, a unit or a kana session.
  const counted = progress.lastStudyDate >= localDayKey(new Date());
  const { readingCourse, kanjiCourse, phonology } = language;
  const subjects = [readingCourse, kanjiCourse, course.tonePairs > 0 ? phonology : null];

  return (
    <>
      <div className={cn(wait && "[[data-returning]_&_h1]:invisible")}>
        <PageHead
          lang={lang}
          sign="progress"
          above="Progression"
          title={view === SETTINGS ? "Réglages" : started ? rhythm(progress, days) : "Pas encore de tampon"}
          tabs={
            <Tabs
              variant="head"
              label="Vues de la page"
              items={VIEWS}
              value={view}
              onChange={(id) => open(id === SETTINGS ? SETTINGS : null)}
            />
          }
        >
          <div className={cn("flex flex-col items-start gap-5", wait)}>
            {view === SETTINGS ? (
              <p>Enregistrés dès que tu les changes, pour le {language.shortName.toLowerCase()} seulement.</p>
            ) : started ? (
              <>
                <p>{encourage(progress, counted, toReview > 0 ? "carte révisée" : "unité réussie")}</p>
                {!counted && toReview > 0 && (
                  <Link href={langHref(lang, "/revision/all")} className="btn-primary">
                    Réviser {count(toReview, "carte")}
                  </Link>
                )}
              </>
            ) : (
              <>
                <p>Chaque jour où tu étudies est tamponné ici. Tes unités, tes notes et tes erreurs à reprendre s’y ajoutent.</p>
                {readingCourse ? (
                  <Link href={langHref(lang, `/${readingCourse.slug}`)} className="btn-primary">
                    Commencer par les {language.copy.readingSecondary}
                  </Link>
                ) : (
                  <Link href={langHref(lang, `/path/${pathOrder(language.code)[0]}`)} className="btn-primary">
                    Commencer la première unité
                  </Link>
                )}
              </>
            )}
          </div>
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
          <div className={cn("flex flex-col gap-14", wait)}>
            <section className="grid gap-x-16 gap-y-12 md:grid-cols-2">
              <div>
                <h2 className="mb-4 text-xl md:text-2xl">Carte de présence</h2>
                <Attendance days={days} language={language} />
                {days && started && <p className="mt-3 text-sm text-soft">{attendance(progress, days)}</p>}
              </div>
              <div>
                {started ? (
                  <LastWeek history={gamification.xpHistory} studyTime={learner.studyTime} language={language} />
                ) : (
                  <FirstStamp lang={lang} />
                )}
              </div>
            </section>
            <Chapters lang={lang} path={path} />
            {started && (
              <>
                <Subjects lang={lang} course={course} studied={learner.studied} />
                <Corrections lang={lang} mistakes={learner.mistakes} cards={learner.cards} path={path} />
                <Seals lang={lang} gamification={gamification} streak={progress.currentStreak} />
              </>
            )}
          </div>
        )}
      </div>
    </>
  );
}

/** Days leave traces for so long: past that, only their count is left. */
const studyDays = ({ totalStudyDays }: UserProgress, days: Set<string> | null) => Math.max(days?.size ?? 0, totalStudyDays);

/** Whether the learner keeps the rhythm, in three words. */
function rhythm(progress: UserProgress, days: Set<string> | null): string {
  if (progress.currentStreak > 1) return `${count(progress.currentStreak, "jour")} d’affilée`;
  return `${count(studyDays(progress, days), "jour")} d’étude`;
}

function attendance(progress: UserProgress, days: Set<string>): string {
  const all = studyDays(progress, days);
  const first = fullDate([...days].sort()[0]);
  return `${count(all, "jour")} d’étude${all > days.size ? " en tout" : all > 1 ? ` depuis le ${first}` : `, le ${first}`}.`;
}

/** The streak to beat, and what keeps the present one going. */
function encourage({ currentStreak, longestStreak }: UserProgress, counted: boolean, enough: string): string {
  const best =
    currentStreak > 1 && currentStreak >= longestStreak
      ? "C’est ton record."
      : longestStreak > 1
        ? `Ton record est de ${count(longestStreak, "jour")} d’affilée.`
        : "";
  const next = !counted
    ? `Une ${enough} aujourd’hui suffit pour ${currentStreak > 0 ? `passer à\u00a0${currentStreak + 1}` : "lancer une série"}.`
    : currentStreak < 2
      ? "Étudie aussi demain pour lancer une série."
      : "";
  return [best, next].filter(Boolean).join(" ");
}
