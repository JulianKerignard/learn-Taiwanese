"use client";

import ReviewSession from "@/components/ReviewSession";
import {
  filterCardsByTopic,
  topicLabel,
  type LessonRef,
  type RevisionContext,
} from "@/lib/revision";
import { readSettings } from "@/lib/display";
import { LANGUAGES, type LanguageSegment } from "@/lib/language";
import type { SM2Card } from "@/types";

export default function RevisionSession({
  lang,
  topicId,
  lessons,
}: {
  lang: LanguageSegment;
  topicId: string;
  lessons: LessonRef[];
}) {
  const label = lessons.find((l) => l.slug === topicId)?.title ?? topicLabel(lang, topicId);
  // Runs in the browser, when the session is composed: the settings are there.
  const filter =
    topicId === "all"
      ? undefined
      : (cards: SM2Card[]) => {
          const { dailyNewCards } = readSettings();
          const ctx: RevisionContext = { code: LANGUAGES[lang].code, lessons, dailyNewCards };
          return filterCardsByTopic(ctx, cards, topicId);
        };

  return <ReviewSession lang={lang} title={label} cardFilter={filter} />;
}
