import AudioButton from "@/components/AudioButton";
import { useContentLang } from "@/components/ContentLanguage";
import Squares from "@/components/Squares";
import { useDisplayMode } from "@/lib/display";
import { parseFactWord } from "@/lib/fact-word";
import { LANGUAGES, type LanguageSegment } from "@/lib/language";

/** Past five characters the squares shrink, and furigana over them could not be read on a phone. */
const SHORT = 5;

/** The word an anecdote is about, once the text has said why. */
export default function FactWord({ lang, native, romanization }: { lang: LanguageSegment; native: string; romanization?: string }) {
  const contentLang = useContentLang();
  const mode = useDisplayMode();
  const { term, reading, segments, spoken } = parseFactWord(native);
  const short = [...term].length <= SHORT;
  const above = short ? segments : null;
  const latin = LANGUAGES[lang].readingCourse && mode === "reading" ? undefined : romanization;

  return (
    <div className="mt-6">
      <Squares text={term} lang={contentLang} segments={above} size="4rem" />
      <p className="mt-1 flex flex-wrap items-center gap-x-3 text-lg text-soft">
        {reading && !above && (
          <span className="chinese" lang={contentLang}>
            {reading}
          </span>
        )}
        <span className="flex items-center gap-3">
          {latin && <span>{latin}</span>}
          <AudioButton text={spoken} className="first:-ml-1.5" />
        </span>
      </p>
    </div>
  );
}
