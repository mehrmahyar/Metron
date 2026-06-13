import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

const toNums = (csv: string | null) => (csv ? csv.split(",").map(Number) : undefined);

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  // Priorities are coach-side only — athletes see an empty list.
  if (session.role !== "COACH" || !session.coachId) {
    return NextResponse.json([]);
  }

  const items = await db.priority.findMany({
    where: { client: { coachId: session.coachId } },
    include: { client: { select: { name: true } } }
  });

  return NextResponse.json(
    items.map((p) => ({
      id: p.id,
      clientId: p.clientId,
      clientName: p.client.name,
      severity: p.severity,
      flag: p.flag,
      headline: p.headline,
      detail: p.detail,
      spark: toNums(p.sparkCsv),
      since: p.since
    }))
  );
}
