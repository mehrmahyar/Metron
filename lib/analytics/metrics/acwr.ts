// Acute:Chronic Workload Ratio. Load = sets × reps × loadKg by default.

import type { WorkoutLogLite, Tone } from "../types";

const DAY_MS = 24 * 60 * 60 * 1000;

export function sessionLoad(log: Pick<WorkoutLogLite, "sets" | "reps" | "loadKg">): number {
  return Math.max(0, log.sets) * Math.max(0, log.reps) * Math.max(0, log.loadKg);
}

export function sumLoadWithinDays(
  logs: ReadonlyArray<WorkoutLogLite>,
  now: Date,
  days: number
): number {
  const cutoff = now.getTime() - days * DAY_MS;
  let total = 0;
  for (const l of logs) {
    if (l.completedAt.getTime() >= cutoff) total += sessionLoad(l);
  }
  return total;
}

export interface AcwrResult {
  acwr: number;
  acute7d: number;
  chronic28d: number;
  tone: Tone;
  reason: string;
  enoughData: boolean;
}

export function acwr(
  logs: ReadonlyArray<WorkoutLogLite>,
  now: Date
): AcwrResult {
  const acute = sumLoadWithinDays(logs, now, 7);
  const chronic28 = sumLoadWithinDays(logs, now, 28);
  const chronic = chronic28 / 4; // weekly average

  if (chronic <= 0 && acute <= 0) {
    return {
      acwr: 1,
      acute7d: 0,
      chronic28d: 0,
      tone: "muted",
      reason: "No load history",
      enoughData: false
    };
  }
  if (chronic <= 0) {
    return {
      acwr: 1.5,
      acute7d: acute,
      chronic28d: chronic28,
      tone: "warn",
      reason: "First week of load — chronic baseline not yet established",
      enoughData: false
    };
  }

  const ratio = acute / chronic;
  let tone: Tone = "good";
  let reason = "Acute load within the safe band";
  if (ratio > 1.5 || ratio < 0.5) {
    tone = "risk";
    reason = ratio > 1.5 ? "Volume spike above sweet-spot" : "Detraining — load fell off a cliff";
  } else if (ratio > 1.3) {
    tone = "warn";
    reason = "Volume creeping above target band";
  } else if (ratio < 0.8) {
    tone = "warn";
    reason = "Acute load dipping — early detrain risk";
  }
  return { acwr: ratio, acute7d: acute, chronic28d: chronic28, tone, reason, enoughData: true };
}
