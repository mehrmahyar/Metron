// FTP estimation. We don't have a power meter integration yet — we take the
// max sustained power seen in notes and assume it represents a 20-min effort
// (FTP ≈ 95% of 20-min best).

import type { WorkoutLogLite, Tone } from "../types";
import { parsePowerFromNotes, parseDurationMinFromNotes } from "./tss";

export interface FtpResult {
  ftp: number;
  tone: Tone;
  reason: string;
  enoughData: boolean;
}

export function estimateFtp(logs: ReadonlyArray<WorkoutLogLite>): FtpResult {
  let bestTwentyMin = 0;
  for (const l of logs) {
    const w = parsePowerFromNotes(l.notes);
    const min = parseDurationMinFromNotes(l.notes);
    if (w && min && min >= 15 && min <= 30 && w > bestTwentyMin) bestTwentyMin = w;
  }
  if (bestTwentyMin <= 0) {
    return { ftp: 0, tone: "muted", reason: "Not enough power data", enoughData: false };
  }
  const ftp = Math.round(bestTwentyMin * 0.95);
  return {
    ftp,
    tone: "info",
    reason: `Estimated from a ${bestTwentyMin}W test effort`,
    enoughData: true
  };
}
