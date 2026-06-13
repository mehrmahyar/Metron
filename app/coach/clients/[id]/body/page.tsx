import { notFound, redirect } from "next/navigation";
import { Avatar, IconPill, StatTile, TopHeader } from "@/components/ui";
import { ProfileTabs } from "@/components/profile-tabs";
import { ChartShell, TrendLine } from "@/components/charts";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { IcMore } from "@/lib/icons";

export const dynamic = "force-dynamic";

function csvNums(s: string | null | undefined): number[] {
  if (!s) return [];
  return s
    .split(",")
    .map((p) => Number(p.trim()))
    .filter((n) => Number.isFinite(n));
}

export default async function BodyTab({ params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session || session.role !== "COACH" || !session.coachId) {
    redirect("/sign-in");
  }
  const { id } = await params;
  const client = await db.client.findUnique({ where: { id } });
  if (!client || client.coachId !== session.coachId) notFound();
  const series = csvNums(client.bodyweightSeriesCsv);
  const delta = client.bodyweight - client.bodyweightStart;
  const sign = delta >= 0 ? "+" : "";

  return (
    <>
      <TopHeader back backHref="/coach/clients" crumbs={<>Clients / {client.name}</>} right={<IconPill><IcMore size={18} /></IconPill>} />

      <div style={{ padding: "0 20px 12px", display: "flex", alignItems: "center", gap: 12 }}>
        <Avatar name={client.name} size={40} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 18, fontWeight: 600, letterSpacing: "-0.01em" }}>{client.name}</div>
          <div style={{ fontSize: 12, color: "var(--fg-secondary)" }}>
            {client.programName} · Wk {client.programWeek} of {client.programWeeks}
          </div>
        </div>
      </div>

      <ProfileTabs id={client.id} active="body" />

      <div style={{ padding: "16px 16px 14px" }}>
        <ChartShell
          question="How is bodyweight tracking against goal?"
          conclusion={`${sign}${delta.toFixed(1)} kg over 8 weeks — ${delta < 0 ? "on pace." : "holding."}`}
          source="7-day rolling average."
        >
          <TrendLine data={series.length ? series : [client.bodyweight]} fill />
        </ChartShell>
      </div>

      <div style={{ padding: "0 16px 16px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        <StatTile label="Bodyweight (7d)" value={`${client.bodyweight.toFixed(1)} kg`} trend={delta < 0 ? "good" : "muted"} trendText={`${sign}${delta.toFixed(1)} kg`} source="vs start" />
        <StatTile label="Goal" value={`${client.bodyweightGoal} kg`} trend="muted" trendText={`${(client.bodyweightGoal - client.bodyweight).toFixed(1)} kg to go`} source="target" />
        <StatTile label="Body fat %" value="18.4%" trend="good" trendText="−1.1%" source="DEXA est." />
        <StatTile label="Lean mass" value="58.2 kg" trend="good" trendText="+0.6 kg" source="DEXA est." />
      </div>

      <div style={{ padding: "0 16px 20px" }}>
        <div className="card">
          <div className="section-label" style={{ padding: 0, marginBottom: 8 }}>Measurements</div>
          {[
            { l: "Waist", v: "78.2 cm", d: "−1.4" },
            { l: "Hip", v: "98.0 cm", d: "−0.5" },
            { l: "Chest", v: "104.5 cm", d: "+0.3" },
            { l: "Arm", v: "36.8 cm", d: "+0.2" }
          ].map((m, i, arr) => (
            <div
              key={m.l}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "10px 0",
                borderBottom: i < arr.length - 1 ? "1px solid var(--border-subtle)" : "none"
              }}
            >
              <div style={{ fontSize: 13, fontWeight: 500 }}>{m.l}</div>
              <div style={{ display: "flex", gap: 12, alignItems: "baseline" }}>
                <span className="tab-num mono" style={{ fontSize: 14, fontWeight: 600 }}>{m.v}</span>
                <span className="tab-num" style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>{m.d}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
