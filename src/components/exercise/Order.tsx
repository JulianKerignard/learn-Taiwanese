"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { QuestionProps } from "./ExerciseQuestion";
import OptionText from "./OptionText";
import Reply, { STRUCK } from "./Reply";
import Subject, { Title } from "./Subject";
import { Choices } from "@/components/Choices";
import { useContentLang } from "@/components/ContentLanguage";
import Question from "@/components/Question";
import { SQUARES_PER_LINE } from "@/components/Squares";
import { cn } from "@/lib/cn";
import { shuffleArray } from "@/lib/utils";

/** Words to put in order: they are written one by one on squared paper. */
export default function Order({ asked, answer, onAnswer, next }: QuestionProps) {
  const contentLang = useContentLang();
  const [tiles] = useState(() => shuffleArray(asked.options));
  const [picked, setPicked] = useState<number[]>([]);
  const complete = picked.length === tiles.length;
  const check = useRef<HTMLButtonElement>(null);
  // From the keyboard: a digit per word, then Enter.
  useEffect(() => {
    if (complete) check.current?.focus();
  }, [complete]);
  return (
    <Question
      title={<Title asked={asked} />}
      answer={
        <Reply asked={asked} answer={answer} next={next} written>
          {!answer && (
            <>
              <Choices className="flex flex-wrap">
                {tiles.map((tile, i) => {
                  const used = picked.includes(i);
                  return (
                    <button
                      key={i}
                      type="button"
                      data-choice=""
                      disabled={used}
                      onClick={() => setPicked([...picked, i])}
                      className={cn(
                        "flex min-h-14 cursor-pointer items-center gap-2.5 rounded-md border-[1.5px] px-3.5 py-1.5 transition-colors disabled:cursor-default",
                        used ? "border-rule text-rule" : "border-soft/50 bg-white hover:border-spot"
                      )}
                    >
                      <Digit>{i + 1}</Digit>
                      <span lang={contentLang} className="chinese text-2xl leading-tight">
                        <OptionText option={tile} />
                      </span>
                    </button>
                  );
                })}
              </Choices>
              <button
                ref={check}
                type="button"
                disabled={!complete}
                onClick={() => onAnswer(picked.map((i) => tiles[i].text).join(""))}
                className="btn-primary scroll-mb-6 self-start max-md:w-full"
              >
                Vérifier
              </button>
            </>
          )}
        </Reply>
      }
    >
      <Subject asked={asked} answer={answer} />
      <Paper
        words={picked.map((i) => tiles[i].text)}
        length={tiles.reduce((sum, tile) => sum + [...tile.text].length, 0)}
        verdict={answer?.right}
        onTakeBack={answer ? undefined : (at) => setPicked(picked.filter((_, i) => i !== at))}
      />
      {!answer && (
        <p className="text-sm text-soft">
          {picked.length > 0 ? "Appuie sur un mot posé pour le reprendre." : "Appuie sur les mots dans l’ordre."}
        </p>
      )}
    </Question>
  );
}

/** The key that picks an answer, where there are keys. */
function Digit({ children }: { children: number }) {
  return (
    <span aria-hidden="true" className="hidden text-sm opacity-70 tabular-nums [@media(hover:hover)]:block">
      {children}
    </span>
  );
}

/** Squared paper, and a sentence written on it word by word: a line ends where the squares do. */
function Paper({
  words,
  length,
  verdict,
  onTakeBack,
}: {
  words: string[];
  /** Characters in the whole sentence: the paper is cut to size from the start. */
  length: number;
  verdict?: boolean;
  onTakeBack?: (at: number) => void;
}) {
  const contentLang = useContentLang();
  const squares = Math.ceil(length / SQUARES_PER_LINE) * SQUARES_PER_LINE;
  return (
    <div role="group" aria-label="Ta phrase" lang={contentLang} data-right={verdict ? "" : undefined} className="squares-fit relative">
      <span aria-hidden="true" className="squares flex-wrap" style={{ "--n": SQUARES_PER_LINE, "--size": "100rem" } as CSSProperties}>
        {Array.from({ length: squares }, (_, i) => (
          <span key={i} />
        ))}
      </span>
      <span
        className={cn("chinese absolute inset-0 leading-(--cell)", verdict && "text-ok")}
        style={{ "--cell": `calc((100cqw - 2px) / ${SQUARES_PER_LINE})`, fontSize: "calc(var(--cell) * 0.78)" } as CSSProperties}
      >
        {words.map((word, i) => {
          const chars = [...word].map((char, j) => (
            <span key={j} className="inline-block size-(--cell) text-center align-top group-hover:bg-wash">
              {char}
            </span>
          ));
          // An inline element, unlike a button, runs on to the next line.
          return onTakeBack ? (
            <span
              key={i}
              role="button"
              tabIndex={0}
              aria-label={`Reprendre ${word}`}
              onClick={() => onTakeBack(i)}
              onKeyDown={(event) => {
                if (event.key !== "Enter" && event.key !== " ") return;
                event.preventDefault();
                onTakeBack(i);
              }}
              className="group cursor-pointer"
            >
              {chars}
            </span>
          ) : (
            <span key={i}>{chars}</span>
          );
        })}
        {verdict === false &&
          Array.from({ length: Math.ceil(length / SQUARES_PER_LINE) }, (_, line) => (
            <span
              key={line}
              className={cn("absolute left-0 h-(--cell)", STRUCK)}
              style={{
                top: `calc(var(--cell) * ${line})`,
                width: `calc(var(--cell) * ${Math.min(length - line * SQUARES_PER_LINE, SQUARES_PER_LINE)})`,
              }}
            />
          ))}
      </span>
    </div>
  );
}
