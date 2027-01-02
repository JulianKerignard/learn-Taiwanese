// The corpus a script works on: the language named on its command line, and the
// content every script reads. One language per process, see run.mjs.

import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const LANG = process.argv.slice(2).find((arg) => arg === "zh" || arg === "ja");
if (!LANG) {
  console.error("Précise la langue, zh ou ja : node scripts/run.mjs <script> <zh|ja>");
  process.exit(2);
}
export const isZh = LANG === "zh";

/** A file of this language's data: load("readings"), load("course/meta"). */
export const load = (name) => import(`../src/data/${LANG}/${name}.ts`);

export const { allUnits, chapters, levels, getLevelForUnit } = await load("course/index");
export const { lessons } = await load("lessons");
export const { gradedTexts } = await load("readings");

/** Everything that teaches words, in the order the path, then the lessons, then the readings bring them. */
export const documents = [...allUnits, ...lessons, ...gradedTexts];

/** True in the script that was launched, false in one that another script imports. */
export const isLaunched = (url) => process.argv[1] === fileURLToPath(url);

/** The path of a generated data file: dictionary.ts, game-words.ts. */
export const dataFile = (name) => fileURLToPath(new URL(`../src/data/${LANG}/${name}.ts`, import.meta.url));

/** Writes a generated data file, or with --check only says whether it is up to date. */
export function publish(name, content, count) {
  const file = dataFile(name);
  if (!process.argv.includes("--check")) {
    writeFileSync(file, content, "utf8");
    console.log(`${LANG}/${name}.ts écrit : ${count} entrées.`);
  } else if (readFileSync(file, "utf8") === content) {
    console.log(`${LANG}/${name}.ts à jour (${count} entrées).`);
  } else {
    console.error(`${LANG}/${name}.ts ne suit plus le corpus : lance npm run generate-${name}.`);
    process.exit(1);
  }
}
