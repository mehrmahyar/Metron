import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

// Public endpoint: anyone can submit a booking request against a service.
// If service.approval = true, status starts PENDING. Otherwise APPROVED + event created.
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const {
    serviceId,
    day,
    start,
    guestName,
    guestEmail,
    note
  } = body as {
    serviceId?: string;
    day?: number;
    start?: number;
    guestName?: string;
    guestEmail?: string;
    note?: string;
  };

  if (!serviceId || day == null || start == null) {
    return NextResponse.json({ error: "serviceId, day, start required" }, { status: 400 });
  }

  const service = await db.service.findUnique({ where: { id: serviceId } });
  if (!service || !service.bookable) {
    return NextResponse.json({ error: "Service not bookable" }, { status: 404 });
  }

  const session = await getSession();
  const clientId = session?.role === "CLIENT" ? session.clientId : null;

  if (!clientId && !guestName) {
    return NextResponse.json({ error: "Please sign in or enter your name" }, { status: 400 });
  }

  const initialStatus = service.approval ? "PENDING" : "APPROVED";

  const booking = await db.booking.create({
    data: {
      coachId: service.coachId,
      serviceId: service.id,
      clientId,
      guestName: clientId ? null : (guestName || null),
      guestEmail: clientId ? null : (guestEmail || null),
      day: Math.floor(Number(day)),
      start: Math.floor(Number(start)),
      duration: service.duration,
      status: initialStatus,
      note: note || null,
      decidedAt: initialStatus === "APPROVED" ? new Date() : null
    }
  });

  if (initialStatus === "APPROVED") {
    await db.calendarEvent.create({
      data: {
        coachId: service.coachId,
        day: booking.day,
        start: booking.start,
        duration: booking.duration,
        title: clientId
          ? (await db.client.findUnique({ where: { id: clientId } }))?.name || "Booked session"
          : guestName || "Booked session",
        sub: `${service.name} · ${service.duration}m`,
        color: "#2A6F6B",
        clientId,
        kind: "booking",
        status: "confirmed",
        bookingId: booking.id
      }
    });
  }

  return NextResponse.json({
    ok: true,
    bookingId: booking.id,
    status: initialStatus,
    requiresApproval: service.approval
  });
}
