import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { createCard } from "@/lib/cards";
import { Rating, schedule, type Grade } from "@/lib/fsrs";
import { bringBack, distractorsFor, gradesFor, modeFor, planSitting, recordAnswer, waysInto, type Step } from "@/lib/review";
import { getCards, saveCards } from "@/lib/storage";
import type { SM2Card } from "@/types";
import { openBrowser } from "./browser";

beforeEach(() => openBrowser());

const fresh = (front: string, back: string, romanization: string, type: SM2Card["type"] = "vocabulary") =>
  createCard({ id: front, front, back, romanization, reading: romanization, type });

/** A card already in rotation, remembered for this many days. */
const known = (card: SM2Card, stability: number, lapses = 0, repetitions = 3): SM2Card => ({
  ...card,
  repetitions,
  lastReview: new Date().toISOString(),
  fsrs: { ...card.fsrs!, state: 2, difficulty: 5, stability, lapses, reps: repetitions, last_review: new Date().toISOString() },
});

/** Words with nothing in common, in writing or in sound. */
const WORDS = [
  ["貓", "Chat", "māo"],
  ["書店", "Librairie", "shūdiàn"],
  ["藍", "Bleu", "lán"],
  ["跑步", "Courir", "pǎobù"],
  ["醫生", "Médecin", "yīshēng"],
  ["魚", "Poisson", "yú"],
  ["週末", "Week-end", "zhōumò"],
  ["鑰匙", "Clé", "yàoshi"],
].map(([front, back, romanization]) => fresh(front, back, romanization));
const due = WORDS.map((card) => known(card, 10));

const fronts = (steps: Step[]) => steps.map(({ kind, card }) => (kind === "meet" ? `(${card.front})` : card.front));

// ── How a word is asked

test("a word known each time climbs from recognising to writing, and a miss brings it down", () => {
  let card = WORDS[0];
  const answer = (grade: Grade) => {
    const mode = modeFor(card);
    const next = schedule(card, new Date(card.nextReview))[grade].card;
    card = next;
    return mode;
  };
  assert.deepEqual([Rating.Good, Rating.Good, Rating.Good].map((g) => answer(g as Grade)), ["recognize", "listening", "recall"]);
  assert.ok(["recall", "writing"].includes(modeFor(card)));
  answer(Rating.Again);
  assert.ok(["recognize", "listening"].includes(modeFor(card)));
});

test("a solid word is always produced, one time said and the next traced", () => {
  assert.deepEqual([4, 5].map((n) => modeFor(known(WORDS[0], 90, 0, n))), ["writing", "recall"]);
  assert.equal(modeFor(known(fresh("今天天氣很好", "Il fait beau", "jīntiān tiānqì hěn hǎo"), 90, 0, 4)), "recall");
});

test("a card from before the scheduler is placed by its interval", () => {
  assert.equal(modeFor({ ...known(WORDS[0], 0), fsrs: undefined, interval: 10 }), "recall");
});

// ── The order of the screens

test("a new word, or one that keeps being forgotten, is shown four screens before it is asked", () => {
  const leech = known(WORDS[1], 2, 4);
  assert.deepEqual(fronts(planSitting([WORDS[0], leech, ...due.slice(2)])), ["(貓)", "(書店)", "藍", "跑步", "醫生", "貓", "書店", "魚", "週末", "鑰匙"]);
  // It holds again: asked like any other.
  assert.deepEqual(fronts(planSitting([known(WORDS[1], 20, 4)])), ["書店"]);
});

test("two words easily confused do not follow each other", () => {
  const buy = known(fresh("買", "Acheter", "mǎi"), 10);
  const sell = known(fresh("賣", "Vendre", "mài"), 10);
  const plan = fronts(planSitting([buy, sell, due[0], due[1]]));
  assert.deepEqual(plan.toSorted(), ["買", "賣", "貓", "書店"].toSorted());
  assert.ok(Math.abs(plan.indexOf("買") - plan.indexOf("賣")) > 1);
  // Nothing to put between them: both are still asked.
  assert.equal(planSitting([buy, sell]).length, 2);
});

test("a missed word comes back last, one rung easier", () => {
  const steps = planSitting(due);
  const after = bringBack(steps, 0, due[0], true, []);
  assert.equal(after.length, steps.length + 1);
  const last = after.at(-1)!;
  assert.deepEqual(last, { kind: "ask", card: due[0], mode: "listening", again: true });
});

test("missed at the very end, it waits behind words already found", () => {
  const steps = planSitting(due.slice(0, 5));
  const after = bringBack(steps, 4, due[4], true, due.slice(0, 4));
  assert.deepEqual(fronts(after.slice(5)), ["貓", "書店", "藍", "醫生"]);
  // Alone, there is nothing to wait behind.
  assert.deepEqual(fronts(bringBack(planSitting([due[0]]), 0, due[0], true, [])), ["貓", "貓"]);
});

test("the miss too many shows the word again at once, and once per sitting", () => {
  const steps = planSitting(due);
  const leech = known(WORDS[0], 2, 4);
  const after = bringBack(steps, 0, leech, true, []);
  assert.deepEqual(fronts(after).slice(0, 3), ["貓", "(貓)", "書店"]);
  const second = bringBack(after, after.length - 1, leech, true, due.slice(1));
  assert.equal(second.filter(({ kind }) => kind === "meet").length, 1);
});

// ── Wrong answers

test("a wrong answer is never one that is also right", () => {
  const ami = fresh("朋友", "Ami", "péngyǒu");
  const right = [fresh("好友", "Ami (proche)", "hǎoyǒu"), fresh("棚有", "Autre chose", "péngyǒu"), fresh("老朋友", "Vieil ami", "lǎopéngyǒu")];
  const picks = distractorsFor(ami, [...right, ...WORDS]);
  assert.equal(picks.length, 3);
  assert.ok(picks.every((pick) => WORDS.includes(pick)));
  // Nor two that say the same.
  assert.equal(distractorsFor(ami, [fresh("左", "Gauche", "zuǒ"), fresh("左邊", "Côté gauche", "zuǒbiān")]).length, 1);
});

test("the nearest words are shortlisted out of a large deck", () => {
  const near = ["mài", "māi", "měi", "mái", "mèi", "máo"].map((sound, i) => fresh("甲乙丙丁戊己"[i], `Sens ${i}`, sound));
  const far = Array.from({ length: 40 }, (_, i) => fresh(String.fromCodePoint(0x5000 + i), `Autre ${i}`, `zhuo${"n".repeat(i + 1)}`));
  for (const pick of distractorsFor(fresh("買", "Acheter", "mǎi"), [...far, ...near])) assert.ok(near.includes(pick));
});

test("a word is shown through the learner's other cards: its characters, then a sentence", () => {
  const sentence = fresh("他是我的朋友", "C’est mon ami", "tā shì wǒ de péngyǒu", "phrase");
  const ways = waysInto(fresh("朋友", "Ami", "péngyǒu"), [sentence, fresh("友善", "Aimable", "yǒushàn"), ...WORDS]);
  assert.deepEqual(ways.map(({ character, card }) => [character, card.front]), [["友", "友善"], [undefined, "他是我的朋友"]]);
});

// ── What an answer is worth

test("a right choice is never easy, and hard once hesitated over", () => {
  const ask = { card: due[0], seconds: 4, helped: false };
  assert.deepEqual(gradesFor("right", ask), { offered: [Rating.Hard, Rating.Good], suggested: Rating.Good });
  assert.equal(gradesFor("right", { ...ask, seconds: 20 }).suggested, Rating.Hard);
  assert.equal(gradesFor("right", { ...ask, helped: true }).suggested, Rating.Hard);
  // Gone for minutes: that says nothing of the word.
  assert.equal(gradesFor("right", { ...ask, seconds: 300 }).suggested, Rating.Good);
  assert.equal(gradesFor("shown", ask).offered.length, 4);
  assert.deepEqual(gradesFor("right", { ...ask, again: true }).offered, [Rating.Good]);
});

test("an answer is stored as it is given", () => {
  saveCards(due);
  const { card } = schedule(due[0])[Rating.Again];
  recordAnswer({ next: card, grade: 0, mode: "recall", seconds: 3, perfect: false });
  assert.equal(getCards().find(({ id }) => id === "貓")?.fsrs?.lapses, 1);
});
