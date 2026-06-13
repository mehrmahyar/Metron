// Server-side data loaders. Replaces lib/demo-data.ts for live pages.
// Keep the shape compatible with lib/types.ts so existing components keep working.
import "server-only";
import { db } from "./db";
import type {
  CalendarEvent,
  Client,
  Discipline,
  DisciplinePillarSpec,
  Exercise,
  Message,
  Priority,
  Program,
  Service,
  Thread
} from "./types";

const csvNums = (s?: string | null): number[] =>
  s
    ? s
        .split(",")
        .map((p) => Number(p.trim()))
        .filter((n) => Number.isFinite(n))
    : [];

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
