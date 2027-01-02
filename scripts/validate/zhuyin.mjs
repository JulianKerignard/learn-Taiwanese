// Zhuyin follows from the pinyin. Sentences only carry their pinyin: toZhuyin()
// writes their zhuyin when the learner reads zhuyin. It has to give back the
// reading of every word, and a syllable for each character of a sentence.

import { isZhuyin, toZhuyin, zhuyinSyllables } from "../../src/lib/zhuyin.ts";
import { allUnits, documents, gradedTexts, lessons, load } from "../corpus.mjs";
import { err } from "./report.mjs";

/** The neutral tone's dot comes before its syllable, as unit 31 teaches. */
const comparable = (zhuyin) => zhuyin.replace(/[，。！？]/g, "").trim().replace(/\s+/g, " ");

export async function checkZhuyin() {
  const { tonePairs } = await load("tone-pairs");
  const words = [
    ...documents.flatMap(({ id, vocabulary }) => vocabulary.map((item) => [id, item])),
    ...tonePairs.flatMap((pair) => pair.words.map((word) => [`tons ${pair.id}`, { ...word, term: word.native }])),
  ];
  for (const [source, { term, romanization, reading }] of words) {
    const zhuyin = toZhuyin(romanization);
    if (comparable(zhuyin) !== comparable(reading)) {
      err("zhuyin", `${term} (${source}) : ${romanization} se lit ${zhuyin}, le corpus écrit ${reading}`);
    }
  }

  const sentences = new Map();
  const collect = (value) => {
    if (!value || typeof value !== "object") return;
    if (value.native && value.romanization) sentences.set(value.romanization, value.native);
    Object.values(value).forEach(collect);
  };
  collect([allUnits, lessons, gradedTexts]);
  for (const [romanization, native] of sentences) {
    const unread = (zhuyinSyllables(native, romanization) ?? []).filter((syllable) => !isZhuyin(syllable));
    if (unread.length > 0) err("zhuyin", `« ${native} » : ${unread.join(", ")} ne se convertit pas en zhuyin`);
  }
  return `Zhuyin : ${words.length} mots et ${sentences.size} phrases convertis depuis le pinyin`;
}
