import type { TonePair, TonePairWord } from "@/data/zh/tone-pairs";
import { drawDrill, isAcquired, type DrillProgress, type Tries } from "@/lib/drills";
import { count } from "@/lib/french";
import { KEYS, storageGet } from "@/lib/storage";
import { shuffleArray } from "@/lib/utils";

/** The four tones, then the neutral one (0): the order of every table here. */
export const TONES = [1, 2, 3, 4, 0] as const;

const NAMES = ["ton neutre", "1er ton", "2e ton", "3e ton", "4e ton"];

export const TONE_TEXT = ["text-tone-neutral", "text-tone-1", "text-tone-2", "text-tone-3", "text-tone-4"];

export const toneName = (tone: number) => NAMES[tone];

/** "1er ton puis 4e ton". */
export const pairName = ({ tone1, tone2 }: TonePair) => `${NAMES[tone1]} puis ${NAMES[tone2]}`;

export const pairTones = ({ tone1, tone2 }: TonePair) => [tone1, tone2];

// ── Progress ──────────────────────────────────────────────────────────

/** By TonePair.id. */
export type ToneProgress = DrillProgress;

export const readToneProgress = () => storageGet<ToneProgress>(KEYS.toneDrillProgress, {});

export { isAcquired };

/** "2 bonnes réponses sur 5". */
export const scoreOf = ({ correct, total }: Tries) => `${count(correct, "bonne réponse", "bonnes réponses")} sur ${total}`;

// ── Questions ─────────────────────────────────────────────────────────

export interface ToneQuestion {
  /** "melody": a word is heard, find its melody. "word": a melody is shown, find the word that has it. */
  find: "melody" | "word";
  pair: TonePair;
  word: TonePairWord;
  options: { pair: TonePair; word: TonePairWord }[];
}

export const SITTING_LENGTH = 10;

/** 3 + 3 is said 2 + 3: offered together, no ear can tell them apart. */
const saidLike = (pair: TonePair) => (pair.tone1 === 3 && pair.tone2 === 3 ? "2-3" : pair.id);

/** Pairs with one tone in common: a word told by its first syllable alone would leave the second unheard. */
const neighbours = (pair: TonePair, pairs: TonePair[]) =>
  shuffleArray(
    pairs.filter((p) => saidLike(p) !== saidLike(pair) && (p.tone1 === pair.tone1 || p.tone2 === pair.tone2))
  ).filter((p, i, all) => all.findIndex((other) => saidLike(other) === saidLike(p)) === i);

const anyWord = (pair: TonePair) => shuffleArray(pair.words)[0];

function ask(pair: TonePair, word: TonePairWord, pairs: TonePair[], place: number): ToneQuestion {
  const others = neighbours(pair, pairs).slice(0, 3);
  return {
    find: place % 3 === 2 ? "word" : "melody",
    pair,
    word,
    options: shuffleArray([{ pair, word }, ...others.map((p) => ({ pair: p, word: anyWord(p) }))]),
  };
}

/** A word from ten pairs, most of them those with the fewest right answers. */
export function drawMixed(pairs: TonePair[]): ToneQuestion[] {
  const progress = readToneProgress();
  return drawDrill(pairs, ({ id }) => progress[id], SITTING_LENGTH).map((pair, i) => ask(pair, anyWord(pair), pairs, i));
}

/** One pair among those it is mistaken for: asked alone, its answer would be known in advance. */
export function drawPair(pair: TonePair, pairs: TonePair[]): ToneQuestion[] {
  const own = shuffleArray(pair.words).slice(0, SITTING_LENGTH / 2);
  const others = neighbours(pair, pairs).slice(0, SITTING_LENGTH - own.length);
  return shuffleArray([
    ...own.map((word) => ({ pair, word })),
    ...others.map((p) => ({ pair: p, word: anyWord(p) })),
  ]).map((asked, i) => ask(asked.pair, asked.word, pairs, i));
}

/** The same questions, in another order. */
export const askAgain = (questions: ToneQuestion[]): ToneQuestion[] =>
  shuffleArray(questions).map((question) => ({ ...question, options: shuffleArray(question.options) }));
