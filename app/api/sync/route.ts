import { NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";

export const dynamic = "force-dynamic";
export const maxDuration = 20;

function parseM3U(input: string) {
  const lines = input.split(/\r?\n/);
  const items: Array<{ name: string; category: string; url: string }> = [];
  let pending: { name: string; category: string } | null = null;
  for (const line of lines) {
    const value = line.trim();
    if (!value) continue;
    if (value.startsWith("#EXTINF:")) {
      const name = value.split(",").slice(1).join(",").trim() || "Unnamed channel";
      const group = value.match(/group-title="([^"]+)"/i)?.[1] || "Entertainment";
      pending = { name, category: group };
    } else if (!value.startsWith("#") && pending) {
      try {
        const url = new URL(value);
        if (url.protocol === "https:" && /\.m3u8?(?:$|\?)/i.test(url.pathname + url.search)) {
          items.push({ ...pending, url: url.toString() });
        }
      } catch { /* Ignore malformed playlist entries. */ }
      pending = null;
    }
  }
  return items;
}

function safeId(name: string) {
  return name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70) || "channel";
}

export async function POST(request: Request) {
  const secret = process.env.CRON_SECRET;
  const supplied = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!secret || supplied !== secret) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const sourceUrl = process.env.CHANNEL_SOURCE_M3U_URL;
  if (!sourceUrl) {
    return NextResponse.json({ ok: false, error: "Set CHANNEL_SOURCE_M3U_URL to a playlist you own or are licensed to use." }, { status: 400 });
  }
  if (!sourceUrl.startsWith("https://")) {
    return NextResponse.json({ ok: false, error: "Only HTTPS playlist sources are accepted." }, { status: 400 });
  }
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ ok: false, error: "DATABASE_URL is not configured." }, { status: 503 });
  }

  try {
    const response = await fetch(sourceUrl, { cache: "no-store", signal: AbortSignal.timeout(10000) });
    if (!response.ok) return NextResponse.json({ ok: false, error: "Playlist source returned an error", httpStatus: response.status }, { status: 502 });
    const playlist = await response.text();
    if (playlist.length > 5_000_000) return NextResponse.json({ ok: false, error: "Playlist is too large." }, { status: 413 });
    const items = parseM3U(playlist);
    if (!items.length) return NextResponse.json({ ok: false, error: "No HTTPS HLS entries found. Existing channels were not changed." }, { status: 422 });

    const sql = neon(process.env.DATABASE_URL);
    let imported = 0;
    for (const item of items) {
      const id = safeId(item.name);
      await sql`
        INSERT INTO channels (id, name, category, description, stream_url, embed_url, source_url, is_active, sort_order)
        VALUES (${id}, ${item.name}, ${item.category}, 'Imported from configured authorized M3U source', ${item.url}, NULL, ${sourceUrl}, TRUE, 500)
        ON CONFLICT (id) DO UPDATE SET
          stream_url = EXCLUDED.stream_url,
          source_url = EXCLUDED.source_url,
          is_active = TRUE,
          updated_at = NOW()
      `;
      imported++;
    }
    return NextResponse.json({ ok: true, imported, message: "Imported HTTPS HLS entries. Playback still requires individual verification." });
  } catch {
    return NextResponse.json({ ok: false, error: "Playlist sync failed. Check source access and database configuration." }, { status: 500 });
  }
}
