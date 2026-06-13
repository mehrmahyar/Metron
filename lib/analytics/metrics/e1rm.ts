// Estimated 1RM. Brzycki is more accurate at low reps, Epley at higher reps.

import type { WorkoutLogLite } from "../types";

export function epley(loadKg: number, reps: number): number {
  if (loadKg <= 0 || reps <= 0) return 0;
  return loadKg * (1 + reps / 30);
}

export function brzycki(loadKg: number, reps: number): number {
  if (loadKg <= 0 || reps <= 0 || reps >= 37) return 0;
  return (loadKg * 36) / (37 - reps);
}

export function e1rm(loadKg: number, reps: number): number {
  if (loadKg <= 0 || reps <= 0) return 0;
  if (reps <= 4) return brzycki(loadKg, reps);
  return epley(loadKg, reps);
}

// Canon set-selection rule (08_SIX_PILLARS_ANALYTICS.md): the e1RM for an
// exercise comes from the heaviest qualifying set with RPE ≤ 9 (grinders at
// RPE 10 over-estimate true capacity). If no set has RPE ≤ 9 — or RPE is not
// recorded at all — fall back unconditionally to the heaviest set so a number
// is still produced. We rank candidate sets by e1RM, not raw load, so a
// higher-rep set that implies a bigger max wins.
const RPE_CAP = 9;

// Returns the best single-set e1RM per exercise name, honouring the RPE ≤ 9
// rule with an unconditional heaviest-set fallback. Names are matched
// case-insensitively.
export function bestE1rmByExercise(
  logs: ReadonlyArray<WorkoutLogLite>
): Map<string, { e1rm: number; loadKg: number; reps: number; at: Date }> {
  type Candidate = { e1rm: number; loadKg: number; reps: number; at: Date };
  const qualifying = new Map<string, Candidate>(); // RPE ≤ 9 (or RPE absent)
  const fallback = new Map<string, Candidate>(); // any set, used only if no qualifier
  for (const log of logs) {
    if (log.loadKg <= 0 || log.reps <= 0) continue;
    const est = e1rm(log.loadKg, log.reps);
    if (est <= 0) continue;
    const key = log.exerciseName.trim().toLowerCase();
    const candidate: Candidate = {
      e1rm: est,
      loadKg: log.loadKg,
      reps: log.reps,
      at: log.completedAt
    };
    const prevFallback = fallback.get(key);
    if (!prevFallback || est > prevFallback.e1rm) fallback.set(key, candidate);
    // A set qualifies when RPE is absent (null) or recorded at ≤ 9.
    if (log.rpe == null || log.rpe <= RPE_CAP) {
      const prevQ = qualifying.get(key);
      if (!prevQ || est > prevQ.e1rm) qualifying.set(key, candidate);
    }
  }
  const out = new Map<string, Candidate>();
  for (const [key, fb] of fallback) {
    out.set(key, qualifying.get(key) ?? fb);
  }
  return out;
}

// Linear regression slope of e1RM over time (kg / week) for the headline lift
// (the lift with the most sets in the window).
export function e1rmTrendSlopeKgPerWeek(
  logs: ReadonlyArray<WorkoutLogLite>,
  now: Date
): { slopeKgPerWeek: number; exercise: string | null; points: number } {
  if (logs.length === 0) return { slopeKgPerWeek: 0, exercise: null, points: 0 };
  const counts = new Map<string, number>();
  for (const l of logs) {
    const k = l.exerciseName.trim().toLowerCase();
    counts.set(k, (counts.get(k) ?? 0) + 1);
  }
  let headline: string | null = null;
  let max = 0;
  counts.forEach((v, k) => {
    if (v > max) {
      max = v;
      headline = k;
    }
  });
  if (!headline) return { slopeKgPerWeek: 0, exercise: null, points: 0 };
  const filtered = logs.filter((l) => l.exerciseName.trim().toLowerCase() === headline);
  const points = filtered.map((l) => {
    const weeksAgo = (now.getTime() - l.completedAt.getTime()) / (7 * 24 * 60 * 60 * 1000);
    return { x: -weeksAgo, y: e1rm(l.loadKg, l.reps) };
  });
  if (points.length < 2) return { slopeKgPerWeek: 0, exercise: headline, points: points.length };
  const n = points.length;
  const sumX = points.reduce((a, p) => a + p.x, 0);
  const sumY = points.reduce((a, p) => a + p.y, 0);
  const sumXY = points.reduce((a, p) => a + p.x * p.y, 0);
  const sumXX = points.reduce((a, p) => a + p.x * p.x, 0);
  const denom = n * sumXX - sumX * sumX;
  const slope = denom === 0 ? 0 : (n * sumXY - sumX * sumY) / denom;
  return { slopeKgPerWeek: slope, exercise: headline, points: n };
}
