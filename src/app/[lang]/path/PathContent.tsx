"use client";

import Link from "next/link";
import ContentsRow from "@/components/ContentsRow";
import IntentLink from "@/components/IntentLink";
import Mixed from "@/components/Mixed";
import PageHead from "@/components/PageHead";
import { Stamp } from "@/components/RedPen";
import { Glyph } from "@/components/Squares";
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
import { readKanaProgress, readsBasicHiragana } from "@/lib/display";
import { count } from "@/lib/french";
import { LANGUAGES, langHref, levelName, levelShortName, nextLevelNumber, type LanguageSegment } from "@/lib/language";
import { EMPTY_PATH_PROGRESS, getLevelCompletedCount, getPathProgress, isUnitUnlocked } from "@/lib/progress";
import { useStoredState } from "@/lib/use-client-state";
import type { Chapter, CourseUnitMeta, PathProgress, ProficiencyLevel } from "@/types/course";

/** The row the bookmark is at. */
const CURRENT = "-mx-(--gutter) bg-wash px-(--gutter) md:-mx-3 md:px-3";

/**
 * Where the learner is, then the course as a table of contents, one level at a
 * time: the one asked for, or the learner's own.
 *
 * Everything the corpus knows is in the prerendered HTML. What describes the
 * reader (scores, locks, counters) waits for `ready`: an empty progress drawn as
 * a fact would tell every visitor that 39 units out of 40 are closed to them.
 */
export default function PathContent({ lang, slug }: { lang: LanguageSegment; slug?: string }) {
  const language = LANGUAGES[lang];
  const [{ progress, readsScript }, , ready] = useStoredState(
    () => ({ progress: getPathProgress(), readsScript: readsBasicHiragana(readKanaProgress(language)) }),
    { progress: EMPTY_PATH_PROGRESS, readsScript: false }
  );
  const { code } = language;
  const { levels, chapters, allUnitMetas } = courseMeta(code);

  const currentUnit = getUnitMetaById(code, progress.currentUnit);
  const level =
    (slug ? getLevelBySlug(code, slug) : currentUnit && getLevelForUnit(code, currentUnit)) ?? levels[0];
  const units = getLevelUnitMetas(code, level);
  const completed = getLevelCompletedCount(units.map((unit) => unit.id), progress);
  const closed = ready && units.length > 0 && units.every((unit) => !isUnitUnlocked(unit.id, unit, progress));
  const next = levels.find((l) => l.level === nextLevelNumber(language, level.level));
  // The script comes before the first unit.
  const readFirst = language.readingCourse !== null && progress.completedUnits.length === 0 && !readsScript;
  // The one row that says what a locked unit is waiting for.
  const firstLocked = ready ? units.find((unit) => !isUnitUnlocked(unit.id, unit, progress)) : undefined;

  return (
    <>
      <PageHead lang={lang} title={slug ? `Parcours ${levelShortName(language, level.level)}` : "Ton parcours"} sign="path">
        {allUnitMetas.length}{" "}unités, dans l’ordre&nbsp;: réussir l’une ouvre la suivante.
      </PageHead>

      <div className="page">
        <Bookmark
          lang={lang}
          unit={currentUnit}
          total={allUnitMetas.length}
          progress={progress}
          readFirst={readFirst}
          className={ready ? undefined : "until-ready"}
        />

        <h2 className="sr-only">Niveaux</h2>
        <nav aria-label="Niveaux" className="mt-12 grid grid-cols-4 gap-2 md:gap-6">
          {levels.map((item) => (
            <LevelTab key={item.slug} lang={lang} level={item} active={item === level} progress={progress} ready={ready} />
          ))}
        </nav>

        <div className="mt-6 max-w-[62ch] space-y-3">
          <p>{level.description}</p>
          {level.comingSoon && <p className="font-bold">Ce niveau est en préparation.</p>}
          {closed && !level.comingSoon && <p className="font-bold">Il s’ouvrira à la fin du niveau précédent.</p>}
          <p className="text-sm text-soft">{language.levels.about}</p>
        </div>

        {level.chapterNumbers.map((number) => {
          const chapter = chapters.find((c) => c.number === number);
          return (
            chapter && (
              <ChapterContents
                key={number}
                lang={lang}
                chapter={chapter}
                progress={progress}
                ready={ready}
                firstLocked={firstLocked}
                readsScript={readsScript}
                readFirst={ready && readFirst}
              />
            )
          );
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

/** The page the exercise book opens at: what comes next, whatever the level on show. */
function Bookmark({
  lang,
  unit,
  total,
  progress,
  readFirst,
  className,
}: {
  lang: LanguageSegment;
  unit?: CourseUnitMeta;
  total: number;
  progress: PathProgress;
  readFirst: boolean;
  className?: string;
}) {
  const { code, contentLang, marks, readingCourse, signs } = LANGUAGES[lang];
  const passed = progress.completedUnits.length;

  if (!unit || progress.completedUnits.includes(unit.id)) {
    return (
      <div className="flex items-center gap-5">
        <Stamp char={marks.stamp} lang={contentLang} size="4.5rem" />
        <p className="text-xl font-bold">Parcours terminé, {count(passed, "unité réussie", "unités réussies")}.</p>
      </div>
    );
  }

  const [glyph, href, above, title, action] =
    readFirst && readingCourse
      ? [signs.kana.text[0], `/${readingCourse.slug}`, "Avant la première unité", `Apprends à lire les ${readingCourse.label.toLowerCase()}`, "Commencer"]
      : [
          unit.icon,
          `/path/${unit.id}`,
          `Unité ${unitPosition(code, unit.id)} sur ${total}`,
          unit.title,
          passed > 0 ? "Continuer" : "Commencer",
        ];
  return (
    <div className="bg-wash py-5 max-md:-mx-(--gutter) max-md:-mt-8 max-md:px-(--gutter) md:p-6">
      <div className={cn("flex gap-4 md:items-center md:gap-6", className)}>
        <Glyph char={glyph} lang={contentLang} size="5rem" className="bg-white" />
        <div className="min-w-0 flex-1">
          <p className="text-sm text-soft">{above}</p>
          <h2 className="text-xl leading-tight md:text-2xl">
            <Mixed>{title}</Mixed>
          </h2>
          <Link href={langHref(lang, href)} className="btn-primary mt-3 md:hidden">
            {action}
          </Link>
        </div>
        <Link href={langHref(lang, href)} className="btn-primary max-md:hidden">
          {action}
        </Link>
      </div>
    </div>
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
  const units = getLevelUnitMetas(language.code, level);
  const done = ready ? getLevelCompletedCount(units.map(({ id }) => id), progress) : 0;
  // Closed levels in grey, but only once it is known which ones are.
  const open = !ready || units.some((unit) => isUnitUnlocked(unit.id, unit, progress));
  const body = (
    <>
      <span className="flex flex-wrap items-baseline justify-between gap-x-3">
        <span
          className={cn(
            "text-xl leading-none font-extrabold [font-stretch:88%] md:text-3xl",
            level.comingSoon ? "text-soft" : !open && "text-soft group-hover:text-ink"
          )}
        >
          {levelShortName(language, level.level)}
        </span>
        <span className="text-sm text-soft tabular-nums max-md:mt-2 max-md:w-full">
          {level.comingSoon ? "bientôt" : done > 0 ? `${done} / ${units.length}` : `${units.length} unités`}
        </span>
      </span>
      {units.length > 0 && <Tally value={done} max={units.length} className="mt-3 max-md:hidden" />}
    </>
  );
  const line = cn("group block border-t-4 pt-2.5", active ? "border-spot" : "border-rule");
  return level.comingSoon ? (
    <div className={line}>{body}</div>
  ) : (
    <IntentLink
      href={langHref(lang, `/path/niveau/${level.slug}`)}
      scroll={false}
      aria-current={active ? "page" : undefined}
      className={cn(line, "hover:border-spot")}
    >
      {body}
    </IntentLink>
  );
}

function ChapterContents({
  lang,
  chapter,
  progress,
  ready,
  firstLocked,
  readsScript,
  readFirst,
}: {
  lang: LanguageSegment;
  chapter: Chapter;
  progress: PathProgress;
  ready: boolean;
  firstLocked?: CourseUnitMeta;
  readsScript: boolean;
  readFirst: boolean;
}) {
  const language = LANGUAGES[lang];
  return (
    <section id={`chapitre-${chapter.number}`} className="mt-12 grid scroll-mt-20 gap-x-12 gap-y-4 md:grid-cols-[17rem_1fr]">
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
          <li className={cn(readFirst && CURRENT)}>
            <ContentsRow
              href={langHref(lang, `/${language.readingCourse.slug}`)}
              glyph={language.signs.kana.text[0]}
              contentLang={language.contentLang}
              title={`Apprendre à lire les ${language.readingCourse.label.toLowerCase()}`}
              note={readsScript ? undefined : "À faire avant tout\u00a0: le parcours suppose que tu les connais."}
              tone={readsScript ? "done" : "open"}
            />
          </li>
        )}
        {getChapterUnitMetas(language.code, chapter.number).map((unit) => (
          <UnitRow
            key={unit.id}
            lang={lang}
            unit={unit}
            progress={progress}
            ready={ready}
            current={ready && !readFirst && progress.currentUnit === unit.id}
            firstLocked={unit === firstLocked}
          />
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
  current: here,
  firstLocked,
}: {
  lang: LanguageSegment;
  unit: CourseUnitMeta;
  progress: PathProgress;
  ready: boolean;
  current: boolean;
  firstLocked: boolean;
}) {
  const { code, contentLang } = LANGUAGES[lang];
  const done = ready && progress.completedUnits.includes(unit.id);
  const locked = ready && !isUnitUnlocked(unit.id, unit, progress);
  const current = here && !done;
  const score = done ? progress.unitScores[unit.id] : undefined;
  const waitsFor = unit.prerequisites.find((id) => !progress.completedUnits.includes(id));
  return (
    <li className={cn(current && CURRENT)}>
      <ContentsRow
        number={unitPosition(code, unit.id)}
        href={langHref(lang, `/path/${unit.id}`)}
        glyph={unit.icon}
        contentLang={contentLang}
        title={unit.title}
        native={unit.titleNative}
        tone={done ? "done" : locked ? "locked" : "open"}
        note={firstLocked && waitsFor && `S’ouvre quand l’unité ${unitPosition(code, waitsFor)} est réussie`}
        aside={score !== undefined ? `${Math.round(score * 100)} %` : current && progress.completedUnits.length > 0 && "en cours"}
      />
    </li>
  );
}
