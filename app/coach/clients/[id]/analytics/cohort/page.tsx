import { notFound, redirect } from "next/navigation";
import { TopHeader } from "@/components/ui";
import { ChartShell } from "@/components/charts";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function CohortPositionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getSession();
  if (!session?.coachId) redirect("/sign-in");

  const client = await db.client.findUnique({ where: { id } });
  if (!client) notFound();
  if (session.coachId !== client.coachId) notFound();

  // Cohort = all clients sharing this client's discipline under the same coach.
  const cohort = await db.client.findMany({
    where: { coachId: session.coachId, disciplineId: client.disciplineId },
    select: { id: true, name: true, squatE1RM: true, benchE1RM: true, deadliftE1RM: true, bodyweight: true, completion: true }
  });

  function pct(value: number, getKey: (c: typeof cohort[number]) => number): number {
    const vals = cohort.map(getKey).filter((v) => v > 0).sort((a, b) => a - b);
    if (vals.length === 0) return 0;
    const rank = vals.filter((v) => v < value).length;
    return Math.round((rank / vals.length) * 100);
  }

  const rows = [
    { label: "Squat e1RM", value: client.squatE1RM, pct: pct(client.squatE1RM, (c) => c.squatE1RM) },
    { label: "Bench e1RM", value: client.benchE1RM, pct: pct(client.benchE1RM, (c) => c.benchE1RM) },
    { label: "Deadlift e1RM", value: client.deadliftE1RM, pct: pct(client.deadliftE1RM, (c) => c.deadliftE1RM) },
    { label: "Adherence (completion %)", value: client.completion, pct: pct(client.completion, (c) => c.completion) }
  ];

  const avgPct = Math.round(rows.reduce((a, r) => a + r.pct, 0) / rows.length);

  return (
    <>
      <TopHeader
        back
        backHref={`/coach/clients/${client.id}/analytics`}
        crumbs={`Clients / ${client.name} / Cohort`}
        title="Cohort position"
        sub={`vs ${cohort.length} ${client.disciplineId} client${cohort.length === 1 ? "" : "s"}`}
      />

      <div style={{ padding: "0 16px 14px" }}>
        <ChartShell
          question={`Where does ${client.name.split(" ")[0]} sit in their cohort?`}
          conclusion={
            <>
              Averaging the percentile across the four metrics:{" "}
              <strong>{avgPct}th percentile</strong>.
            </>
          }
          source={`Cohort: same-discipline clients under your coaching · ${cohort.length} compared.`}
        >
          <PercentileBars rows={rows} />
        </ChartShell>
      </div>

      <div style={{ padding: "0 16px 24px", display: "flex", flexDirection: "column", gap: 8 }}>
        {rows.map((r) => (
          <div
            key={r.label}
            style={{
              background: "var(--bg-surface)",
              border: "1px solid var(--border-subtle)",
              borderRadius: 10,
              padding: "10px 12px",
              display: "flex",
              alignItems: "center",
              gap: 10
            }}
          >
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 500 }}>{r.label}</div>
              <div className="tab-num" style={{ fontSize: 11, color: "var(--fg-tertiary)", marginTop: 2 }}>
                {r.value || "—"}
              </div>
            </div>
            <div className="tab-num" style={{ fontSize: 14, fontWeight: 600 }}>
              {r.pct}<span style={{ fontSize: 10, color: "var(--fg-tertiary)", marginLeft: 2 }}>th %</span>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

function PercentileBars({ rows }: { rows: { label: string; pct: number }[] }) {
  const w = 320, h = 28 * rows.length + 8;
  const labelW = 130;
  const barX = labelW + 12;
  const barMaxW = w - barX - 20;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={h} style={{ display: "block" }}>
      {rows.map((r, i) => {
        const y = i * 28 + 4;
        return (
          <g key={r.label}>
            <text x={4} y={y + 18} fontSize="10" fill="var(--fg-secondary)" fontWeight={500}>{r.label}</text>
            <rect x={barX} y={y + 8} width={barMaxW} height={12} rx={3} fill="var(--bg-inset)" />
            <rect x={barX} y={y + 8} width={(r.pct / 100) * barMaxW} height={12} rx={3} fill="var(--accent-primary)" />
            <text x={barX + barMaxW + 4} y={y + 18} fontSize="10" fill="var(--fg-tertiary)" fontFamily="var(--font-mono)">{r.pct}%</text>
          </g>
        );
      })}
    </svg>
  );
}
