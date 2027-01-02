// Extracts the fields /dictionary displays — word, readings, translation, level,
// example, and where it comes from — into src/data/<lang>/dictionary.ts.
//
// /dictionary is a client component: importing @/data/course there shipped every
// section, dialogue and exercise of the 88 units to the browser. This generated
// module keeps the route down to the word list itself.
//
//   node --experimental-strip-types --no-warnings --import ./scripts/register-loader.mjs scripts/generate-dictionary.mjs
//   … same command with --check to fail instead of writing when the file is stale
//
// Re-run it after touching any unit, lesson or reading vocabulary.
// `npm run validate` compares the committed file to the corpus and fails on drift.

import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

// Which corpus to read. The merged repo holds two; a generator hardwired to one
// of them silently compares the other against the wrong source.
export const LANG = process.env.CORPUS_LANG ?? process.argv.find((a) => a === "zh" || a === "ja") ?? "zh";
const DIR = `../src/data/${LANG}`;

const { allUnits, chapters, levels, getLevelForUnit } = await import(`${DIR}/course/index.ts`);
const { lessons } = await import(`${DIR}/lessons.ts`);
const { gradedTexts } = await import(`${DIR}/readings.ts`);
const { cardSegments } = await import("../src/lib/display.ts");
const { isKana, isKanji } = await import("../src/lib/japanese.ts");

export const OUTPUT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  `../src/data/${LANG}/dictionary.ts`
);

// Explicit locale: the sort runs here now, so it must not depend on the machine's
// default locale, or --check would fail on someone else's laptop.
const PINYIN_COLLATOR = new Intl.Collator("en");

/**
 * The furigana split of a word, when a flashcard cannot work it out from the
 * reading alone: 電話番号 would take one でんわばんごう over its four kanji. Left
 * out otherwise, to keep the list light; Mandarin words carry none.
 */
function neededSegments({ term, reading, segments }) {
  if (!segments) return undefined;
  const guessed = cardSegments({ front: term, reading });
  return guessed && JSON.stringify(guessed) !== JSON.stringify(segments) ? segments : undefined;
}

/** From the easiest: the levels are declared in that order, while the JLPT numbers them backwards. */
const rank = (level) => levels.findIndex((l) => l.level === level);

/** What a translation is about: "Le plus (superlatif) ; numéro un" gives plus, superlatif and numéro. */
const LINKING = new Set("le la les l un une des du de d à au aux en et ou se s être".split(" "));
const subjects = (french) => (french.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).filter((word) => !LINKING.has(word));

/**
 * The first units write in kana words that later ones write in kanji: がっこう,
 * then 学校. The same reading and a subject in common make one word, filed
 * under its kanji. はし (les baguettes) and 橋 (le pont) stay two.
 */
function kanjiForms(items) {
  const written = items.filter(({ term }) => [...term].some(isKanji));
  return new Map(
    items
      .filter(({ term }) => [...term].every(isKana))
      .map(({ term, french }) => [
        term,
        written.find((other) => other.reading === term && subjects(other.french).some((word) => subjects(french).includes(word))),
      ])
      .filter(([, kanji]) => kanji)
  );
}

/**
 * One entry per word, course units first, then lessons, then readings — the
 * order decides which reading, translation and example win, and which words
 * carry a level.
 */
export function collectDictionary() {
  // The number shown everywhere else is the position in the path, not the
  // authoring order (see unitPosition() in src/data/meta.ts).
  const order = chapters.flatMap((chapter) => chapter.unitIds);
  const from = (vocabulary, kind, label, level) => vocabulary.map((item) => ({ item, source: { kind, label }, level }));
  const taught = [
    ...allUnits.flatMap((unit) => from(unit.vocabulary, "course", `Unité ${order.indexOf(unit.id) + 1}`, getLevelForUnit(unit)?.level)),
    ...lessons.flatMap((lesson) => from(lesson.vocabulary, "lesson", lesson.title)),
    ...gradedTexts.flatMap((text) => from(text.vocabulary, "reading", `Lecture: ${text.titleFr}`)),
  ];

  const kanjiForm = kanjiForms(taught.map(({ item }) => item));
  const entries = new Map();
  for (const { item, source, level } of taught) {
    const word = kanjiForm.get(item.term) ?? item;
    if (!entries.has(word.term)) {
      entries.set(word.term, {
        term: word.term,
        romanization: word.romanization,
        reading: word.reading ?? "",
        french: word.french,
        level,
        example: word.example,
        segments: neededSegments(word),
        sources: [],
      });
    }

    const entry = entries.get(word.term);
    if (word !== item) entry.kanaForm = item.term;
    entry.example ??= item.example;
    if (!entry.sources.some((s) => s.kind === source.kind && s.label === source.label)) entry.sources.push(source);
    // A word taught in several units belongs to the easiest level that teaches it.
    if (level !== undefined && (entry.level === undefined || rank(level) < rank(entry.level))) entry.level = level;
  }

  return [...entries.values()].sort((a, b) => PINYIN_COLLATOR.compare(a.romanization, b.romanization));
}

const quote = (value) => JSON.stringify(value ?? "");

function renderSource(source) {
  return `{ kind: ${quote(source.kind)}, label: ${quote(source.label)} }`;
}

function renderEntry(entry) {
  const fields = [
    `term: ${quote(entry.term)}`,
    `romanization: ${quote(entry.romanization)}`,
    `reading: ${quote(entry.reading)}`,
    `french: ${quote(entry.french)}`,
  ];

  if (entry.level !== undefined) fields.push(`level: ${entry.level}`);
  if (entry.example) {
    fields.push(
      `example: { sentence: ${quote(entry.example.sentence)}, ` +
        `romanization: ${quote(entry.example.romanization)}, ` +
        `translation: ${quote(entry.example.translation)} }`
    );
  }
  if (entry.segments) fields.push(`segments: ${JSON.stringify(entry.segments)}`);
  if (entry.kanaForm) fields.push(`kanaForm: ${quote(entry.kanaForm)}`);
  fields.push(`sources: [${entry.sources.map(renderSource).join(", ")}]`);

  return `  { ${fields.join(", ")} },`;
}

export function render(entries) {
  const counts = { course: 0, lesson: 0, reading: 0 };
  for (const entry of entries) {
    for (const kind of new Set(entry.sources.map((s) => s.kind))) counts[kind] += 1;
  }

  return `// GENERATED FILE — do not edit by hand.
//
// Source: src/data/course (vocabulary of the ${allUnits.length} units) + src/data/lessons
// + src/data/readings.
// Regenerate with:
//   node --experimental-strip-types --no-warnings --import ./scripts/register-loader.mjs scripts/generate-dictionary.mjs
//
// Only the fields /dictionary displays are kept, so the route never has to bundle
// the sections, dialogues and exercises of the course.

import type { Segment } from "@/types";

export type DictionarySourceKind = "course" | "lesson" | "reading";

/** Where an entry comes from. \`label\` is the badge text shown under the word. */
export interface DictionarySource {
  kind: DictionarySourceKind;
  label: string;
}

export interface DictionaryEntry {
  term: string;
  romanization: string;
  reading: string;
  french: string;
  /** Easiest level that teaches the word; absent outside the course path. */
  level?: number;
  example?: { sentence: string; romanization: string; translation: string };
  /** Furigana split, only where the reading alone does not give it. */
  segments?: Segment[];
  /** The kana the first units write this word in: a card may carry that form. */
  kanaForm?: string;
  sources: DictionarySource[];
}

/**
 * ${entries.length} words, sorted by transcription.
 * ${counts.course} come from the course, ${counts.lesson} from the lessons, ${counts.reading} from the readings.
 */
export const dictionaryEntries: DictionaryEntry[] = [
${entries.map(renderEntry).join("\n")}
];
`;
}

// Importable as a module — the validator reuses collectDictionary() and render()
// so its check can never drift from what this script produces. The CLI below runs
// only when the file is the entry point.
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const entries = collectDictionary();
  const output = render(entries);

  if (process.argv.includes("--check")) {
    let current = "";
    try {
      current = readFileSync(OUTPUT, "utf8");
    } catch {
      console.error("dictionary.ts est absent — lance le script sans --check.");
      process.exit(1);
    }
    if (current !== output) {
      console.error(
        "dictionary.ts est desynchronise du corpus — regenere-le (script sans --check)."
      );
      process.exit(1);
    }
    console.log(`dictionary.ts a jour (${entries.length} entrees).`);
  } else {
    writeFileSync(OUTPUT, output, "utf8");
    console.log(`dictionary.ts ecrit : ${entries.length} entrees.`);
  }
}
