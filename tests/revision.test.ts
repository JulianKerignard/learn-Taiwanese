import assert from "node:assert/strict";
import { test } from "node:test";
import { createCard } from "@/lib/cards";
import { filterCardsByTopic, getRecommendedTopics, groupCardsByChapter, groupCardsByLevel, groupCardsByUnit, topicLabel } from "@/lib/revision";
import type { SM2Card } from "@/types";

const DAY = 86_400_000;
const ctx = { code: "ja" as const, dailyNewCards: 10, lessons: [{ id: "lesson-7", slug: "restaurant", title: "Au restaurant" }] };

let serial = 0;
const fresh = (lessonId?: string, prefix = lessonId): SM2Card =>
  createCard({ id: `${prefix}-${serial++}`, front: "犬", back: "chien", romanization: "inu", reading: "いぬ", type: "vocabulary", lessonId });
/** Known for a while: remembered `stability` days, seen `ago` days ago. */
const known = (lessonId: string, stability: number, ago: number): SM2Card => {
  const card = fresh(lessonId);
  const at = (days: number) => new Date(Date.now() + days * DAY).toISOString();
  return { ...card, repetitions: 3, interval: stability, lastReview: at(-ago), nextReview: at(stability - ago), fsrs: { ...card.fsrs!, stability, last_review: at(-ago) } };
};

const cards = [fresh("unit-01"), fresh(undefined, "course-unit-01"), fresh("unit-20"), fresh("lesson-7"), fresh(undefined, "reading-犬"), fresh(undefined, "dict-犬")];

test("each view puts every card in one deck, and the deck opens those very cards", () => {
  for (const group of [groupCardsByUnit, groupCardsByChapter, groupCardsByLevel]) {
    const decks = group(ctx, cards);
    assert.equal(decks.flatMap((deck) => deck.cards).length, cards.length);
    for (const deck of decks) assert.deepEqual(filterCardsByTopic(ctx, cards, deck.id), deck.cards);
  }
  assert.deepEqual(groupCardsByUnit(ctx, cards).map((deck) => deck.id).sort(), ["__other__", "__reading__", "restaurant", "unit-01", "unit-20"]);
  assert.equal(filterCardsByTopic(ctx, cards, "all"), cards);
});

test("the easiest level first, what lies outside the course last", () => {
  const ids = groupCardsByLevel(ctx, [fresh("lesson-7"), fresh("unit-52"), fresh("unit-01")]).map((deck) => deck.id);
  assert.equal(ids[0], "level-5");
  assert.equal(ids.at(-1), "level-0");
});

test("first, the deck where the most is being forgotten", () => {
  const onTime = Array.from({ length: 6 }, () => known("unit-01", 10, 10));
  const late = Array.from({ length: 4 }, () => known("unit-02", 1, 60));
  const words = [fresh("unit-03"), ...onTime, ...late, known("unit-04", 10, 1)];
  assert.deepEqual(getRecommendedTopics(ctx, words).map((deck) => deck.id), ["unit-02", "unit-01", "unit-03"]);
  assert.equal(getRecommendedTopics(ctx, words, 1).length, 1);
});

test("a deck's heading", () => {
  assert.deepEqual(
    ["all", "unit-01", "chapter-2", "chapter-0", "level-5", "__reading__"].map((id) => topicLabel("japon", id)),
    ["Toutes les cartes", "Unité 1", "Chapitre 2", "Hors parcours", "JLPT N5", "Mots de tes lectures"]
  );
});
