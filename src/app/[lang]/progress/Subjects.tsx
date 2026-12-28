import type { ReactNode } from "react";
import IntentLink from "@/components/IntentLink";
import { courseMeta } from "@/data/meta";
import { count } from "@/lib/french";
import { isMastered } from "@/lib/kana";
import { LANGUAGES, langHref, levelShortName, type LanguageSegment } from "@/lib/language";
import { isAcquired } from "../[phonologie]/tones";
import type { Learner } from "./learner";

/** What there is to learn beside the path, resolved by the server page. */
export interface Course {
  /** The basic signs of both scripts. Empty in an edition without a reading course. */
  kana: string[];
  /** How many the kanji course teaches. 0 without one. */
  kanji: number;
  /** How many the tone drill asks. 0 in an edition without tones. */
  tonePairs: number;
  themes: string[];
  texts: string[];
  tests: { id: string; level: number }[];
}

export interface Subject {
  title: string;
  path: string;
  figure: ReactNode;
}

/** "31 signes acquis sur 92"; before the first one, "5 en cours"; before the first try, nothing. */
function acquired(all: { done: boolean }[], max: number, one: string, many: string): string | null {
  const done = all.filter((sign) => sign.done).length;
  if (done > 0) return `${count(done, one, many)} sur ${max}`;
  return all.length > 0 ? `${all.length} en cours` : null;
}

/** The subjects begun, in the order of the menus: a line of zeros has nothing to say. */
export function subjectsOf(lang: LanguageSegment, course: Course, learner: Learner): Subject[] {
  const language = LANGUAGES[lang];
  const { readingCourse, kanjiCourse, phonology } = language;
  const { path, stats, progress } = learner;
  const units = path.completedUnits.length;
  const themes = course.themes.filter((id) => progress.lessonsCompleted.includes(id)).length;
  const texts = course.texts.filter((id) => learner.texts.includes(id)).length;
  const kana = course.kana.flatMap((id) => (learner.kana[id] ? [{ done: isMastered(learner.kana[id]) }] : []));
  const kanji = Object.values(learner.kanji).map((sign) => ({ done: isMastered(sign) }));
  const tones = Object.values(learner.tones).map((pair) => ({ done: isAcquired(pair) }));
  const cards = [
    stats.mature > 0 && count(stats.mature, "acquise"),
    stats.learned > stats.mature && `${stats.learned - stats.mature} en cours`,
    stats.learned === 0 && stats.total > 0 && `${stats.total} à voir`,
  ].filter(Boolean);
  const grades = course.tests.flatMap(({ id, level }) => {
    const taken = learner.tests.filter(({ testId }) => testId === id).map(({ percentage }) => percentage);
    return taken.length > 0 ? [{ id, name: levelShortName(language, level), best: Math.max(...taken) }] : [];
  });

  const subjects: (Subject | false | null)[] = [
    {
      title: "Parcours",
      path: "/path",
      figure: units > 0 && `${count(units, "unité réussie", "unités réussies")} sur ${courseMeta(language.code).allUnitMetas.length}`,
    },
    { title: "Cartes", path: "/revision", figure: cards.join(", ") },
    readingCourse && {
      title: readingCourse.label,
      path: `/${readingCourse.slug}`,
      figure: acquired(kana, course.kana.length, "signe acquis", "signes acquis"),
    },
    kanjiCourse && {
      title: kanjiCourse.label,
      path: `/${kanjiCourse.slug}`,
      figure: acquired(kanji, course.kanji, "acquis", "acquis"),
    },
    {
      title: phonology.label,
      path: `/${phonology.slug}`,
      figure: acquired(tones, course.tonePairs, "paire acquise", "paires acquises"),
    },
    { title: "Thèmes", path: "/lessons", figure: themes > 0 && `${count(themes, "terminé")} sur ${course.themes.length}` },
    { title: "Lecture", path: "/reading", figure: texts > 0 && `${count(texts, "texte lu", "textes lus")} sur ${course.texts.length}` },
    {
      title: "Tests",
      path: "/tests",
      figure: grades.length > 0 && (
        <span className="flex flex-wrap justify-end gap-x-5">
          {grades.map(({ id, name, best }) => (
            <span key={id}>
              {name}{" "}
              <span lang={language.contentLang} className="chinese text-xl leading-none text-pen">
                {best}&nbsp;%
              </span>
            </span>
          ))}
        </span>
      ),
    },
  ];
  return subjects.filter((subject): subject is Subject => !!subject && !!subject.figure);
}

/** One line per subject: where it stands, and the way to it. */
export default function Subjects({
  lang,
  subjects,
  points,
  className,
}: {
  lang: LanguageSegment;
  subjects: Subject[];
  points: number;
  className?: string;
}) {
  if (subjects.length === 0) return null;
  const line = "flex items-baseline justify-between gap-6 py-3";
  return (
    <section className={className}>
      <h2 className="mb-4 text-xl md:text-2xl">Matière par matière</h2>
      <ul className="ruled">
        {subjects.map(({ title, path, figure }) => (
          <li key={path} className={line}>
            <IntentLink href={langHref(lang, path)} className="link tap-target">
              {title}
            </IntentLink>
            <span className="text-right tabular-nums">{figure}</span>
          </li>
        ))}
        {points > 0 && (
          <li className={line}>
            <span className="font-semibold">Points</span>
            <span className="tabular-nums">{points.toLocaleString("fr-FR")}</span>
          </li>
        )}
      </ul>
    </section>
  );
}
