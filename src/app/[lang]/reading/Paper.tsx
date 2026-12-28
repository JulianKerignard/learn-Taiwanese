import type { KeyboardEvent, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { LanguageConfig } from "@/lib/language";
import type { Block, GradedText, ReadingWord, Run } from "./text";
import styles from "./paper.module.css";

/** What the reader asked about: a sentence, or one word of it. */
export interface Selection {
  sentence: number;
  word?: ReadingWord;
}

/** The row that opened the text has left the page with the list. */
const focusOnMount = (title: HTMLElement | null) => title?.focus({ preventScroll: true });

/**
 * The text on manuscript paper. A word touched answers for itself, anything else
 * for its sentence. Each sentence is one button, named by its text: the squares
 * would be read out character by character.
 */
export default function Paper({
  language,
  text,
  lines,
  known,
  showReadings,
  selection,
  heard,
  onSelect,
  note,
}: {
  language: LanguageConfig;
  text: GradedText;
  /** The sentences, cut by runsOf(). */
  lines: Run[][];
  /** Words that are not new to this learner any more. */
  known: Set<string>;
  showReadings: boolean;
  selection: Selection | null;
  /** The sentence being read aloud. */
  heard: number | null;
  onSelect: (selection: Selection) => void;
  /** Follows the sentence it explains. */
  note: ReactNode;
}) {
  const { contentLang, manuscript } = language;

  function onKeyDown(event: KeyboardEvent, sentence: number) {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    onSelect({ sentence });
  }

  return (
    <div className={styles.fit}>
      <div className={styles.paper} data-readings={showReadings || undefined}>
        <h2
          ref={focusOnMount}
          tabIndex={-1}
          aria-label={text.title}
          lang={contentLang}
          className={cn(styles.title, "chinese focus-visible:outline-none")}
        >
          <Blank squares={manuscript.title} />
          {[...text.title].map((char, i) => (
            <Characters key={i} block={{ before: "", text: char, after: "" }} />
          ))}
        </h2>
        {lines.map((runs, i) => {
          const open = selection?.sentence === i;
          return (
            <div key={i} className={styles.line}>
              {i === 0 && <Blank squares={manuscript.paragraph} />}
              <span
                role="button"
                tabIndex={0}
                lang={contentLang}
                aria-expanded={open}
                data-sentence={i}
                data-open={(open && !selection.word) || undefined}
                data-heard={heard === i || undefined}
                onClick={() => onSelect({ sentence: i })}
                onKeyDown={(event) => onKeyDown(event, i)}
                className={cn(styles.sentence, "chinese")}
              >
                <span className="sr-only">{text.sentences[i].native}</span>
                <span aria-hidden="true">
                  {runs.map(({ word, blocks }, j) =>
                    word ? (
                      <span
                        key={j}
                        data-open={(open && selection.word === word) || undefined}
                        onClick={(event) => {
                          // The full stop on its last line is the sentence's, not the word's.
                          if ((event.target as Element).classList.contains(styles.mark)) return;
                          event.stopPropagation();
                          onSelect({ sentence: i, word });
                        }}
                        className={cn(styles.word, word.isNew && !known.has(word.term) && "text-spot")}
                      >
                        {blocks.map((block, k) => (
                          <Characters key={k} block={block} printed={!text.sentences[i].segments} gloss={k === 0 ? word.french : undefined} />
                        ))}
                      </span>
                    ) : (
                      blocks.map((block, k) => <Characters key={`${j}-${k}`} block={block} printed={!text.sentences[i].segments} />)
                    )
                  )}
                </span>
              </span>
              {open && note}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** A block, its reading above it. */
function Characters({
  block,
  printed,
  gloss,
}: {
  block: Block;
  /** Pinyin, not kana. */
  printed?: boolean;
  /** What the word means, on its first block. */
  gloss?: string;
}) {
  const { before, text, after, reading } = block;
  return (
    <span className={styles.block}>
      {reading && (
        <span
          className={cn(styles.reading, "text-soft", printed && "font-sans font-normal [-webkit-text-stroke-width:0]")}
          style={{ left: `calc(var(--cell) * ${before.length})`, width: `calc(var(--cell) * ${text.length})` }}
        >
          {reading}
        </span>
      )}
      {gloss && (
        <span lang="fr" className={cn(styles.gloss, "bg-white pr-1.5 font-sans font-normal text-ink [-webkit-text-stroke-width:0]")}>
          {gloss}
        </span>
      )}
      <Squares text={before} mark />
      <Squares text={text} />
      <Squares text={after} mark />
    </span>
  );
}

function Squares({ text, mark }: { text: string; mark?: boolean }) {
  return [...text].map((char, i) => (
    <span key={i} className={cn(styles.cell, mark && [styles.mark, "text-ink"])}>
      {char}
    </span>
  ));
}

function Blank({ squares }: { squares: number }) {
  return <span className={cn(styles.block, styles.indent)} style={{ width: `calc(var(--cell) * ${squares})` }} />;
}
