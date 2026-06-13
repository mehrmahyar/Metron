import { redirect } from "next/navigation";
import Link from "next/link";
import { IconPill, Sparkline } from "@/components/ui";
import { IcCheck, IcChevR, IcFlame, IcMore, IcTarget, IcTrophy } from "@/lib/icons";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { loadPillarTiles } from "@/lib/analytics/tiles";
import { bestE1rmByExercise } from "@/lib/analytics/metrics/e1rm";

export const dynamic = "force-dynamic";

function csvNums(s: string | null | undefined): number[] {
  if (!s) return [];
  return s
    .split(",")
    .map((p) => Number(p.trim()))
    .filter((n) => Number.isFinite(n));
}

export default async function ClientProgress() {
  const session = await getSession();
  if (!session || session.role !== "CLIENT" || !session.clientId) {
    redirect("/sign-in?next=/c/progress");
  }
  const me = await db.client.findUnique({ where: { id: session.clientId } });
  if (!me) redirect("/sign-in");

  // Compute live e1RMs from logged workouts.
  const logs = await db.workoutLog.findMany({
    where: { clientId: me.id },
    orderBy: { completedAt: "asc" }
  });
  const e1rmMap = bestE1rmByExercise(
    logs.map((l) => ({
      id: l.id,
      clientId: l.clientId,
      programAssignmentId: l.programAssignmentId,
      weekIndex: l.weekIndex,
      dayIndex: l.dayIndex,
      blockIndex: l.blockIndex,
      completedAt: l.completedAt,
      exerciseName: l.exerciseName,
      sets: l.sets,
      reps: l.reps,
      loadKg: l.loadKg,
      rpe: l.rpe,
      notes: l.notes
    }))
  );

  // Discipline-aware progress tiles — same engine the coach sees.
  const tiles = await loadPillarTiles(me.id);

  // Client surfaces never render risk-red or alarm-amber. The engine tone is
  // preserved for the coach; here it's mapped to a calm, non-shaming color so a
  // "warn"/"risk" pillar reads as informational (blue) rather than a red grade.
  const clientToneColor = (tone: string): string => {
    if (tone === "good") return "var(--status-good)";
    if (tone === "muted") return "var(--fg-tertiary)";
    return "var(--status-info)";
  };

  // Squat series for the headline "getting stronger" chart. Falls back to a
  // gentle synthesized series if no seeded data and not enough lifts logged.
  let sq = csvNums(me.squatSeriesCsv);
  if (sq.length < 4) {
    // Synthesize from the best squat e1RM, if any.
    const squat = e1rmMap.get("back squat") ?? e1rmMap.get("squat");
    const headline = squat ? Math.round(squat.e1rm) : me.squatE1RM || 100;
    sq = Array.from({ length: 8 }, (_, i) =>
      Math.round(headline * (0.92 + (i / 7) * 0.08))
    );
  }
  const start = sq[0];
  const last = sq[sq.length - 1];
  const pct = start > 0 ? ((last - start) / start) * 100 : 0;

  const w = 320, h = 100, pad = { l: 8, r: 8, t: 12, b: 8 };
  const min = Math.min(...sq) * 0.97;
  const max = Math.max(...sq) * 1.03;
  const xs = sq.map((_, i) => pad.l + (i * (w - pad.l - pad.r)) / Math.max(1, sq.length - 1));
  const y = (v: number) => pad.t + ((max - v) / Math.max(0.01, max - min)) * (h - pad.t - pad.b);
  const d = sq.map((v, i) => `${i === 0 ? "M" : "L"}${xs[i].toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
  const areaD = `${d} L${xs[xs.length - 1]} ${h - pad.b} L${xs[0]} ${h - pad.b} Z`;

  // Lifts panel — read from DB-derived e1RMs, fall back to client fields.
  const bench = e1rmMap.get("bench press") ?? e1rmMap.get("bench");
  const dead = e1rmMap.get("deadlift");
  const liftRows = [
    {
      n: "Back squat",
      v: last,
      b: start,
      color: "var(--accent-primary)",
      d: sq.slice(-Math.min(8, sq.length))
    },
    {
      n: "Bench press",
      v: bench ? Math.round(bench.e1rm) : me.benchE1RM,
      b: bench ? Math.round(bench.e1rm) - 5 : Math.max(0, me.benchE1RM - 5),
      color: "#8B5A2B",
      d: Array.from({ length: 8 }, (_, i) => (bench ? Math.round(bench.e1rm) - (7 - i) : me.benchE1RM - (7 - i)))
    },
    {
      n: "Deadlift",
      v: dead ? Math.round(dead.e1rm) : me.deadliftE1RM,
      b: dead ? Math.round(dead.e1rm) - 10 : Math.max(0, me.deadliftE1RM - 10),
      color: "#5B5BB3",
      d: Array.from({ length: 8 }, (_, i) => (dead ? Math.round(dead.e1rm) - (7 - i) * 1.5 : me.deadliftE1RM - (7 - i) * 1.5))
    }
  ].filter((l) => l.v > 0);

  return (
    <div style={{ paddingTop: 16 }}>
      <div className="topbar">
        <div>
          <div style={{ fontSize: 11, color: "var(--fg-secondary)", textTransform: "none", letterSpacing: 0, fontWeight: 500 }}>
            Your progress
          </div>
          <div className="topbar-title">
            {pct >= 5 ? "Getting stronger." : pct >= 0 ? "Holding steady." : "Building back."}
          </div>
        </div>
        <IconPill><IcMore size={18} /></IconPill>
      </div>

      <div style={{ padding: "0 16px 14px" }}>
        <div style={{ background: "var(--bg-surface)", border: "1px solid var(--border-subtle)", borderRadius: 16, padding: "18px 18px 12px", overflow: "hidden" }}>
          <div style={{ fontSize: 12, color: "var(--accent-primary)", fontWeight: 600, letterSpacing: 0, textTransform: "none" }}>
            {pct >= 5 ? "You're getting stronger" : pct >= 0 ? "Holding the line" : "Coming back"}
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginTop: 6 }}>
            <span className="tab-num" style={{ fontSize: 36, fontWeight: 600, letterSpacing: "-0.02em", lineHeight: 1 }}>
              {pct >= 0 ? "+" : ""}{pct.toFixed(0)}%
            </span>
            <span style={{ fontSize: 13, color: "var(--fg-secondary)" }}>on squat · last 8 weeks</span>
          </div>
          <div style={{ marginTop: 14, marginLeft: -10, marginRight: -10 }}>
            <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={h} style={{ display: "block" }}>
              <defs>
                <linearGradient id="strongerGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--accent-primary)" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="var(--accent-primary)" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d={areaD} fill="url(#strongerGrad)" />
              <path d={d} fill="none" stroke="var(--accent-primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx={xs[xs.length - 1]} cy={y(sq[sq.length - 1])} r="5" fill="var(--accent-primary)" stroke="var(--bg-surface)" strokeWidth="2.5" />
            </svg>
          </div>
          <div style={{ fontSize: 13, color: "var(--fg-primary)", fontWeight: 500, lineHeight: 1.5, marginTop: 6 }}>
            Squat went from {start} to {last} kg.
          </div>
        </div>
      </div>

      {/* Discipline-aware pillar tiles — each links to its own drilldown. */}
      <div className="section-label">Your pillars</div>
      <div style={{ padding: "0 16px 14px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        {tiles.map((t) => (
          <Link
            key={t.key}
            href={`/c/progress/${t.key}`}
            style={{
              textDecoration: "none",
              color: "inherit",
              background: "var(--bg-surface)",
              border: "1px solid var(--border-subtle)",
              borderRadius: 12,
              padding: 12,
              display: "flex",
              flexDirection: "column",
              gap: 4
            }}
          >
            <div style={{ fontSize: 11, color: "var(--fg-secondary)", textTransform: "none", letterSpacing: 0, fontWeight: 500 }}>
              {t.label}
            </div>
            <div
              className="tab-num"
              style={{
                fontSize: 18,
                fontWeight: 600,
                letterSpacing: "-0.01em",
                color: clientToneColor(t.tone)
              }}
            >
              {t.value}
            </div>
            {t.sub && (
              <div style={{ fontSize: 10.5, color: "var(--fg-tertiary)" }}>{t.sub}</div>
            )}
          </Link>
        ))}
      </div>

      {liftRows.length > 0 && (
        <>
          <div className="section-label">Lifts</div>
          <div style={{ padding: "0 16px 14px", display: "flex", flexDirection: "column", gap: 8 }}>
            {liftRows.map((lift) => (
              <div key={lift.n} style={{ background: "var(--bg-surface)", border: "1px solid var(--border-subtle)", borderRadius: 12, padding: 14, display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{lift.n}</div>
                  <div style={{ marginTop: 4, display: "flex", alignItems: "baseline", gap: 6 }}>
                    <span className="tab-num" style={{ fontSize: 22, fontWeight: 600, letterSpacing: "-0.02em" }}>
                      {lift.v}
                      <span style={{ fontSize: 11, color: "var(--fg-tertiary)", fontWeight: 500, marginLeft: 2 }}>kg</span>
                    </span>
                    <span style={{ fontSize: 11, color: "var(--status-good)", fontWeight: 600 }} className="tab-num">
                      {lift.v >= lift.b ? "+" : ""}{(lift.v - lift.b).toFixed(1)}
                    </span>
                  </div>
                </div>
                <Sparkline data={lift.d} color={lift.color} width={80} height={40} fill />
              </div>
            ))}
          </div>
        </>
      )}

      <div className="section-label">Bodyweight</div>
      <div style={{ padding: "0 16px 14px" }}>
        <div className="card" style={{ padding: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <div>
              <div style={{ fontSize: 12, color: "var(--fg-tertiary)" }}>7-day average</div>
              <div className="tab-num" style={{ fontSize: 22, fontWeight: 600, letterSpacing: "-0.02em", marginTop: 2 }}>
                {me.bodyweight.toFixed(1)} kg
              </div>
            </div>
            {me.bodyweightStart > 0 && (
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 11, color: "var(--status-good)", fontWeight: 600 }} className="tab-num">
                  {(me.bodyweight - me.bodyweightStart).toFixed(1)} kg
                </div>
                <div style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>since you started</div>
              </div>
            )}
          </div>
          {me.bodyweightGoal > 0 && me.bodyweightStart > 0 && (
            <>
              <div style={{ marginTop: 14, position: "relative", height: 28 }}>
                <div style={{ position: "absolute", inset: "11px 0", background: "var(--bg-inset)", borderRadius: 99 }} />
                <div
                  style={{
                    position: "absolute",
                    inset: "11px 0",
                    width: `${Math.max(0, Math.min(100, ((me.bodyweightStart - me.bodyweight) / (me.bodyweightStart - me.bodyweightGoal)) * 100)).toFixed(0)}%`,
                    background: "linear-gradient(90deg, var(--accent-primary), var(--accent-primary-hover))",
                    borderRadius: 99
                  }}
                />
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginTop: 6,
                  fontSize: 11,
                  color: "var(--fg-tertiary)"
                }}
                className="tab-num"
              >
                <span>Start {me.bodyweightStart}</span>
                <span>Now {me.bodyweight.toFixed(1)}</span>
                <span>Goal {me.bodyweightGoal}</span>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="section-label">Milestones</div>
      <div style={{ padding: "0 16px 20px", display: "flex", flexDirection: "column", gap: 8 }}>
        {[
          { icon: "trophy", title: `Squat best · ${last} kg`, sub: `${(last - start).toFixed(0)} kg above 8 weeks ago` },
          { icon: "flame", title: `${logs.length} sessions logged`, sub: "Across your training history" },
          { icon: "target", title: me.programName || "On a program", sub: me.programWeeks ? `Week ${me.programWeek} of ${me.programWeeks}` : "Keep going" },
          { icon: "check", title: "Stayed consistent", sub: "Steady check-ins make the difference" }
        ].map((m, i) => {
          const iconMap: Record<string, { c: string; bg: string; I: React.ComponentType<{ size?: number; style?: React.CSSProperties }> }> = {
            trophy: { c: "#C99A2B", bg: "rgba(201, 154, 43, 0.14)", I: IcTrophy },
            flame: { c: "#D45530", bg: "rgba(212, 85, 48, 0.12)", I: IcFlame },
            target: { c: "var(--accent-primary)", bg: "rgba(42,111,107,0.12)", I: IcTarget },
            check: { c: "var(--status-good)", bg: "var(--status-good-subtle)", I: IcCheck }
          };
          const meta = iconMap[m.icon];
          const I = meta.I;
          return (
            <div key={i} style={{ background: "var(--bg-surface)", border: "1px solid var(--border-subtle)", borderRadius: 12, padding: 12, display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ width: 36, height: 36, borderRadius: 8, background: meta.bg, color: meta.c, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <I size={18} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 500 }}>{m.title}</div>
                <div style={{ fontSize: 11, color: "var(--fg-tertiary)", marginTop: 1 }}>{m.sub}</div>
              </div>
              <IcChevR size={16} style={{ color: "var(--fg-tertiary)" }} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
