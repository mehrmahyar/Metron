import Link from "next/link";
import { Avatar, IconPill, TopHeader } from "@/components/ui";
import { DisciplineBadge } from "@/components/discipline-badge";
import { getDisciplines } from "@/lib/data";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { IcSearch, IcMore, IcChevD } from "@/lib/icons";
import type { Client, Discipline, Severity } from "@/lib/types";

export const dynamic = "force-dynamic";

type Tone = "good" | "warn" | "risk" | "muted" | "info";

export default async function RosterPulsePage() {
  const session = await getSession();
  const disciplines = await getDisciplines();
  const disciplineById = Object.fromEntries(disciplines.map((d) => [d.id, d]));
  const rawClients = await db.client.findMany({
    where: session?.coachId ? { coachId: session.coachId } : undefined,
    include: { pillars: true },
    orderBy: { name: "asc" }
  });
  const clients = rawClients.map((c) => ({
    id: c.id,
    disciplineId: c.disciplineId,
    name: c.name,
    programName: c.programName || "—",
    programWeek: c.programWeek,
    programWeeks: c.programWeeks,
    primaryFlag: c.primaryFlag as "good" | "warn" | "risk" | "info" | "muted",
    lastCheckin: c.lastCheckin || "—",
    squatE1RM: c.squatE1RM,
    benchE1RM: c.benchE1RM,
    deadliftE1RM: c.deadliftE1RM,
    acwr: c.acwr,
    pei: c.pei,
    bodyweight: c.bodyweight,
    bodyweightStart: c.bodyweightStart,
    bodyweightGoal: c.bodyweightGoal,
    completion: c.completion,
    goal: c.goal,
    acwrTrend: c.acwrTrendCsv ? c.acwrTrendCsv.split(",").map(Number) : [],
    bodyweightSeries: c.bodyweightSeriesCsv ? c.bodyweightSeriesCsv.split(",").map(Number) : [],
    squatSeries: c.squatSeriesCsv ? c.squatSeriesCsv.split(",").map(Number) : [],
    pillarsByKey: Object.fromEntries(
      c.pillars.map((p) => [p.key, { value: p.value, tone: p.tone as "good" | "warn" | "risk" | "info" | "muted", sub: p.sub }])
    ),
    pillars: Object.fromEntries(
      c.pillars.map((p) => [p.key, { value: p.value, tone: p.tone, sub: p.sub }])
    ) as any,
    wellbeing: { sleep: c.sleep, energy: c.energy, stress: c.stress, soreness: c.soreness, mood: c.mood }
  }));

  // For each client, derive the 6 pillar tones + values in their discipline's order.
  const rows = clients.map((c) => buildRow(c, disciplineById[c.disciplineId ?? "strength"]));

  // Aggregate counts across all 6×N pillars.
  const flat = rows.flatMap((r) => r.tones);
  const total = flat.length || 1;
  const greens = flat.filter((t) => t === "good").length;
  const ambers = flat.filter((t) => t === "warn").length;
  const reds = flat.filter((t) => t === "risk").length;
  const mutes = total - greens - ambers - reds;

  // Sort rows by worst pillar (risk > warn > good > muted).
  const sortKey = (r: (typeof rows)[number]) => {
    if (r.tones.includes("risk")) return 0;
    if (r.tones.includes("warn")) return 1;
    return 2;
  };
  rows.sort((a, b) => sortKey(a) - sortKey(b));

  return (
    <>
      <TopHeader
        title="Roster pulse"
        sub={`${clients.length} clients · this week`}
        crumbs={
          <Link href="/coach/clients" style={{ color: "inherit", textDecoration: "none" }}>
            Clients
          </Link>
        }
        back
        backHref="/coach/clients"
        right={
          <div style={{ display: "flex", gap: 6 }}>
            <IconPill>
              <IcSearch size={16} />
            </IconPill>
            <IconPill>
              <IcMore size={18} />
            </IconPill>
          </div>
        }
      />

      {/* View toggle — lets the user switch back to List or Cards */}
      <div style={{ padding: "0 16px 12px" }}>
        <div
          style={{
            display: "flex",
            gap: 0,
            padding: 3,
            background: "var(--bg-inset)",
            borderRadius: 8
          }}
        >
          {[
            { id: "list", label: "List", href: "/coach/clients" },
            { id: "cards", label: "Cards", href: "/coach/clients?view=cards" },
            { id: "pulse", label: "Pulse", href: "/coach/clients/pulse" }
          ].map((t) => {
            const isActive = t.id === "pulse";
            return (
              <Link
                key={t.id}
                href={t.href}
                style={{
                  flex: 1,
                  padding: "8px 10px",
                  fontSize: 13,
                  fontWeight: 500,
                  textAlign: "center",
                  borderRadius: 6,
                  background: isActive ? "var(--bg-surface)" : "transparent",
                  color: isActive ? "var(--fg-primary)" : "var(--fg-secondary)",
                  boxShadow: isActive ? "0 1px 2px rgba(0,0,0,0.06)" : "none",
                  textDecoration: "none"
                }}
              >
                {t.label}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Aggregate band */}
      <div style={{ padding: "0 16px 14px" }}>
        <div
          style={{
            background: "var(--bg-surface)",
            border: "1px solid var(--border-subtle)",
            borderRadius: 14,
            padding: "14px 14px"
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
              marginBottom: 10
            }}
          >
            <span
              style={{
                fontSize: 11,
                color: "var(--fg-secondary)",
                textTransform: "none",
                letterSpacing: 0,
                fontWeight: 500
              }}
            >
              Pillar distribution
            </span>
            <span
              className="tab-num"
              style={{ fontSize: 10, color: "var(--fg-tertiary)" }}
            >
              {total} pillars · {clients.length} × 6
            </span>
          </div>
          <div
            style={{
              display: "flex",
              height: 12,
              borderRadius: 4,
              overflow: "hidden",
              gap: 2
            }}
          >
            {greens > 0 && (
              <div
                style={{
                  background: "var(--status-good)",
                  width: `${(greens / total) * 100}%`
                }}
              />
            )}
            {ambers > 0 && (
              <div
                style={{
                  background: "var(--status-warn)",
                  width: `${(ambers / total) * 100}%`
                }}
              />
            )}
            {reds > 0 && (
              <div
                style={{
                  background: "var(--status-risk)",
                  width: `${(reds / total) * 100}%`
                }}
              />
            )}
            {mutes > 0 && (
              <div
                style={{
                  background: "var(--bg-inset)",
                  width: `${(mutes / total) * 100}%`
                }}
              />
            )}
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginTop: 10,
              fontSize: 12,
              color: "var(--fg-secondary)"
            }}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <span className="dot good" style={{ width: 9, height: 9 }} /> {greens} green
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <span className="dot warn" style={{ width: 9, height: 9 }} /> {ambers} amber
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <span className="dot risk" style={{ width: 9, height: 9 }} /> {reds} risk
            </span>
          </div>
        </div>
      </div>

      {/* Sort & filter chips */}
      <div
        style={{
          padding: "0 16px 12px",
          display: "flex",
          gap: 6,
          overflowX: "auto"
        }}
      >
        {[
          { label: "Sort · Worst pillar", active: true, withChev: true },
          { label: `Reds ${reds}`, active: false },
          { label: `Ambers ${ambers}`, active: false },
          { label: `Greens ${greens}`, active: false }
        ].map((chip) => (
          <span
            key={chip.label}
            style={{
              flexShrink: 0,
              padding: "6px 10px",
              borderRadius: 99,
              background: chip.active ? "var(--fg-primary)" : "var(--bg-surface)",
              border:
                "1px solid " +
                (chip.active ? "var(--fg-primary)" : "var(--border-subtle)"),
              color: chip.active ? "white" : "var(--fg-secondary)",
              fontSize: 11,
              fontWeight: 500,
              display: "inline-flex",
              alignItems: "center",
              gap: 4
            }}
          >
            {chip.label}
            {chip.withChev && <IcChevD size={11} style={{ opacity: 0.7 }} />}
          </span>
        ))}
      </div>

      {/* Rich rows */}
      <div
        style={{
          padding: "0 16px 14px",
          display: "flex",
          flexDirection: "column",
          gap: 10
        }}
      >
        {rows.map((r) => (
          <PulseRow key={r.client.id} row={r} />
        ))}
      </div>

      <div style={{ padding: "0 20px 16px" }}>
        <div
          style={{
            fontSize: 11,
            color: "var(--fg-tertiary)",
            lineHeight: 1.5,
            textAlign: "center"
          }}
        >
          Tap any row to drill in · Pillar status = worst metric · refreshed nightly + on log.
        </div>
      </div>
    </>
  );
}

type Row = {
  client: Client;
  discipline?: Discipline;
  tones: Tone[];
  values: string[];
  shortLabels: string[];
  weekDelta: string;
  weekTone: Tone;
};

function buildRow(client: Client, discipline?: Discipline): Row {
  const pillarMap = client.pillarsByKey ?? {};
  const specs = discipline?.pillars ?? [];
  const tones: Tone[] = [];
  const values: string[] = [];
  const shortLabels: string[] = [];

  // Use the discipline's pillar order. Fall back to the legacy 6 strength keys.
  const keys = specs.length === 6
    ? specs.map((s) => s.key)
    : ["perf", "onerm", "load", "adapt", "precision", "body"];
  const shorts = specs.length === 6
    ? specs.map((s) => s.short)
    : ["Perf", "1RM", "Load", "Adapt", "Prec", "Body"];

  for (let i = 0; i < 6; i++) {
    const p = pillarMap[keys[i]];
    tones.push(((p?.tone as Tone) ?? "muted") as Tone);
    values.push(p?.value ?? "—");
    shortLabels.push(shorts[i]);
  }

  // Synthesize a weekly delta from the last two acwrTrend points where possible.
  const t = client.acwrTrend;
  let weekDelta = "0%";
  let weekTone: Tone = "muted";
  if (t.length >= 2) {
    const delta = ((t[t.length - 1] - t[t.length - 2]) / t[t.length - 2]) * 100;
    if (Number.isFinite(delta)) {
      const sign = delta > 0 ? "+" : delta < 0 ? "−" : "";
      weekDelta = `${sign}${Math.abs(delta).toFixed(1)}%`;
      weekTone = delta > 5 ? "warn" : delta < -5 ? "warn" : delta === 0 ? "muted" : "good";
    }
  }

  return { client, discipline, tones, values, shortLabels, weekDelta, weekTone };
}

function severityFromTones(tones: Tone[]): Severity {
  if (tones.includes("risk")) return "risk";
  if (tones.includes("warn")) return "warn";
  if (tones.every((t) => t === "muted")) return "muted";
  return "good";
}

function PulseRow({ row }: { row: Row }) {
  const { client, discipline, tones, values, shortLabels, weekDelta, weekTone } = row;
  const sev = severityFromTones(tones);
  const accent =
    sev === "risk"
      ? "var(--status-risk)"
      : sev === "warn"
        ? "var(--status-warn)"
        : sev === "muted"
          ? "var(--border-default)"
          : "var(--status-good)";

  return (
    <Link
      href={`/coach/clients/${client.id}`}
      style={{
        textDecoration: "none",
        color: "inherit",
        background: "var(--bg-surface)",
        border: "1px solid var(--border-subtle)",
        borderLeft: `3px solid ${accent}`,
        borderRadius: 10,
        padding: "10px 12px",
        display: "flex",
        flexDirection: "column",
        gap: 8
      }}
    >
      {/* Row 1: avatar + name + discipline + weekly delta */}
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <Avatar name={client.name} size={32} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
            <span
              style={{
                fontSize: 13,
                fontWeight: 600,
                letterSpacing: "-0.01em"
              }}
            >
              {client.name}
            </span>
            <DisciplineBadge discipline={discipline} size="xs" />
            <span style={{ flex: 1 }} />
            <span
              className="tab-num"
              style={{
                fontSize: 12,
                fontWeight: 600,
                color: `var(--status-${weekTone === "muted" ? "info" : weekTone})`
              }}
            >
              {weekDelta}
            </span>
          </div>
          <div
            className="tab-num"
            style={{ fontSize: 10, color: "var(--fg-tertiary)", marginTop: 1 }}
          >
            {client.programName} · W{client.programWeek}/{client.programWeeks} · {client.lastCheckin}
          </div>
        </div>
      </div>

      {/* Row 2: 6 inline pillar stats — dot + label + value */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(6, 1fr)",
          padding: "0 2px",
          gap: 4
        }}
      >
        {tones.map((tone, j) => (
          <div
            key={j}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-start",
              gap: 2
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <span
                className={`dot ${tone}`}
                style={{ width: 6, height: 6, flexShrink: 0 }}
              />
              <span
                style={{
                  fontSize: 8,
                  fontWeight: 600,
                  color: "var(--fg-tertiary)",
                  letterSpacing: 0,
                  textTransform: "none",
                }}
              >
                {shortLabels[j]}
              </span>
            </div>
            <span
              className="tab-num mono"
              style={{
                fontSize: 11,
                fontWeight: 600,
                color:
                  tone === "risk"
                    ? "var(--status-risk)"
                    : tone === "warn"
                      ? "var(--status-warn)"
                      : tone === "muted"
                        ? "var(--fg-tertiary)"
                        : "var(--fg-primary)",
                letterSpacing: "-0.01em"
              }}
            >
              {values[j]}
            </span>
          </div>
        ))}
      </div>
    </Link>
  );
}
