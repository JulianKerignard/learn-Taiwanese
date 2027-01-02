// The kanji course: which kanji a unit introduces, example words, choices.
//
// Pure functions only — no React, no storage — so the validator derives the
// lessons exactly as the page does. How well a kanji is known and when it comes
// back is in src/lib/mastery.ts, keyed by the character.

import { isKanji } from "@/lib/japanese";
import { toHiragana } from "@/lib/kana-reading";
import { shuffleArray } from "@/lib/utils";
import type { VocabularyItem } from "@/types";
import type { Kanji, KanjiExample, KanjiLesson } from "@/types/kanji";

/** What the derivation needs from a course unit — CourseUnit fits, and so does a lighter projection. */
export interface KanjiSourceUnit {
  id: string;
  number: number;
  title: string;
  vocabulary: Pick<VocabularyItem, "term" | "reading" | "romanization" | "french">[];
}

// ── Lookup ────────────────────────────────────────────────────────────

export function kanjiIndex(list: Kanji[]): Map<string, Kanji> {
  return new Map(list.map((k) => [k.char, k]));
}

/** The distinct kanji of a term, in order of appearance: 日本語 → 日, 本, 語. Kana and 々 are skipped. */
export function kanjiOf(term: string): string[] {
  return [...new Set([...term].filter(isKanji))];
}

// ── Lessons ───────────────────────────────────────────────────────────

const byNumber = <T extends { number: number }>(units: T[]): T[] =>
  [...units].sort((a, b) => a.number - b.number);

/**
 * One lesson per unit that introduces kanji. A kanji belongs to the first unit,
 * in path order (unit NUMBER, not id), whose vocabulary writes it. Chars absent
 * from `index` are left out: the page cannot teach a kanji it has no entry for,
 * and the validator reports them.
 */
export function deriveKanjiLessons(
  units: KanjiSourceUnit[],
  levelOf: (unitId: string) => number,
  index: Map<string, Kanji>
): KanjiLesson[] {
  const seen = new Set<string>();
  const lessons: KanjiLesson[] = [];
  for (const unit of byNumber(units)) {
    const fresh: string[] = [];
    for (const item of unit.vocabulary) {
      for (const char of kanjiOf(item.term)) {
        if (seen.has(char) || !index.has(char)) continue;
        seen.add(char);
        fresh.push(char);
      }
    }
    if (fresh.length === 0) continue;
    lessons.push({
      unitId: unit.id,
      unitNumber: unit.number,
      unitTitle: unit.title,
      level: levelOf(unit.id),
      kanji: fresh,
    });
  }
  return lessons;
}

/**
 * Course words that write `char`, in the order the path teaches them: a learner
 * meets 食べる long before 定食. Within a unit, the shortest first: a two-character
 * word shows the kanji better than a set phrase. A term taught twice counts
 * once, at its first unit.
 */
export function examplesFor(char: string, units: KanjiSourceUnit[], limit: number): KanjiExample[] {
  const found = new Map<string, KanjiExample>();
  for (const unit of byNumber(units)) {
    const own = unit.vocabulary
      .filter(({ term }) => term.includes(char))
      .sort((a, b) => [...a.term].length - [...b.term].length);
    for (const { term, reading, romanization, french } of own) {
      if (!found.has(term)) found.set(term, { term, reading, romanization, french, unitId: unit.id });
    }
  }
  return [...found.values()].slice(0, limit);
}

// ── Multiple choice ───────────────────────────────────────────────────

export type KanjiQuizKind = "meaning" | "reading";

/** "た.べる" → "たべる", "ジッ" → "じっ": every reading as it would be heard. */
export function kanjiReadings(k: Kanji): string[] {
  return [...new Set([...k.onyomi, ...k.kunyomi].map((r) => toHiragana(r.replace(/[.-]/g, ""))))];
}

/**
 * "froid (temps)" and "froid" are one answer, and so are "s'égarer" and
 * "égarer": compared without the parenthesis, case, accents or a leading
 * reflexive pronoun. Falls back to the whole meaning when the parenthesis is
 * all there is, so no answer ever reduces to "".
 */
function meaningKey(meaning: string): string {
  const fold = (text: string) =>
    text
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .toLowerCase()
      .replace(/[’]/g, "'")
      .replace(/^(se |s')/, "")
      .trim();
  return fold(meaning.replace(/\(.*?\)/g, "").trim()) || fold(meaning);
}

/**
 * `count` choices including `target`, in random order. Distractors come from
 * the same JLPT level first, then the neighbouring ones, then anything — a N1
 * kanji among N5 ones is too easy to rule out. No two options share a meaning
 * (kind "meaning") or a reading (kind "reading"): 冷 next to 寒 would be two
 * right answers to "froid", 橋 next to 箸 two right answers to "はし".
 */
export function buildKanjiOptions(
  target: Kanji,
  pool: Kanji[],
  count: number,
  rand: () => number,
  kind: KanjiQuizKind = "meaning"
): Kanji[] {
  const answers = (k: Kanji) => (kind === "meaning" ? k.meanings.map(meaningKey) : kanjiReadings(k));
  const others = [...kanjiIndex(pool).values()].filter((k) => k.char !== target.char);
  const distance = (k: Kanji) => Math.abs(k.jlpt - target.jlpt);
  const tiers = [
    others.filter((k) => distance(k) === 0),
    others.filter((k) => distance(k) === 1),
    others.filter((k) => distance(k) > 1),
  ];

  const chosen: Kanji[] = [target];
  const taken = new Set(answers(target));
  for (const k of tiers.flatMap((tier) => shuffleArray(tier, rand))) {
    if (chosen.length >= count) break;
    const own = answers(k);
    if (own.length === 0 || own.some((a) => taken.has(a))) continue;
    chosen.push(k);
    own.forEach((a) => taken.add(a));
  }
  return shuffleArray(chosen, rand);
}
