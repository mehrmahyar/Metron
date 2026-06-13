import { db } from "@/lib/db";
import { requireCoach } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  let session;
  try {
    session = await requireCoach();
  } catch {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" }
    });
  }

  const coachId = session.coachId;

  const [coach, clients, programs, checkins, workoutLogs] = await Promise.all([
    db.coach.findUnique({ where: { id: coachId } }),
    db.client.findMany({ where: { coachId } }),
    db.program.findMany({
      where: { coachId },
      include: {
        programWeeks: {
          include: {
            blocks: { include: { exercises: true } }
          }
        }
      }
    }),
    db.checkin.findMany({
      where: { client: { coachId } },
      orderBy: { submittedAt: "desc" }
    }),
    db.workoutLog.findMany({
      where: { client: { coachId } },
      orderBy: { completedAt: "desc" }
    })
  ]);

  const payload = {
    exportedAt: new Date().toISOString(),
    schemaVersion: 1,
    coach,
    clients,
    programs,
    checkins,
    workoutLogs
  };

  const date = new Date().toISOString().slice(0, 10);
  return new Response(JSON.stringify(payload, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="metron-export-${date}.json"`
    }
  });
}
