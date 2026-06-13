import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { BookForm } from "./book-form";

export const dynamic = "force-dynamic";

export default async function PublicBookPage({ params }: { params: Promise<{ serviceId: string }> }) {
  const { serviceId } = await params;
  const service = await db.service.findUnique({
    where: { id: serviceId },
    include: { coach: { select: { id: true, name: true, businessName: true } } }
  });
  if (!service || !service.bookable) notFound();

  const [availability, existingEvents] = await Promise.all([
    db.availabilityBlock.findMany({
      where: { coachId: service.coachId },
      orderBy: [{ weekday: "asc" }, { start: "asc" }]
    }),
    db.calendarEvent.findMany({
      where: { coachId: service.coachId },
      select: { day: true, start: true, duration: true }
    })
  ]);

  const session = await getSession();
  const isLoggedInClient = session?.role === "CLIENT";

  return (
    <BookForm
      service={{
        id: service.id,
        name: service.name,
        duration: service.duration,
        price: service.price,
        approval: service.approval,
        description: service.description ?? ""
      }}
      coach={{
        name: service.coach.name,
        businessName: service.coach.businessName ?? null
      }}
      availability={availability.map((a) => ({
        weekday: a.weekday,
        start: a.start,
        end: a.end
      }))}
      taken={existingEvents.map((e) => ({
        day: e.day,
        start: e.start,
        duration: e.duration
      }))}
      knownClient={
        isLoggedInClient
          ? { name: session!.name, email: session!.email }
          : null
      }
    />
  );
}
