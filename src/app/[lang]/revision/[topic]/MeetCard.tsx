"use client";

import { useEffect } from "react";
import Mixed from "@/components/Mixed";
import Question from "@/components/Question";
import Term, { Spoken, annotate } from "./Term";
import { useDisplayMode } from "@/lib/display";
import { speak } from "@/lib/tts";
import type { SM2Card } from "@/types";

/** A word never seen in review: how it is written, said and translated, before any question about it. */
export default function MeetCard({
  card,
  furigana,
  first,
  onNext,
  onKnown,
}: {
  card: SM2Card;
  furigana: boolean;
  /** The first of the sitting says what is going to happen. */
  first: boolean;
  onNext: () => void;
  onKnown: () => void;
}) {
  const annotation = annotate(card, furigana, useDisplayMode());

  useEffect(() => {
    speak(card.front).catch(() => {});
  }, [card.front]);

  return (
    <Question
      title={card.type === "phrase" ? "Phrase nouvelle" : "Mot nouveau"}
      answer={
        <>
          <p className="text-2xl leading-tight font-bold wrap-break-word md:text-3xl">
            <Mixed>{card.back}</Mixed>
          </p>
          {first && <p className="max-w-[40ch]">Regarde-le et écoute-le bien&nbsp;: il te sera demandé dans un instant.</p>}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <button type="button" data-next="" data-reveal="" onClick={onNext} className="btn-primary max-md:w-full">
              Suivant
            </button>
            <button type="button" onClick={onKnown} className="link tap-target">
              Je le connais déjà
            </button>
          </div>
        </>
      }
    >
      <Term card={card} annotation={annotation} showReading />
      <Spoken card={card} line={annotation.line} />
    </Question>
  );
}
