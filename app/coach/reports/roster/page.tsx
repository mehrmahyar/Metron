import Link from "next/link";
import { redirect } from "next/navigation";
import { Chip, IconPill, SectionLabel, StatTile, TopHeader } from "@/components/ui";
import { IcChevR, IcDownload, IcShare } from "@/lib/icons";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { scoreAllClients, rosterHealthScore } from "@/lib/analytics/priority";
import { loadPillarTiles } from "@/lib/analytics/tiles";

export const dynamic = "force-dynamic";

export default async function RosterReport() {
  const session = await getSession();
  if (!session || session.role !== "COACH" || !session.coachId) {
    redirect("/sign-in?next=/coach/reports/roster");
  }
  const coachId = session.coachId;
  const [clients, scores] = await Promise.all([
    db.client.findMany({ where: { coachId }, select: { id: true, name: true } }),
    scoreAllClients(coachId)
  ]);

  const clientById = Object.fromEntries(clients.map((c) => [c.id, c]));

  const flagged = scores.filter((s) => s.severity === "risk" || s.severity === "warn");
  const goodCount = scores.filter((s) => s.severity === "good" || s.severity === "info").length;
  const rosterScore = rosterHealthScore(scores);

  // Compute per-pillar tone distribution across the roster (top 6 pillars only).
  const tilesByClient = await Promise.all(clients.map((c) => loadPillarTiles(c.id)));
  type Tone = "good" | "warn" | "risk" | "muted" | "info";
  const pillarCounts = new Map<string, { label: string; good: number; warn: number; risk: number; muted: number }>();
  tilesByClient.forEach((tiles) => {
    tiles.forEach((t) => {
      const existing = pillarCounts.get(t.key) ?? {
        label: t.label,
        good: 0,
        warn: 0,
        risk: 0,
        muted: 0
      };
      const tone = t.tone as Tone;
      if (tone === "good" || tone === "info") existing.good++;
      else if (tone === "warn") existing.warn++;
      else if (tone === "risk") existing.risk++;
      else existing.muted++;
      pillarCounts.set(t.key, existing);
    });
  });

  const weekLabel = (() => {
    const now = new Date();
    const day = (now.getDay() + 6) % 7;
    const start = new Date(now);
    start.setDate(now.getDate() - day);
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    const f = (d: Date) => d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
    return `Week of ${f(start)} – ${f(end)}`;
  })();

  return (
    <>
      <TopHeader
        back
        backHref="/coach/reports"
        crumbs={<>Reports / Roster</>}
        right={
          <div style={{ display: "flex", gap: 6 }}>
            <IconPill><IcShare size={16} /></IconPill>
            <IconPill href="/coach/reports/roster/print"><IcDownload size={16} /></IconPill>
          </div>
        }
      />

      <div style={{ padding: "0 20px 12px" }}>
        <div style={{ fontSize: 11, color: "var(--fg-secondary)", textTransform: "none", letterSpacing: 0, fontWeight: 500 }}>
          Weekly roster report
        </div>
        <div style={{ fontSize: 26, fontWeight: 600, letterSpacing: "-0.02em", marginTop: 4 }}>{weekLabel}</div>
        <div style={{ fontSize: 12, color: "var(--fg-secondary)", marginTop: 4 }}>
          {clients.length} active {clients.length === 1 ? "client" : "clients"}
        </div>
        <div style={{ marginTop: 10, display: "flex", gap: 6 }}>
          {["Week", "Month", "Quarter"].map((r, i) => (
            <Chip key={r} active={i === 0}>{r}</Chip>
          ))}
        </div>
      </div>

      <SectionLabel>At a glance</SectionLabel>
      <div style={{ padding: "0 16px 16px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        <StatTile label="On track" value={goodCount} trend="good" trendText={`/ ${clients.length}`} source="green or info" />
        <StatTile label="Flagged" value={flagged.length} trend="warn" trendText="amber + red" source="needs attention" />
        <StatTile label="Roster score" value={rosterScore} trend={rosterScore >= 70 ? "good" : rosterScore >= 40 ? "warn" : "risk"} trendText="/ 100" source="mean client health" />
        <StatTile label="Most-flagged" value={flagged[0]?.flag ?? "—"} trend="muted" trendText="dominant signal" source="this week" />
      </div>

      {pillarCounts.size > 0 && (
        <>
          <SectionLabel>Pillar status breakdown</SectionLabel>
          <div style={{ padding: "0 16px 16px" }}>
            <div className="card">
              {Array.from(pillarCounts.entries()).map(([key, counts]) => (
                <div key={key} style={{ marginBottom: 14 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                    <span style={{ fontSize: 12, fontWeight: 500 }}>{counts.label}</span>
                    <span className="tab-num" style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>
                      {counts.good + counts.warn + counts.risk + counts.muted}
                    </span>
                  </div>
                  <div style={{ display: "flex", height: 8, borderRadius: 4, overflow: "hidden" }}>
                    <div style={{ flex: counts.good, background: "var(--status-good)" }} />
                    <div style={{ flex: counts.warn, background: "var(--status-warn)" }} />
                    <div style={{ flex: counts.risk, background: "var(--status-risk)" }} />
                    <div style={{ flex: counts.muted, background: "var(--bg-inset)" }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      <SectionLabel>At-risk clients</SectionLabel>
      <div style={{ padding: "0 16px 16px" }}>
        {flagged.length === 0 ? (
          <div className="card" style={{ padding: 16, fontSize: 13, color: "var(--fg-secondary)", textAlign: "center" }}>
            Roster is calm — no clients flagged.
          </div>
        ) : (
          <div className="card" style={{ padding: 0, overflow: "hidden" }}>
            {flagged.map((s, i, arr) => {
              const c = clientById[s.clientId];
              if (!c) return null;
              return (
                <Link
                  key={c.id}
                  href={`/coach/clients/${c.id}`}
                  style={{
                    textDecoration: "none",
                    color: "inherit",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "12px 14px",
                    borderBottom: i < arr.length - 1 ? "1px solid var(--border-subtle)" : "none"
                  }}
                >
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{c.name}</div>
                    <div style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>{s.detail}</div>
                  </div>
                  <span className={`badge ${s.severity === "risk" ? "risk" : "warn"}`}>{s.flag}</span>
                  <IcChevR size={14} style={{ color: "var(--fg-tertiary)" }} />
                </Link>
              );
            })}
          </div>
        )}
      </div>

      <div style={{ padding: "0 16px 20px" }}>
        <Link
          href="/coach/reports/roster/print"
          className="btn btn-primary"
          style={{ width: "100%", padding: 14, textDecoration: "none", justifyContent: "center" }}
        >
          Open printable view
        </Link>
      </div>
    </>
  );
}
