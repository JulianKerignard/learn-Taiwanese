import { notFound } from "next/navigation";
import type { CourseChapter } from "./CourseContents";
import HomeContent, { type HomeTheme } from "./HomeContent";
import { KANA_LINE, type HomeCourse, type HomeKana } from "./today";
import { courseData, kanaData, lessonsData, readingsData } from "@/data/server";
import { courseMeta, getChapterUnitMetas, getLevelForUnit, pathOrder } from "@/data/meta";
import { lessonLine } from "@/lib/kana";
import { getLanguage, levelName, type Phrase } from "@/lib/language";
import type { VocabularyItem } from "@/types";

/** The word a unit prints on the sheet: one it teaches, the longest that fits on a line of four squares. */
function sheetWord(vocabulary: VocabularyItem[]): Phrase | undefined {
  const word = [4, 3, 2, 1].reduce<VocabularyItem | undefined>(
    (found, length) => found ?? vocabulary.find(({ term }) => [...term].length === length),
    undefined
  );
  return word && { term: word.term, reading: word.reading, romanization: word.romanization, french: word.french };
}

export default async function HomePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const language = getLanguage(lang);
  if (!language) notFound();
  const { code } = language;

  // The corpora are resolved here and reduced to what the page prints. Were
  // HomeContent to import them itself, both editions would ship to the browser
  // on the first page every visitor sees.
  const [{ lessons }, { gradedTexts }, { getUnitById }, reading] = await Promise.all([
    lessonsData(code),
    readingsData(code),
    courseData(code),
    language.readingCourse ? kanaData(code) : null,
  ]);

  const themes: HomeTheme[] = lessons.map(({ id, slug, title, titleNative, icon, vocabulary }) => ({
    id,
    slug,
    title,
    titleNative,
    glyph: icon,
    words: vocabulary.length,
  }));

  // Every unit, since only the browser knows which one is current.
  const order = pathOrder(code);
  const { allUnitMetas, chapters } = courseMeta(code);
  const levelOf = (chapter: number) => getLevelForUnit(code, { chapter });
  const levelLabel = (chapter: number) => {
    const level = levelOf(chapter);
    return level ? levelName(language, level.level) : "";
  };
  const units: HomeCourse["units"] = Object.fromEntries(
    allUnitMetas.map((unit) => {
      const vocabulary = getUnitById(unit.id)?.vocabulary ?? [];
      return [
        unit.id,
        {
          position: order.indexOf(unit.id) + 1,
          title: unit.title,
          level: levelLabel(unit.chapter),
          words: vocabulary.length,
          word: sheetWord(vocabulary),
        },
      ];
    })
  );

  // The signs the reading course teaches, in its order: the module itself, with
  // its mnemonics and its words, stays out of the bundle.
  let kana: HomeKana | null = null;
  if (reading) {
    const basic = (script: string) => reading.kana.filter((k) => k.script === script && k.group === "basic").map(({ id }) => id);
    kana = {
      hiragana: basic("hiragana"),
      katakana: basic("katakana"),
      lessons: reading.kanaLessons.map((lesson) => ({ ids: lesson.kana, line: lessonLine(lesson, reading.kana, KANA_LINE) })),
    };
  }

  const contents: CourseChapter[] = chapters.map(({ number, title, titleNative }) => {
    const metas = getChapterUnitMetas(code, number);
    return {
      number,
      title,
      titleNative,
      glyph: metas[0]?.icon ?? "",
      units: metas.length,
      level: levelLabel(number),
      levelSlug: levelOf(number)?.slug ?? "",
    };
  });

  return (
    <HomeContent
      lang={language.segment}
      course={{ firstUnit: order[0], units, texts: gradedTexts.map((text) => ({ id: text.id, title: text.titleFr })), kana }}
      chapters={contents}
      themes={themes}
    />
  );
}
