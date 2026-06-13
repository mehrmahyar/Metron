import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

function slugify(input: string): string {
  const base = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return base || "program";
}

export async function GET(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  const url = new URL(req.url);
  const disciplineId = url.searchParams.get("discipline") || undefined;

  // Athletes don't use the program list — return an empty array.
  if (session.role !== "COACH" || !session.coachId) {
    return NextResponse.json([]);
  }

  // Coaches see their own programs plus shared/built-in ones.
  const coachFilter = {
    OR: [
      { coachId: session.coachId },
      { builtIn: true }
    ]
  };

  const where = disciplineId
    ? { AND: [coachFilter, { OR: [{ disciplineId }, { disciplineId: null }] }] }
    : coachFilter;

  const programs = await db.program.findMany({ where });
  return NextResponse.json(
    programs.map((p) => ({
      id: p.id,
      name: p.name,
      weeks: p.weeks,
      assigned: p.assigned,
      sessions: p.sessions,
      last: p.last,
      draft: p.draft,
      builtIn: p.builtIn,
      isTemplate: p.isTemplate,
      archived: p.archived,
      disciplineId: p.disciplineId,
      vol: p.volCsv ? p.volCsv.split(",").map(Number) : [],
      goal: p.goal,
      level: p.level,
      sessionsPerWeek: p.sessionsPerWeek,
      summary: p.summary
    }))
  );
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session || session.role !== "COACH" || !session.coachId) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (!name) {
    return NextResponse.json({ error: "name required" }, { status: 400 });
  }

  const weeks = Math.max(1, Math.min(24, Number(body.weeks) || 8));
  const sessionsPerWeek = Math.max(1, Math.min(7, Number(body.sessionsPerWeek) || 3));
  const blockType = typeof body.blockType === "string" ? body.blockType : "Block";
  const templateId = typeof body.templateId === "string" ? body.templateId : null;
  const disciplineId = typeof body.disciplineId === "string" ? body.disciplineId : null;
  if (disciplineId) {
    const d = await db.discipline.findUnique({ where: { id: disciplineId } });
    if (!d) return NextResponse.json({ error: "invalid discipline" }, { status: 400 });
  }

  // New category metadata — accept goal/level/summary, fall back to safe defaults.
  const ALLOWED_GOALS = new Set([
    "hypertrophy",
    "strength",
    "power",
    "endurance",
    "conditioning",
    "mobility",
    "gpp"
  ]);
  const ALLOWED_LEVELS = new Set(["beginner", "intermediate", "advanced"]);
  const goal =
    typeof body.goal === "string" && ALLOWED_GOALS.has(body.goal) ? body.goal : "strength";
  const level =
    typeof body.level === "string" && ALLOWED_LEVELS.has(body.level)
      ? body.level
      : "intermediate";
  const summary = typeof body.summary === "string" ? body.summary.slice(0, 200) : "";

  // Generate a slug-style id; if taken, append a short suffix.
  let id = slugify(name);
  if (await db.program.findUnique({ where: { id } })) {
    id = `${id}-${Date.now().toString(36).slice(-4)}`;
  }

  // Seed a simple volume curve scaled to weeks.
  const vol: number[] = [];
  for (let i = 0; i < weeks; i++) {
    vol.push(3 + Math.round((i * 6) / Math.max(1, weeks - 1)));
  }

  const created = await db.program.create({
    data: {
      id,
      coachId: session.coachId,
      disciplineId,
      name: `${name}${blockType && blockType !== "Block" ? "" : ""}`,
      weeks,
      assigned: 0,
      sessions: weeks * sessionsPerWeek,
      last: templateId ? `Created from ${templateId}` : "Draft · just created",
      draft: true,
      builtIn: false,
      volCsv: vol.join(","),
      goal,
      level,
      sessionsPerWeek,
      summary
    }
  });

  return NextResponse.json(created, { status: 201 });
}
