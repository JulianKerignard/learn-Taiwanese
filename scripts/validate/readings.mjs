// The graded readings. The page sets the sentences one by one, their reading sign
// by sign, and gives the translation of the one that is tapped.

import { pinyinSyllables } from "../../src/lib/pinyin.ts";
import { romajiPieces } from "../../src/lib/romaji.ts";
import { gradedTexts, isZh } from "../corpus.mjs";
import { err } from "./report.mjs";

export function checkReadings() {
  for (const { id, text, sentences } of gradedTexts) {
    if (!sentences?.length) {
      err("readings", `${id}: aucune phrase`);
      continue;
    }
    for (const { native, romanization, french, segments } of sentences) {
      if (!native?.trim()) {
        err("readings", `${id}: phrase sans texte`);
        continue;
      }
      if (!french?.trim()) err("readings", `${id}/${native}: traduction manquante`);
      if (!romanization?.trim()) {
        err("readings", `${id}/${native}: ${isZh ? "pinyin" : "rōmaji"} manquant`);
        continue;
      }
      const kana = (segments ?? [{ text: native }]).map(({ text, reading }) => reading ?? text);
      const matched = isZh ? pinyinSyllables(native, romanization) : romajiPieces(kana, romanization);
      if (!matched) err("readings", `${id} : « ${native} » et « ${romanization} » ne se suivent pas signe à signe`);
    }
    // `text` restates the sentences as running prose, and nothing derives it.
    if (text !== sentences.map(({ native }) => native).join("")) {
      err("readings", `${id}: le texte suivi ne correspond pas à la concaténation des phrases`);
    }
  }
}
