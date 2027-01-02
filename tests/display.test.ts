import assert from "node:assert/strict";
import { test } from "node:test";
import { kana } from "@/data/ja/kana";
import { BASIC_HIRAGANA_IDS, HIRAGANA_READY, effectiveDisplayMode, readDisplayMode, readSettings } from "@/lib/display";
import { MASTERED_BOX } from "@/lib/kana";
import { LANGUAGES } from "@/lib/language";
import { KEYS, storageSet } from "@/lib/storage";
import type { KanaProgress } from "@/types/kana";
import { openBrowser } from "./browser";

const mastered = (signs: number): KanaProgress =>
  Object.fromEntries(BASIC_HIRAGANA_IDS.slice(0, signs).map((id) => [id, { box: MASTERED_BOX, seen: 3, correct: 3, lastSeen: 1 }]));
const mode = (signs: number, { edition = "japon", ...settings }: { edition?: "taiwan" | "japon"; weanRomanization?: boolean; displayMode?: "both" | "reading" } = {}) =>
  effectiveDisplayMode({ displayMode: "romanization", ...settings }, LANGUAGES[edition], mastered(signs));

test("the 46 ids are those of the kana course", () => {
  const ids = new Set(kana.map((sign) => sign.id));
  assert.equal(new Set(BASIC_HIRAGANA_IDS).size, 46);
  assert.ok(BASIC_HIRAGANA_IDS.every((id) => ids.has(id)));
});

test("rōmaji gives way once 40 hiragana are mastered", () => {
  assert.equal(mode(HIRAGANA_READY - 1), "romanization");
  assert.equal(mode(HIRAGANA_READY), "reading");
  assert.equal(mode(HIRAGANA_READY, { displayMode: "both" }), "reading");
});

test("unless the learner keeps it, or the edition has no kana", () => {
  assert.equal(mode(46, { weanRomanization: false }), "romanization");
  assert.equal(mode(46, { edition: "taiwan" }), "romanization");
});

test("the page reads it from what is stored", () => {
  openBrowser("japon");
  assert.equal(readDisplayMode(), "romanization");
  storageSet(KEYS.kanaProgress, mastered(46));
  assert.equal(readDisplayMode(), "reading");
});

test("incomplete or absurd settings fall back field by field", () => {
  openBrowser();
  storageSet(KEYS.settings, { displayMode: "pinyin", dailyNewCards: 900, autoPlayAudio: true });
  const { displayMode, dailyNewCards, autoPlayAudio, showEnglish } = readSettings();
  assert.deepEqual([displayMode, dailyNewCards, autoPlayAudio, showEnglish], ["romanization", 50, true, true]);
  storageSet(KEYS.settings, {});
  assert.equal(readSettings().dailyNewCards, 10);
});
