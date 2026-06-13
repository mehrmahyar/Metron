// Cycling pillars: perf, ftp, load, recovery, adherence, body

import type { PillarContext, PillarTile } from "../types";
import { parsePillarsSpec } from "../types";
import { estimateFtp } from "../metrics/ftp";
import { weeklyTss } from "../metrics/tss";
import { wellbeing } from "../metrics/wellbeing";
import { adherence } from "../metrics/adherence";
import { bodyTrend } from "../metrics/bodycomp";

const ORDER = ["perf", "ftp", "load", "recovery", "adherence", "body"] as const;

export function compute(ctx: PillarContext): PillarTile[] {
  const labels = new Map(parsePillarsSpec(ctx.discipline.pillarsSpec).map((p) => [p.key, p.label]));
  const label = (key: string, fallback: string) => labels.get(key) ?? fallback;
  const tiles: Record<string, PillarTile> = {};

  const ftp = estimateFtp(ctx.workoutLogs);
  tiles.perf = {
    key: "perf",
    label: label("perf", "Performance"),
    value: ftp.enoughData ? `${ftp.ftp}W FTP` : "—",
    sub: ftp.enoughData ? "Compare against last test" : "Not enough data",
    tone: ftp.tone
  };

  tiles.ftp = {
    key: "ftp",
    label: label("ftp", "FTP"),
    value: ftp.enoughData ? `${ftp.ftp}W` : "—",
    sub: ftp.reason,
    tone: ftp.tone
  };

  const tss = weeklyTss(ctx.workoutLogs, ftp.ftp, ctx.now);
  tiles.load = {
    key: "load",
    label: label("load", "Load (TSS)"),
    value: tss.enoughData ? `${tss.weeklyTss} TSS` : "—",
    sub: tss.reason,
    tone: tss.tone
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
  if (bt.enoughData && ftp.enoughData && bt.current > 0) {
    const wkg = ftp.ftp / bt.current;
    tiles.body = {
      key: "body",
      label: label("body", "Body"),
      value: `${wkg.toFixed(2)} W/kg`,
      sub: `${bt.current.toFixed(1)} kg · ${bt.reason}`,
      tone: bt.tone
    };
  } else {
    tiles.body = {
      key: "body",
      label: label("body", "Body"),
      value: bt.enoughData ? `${bt.current.toFixed(1)} kg` : "—",
      sub: bt.reason,
      tone: bt.tone
    };
  }

  return ORDER.map((k) => tiles[k]);
}
