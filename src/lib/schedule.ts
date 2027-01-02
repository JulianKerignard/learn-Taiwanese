import { isDue, isNewCard, newCardsFor, newCardsLeftToday } from "@/lib/cards";
import { count, duration, longDay } from "@/lib/french";
import { localDayKey, shiftedDayKey } from "@/lib/utils";
import type { SM2Card } from "@/types";

export interface ComingDay {
  /** A localDayKey(). */
  day: string;
  /** Cards already met that come back. */
  back: number;
  /** New ones, as many as the daily quota and that load let in. */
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
    day.fresh = Math.min(waiting, i === 0 ? newCardsLeftToday(cards, dailyNewCards) : newCardsFor(day.back, dailyNewCards));
    waiting -= day.fresh;
  });
  return days;
}

export interface Return {
  at: Date;
  cards: number;
}

/** When the next cards come, and how many that day: now, if some are still owed. Null for an empty store. */
export function nextReturn(cards: SM2Card[], dailyNewCards: number, now = new Date()): Return | null {
  const met = cards.filter((card) => !isNewCard(card)).map((card) => Date.parse(card.nextReview));
  // An unreadable date counts as owed, as for isDue().
  const owed = met.filter((at) => !(at > now.getTime())).length;
  if (owed > 0) return { at: now, cards: owed };
  const first = Math.min(...met.filter((at) => at > now.getTime()));
  const on = (day: string) => met.filter((at) => localDayKey(new Date(at)) === day).length;
  const today = localDayKey(now);
  if (localDayKey(new Date(first)) === today) return { at: new Date(first), cards: on(today) };

  // New cards held back by the quota are let in tomorrow, whatever comes back.
  const tomorrow = shiftedDayKey(1, now);
  const fresh = Math.min(newCardsFor(on(tomorrow), dailyNewCards), cards.length - met.length);
  if (fresh > 0) {
    return { at: new Date(`${tomorrow}T00:00:00`), cards: fresh + on(tomorrow) };
  }
  return Number.isFinite(first) ? { at: new Date(first), cards: on(localDayKey(new Date(first))) } : null;
}

/** "demain", "mardi 5 janvier"; today, the time: "à 14:05". */
export function when(at: Date): string {
  const day = localDayKey(at);
  if (day === localDayKey(new Date())) return `à ${at.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}`;
  return day === shiftedDayKey(1) ? "demain" : longDay(day);
}

/** "5 cartes t'attendent demain." */
export function returning({ at, cards }: Return): string {
  const some = count(cards, "carte");
  if (at.getTime() <= Date.now()) return `${some} ${cards > 1 ? "t’attendent" : "t’attend"} encore.`;
  if (localDayKey(at) === localDayKey(new Date())) {
    return cards > 1 ? `${some} reviennent aujourd’hui à partir de ${when(at).slice(2)}.` : `${some} revient aujourd’hui ${when(at)}.`;
  }
  return `${some} ${cards > 1 ? "t’attendent" : "t’attend"} ${when(at)}.`;
}

/** "5 minutes de révision". */
export const reviewTitle = (minutes: number): string =>
  `${minutes < 60 ? count(minutes, "minute") : duration(minutes)} de révision`;

/** What the sitting is made of. The button below gives the total. */
export function composition(back: number, fresh: number): string {
  if (fresh === 0) return "Des mots que tu allais oublier.";
  if (back === 0) return "Des mots que tu n’as encore jamais vus en révision.";
  return `${count(back, "carte")} que tu allais oublier et ${count(fresh, "nouvelle")}.`;
}
