import { redirect } from "next/navigation";
import { TopHeader } from "@/components/ui";
import { getSession } from "@/lib/auth";
import { getCalendar } from "@/lib/data";
import { db } from "@/lib/db";
import { AgendaList, type AgendaEvent } from "./agenda-list";

export const dynamic = "force-dynamic";

const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function weekStartMonday(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  const dow = (x.getDay() + 6) % 7;
  x.setDate(x.getDate() - dow);
  return x;
}

function dayLabel(weekStart: Date, dayIndex: number, todayIdx: number): string {
  const d = new Date(weekStart);
  d.setDate(weekStart.getDate() + dayIndex);
  const dn = DAY_NAMES[dayIndex];
  const mm = d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  return dayIndex === todayIdx ? `Today · ${dn} ${mm}` : `${dn} ${mm}`;
}

export default async function CalendarAgendaPage() {
  const session = await getSession();
  if (!session || session.role !== "COACH" || !session.coachId) {
    redirect("/sign-in?next=/coach/calendar/agenda");
  }
  const events = await getCalendar(session.coachId);

  const ids = Array.from(new Set(events.map((e) => e.clientId).filter(Boolean))) as string[];
  const clients = ids.length
    ? await db.client.findMany({
        where: { id: { in: ids } },
        select: { id: true, name: true }
      })
    : [];
  const nameById = Object.fromEntries(clients.map((c) => [c.id, c.name]));

  const ws = weekStartMonday(new Date());
  const todayIdx = (new Date().getDay() + 6) % 7;

  const rows: AgendaEvent[] = events.map((e) => ({
    id: e.id,
    day: e.day,
    start: e.start,
    title: nameById[e.clientId ?? ""] ?? e.title,
    sub: e.sub ?? null,
    color: e.color ?? null,
    status: e.status ?? null
  }));

  // Group by day and sort.
  const groups: { day: number; label: string; today: boolean; events: AgendaEvent[] }[] = [];
  for (let i = 0; i < 7; i++) {
    const inDay = rows.filter((r) => r.day === i).sort((a, b) => a.start - b.start);
    if (inDay.length === 0) continue;
    groups.push({
      day: i,
      label: dayLabel(ws, i, todayIdx),
      today: i === todayIdx,
      events: inDay
    });
  }

  return (
    <>
      <TopHeader title="Agenda" sub="" />
      <AgendaList groups={groups} />
    </>
  );
}
