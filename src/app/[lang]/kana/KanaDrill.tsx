"use client";

import Drill from "@/components/signs/Drill";
import type { LanguageSegment } from "@/lib/language";
import type { SignAnswer } from "@/lib/mastery";
import type { KanaProgress, KanaScript } from "@/types/kana";
import { NOUN, drillQuestions, entryOf, lessonsOf, oneMore, type DrillMode, type KanaCourse } from "./kana-ui";

const MODES: { id: DrillMode; label: string; note: string }[] = [
  { id: "kana-romaji", label: "Lire", note: "Un signe, quatre lectures" },
  { id: "romaji-kana", label: "Reconnaître", note: "Une lecture, quatre signes" },
  { id: "listen", label: "Écouter", note: "Un son, quatre signes" },
  { id: "type", label: "Écrire en rōmaji", note: "Un signe, sa lecture au clavier" },
];

/** Beyond this, "weak" would mean everything. */
const WEAK_LIMIT = 20;

export default function KanaDrill({
  lang,
  script,
  course,
  progress,
  onAnswer,
}: {
  lang: LanguageSegment;
  script: KanaScript;
  course: KanaCourse;
  progress: KanaProgress;
  onAnswer: (answer: SignAnswer) => void;
}) {
  return (
    <Drill
      lang={lang}
      head="kana"
      modes={MODES}
      lessons={lessonsOf(course.lessons, script).map(({ id, title, kana }, i) => ({ id, number: i + 1, title, signs: kana }))}
      signs={course.kana.filter((k) => k.script === script).map(entryOf)}
      progress={progress}
      weakLimit={WEAK_LIMIT}
      noun={NOUN}
      build={(ids, seen, mode, count) => drillQuestions({ ids, seen, mode, count }, course, progress, Math.random)}
      ask={(id) => oneMore(id, course, progress, Math.random)}
      onAnswer={onAnswer}
    />
  );
}
