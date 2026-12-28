import AudioButton from "@/components/AudioButton";
import { useContentLang } from "@/components/ContentLanguage";
import Squares from "@/components/Squares";
import { useDisplayMode } from "@/lib/display";
import { LANGUAGES, type LanguageSegment } from "@/lib/language";
import type { Segment } from "@/types";

const KANJI = /([々〇一-鿿㐀-䶿]+)/;

/** Past five characters the squares shrink, and furigana over them could not be read on a phone. */
const SHORT = 5;

/**
 * Furigana for a word the corpus only gives a whole reading of. The kana it is
 * written with are found again in the reading, and what lies between them goes
 * to the kanji: 振り仮名, ふりがな. Null when they do not match, as for a kanji
 * with two readings.
 */
function furigana(term: string, reading: string): Segment[] | null {
  const parts = term.split(KANJI);
  const found = reading.match(new RegExp(`^${parts.map((part, i) => (i % 2 ? "([^・]+?)" : part)).join("")}$`));
  if (!found || parts.length === 1) return null;
  return parts.map((text, i) => (i % 2 ? { text, reading: found[(i + 1) / 2] } : { text })).filter(({ text }) => text);
}

/** The word an anecdote is about, as large as it fits: this page's picture. */
export default function FactWord({ lang, native, romanization }: { lang: LanguageSegment; native: string; romanization?: string }) {
  const contentLang = useContentLang();
  const mode = useDisplayMode();
  // Japanese words carry their reading: "一万（いちまん）", "四（し・よん）".
  const [, term = native, reading] = native.match(/^(.+)（(.+)）$/) ?? [];
  const short = [...term].length <= SHORT;
  const segments = reading ? furigana(term, reading) : null;
  const above = short ? segments : null;
  const latin = LANGUAGES[lang].readingCourse && mode === "reading" ? undefined : romanization;

  return (
    <div>
      <Squares text={term} lang={contentLang} segments={above} size={short ? "clamp(7rem, 11vw, 9rem)" : "5rem"} />
      <p className="mt-2 flex flex-wrap items-center gap-x-3 text-lg text-soft">
        {reading && !above && (
          <span className="chinese" lang={contentLang}>
            {reading}
          </span>
        )}
        <span className="flex items-center gap-3">
          {latin && <span>{latin}</span>}
          {/* The voice cannot guess how 〒 is read, nor that 四 is read twice. */}
          <AudioButton text={reading && !segments ? reading.replace("・", "、") : term} className="first:-ml-1.5" />
        </span>
      </p>
    </div>
  );
}
