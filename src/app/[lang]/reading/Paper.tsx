import type { CSSProperties, KeyboardEvent, ReactNode } from "react";
import { SideReading } from "@/components/Squares";
import { cn } from "@/lib/cn";
import type { LanguageConfig } from "@/lib/language";
import styles from "./paper.module.css";
import type { Block, GradedText, ReadingWord, Run } from "./text";
import type { Annotation } from "./useAnnotation";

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
  annotation,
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
  annotation: Annotation;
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
      <div
        className={styles.paper}
        data-readings={showReadings || undefined}
        data-side={annotation.side || undefined}
        style={{ "--rows": annotation.above.length } as CSSProperties}
      >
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
                          <Characters key={k} block={block} annotation={annotation} gloss={k === 0 ? word.french : undefined} />
                        ))}
                      </span>
                    ) : (
                      blocks.map((block, k) => <Characters key={`${j}-${k}`} block={block} annotation={annotation} />)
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

/** Not by hand: Latin letters. */
const PRINTED = "font-sans font-normal [-webkit-text-stroke-width:0]";

/** A block, its readings around it. */
function Characters({
  block,
  annotation,
  gloss,
}: {
  block: Block;
  annotation?: Annotation;
  /** What the word means, on its first block. */
  gloss?: string;
}) {
  const { before, text, after } = block;
  return (
    <span className={styles.block}>
      {annotation?.above.map(
        (reading, row) =>
          block[reading] && (
            <span
              key={reading}
              className={cn(styles.reading, styles.above, "text-soft", reading === "romanization" && PRINTED)}
              style={{ "--row-at": row, "--from": before.length, "--over": text.length } as CSSProperties}
            >
              {block[reading]}
            </span>
          )
      )}
      {gloss && (
        <span lang="fr" className={cn(styles.gloss, PRINTED, "bg-white pr-1.5 text-ink")}>
          {gloss}
        </span>
      )}
      <Squares text={before} mark />
      <Squares text={text} zhuyin={annotation?.side ? block.reading : undefined} />
      <Squares text={after} mark />
    </span>
  );
}

function Squares({ text, zhuyin, mark }: { text: string; /** Of its only character. */ zhuyin?: string; mark?: boolean }) {
  return [...text].map((char, i) => (
    <span key={i} className={cn(styles.cell, mark && [styles.mark, "text-ink"])}>
      {char}
      {zhuyin && (
        <span className={cn(styles.reading, styles.side, "text-soft")}>
          {/* The dot of 亮 (˙ㄌㄧㄤ) is one mark more than its square is high. */}
          <SideReading reading={zhuyin} className={cn(/^˙.{3}/.test(zhuyin) && "mb-[0.3em] tracking-[-0.15em]")} />
        </span>
      )}
    </span>
  ));
}

function Blank({ squares }: { squares: number }) {
  return <span className={cn(styles.block, styles.indent)} style={{ width: `calc(var(--pitch) * ${squares})` }} />;
}
