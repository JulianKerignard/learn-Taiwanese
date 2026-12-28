import type { Exercise } from "@/types/course";
import type { TestSection } from "@/types/test";

/** A blank in a text, and the question that asks for it. */
export interface Blank {
  exercise: Exercise;
  /** Printed in it, where the text has several. */
  number?: number;
}

/** A question of a mock test, cut into what the paper prints. */
export interface Printed {
  /** What is asked, or what to do. */
  ask: string;
  /** `ask` is what to do, the same for every question of its kind: the corrected copy leaves it out. */
  routine?: boolean;
  /** What it is asked about: a word, a sentence, a text, a timetable. */
  passage?: string;
  /** The ___ of the passage, in order. */
  blanks?: Blank[];
  /** The pieces of a sentence to put back in order. */
  pieces?: string[];
  /** Explains the answer: for the corrected copy only. */
  hint?: string;
}

/**
 * The tests write a question as one string: 「sentence」, a line break, a dash,
 * then the question in French (after an empty line when it is in Chinese).
 */
export function print(exercise: Exercise, questions: Exercise[]): Printed {
  const { type, question, options = [], hint } = exercise;
  switch (type) {
    case "listen":
      // Something to answer: the French of the hint would say what is about to be heard.
      if (options.some(isContent)) return { ask: "Écoute, puis choisis ce qu’il faut répondre.", routine: true, hint };
      // In French, the hint is the question; in pinyin, it spells out what is heard.
      return hint && /^\p{Lu}/u.test(hint)
        ? { ask: inOnePiece(hint) }
        : { ask: "Écoute, puis choisis la bonne traduction.", routine: true, hint };
    case "translate":
      return { ask: "Choisis la bonne traduction.", routine: true, passage: question, hint };
    case "reorder":
      return { ask: "Remets ces éléments dans l’ordre.", routine: true, pieces: question.split("\n").at(-1)!.split(" / "), hint };
  }
  // The last dash: a text can hold others.
  const dash = question.lastIndexOf("\n— ");
  const [text, ask] = dash > 0 ? [question.slice(0, dash), question.slice(dash + 3)] : question.split("\n\n");
  if (ask) return { ask: inOnePiece(ask), passage: underline(unquote(text), ask), hint };

  // Several blanks: one text for as many questions, which it numbers.
  const sharing = questions.filter((other) => other.question === question);
  const numberOf = (one: Exercise) => questions.indexOf(one) + 1;
  return sharing.length > 1
    ? {
        ask: `Que met-on dans le blanc ${numberOf(exercise)} ?`,
        passage: unquote(text),
        blanks: sharing.map((one) => ({ exercise: one, number: numberOf(one) })),
        hint,
      }
    : { ask: "Complète la phrase.", routine: true, passage: unquote(text), blanks: [{ exercise }], hint };
}

/** "va-t-il", "y a-t-il": a word joiner after each hyphen, where a line could otherwise break. */
const inOnePiece = (ask: string) =>
  ask.replace(/-(?=(?:t-)?(?:je|tu|ils?|elles?|on|nous|vous|ce)\b)/g, "-\u2060").replace(/\by (?=a)/g, "y\u00a0");

/** Quotes around the whole passage: the paper already sets it apart. */
const unquote = (text: string) => (/^「[^「」]*」$/.test(text) ? text.slice(1, -1) : text);

/** The word a question is about, marked in its sentence (<word>) as on the real paper. */
function underline(text: string, ask: string): string {
  const word = ask.match(/「(.+?)」/)?.[1];
  return word && text !== word && !text.includes("<") ? text.replace(word, `<${word}>`) : text;
}

/** In the language rather than in French, which can quote it: "Celui-ci (200 元)." is French, "T恤" is not. */
export const isContent = (text: string): boolean => /[\p{sc=Han}\p{sc=Hira}\p{sc=Kana}]/u.test(text) && !/\p{Ll}{2}/u.test(text);

/** "Écoute (聽力)": the Chinese name has its own field, `titleNative`. */
export const sectionName = ({ title }: Pick<TestSection, "title">): string => title.replace(/ \(.+\)$/, "");
