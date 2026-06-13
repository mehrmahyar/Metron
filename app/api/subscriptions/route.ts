import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { nextPeriodEnd } from "@/lib/billing";

export const dynamic = "force-dynamic";

// Assign a plan to a client → creates (or replaces) their subscription.
export async function POST(req: Request) {
  const session = await getSession();
  if (!session || session.role !== "COACH" || !session.coachId) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }
  const body = await req.json().catch(() => ({}));
  const clientId = typeof body.clientId === "string" ? body.clientId : "";
  const planId = typeof body.planId === "string" ? body.planId : "";
  if (!clientId || !planId) {
    return NextResponse.json({ error: "clientId and planId required" }, { status: 400 });
  }

  // Ownership: both the client and the plan must belong to this coach.
  const [client, plan] = await Promise.all([
    db.client.findFirst({ where: { id: clientId, coachId: session.coachId } }),
    db.plan.findFirst({ where: { id: planId, coachId: session.coachId } })
  ]);
  if (!client || !plan) {
    return NextResponse.json({ error: "client or plan not found" }, { status: 404 });
  }

  const now = new Date();
  const periodEnd = nextPeriodEnd(now, plan.interval);
  const data = {
    planId: plan.id,
    status: "active",
    priceCents: plan.priceCents,
    interval: plan.interval,
    startedAt: now,
    currentPeriodStart: now,
    currentPeriodEnd: periodEnd,
    cancelAtPeriodEnd: false,
    sessionsTotal: plan.sessionsIncluded,
    sessionsUsed: 0
  };

  // One subscription per client (clientId is unique) — upsert.
  const sub = await db.subscription.upsert({
    where: { clientId },
    create: { clientId, ...data },
    update: data
  });
  return NextResponse.json(sub, { status: 201 });
}
