import assert from "node:assert/strict";
import { test } from "node:test";
import { memoryOf } from "@/app/[lang]/progress/memory";
import { createCard } from "@/lib/cards";
import type { SM2Card } from "@/types";

const now = Date.parse("2027-01-02T12:00:00Z");
const card = (id: number, stability: number, lapses = 0): SM2Card => {
  const fresh = createCard({ id: `${id}`, front: "好", back: "bien", reading: "", romanization: "hǎo", type: "vocabulary" });
  const at = new Date(now - 86_400_000).toISOString();
  return { ...fresh, repetitions: 3, lastReview: at, fsrs: { ...fresh.fsrs!, stability, lapses, last_review: at } };
};

test("the report counts what is still known, and names five stubborn words at most", () => {
  const cards = Array.from({ length: 30 }, (_, i) => card(i, i < 10 ? 1 : 300, i < 8 ? 4 + i : 0));
  const memory = memoryOf(cards, now)!;
  assert.equal(memory.met, 30);
  assert.equal(memory.today, 29);
  assert.ok(memory.inAMonth < memory.today && memory.inAMonth >= 20);
  assert.deepEqual(memory.stubborn.map(({ id }) => id), ["7", "6", "5", "4", "3"]);
});

test("a handful of cards says nothing yet", () => assert.equal(memoryOf([card(1, 1)], now), null));
