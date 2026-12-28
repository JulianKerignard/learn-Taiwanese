// What a day holds, in the order it is best done. Pure: HomeContent reads the
// store and draws.

import { reviewMinutes } from "@/lib/cards";
// The same threshold weans the rōmaji: the home page stops leading with "learn
// to read" exactly when the cards stop showing it.
import { HIRAGANA_READY } from "@/lib/display";
import { count } from "@/lib/french";
import { isMastered, kanaToRomaji, splitKana } from "@/lib/kana";
import { langHref, type LanguageConfig, type Phrase } from "@/lib/language";
import { composition, reviewTitle } from "@/lib/schedule";
import type { PathProgress } from "@/types/course";
import type { KanaDaily, KanaProgress } from "@/types/kana";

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
  reviewedToday: number;
  path: PathProgress;
  kana: KanaProgress;
  kanaDaily: KanaDaily | null;
  /** Today's session was left halfway. */
  kanaPaused: boolean;
  /** Nothing asked in the reading course for a week. */
  kanaIdle: boolean;
  textsRead: string[];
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
  key: "review" | "kana" | "unit" | "reading";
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

const masteredIn = (ids: string[], progress: KanaProgress) => ids.filter((id) => isMastered(progress[id])).length;

/** The day's session of the reading course, while there is something left to read. */
function kanaStep(language: LanguageConfig, course: HomeKana, learner: Learner, today: string, onPath: boolean): Step | null {
  if (!language.readingCourse) return null;
  const { kana, kanaDaily, kanaIdle, kanaPaused } = learner;
  const hiragana = masteredIn(course.hiragana, kana);
  const katakana = masteredIn(course.katakana, kana);
  const started = Object.keys(kana).length > 0;
  // Someone on the path who never opened the reading course reads already.
  if (onPath && !started) return null;
  if (hiragana >= HIRAGANA_READY && katakana >= HIRAGANA_READY) return null;

  const { ids, line } = course.lessons.find(({ ids }) => ids.some((id) => !isMastered(kana[id]))) ?? course.lessons[0];
  const script = ids[0].startsWith("h") ? "hiragana" : "katakana";
  const known = script === "hiragana" ? hiragana : katakana;
  const total = course[script].length;
  const minutes = `${kanaDaily?.minutes ?? 15} min`;
  const href = langHref(language.segment, `/${language.readingCourse.slug}`);
  // Someone who has gone on with the path without it is reminded, not held up.
  const optional = onPath && kanaIdle && !kanaPaused;
  const caption: Phrase = { term: line, reading: "", romanization: splitKana(line).map(kanaToRomaji).join(", "), french: "" };
  return {
    key: "kana",
    glyph: language.signs.kana.text[0],
    href,
    title: "Séance de kana",
    note: `${hiragana + katakana} signes acquis sur ${course.hiragana.length + course.katakana.length}`,
    aside: optional ? "en plus" : kanaPaused ? "en pause" : minutes,
    done: kanaDaily?.days?.[today]?.done,
    optional,
    headline: started
      ? {
          above: `Séance de kana, ${minutes}`,
          title: kanaPaused ? "Reprends ta séance" : `Continue les ${script}`,
          note: `Tu en as acquis ${known} sur ${total}.`,
          href,
          action: kanaPaused ? "Reprendre la séance" : "Commencer la séance",
          word: line,
          caption,
        }
      : {
          above: "Pour commencer",
          title: "Apprends d’abord à lire",
          note: language.readingCourse.why,
          href,
          action: `Commencer par ${line[0]}`,
          word: line,
          caption,
        },
  };
}

function reviewStep(language: LanguageConfig, { due, fresh, dueWord, reviewedToday }: Learner): Step | null {
  const base = { key: "review", glyph: language.navGlyphs.review, title: "Révision" } as const;
  if (due === 0) {
    if (reviewedToday === 0) return null;
    return { ...base, href: langHref(language.segment, "/revision"), note: `${count(reviewedToday, "carte revue", "cartes revues")}`, done: true };
  }
  const href = langHref(language.segment, "/revision/all");
  const minutes = reviewMinutes(due, fresh);
  return {
    ...base,
    href,
    note: fresh > 0 && fresh < due ? `${count(due, "carte")}, dont ${count(fresh, "nouvelle")}` : count(due, fresh ? "carte nouvelle" : "carte", fresh ? "cartes nouvelles" : "cartes"),
    aside: `${minutes} min`,
    headline: {
      title: reviewTitle(minutes),
      note: composition(due - fresh, fresh),
      href,
      action: `Réviser ${count(due, "carte")}`,
      word: dueWord ?? language.signs.revision.text,
      caption: dueWord ? "Tu t’en souviens\u00a0?" : "",
    },
  };
}

function unitStep(language: LanguageConfig, { firstUnit, units }: HomeCourse, { path }: Learner, today: string, readFirst: boolean): Step | null {
  const base = { key: "unit", glyph: language.navGlyphs.learn } as const;
  const passed = Object.keys(path.completedOn ?? {}).findLast((id) => path.completedOn?.[id] === today && units[id]);
  if (passed) {
    const unit = units[passed];
    return { ...base, href: langHref(language.segment, `/path/${passed}`), title: `Unité ${unit.position}`, note: unit.title, done: true };
  }
  const id = units[path.currentUnit] ? path.currentUnit : firstUnit;
  if (path.completedUnits.includes(id)) return null;
  const unit = units[id];
  const href = langHref(language.segment, `/path/${id}`);
  const onPath = path.completedUnits.length > 0;
  return {
    ...base,
    href,
    title: `Unité ${unit.position}`,
    note: unit.title,
    // The path supposes that the script can be read.
    aside: readFirst ? "ensuite" : undefined,
    optional: readFirst,
    headline: {
      above: onPath ? `Parcours, ${unit.level}` : "Pour commencer",
      title: unit.title,
      href,
      action: onPath ? `Continuer l’unité ${unit.position}` : "Commencer la première unité",
      word: unit.word?.term ?? language.nameNative,
      caption: unit.word ?? "",
    },
  };
}

export function planToday(language: LanguageConfig, course: HomeCourse, learner: Learner, today: string): Step[] {
  const onPath = learner.path.completedUnits.length > 0;
  const kana = course.kana && kanaStep(language, course.kana, learner, today, onPath);
  const readFirst = kana !== null && !onPath;
  const text = course.texts.find(({ id }) => !learner.textsRead.includes(id));
  const steps: (Step | null | undefined)[] = [
    reviewStep(language, learner),
    kana,
    unitStep(language, course, learner, today, readFirst),
    text && {
      key: "reading" as const,
      glyph: language.signs.reading.text[0],
      href: langHref(language.segment, `/reading#${text.id}`),
      title: "Lecture",
      note: text.title,
      aside: "en plus",
      optional: true,
    },
  ];
  return steps.filter((step) => !!step).sort((a, b) => Number(a.optional ?? false) - Number(b.optional ?? false));
}
