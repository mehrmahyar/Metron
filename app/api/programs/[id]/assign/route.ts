import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getSession();
  if (!session || session.role !== "COACH" || !session.coachId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Coach can assign their own programs OR any built-in/starter program.
  const program = await db.program.findFirst({
    where: {
      id,
      OR: [{ coachId: session.coachId }, { builtIn: true }]
    }
  });
  if (!program) {
    return NextResponse.json({ error: "Program not found" }, { status: 404 });
  }

  const body = await req.json().catch(() => ({}));
  const clientIds: string[] = Array.isArray(body.clientIds) ? body.clientIds : [];
  const trainingDays: number[] = Array.isArray(body.trainingDays) ? body.trainingDays : [];

  if (clientIds.length === 0) {
    return NextResponse.json({ error: "Select at least one client" }, { status: 400 });
  }

  const created: string[] = [];
  for (const clientId of clientIds) {
    const client = await db.client.findFirst({
      where: { id: clientId, coachId: session.coachId }
    });
    if (!client) continue;

    await db.clientProgramAssignment.create({
      data: {
        clientId,
        programId: program.id,
        status: "ACTIVE",
        currentWeek: 1
      }
    });

    // Mirror to Client row for the home/profile views
    await db.client.update({
      where: { id: clientId },
      data: {
        programName: program.name,
        programWeek: 1,
        programWeeks: program.weeks
      }
    });
    created.push(clientId);
  }

  // Bump program.assigned count
  await db.program.update({
    where: { id: program.id },
    data: { assigned: { increment: created.length } }
  });

  return NextResponse.json({ ok: true, assigned: created, trainingDays });
}
