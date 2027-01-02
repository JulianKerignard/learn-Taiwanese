// How a question of the corpus is asked on the page.
//
// The corpus writes each one as a single line ("Traduis : « … »",
// "我___法國人。(Je suis français.)", "Écoute : 「…」— Que demande-t-il ?"). The page
// sets what it is about large, and the instruction, the context and the
// translation each in their place: this module takes the line apart. What it
// does not recognise is asked as it stands.

import { hasJapanese } from "@/lib/japanese";
import { matchesTypedAnswer } from "@/lib/kana";
import { currentLanguage } from "@/lib/language";
import { hasChinese, shuffleArray, splitListening, stripPunctuation } from "@/lib/utils";
import type { QuizItem, VocabularyItem } from "@/types";
import type { Exercise } from "@/types/course";

export interface AskedOption {
  text: string;
  romanization?: string;
  reading?: string;
}

/** A question of a unit's exercises or of a theme's quiz, ready to be set. */
export interface Asked {
  id: string;
  /** What it practises, as the cover of the exercises lists it: "Traduire". */
  skill: string;
  kind: "choice" | "typed" | "reorder";
  /** The instruction, or the question itself. */
  title: string;
  /** What it is about, set large: a word, a sentence (with `___` where the answer goes). */
  subject?: string;
  /** Under the subject: its translation, the situation. */
  context?: string;
  /** Heard, and written only once answered. */
  spoken?: string;
  /** The answers to pick, or the words to put in order. */
  options: AskedOption[];
  answer: string;
  hint?: string;
  hintReading?: string;
}

/** An answer, and what the teacher makes of it. */
export interface Answer {
  asked: Asked;
  given: string;
  right: boolean;
}

const NATIVE = "\\u3005-\\u3007\\u3040-\\u30ff\\u3105-\\u312f\\u3400-\\u9fff";
const NATIVE_CHARS = new RegExp(`[${NATIVE}]`, "g");
/** A run of the language inside a French question, with the punctuation between its characters. */
const NATIVE_RUN = new RegExp(`[${NATIVE}](?:[${NATIVE}、。，！？：；～]*[${NATIVE}])?`, "g");

export const BLANK = /_{2,}|＿+/;

/** True when the language learned carries the text: WiFi的密碼 is, "買 mǎi (ton 3)" is not. */
export function isNative(text: string): boolean {
  const native = text.match(NATIVE_CHARS)?.length ?? 0;
  return native > 0 && native >= (text.match(/\p{Script=Latin}/gu)?.length ?? 0);
}

const unquote = (text: string) => text.trim().replace(/^[「«]\s*([^「」«»]*?)\s*[」»]$/, "$1");
const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

type Statement = Pick<Asked, "title" | "subject" | "context">;

/** True when it holds anything written in the language learned. */
export const hasNative = (text: string) => hasChinese(text) || hasJapanese(text);

/** "Traduis : 「…」", "Convertis en pinyin : ㄋㄧˇ ㄏㄠˇ", "Corrige : *我昨天不去超市。", "Que signifie 「…」 ?": something to do to a text. */
function order(question: string): Statement | null {
  const [, title = "Traduis", text] = question.match(/^(?:([^:]+) :|Que signifie)\s*\*?(.+?)\s*[?？]?$/) ?? [];
  return text && isNative(text) && !/[a-zà-ÿ]{4}/i.test(text) ? { title, subject: unquote(text) } : null;
}

/** "Traduis : « … » (à un enfant)", "« … » se dit :", or a sentence on its own. */
function translation(question: string): Statement | null {
  const [, verb, manner = "", french, tail] =
    question.match(/^(Comment (?:dit-on|dire)|Traduis|Écris)?(?: en (?:chinois|japonais))?([^:«]*?)\s*:?\s*«\s*([^»]+?)\s*»(.*)$/) ?? [];
  if (french && (verb || /^ se dit/.test(tail)) && !hasNative(french)) {
    const context = tail.replace(/^ se dit/, "").replace(/\ben (?:chinois|japonais)\b/, "").replace(/^[\s—(]+|[\s.?:)]+$/g, "");
    return { title: (verb === "Écris" ? verb : "Traduis") + manner, subject: french, context: capitalize(context) || undefined };
  }
  if (!/^(?:Comment|Quel|Que |Qu['’]|Pourquoi|Quand|Dans)/.test(question) && !hasNative(question)) {
    return { title: "Traduis", subject: question };
  }
  return null;
}

/** A text to read, or words someone says, then a question about it. */
function passage(question: string): Statement | null {
  const [, situation, text, title] =
    question.match(/^(?:([^「]+?) : )?(「[^」]+」|[^「].*?[。！？」])\s*(?:—\s+|\n\n|(?<=」) )(\p{Lu}[^\n]+)$/u) ?? [];
  if (!text || !isNative(text)) return null;
  return { title: title.replace(/^Question : /, ""), subject: unquote(text), context: situation === "Texte" ? undefined : situation };
}

/** « … » (…) as a line of text: no guillemets, and no parentheses around the whole. */
const plain = (text: string) => capitalize(text.replace(/«\s*|\s*»/g, "").trim().replace(/^\(([^()]*)\)$/, "$1").trim());

/** The sentence to complete, apart from its translation and from the situation. */
function blank(question: string): Statement {
  const title = "Complète la phrase";
  // 我___法國人。(Je suis français.) and これはわたしが ___ 本です。 « C’est un livre que j’ai lu. » (読む)
  const [, sentence, meaning, asked] = question.match(/^([^(«]+?)\s*([(«].*[)»])[\s—:]*([^()«»]*)$/) ?? [];
  if (sentence && BLANK.test(sentence) && isNative(sentence)) {
    return { title: asked || title, subject: unquote(sentence), context: plain(meaning) };
  }
  // « Je bois du café. » → コーヒーを ___ 。 and Tu réponds à un client : 「… ___ 」 « … »
  const [, situation, target, said = ""] = question.match(/^(.+?)\s*[:→]\s*(「[^」]*」|[^「」«»(]*?)\s*(\(?«.*)?$/) ?? [];
  if (target && BLANK.test(target) && isNative(target)) {
    const instruction = situation.startsWith("Complète");
    const context = [instruction ? "" : plain(situation.replace(/[.\s]*Complète$/, "")), said.replace(/^\(|\)$/g, "")].filter(Boolean).join(". ");
    return { title: instruction ? situation : title, subject: unquote(target), context: context || undefined };
  }
  return { title, subject: question };
}

/** What the words put in order mean. The tiles say the rest, or everything when the question only lists them. */
function reorder(question: string): Statement {
  const title = "Remets dans l’ordre";
  const [, french] = question.match(/«\s*([^»]+?)\s*»/) ?? [];
  if (french) return { title, subject: french };
  const [, rest] = question.match(/dans l['’]ordre\s*:?\s*([^/]+)$/) ?? [];
  return { title, context: rest && capitalize(rest) };
}

function statement(exercise: Exercise): Statement & { spoken?: string } {
  const { type, question } = exercise;
  if (type === "listen" && hasNative(question)) {
    const { spoken, prompt } = splitListening(question);
    return { title: prompt ?? (exercise.options?.every(isNative) ? "Qu’entends-tu\u00a0?" : "Que veut dire ce que tu entends\u00a0?"), spoken };
  }
  if (type === "reorder") return reorder(question);
  if (type === "fill-blank" && BLANK.test(question)) return blank(question);
  const parsed = passage(question) ?? order(question) ?? (type === "translate" ? translation(question) : null);
  if (parsed) return parsed;
  // The one word a question is about is worth seeing large. Not a mistake it quotes (×これ本です).
  const runs = question.match(NATIVE_RUN) ?? [];
  const word = runs.length === 1 && [...runs[0]].length <= 8 && !question.includes(`×${runs[0]}`) ? runs[0] : undefined;
  return { title: question, subject: word };
}

const SKILLS: Record<Exercise["type"], string> = {
  comprehension: "Comprendre",
  translate: "Traduire",
  "fill-blank": "Compléter une phrase",
  reorder: "Remettre dans l’ordre",
  listen: "Écouter",
};

export function askExercise(exercise: Exercise): Asked {
  const { id, type, options = [], optionsHint, optionsReading, correctAnswer, hint, hintReading } = exercise;
  return {
    id,
    skill: SKILLS[type],
    kind: type === "reorder" ? "reorder" : options.length > 0 ? "choice" : "typed",
    ...statement(exercise),
    options: options.map((text, i) => ({ text, romanization: optionsHint?.[i], reading: optionsReading?.[i] })),
    answer: correctAnswer,
    hint,
    hintReading,
  };
}

const QUIZ: Record<QuizItem["type"], Pick<Asked, "skill" | "title">> = {
  "term-to-french": { skill: "Comprendre", title: "Que veut dire ce mot\u00a0?" },
  "french-to-term": { skill: "Traduire", title: "Comment s’écrit ce mot\u00a0?" },
  "audio-to-term": { skill: "Écouter", title: "Quel mot entends-tu\u00a0?" },
  "reading-to-term": { skill: "Lire", title: "Quel mot se lit ainsi\u00a0?" },
};

export function askQuiz({ id, type, question, options, correctAnswer }: QuizItem): Asked {
  return {
    id,
    kind: "choice",
    ...QUIZ[type],
    ...(type === "audio-to-term" ? { spoken: question } : { subject: question }),
    options: options.map((text) => ({ text })),
    answer: correctAnswer,
  };
}

/**
 * Tiles never carry punctuation, and typed input varies in spacing: neither is
 * compared byte for byte. A typed answer in an edition with a reading course is
 * graded by matchesTypedAnswer, which also takes rōmaji for a kana-only answer.
 * Call it from an event handler: currentLanguage() reads the URL.
 */
export function isRight({ kind, answer }: Asked, given: string): boolean {
  if (kind === "choice") return given === answer;
  if (kind === "typed" && currentLanguage().readingCourse) return matchesTypedAnswer(answer, given);
  return stripPunctuation(given) === stripPunctuation(answer);
}

/** A finished sitting, to do again: first what was missed, and not in the order just seen. */
export function askAgain(answers: Answer[]): Asked[] {
  return shuffleArray(answers)
    .sort((a, b) => Number(a.right) - Number(b.right))
    .map(({ asked }) => asked);
}

/**
 * The words of a lesson that missed questions were about: the answer, what was
 * asked, or a word of the sentence to write. A single character counts only
 * alone, and 學生 not when 大學生 was missed.
 */
export function missedWords(missed: Asked[], vocabulary: VocabularyItem[]): VocabularyItem[] {
  const isIn = (term: string, { answer, subject = "", spoken = "" }: Asked) =>
    [answer, subject, spoken].some((text) => stripPunctuation(text) === term) || (term.length > 1 && stripPunctuation(answer).includes(term));
  const wanted = new Set(
    missed.flatMap((asked) => {
      const terms = vocabulary.map(({ term }) => stripPunctuation(term)).filter((term) => term && isIn(term, asked));
      return terms.filter((term) => !terms.some((other) => other !== term && other.includes(term)));
    })
  );
  return vocabulary.filter(({ term }) => wanted.has(stripPunctuation(term)));
}

/**
 * What goes in each blank of a sentence: "因為...所以" fills two. Null when the
 * answer is not a piece of the sentence ("yì (ton 4, car suivi de 杯)").
 */
export function fillings(sentence: string, answer: string): string[] | null {
  const blanks = sentence.split(BLANK).length - 1;
  const parts = blanks > 1 ? answer.split(/\s*(?:\.{3}|[/→+…])\s*/).filter(Boolean) : [answer];
  return parts.length === blanks && (!isNative(sentence) || parts.every((part) => isNative(part) || part.length <= 8)) ? parts : null;
}

/** What a finished question leaves in its square: a character of its answer, or of what it was about. */
export function signOf({ answer, subject, spoken, title }: Asked): string | undefined {
  return [answer, subject, spoken, title].map((text) => text?.match(NATIVE_CHARS)?.[0]).find(Boolean);
}
