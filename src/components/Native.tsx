"use client";

import AudioButton from "./AudioButton";
import { useContentLang } from "./ContentLanguage";
import RubyText from "./RubyText";
import { cn } from "@/lib/cn";
import { cardSegments, useDisplayMode, usesFurigana } from "@/lib/display";
import { hasKanji } from "@/lib/japanese";
import { LANGUAGES } from "@/lib/language";
import { pinyinSyllables } from "@/lib/pinyin";
import { zhuyinSyllables } from "@/lib/zhuyin";
import type { Segment } from "@/types";

export interface NativeText {
  native: string;
  romanization?: string;
  reading?: string;
  segments?: Segment[];
}

interface Readings {
  /** Above the kanji they gloss. */
  furigana?: Segment[] | null;
  /** One syllable per character, to its right. */
  zhuyin?: string[];
  /** The pinyin can be cut into one syllable per character. */
  pinyin?: boolean;
  /** Under the text: what its characters do not carry. */
  line?: string;
}

/**
 * How this learner reads a text. The readings they asked for stand on the
 * characters wherever the corpus says which goes where; a kanji whose reading
 * is not known keeps its rōmaji, even for a learner weaned off it.
 */
export function useReadings({ native, romanization, reading, segments }: NativeText): Readings {
  const contentLang = useContentLang();
  const mode = useDisplayMode();
  const language = Object.values(LANGUAGES).find((l) => l.contentLang === contentLang);
  if (language && usesFurigana(language)) {
    const furigana = cardSegments({ front: native, reading: reading ?? "", segments });
    const readable = furigana !== null || !hasKanji(native);
    return { furigana, line: readable && mode === "reading" ? undefined : romanization };
  }
  if (mode !== "romanization") {
    const written = reading?.replace(/[，。！？、；：]/g, " ").trim().split(/\s+/);
    const aligned = !!written && written.length === native.match(/\p{Script=Han}/gu)?.length;
    // Most sentences of the corpus carry their pinyin alone.
    const zhuyin = aligned ? written : romanization && zhuyinSyllables(native, romanization);
    if (zhuyin) return { zhuyin, line: mode === "both" ? romanization : undefined };
  }
  const pinyin = !!romanization && pinyinSyllables(native, romanization) !== null;
  return { pinyin, line: pinyin ? undefined : romanization };
}

/**
 * The language, by hand. A sentence breaks into even lines, between phrases
 * where the browser can tell them apart, and anywhere rather than overflow.
 */
export const HAND = "chinese text-balance wrap-anywhere [word-break:auto-phrase]";

const SIZES = {
  md: "text-xl",
  lg: "text-xl md:text-2xl",
  xl: "text-2xl md:text-3xl",
};

/** A sentence of the language, by hand, with its readings and its sound. */
export default function Native({
  size = "lg",
  audio = true,
  className,
  ...text
}: NativeText & {
  size?: keyof typeof SIZES;
  audio?: boolean;
  className?: string;
}) {
  const contentLang = useContentLang();
  const { native, romanization = "" } = text;
  const { furigana, zhuyin, pinyin, line } = useReadings(text);
  const annotated = furigana || zhuyin || pinyin;
  return (
    <div className={className}>
      <p
        lang={contentLang}
        className={cn(
          HAND,
          SIZES[size],
          // Lines far enough apart for the readings above them; the last one gives the room under it back.
          annotated ? "-mb-[0.3em] leading-[1.85]" : "leading-normal",
          // Room for the speaker at the end of any line: it never starts one on its own.
          audio && "pr-11"
        )}
      >
        {annotated ? (
          <RubyText
            native={native}
            romanization={zhuyin?.join(" ") ?? romanization}
            mode={zhuyin ? "reading" : "romanization"}
            segments={furigana}
            showReading
            readingSize={size === "xl" ? "md" : "sm"}
          />
        ) : (
          native
        )}
        {audio && <AudioButton text={native} className="-mr-11 ml-2 align-middle" />}
      </p>
      {line && <p className="text-soft">{line}</p>}
    </div>
  );
}
