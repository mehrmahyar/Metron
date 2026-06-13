import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

function csvEscape(v: unknown): string {
  if (v == null) return "";
  const s = String(v);
  if (s.includes(",") || s.includes('"') || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export async function GET(req: Request) {
  const session = await getSession();
  if (!session || !session.coachId) {
    return new Response("Unauthorized", { status: 401 });
  }
  const url = new URL(req.url);
  const clientId = url.searchParams.get("clientId") || undefined;

  const where: Record<string, unknown> = { client: { coachId: session.coachId } };
  if (clientId) where.clientId = clientId;

  const logs = await db.workoutLog.findMany({
    where,
    include: { client: { select: { name: true } } },
    orderBy: { completedAt: "desc" }
  });

  const header = [
    "completedAt",
    "clientId",
    "clientName",
    "exerciseName",
    "sets",
    "reps",
    "loadKg",
    "rpe",
    "notes"
  ];
  const lines = [
    header.join(","),
    ...logs.map((w) =>
      [
        w.completedAt.toISOString(),
        w.clientId,
        w.client.name,
        w.exerciseName,
        w.sets,
        w.reps,
        w.loadKg,
        w.rpe ?? "",
        w.notes || ""
      ]
        .map(csvEscape)
        .join(",")
    )
  ];
  const csv = lines.join("\n");
  const dateStamp = new Date().toISOString().slice(0, 10);
  return new Response(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="metron-workouts-${dateStamp}.csv"`
    }
  });
}
