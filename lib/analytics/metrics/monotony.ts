// Foster's training monotony + strain. Computed over the last 7 days of daily
// load. Strain = monotony × weekly load.
//
// Descriptive only — monotony flags how evenly load is spread across the week
// (low day-to-day variation = high monotony), not injury risk. Foster (1998)
// uses ~2.0 as the reference point above which strain accumulates. Single
// source of truth for the thresholds so the code can never drift from canon:
//   warn  when monotony > MONOTONY_WARN  (2.0)
//   risk  when monotony > MONOTONY_RISK  (2.5)

import type { WorkoutLogLite, Tone } from "../types";
import { sessionLoad } from "./acwr";

const DAY_MS = 24 * 60 * 60 * 1000;

export const MONOTONY_WARN = 2.0;
export const MONOTONY_RISK = 2.5;

export interface MonotonyResult {
  monotony: number;
  strain: number;
  weeklyLoad: number;
  tone: Tone;
  reason: string;
  enoughData: boolean;
}

export function monotony(
  logs: ReadonlyArray<WorkoutLogLite>,
  now: Date
): MonotonyResult {
  const daily = new Array<number>(7).fill(0);
  const cutoff = now.getTime() - 7 * DAY_MS;
  let touched = 0;
  for (const l of logs) {
    const t = l.completedAt.getTime();
    if (t < cutoff || t > now.getTime()) continue;
    const idx = Math.min(6, Math.max(0, Math.floor((now.getTime() - t) / DAY_MS)));
    daily[idx] += sessionLoad(l);
    touched += 1;
  }
  if (touched === 0) {
    return {
      monotony: 0,
      strain: 0,
      weeklyLoad: 0,
      tone: "muted",
      reason: "No sessions in the last 7 days",
      enoughData: false
    };
  }
  const mean = daily.reduce((a, b) => a + b, 0) / 7;
  const variance = daily.reduce((a, b) => a + (b - mean) ** 2, 0) / 7;
  const std = Math.sqrt(variance);
  const monot = std > 0 ? mean / std : 0;
  const weeklyLoad = daily.reduce((a, b) => a + b, 0);
  const strain = monot * weeklyLoad;
  let tone: Tone = "good";
  let reason = "Daily load distribution healthy";
  if (monot > MONOTONY_RISK) {
    tone = "risk";
    reason = "Daily load very flat — high monotony";
  } else if (monot > MONOTONY_WARN) {
    tone = "warn";
    reason = "Monotony rising — vary intensity day to day";
  }
  return { monotony: monot, strain, weeklyLoad, tone, reason, enoughData: true };
}
