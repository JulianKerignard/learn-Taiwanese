/** French as a page sets it: its spaces and apostrophes, figures and dates. */

const NBSP = "\u00a0";

/**
 * The corpus is typed with plain spaces and straight apostrophes. No line may
 * start with « : ; ? ! » or a dash, end after «, or cut "HSK 1" in two.
 */
export const typeset = (text: string): string =>
  text.replace(/(?<=\p{L})'(?=[\p{L}«])/gu, "’").replace(/ (?=[:;?!»—])|(?<=«) |(?<=\p{Lu}{2}) (?=\p{Lu}?\d)/gu, NBSP);

/** "1 carte", "17 cartes": French counts 0 in the singular. */
export const count = (n: number, one: string, many = `${one}s`): string =>
  `${n.toLocaleString("fr-FR")}${NBSP}${n > 1 ? many : one}`;

/** "4 min", "1 h 05". */
export function duration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${rest}${NBSP}min`;
  return rest === 0 ? `${hours}${NBSP}h` : `${hours}${NBSP}h${NBSP}${String(rest).padStart(2, "0")}`;
}

/** Noon, so that no time zone and no clock change can move a day key to its neighbour. */
const noon = (day: string) => new Date(`${day}T12:00:00`);

const write = (day: string, options: Intl.DateTimeFormatOptions) =>
  noon(day).toLocaleDateString("fr-FR", { day: "numeric", month: "long", ...options }).replace(/\b1 /, "1er ");

/** "mardi 29 décembre", from a localDayKey(). */
export const longDay = (day: string): string => write(day, { weekday: "long" });

/** "29 décembre 2026", from a localDayKey(). */
export const fullDate = (day: string): string => write(day, { year: "numeric" });

const WEEKDAYS = ["dim", "lun", "mar", "mer", "jeu", "ven", "sam"];

/** "mar", from a localDayKey(). */
export const shortWeekday = (day: string): string => WEEKDAYS[noon(day).getDay()];
