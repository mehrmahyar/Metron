// Cycling Training Stress Score, Normalised Power and Intensity Factor —
// best-effort given that we only store sets/reps/loadKg in WorkoutLog. We
// surface "Not enough data" when power isn't present in notes.

import type { WorkoutLogLite, Tone } from "../types";

const DAY_MS = 24 * 60 * 60 * 1000;

const POWER_RE = /(\d{2,4})\s*W/i;
const DURATION_RE = /(\d{1,3})\s*(?:min|m)\b/i;

export function parsePowerFromNotes(notes: string | null): number | null {
  if (!notes) return null;
  const m = notes.match(POWER_RE);
  if (!m) return null;
  const w = Number(m[1]);
  return Number.isFinite(w) && w > 0 ? w : null;
}

export function parseDurationMinFromNotes(notes: string | null): number | null {
  if (!notes) return null;
  const m = notes.match(DURATION_RE);
  if (!m) return null;
  const v = Number(m[1]);
  return Number.isFinite(v) && v > 0 ? v : null;
}

// Normalised Power approximation: rolling 30s avg^4, then 4th-root. With only
// a single power value per ride this collapses to the avg power — still useful
// as a placeholder.
export function normalisedPower(samplesWatts: ReadonlyArray<number>): number {
  if (samplesWatts.length === 0) return 0;
  const fourthMean =
    samplesWatts.reduce((acc, w) => acc + Math.pow(w, 4), 0) / samplesWatts.length;
  return Math.pow(fourthMean, 0.25);
}

export function intensityFactor(np: number, ftp: number): number {
  return ftp > 0 ? np / ftp : 0;
}

export function tssForRide(np: number, durationSec: number, ftp: number): number {
  if (ftp <= 0 || durationSec <= 0) return 0;
  const intensity = np / ftp;
  return ((durationSec * np * intensity) / (ftp * 3600)) * 100;
}

export interface WeeklyTssResult {
  weeklyTss: number;
  rides: number;
  tone: Tone;
  reason: string;
  enoughData: boolean;
}

export function weeklyTss(
  logs: ReadonlyArray<WorkoutLogLite>,
  ftp: number,
  now: Date
): WeeklyTssResult {
  const cutoff = now.getTime() - 7 * DAY_MS;
  let total = 0;
  let rides = 0;
  for (const l of logs) {
    if (l.completedAt.getTime() < cutoff) continue;
    const watts = parsePowerFromNotes(l.notes);
    const minutes = parseDurationMinFromNotes(l.notes);
    if (watts && minutes && ftp > 0) {
      total += tssForRide(watts, minutes * 60, ftp);
      rides += 1;
    }
  }
  if (rides === 0 || ftp <= 0) {
    return {
      weeklyTss: 0,
      rides: 0,
      tone: "muted",
      reason: "Not enough power data",
      enoughData: false
    };
  }
  let tone: Tone = "good";
  let reason = "Weekly TSS in the typical range";
  if (total > 700) {
    tone = "risk";
    reason = "Weekly TSS above sustainable ceiling";
  } else if (total > 500) {
    tone = "warn";
    reason = "TSS high — schedule recovery";
  } else if (total < 150) {
    tone = "warn";
    reason = "TSS low — consider adding volume";
  }
  return { weeklyTss: Math.round(total), rides, tone, reason, enoughData: true };
}
