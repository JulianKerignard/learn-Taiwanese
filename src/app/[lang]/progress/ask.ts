import { splitListening } from "@/lib/utils";
import type { Exercise } from "@/types/course";

export const BLANK = /_{2,}/;

const NATIVE = /[\u3005-\u3007\u3040-\u30ff\u3400-\u9fff]/g;

/** True when the language learned carries the text: "WiFi的密碼" is, "買 mǎi (ton 3)" is not. */
export function isNative(text: string): boolean {
  const native = text.match(NATIVE)?.length ?? 0;
  return native > 0 && native >= (text.match(/\p{Script=Latin}/gu)?.length ?? 0);
}

export interface Asked {
  /** The instruction, or the question itself. */
  title: string;
  /** What it is about: a word, a sentence (with `___` where the answer goes). */
  subject?: string;
  /** The translation of the subject. */
  context?: string;
  spoken?: string;
}

/** Takes the one line a question is written on apart: "我___法國人。(Je suis français.)", "Traduis : « … »". */
export function askExercise({ type, question }: Exercise): Asked {
  if (type === "listen") {
    const { spoken, prompt } = splitListening(question);
    return { title: prompt ?? "Que veut dire ce que tu entends ?", spoken };
  }
  if (type === "fill-blank" && question.split(BLANK).length === 2) {
    const [, subject = question, context] = question.match(/^([^(«]*__[^(«]*?)\s*\(?\s*(?:«\s*)?([^(»]+?)(?:\s*»)?\s*\)?$/) ?? [];
    return { title: "Complète la phrase", subject, context };
  }
  const [, title, subject] = question.match(/^((?:Traduis|Comment dit-on|Remets)[^«]*)«\s*([^»]+?)\s*»/) ?? [];
  return title ? { title, subject } : { title: question };
}
