export function shuffleArray<T>(arr: T[], rand: () => number = Math.random): T[] {
  const s = [...arr];
  for (let i = s.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [s[i], s[j]] = [s[j], s[i]];
  }
  return s;
}

export function hasChinese(str: string): boolean {
  return /[\u4e00-\u9fff\u3400-\u4dbf]/.test(str);
}

/**
 * Punctuation (full-width, and the half-width a Latin keyboard types) and
 * whitespace, ignored when comparing free-form answers.
 * Shared with scripts/validate-corpus.mjs: when the two disagreed, the validator
 * rejected a reorder the runtime graded correctly.
 */
export const IGNORED_PUNCTUATION = /[，。？！、：；「」『』…,.?!:;\s]/g;

export const stripPunctuation = (value: string) => value.replace(IGNORED_PUNCTUATION, "");

/**
 * A listening question split into what the voice says and what it asks. The
 * Mandarin ones wrap the sentence in French ("Écoute : 「…」— Que demande cette
 * personne ?"): read whole, a Chinese voice spelt out the French, and the
 * question itself never reached the screen. `prompt` is null when the sentence
 * stands alone, or when the wrapping only says to listen.
 */
export function splitListening(question: string): { spoken: string; prompt: string | null } {
  if (!/^Écoute|\s—\s/.test(question)) return { spoken: question, prompt: null };
  const quoted = [...question.matchAll(/「([^」]+)」/g)].map((m) => m[1]);
  const spoken = quoted.length > 0 ? quoted : question.match(/[\u3040-\u30ff\u3400-\u9fff，。？！、]+/g);
  if (!spoken) return { spoken: question, prompt: null };
  return { spoken: spoken.join(""), prompt: question.split(/—\s/)[1]?.trim() || null };
}

/** Calendar day in the reader's own timezone, YYYY-MM-DD. Daily counters reset at local midnight, not at UTC midnight. */
export function localDayKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

/**
 * The local day `days` away from `date`. Counted on the calendar, not in 24-hour
 * steps: the day a clock change makes 25 hours long would otherwise be its own
 * yesterday, and the 23-hour one would skip a day.
 */
export function shiftedDayKey(days: number, date: Date = new Date()): string {
  return localDayKey(new Date(date.getFullYear(), date.getMonth(), date.getDate() + days, 12));
}

/** "45 s", "12 min 5 s", "55 min": how long something took. */
export function formatDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return [minutes > 0 && `${minutes}\u00a0min`, (rest > 0 || minutes === 0) && `${rest}\u00a0s`].filter(Boolean).join(" ");
}

/** "4:05": what a running clock shows. */
export function formatClock(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}
