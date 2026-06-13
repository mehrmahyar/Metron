import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { db } from "@/lib/db";
import { getSession, createInviteToken } from "@/lib/auth";

type ClientDraft = { name: string; email?: string; disciplineId: string };

const STARTER_PROGRAMS: Record<string, { name: string; weeks: number; sessions: number; disciplineId: string | null; volCsv: string }> = {
  "starter-novice-5x5": { name: "Novice 5×5 Linear", weeks: 8, sessions: 24, disciplineId: "strength", volCsv: "3,4,5,6,7,8,9,10" },
  "starter-ppl": { name: "Push / Pull / Legs Hypertrophy", weeks: 12, sessions: 72, disciplineId: "strength", volCsv: "5,6,7,8,9,10,11,10,9,10,11,12" },
  "starter-upper-lower": { name: "Upper / Lower Split", weeks: 8, sessions: 32, disciplineId: "strength", volCsv: "4,5,6,7,8,8,9,10" },
  "starter-base-running": { name: "Running base — 5k/10k", weeks: 8, sessions: 32, disciplineId: "running", volCsv: "3,4,4,5,5,6,6,5" },
  "starter-cycling-base": { name: "Cycling base — FTP build", weeks: 12, sessions: 48, disciplineId: "cycling", volCsv: "4,5,5,6,7,7,8,8,9,8,9,9" },
  "starter-general": { name: "Foundation — General fitness", weeks: 6, sessions: 18, disciplineId: "general", volCsv: "3,3,4,4,5,5" }
};

async function originFromHeaders(): Promise<string> {
  const h = await headers();
  const proto = h.get("x-forwarded-proto") || "http";
  const host = h.get("x-forwarded-host") || h.get("host") || "localhost:3000";
  return `${proto}://${host}`;
}

export async function POST(req: Request) {
  const s = await getSession();
  if (!s || s.role !== "COACH") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const {
    name,
    businessName,
    bio,
    niches,
    starterId,
    clients
  } = body as {
    name: string;
    businessName?: string;
    bio?: string;
    niches?: string[];
    starterId?: string | null;
    clients?: ClientDraft[];
  };

  if (!name || !name.trim()) {
    return NextResponse.json({ error: "Display name required" }, { status: 400 });
  }

  // Update coach profile
  const coach = await db.coach.update({
    where: { userId: s.id },
    data: {
      name: name.trim(),
      businessName: businessName?.trim() || null,
      bio: bio?.trim() || null,
      niches: (niches || []).join(",")
    }
  });
  // Keep User.name in sync
  await db.user.update({ where: { id: s.id }, data: { name: name.trim() } });

  // Optional starter program
  if (starterId && STARTER_PROGRAMS[starterId]) {
    const tpl = STARTER_PROGRAMS[starterId];
    await db.program.create({
      data: {
        coachId: coach.id,
        disciplineId: tpl.disciplineId,
        name: tpl.name,
        weeks: tpl.weeks,
        sessions: tpl.sessions,
        last: "Just added",
        builtIn: false,
        volCsv: tpl.volCsv
      }
    });
  }

  // Create clients + invite tokens (collect links to return to coach)
  const origin = await originFromHeaders();
  const invites: Array<{ name: string; link: string }> = [];
  for (const c of clients || []) {
    if (!c.name?.trim()) continue;
    const client = await db.client.create({
      data: {
        coachId: coach.id,
        disciplineId: c.disciplineId || "strength",
        name: c.name.trim(),
        email: c.email?.trim() || null,
        goal: "",
        programName: "",
        programWeek: 0,
        programWeeks: 0
      }
    });
    const token = await createInviteToken(client.id);
    invites.push({
      name: client.name,
      link: `${origin}/accept-invite?token=${encodeURIComponent(token)}`
    });
  }

  return NextResponse.json({ ok: true, invites });
}
