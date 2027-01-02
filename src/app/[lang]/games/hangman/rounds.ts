// The hidden word, without its board: what is drawn, and from which signs it is pieced together.

import { distinctWords, practiceOrder, type GameWord } from "@/lib/game-data";
import { splitMora } from "@/lib/japanese";
import { shuffleArray } from "@/lib/utils";

export const ROUND_COUNT = 10;
export const MAX_ERRORS = 6;
/** The board: three rows of seven, wide enough for a finger on the narrowest phone. */
export const COLUMNS = 7;
export const KEY_COUNT = 3 * COLUMNS;

export interface Round {
  word: GameWord;
  /** What is found one by one. */
  units: string[];
  /** What it is picked from. */
  keys: string[];
}

/** The mark of a long vowel is written with the katakana. */
const isKatakana = (kana: string) => /[ァ-ヿ]/.test(kana);

/**
 * One game, two boards. Mandarin hides the characters of the word; Japanese
 * hides the mora of its reading, since 今日 is read きょ・う and neither belongs
 * to one of its characters: the written form is shown once the word is over.
 */
export function drawRounds(pool: GameWord[], japanese: boolean): Round[] {
  const unitsOf = ({ term, reading }: GameWord) =>
    // Letters only: 你從哪裡來？ asked for its question mark too.
    japanese ? splitMora(reading) : [...term].filter((char) => /\p{L}/u.test(char));
  // A single sign is picked, not pieced together; more than seven run past the line.
  const words = pool.filter((word) => {
    const { length } = unitsOf(word);
    return length > 1 && length <= COLUMNS;
  });
  const signs = [...new Set(words.flatMap(unitsOf))];

  return distinctWords(practiceOrder(words), ROUND_COUNT).map((word) => {
    const units = unitsOf(word);
    const own = new Set(units);
    // The script of the word and no other: a hiragana says nothing about a word in katakana.
    const alike = signs.filter((sign) => !own.has(sign) && (!japanese || units.some((unit) => isKatakana(unit) === isKatakana(sign))));
    const keys = [...own, ...shuffleArray(alike).slice(0, KEY_COUNT - own.size)];
    // Code points follow the kana table.
    return { word, units, keys: japanese ? keys.sort() : shuffleArray(keys) };
  });
}

export const errorsIn = (tried: string[], units: string[]) => tried.filter((sign) => !units.includes(sign)).length;
