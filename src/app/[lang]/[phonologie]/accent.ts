import type { AccentWord } from "@/data/ja/pitch-accent";
import { drawDrill, type DrillProgress } from "@/lib/drills";
import { pitchPattern, splitMora, type PitchPattern } from "@/lib/japanese";
import { kanaToRomaji } from "@/lib/kana";
import { KEYS, storageGet } from "@/lib/storage";
import { shuffleArray } from "@/lib/utils";

/** By the place of the drop: after the first mora, inside the word, after its last one, nowhere. */
export const PATTERNS: PitchPattern[] = ["atamadaka", "nakadaka", "odaka", "heiban"];

/** The particle that tells what the voice does once the word is over. */
export const PARTICLE = "が";

/** What a drawing is made from: a word of the lists, or one sense of a pair. */
export interface Accent {
  reading: string;
  downstep: number;
}

export const patternOf = ({ reading, downstep }: Accent) => pitchPattern(downstep, splitMora(reading).length);

const rank = (mora: number) => (mora === 1 ? "1re" : `${mora}e`);

/** The melody in words, for who does not see the drawing. `followed`: something is said after the word. */
export function melody({ reading, downstep }: Accent, followed: boolean): string {
  const last = splitMora(reading).length;
  if (downstep && (downstep < last || followed)) {
    const high = downstep < 3 ? `sur la ${rank(downstep)} more` : `de la 2e à la ${rank(downstep)} more`;
    return `voix haute ${high}, basse ${downstep === last ? "sur la particule" : "ensuite"}`;
  }
  return `voix haute à partir de la 2e more${followed ? ", particule comprise" : ""}`;
}

/** What would have been heard, the high morae in capitals: "ga-KU-SE-I". */
export function spell({ reading, downstep }: Accent): string {
  return splitMora(reading)
    .map((mora, i) => {
      const high = downstep === 1 ? i === 0 : i > 0 && (downstep === 0 || i < downstep);
      return high ? kanaToRomaji(mora).toUpperCase() : kanaToRomaji(mora);
    })
    .join("-");
}

// ── Questions ─────────────────────────────────────────────────────────

export interface AccentQuestion {
  word: AccentWord;
  /** The mora after which the voice is heard to fall, 0 for nowhere. */
  heard: number;
  options: number[];
}

export const SITTING_LENGTH = 10;

/** Most are the words with the fewest right answers. */
export function drawMixed(words: AccentWord[]): AccentQuestion[] {
  const progress = storageGet<DrillProgress>(KEYS.accentDrillProgress, {});
  return ask(drawDrill(words, ({ term }) => progress[term], SITTING_LENGTH));
}

/** The same words, in another order. */
export const askAgain = (questions: AccentQuestion[]) => ask(shuffleArray(questions.map(({ word }) => word)));

/**
 * A word is played alone, where a drop after its last mora cannot be heard: a
 * 尾高 word and a 平板 one have the same melody. So the places to choose from
 * stop before the last mora, and "nowhere" is the right answer for both.
 */
const ask = (words: AccentWord[]): AccentQuestion[] =>
  words.map((word) => {
    const last = splitMora(word.reading).length;
    return {
      word,
      heard: word.downstep < last ? word.downstep : 0,
      options: [...Array.from({ length: last - 1 }, (_, i) => i + 1), 0],
    };
  });
