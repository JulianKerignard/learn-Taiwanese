import { isDue, isNewCard, newCardsLeftToday } from "@/lib/cards";
import { localDayKey, shiftedDayKey } from "@/lib/utils";
import type { SM2Card } from "@/types";

export interface ComingDay {
  /** A localDayKey(). */
  day: string;
  /** Cards already met that come back. */
  back: number;
  /** New ones, as many as the daily quota lets in. */
  fresh: number;
}

/**
 * What is planned for the next `length` days, today first. Today holds all that
 * is overdue, and what comes back later in the day.
 */
export function comingDays(cards: SM2Card[], dailyNewCards: number, length: number, now = new Date()): ComingDay[] {
  const days = Array.from({ length }, (_, i): ComingDay => ({ day: shiftedDayKey(i, now), back: 0, fresh: 0 }));
  const byKey = new Map(days.map((day) => [day.day, day]));
  for (const card of cards) {
    if (isNewCard(card)) continue;
    const day = isDue(card) ? days[0] : byKey.get(localDayKey(new Date(card.nextReview)));
    if (day) day.back += 1;
  }
  let waiting = cards.filter(isNewCard).length;
  days.forEach((day, i) => {
    day.fresh = Math.min(waiting, i === 0 ? newCardsLeftToday(cards, dailyNewCards) : dailyNewCards);
    waiting -= day.fresh;
  });
  return days;
}

/** Once nothing is due: when the next cards come, and how many that day. Null for an empty store. */
export function nextReturn(cards: SM2Card[], dailyNewCards: number, now = new Date()): { at: Date; cards: number } | null {
  const met = cards.filter((card) => !isNewCard(card)).map((card) => Date.parse(card.nextReview));
  const first = Math.min(...met.filter((at) => at > now.getTime()));
  const on = (day: string) => met.filter((at) => localDayKey(new Date(at)) === day).length;
  const today = localDayKey(now);
  if (localDayKey(new Date(first)) === today) return { at: new Date(first), cards: on(today) };

  // New cards held back by the quota are let in tomorrow, whatever comes back.
  const fresh = Math.min(dailyNewCards, cards.length - met.length);
  if (fresh > 0) {
    const tomorrow = shiftedDayKey(1, now);
    return { at: new Date(`${tomorrow}T00:00:00`), cards: fresh + on(tomorrow) };
  }
  return Number.isFinite(first) ? { at: new Date(first), cards: on(localDayKey(new Date(first))) } : null;
}
