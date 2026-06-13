import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { loadPillarDrilldown } from "@/lib/analytics/drilldown-loader";
import { db } from "@/lib/db";
import PillarDrilldown from "@/components/pillar-drilldown";
import type { PillarDrilldownPayload, Tone } from "@/lib/analytics/types";

export const dynamic = "force-dynamic";

// Client surfaces never render risk-red or alarm-amber. The engine's tone is
// untouched for the coach drilldown; here we soften the grade-bearing tones
// (the headline number + stat tiles) to a calm informational tone so the
// athlete never reads a red "you're failing" grade. Chart reference bands keep
// their tones — they're objective zones on the axis, not a grade of the person.
function calmTone(tone: Tone): Tone {
  if (tone === "warn" || tone === "risk") return "info";
  return tone;
}

function softenForAthlete(payload: PillarDrilldownPayload): PillarDrilldownPayload {
  return {
    ...payload,
    headlineTone: calmTone(payload.headlineTone),
    statTiles: payload.statTiles.map((s) => ({ ...s, tone: calmTone(s.tone) }))
  };
}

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
      payload={softenForAthlete(payload)}
      backHref="/c/progress"
    />
  );
}
