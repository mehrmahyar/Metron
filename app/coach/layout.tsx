import { CoachShell } from "@/components/coach-shell";
import { requireCoachOrRedirect } from "@/lib/role-gate";
import { db } from "@/lib/db";

export default async function CoachLayout({ children }: { children: React.ReactNode }) {
  const session = await requireCoachOrRedirect();

  // Cheap aggregate counts for the sidebar greeting strip.
  const [activeCount, flaggedCount] = await Promise.all([
    db.client.count({ where: { coachId: session.coachId } }),
    db.client.count({
      where: { coachId: session.coachId, primaryFlag: { in: ["warn", "risk"] } }
    })
  ]);

  return (
    <CoachShell
      user={{ name: session.name ?? null, email: session.email }}
      activeCount={activeCount}
      flaggedCount={flaggedCount}
    >
      {children}
    </CoachShell>
  );
}
