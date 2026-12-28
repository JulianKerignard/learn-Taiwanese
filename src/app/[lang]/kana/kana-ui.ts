// Pure helpers for the kana page: chart layout, quiz building, word scripts.
// No React and no storage, so they can be reasoned about on their own. The
// spaced-mastery rules themselves live in src/lib/kana.ts.

import type { QuizItem, QuizOption, SignEntry } from "@/components/signs/quiz";
import {
  acceptedAnswers,
  buildOptions,
  kanaIdsThrough,
  kanaIndex,
  kanaToRomaji,
  pickDrillItems,
  readableWords,
  wordKanaIds,
} from "@/lib/kana";
import type { Kana, KanaGroup, KanaLesson, KanaProgress, KanaScript, KanaWord } from "@/types/kana";

/** The corpus, as every part of the page takes it. */
export interface KanaCourse {
  kana: Kana[];
  lessons: KanaLesson[];
  words: KanaWord[];
}

/** The signs with these ids, in their order. */
export const signsOf = (kana: Kana[], ids: Iterable<string>): Kana[] => {
  const byId = new Map(kana.map((k) => [k.id, k]));
  return [...ids].map((id) => byId.get(id)).filter((k): k is Kana => !!k);
};

/** The signs of one kind, in one script. */
export const idsOf = (kana: Kana[], script: KanaScript, group: KanaGroup): string[] =>
  kana.filter((k) => k.script === script && k.group === group).map(({ id }) => id);

/** How each kind of sign is introduced, in the chart and in the lessons. */
export const GROUP_TEXTS: Record<Exclude<KanaGroup, "special">, { title: string; text: string }> = {
  basic: {
    title: "Les 46 signes de base",
    text: "Cinq voyelles, puis les mêmes voyelles après chaque consonne.",
  },
  dakuten: {
    title: "Avec deux traits ou un rond",
    text: "Deux petits traits font vibrer la voix\u00a0: k devient g, s devient z. Un petit rond change h en p.",
  },
  yoon: {
    title: "Les sons contractés",
    text: "Un signe en i suivi d’un petit ゃ, ゅ ou ょ. Les deux se lisent en une seule syllabe.",
  },
  extended: {
    title: "Les sons étrangers",
    text: "Des combinaisons propres aux katakana, inventées pour les mots venus d’ailleurs.",
  },
};

// ── Chart ─────────────────────────────────────────────────────────────

/** One line per consonant, one place per vowel: か き く け こ, then や _ ゆ _ よ. */
function table(signs: Kana[], vowels: string): (Kana | null)[] {
  const lines = new Map<string, (Kana | null)[]>();
  for (const k of signs) {
    // ん has neither: it takes the empty middle of わ's line.
    const row = k.row === "n" ? "wa" : k.row;
    const at = vowels.indexOf(k.romaji.slice(-1));
    const line = lines.get(row) ?? Array.from(vowels, () => null);
    line[at < 0 ? 2 : at] = k;
    lines.set(row, line);
  }
  return [...lines.values()].flat();
}

/** The squares of each part of the chart, line after line; null stays empty. */
export function chartCells(kana: Kana[], script: KanaScript): Record<KanaGroup, (Kana | null)[]> {
  const of = (group: KanaGroup) => kana.filter((k) => k.script === script && k.group === group);
  return {
    basic: table(of("basic"), "aiueo"),
    dakuten: table(of("dakuten"), "aiueo"),
    yoon: table(of("yoon"), "auo"),
    extended: of("extended"),
    special: of("special"),
  };
}

// ── Descriptions ──────────────────────────────────────────────────────

const quote = (text: string) => `«\u00a0${text}\u00a0»`;

export const isSpecial = (k: Kana) => k.group === "special";

/** What a special sign does, where the others have their rōmaji. */
export function romajiLabel(k: Kana): string {
  if (k.romaji === "sokuon") return "consonne doublée";
  if (k.romaji === "chouon") return "voyelle longue";
  return k.romaji;
}

/**
 * An explanation for the signs that have no mnemonic of their own: they are
 * built from signs already learned, and saying which is the useful part.
 */
export function describeSign(k: Kana): string | null {
  if (k.mnemonic) return k.mnemonic;
  const [head, small] = [...k.char];
  if (small) {
    return k.group === "yoon"
      ? `${head} suivi d’un petit ${small}\u00a0: on ne lit pas deux syllabes, on les fond en une seule.`
      : `${head} suivi d’un petit ${small}\u00a0: une combinaison créée pour un son étranger.`;
  }
  const [base, mark] = [...k.char.normalize("NFD")];
  if (!mark) return null;
  const name = mark === "\u3099" ? "deux petits traits en haut à droite, le dakuten" : "un petit rond en haut à droite, le handakuten";
  return `C’est ${base} avec ${name} : ${quote(kanaToRomaji(base))} devient ${quote(k.romaji)}.`;
}

/** What the signs are called: one, several. */
export const NOUN: [string, string] = ["signe", "signes"];

/** A sign as the pieces shared with the kanji show it. */
export const entryOf = (k: Kana): SignEntry => ({
  id: k.id,
  text: k.char,
  label: romajiLabel(k),
  notes: [describeSign(k)].filter((note) => note !== null),
  speech: isSpecial(k) ? null : k.char,
});

// ── Pools ─────────────────────────────────────────────────────────────

export function lessonsOf(lessons: KanaLesson[], script: KanaScript): KanaLesson[] {
  return lessons.filter((lesson) => lesson.script === script);
}

/** The lessons by kind of sign, as the first sign of each has it. */
export function lessonGroups(lessons: KanaLesson[], kana: Kana[]) {
  const groupOf = new Map(kana.map((k) => [k.id, k.group === "special" ? "extended" : k.group] as const));
  const groups = [...new Set(lessons.map((lesson) => groupOf.get(lesson.kana[0]) ?? "basic"))];
  return groups.map((group) => ({ group, lessons: lessons.filter((lesson) => groupOf.get(lesson.kana[0]) === group) }));
}

/** Signs of every lesson of the script up to and including this one. */
export function knownThrough(lessons: KanaLesson[], lesson: KanaLesson): Set<string> {
  return kanaIdsThrough(lessonsOf(lessons, lesson.script), lesson.id);
}

export const seenIds = (progress: KanaProgress): Set<string> =>
  new Set(Object.keys(progress).filter((id) => progress[id].seen > 0));

type WordScript = KanaScript | "mixed";

export function wordScript(word: KanaWord, index: Map<string, Kana>): WordScript {
  const ids = wordKanaIds(word.term, index) ?? [];
  if (ids.every((id) => id.startsWith("h-"))) return "hiragana";
  if (ids.every((id) => id.startsWith("k-"))) return "katakana";
  return "mixed";
}

/** The words readable with `known`, those that use one of `fresh` first. */
export function wordsWith(course: KanaCourse, known: Set<string>, fresh: Set<string>): { fresh: KanaWord[]; rest: KanaWord[] } {
  const index = kanaIndex(course.kana);
  const readable = readableWords(course.words, known, course.kana);
  const usesFresh = (word: KanaWord) => (wordKanaIds(word.term, index) ?? []).some((id) => fresh.has(id));
  return { fresh: readable.filter(usesFresh), rest: readable.filter((word) => !usesFresh(word)) };
}

// ── Questions ─────────────────────────────────────────────────────────

export type DrillMode = "kana-romaji" | "romaji-kana" | "type" | "listen";

function shuffle<T>(items: T[], rand: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Signs already met. */
interface Met {
  /** Where the wrong answers come from. */
  pool: Kana[];
  /** What a word to read may be spelt with. */
  known: Set<string>;
}

/**
 * っ/ッ and ー are read inside a word: っ in きって, ー in コーヒー. The
 * distractors are the classic misreadings: the sign ignored (きって read
 * "kite"), or っ read as a full つ ("kitsute").
 */
function wordQuestion(target: Kana, { words, kana }: KanaCourse, known: Set<string>, rand: () => number): QuizItem | null {
  const withSign = words.filter((w) => w.term.includes(target.char));
  if (withSign.length === 0) return null;
  const readable = readableWords(withSign, new Set([...known, target.id]), kana);
  const candidates = readable.length > 0 ? readable : withSign;
  const word = candidates[Math.floor(rand() * candidates.length)];

  const variants = [
    kanaToRomaji(word.term.replace(target.char, "")),
    kanaToRomaji(word.term.split(target.char).join("")),
  ];
  if (target.romaji === "sokuon") {
    variants.push(kanaToRomaji(word.term.replace(target.char, target.script === "hiragana" ? "つ" : "ツ")));
  } else {
    // ー read as a written う: コーヒー "kouhii".
    variants.push(kanaToRomaji(word.term.replace(target.char, "ウ")));
  }
  const readings = [...new Set([word.romaji, ...variants])].filter(Boolean).slice(0, 4);
  if (readings.length < 2) return null;
  return {
    id: target.id,
    sign: target.char,
    title: "Comment se lit ce mot\u00a0?",
    show: { kind: "squares", text: word.term },
    options: shuffle(readings, rand).map((label) => ({ id: label, label, native: false })),
    right: word.romaji,
    speech: word.term,
    fact: `${word.term} se lit ${quote(word.romaji)} : ${word.french}.`,
  };
}

/** Distractors come from `pool`, widened to the whole script when it is too small to offer 4. */
function optionPool(pool: Kana[], kana: Kana[], script: KanaScript): Kana[] {
  const drillable = pool.filter((k) => !isSpecial(k));
  if (drillable.length >= 6) return drillable;
  const ids = new Set(drillable.map((k) => k.id));
  return [...drillable, ...kana.filter((k) => k.script === script && k.group === "basic" && !ids.has(k.id))];
}

function buildQuestion(
  target: Kana,
  mode: DrillMode,
  course: KanaCourse,
  { pool, known }: Met,
  rand: () => number
): QuizItem | null {
  if (isSpecial(target)) return wordQuestion(target, course, known, rand);
  const { id, char, romaji } = target;
  const item = {
    id,
    sign: char,
    right: id,
    speech: char,
    fact: `${char} se lit ${quote(romaji)}.`,
  };
  if (mode === "type") {
    return {
      ...item,
      title: "Comment se lit ce signe\u00a0?",
      show: { kind: "squares", text: char },
      options: null,
      accepts: acceptedAnswers(target),
    };
  }
  const options = buildOptions(target, optionPool(pool, course.kana, target.script), 4, rand);
  if (mode === "kana-romaji") {
    return {
      ...item,
      title: "Comment se lit ce signe\u00a0?",
      show: { kind: "squares", text: char },
      options: options.map((k): QuizOption => ({
        id: k.id,
        label: k.romaji,
        native: false,
        fact: `${quote(k.romaji)} s’écrit ${k.char}.`,
      })),
    };
  }
  return {
    ...item,
    title: mode === "listen" ? "Quel signe entends-tu\u00a0?" : "Quel signe se lit ainsi\u00a0?",
    show: mode === "listen" ? { kind: "sound", reading: romaji } : { kind: "reading", text: romaji },
    options: options.map((k): QuizOption => ({
      id: k.id,
      label: k.char,
      native: true,
      fact: `${k.char} se lit ${quote(k.romaji)}.`,
    })),
  };
}

/** Draws `count` targets, repeating the pool when it is smaller, never twice in a row. */
export function drawTargets(pool: Kana[], progress: KanaProgress, count: number, rand: () => number): Kana[] {
  if (pool.length === 0) return [];
  const out: Kana[] = [];
  while (out.length < count) {
    const round = pickDrillItems(pool, progress, count - out.length, rand);
    if (round.length > 1 && out.length > 0 && round[0].id === out[out.length - 1].id) {
      [round[0], round[1]] = [round[1], round[0]];
    }
    out.push(...round);
  }
  return out.slice(0, count);
}

/** One question per target, going through `modes` in turn. */
export function questionsFor(
  targets: Kana[],
  modes: DrillMode[],
  course: KanaCourse,
  met: Met,
  rand: () => number
): QuizItem[] {
  return targets
    .map((k, i) => buildQuestion(k, modes[i % modes.length], course, met, rand))
    .filter((item): item is QuizItem => item !== null);
}

/** Signs to go over again: all of them to read, then all of them to recognise among those already met. */
export function redoQuestions(ids: string[], course: KanaCourse, progress: KanaProgress, rand: () => number): QuizItem[] {
  const signs = signsOf(course.kana, ids);
  const known = seenIds(progress);
  const met = { pool: signsOf(course.kana, known), known };
  return (["kana-romaji", "romaji-kana"] as const).flatMap((mode) =>
    questionsFor(shuffle(signs, rand), [mode], course, met, rand)
  );
}

/** `count` questions of one exercise on the signs `ids`, the fragile ones more often. */
export function drillQuestions(
  { ids, seen, mode, count }: { ids: string[]; seen: string[]; mode: DrillMode; count: number },
  course: KanaCourse,
  progress: KanaProgress,
  rand: () => number
): QuizItem[] {
  const signs = signsOf(course.kana, ids);
  const plain = signs.filter((k) => !isSpecial(k));
  // っ and ー make no sense typed or heard on their own.
  const pool = plain.length > 0 && (mode === "type" || mode === "listen") ? plain : signs;
  const met = { pool, known: new Set([...seen, ...ids]) };
  return questionsFor(drawTargets(pool, progress, count, rand), [mode], course, met, rand);
}

/**
 * The quiz at the end of a lesson: every new sign once, then a few signs from
 * earlier lessons to keep them alive, about ten items in all. Modes alternate
 * between reading (kana → rōmaji) and recognising (rōmaji → kana).
 */
export function buildLessonQuiz(
  lesson: KanaLesson,
  course: KanaCourse,
  progress: KanaProgress,
  rand: () => number
): QuizItem[] {
  const known = knownThrough(course.lessons, lesson);
  const pool = signsOf(course.kana, known);
  const fresh = signsOf(course.kana, lesson.kana);
  const earlier = pool.filter((k) => !lesson.kana.includes(k.id) && !isSpecial(k));

  const target = Math.max(10, fresh.length + 2);
  const review = pickDrillItems(earlier, progress, Math.min(3, Math.max(2, target - fresh.length)), rand);
  const extra = drawTargets(fresh.filter((k) => !isSpecial(k)), progress, Math.max(0, target - fresh.length - review.length), rand);
  const targets = [...shuffle(fresh, rand), ...shuffle([...review, ...extra], rand)];
  return questionsFor(targets, ["kana-romaji", "kana-romaji", "romaji-kana"], course, { pool, known }, rand);
}

export { kanaIndex };
