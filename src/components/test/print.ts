import type { Exercise } from "@/types/course";
import { hasJapanese } from "@/lib/japanese";
import type { LanguageConfig } from "@/lib/language";
import { hasChinese } from "@/lib/utils";
import type { TestSection } from "@/types/test";

/** A question of a mock test, cut into what the paper prints. */
export interface Printed {
  /** What is asked, or what to do. */
  ask: string;
  /** `ask` is what to do, the same for every question of its kind: the corrected copy leaves it out. */
  routine?: boolean;
  /** What it is asked about: a word, a sentence, a text, a timetable. */
  passage?: string;
  /** The pieces of a sentence to put back in order. */
  pieces?: string[];
  /** Help, which can give the answer away: left folded. */
  hint?: string;
}

/**
 * The tests write a question as one string: 「sentence」, a line break, a dash,
 * then the question in French (after an empty line when it is in Chinese).
 */
export function print({ type, question, hint }: Exercise): Printed {
  switch (type) {
    case "listen":
      // In French, the hint is the question; in pinyin, it spells out what is heard.
      return hint && /^\p{Lu}/u.test(hint)
        ? { ask: inOnePiece(hint) }
        : { ask: "Écoute, puis choisis la bonne réponse.", routine: true, hint };
    case "translate":
      return { ask: "Choisis la bonne traduction.", routine: true, passage: question, hint };
    case "reorder":
      return { ask: "Remets ces éléments dans l’ordre.", routine: true, pieces: question.split("\n").at(-1)!.split(" / "), hint };
  }
  // The last dash: a text can hold others.
  const dash = question.lastIndexOf("\n— ");
  const [text, ask] = dash > 0 ? [question.slice(0, dash), question.slice(dash + 3)] : question.split("\n\n");
  if (!ask) return { ask: "Complète la phrase.", routine: true, passage: unquote(text), hint };
  return { ask: inOnePiece(ask), passage: underline(unquote(text), ask), hint };
}

/** "va-t-il": a word joiner after each hyphen, where a line could otherwise break. */
const inOnePiece = (ask: string) => ask.replace(/-(?=(?:t-)?(?:je|tu|ils?|elles?|on|nous|vous|ce)\b)/g, "-\u2060");

/** Quotes around the whole passage: the paper already sets it apart. */
const unquote = (text: string) => (/^「[^「」]*」$/.test(text) ? text.slice(1, -1) : text);

/** The word a question is about, marked in its sentence (<word>) as on the real paper. */
function underline(text: string, ask: string): string {
  const word = ask.match(/「(.+?)」/)?.[1];
  return word && text !== word && !text.includes("<") ? text.replace(word, `<${word}>`) : text;
}

/**
 * Which strings are in the language rather than in French. Kanji alone does not
 * settle it for Japanese: a question written in kana carries no Han character.
 */
export const isContent = (language: LanguageConfig, value: string): boolean =>
  language.code === "ja" ? hasJapanese(value) : hasChinese(value);

/** Beginners' Japanese is written with a space between words: a line breaks there, not inside one. */
export const breaks = (text: string) => text.includes(" ") && "wrap-break-word [word-break:keep-all]";

/** "Écoute (聽力)": the Chinese name has its own field, `titleNative`. */
export const sectionName = ({ title }: Pick<TestSection, "title">): string => title.replace(/ \(.+\)$/, "");
