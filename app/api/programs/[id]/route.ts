import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

// Resolve a program the coach is allowed to mutate. System built-ins
// (`builtIn: true`, no owning coach interaction) are read-only.
async function ownedProgram(id: string, coachId: string) {
  const program = await db.program.findUnique({ where: { id } });
  if (!program) return { error: "not found", status: 404 as const, program: null };
  if (program.coachId !== coachId) {
    return { error: "forbidden", status: 403 as const, program: null };
  }
  return { error: null, status: 200 as const, program };
}

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session || session.role !== "COACH" || !session.coachId) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }
  const { id } = await ctx.params;
  const { error, status, program } = await ownedProgram(id, session.coachId);
  if (error) return NextResponse.json({ error }, { status });

  const body = await req.json().catch(() => ({}));
  const data: Record<string, unknown> = {};

  if (typeof body.name === "string" && body.name.trim()) {
    data.name = body.name.trim();
  }
  if (typeof body.summary === "string") {
    data.summary = body.summary.slice(0, 200);
  }
  if (typeof body.isTemplate === "boolean") {
    data.isTemplate = body.isTemplate;
    // Promoting a working program to a template clears its draft flag so it
    // reads as a finished, reusable asset.
    if (body.isTemplate) data.draft = false;
  }
  if (typeof body.archived === "boolean") {
    data.archived = body.archived;
  }
  if (typeof body.goal === "string") data.goal = body.goal;
  if (typeof body.level === "string") data.level = body.level;

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: "nothing to update" }, { status: 400 });
  }

  const updated = await db.program.update({ where: { id: program!.id }, data });
  return NextResponse.json(updated);
}

export async function DELETE(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session || session.role !== "COACH" || !session.coachId) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }
  const { id } = await ctx.params;
  const { error, status, program } = await ownedProgram(id, session.coachId);
  if (error) return NextResponse.json({ error }, { status });

  await db.program.delete({ where: { id: program!.id } });
  return NextResponse.json({ ok: true });
}
