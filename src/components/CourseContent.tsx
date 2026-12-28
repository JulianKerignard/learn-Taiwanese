"use client";

import type { ReactNode } from "react";
import AudioButton from "./AudioButton";
import { useContentLang } from "./ContentLanguage";
import DialogueDisplay from "./DialogueDisplay";
import Native from "./Native";
import RichText, { Inline, PROSE } from "./RichText";
import { Glyph } from "./Squares";
import { cn } from "@/lib/cn";
import { typeset } from "@/lib/french";
import { SKIP_OFFSCREEN, layOutEverything } from "@/lib/offscreen";
import type { ContentBlock, CourseSection, Dialogue } from "@/types/course";

const NUMERALS = "一二三四五六七八九十";

const NOTES: Partial<Record<ContentBlock["type"], { sign: string; label: string }>> = {
  tip: { sign: "助", label: "Astuce" },
  warning: { sign: "注", label: "Attention" },
  comparison: { sign: "比", label: "À comparer" },
};

/** A longer one is a passage of the lesson: in the margin it would run far past what it is about. */
const LONGEST_NOTE = 600;

/**
 * On a wide screen the lesson runs down a reading column and its notes stand in
 * the margin. Two stacks of floats, because a float never rises above the one
 * before it in the source: a note starts level with the passage it follows, or
 * under the previous note, and pushes nothing in the lesson. The passages are
 * wide enough to hold the tint of an example, which reaches past the text.
 */
const PASSAGE = "mt-7 -mx-(--gutter) px-(--gutter) md:-mx-6 md:px-6 lg:float-left lg:clear-left lg:w-[45rem]";
const MARGIN = "mt-7 lg:float-right lg:clear-right lg:w-[22rem]";

/** A lesson as a page of a textbook: its parts in order, a dialogue, what to remember, then the reader's turn. */
export default function CourseContent({
  sections,
  dialogue,
  keyPoints = [],
  children,
}: {
  sections: CourseSection[];
  dialogue?: Dialogue;
  keyPoints?: string[];
  /** The last part: what leads to the exercises. */
  children: ReactNode;
}) {
  const parts: { sign: string; title: string; body: ReactNode }[] = sections.map((section, i) => ({
    sign: NUMERALS[i] ?? "",
    title: section.title,
    body: section.content.map((block, j) => <Block key={j} block={block} />),
  }));
  if (dialogue) parts.push({ sign: "話", title: "Dialogue", body: <DialogueDisplay dialogue={dialogue} /> });
  if (keyPoints.length > 0) {
    parts.push({
      sign: "要",
      title: "À retenir",
      body: (
        <ul className={cn("ruled mt-5 max-w-[42rem]", PROSE)}>
          {keyPoints.map((point, i) => (
            <li key={i} className="py-3">
              <Inline>{point}</Inline>
            </li>
          ))}
        </ul>
      ),
    });
  }
  parts.push({ sign: "練", title: "À toi", body: <div className="mt-5">{children}</div> });

  return (
    <div className="flow-root">
      {parts.length > 2 && <Contents parts={parts} />}
      {parts.map(({ sign, title, body }, i) => (
        // A part starts under the notes of the one before. Padding, not margin: clearing a float eats a margin.
        <section key={i} aria-labelledby={`part-${i}`} className={cn(i > 0 && "pt-14 lg:clear-both")}>
          <PartHeading id={`part-${i}`} sign={sign}>
            {title}
          </PartHeading>
          {body}
        </section>
      ))}
    </div>
  );
}

function PartHeading({ id, sign, children }: { id: string; sign: string; children: string }) {
  const contentLang = useContentLang();
  return (
    <div className="flex items-center gap-3.5 lg:w-[42rem]">
      <Glyph char={sign} lang={contentLang} size="2.75rem" className="self-start text-spot" />
      <h2 id={id} tabIndex={-1} className="scroll-mt-24 text-xl focus-visible:outline-none md:text-2xl">
        <Inline>{children}</Inline>
      </h2>
    </div>
  );
}

/** What the lesson holds, in the margin of its first part. */
function Contents({ parts }: { parts: { sign: string; title: string }[] }) {
  const contentLang = useContentLang();
  function open(i: number) {
    const heading = document.getElementById(`part-${i}`);
    layOutEverything();
    heading?.scrollIntoView();
    heading?.focus({ preventScroll: true });
  }
  return (
    <nav aria-label="Dans cette leçon" className="float-right w-[22rem] max-lg:hidden">
      <ol className="ruled">
        {parts.map(({ sign, title }, i) => (
          <li key={i}>
            <button
              type="button"
              onClick={() => open(i)}
              className="flex min-h-11 w-full cursor-pointer items-baseline gap-3 py-2 text-left text-sm hover:bg-wash"
            >
              <span aria-hidden="true" lang={contentLang} className="chinese w-5 shrink-0 text-lg leading-none text-spot">
                {sign}
              </span>
              <span className={PROSE}>
                <Inline>{title}</Inline>
              </span>
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}

function Block({ block }: { block: ContentBlock }) {
  if (block.type === "text") {
    return (
      <div className={cn(SKIP_OFFSCREEN, PASSAGE, "[--offscreen-size:14rem] md:[--offscreen-size:8rem]")}>
        <RichText patterns>{block.content}</RichText>
      </div>
    );
  }
  if (block.type === "example") {
    return (
      <div className={cn(SKIP_OFFSCREEN, PASSAGE, "[--offscreen-size:24rem] md:[--offscreen-size:17rem]")}>
        <Example block={block} />
        {block.content && (
          <RichText patterns className="mt-4">
            {block.content}
          </RichText>
        )}
      </div>
    );
  }
  const note = NOTES[block.type];
  return (
    note && (
      <MarginNote {...note} className={block.content.length > LONGEST_NOTE ? PASSAGE : undefined}>
        {block.content}
      </MarginNote>
    )
  );
}

/** What a teacher writes beside a lesson, announced by a character. */
function MarginNote({
  sign,
  label,
  className = MARGIN,
  children,
}: {
  sign: string;
  label: string;
  className?: string;
  children: string;
}) {
  const contentLang = useContentLang();
  return (
    <aside
      // As a landmark, each would be one more "Astuce" in the list of the page's regions.
      role="note"
      aria-label={label}
      className={cn(SKIP_OFFSCREEN, "[--offscreen-size:14rem] max-lg:[aside+&]:mt-0", className)}
    >
      <div className="border-t border-rule pt-3.5 max-lg:border-b max-lg:pb-4 max-lg:[aside+aside>&]:border-t-0">
        <p className="mb-2 flex items-center gap-2.5 font-bold">
          <Glyph char={sign} lang={contentLang} size="2rem" className="text-spot" />
          {label}
        </p>
        <RichText className="text-sm">{children}</RichText>
      </div>
    </aside>
  );
}

/** Past this many characters a sentence is set one size down. */
const LONG_SENTENCE = 24;

function Example({ block }: { block: ContentBlock }) {
  const { native = "", romanization, translation } = block;
  if (native.includes("\n")) return <Document native={native} romanization={romanization} translation={translation} />;
  return (
    <div className="-mx-(--gutter) bg-wash px-(--gutter) py-5 md:-mx-6 md:px-6">
      <Native native={native} romanization={romanization} size={native.length > LONG_SENTENCE ? "lg" : "xl"} />
      {translation && (
        <p className="mt-1.5 max-w-[62ch] font-semibold">
          <Inline>{translation}</Inline>
        </p>
      )}
    </div>
  );
}

const linesOf = (text = "") => text.split("\n").map((line) => line.replace(/\p{Extended_Pictographic}\uFE0F?\s*/gu, "").trim());

/** A thing one is handed to read (a menu, an advert, a ticket), on its own paper, glossed line by line. */
function Document({ native, romanization, translation }: { native: string; romanization?: string; translation?: string }) {
  const contentLang = useContentLang();
  const [readings, meanings] = [linesOf(romanization), linesOf(translation)];
  return (
    <div className="relative border-[1.5px] border-ink px-4 py-5 md:px-6">
      <AudioButton text={native} className="absolute top-4 right-3" />
      <ol>
        {linesOf(native).map((line, i) =>
          line ? (
            <li key={i} className="py-1.5 md:grid md:grid-cols-2 md:items-baseline md:gap-8">
              <p lang={contentLang} className="chinese text-xl">
                <Entry>{line}</Entry>
              </p>
              <div>
                <p>
                  <Entry>{typeset(meanings[i] ?? "")}</Entry>
                </p>
                <p className="text-sm text-soft">{readings[i]?.replace(/\s*\.{3,}\s*/, ", ")}</p>
              </div>
            </li>
          ) : (
            <li key={i} aria-hidden="true" className="h-6" />
          )
        )}
      </ol>
    </div>
  );
}

/** "滷肉飯 ......... 50元": the price goes to the end of a dotted line. Columns are two spaces apart. */
function Entry({ children }: { children: string }) {
  const [label, price] = children.split(/\s*\.{3,}\s*/);
  if (!price) return children.split(/\s{2,}/).join("\u2003");
  return (
    <span className="flex items-baseline gap-2">
      {label}
      <span aria-hidden="true" className="flex-1 border-b-2 border-dotted border-rule" />
      <span className="shrink-0">{price}</span>
    </span>
  );
}
