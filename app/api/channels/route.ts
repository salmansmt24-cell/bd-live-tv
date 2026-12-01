import { NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";
import { channels as fallbackChannels, type Channel } from "../../../data/channels";

export const dynamic = "force-dynamic";

function mergeChannels(databaseRows: Channel[]): Channel[] {
  const databaseById = new Map(databaseRows.map((channel) => [channel.id, channel]));
  const merged = fallbackChannels.map((fallback) => {
    const database = databaseById.get(fallback.id);
    if (!database) return fallback;
    databaseById.delete(fallback.id);
    return {
      ...fallback,
      ...database,
      // Keep known official fallback players when a database row has no player.
      streamUrl: database.streamUrl || fallback.streamUrl || null,
      embedUrl: fallback.embedUrl || database.embedUrl || null,
      sourceUrl: database.sourceUrl || fallback.sourceUrl,
    };
  });
  return [...merged, ...databaseById.values()];
}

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
    const channels = mergeChannels(rows as Channel[]);
    return NextResponse.json(channels, {
      headers: {
        "Cache-Control": "no-store, max-age=0",
        "X-Channel-Source": rows.length ? "database+static-merge" : "static-fallback",
      },
    });
  } catch {
    return NextResponse.json(fallbackChannels, {
      headers: { "Cache-Control": "no-store, max-age=0", "X-Channel-Source": "static-fallback" },
    });
  }
}
