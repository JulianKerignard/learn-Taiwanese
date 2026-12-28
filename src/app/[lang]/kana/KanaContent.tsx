"use client";

import { useCallback } from "react";
import ContentsRow from "@/components/ContentsRow";
import PageHead from "@/components/PageHead";
import { DRILL_VIEW } from "@/components/signs/Drill";
import { WHILE_ON_STAGE } from "@/components/signs/Stage";
import Tabs from "@/components/Tabs";
import Tally from "@/components/Tally";
import { cn } from "@/lib/cn";
import { isMastered, nextBox } from "@/lib/kana";
import { LANGUAGES, langHref, type LanguageSegment } from "@/lib/language";
import { KEYS, storageGet, storageSet } from "@/lib/storage";
import { useClientState, useStoredState } from "@/lib/use-client-state";
import { currentHashView, useHashView } from "@/lib/use-hash-view";
import type { KanaProgress, KanaScript } from "@/types/kana";
import DailySession, { SESSION_VIEW } from "./DailySession";
import KanaChart from "./KanaChart";
import KanaDrill from "./KanaDrill";
import LessonPath from "./LessonPath";
import ReadingPractice from "./ReadingPractice";
import type { KanaCourse } from "./kana-ui";

type Tab = "today" | "path" | "chart" | "drill" | "reading";

const TABS: { id: Tab; label: string }[] = [
  { id: "today", label: "Aujourd’hui" },
  { id: "path", label: "Leçons" },
  { id: "chart", label: "Tableau" },
  { id: "drill", label: "Entraînement" },
  { id: "reading", label: "Lecture" },
];

const EMPTY: KanaProgress = {};
/** Share of the hiragana mastered from which the kanji are suggested. */
const KANJI_READY = 0.75;
const readProgress = () => storageGet<KanaProgress>(KEYS.kanaProgress, EMPTY);
const hasKanji = () => Object.keys(storageGet(KEYS.kanjiProgress, {})).length > 0;
const clock = () => Date.now();

/**
 * The kana reading course: a daily session, the lessons it is made of, the
 * chart, a free drill and words to read, all feeding one mastery record per
 * sign (KEYS.kanaProgress). A sitting takes the whole page over.
 */
export default function KanaContent({ lang, course }: { lang: LanguageSegment; course: KanaCourse }) {
  const [view, open] = useHashView();
  const lessonAt = (id: string | null) => course.lessons.find((lesson) => lesson.id === id);
  /** The tab of the sitting named in the URL. */
  const tabOf = (id: string | null): Tab | null =>
    id === SESSION_VIEW ? "today" : id === DRILL_VIEW ? "drill" : lessonAt(id) ? "path" : null;
  // The daily session is the front door: learning a syllabary is a habit of a
  // few minutes a day.
  const [picked, setTab] = useClientState<Tab>(() => tabOf(currentHashView()) ?? "today", "today");
  const [script, setScript] = useClientState<KanaScript>(() => lessonAt(currentHashView())?.script ?? "hiragana", "hiragana");
  // Back and Forward reach a sitting from whichever tab they find open.
  const tab = tabOf(view) ?? picked;
  const [progress, setProgress, ready] = useStoredState(readProgress, EMPTY);

  const record = useCallback(
    (id: string, correct: boolean) => {
      // From the store, not from this tab's state: another tab or a sync may
      // have written since, and its answers would be erased.
      const stored = readProgress();
      const next = { ...stored, [id]: nextBox(stored[id], correct, clock()) };
      storageSet(KEYS.kanaProgress, next);
      setProgress(next);
    },
    [setProgress]
  );

  function pickTab(id: Tab) {
    setTab(id);
    // A sitting named in the URL but not on stage: a reload has lost its questions.
    if (tabOf(view)) open(null);
  }

  const shared = { lang, course, progress, ready, onAnswer: record };
  return (
    <div className="group/page">
      <div className={WHILE_ON_STAGE}>
        <PageHead lang={lang} title="Apprends à lire" sign="kana">
          D’abord les hiragana, puis les katakana : les mêmes sons.
        </PageHead>
        <div className="page pt-6 pb-0 md:pt-8 md:pb-0">
          <Tabs items={TABS} value={tab} onChange={pickTab} label="Kana" className="max-md:-mx-(--gutter) max-md:px-(--gutter)" />
          {/* The daily session follows the order of the lessons across both scripts, the words mix them. */}
          {(tab === "path" || tab === "chart" || tab === "drill") && (
            <div className="mt-6 grid grid-cols-2 gap-2 md:mt-8 md:gap-6">
              <ScriptButton script="hiragana" active={script === "hiragana"} course={course} progress={progress} onPick={setScript} />
              <ScriptButton script="katakana" active={script === "katakana"} course={course} progress={progress} onPick={setScript} />
            </div>
          )}
        </div>
      </div>

      {/* Hidden, not unmounted: looking a sign up in the chart in the middle of
          a session must not throw the session away. */}
      <div id="panel-today" role="tabpanel" aria-labelledby="tab-today" hidden={tab !== "today"}>
        <DailySession {...shared} active={tab === "today"} />
        {ready && <KanjiNext lang={lang} course={course} progress={progress} />}
      </div>
      {tab !== "today" && (
        <div id={`panel-${tab}`} role="tabpanel" aria-labelledby={`tab-${tab}`}>
          {tab === "path" && <LessonPath {...shared} script={script} />}
          {tab === "chart" && <KanaChart script={script} course={course} progress={progress} />}
          {/* A sitting or the lessons ticked belong to one script. */}
          {tab === "drill" && <KanaDrill key={script} {...shared} script={script} />}
          {tab === "reading" && (
            <ReadingPractice
              {...shared}
              onFirstLesson={() => {
                setTab("path");
                open(course.lessons[0].id);
              }}
            />
          )}
        </div>
      )}
    </div>
  );
}

function ScriptButton({
  script,
  active,
  course,
  progress,
  onPick,
}: {
  script: KanaScript;
  active: boolean;
  course: KanaCourse;
  progress: KanaProgress;
  onPick: (script: KanaScript) => void;
}) {
  const signs = course.kana.filter((k) => k.script === script);
  const mastered = signs.filter((k) => isMastered(progress[k.id])).length;
  return (
    <button
      type="button"
      onClick={() => onPick(script)}
      aria-current={active ? "true" : undefined}
      className={cn("group cursor-pointer border-t-4 pt-2.5 text-left", active ? "border-spot" : "border-rule hover:border-spot")}
    >
      <span className={cn("block text-xl leading-none font-extrabold [font-stretch:88%] md:text-3xl", !active && "text-soft group-hover:text-ink")}>
        {script === "hiragana" ? "Hiragana" : "Katakana"}
      </span>
      <span className="mt-1.5 block text-sm md:text-base">{script === "hiragana" ? "Les mots japonais" : "Les mots étrangers"}</span>
      <Tally value={mastered} max={signs.length} className="mt-3" />
      <span className="mt-2 block text-sm text-soft tabular-nums">
        {mastered > 0 ? `${mastered} / ${signs.length} acquis` : `${signs.length} signes`}
      </span>
    </button>
  );
}

/** Once the hiragana are mostly read, the kanji are the next step, in an edition that teaches them. */
function KanjiNext({ lang, course, progress }: { lang: LanguageSegment; course: KanaCourse; progress: KanaProgress }) {
  const { kanjiCourse, signs, contentLang } = LANGUAGES[lang];
  const [started] = useStoredState(hasKanji, true);
  const hiragana = course.kana.filter((k) => k.script === "hiragana");
  const mastered = hiragana.filter((k) => isMastered(progress[k.id])).length;
  if (!kanjiCourse || started || mastered < hiragana.length * KANJI_READY) return null;
  return (
    <div className={cn("page pt-0 md:pt-0", WHILE_ON_STAGE)}>
      <div className="ruled">
        <ContentsRow
          href={langHref(lang, `/${kanjiCourse.slug}`)}
          glyph={signs.kanji.text[0]}
          contentLang={contentLang}
          title="Passe aux kanji"
          note="Tu lis déjà les hiragana : découvre les kanji des mots de ton parcours."
          headingLevel="h2"
        />
      </div>
    </div>
  );
}
