import { NextResponse } from "next/server";
import { playlistCandidates } from "../../../data/playlist-candidates";

export const dynamic = "force-dynamic";

// This archive is old and does not establish playback availability or redistribution rights.
// Keep candidate URLs server-side; expose metadata only until each feed is reviewed.
export async function GET() {
  return NextResponse.json(
    playlistCandidates.map(({ id, name }) => ({
      id: `playlist-${id}`,
      name,
      category: /news/i.test(name) ? "News" : /sports|gazi|d sports/i.test(name) ? "Sports" : "Entertainment",
      description: "Imported from BD IPTV playlist · stream and permissions not verified",
      streamUrl: null,
      embedUrl: null,
      sourceUrl: null,
      verificationStatus: "pending",
    })),
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}
