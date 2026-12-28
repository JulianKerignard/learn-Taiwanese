import { courseData } from "@/data/server";
import { LANGUAGE_SEGMENTS, getLanguage } from "@/lib/language";
import { splitListening } from "@/lib/utils";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return LANGUAGE_SEGMENTS.map((lang) => ({ lang }));
}

/** An exercise of the course, reduced to what a correction quotes. */
export interface AskedQuestion {
  unitId: string;
  /** Empty for a sentence that is only heard. */
  question: string;
  /** What the voice said. */
  heard?: string;
}

/** By right answer: several exercises can share one. */
export type QuestionIndex = Record<string, AskedQuestion[]>;

/**
 * The mistakes store keeps the right answers that were missed, not what was
 * asked. The progress page looks the questions up here, and only when there are
 * mistakes to show: the whole course is some 80 KB of them.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ lang: string }> }) {
  const language = getLanguage((await params).lang);
  if (!language) return new Response(null, { status: 404 });

  const { allUnits } = await courseData(language.code);
  const index: QuestionIndex = {};
  for (const unit of allUnits) {
    for (const { type, question, correctAnswer } of unit.exercises) {
      const { spoken, prompt } = splitListening(question);
      const asked: AskedQuestion =
        type === "listen" ? { unitId: unit.id, question: prompt ?? "", heard: spoken } : { unitId: unit.id, question };
      (index[correctAnswer] ??= []).push(asked);
    }
  }
  return Response.json(index);
}
