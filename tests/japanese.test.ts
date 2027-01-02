import assert from "node:assert/strict";
import { test } from "node:test";
import { gameWords } from "@/data/ja/game-words";
import { cardSegments } from "@/lib/display";
import { parseFactWord } from "@/lib/fact-word";
import { furigana, hasKanji, pitchPattern, splitMora } from "@/lib/japanese";
import { romajiPieces } from "@/lib/romaji";
import type { Segment } from "@/types";

const ruby = (segments: Segment[] | null) => segments?.map(({ text, reading }) => (reading ? `${text}[${reading}]` : text)).join("|") ?? null;
const card = (front: string, reading: string, segments?: Segment[]) => ruby(cardSegments({ front, reading, segments }));

test("morae: small kana bind, っ, ん and ー stand alone", () => {
  assert.deepEqual(splitMora("きょう"), ["きょ", "う"]);
  assert.deepEqual(splitMora("がっこう"), ["が", "っ", "こ", "う"]);
  assert.deepEqual(splitMora("パーティー"), ["パ", "ー", "ティ", "ー"]);
});

test("the accent is the place of its drop", () => {
  assert.deepEqual([0, 1, 2, 3].map((drop) => pitchPattern(drop, 3)), ["heiban", "atamadaka", "nakadaka", "odaka"]);
});

test("furigana of a card that only has its whole reading", () => {
  assert.equal(card("食べる", "たべる"), "食[た]|べる");
  assert.equal(card("お茶", "おちゃ"), "お|茶[ちゃ]");
  assert.equal(card("振り仮名", "ふりがな"), "振[ふ]|り|仮名[がな]");
  assert.equal(card("今日", "きょう"), "今日[きょう]");
  assert.equal(card("人々", "ひとびと"), "人々[ひとびと]");
});

test("worked out, furigana agrees with the corpus on every word of the course", () => {
  /** Neighbouring kanji under one reading: the whole reading does not say where to cut. */
  const runs = (segments: Segment[]) =>
    segments.reduce<Segment[]>((out, { text, reading }) => {
      const last = out.at(-1);
      if (!last || !last.reading !== !reading) return [...out, { text, reading }];
      return [...out.slice(0, -1), { text: last.text + text, reading: reading && last.reading + reading }];
    }, []);
  const glossed = (gameWords as { term: string; reading: string; segments?: Segment[] }[]).filter((w) => w.segments && hasKanji(w.term));
  assert.ok(glossed.length > 300);
  for (const { term, reading, segments } of glossed) assert.equal(ruby(furigana(term, reading)), ruby(runs(segments!)));
});

test("furigana never misplaces a reading, and never throws", () => {
  assert.equal(card("～時間", "じかん"), "～時間[じかん]");
  assert.equal(card("何(なに)?", "なに"), "何(なに)?[なに]");
  assert.equal(card("今日", ""), null);
  assert.equal(card("ねこ", "ねこ"), null);
  const own = [{ text: "電", reading: "でん" }, { text: "話", reading: "わ" }];
  assert.equal(card("電話", "でんわ", own), "電[でん]|話[わ]");
});

test("the word of an anecdote, and what the voice is given", () => {
  const word = (native: string) => {
    const { term, segments, spoken } = parseFactWord(native);
    return [term, ruby(segments), spoken];
  };
  assert.deepEqual(word("一万（いちまん）"), ["一万", "一万[いちまん]", "一万"]);
  assert.deepEqual(word("四（し・よん）"), ["四", null, "し、よん"]);
  assert.deepEqual(word("〒（ゆうびんきごう）"), ["〒", null, "ゆうびんきごう"]);
  assert.deepEqual(word("珍珠奶茶"), ["珍珠奶茶", null, "珍珠奶茶"]);
});

test("a sentence's rōmaji cut along its pieces", () => {
  assert.deepEqual(romajiPieces(["わたし", "は", "パン", "を", "たべます", "。"], "Watashi wa pan o tabemasu."), ["watashi", "wa", "pan", "o", "tabemasu", ""]);
  assert.deepEqual(romajiPieces(["がっこう", "へ"], "gakkou e"), ["gakkou", "e"]);
  assert.equal(romajiPieces(["ねこ"], "inu"), null);
});
