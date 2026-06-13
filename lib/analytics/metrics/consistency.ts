// Sessions per week — discipline-agnostic measure of "is the client showing up?"

import type { WorkoutLogLite, Tone } from "../types";

const DAY_MS = 24 * 60 * 60 * 1000;

export interface ConsistencyResult {
  sessionsPerWeek: number;
  weeksCounted: number;
  tone: Tone;
  reason: string;
  enoughData: boolean;
}

export function consistency(
  logs: ReadonlyArray<WorkoutLogLite>,
  now: Date,
  windowWeeks = 4
): ConsistencyResult {
  const cutoff = now.getTime() - windowWeeks * 7 * DAY_MS;
  const days = new Set<string>();
  for (const l of logs) {
    if (l.completedAt.getTime() < cutoff) continue;
    const d = new Date(l.completedAt);
    days.add(`${d.getUTCFullYear()}-${d.getUTCMonth()}-${d.getUTCDate()}`);
  }
  if (days.size === 0) {
    return {
      sessionsPerWeek: 0,
      weeksCounted: windowWeeks,
      tone: "muted",
      reason: "No sessions logged",
      enoughData: false
    };
  }
  const perWeek = days.size / windowWeeks;
  let tone: Tone = "good";
  let reason = "Showing up consistently";
  if (perWeek < 1.5) {
    tone = "risk";
    reason = "Fewer than 2 sessions per week";
  } else if (perWeek < 2.5) {
    tone = "warn";
    reason = "Below target session count";
  }
  return {
    sessionsPerWeek: Math.round(perWeek * 10) / 10,
    weeksCounted: windowWeeks,
    tone,
    reason,
    enoughData: true
  };
}
