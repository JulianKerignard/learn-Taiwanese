import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import {
  addMistake, countToRedo, dueMistakes, forgetMistakes, getMistakes, markUnitRecalled, settleMistake, unitsToRecall, unsettled, type Mistakes,
} from "@/lib/mistakes";
import { EMPTY_PATH_PROGRESS } from "@/lib/progress";
import { KEYS, storageSet } from "@/lib/storage";
import { shiftedDayKey } from "@/lib/utils";
import type { PathProgress } from "@/types/course";
import { openBrowser } from "./browser";

const day = (n: number, hour = 9) => new Date(2027, 2, 1 + n, hour);
const due = (n: number) => dueMistakes(getMistakes(), day(n)).map(([answer]) => answer);
/** What the version before this one shows as to be redone. */
const seenByOldVersion = (m: Mistakes) =>
  Object.entries(m).filter(([a, n]) => !a.startsWith("settled:") && n > (m[`settled:${a}`] ?? 0)).map(([a]) => a);
/** The sync rule of the key: the higher of each entry. */
const merge = (a: Mistakes, b: Mistakes): Mistakes =>
  Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map((k) => [k, Math.max(a[k] ?? 0, b[k] ?? 0)]));

beforeEach(() => openBrowser());

test("a mistake comes back after 1, 3 and 7 days, then is known", () => {
  addMistake("你好", day(0));
  settleMistake("你好", day(0, 10)); // the correction has just been read
  const asked: number[] = [];
  for (let n = 0; n < 60; n++) {
    if (due(n).length === 0) continue;
    asked.push(n);
    settleMistake("你好", day(n));
  }
  assert.deepEqual(asked, [1, 4, 11]);
  assert.equal(unsettled(getMistakes()).length, 0);
});

test("the next day starts at midnight, whatever the hour of the miss", () => {
  addMistake("你好", day(0, 23));
  assert.deepEqual(dueMistakes(getMistakes(), day(1, 0)).length, 1);
});

test("missed on its way back, it starts again", () => {
  addMistake("你好", day(0));
  settleMistake("你好", day(1));
  addMistake("你好", day(4));
  assert.deepEqual([4, 5].map((n) => due(n).length), [0, 1]);
  settleMistake("你好", day(5));
  assert.deepEqual([7, 8].map((n) => due(n).length), [0, 1]);
});

test("data of the previous version: settled stays settled, the rest is due", () => {
  storageSet(KEYS.mistakes, { 你: 2, "settled:你": 2, 我: 3, "settled:我": 1, 他: 1 });
  assert.deepEqual(due(0), ["我", "他"]);
  settleMistake("我", day(0));
  assert.deepEqual(due(0), ["他"]);
  assert.deepEqual(due(3), ["我", "他"]);
});

test("a device of the previous version sees the answers and nothing else, and can settle or miss", () => {
  addMistake("你", day(0));
  markUnitRecalled("unit-01", day(0));
  const data = getMistakes();
  assert.deepEqual(seenByOldVersion(data), ["你"]);
  assert.equal(unsettled(merge(data, { 你: 1, "settled:你": 1 })).length, 0);
  // Missed again there, with no day: due at once.
  assert.equal(dueMistakes(merge(data, { 你: 2 }), day(0)).length, 1);
});

test("merged, the device that is ahead wins, and a new miss beats the recalls", () => {
  addMistake("你", day(0));
  const before = getMistakes();
  settleMistake("你", day(1));
  const recalled = getMistakes();
  assert.deepEqual(merge(before, recalled), recalled);
  storageSet(KEYS.mistakes, before);
  addMistake("你", day(2));
  const missed = getMistakes();
  for (const both of [merge(missed, recalled), merge(recalled, missed)]) {
    assert.deepEqual([2, 3].map((n) => dueMistakes(both, day(n)).length), [0, 1]);
  }
});

test("a mistake nothing can ask again is dropped", () => {
  addMistake("parti", day(0));
  addMistake("你", day(0));
  forgetMistakes((answer) => answer === "你");
  assert.deepEqual(due(1), ["你"]);
});

const path = (completedOn: Record<string, string>, ...undated: string[]): PathProgress => ({
  ...EMPTY_PATH_PROGRESS, completedUnits: [...undated, ...Object.keys(completedOn)], completedOn,
});

test("a passed unit is asked again after 7 days, then as long again each time", () => {
  const passed = path({ "unit-01": shiftedDayKey(0, day(0)) });
  const asked: number[] = [];
  for (let n = 0; n < 200; n++) {
    if (unitsToRecall(passed, getMistakes(), day(n)).length === 0) continue;
    asked.push(n);
    markUnitRecalled("unit-01", day(n));
  }
  assert.deepEqual(asked, [7, 14, 28, 56, 112]);
});

test("many old units: four at most, one sitting a day, the longest waiting first", () => {
  const passed = path({ recent: shiftedDayKey(-8, day(0)), today: shiftedDayKey(0, day(0)) }, "a", "b", "c", "d", "e");
  assert.deepEqual(unitsToRecall(passed, {}, day(0)), ["a", "b", "c", "d"]);
  assert.equal(countToRedo({}, passed, day(0)), 8);
  for (const id of ["a", "b", "c", "d"]) markUnitRecalled(id, day(0));
  assert.deepEqual(unitsToRecall(passed, getMistakes(), day(0)), []);
  assert.deepEqual(unitsToRecall(passed, getMistakes(), day(1)), ["e", "recent"]);
});

test("mistakes come first in the sitting", () => {
  for (const answer of "一二三四五六七八九十") addMistake(answer, day(0));
  assert.equal(countToRedo(getMistakes(), path({}, "a"), day(1)), 8);
  assert.equal(countToRedo({ 一: 1 }, path({}, "a"), day(1)), 3);
});
