import { LANGUAGE_SEGMENTS, type LanguageSegment } from "@/lib/language";
import { SYNCED_EDITIONS, asNumber, canonical, isRecord } from "@/lib/merge";
import { KEYS, resetAllData, scopedKey } from "@/lib/storage";

/**
 * Exchanges with the account: what goes up, what comes down, and when. Neither
 * direction overwrites anything, both merge: the rules are in merge.ts.
 */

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
 * Names that account to the server, which refuses an exchange made under
 * another session (getSessionUserId): the cookie is shared by every tab, and
 * one that had not seen the change of account would mix two learners for good.
 */
function ownerHeader(): Record<string, string> {
  const owner = localStorage.getItem(OWNER_KEY);
  return owner === null ? {} : { "X-Account": owner };
}

/**
 * Puts the previous account's data aside and brings back the new one's. Without
 * this, signing in as someone else merged the first person's cards and streak
 * into the second one's account, for good. Kept rather than cleared: what was
 * studied while signed out has never reached the server.
 */
function swapAccountData(from: string, to: string): void {
  const names = LANGUAGE_SEGMENTS.flatMap((segment) => Object.values(KEYS).map((key) => scopedKey(segment, key)));
  const touched = names.flatMap((name) => [name, `account-${from}/${name}`, `account-${to}/${name}`]);
  const before = new Map([OWNER_KEY, ...touched].map((name) => [name, localStorage.getItem(name)] as const));
  const put = (name: string, value: string | null = null) => {
    if (value !== null) localStorage.setItem(name, value);
  };
  try {
    // Everything out before anything goes back in: the two copies may not fit at once.
    for (const name of touched) localStorage.removeItem(name);
    for (const name of names) {
      put(`account-${from}/${name}`, before.get(name));
      put(name, before.get(`account-${to}/${name}`));
    }
    localStorage.setItem(OWNER_KEY, to);
  } catch (error) {
    // Half done, the two accounts would be mixed at the next attempt.
    for (const name of touched) localStorage.removeItem(name);
    for (const [name, value] of before) put(name, value);
    throw error;
  }
  dirty.clear();
}

/** Ties this browser to the signed-in account and pulls its progress. */
export async function connectAccount(userId: number): Promise<boolean> {
  const account = String(userId);
  try {
    const owner = localStorage.getItem(OWNER_KEY);
    if (owner !== null && owner !== account) swapAccountData(owner, account);
  } catch {
    reportFull();
    return false;
  }
  isConnected = true;
  if (!(await syncDown())) return false;
  // Anonymous data has joined the account now, and not before: see syncDown().
  write(OWNER_KEY, account);
  return true;
}

// ── Transfer ────────────────────────────────────────────────────────

/** Parsed local value; undefined when never written, or unreadable — never pushed as is. */
function readLocal(key: string): unknown {
  const raw = localStorage.getItem(key);
  if (raw === null) return undefined;
  try { return JSON.parse(raw); } catch { return undefined; }
}

/** False when it does not fit. */
function write(name: string, value: string): boolean {
  try {
    localStorage.setItem(name, value);
    return true;
  } catch {
    return false;
  }
}

const markerAt = (name: string) => asNumber(readLocal(name)) ?? 0;

const UNREACHABLE = "Le serveur ne répond pas : ta progression reste dans ce navigateur";
const FULL = "Ce navigateur n’a plus de place : tes dernières réponses n’y sont pas gardées";

/** A write to localStorage failed: say so, the learner is working for nothing. */
export function reportFull(): void {
  setSyncState({ status: "error", message: FULL, at: Date.now() });
}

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
  const headers: Record<string, string> = { "Content-Type": "application/json", ...ownerHeader() };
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
  const bodies = SYNCED_EDITIONS.flatMap(({ marker, keys }) => {
    const body: Record<string, unknown> = {};
    for (const { local, remote } of keys) {
      const value = wanted.has(local) ? readLocal(local) : undefined;
      if (value !== undefined) body[remote] = value;
    }
    if (Object.keys(body).length === 0) return [];
    const resetAt = markerAt(marker.local);
    if (resetAt > 0) body[marker.remote] = resetAt;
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
 * Pulls the server copy and merges it into localStorage, then pushes back what
 * the server lacks so both sides converge. Returns false only when the server
 * copy could not be read at all.
 *
 * An edition reset elsewhere since the last pull is emptied here first, unless
 * this browser belongs to no account yet: what was studied in it before signing
 * in is not what that reset was about.
 */
export async function syncDown(): Promise<boolean> {
  const failed = (message: string) => {
    setSyncState({ status: "error", message, at: Date.now() });
    return false;
  };
  let data: unknown;
  try {
    const res = await fetch(`/api/progress/load`, { headers: ownerHeader() });
    if (!res.ok) return failed(await failureMessage(res));
    data = await res.json();
  } catch {
    return failed(UNREACHABLE);
  }
  if (!isRecord(data)) return failed(UNREACHABLE);
  lastPull = Date.now();

  const anonymous = localStorage.getItem(OWNER_KEY) === null;
  const outdated: string[] = [];
  let changed = false;
  let full = false;
  for (const { marker, keys } of SYNCED_EDITIONS) {
    const theirs = asNumber(data[marker.remote]) ?? 0;
    const ours = markerAt(marker.local);
    if (theirs > ours) {
      if (!anonymous) for (const { local } of keys) localStorage.removeItem(local);
      if (!write(marker.local, String(theirs))) full = true;
      changed = true;
    }

    for (const { local, remote, merge } of keys) {
      const incoming = ours > theirs ? undefined : data[remote];
      // Most pulls find both sides alike, and one runs on every page load:
      // comparing the text spares the merge below, a quarter of a second of
      // blocked page on a phone with 900 cards.
      if (incoming !== undefined && localStorage.getItem(local) === JSON.stringify(incoming)) continue;
      const existing = readLocal(local);
      const next = existing === undefined ? incoming : incoming === undefined ? existing : merge(existing, incoming);
      if (next === undefined) continue;
      const merged = canonical(next);
      if (existing === undefined || merged !== canonical(existing)) {
        // One that does not fit must not stop the others, nor the save below.
        if (write(local, JSON.stringify(next))) changed = true;
        else full = true;
      }
      // Local-only cards, local settings: the server has never seen them.
      if (incoming === undefined || merged !== canonical(incoming)) outdated.push(local);
    }
  }
  // Pages read localStorage once: tell the ones already mounted to re-read.
  if (changed) window.dispatchEvent(new Event("storage"));

  if (outdated.length > 0) await push(outdated);
  else setSyncState({ status: "synced", at: Date.now() });
  if (full) reportFull();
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
  if (!SYNCED_EDITIONS.some(({ keys }) => keys.some(({ local }) => local === name))) return;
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
    // A save that failed has nothing else to start it again.
    else if (dirty.size > 0) void flushSync();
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
    const { marker } = SYNCED_EDITIONS.find((edition) => edition.segment === segment)!;
    const resetAt = Math.max(markerAt(marker.local) + 1, Date.now());
    const res = await fetch(`/api/progress/save`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...ownerHeader() },
      body: JSON.stringify({ [marker.remote]: resetAt }),
    });
    if (!res.ok) throw new Error(String(res.status));
    write(marker.local, String(resetAt));
  }
  resetAllData(segment);
}
