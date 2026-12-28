import { KEYS, RESET_MARKER, SYNCED_KEYS, remoteSyncKey, resetAllData } from "@/lib/storage";
import { LANGUAGES, LANGUAGE_SEGMENTS, type LanguageSegment } from "@/lib/language";
import { MAX_XP_HISTORY } from "@/lib/gamification";

/**
 * Client/server reconciliation for the eleven synced localStorage keys.
 *
 * The descent (syncDown) used to overwrite localStorage with whatever the server
 * held. That loses work whenever the two sides diverge, and they diverge for a
 * reason nobody chooses: signing the session cookie invalidates every existing
 * session, so on the next deploy every user is logged out. Anyone who keeps
 * revising while logged out and then logs back in would have handed the server's
 * older snapshot the last word.
 *
 * The ascent had the same flaw the other way round: a save replaced the row, so
 * two signed-in devices erased each other's work. The save route now applies the
 * very rules below, with the incoming value as "local" and the row as "remote".
 *
 * There is no common ancestor to diff against, so the merge below is a set of
 * per-key rules, in order of preference:
 *
 *   1. Monotonic counter (totalXP, totalReviews, longestStreak, totalStudyDays…)
 *      — take the larger. Neither side can legitimately count down.
 *   2. Set (cards, lessonsCompleted, achievements, per-day study time, mistakes)
 *      — take the union; resolve a collision with the freshest timestamp when
 *      the entry carries one, otherwise the larger count.
 *   3. Dated field (lastStudyDate and the day-scoped counters hanging off it)
 *      — take the side whose date is newer.
 *   4. Anything else — a device preference, a cursor — KEEPS THE LOCAL VALUE.
 *      When we cannot prove the server is ahead we do not overwrite: replaying
 *      one review is cheap, losing a week of offline revision is not.
 */

type Json = unknown;
type MergeFn = (local: Json, remote: Json) => Json;

// ── Merge primitives ────────────────────────────────────────────────

function isRecord(value: Json): value is Record<string, Json> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asNumber(value: Json): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

/** Rule 1. Non-numeric on one side loses; non-numeric on both keeps local. */
function maxOf(local: Json, remote: Json): Json {
  const l = asNumber(local);
  const r = asNumber(remote);
  if (l === null && r === null) return local;
  if (l === null) return remote;
  if (r === null) return local;
  return Math.max(l, r);
}

/** Epoch ms of an ISO date, 0 when absent or unparseable. */
function time(value: Json): number {
  if (typeof value !== "string" || !value) return 0;
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? 0 : parsed;
}

/** Rule 2 for plain string lists. Remote first so local order survives last. */
function unionStrings(local: Json, remote: Json): string[] {
  const out = new Set<string>();
  for (const list of [remote, local]) {
    if (!Array.isArray(list)) continue;
    for (const entry of list) if (typeof entry === "string") out.add(entry);
  }
  return [...out];
}

/** Rule 1 applied entry by entry: study minutes per day, mistakes per word. */
function maxPerEntry(local: Json, remote: Json): Json {
  if (!isRecord(local)) return isRecord(remote) ? remote : local;
  if (!isRecord(remote)) return local;
  const out: Record<string, Json> = {};
  for (const key of new Set([...Object.keys(remote), ...Object.keys(local)])) {
    out[key] = maxOf(local[key], remote[key]);
  }
  return out;
}

/** When each thing first happened, as local day keys: the earlier day is the one on which it did. */
function earliestPerEntry(local: Json, remote: Json): Record<string, Json> {
  const out: Record<string, Json> = isRecord(remote) ? { ...remote } : {};
  for (const [key, day] of Object.entries(isRecord(local) ? local : {})) {
    const other = out[key];
    if (typeof day === "string" && !(typeof other === "string" && other < day)) out[key] = day;
  }
  return out;
}

/** Rule 4 as an explicit strategy: the server never wins this key. */
function keepLocal(local: Json, remote: Json): Json {
  return local === undefined ? remote : local;
}

// ── Cards ───────────────────────────────────────────────────────────

/**
 * How much work a card carries: when it was last reviewed, then how many times.
 * Both FSRS and the legacy SM-2 fields are consulted — a card written by an old
 * build has no `fsrs` block.
 */
function cardRank(card: Record<string, Json>): [number, number] {
  const fsrs = isRecord(card.fsrs) ? card.fsrs : undefined;
  const reviewed = Math.max(time(card.lastReview), fsrs ? time(fsrs.last_review) : 0);
  const reps = asNumber(card.repetitions) ?? asNumber(fsrs?.reps) ?? 0;
  return [reviewed, reps];
}

/** Union by id, keeping the most recently reviewed copy. Ties keep local. */
function mergeCards(local: Json, remote: Json): Json {
  if (!Array.isArray(local)) return Array.isArray(remote) ? remote : local;
  if (!Array.isArray(remote)) return local;

  const byId = new Map<string, Record<string, Json>>();
  const consider = (entry: Json) => {
    if (!isRecord(entry) || typeof entry.id !== "string") return;
    const kept = byId.get(entry.id);
    if (!kept) {
      byId.set(entry.id, entry);
      return;
    }
    const [keptAt, keptReps] = cardRank(kept);
    const [at, reps] = cardRank(entry);
    if (at > keptAt || (at === keptAt && reps > keptReps)) byId.set(entry.id, entry);
  };

  // Local first: a strict improvement is needed to displace it, so an exact tie
  // — same review date, same rep count — leaves the local card in place.
  for (const card of local) consider(card);
  for (const card of remote) consider(card);
  return [...byId.values()];
}

// ── Progress ────────────────────────────────────────────────────────

/** Counters that only ever grow. */
const MONOTONIC_PROGRESS = [
  "termsLearned",
  "vocabularyMastered",
  "longestStreak",
  "totalStudyDays",
  "level",
] as const;

/** Counters that only mean something next to `lastStudyDate`. */
const DAY_SCOPED_PROGRESS = ["currentStreak", "todayNewCards", "todayReviewedCards"] as const;

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Two devices used on alternate days each see half of the same streak. A streak
 * of n ending on day d is the days d-n+1..d: when the two runs touch or overlap
 * the days add up to one run; when they do not, the more recent one stands.
 */
function mergeStreaks(local: Record<string, Json>, remote: Record<string, Json>): number {
  const [last, first] = [local, remote]
    .map((side) => {
      const end = Math.round(time(side.lastStudyDate) / DAY_MS);
      return { end, start: end - (asNumber(side.currentStreak) ?? 0) + 1 };
    })
    .sort((a, b) => b.end - a.end);
  const touching = first.end >= first.start && first.end >= last.start - 1;
  return last.end - (touching ? Math.min(first.start, last.start) : last.start) + 1;
}

function mergeProgress(local: Json, remote: Json): Json {
  if (!isRecord(local)) return isRecord(remote) ? remote : local;
  if (!isRecord(remote)) return local;

  // Spread order is rule 4: any field not named below keeps the local value
  // (dailyGoal, and anything a future version adds).
  const out: Record<string, Json> = { ...remote, ...local };

  for (const field of MONOTONIC_PROGRESS) out[field] = maxOf(local[field], remote[field]);
  out.lessonsCompleted = unionStrings(local.lessonsCompleted, remote.lessonsCompleted);

  // A streak is not monotonic: taking the max would resurrect a streak the user
  // actually broke. The side that studied more recently owns the day's numbers.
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
}

// ── Course path ─────────────────────────────────────────────────────

function mergePathProgress(local: Json, remote: Json): Json {
  if (!isRecord(local)) return isRecord(remote) ? remote : local;
  if (!isRecord(remote)) return local;

  // `currentUnit` is a cursor, not a fact: it keeps the local value by spread —
  // unless it points at a unit the merge shows as done and the other side's does
  // not. A new device starts at unit-01 and would pull the parcours back there.
  const out: Record<string, Json> = { ...remote, ...local };
  const completed = unionStrings(local.completedUnits, remote.completedUnits);
  out.completedUnits = completed;
  if (
    typeof remote.currentUnit === "string" &&
    completed.includes(String(local.currentUnit)) &&
    !completed.includes(remote.currentUnit)
  ) {
    out.currentUnit = remote.currentUnit;
  }
  out.unitScores = maxPerEntry(local.unitScores, remote.unitScores);
  if (local.completedOn || remote.completedOn) out.completedOn = earliestPerEntry(local.completedOn, remote.completedOn);
  out.chapterProgress = maxPerEntry(local.chapterProgress, remote.chapterProgress);
  return out;
}

// ── Gamification ────────────────────────────────────────────────────

const MONOTONIC_GAMIFICATION = ["totalXP", "totalReviews", "totalTermsLearned"] as const;

/**
 * The union of two XP histories is unbounded — one event per review, forever —
 * and this key has to fit under the server's per-key ceiling. An event costs 98
 * bytes, so 2000 of them is 191 Ko: far more than the seven days the XP chart
 * actually reads, and small enough that the merge can never blow the ceiling.
 */

/** Union by id, keeping the earliest unlock: an achievement is never re-locked. */
function mergeAchievements(local: Json, remote: Json): Json {
  if (!Array.isArray(local)) return Array.isArray(remote) ? remote : local;
  if (!Array.isArray(remote)) return local;

  const byId = new Map<string, Record<string, Json>>();
  for (const list of [local, remote]) {
    for (const entry of list) {
      if (!isRecord(entry) || typeof entry.id !== "string") continue;
      const kept = byId.get(entry.id);
      if (!kept) {
        byId.set(entry.id, entry);
        continue;
      }
      const keptAt = time(kept.unlockedAt);
      const at = time(entry.unlockedAt);
      if (at > 0 && (keptAt === 0 || at < keptAt)) byId.set(entry.id, entry);
    }
  }
  return [...byId.values()];
}

function lastEventTime(history: Json): number {
  if (!Array.isArray(history)) return 0;
  let latest = 0;
  for (const entry of history) {
    if (isRecord(entry)) latest = Math.max(latest, time(entry.timestamp));
  }
  return latest;
}

function mergeXpHistory(local: Json, remote: Json): Json {
  if (!Array.isArray(local)) return Array.isArray(remote) ? remote : local;
  if (!Array.isArray(remote)) return local;

  const byEvent = new Map<string, Record<string, Json>>();
  for (const list of [remote, local]) {
    for (const entry of list) {
      if (!isRecord(entry)) continue;
      byEvent.set(`${String(entry.timestamp)}|${String(entry.total)}`, entry);
    }
  }
  const events = [...byEvent.values()].sort((a, b) => time(a.timestamp) - time(b.timestamp));
  return events.slice(-MAX_XP_HISTORY);
}

function mergeGamification(local: Json, remote: Json): Json {
  if (!isRecord(local)) return isRecord(remote) ? remote : local;
  if (!isRecord(remote)) return local;

  const out: Record<string, Json> = { ...remote, ...local };
  for (const field of MONOTONIC_GAMIFICATION) out[field] = maxOf(local[field], remote[field]);
  out.achievements = mergeAchievements(local.achievements, remote.achievements);
  const history = mergeXpHistory(local.xpHistory, remote.xpHistory);
  out.xpHistory = history;
  // Every gain is in the history, so the union of the two histories counts what
  // two devices earned apart; the larger total alone would drop one side's.
  if (Array.isArray(history)) {
    const earned = history.reduce((sum: number, event) => sum + (isRecord(event) ? asNumber(event.total) ?? 0 : 0), 0);
    out.totalXP = maxOf(out.totalXP, earned);
    out.totalReviews = maxOf(out.totalReviews, history.length);
  }

  // `currentStreak` and `lastSessionPerfect` are snapshots rather than counters.
  // Nothing dates them directly, so trust the side that earned XP most recently.
  const fresher =
    lastEventTime(remote.xpHistory) > lastEventTime(local.xpHistory) ? remote : local;
  out.currentStreak = fresher.currentStreak;
  out.lastSessionPerfect = fresher.lastSessionPerfect;
  return out;
}

// ── Kana / kanji mastery ────────────────────────────────────────────

/**
 * Rule 2 for a Leitner map (KanaProgress, KanjiProgress): union by sign, and on
 * a collision the entry answered most recently wins. A box is not monotonic — a
 * wrong answer sends it back to 0 — so taking the larger box would resurrect a
 * sign the learner just failed. Ties go to more answers seen, then to local.
 */
function mergeMastery(local: Json, remote: Json): Json {
  if (!isRecord(local)) return isRecord(remote) ? remote : local;
  if (!isRecord(remote)) return local;

  const out: Record<string, Json> = { ...local };
  for (const [id, theirs] of Object.entries(remote)) {
    const ours = local[id];
    if (!isRecord(theirs)) continue;
    if (!isRecord(ours)) {
      out[id] = theirs;
      continue;
    }
    const ourAt = asNumber(ours.lastSeen) ?? 0;
    const theirAt = asNumber(theirs.lastSeen) ?? 0;
    const ourSeen = asNumber(ours.seen) ?? 0;
    const theirSeen = asNumber(theirs.seen) ?? 0;
    if (theirAt > ourAt || (theirAt === ourAt && theirSeen > ourSeen)) out[id] = theirs;
  }
  return out;
}

/**
 * The daily kana session: the goal is a device preference (local wins), the
 * days are a union, and a day practised on two devices keeps the larger count
 * of each field — two sessions the same day both happened, but adding them
 * would double-count a day already merged once.
 */
function mergeKanaDaily(local: Json, remote: Json): Json {
  if (!isRecord(local)) return isRecord(remote) ? remote : local;
  if (!isRecord(remote)) return local;

  const ourDays = isRecord(local.days) ? local.days : {};
  const theirDays = isRecord(remote.days) ? remote.days : {};
  const days: Record<string, Json> = { ...ourDays };
  for (const [day, theirs] of Object.entries(theirDays)) {
    const ours = ourDays[day];
    if (!isRecord(theirs)) continue;
    if (!isRecord(ours)) {
      days[day] = theirs;
      continue;
    }
    const max = (field: string) => Math.max(asNumber(ours[field]) ?? 0, asNumber(theirs[field]) ?? 0);
    days[day] = {
      seconds: max("seconds"),
      answers: max("answers"),
      learned: max("learned"),
      done: ours.done === true || theirs.done === true,
    };
  }
  return { ...local, days };
}

// ── Key table ───────────────────────────────────────────────────────

const MERGE_BY_KEY: Record<string, MergeFn> = {
  [KEYS.cards]: mergeCards,
  [KEYS.progress]: mergeProgress,
  [KEYS.courseProgress]: mergePathProgress,
  [KEYS.gamification]: mergeGamification,
  // A device preference: no timestamp can arbitrate it, so local wins.
  [KEYS.settings]: keepLocal,
  [KEYS.speedRecord]: maxOf,
  [KEYS.studyTime]: maxPerEntry,
  [KEYS.mistakes]: maxPerEntry,
  [KEYS.kanaProgress]: mergeMastery,
  [KEYS.kanjiProgress]: mergeMastery,
  [KEYS.kanaDaily]: mergeKanaDaily,
};

interface SyncKey {
  segment: LanguageSegment;
  local: string;
  remote: string;
  merge: MergeFn;
}

/**
 * The eleven pairs, for every edition. One account covers them all: resolving
 * only the edition being viewed meant a login on /taiwan left /japon unmerged,
 * and the first answer there replaced the server's copy with a near-empty one.
 */
const SYNC_KEYS: SyncKey[] = LANGUAGE_SEGMENTS.flatMap((segment) =>
  SYNCED_KEYS.map(({ key, remote }) => ({
    segment,
    local: `${LANGUAGES[segment].storagePrefix}-${key}`,
    remote: remoteSyncKey(segment, remote),
    merge: MERGE_BY_KEY[key],
  }))
);

const markerKey = (segment: LanguageSegment) => ({
  local: `${LANGUAGES[segment].storagePrefix}-${RESET_MARKER.key}`,
  remote: remoteSyncKey(segment, RESET_MARKER.remote),
});

/** What the server keeps when `incoming` reaches a row that already holds `stored`. */
export function mergeSaved(remoteKey: string, incoming: unknown, stored: unknown): unknown {
  const entry = SYNC_KEYS.find((k) => k.remote === remoteKey);
  return entry && stored !== undefined ? entry.merge(incoming, stored) : incoming;
}

/** Serialised without regard to field or list order: every synced list is a set. */
function canonical(value: Json): string {
  if (Array.isArray(value)) return `[${value.map(canonical).sort().join()}]`;
  if (isRecord(value)) {
    const fields = Object.keys(value).filter((k) => value[k] !== undefined).sort();
    return `{${fields.map((k) => `${JSON.stringify(k)}:${canonical(value[k])}`).join()}}`;
  }
  return JSON.stringify(value) ?? "null";
}

// ── Visible sync state ──────────────────────────────────────────────

export type SyncStatus = "idle" | "syncing" | "synced" | "error";

export interface SyncState {
  status: SyncStatus;
  /** Human-readable reason, present when status is "error". */
  message?: string;
  at?: number;
}

/**
 * A failed save used to be swallowed: it returned false and nobody looked.
 * The user kept revising, convinced their progress was safe. The state below is
 * what SyncStatus renders, so a rejected save is impossible to miss.
 */
let syncState: SyncState = { status: "idle" };
const listeners = new Set<() => void>();

export function getSyncState(): SyncState {
  return syncState;
}

export function subscribeSyncState(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function setSyncState(next: SyncState): void {
  syncState = next;
  for (const listener of listeners) listener();
}

async function failureMessage(res: Response): Promise<string> {
  let detail = "";
  try {
    const body: unknown = await res.json();
    if (isRecord(body) && typeof body.error === "string") detail = body.error;
  } catch {
    // Non-JSON error body: the status code carries the message instead.
  }
  if (res.status === 401) return "Tu n’es plus connecté : ta progression reste dans ce navigateur";
  if (res.status === 413) return detail || "Ta progression est trop volumineuse pour le serveur";
  return detail || `Le serveur a refusé ta progression (${res.status})`;
}

// ── Session ─────────────────────────────────────────────────────────

type Account = { id: number; username: string };

/** The signed-in account, null when signed out, undefined when nobody answered. */
async function fetchAccount(): Promise<Account | null | undefined> {
  try {
    const res = await fetch(`/api/auth/me`);
    if (!res.ok) return undefined;
    const data = await res.json();
    return data.user || null;
  } catch {
    return undefined;
  }
}

export async function checkUser(): Promise<Account | null> {
  return (await fetchAccount()) ?? null;
}

/** `create`: opens the account when no one has that name. Without it, the answer is `unknown`, the name as it would be kept. */
export async function login(username: string, create = false): Promise<{ user?: Account; error?: string; unknown?: string }> {
  try {
    const res = await fetch(`/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, create }),
    });
    // A failure of the server is no answer; a refusal says why.
    if (res.status >= 500) return {};
    const data = await res.json();
    return res.ok && data.user ? { user: data.user } : { error: data.error, unknown: data.unknown };
  } catch {
    return {};
  }
}

/** Account the data in this browser belongs to. Outlives the logout on purpose. */
const OWNER_KEY = "sync-owner";

/**
 * Puts the previous account's data aside and brings back the new one's. Without
 * this, signing in as someone else merged the first person's cards and streak
 * into the second one's account, for good. Kept rather than cleared: what was
 * studied while signed out has never reached the server.
 */
function swapAccountData(from: string, to: string): void {
  dirty.clear();
  for (const segment of LANGUAGE_SEGMENTS) {
    for (const key of [...Object.values(KEYS), RESET_MARKER.key]) {
      const name = `${LANGUAGES[segment].storagePrefix}-${key}`;
      const theirs = localStorage.getItem(name);
      const mine = localStorage.getItem(`account-${to}/${name}`);
      // Removed before it is written again: the two copies may not fit at once.
      localStorage.removeItem(name);
      localStorage.removeItem(`account-${to}/${name}`);
      if (theirs !== null) localStorage.setItem(`account-${from}/${name}`, theirs);
      if (mine !== null) localStorage.setItem(name, mine);
    }
  }
}

/**
 * Ties this browser to the signed-in account and pulls its progress. `signingIn`
 * tells a login from a page load: only at login can the data already here be
 * anonymous, and join the account instead of answering to it.
 */
export async function connectAccount(userId: number, signingIn = false): Promise<boolean> {
  let owner: string | null;
  try {
    owner = localStorage.getItem(OWNER_KEY);
    if (owner !== null && owner !== String(userId)) swapAccountData(owner, String(userId));
    localStorage.setItem(OWNER_KEY, String(userId));
  } catch {
    // localStorage full or unavailable: nothing to protect, nothing to sync.
    return false;
  }
  isConnected = true;
  return syncDown(signingIn && owner === null);
}

// ── Transfer ────────────────────────────────────────────────────────

/** Parsed local value; undefined when never written, or unreadable — never pushed as is. */
function readLocal(key: string): Json {
  const raw = localStorage.getItem(key);
  if (raw === null) return undefined;
  try { return JSON.parse(raw); } catch { return undefined; }
}

const localMarker = (segment: LanguageSegment) => asNumber(readLocal(markerKey(segment).local)) ?? 0;

const UNREACHABLE = "Le serveur ne répond pas : ta progression reste dans ce navigateur";
/** Browsers drop a `keepalive` request over 64 Ko, body included. */
const KEEPALIVE_BYTES = 60_000;

/** Local names written since they last reached the server. */
const dirty = new Set<string>();

/** Names in a save still being compressed: a page that closes now has to send them itself. */
const packing = new Set<string>();

/** Gzipped, or null where the browser cannot. A 900-card store goes from 634 Ko to 63. */
async function gzip(body: string): Promise<Blob | null> {
  if (typeof CompressionStream === "undefined") return null;
  const zipped = new Blob([body]).stream().pipeThrough(new CompressionStream("gzip"));
  return new Response(zipped).blob();
}

/** One save request. Resolves with the server's answer. */
async function post(body: string, names: Iterable<string>, leaving: boolean): Promise<Response> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  // What fits in a last request leaves at once, as it is: compression only ends
  // after the page may be gone.
  if (leaving && new Blob([body]).size <= KEEPALIVE_BYTES) {
    return fetch(`/api/progress/save`, { method: "POST", headers, body, keepalive: true });
  }
  for (const name of names) packing.add(name);
  const zipped = await gzip(body).catch(() => null);
  for (const name of names) packing.delete(name);
  if (zipped) headers["Content-Encoding"] = "gzip";
  return fetch(`/api/progress/save`, {
    method: "POST",
    headers,
    body: zipped ?? body,
    keepalive: leaving && zipped !== null && zipped.size <= KEEPALIVE_BYTES,
  });
}

/** Sends the named keys, one request per edition. */
async function push(names: Iterable<string>, leaving = false): Promise<boolean> {
  const wanted = new Set(names);
  // Snapshot every key at once, so an await cannot interleave a write.
  const bodies = LANGUAGE_SEGMENTS.flatMap((segment) => {
    const body: Record<string, Json> = {};
    for (const { local, remote } of SYNC_KEYS.filter((k) => k.segment === segment && wanted.has(k.local))) {
      const value = readLocal(local);
      if (value !== undefined) body[remote] = value;
    }
    if (Object.keys(body).length === 0) return [];
    const marker = localMarker(segment);
    if (marker > 0) body[markerKey(segment).remote] = marker;
    return [JSON.stringify(body)];
  });
  for (const name of wanted) dirty.delete(name);
  if (bodies.length === 0) return true;

  const failed = (message: string) => {
    for (const name of wanted) dirty.add(name);
    setSyncState({ status: "error", message, at: Date.now() });
    return false;
  };
  setSyncState({ status: "syncing" });
  try {
    const answers = await Promise.all(bodies.map((body) => post(body, wanted, leaving)));
    const refused = answers.find((res) => !res.ok);
    // 409: the edition was reset elsewhere since. Pulling settles it.
    if (refused?.status === 409) return syncDown();
    if (refused) return failed(await failureMessage(refused));
  } catch {
    return failed(UNREACHABLE);
  }
  setSyncState({ status: "synced", at: Date.now() });
  return true;
}

let lastPull = 0;

/**
 * Pulls the server copy and MERGES it into localStorage (see the rules at the
 * top of this file), then pushes back what the server lacks so both sides
 * converge. Returns false only when the server copy could not be read at all.
 *
 * An edition reset elsewhere since the last pull is emptied here first —
 * except when `claiming` anonymous data, which that reset was never about.
 */
export async function syncDown(claiming = false): Promise<boolean> {
  const outdated: string[] = [];
  try {
    const res = await fetch(`/api/progress/load`);
    if (!res.ok) {
      setSyncState({ status: "error", message: await failureMessage(res), at: Date.now() });
      return false;
    }
    const data: unknown = await res.json();
    if (!isRecord(data)) return false;
    lastPull = Date.now();

    let changed = false;
    for (const segment of LANGUAGE_SEGMENTS) {
      const keys = SYNC_KEYS.filter((k) => k.segment === segment);
      const marker = markerKey(segment);
      const theirs = asNumber(data[marker.remote]) ?? 0;
      const ours = localMarker(segment);
      if (theirs > ours) {
        if (!claiming) for (const { local } of keys) localStorage.removeItem(local);
        localStorage.setItem(marker.local, String(theirs));
        changed = true;
      }

      for (const { local, remote, merge } of keys) {
        const incoming = ours > theirs ? undefined : data[remote];
        // Most pulls find both sides alike, and one runs on every page load:
        // comparing the text spares the merge below, a quarter of a second of
        // blocked page on a phone with 900 cards.
        if (incoming !== undefined && localStorage.getItem(local) === JSON.stringify(incoming)) continue;
        const existing = readLocal(local);
        const next =
          existing === undefined ? incoming : incoming === undefined ? existing : merge(existing, incoming);
        if (next === undefined) continue;
        const merged = canonical(next);
        if (existing === undefined || merged !== canonical(existing)) {
          localStorage.setItem(local, JSON.stringify(next));
          changed = true;
        }
        // Local-only cards, local settings: the server has never seen them.
        if (incoming === undefined || merged !== canonical(incoming)) outdated.push(local);
      }
    }
    // Pages read localStorage once: tell the ones already mounted to re-read.
    if (changed) window.dispatchEvent(new Event("storage"));
  } catch {
    setSyncState({ status: "error", message: UNREACHABLE, at: Date.now() });
    return false;
  }

  if (outdated.length > 0) await push(outdated);
  else setSyncState({ status: "synced", at: Date.now() });
  return true;
}

const SAVE_DELAY_MS = 3000;
/** Steady activity keeps pushing the debounce back: past this, save anyway. */
const SAVE_MAX_WAIT_MS = 20_000;
/** A tab coming back after this long catches up with the other devices. */
const PULL_AFTER_MS = 5 * 60 * 1000;

let saveTimeout: ReturnType<typeof setTimeout> | null = null;
let waitingSince = 0;
/** null: not known yet, or the last answer was a failure. */
let isConnected: boolean | null = null;

/** Queues a localStorage name (already scoped to its edition) for the next save. */
export function scheduleSync(name: string): void {
  if (!SYNC_KEYS.some((k) => k.local === name)) return;
  if (dirty.size === 0 || waitingSince === 0) waitingSince = Date.now();
  dirty.add(name);
  if (saveTimeout) clearTimeout(saveTimeout);
  const left = Math.max(0, waitingSince + SAVE_MAX_WAIT_MS - Date.now());
  saveTimeout = setTimeout(() => void flushSync(), Math.min(SAVE_DELAY_MS, left));
}

/** Sends what is queued without waiting for the delay. */
export async function flushSync(leaving = false): Promise<void> {
  if (saveTimeout) clearTimeout(saveTimeout);
  saveTimeout = null;
  waitingSince = 0;
  const queued = leaving ? [...dirty, ...packing] : [...dirty];
  if (queued.length === 0) return;
  if (isConnected === null && !leaving) {
    const account = await fetchAccount();
    // No answer is not "signed out": caching it as such stopped every later
    // save of the visit. The keys stay queued for the next attempt.
    if (account === undefined) {
      setSyncState({ status: "error", message: UNREACHABLE, at: Date.now() });
      return;
    }
    isConnected = account !== null;
  }
  if (isConnected && !(await push(queued, leaving))) isConnected = null;
}

// Whatever is queued leaves with the page; what does not fit in a last request
// is found missing, and sent, by the pull of the next visit.
if (typeof window !== "undefined") {
  window.addEventListener("pagehide", () => void flushSync(true));
  window.addEventListener("online", () => void flushSync());
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") void flushSync(true);
    else if (isConnected && Date.now() - lastPull > PULL_AFTER_MS) void syncDown();
  });
  // Another tab signed in as someone else: this one still shows, and would save,
  // the previous account's progress.
  window.addEventListener("storage", (event) => {
    if (event.key === OWNER_KEY && event.oldValue !== null && event.oldValue !== event.newValue) {
      window.location.reload();
    }
  });
}

// Call this when user logs out
export function setConnected(connected: boolean): void {
  isConnected = connected;
}

/**
 * Erases one edition, on the account then here. Saves are merged, so blank
 * values would change nothing: the marker is what tells the server, and then
 * the other devices, to drop what they hold from before it.
 *
 * Throws, with nothing erased, when the account's copy could not be: erased
 * here only, the next pull would bring everything back.
 */
export async function resetEdition(segment: LanguageSegment): Promise<void> {
  const account = await fetchAccount();
  if (account === undefined) throw new Error("unreachable");
  if (account) {
    const { local, remote } = markerKey(segment);
    const marker = Math.max(localMarker(segment) + 1, Date.now());
    const res = await fetch(`/api/progress/save`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [remote]: marker }),
    });
    if (!res.ok) throw new Error(String(res.status));
    localStorage.setItem(local, String(marker));
  }
  resetAllData();
}
