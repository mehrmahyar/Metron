import { notFound } from "next/navigation";
import Link from "next/link";
import { IconPill, SectionLabel, Tag, TopHeader } from "@/components/ui";
import { IcMore, IcSparkle } from "@/lib/icons";
import { exerciseById } from "@/lib/demo-data";

const recent = [
  { d: "May 16", pres: "4×6 @ 80%", actual: "4×6 @ 144kg", delta: "+2 kg", tone: "good" as const, rpe: 8.5 },
  { d: "May 13", pres: "4×6 @ 78%", actual: "4×6 @ 142kg", delta: "PR", tone: "good" as const, rpe: 8.5 },
  { d: "May 9", pres: "4×6 @ 75%", actual: "4×6 @ 137kg", delta: "On plan", tone: "muted" as const, rpe: 8 },
  { d: "May 6", pres: "3×8 @ 70%", actual: "3×8 @ 128kg", delta: "On plan", tone: "muted" as const, rpe: 7.5 }
];

const dist = [3, 5, 8, 12, 18, 14, 9, 4, 2, 1];

export default async function ExerciseDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ex = exerciseById(id);
  if (!ex) notFound();
  const e = ex!;

  const w = 320;
  const h = 110;
  const pad = { l: 24, r: 8, t: 14, b: 20 };
  const max = Math.max(...dist);
  const bw = (w - pad.l - pad.r) / dist.length;

  const muscles = e.muscle.split(" · ");

  return (
    <>
      <TopHeader
        crumbs={
          <>
            <Link href="/coach/exercises" style={{ color: "inherit", textDecoration: "none" }}>
              Library
            </Link>
            {` / ${e.name}`}
          </>
        }
        right={
          <div style={{ display: "flex", gap: 6 }}>
            <IconPill>
              <IcSparkle size={16} />
            </IconPill>
            <IconPill>
              <IcMore size={18} />
            </IconPill>
          </div>
        }
      />

      <div style={{ padding: "0 20px 14px" }}>
        <div
          style={{
            fontSize: 11,
            color: "var(--fg-secondary)",
            textTransform: "none",
            letterSpacing: 0,
            fontWeight: 500
          }}
        >
          {e.pattern} pattern · {e.equip.toLowerCase()}
        </div>
        <div style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.025em", marginTop: 4 }}>
          {e.name}
        </div>
        <div style={{ marginTop: 8, display: "flex", gap: 6, flexWrap: "wrap" }}>
          {muscles.map((m) => (
            <Tag key={m} tone="neutral">
              {m}
            </Tag>
          ))}
          <Tag tone="info">Compound</Tag>
        </div>
      </div>

      <div style={{ padding: "0 16px 14px" }}>
        <div
          style={{
            aspectRatio: "16 / 9",
            background: "var(--bg-inset)",
            borderRadius: 12,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "var(--fg-tertiary)",
            fontSize: 12,
            fontFamily: "var(--font-mono)",
            backgroundImage:
              "repeating-linear-gradient(45deg, var(--bg-inset) 0 10px, var(--border-subtle) 10px 11px)"
          }}
        >
          [ demo loop · drop video ]
        </div>
      </div>

      <SectionLabel>Usage across roster</SectionLabel>
      <div style={{ padding: "0 16px 14px" }}>
        <div className="chart-card">
          <div className="q">How are your clients training this lift?</div>
          <div style={{ padding: "10px 6px 0" }}>
            <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={h} style={{ display: "block" }}>
              {[0, 0.5, 1].map((p) => {
                const v = max * p;
                const yp = pad.t + (1 - p) * (h - pad.t - pad.b);
                return (
                  <g key={p}>
                    <line
                      x1={pad.l}
                      x2={w - pad.r}
                      y1={yp}
                      y2={yp}
                      stroke="var(--border-subtle)"
                      strokeWidth="0.5"
                    />
                    <text
                      x={pad.l - 4}
                      y={yp + 3}
                      fontSize="8"
                      textAnchor="end"
                      fill="var(--fg-tertiary)"
                      fontFamily="var(--font-mono)"
                    >
                      {Math.round(v)}
                    </text>
                  </g>
                );
              })}
              {dist.map((v, i) => {
                const x = pad.l + i * bw + 2;
                const bh = (v / max) * (h - pad.t - pad.b);
                return (
                  <rect
                    key={i}
                    x={x}
                    y={h - pad.b - bh}
                    width={bw - 4}
                    height={bh}
                    rx="1.5"
                    fill="var(--accent-primary)"
                    opacity={0.7 + (v / max) * 0.3}
                  />
                );
              })}
              {["1-3", "", "6-7", "", "10-12", "", "15+", "", "", ""].map((l, i) => (
                <text
                  key={i}
                  x={pad.l + i * bw + bw / 2}
                  y={h - 6}
                  fontSize="8"
                  textAnchor="middle"
                  fill="var(--fg-tertiary)"
                  fontFamily="var(--font-mono)"
                >
                  {l}
                </text>
              ))}
            </svg>
          </div>
          <div className="conclusion">
            Most clients train in 6–10 rep range — hypertrophy block territory.
          </div>
          <div className="source">Across 76 prescriptions in last 12 weeks.</div>
        </div>
      </div>

      <SectionLabel action="View all">Recent — Sarah Jones</SectionLabel>
      <div style={{ padding: "0 16px 14px", display: "flex", flexDirection: "column", gap: 6 }}>
        {recent.map((s, i) => {
          const [month, day] = s.d.split(" ");
          return (
            <div
              key={i}
              style={{
                background: "var(--bg-surface)",
                border: "1px solid var(--border-subtle)",
                borderRadius: 10,
                padding: "10px 12px",
                display: "flex",
                alignItems: "center",
                gap: 12
              }}
            >
              <div style={{ width: 38 }}>
                <div style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>{month}</div>
                <div
                  className="tab-num"
                  style={{ fontSize: 15, fontWeight: 600, letterSpacing: "-0.02em" }}
                >
                  {day}
                </div>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="tab-num" style={{ fontSize: 13, fontWeight: 500 }}>
                  {s.actual}
                </div>
                <div style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>
                  Planned {s.pres} · RPE {s.rpe}
                </div>
              </div>
              <Tag tone={s.tone === "muted" ? "neutral" : s.tone}>{s.delta}</Tag>
            </div>
          );
        })}
      </div>

      <div style={{ height: 80 }} />
    </>
  );
}
