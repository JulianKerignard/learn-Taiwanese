import { Glyph } from "@/components/Squares";
import { courseMeta, getChapterUnitMetas, getLevelForUnit, unitPosition } from "@/data/meta";
import { count } from "@/lib/french";
import { LANGUAGES, langHref, type LanguageSegment } from "@/lib/language";
import type { PathProgress } from "@/types/course";
import ReportLine from "./ReportLine";

/** The course path, one square per unit: its character is written in once the unit is passed. */
export default function Chapters({ lang, path }: { lang: LanguageSegment; path: PathProgress }) {
  const { code, contentLang } = LANGUAGES[lang];
  const { chapters, allUnitMetas } = courseMeta(code);
  const isDone = (id: string) => path.completedUnits.includes(id);
  const done = allUnitMetas.filter(({ id }) => isDone(id)).length;
  return (
    <section>
      <h2 className="text-xl md:text-2xl">Le parcours</h2>
      <p className="mt-2 mb-5 max-w-[62ch] text-soft">
        {done > 0 ? `${count(done, "unité réussie", "unités réussies")} sur ${allUnitMetas.length}.` : `${allUnitMetas.length} unités.`} Une
        case par unité, remplie quand tu la réussis.
      </p>
      <ol className="ruled">
        {chapters.map((chapter) => {
          const units = getChapterUnitMetas(code, chapter.number);
          const passed = units.filter(({ id }) => isDone(id)).length;
          // Before the first unit is passed, nobody is anywhere yet.
          const here = done > 0 && units.some(({ id }) => id === path.currentUnit) && !isDone(path.currentUnit);
          const level = getLevelForUnit(code, { chapter: chapter.number });
          return (
            <li key={chapter.number}>
              <ReportLine
                title={`${chapter.number}. ${chapter.title}`}
                note={
                  passed === units.length
                    ? `${units.length} unités, toutes réussies`
                    : passed > 0 || here
                      ? `${passed} sur ${units.length}${here ? `, tu en es à l’unité ${unitPosition(code, path.currentUnit)}` : ""}`
                      : `${units.length} unités`
                }
                href={level && langHref(lang, `/path/niveau/${level.slug}`)}
              >
                <span aria-hidden="true" className="flex flex-wrap gap-1">
                  {units.map(({ id, icon }) => (
                    <Glyph
                      key={id}
                      char={icon}
                      lang={contentLang}
                      size="2.5rem"
                      tone={isDone(id) ? "done" : id === path.currentUnit ? "open" : "locked"}
                    />
                  ))}
                </span>
              </ReportLine>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
