import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { LANGUAGES, type LanguageSegment, type Sign, type SignKey } from "@/lib/language";
import Mixed from "@/components/Mixed";
import { SheetSign } from "@/components/Squares";
import SectionTabs from "@/components/SectionTabs";

/**
 * The top of a page: a sheet of practice squares with the French title on the
 * left and one word of the language written down its last column.
 *
 * `sign` is a section's own word, or any other (a unit's character). A section
 * page gets the tabs of its family under the title; a page inside a section
 * passes its own `tabs`, or `null` for none.
 */
export default function PageHead({
  lang,
  title,
  sign,
  above,
  children,
  tabs,
}: {
  lang: LanguageSegment;
  title: string;
  sign?: SignKey | Sign;
  /** One line over the title: where this page sits ("JLPT N5, chapitre 1"). */
  above?: ReactNode;
  /** Under the title: a sentence that says something, an action. */
  children?: ReactNode;
  tabs?: ReactNode;
}) {
  const language = LANGUAGES[lang];
  const word = typeof sign === "string" ? language.signs[sign] : sign;
  const long = title.length > 34;
  return (
    <header className="sheet">
      <div
        className={cn(
          "sheet-in flex min-h-[calc(var(--cell)*2)] flex-col justify-end pt-6 pb-6 pl-(--gutter) md:pt-10 md:pb-8 md:pl-0",
          !word ? "pr-(--gutter) md:pr-0" : [...word.text].length === 1 ? "pr-[calc(var(--cell)+1rem)] md:pr-[calc(var(--cell)*2+1rem)]" : "pr-[calc(var(--cell)+1rem)]"
        )}
      >
        {word && <SheetSign sign={word} lang={language.contentLang} className="absolute top-0 right-0" />}
        {above && <div className="mb-2 text-sm text-white/85 md:text-base">{above}</div>}
        <h1 className={cn("max-w-[22ch]", long ? "text-2xl md:text-[2.75rem]" : "text-3xl md:text-4xl")}>
          <Mixed>{title}</Mixed>
        </h1>
        {children && <div className="mt-3 max-w-[58ch] text-white/90">{children}</div>}
      </div>
      {tabs === undefined ? <SectionTabs lang={lang} /> : tabs}
    </header>
  );
}
