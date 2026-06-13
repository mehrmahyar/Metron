/**
 * Populates Sarah Jones with a rich, realistic 12-week training history so the
 * pillar deep-dive pages render real charts/trends (not the "Not enough data"
 * empty state).
 *
 * Run with:  npx tsx scripts/seed-sarah-history.ts
 *
 * - Deletes Sarah's existing WorkoutLog + Checkin rows first (idempotent).
 * - Generates 12 weeks of training: 3 sessions/week (Mon squat, Wed bench, Fri
 *   deadlift), with progressive overload, an explicit deload at week 9, and
 *   two PRs (deadlift week 4, squat week 11).
 * - Generates 12 weekly check-ins with a realistic wellbeing arc.
 * - Updates Sarah's Client row CSV trend fields so the legacy components that
 *   read those (sparklines, body chart) reflect the new history.
 */

import { db } from "../lib/db";

const SARAH_ID = "sarah-jones";

// Helper: a date N days ago at noon local.
function daysAgo(n: number): Date {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(12, 0, 0, 0);
  return d;
}

// Anchor: today is week 13 (the current/active week). Week 1 was ~84 days ago.
// Week index in the loop = 1..12 (oldest → newest). Day offsets per week:
//   Mon  (day 0): -84 + (w-1)*7 + 0
//   Wed  (day 2): -84 + (w-1)*7 + 2
//   Fri  (day 4): -84 + (w-1)*7 + 4
function workoutDate(weekIndex: number, dayOfWeek: 0 | 2 | 4): Date {
  const daysBack = 12 * 7 - (weekIndex - 1) * 7 - dayOfWeek;
  return daysAgo(daysBack);
}

// Each week defines per-lift target sets/reps + a load percent of the working
// 1RM. We pick numbers that *progress* across weeks with a deload at week 9
// and two PRs. Numbers are realistic for an intermediate lifter.
type Plan = {
  squat: { sets: number; reps: number; load: number; rpe: number };
  bench: { sets: number; reps: number; load: number; rpe: number };
  deadlift: { sets: number; reps: number; load: number; rpe: number };
  // Optional PR overlay — replaces the working set on that lift for the week
  pr?: { lift: "squat" | "bench" | "deadlift"; load: number; reps: number };
};

const PLAN: Plan[] = [
  // Block 1 — hypertrophy (weeks 1-4) — accumulating volume, sets in 8-12 range, RPE 7-8
  { squat: { sets: 4, reps: 10, load: 130, rpe: 7 }, bench: { sets: 4, reps: 10, load: 92, rpe: 7 }, deadlift: { sets: 3, reps: 8, load: 160, rpe: 7 } },
  { squat: { sets: 4, reps: 10, load: 135, rpe: 7.5 }, bench: { sets: 4, reps: 10, load: 95, rpe: 7.5 }, deadlift: { sets: 3, reps: 8, load: 165, rpe: 7.5 } },
  { squat: { sets: 4, reps: 8, load: 142, rpe: 8 }, bench: { sets: 4, reps: 8, load: 100, rpe: 8 }, deadlift: { sets: 3, reps: 6, load: 175, rpe: 8 } },
  // Week 4 — PR on deadlift (185×5 — new 5RM)
  { squat: { sets: 4, reps: 8, load: 145, rpe: 8 }, bench: { sets: 4, reps: 8, load: 102, rpe: 8 }, deadlift: { sets: 1, reps: 5, load: 185, rpe: 9 }, pr: { lift: "deadlift", load: 185, reps: 5 } },
  // Block 2 — strength (weeks 5-8) — heavy sets of 3-5, RPE 7-9
  { squat: { sets: 4, reps: 5, load: 150, rpe: 8 }, bench: { sets: 4, reps: 5, load: 105, rpe: 8 }, deadlift: { sets: 3, reps: 5, load: 175, rpe: 8 } },
  { squat: { sets: 5, reps: 5, load: 155, rpe: 8 }, bench: { sets: 5, reps: 5, load: 107, rpe: 8 }, deadlift: { sets: 3, reps: 4, load: 180, rpe: 8.5 } },
  { squat: { sets: 5, reps: 3, load: 162, rpe: 8.5 }, bench: { sets: 5, reps: 3, load: 110, rpe: 8.5 }, deadlift: { sets: 3, reps: 3, load: 185, rpe: 9 } },
  { squat: { sets: 5, reps: 3, load: 168, rpe: 9 }, bench: { sets: 4, reps: 3, load: 112, rpe: 9 }, deadlift: { sets: 2, reps: 3, load: 190, rpe: 9 } },
  // Week 9 — deload (50% volume, RPE 6-7)
  { squat: { sets: 3, reps: 5, load: 120, rpe: 6 }, bench: { sets: 3, reps: 5, load: 85, rpe: 6 }, deadlift: { sets: 2, reps: 5, load: 140, rpe: 6 } },
  // Block 3 — peak (weeks 10-12) — low volume, high intensity, two PRs
  { squat: { sets: 4, reps: 2, load: 172, rpe: 8.5 }, bench: { sets: 4, reps: 2, load: 115, rpe: 8.5 }, deadlift: { sets: 3, reps: 2, load: 195, rpe: 9 } },
  // Week 11 — PR on squat (180×3 — new 3RM)
  { squat: { sets: 1, reps: 3, load: 180, rpe: 9.5 }, bench: { sets: 4, reps: 2, load: 117, rpe: 9 }, deadlift: { sets: 2, reps: 2, load: 200, rpe: 9 }, pr: { lift: "squat", load: 180, reps: 3 } },
  // Week 12 — peak/test week
  { squat: { sets: 3, reps: 3, load: 175, rpe: 9 }, bench: { sets: 3, reps: 3, load: 115, rpe: 9 }, deadlift: { sets: 2, reps: 3, load: 195, rpe: 9 } }
];

// Weekly wellbeing arc — early hypertrophy is calm, mid-block heavy is fatiguing,
// deload is bouncy, peak is fresh.
type Wellbeing = { sleep: number; energy: number; stress: number; soreness: number; mood: number; pain?: string };
const WELLBEING: Wellbeing[] = [
  { sleep: 4, energy: 4, stress: 2, soreness: 3, mood: 4 },
  { sleep: 4, energy: 4, stress: 2, soreness: 3, mood: 4 },
  { sleep: 4, energy: 4, stress: 2, soreness: 3, mood: 4 },
  { sleep: 4, energy: 5, stress: 2, soreness: 3, mood: 5 }, // PR week — high mood
  { sleep: 3, energy: 3, stress: 3, soreness: 4, mood: 4 },
  { sleep: 3, energy: 3, stress: 3, soreness: 4, mood: 3, pain: "Left knee, mild ache on deep squats. 2/10." },
  { sleep: 3, energy: 3, stress: 3, soreness: 4, mood: 3, pain: "Left knee still tender, especially on Fri deadlift. 3/10." },
  { sleep: 3, energy: 3, stress: 4, soreness: 5, mood: 3 }, // heaviest fatigue
  { sleep: 5, energy: 5, stress: 2, soreness: 2, mood: 5 }, // deload — fully recovered
  { sleep: 4, energy: 4, stress: 3, soreness: 3, mood: 4 },
  { sleep: 4, energy: 5, stress: 3, soreness: 3, mood: 5 }, // PR week
  { sleep: 4, energy: 4, stress: 3, soreness: 3, mood: 4 }
];

// Bodyweight: gentle cut from 70.0 → 67.5 kg, with realistic weekly noise.
const BODYWEIGHT: number[] = [70.0, 69.7, 69.5, 69.3, 69.0, 68.8, 68.7, 68.4, 68.6, 68.3, 67.9, 67.6];

async function main() {
  const sarah = await db.client.findUnique({ where: { id: SARAH_ID } });
  if (!sarah) {
    throw new Error(`Client ${SARAH_ID} not found. Run npm run db:seed first.`);
  }

  console.log(`Reseeding history for ${sarah.name}...`);

  // Clean slate — Sarah's old logs/checkins only.
  const delLogs = await db.workoutLog.deleteMany({ where: { clientId: SARAH_ID } });
  const delCheckins = await db.checkin.deleteMany({ where: { clientId: SARAH_ID } });
  console.log(`  cleared ${delLogs.count} logs · ${delCheckins.count} check-ins`);

  // Insert workouts: for each week × each lift, create one WorkoutLog row.
  // We collapse all "sets × reps" into one row per lift per session — that
  // matches how the analytics layer consumes the data (it doesn't need a row
  // per set; the `sets` field is the count).
  let logCount = 0;
  for (let w = 1; w <= 12; w++) {
    const plan = PLAN[w - 1];

    // Monday — squat session
    await db.workoutLog.create({
      data: {
        clientId: SARAH_ID,
        completedAt: workoutDate(w, 0),
        exerciseName: "Back squat",
        sets: plan.squat.sets,
        reps: plan.squat.reps,
        loadKg: plan.squat.load,
        rpe: plan.squat.rpe,
        weekIndex: w,
        dayIndex: 0,
        notes: plan.pr?.lift === "squat" ? `PR: ${plan.pr.load}kg × ${plan.pr.reps}` : null
      }
    });
    logCount++;

    // Wednesday — bench session
    await db.workoutLog.create({
      data: {
        clientId: SARAH_ID,
        completedAt: workoutDate(w, 2),
        exerciseName: "Bench press",
        sets: plan.bench.sets,
        reps: plan.bench.reps,
        loadKg: plan.bench.load,
        rpe: plan.bench.rpe,
        weekIndex: w,
        dayIndex: 2,
        notes: plan.pr?.lift === "bench" ? `PR: ${plan.pr.load}kg × ${plan.pr.reps}` : null
      }
    });
    logCount++;

    // Friday — deadlift session
    await db.workoutLog.create({
      data: {
        clientId: SARAH_ID,
        completedAt: workoutDate(w, 4),
        exerciseName: "Deadlift",
        sets: plan.deadlift.sets,
        reps: plan.deadlift.reps,
        loadKg: plan.deadlift.load,
        rpe: plan.deadlift.rpe,
        weekIndex: w,
        dayIndex: 4,
        notes: plan.pr?.lift === "deadlift" ? `PR: ${plan.pr.load}kg × ${plan.pr.reps}` : null
      }
    });
    logCount++;
  }
  console.log(`  inserted ${logCount} workout logs`);

  // Insert weekly check-ins — submitted each Sunday evening.
  let checkinCount = 0;
  for (let w = 1; w <= 12; w++) {
    const wb = WELLBEING[w - 1];
    // Sunday is dayOfWeek 6 in our calendar — actually relative to the week,
    // we submit on the Sunday AFTER Friday's session: daysBack = 12*7 - w*7 + 1
    const daysBack = 12 * 7 - w * 7 + 1;
    const submittedAt = daysAgo(daysBack);
    submittedAt.setHours(20, 42, 0, 0);

    await db.checkin.create({
      data: {
        clientId: SARAH_ID,
        submittedAt,
        sleep: wb.sleep,
        energy: wb.energy,
        stress: wb.stress,
        soreness: wb.soreness,
        mood: wb.mood,
        painFlag: !!wb.pain,
        painNote: wb.pain ?? null,
        reflection:
          w === 4
            ? "Pulled 185×5 today. Felt fast off the floor."
            : w === 9
              ? "Deload week felt great — back to baseline."
              : w === 11
                ? "Hit 180×3 squat. New 3RM!"
                : null
      }
    });
    checkinCount++;
  }
  console.log(`  inserted ${checkinCount} check-ins`);

  // Update Sarah's Client row CSV fields so the legacy sparklines + body
  // chart pick up the new trend immediately (without needing to re-run the
  // pillar compute).
  // squatSeries → weekly best squat load (intersection of progression + PR)
  const squatSeries = PLAN.map((p) =>
    p.pr?.lift === "squat" ? Math.max(p.pr.load, p.squat.load) : p.squat.load
  );
  // acwrTrend → simulated weekly ACWR ratio: rises through accumulation,
  // peaks late, dips at deload.
  const acwrTrend = [0.85, 0.92, 1.05, 1.12, 1.18, 1.28, 1.35, 1.48, 0.72, 1.05, 1.18, 1.22];
  const bodyweightSeries = BODYWEIGHT;

  await db.client.update({
    where: { id: SARAH_ID },
    data: {
      squatE1RM: 183, // 180×3 ≈ 196 Brzycki / 198 Epley; we keep a conservative 1RM est
      benchE1RM: 122,
      deadliftE1RM: 213,
      acwr: 1.22,
      pei: 3.4,
      bodyweight: bodyweightSeries[bodyweightSeries.length - 1],
      bodyweightStart: bodyweightSeries[0],
      bodyweightGoal: 67.0,
      bodyweightSeriesCsv: bodyweightSeries.join(","),
      acwrTrendCsv: acwrTrend.join(","),
      squatSeriesCsv: squatSeries.join(","),
      programWeek: 12,
      programWeeks: 12,
      programName: "Hypertrophy + strength block",
      lastCheckin: "Sun",
      goal: "Pull 200kg, hit a 200kg squat"
    }
  });
  console.log(`  updated Sarah's client row (e1RMs, ACWR trend, bodyweight series)`);

  console.log("\n✅ Sarah Jones now has a rich 12-week history.");
  console.log("   - 36 workout logs (Mon squat · Wed bench · Fri deadlift)");
  console.log("   - 12 weekly check-ins (sleep/energy/stress/soreness/mood)");
  console.log("   - 2 PRs (deadlift wk 4 · squat wk 11) · 1 deload (wk 9)");
  console.log("   - Bodyweight 70.0 → 67.6 kg cut");
  console.log("\nOpen /coach/clients/sarah-jones/analytics/<pillar> to see live charts.");
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
