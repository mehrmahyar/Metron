/**
 * Seeds the coach's business/billing data so the /coach/business hub renders
 * real numbers: a plan catalogue + per-client subscriptions with a spread of
 * statuses, renewal dates, and remaining sessions.
 *
 * Run with:  npx tsx scripts/seed-business.ts
 *
 * Idempotent: clears the demo coach's existing plans + subscriptions first.
 */

import { db } from "../lib/db";

const DAY = 86_400_000;

async function main() {
  const coach = await db.coach.findFirst({ where: { email: "alex@metron.app" } });
  if (!coach) {
    console.error("Demo coach alex@metron.app not found — run the base seed first.");
    process.exit(1);
  }

  const clients = await db.client.findMany({
    where: { coachId: coach.id },
    orderBy: { createdAt: "asc" }
  });
  if (clients.length === 0) {
    console.error("No clients for the demo coach.");
    process.exit(1);
  }

  // Wipe existing business data for this coach (idempotent re-run).
  await db.subscription.deleteMany({ where: { client: { coachId: coach.id } } });
  await db.plan.deleteMany({ where: { coachId: coach.id } });

  // ── Plan catalogue ───────────────────────────────────────────────
  const plans = await Promise.all([
    db.plan.create({
      data: {
        coachId: coach.id,
        name: "Online Coaching",
        priceCents: 19900,
        interval: "month",
        sessionsIncluded: null,
        color: "#2A6F6B",
        active: true
      }
    }),
    db.plan.create({
      data: {
        coachId: coach.id,
        name: "Hybrid (2×/wk in-person)",
        priceCents: 39900,
        interval: "month",
        sessionsIncluded: 8,
        color: "#1565C0",
        active: true
      }
    }),
    db.plan.create({
      data: {
        coachId: coach.id,
        name: "10-Session Pack",
        priceCents: 55000,
        interval: "session_pack",
        sessionsIncluded: 10,
        color: "#B07000",
        active: true
      }
    }),
    db.plan.create({
      data: {
        coachId: coach.id,
        name: "Quarterly Premium",
        priceCents: 54900,
        interval: "quarter",
        sessionsIncluded: null,
        color: "#A4528C",
        active: true
      }
    })
  ]);

  const now = Date.now();

  // Spread clients across plans/statuses so the hub shows variety:
  // - some renewing soon (attention), some healthy, one past-due, one canceling.
  const specs: Array<{
    plan: (typeof plans)[number];
    status: string;
    daysToRenew: number;
    sessionsTotal: number | null;
    sessionsUsed: number;
    cancelAtPeriodEnd?: boolean;
  }> = [
    { plan: plans[1], status: "active", daysToRenew: 3, sessionsTotal: 8, sessionsUsed: 6 },     // renewing very soon, low sessions
    { plan: plans[0], status: "active", daysToRenew: 21, sessionsTotal: null, sessionsUsed: 0 }, // healthy monthly
    { plan: plans[2], status: "active", daysToRenew: 40, sessionsTotal: 10, sessionsUsed: 9 },   // pack almost done
    { plan: plans[0], status: "past_due", daysToRenew: -4, sessionsTotal: null, sessionsUsed: 0 },// needs attention
    { plan: plans[3], status: "active", daysToRenew: 12, sessionsTotal: null, sessionsUsed: 0, cancelAtPeriodEnd: true }, // canceling
    { plan: plans[1], status: "active", daysToRenew: 9, sessionsTotal: 8, sessionsUsed: 2 },
    { plan: plans[0], status: "trialing", daysToRenew: 6, sessionsTotal: null, sessionsUsed: 0 },
    { plan: plans[2], status: "active", daysToRenew: 55, sessionsTotal: 10, sessionsUsed: 3 }
  ];

  let made = 0;
  for (let i = 0; i < clients.length; i++) {
    const spec = specs[i % specs.length];
    const periodEnd = new Date(now + spec.daysToRenew * DAY);
    const intervalDays =
      spec.plan.interval === "quarter" ? 90 : spec.plan.interval === "year" ? 365 : 30;
    const periodStart = new Date(periodEnd.getTime() - intervalDays * DAY);
    await db.subscription.create({
      data: {
        clientId: clients[i].id,
        planId: spec.plan.id,
        status: spec.status,
        priceCents: spec.plan.priceCents,
        interval: spec.plan.interval,
        startedAt: new Date(now - (60 + i * 14) * DAY),
        currentPeriodStart: periodStart,
        currentPeriodEnd: periodEnd,
        cancelAtPeriodEnd: spec.cancelAtPeriodEnd ?? false,
        sessionsTotal: spec.sessionsTotal,
        sessionsUsed: spec.sessionsUsed
      }
    });
    made++;
  }

  console.log(`Seeded ${plans.length} plans and ${made} subscriptions for ${coach.name}.`);
}

main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
