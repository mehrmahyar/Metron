"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Avatar,
  Chip,
  PillarTile,
  SearchBar,
  SegmentedTabs,
  Sparkline,
  TopHeader
} from "@/components/ui";
import { IcPlus, IcAlert, IcActivity, IcUser } from "@/lib/icons";
import { DisciplineBadge } from "@/components/discipline-badge";
import type { Client, Discipline } from "@/lib/types";

type View = "list" | "cards" | "pulse";
type FilterId = "all" | "flagged" | "ontrack" | "pain" | "review";

const filterChips: { id: FilterId; label: string }[] = [
  { id: "all", label: "All" },
  { id: "flagged", label: "Flagged" },
  { id: "ontrack", label: "On track" },
  { id: "pain", label: "Pain note" },
  { id: "review", label: "Reviews due" }
];

function trendColor(flag: Client["primaryFlag"]) {
  switch (flag) {
    case "risk": return "var(--status-risk)";
    case "warn": return "var(--status-warn)";
    case "good": return "var(--status-good)";
    case "info": return "var(--status-info)";
    default: return "var(--fg-tertiary)";
  }
}

function flagLabel(flag: Client["primaryFlag"]) {
  switch (flag) {
    case "risk": return "Load risk";
    case "warn": return "Watch";
    case "good": return "On track";
    case "info": return "Review";
    default: return "—";
  }
}

export function ClientsView({
  clients,
  disciplines,
  initialView = "list"
}: {
  clients: Client[];
  disciplines: Discipline[];
  initialView?: View;
}) {
  const router = useRouter();
  const [view, setView] = useState<View>(initialView);
  const [filter, setFilter] = useState<FilterId>("all");
  const [disciplineId, setDisciplineId] = useState<string | "all">("all");
  const [query, setQuery] = useState("");

  const disciplineById = useMemo(
    () => Object.fromEntries(disciplines.map((d) => [d.id, d])),
    [disciplines]
  );
  const flagged = clients.filter(
    (c) => c.primaryFlag === "risk" || c.primaryFlag === "warn"
  ).length;

  const countsByDiscipline = useMemo(() => {
    const m: Record<string, number> = {};
    for (const c of clients) {
      const id = c.disciplineId ?? "strength";
      m[id] = (m[id] ?? 0) + 1;
    }
    return m;
  }, [clients]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return clients.filter((c) => {
      if (q && !c.name.toLowerCase().includes(q)) return false;
      if (disciplineId !== "all" && (c.disciplineId ?? "strength") !== disciplineId) return false;
      switch (filter) {
        case "flagged":
          return c.primaryFlag === "risk" || c.primaryFlag === "warn";
        case "ontrack":
          return c.primaryFlag === "good";
        case "pain":
          return Boolean(c.painNote);
        case "review":
          return c.lastCheckin !== "Sun";
        default:
          return true;
      }
    });
  }, [clients, filter, query, disciplineId]);

  return (
    <>
      <TopHeader
        title="Clients"
        sub={`${clients.length} active · ${flagged} flagged`}
        right={
          <Link
            href="/coach/clients/new"
            style={{
              width: 32, height: 32, borderRadius: 99,
              background: "var(--fg-primary)", color: "var(--bg-surface)",
              display: "flex", alignItems: "center", justifyContent: "center",
              textDecoration: "none"
            }}
            aria-label="Invite client"
          >
            <IcPlus size={16} />
          </Link>
        }
      />

      <div style={{ padding: "0 16px 12px" }}>
        <SegmentedTabs<View>
          tabs={[
            { id: "list", label: "List" },
            { id: "cards", label: "Cards" },
            { id: "pulse", label: "Pulse" }
          ]}
          active={view}
          onChange={(v) => {
            if (v === "pulse") {
              router.push("/coach/clients/pulse");
              return;
            }
            setView(v);
          }}
        />
      </div>

      <div style={{ padding: "0 16px 10px" }}>
        <SearchBar placeholder="Search" value={query} onChange={setQuery} />
      </div>

      {/* Discipline filter row */}
      <div
        style={{
          display: "flex", gap: 6,
          padding: "0 16px 8px",
          overflowX: "auto", scrollbarWidth: "none"
        }}
      >
        <Chip active={disciplineId === "all"} onClick={() => setDisciplineId("all")}>
          All <span className="tab-num" style={{ opacity: 0.7 }}>{clients.length}</span>
        </Chip>
        {disciplines.map((d) => {
          const count = countsByDiscipline[d.id] ?? 0;
          if (count === 0) return null;
          const active = disciplineId === d.id;
          return (
            <Chip key={d.id} active={active} onClick={() => setDisciplineId(d.id)}>
              <span
                style={{
                  width: 6, height: 6, borderRadius: 99,
                  background: d.color, marginRight: 2
                }}
              />
              {d.short} <span className="tab-num" style={{ opacity: 0.7 }}>{count}</span>
            </Chip>
          );
        })}
      </div>

      {/* Flag/status filter row */}
      <div
        style={{
          display: "flex", gap: 6,
          padding: "0 16px 14px",
          overflowX: "auto", scrollbarWidth: "none"
        }}
      >
        {filterChips.map((f) => (
          <Chip key={f.id} active={filter === f.id} onClick={() => setFilter(f.id)}>
            {f.label}
          </Chip>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div style={{ padding: "0 20px" }}>
          <div
            className="card"
            style={{ textAlign: "center", padding: "28px 20px", display: "flex", flexDirection: "column", gap: 10, alignItems: "center" }}
          >
            <div style={{ fontSize: 14, fontWeight: 600, letterSpacing: "-0.01em" }}>
              No clients here yet
            </div>
            <div style={{ fontSize: 12, color: "var(--fg-secondary)" }}>
              {disciplineId === "all"
                ? "Bring someone in — onboarding takes them under a minute."
                : `No ${disciplineById[disciplineId]?.short ?? ""} clients yet — invite one or pick another discipline.`}
            </div>
            <Link
              href="/coach/clients/new"
              className="btn btn-primary"
              style={{ textDecoration: "none", marginTop: 4 }}
            >
              Invite a client
            </Link>
          </div>
        </div>
      ) : view === "list" ? (
        <ClientList clients={filtered} disciplineById={disciplineById} />
      ) : (
        <ClientCards clients={filtered} disciplineById={disciplineById} />
      )}
    </>
  );
}

function ClientList({
  clients: list,
  disciplineById
}: {
  clients: Client[];
  disciplineById: Record<string, Discipline>;
}) {
  return (
    <div style={{ padding: "0 16px" }}>
      <div
        style={{
          background: "var(--bg-surface)",
          border: "1px solid var(--border-subtle)",
          borderRadius: "var(--radius-lg)",
          boxShadow: "var(--shadow-xs)",
          overflow: "hidden"
        }}
      >
        {list.map((c, i) => (
          <Link
            key={c.id}
            href={`/coach/clients/${c.id}`}
            style={{
              textDecoration: "none", color: "inherit",
              display: "flex", alignItems: "center", gap: 12,
              padding: "12px 14px",
              borderBottom: i < list.length - 1 ? "1px solid var(--border-subtle)" : "none"
            }}
          >
            <Avatar name={c.name} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 2, flexWrap: "wrap" }}>
                <div style={{ fontSize: 14, fontWeight: 600, letterSpacing: "-0.01em", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {c.name}
                </div>
                <DisciplineBadge discipline={disciplineById[c.disciplineId ?? "strength"]} size="xs" />
                <span className={`badge ${c.primaryFlag}`}>{flagLabel(c.primaryFlag)}</span>
              </div>
              <div style={{ fontSize: 11, color: "var(--fg-tertiary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {c.programName} · Wk {c.programWeek}/{c.programWeeks} · Last check-in {c.lastCheckin}
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 2, flexShrink: 0 }}>
              {c.acwrTrend.length > 1 && (
                <Sparkline
                  data={c.acwrTrend}
                  color={trendColor(c.primaryFlag)}
                  width={56}
                  height={22}
                />
              )}
              <span className="tab-num mono" style={{ fontSize: 10, color: "var(--fg-tertiary)", letterSpacing: 0 }}>
                ACWR {c.acwr.toFixed(2)}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

function ClientCards({
  clients: list,
  disciplineById
}: {
  clients: Client[];
  disciplineById: Record<string, Discipline>;
}) {
  return (
    <div style={{ padding: "0 16px", display: "flex", flexDirection: "column", gap: 10 }}>
      {list.map((c) => {
        const d = disciplineById[c.disciplineId ?? "strength"];
        const pillarMap = c.pillarsByKey ?? (c.pillars as unknown as Record<string, { value: string; tone: Client["primaryFlag"]; sub: string }>);
        // Use the discipline's first three pillar keys for the card tiles,
        // falling back to load/adapt/body if a key isn't populated.
        const pillarKeys = d ? d.pillars.slice(0, 3).map((p) => p.key) : ["load", "adapt", "body"];
        return (
          <Link
            key={c.id}
            href={`/coach/clients/${c.id}`}
            style={{ textDecoration: "none", color: "inherit" }}
          >
            <div
              className="lift-card"
              style={{
                background: "var(--bg-surface)",
                border: "1px solid var(--border-subtle)",
                borderRadius: "var(--radius-lg)",
                boxShadow: "var(--shadow-sm)",
                padding: 14,
                display: "flex", flexDirection: "column", gap: 10
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <Avatar name={c.name} size={40} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    <div style={{ fontSize: 15, fontWeight: 600, letterSpacing: "-0.01em" }}>
                      {c.name}
                    </div>
                    <DisciplineBadge discipline={d} size="xs" />
                  </div>
                  <div style={{ fontSize: 11, color: "var(--fg-tertiary)", marginTop: 2 }}>
                    {c.programName} · Wk {c.programWeek}/{c.programWeeks}
                  </div>
                </div>
                <span className={`badge ${c.primaryFlag}`}>{flagLabel(c.primaryFlag)}</span>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6 }}>
                {pillarKeys.map((key, idx) => {
                  const pillar = pillarMap[key];
                  const spec = d?.pillars.find((p) => p.key === key);
                  const Icon = idx === 0 ? IcAlert : idx === 1 ? IcActivity : IcUser;
                  return (
                    <PillarTile
                      key={key}
                      name={spec?.label ?? key}
                      icon={<Icon size={14} />}
                      value={pillar?.value ?? "—"}
                      tone={pillar?.tone ?? "muted"}
                      sub={pillar?.sub ?? ""}
                    />
                  );
                })}
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
