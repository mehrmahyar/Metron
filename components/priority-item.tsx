import Link from "next/link";
import { Avatar, Badge } from "@/components/ui";
import { DisciplineBadge } from "@/components/discipline-badge";
import type { Client, Discipline, Priority } from "@/lib/types";

export function PriorityItem({
  priority,
  client,
  discipline
}: {
  priority: Priority;
  client: Client;
  discipline?: Discipline | null;
}) {
  const { severity, flag, headline, detail, since } = priority;

  const sideToneColor =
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
      <div className="pri-head">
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
          <Badge tone={severity === "good" ? "good" : (severity as "warn" | "risk" | "info")}>{flag}</Badge>
        </div>
      </div>
      <div className="pri-body">
        <b>{headline}</b>
        <div style={{ marginTop: 2, color: "var(--fg-secondary)" }}>{detail}</div>
      </div>
      {since && (
        <div style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>{since} ago</div>
      )}
      <div className="pri-actions">
        <Link
          href={`/coach/clients/${client.id}`}
          className="btn btn-secondary"
          style={{ textDecoration: "none" }}
        >
          Open profile
        </Link>
      </div>
    </div>
  );
}
