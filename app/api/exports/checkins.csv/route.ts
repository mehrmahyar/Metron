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

  const checkins = await db.checkin.findMany({
    where,
    include: { client: { select: { name: true } } },
    orderBy: { submittedAt: "desc" }
  });

  const header = [
    "submittedAt",
    "clientId",
    "clientName",
    "sleep",
    "energy",
    "stress",
    "soreness",
    "mood",
    "painFlag",
    "painNote",
    "reflection"
  ];
  const lines = [
    header.join(","),
    ...checkins.map((c) =>
      [
        c.submittedAt.toISOString(),
        c.clientId,
        c.client.name,
        c.sleep,
        c.energy,
        c.stress,
        c.soreness,
        c.mood,
        c.painFlag ? "TRUE" : "FALSE",
        c.painNote || "",
        c.reflection || ""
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
      "Content-Disposition": `attachment; filename="metron-checkins-${dateStamp}.csv"`
    }
  });
}
