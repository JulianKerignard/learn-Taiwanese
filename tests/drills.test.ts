import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { askAgain, drawMixed as drawAccents, SITTING_LENGTH } from "@/app/[lang]/[phonologie]/accent";
import { drawMixed, drawPair, readToneProgress } from "@/app/[lang]/[phonologie]/tones";
import { accentGroups } from "@/data/ja/pitch-accent";
import { tonePairs } from "@/data/zh/tone-pairs";
import { drawDrill, recordTry, shuffleByNeed, type DrillProgress } from "@/lib/drills";
import { KEYS } from "@/lib/storage";
import { openBrowser } from "./browser";

beforeEach(() => openBrowser());

const items = Array.from({ length: 20 }, (_, i) => `${i}`);
/** How often each item is drawn in 1000 sittings of ten. */
function shares(progress: DrillProgress) {
  const times = new Map(items.map((item) => [item, 0]));
  for (let i = 0; i < 1000; i++) for (const item of drawDrill(items, (id) => progress[id], 10)) times.set(item, times.get(item)! + 1);
  return (item: string) => times.get(item)! / 1000;
}

test("twice the need comes out first twice as often", () => {
  const first = Array.from({ length: 6000 }, () => shuffleByNeed(["a", "b"], (x) => (x === "a" ? 2 : 1))[0]);
  const share = first.filter((x) => x === "a").length / 6000;
  assert.ok(Math.abs(share - 2 / 3) < 0.03, `${share}`);
});

test("a sitting never asks an item twice, and may be short", () => {
  assert.equal(new Set(drawDrill(items, () => undefined, 10)).size, 10);
  assert.equal(drawDrill(items.slice(0, 4), () => undefined, 10).length, 4);
});

test("what is missed comes back, and what is acquired is still heard now and then", () => {
  const progress: DrillProgress = Object.fromEntries(items.map((id) => [id, { correct: 5, total: 5 }]));
  // Eight items left to learn, two of them missed every time.
  for (const id of items.slice(0, 8)) progress[id] = { correct: 2, total: 4 };
  progress["0"] = progress["1"] = { correct: 0, total: 5 };
  const share = shares(progress);
  assert.equal(share("0"), 1);
  assert.equal(share("1"), 1);
  for (const id of items.slice(8)) assert.ok(share(id) > 0.05 && share(id) < 0.5, `${id}: ${share(id)}`);
});

test("tries add up, in the key of their drill", () => {
  recordTry(KEYS.toneDrillProgress, "1-4", true);
  recordTry(KEYS.toneDrillProgress, "1-4", false);
  recordTry(KEYS.accentDrillProgress, "はし", false);
  assert.deepEqual(readToneProgress(), { "1-4": { correct: 1, total: 2 } });
});

test("tone questions: four answers, one of them right", () => {
  for (const question of [...drawMixed(tonePairs), ...drawPair(tonePairs[0], tonePairs)]) {
    assert.equal(question.options.length, 4);
    assert.equal(question.options.filter(({ pair }) => pair === question.pair).length, 1);
  }
});

test("accent: a fall on the last mora cannot be heard, and the words missed are asked again", () => {
  openBrowser("japon");
  const words = accentGroups.flatMap((group) => group.words);
  recordTry(KEYS.accentDrillProgress, words[0].term, false);
  const questions = drawAccents(words);
  assert.equal(questions.length, SITTING_LENGTH);
  for (const { word, heard, options } of questions) {
    assert.ok(options.includes(heard));
    assert.ok(heard === word.downstep || heard === 0);
  }
  assert.deepEqual(new Set(askAgain(questions).map(({ word }) => word)), new Set(questions.map(({ word }) => word)));
});
