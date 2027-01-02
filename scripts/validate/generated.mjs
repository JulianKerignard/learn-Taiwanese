// The generated files say what the corpus says: each one is compared with what
// its own generator produces today, and the words that differ are named.

import { readFileSync } from "node:fs";
import { dataFile, load } from "../corpus.mjs";
import { collectDictionary, renderDictionary } from "../generate-dictionary.mjs";
import { characterGroups, drawnCharacters } from "../generate-fonts.mjs";
import { collectGameWords, renderGameWords } from "../generate-game-words.mjs";
import { err, warn } from "./report.mjs";

export async function checkGeneratedFiles() {
  const { gameWords } = await load("game-words");
  const { dictionaryEntries } = await load("dictionary");
  checkFile("game-words", gameWords, collectGameWords(), renderGameWords);
  checkFile("dictionary", dictionaryEntries, collectDictionary(), renderDictionary);
  checkGameTranslations(gameWords);
  await checkFonts();
}

function checkFile(name, listed, expected, render) {
  if (readFileSync(dataFile(name), "utf8") === render(expected)) return;
  err(name, `${name}.ts n'est pas ce que le générateur produit — lance npm run generate-${name}`);

  const expectedByTerm = new Map(expected.map((word) => [word.term, word]));
  const seen = new Set();
  for (const word of listed) {
    if (seen.has(word.term)) err(name, `${word.term} apparaît deux fois`);
    seen.add(word.term);
    const wanted = expectedByTerm.get(word.term);
    if (!wanted) err(name, `${word.term} n'existe plus dans le corpus`);
    for (const field of wanted ? new Set([...Object.keys(wanted), ...Object.keys(word)]) : []) {
      const [theirs, ours] = [wanted[field], word[field]].map((value) => JSON.stringify(value));
      if (theirs !== ours) err(name, `${word.term}, ${field} : corpus ${theirs} vs fichier ${ours}`);
    }
  }
  for (const { term } of expected) if (!seen.has(term)) err(name, `${term} est dans le corpus mais absent du fichier`);
}

/** The games print a translation and ask for its word, or the reverse: it must not hold the word. */
function checkGameTranslations(gameWords) {
  for (const { term, french } of gameWords) {
    if (french.includes(term) || /[\p{sc=Han}\p{sc=Hira}\p{sc=Kana}\p{sc=Bopo}]/u.test(french)) {
      err("game-words", `${term} : sa traduction dans les jeux n'est pas qu'en français (« ${french} »)`);
    }
  }
}

/** Every character is drawn in the edition's hand. */
async function checkFonts() {
  const drawn = await drawnCharacters();
  const missing = [...new Set((await characterGroups()).flat())].filter((c) => !drawn.has(c));
  if (missing.length > 0) {
    warn("polices", `${missing.length} caractère(s) hors de la police du site, à ajouter avec npm run generate-fonts : ${missing.join("")}`);
  }
}
