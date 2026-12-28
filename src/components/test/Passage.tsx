import type { ReactNode } from "react";
import Mixed from "@/components/Mixed";
import Squares from "@/components/Squares";
import { cn } from "@/lib/cn";
import type { Exercise } from "@/types/course";
import { isContent, type Blank, type Printed } from "./print";
import Words, { breaks } from "./Words";

/** What a question is about, as the paper prints it. */
export default function Passage({
  printed: { passage, pieces, blanks },
  exercise,
  written,
  lang,
  corrected,
}: {
  printed: Printed;
  /** The question on screen: a text can hold the blanks of others. */
  exercise: Exercise;
  /** What stands in the blank of a question: the learner's answer, or the right one. */
  written: (exercise: Exercise) => string | undefined;
  /** The contentLang of the edition. */
  lang: string;
  /** On the corrected copy: smaller. */
  corrected?: boolean;
}) {
  if (pieces) {
    return (
      <ul lang={lang} className={cn("chinese flex flex-wrap gap-2", corrected ? "text-lg" : "text-xl md:text-2xl")}>
        {pieces.map((piece, i) => (
          <li key={i} className="border border-rule px-3 py-1.5">
            {piece}
          </li>
        ))}
      </ul>
    );
  }
  if (!passage) return null;
  if (!isContent(passage)) {
    return (
      <p className={cn("text-pretty", !corrected && "text-xl md:text-2xl")}>
        <Mixed>{passage}</Mixed>
      </p>
    );
  }

  const [title, ...lines] = passage.split("\n");
  if (/^〈.+〉$/.test(title)) return <Notice title={title.slice(1, -1)} lines={lines} lang={lang} corrected={corrected} />;

  const length = [...passage].length;
  if (length <= 4) return <Squares text={passage} lang={lang} size={corrected ? "3rem" : "7rem"} />;

  let blank = 0;
  return (
    <p
      lang={lang}
      className={cn(
        "chinese whitespace-pre-line",
        breaks(passage),
        corrected
          ? "text-lg leading-[1.8]"
          : length > 60
            ? "text-lg leading-[1.75] md:text-xl md:leading-loose"
            : length > 16
              ? "text-xl leading-[1.8] md:text-[2.125rem]"
              : "text-2xl leading-[1.8] md:text-[2.125rem]"
      )}
    >
      {passage.split(/(<[^>]+>|___ ?[。、，？]?)/).map((part, i) => {
        if (part.startsWith("___")) {
          const { exercise: asked, number } = blanks![blank++];
          return (
            // With the full stop after it, which would otherwise start a line.
            <span key={i} className="whitespace-nowrap">
              <Gap number={number} asked={asked.id === exercise.id} corrected={corrected}>
                {written(asked)}
              </Gap>
              {part.slice(3).trim() || part.slice(3)}
            </span>
          );
        }
        return part.startsWith("<") ? (
          <span key={i} className="underline decoration-spot decoration-2 underline-offset-[0.3em]">
            {part.slice(1, -1)}
          </span>
        ) : (
          <Words key={i}>{part}</Words>
        );
      })}
    </p>
  );
}

/** A blank, filled in with the pen as soon as it has an answer. */
function Gap({
  number,
  asked,
  corrected,
  children,
}: Pick<Blank, "number"> & {
  /** By the question on screen. */
  asked: boolean;
  corrected?: boolean;
  children?: ReactNode;
}) {
  return (
    <span
      className={cn(
        "mx-1 inline-flex min-w-[3em] items-baseline justify-center border px-[0.4em] leading-normal",
        number !== undefined && asked ? "border-current outline-1 outline-current" : "border-soft/60",
        corrected ? "text-ink" : "text-spot"
      )}
    >
      {/* No width, but a height: empty, a blank is as tall as filled in. */}
      <span aria-hidden="true">{"\u200b"}</span>
      {number !== undefined && (
        <span className={cn("font-sans text-[0.7em] tabular-nums", asked ? "font-bold" : "text-soft")}>
          <span className="sr-only">blanc </span>
          {number}
        </span>
      )}
      {children ? (
        <span className={cn(number !== undefined && "ml-[0.4em]")}>{children}</span>
      ) : (
        number === undefined && <span className="sr-only">case vide</span>
      )}
    </span>
  );
}

/** Something to look an answer up in (情報検索): a poster, opening hours. */
function Notice({ title, lines, lang, corrected }: { title: string; lines: string[]; lang: string; corrected?: boolean }) {
  return (
    <div
      lang={lang}
      className={cn(
        "chinese border-[1.5px] border-soft/60 px-3 py-3 md:px-6 md:py-4",
        corrected ? "text-base" : "text-lg md:text-xl"
      )}
    >
      <p className="mb-2 text-center">{title}</p>
      {lines.map((line) => {
        // "日曜日：休み", but not the colon of an hour.
        const [, label, value] = line.match(/^([^：０-９]+)：(.+)$/) ?? [];
        return label ? (
          <p key={line} className={cn("flex flex-wrap justify-between gap-x-4 border-t border-rule py-2", breaks(line))}>
            <span>{label}</span>
            <span className="ml-auto">
              <Words>{value}</Words>
            </span>
          </p>
        ) : (
          <p key={line} className={cn("border-t border-rule py-2", breaks(line))}>
            {line}
          </p>
        );
      })}
    </div>
  );
}
