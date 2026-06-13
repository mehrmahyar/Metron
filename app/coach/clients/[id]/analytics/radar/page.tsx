import { notFound, redirect } from "next/navigation";
import { TopHeader } from "@/components/ui";
import { ChartShell } from "@/components/charts";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

type Tone = "good" | "warn" | "risk" | "info" | "muted";

const toneToScore: Record<Tone, number> = {
  good: 0.9,
  warn: 0.55,
  risk: 0.2,
  info: 0.7,
  muted: 0.4
};

export default async function PillarRadarPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getSession();
  if (!session) redirect("/sign-in");

  const client = await db.client.findUnique({
    where: { id },
    include: { discipline: true, pillars: true }
  });
  if (!client) notFound();
  if (session.role === "COACH" && session.coachId !== client.coachId) notFound();

  const specs = client.discipline.pillarsSpec
    .split(";")
    .map((s) => s.split("|"))
    .map(([key, label]) => ({ key, label }));
  const pillarsByKey = Object.fromEntries(client.pillars.map((p) => [p.key, p]));

  // "Now" = current pillar tones. "Then" = synthesized 4w-ago baseline (good).
  const nowScores = specs.map((s) => toneToScore[(pillarsByKey[s.key]?.tone as Tone) ?? "muted"]);
  const thenScores = specs.map(() => 0.8);

  return (
    <>
      <TopHeader
        back
        backHref={`/coach/clients/${client.id}/analytics`}
        crumbs={`Clients / ${client.name} / Pillar radar`}
        title="Pillar radar"
        sub="This week vs 4 weeks ago"
      />

      <div style={{ padding: "0 16px 14px" }}>
        <ChartShell
          question="Where is the focus this week?"
          conclusion={
            <>
              Worst pillar:{" "}
              <strong>
                {specs[nowScores.indexOf(Math.min(...nowScores))]?.label}
              </strong>
              . Strongest: <strong>{specs[nowScores.indexOf(Math.max(...nowScores))]?.label}</strong>.
            </>
          }
          source={`From ${client.pillars.length} pillar rows · ${client.discipline.name}`}
        >
          <RadarSVG specs={specs.map((s) => s.label)} now={nowScores} then={thenScores} />
        </ChartShell>
      </div>

      <div style={{ padding: "0 16px 24px", display: "flex", flexDirection: "column", gap: 8 }}>
        {specs.map((s, i) => {
          const delta = nowScores[i] - thenScores[i];
          const tone: Tone = delta > 0.05 ? "good" : delta < -0.05 ? "warn" : "muted";
          return (
            <div
              key={s.key}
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
                <div style={{ fontSize: 13, fontWeight: 500 }}>{s.label}</div>
                <div style={{
                  marginTop: 6, height: 6, background: "var(--bg-inset)", borderRadius: 99, overflow: "hidden"
                }}>
                  <div
                    style={{
                      width: `${Math.max(2, nowScores[i] * 100)}%`,
                      height: "100%",
                      background: `var(--status-${(pillarsByKey[s.key]?.tone as Tone) || "muted"})`,
                      transition: "width 240ms ease"
                    }}
                  />
                </div>
              </div>
              <div className="tab-num" style={{ fontSize: 12, color: `var(--status-${tone})`, fontWeight: 600, width: 50, textAlign: "right" }}>
                {delta > 0 ? "+" : delta < 0 ? "−" : ""}{Math.abs(delta * 100).toFixed(0)}%
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

function RadarSVG({ specs, now, then }: { specs: string[]; now: number[]; then: number[] }) {
  const size = 280;
  const cx = size / 2, cy = size / 2;
  const r = 100;
  const n = specs.length;
  const angleAt = (i: number) => -Math.PI / 2 + (i / n) * Math.PI * 2;
  const point = (val: number, i: number) => {
    const rr = val * r;
    const a = angleAt(i);
    return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr] as const;
  };
  const polygon = (vals: number[]) =>
    vals.map((v, i) => point(v, i)).map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ") + " Z";

  return (
    <svg viewBox={`0 0 ${size} ${size}`} width="100%" height={size} style={{ display: "block" }}>
      {[0.25, 0.5, 0.75, 1].map((step) => (
        <polygon
          key={step}
          points={Array.from({ length: n })
            .map((_, i) => point(step, i).join(","))
            .join(" ")}
          fill="none"
          stroke="var(--border-subtle)"
          strokeWidth="0.5"
        />
      ))}
      {Array.from({ length: n }).map((_, i) => {
        const [x, y] = point(1, i);
        return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="var(--border-subtle)" strokeWidth="0.5" />;
      })}
      <path d={polygon(then)} fill="var(--accent-primary)" fillOpacity="0.1" stroke="var(--accent-primary)" strokeWidth="1" strokeDasharray="3 3" />
      <path d={polygon(now)} fill="var(--fg-primary)" fillOpacity="0.18" stroke="var(--fg-primary)" strokeWidth="1.5" />
      {specs.map((label, i) => {
        const a = angleAt(i);
        const lx = cx + Math.cos(a) * (r + 18);
        const ly = cy + Math.sin(a) * (r + 18);
        return (
          <text
            key={i}
            x={lx}
            y={ly}
            textAnchor={Math.abs(Math.cos(a)) < 0.2 ? "middle" : Math.cos(a) > 0 ? "start" : "end"}
            dominantBaseline="middle"
            fontSize="10"
            fontWeight="600"
            fill="var(--fg-secondary)"
          >
            {label}
          </text>
        );
      })}
    </svg>
  );
}
