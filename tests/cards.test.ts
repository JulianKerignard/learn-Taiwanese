import assert from "node:assert/strict";
import { test } from "node:test";
import { default_w, forgetting_curve } from "ts-fsrs";
import { SITTING, countToReview, createCard, getStats, isLeech, newCardsFor, newCardsLeftToday, recallChance } from "@/lib/cards";
import type { SM2Card } from "@/types";

const DAY = 86_400_000;
const now = Date.parse("2027-01-02T12:00:00Z");
const card = (stability: number, daysAgo: number, lapses = 0): SM2Card => {
  const fresh = createCard({ id: "a", front: "你", back: "tu", reading: "", romanization: "nǐ" } as Parameters<typeof createCard>[0]);
  const at = new Date(now - daysAgo * DAY).toISOString();
  return { ...fresh, repetitions: 3, lastReview: at, fsrs: { ...fresh.fsrs!, stability, lapses, last_review: at } };
};

test("recallChance follows the curve of ts-fsrs", () => {
  for (const [s, d] of [[1, 1], [10, 3], [10, 40], [200, 365]]) {
    assert.ok(Math.abs(recallChance(card(s, d), now) - forgetting_curve(default_w[20], d, s)) < 1e-3);
  }
  assert.ok(Math.abs(recallChance(card(10, 10), now) - 0.9) < 1e-6);
});

test("a card forgotten four times is a leech", () => {
  assert.equal(isLeech(card(1, 1, 3)), false);
  assert.equal(isLeech(card(1, 1, 4)), true);
});

const met = (id: number, days: number): SM2Card => {
  const at = new Date(Date.now() - 10 * DAY).toISOString();
  return { ...card(10, 0), id: `m${id}`, introducedOn: "2020-01-01", lastReview: at, nextReview: new Date(Date.now() + days * DAY).toISOString() };
};
const many = (n: number, make: (i: number) => SM2Card) => Array.from({ length: n }, (_, i) => make(i));
const unseen = (i: number): SM2Card => createCard({ id: `n${i}`, front: "你", back: "tu", reading: "", romanization: "nǐ", type: "term" });

test("new cards give way to a backlog, and not before", () => {
  assert.equal(newCardsFor(120, 10), 10);
  assert.equal(newCardsFor(160, 10), 5);
  assert.equal(newCardsFor(300, 10), 0);
  assert.equal(newCardsFor(SITTING, 1), 1, "a small quota is not braked by an ordinary sitting");
  assert.equal(newCardsFor(600, 50), 50, "a large quota goes with long days");
});

test("what was reviewed today still weighs on the quota", () => {
  const backlog = many(160, (i) => met(i, -1));
  assert.equal(newCardsLeftToday(backlog, 10), 5);
  const done = backlog.map((c) => ({ ...c, lastReview: new Date().toISOString(), nextReview: new Date(Date.now() + 9 * DAY).toISOString() }));
  assert.equal(newCardsLeftToday(done, 10), 5);
});

test("the counts announce one sitting, and what it leaves", () => {
  const cards = [...many(75, (i) => met(i, -1)), ...many(20, unseen)];
  const { due, fresh, rest } = getStats(cards, 10);
  assert.deepEqual({ due, fresh, rest }, { due: SITTING + 10, fresh: 10, rest: 15 });
  assert.equal(countToReview(cards, 10), due);
});
