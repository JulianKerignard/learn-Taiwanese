import { courseData } from "@/data/server";
import { LANGUAGE_SEGMENTS, getLanguage } from "@/lib/language";
import type { Exercise } from "@/types/course";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return LANGUAGE_SEGMENTS.map((lang) => ({ lang }));
}

/** An exercise of the course, and the unit that asks it. */
export interface CourseQuestion {
  unitId: string;
  exercise: Exercise;
}

/** By right answer: several exercises can share one. */
export type QuestionIndex = Record<string, CourseQuestion[]>;

/**
 * The mistakes store keeps the right answers that were missed, not what was
 * asked. The progress page looks the exercises up here, only when there are
 * mistakes to go over again: with the page itself, every visitor would download
 * those of the whole course.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ lang: string }> }) {
  const language = getLanguage((await params).lang);
  if (!language) return new Response(null, { status: 404 });

  const { allUnits } = await courseData(language.code);
  const index: QuestionIndex = {};
  for (const { id: unitId, exercises } of allUnits) {
    for (const exercise of exercises) (index[exercise.correctAnswer] ??= []).push({ unitId, exercise });
  }
  return Response.json(index, { headers: { "Cache-Control": "public, max-age=3600" } });
}
