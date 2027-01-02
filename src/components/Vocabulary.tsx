"use client";

import { useRef } from "react";
import Link from "next/link";
import AudioButton from "./AudioButton";
import { useContentLang } from "./ContentLanguage";
import Native, { useReadings } from "./Native";
import { Inline } from "./RichText";
import Squares from "./Squares";
import { createCard } from "@/lib/cards";
import { cn } from "@/lib/cn";
import { SKIP_OFFSCREEN } from "@/lib/offscreen";
import { addNewCards, getCards } from "@/lib/storage";
import { useStoredState } from "@/lib/use-client-state";
import type { SM2Card, VocabularyItem } from "@/types";

export interface Cards {
  words: VocabularyItem[];
  /** A card is `${prefix}-${term}`: the learner's reviews are filed under these ids. */
  prefix: string;
  lessonId: string;
  reviewHref: string;
  /** Receives the whole store once the words are in it. */
  onAdd?: (cards: SM2Card[]) => void;
}

/** The words of a lesson, each written once in practice squares, and what turns them into review cards. */
export default function Vocabulary(cards: Cards) {
  return (
    <div className="grid gap-x-16 gap-y-8 lg:grid-cols-[1fr_20rem]">
      <div className="lg:sticky lg:top-20 lg:order-last lg:self-start">
        <AddWords {...cards} />
      </div>
      <ul className="ruled">
        {cards.words.map((word) => (
          <Word key={word.term} word={word} />
        ))}
      </ul>
    </div>
  );
}

/** Past this many characters a phrase reads better written out than in small squares. */
const LONGEST_IN_SQUARES = 6;
const SQUARE = "4rem";

/** Gives each character of a term its zhuyin; a letter in it (T恤) has none. */
function perCharacter(term: string, syllables: string[]): string[] {
  const rest = [...syllables];
  return [...term].map((char) => (/\p{Script=Han}/u.test(char) ? (rest.shift() ?? "") : ""));
}

function Word({ word }: { word: VocabularyItem }) {
  const contentLang = useContentLang();
  const { term, romanization, reading, segments, french, example } = word;
  const text = { native: term, romanization, reading, segments };
  const { furigana, zhuyin, pinyin, line } = useReadings(text);
  const length = [...term].length;
  // Pinyin is wider than a square: it goes under them.
  const under = line ?? (pinyin ? romanization : undefined);
  return (
    <li
      className={cn(
        SKIP_OFFSCREEN,
        "grid gap-x-8 gap-y-2.5 py-5 [--offscreen-size:14rem] md:grid-cols-[20rem_1fr] md:[--offscreen-size:8.5rem]"
      )}
    >
      {length > LONGEST_IN_SQUARES ? (
        <Native {...text} size="xl" />
      ) : (
        <div>
          <div className="flex items-end gap-2">
            {/* Squares fill the width they are given: the word's own leaves the speaker next to it. */}
            <div style={{ width: `min(100% - 2.75rem, ${length} * ${SQUARE} + 2px)` }}>
              <Squares
                text={term}
                lang={contentLang}
                segments={furigana}
                readings={zhuyin && perCharacter(term, zhuyin)}
                size={SQUARE}
              />
            </div>
            <AudioButton text={term} className="mb-3" />
          </div>
          {under && <p className="mt-1.5 text-soft">{under}</p>}
        </div>
      )}
      <div className="min-w-0 md:pt-3">
        <p className="text-lg leading-snug font-bold md:text-xl">
          <Inline>{french}</Inline>
        </p>
        {example && (
          <>
            <Native native={example.sentence} romanization={example.romanization} size="md" audio={false} className="mt-1.5" />
            <p className="text-sm text-soft">
              <Inline>{example.translation}</Inline>
            </p>
          </>
        )}
      </div>
    </li>
  );
}

/** The button that turns words into review cards, then the way to review them. */
export function AddWords({ words, prefix, lessonId, reviewHref, onAdd, look = "btn-primary" }: Cards & { look?: string }) {
  const idOf = (word: VocabularyItem) => `${prefix}-${word.term}`;
  const [known, setKnown, ready] = useStoredState(() => {
    const ids = new Set(getCards().map((card) => card.id));
    return words.filter((word) => ids.has(idOf(word))).length;
  }, 0);
  const panel = useRef<HTMLDivElement>(null);
  const missing = words.length - known;
  const plural = words.length > 1;

  function add() {
    const cards = addNewCards(
      words.map((word) =>
        createCard({
          id: idOf(word),
          front: word.term,
          back: word.french,
          romanization: word.romanization,
          reading: word.reading,
          segments: word.segments,
          type: "vocabulary",
          lessonId,
        })
      )
    );
    onAdd?.(cards);
    setKnown(words.length);
    // The button leaves the page with the click.
    panel.current?.focus();
  }

  return (
    // A returning learner may have them all already: nothing is offered before that is known.
    <div ref={panel} tabIndex={-1} className={cn("focus-visible:outline-none", !ready && "until-ready")}>
      {missing > 0 ? (
        <>
          <button type="button" onClick={add} className={cn(look, "max-md:w-full")}>
            {known > 0
              ? `Ajouter ${missing > 1 ? `les ${missing} mots qui manquent` : "le mot qui manque"}`
              : plural
                ? `Ajouter ces ${words.length} mots`
                : "Ajouter ce mot"}
          </button>
          <p className="mt-3 text-sm text-soft">
            {known > 0
              ? `${known > 1 ? `${known} sont déjà` : "Un est déjà"} dans tes cartes de révision.`
              : `Tes cartes de révision ${plural ? "les ramèneront chacun" : "le ramèneront"} au moment où tu allais l’oublier.`}
          </p>
        </>
      ) : (
        <p>
          <strong className="block">{plural ? `Ces ${words.length} mots sont dans tes cartes` : "Ce mot est dans tes cartes"}</strong>
          <Link href={reviewHref} className="link tap-target">
            {plural ? "Les réviser" : "Le réviser"}
          </Link>
        </p>
      )}
    </div>
  );
}
