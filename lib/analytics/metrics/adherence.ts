// Adherence — completed sessions / planned sessions over the last 4 weeks.

import type { AssignmentLite, WorkoutLogLite, Tone } from "../types";

const DAY_MS = 24 * 60 * 60 * 1000;

export interface AdherenceResult {
  pct: number;
  completed: number;
  planned: number;
  tone: Tone;
  reason: string;
  enoughData: boolean;
}

function uniqueSessionsLast28(logs: ReadonlyArray<WorkoutLogLite>, now: Date): number {
  const cutoff = now.getTime() - 28 * DAY_MS;
  const days = new Set<string>();
  for (const l of logs) {
    if (l.completedAt.getTime() < cutoff) continue;
    const d = new Date(l.completedAt);
    days.add(`${d.getUTCFullYear()}-${d.getUTCMonth()}-${d.getUTCDate()}`);
  }
  return days.size;
}

export function adherence(
  logs: ReadonlyArray<WorkoutLogLite>,
  assignment: AssignmentLite | null,
  now: Date
): AdherenceResult {
  const completed = uniqueSessionsLast28(logs, now);
  const perWeek = assignment?.plannedSessionsPerWeek ?? 3;
  const planned = perWeek * 4;
  if (planned <= 0) {
    return {
      pct: 0,
      completed,
      planned: 0,
      tone: "muted",
      reason: "No active program",
      enoughData: false
    };
  }
  const pct = Math.min(1.5, completed / planned);
  let tone: Tone = "good";
  let reason = "Hitting the plan";
  if (pct < 0.5) {
    tone = "risk";
    reason = "Missed more than half the planned sessions";
  } else if (pct < 0.8) {
    tone = "warn";
    reason = "Slipping below 80% adherence";
  }
  return {
    pct,
    completed,
    planned,
    tone,
    reason,
    enoughData: completed > 0 || assignment != null
  };
}
