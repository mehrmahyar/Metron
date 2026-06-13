import Link from "next/link";
import type { ReactNode } from "react";
import { Avatar, Badge, Sparkline } from "@/components/ui";
import { DisciplineBadge } from "@/components/discipline-badge";
import type { Client, Discipline } from "@/lib/types";

// The queue passes a computed `PriorityScore` (lib/analytics/priority.ts) which
// is structurally a superset of the demo `Priority` type. We type against the
// fields actually read here so the same card renders either shape.
export type PriorityItemData = {
  severity: "good" | "warn" | "risk" | "info" | "muted";
  flag: string;
  headline: string;
  detail: string;
  since: string;
  spark?: number[];
};

const sideTone: Record<string, string> = {
  risk: "var(--risk)",
  warn: "var(--warn)",
  info: "var(--info)",
  good: "var(--good)",
  muted: "var(--fg-tertiary)"
};

export function PriorityItem({
  priority,
  client,
  discipline,
  expanded = false,
  replied = false,
  onToggle,
  footer
}: {
  priority: PriorityItemData;
  client: Client;
  discipline?: Discipline | null;
  // When set, the card header becomes a toggle and the evidence + footer slot
  // render in place. Owned by the client-side <PriorityQueue/> wrapper.
  expanded?: boolean;
  replied?: boolean;
  onToggle?: () => void;
  footer?: ReactNode;
}) {
  const { severity, flag, headline, detail, since, spark } = priority;
  const sideToneColor = sideTone[severity] ?? sideTone.good;
  const interactive = !!onToggle;
  const sparkColor =
    severity === "risk"
      ? "var(--risk)"
      : severity === "warn"
      ? "var(--warn)"
      : severity === "info"
      ? "var(--info)"
      : "var(--good)";

  return (
    <div
      className="pri-item rise"
      style={{
        position: "relative",
        paddingLeft: 17,
        borderLeft: `3px solid ${sideToneColor}`
      }}
    >
      {/* Header — a toggle when the parent owns expansion, else a static row. */}
      <div
        className="pri-head"
        onClick={onToggle}
        role={interactive ? "button" : undefined}
        aria-expanded={interactive ? expanded : undefined}
        tabIndex={interactive ? 0 : undefined}
        onKeyDown={
          interactive
            ? (e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onToggle?.();
                }
              }
            : undefined
        }
        style={{ cursor: interactive ? "pointer" : "default" }}
      >
        <div style={{ display: "flex", gap: 12, alignItems: "flex-start", minWidth: 0, flex: 1 }}>
          <Avatar name={client.name} />
          <div style={{ minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
              <span className="pri-name">{client.name}</span>
              <DisciplineBadge discipline={discipline} size="xs" />
            </div>
            <div className="pri-meta">
              {client.programName} · Wk {client.programWeek} of {client.programWeeks}
            </div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {replied ? (
            <Badge tone="muted">Replied</Badge>
          ) : (
            <Badge tone={severity === "good" ? "good" : (severity as "warn" | "risk" | "info")}>{flag}</Badge>
          )}
        </div>
      </div>

      {/* Evidence — question → conclusion. Always shown collapsed; the source
          line + mini-trend expand below it. */}
      <div className="pri-body">
        <b>{headline}</b>
        <div style={{ marginTop: 2, color: "var(--fg-secondary)" }}>{detail}</div>
      </div>

      {expanded && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 12,
            paddingTop: 4,
            borderTop: "1px solid var(--border-subtle)"
          }}
        >
          {spark && spark.length > 1 && (
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <Sparkline data={spark} color={sparkColor} width={120} height={30} fill />
              <span style={{ fontSize: 11, color: "var(--fg-tertiary)", lineHeight: 1.4 }}>
                Recent trend
              </span>
            </div>
          )}
          <div style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>
            Source: this client&apos;s logged sessions &amp; check-ins{since ? ` · ${since} ago` : ""}.
          </div>
          {footer}
        </div>
      )}

      {!expanded && since && (
        <div style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>{since} ago</div>
      )}

      {!expanded && (
        <div className="pri-actions">
          {interactive ? (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onToggle}
              style={{ fontFamily: "inherit", cursor: "pointer" }}
            >
              {replied ? "Reply again" : "Reply"}
            </button>
          ) : (
            <Link
              href={`/coach/clients/${client.id}`}
              className="btn btn-secondary"
              style={{ textDecoration: "none" }}
            >
              Open profile
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
