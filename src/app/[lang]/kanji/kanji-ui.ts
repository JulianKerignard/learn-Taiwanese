// Pure helpers for the kanji page: its props, the order of the lessons, search
// and quiz building. No React and no storage. The derivation of the lessons and
// the mastery rules live in src/lib/kanji.ts and src/lib/mastery.ts.

import type { QuizItem, QuizOption, SignEntry } from "@/components/signs/quiz";
import { romajiKanaReadings, toHiragana } from "@/lib/kana-reading";
import { buildKanjiOptions, kanjiReadings } from "@/lib/kanji";
import { allMet, drawSigns, isMet } from "@/lib/mastery";
import { shuffleArray } from "@/lib/utils";
import type { Segment } from "@/types";
import type { Kanji, KanjiLesson, KanjiProgress } from "@/types/kanji";

// ── Props ─────────────────────────────────────────────────────────────

/** An example word, sent once and shared by every kanji it writes. */
export interface KanjiWord {
  term: string;
  reading: string;
  romanization: string;
  french: string;
  /** Furigana placement, from the vocabulary item (or the whole reading over the word). */
  segments: Segment[];
}

/** A kanji with its example words, as indices into KanjiCourse.words. */
export interface KanjiCard extends Kanji {
  examples: number[];
}

/** A lesson as the page shows it: the course ones, then those from lessons and readings. */
export interface PageLesson extends KanjiLesson {
  /** Its place on this page, from 1. Not its unit's: some units bring no new kanji. */
  number: number;
  /** False for the kanji the course path never writes (standalone lessons, graded readings). */
  path: boolean;
}

/** The corpus, as every part of the page takes it. */
export interface KanjiCourse {
  kanji: KanjiCard[];
  words: KanjiWord[];
  lessons: PageLesson[];
}

/** The kanji of these characters, in their order. */
export function cardsOf(kanji: KanjiCard[], chars: Iterable<string>): KanjiCard[] {
  const byChar = new Map(kanji.map((k) => [k.char, k]));
  return [...chars].map((char) => byChar.get(char)).filter((k): k is KanjiCard => !!k);
}

export const wordsOf = (card: KanjiCard, words: KanjiWord[]): KanjiWord[] => card.examples.map((i) => words[i]);

// ── Texts ─────────────────────────────────────────────────────────────

const quote = (text: string) => `«\u00a0${text}\u00a0»`;

/** "jour, soleil": the two most common meanings, which is what an answer can hold. */
export const meaningLabel = (k: Kanji, max = 2) => k.meanings.slice(0, max).join(", ");

const meaningFact = (k: Kanji) => `${k.char} signifie ${quote(meaningLabel(k, 3))}.`;
const wordFact = (w: KanjiWord) => `${w.term} se lit ${w.reading} (${w.romanization})\u00a0: ${w.french}.`;

/** "Leçon 5 : En ville". */
export const lessonTitle = ({ number, unitTitle }: PageLesson): string => `Leçon ${number}\u00a0: ${unitTitle}`;

/** What the signs are called: one, several. */
export const NOUN: [string, string] = ["kanji", "kanji"];

/** A kanji as the pieces shared with the kana show it. */
export function entryOf(card: KanjiCard, words: KanjiWord[]): SignEntry {
  const [word] = wordsOf(card, words);
  return {
    id: card.char,
    text: card.char,
    label: meaningLabel(card),
    notes: [card.mnemonic, word && wordFact(word)].filter((note) => note !== undefined),
    speech: word?.term ?? null,
  };
}

// ── Lessons ───────────────────────────────────────────────────────────

/** The lessons by level of the path, then those outside it (level null). */
export function lessonGroups(lessons: PageLesson[]): { level: number | null; lessons: PageLesson[] }[] {
  const levelOf = (lesson: PageLesson) => (lesson.path ? lesson.level : null);
  return [...new Set(lessons.map(levelOf))].map((level) => ({
    level,
    lessons: lessons.filter((lesson) => levelOf(lesson) === level),
  }));
}

/**
 * The lesson to take now: the first with a kanji never answered up to the
 * learner's current unit, so as not to be sent ahead of it; then the first at
 * all. Those of the lessons done come back through the review.
 */
export function nextLesson(lessons: PageLesson[], progress: KanjiProgress, currentUnit: number): PageLesson | undefined {
  const open = lessons.filter((lesson) => !allMet(lesson.kanji, progress));
  return open.find((lesson) => lesson.path && lesson.unitNumber <= currentUnit) ?? open[0];
}

// ── Search ────────────────────────────────────────────────────────────

/** French to compare, each word between two spaces: "S'éveiller" → " eveiller ", "le cœur" → " coeur ". */
const spaced = (text: string) =>
  ` ${text} `
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/œ/g, "oe")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/^ (?:l|les?|la|une?|des|du|se|s) (?=.)/, " ");

/**
 * A query understood three ways: the kanji itself, a French meaning, or a
 * reading typed in kana or in rōmaji. Tells how far a kanji is from it, null
 * when it does not answer it: 0 for the very thing typed, 1 for a word of a
 * meaning, 2 for the start of one or of a reading. Never inside a word: "eau"
 * is not in "cadeau".
 */
export function kanjiSearch(query: string): ((k: Kanji) => number | null) | null {
  const q = query.trim();
  if (!q) return null;
  const word = spaced(q);
  const isFrench = word.trim() !== "";
  const kana = [toHiragana(q), ...romajiKanaReadings(q)];
  return (k) => {
    const meanings = isFrench ? k.meanings.map(spaced) : [];
    const readings = kanjiReadings(k);
    if (q.includes(k.char) || meanings.includes(word) || kana.some((r) => readings.includes(r))) return 0;
    if (meanings.some((m) => m.includes(word))) return 1;
    const start = word.trimEnd();
    return meanings.some((m) => m.includes(start)) || kana.some((r) => readings.some((own) => own.startsWith(r))) ? 2 : null;
  };
}

// ── Questions ─────────────────────────────────────────────────────────

type QuizMode = "meaning" | "reading" | "word";
export type DrillMode = QuizMode | "mixed";

const MODES: QuizMode[] = ["meaning", "reading", "word"];

interface QuizContext {
  /** Kanji the distractors come from. Widened to `all` when too small. */
  pool: KanjiCard[];
  all: KanjiCard[];
  words: KanjiWord[];
}

const MIN_POOL = 8;

const optionPool = ({ pool, all }: QuizContext): Kanji[] => (pool.length >= MIN_POOL ? pool : [...pool, ...all]);

/**
 * `word` among other example words, the closest in length first: a two-mora
 * answer among six-mora ones would give itself away. No two read alike.
 */
function readingOptions(word: KanjiWord, ctx: QuizContext, rand: () => number): KanjiWord[] {
  const length = [...word.reading].length;
  const distance = (w: KanjiWord) => Math.abs([...w.reading].length - length);
  const near = shuffleArray(
    ctx.pool.flatMap((k) => wordsOf(k, ctx.words)).filter((w) => w.reading !== word.reading),
    rand
  ).sort((a, b) => distance(a) - distance(b));
  const out = new Map([[word.reading, word]]);
  for (const w of near.length >= 3 ? near : [...near, ...shuffleArray(ctx.words, rand)]) {
    if (out.size >= 4) break;
    if (!out.has(w.reading)) out.set(w.reading, w);
  }
  return shuffleArray([...out.values()], rand);
}

const VOICED: Record<string, string[]> = {
  か: ["が"], き: ["ぎ"], く: ["ぐ"], け: ["げ"], こ: ["ご"],
  さ: ["ざ"], し: ["じ"], す: ["ず"], せ: ["ぜ"], そ: ["ぞ"],
  た: ["だ"], ち: ["ぢ", "じ"], つ: ["づ", "ず"], て: ["で"], と: ["ど"],
  は: ["ば", "ぱ"], ひ: ["び", "ぴ"], ふ: ["ぶ", "ぷ"], へ: ["べ", "ぺ"], ほ: ["ぼ", "ぽ"],
};

/**
 * Whether `k` could stand in the blank of `word` and still be read as printed:
 * one of its readings (stem of a kun'yomi included), or that reading with
 * rendaku or a final っ, sits where the blank is in the word's reading.
 */
function fitsBlank(k: Kanji, word: KanjiWord, char: string): boolean {
  const chars = [...word.term];
  const at = chars.indexOf(char);
  const forms = new Set<string>();
  for (const r of [...k.onyomi, ...k.kunyomi]) {
    const base = toHiragana(r.replace(/-/g, ""));
    for (const form of new Set([base.split(".")[0], base.replace(".", "")])) {
      if (!form) continue;
      forms.add(form);
      for (const v of VOICED[form[0]] ?? []) forms.add(v + form.slice(1));
      if (form.length > 1) forms.add(form.slice(0, -1) + "っ");
    }
  }
  const reading = word.reading;
  const last = at === chars.length - 1;
  return [...forms].some((f) =>
    at === 0 ? reading.startsWith(f) : last ? reading.endsWith(f) : reading.includes(f)
  );
}

function buildQuestion(target: KanjiCard, mode: QuizMode, ctx: QuizContext, rand: () => number): QuizItem {
  const { char } = target;
  const examples = wordsOf(target, ctx.words);
  // A word question on a one-kanji word shows nothing but the blank and the reading.
  const wordExamples = examples.filter((w) => [...w.term].length > 1);
  // The two first examples are the first the course teaches.
  const oneOf = (words: KanjiWord[]) => words[Math.floor(rand() * Math.min(2, words.length))];

  if (mode === "reading" && examples.length > 0) {
    const word = oneOf(examples);
    return {
      id: char,
      sign: char,
      title: "Comment se lit ce mot\u00a0?",
      show: { kind: "squares", text: word.term, segments: word.segments, note: word.french },
      options: readingOptions(word, ctx, rand).map((w): QuizOption => ({
        id: w.reading,
        label: w.reading,
        native: true,
        fact: `${w.term} se lit ${w.reading}.`,
      })),
      right: word.reading,
      speech: word.term,
      fact: wordFact(word),
    };
  }
  if (mode === "word" && wordExamples.length > 0) {
    const word = oneOf(wordExamples);
    // Distractors never share a reading with the target: the reading is printed.
    // Nor may one fit the blank through the word's own reading: 日本 (にほん) is
    // read with a に that 日's entry does not list, and 二本 is also にほん.
    const pool = optionPool(ctx).filter((k) => !fitsBlank(k, word, char));
    return {
      id: char,
      sign: char,
      title: "Quel kanji manque dans ce mot\u00a0?",
      show: {
        kind: "squares",
        text: word.term,
        segments: word.segments,
        missing: char,
        note: `${word.reading}\u00a0: ${word.french}`,
      },
      options: buildKanjiOptions(target, pool, 4, rand, "reading").map((k): QuizOption => ({
        id: k.char,
        label: k.char,
        native: true,
        fact: meaningFact(k),
      })),
      right: char,
      speech: word.term,
      fact: wordFact(word),
    };
  }
  return {
    id: char,
    sign: char,
    title: "Que signifie ce kanji\u00a0?",
    show: { kind: "squares", text: char },
    options: buildKanjiOptions(target, optionPool(ctx), 4, rand, "meaning").map((k): QuizOption => ({
      id: k.char,
      label: meaningLabel(k),
      native: false,
      fact: `${quote(meaningLabel(k))} s’écrit ${k.char}.`,
    })),
    right: char,
    speech: null,
    fact: meaningFact(target),
  };
}

/** Draws `count` targets, the fragile ones more often. */
const drawTargets = (pool: KanjiCard[], progress: KanjiProgress, count: number, rand: () => number): KanjiCard[] =>
  cardsOf(pool, drawSigns(pool.map(({ char }) => char), progress, count, rand));

/** `count` questions of one exercise on the kanji `ids`, the fragile ones more often. */
export function drillQuestions(
  { ids, seen, mode, count }: { ids: string[]; seen: string[]; mode: DrillMode; count: number },
  { kanji, words }: KanjiCourse,
  progress: KanjiProgress,
  rand: () => number
): QuizItem[] {
  // Distractors from everything already met, so a small pool still offers four options.
  const ctx = { pool: cardsOf(kanji, new Set([...seen, ...ids])), all: kanji, words };
  return drawTargets(cardsOf(kanji, ids), progress, count, rand).map((k, i) =>
    buildQuestion(k, mode === "mixed" ? MODES[i % MODES.length] : mode, ctx, rand)
  );
}

/** Kanji to go over again: what each means, then how a word it writes is read. */
export const redoQuestions = (ids: string[], course: KanjiCourse, progress: KanjiProgress, rand: () => number): QuizItem[] =>
  (["meaning", "reading"] as const).flatMap((mode) =>
    drillQuestions({ ids, seen: Object.keys(progress), mode, count: ids.length }, course, progress, rand)
  );

/** One more question on a kanji given by mistake for another, if it has been met. */
export const oneMore = (char: string, course: KanjiCourse, progress: KanjiProgress, rand: () => number): QuizItem | undefined =>
  isMet(progress[char]) ? redoQuestions([char], course, progress, rand)[0] : undefined;

/** One question per kanji to review, going round the three exercises from one review to the next. */
export function reviewQuestions(chars: string[], { kanji, words }: KanjiCourse, progress: KanjiProgress, rand: () => number): QuizItem[] {
  const ctx = { pool: cardsOf(kanji, Object.keys(progress)), all: kanji, words };
  return shuffleArray(cardsOf(kanji, chars), rand).map((k) => buildQuestion(k, MODES[(progress[k.char]?.seen ?? 0) % MODES.length], ctx, rand));
}

const LESSON_QUIZ_MAX = 20;

/**
 * The quiz at the end of a lesson: every new kanji once for its meaning, then
 * a second pass on the word level (read an example, or find the kanji missing
 * from one) and two or three kanji of earlier lessons to keep them alive.
 */
export function buildLessonQuiz(
  lesson: PageLesson,
  { kanji, words, lessons }: KanjiCourse,
  progress: KanjiProgress,
  rand: () => number
): QuizItem[] {
  const fresh = cardsOf(kanji, lesson.kanji);
  const earlier = cardsOf(kanji, lessons.slice(0, lessons.indexOf(lesson)).flatMap((other) => other.kanji));
  const ctx = { pool: [...earlier, ...fresh], all: kanji, words };

  const review = drawTargets(earlier, progress, Math.min(3, earlier.length), rand);
  const room = Math.max(3, LESSON_QUIZ_MAX - fresh.length - review.length);
  const second = shuffleArray(fresh, rand).slice(0, room);

  const first = shuffleArray(fresh, rand).map((k) => buildQuestion(k, "meaning", ctx, rand));
  const later = shuffleArray(
    [
      ...second.map((k, i) => buildQuestion(k, i % 2 === 0 ? "reading" : "word", ctx, rand)),
      ...review.map((k) => buildQuestion(k, "meaning", ctx, rand)),
    ],
    rand
  );
  // The seam between the passes must not ask the same kanji twice in a row.
  if (later.length > 1 && first.length > 0 && later[0].id === first[first.length - 1].id) {
    [later[0], later[1]] = [later[1], later[0]];
  }
  return [...first, ...later];
}
