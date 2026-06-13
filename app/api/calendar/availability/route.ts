import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }
  if (!session.coachId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const blocks = await db.availabilityBlock.findMany({
    where: { coachId: session.coachId },
    orderBy: [{ weekday: "asc" }, { start: "asc" }]
  });
  return NextResponse.json(blocks);
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session?.coachId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json().catch(() => ({}));
  const incoming: Array<{ weekday: number; start: number; end: number }> = Array.isArray(body.blocks)
    ? body.blocks
    : [];

  // Validate
  const sanitized = incoming
    .filter((b) =>
      Number.isFinite(b.weekday) && b.weekday >= 0 && b.weekday <= 6 &&
      Number.isFinite(b.start) && Number.isFinite(b.end) &&
      b.start >= 0 && b.end <= 24 * 60 && b.end > b.start
    )
    .map((b) => ({
      coachId: session.coachId!,
      weekday: Math.floor(b.weekday),
      start: Math.floor(b.start),
      end: Math.floor(b.end)
    }));

  // Replace all blocks for this coach in one transaction
  await db.$transaction([
    db.availabilityBlock.deleteMany({ where: { coachId: session.coachId } }),
    ...sanitized.map((data) => db.availabilityBlock.create({ data }))
  ]);

  return NextResponse.json({ ok: true, count: sanitized.length });
}
