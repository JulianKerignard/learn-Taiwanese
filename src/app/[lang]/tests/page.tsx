import { notFound } from "next/navigation";
import type { Metadata } from "next";
import TestsContent, { type TestSummary } from "./TestsContent";
import { testsData } from "@/data/server";
import { courseMeta } from "@/data/meta";
import { getLanguage } from "@/lib/language";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const language = getLanguage(lang);
  return language
    ? {
        title: `Tests ${language.levels.code}`,
        description: `Examens blancs ${language.levels.code} au format officiel.`,
      }
    : {};
}

export default async function TestsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const language = getLanguage(lang);
  if (!language) notFound();

  // The tests carry every exercise of every section. This index shows none of
  // them, so each test is projected down to its cover here rather than handed
  // whole to a client component.
  const { mockTests } = await testsData(language.code);
  const tests = mockTests.map(
    ({ id, level, titleNative, totalQuestions, timeLimitMinutes, passingScore }): TestSummary => ({
      id,
      level,
      titleNative,
      totalQuestions,
      timeLimitMinutes,
      passingScore,
    })
  );

  // Which levels still lack an exam, derived rather than hardcoded. A level
  // flagged comingSoon has no units either, so it is not announced here.
  const missing = courseMeta(language.code)
    .levels.filter(({ level, comingSoon }) => !comingSoon && !mockTests.some((test) => test.level === level))
    .map(({ level }) => level);

  return <TestsContent lang={language.segment} tests={tests} missing={missing} />;
}
