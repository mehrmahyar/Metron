import { notFound, redirect } from "next/navigation";
import { TopHeader } from "@/components/ui";
import { ChartShell } from "@/components/charts";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

type Bucket = {
  label: string;
  startISO: string;
  endISO: string;
  sessions: number;
  totalLoad: number;
  avgRPE: number;
  prs: number;
  checkinsAvgEnergy: number | null;
};

export default async function BlockComparisonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getSession();
  if (!session) redirect("/sign-in");

  const client = await db.client.findUnique({ where: { id } });
  if (!client) notFound();
  if (session.role === "COACH" && session.coachId !== client.coachId) notFound();

  // Bucket into 4-week blocks for last 16 weeks.
  const now = Date.now();
  const buckets: Bucket[] = [];
  for (let i = 3; i >= 0; i--) {
    const end = now - i * 28 * 24 * 60 * 60 * 1000;
    const start = end - 28 * 24 * 60 * 60 * 1000;
    const startISO = new Date(start).toISOString();
    const endISO = new Date(end).toISOString();

    const [logs, checkins] = await Promise.all([
      db.workoutLog.findMany({
        where: {
          clientId: client.id,
          completedAt: { gte: new Date(start), lt: new Date(end) }
        }
      }),
      db.checkin.findMany({
        where: {
          clientId: client.id,
          submittedAt: { gte: new Date(start), lt: new Date(end) }
        }
      })
    ]);

    const totalLoad = logs.reduce((a, l) => a + l.sets * l.reps * l.loadKg, 0);
    const avgRPE = logs.length === 0 ? 0 : logs.reduce((a, l) => a + (l.rpe ?? 0), 0) / logs.length;
    const checkinsAvgEnergy = checkins.length === 0 ? null : checkins.reduce((a, c) => a + c.energy, 0) / checkins.length;

    buckets.push({
      label: `Block ${4 - i}`,
      startISO,
      endISO,
      sessions: new Set(logs.map((l) => l.completedAt.toISOString().slice(0, 10))).size,
      totalLoad,
      avgRPE,
      prs: 0,
      checkinsAvgEnergy
    });
  }

  return (
    <>
      <TopHeader
        back
        backHref={`/coach/clients/${client.id}/analytics`}
        crumbs={`Clients / ${client.name} / Block comparison`}
        title="Block comparison"
        sub="Last four 4-week blocks"
      />

      <div style={{ padding: "0 16px 14px" }}>
        <ChartShell
          question="How does this block compare to the previous three?"
          conclusion={diagnose(buckets)}
          source={`From workout logs + check-ins across ${buckets.reduce((a, b) => a + b.sessions, 0)} sessions`}
        >
          <Bars buckets={buckets} />
        </ChartShell>
      </div>

      <div style={{ padding: "0 16px 24px" }}>
        <div className="card" style={{ padding: 0, overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
            <thead>
              <tr>
                <th style={th}>Block</th>
                <th style={th}>Sessions</th>
                <th style={th}>Total load (kg)</th>
                <th style={th}>Avg RPE</th>
                <th style={th}>Avg energy</th>
              </tr>
            </thead>
            <tbody>
              {buckets.map((b) => (
                <tr key={b.startISO}>
                  <td style={td}>{b.label}</td>
                  <td style={td} className="tab-num">{b.sessions}</td>
                  <td style={td} className="tab-num">{b.totalLoad.toFixed(0)}</td>
                  <td style={td} className="tab-num">{b.avgRPE > 0 ? b.avgRPE.toFixed(1) : "—"}</td>
                  <td style={td} className="tab-num">{b.checkinsAvgEnergy != null ? b.checkinsAvgEnergy.toFixed(1) : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

const th: React.CSSProperties = {
  textAlign: "left",
  padding: "10px 12px",
  fontSize: 11,
  fontWeight: 600,
  color: "var(--fg-secondary)",
  background: "var(--bg-inset)",
  borderBottom: "1px solid var(--border-subtle)"
};
const td: React.CSSProperties = {
  padding: "10px 12px",
  borderBottom: "1px solid var(--border-subtle)",
  fontSize: 12
};

function diagnose(buckets: Bucket[]): React.ReactNode {
  const last = buckets[buckets.length - 1];
  const prev = buckets[buckets.length - 2];
  if (!last || !prev) return "Not enough data yet.";
  const loadDelta = prev.totalLoad === 0 ? 0 : ((last.totalLoad - prev.totalLoad) / prev.totalLoad) * 100;
  if (last.totalLoad === 0) return "No sessions logged this block.";
  const dir = loadDelta > 0 ? "up" : "down";
  return `Volume ${dir} ${Math.abs(loadDelta).toFixed(0)}% from the previous block (${last.totalLoad.toFixed(0)} kg vs ${prev.totalLoad.toFixed(0)} kg).`;
}

function Bars({ buckets }: { buckets: Bucket[] }) {
  const w = 320, h = 160, pad = { l: 28, r: 10, t: 10, b: 22 };
  const max = Math.max(1, ...buckets.map((b) => b.totalLoad));
  const bw = (w - pad.l - pad.r) / buckets.length;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={h} style={{ display: "block" }}>
      {[0.25, 0.5, 0.75, 1].map((step) => (
        <line
          key={step}
          x1={pad.l}
          x2={w - pad.r}
          y1={pad.t + (1 - step) * (h - pad.t - pad.b)}
          y2={pad.t + (1 - step) * (h - pad.t - pad.b)}
          stroke="var(--border-subtle)"
          strokeWidth="0.5"
          strokeDasharray="2 3"
        />
      ))}
      {buckets.map((b, i) => {
        const barH = (b.totalLoad / max) * (h - pad.t - pad.b);
        return (
          <g key={b.startISO}>
            <rect
              x={pad.l + i * bw + bw * 0.2}
              y={h - pad.b - barH}
              width={bw * 0.6}
              height={barH}
              fill="var(--fg-primary)"
              opacity={i === buckets.length - 1 ? 1 : 0.4}
              rx={3}
            />
            <text x={pad.l + i * bw + bw / 2} y={h - 8} fontSize="10" textAnchor="middle" fill="var(--fg-tertiary)">
              {b.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
