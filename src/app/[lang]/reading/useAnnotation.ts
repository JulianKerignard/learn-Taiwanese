import { useDisplayMode, usesFurigana } from "@/lib/display";
import type { LanguageConfig } from "@/lib/language";
import type { Block } from "./text";

type Reading = keyof Pick<Block, "romanization" | "reading">;

/** The readings this learner chose in the settings, and where the paper puts them. */
export interface Annotation {
  /** As the settings call it: "pinyin", "zhuyin", "pinyin et zhuyin". */
  name: string;
  /** Lines of readings over the squares, from the nearest. */
  above: Reading[];
  /** Zhuyin, in a column to the right of each character. */
  side: boolean;
}

export function useAnnotation(language: LanguageConfig): Annotation {
  const mode = useDisplayMode();
  const { readingPrimary, readingSecondary } = language.copy;
  const names: Record<Reading, string> = { romanization: readingPrimary, reading: readingSecondary };
  const chosen: Reading[] = mode === "both" ? ["reading", "romanization"] : [mode];
  const side = chosen.includes("reading") && !usesFurigana(language);
  return {
    name: mode === "both" ? `${readingPrimary} et ${readingSecondary}` : names[mode],
    above: chosen.filter((reading) => reading === "romanization" || !side),
    side,
  };
}
