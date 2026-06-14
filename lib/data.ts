// Server-side data loaders. Replaces lib/demo-data.ts for live pages.
// Keep the shape compatible with lib/types.ts so existing components keep working.
import "server-only";
import { db } from "./db";
import { resolveAdaptation } from "./content/adaptations";
import { topCategoryIds, type BenefitCategoryKey } from "./content/benefit-categories";
import type {
  CalendarEvent,
  Client,
  Discipline,
  DisciplinePillarSpec,
  Exercise,
  LoadMode,
  Message,
  PrescribedSet,
  PrescriptionScheme,
  Priority,
  Program,
  ProgramDetail,
  ProgramGoal,
  ProgramLevel,
  Service,
  Thread,
  TodaysSession,
  TodaysSessionExercise
} from "./types";

const csvNums = (s?: string | null): number[] =>
  s
    ? s
        .split(",")
        .map((p) => Number(p.trim()))
        .filter((n) => Number.isFinite(n))
    : [];

// Parse a ProgramExercise.setsJson column into PrescribedSet[]. Returns null on
// absent or malformed JSON (defensive: a bad row must never crash a loader).
// Each entry keeps only the recognised, finite-numeric fields.
function parsePrescribedSets(raw: string | null | undefined): PrescribedSet[] | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    const sets: PrescribedSet[] = [];
    for (const item of parsed) {
      if (!item || typeof item !== "object") continue;
      const o = item as Record<string, unknown>;
      const reps = typeof o.reps === "number" && Number.isFinite(o.reps) ? o.reps : null;
      if (reps == null) continue; // reps is the one required field per set
      const set: PrescribedSet = { reps };
      if (typeof o.repsMax === "number" && Number.isFinite(o.repsMax)) set.repsMax = o.repsMax;
      if (typeof o.load === "number" && Number.isFinite(o.load)) set.load = o.load;
      if (typeof o.rpe === "number" && Number.isFinite(o.rpe)) set.rpe = o.rpe;
      if (typeof o.note === "string" && o.note.trim()) set.note = o.note;
      sets.push(set);
    }
    return sets.length ? sets : null;
  } catch {
    return null;
  }
}

const muted = { value: "—" as const, tone: "muted" as const, sub: "" };

const toClient = (
  c: Awaited<ReturnType<typeof db.client.findFirst>> & { pillars?: Array<Awaited<ReturnType<typeof db.pillar.findFirst>>> }
): Client => {
  if (!c) throw new Error("client missing");
  const pillarMap: Record<string, Client["pillars"]["perf"]> = Object.fromEntries(
    (c.pillars ?? []).map((p: any) => [
      p.key,
      { value: p.value, tone: p.tone as Client["pillars"]["perf"]["tone"], sub: p.sub }
    ])
  );
  // Always populate the legacy strength keys so the older tiles keep working,
  // and also expose the raw `pillarsByKey` map so discipline-aware components
  // can look up whatever keys the client's discipline uses.
  return {
    id: c.id,
    disciplineId: c.disciplineId ?? "strength",
    name: c.name,
    programName: c.programName,
    programWeek: c.programWeek,
    programWeeks: c.programWeeks,
    primaryFlag: c.primaryFlag as Client["primaryFlag"],
    lastCheckin: c.lastCheckin,
    squatE1RM: c.squatE1RM,
    benchE1RM: c.benchE1RM,
    deadliftE1RM: c.deadliftE1RM,
    acwr: c.acwr,
    pei: c.pei,
    bodyweight: c.bodyweight,
    bodyweightStart: c.bodyweightStart,
    bodyweightGoal: c.bodyweightGoal,
    completion: c.completion,
    goal: c.goal,
    acwrTrend: csvNums(c.acwrTrendCsv),
    bodyweightSeries: csvNums(c.bodyweightSeriesCsv),
    squatSeries: csvNums(c.squatSeriesCsv),
    pillars: {
      perf: pillarMap["perf"] ?? muted,
      onerm: pillarMap["onerm"] ?? muted,
      load: pillarMap["load"] ?? muted,
      adapt: pillarMap["adapt"] ?? muted,
      precision: pillarMap["precision"] ?? muted,
      body: pillarMap["body"] ?? muted
    },
    pillarsByKey: pillarMap,
    reflection: c.reflection ?? undefined,
    painNote: c.painNote ?? undefined,
    wellbeing: {
      sleep: c.sleep,
      energy: c.energy,
      stress: c.stress,
      soreness: c.soreness,
      mood: c.mood
    }
  };
};

export async function getClients(filters?: { disciplineId?: string }): Promise<Client[]> {
  const rows = await db.client.findMany({
    where: filters?.disciplineId ? { disciplineId: filters.disciplineId } : undefined,
    include: { pillars: true },
    orderBy: { name: "asc" }
  });
  return rows.map((r) => toClient(r as any));
}

export async function getClient(id: string): Promise<Client | null> {
  const row = await db.client.findUnique({ where: { id }, include: { pillars: true } });
  if (!row) return null;
  return toClient(row as any);
}

// ───────────────────────────────────────────────────────────────────
// Discipline loaders
// ───────────────────────────────────────────────────────────────────

function parsePillarsSpec(spec: string, shortsCsv: string): DisciplinePillarSpec[] {
  const shorts = shortsCsv
    ? shortsCsv.split(";").map((s) => s.trim())
    : [];
  return spec
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s, i) => {
      const [key, label, question] = s.split("|");
      const fallbackShort = (label ?? key ?? "").slice(0, 5);
      return {
        key: key ?? "",
        label: label ?? key ?? "",
        short: shorts[i] || fallbackShort,
        question: question ?? ""
      };
    });
}

const toDiscipline = (d: Awaited<ReturnType<typeof db.discipline.findFirst>>): Discipline => {
  if (!d) throw new Error("discipline missing");
  return {
    id: d.id,
    name: d.name,
    short: d.short,
    description: d.description,
    color: d.color,
    pillars: parsePillarsSpec(d.pillarsSpec, d.pillarsShort ?? ""),
    metricKeys: d.metricKeys.split(",").map((s) => s.trim()).filter(Boolean),
    position: d.position
  };
};

export async function getDisciplines(): Promise<Discipline[]> {
  const rows = await db.discipline.findMany({ orderBy: { position: "asc" } });
  return rows.map(toDiscipline);
}

export async function getDiscipline(id: string): Promise<Discipline | null> {
  const row = await db.discipline.findUnique({ where: { id } });
  return row ? toDiscipline(row) : null;
}

// Convenience: load a client together with their discipline definition.
export async function getClientWithDiscipline(
  id: string
): Promise<{ client: Client; discipline: Discipline } | null> {
  const client = await getClient(id);
  if (!client) return null;
  const discipline = (await getDiscipline(client.disciplineId ?? "strength")) ?? (await getDiscipline("strength"));
  if (!discipline) return null;
  return { client, discipline };
}

export async function getPriorities(filters?: { coachId?: string }): Promise<Priority[]> {
  const rows = await db.priority.findMany({
    where: filters?.coachId ? { client: { coachId: filters.coachId } } : undefined
  });
  return rows.map((p) => ({
    clientId: p.clientId,
    severity: p.severity as Priority["severity"],
    flag: p.flag,
    headline: p.headline,
    detail: p.detail,
    spark: p.sparkCsv ? csvNums(p.sparkCsv) : undefined,
    since: p.since
  }));
}

export async function getPrograms(filters?: { disciplineId?: string; coachId?: string }): Promise<Program[]> {
  const where: Record<string, unknown> = {};
  if (filters?.disciplineId) {
    where.OR = [{ disciplineId: filters.disciplineId }, { disciplineId: null }];
  }
  if (filters?.coachId) where.coachId = filters.coachId;
  const rows = await db.program.findMany({ where });
  return rows.map((p) => ({
    id: p.id,
    name: p.name,
    weeks: p.weeks,
    assigned: p.assigned,
    sessions: p.sessions,
    last: p.last,
    draft: p.draft || undefined,
    builtIn: p.builtIn || undefined,
    isTemplate: p.isTemplate || undefined,
    archived: p.archived || undefined,
    vol: csvNums(p.volCsv),
    disciplineId: p.disciplineId ?? null,
    goal: p.goal as Program["goal"],
    level: p.level as Program["level"],
    sessionsPerWeek: p.sessionsPerWeek,
    summary: p.summary
  }));
}

export async function getExercises(filters?: { disciplineId?: string }): Promise<Exercise[]> {
  const rows = await db.exerciseLib.findMany();
  return rows
    .map((e) => ({
      id: e.id,
      name: e.name,
      muscle: e.muscle,
      equip: e.equip,
      pattern: e.pattern as Exercise["pattern"],
      usage: e.usage,
      favorite: e.favorite || undefined,
      disciplines: e.disciplinesCsv
        ? e.disciplinesCsv.split(",").map((s) => s.trim()).filter(Boolean)
        : [],
      equipment: e.equipment as Exercise["equipment"],
      primaryMuscle: e.primaryMuscle as Exercise["primaryMuscle"],
      compound: e.compound
    }))
    .filter((e) => {
      if (!filters?.disciplineId) return true;
      // No tags = general → always include. Otherwise must match.
      return e.disciplines.length === 0 || e.disciplines.includes(filters.disciplineId);
    });
}

export async function getCalendar(coachId?: string): Promise<CalendarEvent[]> {
  const rows = await db.calendarEvent.findMany({
    where: coachId ? { coachId } : undefined
  });
  // DB stores start/duration in minutes; the CalendarEvent type is fractional
  // hours for back-compat with the existing components and demo-data.
  return rows.map((e) => ({
    id: e.id,
    day: e.day,
    start: e.start / 60,
    duration: e.duration / 60,
    title: e.title,
    sub: e.sub ?? undefined,
    color: e.color ?? undefined,
    clientId: e.clientId ?? undefined,
    kind: e.kind as CalendarEvent["kind"],
    status: (e.status as CalendarEvent["status"]) ?? undefined
  }));
}

export async function getServices(filters?: { coachId?: string }): Promise<Service[]> {
  const rows = await db.service.findMany({
    where: filters?.coachId ? { coachId: filters.coachId } : undefined
  });
  return rows.map((s) => ({
    id: s.id,
    name: s.name,
    duration: s.duration,
    price: s.price ?? undefined,
    bookable: s.bookable,
    approval: s.approval,
    weeklyCap: s.weeklyCap ?? undefined
  }));
}

export async function getThreads(filters?: { coachId?: string }): Promise<Thread[]> {
  const rows = await db.thread.findMany({
    where: filters?.coachId ? { client: { coachId: filters.coachId } } : undefined
  });
  return rows.map((t) => ({
    id: t.id,
    clientId: t.clientId,
    lastMessage: t.lastMessage,
    lastFromMe: t.lastFromMe,
    time: t.time,
    unread: t.unread,
    pinned: t.pinned || undefined,
    checkin: t.checkin || undefined
  }));
}

export async function getThread(id: string): Promise<Thread | null> {
  const t = await db.thread.findUnique({ where: { id } });
  if (!t) return null;
  return {
    id: t.id,
    clientId: t.clientId,
    lastMessage: t.lastMessage,
    lastFromMe: t.lastFromMe,
    time: t.time,
    unread: t.unread,
    pinned: t.pinned || undefined,
    checkin: t.checkin || undefined
  };
}

export async function getThreadMessages(threadId: string): Promise<Message[]> {
  const rows = await db.message.findMany({
    where: { threadId },
    orderBy: { createdAt: "asc" }
  });
  return rows.map((m) => ({
    id: m.id,
    threadId: m.threadId,
    fromMe: m.fromMe,
    text: m.text,
    time: m.time
  }));
}

// ───────────────────────────────────────────────────────────────────
// Program tree + today's session
// dayIndex convention is 0=Mon … 6=Sun everywhere below.
// ───────────────────────────────────────────────────────────────────

// Map JS Date.getDay() (0=Sun … 6=Sat) to the schema's 0=Mon … 6=Sun.
function jsDayToSchemaDay(jsDay: number): number {
  return (jsDay + 6) % 7;
}

// Load a program with its full ordered tree:
//   weeks[] (by weekIndex) → blocks[] (by dayIndex, then order)
//     → exercises[] (by order).
// Returns null if not found. Pass `coachId` to scope to an owner (returns
// null if the program belongs to a different coach); ownership is otherwise
// the caller's responsibility.
export async function getProgramDetail(
  programId: string,
  coachId?: string
): Promise<ProgramDetail | null> {
  const program = await db.program.findUnique({
    where: { id: programId },
    include: {
      programWeeks: {
        orderBy: { weekIndex: "asc" },
        include: {
          blocks: {
            orderBy: [{ dayIndex: "asc" }, { order: "asc" }],
            include: { exercises: { orderBy: { order: "asc" } } }
          }
        }
      }
    }
  });
  if (!program) return null;
  if (coachId && program.coachId !== coachId) return null;

  return {
    id: program.id,
    coachId: program.coachId,
    name: program.name,
    disciplineId: program.disciplineId ?? null,
    weekCount: program.weeks,
    goal: program.goal as ProgramGoal,
    level: program.level as ProgramLevel,
    sessionsPerWeek: program.sessionsPerWeek,
    summary: program.summary,
    draft: program.draft,
    builtIn: program.builtIn,
    isTemplate: program.isTemplate,
    archived: program.archived,
    weeks: program.programWeeks.map((w) => ({
      id: w.id,
      weekIndex: w.weekIndex,
      name: w.name,
      blocks: w.blocks.map((b) => ({
        id: b.id,
        dayIndex: b.dayIndex,
        name: b.name,
        order: b.order,
        focus: b.focus ?? null,
        exercises: b.exercises.map((e) => ({
          id: e.id,
          exerciseLibId: e.exerciseLibId ?? null,
          name: e.name,
          sets: e.sets,
          reps: e.reps,
          loadKg: e.loadKg ?? null,
          rpe: e.rpe ?? null,
          restSec: e.restSec ?? null,
          notes: e.notes ?? null,
          order: e.order,
          loadMode: e.loadMode as LoadMode,
          repsMax: e.repsMax ?? null,
          tempo: e.tempo ?? null,
          scheme: e.scheme as PrescriptionScheme,
          groupId: e.groupId ?? null,
          groupOrder: e.groupOrder ?? null,
          purpose: e.purpose ?? null,
          prescribedSets: parsePrescribedSets(e.setsJson)
        }))
      }))
    }))
  };
}

// Resolve the client's ACTIVE assignment → its program → the week matching
// the assignment's `currentWeek` → today's block(s). If today is a rest day,
// fall forward to the next training day THIS WEEK (flagged isToday=false) so
// the logger always has something to render. Each prescribed exercise gets a
// last-performance ghost: the most recent matching WorkoutLog for the client.
// Returns null only when there is no active assignment.
export async function getTodaysSession(clientId: string): Promise<TodaysSession | null> {
  const assignment = await db.clientProgramAssignment.findFirst({
    where: { clientId, status: "ACTIVE" },
    orderBy: { startedAt: "desc" },
    include: { program: true }
  });
  if (!assignment) return null;

  const todaySchemaDay = jsDayToSchemaDay(new Date().getDay());

  // Resolve the right week. `currentWeek` is 1-based. Prefer an exact
  // weekIndex match; if the program doesn't have that week (e.g. currentWeek
  // overran a short program), clamp to the highest available week so the
  // logger still resolves. Returns null if the program has no weeks at all.
  const weeks = await db.programWeek.findMany({
    where: { programId: assignment.programId },
    orderBy: { weekIndex: "asc" },
    include: {
      blocks: {
        orderBy: [{ dayIndex: "asc" }, { order: "asc" }],
        include: { exercises: { orderBy: { order: "asc" } } }
      }
    }
  });
  if (weeks.length === 0) return null;

  const week =
    weeks.find((w) => w.weekIndex === assignment.currentWeek) ?? weeks[weeks.length - 1];

  // Group this week's blocks by day. A day may hold multiple blocks; the
  // logger consumes one block at a time, so today resolves to the first
  // block (lowest `order`) on the target day. Blocks are already sorted by
  // dayIndex then order.
  const todaysBlocks = week.blocks.filter((b) => b.dayIndex === todaySchemaDay);

  let block: (typeof week.blocks)[number] | null = todaysBlocks[0] ?? null;
  let isToday = block != null;

  if (!block) {
    // Rest day → next training day later this week (strictly after today).
    block = week.blocks.find((b) => b.dayIndex > todaySchemaDay) ?? null;
    // Nothing left this week → wrap to the earliest block in the week so the
    // logger is never empty when the program has any content.
    if (!block) block = week.blocks[0] ?? null;
    isToday = false;
  }
  if (!block) return null; // week exists but has no blocks

  // Attach last-performance ghosts. Batch-fetch the most recent matching log
  // per exercise name for this client in one query, then map.
  const names = Array.from(new Set(block.exercises.map((e) => e.name)));
  const recentLogs = names.length
    ? await db.workoutLog.findMany({
        where: { clientId, exerciseName: { in: names } },
        orderBy: { completedAt: "desc" }
      })
    : [];
  const ghostByName = new Map<string, (typeof recentLogs)[number]>();
  for (const log of recentLogs) {
    if (!ghostByName.has(log.exerciseName)) ghostByName.set(log.exerciseName, log);
  }

  const exercises: TodaysSessionExercise[] = block.exercises.map((e) => {
    const ghost = ghostByName.get(e.name);
    return {
      id: e.id,
      exerciseLibId: e.exerciseLibId ?? null,
      name: e.name,
      sets: e.sets,
      reps: e.reps,
      loadKg: e.loadKg ?? null,
      rpe: e.rpe ?? null,
      restSec: e.restSec ?? null,
      notes: e.notes ?? null,
      order: e.order,
      loadMode: e.loadMode as LoadMode,
      repsMax: e.repsMax ?? null,
      tempo: e.tempo ?? null,
      scheme: e.scheme as PrescriptionScheme,
      groupId: e.groupId ?? null,
      groupOrder: e.groupOrder ?? null,
      purpose: e.purpose ?? null,
      prescribedSets: parsePrescribedSets(e.setsJson),
      lastPerformance: ghost
        ? {
            sets: ghost.sets,
            reps: ghost.reps,
            loadKg: ghost.loadKg,
            rpe: ghost.rpe ?? null,
            completedAt: ghost.completedAt.toISOString()
          }
        : null
    };
  });

  return {
    clientId,
    assignmentId: assignment.id,
    programId: assignment.programId,
    programName: assignment.program.name,
    disciplineId: assignment.program.disciplineId ?? null,
    currentWeek: assignment.currentWeek,
    weekIndex: week.weekIndex,
    weekName: week.name,
    blockId: block.id,
    blockName: block.name,
    focus: block.focus ?? null,
    dayIndex: block.dayIndex,
    isToday,
    todayDayIndex: todaySchemaDay,
    exercises
  };
}

// Top benefit categories the client's ACTIVE program builds overall — resolved
// across every prescribed exercise, deduped + ranked. Powers the "What this
// program builds" bar on the client home. Returns [] with no active assignment.
export async function getAssignedProgramBenefits(
  clientId: string
): Promise<BenefitCategoryKey[]> {
  const assignment = await db.clientProgramAssignment.findFirst({
    where: { clientId, status: "ACTIVE" },
    orderBy: { startedAt: "desc" }
  });
  if (!assignment) return [];
  const client = await db.client.findUnique({
    where: { id: clientId },
    select: { disciplineId: true }
  });
  const exercises = await db.programExercise.findMany({
    where: { block: { week: { programId: assignment.programId } } },
    select: { name: true, scheme: true, reps: true, repsMax: true, loadMode: true },
    orderBy: { order: "asc" }
  });
  const noteKeys = exercises.map(
    (ex) =>
      resolveAdaptation({
        exerciseName: ex.name,
        disciplineId: client?.disciplineId ?? null,
        scheme: ex.scheme,
        reps: ex.reps,
        repsMax: ex.repsMax,
        loadMode: ex.loadMode
      }).key
  );
  return topCategoryIds(noteKeys, 6);
}
