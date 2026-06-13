import { notFound, redirect } from "next/navigation";
import { TopHeader } from "@/components/ui";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { ServiceForm } from "../service-form";

export const dynamic = "force-dynamic";

export default async function EditServicePage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getSession();
  if (!session || session.role !== "COACH" || !session.coachId) {
    redirect("/sign-in?next=/coach/calendar/services");
  }
  const { id } = await params;
  const row = await db.service.findUnique({ where: { id } });
  if (!row || row.coachId !== session.coachId) notFound();

  const service = {
    id: row.id,
    name: row.name,
    duration: row.duration,
    price: row.price ?? undefined,
    bookable: row.bookable,
    approval: row.approval,
    weeklyCap: row.weeklyCap ?? undefined
  };

  return (
    <>
      <TopHeader
        back
        backHref="/coach/calendar/services"
        crumbs={`Calendar / Services / ${service.name}`}
        title="Edit service"
        sub={`${service.duration} min · ${service.bookable ? "Bookable" : "Off"}`}
      />
      <ServiceForm initial={service} mode="edit" />
      <div style={{ height: 80 }} />
    </>
  );
}
