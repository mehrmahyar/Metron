// Functional pillars: perf, wods, load, recovery, adherence, body

import type { PillarContext, PillarTile } from "../types";
import { parsePillarsSpec } from "../types";
import { acwr } from "../metrics/acwr";
import { wellbeing } from "../metrics/wellbeing";
import { adherence } from "../metrics/adherence";
import { bodyTrend } from "../metrics/bodycomp";
import { consistency } from "../metrics/consistency";

const ORDER = ["perf", "wods", "load", "recovery", "adherence", "body"] as const;
const DAY_MS = 24 * 60 * 60 * 1000;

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

function isBenchmark(name: string): boolean {
  const n = name.trim().toLowerCase();
  return BENCHMARK_NAMES.some((b) => n.includes(b));
}

export function compute(ctx: PillarContext): PillarTile[] {
  const labels = new Map(parsePillarsSpec(ctx.discipline.pillarsSpec).map((p) => [p.key, p.label]));
  const label = (key: string, fallback: string) => labels.get(key) ?? fallback;
  const tiles: Record<string, PillarTile> = {};

  const cons = consistency(ctx.workoutLogs, ctx.now);
  tiles.perf = {
    key: "perf",
    label: label("perf", "Performance"),
    value: cons.enoughData ? `${cons.sessionsPerWeek} WODs/wk` : "—",
    sub: cons.reason,
    tone: cons.tone
  };

  const cutoff = ctx.now.getTime() - 56 * DAY_MS;
  const benchmarks = ctx.workoutLogs.filter(
    (l) => l.completedAt.getTime() >= cutoff && isBenchmark(l.exerciseName)
  );
  if (benchmarks.length === 0) {
    tiles.wods = {
      key: "wods",
      label: label("wods", "WODs"),
      value: "—",
      sub: "Log a benchmark WOD to track",
      tone: "muted"
    };
  } else {
    tiles.wods = {
      key: "wods",
      label: label("wods", "WODs"),
      value: `${benchmarks.length} logged`,
      sub: `Latest: ${benchmarks[0].exerciseName}`,
      tone: "info"
    };
  }

  const a = acwr(ctx.workoutLogs, ctx.now);
  tiles.load = {
    key: "load",
    label: label("load", "Load"),
    value: a.acwr != null ? `ACWR ${a.acwr.toFixed(2)}` : "—",
    sub: a.reason,
    tone: a.tone
  };

  const w = wellbeing(ctx.checkins, ctx.now);
  tiles.recovery = {
    key: "recovery",
    label: label("recovery", "Recovery"),
    value: w.enoughData ? `${w.score.toFixed(1)}/5` : "—",
    sub: w.reason,
    tone: w.tone
  };

  const ad = adherence(ctx.workoutLogs, ctx.assignment, ctx.now);
  tiles.adherence = {
    key: "adherence",
    label: label("adherence", "Adherence"),
    value: ad.enoughData ? `${Math.round(ad.pct * 100)}%` : "—",
    sub: ad.reason,
    tone: ad.tone
  };

  const bt = bodyTrend(ctx.client);
  tiles.body = {
    key: "body",
    label: label("body", "Body"),
    value: bt.enoughData ? `${bt.current.toFixed(1)} kg` : "—",
    sub: bt.reason,
    tone: bt.tone
  };

  return ORDER.map((k) => tiles[k]);
}
