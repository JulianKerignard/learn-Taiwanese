// The timed quiz, without its clock: what is asked, and what an answer is worth.

import { distinctWords, type GameWord } from "@/lib/game-data";
import { shuffleArray } from "@/lib/utils";

export interface Round {
  word: GameWord;
  /** Translations, one of them right, no two alike. */
  options: string[];
}

export function ask(word: GameWord, words: GameWord[]): Round {
  const others = distinctWords(shuffleArray(words), 3, [word]);
  return { word, options: shuffleArray([word, ...others]).map(({ french }) => french) };
}

interface Tally {
  points: number;
  /** Right answers in a row. */
  series: number;
  right: number;
  missed: GameWord[];
}

export const NOTHING: Tally = { points: 0, series: 0, right: 0, missed: [] };

/** What a right answer brings after `series` others in a row. */
const worth = (series: number) => 10 * Math.min(Math.floor(series / 3) + 1, 5);

export const count = (tally: Tally, word: GameWord, right: boolean): Tally =>
  right
    ? { ...tally, points: tally.points + worth(tally.series), series: tally.series + 1, right: tally.right + 1 }
    : { ...tally, series: 0, missed: [...tally.missed, word] };
