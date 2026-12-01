import { NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";
import { channels as fallbackChannels } from "../../../../data/channels";

export const dynamic = "force-dynamic";

type StreamRecord = {
  id: string;
  name: string;
  streamUrl: string | null;
  embedUrl: string | null;
  sourceUrl: string | null;
};

export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const id = decodeURIComponent(params.id);
  if (!/^[a-zA-Z0-9_-]{1,100}$/.test(id)) {
    return NextResponse.json({ ok: false, error: "Invalid channel id" }, { status: 400 });
  }

  let channel: StreamRecord | undefined;
  const databaseUrl = process.env.DATABASE_URL;
  if (databaseUrl) {
    try {
      const sql = neon(databaseUrl);
      const rows = await sql`
        SELECT id, name, stream_url AS "streamUrl",
               embed_url AS "embedUrl", source_url AS "sourceUrl"
        FROM channels WHERE id = ${id} AND is_active = TRUE LIMIT 1
      `;
      channel = rows[0] as StreamRecord | undefined;
    } catch {
      // Continue with the bundled directory if the database is unavailable.
    }
  }

  if (!channel) {
    const fallback = fallbackChannels.find((item) => item.id === id);
    if (fallback) channel = { ...fallback, embedUrl: fallback.embedUrl ?? null };
  }
  if (!channel) {
    return NextResponse.json({ ok: false, error: "Channel not found" }, { status: 404 });
  }

  const type = channel.streamUrl?.toLowerCase().includes(".m3u8")
    ? "hls"
    : channel.embedUrl?.includes("youtube.com") || channel.embedUrl?.includes("youtu.be")
      ? "youtube"
      : channel.embedUrl
        ? "embed"
        : "unavailable";

  return NextResponse.json({
    ok: true,
    channel: { id: channel.id, name: channel.name },
    player: {
      type,
      streamUrl: channel.streamUrl,
      embedUrl: channel.embedUrl,
      sourceUrl: channel.sourceUrl,
      playable: type !== "unavailable",
      verified: false,
      note: "A configured URL is not proof of live playback; test the player before marking it verified."
    }
  }, { headers: { "Cache-Control": "no-store" } });
}
