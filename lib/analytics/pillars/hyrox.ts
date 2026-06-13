// HYROX pillars: perf, splits, load, recovery, adherence, body

import type { PillarContext, PillarTile } from "../types";
import { parsePillarsSpec } from "../types";
import { acwr } from "../metrics/acwr";
import { wellbeing } from "../metrics/wellbeing";
import { adherence } from "../metrics/adherence";
import { bodyTrend } from "../metrics/bodycomp";
import { parseRunFromNotes } from "../metrics/vdot";

const ORDER = ["perf", "splits", "load", "recovery", "adherence", "body"] as const;
const DAY_MS = 24 * 60 * 60 * 1000;

function isRunLog(notes: string | null): boolean {
  return parseRunFromNotes(notes) != null;
}

export function compute(ctx: PillarContext): PillarTile[] {
  const labels = new Map(parsePillarsSpec(ctx.discipline.pillarsSpec).map((p) => [p.key, p.label]));
  const label = (key: string, fallback: string) => labels.get(key) ?? fallback;
  const tiles: Record<string, PillarTile> = {};

  const cutoff = ctx.now.getTime() - 28 * DAY_MS;
  const window = ctx.workoutLogs.filter((l) => l.completedAt.getTime() >= cutoff);
  const runCount = window.filter((l) => isRunLog(l.notes)).length;
  const stationCount = window.length - runCount;

  if (window.length === 0) {
    tiles.perf = {
      key: "perf",
      label: label("perf", "Performance"),
      value: "—",
      sub: "Not enough data",
      tone: "muted"
    };
    tiles.splits = {
      key: "splits",
      label: label("splits", "Splits"),
      value: "—",
      sub: "Not enough data",
      tone: "muted"
    };
  } else {
    const sessionsPerWeek = window.length / 4;
    let perfTone: PillarTile["tone"] = "good";
    let perfSub = "Hybrid volume on track";
    if (sessionsPerWeek < 3) {
      perfTone = "warn";
      perfSub = "Boost hybrid volume to support race day";
    }
    tiles.perf = {
      key: "perf",
      label: label("perf", "Performance"),
      value: `${sessionsPerWeek.toFixed(1)} sess/wk`,
      sub: perfSub,
      tone: perfTone
    };

    const total = runCount + stationCount;
    if (total === 0) {
      tiles.splits = {
        key: "splits",
        label: label("splits", "Splits"),
        value: "—",
        sub: "Not enough data",
        tone: "muted"
      };
    } else {
      const runPct = (runCount / total) * 100;
      let splitTone: PillarTile["tone"] = "good";
      let splitSub = "Run vs station balance healthy";
      if (runPct < 30 || runPct > 70) {
        splitTone = "warn";
        splitSub = "Run vs station mix imbalanced";
      }
      tiles.splits = {
        key: "splits",
        label: label("splits", "Splits"),
        value: `${Math.round(runPct)}% run`,
        sub: splitSub,
        tone: splitTone
      };
    }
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
