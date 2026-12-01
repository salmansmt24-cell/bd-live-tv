import { NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";
import { channels as fallbackChannels } from "../../../../data/channels";

export const dynamic = "force-dynamic";

export async function GET() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    return NextResponse.json(fallbackChannels, {
      headers: { "Cache-Control": "no-store, max-age=0", "X-Channel-Source": "static-fallback" },
    });
  }

  try {
    const sql = neon(databaseUrl);
    const rows = await sql`
      SELECT id, name, category, description,
             stream_url AS "streamUrl",
             embed_url AS "embedUrl",
             source_url AS "sourceUrl"
      FROM channels
      WHERE is_active = TRUE
      ORDER BY sort_order ASC, name ASC
    `;
    return NextResponse.json(rows.length ? rows : fallbackChannels, {
      headers: { "Cache-Control": "no-store, max-age=0", "X-Channel-Source": rows.length ? "database" : "static-fallback" },
    });
  } catch {
    return NextResponse.json(fallbackChannels, {
      headers: { "Cache-Control": "no-store, max-age=0", "X-Channel-Source": "static-fallback" },
    });
  }
}
