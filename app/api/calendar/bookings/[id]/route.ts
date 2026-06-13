import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getSession();
  if (!session?.coachId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json().catch(() => ({}));
  const action = body.action as "APPROVE" | "DECLINE";
  if (action !== "APPROVE" && action !== "DECLINE") {
    return NextResponse.json({ error: "action must be APPROVE or DECLINE" }, { status: 400 });
  }

  const booking = await db.booking.findUnique({
    where: { id },
    include: { service: true, client: true }
  });
  if (!booking || booking.coachId !== session.coachId) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (booking.status !== "PENDING") {
    return NextResponse.json({ error: "Already decided" }, { status: 409 });
  }

  if (action === "APPROVE") {
    // Create a CalendarEvent for this booking
    const ev = await db.calendarEvent.create({
      data: {
        coachId: booking.coachId,
        day: booking.day,
        start: booking.start,
        duration: booking.duration,
        title: booking.client?.name || booking.guestName || "Booked session",
        sub: `${booking.service.name} · ${booking.service.duration}m`,
        color: "#2A6F6B",
        clientId: booking.clientId,
        kind: "booking",
        status: "confirmed",
        bookingId: booking.id
      }
    });
    await db.booking.update({
      where: { id: booking.id },
      data: { status: "APPROVED", decidedAt: new Date() }
    });
    // Notify via thread if we know the client
    if (booking.clientId) {
      const thread = await db.thread.findFirst({ where: { clientId: booking.clientId } });
      const msg = `Your booking for ${booking.service.name} on ${describeBookingTime(booking.day, booking.start)} is confirmed.`;
      if (thread) {
        await db.message.create({
          data: { threadId: thread.id, fromMe: true, text: msg, time: "just now" }
        });
        await db.thread.update({
          where: { id: thread.id },
          data: { lastMessage: msg, lastFromMe: true, time: "just now" }
        });
      }
    }
    return NextResponse.json({ ok: true, action: "APPROVED", eventId: ev.id });
  }

  // DECLINE
  await db.booking.update({
    where: { id: booking.id },
    data: { status: "DECLINED", decidedAt: new Date() }
  });
  if (booking.clientId) {
    const thread = await db.thread.findFirst({ where: { clientId: booking.clientId } });
    const msg = `Your booking request for ${booking.service.name} on ${describeBookingTime(booking.day, booking.start)} couldn't be confirmed. Please pick another time.`;
    if (thread) {
      await db.message.create({
        data: { threadId: thread.id, fromMe: true, text: msg, time: "just now" }
      });
      await db.thread.update({
        where: { id: thread.id },
        data: { lastMessage: msg, lastFromMe: true, time: "just now" }
      });
    }
  }
  return NextResponse.json({ ok: true, action: "DECLINED" });
}

function describeBookingTime(day: number, start: number): string {
  const labels = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const hh = Math.floor(start / 60);
  const mm = start % 60;
  return `${labels[day] || "—"} ${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}
