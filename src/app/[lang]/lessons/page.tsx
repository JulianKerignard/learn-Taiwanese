import type { Metadata } from "next";
import { notFound } from "next/navigation";
import LessonsContent, { type ThemeSummary } from "./LessonsContent";
import { lessonsData } from "@/data/server";
import { getLanguage } from "@/lib/language";
import type { VocabularyItem } from "@/types";

export const metadata: Metadata = { title: "Mots par thème" };

/** A few words short enough to stand side by side, each with its first meaning: "L’addition (…)" is "L’addition". */
function sample(vocabulary: VocabularyItem[]): ThemeSummary["sample"] {
  return vocabulary
    .map(({ term, french }) => ({ term, french: french.split(/\s*[/,;(]/)[0] }))
    .filter(({ term, french }, i, words) => {
      const short = [...term].length <= 4 && french.length <= 15;
      return short && words.findIndex((word) => word.french === french) === i;
    })
    .slice(0, 4);
}

export default async function LessonsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const language = getLanguage(lang);
  if (!language) notFound();

  // Reduced here to what the list prints: a client component importing
  // @/data/<lang>/lessons would ship both editions' lessons to the browser, and
  // even one edition's is 296 kB of quiz and section data.
  const { lessons } = await lessonsData(language.code);
  return (
    <LessonsContent
      lang={language.segment}
      themes={lessons.map(({ id, slug, title, titleNative, icon, vocabulary }) => ({
        id,
        slug,
        title,
        titleNative,
        icon,
        words: vocabulary.length,
        sample: sample(vocabulary),
      }))}
    />
  );
}
