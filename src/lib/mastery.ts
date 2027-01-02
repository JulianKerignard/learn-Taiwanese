// How well a sign is known, and when it comes back: one Leitner box per sign,
// for the kana and the kanji alike. Pure functions: no React, no storage.

import type { KanaMastery } from "@/types/kana";

/** What a course keeps per sign: Kana.id, or the kanji itself, to its mastery. */
export type SignProgress = Record<string, KanaMastery>;

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Days a sign waits in each box. Two weeks at most would be enough to know
 * 200 kana, but 640 kanji would then bring 50 reviews a day for ever, and leave
 * no room for new ones.
 */
export const REVIEW_INTERVAL_DAYS = [0, 1, 2, 4, 7, 14, 30, 60] as const;
export const MAX_BOX = REVIEW_INTERVAL_DAYS.length - 1;
/** Found again on a third day: enough to call a sign read, not yet automatic. */
export const MASTERED_BOX = 3;

/**
 * A few hours of slack: a sign answered at 20:00 yesterday is due at 16:00
 * today, so a learner who practises in the afternoon is not a day behind.
 */
const DUE_SLACK_MS = 4 * 60 * 60 * 1000;

const waitOf = (box: number) => (box === 0 ? 0 : REVIEW_INTERVAL_DAYS[box] * DAY_MS - DUE_SLACK_MS);

/** Stored progress is user data: a box outside 0..MAX_BOX (or NaN) is brought back in. */
function clampBox(box: number | undefined): number {
  return Number.isFinite(box) ? Math.max(0, Math.min(MAX_BOX, Math.floor(box!))) : 0;
}

/** When a sign is to be asked again. Progress from before `due` was stored counts from the last answer. */
export const dueAt = (m: KanaMastery): number =>
  Number.isFinite(m.due) ? m.due! : m.lastSeen + waitOf(clampBox(m.box));

/**
 * Up one box on a right answer, but only once the sign is due: five right
 * answers in ten minutes show that it was just seen, not that it will still be
 * known in two weeks. Before that, a right answer changes neither the box nor
 * the day it comes back. A wrong one always goes back to box 0, to be asked
 * again at once: simulated over 240 days, falling two or three boxes only saves
 * a question or two a day, and leaves more signs called known that are not.
 */
export function nextBox(m: KanaMastery | undefined, correct: boolean, now: number): KanaMastery {
  const before = m ?? { box: 0, seen: 0, correct: 0, lastSeen: 0 };
  const held = clampBox(before.box);
  const ripe = dueAt(before) <= now;
  const box = !correct ? 0 : ripe ? Math.min(MAX_BOX, held + 1) : held;
  return {
    box,
    seen: before.seen + 1,
    correct: before.correct + (correct ? 1 : 0),
    lastSeen: now,
    due: correct && !ripe ? dueAt(before) : now + waitOf(box),
  };
}

/**
 * A sign given as the answer to another: ソ for ン. It was not the one asked, so
 * it only loses a box, which it wins back as soon as it is answered right.
 */
export const mixedUp = (m: KanaMastery, now: number): KanaMastery => ({
  ...m,
  box: Math.max(0, clampBox(m.box) - 1),
  lastSeen: now,
  due: now,
});

/** An answer, as the mastery takes it. */
export interface SignAnswer {
  id: string;
  correct: boolean;
  /** The sign given in its place, when there is one: ソ for ン. */
  mistakenFor?: string;
}

/** The progress after an answer. */
export function recordSign(progress: SignProgress, { id, correct, mistakenFor }: SignAnswer, now: number): SignProgress {
  const next = { ...progress, [id]: nextBox(progress[id], correct, now) };
  // A sign never met, offered to fill the choices, cannot be forgotten.
  if (mistakenFor && isMet(progress[mistakenFor])) next[mistakenFor] = mixedUp(progress[mistakenFor], now);
  return next;
}

// ── What is known ─────────────────────────────────────────────────────

/** Answered at least once. */
export const isMet = (m: KanaMastery | undefined): m is KanaMastery => (m?.seen ?? 0) > 0;

export const isMastered = (m: KanaMastery | undefined): boolean => (m?.box ?? 0) >= MASTERED_BOX;

export const allMet = (ids: string[], progress: SignProgress): boolean => ids.every((id) => isMet(progress[id]));

export const allMastered = (ids: string[], progress: SignProgress): boolean => ids.every((id) => isMastered(progress[id]));

// ── What to ask ───────────────────────────────────────────────────────

/** Signs already met whose review is due, the weakest and most overdue first. */
export function dueSigns(progress: SignProgress, now: number): string[] {
  return Object.entries(progress)
    .filter(([, m]) => isMet(m) && dueAt(m) <= now)
    .sort(([, a], [, b]) => clampBox(a.box) - clampBox(b.box) || dueAt(a) - dueAt(b))
    .map(([id]) => id);
}

/** How many signs already met, kana or kanji, are to be reviewed now. */
export const countDueSigns = (progress: SignProgress, now: number): number => dueSigns(progress, now).length;

/**
 * Weighted draw without replacement. Low boxes weigh the most (box 0 is 64
 * times the last one), and within that the signs answered longest ago are
 * favoured — by rank, not by elapsed time, so no clock is needed and a sign just
 * answered is the least likely to come straight back.
 *
 * `rand` is injected: the caller owns the randomness (lint forbids it in
 * render), and a seeded one makes the draw reproducible.
 */
export function pickSigns(ids: string[], progress: SignProgress, count: number, rand: () => number): string[] {
  const unique = [...new Set(ids)];
  // Rank the distinct answer times, not the signs: signs answered at the same
  // moment — typically never, lastSeen 0 — share a rank, so a fresh lesson's
  // signs weigh the same instead of favouring whichever comes first.
  const lastSeen = (id: string) => progress[id]?.lastSeen ?? 0;
  const times = [...new Set(unique.map(lastSeen))].sort((a, b) => a - b);
  const rankOf = new Map(times.map((time, rank) => [time, rank]));
  const staleness = (id: string) => (times.length > 1 ? 1 - rankOf.get(lastSeen(id))! / (times.length - 1) : 1);

  const candidates = unique.map((id) => ({
    id,
    weight: (MAX_BOX + 1 - clampBox(progress[id]?.box)) ** 2 * (0.5 + staleness(id)),
  }));

  const picked: string[] = [];
  while (picked.length < count && candidates.length > 0) {
    const total = candidates.reduce((sum, c) => sum + c.weight, 0);
    let target = rand() * total;
    let index = candidates.findIndex((c) => (target -= c.weight) < 0);
    if (index === -1) index = candidates.length - 1;
    picked.push(candidates[index].id);
    candidates.splice(index, 1);
  }
  return picked;
}

/** Draws `count` signs, going round again when there are fewer, never the same twice in a row. */
export function drawSigns(ids: string[], progress: SignProgress, count: number, rand: () => number): string[] {
  const out: string[] = [];
  while (ids.length > 0 && out.length < count) {
    const round = pickSigns(ids, progress, count - out.length, rand);
    if (round.length > 1 && round[0] === out.at(-1)) [round[0], round[1]] = [round[1], round[0]];
    out.push(...round);
  }
  return out;
}
