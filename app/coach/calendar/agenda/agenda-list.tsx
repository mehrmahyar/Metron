"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { SegmentedTabs, Tag } from "@/components/ui";

type ViewMode = "day" | "week" | "month" | "agenda";

export interface AgendaEvent {
  id: string;
  day: number;
  start: number; // minutes from midnight
  title: string;
  sub: string | null;
  color: string | null;
  status: string | null;
}

interface AgendaGroup {
  day: number;
  label: string;
  today: boolean;
  events: AgendaEvent[];
}

function formatTime(mins: number) {
  const hh = Math.floor(mins / 60);
  const mm = mins % 60;
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

export function AgendaList({ groups }: { groups: AgendaGroup[] }) {
  const router = useRouter();
  return (
    <>
      <div style={{ padding: "0 16px 14px" }}>
        <SegmentedTabs<ViewMode>
          active="agenda"
          onChange={(id) => {
            if (id === "agenda") return;
            router.push("/coach/calendar");
          }}
          tabs={[
            { id: "day", label: "Day" },
            { id: "week", label: "Week" },
            { id: "month", label: "Month" },
            { id: "agenda", label: "Agenda" }
          ]}
          size="sm"
        />
      </div>

      {groups.length === 0 ? (
        <div style={{ padding: "0 16px" }}>
          <div
            className="card"
            style={{
              padding: 24,
              textAlign: "center",
              fontSize: 13,
              color: "var(--fg-secondary)"
            }}
          >
            Your week is clear. Add an event from the Calendar page.
          </div>
        </div>
      ) : (
        <div style={{ padding: "0 16px 16px", display: "flex", flexDirection: "column", gap: 14 }}>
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
                  letterSpacing: 0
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
                {g.events.map((e, j) => (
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
                          {formatTime(e.start)}
                        </div>
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 13, fontWeight: 500 }}>{e.title}</div>
                        {e.sub && (
                          <div style={{ fontSize: 11, color: "var(--fg-tertiary)", marginTop: 1 }}>
                            {e.sub}
                          </div>
                        )}
                      </div>
                      {e.status === "confirmed" && <Tag tone="good">Confirmed</Tag>}
                      {e.status === "pending" && <Tag tone="warn">Pending</Tag>}
                      {e.status === "completed" && <Tag tone="info">Done</Tag>}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <div style={{ height: 80 }} />
    </>
  );
}
