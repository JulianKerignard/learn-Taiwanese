import { count } from "@/lib/french";
import { normalizeAnswer } from "@/lib/kana-reading";
import type { SignAnswer } from "@/lib/mastery";
import { shuffleArray } from "@/lib/utils";
import type { KanaMastery } from "@/types/kana";
import type { Segment } from "@/types";

/** A sign as the pieces shared by the two courses show it. */
export interface SignEntry {
  /** Its key in SignProgress. */
  id: string;
  text: string;
  /** Its reading, or its meanings. */
  label: string;
  /** What helps to remember it, a paragraph each. */
  notes: string[];
  /** What a speaker says of it: the sign, or a word it writes. */
  speech: string | null;
}

export const scoreLine = (mastery: KanaMastery | undefined): string =>
  mastery?.seen ? `${count(mastery.correct, "bonne réponse", "bonnes réponses")} sur ${mastery.seen}` : "Pas encore travaillé";

/** A question as SignQuiz asks it, whichever course it comes from. Plain data: a session left halfway is stored whole. */
export interface QuizItem {
  /** The sign the answer counts for. */
  id: string;
  /** Written in the question's square once it is over. */
  sign: string;
  title: string;
  show: QuizSubject;
  /** Null when the answer is typed. */
  options: QuizOption[] | null;
  /** The id of the right option. */
  right: string;
  /** What may be typed, as normalizeAnswer() leaves it. */
  accepts?: string[];
  /** Heard after the answer, or as the question appears when the sound is the question. */
  speech: string | null;
  /** What to remember, whatever was answered: "か se lit « ka »." */
  fact: string;
  /** Added in the course of the quiz, after a mistake. */
  extra?: boolean;
}

export type QuizSubject =
  /** A sign or a word. Its furigana and the character left out (`missing`) come with the answer. */
  | { kind: "squares"; text: string; segments?: Segment[]; missing?: string; note?: string }
  /** A reading, set large. */
  | { kind: "reading"; text: string }
  /** `reading` stands in for a sound that cannot be played. */
  | { kind: "sound"; reading: string };

export interface QuizOption {
  id: string;
  label: string;
  /** Written in the language being learned. */
  native: boolean;
  /** Told to whoever picks it by mistake: what this answer is right for. */
  fact?: string;
}

/** A list of questions under way. */
export interface Quiz {
  items: QuizItem[];
  /** One per question answered: the id of an option, or the text typed. */
  answers: string[];
  /** The question on screen: the last one answered, as long as its correction is. */
  at: number;
}

export const newQuiz = (items: QuizItem[]): Quiz => ({ items, answers: [], at: 0 });

export const isRight = ({ options, right, accepts }: QuizItem, answer: string): boolean =>
  options ? answer === right : !!accepts?.includes(normalizeAnswer(answer));

export const resultsOf = ({ items, answers }: Quiz): SignAnswer[] =>
  answers.map((answer, i) => {
    const { id, options } = items[i];
    const correct = isRight(items[i], answer);
    return { id, correct, mistakenFor: !correct && options ? answer : undefined };
  });

/** Questions asked before a missed sign comes back: enough to have to find it again. */
const GAP = 3;
/** Missed more often than that, it waits for another day. */
const COMEBACKS = 2;
/** Questions a sitting may gain: a bad day must not make it endless. */
const EXTRAS = 10;

/**
 * The quiz after an answer. A missed sign comes back three questions later, and
 * the sign given in its place just before it, so that the two are told apart.
 * A question already to come on one of them is moved up rather than added.
 * `ask` makes one on a sign, or none when it has not been met.
 */
export function answerQuiz(quiz: Quiz, answer: string, ask: (id: string) => QuizItem | undefined): [Quiz, SignAnswer] {
  const { items, at } = quiz;
  const next = { ...quiz, answers: [...quiz.answers, answer] };
  const results = resultsOf(next);
  const result = results[at];
  const { id, correct, mistakenFor } = result;
  if (correct || results.filter((other) => other.id === id && !other.correct).length > COMEBACKS) return [next, result];

  const toCome = items.slice(at + 1);
  const full = items.filter((item) => item.extra).length >= EXTRAS;
  const comeBack = (sign: string, make: () => QuizItem | undefined): QuizItem[] => {
    const item = toCome.find((other) => other.id === sign) ?? (full ? undefined : make());
    return !item ? [] : toCome.includes(item) ? [item] : [{ ...item, extra: true }];
  };
  const back = [
    ...(mistakenFor ? comeBack(mistakenFor, () => ask(mistakenFor)) : []),
    ...comeBack(id, () => ({ ...items[at], options: items[at].options && shuffleArray(items[at].options) })),
  ];
  const others = toCome.filter((item) => !back.includes(item));
  next.items = [...items.slice(0, at + 1), ...others.slice(0, GAP), ...back, ...others.slice(GAP)];
  return [next, result];
}

/** The signs missed in a sitting, but for those answered right twice in a row since. */
export function toRedo(results: SignAnswer[]): Set<string> {
  const rights = new Map<string, number>();
  for (const { id, correct } of results) {
    if (!correct) rights.set(id, 0);
    else if (rights.has(id)) rights.set(id, rights.get(id)! + 1);
  }
  return new Set([...rights.keys()].filter((id) => rights.get(id)! < 2));
}
