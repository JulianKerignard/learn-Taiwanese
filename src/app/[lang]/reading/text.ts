import { hasKanji } from "@/lib/japanese";
import { pinyinSyllables } from "@/lib/pinyin";
import type { Segment } from "@/types";

/**
 * A graded text as these pages read it: what both corpora have in common.
 * Importing @/data/<lang>/readings here would put a corpus in the browser bundle.
 */
export interface GradedText {
  id: string;
  level: 1 | 2 | 3;
  title: string;
  titleFr: string;
  sentences: ReadingSentence[];
  vocabulary: ReadingWord[];
  culturalNote?: string;
}

export interface ReadingSentence {
  native: string;
  romanization: string;
  french: string;
  /** Furigana. Mandarin has none: its pinyin is one syllable per character. */
  segments?: Segment[];
}

export interface ReadingWord {
  term: string;
  reading: string;
  romanization: string;
  french: string;
  isNew: boolean;
  segments?: Segment[];
}

/** What one reading covers, with the punctuation that may not be parted from it at the end of a line. */
export interface Block {
  before: string;
  text: string;
  after: string;
  reading?: string;
}

/** Blocks explained together, when they make a word of the vocabulary. */
export interface Run {
  word?: ReadingWord;
  blocks: Block[];
}

const CLOSING = /[、。，！？；：」』）…・]/;
const OPENING = /[「『（]/;

function blocksOf({ native, romanization, segments }: ReadingSentence): Block[] {
  const syllables = segments ? [] : (pinyinSyllables(native, romanization) ?? []);
  let next = 0;
  const pieces = (segments ?? [{ text: native }]).flatMap((piece): Segment[] =>
    piece.reading
      ? [piece]
      : [...piece.text].map((text) => ({ text, reading: hasKanji(text) ? syllables[next++] : undefined }))
  );
  const blocks: Block[] = [];
  let before = "";
  for (const { text, reading } of pieces) {
    const last = blocks.at(-1);
    if (OPENING.test(text)) before += text;
    else if (last && !before && CLOSING.test(text)) last.after += text;
    else {
      blocks.push({ before, text, reading, after: "" });
      before = "";
    }
  }
  return blocks;
}

/** What a conjugation leaves alone: 食べ in 食べました, 勉強 in 勉強しています. */
function stemOf(term: string): string {
  const stem = term.endsWith("する") ? term.slice(0, -2) : term.replace(/[ぁ-ゖ]$/, "");
  return hasKanji(stem) || stem.length > 1 ? stem : term;
}

/** The endings these texts put on a stem: 飲んで, 着きました, 食べています, 多かった. */
const ENDING =
  /^(?:[いきぎしじちにびみりっん]?(?:ま(?:す|した|しょう|せん(?:でした)?)|た(?:い|くない)?|だ|[てで](?:い(?:ます|ました|る|た))?)|かった|くて|く|[かさたばまらわ]?ない)/;

/** The longest word written at the head of `text`, and how much of it is written there. */
function wordAt(text: string, vocabulary: ReadingWord[]): { word: ReadingWord; length: number } | null {
  let found: { word: ReadingWord; length: number } | null = null;
  const keep = (word: ReadingWord, length: number) => {
    if (length > (found?.length ?? 0)) found = { word, length };
  };
  for (const word of vocabulary) {
    const stem = stemOf(word.term);
    if (text.startsWith(word.term)) keep(word, word.term.length);
    else if (text.startsWith(stem)) keep(word, stem.length + (text.slice(stem.length).match(ENDING)?.[0].length ?? 0));
  }
  return found;
}

/** A sentence cut where a learner may ask what something means. */
export function runsOf(sentence: ReadingSentence, vocabulary: ReadingWord[]): Run[] {
  const runs: Run[] = [];
  const blocks = blocksOf(sentence);
  let text = blocks.map((block) => block.text).join("");
  /** Characters of the current word still to be taken. */
  let left = 0;
  for (const block of blocks) {
    if (left <= 0) {
      // A word may start inside a block: 学生 in 大学生, read as one.
      const match = [...block.text].map((_, i) => ({ i, at: wordAt(text.slice(i), vocabulary) })).find(({ at }) => at);
      if (match?.at) {
        left = match.i + match.at.length;
        runs.push({ word: match.at.word, blocks: [] });
      } else if (!runs.length || runs.at(-1)!.word) runs.push({ blocks: [] });
    }
    runs.at(-1)!.blocks.push(block);
    text = text.slice(block.text.length);
    left -= block.text.length;
  }
  return runs;
}

/** One character for each text: the first of its title that no other title has. 一 alone would pass for a dash. */
export function glyphOf(text: GradedText, texts: GradedText[]): string {
  const others = texts.filter(({ id }) => id !== text.id).map(({ title }) => title).join("");
  const chars = [...text.title];
  return chars.find((char) => char !== "一" && !others.includes(char)) ?? chars[0];
}
