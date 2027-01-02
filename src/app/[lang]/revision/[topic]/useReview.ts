"use client";

import { useEffect, useRef, useState } from "react";
import { isNewCard } from "@/lib/cards";
import { readSettings } from "@/lib/display";
import { composeSession, type Grade, type Schedule } from "@/lib/fsrs";
import { bringBack, distractorPool, planSitting, recordAnswer, type Step } from "@/lib/review";
import { getCards } from "@/lib/storage";
import { useClientState } from "@/lib/use-client-state";
import type { Achievement, SM2Card, SM2Grade } from "@/types";

/** What became of a card in this sitting. */
export interface Outcome {
  card: SM2Card;
  /** At the first try. */
  right: boolean;
  /** Not asked any more today. */
  known: boolean;
}

interface Sitting {
  steps: Step[];
  /** Each card once, in the order they come up. */
  cards: SM2Card[];
  /** The whole deck, due or not. */
  deck: SM2Card[];
  /** Every card, shuffled, those of the deck first: where wrong answers are taken from. */
  pool: SM2Card[];
}

const NO_SITTING: Sitting = { steps: [], cards: [], deck: [], pool: [] };

/** Owed again within this, in milliseconds, a card comes back at the end of the sitting: no one returns in ten minutes. */
const SOON = 20 * 60_000;
/** ... unless it does not want to stay today. */
const MAX_TRIES = 3;

function compose(filter?: (cards: SM2Card[]) => SM2Card[]): Sitting {
  const store = getCards();
  const deck = filter ? filter(store) : store;
  const steps = planSitting(composeSession(deck, readSettings().dailyNewCards, store));
  const cards = [...new Map(steps.map(({ card }) => [card.id, card])).values()];
  return { steps, cards, deck, pool: distractorPool(deck, store) };
}

/** A review from its first card to its last. Composed once, from localStorage, when the client takes over. */
export function useReview(filter?: (cards: SM2Card[]) => SM2Card[]) {
  const [{ steps, cards, deck, pool }, setSitting, ready] = useClientState(() => compose(filter), NO_SITTING);
  const [at, setAt] = useState(0);
  const [outcomes, setOutcomes] = useState<Record<string, Outcome>>({});
  const [seconds, setSeconds] = useState(0);
  const [stamped, setStamped] = useState(false);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const since = useRef(0);

  useEffect(() => {
    since.current = Date.now();
  }, []);

  function grade(value: SM2Grade, { card: next, wait }: Schedule[Grade]) {
    const step = steps[at];
    if (!step) return;
    const { card } = step;
    const mode = step.kind === "ask" ? step.mode : "recognize";
    const again = step.kind === "ask" && step.again;
    const right = value >= 2;
    const tries = steps.slice(0, at + 1).filter((s) => s.kind === "ask" && s.card.id === card.id).length;
    const back = wait < SOON && tries < MAX_TRIES;
    const known = Object.values(outcomes).flatMap((o) => (o.known ? [o.card] : []));
    // A word known on sight is not asked later.
    const plan = back
      ? bringBack(steps, at, next, !right, known)
      : steps.filter((s, i) => i <= at || s.card.id !== card.id);

    const now = Date.now();
    const elapsed = (now - since.current) / 1000;
    since.current = now;
    const done: Outcome = { card: next, right: again ? outcomes[card.id].right : right, known: right && !back };
    const result = recordAnswer({
      next,
      grade: value,
      mode,
      again,
      seconds: elapsed,
      perfect: plan.length === at + 1 && done.right && Object.values(outcomes).every((o) => o.right),
    });

    setSitting((prev) => ({ ...prev, steps: plan }));
    setOutcomes({ ...outcomes, [card.id]: done });
    setSeconds(seconds + elapsed);
    setStamped(stamped || result.stamped);
    setAchievements([...achievements, ...result.achievements]);
    setAt(at + 1);
  }

  return {
    ready,
    step: steps[at] as Step | undefined,
    upcoming: steps[at + 1] as Step | undefined,
    at,
    cards,
    deck,
    pool,
    /** Cards already on screen in this sitting. */
    met: new Set(steps.slice(0, at).map(({ card }) => card.id)),
    outcomes,
    seconds,
    stamped,
    achievements,
    fresh: cards.filter(isNewCard).length,
    pass: () => setAt(at + 1),
    grade,
  };
}

export type Review = ReturnType<typeof useReview>;
