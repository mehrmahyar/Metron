// Acute:Chronic Workload Ratio. Load = sets × reps × loadKg by default.
//
// We use the UNCOUPLED form: the chronic window excludes the acute 7 days, so
// the recent week is not counted on both sides of the ratio. Coupling inflates
// the denominator and damps the signal (Lolli et al. 2017; Windt & Gabbett
// 2019). Framing: this is a descriptive ramp-rate check — how this week's load
// compares to the preceding month — NOT an injury predictor.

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

// Sum of session load in the half-open window [fromDays, toDays) ago, where
// fromDays > toDays (e.g. 28→7 covers days 8 through 28). Used to build the
// uncoupled chronic load that excludes the acute week.
export function sumLoadInWindow(
  logs: ReadonlyArray<WorkoutLogLite>,
  now: Date,
  fromDays: number,
  toDays: number
): number {
  const start = now.getTime() - fromDays * DAY_MS; // older bound (inclusive)
  const end = now.getTime() - toDays * DAY_MS; // newer bound (exclusive)
  let total = 0;
  for (const l of logs) {
    const t = l.completedAt.getTime();
    if (t >= start && t < end) total += sessionLoad(l);
  }
  return total;
}

export interface AcwrResult {
  // null until a chronic baseline exists — we never synthesize a ratio.
  acwr: number | null;
  acute7d: number;
  // Total load in the uncoupled chronic window (days 8–28), for display.
  chronic28d: number;
  tone: Tone;
  reason: string;
  enoughData: boolean;
}

export function acwr(
  logs: ReadonlyArray<WorkoutLogLite>,
  now: Date
): AcwrResult {
  const acute = sumLoadWithinDays(logs, now, 7); // total load, last 7 days
  // Uncoupled chronic: days 8–28 (21 days), excluding the acute week.
  const chronicWindowLoad = sumLoadInWindow(logs, now, 28, 7);
  const acuteAvgDaily = acute / 7;
  const chronicAvgDaily = chronicWindowLoad / 21;

  // No chronic baseline → never publish a numeric ratio. Distinguish "no
  // history at all" from "only the first week logged" for honest copy.
  if (chronicAvgDaily <= 0) {
    const reason =
      acute > 0
        ? "First week of load — chronic baseline not yet established"
        : "No load history";
    return {
      acwr: null,
      acute7d: acute,
      chronic28d: chronicWindowLoad,
      tone: "muted",
      reason,
      enoughData: false
    };
  }

  const ratio = acuteAvgDaily / chronicAvgDaily;
  let tone: Tone = "good";
  let reason = "Acute load within the typical band";
  if (ratio > 1.5 || ratio < 0.5) {
    tone = "risk";
    reason = ratio > 1.5 ? "Sharp ramp above the recent month" : "Detraining — load fell off a cliff";
  } else if (ratio > 1.3) {
    tone = "warn";
    reason = "Volume creeping above the recent month";
  } else if (ratio < 0.8) {
    tone = "warn";
    reason = "Acute load dipping below the recent month";
  }
  return { acwr: ratio, acute7d: acute, chronic28d: chronicWindowLoad, tone, reason, enoughData: true };
}
