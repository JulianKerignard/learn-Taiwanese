// The words: complete, listed once per document, and read the same way everywhere.
//
// In pinyin a word is written in one piece (xièxiè, yóuyǒng, jìnlái), a name or a
// language with a capital (Zhōngwén, Yōuyóukǎ), 不 apart from its verb (bú yào).

import { allUnits, documents, lessons } from "../corpus.mjs";
import { err } from "./report.mjs";

/** Fields no vocabulary entry may omit, wherever it lives. */
function checkVocabularyItem(check, label, item) {
  if (!item.term?.trim()) {
    err(check, `${label}: entrée de vocabulaire sans caractère`);
    return false;
  }
  for (const field of ["romanization", "reading", "french"]) {
    if (!item[field]?.trim()) err(check, `${label}/${item.term}: ${field} manquant`);
  }
  return true;
}

const familyOf = (document) => (allUnits.includes(document) ? "vocabulaire" : lessons.includes(document) ? "lessons" : "readings");
const LIST = { vocabulaire: "l'unité", lessons: "la leçon", readings: "le lexique" };

export function checkVocabulary() {
  const ids = new Map();
  // Each reading of a word, with the first document that gives it.
  const annotations = { romanization: new Map(), reading: new Map() };

  for (const document of documents) {
    const family = familyOf(document);
    if (ids.has(document.id)) err(family, `id "${document.id}" déclaré deux fois`);
    ids.set(document.id, document);

    const seen = new Set();
    for (const item of document.vocabulary) {
      if (!checkVocabularyItem(family, document.id, item)) continue;
      if (seen.has(item.term)) err(family, `${document.id}/${item.term}: doublon dans ${LIST[family]}`);
      seen.add(item.term);
      for (const [field, byTerm] of Object.entries(annotations)) {
        if (!byTerm.has(item.term)) byTerm.set(item.term, new Map());
        const sources = byTerm.get(item.term);
        if (!sources.has(item[field])) sources.set(item[field], document.id);
      }
    }
  }

  for (const [field, name] of [["romanization", "pinyin"], ["reading", "zhuyin"]]) {
    for (const [term, sources] of annotations[field]) {
      if (sources.size === 1) continue;
      err("annotations", `${term} : ${name} divergent — ${[...sources].map(([value, source]) => `${value} (${source})`).join(" vs ")}`);
    }
  }

  for (const lesson of lessons) {
    for (const phrase of lesson.phrases ?? []) {
      if (!phrase.native?.trim()) {
        err("lessons", `${lesson.id}: phrase sans texte`);
        continue;
      }
      for (const field of ["romanization", "reading", "french"]) {
        if (!phrase[field]?.trim()) err("lessons", `${lesson.id}/${phrase.native}: ${field} manquant`);
      }
    }
  }
}
