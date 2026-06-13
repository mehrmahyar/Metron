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
