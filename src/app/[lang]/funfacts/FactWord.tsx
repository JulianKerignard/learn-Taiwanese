import AudioButton from "@/components/AudioButton";
import { useContentLang } from "@/components/ContentLanguage";
import Squares, { SQUARES_PER_LINE } from "@/components/Squares";
import { useDisplayMode } from "@/lib/display";
import { LANGUAGES, type LanguageSegment } from "@/lib/language";
import type { Segment } from "@/types";

const KANJI = /([々〇一-鿿㐀-䶿]+)/;

/**
 * Furigana for a word the corpus only gives a whole reading of. The kana it is
 * written with are found again in the reading, and what lies between them goes
 * to the kanji: 猿も木から落ちる, さるもきからおちる. Null when they do not match.
 */
function furigana(term: string, reading: string): Segment[] | null {
  const parts = term.split(KANJI);
  const found = reading.match(new RegExp(`^${parts.map((part, i) => (i % 2 ? "(.+?)" : part)).join("")}$`));
  if (!found || parts.length === 1) return null;
  return parts.map((text, i) => (i % 2 ? { text, reading: found[(i + 1) / 2] } : { text })).filter(({ text }) => text);
}

/** The word an anecdote is about, as large as it fits: this page's picture. */
export default function FactWord({ lang, native, romanization }: { lang: LanguageSegment; native: string; romanization?: string }) {
  const contentLang = useContentLang();
  const mode = useDisplayMode();
  // Japanese words carry their reading: "一万（いちまん）", "四（し・よん）".
  const [, term = native, reading] = native.match(/^(.+)（(.+)）$/) ?? [];
  const length = [...term].length;
  const above = reading && length <= SQUARES_PER_LINE ? furigana(term, reading) : null;
  const latin = LANGUAGES[lang].readingCourse && mode === "reading" ? undefined : romanization;

  return (
    <div>
      <Squares text={term} lang={contentLang} segments={above} size={length > 5 ? "5rem" : "7rem"} />
      <p className="mt-2 flex flex-wrap items-center gap-x-3 text-lg text-soft">
        {reading && !above && (
          <span className="chinese" lang={contentLang}>
            {reading}
          </span>
        )}
        {latin}
        {/* A sign, or a kanji with two readings: the voice is given what to say. */}
        <AudioButton text={reading && !above && length === 1 ? reading.replace("・", "、") : term} />
      </p>
    </div>
  );
}
