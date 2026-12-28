"use client";

import { cn } from "@/lib/cn";
import { pinyinSyllables } from "@/lib/pinyin";
import { useContentLang } from "./ContentLanguage";
import { SideReading } from "./Squares";
import type { Segment } from "@/types";

interface RubyTextProps {
  native: string;
  /** Reading to annotate with: romanization syllables, or reading in "reading" mode. */
  romanization: string;
  showReading: boolean;
  /**
   * Where each reading goes, for a term whose reading does not split into one
   * syllable per character (furigana). Takes precedence over `romanization`.
   */
  segments?: Segment[] | null;
  readingSize?: "xs" | "sm" | "md";
  charSize?: string;
  /**
   * "romanization" sets the reading above the term; "reading" sets it vertically
   * to its right, the way every Taiwanese textbook does.
   */
  mode?: "romanization" | "reading";
  className?: string;
}

const HAN = /[\u4e00-\u9fff\u3400-\u4dbf]/;
/** Punctuation that may not start a line: kept with the character before it. */
const CLOSING = /[，。！？、；：」』）…]/;

/** Gives each Chinese character its syllable. Zhuyin always separates them; pinyin is written by words. */
function alignReadingToChars(native: string, reading: string): { char: string; reading: string; closing: string }[] {
  const syllables =
    pinyinSyllables(native, reading) ??
    reading
      .replace(/[，。！？、；：""''（）…—]/g, "")
      .split(/[\s]+/)
      .filter(Boolean);

  const result: { char: string; reading: string; closing: string }[] = [];
  let next = 0;
  for (const char of native) {
    const last = result.at(-1);
    if (last?.reading && CLOSING.test(char)) last.closing += char;
    else result.push({ char, reading: HAN.test(char) ? (syllables[next++] ?? "") : "", closing: "" });
  }
  return result;
}

export default function RubyText({
  native,
  romanization,
  showReading,
  segments,
  readingSize = "xs",
  charSize,
  mode = "romanization",
  className,
}: RubyTextProps) {
  const contentLang = useContentLang();
  const rt = cn(
    { xs: "text-[0.6875rem]", sm: "text-xs", md: "text-sm" }[readingSize],
    "font-normal text-soft transition-opacity duration-200",
    showReading ? "opacity-100" : "opacity-0"
  );

  if (segments?.length) {
    return (
      <span className={cn("inline", className)} lang={contentLang}>
        {segments.map((segment, i) =>
          segment.reading ? (
            <ruby key={i} className={charSize}>
              {segment.text}
              <rt className={cn(rt, "chinese")}>{segment.reading}</rt>
            </ruby>
          ) : (
            <span key={i} className={charSize}>
              {segment.text}
            </span>
          )
        )}
      </span>
    );
  }

  const zhuyin = mode === "reading";
  return (
    <span className={cn("inline", className)} lang={contentLang}>
      {alignReadingToChars(native, romanization).map(({ char, reading, closing }, i) => {
        if (!reading) {
          return (
            <span key={i} className={charSize}>
              {char}
            </span>
          );
        }
        const annotated = (
          <ruby key={i} className={cn(charSize, zhuyin && "ruby-reading")}>
            {char}
            <rt className={rt}>{zhuyin ? <SideReading reading={reading} /> : reading}</rt>
          </ruby>
        );
        return closing ? (
          <span key={i} className="whitespace-nowrap">
            {annotated}
            <span className={charSize}>{closing}</span>
          </span>
        ) : (
          annotated
        );
      })}
    </span>
  );
}
