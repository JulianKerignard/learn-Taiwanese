import type { ReactNode } from "react";
import { LANGUAGES, type LanguageSegment } from "@/lib/language";

/**
 * In place of a page that cannot be shown: the name of the language in large
 * squares, up to its last character, which is on white paper for the teacher's pen.
 */
export default function SpoiltPage({
  lang,
  title,
  corrected,
  children,
}: {
  lang: LanguageSegment;
  title: string;
  /** What the last square holds, given the character that belongs there. */
  corrected: (char: string) => ReactNode;
  children: ReactNode;
}) {
  const { nameNative, contentLang } = LANGUAGES[lang];
  const chars = [...nameNative];
  return (
    <div className="sheet sheet-ruled [--cols:3] md:[--cols:5]">
      <div className="sheet-in min-h-[70vh] pb-12 md:pb-16">
        <span aria-hidden="true" lang={contentLang} className="squares squares-bare">
          {chars.map((char, i) =>
            i < chars.length - 1 ? (
              <span key={i}>{char}</span>
            ) : (
              <span key={i} className="bg-white text-ink before:content-['']">
                {corrected(char)}
              </span>
            )
          )}
        </span>
        <div className="px-(--gutter) pt-8 md:px-0">
          <h1 className="text-3xl md:text-4xl">{title}</h1>
          <div className="mt-3 max-w-[52ch] text-white/90">{children}</div>
        </div>
      </div>
    </div>
  );
}
