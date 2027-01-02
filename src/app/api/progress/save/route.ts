import { gunzipSync } from "node:zlib";
import { NextRequest } from "next/server";
import { getSessionUserId, isSameOrigin } from "@/lib/auth";
import { isRecord } from "@/lib/merge";
import { saveProgressOf } from "@/lib/saved-progress";

/** The whole body, inflated. Each key has its own ceiling, see saved-progress.ts. */
const MAX_BODY_BYTES = 4 * 1024 * 1024;

const refuse = (error: string, status: number) => Response.json({ error }, { status });

class TooLarge extends Error {}

/**
 * The body as text. The client gzips it, except for the last save of a page
 * being closed. The ceiling is the size once inflated, enforced while
 * inflating: a few kilobytes can expand to gigabytes.
 */
async function readBody(request: NextRequest): Promise<string> {
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) throw new TooLarge();

  // Byte budget, not UTF-16 units: CJK text is 3 bytes per character, so
  // String.length let ~3x the stated limit through.
  const bytes = Buffer.from(await request.arrayBuffer());
  if (bytes.length > MAX_BODY_BYTES) throw new TooLarge();
  if (request.headers.get("content-encoding") !== "gzip") return bytes.toString("utf8");
  try {
    return gunzipSync(bytes, { maxOutputLength: MAX_BODY_BYTES }).toString("utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ERR_BUFFER_TOO_LARGE") throw new TooLarge();
    return "";
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!isSameOrigin(request)) return refuse("Origine refusée", 403);
    const id = await getSessionUserId();
    if (id === null) return refuse("Non connecté", 401);

    const text = await readBody(request);
    let body: unknown;
    try {
      body = JSON.parse(text);
    } catch {
      // Left undefined: not JSON, or not gzip.
    }
    if (!isRecord(body)) return refuse("Corps invalide", 400);

    const outcome = saveProgressOf(id, body);
    switch (outcome.status) {
      case "unknown-account":
        return refuse("Compte inconnu", 401);
      case "outdated":
        return refuse("Progression réinitialisée sur un autre appareil", 409);
      case "too-large":
        return refuse(outcome.message, 413);
      case "ok":
        return Response.json({ ok: true, saved: outcome.saved });
    }
  } catch (error) {
    if (error instanceof TooLarge) return refuse("Charge trop volumineuse", 413);
    console.error("Save error:", error);
    return refuse("Le serveur n’a pas pu enregistrer ta progression", 500);
  }
}
