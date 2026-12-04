import { NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";

export const dynamic = "force-dynamic";

export async function GET() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    return NextResponse.json(
      { ok: false, error: "DATABASE_URL is not configured. Channel data must come from the database API." },
      { status: 503, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  }

  try {
    const sql = neon(databaseUrl);
    const rows = await sql`
      SELECT id, name, category, description,
             stream_url AS "streamUrl",
             source_url AS "sourceUrl"
      FROM channels
      WHERE is_active = TRUE
      ORDER BY sort_order ASC, name ASC
    `;
    const channels = rows.map((row: Record<string, unknown>) => ({
      ...row,
      streamUrl: typeof row.streamUrl === "string" ? row.streamUrl : null,
      // The player is HLS/API-only. YouTube or arbitrary iframe embeds are not returned.
      embedUrl: null,
      playbackType: typeof row.streamUrl === "string" && /\\.m3u8(?:$|\\?)/i.test(row.streamUrl) ? "hls" : "unavailable",
    }));
    return NextResponse.json(channels, {
      headers: {
        "Cache-Control": "no-store, max-age=0",
        "X-Channel-Source": "neon-database-api",
      },
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Unable to load channels from the database API." },
      { status: 503, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  }
}
