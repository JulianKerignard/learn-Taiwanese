import type { Segment } from "@/types";

const KANJI = /([々〇一-鿿㐀-䶿]+)/;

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

export interface FactWord {
  term: string;
  reading?: string;
  segments: Segment[] | null;
  /** The voice cannot guess how 〒 is read, nor that 四 is read twice: it is given the reading. */
  spoken: string;
}

/**
 * The word of an anecdote, taken apart: Japanese ones carry their reading,
 * "一万（いちまん）", "四（し・よん）". Shared with scripts/generate-audio.mjs, which
 * records what the page will speak.
 */
export function parseFactWord(native: string): FactWord {
  const [, term = native, reading] = native.match(/^(.+)（(.+)）$/) ?? [];
  const segments = reading ? furigana(term, reading) : null;
  return { term, reading, segments, spoken: reading && !segments ? reading.replace("・", "、") : term };
}
