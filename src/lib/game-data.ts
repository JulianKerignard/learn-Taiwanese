/**
 * Word pool shared by the three mini-games.
 *
 * The list is not resolved here: `src/data/<lang>/game-words.ts` is a corpus
 * module, and a client component that imports one ships *both* editions to the
 * browser. The games are client components, so their server page reads the list
 * through `gameWordsData()` in src/data/server.ts and passes it down; these
 * helpers only draw from what they are given, and file a word in the cards.
 *
 * Regenerate the source lists with `npm run generate-game-words` after editing
 * any unit or lesson vocabulary.
 */

import { createCard } from "@/lib/cards";
import { shuffleArray } from "@/lib/utils";
import type { Segment, SM2Card } from "@/types";

/** What both editions' lists expose. */
export interface GameWord {
  term: string;
  /**
   * Native phonetic script: zhuyin for Mandarin, kana for Japanese. The
   * Japanese hidden word is played on the mora of this reading.
   */
  reading: string;
  romanization: string;
  french: string;
  /** The unit or the lesson that teaches it. */
  from: string;
  /** The course's translation, where the games cut a note out of it. */
  full?: string;
  segments?: Segment[];
}

/** « L'amour » and « Amour (familial) » are the same answer. */
const senses = (french: string) =>
  french
    .toLowerCase()
    .replace(/\([^()]*\)/g, " ")
    .split(/[,;/]/)
    .map((sense) => sense.trim().replace(/^(?:l['’]|(?:les?|la|une?|des|du) )/, ""))
    .filter(Boolean);

/**
 * A shuffled draw from `words`, which is never mutated. No two share a term or a
 * sense, nor share one with `besides`: えき and 駅 are both « La gare », and a
 * game that showed the two would refuse a right answer.
 */
export function getRandomWords(words: readonly GameWord[], count: number, besides: readonly GameWord[] = []): GameWord[] {
  const keys = (word: GameWord) => [word.term, ...senses(word.french)];
  const taken = new Set(besides.flatMap(keys));
  const drawn: GameWord[] = [];
  for (const word of shuffleArray([...words])) {
    if (drawn.length === count) break;
    if (keys(word).some((key) => taken.has(key))) continue;
    keys(word).forEach((key) => taken.add(key));
    drawn.push(word);
  }
  return drawn;
}

/** The card its unit or its lesson would have made, under the same id: adding the whole unit later does not double it. */
export function gameCard({ term, reading, romanization, french, full, from, segments }: GameWord): SM2Card {
  return createCard({
    id: from.startsWith("unit-") ? `course-${from}-${term}` : `${from}-${term}`,
    front: term,
    back: full ?? french,
    romanization,
    reading,
    segments,
    type: "vocabulary",
    lessonId: from,
  });
}
