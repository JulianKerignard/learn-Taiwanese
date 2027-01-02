import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { FIRST_VISIT, readStore } from "@/app/[lang]/home-store";
import { planToday, type HomeCourse, type Learner, type Step } from "@/app/[lang]/today";
import { wordlessUnits } from "@/app/[lang]/unit-words";
import { createCard } from "@/lib/cards";
import { LANGUAGES, type LanguageSegment } from "@/lib/language";
import { EMPTY_PATH_PROGRESS } from "@/lib/progress";
import { KEYS, defaultProgress, saveCards, saveProgress, storageSet } from "@/lib/storage";
import { localDayKey, shiftedDayKey } from "@/lib/utils";
import type { SM2Card } from "@/types";
import type { KanaProgress } from "@/types/kana";
import { openBrowser } from "./browser";

const today = localDayKey(new Date());
const DAY = 86_400_000;
const ago = (days: number) => new Date(Date.now() - days * DAY).toISOString();

const ids = (prefix: string) => Array.from({ length: 46 }, (_, i) => `${prefix}${i}`);
const hiragana = ids("h");
const katakana = ids("k");
const unit = (position: number) => ({ position, title: `Titre ${position}`, level: "N5", words: 12 });
const course: HomeCourse = {
  firstUnit: "unit-01",
  units: { "unit-01": unit(1), "unit-02": unit(2), "unit-03": unit(3) },
  texts: [{ id: "t1", title: "Un texte" }],
  kana: null,
};
const japanese: HomeCourse = {
  ...course,
  kana: { hiragana, katakana, lessons: [{ ids: hiragana, line: "あいうえお" }, { ids: katakana, line: "アイウエオ" }] },
};
const readsKana: KanaProgress = Object.fromEntries(
  [...hiragana, ...katakana].map((id) => [id, { box: 5, seen: 9, correct: 9, lastSeen: Date.now() }])
);
const onUnit2 = { ...EMPTY_PATH_PROGRESS, completedUnits: ["unit-01"], currentUnit: "unit-02" };

function day(segment: LanguageSegment, learner: Partial<Learner>): Step[] {
  const steps = planToday(LANGUAGES[segment], segment === "japon" ? japanese : course, { ...FIRST_VISIT.learner, ...learner }, today);
  assert.ok(steps.length <= 4, "a day stays short");
  return steps;
}
/** "review, unit | reading": what the day asks for, then what it only offers. A step done is starred. */
const told = (steps: Step[]) => {
  const keys = (optional: boolean) => steps.filter((s) => !!s.optional === optional).map((s) => s.key + (s.done ? "*" : "")).join(", ");
  return `${keys(false)} | ${keys(true)}`;
};
const lead = (steps: Step[]) => steps.find((s) => s.headline && !s.done && !s.optional)?.key;

test("first day: the unit in Mandarin, the kana in Japanese", () => {
  assert.equal(told(day("taiwan", {})), "unit | reading");
  assert.equal(told(day("japon", {})), "kana | unit, reading");
});

test("the kana session announces signs never seen, before those not yet mastered", () => {
  const met = (ids: string[]): KanaProgress => Object.fromEntries(ids.map((id) => [id, { box: 1, seen: 1, correct: 1, lastSeen: Date.now() }]));
  assert.equal(day("japon", { kana: met(hiragana) })[0].headline?.word, "アイウエオ");
  assert.equal(day("japon", { kana: met([...hiragana, ...katakana]) })[0].headline?.word, "あいうえお");
});

test("a unit has just been passed: its words come next, for three days", () => {
  const passed = (on: string) => ({ path: { ...onUnit2, completedOn: { "unit-01": on } }, unitCards: { "unit-01": 2 } });
  const steps = day("taiwan", passed(today));
  assert.equal(told(steps), "words, unit* | reading");
  assert.match(steps[0].note, /^10.mots/);
  assert.equal(steps[0].href, "/taiwan/path/unit-01#vocabulaire");
  assert.equal(told(day("taiwan", passed(shiftedDayKey(-2)))), "words, unit | reading");
  assert.equal(told(day("taiwan", passed(shiftedDayKey(-3)))), "unit | reading");
  assert.equal(told(day("taiwan", { ...passed(today), unitCards: { "unit-01": 12 } })), "unit* | reading");
});

test("a regular learner: cards, what was missed, the unit", () => {
  const regular = { due: 75, fresh: 10, path: onUnit2, mistakes: 8 };
  assert.equal(told(day("taiwan", regular)), "review, mistakes, unit | reading");
  // A long sitting done every day is not a late pile.
  assert.equal(told(day("taiwan", { ...regular, due: 0, fresh: 0, reviewedToday: 75 })), "review*, mistakes, unit | reading");
  assert.equal(told(day("taiwan", { ...regular, mistakes: 4 })), "review, unit | reading");
});

test("an advanced learner of Japanese has kanji too, one of Mandarin never", () => {
  const advanced = { due: 30, path: onUnit2, kana: readsKana, mistakes: 9, kanji: { due: 14, chars: "日本", answeredToday: 0 } };
  assert.equal(told(day("japon", advanced)), "review, kanji, mistakes, unit | ");
  assert.equal(told(day("japon", { ...advanced, kanji: { due: 1, chars: "日", answeredToday: 13 } })), "review, kanji*, mistakes, unit | ");
  assert.equal(told(day("taiwan", advanced)), "review, mistakes, unit | reading");
});

test("a late pile comes before a new unit, and is spread over several days", () => {
  const late = { due: 80, late: 75, path: onUnit2, mistakes: 9 };
  const steps = day("taiwan", late);
  assert.equal(told(steps), "review | mistakes, unit, reading");
  assert.equal(steps.find((s) => s.key === "unit")?.aside, "ensuite");
  // Sixty answers later, the day is over though cards remain.
  const after = day("taiwan", { ...late, due: 20, late: 15, reviewedToday: 60 });
  assert.equal(lead(after), undefined);
  // All caught up: the unit is back.
  assert.equal(lead(day("taiwan", { path: onUnit2, reviewedToday: 80 })), "unit");
});

test("back after two weeks: the cards alone, without a count", () => {
  const steps = day("taiwan", { due: 90, late: 80, away: 14, path: onUnit2, mistakes: 9 });
  assert.equal(told(steps), "review | mistakes, unit, reading");
  const { title, note, action } = steps[0].headline!;
  assert.doesNotMatch(`${title} ${note} ${action}`, /\d/);
  assert.equal(lead(day("taiwan", { due: 12, late: 12, away: 14, path: onUnit2 })), "review");
  // Cards never seen are nothing to come back to.
  assert.equal(told(day("taiwan", { due: 10, fresh: 10, away: 14, path: onUnit2 })), "review, unit | reading");
  // Without a card, there is nothing to go back to but the path.
  assert.equal(lead(day("taiwan", { away: 14, path: onUnit2 })), "unit");
});

const card = (id: string, lessonId: string | undefined, due: string): SM2Card => ({
  ...createCard({ id, front: "好", back: "bien", reading: "", romanization: "hǎo", type: "vocabulary", lessonId }),
  repetitions: 2,
  lastReview: ago(20),
  nextReview: due,
});

test("a unit has its words in the cards, whichever way the card names it", () => {
  const path = { ...EMPTY_PATH_PROGRESS, completedUnits: ["unit-01", "unit-02", "unit-03"] };
  assert.deepEqual(wordlessUnits(path, []), ["unit-03", "unit-02", "unit-01"]);
  assert.deepEqual(wordlessUnits(path, [card("course-unit-01-好", undefined, ago(1)), card("x", "unit-03", ago(1))]), ["unit-02"]);
});

beforeEach(() => openBrowser("japon"));

test("the store gives the absence, the late cards and the kanji to review", () => {
  assert.deepEqual({ ...readStore().learner }, { ...FIRST_VISIT.learner, kanaIdle: true, dueWord: undefined });
  saveCards([card("a", undefined, ago(0.001)), card("b", undefined, ago(3)), card("c", undefined, ago(-3))]);
  saveProgress({ ...defaultProgress, lastStudyDate: shiftedDayKey(-14) });
  storageSet(KEYS.kanjiProgress, {
    日: { box: 1, seen: 1, correct: 1, lastSeen: Date.now() - 3 * DAY },
    本: { box: 1, seen: 1, correct: 1, lastSeen: Date.now() },
  });
  const { away, due, late, kanji } = readStore().learner;
  assert.deepEqual({ away, due, late, kanji }, { away: 14, due: 2, late: 1, kanji: { due: 1, chars: "日", answeredToday: 1 } });
});
