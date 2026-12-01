import { NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";

export const dynamic = "force-dynamic";

export async function GET() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    return NextResponse.json({ error: "Database is not configured" }, { status: 503 });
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
    return NextResponse.json(rows, {
      headers: { "Cache-Control": "no-store, max-age=0" },
    });
  } catch {
    return NextResponse.json({ error: "Unable to load channels" }, { status: 500 });
  }
}
