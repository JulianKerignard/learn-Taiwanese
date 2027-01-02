import assert from "node:assert/strict";
import { test } from "node:test";
import { askAgain, askExercise, askQuiz, isRight, missedWords } from "@/lib/exercises";
import type { VocabularyItem } from "@/types";
import type { Exercise } from "@/types/course";
import { openBrowser } from "./browser";

const exercise = (over: Partial<Exercise>): Exercise => ({ id: "e", type: "translate", question: "", correctAnswer: "", ...over });
const words = (...terms: string[]) => terms.map((term) => ({ term }) as VocabularyItem);
const found = (over: Partial<Exercise>, ...terms: string[]) => missedWords([askExercise(exercise(over))], words(...terms)).map(({ term }) => term);

test("the words behind a mistake: the answer, what was asked, a word of the sentence", () => {
  assert.deepEqual(found({ question: "Traduis : « Élève »", correctAnswer: "學生" }, "老師", "學生"), ["學生"]);
  assert.deepEqual(found({ question: "Que signifie 「學生」 ?", correctAnswer: "Élève" }, "老師", "學生"), ["學生"]);
  assert.deepEqual(found({ question: "« Je suis élève. »", correctAnswer: "我是學生。" }, "老師", "學生", "是"), ["學生"]);
  assert.deepEqual(found({ question: "« Étudiant »", correctAnswer: "大學生" }, "學生", "大學生"), ["大學生"]);
  assert.deepEqual(found({ question: "Pourquoi ?", correctAnswer: "Parce que." }, "學生"), []);
});

test("the words behind a mistake in a theme's quiz", () => {
  const asked = askQuiz({ id: "q", type: "audio-to-term", question: "茶", options: ["茶", "水"], correctAnswer: "茶" });
  assert.deepEqual(missedWords([asked], words("水", "茶")).map(({ term }) => term), ["茶"]);
});

test("a blank, a translation and a reorder are set apart from their instruction", () => {
  const blank = askExercise(exercise({ type: "fill-blank", question: "我___法國人。(Je suis français.)", correctAnswer: "是", options: ["是", "有"] }));
  assert.deepEqual([blank.kind, blank.subject, blank.context], ["choice", "我___法國人。", "Je suis français."]);
  const reorder = askExercise(exercise({ type: "reorder", question: "Remets dans l'ordre : « Je bois du thé. »", options: ["茶", "我", "喝"], correctAnswer: "我喝茶。" }));
  assert.deepEqual([reorder.kind, reorder.subject], ["reorder", "Je bois du thé."]);
  openBrowser("taiwan");
  assert.equal(isRight(reorder, "我喝茶"), true);
  assert.equal(isRight(reorder, "茶喝我"), false);
});

test("a typed Japanese answer takes rōmaji", () => {
  openBrowser("japon");
  const typed = askExercise(exercise({ question: "« Je mange »", correctAnswer: "たべます" }));
  assert.equal(isRight(typed, "tabemasu"), true);
  assert.equal(isRight(typed, "nomimasu"), false);
});

test("done again, what was missed comes first and the order changes", () => {
  const answers = Array.from({ length: 12 }, (_, i) => ({ asked: askExercise(exercise({ id: `${i}` })), given: "", right: i % 4 !== 3 }));
  const orders = Array.from({ length: 5 }, () => askAgain(answers).map(({ id }) => id));
  for (const order of orders) {
    assert.deepEqual(order.slice(0, 3).sort(), ["11", "3", "7"]);
    assert.equal(new Set(order).size, 12);
  }
  assert.ok(new Set(orders.map(String)).size > 1);
});
