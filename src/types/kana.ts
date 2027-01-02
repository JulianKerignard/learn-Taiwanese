/**
 * The kana reading course — learning to read hiragana and katakana before the
 * course path asks the learner to read anything.
 *
 * Shared contract between the data (src/data/ja/kana.ts), the pure logic
 * (src/lib/kana.ts and the modules it gathers) and the page (src/app/[lang]/kana/).
 */

export type KanaScript = "hiragana" | "katakana";

/**
 * - basic:    the 46 signs of the gojūon table (あ … ん / ア … ン)
 * - dakuten:  the 25 voiced and half-voiced signs (が … ぽ)
 * - yoon:     the 33 contracted sounds (きゃ … ぴょ)
 * - extended: katakana-only combinations for foreign sounds (ファ, ティ, ヴァ…)
 * - special:  marks that are not syllables of their own — small っ/ッ (doubled
 *             consonant) and ー (long vowel, katakana). Their `romaji` is a
 *             description key ("sokuon", "chouon"), not a sound.
 */
export type KanaGroup = "basic" | "dakuten" | "yoon" | "extended" | "special";

export interface Kana {
  /** Stable id, never shown: "h-ka", "k-kya", "k-fa". Script prefix + rōmaji. */
  id: string;
  script: KanaScript;
  /** One sign, or two for a yōon / extended combination: "か", "きゃ", "ファ". */
  char: string;
  /** Modified Hepburn, lowercase: "shi", "chi", "tsu", "fu", "ji", "n", "wo". */
  romaji: string;
  group: KanaGroup;
  /** Row of the table the sign belongs to, as its first sign's rōmaji: "a", "ka", "ga", "kya". */
  row: string;
  /** French mnemonic describing the shape. Required for basic signs. */
  mnemonic?: string;
  /** Ids of signs that are easily mistaken for this one (シ/ツ, ソ/ン, ぬ/め). */
  confusables?: string[];
}

export interface KanaLesson {
  /** "h-01" … ; order of the array is the learning order. */
  id: string;
  script: KanaScript;
  /** French: "Les voyelles", "La ligne か". */
  title: string;
  /** Short French introduction (1–3 sentences): what is new, what to watch for. */
  intro: string;
  /** Ids of the signs this lesson introduces. */
  kana: string[];
}

export interface KanaWord {
  /** Written entirely in kana (may include っ/ッ and ー). */
  term: string;
  romaji: string;
  french: string;
}

/** Per-sign mastery, stored under KEYS.kanaProgress keyed by Kana.id. */
export interface KanaMastery {
  /** Leitner box, from 0 (new or just missed): see src/lib/mastery.ts. */
  box: number;
  seen: number;
  correct: number;
  /** ms timestamp of the last answer. */
  lastSeen: number;
  /** ms timestamp from which it is to be asked again. Absent from progress stored by an older version. */
  due?: number;
}

export type KanaProgress = Record<string, KanaMastery>;

/** One day of the daily kana session, keyed by local day "YYYY-MM-DD". */
export interface KanaDay {
  /** Seconds actually spent in the session that day. */
  seconds: number;
  /** Answers given that day (reviews and new signs). */
  answers: number;
  /** Signs met for the first time that day. */
  learned: number;
  /** The planned session was finished. */
  done: boolean;
}

/** The daily session's settings and history, stored under KEYS.kanaDaily. */
export interface KanaDaily {
  /** Daily goal chosen by the learner. */
  minutes: 15 | 30;
  days: Record<string, KanaDay>;
}
