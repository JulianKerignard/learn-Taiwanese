"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import AudioButton from "@/components/AudioButton";
import Mixed from "@/components/Mixed";
import { cn } from "@/lib/cn";
import { useDisplayMode, usesFurigana } from "@/lib/display";
import type { Selection } from "./Paper";
import type { ReadingSentence, ReadingWord } from "./text";
import Words, { AddButton, Term, type WordShelf } from "./Words";
import styles from "./paper.module.css";

export interface NotePlace extends Selection {
  /** Where on the screen a phone keeps the sentence: another note may close above it. */
  top: number;
}

/** A note on the text: in the margin, level with its sentence, or under it on a phone. */
export function Note({ place, children }: { place: NotePlace; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const note = ref.current!;
    const sentence = note.previousElementSibling!;
    const first = sentence.querySelector<HTMLElement>(`.${styles.block}`)!;
    const paper = first.offsetParent as HTMLElement;
    /** In the margin: never past the end of the paper, where the page goes on. */
    const level = () => {
      note.style.top = `${Math.max(0, Math.min(first.offsetTop, paper.offsetHeight - note.offsetHeight))}px`;
    };
    level();
    if (getComputedStyle(note).position === "absolute") sentence.scrollIntoView({ block: "nearest" });
    else window.scrollBy(0, sentence.getBoundingClientRect().top - place.top);
    note.scrollIntoView({ block: "nearest" });
    // On a tablet turned round, the lines break elsewhere. A resize event would come before they do.
    const lines = new ResizeObserver(level);
    lines.observe(paper);
    return () => lines.disconnect();
  }, [place]);
  return (
    <div ref={ref} className={cn(styles.note, "py-5 leading-normal md:py-0")}>
      {children}
    </div>
  );
}

export function WordNote({ word, onSentence, ...shelf }: WordShelf & { word: ReadingWord; onSentence: () => void }) {
  return (
    <>
      <Term word={word} language={shelf.language} className="text-3xl">
        <AudioButton text={word.term} className="-mx-1.5 self-center" />
      </Term>
      <p className="mt-1 text-xl leading-tight font-bold first-letter:uppercase">
        <Mixed>{word.french}</Mixed>
      </p>
      <div className="mt-4 flex flex-wrap gap-x-6 gap-y-4">
        <AddButton word={word} known={shelf.known} add={shelf.add} />
        <button type="button" onClick={onSentence} className="link tap-target">
          Traduire la phrase
        </button>
      </div>
    </>
  );
}

export function SentenceNote({ sentence, words, ...shelf }: WordShelf & { sentence: ReadingSentence; words: ReadingWord[] }) {
  // Over the squares, pinyin says it all. Rōmaji goes sign by sign there: here, word by word.
  const romanized = useDisplayMode() !== "reading" && usesFurigana(shelf.language);
  return (
    <>
      <p className="text-lg font-bold">
        <Mixed>{sentence.french}</Mixed>
      </p>
      {romanized && <p className="mt-1 text-soft">{sentence.romanization}</p>}
      {words.length > 0 && <Words words={words} {...shelf} className="mt-4" />}
    </>
  );
}
