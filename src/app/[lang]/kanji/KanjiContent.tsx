"use client";

import { useCallback } from "react";
import PageHead from "@/components/PageHead";
import { DRILL_VIEW } from "@/components/signs/Drill";
import { WHILE_ON_STAGE } from "@/components/signs/Stage";
import Tabs from "@/components/Tabs";
import { nextBox } from "@/lib/kanji";
import type { LanguageSegment } from "@/lib/language";
import { KEYS, storageGet, storageSet } from "@/lib/storage";
import { useClientState, useStoredState } from "@/lib/use-client-state";
import { currentHashView, useHashView } from "@/lib/use-hash-view";
import type { PathProgress } from "@/types/course";
import type { KanjiProgress } from "@/types/kanji";
import type { KanjiCourse } from "./kanji-ui";
import KanjiDrill from "./KanjiDrill";
import KanjiPath from "./KanjiPath";
import KanjiWall from "./KanjiWall";

type Tab = "path" | "wall" | "drill";

const TABS: { id: Tab; label: string }[] = [
  { id: "path", label: "Leçons" },
  { id: "wall", label: "Tous les kanji" },
  { id: "drill", label: "Entraînement" },
];

const EMPTY: KanjiProgress = {};
const readProgress = () => storageGet<KanjiProgress>(KEYS.kanjiProgress, EMPTY);
// Only the current unit is needed: read the stored record directly rather than
// through src/lib/progress.ts, which brings the course catalogue of both editions.
const readCurrentUnit = () => storageGet<Partial<PathProgress> | null>(KEYS.courseProgress, null)?.currentUnit ?? null;
const clock = () => Date.now();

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
}: {
  lang: LanguageSegment;
  course: KanjiCourse;
  unitNumbers: Record<string, number>;
}) {
  const [view, open] = useHashView();
  /** The tab of the sitting named in the URL. */
  const tabOf = (id: string | null): Tab | null =>
    id === DRILL_VIEW ? "drill" : course.lessons.some((lesson) => lesson.unitId === id) ? "path" : null;
  const [picked, setTab] = useClientState<Tab>(() => tabOf(currentHashView()) ?? "path", "path");
  // Back and Forward reach a sitting from whichever tab they find open.
  const tab = tabOf(view) ?? picked;
  const [progress, setProgress, ready] = useStoredState(readProgress, EMPTY);
  const [currentUnit] = useStoredState(readCurrentUnit, null);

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
        <PageHead lang={lang} title="Les kanji de tes mots" sign="kanji">
          Les kana notent les sons, <span className="whitespace-nowrap">les kanji le sens.</span>
        </PageHead>
        <div className="page pt-6 pb-0 md:pt-8 md:pb-0">
          <Tabs items={TABS} value={tab} onChange={pickTab} label="Kanji" className="max-md:-mx-(--gutter) max-md:px-(--gutter)" />
        </div>
      </div>
      <div id={`panel-${tab}`} role="tabpanel" aria-labelledby={`tab-${tab}`}>
        {tab === "path" && <KanjiPath {...shared} currentUnit={(currentUnit && unitNumbers[currentUnit]) || 0} ready={ready} />}
        {tab === "wall" && <KanjiWall lang={lang} course={course} progress={progress} />}
        {tab === "drill" && <KanjiDrill {...shared} />}
      </div>
    </div>
  );
}
