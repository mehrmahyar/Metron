import { resolveAdaptation } from "../lib/content/adaptations";
import { categoryForKey } from "../lib/content/benefit-categories";

const cases: { label: string; input: Parameters<typeof resolveAdaptation>[0] }[] = [
  {
    label: "Showcase Back Squat (per_set, 5, strength, kg)",
    input: { scheme: "per_set", reps: 5, disciplineId: "strength", loadMode: "kg", exerciseName: "Back Squat" },
  },
  {
    label: "Runner's easy run",
    input: { disciplineId: "running", goal: "endurance", exerciseName: "Easy run", scheme: "straight" },
  },
  {
    label: "High-rep finisher (15 reps, drop)",
    input: { scheme: "drop", reps: 15, goal: "hypertrophy", exerciseName: "Cable fly", loadMode: "rpe" },
  },
  {
    label: "Explicit heavy single (1RM top, strength, %1rm)",
    input: { scheme: "top_backoff", reps: 1, goal: "strength", loadMode: "pct1rm", exerciseName: "Deadlift" },
  },
  {
    label: "Cyclist threshold intervals",
    input: { disciplineId: "cycling", goal: "endurance", scheme: "interval", exerciseName: "Bike intervals" },
  },
  {
    label: "Plank (isometric core)",
    input: { reps: 0, exerciseName: "Plank", disciplineId: "strength" },
  },
  {
    label: "Farmer carry",
    input: { exerciseName: "Farmer carry", reps: 8, disciplineId: "strength", loadMode: "kg" },
  },
  {
    label: "Empty input",
    input: {},
  },
  {
    label: "Moderate-rep compound (8 reps squat, kg) → muscle",
    input: { scheme: "straight", reps: 8, disciplineId: "strength", loadMode: "kg", exerciseName: "Back Squat" },
  },
  {
    label: "Explosive jump squat (power)",
    input: { goal: "power", reps: 3, exerciseName: "Jump squat", disciplineId: "strength" },
  },
  {
    label: "Heavy bench %1rm 3 reps (strength compound)",
    input: { scheme: "straight", reps: 3, goal: "strength", loadMode: "pct1rm", exerciseName: "Bench press" },
  },
  {
    label: "Back Squat per_set, 5 reps, explicit strength goal",
    input: { scheme: "per_set", reps: 5, goal: "strength", disciplineId: "strength", loadMode: "kg", exerciseName: "Back Squat" },
  },
];

for (const c of cases) {
  const note = resolveAdaptation(c.input);
  const cat = categoryForKey(note.key);
  console.log(
    `${c.label}\n   key=${note.key}  chip=${cat ? cat.label : "(suppressed)"}\n`,
  );
}
