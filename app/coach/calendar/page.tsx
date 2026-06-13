import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Avatar,
  HourGrid,
  IconPill,
  ListRow,
  SectionLabel,
  Tag,
  TopHeader
} from "@/components/ui";
import { IcChevR, IcPlus } from "@/lib/icons";
import { getCalendar } from "@/lib/data";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { ViewSwitcher } from "./view-switcher";

type ViewMode = "day" | "week" | "month" | "agenda";

const dayLabelsShort = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const dayLabelsLong = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday"
];

function fmtTimeMins(mins: number) {
  const hh = Math.floor(mins / 60);
  const mm = mins % 60;
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

function fmtTimeFrac(frac: number) {
  const hh = Math.floor(frac);
  const mm = Math.round((frac - hh) * 60);
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

export default async function CalendarPage({
  searchParams
}: {
  searchParams?: Promise<{ view?: string; day?: string }>;
}) {
  const session = await getSession();
  if (!session || session.role !== "COACH" || !session.coachId) {
    redirect("/sign-in?next=/coach/calendar");
  }

  const sp = searchParams ? await searchParams : {};
  const view: ViewMode =
    sp?.view === "day" ||
    sp?.view === "month" ||
    sp?.view === "agenda"
      ? (sp.view as ViewMode)
      : "week";

  const events = await getCalendar(session.coachId);

  // Pending bookings count
  const pendingCount = await db.booking.count({
    where: { coachId: session.coachId, status: "PENDING" }
  });

  // For "today" we use day=0 as Monday (matches existing data model)
  const today = events.filter((e) => e.day === 0).sort((a, b) => a.start - b.start);

  // Clients lookup for avatars
  const clientIds = Array.from(new Set(events.map((e) => e.clientId).filter(Boolean))) as string[];
  const clients = clientIds.length
    ? await db.client.findMany({ where: { id: { in: clientIds } }, select: { id: true, name: true } })
    : [];
  const clientMap: Record<string, { name: string }> = Object.fromEntries(
    clients.map((c) => [c.id, { name: c.name }])
  );

  return (
    <>
      <TopHeader
        title={view === "week" ? "Week" : view === "day" ? "Day" : view === "month" ? "Month" : "Agenda"}
        sub="May 18 – May 24 · Week 21"
        right={
          <IconPill href="/coach/calendar/new">
            <IcPlus size={18} />
          </IconPill>
        }
      />

      <div style={{ padding: "0 16px 12px" }}>
        <ViewSwitcher view={view} />
      </div>

      {view === "week" && (
        <WeekView events={events} today={today} clientMap={clientMap} pendingCount={pendingCount} />
      )}
      {view === "day" && (
        <DayView events={events} dayIndex={Number(sp?.day ?? 0)} clientMap={clientMap} />
      )}
      {view === "month" && <MonthView events={events} />}
      {view === "agenda" && <AgendaView events={events} clientMap={clientMap} />}

      <div style={{ height: 80 }} />
    </>
  );
}

// ──────────────────────────── Week ────────────────────────────
function WeekView({
  events,
  today,
  clientMap,
  pendingCount
}: {
  events: Awaited<ReturnType<typeof getCalendar>>;
  today: Awaited<ReturnType<typeof getCalendar>>;
  clientMap: Record<string, { name: string }>;
  pendingCount: number;
}) {
  return (
    <>
      <div style={{ padding: "0 16px 14px" }}>
        <HourGrid
          events={events.map((e) => ({
            day: e.day,
            start: e.start,
            duration: e.duration,
            title: e.title,
            sub: e.sub,
            color: e.color
          }))}
          startHr={6}
          endHr={19}
          todayIndex={(new Date().getDay() + 6) % 7}
        />
      </div>

      <SectionLabel>Today · Mon May 18</SectionLabel>
      <div style={{ padding: "0 16px 14px", display: "flex", flexDirection: "column", gap: 6 }}>
        {today.length === 0 && (
          <div
            style={{
              padding: 14,
              background: "var(--bg-surface)",
              border: "1px solid var(--border-subtle)",
              borderRadius: 12,
              fontSize: 12,
              color: "var(--fg-tertiary)",
              textAlign: "center"
            }}
          >
            Nothing on the calendar today
          </div>
        )}
        {today.map((e, i) => {
          const c = e.clientId ? clientMap[e.clientId] : undefined;
          const name = c?.name ?? e.title;
          const timeStr = fmtTimeFrac(e.start);
          return (
            <ListRow
              key={e.id}
              href={`/coach/calendar/events/${e.id}`}
              noBorder={i === today.length - 1}
              leading={
                c ? (
                  <Avatar name={name} size={32} color={e.color} />
                ) : (
                  <div
                    style={{
                      width: 4,
                      height: 32,
                      background: e.color ?? "var(--fg-tertiary)",
                      borderRadius: 99
                    }}
                  />
                )
              }
              title={name}
              subtitle={e.sub ? `${timeStr} · ${e.sub}` : timeStr}
              trailing={
                e.status === "pending" ? (
                  <Tag tone="warn">Pending</Tag>
                ) : e.status === "confirmed" ? (
                  <Tag tone="good">Confirmed</Tag>
                ) : null
              }
            />
          );
        })}
      </div>

      <SectionLabel action="See all" href="/coach/calendar/bookings/pending">
        Pending bookings · {pendingCount}
      </SectionLabel>
      <div style={{ padding: "0 16px 14px" }}>
        <Link
          href="/coach/calendar/bookings/pending"
          style={{
            display: "block",
            padding: 14,
            background: "var(--bg-surface)",
            border: "1px solid var(--border-subtle)",
            borderRadius: 12,
            textDecoration: "none",
            color: "inherit"
          }}
        >
          <div style={{ fontSize: 13, fontWeight: 500 }}>
            {pendingCount === 0
              ? "No booking requests"
              : `${pendingCount} booking request${pendingCount === 1 ? "" : "s"} awaiting`}
          </div>
          <div style={{ fontSize: 11, color: "var(--fg-tertiary)", marginTop: 4 }}>
            Tap to review
          </div>
        </Link>
      </div>

      <div style={{ padding: "0 16px 14px" }}>
        <Link
          href="/coach/calendar/services"
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: 14,
            background: "var(--bg-inset)",
            borderRadius: 12,
            textDecoration: "none",
            color: "inherit",
            fontSize: 13,
            fontWeight: 500
          }}
        >
          <span>Manage services</span>
          <IcChevR size={16} />
        </Link>
      </div>
    </>
  );
}

// ──────────────────────────── Day ────────────────────────────
function DayView({
  events,
  dayIndex,
  clientMap
}: {
  events: Awaited<ReturnType<typeof getCalendar>>;
  dayIndex: number;
  clientMap: Record<string, { name: string }>;
}) {
  const di = Math.max(0, Math.min(6, dayIndex || 0));
  const dayEvents = events.filter((e) => e.day === di).sort((a, b) => a.start - b.start);

  const startHr = 6;
  const endHr = 22;
  const rowH = 36;
  const hours: number[] = [];
  for (let h = startHr; h <= endHr; h++) hours.push(h);

  const prevDay = (di - 1 + 7) % 7;
  const nextDay = (di + 1) % 7;

  return (
    <>
      <div
        style={{
          padding: "0 16px 12px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8
        }}
      >
        <Link
          href={`/coach/calendar?view=day&day=${prevDay}`}
          style={{
            padding: "6px 10px",
            borderRadius: 6,
            background: "var(--bg-inset)",
            color: "var(--fg-secondary)",
            fontSize: 12,
            textDecoration: "none"
          }}
        >
          ‹ {dayLabelsShort[prevDay]}
        </Link>
        <div style={{ fontSize: 14, fontWeight: 600 }}>{dayLabelsLong[di]}</div>
        <Link
          href={`/coach/calendar?view=day&day=${nextDay}`}
          style={{
            padding: "6px 10px",
            borderRadius: 6,
            background: "var(--bg-inset)",
            color: "var(--fg-secondary)",
            fontSize: 12,
            textDecoration: "none"
          }}
        >
          {dayLabelsShort[nextDay]} ›
        </Link>
      </div>

      <div style={{ padding: "0 16px 14px" }}>
        <div
          style={{
            display: "flex",
            background: "var(--bg-surface)",
            borderRadius: 12,
            border: "1px solid var(--border-subtle)",
            overflow: "hidden"
          }}
        >
          <div
            style={{
              width: 44,
              display: "flex",
              flexDirection: "column",
              borderRight: "1px solid var(--border-subtle)"
            }}
          >
            {hours.map((h) => (
              <div
                key={h}
                style={{
                  height: rowH,
                  borderBottom: "1px solid var(--border-subtle)",
                  padding: "2px 6px 0",
                  textAlign: "right",
                  fontSize: 10,
                  color: "var(--fg-tertiary)",
                  fontFamily: "var(--font-mono)"
                }}
              >
                {`${h % 12 === 0 ? 12 : h % 12}${h < 12 ? "a" : "p"}`}
              </div>
            ))}
          </div>
          <div style={{ flex: 1, position: "relative" }}>
            {hours.map((h) => (
              <div
                key={h}
                style={{ height: rowH, borderBottom: "1px solid var(--border-subtle)" }}
              />
            ))}
            {dayEvents.map((e) => {
              const top = (e.start - startHr) * rowH;
              const h = e.duration * rowH;
              const c = e.clientId ? clientMap[e.clientId] : undefined;
              return (
                <Link
                  key={e.id}
                  href={`/coach/calendar/events/${e.id}`}
                  style={{
                    position: "absolute",
                    top,
                    left: 4,
                    right: 4,
                    height: h - 2,
                    background: e.color || "var(--accent-primary)",
                    color: "white",
                    borderRadius: 6,
                    padding: "6px 8px",
                    fontSize: 12,
                    fontWeight: 500,
                    overflow: "hidden",
                    lineHeight: 1.25,
                    textDecoration: "none"
                  }}
                >
                  <div style={{ fontWeight: 600 }}>{c?.name ?? e.title}</div>
                  {e.sub && (
                    <div style={{ opacity: 0.8, fontFamily: "var(--font-mono)", fontSize: 10 }}>
                      {fmtTimeFrac(e.start)} · {e.sub}
                    </div>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}

// ──────────────────────────── Month ────────────────────────────
function MonthView({ events }: { events: Awaited<ReturnType<typeof getCalendar>> }) {
  // Group events by day-of-week (0..6) since the schema models day as 0=Mon..6=Sun
  const countByDay: Record<number, number> = {};
  for (const e of events) countByDay[e.day] = (countByDay[e.day] ?? 0) + 1;

  // Render a static 5x7 grid representing a generic month layout. First week
  // gives dates 1-7, then 8-14, etc. We overlay event-dot counts on the day-of
  // week column matching the schema (which is what live demo data exposes).
  const weeks = 5;

  return (
    <div style={{ padding: "0 16px 14px" }}>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(7, 1fr)",
          gap: 4,
          marginBottom: 6
        }}
      >
        {dayLabelsShort.map((d) => (
          <div
            key={d}
            style={{
              textAlign: "center",
              fontSize: 10,
              fontWeight: 500,
              color: "var(--fg-secondary)",
              textTransform: "none",
              letterSpacing: 0,
            }}
          >
            {d}
          </div>
        ))}
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(7, 1fr)",
          gap: 4,
          background: "var(--bg-surface)",
          border: "1px solid var(--border-subtle)",
          borderRadius: 12,
          padding: 6
        }}
      >
        {Array.from({ length: weeks * 7 }).map((_, idx) => {
          const dow = idx % 7;
          const date = idx + 1;
          const count = countByDay[dow] ?? 0;
          const isToday = idx === 0;
          return (
            <div
              key={idx}
              style={{
                aspectRatio: "1 / 1",
                borderRadius: 8,
                background: isToday ? "var(--bg-inset)" : "transparent",
                border: isToday ? "1px solid var(--border-subtle)" : "1px solid transparent",
                padding: 4,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "space-between"
              }}
            >
              <div
                className="tab-num"
                style={{
                  fontSize: 11,
                  fontWeight: isToday ? 700 : 500,
                  color: isToday ? "var(--accent-primary)" : "var(--fg-primary)"
                }}
              >
                {date}
              </div>
              <div style={{ display: "flex", gap: 2, marginBottom: 2 }}>
                {Array.from({ length: Math.min(count, 3) }).map((_, j) => (
                  <span
                    key={j}
                    style={{
                      width: 4,
                      height: 4,
                      borderRadius: 99,
                      background: "var(--accent-primary)"
                    }}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ──────────────────────────── Agenda ────────────────────────────
function AgendaView({
  events,
  clientMap
}: {
  events: Awaited<ReturnType<typeof getCalendar>>;
  clientMap: Record<string, { name: string }>;
}) {
  const byDay: Record<number, typeof events> = {};
  for (const e of events) (byDay[e.day] = byDay[e.day] ?? []).push(e);

  const labels = [
    "Today · Mon May 18",
    "Tue May 19",
    "Wed May 20",
    "Thu May 21",
    "Fri May 22",
    "Sat May 23",
    "Sun May 24"
  ];

  const groups = labels
    .map((label, i) => ({
      label,
      today: i === 0,
      events: (byDay[i] ?? []).slice().sort((a, b) => a.start - b.start)
    }))
    .filter((g) => g.events.length > 0);

  return (
    <div style={{ padding: "0 16px 16px", display: "flex", flexDirection: "column", gap: 14 }}>
      {groups.length === 0 && (
        <div
          style={{
            padding: 18,
            background: "var(--bg-surface)",
            border: "1px solid var(--border-subtle)",
            borderRadius: 12,
            fontSize: 12,
            color: "var(--fg-tertiary)",
            textAlign: "center"
          }}
        >
          Nothing on the calendar this week
        </div>
      )}
      {groups.map((g, gi) => (
        <div key={gi}>
          <div
            style={{
              padding: "6px 4px 8px",
              display: "flex",
              alignItems: "center",
              gap: 8,
              fontSize: 11,
              color: g.today ? "var(--accent-primary)" : "var(--fg-secondary)",
              textTransform: "none",
              fontWeight: 500,
              letterSpacing: 0,
            }}
          >
            {g.today && <span className="dot" style={{ background: "var(--accent-primary)" }} />}
            {g.label}
          </div>
          <div
            style={{
              background: "var(--bg-surface)",
              border: "1px solid var(--border-subtle)",
              borderRadius: 12,
              overflow: "hidden"
            }}
          >
            {g.events.map((e, j) => {
              const c = e.clientId ? clientMap[e.clientId] : undefined;
              const name = c?.name ?? e.title;
              return (
                <Link
                  key={e.id}
                  href={`/coach/calendar/events/${e.id}`}
                  style={{ textDecoration: "none", color: "inherit" }}
                >
                  <div
                    style={{
                      display: "flex",
                      gap: 12,
                      padding: "12px 14px",
                      borderBottom:
                        j < g.events.length - 1 ? "1px solid var(--border-subtle)" : "none",
                      alignItems: "center"
                    }}
                  >
                    <div
                      style={{
                        width: 4,
                        alignSelf: "stretch",
                        background: e.color ?? "var(--fg-tertiary)",
                        borderRadius: 99,
                        flexShrink: 0
                      }}
                    />
                    <div style={{ width: 50 }}>
                      <div className="tab-num mono" style={{ fontSize: 13, fontWeight: 600 }}>
                        {fmtTimeFrac(e.start)}
                      </div>
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 500 }}>{name}</div>
                      {e.sub && (
                        <div style={{ fontSize: 11, color: "var(--fg-tertiary)", marginTop: 1 }}>
                          {e.sub}
                        </div>
                      )}
                    </div>
                    {e.status === "confirmed" && <Tag tone="good">Confirmed</Tag>}
                    {e.status === "pending" && <Tag tone="warn">Pending</Tag>}
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

// keep fmtTimeMins util referenced to silence unused-warning suppression in
// case a future refactor reads raw minutes again.
void fmtTimeMins;
