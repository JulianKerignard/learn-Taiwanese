import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ReadingContent from "./ReadingContent";
import { readingsData } from "@/data/server";
import { getLanguage } from "@/lib/language";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const language = getLanguage((await params).lang);
  return language ? { title: `Lecture — ${language.name}` } : {};
}

export default async function ReadingPage({ params }: { params: Promise<{ lang: string }> }) {
  const language = getLanguage((await params).lang);
  if (!language) notFound();

  // The texts are the page's content, so they are resolved on the server and
  // handed down: importing @/data/<lang>/readings from the client component
  // would put both editions' texts in the browser bundle.
  const { gradedTexts } = await readingsData(language.code);

  return <ReadingContent lang={language.segment} gradedTexts={gradedTexts} />;
}
