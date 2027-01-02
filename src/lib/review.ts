// The plan of a review sitting, and what an answer changes in the store. No UI.

import { isLeech, isNewCard } from "@/lib/cards";
import { senses } from "@/lib/french";
import { Rating, type Grade } from "@/lib/fsrs";
import { calculateXP, checkAchievements, recordXpEvent } from "@/lib/gamification";
import {
  addStudyTime,
  getCards,
  getGamification,
  saveGamification,
  saveProgress,
  stampDay,
  getProgress,
  upsertCard,
} from "@/lib/storage";
import { shuffleArray } from "@/lib/utils";
import type { Achievement, ReviewMode, SM2Card, SM2Grade } from "@/types";

/** One screen of a sitting. A new word is met before it is asked; so is one that keeps being forgotten. */
export type Step =
  | { kind: "meet"; card: SM2Card }
  /** `again`: already asked in this sitting. */
  | { kind: "ask"; card: SM2Card; mode: ReviewMode; again?: boolean };

// ── How a word is asked ───────────────────────────────────────────────

/** From the easiest question to the hardest: two to pick an answer from, then two to produce it. */
const LADDER: ReviewMode[] = ["recognize", "listening", "recall", "writing"];

/**
 * The memory, in days, each rung asks for. A word known each time climbs one
 * rung per review (2, 11, 44 days); one forgotten loses enough to fall back
 * about one. Nothing to store: the card says where it stands.
 */
const CLIMB = [1, 5, 30];
const FIRM = CLIMB[1];

const stability = (card: SM2Card) => card.fsrs?.stability ?? card.interval;

/** The characters a learner traces for one card, at most: past them, finding the word is exercise enough. */
const TRACEABLE = 4;

/** Recognised while it is fragile, produced once it holds. */
export function modeFor(card: SM2Card): ReviewMode {
  if (isNewCard(card)) return "recognize";
  const mode = LADDER[CLIMB.filter((days) => stability(card) >= days).length];
  // At the top, said one time and traced the next; too long to trace, always said.
  const traced = [...card.front].length <= TRACEABLE && card.repetitions % 2 === 0;
  return mode === "writing" && !traced ? "recall" : mode;
}

/** The question before this one on the ladder. */
const easier = (mode: ReviewMode): ReviewMode => LADDER[Math.max(0, LADDER.indexOf(mode) - 1)];

/** To be shown before it is asked. A word often forgotten that holds again is asked like any other. */
const toMeet = (card: SM2Card) => isNewCard(card) || (isLeech(card) && stability(card) < FIRM);

// ── The order of the screens ──────────────────────────────────────────

/** How many screens go by between seeing a word and being asked it: enough to have to remember it. */
const GAP = 4;

/** The cards of the day, in screens: a word to meet is shown, then asked a little later. */
export function planSitting(queue: SM2Card[]): Step[] {
  const steps: Step[] = [];
  const waiting: { step: Step; from: number }[] = [];
  for (const card of queue) {
    while (waiting[0]?.from <= steps.length) steps.push(waiting.shift()!.step);
    const ask: Step = { kind: "ask", card, mode: modeFor(card) };
    if (toMeet(card)) {
      steps.push({ kind: "meet", card });
      waiting.push({ step: ask, from: steps.length + GAP });
    } else {
      steps.push(ask);
    }
  }
  return keepApart([...steps, ...waiting.map(({ step }) => step)]);
}

/** From `start` on, puts another word between two that are easily confused: one would answer for the other. */
function keepApart(steps: Step[], start = 1): Step[] {
  const out = [...steps];
  for (let i = start; i < out.length; i++) {
    const last = out[i - 1].card;
    if (!confusable(last, out[i].card)) continue;
    const j = out.findIndex(
      ({ card }, k) => k > i && !confusable(last, card) && !out.slice(Math.max(0, i - GAP), k).some((s) => s.card.id === card.id)
    );
    if (j > 0) out.splice(i, 0, ...out.splice(j, 1));
  }
  return out;
}

/**
 * The sitting once the card at `at` has to come back: last, and one rung easier
 * if it was missed. `known` are the cards already found, as they now stand: near
 * the end of a sitting, some are asked once more so that the word has to be
 * remembered, not read off the screen before.
 */
export function bringBack(steps: Step[], at: number, next: SM2Card, missed: boolean, known: SM2Card[]): Step[] {
  const done = steps.slice(0, at + 1);
  const rest = steps.slice(at + 1);
  const step = steps[at];
  const mode = step.kind === "ask" ? step.mode : "recognize";

  const order = done.map(({ card }) => card.id);
  const between = known
    .filter((card) => card.id !== next.id && !confusable(card, next) && !rest.some((s) => s.card.id === card.id))
    .sort((a, b) => order.lastIndexOf(a.id) - order.lastIndexOf(b.id))
    .slice(0, Math.max(0, GAP - 1 - rest.length))
    .map((card): Step => ({ kind: "ask", card, mode: modeFor(card), again: true }));

  // Forgotten once too often: looked at closely now, if it was not before the question.
  const look: Step[] = missed && toMeet(next) && !done.some((s) => s.kind === "meet" && s.card.id === next.id) ? [{ kind: "meet", card: next }] : [];
  const back: Step = { kind: "ask", card: next, mode: missed ? easier(mode) : mode, again: true };
  return keepApart([...done, ...look, ...rest, ...between, back], at + 1 + look.length);
}

// ── Words that look or sound alike ────────────────────────────────────

const sound = (card: SM2Card) => (card.reading || card.romanization).replace(/\s/g, "").toLowerCase();

/** The sound without its tones: 買 and 賣 are one. */
const toneless = (card: SM2Card) => card.romanization.normalize("NFD").toLowerCase().replace(/[^a-z]/g, "");

/** Kanji or hanzi only: nearly every Japanese verb shares a kana with the next. */
const characters = (card: SM2Card) => [...new Set(card.front.match(/\p{Script=Han}/gu))];

/** Letters to change, add or drop to turn one into the other. */
function edits(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const above = row;
    row = [i];
    for (let j = 1; j <= b.length; j++) row[j] = Math.min(above[j] + 1, row[j - 1] + 1, above[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  }
  return row[b.length];
}

/** How easily two words are taken for each other, 0 to 1: the characters they share, or their sound. */
function likeness(a: SM2Card, b: SM2Card): number {
  const [x, y] = [characters(a), characters(b)];
  const seen = x.length && y.length ? (2 * x.filter((c) => y.includes(c)).length) / (x.length + y.length) : 0;
  const [s, t] = [toneless(a), toneless(b)];
  const heard = s && t ? 1 - edits(s, t) / Math.max(s.length, t.length) : 0;
  return Math.max(seen, heard);
}

/** Half their characters, or nearly their whole sound. */
const confusable = (a: SM2Card, b: SM2Card) => a.id !== b.id && likeness(a, b) >= 0.5;

/**
 * True when one would be a right answer to a question about the other: 他 and 她
 * sound the same, 左 « gauche » and 左邊 « côté gauche » say the same.
 */
function interchangeable(a: SM2Card, b: SM2Card): boolean {
  if (a.front === b.front || sound(a) === sound(b)) return true;
  const nested = a.front.includes(b.front) || b.front.includes(a.front);
  const same = (s: string, t: string) => s === t || (nested && (` ${s} `.includes(` ${t} `) || ` ${t} `.includes(` ${s} `)));
  const others = senses(b.back);
  return senses(a.back).some((sense) => others.some((other) => same(sense, other)));
}

/** The likeliest wrong answers, among which a sitting draws: always the same three would be learnt by heart. */
const SHORTLIST = 6;
/** What having been forgotten before adds to a word's likeness. */
const SHAKY = 0.2;

/**
 * Up to three cards whose word and meaning are wrong for this one, and for each
 * other: those most easily taken for it first, then in the order of `pool`. The
 * same pool gives the same three, so a word missed meets its rivals again.
 */
export function distractorsFor(card: SM2Card, pool: SM2Card[]): SM2Card[] {
  const length = [...card.front].length;
  // A sentence among words gives itself away.
  const alike = ({ front }: SM2Card) => Math.abs([...front].length - length) <= 2;
  const near = pool.filter(alike);
  const shortlist = new Set<SM2Card>();
  const scored = near.map((other) => ({ other, score: likeness(card, other) + (other.fsrs?.lapses ? SHAKY : 0) }));
  for (const { other } of scored.sort((a, b) => b.score - a.score)) {
    if (shortlist.size === SHORTLIST) break;
    if (!interchangeable(card, other)) shortlist.add(other);
  }
  const picked: SM2Card[] = [];
  for (const other of [...near.filter((c) => shortlist.has(c)), ...near, ...pool]) {
    if (picked.length === 3) break;
    if (![card, ...picked].some((c) => interchangeable(c, other))) picked.push(other);
  }
  return picked;
}

/** The deck first, then every other card: two words of a unit are more easily confused than two at random. */
export function distractorPool(deck: SM2Card[], store: SM2Card[]): SM2Card[] {
  const own = new Set(deck.map(({ id }) => id));
  return [...shuffleArray(deck), ...shuffleArray(store.filter(({ id }) => !own.has(id)))];
}

/** Other ways into a word, from the learner's own cards: a word for each of its first characters, and the shortest sentence that says it. */
export function waysInto(card: SM2Card, store: SM2Card[]): { character?: string; card: SM2Card }[] {
  const others = store.filter((c) => c.id !== card.id && c.front !== card.front).sort((a, b) => a.front.length - b.front.length);
  const words = characters(card).flatMap((character) => {
    const word = others.find((c) => c.type !== "phrase" && c.front.includes(character));
    return word ? [{ character, card: word }] : [];
  });
  // A lone kana is in every sentence.
  const findable = card.front.length > 1 || characters(card).length > 0;
  const sentence = findable && others.find((c) => c.type === "phrase" && c.front.includes(card.front));
  const ways = words.filter((way, i) => words.findIndex((w) => w.card.id === way.card.id) === i).slice(0, 3);
  return sentence ? [...ways, { card: sentence }] : ways;
}

// ── What an answer is worth ───────────────────────────────────────────

/** `shown`: the learner turned the card over, and is the only judge. */
export type Verdict = "right" | "wrong" | "shown";

/** Longer than reading the question and its four answers takes, in seconds: the word was searched for. */
const hesitated = (card: SM2Card, seconds: number) => seconds > 10 + [...card.front].length / 2 && seconds < IDLE;

/**
 * The grades a learner can give, and the one proposed. A right answer picked
 * among four proves less than a word found alone: never "easy", and only "hard"
 * once searched for, or just shown (`helped`). A word missed earlier only has to
 * be found again.
 */
export function gradesFor(
  verdict: Verdict,
  { card, seconds, again, helped }: { card: SM2Card; seconds: number; again?: boolean; helped: boolean }
): { offered: Grade[]; suggested?: Grade } {
  if (verdict === "wrong") return { offered: [Rating.Again] };
  if (verdict === "shown") return { offered: again ? [Rating.Again, Rating.Good] : [Rating.Again, Rating.Hard, Rating.Good, Rating.Easy] };
  if (again) return { offered: [Rating.Good] };
  return { offered: [Rating.Hard, Rating.Good], suggested: helped || hesitated(card, seconds) ? Rating.Hard : Rating.Good };
}

// ── An answer ─────────────────────────────────────────────────────────

/** Past this, in seconds, the learner has gone to do something else. */
const IDLE = 60;

export interface Graded {
  /** The card as the grade leaves it. */
  next: SM2Card;
  grade: SM2Grade;
  mode: ReviewMode;
  /** Asked before in this sitting: the card is counted once. */
  again?: boolean;
  /** Since the question appeared. */
  seconds: number;
  /** The last answer of a sitting without a mistake. */
  perfect: boolean;
}

/** Writes an answer down at once: a sitting left halfway keeps what was done. */
export function recordAnswer({ next, grade, mode, again, seconds, perfect }: Graded): {
  /** This answer is the first work of the day. */
  stamped: boolean;
  achievements: Achievement[];
} {
  upsertCard(next);
  addStudyTime(Math.min(seconds, IDLE) / 60);

  const stamped = stampDay();
  const progress = getProgress();
  if (!again) progress.todayReviewedCards += 1;
  progress.termsLearned = Math.max(progress.termsLearned, getCards().filter((c) => c.repetitions > 0).length);

  const gamification = getGamification();
  const event = calculateXP(grade, mode, progress.currentStreak);
  recordXpEvent(gamification, event);
  gamification.totalReviews += 1;
  gamification.totalTermsLearned = progress.termsLearned;
  gamification.currentStreak = progress.currentStreak;
  gamification.lastSessionPerfect = perfect;
  const achievements = checkAchievements(gamification);
  gamification.achievements.push(...achievements);
  saveGamification(gamification);

  saveProgress(progress);
  return { stamped, achievements };
}
