// VDOT — Jack Daniels' running fitness index. We parse notes like
// "5k @ 4:30/km" or "10k 42:15" and use the simplified Daniels formulae.

import type { WorkoutLogLite, Tone } from "../types";

const PACE_RE = /(\d+(?:\.\d+)?)\s*(km|mi|k)\s*(?:@|in|:)?\s*(\d{1,2}):(\d{2})(?::(\d{2}))?/i;

interface ParsedRun {
  distanceKm: number;
  timeSec: number;
}

export function parseRunFromNotes(notes: string | null): ParsedRun | null {
  if (!notes) return null;
  const m = notes.match(PACE_RE);
  if (!m) return null;
  const dist = Number(m[1]);
  const unit = m[2].toLowerCase();
  const distanceKm = unit === "mi" ? dist * 1.60934 : dist;
  const a = Number(m[3]);
  const b = Number(m[4]);
  const c = m[5] ? Number(m[5]) : null;
  let timeSec: number;
  if (c != null) {
    // h:mm:ss
    timeSec = a * 3600 + b * 60 + c;
  } else {
    // Two values: if it parses as a pace per km, multiply by distance.
    // Otherwise treat as mm:ss total time.
    const asPaceSec = a * 60 + b;
    const asTotalSec = a * 60 + b;
    // Heuristic: paces are usually 3-7 min/km. If distance > 3 and value < 10 min, assume per-km pace.
    if (distanceKm >= 3 && a < 10) {
      timeSec = asPaceSec * distanceKm;
    } else {
      timeSec = asTotalSec;
    }
  }
  if (!Number.isFinite(distanceKm) || distanceKm <= 0) return null;
  if (!Number.isFinite(timeSec) || timeSec <= 0) return null;
  return { distanceKm, timeSec };
}

// Daniels' VO2 formula: %VO2max = 0.8 + 0.1894393·e^(-0.012778·t) + 0.2989558·e^(-0.1932605·t)
// VO2 = -4.60 + 0.182258·v + 0.000104·v² where v is velocity in m/min.
export function vdotFromPerformance(distanceMeters: number, timeMin: number): number {
  if (timeMin <= 0 || distanceMeters <= 0) return 0;
  const velocity = distanceMeters / timeMin; // m/min
  const vo2 = -4.6 + 0.182258 * velocity + 0.000104 * velocity * velocity;
  const pctVo2max =
    0.8 + 0.1894393 * Math.exp(-0.012778 * timeMin) + 0.2989558 * Math.exp(-0.1932605 * timeMin);
  return pctVo2max > 0 ? vo2 / pctVo2max : 0;
}

export interface VdotResult {
  vdot: number;
  tone: Tone;
  reason: string;
  enoughData: boolean;
}

export function bestVdot(logs: ReadonlyArray<WorkoutLogLite>): VdotResult {
  let best = 0;
  for (const l of logs) {
    const run = parseRunFromNotes(l.notes);
    if (!run) continue;
    const v = vdotFromPerformance(run.distanceKm * 1000, run.timeSec / 60);
    if (v > best) best = v;
  }
  if (best <= 0) {
    return { vdot: 0, tone: "muted", reason: "Not enough data", enoughData: false };
  }
  let tone: Tone = "info";
  let reason = "Aerobic fitness baseline established";
  if (best >= 55) {
    tone = "good";
    reason = "Strong aerobic engine";
  } else if (best < 35) {
    tone = "warn";
    reason = "Aerobic base needs work";
  }
  return { vdot: Math.round(best * 10) / 10, tone, reason, enoughData: true };
}
