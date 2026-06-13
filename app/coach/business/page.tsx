import { requireCoachOrRedirect } from "@/lib/role-gate";
import { db } from "@/lib/db";
import { monthlyCents, isLiveStatus, daysUntil } from "@/lib/billing";
import { BusinessView } from "./business-view";

export const dynamic = "force-dynamic";

export default async function BusinessPage() {
  const session = await requireCoachOrRedirect("/coach/business");
  const coachId = session.coachId!;

  const [coach, plans, subs, clients] = await Promise.all([
    db.coach.findUnique({ where: { id: coachId }, select: { businessName: true, name: true } }),
    db.plan.findMany({ where: { coachId }, orderBy: { createdAt: "asc" } }),
    db.subscription.findMany({
      where: { client: { coachId } },
      include: { client: { select: { id: true, name: true } }, plan: true }
    }),
    db.client.findMany({
      where: { coachId },
      select: { id: true, name: true, subscription: { select: { id: true } } }
    })
  ]);

  // ── Metrics ───────────────────────────────────────────────
  let mrrCents = 0;
  let activeMembers = 0;
  let renewingSoon = 0;
  let pastDue = 0;
  let collectedMonthCents = 0;
  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);

  for (const s of subs) {
    if (isLiveStatus(s.status)) {
      activeMembers++;
      mrrCents += monthlyCents(s.priceCents, s.interval);
      const d = daysUntil(s.currentPeriodEnd);
      if (d >= 0 && d <= 14) renewingSoon++;
    }
    if (s.status === "past_due") pastDue++;
    if (s.currentPeriodStart >= monthStart) collectedMonthCents += s.priceCents;
  }

  const currency = plans[0]?.currency ?? "USD";

  // ── Serialise lists for the client view ───────────────────
  const subRows = subs.map((s) => ({
    id: s.id,
    clientId: s.client.id,
    clientName: s.client.name,
    planId: s.planId,
    planName: s.plan.name,
    planColor: s.plan.color,
    status: s.status,
    interval: s.interval,
    priceCents: s.priceCents,
    currency: s.plan.currency,
    currentPeriodEnd: s.currentPeriodEnd.toISOString(),
    cancelAtPeriodEnd: s.cancelAtPeriodEnd,
    sessionsTotal: s.sessionsTotal,
    sessionsUsed: s.sessionsUsed
  }));

  const subCountByPlan = new Map<string, number>();
  for (const s of subs) subCountByPlan.set(s.planId, (subCountByPlan.get(s.planId) ?? 0) + 1);
  const planRows = plans.map((p) => ({
    id: p.id,
    name: p.name,
    priceCents: p.priceCents,
    currency: p.currency,
    interval: p.interval,
    sessionsIncluded: p.sessionsIncluded,
    color: p.color,
    active: p.active,
    subscribers: subCountByPlan.get(p.id) ?? 0
  }));

  const unassignedClients = clients
    .filter((c) => !c.subscription)
    .map((c) => ({ id: c.id, name: c.name }));

  return (
    <BusinessView
      businessName={coach?.businessName || coach?.name || "Your business"}
      currency={currency}
      metrics={{ mrrCents, activeMembers, renewingSoon, pastDue, collectedMonthCents }}
      subs={subRows}
      plans={planRows}
      unassignedClients={unassignedClients}
    />
  );
}
