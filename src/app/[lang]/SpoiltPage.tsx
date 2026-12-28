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
  const { nameNative, contentLang, code } = LANGUAGES[lang];
  const chars = [...nameNative];
  return (
    <section className="sheet max-md:[--cols:var(--n)]" style={{ "--n": chars.length } as React.CSSProperties}>
      <div className="sheet-in flex min-h-[70vh] flex-col gap-x-10 md:flex-row md:justify-between lg:gap-x-16">
        <div className="flex-1 px-(--gutter) pt-8 pb-12 md:px-0 md:pt-20">
          <h1 className="text-3xl lg:text-[3.5rem]">{title}</h1>
          <div className="mt-3 max-w-[46ch] text-white/90">{children}</div>
        </div>
        <span aria-hidden="true" lang={contentLang} className="squares squares-sheet self-start max-md:order-first max-md:border-r-0">
          {chars.map((char, i) =>
            i < chars.length - 1 ? (
              <span key={i}>{char}</span>
            ) : (
              <span key={i} data-edition={code} className="bg-white text-ink">
                {corrected(char)}
              </span>
            )
          )}
        </span>
      </div>
    </section>
  );
}
