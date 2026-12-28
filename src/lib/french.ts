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

/** "99 cartes, 5 unités et une série de 12 jours". */
export const list = (parts: string[]): string =>
  parts.length < 2 ? parts.join("") : `${parts.slice(0, -1).join(", ")} et ${parts[parts.length - 1]}`;

/** "4 min", "1 h 05". */
export function duration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${rest}${NBSP}min`;
  return rest === 0 ? `${hours}${NBSP}h` : `${hours}${NBSP}h${NBSP}${String(rest).padStart(2, "0")}`;
}

/** "10 min", "3 jours", "2 mois": how long before something comes back, in milliseconds. */
export function delay(ms: number): string {
  const minutes = Math.round(ms / 60_000);
  if (minutes < 60) return duration(minutes);
  const days = Math.max(1, Math.round(minutes / 1440));
  if (days < 45) return count(days, "jour");
  return days < 345 ? `${Math.round(days / 30)}${NBSP}mois` : count(Math.round(days / 365), "an");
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

/** The meanings a translation gives, to compare two: « L'amour » and « Amour (familial) » share one. */
export const senses = (meaning: string): string[] =>
  meaning
    .toLowerCase()
    .replace(/\([^)]*\)/g, " ")
    .split(/[,;/]/)
    .map((sense) => sense.trim().replace(/^(?:l['’]|(?:les?|la|une?|des|du) )/, ""))
    .filter(Boolean);
