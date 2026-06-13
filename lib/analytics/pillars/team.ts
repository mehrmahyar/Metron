// Team pillars: perf, availability, load, recovery, adherence, body

import type { PillarContext, PillarTile } from "../types";
import { parsePillarsSpec } from "../types";
import { acwr } from "../metrics/acwr";
import { wellbeing } from "../metrics/wellbeing";
import { adherence } from "../metrics/adherence";
import { bodyTrend } from "../metrics/bodycomp";
import { consistency } from "../metrics/consistency";

const ORDER = ["perf", "availability", "load", "recovery", "adherence", "body"] as const;
const DAY_MS = 24 * 60 * 60 * 1000;

export function compute(ctx: PillarContext): PillarTile[] {
  const labels = new Map(parsePillarsSpec(ctx.discipline.pillarsSpec).map((p) => [p.key, p.label]));
  const label = (key: string, fallback: string) => labels.get(key) ?? fallback;
  const tiles: Record<string, PillarTile> = {};

  const cons = consistency(ctx.workoutLogs, ctx.now);
  tiles.perf = {
    key: "perf",
    label: label("perf", "Performance"),
    value: cons.enoughData ? `${cons.sessionsPerWeek} sess/wk` : "—",
    sub: cons.reason,
    tone: cons.tone
  };

  // Availability proxy: % of days in last 28d the athlete was either training
  // or feeling fine in their check-in (no painFlag).
  const cutoff = ctx.now.getTime() - 28 * DAY_MS;
  const recentCheckins = ctx.checkins.filter((c) => c.submittedAt.getTime() >= cutoff);
  if (recentCheckins.length === 0) {
    tiles.availability = {
      key: "availability",
      label: label("availability", "Availability"),
      value: "—",
      sub: "No check-ins to assess availability",
      tone: "muted"
    };
  } else {
    const flagged = recentCheckins.filter((c) => c.painFlag).length;
    const availPct = ((recentCheckins.length - flagged) / recentCheckins.length) * 100;
    let tone: PillarTile["tone"] = "good";
    let sub = "Available to train";
    if (availPct < 80) {
      tone = "warn";
      sub = "Pain or niggles limiting availability";
    }
    if (availPct < 60) {
      tone = "risk";
      sub = "High proportion of pain flags";
    }
    tiles.availability = {
      key: "availability",
      label: label("availability", "Availability"),
      value: `${Math.round(availPct)}%`,
      sub,
      tone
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
