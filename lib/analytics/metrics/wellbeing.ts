// Wellbeing / readiness from check-in sliders. Stress is inverted (higher
// stress hurts the score). Sliders are on a 1–5 scale.
//
// Soreness is deliberately EXCLUDED from the readiness average: it is a
// downstream consequence of training load, so folding it in double-counts the
// thing load metrics already measure and makes a hard session look like poor
// recovery. The defensible 4-item model is sleep + energy + mood (positive)
// and stress (inverted). Soreness is still surfaced descriptively elsewhere.
//
// This file is the single source of truth for the readiness computation. Both
// the per-check-in score and the aggregate `wellbeing` window flow through
// `readinessMean5`, so the client portal and the coach engine can never diverge.

import type { CheckinLite, Tone } from "../types";

const DAY_MS = 24 * 60 * 60 * 1000;

// The four inputs that compose readiness, all on the 1–5 slider scale.
export interface ReadinessInput {
  sleep: number;
  energy: number;
  stress: number;
  mood: number;
}

// Mean of the four readiness items on the native 1–5 scale. Stress is
// inverted (6 − stress) so that, like the others, higher = more ready.
// Exported so weekly trend aggregation reuses the exact same 4-item formula.
export function readinessMean5(input: ReadinessInput): number {
  const stressInv = 6 - input.stress;
  return (input.sleep + input.energy + stressInv + input.mood) / 4;
}

// 1–5 sliders → 0–100 readiness. Higher = more ready. stress is inverted.
// Soreness is intentionally not an input (see file header).
export function readinessScore(input: {
  sleep: number;
  energy: number;
  stress: number;
  mood: number;
}): number {
  const raw5 = readinessMean5(input);
  // Map the 1–5 mean onto 0–100. A perfect 5 → 100, a floor of 1 → 0.
  const pct = ((raw5 - 1) / 4) * 100;
  return Math.max(0, Math.min(100, Math.round(pct)));
}

export interface WellbeingResult {
  score: number; // mean readiness on the 1–5 scale
  samples: number;
  tone: Tone;
  reason: string;
  enoughData: boolean;
}

export function wellbeing(
  checkins: ReadonlyArray<CheckinLite>,
  now: Date
): WellbeingResult {
  const cutoff = now.getTime() - 28 * DAY_MS;
  const window = checkins.filter((c) => c.submittedAt.getTime() >= cutoff);
  if (window.length === 0) {
    return {
      score: 0,
      samples: 0,
      tone: "muted",
      reason: "No check-ins in the last 28 days",
      enoughData: false
    };
  }
  const score = window.reduce((a, c) => a + readinessMean5(c), 0) / window.length;
  let tone: Tone = "warn";
  let reason = "Wellbeing holding mid-range";
  if (score >= 4) {
    tone = "good";
    reason = "Recovery markers strong";
  } else if (score < 3) {
    tone = "risk";
    reason = "Wellbeing low — investigate sleep or stress";
  }
  return { score, samples: window.length, tone, reason, enoughData: true };
}
