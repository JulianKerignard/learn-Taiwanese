import Squares from "@/components/Squares";
import { cn } from "@/lib/cn";
import type { LanguageConfig } from "@/lib/language";
import { isContent, type Printed } from "./print";

/** What a question is about, as the paper prints it. */
export default function Passage({
  printed: { passage, pieces },
  answer,
  language,
  small,
}: {
  printed: Printed;
  /** Written in the blank, if the sentence has one. */
  answer?: string;
  language: LanguageConfig;
  /** On the corrected copy, where questions follow one another. */
  small?: boolean;
}) {
  const lang = language.contentLang;
  if (pieces) {
    return (
      <ul lang={lang} className={cn("chinese flex flex-wrap gap-2", small ? "text-lg" : "text-xl md:text-2xl")}>
        {pieces.map((piece, i) => (
          <li key={i} className="border border-rule px-3 py-1.5">
            {piece}
          </li>
        ))}
      </ul>
    );
  }
  if (!passage) return null;
  if (!isContent(language, passage)) return <p className={cn("text-pretty", !small && "text-xl md:text-2xl")}>{passage}</p>;

  const length = [...passage].length;
  if (length <= 4) return <Squares text={passage} lang={lang} size={small ? "3rem" : "7rem"} />;
  return (
    <p
      lang={lang}
      className={cn(
        "chinese whitespace-pre-line",
        small ? "text-lg leading-loose" : length > 60 ? "text-xl leading-loose" : "text-2xl leading-loose md:text-[2.125rem]"
      )}
    >
      {passage.split(/(<[^>]+>|___)/).map((part, i) =>
        part === "___" ? (
          <span key={i} className="mx-1 inline-block min-w-[3em] border border-soft/60 px-[0.4em] text-center leading-normal text-spot">
            {answer ?? (
              <>
                <span className="sr-only">case vide</span>
                <span aria-hidden="true">{"\u3000"}</span>
              </>
            )}
          </span>
        ) : part.startsWith("<") ? (
          <span key={i} className="underline decoration-spot decoration-2 underline-offset-[0.3em]">
            {part.slice(1, -1)}
          </span>
        ) : (
          part
        )
      )}
    </p>
  );
}
