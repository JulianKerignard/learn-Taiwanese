import { MAX_XP_HISTORY } from "@/lib/gamification";
import { DEFAULT_LANGUAGE, LANGUAGE_SEGMENTS, type LanguageSegment } from "@/lib/language";
import { KEYS, scopedKey } from "@/lib/storage";

/**
 * What is synchronised, and how two copies of it become one. Pure: the client
 * applies these rules to what it pulls, and the save route to what it receives.
 *
 * There is no common ancestor to compare with, so each key has its rule:
 *
 *   1. A counter that only grows: the larger.
 *   2. A set (cards, units, unlocked seals, days): the union. An entry both
 *      sides hold goes to the better informed copy, which each rule defines.
 *   3. A dated field: the newer side.
 *   4. A preference, a cursor: the local value.
 *
 * Merging twice, or in the other order, gives the same result (rule 4 apart):
 * otherwise two devices would take turns correcting each other for ever. A
 * field these rules do not know is kept, for the builds that write it.
 */

type Json = unknown;
type Entry = Record<string, Json>;
type MergeFn = (local: Json, remote: Json) => Json;

// ── Primitives ──────────────────────────────────────────────────────

export function isRecord(value: Json): value is Entry {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function asNumber(value: Json): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

const count = (value: Json): number => asNumber(value) ?? 0;

/** Epoch ms of an ISO date, 0 when absent or unparseable. */
function time(value: Json): number {
  const parsed = typeof value === "string" ? Date.parse(value) : NaN;
  return Number.isNaN(parsed) ? 0 : parsed;
}

/** Serialised without regard to field or list order: every synced list is a set. */
export function canonical(value: Json): string {
  if (Array.isArray(value)) return `[${value.map(canonical).sort().join()}]`;
  if (isRecord(value)) {
    const fields = Object.keys(value).filter((k) => value[k] !== undefined).sort();
    return `{${fields.map((k) => `${JSON.stringify(k)}:${canonical(value[k])}`).join()}}`;
  }
  return JSON.stringify(value) ?? "null";
}

/** The side of the right shape when the other is not; the rule only sees two sound values. */
const records = (rule: (local: Entry, remote: Entry) => Json): MergeFn => (local, remote) =>
  isRecord(local) && isRecord(remote) ? rule(local, remote) : isRecord(remote) ? remote : local;

const lists = (rule: (local: Json[], remote: Json[]) => Json): MergeFn => (local, remote) =>
  Array.isArray(local) && Array.isArray(remote) ? rule(local, remote) : Array.isArray(remote) ? remote : local;

/** Rule 1. */
const maxOf: MergeFn = (local, remote) => {
  const l = asNumber(local);
  const r = asNumber(remote);
  if (l === null) return r ?? local;
  return r === null ? l : Math.max(l, r);
};

/** Rule 4: the server never wins this key. */
const keepLocal: MergeFn = (local, remote) => (local === undefined ? remote : local);

/** Entry by entry; `rule` settles the ones both sides hold. */
const perEntry = (rule: MergeFn): MergeFn =>
  records((local, remote) => {
    const out = { ...remote };
    for (const [key, ours] of Object.entries(local)) out[key] = key in remote ? rule(ours, remote[key]) : ours;
    return out;
  });

/** Union of two lists of records, those of the same `id` settled by `rule`. */
const unionBy = (id: (entry: Entry) => string | null, rule: MergeFn): MergeFn =>
  lists((local, remote) => {
    const out = new Map<string, Json>();
    for (const entry of [...local, ...remote]) {
      const key = isRecord(entry) ? id(entry) : null;
      if (key !== null) out.set(key, out.has(key) ? rule(out.get(key), entry) : entry);
    }
    return [...out.values()];
  });

const unionStrings = (local: Json, remote: Json): string[] =>
  [...new Set([remote, local].flatMap((list) => (Array.isArray(list) ? list : [])))].filter((entry) => typeof entry === "string");

/**
 * Of two copies of one thing, the one whose rank is higher, its first number
 * first. Equal ranks with different contents still need one winner on which
 * both devices agree.
 */
const highest = (rank: (entry: Entry) => number[]): MergeFn =>
  records((local, remote) => {
    if (JSON.stringify(local) === JSON.stringify(remote)) return local;
    const theirs = rank(remote);
    const gap = rank(local).map((value, i) => value - theirs[i]).find((difference) => difference !== 0);
    const localWins = gap === undefined ? canonical(local) >= canonical(remote) : gap > 0;
    return localWins ? { ...remote, ...local } : { ...local, ...remote };
  });

// ── Cards ───────────────────────────────────────────────────────────

/**
 * A lapse count never goes down, so the copy with more of them holds a failure
 * the other has never heard of, however recently the other was reviewed: the
 * later copy winning sent a forgotten word away for months. The review this
 * loses costs one asking. At equal lapses, the later review.
 *
 * Simulated on 300 cards and two devices, one of them offline for a week now
 * and then: words below 80 % fall from 1.1 % to 0.1 %, for 3 % more reviews.
 */
const mergeCard = highest((card) => {
  const fsrs = isRecord(card.fsrs) ? card.fsrs : {};
  return [
    count(fsrs.lapses),
    Math.max(time(card.lastReview), time(fsrs.last_review)),
    asNumber(card.repetitions) ?? count(fsrs.reps),
  ];
});

const mergeCards = unionBy((card) => (typeof card.id === "string" ? card.id : null), mergeCard);

// ── Progress ────────────────────────────────────────────────────────

/** Two are only read by older builds: `vocabularyMastered`, and `level` beside the points. */
const MONOTONIC_PROGRESS = ["termsLearned", "vocabularyMastered", "longestStreak", "totalStudyDays", "level"];

/** Counters that only mean something next to `lastStudyDate`. */
const DAY_SCOPED_PROGRESS = ["currentStreak", "todayNewCards", "todayReviewedCards"];

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Two devices used on alternate days each see half of the same streak. A streak
 * of n ending on day d is the days d-n+1..d: when the two runs touch or overlap
 * the days add up to one run; when they do not, the more recent one stands.
 */
function mergeStreaks(local: Entry, remote: Entry): number {
  const [last, first] = [local, remote]
    .map((side) => {
      const end = Math.round(time(side.lastStudyDate) / DAY_MS);
      return { end, start: end - count(side.currentStreak) + 1 };
    })
    .sort((a, b) => b.end - a.end);
  const touching = first.end >= first.start && first.end >= last.start - 1;
  return last.end - (touching ? Math.min(first.start, last.start) : last.start) + 1;
}

const mergeProgress = records((local, remote) => {
  const out: Entry = { ...remote, ...local };
  for (const field of MONOTONIC_PROGRESS) {
    if (field in out) out[field] = maxOf(local[field], remote[field]);
  }
  out.lessonsCompleted = unionStrings(local.lessonsCompleted, remote.lessonsCompleted);

  // A streak is not monotonic: the larger would revive one that is broken. The
  // side that studied last owns the day's numbers.
  const localDay = time(local.lastStudyDate);
  const remoteDay = time(remote.lastStudyDate);
  const fresher = remoteDay > localDay ? remote : local;
  out.lastStudyDate = fresher.lastStudyDate;
  for (const field of DAY_SCOPED_PROGRESS) {
    out[field] = localDay === remoteDay ? maxOf(local[field], remote[field]) : fresher[field];
  }
  if (localDay > 0 && remoteDay > 0) {
    out.currentStreak = mergeStreaks(local, remote);
    out.longestStreak = maxOf(out.longestStreak, out.currentStreak);
  }
  return out;
});

// ── Course path ─────────────────────────────────────────────────────

/** When each unit was first passed, as local day keys. */
const earliestDay: MergeFn = (local, remote) =>
  typeof local !== "string" || (typeof remote === "string" && remote < local) ? remote : local;

const mergePathProgress = records((local, remote) => {
  const out: Entry = { ...remote, ...local };
  const completed = unionStrings(local.completedUnits, remote.completedUnits);
  out.completedUnits = completed;
  // The cursor stays where this device has it, unless the merge shows that unit
  // as done and the other side's as still to do: a new device starts at unit-01
  // and would pull the path back there.
  if (
    typeof remote.currentUnit === "string" &&
    completed.includes(String(local.currentUnit)) &&
    !completed.includes(remote.currentUnit)
  ) {
    out.currentUnit = remote.currentUnit;
  }
  out.unitScores = perEntry(maxOf)(local.unitScores, remote.unitScores);
  out.completedOn = perEntry(earliestDay)(local.completedOn, remote.completedOn);
  return out;
});

// ── Gamification ────────────────────────────────────────────────────

/** An achievement is never locked again: the earliest unlock stands. */
const mergeAchievements = unionBy(
  (entry) => (typeof entry.id === "string" ? entry.id : null),
  highest(({ unlockedAt }) => [-(time(unlockedAt) || Infinity)])
);

const mergeXpHistory = unionBy(({ timestamp, total }) => `${timestamp}|${total}`, keepLocal);

const events = (history: Json): Entry[] => (Array.isArray(history) ? history.filter(isRecord) : []);

const mergeGamification = records((local, remote) => {
  const out: Entry = { ...remote, ...local };
  const sides = [local, remote].map((side) => {
    const history = events(side.xpHistory);
    const at = history.map(({ timestamp }) => time(timestamp));
    return {
      side,
      history,
      latest: at.reduce((a, b) => Math.max(a, b), 0),
      // A full history has dropped the events before its first one.
      since: history.length < MAX_XP_HISTORY ? 0 : at.reduce((a, b) => Math.min(a, b)),
    };
  });
  const history = events(mergeXpHistory(local.xpHistory, remote.xpHistory)).sort(
    (a, b) => time(a.timestamp) - time(b.timestamp)
  );
  out.xpHistory = history.slice(-MAX_XP_HISTORY);

  // The larger total would drop what the other device earned apart. Each total is
  // the gains its history still names, which add up, over older ones, common to both.
  const since = Math.max(...sides.map((s) => s.since));
  const gains = (list: Entry[], worth: (event: Entry) => number) =>
    list.reduce((sum, event) => (time(event.timestamp) >= since ? sum + worth(event) : sum), 0);
  const addUp = (field: string, worth: (event: Entry) => number) => {
    const older = sides.map((s) => count(s.side[field]) - gains(s.history, worth));
    return Math.max(0, ...older) + gains(history, worth);
  };
  out.totalXP = addUp("totalXP", ({ total }) => count(total));
  out.totalReviews = addUp("totalReviews", () => 1);
  out.totalTermsLearned = maxOf(local.totalTermsLearned, remote.totalTermsLearned);
  out.achievements = mergeAchievements(local.achievements, remote.achievements);

  // Snapshots, which nothing dates: the side that earned points last has the say.
  const [ours, theirs] = sides;
  if (ours.latest === theirs.latest) {
    out.currentStreak = maxOf(local.currentStreak, remote.currentStreak);
    out.lastSessionPerfect = local.lastSessionPerfect === true || remote.lastSessionPerfect === true;
  } else {
    const fresher = ours.latest > theirs.latest ? local : remote;
    out.currentStreak = fresher.currentStreak;
    out.lastSessionPerfect = fresher.lastSessionPerfect;
  }
  return out;
});

// ── Kana, kanji, tones, tests ───────────────────────────────────────

/** By sign, the one answered last: a miss sends a box back to 0, so the larger box would undo it. */
const mergeMastery = perEntry(highest(({ lastSeen, seen }) => [count(lastSeen), count(seen)]));

/** The goal is this device's. A day keeps the larger of each count: adding them would count a merged day twice. */
const mergeKanaDaily = records((local, remote) => ({
  ...remote,
  ...local,
  days: perEntry(
    records((ours, theirs) => ({
      ...(perEntry(maxOf)(ours, theirs) as Entry),
      done: ours.done === true || theirs.done === true,
    }))
  )(local.days, remote.days),
}));

const mergeTries = perEntry(highest(({ total, correct }) => [count(total), count(correct)]));

const mergeTestResults = unionBy(({ testId, date }) => `${testId}|${date}`, keepLocal);

// ── What is synchronised ────────────────────────────────────────────

/**
 * The one place a synchronised key is declared: its name in this browser, its
 * name on the server (older rows have it, so it never changes) and its rule.
 */
const SYNCED: [key: string, remote: string, merge: MergeFn][] = [
  [KEYS.cards, "cards", mergeCards],
  [KEYS.progress, "progress", mergeProgress],
  [KEYS.courseProgress, "path_progress", mergePathProgress],
  [KEYS.gamification, "gamification", mergeGamification],
  [KEYS.settings, "settings", keepLocal],
  [KEYS.speedRecord, "speed_record", maxOf],
  [KEYS.studyTime, "study_time", perEntry(maxOf)],
  // Counts only, "settled:" and any other prefix included: see lib/mistakes.ts.
  [KEYS.mistakes, "mistakes", perEntry(maxOf)],
  [KEYS.kanaProgress, "kana_progress", mergeMastery],
  [KEYS.kanjiProgress, "kanji_progress", mergeMastery],
  [KEYS.kanaDaily, "kana_daily", mergeKanaDaily],
  [KEYS.toneDrillProgress, "tone_drill", mergeTries],
  [KEYS.accentDrillProgress, "accent_drill", mergeTries],
  [KEYS.readingKnownWords, "reading_known_words", unionStrings],
  [KEYS.testResults, "test_results", mergeTestResults],
];

/** The Mandarin edition keeps the bare names its rows had when it was alone. */
const remoteName = (segment: LanguageSegment, name: string) =>
  segment === DEFAULT_LANGUAGE ? name : scopedKey(segment, name);

/**
 * Every edition, whichever is being viewed: one account covers them all.
 *
 * `marker` is when the edition was last reset, in epoch ms. Saves are merged,
 * so without it the next device to save would bring back what was erased.
 */
export const SYNCED_EDITIONS = LANGUAGE_SEGMENTS.map((segment) => ({
  segment,
  marker: { local: scopedKey(segment, KEYS.resetAt), remote: remoteName(segment, "reset_at") },
  keys: SYNCED.map(([key, remote, merge]) => ({
    local: scopedKey(segment, key),
    remote: remoteName(segment, remote),
    merge,
  })),
}));
