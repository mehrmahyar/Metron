import { redirect } from "next/navigation";
import { TopHeader } from "@/components/ui";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { PendingBookingsView } from "./pending-view";

export const dynamic = "force-dynamic";

export default async function PendingBookingsPage() {
  const session = await getSession();
  if (!session?.coachId) redirect("/sign-in");

  const bookings = await db.booking.findMany({
    where: { coachId: session.coachId, status: "PENDING" },
    include: {
      service: { select: { name: true, duration: true } },
      client: { select: { id: true, name: true, email: true } }
    },
    orderBy: { createdAt: "desc" }
  });

  return (
    <>
      <TopHeader
        back
        backHref="/coach/calendar"
        title="Pending bookings"
        sub={`${bookings.length} awaiting your decision`}
      />
      <PendingBookingsView
        initial={bookings.map((b) => ({
          id: b.id,
          serviceName: b.service.name,
          duration: b.service.duration,
          day: b.day,
          start: b.start,
          requesterName: b.client?.name || b.guestName || "Unknown",
          requesterEmail: b.client?.email || b.guestEmail || "",
          note: b.note ?? ""
        }))}
      />
    </>
  );
}
