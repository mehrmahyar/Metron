import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { Avatar, Chip, IconPill, SectionLabel, TopHeader } from "@/components/ui";
import { ProfileTabs } from "@/components/profile-tabs";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { IcChevR, IcInfo, IcMore } from "@/lib/icons";

export const dynamic = "force-dynamic";

type Tone = "good" | "warn" | "risk" | "info" | "muted";

export default async function AnalyticsOverview({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getSession();
  if (!session) redirect("/sign-in");

  const client = await db.client.findUnique({
    where: { id },
    include: { discipline: true, pillars: true }
  });
  if (!client) notFound();
  if (session.role === "COACH" && session.coachId !== client.coachId) notFound();

  const specs = client.discipline.pillarsSpec
    .split(";")
    .map((s) => s.split("|"))
    .map(([key, label, question]) => ({ key, label, question }));
  const pillarsByKey = Object.fromEntries(client.pillars.map((p) => [p.key, p]));

  const extras = [
    { slug: "radar", label: "Pillar radar", sub: "Shape of this week vs 4w ago" },
    { slug: "blocks", label: "Block comparison", sub: "Last four 4-week blocks" },
    { slug: "cohort", label: "Cohort position", sub: "vs others on same discipline" },
    { slug: "goals", label: "Goals & projections", sub: "Trend toward the goal" }
  ];

  return (
    <>
      <TopHeader
        back
        backHref={`/coach/clients/${client.id}`}
        crumbs={<>Clients / {client.name} / Analytics</>}
        right={<IconPill><IcMore size={18} /></IconPill>}
      />

      <div style={{ padding: "0 20px 12px", display: "flex", alignItems: "center", gap: 12 }}>
        <Avatar name={client.name} size={40} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 18, fontWeight: 600, letterSpacing: "-0.01em" }}>{client.name}</div>
          <div style={{ fontSize: 12, color: "var(--fg-secondary)" }}>
            {client.programName || "No program"}{client.programWeeks > 0 ? ` · Wk ${client.programWeek} of ${client.programWeeks}` : ""}
          </div>
        </div>
      </div>

      <ProfileTabs id={client.id} active="analytics" />

      <div style={{ padding: "16px 16px 12px", display: "flex", gap: 6, overflowX: "auto" }}>
        {(["4w", "8w", "12w", "All"] as const).map((r, i) => (
          <Chip key={r} active={i === 1}>{r}</Chip>
        ))}
      </div>

      <SectionLabel>Six pillars · {client.discipline.short}</SectionLabel>
      <div style={{ padding: "0 16px 20px", display: "flex", flexDirection: "column", gap: 8 }}>
        {specs.map(({ key, label, question }) => {
          const p = pillarsByKey[key];
          const tone: Tone = (p?.tone as Tone) || "muted";
          // Map common keys to legacy drilldown slugs
          const slug = ["perf", "onerm", "load", "adapt", "precision", "body"].includes(key)
            ? key
            : "perf"; // fallback to perf for discipline-specific keys (pace, ftp, splits, etc.)
          return (
            <Link
              key={key}
              href={`/coach/clients/${client.id}/analytics/${slug}`}
              style={{ textDecoration: "none", color: "inherit" }}
            >
              <div className="pillar-card" style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
                <div style={{
                  width: 36, height: 36, borderRadius: 8,
                  background: `var(--status-${tone}-subtle)`,
                  color: `var(--status-${tone})`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 11, fontWeight: 700
                }}>
                  {label.slice(0, 2).toUpperCase()}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span className="name" style={{ textTransform: "none", letterSpacing: 0, fontSize: 13, color: "var(--fg-primary)", fontWeight: 600 }}>{label}</span>
                    <span className={`dot ${tone === "muted" ? "muted" : tone}`} />
                  </div>
                  <div className="evidence" style={{ marginTop: 2 }}>{question}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div className="tab-num mono" style={{ fontSize: 16, fontWeight: 600, letterSpacing: "-0.01em" }}>
                    {p?.value || "—"}
                  </div>
                  <div style={{ fontSize: 10, color: "var(--fg-tertiary)" }}>{p?.sub || "Not enough data"}</div>
                </div>
                <IcChevR size={14} style={{ color: "var(--fg-tertiary)" }} />
              </div>
            </Link>
          );
        })}
      </div>

      <SectionLabel>Cross-pillar views</SectionLabel>
      <div style={{ padding: "0 16px 20px", display: "flex", flexDirection: "column", gap: 8 }}>
        {extras.map((e) => (
          <Link
            key={e.slug}
            href={`/coach/clients/${client.id}/analytics/${e.slug}`}
            style={{
              textDecoration: "none",
              color: "inherit",
              background: "var(--bg-surface)",
              border: "1px solid var(--border-subtle)",
              borderRadius: 10,
              padding: "12px 14px",
              display: "flex",
              alignItems: "center",
              gap: 10
            }}
          >
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 600 }}>{e.label}</div>
              <div style={{ fontSize: 11, color: "var(--fg-tertiary)", marginTop: 2 }}>{e.sub}</div>
            </div>
            <IcChevR size={14} style={{ color: "var(--fg-tertiary)" }} />
          </Link>
        ))}
      </div>

      <SectionLabel>About these pillars</SectionLabel>
      <div style={{ padding: "0 16px 24px" }}>
        <div className="card" style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
          <IcInfo size={16} style={{ color: "var(--fg-secondary)", marginTop: 2, flexShrink: 0 }} />
          <div style={{ fontSize: 13, lineHeight: 1.55, color: "var(--fg-secondary)" }}>
            Each {client.discipline.short.toLowerCase()} client gets six pillar tiles tuned to their sport: {specs.map((s) => s.label).join(" · ")}. Each pillar answers one question and is built from live workout + check-in data. Drill in for evidence.
          </div>
        </div>
      </div>
    </>
  );
}
