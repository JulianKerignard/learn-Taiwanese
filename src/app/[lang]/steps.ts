// The steps a day can hold: what each one says, and where it leads. today.ts
// chooses among them.

import { reviewMinutes } from "@/lib/cards";
// The same threshold weans the rōmaji: the home page stops leading with "learn
// to read" exactly when the cards stop showing it.
import { HIRAGANA_READY } from "@/lib/display";
import { count } from "@/lib/french";
import { SECONDS_PER_REVIEW, isMastered, kanaToRomaji, splitKana } from "@/lib/kana";
import { langHref, type LanguageConfig, type Phrase } from "@/lib/language";
import { composition, reviewTitle } from "@/lib/schedule";
import type { KanaProgress } from "@/types/kana";
import type { DueKanji, HomeCourse, HomeKana, HomeUnit, Learner, Pace, Step } from "./today";

const masteredIn = (ids: string[], progress: KanaProgress) => ids.filter((id) => isMastered(progress[id])).length;

/** The day's session of the reading course, while there is something left to read. */
export function kanaStep(language: LanguageConfig, course: HomeKana, learner: Learner, today: string, onPath: boolean): Step | null {
  if (!language.readingCourse) return null;
  const { kana, kanaDaily, kanaIdle, kanaPaused } = learner;
  const hiragana = masteredIn(course.hiragana, kana);
  const katakana = masteredIn(course.katakana, kana);
  const started = Object.keys(kana).length > 0;
  // Someone on the path who never opened the reading course reads already.
  if (onPath && !started) return null;
  if (hiragana >= HIRAGANA_READY && katakana >= HIRAGANA_READY) return null;

  // What the session teaches next: a sign takes days to be mastered, and the last lesson would lead every one of them.
  const { ids, line } =
    course.lessons.find(({ ids }) => ids.some((id) => !kana[id]?.seen)) ??
    course.lessons.find(({ ids }) => ids.some((id) => !isMastered(kana[id]))) ??
    course.lessons[0];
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

export function reviewStep(language: LanguageConfig, { due, fresh, dueWord, reviewedToday }: Learner, { back, late, enough }: Pace): Step | null {
  const base = { key: "review", glyph: language.navGlyphs.review, title: "Révision" } as const;
  if (due === 0) {
    if (reviewedToday === 0) return null;
    return { ...base, href: langHref(language.segment, "/revision"), note: `${count(reviewedToday, "carte revue", "cartes revues")}`, done: true };
  }
  const href = langHref(language.segment, "/revision/all");
  const minutes = reviewMinutes(due, fresh);
  const headline = {
    title: reviewTitle(minutes),
    note: composition(due - fresh, fresh),
    href,
    action: `Réviser ${count(due, "carte")}`,
    word: dueWord ?? language.signs.revision.text,
    caption: dueWord ? "Tu t’en souviens\u00a0?" : "",
  };
  if (late) {
    headline.title = back ? "Reprends en douceur" : "Consolide avant d’avancer";
    headline.note = back
      ? `Tes mots t’ont attendu. Un quart d’heure suffit aujourd’hui, le reste reviendra demain.`
      : `Des mots attendent depuis plusieurs jours. Un quart d’heure suffit aujourd’hui, la prochaine unité peut attendre.`;
    headline.action = "Réviser mes cartes";
  } else if (back) {
    headline.title = "Reprends en douceur";
    headline.note = `${minutes > 1 ? `${minutes} minutes` : "Une minute"} pour retrouver les mots que tu connaissais.`;
  }
  return {
    ...base,
    href,
    note: fresh > 0 && fresh < due ? `${count(due, "carte")}, dont ${count(fresh, "nouvelle")}` : count(due, fresh ? "carte nouvelle" : "carte", fresh ? "cartes nouvelles" : "cartes"),
    aside: enough ? "en plus" : late ? "15 min" : `${minutes} min`,
    optional: enough,
    headline,
  };
}

/** One tap away from the button that adds them: cards are never made behind the learner's back. */
export function wordsStep(language: LanguageConfig, unit: HomeUnit, id: string, added: number): Step {
  const missing = unit.words - added;
  const href = langHref(language.segment, `/path/${id}#vocabulaire`);
  return {
    key: "words",
    glyph: language.navGlyphs.dictionary,
    href,
    title: `Mots de l’unité ${unit.position}`,
    note: `${count(missing, "mot")} à ajouter à tes cartes`,
    headline: {
      above: `Unité ${unit.position}, réussie`,
      title: "Garde les mots que tu viens d’apprendre",
      note: "Ajoutés à tes cartes, ils reviendront juste avant que tu les oublies.",
      href,
      action: `Voir ${missing > 1 ? `les ${missing} mots` : "le mot"}`,
      word: unit.word?.term ?? language.signs.revision.text,
      caption: unit.word ?? "",
    },
  };
}

/** What the kanji page asks in one go. */
const KANJI_SITTING = 30;

export function kanjiStep(language: LanguageConfig, { due, chars, answeredToday }: DueKanji, done: boolean, optional: boolean): Step {
  const href = langHref(language.segment, "/kanji");
  const minutes = `${Math.max(1, Math.round((Math.min(due, KANJI_SITTING) * SECONDS_PER_REVIEW) / 60))} min`;
  const sign = language.signs.kanji.text;
  const base = { key: "kanji", glyph: sign[0], href, title: "Kanji" } as const;
  if (done) return { ...base, note: `${count(answeredToday, "kanji revu", "kanji revus")}`, done };
  return {
    ...base,
    note: `${due} à revoir`,
    aside: optional ? "en plus" : minutes,
    optional,
    headline: {
      above: `Kanji, ${minutes}`,
      title: `${due} kanji à revoir`,
      note: "Leur sens et leur lecture, avant qu’ils ne s’effacent.",
      href,
      action: "Revoir ces kanji",
      word: chars || sign,
      caption: chars ? "Tu t’en souviens\u00a0?" : "",
    },
  };
}

export function mistakesStep(language: LanguageConfig, mistakes: number, optional: boolean): Step {
  const href = langHref(language.segment, "/progress#refaire");
  return {
    key: "mistakes",
    glyph: language.navGlyphs.progress,
    href,
    title: "Questions à reprendre",
    note: `${count(mistakes, "question")} de tes unités passées`,
    aside: optional ? "en plus" : "2 min",
    optional,
    headline: {
      above: "Exercices",
      title: "Reprends des questions passées",
      note: "Celles que tu as manquées d’abord, puis d’anciennes unités, pour ne pas les oublier.",
      href,
      action: `Répondre à ${count(mistakes, "question")}`,
      word: language.signs.progress.text,
      caption: "",
    },
  };
}

export function unitStep(language: LanguageConfig, { firstUnit, units }: HomeCourse, { path }: Learner, today: string, later: boolean): Step | null {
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
    aside: later ? "ensuite" : undefined,
    optional: later,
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

export function readingStep(language: LanguageConfig, { texts }: HomeCourse, { textsRead }: Learner): Step | null {
  const text = texts.find(({ id }) => !textsRead.includes(id));
  return text
    ? {
        key: "reading",
        glyph: language.signs.reading.text[0],
        href: langHref(language.segment, `/reading#${text.id}`),
        title: "Lecture",
        note: text.title,
        aside: "en plus",
        optional: true,
      }
    : null;
}
