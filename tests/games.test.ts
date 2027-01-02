import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { drawRounds, errorsIn, KEY_COUNT, ROUND_COUNT } from "@/app/[lang]/games/hangman/rounds";
import { drawGame, PAIR_COUNT } from "@/app/[lang]/games/matching/draw";
import { ask, count, NOTHING } from "@/app/[lang]/games/speed-quiz/score";
import { gameWords as ja } from "@/data/ja/game-words";
import { gameWords as zh } from "@/data/zh/game-words";
import { senses } from "@/lib/french";
import { distinctWords, gameCard, practiceOrder } from "@/lib/game-data";
import { addMistake } from "@/lib/mistakes";
import { saveCards } from "@/lib/storage";
import { openBrowser } from "./browser";

beforeEach(() => openBrowser());

/** Reviewed `daysAgo`, and known for about ten days. */
function reviewed(word: (typeof zh)[number], daysAgo: number) {
  const card = gameCard(word);
  const at = new Date(Date.now() - daysAgo * 86_400_000).toISOString();
  return { ...card, repetitions: 3, lastReview: at, fsrs: { ...card.fsrs!, stability: 10, last_review: at } };
}

test("practiceOrder keeps every word, once", () => {
  saveCards(zh.slice(0, 50).map((word) => reviewed(word, 30)));
  const order = practiceOrder(zh);
  assert.equal(order.length, zh.length);
  assert.equal(new Set(order).size, zh.length);
});

test("about one word in two is one being forgotten, and never the same ones", () => {
  saveCards([...zh.slice(0, 40).map((word) => reviewed(word, 60)), ...zh.slice(40, 60).map((word) => reviewed(word, 0))]);
  const losing = new Set(zh.slice(0, 40));
  const drawn = Array.from({ length: 300 }, () => practiceOrder(zh).slice(0, 10));
  const share = drawn.flat().filter((word) => losing.has(word)).length / 3000;
  assert.ok(share > 0.4 && share < 0.6, `${share}`);
  assert.ok(new Set(drawn.flat().filter((word) => losing.has(word))).size > 35);
  // Seen today, a card comes out no more than any other word.
  const today = new Set(zh.slice(40, 60));
  assert.ok(drawn.flat().filter((word) => today.has(word)).length / 3000 < 0.05);
});

test("an answer missed in the exercises comes back in the games", () => {
  const missed = zh.slice(100, 110);
  missed.forEach(({ term }) => addMistake(term));
  const hits = Array.from({ length: 200 }, () => practiceOrder(zh).slice(0, 6).some((word) => missed.includes(word))).filter(Boolean).length;
  assert.ok(hits > 180, `${hits}`);
});

test("no two words of a game could be taken for each other", () => {
  for (const words of [zh, ja]) {
    const keys = distinctWords(words, words.length).flatMap(({ term, french }) => [...new Set([term, ...senses(french)])]);
    assert.equal(new Set(keys).size, keys.length);
  }
});

test("linking: six pairs, each translation once", () => {
  const { words, order } = drawGame(ja);
  assert.equal(words.length, PAIR_COUNT);
  assert.deepEqual([...order].sort(), [0, 1, 2, 3, 4, 5]);
});

test("hidden word: every sign of the word is on the board", () => {
  for (const [pool, japanese] of [[zh, false], [ja, true]] as const) {
    const rounds = drawRounds(pool, japanese);
    assert.equal(rounds.length, ROUND_COUNT);
    for (const { units, keys } of rounds) {
      assert.equal(new Set(keys).size, KEY_COUNT);
      assert.equal(errorsIn(keys, units), KEY_COUNT - new Set(units).size);
    }
  }
});

test("timed quiz: one right answer among four, and a series is worth more", () => {
  const { word, options } = ask(zh[3], zh);
  assert.equal(new Set(options).size, 4);
  assert.ok(options.includes(word.french));
  let tally = NOTHING;
  for (let i = 0; i < 4; i++) tally = count(tally, word, true);
  assert.equal(tally.points, 50);
  tally = count(tally, word, false);
  assert.deepEqual(tally, { points: 50, series: 0, right: 4, missed: [word] });
});
