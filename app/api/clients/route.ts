import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { db } from "@/lib/db";
import { getSession, createInviteToken } from "@/lib/auth";

export const dynamic = "force-dynamic";

const toNums = (csv: string) => (csv ? csv.split(",").map(Number) : []);

async function originFromHeaders(): Promise<string> {
  const h = await headers();
  const proto = h.get("x-forwarded-proto") || "http";
  const host = h.get("x-forwarded-host") || h.get("host") || "localhost:3000";
  return `${proto}://${host}`;
}

export async function GET(req: Request) {
  // The roster is coach-side only: a signed-out caller gets 401, a signed-in
  // client gets 403 — never another coach's (or any) roster.
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }
  if (session.role !== "COACH" || !session.coachId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const url = new URL(req.url);
  const disciplineId = url.searchParams.get("discipline") || undefined;

  const where: Record<string, unknown> = { coachId: session.coachId };
  if (disciplineId) where.disciplineId = disciplineId;

  const clients = await db.client.findMany({
    where,
    include: { pillars: true }
  });

  const shaped = clients.map((c) => ({
    id: c.id,
    disciplineId: c.disciplineId,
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
  }));

  return NextResponse.json(shaped);
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session || session.role !== "COACH" || !session.coachId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (!name) return NextResponse.json({ error: "name required" }, { status: 400 });

  const disciplineId = typeof body.disciplineId === "string" ? body.disciplineId : "strength";
  const goal = typeof body.goal === "string" ? body.goal.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : null;
  const programId = typeof body.programId === "string" ? body.programId : null;

  const discipline = await db.discipline.findUnique({ where: { id: disciplineId } });
  if (!discipline) {
    return NextResponse.json({ error: "invalid discipline" }, { status: 400 });
  }

  // Optional starting program
  let programName = "Not assigned";
  let programWeeks = 0;
  if (programId) {
    const program = await db.program.findFirst({
      where: { id: programId, coachId: session.coachId }
    });
    if (program) {
      programName = program.name;
      programWeeks = program.weeks;
    }
  }

  const base =
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "client";
  let id = base;
  if (await db.client.findUnique({ where: { id } })) {
    id = `${base}-${Date.now().toString(36).slice(-4)}`;
  }

  const created = await db.client.create({
    data: {
      id,
      coachId: session.coachId,
      disciplineId,
      name,
      email,
      programName,
      programWeek: programWeeks > 0 ? 1 : 0,
      programWeeks,
      primaryFlag: "info",
      lastCheckin: "—",
      goal: goal || "",
      sleep: 3,
      energy: 3,
      stress: 3,
      soreness: 3,
      mood: 3
    }
  });

  // Seed muted pillars matching the discipline's pillar keys
  const pillarKeys = discipline.pillarsSpec
    .split(";")
    .map((s) => s.split("|")[0])
    .filter(Boolean);
  for (const key of pillarKeys) {
    await db.pillar.upsert({
      where: { clientId_key: { clientId: id, key } },
      update: { value: "—", tone: "muted", sub: "Not enough data" },
      create: { clientId: id, key, value: "—", tone: "muted", sub: "Not enough data" }
    });
  }

  // Issue invite token + return link
  const token = await createInviteToken(created.id);
  const origin = await originFromHeaders();
  const inviteLink = `${origin}/accept-invite?token=${encodeURIComponent(token)}`;

  return NextResponse.json({ ...created, inviteLink }, { status: 201 });
}
