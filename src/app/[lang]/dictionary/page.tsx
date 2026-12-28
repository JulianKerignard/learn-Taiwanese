import { notFound } from "next/navigation";
import type { Metadata } from "next";
import DictionaryContent from "./DictionaryContent";
import { dictionaryData, lessonsData, readingsData } from "@/data/server";
import { courseMeta, pathOrder } from "@/data/meta";
import { getLanguage, langHref } from "@/lib/language";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const language = getLanguage(lang);
  return language
    ? { title: `Dictionnaire — ${language.name}`, description: `Tous les mots du parcours, des thèmes et des lectures en ${language.name.toLowerCase()}.` }
    : {};
}

export default async function DictionaryPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const language = getLanguage(lang);
  if (!language) notFound();
  const { code, segment } = language;

  // Resolved on the server: the generated dictionaries weigh 304 kB (Mandarin)
  // and 212 kB (Japanese), and a client import would ship both. The entries
  // travel as props, so the browser only ever receives the edition being read.
  const { dictionaryEntries } = await dictionaryData(code);

  // Unreleased levels have no vocabulary behind them — filtering by one would
  // always show an empty list.
  const levels = courseMeta(code)
    .levels.filter((level) => !level.comingSoon)
    .map((level) => level.level);

  // Where each source of an entry can be opened, by the label the dictionary gives it.
  const links = Object.fromEntries([
    ...pathOrder(code).map((id, i) => [`Unité ${i + 1}`, langHref(segment, `/path/${id}`)]),
    ...(await lessonsData(code)).lessons.map(({ title, slug }) => [title, langHref(segment, `/lessons/${slug}`)]),
    ...(await readingsData(code)).gradedTexts.map(({ titleFr, id }) => [`Lecture: ${titleFr}`, langHref(segment, `/reading#${id}`)]),
  ]);

  return <DictionaryContent lang={segment} entries={dictionaryEntries} levels={levels} links={links} />;
}
