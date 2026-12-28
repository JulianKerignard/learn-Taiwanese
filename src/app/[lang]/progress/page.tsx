import { notFound } from "next/navigation";
import ProgressContent from "./ProgressContent";
import type { SampleWord } from "./Settings";
import type { Course } from "./Subjects";
import { courseData, kanaData, kanjiData, lessonsData, phonologyData, readingsData, testsData } from "@/data/server";
import { pathOrder } from "@/data/meta";
import { LANGUAGE_SEGMENTS, getLanguage } from "@/lib/language";

export function generateStaticParams() {
  return LANGUAGE_SEGMENTS.map((lang) => ({ lang }));
}

export const metadata = { title: "Progression" };

/** What the settings show an annotation on: the first word written with two characters. */
const TWO_CHARACTERS = /^[\u4e00-\u9fff]{2}$/;

export default async function ProgressPage({ params }: { params: Promise<{ lang: string }> }) {
  const language = getLanguage((await params).lang);
  if (!language) notFound();
  const { code } = language;

  // A report only counts: what crosses to the browser is ids and characters,
  // never a corpus.
  const [{ getUnitById }, { lessons }, { gradedTexts }, { mockTests }, phonology, kanaCourse, kanjiCourse] =
    await Promise.all([
      courseData(code),
      lessonsData(code),
      readingsData(code),
      testsData(code),
      phonologyData(code),
      kanaData(code),
      kanjiData(code),
    ]);

  const basic = (script: string) =>
    kanaCourse?.kana.filter((sign) => sign.script === script && sign.group === "basic").map(({ id, char }) => ({ id, char })) ?? [];

  const course: Course = {
    hiragana: basic("hiragana"),
    katakana: basic("katakana"),
    kanji: kanjiCourse?.kanji.length ?? 0,
    tonePairs: phonology.kind === "tones" ? phonology.tonePairs.length : 0,
    themes: lessons.map(({ id, icon }) => ({ id, char: icon })),
    texts: gradedTexts.map(({ id }) => id),
    tests: mockTests.map(({ id, level }) => ({ id, level })),
  };

  const word = pathOrder(code)
    .flatMap((id) => getUnitById(id)?.vocabulary ?? [])
    .find(({ term }) => TWO_CHARACTERS.test(term));
  const sample: SampleWord | null = word
    ? { term: word.term, reading: word.reading, romanization: word.romanization, segments: word.segments }
    : null;

  return <ProgressContent lang={language.segment} course={course} sample={sample} />;
}
