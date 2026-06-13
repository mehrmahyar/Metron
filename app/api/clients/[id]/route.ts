import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireSession, requireClientOwnership } from "@/lib/role-gate";

export const dynamic = "force-dynamic";

const toNums = (csv: string) => (csv ? csv.split(",").map(Number) : []);

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const auth = await requireSession();
  if (auth.response) return auth.response;
  const owned = await requireClientOwnership(auth.session, id);
  if (owned.response) return owned.response;

  const c = await db.client.findUnique({
    where: { id },
    include: { pillars: true }
  });

  if (!c) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json({
    id: c.id,
    name: c.name,
    programName: c.programName,
    programWeek: c.programWeek,
    programWeeks: c.programWeeks,
    primaryFlag: c.primaryFlag,
    lastCheckin: c.lastCheckin,
    squatE1RM: c.squatE1RM,
    benchE1RM: c.benchE1RM,
    deadliftE1RM: c.deadliftE1RM,
    acwr: c.acwr,
    pei: c.pei,
    bodyweight: c.bodyweight,
    bodyweightStart: c.bodyweightStart,
    bodyweightGoal: c.bodyweightGoal,
    completion: c.completion,
    goal: c.goal,
    acwrTrend: toNums(c.acwrTrendCsv),
    bodyweightSeries: toNums(c.bodyweightSeriesCsv),
    squatSeries: toNums(c.squatSeriesCsv),
    reflection: c.reflection ?? undefined,
    painNote: c.painNote ?? undefined,
    wellbeing: {
      sleep: c.sleep,
      energy: c.energy,
      stress: c.stress,
      soreness: c.soreness,
      mood: c.mood
    },
    pillars: Object.fromEntries(
      c.pillars.map((p) => [p.key, { value: p.value, tone: p.tone, sub: p.sub }])
    )
  });
}
