import { notFound } from "next/navigation";
import {
  Avatar,
  IconPill,
  SectionLabel,
  Sparkline,
  TopHeader
} from "@/components/ui";
import { clientById, coach } from "@/lib/demo-data";
import { IcDownload, IcShare } from "@/lib/icons";

export default async function ClientReportPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const client = clientById(id);
  if (!client) notFound();

  return (
    <>
      <TopHeader
        back
        backHref="/coach/reports"
        crumbs={<>Reports / {client.name}</>}
        right={
          <div style={{ display: "flex", gap: 8 }}>
            <IconPill>
              <IcShare size={18} />
            </IconPill>
            <IconPill>
              <IcDownload size={18} />
            </IconPill>
          </div>
        }
      />

      <div style={{ padding: "0 16px 16px" }}>
        <div
          style={{
            background: "var(--bg-surface)",
            border: "1px solid var(--border-subtle)",
            borderRadius: "var(--radius-lg)",
            padding: 16
          }}
        >
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <Avatar name={client.name} size={48} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  fontSize: 18,
                  fontWeight: 600,
                  letterSpacing: "-0.02em"
                }}
              >
                {client.name}
              </div>
              <div
                style={{
                  fontSize: 12,
                  color: "var(--fg-secondary)",
                  marginTop: 2
                }}
              >
                {client.programName} · Wk {client.programWeek}/{client.programWeeks}
              </div>
            </div>
          </div>

          <div
            style={{
              marginTop: 14,
              paddingTop: 12,
              borderTop: "1px solid var(--border-subtle)",
              display: "flex",
              justifyContent: "space-between",
              fontSize: 11,
              color: "var(--fg-tertiary)"
            }}
          >
            <span>Range: last 8 weeks</span>
            <span>
              Coach: {coach.firstName} {coach.lastName}
            </span>
          </div>
        </div>
      </div>

      <SectionLabel>Performance trend</SectionLabel>
      <div style={{ padding: "0 16px 16px" }}>
        <div
          className="chart-card"
          style={{
            background: "var(--bg-surface)",
            border: "1px solid var(--border-subtle)"
          }}
        >
          <div className="q">Squat e1RM</div>
          <div className="conclusion">
            +{(
              ((client.squatSeries[client.squatSeries.length - 1] -
                client.squatSeries[0]) /
                client.squatSeries[0]) *
                100
            ).toFixed(1)}
            % over 12 weeks
          </div>
          <div style={{ padding: "8px 14px 0" }}>
            <Sparkline
              data={client.squatSeries}
              color="var(--accent-primary)"
              width={280}
              height={64}
              fill
            />
          </div>
          <div className="source">Source: logged top sets · e1RM Epley</div>
        </div>
      </div>

      <SectionLabel>Volume summary</SectionLabel>
      <div style={{ padding: "0 16px 16px" }}>
        <div
          className="card"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 12
          }}
        >
          {[
            { label: "Sessions", value: "24" },
            { label: "Avg RPE", value: "7.6" },
            { label: "Tonnage", value: "62k" }
          ].map((m) => (
            <div key={m.label}>
              <div
                style={{
                  fontSize: 10,
                  textTransform: "none",
                  letterSpacing: 0,
                  color: "var(--fg-secondary)",
                  fontWeight: 500
                }}
              >
                {m.label}
              </div>
              <div
                className="tab-num"
                style={{
                  fontSize: 20,
                  fontWeight: 600,
                  letterSpacing: "-0.02em",
                  marginTop: 4
                }}
              >
                {m.value}
              </div>
            </div>
          ))}
        </div>
      </div>

      <SectionLabel>Adherence</SectionLabel>
      <div style={{ padding: "0 16px 16px" }}>
        <div className="card" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: 13
            }}
          >
            <span style={{ color: "var(--fg-secondary)" }}>On plan</span>
            <span
              className="tab-num"
              style={{ fontWeight: 600 }}
            >
              {client.completion}%
            </span>
          </div>
          <div
            style={{
              height: 6,
              background: "var(--bg-inset)",
              borderRadius: 99,
              overflow: "hidden"
            }}
          >
            <div
              style={{
                width: `${client.completion}%`,
                height: "100%",
                background: "var(--accent-primary)"
              }}
            />
          </div>
        </div>
      </div>

      <SectionLabel>Body composition</SectionLabel>
      <div style={{ padding: "0 16px 16px" }}>
        <div
          className="chart-card"
          style={{
            background: "var(--bg-surface)",
            border: "1px solid var(--border-subtle)"
          }}
        >
          <div className="q">Bodyweight</div>
          <div className="conclusion">
            {(
              client.bodyweightSeries[client.bodyweightSeries.length - 1] -
              client.bodyweightSeries[0]
            ).toFixed(1)}
            kg vs start ({client.bodyweightStart}kg)
          </div>
          <div style={{ padding: "8px 14px 0" }}>
            <Sparkline
              data={client.bodyweightSeries}
              color="var(--accent-primary)"
              width={280}
              height={48}
              fill
            />
          </div>
          <div className="source">Source: weekly weigh-in · 7d avg</div>
        </div>
      </div>

      <SectionLabel>Notes</SectionLabel>
      <div style={{ padding: "0 16px 24px" }}>
        <div
          className="card"
          style={{
            fontSize: 13,
            color: "var(--fg-secondary)",
            lineHeight: 1.5
          }}
        >
          {client.reflection ?? "No notes recorded for this range."}
        </div>
      </div>
    </>
  );
}
