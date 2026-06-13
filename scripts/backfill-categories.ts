/**
 * Backfills the new category metadata on existing Program and ExerciseLib rows
 * so the filter chips and gallery start full instead of empty.
 *
 * Run with:  npx tsx scripts/backfill-categories.ts
 */

import { db } from "../lib/db";

// ─────────────────────────────────────────────────────────────────────────────
// Programs — heuristic mapping by id/name. The seeded built-ins have known ids
// (novice-5x5, ppl-hyp, etc.) so we can hand-tune; anything else falls back to
// sensible defaults derived from the program's name.

type ProgMeta = { goal: string; level: string; sessionsPerWeek: number; summary: string };

const PROGRAM_OVERRIDES: Record<string, ProgMeta> = {
  "novice-5x5": {
    goal: "strength",
    level: "beginner",
    sessionsPerWeek: 3,
    summary: "Linear progression for the first 6 months. Squat, bench, deadlift, press, row."
  },
  "ppl-hyp": {
    goal: "hypertrophy",
    level: "intermediate",
    sessionsPerWeek: 6,
    summary: "Push / Pull / Legs × 2 for size. Higher reps, moderate intensity, lots of volume."
  },
  "upper-lower": {
    goal: "strength",
    level: "intermediate",
    sessionsPerWeek: 4,
    summary: "Classic 4-day split. Compound heavy days + hypertrophy accessory days."
  },
  "squat-focus": {
    goal: "power",
    level: "advanced",
    sessionsPerWeek: 4,
    summary: "Specialisation block. Squat 3×/wk with smart accessory work."
  },
  "hypertrophy-block": {
    goal: "hypertrophy",
    level: "intermediate",
    sessionsPerWeek: 4,
    summary: "8-week accumulation block. Sets in the 8–12 range, RPE 7–8."
  },
  "off-season-strength": {
    goal: "strength",
    level: "intermediate",
    sessionsPerWeek: 4,
    summary: "12 weeks of progressive overload. Foundation block before peaking."
  },
  "intro-barbell": {
    goal: "strength",
    level: "beginner",
    sessionsPerWeek: 3,
    summary: "Teaches the big four. Light loads, focus on movement quality."
  },
  "bench-spec": {
    goal: "power",
    level: "advanced",
    sessionsPerWeek: 4,
    summary: "Bench press specialisation. Three pressing days + targeted accessories."
  }
};

function defaultProgMeta(name: string): ProgMeta {
  const lower = name.toLowerCase();
  const goal =
    /hypertroph|build|size|mass/i.test(lower) ? "hypertrophy" :
    /power|peak|olympic|explos/i.test(lower) ? "power" :
    /endur|aerobic|marathon|5k|10k/i.test(lower) ? "endurance" :
    /condition|metcon|hiit/i.test(lower) ? "conditioning" :
    /mobil|recover|stretch/i.test(lower) ? "mobility" :
    /gpp|general|foundation|fitness/i.test(lower) ? "gpp" :
    "strength";
  const level =
    /novice|intro|beginner|starter/i.test(lower) ? "beginner" :
    /advanced|elite|peak|spec/i.test(lower) ? "advanced" :
    "intermediate";
  return {
    goal,
    level,
    sessionsPerWeek: 3,
    summary: ""
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Exercises — derive equipment + primaryMuscle + compound from existing
// muscle/equip/pattern free-text values.

function deriveEquipment(equip: string): string {
  const e = equip.toLowerCase();
  if (/barbell|bar\b/.test(e)) return "barbell";
  if (/dumbbell|db\b/.test(e)) return "dumbbell";
  if (/kettlebell|kb\b/.test(e)) return "kettlebell";
  if (/machine|hammer|smith|leg press/.test(e)) return "machine";
  if (/cable|pulley/.test(e)) return "cable";
  if (/bodyweight|none|—/.test(e)) return "bodyweight";
  if (/band|loop/.test(e)) return "band";
  return "other";
}

function derivePrimaryMuscle(muscle: string): string {
  const m = muscle.toLowerCase();
  if (/quad/.test(m)) return "quads";
  if (/hamstring|ham\b/.test(m)) return "hamstrings";
  if (/glute/.test(m)) return "glutes";
  if (/chest|pec/.test(m)) return "chest";
  if (/back|lat|rhomboid|trap/.test(m)) return "back";
  if (/shoulder|delt/.test(m)) return "shoulders";
  if (/arm|bicep|tricep|forearm/.test(m)) return "arms";
  if (/core|abs|oblique/.test(m)) return "core";
  return "full-body";
}

function deriveCompound(name: string, pattern: string): boolean {
  // Isolation cues by name
  if (/curl|raise|fly|kickback|extension|lateral|reverse fly|shrug|crunch/i.test(name)) {
    return false;
  }
  // Carry/Core/Cardio default compound
  if (pattern === "Carry" || pattern === "Core" || pattern === "Cardio") return true;
  // All else (Squat/Hinge/Push/Pull) → compound by default
  return true;
}

async function main() {
  console.log("Backfilling program categories...");
  const programs = await db.program.findMany();
  let progFixed = 0;
  for (const p of programs) {
    const meta = PROGRAM_OVERRIDES[p.id] ?? defaultProgMeta(p.name);
    if (
      (p.goal === "strength" && meta.goal !== "strength") ||
      (p.level === "intermediate" && meta.level !== "intermediate") ||
      (p.sessionsPerWeek === 3 && meta.sessionsPerWeek !== 3) ||
      (!p.summary && meta.summary) ||
      p.summary === ""
    ) {
      await db.program.update({
        where: { id: p.id },
        data: meta
      });
      progFixed++;
    }
  }
  console.log(`  updated ${progFixed} programs`);

  console.log("Backfilling exercise categories...");
  const exercises = await db.exerciseLib.findMany();
  let exFixed = 0;
  for (const e of exercises) {
    const equipment = deriveEquipment(e.equip);
    const primaryMuscle = derivePrimaryMuscle(e.muscle);
    const compound = deriveCompound(e.name, e.pattern);
    if (e.equipment !== equipment || e.primaryMuscle !== primaryMuscle || e.compound !== compound) {
      await db.exerciseLib.update({
        where: { id: e.id },
        data: { equipment, primaryMuscle, compound }
      });
      exFixed++;
    }
  }
  console.log(`  updated ${exFixed} exercises`);

  console.log("\n✅ Category backfill complete.");
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
