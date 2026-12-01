import { NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";
import { channels as fallbackChannels } from "../../../data/channels";

export const dynamic = "force-dynamic";
export const maxDuration = 20;

type ChannelRow = {
  id: string; name: string; streamUrl: string | null; embedUrl: string | null;
};

async function checkHls(url: string | null) {
  if (!url) return { status: "not_configured" as const };
  let parsed: URL;
  try { parsed = new URL(url); } catch { return { status: "invalid_url" as const }; }
  if (parsed.protocol !== "https:" || parsed.username || parsed.password) {
    return { status: "blocked_url" as const };
  }
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6500);
  try {
    const response = await fetch(parsed.toString(), {
      method: "GET",
      headers: { Range: "bytes=0-1023", "User-Agent": "BDLiveTV-StreamHealth/1.0" },
      redirect: "manual",
      cache: "no-store",
      signal: controller.signal
    });
    const contentType = response.headers.get("content-type") || "";
    await response.body?.cancel();
    if (response.status >= 300 && response.status < 400) return { status: "redirected" as const, httpStatus: response.status };
    if (response.ok || response.status === 206) {
      return { status: "reachable" as const, httpStatus: response.status, contentType };
    }
    return { status: "unreachable" as const, httpStatus: response.status };
  } catch {
    return { status: "unreachable" as const };
  } finally {
    clearTimeout(timeout);
  }
}

export async function GET() {
  let rows: ChannelRow[] = fallbackChannels.map((c) => ({
    id: c.id, name: c.name, streamUrl: c.streamUrl, embedUrl: c.embedUrl ?? null
  }));
  let source = "static-fallback";
  if (process.env.DATABASE_URL) {
    try {
      const sql = neon(process.env.DATABASE_URL);
      const dbRows = await sql`
        SELECT id, name, stream_url AS "streamUrl", embed_url AS "embedUrl"
        FROM channels WHERE is_active = TRUE ORDER BY sort_order ASC
      `;
      const byId = new Map(rows.map((r) => [r.id, r]));
      for (const row of dbRows as ChannelRow[]) {
        const prior = byId.get(row.id);
        byId.set(row.id, { ...prior, ...row, streamUrl: row.streamUrl || prior?.streamUrl || null, embedUrl: row.embedUrl || prior?.embedUrl || null });
      }
      rows = [...byId.values()];
      source = "database+static-merge";
    } catch { source = "static-fallback"; }
  }

  const results = await Promise.all(rows.map(async (channel) => ({
    id: channel.id,
    name: channel.name,
    stream: channel.streamUrl ? await checkHls(channel.streamUrl) : { status: "not_configured" as const },
    embed: channel.embedUrl ? "configured_not_playback_verified" : "not_configured"
  })));
  const reachable = results.filter((r) => r.stream.status === "reachable").length;
  return NextResponse.json({
    ok: true,
    checkedAt: new Date().toISOString(),
    source,
    summary: { total: results.length, directStreamsReachable: reachable, directStreamsConfigured: results.filter((r) => r.stream.status !== "not_configured").length, embedsConfigured: results.filter((r) => r.embed !== "not_configured").length },
    channels: results
  }, { headers: { "Cache-Control": "no-store" } });
}
