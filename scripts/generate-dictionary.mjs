// Extracts the fields /dictionary displays — character, readings, translations,
// HSK level, example, and where each word comes from — into src/data/dictionary.ts.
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

export const OUTPUT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  `../src/data/${LANG}/dictionary.ts`
);

// Explicit locale: the sort runs here now, so it must not depend on the machine's
// default locale, or --check would fail on someone else's laptop.
const PINYIN_COLLATOR = new Intl.Collator("en");

/**
 * The furigana split of a word, when a flashcard cannot work it out from the
 * reading alone: 頭が上がらない came out as one あたまがあ over 頭が上. Left out
 * otherwise, to keep the list light; Mandarin words carry none.
 */
function neededSegments({ term, reading, segments }) {
  if (!segments) return undefined;
  const guessed = cardSegments({ front: term, reading });
  return guessed && JSON.stringify(guessed) !== JSON.stringify(segments) ? segments : undefined;
}

/** From the easiest: the levels are declared in that order, while the JLPT numbers them backwards. */
const rank = (level) => levels.findIndex((l) => l.level === level);

/**
 * One entry per character, course units first, then lessons, then readings —
 * the order decides which reading, translation and example win, and which
 * words carry an HSK level.
 */
export function collectDictionary() {
  const entries = new Map();

  const add = (item, source, level) => {
    const existing = entries.get(item.term);

    if (!existing) {
      entries.set(item.term, {
        term: item.term,
        romanization: item.romanization,
        reading: item.reading ?? "",
        french: item.french,
        english: item.english ?? "",
        level,
        example: item.example,
        segments: neededSegments(item),
        sources: [source],
      });
      return;
    }

    if (!existing.sources.some((s) => s.kind === source.kind && s.label === source.label)) {
      existing.sources.push(source);
    }
    // A word taught in several units belongs to the easiest level that teaches it.
    if (level !== undefined && (existing.level === undefined || rank(level) < rank(existing.level))) {
      existing.level = level;
    }
  };

  // The number shown everywhere else is the position in the path, not the
  // authoring order (see unitPosition() in src/data/meta.ts).
  const order = chapters.flatMap((chapter) => chapter.unitIds);

  for (const unit of allUnits) {
    const level = getLevelForUnit(unit)?.level;
    const source = { kind: "course", label: `Unité ${order.indexOf(unit.id) + 1}` };
    for (const item of unit.vocabulary) add(item, source, level);
  }

  for (const lesson of lessons) {
    const source = { kind: "lesson", label: lesson.title };
    for (const item of lesson.vocabulary) add(item, source, undefined);
  }

  for (const reading of gradedTexts) {
    const source = { kind: "reading", label: `Lecture: ${reading.titleFr}` };
    for (const item of reading.vocabulary) add(item, source, undefined);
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
    `english: ${quote(entry.english)}`,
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
  english: string;
  /** Earliest HSK level that teaches the word; absent outside the course path. */
  level?: number;
  example?: { sentence: string; romanization: string; translation: string };
  /** Furigana split, only where the reading alone does not give it. */
  segments?: Segment[];
  sources: DictionarySource[];
}

/**
 * ${entries.length} unique characters, sorted by pinyin — the page's default order.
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
