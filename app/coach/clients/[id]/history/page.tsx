import { notFound, redirect } from "next/navigation";
import { IconPill, TopHeader } from "@/components/ui";
import { ProfileTabs } from "@/components/profile-tabs";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  IcAlert,
  IcBookOpen,
  IcCheck,
  IcMessage,
  IcSearch,
  IcTrophy,
  IcUser
} from "@/lib/icons";
import { e1rm } from "@/lib/analytics/metrics/e1rm";

export const dynamic = "force-dynamic";

type IconType = React.ComponentType<{
  size?: number;
  style?: React.CSSProperties;
}>;

type HistoryEvent = {
  date: Date;
  icon: IconType;
  color: string;
  title: string;
  sub: string;
  kind: "pr" | "checkin" | "message" | "session" | "joined" | "alert";
};

function fmtShort(d: Date): string {
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export default async function CoachClientHistoryPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getSession();
  if (!session || session.role !== "COACH" || !session.coachId) {
    redirect("/sign-in");
  }
  const { id } = await params;
  const client = await db.client.findUnique({ where: { id } });
  if (!client || client.coachId !== session.coachId) notFound();

  // Pull live data: workout logs, check-ins, messages, joined date.
  const [logs, checks, threads] = await Promise.all([
    db.workoutLog.findMany({
      where: { clientId: client.id },
      orderBy: { completedAt: "desc" }
    }),
    db.checkin.findMany({
      where: { clientId: client.id },
      orderBy: { submittedAt: "desc" },
      take: 12
    }),
    db.thread.findMany({
      where: { clientId: client.id },
      include: {
        messages: { orderBy: { createdAt: "desc" }, take: 10 }
      }
    })
  ]);

  const events: HistoryEvent[] = [];

  // PRs: track per-exercise best e1RM walking forward.
  const sortedLogs = [...logs].sort(
    (a, b) => a.completedAt.getTime() - b.completedAt.getTime()
  );
  const bestByExercise = new Map<string, number>();
  for (const l of sortedLogs) {
    if (l.loadKg <= 0 || l.reps <= 0) continue;
    const key = l.exerciseName.trim().toLowerCase();
    const est = e1rm(l.loadKg, l.reps);
    const prev = bestByExercise.get(key) ?? 0;
    if (est > prev && est > 0) {
      bestByExercise.set(key, est);
      if (prev > 0) {
        events.push({
          date: l.completedAt,
          icon: IcTrophy,
          color: "#C99A2B",
          title: `PR · ${Math.round(est)} kg ${l.exerciseName} e1RM`,
          sub: `+${Math.round(est - prev)} kg over previous best · ${l.sets}×${l.reps} @ ${l.loadKg}kg`,
          kind: "pr"
        });
      }
    }
  }

  // Sessions: every distinct training day.
  const seenDays = new Set<string>();
  for (const l of logs) {
    const d = new Date(l.completedAt);
    const key = `${d.getUTCFullYear()}-${d.getUTCMonth()}-${d.getUTCDate()}`;
    if (seenDays.has(key)) continue;
    seenDays.add(key);
    events.push({
      date: l.completedAt,
      icon: IcBookOpen,
      color: "var(--accent-primary)",
      title: "Session logged",
      sub: `${l.exerciseName} · ${l.sets}×${l.reps} @ ${l.loadKg}kg${l.rpe ? ` · RPE ${l.rpe}` : ""}`,
      kind: "session"
    });
  }

  // Check-ins.
  for (const c of checks) {
    const wellbeing = (c.sleep + c.energy + (6 - c.stress) + c.mood) / 4;
    events.push({
      date: c.submittedAt,
      icon: c.painFlag ? IcAlert : IcCheck,
      color: c.painFlag ? "var(--status-risk)" : "var(--status-good)",
      title: c.painFlag ? "Check-in · pain flagged" : "Check-in submitted",
      sub: c.painNote
        ? `Wellbeing ${wellbeing.toFixed(1)}/5 · ${c.painNote.slice(0, 60)}`
        : `Wellbeing ${wellbeing.toFixed(1)}/5${c.reflection ? ` · "${c.reflection.slice(0, 50)}…"` : ""}`,
      kind: "checkin"
    });
  }

  // Coach messages.
  for (const t of threads) {
    for (const m of t.messages) {
      events.push({
        date: m.createdAt,
        icon: IcMessage,
        color: m.fromMe ? "var(--accent-primary)" : "var(--fg-tertiary)",
        title: m.fromMe ? "Coach reply sent" : "Message from client",
        sub: `"${m.text.slice(0, 80)}${m.text.length > 80 ? "…" : ""}"`,
        kind: "message"
      });
    }
  }

  // Joined Metron.
  events.push({
    date: client.createdAt,
    icon: IcUser,
    color: "var(--accent-primary)",
    title: "Joined the roster",
    sub: "Added by coach",
    kind: "joined"
  });

  // Newest first; cap to ~40 to keep the page light.
  events.sort((a, b) => b.date.getTime() - a.date.getTime());
  const trimmed = events.slice(0, 40);

  // Counters for the filter chips
  const counts = {
    all: trimmed.length,
    prs: trimmed.filter((e) => e.kind === "pr").length,
    checkins: trimmed.filter((e) => e.kind === "checkin").length,
    sessions: trimmed.filter((e) => e.kind === "session").length,
    messages: trimmed.filter((e) => e.kind === "message").length
  };

  return (
    <>
      <TopHeader
        back
        backHref={`/coach/clients/${client.id}`}
        crumbs={`Clients / ${client.name}`}
        right={
          <IconPill>
            <IcSearch size={16} />
          </IconPill>
        }
      />

      <div style={{ padding: "0 20px 12px" }}>
        <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: "-0.02em" }}>History</div>
        <div style={{ fontSize: 12, color: "var(--fg-secondary)", marginTop: 2 }}>
          Every change, log, and message · {client.name}
        </div>
      </div>

      <ProfileTabs id={client.id} active="history" />

      <div
        style={{
          padding: "14px 16px 14px",
          display: "flex",
          gap: 6,
          overflowX: "auto"
        }}
      >
        {[
          `All · ${counts.all}`,
          `PRs · ${counts.prs}`,
          `Check-ins · ${counts.checkins}`,
          `Messages · ${counts.messages}`,
          `Sessions · ${counts.sessions}`
        ].map((c, i) => (
          <div
            key={c}
            style={{
              flexShrink: 0,
              padding: "6px 12px",
              borderRadius: 99,
              background: i === 0 ? "var(--fg-primary)" : "var(--bg-surface)",
              color: i === 0 ? "white" : "var(--fg-secondary)",
              border: "1px solid " + (i === 0 ? "var(--fg-primary)" : "var(--border-subtle)"),
              fontSize: 12,
              fontWeight: 500
            }}
          >
            {c}
          </div>
        ))}
      </div>

      <div style={{ padding: "0 16px 14px", position: "relative" }}>
        {trimmed.length === 0 ? (
          <div
            className="card"
            style={{
              padding: 20,
              textAlign: "center",
              fontSize: 13,
              color: "var(--fg-secondary)"
            }}
          >
            Nothing logged yet for this client.
          </div>
        ) : (
          <>
            <div
              style={{
                position: "absolute",
                left: 70,
                top: 12,
                bottom: 12,
                width: 1,
                background: "var(--border-subtle)"
              }}
            />
            {trimmed.map((e, i) => {
              const Icon = e.icon;
              return (
                <div key={i} style={{ display: "flex", gap: 14, paddingBottom: 16, position: "relative" }}>
                  <div
                    className="tab-num"
                    style={{
                      width: 40,
                      textAlign: "right",
                      fontSize: 11,
                      color: "var(--fg-tertiary)",
                      flexShrink: 0,
                      marginTop: 8
                    }}
                  >
                    {fmtShort(e.date)}
                  </div>
                  <div
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 99,
                      background: "var(--bg-surface)",
                      border: "2px solid var(--border-subtle)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: e.color,
                      flexShrink: 0,
                      marginTop: 4,
                      position: "relative",
                      zIndex: 1
                    }}
                  >
                    <Icon size={13} />
                  </div>
                  <div
                    style={{
                      flex: 1,
                      padding: "6px 12px",
                      background: "var(--bg-surface)",
                      border: "1px solid var(--border-subtle)",
                      borderRadius: 10
                    }}
                  >
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{e.title}</div>
                    <div style={{ fontSize: 11, color: "var(--fg-tertiary)", marginTop: 1 }}>
                      {e.sub}
                    </div>
                  </div>
                </div>
              );
            })}
          </>
        )}
      </div>
    </>
  );
}
