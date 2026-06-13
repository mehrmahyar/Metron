import { notFound, redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { PrintControls } from "./print-controls";

export const dynamic = "force-dynamic";

export default async function ClientPrintReport({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getSession();
  if (!session) redirect("/sign-in");

  const client = await db.client.findUnique({
    where: { id },
    include: {
      discipline: true,
      pillars: true,
      coach: { select: { name: true, businessName: true } }
    }
  });
  if (!client) notFound();
  if (session.role === "COACH" && session.coachId !== client.coachId) notFound();

  const since = new Date(Date.now() - 28 * 24 * 60 * 60 * 1000);
  const [checkins, workoutLogs] = await Promise.all([
    db.checkin.findMany({
      where: { clientId: client.id, submittedAt: { gte: since } },
      orderBy: { submittedAt: "desc" }
    }),
    db.workoutLog.findMany({
      where: { clientId: client.id, completedAt: { gte: since } },
      orderBy: { completedAt: "desc" }
    })
  ]);

  const pillarsByKey = Object.fromEntries(client.pillars.map((p) => [p.key, p]));
  const pillarSpecs = client.discipline.pillarsSpec
    .split(";")
    .map((s) => s.split("|"))
    .map(([key, label, question]) => ({ key, label, question }));

  // Wellbeing rolling avg
  const wb = (k: "sleep" | "energy" | "stress" | "soreness" | "mood") => {
    if (checkins.length === 0) return "—";
    const avg = checkins.reduce((a, c) => a + c[k], 0) / checkins.length;
    return avg.toFixed(1);
  };

  const periodStart = since.toLocaleDateString();
  const periodEnd = new Date().toLocaleDateString();

  return (
    <div className="print-doc">
      <style>{`
        @media screen {
          .print-doc { max-width: 800px; margin: 0 auto; padding: 32px; background: var(--bg-base); }
          .print-doc .no-print-only { display: block; }
        }
        @media print {
          @page { size: A4; margin: 14mm; }
          body { background: white !important; }
          .print-doc { padding: 0; max-width: none; background: white; color: #111; }
          .print-doc .no-print-only { display: none !important; }
          .print-doc .ios-frame, .device-frame, .ios-status-bar { display: none !important; }
        }
        .print-doc h1 { font-size: 28px; margin: 0 0 4px; letter-spacing: -0.02em; font-weight: 600; }
        .print-doc h2 { font-size: 14px; margin: 24px 0 8px; letter-spacing: 0.06em; text-transform: uppercase; color: #666; font-weight: 600; }
        .print-doc .meta { font-size: 12px; color: #666; margin-bottom: 24px; }
        .print-doc .pillar-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; }
        .print-doc .pillar { border: 1px solid #ddd; border-radius: 8px; padding: 12px; }
        .print-doc .pillar .lbl { font-size: 10px; color: #666; text-transform: uppercase; letter-spacing: 0.06em; }
        .print-doc .pillar .val { font-size: 18px; font-weight: 600; margin-top: 4px; letter-spacing: -0.01em; }
        .print-doc .pillar .sub { font-size: 11px; color: #888; margin-top: 2px; }
        .print-doc .tone-good { color: #2A6F6B; }
        .print-doc .tone-warn { color: #C99A2B; }
        .print-doc .tone-risk { color: #B0492A; }
        .print-doc .tone-muted { color: #999; }
        .print-doc .row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #eee; font-size: 13px; }
        .print-doc .stat-row { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; margin-top: 8px; }
        .print-doc .stat { padding: 10px; background: #f6f6f4; border-radius: 6px; }
        .print-doc .stat .k { font-size: 10px; color: #666; text-transform: uppercase; letter-spacing: 0.04em; }
        .print-doc .stat .v { font-size: 16px; font-weight: 600; }
        .print-doc table { width: 100%; border-collapse: collapse; font-size: 12px; margin-top: 8px; }
        .print-doc th, .print-doc td { padding: 6px 8px; text-align: left; border-bottom: 1px solid #eee; }
        .print-doc th { font-weight: 600; color: #444; background: #f6f6f4; }
      `}</style>

      <PrintControls />

      <h1>{client.name}</h1>
      <div className="meta">
        {client.discipline.name} · Coached by {client.coach.name}
        {client.coach.businessName ? ` · ${client.coach.businessName}` : ""} · {periodStart} — {periodEnd}
      </div>

      <h2>Six pillars</h2>
      <div className="pillar-grid">
        {pillarSpecs.map(({ key, label }) => {
          const p = pillarsByKey[key];
          return (
            <div key={key} className="pillar">
              <div className="lbl">{label}</div>
              <div className={`val tone-${p?.tone || "muted"}`}>{p?.value || "—"}</div>
              <div className="sub">{p?.sub || "Not enough data"}</div>
            </div>
          );
        })}
      </div>

      <h2>Wellbeing (28-day avg)</h2>
      <div className="stat-row">
        <div className="stat"><div className="k">Sleep</div><div className="v">{wb("sleep")}</div></div>
        <div className="stat"><div className="k">Energy</div><div className="v">{wb("energy")}</div></div>
        <div className="stat"><div className="k">Stress</div><div className="v">{wb("stress")}</div></div>
        <div className="stat"><div className="k">Soreness</div><div className="v">{wb("soreness")}</div></div>
        <div className="stat"><div className="k">Mood</div><div className="v">{wb("mood")}</div></div>
      </div>

      <h2>Recent check-ins ({checkins.length})</h2>
      {checkins.length === 0 ? (
        <div style={{ fontSize: 13, color: "#666" }}>No check-ins this period.</div>
      ) : (
        <table>
          <thead>
            <tr><th>Date</th><th>Sleep</th><th>Energy</th><th>Stress</th><th>Soreness</th><th>Mood</th><th>Pain</th><th>Reflection</th></tr>
          </thead>
          <tbody>
            {checkins.slice(0, 10).map((c) => (
              <tr key={c.id}>
                <td>{c.submittedAt.toLocaleDateString()}</td>
                <td>{c.sleep}</td>
                <td>{c.energy}</td>
                <td>{c.stress}</td>
                <td>{c.soreness}</td>
                <td>{c.mood}</td>
                <td>{c.painFlag ? (c.painNote || "Yes") : "—"}</td>
                <td>{c.reflection?.slice(0, 80) || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <h2>Workout logs ({workoutLogs.length})</h2>
      {workoutLogs.length === 0 ? (
        <div style={{ fontSize: 13, color: "#666" }}>No workouts logged this period.</div>
      ) : (
        <table>
          <thead>
            <tr><th>Date</th><th>Exercise</th><th>Sets</th><th>Reps</th><th>Load (kg)</th><th>RPE</th></tr>
          </thead>
          <tbody>
            {workoutLogs.slice(0, 30).map((w) => (
              <tr key={w.id}>
                <td>{w.completedAt.toLocaleDateString()}</td>
                <td>{w.exerciseName}</td>
                <td>{w.sets}</td>
                <td>{w.reps}</td>
                <td>{w.loadKg}</td>
                <td>{w.rpe ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <div style={{ marginTop: 32, fontSize: 11, color: "#999", textAlign: "center" }}>
        Generated {new Date().toLocaleString()} · Metron
      </div>
    </div>
  );
}
