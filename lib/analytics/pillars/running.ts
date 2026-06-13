// Running pillars: perf, pace, load, recovery, adherence, body

import type { PillarContext, PillarTile } from "../types";
import { parsePillarsSpec } from "../types";
import { bestVdot } from "../metrics/vdot";
import { acwr } from "../metrics/acwr";
import { wellbeing } from "../metrics/wellbeing";
import { adherence } from "../metrics/adherence";
import { bodyTrend } from "../metrics/bodycomp";
import { parseRunFromNotes } from "../metrics/vdot";

const ORDER = ["perf", "pace", "load", "recovery", "adherence", "body"] as const;
const DAY_MS = 24 * 60 * 60 * 1000;

export function compute(ctx: PillarContext): PillarTile[] {
  const labels = new Map(parsePillarsSpec(ctx.discipline.pillarsSpec).map((p) => [p.key, p.label]));
  const label = (key: string, fallback: string) => labels.get(key) ?? fallback;
  const tiles: Record<string, PillarTile> = {};

  const v = bestVdot(ctx.workoutLogs);
  tiles.perf = {
    key: "perf",
    label: label("perf", "Performance"),
    value: v.enoughData ? `VDOT ${v.vdot}` : "—",
    sub: v.reason,
    tone: v.tone
  };

  // Easy/hard split: count runs faster than 5:00/km vs slower.
  const cutoff = ctx.now.getTime() - 28 * DAY_MS;
  let easy = 0;
  let hard = 0;
  for (const l of ctx.workoutLogs) {
    if (l.completedAt.getTime() < cutoff) continue;
    const run = parseRunFromNotes(l.notes);
    if (!run) continue;
    const pacePerKm = run.timeSec / run.distanceKm;
    if (pacePerKm > 300) easy += 1;
    else hard += 1;
  }
  const total = easy + hard;
  if (total === 0) {
    tiles.pace = {
      key: "pace",
      label: label("pace", "Pace"),
      value: "—",
      sub: "Not enough data",
      tone: "muted"
    };
  } else {
    const easyPct = (easy / total) * 100;
    let tone: PillarTile["tone"] = "good";
    let sub = "Healthy easy/hard balance";
    if (easyPct < 60) {
      tone = "warn";
      sub = "Too much intensity — pull back to ~80/20";
    } else if (easyPct < 40) {
      tone = "risk";
      sub = "Way too much hard running";
    }
    tiles.pace = {
      key: "pace",
      label: label("pace", "Pace"),
      value: `${Math.round(easyPct)}% easy`,
      sub,
      tone
    };
  }

  const a = acwr(ctx.workoutLogs, ctx.now);
  tiles.load = {
    key: "load",
    label: label("load", "Load (ACWR)"),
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
