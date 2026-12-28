"use client";

import { createCard } from "@/lib/cards";
import { KEYS, getCards, storageGet, storageSet, upsertCard } from "@/lib/storage";
import { useStoredState } from "@/lib/use-client-state";
import type { ReadingWord } from "./text";

const NONE = new Set<string>();

const read = () => new Set([...storageGet<string[]>(KEYS.readingKnownWords, []), ...getCards().map((card) => card.front)]);

function save(words: ReadingWord[]) {
  const fronts = new Set(getCards().map((card) => card.front));
  for (const { term, french, romanization, reading, segments } of words) {
    if (fronts.has(term)) continue;
    upsertCard(
      createCard({ id: `reading-${term}-${Date.now()}`, front: term, back: french, romanization, reading, segments, type: "vocabulary" })
    );
  }
  const known = storageGet<string[]>(KEYS.readingKnownWords, []);
  storageSet(KEYS.readingKnownWords, [...new Set([...known, ...words.map(({ term }) => term)])]);
}

/** The words that are not new any more: added to the cards from a text, or already there. */
export function useKnownWords(): [known: Set<string>, add: (words: ReadingWord[]) => void] {
  const [known, setKnown] = useStoredState(read, NONE);
  function add(words: ReadingWord[]) {
    save(words);
    setKnown(read());
  }
  return [known, add];
}
