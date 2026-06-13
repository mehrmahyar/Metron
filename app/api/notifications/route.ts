import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

const KNOWN_KEYS = new Set([
  "newCheckin",
  "painFlag",
  "bookingRequest",
  "weeklyDigest",
  "clientMessage"
]);

export async function GET() {
  const s = await getSession();
  if (!s) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rows = await db.notificationPref.findMany({ where: { userId: s.id } });
  const out: Record<string, boolean> = {};
  // Default to true for all known keys
  for (const key of KNOWN_KEYS) out[key] = true;
  // Apply any persisted overrides
  for (const r of rows) {
    if (KNOWN_KEYS.has(r.key)) out[r.key] = r.enabled;
  }
  return NextResponse.json(out);
}

export async function POST(req: Request) {
  const s = await getSession();
  if (!s) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const { key, enabled } = body as { key?: string; enabled?: boolean };

  if (!key || !KNOWN_KEYS.has(key)) {
    return NextResponse.json({ error: "Unknown preference key" }, { status: 400 });
  }
  if (typeof enabled !== "boolean") {
    return NextResponse.json({ error: "enabled must be boolean" }, { status: 400 });
  }

  await db.notificationPref.upsert({
    where: { userId_key: { userId: s.id, key } },
    update: { enabled },
    create: { userId: s.id, key, enabled }
  });

  return NextResponse.json({ ok: true });
}
