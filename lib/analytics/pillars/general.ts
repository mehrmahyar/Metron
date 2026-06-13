// General pillars: consistency, strength, cardio, sleep, mood, body

import type { PillarContext, PillarTile } from "../types";
import { parsePillarsSpec } from "../types";
import { consistency } from "../metrics/consistency";
import { bestE1rmByExercise } from "../metrics/e1rm";
import { bestVdot } from "../metrics/vdot";
import { bodyTrend } from "../metrics/bodycomp";

const ORDER = ["consistency", "strength", "cardio", "sleep", "mood", "body"] as const;
const DAY_MS = 24 * 60 * 60 * 1000;

export function compute(ctx: PillarContext): PillarTile[] {
  const labels = new Map(parsePillarsSpec(ctx.discipline.pillarsSpec).map((p) => [p.key, p.label]));
  const label = (key: string, fallback: string) => labels.get(key) ?? fallback;
  const tiles: Record<string, PillarTile> = {};

  const cons = consistency(ctx.workoutLogs, ctx.now);
  tiles.consistency = {
    key: "consistency",
    label: label("consistency", "Consistency"),
    value: cons.enoughData ? `${cons.sessionsPerWeek}/wk` : "—",
    sub: cons.reason,
    tone: cons.tone
  };

  const e1rms = bestE1rmByExercise(ctx.workoutLogs);
  const headline = ["squat", "deadlift", "bench"]
    .map((n) => ({ name: n, hit: e1rms.get(n) }))
    .find((x) => x.hit);
  if (headline?.hit) {
    tiles.strength = {
      key: "strength",
      label: label("strength", "Strength"),
      value: `${Math.round(headline.hit.e1rm)} kg`,
      sub: `Best ${headline.name}`,
      tone: "info"
    };
  } else {
    tiles.strength = {
      key: "strength",
      label: label("strength", "Strength"),
      value: "—",
      sub: "Log a heavy lift to track",
      tone: "muted"
    };
  }

  const v = bestVdot(ctx.workoutLogs);
  tiles.cardio = {
    key: "cardio",
    label: label("cardio", "Cardio"),
    value: v.enoughData ? `VDOT ${v.vdot}` : "—",
    sub: v.reason,
    tone: v.tone
  };

  const cutoff = ctx.now.getTime() - 28 * DAY_MS;
  const recent = ctx.checkins.filter((c) => c.submittedAt.getTime() >= cutoff);
  if (recent.length === 0) {
    tiles.sleep = {
      key: "sleep",
      label: label("sleep", "Sleep"),
      value: "—",
      sub: "No check-ins yet",
      tone: "muted"
    };
    tiles.mood = {
      key: "mood",
      label: label("mood", "Mood"),
      value: "—",
      sub: "No check-ins yet",
      tone: "muted"
    };
  } else {
    const sleepAvg = recent.reduce((a, c) => a + c.sleep, 0) / recent.length;
    const moodAvg = recent.reduce((a, c) => a + c.mood, 0) / recent.length;
    const sleepTone = sleepAvg >= 4 ? "good" : sleepAvg < 3 ? "risk" : "warn";
    const moodTone = moodAvg >= 4 ? "good" : moodAvg < 3 ? "risk" : "warn";
    tiles.sleep = {
      key: "sleep",
      label: label("sleep", "Sleep"),
      value: `${sleepAvg.toFixed(1)}/5`,
      sub: sleepTone === "good" ? "Sleeping well" : "Could be sleeping better",
      tone: sleepTone
    };
    tiles.mood = {
      key: "mood",
      label: label("mood", "Mood"),
      value: `${moodAvg.toFixed(1)}/5`,
      sub: moodTone === "good" ? "Positive mood" : "Mood dipping",
      tone: moodTone
    };
  }

  const bt = bodyTrend(ctx.client);
  tiles.body = {
    key: "body",
    label: label("body", "Body"),
    value: bt.enoughData ? `${bt.current.toFixed(1)} kg` : "—",
    sub: bt.reason,
    tone: bt.tone
  };

  return ORDER.map((k) => tiles[k]);
}
