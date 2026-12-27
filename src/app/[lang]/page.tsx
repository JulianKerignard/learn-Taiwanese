import { notFound } from "next/navigation";
import HomeContent, { type HomeText, type HomeTheme, type HomeUnit, type KanaGoal } from "./HomeContent";
import { courseData, kanaData, lessonsData, readingsData } from "@/data/server";
import { courseMeta, getLevelForUnit, pathOrder } from "@/data/meta";
import { getLanguage, levelName } from "@/lib/language";
import type { VocabularyItem } from "@/types";

/**
 * The word a unit prints on the sheet: one it teaches, that fills the squares.
 * Four characters is a full line on a phone and a full column on a desktop.
 */
function sheetWord(vocabulary: VocabularyItem[]) {
  const long = (item: VocabularyItem) => [...item.term].length;
  const word =
    vocabulary.find((item) => long(item) === 4) ??
    vocabulary.find((item) => long(item) === 3) ??
    vocabulary.find((item) => long(item) === 2) ??
    vocabulary[0];
  return word && { term: word.term, reading: word.reading, romanization: word.romanization, french: word.french };
}

export default async function HomePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const language = getLanguage(lang);
  if (!language) notFound();

  // The corpora are resolved here and reduced to what the page prints. Were
  // HomeContent to import them itself, both editions would ship to the browser
  // on the first page every visitor sees.
  const [{ lessons }, { gradedTexts }, { getUnitById }, kanaCourse] = await Promise.all([
    lessonsData(language.code),
    readingsData(language.code),
    courseData(language.code),
    language.readingCourse ? kanaData(language.code) : null,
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
  const order = pathOrder(language.code);
  const units: Record<string, HomeUnit> = Object.fromEntries(
    courseMeta(language.code).allUnitMetas.map((unit) => {
      const level = getLevelForUnit(language.code, unit);
      return [
        unit.id,
        {
          position: order.indexOf(unit.id) + 1,
          title: unit.title,
          level: level ? levelName(language, level.level) : "",
          word: sheetWord(getUnitById(unit.id)?.vocabulary ?? []),
        },
      ];
    })
  );

  const texts: HomeText[] = gradedTexts.map((text) => ({ id: text.id, title: text.titleFr }));

  // The signs the reading course teaches, in its order: the module itself, with
  // its mnemonics and its words, stays out of the bundle.
  const basic = (script: string) =>
    kanaCourse?.kana.filter((k) => k.script === script && k.group === "basic").map((k) => ({ id: k.id, char: k.char })) ?? [];
  const kanaGoal: KanaGoal | null = kanaCourse ? { hiragana: basic("hiragana"), katakana: basic("katakana") } : null;

  return (
    <HomeContent
      lang={language.segment}
      firstUnit={order[0]}
      units={units}
      themes={themes}
      texts={texts}
      kanaGoal={kanaGoal}
    />
  );
}
