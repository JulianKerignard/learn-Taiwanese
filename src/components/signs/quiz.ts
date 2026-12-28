import { count } from "@/lib/french";
import { normalizeAnswer } from "@/lib/kana";
import type { KanaMastery } from "@/types/kana";
import type { Segment } from "@/types";

/** What both courses keep per sign: Kana.id, or the kanji itself, to its mastery. */
export type SignProgress = Record<string, KanaMastery>;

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

export interface QuizResult {
  id: string;
  correct: boolean;
}

export const resultsOf = ({ items, answers }: Quiz): QuizResult[] =>
  answers.map((answer, i) => ({ id: items[i].id, correct: isRight(items[i], answer) }));

/**
 * The signs missed in a sitting, but for those answered right twice in a row
 * since: these wait for days, all the others are due tomorrow.
 */
export const toRedo = (results: QuizResult[], progress: SignProgress): Set<string> =>
  new Set(results.filter(({ id, correct }) => !correct && !(progress[id]?.box > 1)).map(({ id }) => id));
