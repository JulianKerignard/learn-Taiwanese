// The linking game, without its board: what is drawn, and which word faces which translation.

import { distinctWords, practiceOrder, type GameWord } from "@/lib/game-data";
import { shuffleArray } from "@/lib/utils";

export const PAIR_COUNT = 6;
/** Longer, and the six rows run past a phone's screen: a stroke has to see both its ends. */
const LONGEST_WORD = 5;
const LONGEST_TRANSLATION = 36;

export interface Game {
  /** The left column, top to bottom. */
  words: GameWord[];
  /** The right column: the word that each row translates. */
  order: number[];
  startedAt: number;
}

export function drawGame(pool: GameWord[]): Game {
  const short = pool.filter(({ term, french }) => [...term].length <= LONGEST_WORD && french.length <= LONGEST_TRANSLATION);
  const words = distinctWords(practiceOrder(short), PAIR_COUNT);
  return { words, order: shuffleArray(words.map((_, i) => i)), startedAt: Date.now() };
}
