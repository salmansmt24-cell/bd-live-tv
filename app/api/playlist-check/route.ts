import { NextRequest, NextResponse } from "next/server";
import { playlistCandidates } from "../../../data/playlist-candidates";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

async function probe(url: string) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4500);
  try {
    const response = await fetch(url, {
      method: "GET",
      headers: { Range: "bytes=0-4095", Accept: "application/vnd.apple.mpegurl, application/x-mpegURL, */*" },
      cache: "no-store",
      redirect: "follow",
      signal: controller.signal,
    });
    if (!response.ok) return { ok: false, reason: `manifest_http_${response.status}` };
    const body = (await response.text()).slice(0, 16000);
    if (!body.trimStart().startsWith("#EXTM3U")) return { ok: false, reason: "not_hls_manifest" };
    const segment = body.split(/\\r?\\n/).map(line => line.trim()).find(line => line && !line.startsWith("#"));
    if (!segment) return { ok: false, reason: "empty_manifest" };
    const segmentUrl = new URL(segment, response.url).toString();
    const segmentController = new AbortController();
    const segmentTimer = setTimeout(() => segmentController.abort(), 4500);
    try {
      const segmentResponse = await fetch(segmentUrl, {
        method: "GET", headers: { Range: "bytes=0-1023" }, cache: "no-store", redirect: "follow", signal: segmentController.signal,
      });
      if (!segmentResponse.ok) return { ok: false, reason: `segment_http_${segmentResponse.status}` };
      await segmentResponse.body?.cancel();
      return { ok: true, reason: "manifest_and_first_segment_reachable" };
    } finally { clearTimeout(segmentTimer); }
  } catch (error) {
    return { ok: false, reason: error instanceof Error && error.name === "AbortError" ? "timeout" : "network_error" };
  } finally { clearTimeout(timer); }
}

export async function GET(request: NextRequest) {
  const offset = Math.max(0, Number(request.nextUrl.searchParams.get("offset") || 0));
  const limit = Math.min(5, Math.max(1, Number(request.nextUrl.searchParams.get("limit") || 5)));
  const batch = playlistCandidates.slice(offset, offset + limit);
  const results = await Promise.all(batch.map(async channel => ({
    id: channel.id,
    name: channel.name,
    ...(await probe(channel.streamUrl)),
    checkedAt: new Date().toISOString(),
  })));
  return NextResponse.json({ offset, limit, total: playlistCandidates.length, results }, {
    headers: { "Cache-Control": "no-store, max-age=0" },
  });
}
