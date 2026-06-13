import "server-only";

import { db } from "@/lib/db";
import { getCachedContext, setCachedContext } from "./cache";
import type {
  AssignmentLite,
  CheckinLite,
  ClientLite,
  DisciplineLite,
  PillarContext,
  WorkoutLogLite
} from "./types";

const DAY_MS = 24 * 60 * 60 * 1000;

export async function loadAnalyticsContext(clientId: string): Promise<PillarContext> {
  const cached = getCachedContext(clientId);
  if (cached) return cached;

  const now = new Date();
  const since = new Date(now.getTime() - 90 * DAY_MS);

  const clientRow = await db.client.findUnique({
    where: { id: clientId },
    include: { discipline: true }
  });

  if (!clientRow) {
    throw new Error(`Client ${clientId} not found`);
  }

  const [logs, checkins, assignment] = await Promise.all([
    db.workoutLog.findMany({
      where: { clientId, completedAt: { gte: since } },
      orderBy: { completedAt: "desc" }
    }),
    db.checkin.findMany({
      where: { clientId, submittedAt: { gte: since } },
      orderBy: { submittedAt: "desc" }
    }),
    db.clientProgramAssignment.findFirst({
      where: { clientId, status: "ACTIVE" },
      orderBy: { startedAt: "desc" },
      include: {
        program: {
          include: {
            programWeeks: { include: { blocks: true }, orderBy: { weekIndex: "asc" } }
          }
        }
      }
    })
  ]);

  const client: ClientLite = {
    id: clientRow.id,
    coachId: clientRow.coachId,
    name: clientRow.name,
    disciplineId: clientRow.disciplineId,
    bodyweight: clientRow.bodyweight,
    bodyweightStart: clientRow.bodyweightStart,
    bodyweightGoal: clientRow.bodyweightGoal,
    goal: clientRow.goal,
    bodyweightSeriesCsv: clientRow.bodyweightSeriesCsv,
    age: clientRow.age,
    height: clientRow.height
  };

  const discipline: DisciplineLite = {
    id: clientRow.discipline.id,
    name: clientRow.discipline.name,
    pillarsSpec: clientRow.discipline.pillarsSpec,
    pillarsShort: clientRow.discipline.pillarsShort
  };

  const workoutLogs: WorkoutLogLite[] = logs.map((l) => ({
    id: l.id,
    clientId: l.clientId,
    programAssignmentId: l.programAssignmentId,
    weekIndex: l.weekIndex,
    dayIndex: l.dayIndex,
    blockIndex: l.blockIndex,
    completedAt: l.completedAt,
    exerciseName: l.exerciseName,
    sets: l.sets,
    reps: l.reps,
    loadKg: l.loadKg,
    rpe: l.rpe,
    notes: l.notes
  }));

  const checkinLites: CheckinLite[] = checkins.map((c) => ({
    id: c.id,
    clientId: c.clientId,
    submittedAt: c.submittedAt,
    sleep: c.sleep,
    energy: c.energy,
    stress: c.stress,
    soreness: c.soreness,
    mood: c.mood,
    painFlag: c.painFlag,
    painNote: c.painNote,
    reflection: c.reflection
  }));

  let assignmentLite: AssignmentLite | null = null;
  if (assignment) {
    // Planned sessions per week = avg distinct days-with-blocks across weeks.
    const weeks = assignment.program.programWeeks;
    let dayTotal = 0;
    let weekCount = 0;
    for (const w of weeks) {
      const days = new Set<number>();
      for (const b of w.blocks) days.add(b.dayIndex);
      if (days.size > 0) {
        dayTotal += days.size;
        weekCount += 1;
      }
    }
    const plannedSessionsPerWeek = weekCount > 0 ? dayTotal / weekCount : 3;
    assignmentLite = {
      id: assignment.id,
      programId: assignment.programId,
      startedAt: assignment.startedAt,
      currentWeek: assignment.currentWeek,
      status: assignment.status,
      plannedSessionsPerWeek
    };
  }

  const ctx: PillarContext = {
    client,
    discipline,
    workoutLogs,
    checkins: checkinLites,
    assignment: assignmentLite,
    now
  };

  setCachedContext(clientId, ctx);
  return ctx;
}

export interface ThreadContextLite {
  threadId: string;
  clientId: string;
  clientName: string;
  disciplineId: string;
  lastMessageFromClient: string | null;
  lastMessageFromCoach: string | null;
  unread: number;
  isCheckin: boolean;
}

export async function loadThreadContext(threadId: string): Promise<ThreadContextLite | null> {
  const thread = await db.thread.findUnique({
    where: { id: threadId },
    include: {
      client: true,
      messages: { orderBy: { createdAt: "desc" }, take: 20 }
    }
  });
  if (!thread) return null;
  const fromClient = thread.messages.find((m) => !m.fromMe) ?? null;
  const fromCoach = thread.messages.find((m) => m.fromMe) ?? null;
  return {
    threadId: thread.id,
    clientId: thread.clientId,
    clientName: thread.client.name,
    disciplineId: thread.client.disciplineId,
    lastMessageFromClient: fromClient?.text ?? null,
    lastMessageFromCoach: fromCoach?.text ?? null,
    unread: thread.unread,
    isCheckin: thread.checkin
  };
}

export async function loadCoachClientIds(coachId: string): Promise<string[]> {
  const rows = await db.client.findMany({ where: { coachId }, select: { id: true } });
  return rows.map((r) => r.id);
}
