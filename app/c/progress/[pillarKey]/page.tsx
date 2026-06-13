import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { loadPillarDrilldown } from "@/lib/analytics/drilldown-loader";
import { db } from "@/lib/db";
import PillarDrilldown from "@/components/pillar-drilldown";

export const dynamic = "force-dynamic";

export default async function AthletePillarDeepDive({
  params
}: {
  params: Promise<{ pillarKey: string }>;
}) {
  const { pillarKey } = await params;
  const session = await getSession();
  if (!session || session.role !== "CLIENT" || !session.clientId) {
    redirect("/sign-in?next=/c/progress");
  }

  const client = await db.client.findUnique({
    where: { id: session.clientId },
    select: { id: true, name: true }
  });
  if (!client) notFound();

  const payload = await loadPillarDrilldown(client.id, pillarKey);
  if (!payload) notFound();

  return (
    <PillarDrilldown
      audience="athlete"
      clientName={client.name}
      clientId={client.id}
      payload={payload}
      backHref="/c/progress"
    />
  );
}
