import { createHash } from "node:crypto";
import { gzipSync } from "node:zlib";
import { getSessionUserId } from "@/lib/auth";
import { progressRowsOf, readRows } from "@/lib/saved-progress";

export async function GET(request: Request) {
  try {
    const id = await getSessionUserId();
    if (id === null) return Response.json({ error: "Non connecté" }, { status: 401 });

    const rows = progressRowsOf(id);
    // Every page load asks for this, and a finished parcours weighs over 1 Mo:
    // answer 304 when nothing changed. A proxy that compresses marks the tag W/.
    const hash = createHash("sha1").update(String(id));
    for (const row of rows) hash.update(`\n${row.key}\n${row.data}`);
    const etag = `"${hash.digest("hex")}"`;
    const headers = { ETag: etag, "Cache-Control": "private, no-cache", Vary: "Cookie, Accept-Encoding" };
    if (request.headers.get("if-none-match")?.replace(/^W\//, "") === etag) {
      return new Response(null, { status: 304, headers });
    }

    const progress = readRows(rows);
    // Next compresses its pages, not the route handlers: 634 Ko for 900 cards.
    if (!request.headers.get("accept-encoding")?.includes("gzip")) return Response.json(progress, { headers });
    return new Response(gzipSync(JSON.stringify(progress)), {
      headers: { ...headers, ETag: `W/${etag}`, "Content-Type": "application/json", "Content-Encoding": "gzip" },
    });
  } catch (error) {
    console.error("Load error:", error);
    return Response.json({ error: "Le serveur n’a pas pu lire ta progression" }, { status: 500 });
  }
}
