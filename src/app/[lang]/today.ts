// What a day holds, in the order it is best done. Pure: home-store.ts reads the
// store, steps.ts words each step, HomeContent draws.

import type { LanguageConfig, Phrase } from "@/lib/language";
import { shiftedDayKey } from "@/lib/utils";
import type { PathProgress } from "@/types/course";
import type { KanaDaily, KanaProgress } from "@/types/kana";
import { kanaStep, kanjiStep, mistakesStep, readingStep, reviewStep, unitStep, wordsStep } from "./steps";

/** What the home page needs of the corpora, reduced on the server. */
export interface HomeCourse {
  firstUnit: string;
  units: Record<string, HomeUnit>;
  texts: { id: string; title: string }[];
  /** Null for an edition without a reading course. */
  kana: HomeKana | null;
}

export interface HomeUnit {
  /** Its number, as the learner counts. */
  position: number;
  title: string;
  /** "JLPT N5". */
  level: string;
  /** How many words it teaches. */
  words: number;
  word?: Phrase;
}

export interface HomeKana {
  /** Ids of the two basic tables. */
  hiragana: string[];
  katakana: string[];
  /** Every lesson, in learning order: its signs, and the line of squares they start. */
  lessons: { ids: string[]; line: string }[];
}

/** What the store says of the learner. */
export interface Learner {
  /** Cards today's sitting serves, new ones included. */
  due: number;
  fresh: number;
  /** The first of them that fits in the squares. */
  dueWord?: string;
  /** Those already owed the day before yesterday: someone who comes every day has none. */
  late: number;
  reviewedToday: number;
  /** Days since the last one studied. 0 for someone who never has. */
  away: number;
  path: PathProgress;
  /** How many words of each unit are in the cards. */
  unitCards: Record<string, number>;
  kana: KanaProgress;
  kanaDaily: KanaDaily | null;
  /** Today's session was left halfway. */
  kanaPaused: boolean;
  /** Nothing asked in the reading course for a week. */
  kanaIdle: boolean;
  kanji: DueKanji;
  /** Questions of the exercises to ask again: what was missed, then passed units. */
  mistakes: number;
  textsRead: string[];
}

export interface DueKanji {
  due: number;
  /** A few of them, to write in the squares. */
  chars: string;
  answeredToday: number;
}

/** The top of the page: the next thing to do, and a word of it to write. */
export interface Headline {
  above?: string;
  title: string;
  note?: string;
  href: string;
  action: string;
  word: string;
  /** Under the word: how it is said and what it means, or a question about it. */
  caption: Phrase | string;
}

/** One thing to do today. */
export interface Step {
  key: "review" | "kana" | "words" | "kanji" | "mistakes" | "unit" | "reading";
  glyph: string;
  href: string;
  title: string;
  note: string;
  aside?: string;
  done?: boolean;
  /** The day is complete without it. */
  optional?: boolean;
  headline?: Headline;
}

/** Characters a line of the sheet holds. The kana take one square more: their table has five columns. */
export const LINE = 4;
export const KANA_LINE = 5;

/** A day stays short, whatever there is to do. */
const MOST = 4;

/** Fewer kanji or questions than this wait for company: two of them are not worth the trip. */
const WORTH_A_SITTING = 5;

/**
 * A quarter of an hour of cards. With that many late, new words cost more old
 * ones than they bring; with that many answered, the pile has had its share of
 * the day. At ten new words a day, it takes four or five days without a review.
 */
const CATCH_UP = 60;

/** Away this many days, the first sitting is the whole programme. */
const LONG_AWAY = 7;

/** Days a passed unit's words are asked for. The review page goes on offering them. */
const WORDS_DAYS = 3;

/** How hard the day pushes. Anything but the usual, and what is known comes before what is new. */
export interface Pace {
  /** Returning after an absence. */
  back: boolean;
  /** More late cards than a sitting clears, or a late pile already worked on today. */
  late: boolean;
  /** Today's share of that pile is done. */
  enough: boolean;
}

function paceOf({ away, due, fresh, late, reviewedToday }: Learner): Pace {
  const enough = late > 0 && reviewedToday >= CATCH_UP;
  return { back: away >= LONG_AWAY && due > fresh, late: late >= CATCH_UP || enough, enough };
}

/** The unit just passed most of whose words would never come back: adding those missed in its exercises is not enough. */
function unitToKeep({ units }: HomeCourse, { path, unitCards }: Learner, today: string): string | undefined {
  if (!today) return undefined;
  const since = shiftedDayKey(1 - WORDS_DAYS, new Date(`${today}T12:00:00`));
  return path.completedUnits.findLast(
    (id) => (path.completedOn?.[id] ?? "") >= since && (unitCards[id] ?? 0) < (units[id]?.words ?? 0) / 2
  );
}

/** What is being forgotten, then what was missed, then what is new. */
const ORDER: Step["key"][] = ["review", "kana", "words", "kanji", "mistakes", "unit", "reading"];

/** The steps of the day, done or not, the optional ones last. `today` is a localDayKey(). */
export function planToday(language: LanguageConfig, course: HomeCourse, learner: Learner, today: string): Step[] {
  const { path, kanji, mistakes } = learner;
  const onPath = path.completedUnits.length > 0;
  const kana = course.kana && kanaStep(language, course.kana, learner, today, onPath);
  const pace = paceOf(learner);
  // Advised, never imposed: the unit stays in the list.
  const easy = pace.back || pace.late;
  const keep = unitToKeep(course, learner, today);

  const main = [
    reviewStep(language, learner, pace),
    kana,
    keep && wordsStep(language, course.units[keep], keep, learner.unitCards[keep] ?? 0),
    unitStep(language, course, learner, today, easy || (kana !== null && !onPath)),
  ].filter((step) => !!step);
  // The rest takes the room that is left.
  const extra = [
    language.kanjiCourse && Math.max(kanji.due, kanji.answeredToday) >= WORTH_A_SITTING
      ? kanjiStep(language, kanji, kanji.due < WORTH_A_SITTING, easy)
      : null,
    mistakes >= WORTH_A_SITTING ? mistakesStep(language, mistakes, easy) : null,
    readingStep(language, course, learner),
  ].filter((step) => !!step);

  const last = (step: Step) => (step.optional && !step.done ? ORDER.length : 0) + ORDER.indexOf(step.key);
  return [...main, ...extra].slice(0, Math.max(MOST, main.length)).sort((a, b) => last(a) - last(b));
}
