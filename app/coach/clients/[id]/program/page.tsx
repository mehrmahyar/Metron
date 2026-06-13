import { notFound } from "next/navigation";
import { IconPill, SectionLabel, TopHeader } from "@/components/ui";
import { ProfileTabs } from "@/components/profile-tabs";
import { clientById } from "@/lib/demo-data";
import { IcChevR, IcCheck, IcClock, IcMore, IcX } from "@/lib/icons";

type Status = "today" | "complete" | "skipped";

const STATUS_META: Record<
  Status,
  {
    c: string;
    icon: React.ComponentType<{ size?: number; style?: React.CSSProperties }>;
    label: string;
  }
> = {
  today: { c: "var(--fg-primary)", icon: IcClock, label: "Today" },
  complete: { c: "var(--status-good)", icon: IcCheck, label: "Done" },
  skipped: { c: "var(--status-risk)", icon: IcX, label: "Skip" }
};

const SESSIONS: Array<{
  d: string;
  n: string;
  status: Status;
  sub: string;
  pr?: boolean;
}> = [
  { d: "Mon 5/18", n: "Lower 1", status: "today", sub: "Today · 08:00" },
  {
    d: "Sun 5/17",
    n: "Lower 2",
    status: "complete",
    sub: "Logged · 47 min · sRPE 8"
  },
  {
    d: "Fri 5/15",
    n: "Upper",
    status: "complete",
    sub: "Logged · 52 min · sRPE 7.5"
  },
  {
    d: "Wed 5/13",
    n: "Lower 1",
    status: "complete",
    pr: true,
    sub: "Logged · PR squat 183 kg"
  },
  {
    d: "Mon 5/11",
    n: "Lower 2",
    status: "skipped",
    sub: "Skipped · 'travel'"
  },
  {
    d: "Fri 5/8",
    n: "Upper",
    status: "complete",
    sub: "Logged · 50 min · sRPE 8"
  }
];

export default async function CoachClientProgramPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const client = clientById(id);
  if (!client) notFound();

  const totalSessions = client.programWeeks * 3;
  const doneCount = Math.round((client.completion / 100) * totalSessions);
  const pctDone = Math.round((doneCount / totalSessions) * 100);

  return (
    <>
      <TopHeader
        back
        backHref={`/coach/clients/${client.id}`}
        crumbs={`Clients / ${client.name}`}
        right={
          <IconPill>
            <IcMore size={18} />
          </IconPill>
        }
      />

      <div style={{ padding: "0 20px 12px" }}>
        <div
          style={{ fontSize: 22, fontWeight: 600, letterSpacing: "-0.02em" }}
        >
          {client.programName}
        </div>
        <div
          style={{
            fontSize: 12,
            color: "var(--fg-secondary)",
            marginTop: 2
          }}
        >
          Wk {client.programWeek} of {client.programWeeks} · started Apr 22 · v2
          assigned
        </div>
      </div>

      <ProfileTabs id={client.id} active="program" />

      {/* Block progress */}
      <div style={{ marginTop: 16 }}>
        <SectionLabel>Block progress</SectionLabel>
      </div>
      <div style={{ padding: "0 16px 14px" }}>
        <div className="card" style={{ padding: 14 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline"
            }}
          >
            <span style={{ fontSize: 13, fontWeight: 500 }}>
              {doneCount} of {totalSessions} sessions complete
            </span>
            <span
              className="tab-num"
              style={{ fontSize: 12, color: "var(--fg-tertiary)" }}
            >
              {pctDone}%
            </span>
          </div>
          <div
            style={{
              marginTop: 10,
              display: "grid",
              gridTemplateColumns: `repeat(${totalSessions}, 1fr)`,
              gap: 2
            }}
          >
            {Array.from({ length: totalSessions }).map((_, i) => {
              const state =
                i < doneCount
                  ? i === 4
                    ? "skip"
                    : i === 9
                      ? "pr"
                      : "ok"
                  : i === doneCount
                    ? "today"
                    : "future";
              const color: Record<string, string> = {
                ok: "var(--accent-primary)",
                pr: "#C99A2B",
                skip: "var(--status-risk-subtle)",
                today: "var(--fg-primary)",
                future: "var(--bg-inset)"
              };
              return (
                <div
                  key={i}
                  style={{
                    height: 14,
                    borderRadius: 2,
                    background: color[state]
                  }}
                />
              );
            })}
          </div>
          <div
            style={{
              display: "flex",
              gap: 10,
              marginTop: 10,
              fontSize: 10,
              color: "var(--fg-tertiary)",
              alignItems: "center"
            }}
          >
            <span
              style={{ display: "inline-flex", gap: 4, alignItems: "center" }}
            >
              <span
                className="dot"
                style={{ background: "var(--accent-primary)" }}
              />{" "}
              Done
            </span>
            <span
              style={{ display: "inline-flex", gap: 4, alignItems: "center" }}
            >
              <span className="dot" style={{ background: "#C99A2B" }} /> PR
            </span>
            <span
              style={{ display: "inline-flex", gap: 4, alignItems: "center" }}
            >
              <span
                className="dot"
                style={{ background: "var(--status-risk-subtle)" }}
              />{" "}
              Skipped
            </span>
            <span
              style={{ display: "inline-flex", gap: 4, alignItems: "center" }}
            >
              <span
                className="dot"
                style={{ background: "var(--fg-primary)" }}
              />{" "}
              Today
            </span>
          </div>
        </div>
      </div>

      {/* Sessions */}
      <SectionLabel action="Filter">Recent sessions</SectionLabel>
      <div
        style={{
          padding: "0 16px 14px",
          display: "flex",
          flexDirection: "column",
          gap: 6
        }}
      >
        {SESSIONS.map((s, i) => {
          const meta = STATUS_META[s.status];
          const Icon = meta.icon;
          return (
            <div
              key={i}
              style={{
                background: "var(--bg-surface)",
                border: "1px solid var(--border-subtle)",
                borderRadius: 10,
                padding: "12px 14px",
                display: "flex",
                alignItems: "center",
                gap: 12
              }}
            >
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 8,
                  background:
                    s.status === "today"
                      ? "var(--fg-primary)"
                      : "var(--bg-inset)",
                  color: s.status === "today" ? "white" : meta.c,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0
                }}
              >
                <Icon size={16} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{ display: "flex", alignItems: "center", gap: 6 }}
                >
                  <span style={{ fontSize: 13, fontWeight: 500 }}>
                    {s.n}
                  </span>
                  {s.pr && (
                    <span
                      className="badge"
                      style={{
                        background: "rgba(201,154,43,0.14)",
                        color: "#C99A2B"
                      }}
                    >
                      PR
                    </span>
                  )}
                </div>
                <div
                  style={{ fontSize: 11, color: "var(--fg-tertiary)" }}
                >
                  {s.d} · {s.sub}
                </div>
              </div>
              <IcChevR size={16} style={{ color: "var(--fg-tertiary)" }} />
            </div>
          );
        })}
      </div>

      <div style={{ padding: "0 16px 16px" }}>
        <button className="btn btn-secondary" style={{ width: "100%" }}>
          View planned vs actual volume →
        </button>
      </div>
    </>
  );
}
