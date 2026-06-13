// Performance Efficiency Index — are we getting stronger per unit of work?
// PEI = e1RM trend (kg/wk) / avg weekly load (normalised). The sign + magnitude
// matter more than the absolute number.

import type { WorkoutLogLite, Tone } from "../types";
import { e1rmTrendSlopeKgPerWeek } from "./e1rm";
import { sessionLoad } from "./acwr";

const DAY_MS = 24 * 60 * 60 * 1000;

export interface PeiResult {
  pei: number;
  trendKgPerWeek: number;
  trendPctPerWeek: number;
  avgWeeklyLoad: number;
  tone: Tone;
  reason: string;
  enoughData: boolean;
}

export function pei(logs: ReadonlyArray<WorkoutLogLite>, now: Date): PeiResult {
  const cutoff = now.getTime() - 56 * DAY_MS; // 8 weeks
  const window = logs.filter((l) => l.completedAt.getTime() >= cutoff);
  if (window.length < 4) {
    return {
      pei: 1,
      trendKgPerWeek: 0,
      trendPctPerWeek: 0,
      avgWeeklyLoad: 0,
      tone: "muted",
      reason: "Not enough sessions in the last 8 weeks",
      enoughData: false
    };
  }
  const totalLoad = window.reduce((a, l) => a + sessionLoad(l), 0);
  const avgWeeklyLoad = totalLoad / 8;
  const trend = e1rmTrendSlopeKgPerWeek(window, now);
  const sampleE1rm = trend.exercise
    ? Math.max(
        1,
        ...window
          .filter((l) => l.exerciseName.trim().toLowerCase() === trend.exercise)
          .map((l) => l.loadKg * (1 + l.reps / 30))
      )
    : 1;
  const trendPct = (trend.slopeKgPerWeek / sampleE1rm) * 100;
  const normaliser = avgWeeklyLoad > 0 ? avgWeeklyLoad / 1000 : 1;
  const peiRaw = normaliser > 0 ? trend.slopeKgPerWeek / normaliser : 0;
  let tone: Tone = "good";
  let reason = "Strength rising at a healthy clip";
  if (trendPct < -10) {
    tone = "risk";
    reason = "e1RM dropping fast despite steady work";
  } else if (trendPct < -5) {
    tone = "warn";
    reason = "e1RM trending down with stable load";
  } else if (trendPct > 1) {
    tone = "good";
    reason = "Strength gaining ground";
  } else {
    tone = "info";
    reason = "Strength holding steady";
  }
  return {
    pei: peiRaw,
    trendKgPerWeek: trend.slopeKgPerWeek,
    trendPctPerWeek: trendPct,
    avgWeeklyLoad,
    tone,
    reason,
    enoughData: true
  };
}
