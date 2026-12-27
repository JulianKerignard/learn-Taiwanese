import { createHash } from "node:crypto";
import { getDb } from "@/lib/db";
import { getSessionUserId } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    const id = await getSessionUserId();
    if (id === null) return Response.json({ error: "Non connecté" }, { status: 401 });

    const db = getDb();
    const rows = db
      .prepare("SELECT key, data FROM user_data WHERE user_id = ? ORDER BY key")
      .all(id) as { key: string; data: string }[];

    // Every page load asks for this, and a finished parcours weighs over 1 Mo:
    // answer 304 when nothing changed. A proxy that compresses marks the tag W/.
    const hash = createHash("sha1").update(String(id));
    for (const row of rows) hash.update(`\n${row.key}\n${row.data}`);
    const etag = `"${hash.digest("hex")}"`;
    const headers = { ETag: etag, "Cache-Control": "private, no-cache", Vary: "Cookie" };
    if (request.headers.get("if-none-match")?.replace(/^W\//, "") === etag) {
      return new Response(null, { status: 304, headers });
    }

    const result: Record<string, unknown> = {};
    for (const row of rows) {
      try {
        result[row.key] = JSON.parse(row.data);
      } catch {
        result[row.key] = row.data;
      }
    }
    return Response.json(result, { headers });
  } catch (error) {
    console.error("Load error:", error);
    return Response.json({ error: "Erreur chargement" }, { status: 500 });
  }
}
