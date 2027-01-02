"use client";

import Drill from "@/components/signs/Drill";
import type { LanguageSegment } from "@/lib/language";
import type { SignAnswer } from "@/lib/mastery";
import type { KanjiProgress } from "@/types/kanji";
import { NOUN, drillQuestions, entryOf, oneMore, type DrillMode, type KanjiCourse } from "./kanji-ui";

const MODES: { id: DrillMode; label: string; note: string }[] = [
  { id: "meaning", label: "Le sens", note: "Un kanji, quatre sens" },
  { id: "reading", label: "La lecture", note: "Un mot, quatre lectures" },
  { id: "word", label: "Le kanji manquant", note: "Un mot, quatre kanji" },
  { id: "mixed", label: "Tout mélanger", note: "Les trois à la suite" },
];

const WEAK_LIMIT = 30;

export default function KanjiDrill({
  lang,
  course,
  progress,
  onAnswer,
}: {
  lang: LanguageSegment;
  course: KanjiCourse;
  progress: KanjiProgress;
  onAnswer: (answer: SignAnswer) => void;
}) {
  return (
    <Drill
      lang={lang}
      head="kanji"
      modes={MODES}
      lessons={course.lessons.map(({ unitId, number, unitTitle, kanji }) => ({ id: unitId, number, title: unitTitle, signs: kanji }))}
      signs={course.kanji.map((card) => entryOf(card, course.words))}
      progress={progress}
      weakLimit={WEAK_LIMIT}
      noun={NOUN}
      build={(ids, seen, mode, count) => drillQuestions({ ids, seen, mode, count }, course, progress, Math.random)}
      ask={(id) => oneMore(id, course, progress, Math.random)}
      onAnswer={onAnswer}
    />
  );
}
