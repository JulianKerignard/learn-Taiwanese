import AudioButton from "@/components/AudioButton";
import { useContentLang } from "@/components/ContentLanguage";
import PinyinDisplay from "@/components/PinyinDisplay";
import RubyText from "@/components/RubyText";
import Squares, { SQUARES_PER_LINE } from "@/components/Squares";
import { cardSegments, type DisplayMode } from "@/lib/display";
import { hasKanji } from "@/lib/japanese";
import type { Segment, SM2Card } from "@/types";

/**
 * How a card's term is annotated: in its squares (furigana, or a zhuyin syllable
 * per character), and on the line under them for what the squares do not carry.
 */
export interface Annotation {
  segments: Segment[] | null;
  syllables?: string[];
  /** Null when the squares say everything. */
  line: DisplayMode | null;
}

export const showsReading = (mode: DisplayMode) => mode === "reading" || mode === "both";

/** `furigana`: the edition glosses its kanji (usesFurigana). */
export function annotate(card: SM2Card, furigana: boolean, mode: DisplayMode): Annotation {
  const segments = furigana ? cardSegments(card) : null;
  const syllables = !furigana && showsReading(mode) ? card.reading?.trim().split(/\s+/) : undefined;
  const aligned = syllables?.length === [...card.front].length ? syllables : undefined;
  const carried = segments !== null || aligned !== undefined || (furigana && !hasKanji(card.front));
  return { segments, syllables: aligned, line: !carried ? mode : mode === "reading" ? null : "romanization" };
}

/** The word of a card, in its squares. */
export default function Term({
  card,
  annotation: { segments, syllables },
  showReading,
  blank,
}: {
  card: SM2Card;
  annotation: Annotation;
  showReading: boolean;
  /** Empty squares: the word is the answer. */
  blank?: boolean;
}) {
  const contentLang = useContentLang();
  // A phrase with furigana is set as a line of text, where they can wrap.
  if (segments && !blank && [...card.front].length > SQUARES_PER_LINE) {
    return (
      <p className="chinese text-3xl leading-[1.9] md:text-4xl md:leading-[1.8]">
        <RubyText native={card.front} romanization={card.reading ?? ""} segments={segments} showReading={showReading} readingSize="md" />
      </p>
    );
  }
  return (
    <Squares
      text={card.front}
      lang={contentLang}
      segments={segments}
      readings={syllables}
      showReading={showReading}
      blank={blank}
      // Smaller on a short phone, where the verdict covers the bottom of the screen.
      size="min(9rem, 34vw, 20svh)"
    />
  );
}

/** The speaker, and what the squares leave unsaid. */
export function Spoken({ card, line }: { card: SM2Card; line: DisplayMode | null }) {
  return (
    <div className="-ml-1.5 flex min-h-11 items-center gap-2">
      <AudioButton text={card.front} />
      {line && <PinyinDisplay romanization={card.romanization} reading={card.reading} mode={line} size="lg" />}
    </div>
  );
}
