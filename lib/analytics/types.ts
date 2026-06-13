// Public types for the analytics package. Kept I/O-free so it can be imported
// from server and client modules alike.

export type Tone = "good" | "warn" | "risk" | "muted" | "info";

export type Severity = "good" | "warn" | "risk";

export interface PillarTile {
  key: string;
  label: string;
  value: string;
  sub: string;
  tone: Tone;
}

export interface BriefDraft {
  text: string;
  severity: Severity;
  sourcePillar: string;
}

// Minimal shapes — we intentionally avoid importing Prisma types here so this
// file is safe to use from anywhere (including client components).
export interface WorkoutLogLite {
  id: string;
  clientId: string;
  programAssignmentId: string | null;
  weekIndex: number | null;
  dayIndex: number | null;
  blockIndex: number | null;
  completedAt: Date;
  exerciseName: string;
  sets: number;
  reps: number;
  loadKg: number;
  rpe: number | null;
  notes: string | null;
}

export interface CheckinLite {
  id: string;
  clientId: string;
  submittedAt: Date;
  sleep: number;
  energy: number;
  stress: number;
  soreness: number;
  mood: number;
  painFlag: boolean;
  painNote: string | null;
  reflection: string | null;
}

export interface ClientLite {
  id: string;
  coachId: string;
  name: string;
  disciplineId: string;
  bodyweight: number;
  bodyweightStart: number;
  bodyweightGoal: number;
  goal: string;
  bodyweightSeriesCsv: string;
  age: number | null;
  height: number | null;
}

export interface DisciplineLite {
  id: string;
  name: string;
  pillarsSpec: string;
  pillarsShort: string;
}

export interface AssignmentLite {
  id: string;
  programId: string;
  startedAt: Date;
  currentWeek: number;
  status: string;
  plannedSessionsPerWeek: number; // derived from ProgramWeek/Block counts
}

export interface PillarContext {
  client: ClientLite;
  discipline: DisciplineLite;
  workoutLogs: WorkoutLogLite[]; // last 90d, completedAt desc
  checkins: CheckinLite[]; // last 90d, submittedAt desc
  assignment: AssignmentLite | null;
  now: Date;
}

export interface PillarSpec {
  key: string;
  label: string;
  question: string;
}

export function parsePillarsSpec(spec: string): PillarSpec[] {
  if (!spec) return [];
  return spec
    .split(";")
    .map((triple) => {
      const [key, label, question] = triple.split("|");
      return { key: key ?? "", label: label ?? "", question: question ?? "" };
    })
    .filter((p) => p.key.length > 0);
}

export const TONE_PRIORITY: Record<Tone, number> = {
  risk: 4,
  warn: 3,
  muted: 2,
  info: 1,
  good: 0
};

export function worseTone(a: Tone, b: Tone): Tone {
  return TONE_PRIORITY[a] >= TONE_PRIORITY[b] ? a : b;
}

export function toneToSeverity(tone: Tone): Severity {
  if (tone === "risk") return "risk";
  if (tone === "warn") return "warn";
  return "good";
}

// — drilldown additions —
export type TimeRange = "4w" | "8w" | "12w" | "all";

export interface TrendPoint {
  // ISO date string for client-safe serialization (avoids Date across boundary)
  date: string;
  value: number;
  // optional context shown in tooltip — short string
  context?: string;
}

export type AnnotationKind = "pr" | "deload" | "flag" | "milestone" | "check-in";
export interface ChartAnnotation {
  date: string; // ISO
  kind: AnnotationKind;
  label: string; // e.g. "PR back squat 183kg"
}

export interface SessionRow {
  date: string; // ISO
  title: string; // "Lower 1" / "Easy run 8km" / "Sleep 7.5h"
  metric: string; // formatted metric contribution e.g. "sRPE 8 · 4 sets squat"
  href?: string; // optional link to underlying session detail
}

export interface ComparisonStat {
  label: string;
  current: string; // formatted current period value
  prior: string; // formatted prior period value
  deltaPct: number | null; // % change, null if N/A
  toneOnImprovement: Tone; // if current > prior, what tone? (e.g. for ACWR, increase = warn)
}

export interface InsightCopy {
  headline: string; // 1-line summary
  why: string[]; // 2-3 bullets of WHY metric is where it is
  whatToDo: string[]; // 2-3 actions (coach: levers; athlete: behavior tips)
}

export interface PillarDrilldownPayload {
  pillarKey: string;
  pillarLabel: string; // e.g. "Load (ACWR)"
  question: string; // e.g. "Is volume safe to ramp?"
  headlineValue: string; // e.g. "1.52"
  headlineTone: Tone;
  trendData: TrendPoint[]; // full data set (UI filters by time range client-side)
  bands?: { lo: number; hi: number; tone: Tone; label?: string }[]; // threshold bands for the chart
  annotations: ChartAnnotation[];
  unit?: string; // y-axis unit
  statTiles: { label: string; value: string; sub: string; tone: Tone }[];
  sessions: SessionRow[]; // last ~15
  comparison: ComparisonStat[]; // for Compare tab (last 4w vs prior 4w)
  insightsCoach: InsightCopy;
  insightsAthlete: InsightCopy;
}
