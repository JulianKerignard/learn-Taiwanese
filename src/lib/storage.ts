import type { SM2Card, UserProgress, UserSettings, GamificationData } from "@/types";
import { getDefaultGamificationData } from "@/lib/gamification";
import { localDayKey, shiftedDayKey } from "@/lib/utils";
import {
  DEFAULT_LANGUAGE,
  LANGUAGES,
  currentLanguage,
  type LanguageSegment,
} from "@/lib/language";

/**
 * Logical key names — not the strings localStorage actually sees.
 *
 * Both editions run on the same origin, so an unprefixed key would have the
 * Japanese edition revising the Mandarin card store. Every read and write goes
 * through `storageKey()`, which prefixes the logical name with the *current*
 * edition's `storagePrefix`: "taiwan-cards", "japon-cards". Deriving the prefix
 * per call rather than at module load matters — these constants are evaluated
 * once, on the server too, where no language is known yet.
 *
 * The Mandarin names are unchanged by the merge: "taiwan-" + the logical name is
 * exactly what the single-language app wrote.
 */
export const KEYS = {
  cards: "cards",
  progress: "progress",
  settings: "settings",
  favorites: "favorites",
  gamification: "gamification",
  studyTime: "study-time",
  mistakes: "mistakes",
  courseProgress: "course-progress",
  speedRecord: "speed-record",
  readingKnownWords: "reading-known-words",
  readingCompleted: "reading-completed",
  testResults: "test-results",
  testDraft: "test-draft",
  exercises: "exercises",
  toneDrillProgress: "tone-drill-progress",
  kanaProgress: "kana-progress",
  kanjiProgress: "kanji-progress",
  kanaDaily: "kana-daily",
  /** The session under way, on this device only. */
  kanaSession: "kana-session",
} as const;

function isClient(): boolean {
  return typeof window !== "undefined";
}

/**
 * The tone drill was the one key the single-language app wrote without its
 * "taiwan-" prefix. Scoping it renames it, so the existing value is moved once
 * rather than silently abandoned.
 */
let legacyMigrated = false;

function migrateLegacyKeys(): void {
  if (legacyMigrated || !isClient()) return;
  legacyMigrated = true;
  try {
    const legacy = localStorage.getItem(KEYS.toneDrillProgress);
    if (legacy === null) return;
    const scoped = `${LANGUAGES[DEFAULT_LANGUAGE].storagePrefix}-${KEYS.toneDrillProgress}`;
    if (localStorage.getItem(scoped) === null) localStorage.setItem(scoped, legacy);
    localStorage.removeItem(KEYS.toneDrillProgress);
  } catch {
    // localStorage unavailable: nothing to migrate.
  }
}

/** The localStorage key a logical name resolves to in the edition being viewed. */
export function storageKey(name: string): string {
  migrateLegacyKeys();
  return `${currentLanguage().storagePrefix}-${name}`;
}

// ── Server-side sync naming ─────────────────────────────────────────

/**
 * Logical name → column name, for the eleven keys reconciled with the server.
 *
 * The kana and kanji mastery maps are only ever written by an edition with a
 * reading course (or a kanji course); elsewhere they stay absent from
 * localStorage, and sync.ts sends only the keys that exist.
 */
export const SYNCED_KEYS: { key: string; remote: string }[] = [
  { key: KEYS.cards, remote: "cards" },
  { key: KEYS.progress, remote: "progress" },
  { key: KEYS.courseProgress, remote: "path_progress" },
  { key: KEYS.gamification, remote: "gamification" },
  { key: KEYS.settings, remote: "settings" },
  { key: KEYS.speedRecord, remote: "speed_record" },
  { key: KEYS.studyTime, remote: "study_time" },
  { key: KEYS.mistakes, remote: "mistakes" },
  { key: KEYS.kanaProgress, remote: "kana_progress" },
  { key: KEYS.kanjiProgress, remote: "kanji_progress" },
  { key: KEYS.kanaDaily, remote: "kana_daily" },
];

/**
 * Server-side name of a synced key, per edition.
 *
 * The rows an account already owns were written by the Mandarin edition before
 * the merge, under the bare names — so the Mandarin edition keeps them. A later
 * edition namespaces its own rather than overwriting a corpus it knows nothing
 * about: without this, logging in on /japon would push Japanese cards over the
 * Mandarin ones on the next save.
 */
export function remoteSyncKey(segment: LanguageSegment, remote: string): string {
  return segment === DEFAULT_LANGUAGE ? remote : `${LANGUAGES[segment].storagePrefix}-${remote}`;
}

/**
 * When an edition was last reset, in epoch ms: stored beside its keys on both
 * sides. Saves are merged, so without it the next device to save would bring
 * back everything the learner just erased. See sync.ts.
 */
export const RESET_MARKER = { key: "reset-at", remote: "reset_at" } as const;

// ── Raw access ──────────────────────────────────────────────────────

const shapeOf = (value: unknown) =>
  value === null ? "null" : Array.isArray(value) ? "array" : typeof value;

/**
 * A stored value of another shape than its fallback (a `null`, an object where
 * a list belongs) is treated as absent: every caller goes on to index it. A
 * `null` fallback says the caller takes whatever is there.
 */
function get<T>(key: string, fallback: T): T {
  if (!isClient()) return fallback;
  try {
    const raw = localStorage.getItem(storageKey(key));
    if (!raw) return fallback;
    const value = JSON.parse(raw);
    return fallback === null || shapeOf(value) === shapeOf(fallback) ? value : fallback;
  } catch {
    return fallback;
  }
}

/**
 * The stored record with every default field present and of the right shape. A
 * reset used to store `{}` on the server, which came back down at the next
 * login and crashed the first page to read `lessonsCompleted.length`.
 */
export function withDefaults<T extends object>(stored: T, defaults: T): T {
  const out = { ...defaults, ...stored };
  for (const field of Object.keys(defaults) as (keyof T)[]) {
    if (shapeOf(out[field]) !== shapeOf(defaults[field])) out[field] = defaults[field];
  }
  return out;
}

function set<T>(key: string, value: T): void {
  if (!isClient()) return;
  try {
    // Resolved now: by the time the save goes out the learner may have switched
    // to the other edition.
    const name = storageKey(key);
    localStorage.setItem(name, JSON.stringify(value));
    import("@/lib/sync")
      .then(({ scheduleSync }) => scheduleSync(name))
      .catch(() => {});
  } catch {
    // localStorage full or unavailable
  }
}

/** Public wrappers for direct localStorage access from other modules. */
export function storageGet<T>(key: string, fallback: T): T {
  return get(key, fallback);
}

export function storageSet<T>(key: string, value: T): void {
  set(key, value);
}

// Cards
export function getCards(): SM2Card[] {
  return get<SM2Card[]>(KEYS.cards, []).filter((card) => typeof card?.id === "string");
}

export function saveCards(cards: SM2Card[]): void {
  set(KEYS.cards, cards);
}

export function upsertCard(card: SM2Card): void {
  const cards = getCards();
  const idx = cards.findIndex((c) => c.id === card.id);
  if (idx >= 0) {
    cards[idx] = card;
  } else {
    cards.push(card);
  }
  saveCards(cards);
}

/**
 * Adds the cards the store does not have yet (an existing one keeps its review
 * history) and returns the store. One read and one write for the lot: a lesson's
 * vocabulary added card by card rewrote the whole store twenty times over.
 */
export function addNewCards(cards: SM2Card[]): SM2Card[] {
  const stored = getCards();
  const known = new Set(stored.map((c) => c.id));
  for (const card of cards) {
    if (known.has(card.id)) continue;
    known.add(card.id);
    stored.push(card);
  }
  saveCards(stored);
  return stored;
}

// Progress
/** Shape a page can render from before localStorage is read. */
export const defaultProgress: UserProgress = {
  termsLearned: 0,
  vocabularyMastered: 0,
  lessonsCompleted: [],
  currentStreak: 0,
  longestStreak: 0,
  lastStudyDate: "",
  totalStudyDays: 0,
  dailyGoal: 10,
  todayNewCards: 0,
  todayReviewedCards: 0,
  level: 1,
};

/**
 * Study days are the learner's own calendar days. They used to be UTC days,
 * which run ahead of the local one west of Greenwich: a date equal to tomorrow
 * is one of those, and means today.
 */
function studiedToday(progress: UserProgress): boolean {
  return progress.lastStudyDate === localDayKey(new Date()) || progress.lastStudyDate === shiftedDayKey(1);
}

export function getProgress(): UserProgress {
  // Copy the defaults: updateStreak() and completeUnit() mutate what they receive,
  // and the exported object is also the pre-hydration render seed.
  const blank = { ...defaultProgress, lessonsCompleted: [] };
  const progress = withDefaults(get<UserProgress>(KEYS.progress, blank), blank);
  // Reset daily counters if new day
  if (!studiedToday(progress)) {
    progress.todayNewCards = 0;
    progress.todayReviewedCards = 0;
    // A streak missed yesterday is over now, not at the next review.
    if (progress.lastStudyDate !== shiftedDayKey(-1)) progress.currentStreak = 0;
  }
  return progress;
}

export function saveProgress(progress: UserProgress): void {
  set(KEYS.progress, progress);
}

export function updateStreak(): UserProgress {
  const progress = getProgress();
  if (studiedToday(progress)) return progress;

  // getProgress() has already zeroed a streak that yesterday does not continue.
  progress.currentStreak += 1;
  progress.longestStreak = Math.max(progress.longestStreak, progress.currentStreak);
  progress.lastStudyDate = localDayKey(new Date());
  progress.totalStudyDays += 1;
  saveProgress(progress);

  // The streak badges read the gamification copy, which only a flashcard review
  // used to refresh: a learner of the course path or the kana never earned one.
  const gamification = getGamification();
  gamification.currentStreak = progress.currentStreak;
  saveGamification(gamification);
  return progress;
}

/** Any sitting brought to its end stamps the day. True when it is the first of the day. */
export function stampDay(): boolean {
  const first = !studiedToday(getProgress());
  updateStreak();
  return first;
}

// Settings
const defaultSettings: UserSettings = {
  displayMode: "romanization",
  dailyNewCards: 10,
  showEnglish: true,
  autoPlayAudio: false,
  theme: "light",
};

export function getSettings(): UserSettings {
  return get<UserSettings>(KEYS.settings, defaultSettings);
}

export function saveSettings(settings: UserSettings): void {
  set(KEYS.settings, settings);
}

// Gamification
export function getGamification(): GamificationData {
  const blank = getDefaultGamificationData();
  return withDefaults(get<GamificationData>(KEYS.gamification, blank), blank);
}

export function saveGamification(data: GamificationData): void {
  set(KEYS.gamification, data);
}

// Study time tracking
export function getStudyTime(): Record<string, number> {
  return get<Record<string, number>>(KEYS.studyTime, {});
}

export function addStudyTime(minutes: number): void {
  const data = getStudyTime();
  const today = localDayKey(new Date());
  data[today] = (data[today] || 0) + minutes;
  set(KEYS.studyTime, data);
}

// Mistakes tracking
export function getMistakes(): Record<string, number> {
  return get<Record<string, number>>(KEYS.mistakes, {});
}

export function addMistake(word: string): void {
  const data = getMistakes();
  data[word] = (data[word] || 0) + 1;
  set(KEYS.mistakes, data);
}

/** Before an answer, in the same map: how many of its misses a right answer has made up for. */
export const SETTLED = "settled:";

/**
 * A right answer settles the misses counted so far. Two devices keep the higher
 * of each count, so nothing can be taken away from one: hence a key of its own.
 * Missed again, the question comes back.
 */
export function settleMistake(word: string): void {
  const data = getMistakes();
  if (!data[word] || data[SETTLED + word] === data[word]) return;
  data[SETTLED + word] = data[word];
  set(KEYS.mistakes, data);
}

/** Clears the edition being viewed. The other edition's data is left alone. */
export function resetAllData(): void {
  if (!isClient()) return;
  for (const key of Object.values(KEYS)) {
    localStorage.removeItem(storageKey(key));
  }
}
