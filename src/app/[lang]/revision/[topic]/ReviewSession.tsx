"use client";

import { useEffect, useMemo, useState } from "react";
import SittingHead from "@/components/SittingHead";
import Stage from "@/components/signs/Stage";
import { isNewCard } from "@/lib/cards";
import { usesFurigana } from "@/lib/display";
import { Rating, schedule } from "@/lib/fsrs";
import { LANGUAGES, langHref, type LanguageSegment } from "@/lib/language";
import { distractorsFor, waysInto } from "@/lib/review";
import { prefetchSpeech } from "@/lib/tts";
import type { ReviewMode, SM2Card } from "@/types";
import AskCard from "./AskCard";
import MeetCard from "./MeetCard";
import NothingDue from "./NothingDue";
import ReviewCopy from "./ReviewCopy";
import { useReview } from "./useReview";

const initial = ({ front }: SM2Card) => [...front][0];

/** The cards due in a deck, one screen at a time, then the marked copy. */
export default function ReviewSession({
  lang,
  title,
  cardFilter,
}: {
  lang: LanguageSegment;
  /** What is being reviewed: "Toutes les cartes", a unit, a theme. */
  title: string;
  cardFilter?: (cards: SM2Card[]) => SM2Card[];
}) {
  const language = LANGUAGES[lang];
  const review = useReview(cardFilter);
  const { ready, step, upcoming, at, cards, met, outcomes, pool } = review;
  const [muted, setMuted] = useState(false);

  // Said as they appear, or a tap away: have this word and the next one ready.
  const [now, next] = [step?.card.front, upcoming?.card.front];
  useEffect(() => {
    prefetchSpeech([now, next].filter((text) => text !== undefined));
  }, [now, next]);

  const distractors = useMemo(() => (step?.kind === "ask" ? distractorsFor(step.card, pool) : []), [step, pool]);

  if (ready && cards.length === 0) return <NothingDue lang={lang} deck={review.deck} />;
  if (ready && !step) return <ReviewCopy lang={lang} title={title} review={review} />;

  const known = cards.filter(({ id }) => outcomes[id]?.known).length;
  const furigana = usesFurigana(language);
  return (
    <>
      <SittingHead
        title={title}
        exit={langHref(lang, "/revision")}
        lang={language.contentLang}
        total={cards.length}
        // A square per card: traced once seen, inked once known.
        written={cards.map((card) => (outcomes[card.id]?.known ? initial(card) : undefined))}
        traced={cards.map((card) => (met.has(card.id) ? initial(card) : undefined))}
        at={cards.findIndex(({ id }) => id === step?.card.id)}
        aside={
          cards.length > 0 && (
            <p className="shrink-0 tabular-nums">
              {known} / {cards.length}
              <span className="sr-only"> cartes sues</span>
            </p>
          )
        }
      />
      {step && (
        <Stage at={at}>
          {step.kind === "meet" ? (
            <MeetCard
              key={at}
              card={step.card}
              furigana={furigana}
              first={met.size === 0}
              ways={isNewCard(step.card) ? undefined : waysInto(step.card, pool)}
              onNext={review.pass}
              onKnown={() => review.grade(5, schedule(step.card)[Rating.Easy])}
            />
          ) : (
            <AskCard
              key={`${at}:${muted}`}
              card={step.card}
              mode={askable(step.mode, muted, distractors.length)}
              again={step.again}
              helped={met.has(step.card.id) && !isNewCard(step.card)}
              distractors={distractors}
              furigana={furigana}
              onGrade={review.grade}
              onMute={() => setMuted(true)}
            />
          )}
        </Stage>
      )}
    </>
  );
}

/** Without sound, nothing is asked by ear; without another card to tell it from, nothing is asked by choice. */
function askable(mode: ReviewMode, muted: boolean, others: number): ReviewMode {
  const heard = mode === "listening" && muted ? "recognize" : mode;
  return others === 0 && (heard === "recognize" || heard === "listening") ? "recall" : heard;
}
