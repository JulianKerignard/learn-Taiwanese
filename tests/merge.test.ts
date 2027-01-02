import assert from "node:assert/strict";
import { test } from "node:test";
import { MAX_XP_HISTORY } from "@/lib/gamification";
import { SYNCED_EDITIONS, canonical } from "@/lib/merge";

const rule = (remote: string) => SYNCED_EDITIONS[0].keys.find((key) => key.remote === remote)!.merge;

/** Merges, and checks what every rule promises: the same result in the other order, and again. */
function merge<T>(key: string, a: T, b: T): T {
  const once = rule(key)(a, b);
  assert.equal(canonical(rule(key)(b, a)), canonical(once), `${key}: the order of the devices matters`);
  assert.equal(canonical(rule(key)(once, a)), canonical(once), `${key}: merging again changes the result`);
  assert.equal(canonical(rule(key)(once, b)), canonical(once), `${key}: merging again changes the result`);
  return once as T;
}

const at = (day: number, hour = 12) => new Date(Date.UTC(2027, 0, day, hour)).toISOString();

// ── Cards ─────────────────────────────────────────────────────────────

const card = (id: string, day: number, lapses = 0, more: object = {}) => ({
  id,
  repetitions: 3,
  lastReview: at(day),
  nextReview: at(day + 10),
  fsrs: { lapses, reps: 3, last_review: at(day) },
  ...more,
});

test("cards: union, and the later review of a card held by both", () => {
  const merged = merge("cards", [card("a", 1), card("b", 1)], [card("a", 3), card("c", 2)]);
  assert.deepEqual(merged.map((c) => c.id).sort(), ["a", "b", "c"]);
  assert.equal(merged.find((c) => c.id === "a")!.lastReview, at(3));
});

test("cards: a failure is not lost to a later review that knew nothing of it", () => {
  const [merged] = merge("cards", [card("a", 1, 2)], [card("a", 3, 1)]);
  assert.equal(merged.fsrs.lapses, 2);
  assert.equal(merged.nextReview, at(11));
});

test("cards: a field this build does not know survives, whichever copy wins", () => {
  const [merged] = merge("cards", [card("a", 1, 0, { hint: "eau" })], [card("a", 3, 0, { shownAt: 5 })]);
  assert.deepEqual([merged.lastReview, (merged as never)["hint"], (merged as never)["shownAt"]], [at(3), "eau", 5]);
});

test("cards: the same word added on two devices settles on one of them", () => {
  const fresh = (day: number) => ({ id: "a", repetitions: 0, nextReview: at(day), fsrs: { lapses: 0, reps: 0 } });
  assert.equal(merge("cards", [fresh(1)], [fresh(2)]).length, 1);
});

test("cards: an SM-2 card reviewed by an old build, and broken entries", () => {
  const old = { id: "a", repetitions: 5, lastReview: at(4), nextReview: at(9) };
  assert.equal((merge<object[]>("cards", [old], [card("a", 2)])[0] as typeof old).nextReview, at(9));
  assert.equal(merge<unknown[]>("cards", [null, 3, { id: 4 }, card("a", 1)], [card("b", 1)]).length, 2);
});

// ── Progress ──────────────────────────────────────────────────────────

const progress = (lastStudyDate: string, currentStreak: number, more: object = {}) => ({
  lastStudyDate,
  currentStreak,
  longestStreak: currentStreak,
  lessonsCompleted: [] as string[],
  todayReviewedCards: 5,
  ...more,
});

test("progress: days studied on either device make one streak", () => {
  const merged = merge("progress", progress("2027-01-03", 1), progress("2027-01-02", 11));
  assert.deepEqual([merged.currentStreak, merged.longestStreak, merged.lastStudyDate], [12, 12, "2027-01-03"]);
});

test("progress: across the days a clock change makes longer or shorter", () => {
  assert.equal(merge("progress", progress("2027-03-29", 1), progress("2027-03-28", 4)).currentStreak, 5);
  assert.equal(merge("progress", progress("2026-10-26", 1), progress("2026-10-25", 4)).currentStreak, 5);
});

test("progress: a broken streak stays broken, its record stays", () => {
  const merged = merge("progress", progress("2027-01-09", 2), progress("2027-01-02", 11));
  assert.deepEqual([merged.currentStreak, merged.longestStreak], [2, 11]);
});

test("progress: the numbers of the day are those of the last day", () => {
  const merged = merge("progress", progress("2027-01-09", 2, { todayReviewedCards: 1 }), progress("2027-01-08", 1, { todayReviewedCards: 40 }));
  assert.equal(merged.todayReviewedCards, 1);
});

test("progress: an old build's fields are kept, and the themes add up", () => {
  const merged = merge<object>(
    "progress",
    progress("2027-01-02", 1, { lessonsCompleted: ["a"], dailyGoal: 10, vocabularyMastered: 4 }),
    progress("2027-01-02", 1, { lessonsCompleted: ["b"] })
  );
  const { lessonsCompleted, dailyGoal, vocabularyMastered } = merged as Record<string, never>;
  assert.deepEqual([[...lessonsCompleted].sort(), dailyGoal, vocabularyMastered], [["a", "b"], 10, 4]);
});

test("path: units, best scores and first days add up; a new device does not pull the path back", () => {
  const local = { completedUnits: ["unit-02"], unitScores: { "unit-02": 0.9 }, currentUnit: "unit-01", completedOn: { "unit-02": "2027-01-05" } };
  const remote = { completedUnits: ["unit-01", "unit-02"], unitScores: { "unit-02": 0.8 }, currentUnit: "unit-03", completedOn: { "unit-02": "2027-01-03" } };
  const merged = merge("path_progress", local, remote);
  assert.deepEqual(merged.completedUnits.sort(), ["unit-01", "unit-02"]);
  assert.deepEqual([merged.currentUnit, merged.unitScores["unit-02"], merged.completedOn["unit-02"]], ["unit-03", 0.9, "2027-01-03"]);
});

// ── Points ────────────────────────────────────────────────────────────

const xp = (n: number, total = 10) => ({ total, timestamp: new Date(Date.UTC(2027, 0, 1) + n * 60_000).toISOString() });
const game = (history: ReturnType<typeof xp>[], before = 0, more: object = {}) => ({
  totalXP: before + history.reduce((sum, { total }) => sum + total, 0),
  totalReviews: history.length,
  totalTermsLearned: 0,
  currentStreak: 1,
  lastSessionPerfect: false,
  achievements: [] as object[],
  xpHistory: history,
  ...more,
});

test("points: what two devices earned apart adds up, what they share counts once", () => {
  const shared = [xp(1), xp(2)];
  const merged = merge("gamification", game([...shared, xp(3)], 500), game([...shared, xp(4), xp(5)], 500));
  assert.deepEqual([merged.totalXP, merged.totalReviews, merged.xpHistory.length], [550, 5, 5]);
});

test("points: still true once the history is full and has dropped its first events", () => {
  const all = Array.from({ length: MAX_XP_HISTORY + 300 }, (_, i) => xp(i));
  const shared = all.slice(300);
  const before = 300 * 10;
  const one = game([...shared, xp(9001), xp(9002)].slice(-MAX_XP_HISTORY), before + 20);
  const other = game([...shared, xp(9003)].slice(-MAX_XP_HISTORY), before + 10);
  const merged = rule("gamification")(one, other) as typeof one;
  assert.equal(merged.totalXP, (MAX_XP_HISTORY + 303) * 10);
  assert.equal(merged.xpHistory.length, MAX_XP_HISTORY);
  assert.equal((rule("gamification")(merged, other) as typeof one).totalXP, merged.totalXP);
});

test("points: a seal keeps its first date, the streak its last", () => {
  const merged = merge(
    "gamification",
    game([xp(1)], 0, { achievements: [{ id: "first", unlockedAt: at(1) }], currentStreak: 3 }),
    game([xp(1)], 0, { achievements: [{ id: "first", unlockedAt: at(2) }, { id: "ten", unlockedAt: at(2) }], currentStreak: 4 })
  );
  assert.deepEqual(merged.achievements, [{ id: "first", unlockedAt: at(1) }, { id: "ten", unlockedAt: at(2) }]);
  assert.equal(merged.currentStreak, 4);
});

// ── The rest ──────────────────────────────────────────────────────────

test("mistakes: the larger count of each entry, whatever its prefix", () => {
  assert.deepEqual(merge("mistakes", { 水: 3, "settled:水": 1, "sign:あ": 2 }, { 水: 2, "settled:水": 2, 火: 1 }), {
    水: 3,
    "settled:水": 2,
    "sign:あ": 2,
    火: 1,
  });
});

test("study time and record: the larger of each", () => {
  assert.deepEqual(merge("study_time", { "2027-01-01": 5, "2027-01-02": 1 }, { "2027-01-01": 3 }), { "2027-01-01": 5, "2027-01-02": 1 });
  assert.equal(merge("speed_record", 12, 9), 12);
});

test("kana and kanji: the last answer, even a miss", () => {
  const sign = (box: number, lastSeen: number) => ({ box, seen: 9, correct: 5, lastSeen });
  for (const key of ["kana_progress", "kanji_progress"]) {
    assert.deepEqual(merge<object>(key, { a: sign(5, 1), b: sign(1, 1) }, { a: sign(0, 2) }), { a: sign(0, 2), b: sign(1, 1) });
  }
});

test("kana sessions: a day keeps the larger counts, and fields unknown here", () => {
  const day = (answers: number, done: boolean, more = {}) => ({ seconds: 60, answers, learned: 0, done, ...more });
  const merged = merge<object>(
    "kana_daily",
    { minutes: 15, days: { "2027-01-01": day(5, true), "2027-01-02": day(1, false) } },
    { minutes: 15, days: { "2027-01-01": day(9, false, { words: 3 }) } }
  );
  assert.deepEqual(merged, { minutes: 15, days: { "2027-01-01": day(9, true, { words: 3 }), "2027-01-02": day(1, false) } });
});

test("tones, known words and tests add up", () => {
  assert.deepEqual(merge<object>("tone_drill", { "1-1": { correct: 3, total: 3 } }, { "1-1": { correct: 4, total: 9 }, "1-2": { correct: 1, total: 1 } }), {
    "1-1": { correct: 4, total: 9 },
    "1-2": { correct: 1, total: 1 },
  });
  assert.deepEqual(merge("reading_known_words", ["水"], ["火", "水"]).sort(), ["水", "火"].sort());
  const result = (day: number) => ({ testId: "n5", date: at(day), percentage: 60 });
  assert.equal(merge("test_results", [result(1), result(2)], [result(2), result(3)]).length, 3);
});

test("settings belong to the device; a new one takes the account's", () => {
  assert.deepEqual(rule("settings")({ dailyNewCards: 5 }, { dailyNewCards: 20 }), { dailyNewCards: 5 });
  assert.deepEqual(rule("settings")(undefined, { dailyNewCards: 20 }), { dailyNewCards: 20 });
});

test("a value of the wrong shape never replaces a sound one", () => {
  const sound: Record<string, unknown> = {
    cards: [card("a", 1)],
    progress: progress("2027-01-02", 1),
    path_progress: { completedUnits: ["unit-01"] },
    gamification: game([xp(1)]),
    study_time: { "2027-01-01": 1 },
    mistakes: { 水: 1 },
    kana_progress: { a: { box: 1 } },
    kana_daily: { minutes: 15, days: {} },
    speed_record: 4,
  };
  for (const [key, value] of Object.entries(sound)) {
    for (const broken of [null, "x", key === "cards" ? {} : []]) {
      assert.deepEqual(rule(key)(value, broken), value, `${key} ← ${JSON.stringify(broken)}`);
      assert.deepEqual(rule(key)(broken, value), value, `${JSON.stringify(broken)} ← ${key}`);
    }
  }
});
