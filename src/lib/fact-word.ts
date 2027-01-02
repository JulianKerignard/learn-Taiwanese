import { furigana } from "@/lib/japanese";
import type { Segment } from "@/types";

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
