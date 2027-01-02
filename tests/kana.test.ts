import assert from "node:assert/strict";
import { test } from "node:test";
import { answerQuiz, newQuiz, resultsOf, toRedo, type Quiz, type QuizItem } from "@/components/signs/quiz";
import { kana, kanaLessons } from "@/data/ja/kana";
import { buildOptions, kanaToRomaji, matchesTypedAnswer, planDailySession } from "@/lib/kana";
import { MASTERED_BOX, MAX_BOX, countDueSigns, dueAt, dueSigns, isMastered, nextBox, pickSigns, recordSign, type SignProgress } from "@/lib/mastery";
import type { KanaMastery } from "@/types/kana";

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const now = Date.parse("2027-01-02T18:00:00Z");
/** As an older version stored it: no `due`. */
const old = (box: number, daysAgo = 0): KanaMastery => ({ box, seen: 5, correct: 4, lastSeen: now - daysAgo * DAY });

test("right answers in a row on one day count once", () => {
  let m = nextBox(undefined, true, now);
  assert.equal(m.box, 1);
  const due = dueAt(m);
  for (let i = 1; i < 6; i++) m = nextBox(m, true, now + i * 60_000);
  assert.deepEqual([m.box, m.seen, m.correct, dueAt(m)], [1, 6, 6, due]);
});

test("a sign is mastered on the third day it is found, even practised every day", () => {
  let m: KanaMastery | undefined;
  const days: number[] = [];
  for (let day = 0; day < 130; day++) {
    const before = m?.box ?? 0;
    m = nextBox(m, true, now + day * DAY);
    if (m.box > before) days.push(day);
  }
  assert.deepEqual(days, [0, 1, 3, 7, 14, 28, 58]);
  assert.equal(days.length, MAX_BOX);
  assert.ok(MASTERED_BOX === 3);
});

test("a missed sign starts again, and comes back tomorrow once corrected", () => {
  const missed = nextBox(old(5, 3), false, now);
  assert.equal(missed.box, 0);
  assert.equal(dueAt(missed), now);
  const corrected = nextBox(missed, true, now + 60_000);
  assert.equal(corrected.box, 1);
  assert.ok(dueAt(corrected) > now + 12 * HOUR && dueAt(corrected) < now + DAY);
});

test("progress from an older version keeps its box and its date", () => {
  assert.equal(dueAt(old(3, 1)), now + 3 * DAY - 4 * HOUR);
  assert.ok(isMastered(nextBox(old(3, 1), true, now)));
  assert.equal(nextBox(old(3, 4), true, now).box, 4);
  assert.equal(nextBox({ ...old(0), box: NaN }, true, now).box, 1);
});

test("the sign given by mistake is due again, one box lower", () => {
  const progress: SignProgress = { "k-n": old(3, 1), "k-so": old(4, 1) };
  let next = recordSign(progress, { id: "k-n", correct: false, mistakenFor: "k-so" }, now);
  assert.deepEqual([next["k-n"].box, next["k-so"].box], [0, 3]);
  assert.deepEqual(dueSigns(next, now), ["k-n", "k-so"]);
  next = recordSign(next, { id: "k-so", correct: true }, now + 60_000);
  assert.equal(next["k-so"].box, 4);
  assert.equal(countDueSigns(next, now + 60_000), 1);
  // Never met: only there to fill the choices.
  assert.deepEqual(Object.keys(recordSign({}, { id: "k-n", correct: false, mistakenFor: "k-so" }, now)), ["k-n"]);
});

test("the draw favours fragile signs", () => {
  const progress = { a: old(0), b: old(MAX_BOX) };
  let first = 0;
  for (let i = 0; i < 200; i++) if (pickSigns(["a", "b"], progress, 1, () => (i + 0.5) / 200)[0] === "a") first++;
  assert.ok(first > 180);
});

// ── In a quiz ─────────────────────────────────────────────────────────

const item = (id: string): QuizItem => ({
  id, sign: id, title: "", show: { kind: "reading", text: id }, right: id, speech: null, fact: "",
  options: ["a", "b", "c", "d", "e", "f"].map((option) => ({ id: option, label: option, native: false })),
});
const ids = (quiz: Quiz) => quiz.items.map(({ id }) => id).join("");

test("two signs mixed up come back together, three questions later", () => {
  const [added, result] = answerQuiz(newQuiz(["a", "c", "d", "e", "f"].map(item)), "b", item);
  assert.deepEqual(result, { id: "a", correct: false, mistakenFor: "b" });
  assert.equal(ids(added), "acdebaf");
  const [moved] = answerQuiz(newQuiz(["a", "c", "d", "e", "f", "a", "b"].map(item)), "b", item);
  assert.equal(ids(moved), "acdebaf");
  const [alone] = answerQuiz(newQuiz(["a", "c"].map(item)), "b", () => undefined);
  assert.equal(ids(alone), "aca");
});

test("a quiz always ends, and says what is left to redo", () => {
  let quiz = newQuiz([item("a")]);
  while (quiz.at < quiz.items.length) quiz = { ...answerQuiz(quiz, "b", () => undefined)[0], at: quiz.at + 1 };
  assert.equal(quiz.items.length, 3);
  assert.deepEqual([...toRedo(resultsOf(quiz))], ["a"]);
  // All wrong: ten questions more, or eleven, and no further.
  quiz = newQuiz(Array.from({ length: 20 }, (_, i) => ({ ...item("a"), id: `s${i}` })));
  while (quiz.at < quiz.items.length) quiz = { ...answerQuiz(quiz, "b", item)[0], at: quiz.at + 1 };
  assert.ok(quiz.items.length <= 31);
  const answers = (...right: boolean[]) => right.map((correct) => ({ id: "a", correct }));
  assert.equal(toRedo(answers(false, true)).size, 1);
  assert.equal(toRedo(answers(false, true, true)).size, 0);
});

// ── The course ────────────────────────────────────────────────────────

test("a first day done, the next one reviews it and goes on", () => {
  let progress: SignProgress = {};
  const plan = planDailySession(kanaLessons, kana, progress, now, 15);
  for (const id of plan.newLessons.flatMap((lesson) => lesson.kana)) {
    for (let i = 0; i < 4; i++) progress = recordSign(progress, { id, correct: true }, now);
  }
  const next = planDailySession(kanaLessons, kana, progress, now + DAY, 15);
  assert.equal(next.review.length, Object.keys(progress).length);
  assert.ok(next.newLessons.length > 0 && next.newLessons[0].id !== plan.newLessons[0].id);
});

test("choices never hold two right answers, and offer the look-alikes", () => {
  const n = kana.find(({ id }) => id === "k-n")!;
  const options = buildOptions(n, kana, 4, () => 0.5);
  assert.equal(new Set(options.map(({ romaji }) => romaji)).size, 4);
  assert.ok(options.some(({ id }) => id === "k-so"));
});

test("reading and typing", () => {
  assert.equal(kanaToRomaji("コーヒー"), "koohii");
  assert.equal(kanaToRomaji("まっちゃ"), "maccha");
  assert.ok(matchesTypedAnswer("こんにちは。", "konnichiwa"));
  assert.ok(matchesTypedAnswer("コーヒー", "koohii"));
  assert.ok(!matchesTypedAnswer("コーヒー", "kouhii"));
  assert.ok(!matchesTypedAnswer("水", "mizu"));
});
