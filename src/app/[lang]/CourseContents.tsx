import ContentsRow from "@/components/ContentsRow";
import { LANGUAGES, langHref, type LanguageSegment } from "@/lib/language";

export interface CourseChapter {
  number: number;
  title: string;
  titleNative: string;
  /** The character of its first unit. */
  glyph: string;
  units: number;
  /** "JLPT N5", and the address of that level's page. */
  level: string;
  levelSlug: string;
}

/** The course's table of contents, for someone who has never opened it. */
export default function CourseContents({ lang, chapters }: { lang: LanguageSegment; chapters: CourseChapter[] }) {
  const units = chapters.reduce((sum, chapter) => sum + chapter.units, 0);
  return (
    <>
      <h2 className="text-xl md:text-2xl">Le parcours</h2>
      <p className="mt-2 mb-5 max-w-[58ch]">
        {units} unités à suivre dans l’ordre, jusqu’au niveau {chapters.at(-1)?.level}. Dans chacune, un cours, des mots à écouter et des
        exercices. Les mots appris reviennent ensuite en révision, juste avant que tu les oublies.
      </p>
      <ol className="ruled">
        {chapters.map((chapter) => (
          <li key={chapter.number}>
            <ContentsRow
              href={`${langHref(lang, `/path/niveau/${chapter.levelSlug}`)}#chapitre-${chapter.number}`}
              glyph={chapter.glyph}
              contentLang={LANGUAGES[lang].contentLang}
              title={chapter.title}
              native={chapter.titleNative}
              aside={
                <>
                  <span className="block">{chapter.units} unités</span>
                  <span className="block">{chapter.level}</span>
                </>
              }
            />
          </li>
        ))}
      </ol>
    </>
  );
}
