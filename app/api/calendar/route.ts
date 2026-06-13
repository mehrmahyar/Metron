import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  let where: { coachId?: string; clientId?: string };
  if (session.role === "COACH" && session.coachId) {
    where = { coachId: session.coachId };
  } else if (session.role === "CLIENT" && session.clientId) {
    where = { clientId: session.clientId };
  } else {
    return NextResponse.json([]);
  }

  const events = await db.calendarEvent.findMany({ where });
  return NextResponse.json(
    events.map((e) => ({
      id: e.id,
      day: e.day,
      start: e.start,
      duration: e.duration,
      title: e.title,
      sub: e.sub ?? undefined,
      color: e.color ?? undefined,
      clientId: e.clientId ?? undefined,
      kind: e.kind,
      status: e.status ?? undefined
    }))
  );
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session || session.role !== "COACH" || !session.coachId) {
    return NextResponse.json({ error: "Coach session required" }, { status: 401 });
  }
  const body = await req.json().catch(() => ({}));
  const {
    day,
    start,
    duration,
    title,
    sub,
    color,
    clientId,
    kind,
    status
  } = body as {
    day?: number;
    start?: number;
    duration?: number;
    title?: string;
    sub?: string;
    color?: string;
    clientId?: string | null;
    kind?: string;
    status?: string;
  };

  if (day === undefined || day < 0 || day > 6) {
    return NextResponse.json({ error: "day must be 0..6" }, { status: 400 });
  }
  if (start === undefined || start < 0 || start >= 24 * 60) {
    return NextResponse.json({ error: "start must be minutes within the day" }, { status: 400 });
  }
  if (!duration || duration <= 0) {
    return NextResponse.json({ error: "duration must be positive minutes" }, { status: 400 });
  }
  if (!title || !title.trim()) {
    return NextResponse.json({ error: "title is required" }, { status: 400 });
  }

  // Only allow linking a client that belongs to this coach.
  let safeClientId: string | null = null;
  if (clientId) {
    const c = await db.client.findUnique({ where: { id: clientId } });
    if (!c || c.coachId !== session.coachId) {
      return NextResponse.json({ error: "Client not found" }, { status: 400 });
    }
    safeClientId = c.id;
  }

  const ev = await db.calendarEvent.create({
    data: {
      coachId: session.coachId,
      day,
      start,
      duration,
      title: title.trim(),
      sub: sub?.trim() || null,
      color: color ?? null,
      clientId: safeClientId,
      kind: kind ?? "session",
      status: status ?? "confirmed"
    }
  });
  return NextResponse.json({ id: ev.id });
}

export async function DELETE(req: Request) {
  const session = await getSession();
  if (!session || session.role !== "COACH" || !session.coachId) {
    return NextResponse.json({ error: "Coach session required" }, { status: 401 });
  }
  const url = new URL(req.url);
  const id = url.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  const ev = await db.calendarEvent.findUnique({ where: { id } });
  if (!ev || ev.coachId !== session.coachId) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  await db.calendarEvent.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
