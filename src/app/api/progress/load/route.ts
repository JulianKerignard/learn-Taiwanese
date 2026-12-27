import { gzipSync } from "node:zlib";
import { NextRequest } from "next/server";
import { getDb } from "@/lib/db";
import { getSessionUserId } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const id = await getSessionUserId();
    if (id === null) return Response.json({ error: "Non connecté" }, { status: 401 });

    const db = getDb();
    const rows = db
      .prepare("SELECT key, data FROM user_data WHERE user_id = ?")
      .all(id) as { key: string; data: string }[];

    const result: Record<string, unknown> = {};
    for (const row of rows) {
      try {
        result[row.key] = JSON.parse(row.data);
      } catch {
        result[row.key] = row.data;
      }
    }
    if (!request.headers.get("accept-encoding")?.includes("gzip")) return Response.json(result);
    // Next compresses pages, not route handlers: a login downloaded 634 KB for 900 cards.
    return new Response(gzipSync(JSON.stringify(result)), {
      headers: { "Content-Type": "application/json", "Content-Encoding": "gzip" },
    });
  } catch (error) {
    console.error("Load error:", error);
    return Response.json({ error: "Erreur chargement" }, { status: 500 });
  }
}
