"use client";

import Link from "next/link";
import ContentsRow from "@/components/ContentsRow";
import IntentLink from "@/components/IntentLink";
import PageHead from "@/components/PageHead";
import { Stamp } from "@/components/RedPen";
import Tally from "@/components/Tally";
// Metadata only: @/data/server here would drag every unit module into this
// route's bundle.
import {
  courseMeta,
  getChapterUnitMetas,
  getLevelBySlug,
  getLevelForUnit,
  getLevelUnitMetas,
  getUnitMetaById,
  unitPosition,
} from "@/data/meta";
import { cn } from "@/lib/cn";
import { LANGUAGES, langHref, levelName, levelShortName, nextLevelNumber, type LanguageSegment } from "@/lib/language";
import { EMPTY_PATH_PROGRESS, getLevelCompletedCount, getPathProgress, isUnitUnlocked } from "@/lib/progress";
import { useStoredState } from "@/lib/use-client-state";
import type { Chapter, CourseUnitMeta, PathProgress, ProficiencyLevel } from "@/types/course";

/**
 * The course as a table of contents, one level at a time: the one asked for, or
 * the learner's own.
 *
 * Everything the corpus knows is in the prerendered HTML. What describes the
 * reader (scores, locks, counters) waits for `ready`: an empty progress drawn as
 * a fact would tell every visitor that 39 units out of 40 are closed to them.
 */
export default function PathContent({ lang, slug }: { lang: LanguageSegment; slug?: string }) {
  const [progress, , ready] = useStoredState<PathProgress>(getPathProgress, EMPTY_PATH_PROGRESS);
  const language = LANGUAGES[lang];
  const { code } = language;
  const { levels, chapters, allUnitMetas } = courseMeta(code);

  const currentUnit = getUnitMetaById(code, progress.currentUnit);
  const level =
    (slug ? getLevelBySlug(code, slug) : currentUnit && getLevelForUnit(code, currentUnit)) ?? levels[0];
  const units = getLevelUnitMetas(code, level);
  const completed = getLevelCompletedCount(units.map((unit) => unit.id), progress);
  const closed = ready && units.length > 0 && units.every((unit) => !isUnitUnlocked(unit.id, unit, progress));
  const next = levels.find((l) => l.level === nextLevelNumber(language, level.level));

  return (
    <>
      <PageHead lang={lang} title={slug ? `Parcours ${levelName(language, level.level)}` : "Ton parcours"} sign="path">
        {allUnitMetas.length} unités à suivre dans l’ordre. Réussis les exercices de l’une pour ouvrir la suivante.
      </PageHead>

      <div className="page">
        <nav aria-label="Niveaux" className="grid grid-cols-4 gap-2 md:gap-6">
          {levels.map((item) => (
            <LevelTab key={item.slug} lang={lang} level={item} active={item === level} progress={progress} ready={ready} />
          ))}
        </nav>

        <div className="mt-8 max-w-[62ch]">
          <h2 className="sr-only">{levelName(language, level.level)}</h2>
          <p>{level.description}</p>
          {level.comingSoon && <p className="mt-3 font-bold">Ce niveau est en préparation.</p>}
          {closed && !level.comingSoon && currentUnit && (
            <p className="mt-3">
              Ce niveau s’ouvrira à la fin du précédent.{" "}
              <Link href={langHref(lang, `/path/${currentUnit.id}`)} className="link">
                Reprendre l’unité {unitPosition(code, currentUnit.id)}
              </Link>
            </p>
          )}
        </div>

        {level.chapterNumbers.map((number) => {
          const chapter = chapters.find((c) => c.number === number);
          return chapter && <ChapterContents key={number} lang={lang} chapter={chapter} progress={progress} ready={ready} />;
        })}

        {ready && units.length > 0 && completed === units.length && (
          <div className="mt-12 flex items-center gap-5">
            <Stamp char={language.marks.stamp} lang={language.contentLang} size="4.5rem" />
            <div>
              <p className="text-xl font-bold">{levelName(language, level.level)} terminé</p>
              {next && !next.comingSoon && (
                <Link href={langHref(lang, `/path/niveau/${next.slug}`)} className="btn-primary mt-3">
                  Passer au {levelName(language, next.level)}
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}

function LevelTab({
  lang,
  level,
  active,
  progress,
  ready,
}: {
  lang: LanguageSegment;
  level: ProficiencyLevel;
  active: boolean;
  progress: PathProgress;
  ready: boolean;
}) {
  const language = LANGUAGES[lang];
  const ids = getLevelUnitMetas(language.code, level).map((unit) => unit.id);
  const done = ready ? getLevelCompletedCount(ids, progress) : 0;
  return (
    <IntentLink
      href={langHref(lang, `/path/niveau/${level.slug}`)}
      scroll={false}
      aria-current={active ? "page" : undefined}
      className={cn("group block border-t-4 pt-2.5", active ? "border-spot" : "border-rule hover:border-spot")}
    >
      <span className={cn("block text-xl leading-none font-extrabold [font-stretch:88%] md:text-3xl", !active && "text-soft group-hover:text-ink")}>
        {levelShortName(language, level.level)}
      </span>
      <Tally value={done} max={ids.length} label="" className="mt-3 max-md:hidden" />
      <span className="mt-2 block text-sm text-soft tabular-nums">
        {done > 0 ? `${done} / ${ids.length}` : ids.length > 0 ? `${ids.length} unités` : "bientôt"}
      </span>
    </IntentLink>
  );
}

function ChapterContents({
  lang,
  chapter,
  progress,
  ready,
}: {
  lang: LanguageSegment;
  chapter: Chapter;
  progress: PathProgress;
  ready: boolean;
}) {
  const language = LANGUAGES[lang];
  return (
    <section className="mt-12 grid gap-x-12 gap-y-4 md:grid-cols-[17rem_1fr]">
      <div className="md:sticky md:top-20 md:self-start">
        <p className="text-sm text-soft">Chapitre {chapter.number}</p>
        <h2 className="text-xl md:text-2xl">{chapter.title}</h2>
        <p className="chinese mt-1 text-lg text-soft" lang={language.contentLang}>
          {chapter.titleNative}
        </p>
      </div>
      <ol className="ruled">
        {/* This chapter explains the kana; the reading course is where they are
            drilled until they read without thinking. */}
        {chapter.number === 1 && language.readingCourse && (
          <li>
            <ContentsRow
              href={langHref(lang, `/${language.readingCourse.slug}`)}
              glyph={language.signs.kana.text[0]}
              contentLang={language.contentLang}
              title="Avant tout, apprends à lire"
              note="Les kana, signe par signe : le parcours suppose que tu les connais."
            />
          </li>
        )}
        {getChapterUnitMetas(language.code, chapter.number).map((unit) => (
          <UnitRow key={unit.id} lang={lang} unit={unit} progress={progress} ready={ready} />
        ))}
      </ol>
    </section>
  );
}

function UnitRow({
  lang,
  unit,
  progress,
  ready,
}: {
  lang: LanguageSegment;
  unit: CourseUnitMeta;
  progress: PathProgress;
  ready: boolean;
}) {
  const { code, contentLang } = LANGUAGES[lang];
  const done = ready && progress.completedUnits.includes(unit.id);
  const locked = ready && !isUnitUnlocked(unit.id, unit, progress);
  const current = ready && !done && progress.currentUnit === unit.id;
  const score = done ? progress.unitScores[unit.id] : undefined;
  return (
    <li className={cn(current && "bg-wash max-md:-mx-(--gutter) max-md:px-(--gutter)")}>
      <ContentsRow
        number={unitPosition(code, unit.id)}
        href={langHref(lang, `/path/${unit.id}`)}
        glyph={unit.icon}
        contentLang={contentLang}
        title={unit.title}
        native={unit.titleNative}
        tone={done ? "done" : locked ? "locked" : "open"}
        action={current ? (progress.completedUnits.length > 0 ? "Continuer" : "Commencer") : undefined}
        aside={score !== undefined && `${Math.round(score * 100)} %`}
      />
    </li>
  );
}
