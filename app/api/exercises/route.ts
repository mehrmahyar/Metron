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
  return base || "exercise";
}

export async function GET(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  const url = new URL(req.url);
  const disciplineId = url.searchParams.get("discipline") || undefined;
  const exercises = await db.exerciseLib.findMany({ orderBy: { name: "asc" } });
  const filtered = disciplineId
    ? exercises.filter((e) => {
        const tags = e.disciplinesCsv ? e.disciplinesCsv.split(",").map((s) => s.trim()) : [];
        return tags.length === 0 || tags.includes(disciplineId);
      })
    : exercises;
  return NextResponse.json(filtered);
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session || session.role !== "COACH") {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const muscle = typeof body.muscle === "string" ? body.muscle.trim() : "";
  const equip = typeof body.equip === "string" ? body.equip.trim() : "";
  const pattern = typeof body.pattern === "string" ? body.pattern.trim() : "";

  if (!name) {
    return NextResponse.json({ error: "name required" }, { status: 400 });
  }

  const allowedPatterns = ["Squat", "Hinge", "Push", "Pull", "Carry", "Core", "Cardio"];
  const safePattern = allowedPatterns.includes(pattern) ? pattern : "Squat";

  let id = slugify(name);
  if (await db.exerciseLib.findUnique({ where: { id } })) {
    id = `${id}-${Date.now().toString(36).slice(-4)}`;
  }

  const disciplines: string[] = Array.isArray(body.disciplines)
    ? body.disciplines.filter((s: unknown) => typeof s === "string")
    : [];

  const created = await db.exerciseLib.create({
    data: {
      id,
      name,
      muscle: muscle || "—",
      equip: equip || "—",
      pattern: safePattern,
      usage: 0,
      favorite: false,
      disciplinesCsv: disciplines.join(",")
    }
  });

  return NextResponse.json(created, { status: 201 });
}
