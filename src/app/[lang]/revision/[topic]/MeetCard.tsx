"use client";

import { useEffect } from "react";
import Mixed from "@/components/Mixed";
import Question from "@/components/Question";
import Term, { Spoken, annotate } from "./Term";
import WordRow from "./WordRow";
import { useContentLang } from "@/components/ContentLanguage";
import { useDisplayMode } from "@/lib/display";
import type { waysInto } from "@/lib/review";
import { speak } from "@/lib/tts";
import type { SM2Card } from "@/types";

/** A word never seen in review, or one that keeps being forgotten: how it is written, said and translated, before any question about it. */
export default function MeetCard({
  card,
  furigana,
  first,
  ways,
  onNext,
  onKnown,
}: {
  card: SM2Card;
  furigana: boolean;
  /** The first of the sitting says what is going to happen. */
  first: boolean;
  /** For a word often forgotten: the learner's other cards that lead to it. */
  ways?: ReturnType<typeof waysInto>;
  onNext: () => void;
  onKnown: () => void;
}) {
  const contentLang = useContentLang();
  const phrase = card.type === "phrase";
  const annotation = annotate(card, furigana, useDisplayMode());

  useEffect(() => {
    speak(card.front).catch(() => {});
  }, [card.front]);

  return (
    <Question
      title={ways ? (phrase ? "Une phrase qui t’échappe" : "Un mot qui t’échappe") : phrase ? "Phrase nouvelle" : "Mot nouveau"}
      answer={
        <>
          <p className="text-2xl leading-tight font-bold wrap-break-word md:text-3xl">
            <Mixed>{card.back}</Mixed>
          </p>
          {first && !ways && <p className="max-w-[40ch]">Regarde-le et écoute-le bien&nbsp;: il te sera demandé dans un instant.</p>}
          {ways && ways.length > 0 && (
            <section>
              <h3 className="mb-2">À rapprocher de</h3>
              <ul className="ruled">
                {ways.map(({ character, card: other }) => (
                  <WordRow
                    key={other.id}
                    card={other}
                    furigana={furigana}
                    aside={
                      character && (
                        <span lang={contentLang} className="chinese text-2xl text-spot">
                          {character}
                        </span>
                      )
                    }
                  />
                ))}
              </ul>
            </section>
          )}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <button type="button" data-next="" data-reveal="" onClick={onNext} className="btn-primary max-md:w-full">
              Suivant
            </button>
            {!ways && (
              <button type="button" onClick={onKnown} className="link tap-target">
                Je le connais déjà
              </button>
            )}
          </div>
        </>
      }
    >
      <Term card={card} annotation={annotation} showReading />
      <Spoken card={card} line={annotation.line} />
    </Question>
  );
}
