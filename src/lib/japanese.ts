// Japanese script and phonology primitives.
//
// The important difference from Mandarin: a reading does NOT map one syllable per
// character. 漢字 is two kanji for three mora (かん・じ), and 今日 reads きょう as a
// unit that cannot be split per character at all. So furigana placement is data,
// never something to compute from the characters — see toSegments below.

import type { Segment, VocabularyItem } from "@/types";

// ── Script detection ──────────────────────────────────────────────────

const HIRAGANA = /[ぁ-ゖゝ-ゟ]/;
const KATAKANA = /[ァ-ヺヽ-ヿㇰ-ㇿ]/;
const KANJI = /[一-鿿㐀-䶿豈-﫿]/;
const JAPANESE = /[ぁ-ゖァ-ヺ一-鿿㐀-䶿ー々]/;

export const isKana = (char: string) => HIRAGANA.test(char) || KATAKANA.test(char) || char === "ー";
export const isKanji = (char: string) => KANJI.test(char);

/** True when the text contains any Japanese script (used to decide TTS and ruby). */
export const hasJapanese = (text: string) => JAPANESE.test(text);

export const hasKanji = (text: string) => [...text].some(isKanji);

// ── Mora ──────────────────────────────────────────────────────────────

// Small kana bind to the preceding mora: きょ is one mora, not two.
const SMALL_KANA = new Set([
  "ゃ", "ゅ", "ょ", "ぁ", "ぃ", "ぅ", "ぇ", "ぉ", "ゎ",
  "ャ", "ュ", "ョ", "ァ", "ィ", "ゥ", "ェ", "ォ", "ヮ",
]);

/**
 * Splits a kana reading into mora. ん, っ and ー each count as their own mora —
 * that is what the pitch accent is counted on.
 */
export function splitMora(kana: string): string[] {
  const mora: string[] = [];
  for (const char of kana) {
    if (SMALL_KANA.has(char) && mora.length > 0) {
      mora[mora.length - 1] += char;
    } else {
      mora.push(char);
    }
  }
  return mora;
}

export const countMora = (kana: string) => splitMora(kana).length;

// ── Pitch accent ──────────────────────────────────────────────────────

export type PitchPattern = "heiban" | "atamadaka" | "nakadaka" | "odaka";

export const PITCH_LABELS: Record<PitchPattern, { ja: string; fr: string }> = {
  heiban: { ja: "平板", fr: "Plat" },
  atamadaka: { ja: "頭高", fr: "Aigu initial" },
  nakadaka: { ja: "中高", fr: "Aigu médian" },
  odaka: { ja: "尾高", fr: "Aigu final" },
};

/**
 * A Japanese word carries at most one downstep. Its position is the whole accent:
 * 0 means no downstep (heiban), 1 means the drop happens after the first mora
 * (atamadaka), and a downstep on the last mora is only audible on the particle
 * that follows (odaka) — which is why odaka and heiban sound identical alone.
 */
export function pitchPattern(downstep: number, moraCount: number): PitchPattern {
  if (downstep <= 0) return "heiban";
  if (downstep === 1) return "atamadaka";
  if (downstep >= moraCount) return "odaka";
  return "nakadaka";
}

// ── Furigana segmentation ─────────────────────────────────────────────

const KANJI_RUN = /([々〇一-鿿㐀-䶿]+)/;

/**
 * Furigana for a word that only comes with its whole reading. The kana it is
 * written with are found again in the reading, and what lies between them goes
 * to the kanji: 振り仮名, ふりがな. Null when they do not match, as for a kanji
 * with two readings (四, し・よん).
 */
export function furigana(term: string, reading: string): Segment[] | null {
  const parts = term.split(KANJI_RUN);
  if (parts.length === 1) return null;
  const pattern = parts.map((part, i) => (i % 2 ? "([^・]+?)" : part.replace(/[\\^$.*+?()[\]{}|]/g, "\\$&"))).join("");
  const found = reading.match(new RegExp(`^${pattern}$`));
  return found && parts.map((text, i) => (i % 2 ? { text, reading: found[(i + 1) / 2] } : { text })).filter(({ text }) => text);
}

/**
 * The ruby segments of a word. The corpus's own always win: they alone say where
 * a reading falls inside a run of kanji. Without them each run takes its reading
 * whole, or the whole word does when the two do not match. Never a guess per
 * character, which would misplace most of them.
 */
export function toSegments(item: Pick<VocabularyItem, "term" | "reading" | "segments">): Segment[] {
  if (item.segments?.length) return item.segments;
  if (!hasKanji(item.term)) return [{ text: item.term }];
  return furigana(item.term, item.reading) ?? [{ text: item.term, reading: item.reading }];
}

// ── Collation ─────────────────────────────────────────────────────────

/** Gojūon ordering comes free from ICU — no hand-rolled table needed. */
export const japaneseCollator = new Intl.Collator("ja", { sensitivity: "base" });
