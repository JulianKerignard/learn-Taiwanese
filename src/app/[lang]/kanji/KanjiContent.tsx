"use client";

import { useCallback } from "react";
import Link from "next/link";
import PageHead from "@/components/PageHead";
import { DRILL_VIEW } from "@/components/signs/Drill";
import { NextStep } from "@/components/signs/NextLesson";
import { WHILE_ON_STAGE } from "@/components/signs/Stage";
import { sheetSign } from "@/components/signs/useSheetSign";
import Tabs from "@/components/Tabs";
import { cn } from "@/lib/cn";
import { readsBasicHiragana } from "@/lib/display";
import { isMastered, nextBox } from "@/lib/kanji";
import { LANGUAGES, langHref, type LanguageSegment } from "@/lib/language";
import { KEYS, storageGet, storageSet } from "@/lib/storage";
import { useClientState, useStoredState } from "@/lib/use-client-state";
import { currentHashView, useHashView } from "@/lib/use-hash-view";
import type { PathProgress } from "@/types/course";
import type { KanaProgress } from "@/types/kana";
import type { KanjiProgress } from "@/types/kanji";
import type { KanjiCourse } from "./kanji-ui";
import KanjiDrill from "./KanjiDrill";
import KanjiPath from "./KanjiPath";
import KanjiWall from "./KanjiWall";

type Tab = "path" | "wall" | "drill";

const TABS: { id: Tab; label: string }[] = [
  { id: "path", label: "Leçons" },
  { id: "wall", label: "Tous les kanji" },
  { id: "drill", label: "Quiz" },
];

const EMPTY: KanjiProgress = {};
const readProgress = () => storageGet<KanjiProgress>(KEYS.kanjiProgress, EMPTY);
const clock = () => Date.now();
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

/** What the learner does elsewhere. */
function readLearner() {
  // Not through src/lib/progress.ts, which brings the course catalogue of both editions.
  const path = storageGet<Partial<PathProgress> | null>(KEYS.courseProgress, null);
  const kana = storageGet<KanaProgress>(KEYS.kanaProgress, {});
  const onPath = !!path?.completedUnits?.length;
  const weekAgo = clock() - WEEK_MS;
  return {
    currentUnit: path?.currentUnit,
    kana,
    // As on the home page: someone who goes on with the path and has left the kana aside is not sent back to them.
    readsKana: readsBasicHiragana(kana) || (onPath && Object.values(kana).every(({ lastSeen }) => lastSeen < weekAgo)),
  };
}
const NEWCOMER: ReturnType<typeof readLearner> = { currentUnit: undefined, kana: {}, readsKana: false };

/**
 * The kanji course: lessons that follow the course path, the wall of all the
 * kanji and a free drill, all feeding one mastery record per kanji
 * (KEYS.kanjiProgress, keyed by the character). A sitting takes the whole page
 * over. The corpus arrives as props from the server page.
 */
export default function KanjiContent({
  lang,
  course,
  unitNumbers,
  hiragana,
}: {
  lang: LanguageSegment;
  course: KanjiCourse;
  unitNumbers: Record<string, number>;
  /** The basic ones, the first to read. */
  hiragana: { id: string; text: string }[];
}) {
  const [view, open] = useHashView();
  /** The tab of the sitting named in the URL. */
  const tabOf = (id: string | null): Tab | null =>
    id === DRILL_VIEW ? "drill" : course.lessons.some((lesson) => lesson.unitId === id) ? "path" : null;
  const [picked, setTab] = useClientState<Tab>(() => tabOf(currentHashView()) ?? (sheetSign() ? "wall" : "path"), "path");
  // Back and Forward reach a sitting from whichever tab they find open.
  const tab = tabOf(view) ?? picked;
  const [progress, setProgress, ready] = useStoredState(readProgress, EMPTY);
  const [{ currentUnit, kana, readsKana }] = useStoredState(readLearner, NEWCOMER);

  const record = useCallback(
    (char: string, correct: boolean) => {
      // From the store, not from this tab's state: another tab or a sync may
      // have written since, and its answers would be erased.
      const stored = readProgress();
      const next = { ...stored, [char]: nextBox(stored[char], correct, clock()) };
      storageSet(KEYS.kanjiProgress, next);
      setProgress(next);
    },
    [setProgress]
  );

  function pickTab(id: Tab) {
    setTab(id);
    // A drill named in the URL but not on stage: a reload has lost its questions.
    if (tabOf(view)) open(null);
  }

  const shared = { lang, course, progress, onAnswer: record };
  return (
    <div className="group/page">
      <div className={WHILE_ON_STAGE}>
        <PageHead lang={lang} title="Les kanji" sign="kanji">
          Les kana notent les sons, les kanji le sens. Voici ceux de tes mots.
        </PageHead>
        <div className="page pt-1.5 pb-0 md:pt-8 md:pb-0">
          <Tabs items={TABS} value={tab} onChange={pickTab} label="Kanji" className="max-md:-mx-(--gutter) max-md:px-(--gutter)" />
        </div>
      </div>
      <div id={`panel-${tab}`} role="tabpanel" aria-labelledby={`tab-${tab}`}>
        {tab === "path" && (
          <KanjiPath
            {...shared}
            currentUnit={(currentUnit && unitNumbers[currentUnit]) || 0}
            ready={ready}
            before={!readsKana && <KanaFirst lang={lang} hiragana={hiragana} progress={kana} className={cn(!ready && "until-ready")} />}
          />
        )}
        {tab === "wall" && <KanjiWall lang={lang} course={course} progress={progress} />}
        {tab === "drill" && <KanjiDrill {...shared} />}
      </div>
    </div>
  );
}

/** In place of the next lesson, for someone who could not read the readings it gives. */
function KanaFirst({
  lang,
  hiragana,
  progress,
  className,
}: {
  lang: LanguageSegment;
  hiragana: { id: string; text: string }[];
  progress: KanaProgress;
  className?: string;
}) {
  const { readingCourse } = LANGUAGES[lang];
  if (!readingCourse) return null;
  const known = hiragana.filter(({ id }) => isMastered(progress[id])).length;
  const name = readingCourse.label.toLowerCase();
  return (
    <NextStep
      above="Avant les kanji"
      title={`Apprends à lire les ${name}`}
      text={`La lecture de chaque kanji s’écrit en ${name}.${known > 0 ? ` Tu as acquis ${known} hiragana sur ${hiragana.length}.` : ""}`}
      signs={hiragana.filter(({ id }) => !isMastered(progress[id])).slice(0, 5)}
      progress={progress}
      action={
        <Link href={langHref(lang, `/${readingCourse.slug}`)} className="btn-primary">
          {known > 0 ? "Continuer" : "Commencer par"} les {name}
        </Link>
      }
      className={className}
    />
  );
}
