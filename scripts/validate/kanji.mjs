// The kanji course teaches, unit by unit, the kanji the vocabulary writes. Its
// lessons are derived (src/lib/kanji.ts): only the data can drift. A kanji with no
// entry in kanji.ts would silently drop out of the course.

import { deriveKanjiLessons, kanjiIndex, kanjiOf } from "../../src/lib/kanji.ts";
import { isKana, isKanji } from "../../src/lib/japanese.ts";
import { allUnits, documents, getLevelForUnit, load } from "../corpus.mjs";
import { err, warn } from "./report.mjs";

const { kanji } = await load("kanji");
const byChar = new Map(kanji.map((k) => [k.char, k]));

export function checkKanji() {
  checkEntries();
  checkCoverage();
  const lessons = checkDerivedLessons();
  const words = checkWordReadings();
  return `Kanji : ${kanji.length} entrées, ${lessons} leçons dérivées, ${words} lectures de mots vérifiées`;
}

function checkEntries() {
  const ONYOMI = /^[\u30a1-\u30fa\u30fc]+$/;
  const KUNYOMI = /^[\u3041-\u3096.-]+$/;
  const seen = new Set();
  for (const k of kanji) {
    const label = k.char ?? "(sans caractère)";
    if (typeof k.char !== "string" || [...k.char].length !== 1 || !isKanji(k.char)) {
      err("kanji", `${label}: "char" doit être un kanji unique`);
      continue;
    }
    if (seen.has(k.char)) err("kanji", `${k.char} déclaré deux fois`);
    seen.add(k.char);

    if (!k.meanings?.length || k.meanings.some((m) => !m?.trim())) {
      err("kanji", `${label}: au moins un sens, et aucun sens vide`);
    }
    if (k.meanings?.length > 3) warn("kanji", `${label}: ${k.meanings.length} sens (3 au plus visés)`);
    const onyomi = k.onyomi ?? [];
    const kunyomi = k.kunyomi ?? [];
    if (onyomi.length + kunyomi.length === 0) err("kanji", `${label}: aucune lecture`);
    for (const r of onyomi) {
      if (!ONYOMI.test(r)) err("kanji", `${label}: on'yomi "${r}" hors katakana`);
    }
    for (const r of kunyomi) {
      if (!KUNYOMI.test(r) || r.startsWith(".") || r.endsWith(".") || r.split(".").length > 2) {
        err("kanji", `${label}: kun'yomi "${r}" mal formé (hiragana, okurigana après un seul point)`);
      }
    }
    for (const list of [onyomi, kunyomi]) {
      if (new Set(list).size !== list.length) err("kanji", `${label}: lecture en double`);
    }
    if (!Number.isInteger(k.strokes) || k.strokes < 1 || k.strokes > 30) {
      err("kanji", `${label}: nombre de traits ${k.strokes} hors de 1..30`);
    }
    if (![1, 2, 3, 4, 5].includes(k.jlpt)) err("kanji", `${label}: niveau JLPT ${k.jlpt} hors de 1..5`);
    if (k.mnemonic !== undefined && !k.mnemonic.trim()) err("kanji", `${label}: mnémotechnique vide`);
  }
}

/** Every kanji a vocabulary writes has its entry. Kept with the first word that writes it. */
function checkCoverage() {
  const needed = new Map();
  for (const { id, vocabulary } of documents) {
    for (const { term } of vocabulary) {
      for (const char of kanjiOf(term ?? "")) if (!needed.has(char)) needed.set(char, `${id}/${term}`);
    }
  }
  const missing = [...needed].filter(([char]) => !byChar.has(char));
  if (missing.length > 0) {
    err(
      "kanji",
      `${missing.length} kanji du vocabulaire sans entrée : ` +
        missing.map(([char, where]) => `${char} (${where})`).join(", ")
    );
  }
  const unused = kanji.filter((k) => !needed.has(k.char)).map((k) => k.char);
  if (unused.length > 0) warn("kanji", `${unused.length} entrée(s) qu'aucun vocabulaire n'écrit : ${unused.join(" ")}`);
}

function checkDerivedLessons() {
  const levelOf = new Map(allUnits.map((unit) => [unit.id, getLevelForUnit(unit)?.level ?? 0]));
  const lessons = deriveKanjiLessons(allUnits, (id) => levelOf.get(id) ?? 0, kanjiIndex(kanji));
  for (const { level, unitId } of lessons) {
    if (!level) err("kanji", `${unitId}: aucun niveau pour la leçon de kanji dérivée`);
  }
  return lessons.length;
}

// A word is readable from the readings its kanji list, give or take rendaku (人々
// ひとびと), gemination (学校 がっこう) and bare stems (話 はなし, 受付 うけつけ). One
// that is not points at a reading missing from the entry, or wrong in the word.

/** Words read as a whole: jukujikun, the special readings of the Jōyō appendix. */
const WHOLE_WORD = new Set([
  "明日", "また明日", "今日", "昨日", "今朝", "一日", "二十日", "一人", "二人", "大人", "部屋",
  "上手", "下手", "手伝う", "手伝い", "息子", "迷子", "景色", "土産", "お土産", "風邪", "紅葉",
  "梅雨", "お腹", "眼鏡", "時計", "今年", "果物", "二十歳", "真面目",
]);
/** Readings of a kanji that no table gives as such. */
const SPECIAL = { 日: ["に"], 来: ["き", "こ"], 切: ["きっ"], 子: ["ざ"] };

const VOICED = {
  か: "が", き: "ぎ", く: "ぐ", け: "げ", こ: "ご", さ: "ざ", し: "じ", す: "ず", せ: "ぜ", そ: "ぞ",
  た: "だ", ち: "じ", つ: "ず", て: "で", と: "ど", は: "ば", ひ: "び", ふ: "ぶ", へ: "べ", ほ: "ぼ",
};
const SEMI = { は: "ぱ", ひ: "ぴ", ふ: "ぷ", へ: "ぺ", ほ: "ぽ" };
const I_ROW = { う: "い", く: "き", ぐ: "ぎ", す: "し", つ: "ち", ぬ: "に", ぶ: "び", む: "み", る: "り" };
const hira = (text) => text.replace(/[\u30a1-\u30f6]/g, (c) => String.fromCodePoint(c.codePointAt(0) - 0x60));

/** Everything a kanji can sound like inside a word. */
function soundsOf(char) {
  const { onyomi = [], kunyomi = [] } = byChar.get(char);
  const base = new Set([...onyomi.map(hira), ...(SPECIAL[char] ?? [])]);
  for (const r of kunyomi) {
    const [stem, oku = ""] = r.split(".");
    base.add(stem);
    base.add(stem + oku);
    const last = oku.at(-1);
    if (I_ROW[last]) base.add(stem + oku.slice(0, -1) + I_ROW[last]); // 話す → はなし
    if (last === "る") base.add(stem + oku.slice(0, -1)); // 受ける → うけ
  }
  const sounds = new Set(base);
  for (const v of base) {
    const rest = v.slice(1);
    if (VOICED[v[0]]) sounds.add(VOICED[v[0]] + rest);
    if (SEMI[v[0]]) sounds.add(SEMI[v[0]] + rest);
    if (v[0] === "ち") sounds.add("ぢ" + rest); // 鼻血 はなぢ
    if (v[0] === "つ") sounds.add("づ" + rest); // 三日月 みかづき
    if (/[つくちき]$/.test(v)) sounds.add(v.slice(0, -1) + "っ");
  }
  return [...sounds];
}

/** True when the characters, one after the other, can make up the whole reading. 々 repeats the one before it. */
function readable([char, ...rest], reading, previous) {
  if (!char) return reading === "";
  const sign = char === "々" ? previous : char;
  if (!sign) return false;
  const sounds = isKanji(sign) ? soundsOf(sign) : [hira(sign)];
  return sounds.some((sound) => reading.startsWith(sound) && readable(rest, reading.slice(sound.length), sign));
}

function checkWordReadings() {
  let checked = 0;
  const unreadable = new Map();
  for (const { id, vocabulary } of documents) {
    for (const { term = "", reading: written = "" } of vocabulary) {
      const chars = [...term].filter((c) => isKanji(c) || c === "々" || isKana(c));
      if (!chars.some(isKanji) || WHOLE_WORD.has(term) || chars.some((c) => isKanji(c) && !byChar.has(c))) continue;
      checked++;
      const reading = hira([...written].filter(isKana).join(""));
      if (!readable(chars, reading) && !unreadable.has(term)) unreadable.set(term, `${term} [${written}] (${id})`);
    }
  }
  if (unreadable.size > 0) {
    warn(
      "kanji",
      `${unreadable.size} mot(s) dont la lecture ne se déduit pas des lectures de leurs kanji ` +
        `(lecture manquante dans kanji.ts, ou mot à lire d'un bloc à ajouter à WHOLE_WORD) : ` +
        [...unreadable.values()].join(", ")
    );
  }
  return checked;
}
