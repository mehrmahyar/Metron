import { notFound, redirect } from "next/navigation";
import { TopHeader } from "@/components/ui";
import { ChartShell } from "@/components/charts";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function GoalsProjectionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getSession();
  if (!session) redirect("/sign-in");

  const client = await db.client.findUnique({ where: { id } });
  if (!client) notFound();
  if (session.role === "COACH" && session.coachId !== client.coachId) notFound();

  const series = client.bodyweightSeriesCsv ? client.bodyweightSeriesCsv.split(",").map(Number) : [];
  const startWeight = client.bodyweightStart;
  const goalWeight = client.bodyweightGoal;
  const current = client.bodyweight || (series.length ? series[series.length - 1] : startWeight);

  // Simple linear projection from last 4 points (or whole series if shorter)
  const tail = series.slice(-4);
  const slope = tail.length >= 2 ? (tail[tail.length - 1] - tail[0]) / Math.max(1, tail.length - 1) : 0;

  const weeksToGoal = slope !== 0 ? Math.max(0, Math.round((goalWeight - current) / slope)) : null;

  const projected: number[] = [];
  for (let i = 0; i < 8; i++) projected.push(current + slope * (i + 1));
  const onTrack = (slope > 0 && goalWeight > current) || (slope < 0 && goalWeight < current);

  return (
    <>
      <TopHeader
        back
        backHref={`/coach/clients/${client.id}/analytics`}
        crumbs={`Clients / ${client.name} / Goals`}
        title="Goals & projections"
        sub={client.goal || "No goal set"}
      />

      <div style={{ padding: "0 16px 14px" }}>
        <ChartShell
          question="Are we trending toward the goal?"
          conclusion={
            client.bodyweightGoal === 0 ? (
              "No bodyweight goal set yet."
            ) : weeksToGoal == null ? (
              "Not enough trend data to project — log a few more sessions."
            ) : onTrack ? (
              <>On current pace, goal reached in <strong>~{weeksToGoal} weeks</strong>.</>
            ) : (
              <>Trending away from the goal — adjust nutrition or program.</>
            )
          }
          source={`From bodyweight series · ${series.length} points`}
        >
          <Projection
            history={series}
            projected={projected}
            goal={goalWeight}
          />
        </ChartShell>
      </div>

      <div style={{ padding: "0 16px 24px" }}>
        <div className="card" style={{ padding: 14, display: "flex", justifyContent: "space-between", gap: 12 }}>
          <Stat label="Start" value={startWeight ? `${startWeight}kg` : "—"} />
          <Stat label="Now" value={current ? `${current}kg` : "—"} />
          <Stat label="Goal" value={goalWeight ? `${goalWeight}kg` : "—"} />
          <Stat label="Slope / wk" value={slope ? `${slope > 0 ? "+" : "−"}${Math.abs(slope).toFixed(2)}kg` : "—"} />
        </div>
      </div>
    </>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div style={{ fontSize: 10, color: "var(--fg-tertiary)", textTransform: "none", letterSpacing: 0, }}>
        {label}
      </div>
      <div className="tab-num" style={{ fontSize: 15, fontWeight: 600, marginTop: 2 }}>
        {value}
      </div>
    </div>
  );
}

function Projection({ history, projected, goal }: { history: number[]; projected: number[]; goal: number }) {
  const w = 320, h = 160, pad = { l: 28, r: 12, t: 12, b: 22 };
  const all = [...history, ...projected, goal].filter((v) => v > 0);
  if (all.length === 0) {
    return <div style={{ padding: 20, textAlign: "center", color: "var(--fg-tertiary)", fontSize: 12 }}>No data yet.</div>;
  }
  const min = Math.min(...all) - 1;
  const max = Math.max(...all) + 1;
  const xs = (i: number, total: number) =>
    pad.l + (i * (w - pad.l - pad.r)) / Math.max(1, total - 1);
  const y = (v: number) => pad.t + ((max - v) / (max - min)) * (h - pad.t - pad.b);

  const total = history.length + projected.length;
  const histD = history
    .map((v, i) => `${i === 0 ? "M" : "L"}${xs(i, total).toFixed(1)} ${y(v).toFixed(1)}`)
    .join(" ");
  const projD = projected
    .map((v, i) => {
      const idx = history.length + i;
      return `${i === 0 ? "M" : "L"}${xs(idx, total).toFixed(1)} ${y(v).toFixed(1)}`;
    })
    .join(" ");

  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={h} style={{ display: "block" }}>
      {goal > 0 && (
        <g>
          <line x1={pad.l} x2={w - pad.r} y1={y(goal)} y2={y(goal)} stroke="var(--status-good)" strokeWidth="1" strokeDasharray="3 3" />
          <text x={w - pad.r} y={y(goal) - 4} fontSize="9" textAnchor="end" fill="var(--status-good)" fontFamily="var(--font-mono)">
            goal {goal}kg
          </text>
        </g>
      )}
      {histD && <path d={histD} fill="none" stroke="var(--fg-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />}
      {projD && <path d={projD} fill="none" stroke="var(--accent-primary)" strokeWidth="2" strokeDasharray="4 3" />}
    </svg>
  );
}
