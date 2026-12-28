import { notFound } from "next/navigation";
import type { Metadata } from "next";
import HiddenWordContent from "./HiddenWordContent";
import { gameWordsData } from "@/data/server";
import { getLanguage } from "@/lib/language";

// The URL is that of the hangman this game used to be: it is public, and stays.
const TITLE = "Le mot caché";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const language = getLanguage(lang);
  return language ? { title: TITLE } : {};
}

export default async function HiddenWordPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const language = getLanguage(lang);
  if (!language) notFound();

  // The generated word list is read here, never in the game: a client import of
  // @/data/<lang>/game-words would put both editions' vocabulary in the bundle.
  const { gameWords } = await gameWordsData(language.code);

  return <HiddenWordContent lang={language.segment} title={TITLE} words={gameWords} />;
}
