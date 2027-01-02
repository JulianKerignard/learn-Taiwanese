// The kana reading course: its signs, its lessons and its multiple choices.
//
// Pure functions only — no React, no storage. The rest of the course is in
// three modules, all to be had from here: how kana are read and typed
// (kana-reading.ts), how well a sign is known and when it comes back
// (mastery.ts, shared with the kanji), and the session of the day
// (kana-session.ts).

import { acceptedAnswers, splitKana } from "@/lib/kana-reading";
import { shuffleArray } from "@/lib/utils";
import type { Kana, KanaLesson, KanaWord } from "@/types/kana";

export * from "@/lib/kana-reading";
export * from "@/lib/kana-session";
export * from "@/lib/mastery";

// ── Lookup ────────────────────────────────────────────────────────────

export function kanaIndex(kana: Kana[]): Map<string, Kana> {
  return new Map(kana.map((k) => [k.char, k]));
}

export function lessonOf(lessons: KanaLesson[], kanaId: string): KanaLesson | undefined {
  return lessons.find((lesson) => lesson.kana.includes(kanaId));
}

/** Ids introduced by every lesson up to and including `lessonId`, in learning order. */
export function kanaIdsThrough(lessons: KanaLesson[], lessonId: string): Set<string> {
  const end = lessons.findIndex((lesson) => lesson.id === lessonId);
  return new Set(lessons.slice(0, end + 1).flatMap((lesson) => lesson.kana));
}

/** The syllables of a lesson written on one line of `squares`: what the home page prints, and says. */
export function lessonLine(lesson: KanaLesson, kana: Kana[], squares: number): string {
  let line = "";
  for (const id of lesson.kana) {
    const sign = kana.find((k) => k.id === id);
    if (!sign || sign.group === "special") continue;
    if ([...line, ...sign.char].length > squares) break;
    line += sign.char;
  }
  return line;
}

/** The kana ids a term is written with, or null if one unit is not a taught sign. */
export function wordKanaIds(term: string, index: Map<string, Kana>): string[] | null {
  const ids: string[] = [];
  for (const unit of splitKana(term)) {
    const k = index.get(unit);
    if (!k) return null;
    ids.push(k.id);
  }
  return ids;
}

/** Words the learner can read with only the signs in `knownIds`. */
export function readableWords(words: KanaWord[], knownIds: Set<string>, kana: Kana[]): KanaWord[] {
  const index = kanaIndex(kana);
  return words.filter((word) => {
    const ids = wordKanaIds(word.term, index);
    return ids !== null && ids.every((id) => knownIds.has(id));
  });
}

// ── Multiple choice ───────────────────────────────────────────────────

/**
 * `count` choices including `target`, in random order. Distractors are drawn
 * from `pool` by how likely they are to be mistaken for the target: declared
 * confusables, then the same row (か vs き), then the same group, then the same
 * script. No two options share a character or an accepted rōmaji — ぢ next to
 * じ would be two right answers, and so would ヂ next to ディ (ヂ accepts "di"),
 * チ next to ティ ("ti") or お next to を ("o").
 */
export function buildOptions(target: Kana, pool: Kana[], count: number, rand: () => number): Kana[] {
  const others = pool.filter((k) => k.id !== target.id);
  const confusables = new Set(target.confusables ?? []);
  const tiers = [
    others.filter((k) => confusables.has(k.id)),
    others.filter((k) => !confusables.has(k.id) && k.script === target.script && k.row === target.row),
    others.filter(
      (k) => !confusables.has(k.id) && k.script === target.script && k.row !== target.row && k.group === target.group
    ),
    others.filter((k) => !confusables.has(k.id) && k.script === target.script && k.group !== target.group),
    others.filter((k) => !confusables.has(k.id) && k.script !== target.script),
  ];

  const chosen: Kana[] = [target];
  const chars = new Set([target.char]);
  const romaji = new Set(acceptedAnswers(target));
  for (const k of tiers.flatMap((tier) => shuffleArray(tier, rand))) {
    if (chosen.length >= count) break;
    const own = acceptedAnswers(k);
    if (chars.has(k.char) || own.some((r) => romaji.has(r))) continue;
    chosen.push(k);
    chars.add(k.char);
    own.forEach((r) => romaji.add(r));
  }
  return shuffleArray(chosen, rand);
}
