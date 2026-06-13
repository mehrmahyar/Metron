import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

const ALLOWED_INTERVALS = new Set([
  "week",
  "month",
  "quarter",
  "year",
  "one_time",
  "session_pack"
]);

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "COACH" || !session.coachId) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }
  const plans = await db.plan.findMany({
    where: { coachId: session.coachId },
    orderBy: { createdAt: "asc" }
  });
  return NextResponse.json(plans);
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session || session.role !== "COACH" || !session.coachId) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }
  const body = await req.json().catch(() => ({}));
  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (!name) return NextResponse.json({ error: "name required" }, { status: 400 });

  const priceCents = Math.max(0, Math.round(Number(body.priceCents) || 0));
  const interval =
    typeof body.interval === "string" && ALLOWED_INTERVALS.has(body.interval)
      ? body.interval
      : "month";
  const sessionsIncluded =
    body.sessionsIncluded == null || body.sessionsIncluded === ""
      ? null
      : Math.max(1, Math.round(Number(body.sessionsIncluded)));
  const color = typeof body.color === "string" ? body.color.slice(0, 16) : "#2A6F6B";

  const created = await db.plan.create({
    data: {
      coachId: session.coachId,
      name,
      priceCents,
      interval,
      sessionsIncluded,
      color,
      active: true
    }
  });
  return NextResponse.json(created, { status: 201 });
}
