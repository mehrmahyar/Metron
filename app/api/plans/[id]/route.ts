import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

async function ownedPlan(id: string, coachId: string) {
  const plan = await db.plan.findUnique({ where: { id } });
  if (!plan) return { error: "not found", status: 404 as const, plan: null };
  if (plan.coachId !== coachId) return { error: "forbidden", status: 403 as const, plan: null };
  return { error: null, status: 200 as const, plan };
}

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session || session.role !== "COACH" || !session.coachId) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }
  const { id } = await ctx.params;
  const { error, status, plan } = await ownedPlan(id, session.coachId);
  if (error) return NextResponse.json({ error }, { status });

  const body = await req.json().catch(() => ({}));
  const data: Record<string, unknown> = {};
  if (typeof body.name === "string" && body.name.trim()) data.name = body.name.trim();
  if (body.priceCents != null) data.priceCents = Math.max(0, Math.round(Number(body.priceCents) || 0));
  if (typeof body.active === "boolean") data.active = body.active;
  if (typeof body.color === "string") data.color = body.color.slice(0, 16);
  if ("sessionsIncluded" in body) {
    data.sessionsIncluded =
      body.sessionsIncluded == null || body.sessionsIncluded === ""
        ? null
        : Math.max(1, Math.round(Number(body.sessionsIncluded)));
  }
  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: "nothing to update" }, { status: 400 });
  }
  const updated = await db.plan.update({ where: { id: plan!.id }, data });
  return NextResponse.json(updated);
}

export async function DELETE(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session || session.role !== "COACH" || !session.coachId) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }
  const { id } = await ctx.params;
  const { error, status, plan } = await ownedPlan(id, session.coachId);
  if (error) return NextResponse.json({ error }, { status });

  // Don't orphan active subscriptions — block deletion if any reference it.
  const inUse = await db.subscription.count({ where: { planId: plan!.id } });
  if (inUse > 0) {
    return NextResponse.json(
      { error: `In use by ${inUse} client${inUse === 1 ? "" : "s"}. Archive it instead.` },
      { status: 409 }
    );
  }
  await db.plan.delete({ where: { id: plan!.id } });
  return NextResponse.json({ ok: true });
}
