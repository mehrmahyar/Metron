import { redirect } from "next/navigation";
import { TopHeader } from "@/components/ui";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { NewEventForm } from "./new-event-form";

export const dynamic = "force-dynamic";

export default async function NewCalendarEventPage() {
  const session = await getSession();
  if (!session || session.role !== "COACH" || !session.coachId) {
    redirect("/sign-in?next=/coach/calendar/new");
  }
  const clients = await db.client.findMany({
    where: { coachId: session.coachId },
    select: { id: true, name: true },
    orderBy: { name: "asc" }
  });
  return (
    <>
      <TopHeader
        back
        backHref="/coach/calendar"
        crumbs="Calendar / New event"
        title="New event"
        sub="Schedule a session, block, or check-in"
      />
      <NewEventForm clients={clients} />
      <div style={{ height: 80 }} />
    </>
  );
}
