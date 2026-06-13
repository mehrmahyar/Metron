// Strength pillars: perf, onerm, load, adapt, precision, body

import type { PillarContext, PillarTile } from "../types";
import { parsePillarsSpec } from "../types";
import { pei } from "../metrics/pei";
import { bestE1rmByExercise } from "../metrics/e1rm";
import { acwr } from "../metrics/acwr";
import { wellbeing } from "../metrics/wellbeing";
import { adherence } from "../metrics/adherence";
import { bodyTrend } from "../metrics/bodycomp";

const ORDER = ["perf", "onerm", "load", "adapt", "precision", "body"] as const;

export function compute(ctx: PillarContext): PillarTile[] {
  const labels = new Map(parsePillarsSpec(ctx.discipline.pillarsSpec).map((p) => [p.key, p.label]));
  const label = (key: string, fallback: string) => labels.get(key) ?? fallback;
  const tiles: Record<string, PillarTile> = {};

  const peiR = pei(ctx.workoutLogs, ctx.now);
  tiles.perf = {
    key: "perf",
    label: label("perf", "Performance"),
    value: peiR.enoughData ? `${peiR.trendPctPerWeek >= 0 ? "+" : ""}${peiR.trendPctPerWeek.toFixed(1)}%/wk` : "—",
    sub: peiR.reason,
    tone: peiR.tone
  };

  const e1rms = bestE1rmByExercise(ctx.workoutLogs);
  const headline = ["squat", "back squat", "bench", "bench press", "deadlift"]
    .map((n) => ({ name: n, hit: e1rms.get(n) }))
    .find((x) => x.hit);
  if (headline?.hit) {
    tiles.onerm = {
      key: "onerm",
      label: label("onerm", "1RMs"),
      value: `${Math.round(headline.hit.e1rm)} kg`,
      sub: `Best ${headline.name} e1RM`,
      tone: "info"
    };
  } else {
    const any = Array.from(e1rms.values()).sort((a, b) => b.e1rm - a.e1rm)[0];
    tiles.onerm = any
      ? {
          key: "onerm",
          label: label("onerm", "1RMs"),
          value: `${Math.round(any.e1rm)} kg`,
          sub: "Best lift e1RM",
          tone: "info"
        }
      : {
          key: "onerm",
          label: label("onerm", "1RMs"),
          value: "—",
          sub: "Not enough data",
          tone: "muted"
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
  tiles.adapt = {
    key: "adapt",
    label: label("adapt", "Adaptation"),
    value: w.enoughData ? `${w.score.toFixed(1)}/5` : "—",
    sub: w.reason,
    tone: w.tone
  };

  const ad = adherence(ctx.workoutLogs, ctx.assignment, ctx.now);
  tiles.precision = {
    key: "precision",
    label: label("precision", "Precision"),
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
