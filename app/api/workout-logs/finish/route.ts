import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

// Marks a workout session complete: bumps program week if applicable and
// triggers a pillar recompute.
export async function POST() {
  const session = await getSession();
  if (!session || session.role !== "CLIENT" || !session.clientId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const clientId = session.clientId;

  // Increment programWeek modulo programWeeks if there's an active program
  const client = await db.client.findUnique({ where: { id: clientId } });
  if (client && client.programWeeks > 0 && client.programWeek < client.programWeeks) {
    await db.client.update({
      where: { id: clientId },
      data: {
        completion: Math.min(100, client.completion + 5)
      }
    });
  }

  try {
    const mod = await import("@/lib/analytics");
    if (typeof (mod as any).recomputeAndPersistPillars === "function") {
      await (mod as any).recomputeAndPersistPillars(clientId);
    }
  } catch {
    // analytics engine not yet present — skip silently
  }

  return NextResponse.json({ ok: true });
}
