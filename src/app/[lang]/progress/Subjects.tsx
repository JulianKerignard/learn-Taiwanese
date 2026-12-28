import Tally from "@/components/Tally";
import { Glyph } from "@/components/Squares";
import { cn } from "@/lib/cn";
import { count } from "@/lib/french";
import { isMastered } from "@/lib/kana";
import { LANGUAGES, langHref, levelName, type LanguageSegment } from "@/lib/language";
import type { TestResult } from "@/types/test";
import type { KanaProgress } from "@/types/kana";
import type { KanjiProgress } from "@/types/kanji";
import ReportLine from "./ReportLine";

/** What there is to learn beside the path, resolved by the server page. */
export interface Course {
  /** The basic signs. Empty in an edition without a reading course. */
  hiragana: Sign[];
  katakana: Sign[];
  /** How many the kanji course teaches. 0 without one. */
  kanji: number;
  /** How many the tone drill asks. 0 in an edition without tones. */
  tonePairs: number;
  themes: Sign[];
  texts: string[];
  tests: { id: string; level: number }[];
}

/** Something to learn that one character stands for. */
interface Sign {
  id: string;
  char: string;
}

/** What the learner has done of it. */
export interface Studied {
  kana: KanaProgress;
  kanji: KanjiProgress;
  tones: Record<string, { correct: number; total: number }>;
  themes: string[];
  texts: string[];
  tests: TestResult[];
}

/** Every subject but the path, in the order of the menus. */
export default function Subjects({ lang, course, studied }: { lang: LanguageSegment; course: Course; studied: Studied }) {
  const language = LANGUAGES[lang];
  const { contentLang, readingCourse, kanjiCourse, phonology } = language;
  const href = (path: string) => langHref(lang, path);
  const knowsKana = ({ id }: Sign) => isMastered(studied.kana[id]);
  const kanji = Object.values(studied.kanji).filter(isMastered).length;
  // The bar of the tone drill itself: three right answers, and four out of five.
  const tones = Object.values(studied.tones).filter(({ correct, total }) => correct >= 3 && correct / total >= 0.8).length;
  const texts = course.texts.filter((id) => studied.texts.includes(id)).length;
  const tests = course.tests.map(({ id, level }) => {
    const grades = studied.tests.flatMap(({ testId, percentage }) => (testId === id ? [percentage] : []));
    return { id, name: levelName(language, level), best: grades.length > 0 ? Math.max(...grades) : null };
  });
  const taken = tests.filter(({ best }) => best !== null).length;

  return (
    <section>
      <h2 className="mb-5 text-xl md:text-2xl">Les autres matières</h2>
      <div className="ruled">
        {readingCourse &&
          [
            { title: "Hiragana", signs: course.hiragana },
            { title: "Katakana", signs: course.katakana },
          ].map((script) => (
            <Written
              key={script.title}
              {...script}
              isDone={knowsKana}
              done={["acquis", "acquis"]}
              href={href(`/${readingCourse.slug}`)}
              lang={contentLang}
              byTens
            />
          ))}
        {kanjiCourse && (
          <Counted
            title={kanjiCourse.label}
            value={kanji}
            max={course.kanji}
            done={["acquis", "acquis"]}
            href={href(`/${kanjiCourse.slug}`)}
          />
        )}
        {course.tonePairs > 0 && (
          <Counted
            title={phonology.label}
            value={tones}
            max={course.tonePairs}
            done={["paire acquise", "paires acquises"]}
            href={href(`/${phonology.slug}`)}
          />
        )}
        <Written
          title="Thèmes"
          signs={course.themes}
          isDone={({ id }) => studied.themes.includes(id)}
          done={["terminé", "terminés"]}
          href={href("/lessons")}
          lang={contentLang}
        />
        <Counted
          title="Lecture"
          value={texts}
          max={course.texts.length}
          done={["texte lu", "textes lus"]}
          href={href("/reading")}
        />
        <ReportLine
          title="Tests"
          note={`${count(taken, "passé")} sur ${tests.length}${taken > 0 ? ", meilleure note gardée" : ""}`}
          href={href("/tests")}
        >
          <span className="flex flex-wrap items-baseline gap-x-8 gap-y-4 md:gap-x-12">
            {tests.map(({ id, name, best }) => (
              <span key={id} className="flex items-baseline gap-3">
                {name}
                {/* A grade to come is a line left blank; the space keeps it at the height of a written one. */}
                <span lang={contentLang} className="chinese h-8 min-w-16 border-b border-rule text-center text-2xl leading-none text-pen md:h-9 md:min-w-20 md:text-3xl">
                  {best === null ? "\u00a0" : `${best}\u00a0%`}
                  {best === null && <span className="sr-only">pas encore passé</span>}
                </span>
              </span>
            ))}
          </span>
        </ReportLine>
      </div>
    </section>
  );
}

/** A subject whose parts are characters: each is written in once known. */
function Written({
  title,
  signs,
  isDone,
  done: [one, many],
  href,
  lang,
  byTens,
}: {
  title: string;
  signs: Sign[];
  isDone: (sign: Sign) => boolean;
  /** What a done one is called, for one and for several. */
  done: [string, string];
  href: string;
  lang: string;
  /** Too many for a line: smaller, ten or twenty to a row, two or four rows of the kana table. */
  byTens?: boolean;
}) {
  return (
    <ReportLine title={title} note={`${count(signs.filter(isDone).length, one, many)} sur ${signs.length}`} href={href}>
      <span aria-hidden="true" className="@container block">
        <span className={cn("flex flex-wrap gap-1", byTens && "max-w-[23rem] @[46rem]:max-w-[46rem]")}>
          {signs.map((sign) => (
            <Glyph
              key={sign.id}
              char={sign.char}
              lang={lang}
              size={byTens ? "min(2rem, (100cqw - 2.25rem) / 10 - 1px)" : "2.5rem"}
              tone={isDone(sign) ? "done" : "locked"}
            />
          ))}
        </span>
      </span>
    </ReportLine>
  );
}

/** A subject whose parts are only counted. */
function Counted({
  title,
  value,
  max,
  done: [one, many],
  href,
}: {
  title: string;
  value: number;
  max: number;
  /** What `value` counts, for one and for several. */
  done: [string, string];
  href: string;
}) {
  return (
    <ReportLine title={title} note={`${count(value, one, many)} sur ${max}`} href={href}>
      <Tally value={value} max={max} className="md:max-w-[38rem]" />
    </ReportLine>
  );
}
