import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }
  // Coach → all threads under their roster.
  // Athlete → just their own thread(s).
  let where: { clientId?: string; client?: { coachId: string } };
  if (session.role === "COACH" && session.coachId) {
    where = { client: { coachId: session.coachId } };
  } else if (session.role === "CLIENT" && session.clientId) {
    where = { clientId: session.clientId };
  } else {
    return NextResponse.json([]);
  }
  const threads = await db.thread.findMany({
    where,
    include: { client: { select: { name: true } } }
  });

  return NextResponse.json(
    threads.map((t) => ({
      id: t.id,
      clientId: t.clientId,
      clientName: t.client.name,
      lastMessage: t.lastMessage,
      lastFromMe: t.lastFromMe,
      time: t.time,
      unread: t.unread,
      pinned: t.pinned,
      checkin: t.checkin
    }))
  );
}
