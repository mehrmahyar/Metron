import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }
  if (!session.coachId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const url = new URL(req.url);
  const status = url.searchParams.get("status") || undefined;

  const bookings = await db.booking.findMany({
    where: {
      coachId: session.coachId,
      ...(status ? { status } : {})
    },
    include: {
      service: { select: { name: true, duration: true } },
      client: { select: { name: true, email: true } }
    },
    orderBy: { createdAt: "desc" }
  });

  return NextResponse.json({ bookings });
}
