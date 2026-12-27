import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PathContent from "./PathContent";
import { getLanguage } from "@/lib/language";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const language = getLanguage((await params).lang);
  return language ? { title: `Parcours — ${language.name}` } : {};
}

export default async function PathPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const language = getLanguage(lang);
  if (!language) notFound();

  // Metadata only — PathContent reads the level table from @/data/meta, which is
  // client-safe. Nothing here needs the corpora.
  return <PathContent lang={language.segment} />;
}
