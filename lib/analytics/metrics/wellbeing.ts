// Wellbeing score from 28d of check-ins. Stress is inverted (higher stress
// hurts the score). 1-5 scale.

import type { CheckinLite, Tone } from "../types";

const DAY_MS = 24 * 60 * 60 * 1000;

export interface WellbeingResult {
  score: number;
  samples: number;
  tone: Tone;
  reason: string;
  enoughData: boolean;
}

function checkinScore(c: CheckinLite): number {
  const stressInv = 6 - c.stress;
  return (c.sleep + c.energy + stressInv + c.mood) / 4;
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
  const score = window.reduce((a, c) => a + checkinScore(c), 0) / window.length;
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
