import assert from "node:assert/strict";
import { test } from "node:test";
import { createCard, getStats } from "@/lib/cards";
import { comingDays, nextReturn, returning } from "@/lib/schedule";
import { shiftedDayKey } from "@/lib/utils";
import type { SM2Card } from "@/types";

const unseen = (id: string): SM2Card => createCard({ id, front: "你", back: "tu", reading: "", romanization: "nǐ", type: "term" });
const on = (days: number) => `${shiftedDayKey(days)}T00:00:01`;
const met = (id: string, days: number): SM2Card => ({
  ...unseen(id),
  repetitions: 3,
  interval: 5,
  introducedOn: "2020-01-01",
  lastReview: on(-6),
  nextReview: on(days),
});
const cards = (n: number, make: (id: string) => SM2Card) => Array.from({ length: n }, (_, i) => make(`${make(String(i)).nextReview}-${i}`));

test("the week holds every card once, and lets new ones in where there is room", () => {
  const store = [...cards(3, (id) => met(id, -2)), ...cards(200, (id) => met(id, 1)), ...cards(25, unseen).map((c, i) => ({ ...c, id: `n${i}` }))];
  const [today, tomorrow, after] = comingDays(store, 10, 7);
  assert.deepEqual([today.back, today.fresh], [3, 10]);
  assert.deepEqual([tomorrow.back, tomorrow.fresh], [200, 0]);
  assert.deepEqual([after.back, after.fresh], [0, 10]);
});

test("today's pile is the sitting, what it leaves and what comes back later", () => {
  const store = cards(150, (id) => met(id, -2));
  const { due, fresh, rest } = getStats(store, 10);
  const [today] = comingDays(store, 10, 7);
  assert.equal(due - fresh + rest, today.back);
});

test("cards left for the next sitting are announced before tomorrow's", () => {
  const next = nextReturn([...cards(12, (id) => met(id, -1)), met("z", 1)], 10)!;
  assert.equal(next.cards, 12);
  assert.match(returning(next), /^12.cartes t’attendent encore\.$/);
});

test("once all is done, the next day counts its new cards", () => {
  const store = [...cards(4, (id) => met(id, 1)), unseen("n")];
  assert.equal(nextReturn(store, 10)?.cards, 5);
  assert.match(returning(nextReturn(store, 10)!), /^5.cartes t’attendent demain\.$/);
  assert.equal(nextReturn([], 10), null);
});
