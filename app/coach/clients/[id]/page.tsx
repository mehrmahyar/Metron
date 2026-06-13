import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Avatar,
  Badge,
  IconPill,
  PillarTile,
  SectionLabel,
  TopHeader
} from "@/components/ui";
import { ProfileTabs } from "@/components/profile-tabs";
import { DisciplineBadge } from "@/components/discipline-badge";
import { MetronScore, OrbitalPillars } from "@/components/signature";
import { getClientWithDiscipline } from "@/lib/data";
import { loadPillarTileMap } from "@/lib/analytics/tiles";
import { clientHealthScore } from "@/lib/analytics/priority";
import { flagMeta } from "@/lib/utils";
import {
  IcMore,
  IcRefresh,
  IcSend,
  IcTrendUp,
  IcDumbbell,
  IcAlert,
  IcActivity,
  IcTarget,
  IcUser,
  IcClock,
  IcFlame,
  IcCheck
} from "@/lib/icons";

export const dynamic = "force-dynamic";

// Pick a pillar icon based on the pillar key — covers strength + running +
// cycling + hyrox + functional + team-sport + general-fitness key sets.
function pillarIcon(key: string): React.ReactNode {
  const map: Record<string, React.ReactNode> = {
    perf: <IcTrendUp size={14} />,
    onerm: <IcDumbbell size={14} />,
    load: <IcAlert size={14} />,
    adapt: <IcActivity size={14} />,
    precision: <IcTarget size={14} />,
    body: <IcUser size={14} />,
    pace: <IcActivity size={14} />,
    recovery: <IcRefresh size={14} />,
    adherence: <IcCheck size={14} />,
    ftp: <IcTrendUp size={14} />,
    splits: <IcClock size={14} />,
    wods: <IcFlame size={14} />,
    availability: <IcCheck size={14} />,
    consistency: <IcCheck size={14} />,
    strength: <IcDumbbell size={14} />,
    cardio: <IcActivity size={14} />,
    sleep: <IcRefresh size={14} />,
    mood: <IcUser size={14} />
  };
  return map[key] ?? <IcTrendUp size={14} />;
}

const WELLBEING_KEYS: Array<{
  key: "sleep" | "energy" | "stress" | "soreness" | "mood";
  label: string;
}> = [
  { key: "sleep", label: "Sleep" },
  { key: "energy", label: "Energy" },
  { key: "stress", label: "Stress" },
  { key: "soreness", label: "Soreness" },
  { key: "mood", label: "Mood" }
];

function wellbeingTone(v: number): "good" | "warn" | "risk" {
  if (v >= 4) return "good";
  if (v >= 3) return "warn";
  return "risk";
}

export default async function CoachClientOverviewPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const loaded = await getClientWithDiscipline(id);
  if (!loaded) notFound();
  const { client, discipline } = loaded;

  // Pillar tiles are now COMPUTED from this client's real logged data (workout
  // logs + check-ins), via the same derivers that power the drilldown pages.
  // The seeded `Pillar` table is no longer the source of truth for display.
  const tileMap = await loadPillarTileMap(client.id);

  // Composite score for the hero — computed from the client's priority signals.
  const heroScore = await clientHealthScore(client.id);

  // Orbital pillars — one entry per pillar in this discipline's spec.
  const orbitPillars = discipline.pillars.map((spec) => {
    const data = tileMap[spec.key];
    const tone = (data?.tone ?? "muted") as "good" | "warn" | "risk" | "info" | "muted";
    return { tone, label: spec.label };
  });
  const orbitLabels = discipline.pillars.map((p) => (p.label || "").slice(0, 4));

  const fm = flagMeta(client.primaryFlag);

  return (
    <>
      <TopHeader
        back
        backHref="/coach/clients"
        crumbs={`Clients / ${client.name}`}
        right={
          <IconPill>
            <IcMore size={18} />
          </IconPill>
        }
      />

      {/* Hero — gauge + identity + orbital pillars */}
      <div style={{ padding: "8px 16px 16px" }}>
        <div
          className="grid-texture rise"
          style={{
            borderRadius: "var(--r-lg)",
            border: "1px solid var(--border-default)",
            background: "var(--bg-raised)",
            boxShadow: "var(--sh-xs)",
            padding: "20px 20px 22px",
            display: "grid",
            gridTemplateColumns: "auto 1fr auto",
            gap: 20,
            alignItems: "center"
          }}
        >
          <MetronScore score={heroScore} size={156} stroke={12} label="METRON SCORE" />
          <div style={{ minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <Avatar name={client.name} size={44} />
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: "-0.02em" }}>{client.name}</div>
                <div style={{ fontSize: 12, color: "var(--fg-secondary)", marginTop: 2 }}>
                  {client.programName} · Week {client.programWeek} of {client.programWeeks}
                </div>
              </div>
            </div>
            <div style={{ marginTop: 12, display: "flex", gap: 6, flexWrap: "wrap" }}>
              <DisciplineBadge discipline={discipline} />
              <Badge tone={fm.tone}>{fm.label}</Badge>
              <Badge tone="neutral">Check-in {client.lastCheckin}</Badge>
            </div>
          </div>
          <div style={{ display: orbitPillars.length === 6 ? "block" : "none" }}>
            <OrbitalPillars pillars={orbitPillars} labels={orbitLabels} size={210} interactive={false} />
          </div>
        </div>
      </div>

      <ProfileTabs id={client.id} active="overview" />

      {/* Six Pillars — labels come from the client's discipline */}
      <div style={{ marginTop: 16 }}>
        <SectionLabel>
          Six pillars{" "}
          <span
            style={{
              color: "var(--fg-tertiary)",
              textTransform: "none",
              letterSpacing: 0,
              fontWeight: 500,
              marginLeft: 6
            }}
          >
            {discipline.name}
          </span>
        </SectionLabel>
      </div>
      <div
        className="pillar-grid"
        style={{
          padding: "0 16px 16px",
          gap: 8
        }}
      >
        {discipline.pillars.map((spec) => {
          const data = tileMap[spec.key] ?? { value: "—", tone: "muted" as const, sub: "" };
          return (
            <Link
              key={spec.key}
              href={`/coach/clients/${client.id}/analytics/${spec.key}`}
              style={{ textDecoration: "none", color: "inherit", display: "block" }}
            >
              <PillarTile
                name={spec.label}
                icon={pillarIcon(spec.key)}
                value={data.value}
                tone={data.tone}
                sub={data.sub}
              />
            </Link>
          );
        })}
      </div>

      {/* This week's check-in */}
      <SectionLabel>This week&apos;s check-in</SectionLabel>
      <div style={{ padding: "0 16px 14px" }}>
        <div className="card" style={{ padding: 14 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 10
            }}
          >
            <span style={{ fontSize: 12, color: "var(--fg-secondary)" }}>
              {client.lastCheckin === "—"
                ? "No check-in yet"
                : `Submitted ${client.lastCheckin} 8:42pm`}
            </span>
            {client.painNote && <span className="badge warn">Pain note</span>}
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(5, 1fr)",
              gap: 6,
              marginBottom: 12
            }}
          >
            {WELLBEING_KEYS.map((w) => {
              const v = client.wellbeing[w.key];
              const t = wellbeingTone(v);
              return (
                <div
                  key={w.key}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 4
                  }}
                >
                  <span
                    style={{
                      fontSize: 10,
                      color: "var(--fg-tertiary)",
                      textTransform: "none",
                      letterSpacing: 0,
                    }}
                  >
                    {w.label}
                  </span>
                  <div style={{ display: "flex", gap: 2 }}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <div
                        key={n}
                        style={{
                          width: 4,
                          height: 12,
                          borderRadius: 2,
                          background: n <= v ? `var(--status-${t})` : "var(--bg-inset)"
                        }}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
          {client.reflection && (
            <div
              style={{
                fontSize: 13,
                color: "var(--fg-primary)",
                lineHeight: 1.5,
                padding: "10px 12px",
                background: "var(--bg-inset)",
                borderRadius: 8,
                fontStyle: "italic"
              }}
            >
              &ldquo;{client.reflection}&rdquo;
            </div>
          )}
          <div
            className="reply-box"
            style={{
              marginTop: 10,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between"
            }}
          >
            <span>Reply to {client.name.split(" ")[0]}…</span>
            <IcSend size={16} />
          </div>
        </div>
      </div>

    </>
  );
}
