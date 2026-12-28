"use client";

import { Fragment } from "react";
import type { QuestionProps } from "./ExerciseQuestion";
import { useContentLang } from "@/components/ContentLanguage";
import Listen from "@/components/Listen";
import Native, { HAND } from "@/components/Native";
import { Inline, PROSE } from "@/components/RichText";
import Squares, { SQUARES_PER_LINE } from "@/components/Squares";
import { cn } from "@/lib/cn";
import { BLANK, fillings, isNative, type Asked } from "@/lib/exercises";

/** Alone on its page, the question is what there is to look at. */
export function Title({ asked: { kind, title, subject, spoken } }: { asked: Asked }) {
  return (
    <span className={cn("block", PROSE, kind === "choice" && !subject && !spoken && "text-2xl leading-tight md:text-3xl")}>
      <Inline>{title}</Inline>
    </span>
  );
}

/** Longer than this, a text is read rather than looked at. */
const PASSAGE = 40;

/** What is asked about: a word in squares, a sentence, a sound, and the situation it belongs to. */
export default function Subject({ asked, answer }: Pick<QuestionProps, "asked" | "answer">) {
  const contentLang = useContentLang();
  const { subject, context, spoken } = asked;
  const native = !!subject && isNative(subject);
  const long = !!subject && [...subject].length > PASSAGE;
  return (
    <>
      {spoken && (answer ? <Heard text={spoken} /> : <Listen text={spoken} spelt={spoken} />)}
      {subject &&
        (native && [...subject].length <= SQUARES_PER_LINE && !/[\s_＿]/.test(subject) ? (
          <Squares text={subject} lang={contentLang} size="7rem" />
        ) : (
          <p
            lang={native ? contentLang : undefined}
            className={cn(
              native ? [HAND, long ? "text-xl md:text-2xl" : "text-2xl md:text-3xl", "leading-relaxed"] : "text-2xl leading-snug wrap-anywhere"
            )}
          >
            <Gaps text={subject} asked={asked} answer={answer} />
          </p>
        ))}
      {context && (
        <p>
          <Inline>{context}</Inline>
        </p>
      )}
    </>
  );
}

/** A text with its blanks: lines to write on, then the right words written on them. */
function Gaps({ text, asked, answer }: { text: string } & Pick<QuestionProps, "asked" | "answer">) {
  const native = isNative(text);
  // The spaces around a blank are the corpus's way of typing it.
  const pieces = text.split(new RegExp(`\\s*(?:${BLANK.source})\\s*`));
  // Every answer lies in the blanks unseen: there is room for any of them, and writing one in moves nothing.
  const unseen = [...asked.options.map((option) => fillings(text, option.text)), null];
  const written = answer && fillings(text, asked.answer);
  return pieces.map((piece, i) => (
    <Fragment key={i}>
      {i > 0 && (
        <span
          className={cn(
            // Short of a full line, so that what punctuates it never starts the next one.
            "inline-grid max-w-[calc(100%-0.6em)] min-w-[2.6em] items-end justify-items-center border-b-[3px] border-current leading-[1.35] [baseline-source:last]",
            answer?.right && "text-ok"
          )}
        >
          {written ? <Filling>{written[i - 1]}</Filling> : <span className="sr-only">à compléter</span>}
          {unseen.map((words, j) => (
            <Filling key={j} className="invisible">
              {words?.[i - 1]}
            </Filling>
          ))}
        </span>
      )}
      {i > 0 && /^[^\s.,。、！？]/.test(piece) && " "}
      {native ? piece : <Inline>{piece}</Inline>}
      {i < pieces.length - 1 && piece && " "}
    </Fragment>
  ));
}

/** Written on a blank, over the others. */
function Filling({ className, children = "\u00a0" }: { className?: string; children?: string }) {
  const contentLang = useContentLang();
  const native = isNative(children);
  return (
    <span lang={native ? contentLang : undefined} className={cn("[grid-area:1/1]", native ? "chinese" : "font-sans", className)}>
      {children}
    </span>
  );
}

/** Longer than this, a sentence set at full size would outgrow the speaker. */
const HEARD = 12;

/** What the speaker said, written in the room it had: on a phone the answers below stay where they are. */
function Heard({ text }: { text: string }) {
  return (
    <div className="flex items-center max-md:min-h-28">
      <Native native={text} size={[...text].length > HEARD ? "lg" : "xl"} />
    </div>
  );
}
