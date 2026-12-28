/** Figures and dates as the interface writes them. */

const NBSP = "\u00a0";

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

/** "mardi 29 décembre", from a localDayKey(). */
export const longDay = (day: string): string =>
  noon(day).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });

const WEEKDAYS = ["dim", "lun", "mar", "mer", "jeu", "ven", "sam"];

/** "mar", from a localDayKey(). */
export const shortWeekday = (day: string): string => WEEKDAYS[noon(day).getDay()];
