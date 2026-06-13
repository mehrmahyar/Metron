// Bodyweight trend vs. goal direction. Reads the cached CSV series from the
// Client row (sampled weekly), plus the current/start/goal values.

import type { ClientLite, Tone } from "../types";

export interface BodyTrendResult {
  current: number;
  goal: number;
  slopeKgPerWeek: number;
  goalDirection: "lose" | "gain" | "hold" | "none";
  tone: Tone;
  reason: string;
  enoughData: boolean;
}

function parseSeries(csv: string): number[] {
  if (!csv) return [];
  return csv
    .split(",")
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isFinite(n) && n > 0);
}

export function bodyTrend(client: ClientLite): BodyTrendResult {
  const series = parseSeries(client.bodyweightSeriesCsv);
  const current = client.bodyweight || series[series.length - 1] || 0;
  const goal = client.bodyweightGoal;
  const start = client.bodyweightStart || series[0] || current;

  let direction: BodyTrendResult["goalDirection"] = "none";
  if (goal > 0 && start > 0) {
    if (Math.abs(goal - start) < 0.5) direction = "hold";
    else if (goal < start) direction = "lose";
    else direction = "gain";
  }

  if (series.length < 2) {
    return {
      current,
      goal,
      slopeKgPerWeek: 0,
      goalDirection: direction,
      tone: current > 0 ? "info" : "muted",
      reason: current > 0 ? "Awaiting weekly weigh-ins" : "Not enough data",
      enoughData: current > 0
    };
  }

  const last8 = series.slice(-8);
  const n = last8.length;
  const sumX = (n * (n - 1)) / 2;
  const sumY = last8.reduce((a, b) => a + b, 0);
  const sumXY = last8.reduce((a, b, i) => a + i * b, 0);
  const sumXX = (n * (n - 1) * (2 * n - 1)) / 6;
  const denom = n * sumXX - sumX * sumX;
  const slope = denom === 0 ? 0 : (n * sumXY - sumX * sumY) / denom;

  let tone: Tone = "info";
  let reason = "Bodyweight stable";
  if (direction === "lose") {
    if (slope < -0.1) {
      tone = "good";
      reason = "Bodyweight trending toward goal";
    } else if (slope > 0.1) {
      tone = "warn";
      reason = "Trend running opposite to goal";
    }
  } else if (direction === "gain") {
    if (slope > 0.1) {
      tone = "good";
      reason = "Building mass on schedule";
    } else if (slope < -0.1) {
      tone = "warn";
      reason = "Losing weight against goal direction";
    }
  } else if (direction === "hold") {
    if (Math.abs(slope) < 0.15) {
      tone = "good";
      reason = "Holding bodyweight steady";
    } else {
      tone = "warn";
      reason = "Drifting from maintenance";
    }
  }

  return {
    current,
    goal,
    slopeKgPerWeek: slope,
    goalDirection: direction,
    tone,
    reason,
    enoughData: true
  };
}
