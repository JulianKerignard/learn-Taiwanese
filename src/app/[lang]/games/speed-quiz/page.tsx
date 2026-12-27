import { notFound } from "next/navigation";
import type { Metadata } from "next";
import SpeedQuizContent from "./SpeedQuizContent";
import { gameWordsData } from "@/data/server";
import { getLanguage } from "@/lib/language";

const TITLE = "Quiz éclair";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const language = getLanguage(lang);
  return language ? { title: TITLE } : {};
}

export default async function SpeedQuizPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const language = getLanguage(lang);
  if (!language) notFound();

  // Read here rather than in the game: a client import of the generated list
  // would ship both editions' vocabulary to the browser.
  const { gameWords } = await gameWordsData(language.code);

  return (
    <SpeedQuizContent lang={language.segment} title={TITLE} words={gameWords} />
  );
}
