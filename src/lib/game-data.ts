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

import { createCard, isLeech, isNewCard, recallChance } from "@/lib/cards";
import { shuffleByNeed } from "@/lib/drills";
import { senses } from "@/lib/french";
import { getMistakes, unsettled } from "@/lib/mistakes";
import { getCards } from "@/lib/storage";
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

/** Under this chance of having forgotten it, a word has just been seen: it can wait. */
const FRESH = 0.05;

/**
 * The words in the order a game takes them: at random, but one in two, for as
 * long as there are some, is one the learner is losing. These are the cards
 * most likely forgotten (more so the ones that keep being) and the answers
 * missed in the exercises. Only half of them at a time, or a learner with few
 * cards would play the same game over and over.
 */
export function practiceOrder(words: readonly GameWord[]): GameWord[] {
  const cards = new Map(getCards().map((card) => [card.front, card]));
  const missed = new Set(unsettled(getMistakes()).map(([answer]) => answer));
  const need = ({ term }: GameWord) => {
    const card = cards.get(term);
    const forgotten = card && !isNewCard(card) ? (1 - recallChance(card)) * (isLeech(card) ? 2 : 1) : 0;
    return forgotten + (missed.has(term) ? 0.5 : 0);
  };
  const losing = shuffleByNeed(words.filter((word) => need(word) > FRESH), need);
  const first = new Set(losing.slice(0, Math.ceil(losing.length / 2)));
  const rest = shuffleArray(words.filter((word) => !first.has(word)));
  const order: GameWord[] = [];
  for (const word of first) {
    while (rest.length > 0 && Math.random() < 0.5) order.push(rest.pop()!);
    order.push(word);
  }
  return [...order, ...rest];
}

/**
 * The first `count` of `words` that no two share a term or a sense, nor share
 * one with `besides`: えき and 駅 are both « La gare », and a game that showed
 * the two would refuse a right answer.
 */
export function distinctWords(words: readonly GameWord[], count: number, besides: readonly GameWord[] = []): GameWord[] {
  const keys = (word: GameWord) => [word.term, ...senses(word.french)];
  const taken = new Set(besides.flatMap(keys));
  const drawn: GameWord[] = [];
  for (const word of words) {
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
