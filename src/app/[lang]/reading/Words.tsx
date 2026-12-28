"use client";

import type { ReactNode } from "react";
import AudioButton from "@/components/AudioButton";
import Mixed from "@/components/Mixed";
import { Tick } from "@/components/RedPen";
import RubyText from "@/components/RubyText";
import { cn } from "@/lib/cn";
import { cardSegments, useDisplayMode, usesFurigana } from "@/lib/display";
import type { LanguageConfig } from "@/lib/language";
import type { ReadingWord } from "./text";

/** What a word of a text needs from the page: who reads, and which words they have. */
export interface WordShelf {
  language: LanguageConfig;
  known: Set<string>;
  add: (words: ReadingWord[]) => void;
}

/** A word by hand, with the readings this learner asked for. `children` stand right after the characters. */
export function Term({
  word,
  language,
  className,
  children,
}: {
  word: ReadingWord;
  language: LanguageConfig;
  className?: string;
  children?: ReactNode;
}) {
  const mode = useDisplayMode();
  const { term, reading, romanization } = word;
  const segments = usesFurigana(language) ? cardSegments({ front: term, reading, segments: word.segments }) : null;
  const zhuyin = !usesFurigana(language) && mode !== "romanization";
  return (
    <span className="flex flex-wrap items-baseline gap-x-3">
      <span className={cn("chinese", segments && "leading-[1.7]", className)} lang={language.contentLang}>
        {segments || zhuyin ? (
          <RubyText native={term} romanization={reading} segments={segments} showReading mode="reading" readingSize="sm" />
        ) : (
          term
        )}
      </span>
      {children}
      {mode !== "reading" && <span className="text-base text-soft">{romanization}</span>}
    </span>
  );
}

/** Kept as a button once pressed: it holds the focus. */
export function AddButton({
  word,
  known,
  add,
  short,
  className,
}: Omit<WordShelf, "language"> & {
  word: ReadingWord;
  /** In a list, where the words around say the rest. */
  short?: boolean;
  className?: string;
}) {
  const added = known.has(word.term);
  return (
    <button
      type="button"
      aria-disabled={added}
      aria-label={!short ? undefined : added ? `${word.term} est dans tes cartes` : `Ajouter ${word.term} à tes cartes`}
      onClick={() => !added && add([word])}
      className={cn("tap-target", added ? "flex items-center gap-1.5 font-semibold" : "link", className)}
    >
      {added && <Tick className="size-5" />}
      {added ? !short && "Dans tes cartes" : short ? "Ajouter" : "Ajouter à tes cartes"}
    </button>
  );
}

/** Words of a text, one per ruled line: heard, read, understood, kept. */
export default function Words({ words, className, language, ...shelf }: WordShelf & { words: ReadingWord[]; className?: string }) {
  return (
    <ul className={cn("ruled @container", className)}>
      {words.map((word) => (
        <li key={word.term} className="flex items-start gap-2 py-2.5 @2xl:items-center">
          <AudioButton text={word.term} className="-ml-1.5" />
          <div className="min-w-0 flex-1 @2xl:grid @2xl:grid-cols-[2fr_3fr] @2xl:items-baseline @2xl:gap-x-6">
            <Term word={word} language={language} className="text-xl" />
            <p className="first-letter:uppercase">
              <Mixed>{word.french}</Mixed>
            </p>
          </div>
          <AddButton word={word} {...shelf} short className="mt-1.5 min-w-14 shrink-0 justify-end text-right text-sm @2xl:mt-0" />
        </li>
      ))}
    </ul>
  );
}
