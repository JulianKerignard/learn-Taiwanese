import { gunzipSync } from "node:zlib";
import { NextRequest } from "next/server";
import { getDb } from "@/lib/db";
import { getSessionUserId, isSameOrigin } from "@/lib/auth";
import { LANGUAGE_SEGMENTS } from "@/lib/language";
import { RESET_MARKER, SYNCED_KEYS, remoteSyncKey } from "@/lib/storage";
import { mergeSaved } from "@/lib/sync";

// The eleven synced keys, for every edition: the Mandarin rows keep their bare
// names, a later edition namespaces its own. Derived rather than restated so a
// third language cannot be silently rejected here.
const EDITIONS = LANGUAGE_SEGMENTS.map((segment) => ({
  keys: SYNCED_KEYS.map(({ remote }) => remoteSyncKey(segment, remote)),
  marker: remoteSyncKey(segment, RESET_MARKER.remote),
}));

/**
 * Per-key ceiling, measured rather than guessed.
 *
 * A fully reviewed card store for the current corpus — 88 units plus 10 lessons,
 * 1188 cards — serialises to 596 252 bytes (582 Ko), about 500 bytes per card
 * once the FSRS block carries a review date. The previous 512 Ko ceiling was
 * therefore below the size a learner who finishes the parcours necessarily
 * reaches: the "cards" key was rejected with a 413 that the client dropped in
 * silence, and every later save died the same way.
 *
 * 2 Mo covers ~4200 cards: the whole corpus plus the cards added freely from the
 * reading pages, with headroom for the corpus to keep growing. It stays well
 * under MAX_BODY_BYTES, which remains the real ceiling for a whole payload.
 */
const MAX_KEY_BYTES = 2 * 1024 * 1024;
const MAX_BODY_BYTES = 4 * 1024 * 1024;

class TooLarge extends Error {}

function parse(raw: string | undefined): unknown {
  if (raw === undefined) return undefined;
  try {
    return JSON.parse(raw);
  } catch {
    return undefined;
  }
}

/**
 * The body as text. The client gzips it, except for the last save of a page
 * being closed. The ceiling is the size once inflated, enforced while
 * inflating: a few kilobytes can expand to gigabytes.
 */
async function readBody(request: NextRequest): Promise<string | undefined> {
  const tooLarge = () => new TooLarge("Charge trop volumineuse");
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) throw tooLarge();

  // Byte budget, not UTF-16 units: CJK text is 3 bytes per character, so
  // String.length let ~3x the stated limit through.
  const bytes = Buffer.from(await request.arrayBuffer());
  if (bytes.length > MAX_BODY_BYTES) throw tooLarge();
  if (request.headers.get("content-encoding") !== "gzip") return bytes.toString("utf8");
  try {
    return gunzipSync(bytes, { maxOutputLength: MAX_BODY_BYTES }).toString("utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ERR_BUFFER_TOO_LARGE") throw tooLarge();
    return undefined;
  }
}

/**
 * A save is merged into the rows it reaches, never written over them: the
 * sender only knows what its own browser holds, and another signed-in device
 * may have saved since. Erasing goes through the edition's reset marker.
 */
export async function POST(request: NextRequest) {
  try {
    if (!isSameOrigin(request)) {
      return Response.json({ error: "Origine refusée" }, { status: 403 });
    }

    const id = await getSessionUserId();
    if (id === null) return Response.json({ error: "Non connecté" }, { status: 401 });

    const body = parse(await readBody(request)) as Record<string, unknown> | null | undefined;
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return Response.json({ error: "Corps invalide" }, { status: 400 });
    }

    const db = getDb();
    // The session id is signed, but the row must still exist: a deleted account
    // would otherwise write orphan rows (foreign_keys is ON, so it now fails loudly).
    const exists = db.prepare("SELECT 1 FROM users WHERE id = ?").get(id);
    if (!exists) return Response.json({ error: "Compte inconnu" }, { status: 401 });

    const upsert = db.prepare(
      `INSERT INTO user_data (user_id, key, data, updated_at)
       VALUES (?, ?, ?, datetime('now'))
       ON CONFLICT(user_id, key) DO UPDATE SET data = excluded.data, updated_at = datetime('now')`
    );

    const select = db.prepare("SELECT data FROM user_data WHERE user_id = ? AND key = ?");
    const stored = (key: string) => (select.get(id, key) as { data: string } | undefined)?.data;
    const erase = db.prepare("DELETE FROM user_data WHERE user_id = ? AND key = ?");
    const asMarker = (value: unknown) => (typeof value === "number" && Number.isFinite(value) ? value : 0);

    let saved = 0;
    let outdated = false;
    // Read, merge and write in one transaction: two saves cannot interleave.
    db.transaction(() => {
      for (const { keys, marker } of EDITIONS) {
        const sent = keys.filter((key) => body[key] !== undefined && body[key] !== null);
        const theirs = asMarker(body[marker]);
        if (sent.length === 0 && theirs === 0) continue;

        const ours = asMarker(parse(stored(marker)));
        // Data from before a reset made on another device: not to be revived.
        if (theirs < ours) {
          outdated = true;
          continue;
        }
        if (theirs > ours) {
          for (const key of keys) erase.run(id, key);
          upsert.run(id, marker, JSON.stringify(theirs));
        }

        for (const key of sent) {
          const row = stored(key);
          const serialized = JSON.stringify(mergeSaved(key, body[key], parse(row)));
          const size = Buffer.byteLength(serialized, "utf8");
          if (size > MAX_KEY_BYTES) {
            // Say the numbers: the client surfaces this text, and a rejection the
            // user can read is the whole point of not failing silently.
            throw new TooLarge(
              `Clé "${key}" trop volumineuse (${Math.round(size / 1024)} Ko, maximum ${Math.round(MAX_KEY_BYTES / 1024)} Ko)`
            );
          }
          if (serialized !== row) upsert.run(id, key, serialized);
          saved++;
        }
      }
    })();

    if (outdated) {
      return Response.json({ error: "Progression réinitialisée sur un autre appareil" }, { status: 409 });
    }
    return Response.json({ ok: true, saved });
  } catch (error) {
    if (error instanceof TooLarge) return Response.json({ error: error.message }, { status: 413 });
    console.error("Save error:", error);
    return Response.json({ error: "Le serveur n’a pas pu enregistrer ta progression" }, { status: 500 });
  }
}
