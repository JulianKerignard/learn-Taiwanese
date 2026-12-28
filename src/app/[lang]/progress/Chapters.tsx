import ContentsRow from "@/components/ContentsRow";
import IntentLink from "@/components/IntentLink";
import Tally from "@/components/Tally";
import { Glyph } from "@/components/Squares";
import { courseMeta, getChapterUnitMetas, getLevelForUnit, unitPosition } from "@/data/meta";
import { LANGUAGES, langHref, type LanguageSegment } from "@/lib/language";
import type { Chapter, PathProgress } from "@/types/course";

const NUMERALS = "一二三四五六七八九十";

/** The path, a line per chapter; the one under way shows its units. */
export default function Chapters({ lang, path, ready }: { lang: LanguageSegment; path: PathProgress; ready: boolean }) {
  const { code, contentLang } = LANGUAGES[lang];
  const { chapters, allUnitMetas } = courseMeta(code);
  const done = ready ? allUnitMetas.filter((unit) => path.completedUnits.includes(unit.id)).length : 0;
  return (
    <section>
      <div className="mb-3 flex items-baseline justify-between gap-4">
        <h2 className="text-xl md:text-2xl">Le parcours</h2>
        <IntentLink href={langHref(lang, "/path")} className="link tap-target text-sm">
          {done > 0 ? `${done} unités sur ${allUnitMetas.length}` : `${allUnitMetas.length} unités`}
        </IntentLink>
      </div>
      <ol className="ruled">
        {chapters.map((chapter) => (
          <li key={chapter.number}>
            <ChapterRow lang={lang} contentLang={contentLang} chapter={chapter} path={path} ready={ready} />
          </li>
        ))}
      </ol>
    </section>
  );
}

function ChapterRow({
  lang,
  contentLang,
  chapter,
  path,
  ready,
}: {
  lang: LanguageSegment;
  contentLang: string;
  chapter: Chapter;
  path: PathProgress;
  ready: boolean;
}) {
  const { code } = LANGUAGES[lang];
  const units = getChapterUnitMetas(code, chapter.number);
  const done = ready ? units.filter((unit) => path.completedUnits.includes(unit.id)).length : 0;
  const current = ready && units.some((unit) => unit.id === path.currentUnit) && done < units.length;
  const level = getLevelForUnit(code, { chapter: chapter.number });
  return (
    <ContentsRow
      href={level && langHref(lang, `/path/niveau/${level.slug}`)}
      glyph={NUMERALS[chapter.number - 1]}
      contentLang={contentLang}
      title={chapter.title}
      tone={done === units.length ? "done" : done > 0 || current ? "open" : "locked"}
      aside={`${done} / ${units.length}`}
      note={
        <span aria-hidden="true">
          {current ? (
            <span className="mt-2 mb-1 flex flex-wrap gap-1.5">
              {units.map((unit) => (
                <Glyph
                  key={unit.id}
                  char={unit.icon}
                  lang={contentLang}
                  size="2.25rem"
                  tone={path.completedUnits.includes(unit.id) ? "done" : unit.id === path.currentUnit ? "open" : "locked"}
                />
              ))}
            </span>
          ) : (
            <Tally value={done} max={units.length} label="" className="mt-1.5" />
          )}
          {current && `Tu en es à l’unité ${unitPosition(code, path.currentUnit)}`}
        </span>
      }
    />
  );
}
