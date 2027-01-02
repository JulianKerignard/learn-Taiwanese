import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { SITTING, createCard, getStats, isDue } from "@/lib/cards";
import { Rating, composeSession, pace, schedule } from "@/lib/fsrs";
import { localDayKey, shiftedDayKey } from "@/lib/utils";
import type { SM2Card } from "@/types";
import { openBrowser } from "./browser";

const DAY = 86_400_000;
const GRADED = [Rating.Hard, Rating.Good, Rating.Easy] as const;
const unseen = (id = "a"): SM2Card => createCard({ id, front: "你", back: "tu", reading: "ㄋㄧˇ", romanization: "nǐ", type: "term" });

/** Last seen `ago` days before now, with the stability given, and owed since yesterday. */
function met(id: string, stability: number, ago: number, lapses = 0): SM2Card {
  const at = new Date(Date.now() - ago * DAY).toISOString();
  const due = new Date(Date.now() - DAY).toISOString();
  const fsrs = { ...unseen().fsrs!, due, stability, difficulty: 5, reps: 3, lapses, state: 2, last_review: at };
  return { ...unseen(id), repetitions: 3, interval: stability, lastReview: at, nextReview: due, introducedOn: "2020-01-01", fsrs };
}

beforeEach(() => openBrowser());

test("a better grade never brings a card back sooner", () => {
  for (const stability of [1, 3, 20, 200, 900]) {
    const outcomes = schedule(met("a", stability, stability), new Date(), []);
    const [hard, good, easy] = GRADED.map((g) => outcomes[g].card.interval);
    assert.ok(1 <= hard && hard <= good && good <= easy && easy <= 365, `${hard} ${good} ${easy}`);
    assert.ok(outcomes[Rating.Again].wait <= 15 * 60_000);
  }
});

test("a card promised for a day is owed from its morning on", () => {
  const evening = new Date(2027, 0, 2, 22, 30);
  const { card } = schedule(unseen(), evening, [])[Rating.Good];
  const due = new Date(card.nextReview);
  assert.equal(localDayKey(due), shiftedDayKey(card.interval, evening));
  assert.equal(due.getHours(), 4);
  assert.equal(card.fsrs?.due, card.nextReview);
});

test("an evening and the next morning are two days, wherever the learner lives", () => {
  const before = process.env.TZ;
  process.env.TZ = "America/New_York";
  try {
    const evening = new Date(2027, 0, 2, 21);
    const { card } = schedule(unseen(), evening, [])[Rating.Hard];
    const next = schedule(card, new Date(2027, 0, 3, 8), [])[Rating.Good].card;
    assert.equal(next.fsrs?.elapsed_days, 1);
    assert.equal(next.tested?.[0], 1);
  } finally {
    if (before === undefined) delete process.env.TZ;
    else process.env.TZ = before;
  }
});

test("the emptiest of the neighbouring days is chosen", () => {
  const card = met("a", 30, 30);
  const alone = schedule(card, new Date(), [])[Rating.Good].card;
  const crowd = Array.from({ length: 20 }, (_, i) => ({ ...met(`c${i}`, 30, 1), nextReview: alone.nextReview }));
  const moved = schedule(card, new Date(), crowd)[Rating.Good].card;
  assert.notEqual(moved.interval, alone.interval);
  assert.ok(Math.abs(moved.interval - alone.interval) <= alone.interval * 0.15);
});

test("only answers a day apart tell how the learner remembers", () => {
  const first = schedule(unseen(), new Date(), [])[Rating.Good].card;
  assert.equal(first.tested, undefined);
  assert.equal(schedule(first, new Date(), [])[Rating.Again].card.tested, undefined);
  const late = schedule(met("a", 10, 10), new Date(), []);
  assert.deepEqual(late[Rating.Good].card.tested, [1, 0.9, 1]);
  assert.deepEqual(late[Rating.Again].card.tested, [1, 0.9, 0]);
});

test("the pace follows the learner, late and within bounds", () => {
  const store = (answers: number, recalled: number) => [{ ...unseen(), tested: [answers, answers * 0.9, recalled] as SM2Card["tested"] }];
  assert.equal(pace([unseen()]), 1);
  assert.equal(pace(store(99, 99)), 1, "too few answers");
  assert.ok(Math.abs(pace(store(1000, 900)) - 1) < 1e-9);
  assert.ok(pace(store(1500, 1380)) > pace(store(150, 138)), "the more is known, the more is changed");
  assert.equal(pace(store(5000, 3500)), 1, "never shorter");
  assert.equal(pace(store(5000, 5000)), 1.25);
});

test("a word forgotten again and again waits a week", () => {
  const { card } = schedule(met("a", 1, 2, 5), new Date(), [])[Rating.Hard];
  assert.ok(card.interval >= 7);
});

test("a card of the old SM-2 store is scheduled, and remembers its interval", () => {
  const { fsrs: _, ...legacy } = met("a", 30, 30);
  const { card } = schedule({ ...legacy, easeFactor: 2.5 }, new Date(), [])[Rating.Good];
  assert.ok(card.interval > 30);
  assert.equal(card.repetitions, 4);
  assert.equal(card.introducedOn, "2020-01-01");
});

test("a clock that ran ahead and an unreadable date do not stop a review", () => {
  assert.ok(schedule(met("a", 10, -3), new Date(), [])[Rating.Good].wait > 0);
  const broken = met("a", 10, 3);
  assert.ok(schedule({ ...broken, lastReview: "?", nextReview: "?", fsrs: { ...broken.fsrs!, due: "?", last_review: "?" } })[Rating.Good].wait > 0);
});

test("after an absence, a sitting asks what can still be saved, as many cards as announced", () => {
  const solid = Array.from({ length: SITTING }, (_, i) => met(`s${i}`, 50, 20));
  const faded = Array.from({ length: 40 }, (_, i) => met(`f${i}`, 2, 20));
  const store = [...faded, ...solid, ...Array.from({ length: 20 }, (_, i) => unseen(`n${i}`))];
  const queue = composeSession(store, 10);
  const { due, fresh } = getStats(store, 10);
  assert.equal(queue.length, due);
  assert.equal(queue.filter((c) => !isDue(c)).length, fresh);
  assert.ok(queue.filter(isDue).every((c) => c.id.startsWith("s")));
});
