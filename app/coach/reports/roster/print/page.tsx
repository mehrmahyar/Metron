import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { PrintControls } from "../../clients/[id]/print/print-controls";

export const dynamic = "force-dynamic";

export default async function RosterPrintReport() {
  const session = await getSession();
  if (!session?.coachId) redirect("/sign-in");

  const clients = await db.client.findMany({
    where: { coachId: session.coachId },
    include: { discipline: true, pillars: true },
    orderBy: { name: "asc" }
  });
  const coach = await db.coach.findUnique({ where: { id: session.coachId } });

  return (
    <div className="print-doc">
      <style>{`
        @media screen { .print-doc { max-width: 900px; margin: 0 auto; padding: 32px; background: var(--bg-base); } .print-doc .no-print-only { display: block; } }
        @media print { @page { size: A4 landscape; margin: 12mm; } body { background: white !important; } .print-doc { padding: 0; background: white; color: #111; } .print-doc .no-print-only { display: none !important; } .ios-frame, .device-frame, .ios-status-bar { display: none !important; } }
        .print-doc h1 { font-size: 26px; margin: 0 0 4px; letter-spacing: -0.02em; font-weight: 600; }
        .print-doc .meta { font-size: 12px; color: #666; margin-bottom: 20px; }
        .print-doc table { width: 100%; border-collapse: collapse; font-size: 12px; }
        .print-doc th, .print-doc td { padding: 8px; text-align: left; border-bottom: 1px solid #eee; }
        .print-doc th { font-weight: 600; color: #444; background: #f6f6f4; }
        .print-doc .tag-good { color: #2A6F6B; }
        .print-doc .tag-warn { color: #C99A2B; }
        .print-doc .tag-risk { color: #B0492A; }
        .print-doc .tag-info { color: #5B5BB3; }
        .print-doc .tag-muted { color: #999; }
      `}</style>

      <PrintControls />

      <h1>Roster snapshot</h1>
      <div className="meta">
        {coach?.name}{coach?.businessName ? ` · ${coach.businessName}` : ""} · {new Date().toLocaleString()} · {clients.length} clients
      </div>

      <table>
        <thead>
          <tr>
            <th>Client</th>
            <th>Discipline</th>
            <th>Flag</th>
            <th>Last check-in</th>
            <th>Program</th>
            <th>Week</th>
            <th>ACWR</th>
            <th>Bodyweight</th>
            <th>Adherence</th>
          </tr>
        </thead>
        <tbody>
          {clients.map((c) => (
            <tr key={c.id}>
              <td>{c.name}</td>
              <td>{c.discipline.short}</td>
              <td className={`tag-${c.primaryFlag}`}>{c.primaryFlag}</td>
              <td>{c.lastCheckin || "—"}</td>
              <td>{c.programName || "—"}</td>
              <td>{c.programWeeks > 0 ? `${c.programWeek}/${c.programWeeks}` : "—"}</td>
              <td>{c.acwr.toFixed(2)}</td>
              <td>{c.bodyweight ? `${c.bodyweight}kg` : "—"}</td>
              <td>{c.completion}%</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div style={{ marginTop: 32, fontSize: 11, color: "#999", textAlign: "center" }}>
        Generated {new Date().toLocaleString()} · Metron
      </div>
    </div>
  );
}
