import assert from "node:assert/strict";
import { test } from "node:test";
import { nextLesson, reviewQuestions, type KanjiCard, type KanjiCourse, type PageLesson } from "@/app/[lang]/kanji/kanji-ui";
import { kanji } from "@/data/ja/kanji";
import { buildKanjiOptions, deriveKanjiLessons, kanjiIndex, kanjiReadings } from "@/lib/kanji";
import { dueSigns, recordSign, type SignProgress } from "@/lib/mastery";

const DAY = 86_400_000;
const now = Date.parse("2027-01-02T18:00:00Z");
const index = kanjiIndex(kanji);
const word = (term: string) => ({ term, reading: "", romanization: "", french: "" });
const lessons = deriveKanjiLessons(
  [
    { id: "b", number: 2, title: "", vocabulary: [word("水曜日"), word("山")] },
    { id: "a", number: 1, title: "", vocabulary: [word("水"), word("日本")] },
  ],
  () => 5,
  index
).map((lesson, i): PageLesson => ({ ...lesson, number: i + 1, path: true }));
const learnt = (chars: string[], at: number) =>
  chars.reduce<SignProgress>((progress, id) => recordSign(progress, { id, correct: true }, at), {});

test("a kanji belongs to the first unit that writes it", () => {
  assert.deepEqual(lessons.map((lesson) => lesson.kanji.join("")), ["水日本", "曜山"]);
});

test("a lesson done gives way to the next, and comes back the day after", () => {
  const progress = learnt(lessons[0].kanji, now);
  assert.equal(nextLesson(lessons, progress, 1)?.unitId, "b");
  assert.deepEqual(dueSigns(progress, now), []);
  assert.deepEqual(dueSigns(progress, now + DAY), lessons[0].kanji);
});

test("a review asks each kanji once, and changes exercise from one time to the next", () => {
  const words = [{ term: "日本", reading: "にほん", romanization: "nihon", french: "Japon", segments: [] }];
  const course: KanjiCourse = { kanji: kanji.map((k): KanjiCard => ({ ...k, examples: [0] })), words, lessons };
  const once = learnt(["日"], now);
  const twice = recordSign(once, { id: "日", correct: true }, now);
  const titleOf = (progress: SignProgress) => reviewQuestions(["日"], course, progress, Math.random).map(({ title }) => title);
  assert.equal(titleOf(once).length, 1);
  assert.notDeepEqual(titleOf(once), titleOf(twice));
});

test("no two options share a reading", () => {
  const options = buildKanjiOptions(index.get("橋") ?? kanji[0], kanji, 4, Math.random, "reading");
  const readings = options.flatMap(kanjiReadings);
  assert.equal(options.length, 4);
  assert.equal(new Set(readings).size, readings.length);
});
