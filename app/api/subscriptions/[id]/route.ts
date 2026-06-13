import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { nextPeriodEnd } from "@/lib/billing";

export const dynamic = "force-dynamic";

async function ownedSub(id: string, coachId: string) {
  const sub = await db.subscription.findUnique({
    where: { id },
    include: { client: { select: { coachId: true } } }
  });
  if (!sub) return { error: "not found", status: 404 as const, sub: null };
  if (sub.client.coachId !== coachId) return { error: "forbidden", status: 403 as const, sub: null };
  return { error: null, status: 200 as const, sub };
}

// Lifecycle actions: renew | mark_paid | pause | resume | cancel | uncancel |
// log_session | set_status. Keeps the period/session math server-side.
export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session || session.role !== "COACH" || !session.coachId) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }
  const { id } = await ctx.params;
  const { error, status, sub } = await ownedSub(id, session.coachId);
  if (error) return NextResponse.json({ error }, { status });

  const body = await req.json().catch(() => ({}));
  const action = typeof body.action === "string" ? body.action : "";
  const data: Record<string, unknown> = {};

  switch (action) {
    case "renew": {
      // Roll the period forward from whichever is later: the old end or now.
      const base = sub!.currentPeriodEnd > new Date() ? sub!.currentPeriodEnd : new Date();
      data.currentPeriodStart = sub!.currentPeriodEnd;
      data.currentPeriodEnd = nextPeriodEnd(base, sub!.interval);
      data.sessionsUsed = 0;
      data.status = "active";
      data.cancelAtPeriodEnd = false;
      break;
    }
    case "mark_paid":
      data.status = "active";
      break;
    case "pause":
      data.status = "paused";
      break;
    case "resume":
      data.status = "active";
      break;
    case "cancel":
      data.cancelAtPeriodEnd = true;
      break;
    case "uncancel":
      data.cancelAtPeriodEnd = false;
      break;
    case "cancel_now":
      data.status = "canceled";
      data.cancelAtPeriodEnd = false;
      break;
    case "log_session":
      data.sessionsUsed = sub!.sessionsUsed + 1;
      break;
    default:
      return NextResponse.json({ error: "unknown action" }, { status: 400 });
  }

  const updated = await db.subscription.update({ where: { id: sub!.id }, data });
  return NextResponse.json(updated);
}

export async function DELETE(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session || session.role !== "COACH" || !session.coachId) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }
  const { id } = await ctx.params;
  const { error, status, sub } = await ownedSub(id, session.coachId);
  if (error) return NextResponse.json({ error }, { status });
  await db.subscription.delete({ where: { id: sub!.id } });
  return NextResponse.json({ ok: true });
}
