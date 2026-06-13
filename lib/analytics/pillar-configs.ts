// Registry of all 16 unique pillar keys. Each config knows how to derive the
// full drilldown payload from a PillarContext. Pure: no DB calls. Reuses the
// metric primitives in lib/analytics/metrics/*.

import type {
  AssignmentLite,
  ChartAnnotation,
  CheckinLite,
  ClientLite,
  ComparisonStat,
  InsightCopy,
  PillarContext,
  PillarDrilldownPayload,
  SessionRow,
  Tone,
  TrendPoint,
  WorkoutLogLite
} from "./types";
import { sessionLoad, sumLoadWithinDays, acwr } from "./metrics/acwr";
import { bestE1rmByExercise, e1rm } from "./metrics/e1rm";
import { pei } from "./metrics/pei";
import { wellbeing, readinessMean5 } from "./metrics/wellbeing";
import { adherence } from "./metrics/adherence";
import { bodyTrend } from "./metrics/bodycomp";
import { consistency } from "./metrics/consistency";
import { bestVdot, parseRunFromNotes } from "./metrics/vdot";
import { estimateFtp } from "./metrics/ftp";
import { weeklyTss, parsePowerFromNotes, parseDurationMinFromNotes } from "./metrics/tss";
import { insightsFor } from "./insights";

const DAY_MS = 24 * 60 * 60 * 1000;
const WEEK_MS = 7 * DAY_MS;

// ---------- shared helpers ----------

function toIso(d: Date): string {
  return d.toISOString();
}

function weekStart(d: Date): Date {
  const date = new Date(d);
  date.setUTCHours(0, 0, 0, 0);
  const day = date.getUTCDay(); // 0 = Sun
  const diff = (day + 6) % 7; // make Monday=0
  date.setUTCDate(date.getUTCDate() - diff);
  return date;
}

function weekKey(d: Date): string {
  return weekStart(d).toISOString().slice(0, 10);
}

function lastNWeeks(now: Date, n: number): Date[] {
  const out: Date[] = [];
  const start = weekStart(now);
  for (let i = n - 1; i >= 0; i--) {
    out.push(new Date(start.getTime() - i * WEEK_MS));
  }
  return out;
}

function deltaPct(current: number, prior: number): number | null {
  if (!Number.isFinite(prior) || prior === 0) return null;
  return ((current - prior) / Math.abs(prior)) * 100;
}

function sessionTitle(log: WorkoutLogLite): string {
  if (log.notes && log.notes.length > 0 && log.notes.length < 60) return log.notes;
  return `${log.exerciseName} · ${log.sets}×${log.reps}`;
}

function buildSessions(logs: ReadonlyArray<WorkoutLogLite>): SessionRow[] {
  return logs.slice(0, 15).map((l) => ({
    date: toIso(l.completedAt),
    title: sessionTitle(l),
    metric: `${l.sets}×${l.reps} @ ${l.loadKg}kg${l.rpe ? ` · RPE ${l.rpe}` : ""}`
  }));
}

function checkinSessions(checkins: ReadonlyArray<CheckinLite>): SessionRow[] {
  return checkins.slice(0, 15).map((c) => ({
    date: toIso(c.submittedAt),
    title: `Check-in${c.painFlag ? " (pain flag)" : ""}`,
    metric: `Sleep ${c.sleep} · Energy ${c.energy} · Mood ${c.mood} · Stress ${c.stress}`
  }));
}

// Detect PRs: a session is a PR if its e1rm beats every prior session for the
// same exercise.
function prAnnotations(logs: ReadonlyArray<WorkoutLogLite>): ChartAnnotation[] {
  const sorted = [...logs].sort(
    (a, b) => a.completedAt.getTime() - b.completedAt.getTime()
  );
  const best = new Map<string, number>();
  const out: ChartAnnotation[] = [];
  for (const l of sorted) {
    if (l.loadKg <= 0 || l.reps <= 0) continue;
    const key = l.exerciseName.trim().toLowerCase();
    const est = e1rm(l.loadKg, l.reps);
    const prev = best.get(key) ?? 0;
    if (est > prev && est > 0) {
      best.set(key, est);
      if (prev > 0) {
        out.push({
          date: toIso(l.completedAt),
          kind: "pr",
          label: `PR ${l.exerciseName} e1RM ${Math.round(est)}kg`
        });
      }
    }
  }
  return out.slice(-8); // cap to most recent 8
}

function painAnnotations(checkins: ReadonlyArray<CheckinLite>): ChartAnnotation[] {
  return checkins
    .filter((c) => c.painFlag)
    .slice(0, 6)
    .map((c) => ({
      date: toIso(c.submittedAt),
      kind: "flag",
      label: c.painNote ? `Pain: ${c.painNote.slice(0, 40)}` : "Pain flag"
    }));
}

// Deload detection: any week whose total load < 60% of the prior week.
function deloadAnnotations(
  logs: ReadonlyArray<WorkoutLogLite>,
  now: Date
): ChartAnnotation[] {
  const weeks = lastNWeeks(now, 12);
  const totals = weeks.map((w) => {
    const end = w.getTime() + WEEK_MS;
    return logs
      .filter((l) => l.completedAt.getTime() >= w.getTime() && l.completedAt.getTime() < end)
      .reduce((acc, l) => acc + sessionLoad(l), 0);
  });
  const out: ChartAnnotation[] = [];
  for (let i = 1; i < totals.length; i++) {
    if (totals[i - 1] > 0 && totals[i] > 0 && totals[i] < totals[i - 1] * 0.6) {
      out.push({
        date: toIso(weeks[i]),
        kind: "deload",
        label: `Deload week (-${Math.round((1 - totals[i] / totals[i - 1]) * 100)}%)`
      });
    }
  }
  return out;
}

function emptyPayload(
  pillarKey: string,
  pillarLabel: string,
  question: string,
  ctx: PillarContext,
  unit?: string
): PillarDrilldownPayload {
  return {
    pillarKey,
    pillarLabel,
    question,
    headlineValue: "—",
    headlineTone: "muted",
    trendData: [],
    annotations: [],
    unit,
    statTiles: [],
    sessions: [],
    comparison: [],
    insightsCoach: insightsFor(pillarKey, ctx, {}, "coach", "muted"),
    insightsAthlete: insightsFor(pillarKey, ctx, {}, "athlete", "muted")
  };
}

// ---------- per-pillar derivers ----------

function loadTrendWeekly(
  logs: ReadonlyArray<WorkoutLogLite>,
  now: Date,
  weeks = 12
): TrendPoint[] {
  // Weekly ACWR: at each week-end, compute acwr(logs <= that date)
  const out: TrendPoint[] = [];
  const ws = lastNWeeks(now, weeks);
  for (const w of ws) {
    const end = new Date(w.getTime() + WEEK_MS);
    const subset = logs.filter((l) => l.completedAt.getTime() < end.getTime());
    const r = acwr(subset, end);
    out.push({
      date: toIso(w),
      value: r.acwr != null ? Math.round(r.acwr * 100) / 100 : 0,
      context: r.acwr != null ? r.reason : "Not enough data"
    });
  }
  return out;
}

function perfTrendWeekly(
  logs: ReadonlyArray<WorkoutLogLite>,
  now: Date,
  weeks = 12
): TrendPoint[] {
  // Best e1RM by week for the most-frequent lift.
  const counts = new Map<string, number>();
  for (const l of logs) {
    const k = l.exerciseName.trim().toLowerCase();
    counts.set(k, (counts.get(k) ?? 0) + 1);
  }
  let headline: string | null = null;
  let max = 0;
  counts.forEach((v, k) => {
    if (v > max) {
      max = v;
      headline = k;
    }
  });
  const ws = lastNWeeks(now, weeks);
  const out: TrendPoint[] = [];
  if (!headline) {
    for (const w of ws) out.push({ date: toIso(w), value: 0 });
    return out;
  }
  for (const w of ws) {
    const end = w.getTime() + WEEK_MS;
    let best = 0;
    for (const l of logs) {
      if (l.completedAt.getTime() < w.getTime() || l.completedAt.getTime() >= end) continue;
      if (l.exerciseName.trim().toLowerCase() !== headline) continue;
      const est = e1rm(l.loadKg, l.reps);
      if (est > best) best = est;
    }
    out.push({
      date: toIso(w),
      value: Math.round(best * 10) / 10,
      context: best > 0 ? `Best ${headline}` : undefined
    });
  }
  return out;
}

function wellbeingTrendWeekly(
  checkins: ReadonlyArray<CheckinLite>,
  now: Date,
  field: "score" | "sleep" | "mood" | "energy" | "stress" = "score",
  weeks = 12
): TrendPoint[] {
  const ws = lastNWeeks(now, weeks);
  return ws.map((w) => {
    const end = w.getTime() + WEEK_MS;
    const inWeek = checkins.filter(
      (c) => c.submittedAt.getTime() >= w.getTime() && c.submittedAt.getTime() < end
    );
    if (inWeek.length === 0) return { date: toIso(w), value: 0 };
    let v: number;
    if (field === "score") {
      // Same 4-item readiness mean as wellbeing() — soreness excluded.
      v = inWeek.reduce((a, c) => a + readinessMean5(c), 0) / inWeek.length;
    } else {
      v = inWeek.reduce((a, c) => a + c[field], 0) / inWeek.length;
    }
    return { date: toIso(w), value: Math.round(v * 10) / 10 };
  });
}

function adherenceTrendWeekly(
  logs: ReadonlyArray<WorkoutLogLite>,
  assignment: AssignmentLite | null,
  now: Date,
  weeks = 12
): TrendPoint[] {
  const perWeek = assignment?.plannedSessionsPerWeek ?? 3;
  const ws = lastNWeeks(now, weeks);
  return ws.map((w) => {
    const end = w.getTime() + WEEK_MS;
    const days = new Set<string>();
    for (const l of logs) {
      if (l.completedAt.getTime() < w.getTime() || l.completedAt.getTime() >= end) continue;
      const d = l.completedAt;
      days.add(`${d.getUTCFullYear()}-${d.getUTCMonth()}-${d.getUTCDate()}`);
    }
    const pct = perWeek > 0 ? Math.min(150, Math.round((days.size / perWeek) * 100)) : 0;
    return { date: toIso(w), value: pct };
  });
}

function bodyTrendWeekly(client: ClientLite, now: Date, weeks = 12): TrendPoint[] {
  const series = (client.bodyweightSeriesCsv || "")
    .split(",")
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isFinite(n) && n > 0);
  const ws = lastNWeeks(now, weeks);
  // We don't have timestamps per CSV entry — assume weekly samples ending at now.
  const out: TrendPoint[] = [];
  for (let i = 0; i < ws.length; i++) {
    const idxFromEnd = ws.length - 1 - i;
    const v = series[series.length - 1 - idxFromEnd];
    out.push({
      date: toIso(ws[i]),
      value: typeof v === "number" ? Math.round(v * 10) / 10 : 0
    });
  }
  return out;
}

function paceTrendWeekly(
  logs: ReadonlyArray<WorkoutLogLite>,
  now: Date,
  weeks = 12
): TrendPoint[] {
  // Weekly avg pace (sec/km) across runs parsed from notes.
  const ws = lastNWeeks(now, weeks);
  return ws.map((w) => {
    const end = w.getTime() + WEEK_MS;
    let totalSec = 0;
    let totalKm = 0;
    for (const l of logs) {
      if (l.completedAt.getTime() < w.getTime() || l.completedAt.getTime() >= end) continue;
      const r = parseRunFromNotes(l.notes);
      if (!r) continue;
      totalSec += r.timeSec;
      totalKm += r.distanceKm;
    }
    const pace = totalKm > 0 ? totalSec / totalKm : 0;
    return { date: toIso(w), value: Math.round(pace) };
  });
}

function ftpTrendWeekly(
  logs: ReadonlyArray<WorkoutLogLite>,
  now: Date,
  weeks = 12
): TrendPoint[] {
  // Weekly best 20-min power-derived FTP estimate.
  const ws = lastNWeeks(now, weeks);
  return ws.map((w) => {
    const end = w.getTime() + WEEK_MS;
    let best = 0;
    for (const l of logs) {
      if (l.completedAt.getTime() < w.getTime() || l.completedAt.getTime() >= end) continue;
      const wat = parsePowerFromNotes(l.notes);
      const min = parseDurationMinFromNotes(l.notes);
      if (wat && min && min >= 15 && min <= 30 && wat > best) best = wat;
    }
    return { date: toIso(w), value: best > 0 ? Math.round(best * 0.95) : 0 };
  });
}

function consistencyTrendWeekly(
  logs: ReadonlyArray<WorkoutLogLite>,
  now: Date,
  weeks = 12
): TrendPoint[] {
  const ws = lastNWeeks(now, weeks);
  return ws.map((w) => {
    const end = w.getTime() + WEEK_MS;
    const days = new Set<string>();
    for (const l of logs) {
      if (l.completedAt.getTime() < w.getTime() || l.completedAt.getTime() >= end) continue;
      const d = l.completedAt;
      days.add(`${d.getUTCFullYear()}-${d.getUTCMonth()}-${d.getUTCDate()}`);
    }
    return { date: toIso(w), value: days.size };
  });
}

// Compute a "prior period" version of a stat by shifting the window backward.
function priorVsCurrent<T>(
  current: T,
  prior: T,
  fmt: (v: T) => string,
  toNum: (v: T) => number,
  label: string,
  toneOnImprovement: Tone = "good"
): ComparisonStat {
  return {
    label,
    current: fmt(current),
    prior: fmt(prior),
    deltaPct: deltaPct(toNum(current), toNum(prior)),
    toneOnImprovement
  };
}

// ---------- derivers per pillar key ----------

function deriveLoad(ctx: PillarContext): PillarDrilldownPayload {
  const a = acwr(ctx.workoutLogs, ctx.now);
  if (!a.enoughData || a.acwr == null)
    return emptyPayload("load", "Load (ACWR)", "Is volume safe to ramp?", ctx);
  const acwrValue = a.acwr; // narrowed to number
  const trend = loadTrendWeekly(ctx.workoutLogs, ctx.now);
  const annotations = [
    ...deloadAnnotations(ctx.workoutLogs, ctx.now),
    ...painAnnotations(ctx.checkins)
  ];
  // Stats
  const acute = a.acute7d;
  const acutePrior = sumLoadWithinDays(
    ctx.workoutLogs.filter(
      (l) => l.completedAt.getTime() < ctx.now.getTime() - 7 * DAY_MS
    ),
    new Date(ctx.now.getTime() - 7 * DAY_MS),
    7
  );
  const weekStartTs = ctx.now.getTime() - 7 * DAY_MS;
  const weekLogs = ctx.workoutLogs.filter((l) => l.completedAt.getTime() >= weekStartTs);
  const weeklySets = weekLogs.reduce((acc, l) => acc + l.sets, 0);
  const sessions = new Set(
    weekLogs.map((l) => {
      const d = l.completedAt;
      return `${d.getUTCFullYear()}-${d.getUTCMonth()}-${d.getUTCDate()}`;
    })
  ).size;
  // Peak day load
  const dayTotals = new Map<string, number>();
  for (const l of weekLogs) {
    const d = l.completedAt;
    const k = `${d.getUTCFullYear()}-${d.getUTCMonth()}-${d.getUTCDate()}`;
    dayTotals.set(k, (dayTotals.get(k) ?? 0) + sessionLoad(l));
  }
  let peakDay = 0;
  dayTotals.forEach((v) => {
    if (v > peakDay) peakDay = v;
  });
  const tone = a.tone;
  const metrics = { acwr: acwrValue, weeklySets, acute, wellbeing: wellbeing(ctx.checkins, ctx.now).score };
  return {
    pillarKey: "load",
    pillarLabel: "Load (ACWR)",
    question: "Is volume safe to ramp?",
    headlineValue: acwrValue.toFixed(2),
    headlineTone: tone,
    unit: "ACWR",
    trendData: trend,
    bands: [
      { lo: 0.8, hi: 1.3, tone: "good", label: "Typical band" },
      { lo: 1.3, hi: 1.5, tone: "warn", label: "Caution" },
      { lo: 1.5, hi: 3, tone: "risk", label: "Risk" }
    ],
    annotations,
    statTiles: [
      { label: "Sets this week", value: `${weeklySets}`, sub: "Working sets logged", tone: "info" },
      {
        label: "Total tonnage",
        value: `${Math.round(acute).toLocaleString()} kg`,
        sub: "Last 7 days",
        tone: "info"
      },
      { label: "Sessions", value: `${sessions}`, sub: "Last 7 days", tone: "info" },
      {
        label: "Peak day load",
        value: `${Math.round(peakDay).toLocaleString()} kg`,
        sub: "Heaviest day this week",
        tone: "info"
      }
    ],
    sessions: buildSessions(weekLogs.length > 0 ? weekLogs : ctx.workoutLogs),
    comparison: [
      priorVsCurrent(
        acute,
        acutePrior,
        (v) => `${Math.round(v).toLocaleString()} kg`,
        (v) => v,
        "Acute load (7d)",
        "warn"
      ),
      priorVsCurrent(weeklySets, 0, (v) => `${v}`, (v) => v, "Sets this week", "good")
    ],
    insightsCoach: insightsFor("load", ctx, metrics, "coach", tone),
    insightsAthlete: insightsFor("load", ctx, metrics, "athlete", tone)
  };
}

function derivePerf(ctx: PillarContext): PillarDrilldownPayload {
  const p = pei(ctx.workoutLogs, ctx.now);
  if (!p.enoughData) return emptyPayload("perf", "Performance", "Are we getting stronger?", ctx);
  const trend = perfTrendWeekly(ctx.workoutLogs, ctx.now);
  const annotations = prAnnotations(ctx.workoutLogs);
  const e1rms = bestE1rmByExercise(ctx.workoutLogs);
  const squat = e1rms.get("squat") ?? e1rms.get("back squat");
  const bench = e1rms.get("bench") ?? e1rms.get("bench press");
  const deadlift = e1rms.get("deadlift");
  const tone = p.tone;
  const metrics = { trendPctPerWeek: p.trendPctPerWeek, avgWeeklyLoad: p.avgWeeklyLoad };
  // Prior 8w delta — compare best e1RM in last 4w vs prior 4w for headline lift.
  const headlineName = (() => {
    const counts = new Map<string, number>();
    for (const l of ctx.workoutLogs) {
      const k = l.exerciseName.trim().toLowerCase();
      counts.set(k, (counts.get(k) ?? 0) + 1);
    }
    let h: string | null = null;
    let max = 0;
    counts.forEach((v, k) => {
      if (v > max) {
        max = v;
        h = k;
      }
    });
    return h;
  })();
  let bestCurrent = 0;
  let bestPrior = 0;
  if (headlineName) {
    const cut1 = ctx.now.getTime() - 28 * DAY_MS;
    const cut2 = ctx.now.getTime() - 56 * DAY_MS;
    for (const l of ctx.workoutLogs) {
      if (l.exerciseName.trim().toLowerCase() !== headlineName) continue;
      const est = e1rm(l.loadKg, l.reps);
      const t = l.completedAt.getTime();
      if (t >= cut1) bestCurrent = Math.max(bestCurrent, est);
      else if (t >= cut2) bestPrior = Math.max(bestPrior, est);
    }
  }
  return {
    pillarKey: "perf",
    pillarLabel: "Performance",
    question: "Are we getting stronger?",
    headlineValue: `${p.trendPctPerWeek >= 0 ? "+" : ""}${p.trendPctPerWeek.toFixed(1)}%/wk`,
    headlineTone: tone,
    unit: "kg e1RM",
    trendData: trend,
    annotations,
    statTiles: [
      {
        label: "Squat e1RM",
        value: squat ? `${Math.round(squat.e1rm)} kg` : "—",
        sub: squat ? `${squat.loadKg}×${squat.reps}` : "Not logged",
        tone: squat ? "info" : "muted"
      },
      {
        label: "Bench e1RM",
        value: bench ? `${Math.round(bench.e1rm)} kg` : "—",
        sub: bench ? `${bench.loadKg}×${bench.reps}` : "Not logged",
        tone: bench ? "info" : "muted"
      },
      {
        label: "Deadlift e1RM",
        value: deadlift ? `${Math.round(deadlift.e1rm)} kg` : "—",
        sub: deadlift ? `${deadlift.loadKg}×${deadlift.reps}` : "Not logged",
        tone: deadlift ? "info" : "muted"
      },
      {
        label: "8w delta",
        value: `${bestCurrent && bestPrior ? Math.round(bestCurrent - bestPrior) : 0} kg`,
        sub: "Headline lift change",
        tone: bestCurrent >= bestPrior ? "good" : "warn"
      }
    ],
    sessions: buildSessions(ctx.workoutLogs),
    comparison: [
      priorVsCurrent(bestCurrent, bestPrior, (v) => `${Math.round(v)} kg`, (v) => v, "Headline e1RM"),
      priorVsCurrent(
        p.avgWeeklyLoad,
        0,
        (v) => `${Math.round(v).toLocaleString()} kg`,
        (v) => v,
        "Avg weekly load"
      )
    ],
    insightsCoach: insightsFor("perf", ctx, metrics, "coach", tone),
    insightsAthlete: insightsFor("perf", ctx, metrics, "athlete", tone)
  };
}

function deriveOnerm(ctx: PillarContext): PillarDrilldownPayload {
  const e1rms = bestE1rmByExercise(ctx.workoutLogs);
  if (e1rms.size === 0) return emptyPayload("onerm", "1RMs", "What are the headline lifts?", ctx);
  const sorted = Array.from(e1rms.entries()).sort((a, b) => b[1].e1rm - a[1].e1rm);
  const headline = sorted[0];
  const tone: Tone = "info";
  const trend = perfTrendWeekly(ctx.workoutLogs, ctx.now);
  return {
    pillarKey: "onerm",
    pillarLabel: "1RMs",
    question: "What are the headline lifts?",
    headlineValue: `${Math.round(headline[1].e1rm)} kg`,
    headlineTone: tone,
    unit: "kg",
    trendData: trend,
    annotations: prAnnotations(ctx.workoutLogs),
    statTiles: sorted.slice(0, 4).map(([name, v]) => ({
      label: name,
      value: `${Math.round(v.e1rm)} kg`,
      sub: `${v.loadKg}×${v.reps} on ${v.at.toLocaleDateString()}`,
      tone: "info" as Tone
    })),
    sessions: buildSessions(ctx.workoutLogs),
    comparison: [],
    insightsCoach: insightsFor("onerm", ctx, {}, "coach", "good"),
    insightsAthlete: insightsFor("onerm", ctx, {}, "athlete", "good")
  };
}

function deriveAdapt(ctx: PillarContext): PillarDrilldownPayload {
  const w = wellbeing(ctx.checkins, ctx.now);
  if (!w.enoughData) return emptyPayload("adapt", "Adaptation", "Is the body absorbing the work?", ctx);
  const trend = wellbeingTrendWeekly(ctx.checkins, ctx.now, "score");
  const recent = ctx.checkins.filter(
    (c) => c.submittedAt.getTime() >= ctx.now.getTime() - 28 * DAY_MS
  );
  const sleep = recent.length ? recent.reduce((a, c) => a + c.sleep, 0) / recent.length : 0;
  const energy = recent.length ? recent.reduce((a, c) => a + c.energy, 0) / recent.length : 0;
  const stress = recent.length ? recent.reduce((a, c) => a + c.stress, 0) / recent.length : 0;
  const tone = w.tone;
  return {
    pillarKey: "adapt",
    pillarLabel: "Adaptation",
    question: "Is the body absorbing the work?",
    headlineValue: `${w.score.toFixed(1)}/5`,
    headlineTone: tone,
    unit: "/5",
    trendData: trend,
    bands: [
      { lo: 4, hi: 5, tone: "good", label: "Strong" },
      { lo: 3, hi: 4, tone: "warn", label: "Mid" },
      { lo: 0, hi: 3, tone: "risk", label: "Low" }
    ],
    annotations: painAnnotations(ctx.checkins),
    statTiles: [
      { label: "Wellbeing", value: `${w.score.toFixed(1)}/5`, sub: `${w.samples} check-ins`, tone },
      { label: "Sleep", value: `${sleep.toFixed(1)}/5`, sub: "28d avg", tone: "info" },
      { label: "Energy", value: `${energy.toFixed(1)}/5`, sub: "28d avg", tone: "info" },
      { label: "Stress", value: `${stress.toFixed(1)}/5`, sub: "28d avg", tone: "info" }
    ],
    sessions: checkinSessions(ctx.checkins),
    comparison: [
      priorVsCurrent(w.score, 0, (v) => `${v.toFixed(1)}`, (v) => v, "Wellbeing score")
    ],
    insightsCoach: insightsFor("adapt", ctx, { wellbeing: w.score }, "coach", tone),
    insightsAthlete: insightsFor("adapt", ctx, { wellbeing: w.score }, "athlete", tone)
  };
}

function derivePrecision(ctx: PillarContext): PillarDrilldownPayload {
  const ad = adherence(ctx.workoutLogs, ctx.assignment, ctx.now);
  if (!ad.enoughData)
    return emptyPayload("precision", "Precision", "How closely is the plan being executed?", ctx);
  const trend = adherenceTrendWeekly(ctx.workoutLogs, ctx.assignment, ctx.now);
  const tone = ad.tone;
  return {
    pillarKey: "precision",
    pillarLabel: "Precision",
    question: "How closely is the plan being executed?",
    headlineValue: `${Math.round(ad.pct * 100)}%`,
    headlineTone: tone,
    unit: "%",
    trendData: trend,
    bands: [
      { lo: 80, hi: 150, tone: "good", label: "On plan" },
      { lo: 50, hi: 80, tone: "warn", label: "Slipping" },
      { lo: 0, hi: 50, tone: "risk", label: "Off plan" }
    ],
    annotations: [],
    statTiles: [
      { label: "Completed", value: `${ad.completed}`, sub: "Last 28 days", tone: "info" },
      { label: "Planned", value: `${ad.planned}`, sub: "Last 28 days", tone: "info" },
      { label: "Adherence", value: `${Math.round(ad.pct * 100)}%`, sub: ad.reason, tone },
      {
        label: "Sessions / wk",
        value: `${(ad.completed / 4).toFixed(1)}`,
        sub: "Avg over 4 weeks",
        tone: "info"
      }
    ],
    sessions: buildSessions(ctx.workoutLogs),
    comparison: [
      priorVsCurrent(ad.completed, 0, (v) => `${v}`, (v) => v, "Sessions completed")
    ],
    insightsCoach: insightsFor("precision", ctx, {}, "coach", tone),
    insightsAthlete: insightsFor("precision", ctx, {}, "athlete", tone)
  };
}

function deriveBody(ctx: PillarContext): PillarDrilldownPayload {
  const bt = bodyTrend(ctx.client);
  if (!bt.enoughData) return emptyPayload("body", "Body", "Is bodyweight tracking with the goal?", ctx);
  const trend = bodyTrendWeekly(ctx.client, ctx.now);
  // House rule: no derived number without a logged measurement in its lineage.
  // We have no measured body-fat %, so body-composition tiles render "—" rather
  // than fabricating an estimate from an assumed 18% (see docs/v1/08).
  let tone: Tone = bt.tone;
  return {
    pillarKey: "body",
    pillarLabel: "Body",
    question: "Is bodyweight tracking with the goal?",
    headlineValue: `${bt.current.toFixed(1)} kg`,
    headlineTone: tone,
    unit: "kg",
    trendData: trend,
    annotations: [],
    statTiles: [
      { label: "Bodyweight", value: `${bt.current.toFixed(1)} kg`, sub: bt.reason, tone },
      {
        label: "Goal",
        value: bt.goal > 0 ? `${bt.goal.toFixed(1)} kg` : "—",
        sub:
          bt.goalDirection === "lose"
            ? "Lose"
            : bt.goalDirection === "gain"
              ? "Gain"
              : bt.goalDirection === "hold"
                ? "Hold"
                : "Not set",
        tone: "info"
      },
      {
        label: "Body fat",
        value: "—",
        sub: "Add a measurement to unlock",
        tone: "muted"
      },
      { label: "Lean mass", value: "—", sub: "Needs a body-fat measurement", tone: "muted" }
    ],
    sessions: [],
    comparison: [
      priorVsCurrent(
        bt.current,
        bt.current - bt.slopeKgPerWeek * 4,
        (v) => `${v.toFixed(1)} kg`,
        (v) => v,
        "Bodyweight"
      )
    ],
    insightsCoach: insightsFor("body", ctx, {}, "coach", tone),
    insightsAthlete: insightsFor("body", ctx, {}, "athlete", tone)
  };
}

function derivePace(ctx: PillarContext): PillarDrilldownPayload {
  const cutoff = ctx.now.getTime() - 28 * DAY_MS;
  let easy = 0;
  let hard = 0;
  let totalSec = 0;
  let totalKm = 0;
  for (const l of ctx.workoutLogs) {
    if (l.completedAt.getTime() < cutoff) continue;
    const r = parseRunFromNotes(l.notes);
    if (!r) continue;
    totalSec += r.timeSec;
    totalKm += r.distanceKm;
    // Easy/hard split by logged RPE (Bet 5: until VDOT exists, RPE beats an
    // absolute pace cutoff that mislabels fast or recreational runners). Easy
    // = conversational effort (RPE ≤ 4); anything harder counts against the
    // easy share. Runs without a logged RPE can't be classified, so skip them.
    if (l.rpe != null) {
      if (l.rpe <= 4) easy += 1;
      else hard += 1;
    }
  }
  if (easy + hard === 0) return emptyPayload("pace", "Pace", "Is the easy/hard mix right?", ctx);
  const avgPace = totalKm > 0 ? totalSec / totalKm : 0;
  const easyPct = (easy / (easy + hard)) * 100;
  let tone: Tone = "good";
  if (easyPct < 60) tone = "warn";
  if (easyPct < 40) tone = "risk";
  const trend = paceTrendWeekly(ctx.workoutLogs, ctx.now);
  const fmtPace = (sec: number) => {
    if (!sec || sec <= 0) return "—";
    const m = Math.floor(sec / 60);
    const s = Math.round(sec % 60);
    return `${m}:${s.toString().padStart(2, "0")}/km`;
  };
  return {
    pillarKey: "pace",
    pillarLabel: "Pace",
    question: "Is the easy/hard mix right?",
    headlineValue: `${Math.round(easyPct)}% easy`,
    headlineTone: tone,
    unit: "sec/km",
    trendData: trend,
    bands: [],
    annotations: painAnnotations(ctx.checkins),
    statTiles: [
      { label: "Easy runs", value: `${easy}`, sub: "Last 28 days", tone: "info" },
      { label: "Hard runs", value: `${hard}`, sub: "Last 28 days", tone: "info" },
      { label: "Avg pace", value: fmtPace(avgPace), sub: "Weighted by distance", tone: "info" },
      { label: "Total km", value: `${Math.round(totalKm)} km`, sub: "Last 28 days", tone: "info" }
    ],
    sessions: buildSessions(ctx.workoutLogs.filter((l) => parseRunFromNotes(l.notes))),
    comparison: [priorVsCurrent(easyPct, 80, (v) => `${Math.round(v)}%`, (v) => v, "% easy")],
    insightsCoach: insightsFor("pace", ctx, {}, "coach", tone),
    insightsAthlete: insightsFor("pace", ctx, {}, "athlete", tone)
  };
}

function deriveRecovery(ctx: PillarContext): PillarDrilldownPayload {
  const w = wellbeing(ctx.checkins, ctx.now);
  if (!w.enoughData) return emptyPayload("recovery", "Recovery", "Is the athlete bouncing back?", ctx);
  const tone = w.tone;
  const trend = wellbeingTrendWeekly(ctx.checkins, ctx.now, "score");
  const recent = ctx.checkins.filter(
    (c) => c.submittedAt.getTime() >= ctx.now.getTime() - 28 * DAY_MS
  );
  const sleep = recent.length ? recent.reduce((a, c) => a + c.sleep, 0) / recent.length : 0;
  const sore = recent.length ? recent.reduce((a, c) => a + c.soreness, 0) / recent.length : 0;
  const flags = recent.filter((c) => c.painFlag).length;
  return {
    pillarKey: "recovery",
    pillarLabel: "Recovery",
    question: "Is the athlete bouncing back?",
    headlineValue: `${w.score.toFixed(1)}/5`,
    headlineTone: tone,
    unit: "/5",
    trendData: trend,
    bands: [
      { lo: 4, hi: 5, tone: "good", label: "Strong" },
      { lo: 3, hi: 4, tone: "warn", label: "Mid" },
      { lo: 0, hi: 3, tone: "risk", label: "Low" }
    ],
    annotations: painAnnotations(ctx.checkins),
    statTiles: [
      { label: "Wellbeing", value: `${w.score.toFixed(1)}/5`, sub: `${w.samples} check-ins`, tone },
      { label: "Sleep", value: `${sleep.toFixed(1)}/5`, sub: "28d avg", tone: "info" },
      { label: "Soreness", value: `${sore.toFixed(1)}/5`, sub: "28d avg", tone: "info" },
      { label: "Pain flags", value: `${flags}`, sub: "Last 28 days", tone: flags > 0 ? "warn" : "good" }
    ],
    sessions: checkinSessions(ctx.checkins),
    comparison: [
      priorVsCurrent(w.score, 0, (v) => `${v.toFixed(1)}`, (v) => v, "Wellbeing score")
    ],
    insightsCoach: insightsFor("recovery", ctx, { wellbeing: w.score }, "coach", tone),
    insightsAthlete: insightsFor("recovery", ctx, { wellbeing: w.score }, "athlete", tone)
  };
}

function deriveAdherence(ctx: PillarContext): PillarDrilldownPayload {
  // Same shape as precision but with running-specific naming.
  const d = derivePrecision(ctx);
  return { ...d, pillarKey: "adherence", pillarLabel: "Adherence", question: "Is the plan being executed?" };
}

function deriveFtp(ctx: PillarContext): PillarDrilldownPayload {
  const ftp = estimateFtp(ctx.workoutLogs);
  if (!ftp.enoughData) return emptyPayload("ftp", "FTP", "How strong is the engine?", ctx);
  const trend = ftpTrendWeekly(ctx.workoutLogs, ctx.now);
  const bt = bodyTrend(ctx.client);
  const wkg = bt.enoughData && bt.current > 0 ? ftp.ftp / bt.current : 0;
  return {
    pillarKey: "ftp",
    pillarLabel: "FTP",
    question: "How strong is the engine?",
    headlineValue: `${ftp.ftp} W`,
    headlineTone: ftp.tone,
    unit: "W",
    trendData: trend,
    annotations: [],
    statTiles: [
      { label: "FTP", value: `${ftp.ftp} W`, sub: ftp.reason, tone: ftp.tone },
      {
        label: "W/kg",
        value: wkg > 0 ? wkg.toFixed(2) : "—",
        sub: bt.enoughData ? `${bt.current.toFixed(1)} kg` : "Bodyweight unknown",
        tone: "info"
      },
      { label: "Bodyweight", value: bt.enoughData ? `${bt.current.toFixed(1)} kg` : "—", sub: bt.reason, tone: "info" },
      { label: "Test span", value: "20 min", sub: "FTP ≈ 95% of 20-min best", tone: "muted" }
    ],
    sessions: buildSessions(ctx.workoutLogs.filter((l) => parsePowerFromNotes(l.notes))),
    comparison: [priorVsCurrent(ftp.ftp, 0, (v) => `${v} W`, (v) => v, "FTP")],
    insightsCoach: insightsFor("ftp", ctx, {}, "coach", ftp.tone),
    insightsAthlete: insightsFor("ftp", ctx, {}, "athlete", ftp.tone)
  };
}

function deriveSplits(ctx: PillarContext): PillarDrilldownPayload {
  const cutoff = ctx.now.getTime() - 28 * DAY_MS;
  let runs = 0;
  let stations = 0;
  for (const l of ctx.workoutLogs) {
    if (l.completedAt.getTime() < cutoff) continue;
    if (parseRunFromNotes(l.notes)) runs += 1;
    else stations += 1;
  }
  const total = runs + stations;
  if (total === 0) return emptyPayload("splits", "Splits", "Is the run/station mix balanced?", ctx);
  const runPct = (runs / total) * 100;
  let tone: Tone = "good";
  if (runPct < 30 || runPct > 70) tone = "warn";
  return {
    pillarKey: "splits",
    pillarLabel: "Splits",
    question: "Is the run/station mix balanced?",
    headlineValue: `${Math.round(runPct)}% run`,
    headlineTone: tone,
    unit: "%",
    trendData: consistencyTrendWeekly(ctx.workoutLogs, ctx.now),
    annotations: [],
    statTiles: [
      { label: "Runs", value: `${runs}`, sub: "Last 28 days", tone: "info" },
      { label: "Stations", value: `${stations}`, sub: "Last 28 days", tone: "info" },
      { label: "Total", value: `${total}`, sub: "Sessions", tone: "info" },
      { label: "Run share", value: `${Math.round(runPct)}%`, sub: "Of total work", tone }
    ],
    sessions: buildSessions(ctx.workoutLogs),
    comparison: [priorVsCurrent(runPct, 50, (v) => `${Math.round(v)}%`, (v) => v, "% run")],
    insightsCoach: insightsFor("splits", ctx, {}, "coach", tone),
    insightsAthlete: insightsFor("splits", ctx, {}, "athlete", tone)
  };
}

const BENCHMARK_NAMES = [
  "fran",
  "grace",
  "helen",
  "cindy",
  "annie",
  "murph",
  "diane",
  "amanda",
  "isabel"
];

function deriveWods(ctx: PillarContext): PillarDrilldownPayload {
  const cutoff = ctx.now.getTime() - 56 * DAY_MS;
  const benches = ctx.workoutLogs.filter((l) => {
    if (l.completedAt.getTime() < cutoff) return false;
    const n = l.exerciseName.trim().toLowerCase();
    return BENCHMARK_NAMES.some((b) => n.includes(b));
  });
  if (benches.length === 0)
    return emptyPayload("wods", "WODs", "Are benchmarks moving?", ctx);
  const trend = consistencyTrendWeekly(ctx.workoutLogs, ctx.now);
  return {
    pillarKey: "wods",
    pillarLabel: "WODs",
    question: "Are benchmarks moving?",
    headlineValue: `${benches.length} logged`,
    headlineTone: "info",
    unit: "sessions/wk",
    trendData: trend,
    annotations: [],
    statTiles: [
      { label: "Benchmarks", value: `${benches.length}`, sub: "Last 8 weeks", tone: "info" },
      { label: "Latest", value: benches[0].exerciseName, sub: benches[0].completedAt.toLocaleDateString(), tone: "info" },
      { label: "Unique", value: `${new Set(benches.map((b) => b.exerciseName.toLowerCase())).size}`, sub: "Distinct WODs", tone: "info" },
      { label: "Avg sets", value: `${(benches.reduce((a, b) => a + b.sets, 0) / benches.length).toFixed(1)}`, sub: "Per benchmark", tone: "info" }
    ],
    sessions: buildSessions(benches),
    comparison: [],
    insightsCoach: insightsFor("wods", ctx, {}, "coach", "good"),
    insightsAthlete: insightsFor("wods", ctx, {}, "athlete", "good")
  };
}

function deriveAvailability(ctx: PillarContext): PillarDrilldownPayload {
  const cutoff = ctx.now.getTime() - 28 * DAY_MS;
  const recent = ctx.checkins.filter((c) => c.submittedAt.getTime() >= cutoff);
  if (recent.length === 0)
    return emptyPayload("availability", "Availability", "Is the athlete ready to play?", ctx);
  const flagged = recent.filter((c) => c.painFlag).length;
  const pct = ((recent.length - flagged) / recent.length) * 100;
  let tone: Tone = "good";
  if (pct < 80) tone = "warn";
  if (pct < 60) tone = "risk";
  return {
    pillarKey: "availability",
    pillarLabel: "Availability",
    question: "Is the athlete ready to play?",
    headlineValue: `${Math.round(pct)}%`,
    headlineTone: tone,
    unit: "%",
    trendData: wellbeingTrendWeekly(ctx.checkins, ctx.now, "score"),
    bands: [
      { lo: 80, hi: 100, tone: "good", label: "Available" },
      { lo: 60, hi: 80, tone: "warn", label: "Limited" },
      { lo: 0, hi: 60, tone: "risk", label: "At risk" }
    ],
    annotations: painAnnotations(ctx.checkins),
    statTiles: [
      { label: "Available", value: `${Math.round(pct)}%`, sub: "Last 28 days", tone },
      { label: "Pain flags", value: `${flagged}`, sub: "Last 28 days", tone: flagged > 0 ? "warn" : "good" },
      { label: "Check-ins", value: `${recent.length}`, sub: "Last 28 days", tone: "info" },
      {
        label: "Last flag",
        value: recent.find((c) => c.painFlag)?.submittedAt.toLocaleDateString() ?? "—",
        sub: "Most recent pain note",
        tone: "info"
      }
    ],
    sessions: checkinSessions(ctx.checkins),
    comparison: [priorVsCurrent(pct, 100, (v) => `${Math.round(v)}%`, (v) => v, "Availability", "good")],
    insightsCoach: insightsFor("availability", ctx, {}, "coach", tone),
    insightsAthlete: insightsFor("availability", ctx, {}, "athlete", tone)
  };
}

function deriveConsistency(ctx: PillarContext): PillarDrilldownPayload {
  const cons = consistency(ctx.workoutLogs, ctx.now);
  if (!cons.enoughData)
    return emptyPayload("consistency", "Consistency", "Are sessions happening?", ctx);
  const trend = consistencyTrendWeekly(ctx.workoutLogs, ctx.now);
  const tone = cons.tone;
  return {
    pillarKey: "consistency",
    pillarLabel: "Consistency",
    question: "Are sessions happening?",
    headlineValue: `${cons.sessionsPerWeek}/wk`,
    headlineTone: tone,
    unit: "sessions/wk",
    trendData: trend,
    bands: [
      { lo: 2.5, hi: 7, tone: "good", label: "On track" },
      { lo: 1.5, hi: 2.5, tone: "warn", label: "Below target" },
      { lo: 0, hi: 1.5, tone: "risk", label: "Off track" }
    ],
    annotations: [],
    statTiles: [
      { label: "Sessions / wk", value: `${cons.sessionsPerWeek}`, sub: `${cons.weeksCounted}w window`, tone },
      {
        label: "Last 28d sessions",
        value: `${trend.slice(-4).reduce((a, b) => a + b.value, 0)}`,
        sub: "Total",
        tone: "info"
      },
      {
        label: "Best week",
        value: `${Math.max(0, ...trend.map((t) => t.value))}`,
        sub: "In last 12 weeks",
        tone: "info"
      },
      {
        label: "Streak",
        value: `${(() => {
          let s = 0;
          for (let i = trend.length - 1; i >= 0; i--) {
            if (trend[i].value > 0) s++;
            else break;
          }
          return s;
        })()}w`,
        sub: "Weeks in a row",
        tone: "info"
      }
    ],
    sessions: buildSessions(ctx.workoutLogs),
    comparison: [priorVsCurrent(cons.sessionsPerWeek, 0, (v) => `${v}`, (v) => v, "Sessions / wk")],
    insightsCoach: insightsFor("consistency", ctx, {}, "coach", tone),
    insightsAthlete: insightsFor("consistency", ctx, {}, "athlete", tone)
  };
}

function deriveStrength(ctx: PillarContext): PillarDrilldownPayload {
  // "strength" pillar key in General discipline — surface best lift e1RM trend.
  const e1rms = bestE1rmByExercise(ctx.workoutLogs);
  if (e1rms.size === 0)
    return emptyPayload("strength", "Strength", "How heavy can you go?", ctx);
  const sorted = Array.from(e1rms.entries()).sort((a, b) => b[1].e1rm - a[1].e1rm);
  const headline = sorted[0];
  const trend = perfTrendWeekly(ctx.workoutLogs, ctx.now);
  return {
    pillarKey: "strength",
    pillarLabel: "Strength",
    question: "How heavy can you go?",
    headlineValue: `${Math.round(headline[1].e1rm)} kg`,
    headlineTone: "info",
    unit: "kg",
    trendData: trend,
    annotations: prAnnotations(ctx.workoutLogs),
    statTiles: sorted.slice(0, 4).map(([name, v]) => ({
      label: name,
      value: `${Math.round(v.e1rm)} kg`,
      sub: `${v.loadKg}×${v.reps}`,
      tone: "info" as Tone
    })),
    sessions: buildSessions(ctx.workoutLogs),
    comparison: [],
    insightsCoach: insightsFor("strength", ctx, {}, "coach", "good"),
    insightsAthlete: insightsFor("strength", ctx, {}, "athlete", "good")
  };
}

function deriveCardio(ctx: PillarContext): PillarDrilldownPayload {
  const v = bestVdot(ctx.workoutLogs);
  if (!v.enoughData) return emptyPayload("cardio", "Cardio", "How good is the engine?", ctx);
  return {
    pillarKey: "cardio",
    pillarLabel: "Cardio",
    question: "How good is the engine?",
    headlineValue: `VDOT ${v.vdot}`,
    headlineTone: v.tone,
    unit: "sec/km",
    trendData: paceTrendWeekly(ctx.workoutLogs, ctx.now),
    annotations: [],
    statTiles: [
      { label: "VDOT", value: `${v.vdot}`, sub: v.reason, tone: v.tone },
      {
        label: "Runs",
        value: `${ctx.workoutLogs.filter((l) => parseRunFromNotes(l.notes)).length}`,
        sub: "Last 90 days",
        tone: "info"
      },
      { label: "Quality runs", value: "—", sub: "Tempo + intervals", tone: "muted" },
      { label: "Long runs", value: "—", sub: "60+ min", tone: "muted" }
    ],
    sessions: buildSessions(ctx.workoutLogs.filter((l) => parseRunFromNotes(l.notes))),
    comparison: [],
    insightsCoach: insightsFor("cardio", ctx, {}, "coach", v.tone),
    insightsAthlete: insightsFor("cardio", ctx, {}, "athlete", v.tone)
  };
}

function deriveSleep(ctx: PillarContext): PillarDrilldownPayload {
  const cutoff = ctx.now.getTime() - 28 * DAY_MS;
  const recent = ctx.checkins.filter((c) => c.submittedAt.getTime() >= cutoff);
  if (recent.length === 0) return emptyPayload("sleep", "Sleep", "Are you sleeping enough?", ctx);
  const avg = recent.reduce((a, c) => a + c.sleep, 0) / recent.length;
  let tone: Tone = "warn";
  if (avg >= 4) tone = "good";
  else if (avg < 3) tone = "risk";
  const trend = wellbeingTrendWeekly(ctx.checkins, ctx.now, "sleep");
  return {
    pillarKey: "sleep",
    pillarLabel: "Sleep",
    question: "Are you sleeping enough?",
    headlineValue: `${avg.toFixed(1)}/5`,
    headlineTone: tone,
    unit: "/5",
    trendData: trend,
    bands: [
      { lo: 4, hi: 5, tone: "good" },
      { lo: 3, hi: 4, tone: "warn" },
      { lo: 0, hi: 3, tone: "risk" }
    ],
    annotations: painAnnotations(ctx.checkins),
    statTiles: [
      { label: "Sleep score", value: `${avg.toFixed(1)}/5`, sub: "28d avg", tone },
      { label: "Check-ins", value: `${recent.length}`, sub: "Last 28 days", tone: "info" },
      {
        label: "Best week",
        value: `${Math.max(...trend.map((t) => t.value)).toFixed(1)}`,
        sub: "Last 12 weeks",
        tone: "info"
      },
      {
        label: "Worst week",
        value: `${Math.min(...trend.filter((t) => t.value > 0).map((t) => t.value)).toFixed(1)}`,
        sub: "Last 12 weeks",
        tone: "info"
      }
    ],
    sessions: checkinSessions(ctx.checkins),
    comparison: [priorVsCurrent(avg, 0, (v) => `${v.toFixed(1)}`, (v) => v, "Sleep score")],
    insightsCoach: insightsFor("sleep", ctx, {}, "coach", tone),
    insightsAthlete: insightsFor("sleep", ctx, {}, "athlete", tone)
  };
}

function deriveMood(ctx: PillarContext): PillarDrilldownPayload {
  const cutoff = ctx.now.getTime() - 28 * DAY_MS;
  const recent = ctx.checkins.filter((c) => c.submittedAt.getTime() >= cutoff);
  if (recent.length === 0) return emptyPayload("mood", "Mood", "How are you feeling?", ctx);
  const avg = recent.reduce((a, c) => a + c.mood, 0) / recent.length;
  let tone: Tone = "warn";
  if (avg >= 4) tone = "good";
  else if (avg < 3) tone = "risk";
  const trend = wellbeingTrendWeekly(ctx.checkins, ctx.now, "mood");
  return {
    pillarKey: "mood",
    pillarLabel: "Mood",
    question: "How are you feeling?",
    headlineValue: `${avg.toFixed(1)}/5`,
    headlineTone: tone,
    unit: "/5",
    trendData: trend,
    bands: [
      { lo: 4, hi: 5, tone: "good" },
      { lo: 3, hi: 4, tone: "warn" },
      { lo: 0, hi: 3, tone: "risk" }
    ],
    annotations: painAnnotations(ctx.checkins),
    statTiles: [
      { label: "Mood score", value: `${avg.toFixed(1)}/5`, sub: "28d avg", tone },
      { label: "Check-ins", value: `${recent.length}`, sub: "Last 28 days", tone: "info" },
      {
        label: "Best week",
        value: `${Math.max(...trend.map((t) => t.value)).toFixed(1)}`,
        sub: "Last 12 weeks",
        tone: "info"
      },
      {
        label: "Worst week",
        value: `${Math.min(...trend.filter((t) => t.value > 0).map((t) => t.value)).toFixed(1)}`,
        sub: "Last 12 weeks",
        tone: "info"
      }
    ],
    sessions: checkinSessions(ctx.checkins),
    comparison: [priorVsCurrent(avg, 0, (v) => `${v.toFixed(1)}`, (v) => v, "Mood score")],
    insightsCoach: insightsFor("mood", ctx, {}, "coach", tone),
    insightsAthlete: insightsFor("mood", ctx, {}, "athlete", tone)
  };
}

// ---------- registry ----------

export interface PillarConfig {
  key: string;
  label: string;
  question: string;
  unit?: string;
  derive: (ctx: PillarContext) => PillarDrilldownPayload;
}

const CONFIGS: Record<string, PillarConfig> = {
  perf: {
    key: "perf",
    label: "Performance",
    question: "Are we getting stronger?",
    unit: "kg e1RM",
    derive: derivePerf
  },
  onerm: {
    key: "onerm",
    label: "1RMs",
    question: "What are the headline lifts?",
    unit: "kg",
    derive: deriveOnerm
  },
  load: {
    key: "load",
    label: "Load (ACWR)",
    question: "Is volume safe to ramp?",
    unit: "ACWR",
    derive: deriveLoad
  },
  adapt: {
    key: "adapt",
    label: "Adaptation",
    question: "Is the body absorbing the work?",
    unit: "/5",
    derive: deriveAdapt
  },
  precision: {
    key: "precision",
    label: "Precision",
    question: "How closely is the plan being executed?",
    unit: "%",
    derive: derivePrecision
  },
  body: {
    key: "body",
    label: "Body",
    question: "Is bodyweight tracking with the goal?",
    unit: "kg",
    derive: deriveBody
  },
  pace: {
    key: "pace",
    label: "Pace",
    question: "Is the easy/hard mix right?",
    unit: "sec/km",
    derive: derivePace
  },
  recovery: {
    key: "recovery",
    label: "Recovery",
    question: "Is the athlete bouncing back?",
    unit: "/5",
    derive: deriveRecovery
  },
  adherence: {
    key: "adherence",
    label: "Adherence",
    question: "Is the plan being executed?",
    unit: "%",
    derive: deriveAdherence
  },
  ftp: {
    key: "ftp",
    label: "FTP",
    question: "How strong is the engine?",
    unit: "W",
    derive: deriveFtp
  },
  splits: {
    key: "splits",
    label: "Splits",
    question: "Is the run/station mix balanced?",
    unit: "%",
    derive: deriveSplits
  },
  wods: {
    key: "wods",
    label: "WODs",
    question: "Are benchmarks moving?",
    unit: "sessions",
    derive: deriveWods
  },
  availability: {
    key: "availability",
    label: "Availability",
    question: "Is the athlete ready to play?",
    unit: "%",
    derive: deriveAvailability
  },
  consistency: {
    key: "consistency",
    label: "Consistency",
    question: "Are sessions happening?",
    unit: "sessions/wk",
    derive: deriveConsistency
  },
  strength: {
    key: "strength",
    label: "Strength",
    question: "How heavy can you go?",
    unit: "kg",
    derive: deriveStrength
  },
  cardio: {
    key: "cardio",
    label: "Cardio",
    question: "How good is the engine?",
    unit: "VDOT",
    derive: deriveCardio
  },
  sleep: {
    key: "sleep",
    label: "Sleep",
    question: "Are you sleeping enough?",
    unit: "/5",
    derive: deriveSleep
  },
  mood: {
    key: "mood",
    label: "Mood",
    question: "How are you feeling?",
    unit: "/5",
    derive: deriveMood
  }
};

export function getPillarConfig(key: string): PillarConfig | null {
  return CONFIGS[key] ?? null;
}

export function listPillarConfigs(): PillarConfig[] {
  return Object.values(CONFIGS);
}
