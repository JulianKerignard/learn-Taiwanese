import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { isZhuyin, splitZhuyin } from "@/lib/zhuyin";
import type { Sign } from "@/lib/language";
import type { Segment } from "@/types";

/** A reading set vertically, to the right of its character. */
export function SideReading({ reading, className }: { reading: string; className?: string }) {
  const { symbols, tone } = isZhuyin(reading) ? splitZhuyin(reading) : { symbols: reading, tone: "" };
  return (
    <span className={cn("zhuyin", className)}>
      <span>
        {symbols.startsWith("˙") && <i>˙</i>}
        {symbols.replace("˙", "")}
      </span>
      {tone && <span>{tone}</span>}
    </span>
  );
}

/** Squares on a line: past eight, they get too small to read on a phone. */
export const SQUARES_PER_LINE = 8;

/**
 * A word in practice squares, one character each: how this app shows a word to
 * learn. The squares shrink to hold it on one line, and a phrase of more than
 * eight characters runs on to the next.
 */
export default function Squares({
  text,
  lang,
  segments,
  readings,
  showReading = true,
  blank,
  size = "6rem",
  className,
}: {
  text: string;
  /** useContentLang(): this component also renders on the server. */
  lang: string;
  /** Furigana, above the squares they cover. */
  segments?: Segment[] | null;
  /** One zhuyin syllable per character, in the column to its right. */
  readings?: string[];
  /** Hidden, a reading keeps its place: revealing it moves nothing. */
  showReading?: boolean;
  /** Empty squares, as many as the word needs: the answer is not in the page. */
  blank?: boolean;
  /** The largest a square gets. */
  size?: string;
  className?: string;
}) {
  const chars = [...text];
  const perLine = Math.min(chars.length, SQUARES_PER_LINE);
  // Furigana lie over a single line only.
  const annotated = chars.length <= SQUARES_PER_LINE && segments?.some((s) => s.reading) ? segments : null;
  return (
    <span className={cn("squares-fit block", className)} lang={lang}>
      <span className="sr-only">{blank ? `${chars.length} cases vides` : text}</span>
      <span
        aria-hidden="true"
        // On the baseline, empty squares would stand lower than written ones.
        className="inline-flex flex-col align-top"
        style={{ "--n": perLine, "--size": size } as CSSProperties}
      >
        {annotated && (
          <span
            className={cn("squares chinese border-0 leading-none text-soft", (!showReading || blank) && "invisible")}
            style={{ fontSize: "calc(var(--cell) * 0.22)" }}
          >
            {annotated.map((segment, i) => (
              <Furigana key={i} segment={blank ? { text: segment.text } : segment} />
            ))}
          </span>
        )}
        <span className="squares flex-wrap" style={{ width: `calc(var(--cell) * ${perLine} + 1px)` }}>
          {(blank ? chars.map(() => "") : chars).map((char, i) => (
            <span key={i} className={cn(readings && "square-read")}>
              {char}
              {readings?.[i] && !blank && (
                <SideReading reading={readings[i]} className={cn("text-[0.27em] text-soft", !showReading && "invisible")} />
              )}
            </span>
          ))}
        </span>
      </span>
    </span>
  );
}

function Furigana({ segment }: { segment: Segment }) {
  return (
    <span
      // A reading lies over the squares, not in one: no ruling through it.
      className="pb-[0.35em] text-center whitespace-nowrap before:content-none"
      style={{ width: `calc(var(--cell) * ${[...segment.text].length})`, height: "auto", display: "block", fontSize: "1em" }}
    >
      {segment.reading ?? " "}
    </span>
  );
}

/** One character standing for a unit, a theme, a test: this app's icon. */
export function Glyph({
  char,
  lang,
  tone = "open",
  size = "3.5rem",
  className,
}: {
  char: string;
  lang: string;
  /** done: filled in. locked: only traced. */
  tone?: "open" | "done" | "locked";
  size?: string;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      lang={lang}
      className={cn("squares shrink-0", tone === "done" && "border-spot", className)}
      style={{ "--cell": size } as CSSProperties}
    >
      <span className={cn(tone === "done" && "bg-spot text-white before:content-none", tone === "locked" && "text-rule")}>
        {char}
      </span>
    </span>
  );
}

/**
 * A word printed on a sheet, top to bottom in its last column. A single
 * character (a unit's) takes four squares on a wide screen.
 */
export function SheetSign({ sign, lang, className }: { sign: Sign; lang: string; className?: string }) {
  const chars = [...sign.text];
  return (
    <span
      aria-hidden="true"
      lang={lang}
      className={cn("squares squares-sheet flex-col max-md:border-r-0", chars.length === 1 && "md:[&>*]:size-[calc(var(--cell)*2)] md:[&>*]:text-[length:calc(var(--cell)*1.6)]", className)}
    >
      {chars.map((char, i) => (
        <span key={i} className={cn(sign.readings[i] && "square-read")}>
          {char}
          {sign.readings[i] && <SideReading reading={sign.readings[i]} className="text-[0.25em] opacity-90" />}
        </span>
      ))}
    </span>
  );
}
