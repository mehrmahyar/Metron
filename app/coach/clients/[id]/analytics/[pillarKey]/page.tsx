import { notFound, redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { loadPillarDrilldown } from "@/lib/analytics/drilldown-loader";
import PillarDrilldown from "@/components/pillar-drilldown";

export const dynamic = "force-dynamic";

export default async function PillarDeepDive({
  params
}: {
  params: Promise<{ id: string; pillarKey: string }>;
}) {
  const { id, pillarKey } = await params;
  const session = await getSession();
  if (!session) redirect("/sign-in");

  // Confirm the coach owns this client.
  const client = await db.client.findUnique({
    where: { id },
    select: { id: true, name: true, coachId: true }
  });
  if (!client) notFound();
  if (session.role === "COACH" && session.coachId !== client.coachId) notFound();

  const payload = await loadPillarDrilldown(id, pillarKey);
  if (!payload) notFound();

  return (
    <PillarDrilldown
      audience="coach"
      clientName={client.name}
      clientId={client.id}
      payload={payload}
      backHref={`/coach/clients/${client.id}/analytics`}
    />
  );
}
