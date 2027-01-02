import { getDb } from "@/lib/db";
import { SYNCED_EDITIONS, asNumber } from "@/lib/merge";

/** The account's copy of the progress: one row per synchronised key. Server only. */

/**
 * Per-key ceiling. A fully reviewed card store for the Mandarin corpus, 1188
 * cards, weighs 582 KB, about 500 bytes a card: 2 MB covers some 4200 cards,
 * the corpus and as many added from the readings.
 */
const MAX_KEY_BYTES = 2 * 1024 * 1024;

function parse(raw: string | undefined): unknown {
  if (raw === undefined) return undefined;
  try {
    return JSON.parse(raw);
  } catch {
    return undefined;
  }
}

export type SaveOutcome =
  | { status: "ok"; saved: number }
  /** Some of it dates from before a reset made on another device, and was left out. */
  | { status: "outdated" }
  /** One key passes the ceiling and was left out; the others are saved. */
  | { status: "too-large"; message: string }
  | { status: "unknown-account" };

/**
 * Merges a save into the rows it reaches, never over them: the sender only
 * knows what its own browser holds, and another device may have saved since.
 * Erasing goes through the edition's reset marker.
 */
export function saveProgressOf(userId: number, body: Record<string, unknown>): SaveOutcome {
  const db = getDb();
  // The session id is signed, but the account may be gone.
  if (!db.prepare("SELECT 1 FROM users WHERE id = ?").get(userId)) return { status: "unknown-account" };

  const select = db.prepare("SELECT data FROM user_data WHERE user_id = ? AND key = ?");
  const erase = db.prepare("DELETE FROM user_data WHERE user_id = ? AND key = ?");
  const upsert = db.prepare(
    `INSERT INTO user_data (user_id, key, data, updated_at)
     VALUES (?, ?, ?, datetime('now'))
     ON CONFLICT(user_id, key) DO UPDATE SET data = excluded.data, updated_at = datetime('now')`
  );
  const stored = (key: string) => (select.get(userId, key) as { data: string } | undefined)?.data;

  let saved = 0;
  let outdated = false;
  let tooLarge = "";
  // Read, merge and write in one transaction: two saves cannot interleave.
  db.transaction(() => {
    for (const { keys, marker } of SYNCED_EDITIONS) {
      const sent = keys.filter(({ remote }) => body[remote] !== undefined && body[remote] !== null);
      const theirs = asNumber(body[marker.remote]) ?? 0;
      if (sent.length === 0 && theirs === 0) continue;

      const ours = asNumber(parse(stored(marker.remote))) ?? 0;
      if (theirs < ours) {
        outdated = true;
        continue;
      }
      if (theirs > ours) {
        for (const { remote } of keys) erase.run(userId, remote);
        upsert.run(userId, marker.remote, JSON.stringify(theirs));
      }

      for (const { remote, merge } of sent) {
        const row = stored(remote);
        const current = parse(row);
        const serialized = JSON.stringify(current === undefined ? body[remote] : merge(body[remote], current));
        const size = Buffer.byteLength(serialized, "utf8");
        if (size > MAX_KEY_BYTES) {
          // With the numbers: the client shows this text.
          tooLarge = `Clé "${remote}" trop volumineuse (${Math.round(size / 1024)} Ko, maximum ${MAX_KEY_BYTES / 1024} Ko)`;
          continue;
        }
        if (serialized !== row) upsert.run(userId, remote, serialized);
        saved++;
      }
    }
  })();

  if (outdated) return { status: "outdated" };
  return tooLarge ? { status: "too-large", message: tooLarge } : { status: "ok", saved };
}

/** The rows as they are stored, in a stable order. */
export function progressRowsOf(userId: number): { key: string; data: string }[] {
  return getDb().prepare("SELECT key, data FROM user_data WHERE user_id = ? ORDER BY key").all(userId) as {
    key: string;
    data: string;
  }[];
}

/** Those rows read, without the unreadable ones: the device that has that key sends it again. */
export function readRows(rows: { key: string; data: string }[]): Record<string, unknown> {
  return Object.fromEntries(rows.map(({ key, data }) => [key, parse(data)]).filter(([, value]) => value !== undefined));
}
