import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Avatar, IconPill, SectionLabel, Tag, TopHeader } from "@/components/ui";
import { IcCalendar, IcClock, IcMessage, IcMore, IcX } from "@/lib/icons";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

function formatTime(mins: number) {
  const hh = Math.floor(mins / 60);
  const mm = mins % 60;
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

const dayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default async function CalendarEventDetailPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getSession();
  if (!session || session.role !== "COACH" || !session.coachId) {
    redirect("/sign-in?next=/coach/calendar");
  }
  const { id } = await params;
  const event = await db.calendarEvent.findUnique({ where: { id } });
  if (!event || event.coachId !== session.coachId) notFound();

  const client = event.clientId
    ? await db.client.findUnique({ where: { id: event.clientId } })
    : null;
  const name = client?.name ?? event.title;
  const endTime = event.start + event.duration;
  const timeRange = `${dayNames[event.day] ?? ""} ${formatTime(event.start)} — ${formatTime(endTime)}`;

  return (
    <>
      <TopHeader
        back
        backHref="/coach/calendar"
        crumbs={`Calendar / ${name}`}
        right={
          <IconPill>
            <IcMore size={18} />
          </IconPill>
        }
      />

      <div style={{ padding: "0 20px 14px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {client ? (
            <Avatar name={name} size={48} color={event.color ?? undefined} />
          ) : (
            <div
              style={{
                width: 4,
                height: 36,
                background: event.color ?? "var(--fg-tertiary)",
                borderRadius: 99
              }}
            />
          )}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                fontSize: 11,
                color: "var(--fg-secondary)",
                textTransform: "none",
                letterSpacing: 0,
                fontWeight: 500
              }}
            >
              {event.kind === "session"
                ? "Session"
                : event.kind === "check-in"
                  ? "Check-in"
                  : event.kind === "booking"
                    ? "Booking"
                    : "Block"}
            </div>
            <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: "-0.02em", marginTop: 2 }}>
              {name}
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                marginTop: 4,
                fontSize: 13,
                color: "var(--fg-secondary)"
              }}
            >
              <IcClock size={14} />
              <span className="tab-num">{timeRange}</span>
              {event.sub && (
                <>
                  <span>·</span>
                  <span>{event.sub}</span>
                </>
              )}
            </div>
          </div>
        </div>
        <div style={{ marginTop: 12, display: "flex", gap: 6, flexWrap: "wrap" }}>
          {event.status === "confirmed" && <Tag tone="good">Confirmed</Tag>}
          {event.status === "pending" && <Tag tone="warn">Pending</Tag>}
          {event.status === "completed" && <Tag tone="info">Completed</Tag>}
          {event.sub && <Tag tone="neutral">{event.sub}</Tag>}
        </div>
      </div>

      {/* Quick actions */}
      <div
        style={{
          padding: "0 16px 14px",
          display: "grid",
          gridTemplateColumns: client ? "1fr 1fr 1fr" : "1fr 1fr",
          gap: 8
        }}
      >
        {client && (
          <Link
            href={`/coach/clients/${client.id}`}
            style={{
              padding: "12px 6px",
              background: "var(--bg-surface)",
              border: "1px solid var(--border-subtle)",
              borderRadius: 10,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 6,
              fontSize: 11,
              color: "var(--fg-secondary)",
              fontWeight: 500,
              textDecoration: "none"
            }}
          >
            <IcMessage size={18} style={{ color: "var(--fg-primary)" }} />
            Open profile
          </Link>
        )}
        <Link
          href="/coach/calendar"
          style={{
            padding: "12px 6px",
            background: "var(--bg-surface)",
            border: "1px solid var(--border-subtle)",
            borderRadius: 10,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 6,
            fontSize: 11,
            color: "var(--fg-secondary)",
            fontWeight: 500,
            textDecoration: "none"
          }}
        >
          <IcCalendar size={18} style={{ color: "var(--fg-primary)" }} />
          Calendar
        </Link>
        <Link
          href="/coach/calendar/agenda"
          style={{
            padding: "12px 6px",
            background: "var(--bg-surface)",
            border: "1px solid var(--border-subtle)",
            borderRadius: 10,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 6,
            fontSize: 11,
            color: "var(--fg-secondary)",
            fontWeight: 500,
            textDecoration: "none"
          }}
        >
          <IcX size={18} style={{ color: "var(--fg-primary)" }} />
          Agenda
        </Link>
      </div>

      {client && (
        <>
          <SectionLabel action="Open" href={`/coach/clients/${client.id}`}>
            Linked session
          </SectionLabel>
          <div style={{ padding: "0 16px 14px" }}>
            <div
              style={{
                padding: 14,
                background: "var(--bg-surface)",
                border: "1px solid var(--border-subtle)",
                borderRadius: 12
              }}
            >
              <div
                style={{
                  fontSize: 11,
                  color: "var(--fg-tertiary)",
                  textTransform: "none",
                  letterSpacing: 0,
                  fontWeight: 500
                }}
              >
                {client.programName}
                {client.programWeek ? ` · Wk ${client.programWeek}` : ""}
              </div>
              <div style={{ fontSize: 14, fontWeight: 600, marginTop: 4 }}>
                {event.sub ?? "Session"}
              </div>
              {client.goal && (
                <div style={{ marginTop: 8, fontSize: 12, color: "var(--fg-secondary)" }}>
                  {client.goal}
                </div>
              )}
            </div>
          </div>
        </>
      )}

      <SectionLabel>Coach notes</SectionLabel>
      <div style={{ padding: "0 16px 14px" }}>
        <div
          style={{
            padding: 12,
            background: "var(--bg-surface)",
            border: "1px solid var(--border-subtle)",
            borderRadius: 10,
            fontSize: 13,
            color: "var(--fg-secondary)",
            fontStyle: "italic",
            minHeight: 60
          }}
        >
          {client?.painNote
            ? `"${client.painNote}"`
            : "Tap to add private coach notes for this session."}
        </div>
      </div>

      <div style={{ height: 80 }} />
    </>
  );
}
