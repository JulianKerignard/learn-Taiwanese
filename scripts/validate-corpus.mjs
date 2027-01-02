// Checks everything the app reads as content, one language at a time. What would
// silently break a lesson fails the build: a question without its answer, a unit
// nobody can open, a word with two readings, a generated file left behind.
//
//   npm run validate
//
// One file per subject in validate/. Each exports a function that reports what it
// finds through err() and warn(), and may return a line for the summary.

import { LANG, allUnits, chapters, gradedTexts, isZh, lessons, load } from "./corpus.mjs";
import { checkExercises } from "./validate/exercises.mjs";
import { checkGeneratedFiles } from "./validate/generated.mjs";
import { checkMockTests } from "./validate/mock-tests.mjs";
import { checkPath } from "./validate/path.mjs";
import { checkReadings } from "./validate/readings.mjs";
import { conclude } from "./validate/report.mjs";
import { checkVocabulary } from "./validate/vocabulary.mjs";

// The courses and the annotations that only one edition has.
const own = isZh
  ? [(await import("./validate/tone-pairs.mjs")).checkTonePairs, (await import("./validate/zhuyin.mjs")).checkZhuyin]
  : [(await import("./validate/kana.mjs")).checkKana, (await import("./validate/kanji.mjs")).checkKanji];

const checks = [
  checkPath,
  checkExercises,
  checkVocabulary,
  checkReadings,
  ...own,
  checkMockTests,
  checkGeneratedFiles,
];

const { gameWords } = await load("game-words");
const count = (list, size) => list.reduce((total, one) => total + size(one), 0);
const words = [allUnits, lessons, gradedTexts].map((list) => count(list, ({ vocabulary }) => vocabulary.length));
console.log(
  `Corpus ${LANG} : ${allUnits.length} unités, ${chapters.length} chapitres, ` +
    `${words[0] + words[1] + words[2]} entrées de vocabulaire (${words[0]} cours, ${words[1]} leçons, ${words[2]} lectures), ` +
    `${count(allUnits, ({ exercises }) => exercises.length)} exercices, ${count(lessons, ({ quiz }) => quiz?.length ?? 0)} questions de quiz, ` +
    `${gradedTexts.length} lectures (${count(gradedTexts, ({ sentences }) => sentences.length)} phrases), ${gameWords.length} mots de jeu`
);
for (const check of checks) {
  const summary = await check();
  if (summary) console.log(summary);
}
conclude();
