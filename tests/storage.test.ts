import assert from "node:assert/strict";
import { afterEach, beforeEach, mock, test } from "node:test";
import { EMPTY_PATH_PROGRESS, completeUnit, getPathProgress } from "@/lib/progress";
import { addNewCards, addStudyTime, getCards, getGamification, getProgress, getSettings, getStudyTime, resetAllData, saveCards, saveSettings, stampDay, storageGet, storageSet } from "@/lib/storage";
import { readStudyDays } from "@/lib/study-days";
import { getSyncState } from "@/lib/sync";
import { getBestResult, getTestCopy, getTestDraft, saveTestCopy, saveTestDraft, saveTestResult } from "@/lib/test-storage";
import type { SM2Card } from "@/types";
import type { CourseUnitMeta } from "@/types/course";
import { openBrowser } from "./browser";

const zone = process.env.TZ;
beforeEach(() => {
  process.env.TZ = "Europe/Paris";
  openBrowser();
  mock.timers.enable({ apis: ["Date", "setTimeout"], now: Date.parse("2027-01-02T10:00:00Z") });
});
afterEach(() => {
  mock.timers.reset();
  if (zone === undefined) delete process.env.TZ;
  else process.env.TZ = zone;
});
const goTo = (iso: string) => mock.timers.setTime(Date.parse(iso));
const card = (id: string, front = id) => ({ id, front }) as SM2Card;

test("each edition has its own store, and resetting one leaves the other", () => {
  storageSet("mistakes", { 水: 1 });
  const { localStorage } = globalThis;
  openBrowser("japon");
  Object.assign(globalThis, { localStorage });
  storageSet("mistakes", { 雨: 1 });
  localStorage.setItem("taiwan-reset-at", "5");
  resetAllData("taiwan");
  assert.deepEqual(storageGet("mistakes", {}), { 雨: 1 });
  assert.equal(localStorage.getItem("taiwan-mistakes"), null);
  assert.equal(localStorage.getItem("taiwan-reset-at"), "5");
});

test("damaged values read as absent, missing fields as their defaults", () => {
  localStorage.setItem("taiwan-cards", "{oups");
  assert.deepEqual(getCards(), []);
  localStorage.setItem("taiwan-cards", '[null,{"id":"a"},{"id":3}]');
  assert.equal(getCards().length, 1);
  for (const broken of ["{}", "null", "[]", '{"lessonsCompleted":null,"currentStreak":"3"}']) {
    localStorage.setItem("taiwan-progress", broken);
    assert.deepEqual([getProgress().lessonsCompleted, getProgress().currentStreak], [[], 0]);
  }
  localStorage.setItem("taiwan-settings", "{}");
  assert.equal(getSettings().dailyNewCards, 10);
});

test("settings written by an older build keep the fields nobody reads any more", () => {
  localStorage.setItem("taiwan-settings", '{"theme":"dark","dailyNewCards":5}');
  saveSettings({ ...getSettings(), dailyNewCards: 7 });
  assert.deepEqual([storageGet<Record<string, unknown>>("settings", {}).theme, getSettings().dailyNewCards], ["dark", 7]);
});

test("adding a word again keeps its history", () => {
  saveCards([card("a", "old")]);
  assert.deepEqual(addNewCards([card("a", "new"), card("b"), card("b")]).map((c) => c.front), ["old", "b"]);
});

test("a full store throws nothing, keeps what was there, and says so", async () => {
  storageSet("mistakes", { 水: 1 });
  localStorage.setItem = () => {
    throw new Error("QuotaExceededError");
  };
  storageSet("mistakes", { 水: 2 });
  await new Promise(setImmediate);
  await new Promise(setImmediate);
  assert.deepEqual(storageGet("mistakes", {}), { 水: 1 });
  assert.match(getSyncState().message!, /plus de place/);
});

test("a streak follows the learner's own midnight", () => {
  goTo("2027-01-02T22:30:00Z"); // 23:30 in Paris
  assert.equal(stampDay(), true);
  assert.equal(stampDay(), false);
  goTo("2027-01-02T23:30:00Z"); // half past midnight: the next day
  assert.equal(stampDay(), true);
  assert.deepEqual([getProgress().currentStreak, getGamification().currentStreak, getProgress().lastStudyDate], [2, 2, "2027-01-03"]);
  goTo("2027-01-05T11:00:00Z");
  assert.deepEqual([getProgress().currentStreak, getProgress().longestStreak], [0, 2]);
});

test("a clock change neither breaks a streak nor skips a day", () => {
  for (const days of [["2027-03-27", "2027-03-28", "2027-03-29"], ["2027-10-30", "2027-10-31", "2027-11-01"]]) {
    openBrowser();
    for (const day of days) {
      goTo(`${day}T23:15:00`); // local time
      stampDay();
      addStudyTime(3);
    }
    assert.equal(getProgress().currentStreak, 3);
    assert.deepEqual([...readStudyDays()].sort(), days);
    assert.deepEqual(Object.keys(getStudyTime()), days);
  }
});

test("a unit: best score, first day, next unit still to do", () => {
  const unit = { id: "unit-01", requiredScore: 0.7, prerequisites: [] as string[] } as CourseUnitMeta;
  const chapters = [{ unitIds: ["unit-01", "unit-02", "unit-03"] }] as Parameters<typeof completeUnit>[3];
  completeUnit("unit-01", 0.5, unit, chapters);
  assert.deepEqual(getPathProgress().completedUnits, []);
  completeUnit("unit-01", 0.9, unit, chapters);
  goTo("2027-01-04T10:00:00Z");
  completeUnit("unit-01", 0.8, unit, chapters);
  const { completedUnits, completedOn, unitScores, currentUnit } = getPathProgress();
  assert.deepEqual([completedUnits, completedOn, unitScores, currentUnit], [["unit-01"], { "unit-01": "2027-01-02" }, { "unit-01": 0.9 }, "unit-02"]);
  assert.deepEqual(EMPTY_PATH_PROGRESS.completedUnits, []);
});

test("a mock test: the draft, then the copy, and the best result", () => {
  saveTestDraft("n5", { answers: [["q1", "a"]], index: 1, timeRemaining: 60 });
  assert.equal(getTestDraft("n5")?.index, 1);
  saveTestCopy("n5", { answers: [], timeUsedSeconds: 9, date: "" });
  assert.deepEqual([getTestDraft("n5"), getTestCopy("n5")?.timeUsedSeconds], [null, 9]);
  const result = (testId: string, percentage: number) => ({ testId, percentage }) as Parameters<typeof saveTestResult>[0];
  [result("n5", 50), result("n5", 80), result("n4", 90)].forEach(saveTestResult);
  assert.deepEqual([getBestResult("n5")?.percentage, getBestResult("n3")], [80, null]);
});
