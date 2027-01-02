import assert from "node:assert/strict";
import { test } from "node:test";
import { indexEntries, narrowEntries, ordersOf, searchEntries, sectionsOf, sortEntries } from "@/app/[lang]/dictionary/search";
import { dictionaryEntries as ja } from "@/data/ja/dictionary";
import { dictionaryEntries as zh } from "@/data/zh/dictionary";
import { LANGUAGES } from "@/lib/language";

const books = { taiwan: { entries: zh, index: indexEntries(zh) }, japon: { entries: ja, index: indexEntries(ja) } };
const find = (lang: keyof typeof books, query: string) =>
  searchEntries(books[lang].entries, books[lang].index, query, LANGUAGES[lang]).map(({ term }) => term);

test("a word is found as it is written, said, or meant", () => {
  for (const query of ["你好", "nǐ hǎo", "nihao", "ㄋㄧˇ ㄏㄠˇ", "bonjour"]) assert.ok(find("taiwan", query).slice(0, 3).includes("你好"), query);
  for (const query of ["konnichiwa", "konichiwa", "こんにちは"]) assert.equal(find("japon", query)[0], "こんにちは", query);
});

test("a tone typed is a tone meant, and « eau » is not in « bureau »", () => {
  const loose = find("taiwan", "ma");
  const meant = find("taiwan", "mǎ");
  assert.ok(meant.length > 0 && meant.length < loose.length);
  assert.ok(find("taiwan", "bureau").includes("辦公室"));
  assert.ok(!find("taiwan", "eau").includes("辦公室"));
  assert.deepEqual(find("taiwan", "xqzt"), []);
});

test("level and place narrow the list together", () => {
  const entries = narrowEntries(zh, 1, "reading");
  assert.ok(entries.length > 0);
  assert.ok(entries.every(({ level, sources }) => level === 1 && sources.some(({ kind }) => kind === "reading")));
  assert.equal(narrowEntries(zh, null, "all").length, zh.length);
});

test("the tabs hold every word, in order, ten at most", () => {
  for (const lang of ["taiwan", "japon"] as const)
    for (const order of ordersOf(LANGUAGES[lang])) {
      const sorted = sortEntries(books[lang].entries, order, LANGUAGES[lang]);
      const sections = sectionsOf(sorted, order, LANGUAGES[lang]);
      if (order === "strokes") assert.equal(sections.length, 0);
      else {
        assert.ok(sections.length <= 10);
        assert.deepEqual(sections.flatMap((section) => section.entries), sorted);
      }
    }
});
