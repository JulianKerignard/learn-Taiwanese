import { count } from "@/lib/french";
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
  /** The same, short enough to stand under the sign in its square. */
  caption?: string;
  /** What helps to remember it. */
  note?: string | null;
}

export const scoreLine = (mastery: KanaMastery | undefined): string =>
  mastery?.seen ? `${count(mastery.correct, "bonne réponse", "bonnes réponses")} sur ${mastery.seen}` : "Pas encore travaillé";

/** A question as SignQuiz asks it, whichever course it comes from. */
export interface QuizItem {
  /** The sign the answer counts for. */
  id: string;
  /** Written in the question's square once it is over. */
  sign: string;
  title: string;
  show: QuizSubject;
  /** Null when the answer is typed: `accepts` then tells whether it is right. */
  options: QuizOption[] | null;
  /** The id of the right option. */
  right: string;
  accepts?: (typed: string) => boolean;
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

/** A list of questions under way, one mark per question answered. */
export interface Quiz {
  items: QuizItem[];
  marks: boolean[];
}

export interface QuizResult {
  id: string;
  correct: boolean;
}

export const resultsOf = ({ items, marks }: Quiz): QuizResult[] => marks.map((correct, i) => ({ id: items[i].id, correct }));
