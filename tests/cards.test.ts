import assert from "node:assert/strict";
import { test } from "node:test";
import { default_w, forgetting_curve } from "ts-fsrs";
import { createCard, isLeech, recallChance } from "@/lib/cards";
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
