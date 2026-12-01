import { NextRequest, NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";
import { isAdminAuthenticated } from "../../../../lib/admin-auth";

export const dynamic = "force-dynamic";

function database() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Database is not configured");
  return neon(url);
}

function validChannel(body: Record<string, unknown>) {
  const categories = ["News", "Entertainment", "Sports", "Public"];
  return typeof body.id === "string" && /^[a-z0-9-]{2,60}$/.test(body.id) &&
    typeof body.name === "string" && body.name.trim().length > 0 && body.name.length <= 100 &&
    typeof body.description === "string" && body.description.length <= 500 &&
    typeof body.category === "string" && categories.includes(body.category) &&
    (body.streamUrl == null || typeof body.streamUrl === "string") &&
    (body.embedUrl == null || typeof body.embedUrl === "string") &&
    (body.sourceUrl == null || typeof body.sourceUrl === "string");
}

function cleanUrl(value: unknown) {
  if (value == null || value === "") return null;
  if (typeof value !== "string" || value.length > 2000) return undefined;
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) ? url.toString() : undefined;
  } catch {
    return undefined;
  }
}

export async function GET() {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const sql = database();
    const rows = await sql`SELECT id, name, category, description, stream_url AS "streamUrl", embed_url AS "embedUrl", source_url AS "sourceUrl", is_active AS "isActive", sort_order AS "sortOrder" FROM channels ORDER BY sort_order ASC, name ASC`;
    return NextResponse.json(rows, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Could not load channels" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  let body: Record<string, unknown>;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }
  if (!validChannel(body)) return NextResponse.json({ error: "Please check the required fields" }, { status: 400 });
  const streamUrl = cleanUrl(body.streamUrl);
  const embedUrl = cleanUrl(body.embedUrl);
  const sourceUrl = cleanUrl(body.sourceUrl);
  if (streamUrl === undefined || embedUrl === undefined || sourceUrl === undefined) return NextResponse.json({ error: "URLs must be valid HTTP or HTTPS links" }, { status: 400 });
  try {
    const sql = database();
    await sql`INSERT INTO channels (id, name, category, description, stream_url, embed_url, source_url, is_active, sort_order) VALUES (${body.id}, ${(body.name as string).trim()}, ${body.category}, ${(body.description as string).trim()}, ${streamUrl}, ${embedUrl}, ${sourceUrl}, ${body.isActive !== false}, ${Number.isInteger(body.sortOrder) ? body.sortOrder : 100})`;
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Could not add channel. The ID may already exist." }, { status: 409 });
  }
}

export async function PATCH(request: NextRequest) {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  let body: Record<string, unknown>;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }
  if (!validChannel(body)) return NextResponse.json({ error: "Please check the required fields" }, { status: 400 });
  const streamUrl = cleanUrl(body.streamUrl);
  const embedUrl = cleanUrl(body.embedUrl);
  const sourceUrl = cleanUrl(body.sourceUrl);
  if (streamUrl === undefined || embedUrl === undefined || sourceUrl === undefined) return NextResponse.json({ error: "URLs must be valid HTTP or HTTPS links" }, { status: 400 });
  try {
    const sql = database();
    const result = await sql`UPDATE channels SET name=${(body.name as string).trim()}, category=${body.category}, description=${(body.description as string).trim()}, stream_url=${streamUrl}, embed_url=${embedUrl}, source_url=${sourceUrl}, is_active=${body.isActive !== false}, sort_order=${Number.isInteger(body.sortOrder) ? body.sortOrder : 100}, updated_at=NOW() WHERE id=${body.id} RETURNING id`;
    if (!result.length) return NextResponse.json({ error: "Channel not found" }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Could not update channel" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const id = request.nextUrl.searchParams.get("id");
  if (!id || !/^[a-z0-9-]{2,60}$/.test(id)) return NextResponse.json({ error: "Invalid channel ID" }, { status: 400 });
  try {
    const sql = database();
    const result = await sql`DELETE FROM channels WHERE id=${id} RETURNING id`;
    if (!result.length) return NextResponse.json({ error: "Channel not found" }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Could not delete channel" }, { status: 500 });
  }
}
