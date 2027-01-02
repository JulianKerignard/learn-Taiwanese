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
  accentDrillProgress: "accent-drill-progress",
  kanaProgress: "kana-progress",
  kanjiProgress: "kanji-progress",
  kanaDaily: "kana-daily",
  /** The session under way, on this device only. */
  kanaSession: "kana-session",
  /** When the edition was last reset. See SYNCED_EDITIONS in merge.ts. */
  resetAt: "reset-at",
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
    const scoped = scopedKey(DEFAULT_LANGUAGE, KEYS.toneDrillProgress);
    if (localStorage.getItem(scoped) === null) localStorage.setItem(scoped, legacy);
    localStorage.removeItem(KEYS.toneDrillProgress);
  } catch {
    // localStorage unavailable: nothing to migrate.
  }
}

/** The localStorage key a logical name resolves to in this edition. */
export function scopedKey(segment: LanguageSegment, name: string): string {
  return `${LANGUAGES[segment].storagePrefix}-${name}`;
}

/** The same, in the edition being viewed. */
export function storageKey(name: string): string {
  migrateLegacyKeys();
  return scopedKey(currentLanguage().segment, name);
}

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
  // Resolved now: by the time the save goes out the learner may have switched
  // to the other edition.
  const name = storageKey(key);
  let stored = true;
  try {
    localStorage.setItem(name, JSON.stringify(value));
  } catch {
    stored = false; // localStorage full or unavailable
  }
  import("@/lib/sync")
    .then(({ scheduleSync, reportFull }) => (stored ? scheduleSync(name) : reportFull()))
    .catch(() => {});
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
  lessonsCompleted: [],
  currentStreak: 0,
  longestStreak: 0,
  lastStudyDate: "",
  totalStudyDays: 0,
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
  autoPlayAudio: false,
};

export function getSettings(): UserSettings {
  return withDefaults(get<UserSettings>(KEYS.settings, defaultSettings), defaultSettings);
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

/** Clears one edition, but for the mark of its last reset. The other edition's data is left alone. */
export function resetAllData(segment: LanguageSegment): void {
  for (const key of Object.values(KEYS)) {
    if (key !== KEYS.resetAt) localStorage.removeItem(scopedKey(segment, key));
  }
}
