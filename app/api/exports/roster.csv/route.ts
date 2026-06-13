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

export async function GET() {
  const session = await getSession();
  if (!session || !session.coachId) {
    return new Response("Unauthorized", { status: 401 });
  }
  const clients = await db.client.findMany({
    where: { coachId: session.coachId },
    include: { discipline: true, pillars: true },
    orderBy: { name: "asc" }
  });

  const header = [
    "id",
    "name",
    "email",
    "discipline",
    "flag",
    "programName",
    "programWeek",
    "programWeeks",
    "lastCheckin",
    "goal",
    "bodyweight",
    "bodyweightGoal",
    "completion",
    "acwr",
    "pei",
    "sleep",
    "energy",
    "stress",
    "soreness",
    "mood",
    "pillars"
  ];
  const lines = [
    header.join(","),
    ...clients.map((c) =>
      [
        c.id,
        c.name,
        c.email || "",
        c.discipline.short,
        c.primaryFlag,
        c.programName,
        c.programWeek,
        c.programWeeks,
        c.lastCheckin,
        c.goal,
        c.bodyweight,
        c.bodyweightGoal,
        c.completion,
        c.acwr.toFixed(2),
        c.pei.toFixed(2),
        c.sleep,
        c.energy,
        c.stress,
        c.soreness,
        c.mood,
        c.pillars.map((p) => `${p.key}=${p.value}(${p.tone})`).join(";")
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
      "Content-Disposition": `attachment; filename="metron-roster-${dateStamp}.csv"`
    }
  });
}
