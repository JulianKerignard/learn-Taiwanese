import { notFound } from "next/navigation";
import KanaContent from "./KanaContent";
import { kanaData } from "@/data/server";
import { LANGUAGE_SEGMENTS, LANGUAGES, getLanguage } from "@/lib/language";

/**
 * The reading course of the editions whose script must be learned before
 * anything else can be read: the kana for Japanese. Mandarin has none: without
 * a `readingCourse`, the page is a missing one.
 */
export function generateStaticParams() {
  return LANGUAGE_SEGMENTS.filter((segment) => LANGUAGES[segment].readingCourse !== null).map((lang) => ({
    lang,
  }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const course = getLanguage(lang)?.readingCourse;
  if (!course) notFound();
  return { title: course.label };
}

export default async function KanaPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const language = getLanguage(lang);
  if (!language?.readingCourse) notFound();

  const data = await kanaData(language.code);
  if (!data) notFound();

  return <KanaContent lang={language.segment} course={{ kana: data.kana, lessons: data.kanaLessons, words: data.kanaWords }} />;
}
