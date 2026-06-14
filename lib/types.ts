export type PillarKey = "perf" | "onerm" | "load" | "adapt" | "precision" | "body";
export type Severity = "good" | "warn" | "risk" | "info" | "muted";

// One coaching discipline (strength, running, cycling, hyrox, …). See
// docs/DISCIPLINES.md for the philosophy. Pillar specs drive the labels and
// questions shown on a client's profile tiles.
export type DisciplinePillarSpec = {
  key: string;
  label: string; // full label, e.g. "Performance"
  short: string; // short label, e.g. "Perf"
  question: string;
};
export type Discipline = {
  id: string;
  name: string;
  short: string;
  description: string;
  color: string;
  pillars: DisciplinePillarSpec[]; // exactly 6
  metricKeys: string[];
  position: number;
};

export type ClientPillar = { value: string; tone: Severity; sub: string };
export type Client = {
  id: string;
  // Optional on the legacy demo-data shape; the DB loader always populates it
  // (defaulting to "strength" if a row pre-dates the multi-discipline schema).
  disciplineId?: string;
  name: string;
  programName: string;
  programWeek: number;
  programWeeks: number;
  primaryFlag: Severity;
  lastCheckin: string;
  squatE1RM: number;
  benchE1RM: number;
  deadliftE1RM: number;
  acwr: number;
  pei: number;
  bodyweight: number;
  bodyweightStart: number;
  bodyweightGoal: number;
  completion: number;
  goal: string;
  acwrTrend: number[];
  bodyweightSeries: number[];
  squatSeries: number[];
  // Legacy six-pillar shape (strength keys) — kept for back-compat with
  // existing components. Use `pillarsByKey` to render discipline-aware tiles.
  pillars: Record<PillarKey, ClientPillar>;
  // Populated by the DB loader (mirrors `pillars` keyed by the client's
  // discipline-specific pillar keys). Demo data may omit it.
  pillarsByKey?: Record<string, ClientPillar>;
  reflection?: string;
  painNote?: string;
  wellbeing: { sleep: number; energy: number; stress: number; soreness: number; mood: number };
};

export type Priority = {
  clientId: string;
  severity: Severity;
  flag: string;
  headline: string;
  detail: string;
  spark?: number[];
  since: string;
};

export type ProgramGoal =
  | "hypertrophy"
  | "strength"
  | "power"
  | "endurance"
  | "conditioning"
  | "mobility"
  | "gpp";

export type ProgramLevel = "beginner" | "intermediate" | "advanced";

export type Program = {
  id: string;
  name: string;
  weeks: number;
  assigned: number;
  sessions: number;
  last: string;
  draft?: boolean;
  builtIn?: boolean;
  isTemplate?: boolean;
  vol: number[];
  archived?: boolean;
  disciplineId?: string | null;
  goal?: ProgramGoal;
  level?: ProgramLevel;
  sessionsPerWeek?: number;
  summary?: string;
};

export type ExercisePattern = "Squat" | "Hinge" | "Push" | "Pull" | "Carry" | "Core" | "Cardio";

export type ExerciseEquipment =
  | "barbell"
  | "dumbbell"
  | "kettlebell"
  | "machine"
  | "cable"
  | "bodyweight"
  | "band"
  | "other";

export type ExerciseMuscle =
  | "quads"
  | "hamstrings"
  | "glutes"
  | "chest"
  | "back"
  | "shoulders"
  | "arms"
  | "core"
  | "full-body";

export type Exercise = {
  id: string;
  name: string;
  muscle: string;
  equip: string;
  pattern: ExercisePattern;
  usage: number;
  favorite?: boolean;
  disciplines?: string[];
  equipment?: ExerciseEquipment;
  primaryMuscle?: ExerciseMuscle;
  compound?: boolean;
};

export type CalendarEvent = {
  id: string;
  day: number; // 0 = Monday
  start: number; // hour, 24h
  duration: number; // hours
  title: string;
  sub?: string;
  color?: string;
  clientId?: string;
  kind: "session" | "check-in" | "booking" | "block";
  status?: "confirmed" | "pending" | "completed";
};

export type Service = {
  id: string;
  name: string;
  duration: number;
  price?: number;
  bookable: boolean;
  approval: boolean;
  weeklyCap?: number;
};

export type Thread = {
  id: string;
  clientId: string;
  lastMessage: string;
  lastFromMe: boolean;
  time: string;
  unread: number;
  pinned?: boolean;
  checkin?: boolean;
};

export type Message = {
  id: string;
  threadId: string;
  fromMe: boolean;
  text: string;
  time: string;
};

// ───────────────────────────────────────────────────────────────────
// Program tree — the structured contents of a Program. These mirror the
// Prisma models (Program → ProgramWeek → ProgramBlock → ProgramExercise)
// but are the wire/loader shape the program builder + workout logger read.
// dayIndex convention is 0=Mon … 6=Sun throughout.
// ───────────────────────────────────────────────────────────────────

// How a load value is interpreted across a prescription.
//   kg     — absolute kilograms (the default / fast path)
//   pct1rm — percentage of the client's current e1RM for the lift
//   rpe    — target rate of perceived exertion (1–10); load is athlete-selected
//   rir    — reps in reserve (≈ 10 − RPE); load is athlete-selected
export type LoadMode = "kg" | "pct1rm" | "rpe" | "rir";

// How a prescribed exercise renders.
//   straight — same reps × load across all sets (the default)
//   per_set  — per-set detail array drives the rows (pyramid / top-set+back-off / drop)
//   superset — grouped with siblings sharing a groupId; interleave by round
//   amrap    — as many reps/rounds as possible in a fixed window
//   emom     — every minute on the minute
export type PrescriptionScheme = "straight" | "per_set" | "superset" | "amrap" | "emom";

// One prescribed set when scheme = "per_set". Mirrors the parsed shape of the
// `setsJson` column. `reps` is the lower/fixed value; `repsMax` (when set) makes
// it a range. `load` is interpreted per the exercise's loadMode.
export type PrescribedSet = {
  reps: number;
  repsMax?: number;
  load?: number;
  rpe?: number;
  note?: string;
};

export type ProgramExerciseNode = {
  id: string;
  exerciseLibId: string | null;
  name: string;
  sets: number;
  reps: number;
  loadKg: number | null;
  rpe: number | null;
  restSec: number | null;
  notes: string | null;
  order: number;
  // ─── Richer prescription descriptors ───
  loadMode: LoadMode;
  repsMax: number | null; // upper bound of a rep range; null = fixed reps
  tempo: string | null; // e.g. "30X1" / "3-1-1-0"; null = unspecified
  scheme: PrescriptionScheme;
  groupId: string | null; // supersets: members share this
  groupOrder: number | null; // order within the superset (A1=0, A2=1…)
  purpose: string | null; // coach's client-facing "why this exercise" cue
  // Parsed `setsJson` (one entry per prescribed set, in order). Null = use the
  // flat sets/reps/loadKg fast path.
  prescribedSets: PrescribedSet[] | null;
};

export type ProgramBlockNode = {
  id: string;
  dayIndex: number; // 0=Mon … 6=Sun
  name: string;
  order: number;
  focus: string | null; // coach's session-level purpose; null = no cue
  exercises: ProgramExerciseNode[];
};

export type ProgramWeekNode = {
  id: string;
  weekIndex: number; // 1-based week number
  name: string;
  blocks: ProgramBlockNode[];
};

// Full program detail: the Program metadata plus its ordered week tree.
// Returned by lib/data.ts:getProgramDetail. `weeks` here is the structured
// array; the scalar week count lives on `weekCount` to avoid clashing with
// the flat Program.weeks field.
export type ProgramDetail = {
  id: string;
  coachId: string;
  name: string;
  disciplineId: string | null;
  weekCount: number; // Program.weeks scalar
  goal: ProgramGoal;
  level: ProgramLevel;
  sessionsPerWeek: number;
  summary: string;
  draft: boolean;
  builtIn: boolean;
  isTemplate: boolean;
  archived: boolean;
  weeks: ProgramWeekNode[];
};

// ───────────────────────────────────────────────────────────────────
// Today's session — what the client workout logger renders. Resolves the
// active assignment → the right week → today's block (or the next upcoming
// training day if today is a rest day). Each prescribed exercise carries a
// "ghost" of the client's most recent matching WorkoutLog.
// ───────────────────────────────────────────────────────────────────

export type LastPerformanceGhost = {
  sets: number;
  reps: number;
  loadKg: number;
  rpe: number | null;
  completedAt: string; // ISO timestamp
};

export type TodaysSessionExercise = {
  // ProgramExercise.id of the prescription (stable key for the logger).
  id: string;
  exerciseLibId: string | null;
  name: string;
  sets: number;
  reps: number;
  loadKg: number | null;
  rpe: number | null;
  restSec: number | null;
  notes: string | null;
  order: number;
  // ─── Richer prescription descriptors (mirrors ProgramExerciseNode) ───
  loadMode: LoadMode;
  repsMax: number | null;
  tempo: string | null;
  scheme: PrescriptionScheme;
  groupId: string | null;
  groupOrder: number | null;
  purpose: string | null;
  prescribedSets: PrescribedSet[] | null;
  // Most recent matching WorkoutLog for this client + exerciseName, or null.
  lastPerformance: LastPerformanceGhost | null;
};

export type TodaysSession = {
  clientId: string;
  assignmentId: string;
  programId: string;
  programName: string;
  disciplineId: string | null;
  currentWeek: number; // 1-based; the assignment's currentWeek
  weekIndex: number; // ProgramWeek.weekIndex the block was drawn from
  weekName: string;
  blockId: string;
  blockName: string;
  // The resolved block's session-level focus cue (ProgramBlock.focus); null = none.
  focus: string | null;
  dayIndex: number; // 0=Mon … 6=Sun of the resolved block
  // true → the resolved block is today's; false → today is a rest day and
  // this is the next training day this week, surfaced as "upcoming".
  isToday: boolean;
  todayDayIndex: number; // 0=Mon … 6=Sun for "now" (mapped from JS getDay)
  exercises: TodaysSessionExercise[];
};
