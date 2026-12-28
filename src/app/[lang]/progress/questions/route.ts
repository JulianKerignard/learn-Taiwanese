import { courseData } from "@/data/server";
import { unbroken } from "@/lib/french";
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
  /** Empty when there was only something to hear. */
  question: string;
  /** What the voice said. */
  heard?: string;
}

/** By right answer: several exercises can share one. */
export type QuestionIndex = Record<string, AskedQuestion[]>;

/** A correction quotes the sentence, not the order to translate it. */
const INSTRUCTION = /^(?:Traduis(?:ez)?(?: en (?:chinois|japonais))?|Remet(?:s|tez)(?: les (?:éléments|blocs))? dans l['’]ordre)\s*:\s*/;

/**
 * The mistakes store keeps the right answers that were missed, not what was
 * asked, and an answer alone ("Six mois.") teaches nothing. The progress page
 * looks the questions up here, only when there are mistakes to show: with the
 * page itself, every visitor would download the exercises of the whole course.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ lang: string }> }) {
  const language = getLanguage((await params).lang);
  if (!language) return new Response(null, { status: 404 });

  const { allUnits } = await courseData(language.code);
  const index: QuestionIndex = {};
  for (const unit of allUnits) {
    for (const { type, question, correctAnswer } of unit.exercises) {
      const asked: AskedQuestion = { unitId: unit.id, question: unbroken(question.replace(INSTRUCTION, "")) };
      if (type === "listen") {
        const { spoken, prompt } = splitListening(question);
        asked.heard = spoken;
        asked.question = unbroken(prompt ?? "");
      }
      (index[correctAnswer] ??= []).push(asked);
    }
  }
  return Response.json(index, { headers: { "Cache-Control": "public, max-age=3600" } });
}
