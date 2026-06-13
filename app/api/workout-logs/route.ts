import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireSession, requireClientOwnership } from "@/lib/role-gate";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const {
    clientId: bodyClientId,
    exerciseName,
    sets,
    reps,
    loadKg,
    rpe,
    notes,
    programAssignmentId,
    weekIndex,
    dayIndex,
    blockIndex
  } = body ?? {};

  const auth = await requireSession();
  if (auth.response) return auth.response;
  const session = auth.session;

  const clientId: string | undefined =
    bodyClientId ?? (session.role === "CLIENT" ? session.clientId : undefined);

  if (!clientId || !exerciseName) {
    return NextResponse.json({ error: "clientId and exerciseName required" }, { status: 400 });
  }

  const owned = await requireClientOwnership(session, clientId);
  if (owned.response) return owned.response;

  const created = await db.workoutLog.create({
    data: {
      clientId,
      exerciseName: String(exerciseName),
      sets: Number(sets ?? 1),
      reps: Number(reps ?? 0),
      loadKg: Number(loadKg ?? 0),
      rpe: rpe != null && rpe !== "" ? Number(rpe) : null,
      notes: notes ?? null,
      programAssignmentId: programAssignmentId ?? null,
      weekIndex: weekIndex != null ? Number(weekIndex) : null,
      dayIndex: dayIndex != null ? Number(dayIndex) : null,
      blockIndex: blockIndex != null ? Number(blockIndex) : null
    }
  });

  return NextResponse.json({ ok: true, id: created.id });
}

export async function GET(req: Request) {
  const auth = await requireSession();
  if (auth.response) return auth.response;
  const session = auth.session;

  const url = new URL(req.url);
  const qsClientId = url.searchParams.get("clientId");
  const clientId =
    qsClientId || (session.role === "CLIENT" ? session.clientId : undefined);
  if (!clientId) {
    return NextResponse.json({ logs: [] });
  }
  const owned = await requireClientOwnership(session, clientId);
  if (owned.response) return owned.response;

  const logs = await db.workoutLog.findMany({
    where: { clientId },
    orderBy: { completedAt: "desc" },
    take: 200
  });
  return NextResponse.json({ logs });
}
