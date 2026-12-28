import Link from "next/link";
import AudioButton from "@/components/AudioButton";
import Mixed from "@/components/Mixed";
import PinyinDisplay from "@/components/PinyinDisplay";
import { cn } from "@/lib/cn";
import { useDisplayMode } from "@/lib/display";
import { LANGUAGES, type LanguageSegment, type Phrase } from "@/lib/language";
import { LINE, type Headline } from "./today";

/** Printed once, then twice in a lighter ink to go over. A phone has room for the first line. */
const INK = [1, 0.32, 0.14];

/**
 * What to do next, and a line of practice squares hanging from the top of the
 * sheet, where an exercise book prints its model.
 */
export default function Hero({
  lang,
  headline,
  quiet,
  className,
}: {
  lang: LanguageSegment;
  headline: Headline;
  /** The day is done: the way on is offered, not pressed. */
  quiet?: boolean;
  className?: string;
}) {
  const { contentLang } = LANGUAGES[lang];
  const { above, title, note, href, action, word, caption } = headline;
  const chars = [...word];
  const columns = Math.max(LINE, chars.length);
  return (
    <section className="sheet max-md:[--cols:var(--n)]" style={{ "--n": columns } as React.CSSProperties}>
      <div className={cn("sheet-in flex flex-col gap-x-10 md:flex-row md:justify-between lg:gap-x-16", className)}>
        <div className="flex flex-1 flex-col items-start justify-center px-(--gutter) pt-5 pb-8 md:px-0 md:py-10">
          {above && <p className="mb-2 text-white/85">{above}</p>}
          <h1 className={title.length > 34 ? "text-2xl lg:text-[2.875rem]" : "text-3xl lg:text-[3.5rem]"}>
            <Mixed>{title}</Mixed>
          </h1>
          {note && (
            <p className="mt-3 max-w-[42ch] text-white/90">
              <Mixed>{note}</Mixed>
            </p>
          )}
          <Link href={href} className={cn("mt-6 md:mt-8", quiet ? "btn-secondary" : "btn-primary")}>
            {action}
          </Link>
        </div>
        <div className="max-md:order-first md:pb-6">
          <span
            aria-hidden="true"
            lang={contentLang}
            className="squares squares-sheet grid grid-cols-[repeat(var(--n),var(--cell))] max-md:border-r-0"
          >
            {INK.map((opacity, line) =>
              Array.from({ length: columns }, (_, i) => (
                <span key={`${line}-${i}`} className={cn(line > 0 && "max-md:hidden")}>
                  <span style={{ opacity }}>{chars[i]}</span>
                </span>
              ))
            )}
          </span>
          {caption && (
            <div className="flex min-h-11 items-center px-(--gutter) pt-2 text-white/90 md:px-0">
              {typeof caption === "string" ? caption : <Spoken phrase={caption} />}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/** How the word above is said, and what it means. */
function Spoken({ phrase }: { phrase: Phrase }) {
  return (
    <>
      <AudioButton text={phrase.term} className="-ml-2.5 text-white hover:bg-white/15" />
      <span className="flex flex-wrap items-baseline gap-x-3">
        <PinyinDisplay
          romanization={phrase.romanization}
          reading={phrase.reading === phrase.term ? undefined : phrase.reading}
          mode={useDisplayMode()}
          size="lg"
          className="text-white/90"
        />
        {phrase.french && <strong className="text-white">{phrase.french}</strong>}
      </span>
    </>
  );
}
