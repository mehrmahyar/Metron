"use client";
// 4-tab page shell for a per-pillar drilldown.
// Wraps <InteractiveTrendChart/> and renders Sessions / Compare / Insights tabs.
// Coach audience gets all 4 tabs + action rows; athlete gets a simplified 3-tab view.

import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { Chip, IconPill, SegmentedTabs, TopHeader } from "@/components/ui";
import InteractiveTrendChart, {
  type TrendBand,
  type TrendTone
} from "@/components/interactive-trend-chart";
import { IcArrowD, IcArrowU, IcChevR } from "@/lib/icons";
import type { PillarDrilldownPayload, Tone } from "@/lib/analytics/types";
import { disclosureFor } from "@/lib/analytics/disclosures";

export interface PillarDrilldownProps {
  audience: "coach" | "athlete";
  clientName: string;
  clientId: string;
  payload: PillarDrilldownPayload;
  backHref: string;
}

type TabId = "trend" | "sessions" | "compare" | "insights";
type RangeId = "4w" | "8w" | "12w" | "all";

const RANGE_DAYS: Record<RangeId, number | null> = {
  "4w": 28,
  "8w": 56,
  "12w": 84,
  all: null
};

// Map full Tone (incl. info/muted) → chart-band tone (only good/warn/risk).
function toBandTone(t: Tone): TrendBand["tone"] {
  if (t === "good") return "good";
  if (t === "risk") return "risk";
  return "warn";
}

function toneColor(t: Tone): string {
  if (t === "muted") return "var(--fg-tertiary)";
  return `var(--status-${t})`;
}

function toneBg(t: Tone): string {
  if (t === "muted") return "var(--bg-inset)";
  return `var(--status-${t}-subtle)`;
}

function cardStyle(): React.CSSProperties {
  return {
    background: "var(--bg-surface)",
    border: "1px solid var(--border-subtle)",
    borderRadius: 12,
    padding: 14
  };
}

export default function PillarDrilldown({
  audience,
  clientName,
  clientId,
  payload,
  backHref
}: PillarDrilldownProps) {
  const isCoach = audience === "coach";
  const [tab, setTab] = useState<TabId>("trend");
  const [range, setRange] = useState<RangeId>("8w");
  const [compareOn, setCompareOn] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const disclosure = disclosureFor(payload.pillarKey);

  const tabs = useMemo(
    () =>
      isCoach
        ? ([
            { id: "trend" as TabId, label: "Trend" },
            { id: "sessions" as TabId, label: "Sessions" },
            { id: "compare" as TabId, label: "Compare" },
            { id: "insights" as TabId, label: "Insights" }
          ])
        : ([
            { id: "trend" as TabId, label: "Trend" },
            { id: "sessions" as TabId, label: "Sessions" },
            { id: "insights" as TabId, label: "Insights" }
          ]),
    [isCoach]
  );

  // Filter trend data by selected range
  const { rangeData, comparisonData } = useMemo(() => {
    const days = RANGE_DAYS[range];
    const sorted = [...payload.trendData].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );
    if (days === null) return { rangeData: sorted, comparisonData: null as null | typeof sorted };
    const now = Date.now();
    const cutoff = now - days * 24 * 60 * 60 * 1000;
    const cur = sorted.filter((p) => new Date(p.date).getTime() >= cutoff);
    const priorCutoff = now - days * 2 * 24 * 60 * 60 * 1000;
    const prior = sorted.filter(
      (p) =>
        new Date(p.date).getTime() >= priorCutoff &&
        new Date(p.date).getTime() < cutoff
    );
    return { rangeData: cur, comparisonData: prior };
  }, [payload.trendData, range]);

  const chartBands: TrendBand[] | undefined = payload.bands
    ? payload.bands.map((b) => ({
        lo: b.lo,
        hi: b.hi,
        tone: toBandTone(b.tone),
        label: b.label
      }))
    : undefined;

  const chartTone: TrendTone =
    payload.headlineTone === "good" ||
    payload.headlineTone === "warn" ||
    payload.headlineTone === "risk" ||
    payload.headlineTone === "info" ||
    payload.headlineTone === "muted"
      ? payload.headlineTone
      : "info";

  const crumbs = isCoach ? (
    <>Clients / {clientName} / Analytics / {payload.pillarLabel}</>
  ) : (
    <>Progress / {payload.pillarLabel}</>
  );

  const insights = isCoach ? payload.insightsCoach : payload.insightsAthlete;

  return (
    <>
      <TopHeader
        back
        backHref={backHref}
        crumbs={crumbs}
        title={payload.pillarLabel}
        sub={payload.question}
        right={
          isCoach ? (
            <IconPill href={`/coach/clients/${clientId}`}>
              <IcChevR size={18} />
            </IconPill>
          ) : undefined
        }
      />

      {/* Headline */}
      <div style={{ padding: "0 20px 14px" }}>
        <div
          className="mono"
          style={{
            fontSize: 32,
            fontWeight: 600,
            letterSpacing: "-0.02em",
            color: toneColor(payload.headlineTone),
            lineHeight: 1.1
          }}
        >
          {payload.headlineValue}
          {payload.unit && (
            <span
              style={{
                fontSize: 14,
                color: "var(--fg-tertiary)",
                fontWeight: 500,
                marginLeft: 6,
                letterSpacing: 0
              }}
            >
              {payload.unit}
            </span>
          )}
        </div>
        <div
          style={{
            fontSize: 11,
            color: "var(--fg-tertiary)",
            textTransform: "none",
            letterSpacing: 0,
            marginTop: 4,
            display: "flex",
            alignItems: "center",
            gap: 8
          }}
        >
          <span>Current</span>
          {disclosure && (
            <button
              type="button"
              onClick={() => setShowInfo((v) => !v)}
              aria-expanded={showInfo}
              style={{
                appearance: "none",
                border: "1px solid var(--border-subtle)",
                background: "transparent",
                color: "var(--fg-secondary)",
                borderRadius: 99,
                padding: "2px 9px",
                fontSize: 11,
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: 4
              }}
            >
              <span aria-hidden style={{ fontWeight: 600 }}>ⓘ</span> How to read this
            </button>
          )}
        </div>
        {disclosure && showInfo && (
          <div
            style={{
              marginTop: 10,
              background: "var(--bg-inset)",
              border: "1px solid var(--border-subtle)",
              borderRadius: 10,
              padding: "12px 14px",
              fontSize: 12.5,
              lineHeight: 1.5,
              color: "var(--fg-secondary)"
            }}
          >
            <div style={{ fontWeight: 600, color: "var(--fg-primary)", marginBottom: 4 }}>
              {disclosure.title}
            </div>
            <div style={{ marginBottom: 6 }}>{disclosure.formula}</div>
            <div style={{ color: "var(--fg-tertiary)" }}>{disclosure.caveat}</div>
          </div>
        )}
      </div>

      {/* Tab bar — horizontal scroll on overflow */}
      <div
        style={{
          padding: "0 16px 14px",
          overflowX: "auto"
        }}
      >
        <div style={{ minWidth: 320 }}>
          <SegmentedTabs tabs={tabs} active={tab} onChange={setTab} />
        </div>
      </div>

      {tab === "trend" && (
        <TrendTab
          isCoach={isCoach}
          range={range}
          setRange={setRange}
          compareOn={compareOn}
          setCompareOn={setCompareOn}
          rangeData={rangeData}
          comparisonData={comparisonData}
          bands={chartBands}
          annotations={payload.annotations}
          unit={payload.unit}
          tone={chartTone}
          statTiles={payload.statTiles}
          clientId={clientId}
        />
      )}

      {tab === "sessions" && <SessionsTab sessions={payload.sessions} />}

      {tab === "compare" && isCoach && <CompareTab comparison={payload.comparison} />}

      {tab === "insights" && <InsightsTab insights={insights} isCoach={isCoach} clientId={clientId} tone={payload.headlineTone} />}
    </>
  );
}

// ─────────────────────────── Trend tab ───────────────────────────

function TrendTab({
  isCoach,
  range,
  setRange,
  compareOn,
  setCompareOn,
  rangeData,
  comparisonData,
  bands,
  annotations,
  unit,
  tone,
  statTiles,
  clientId
}: {
  isCoach: boolean;
  range: RangeId;
  setRange: (r: RangeId) => void;
  compareOn: boolean;
  setCompareOn: (b: boolean) => void;
  rangeData: PillarDrilldownPayload["trendData"];
  comparisonData: PillarDrilldownPayload["trendData"] | null;
  bands: TrendBand[] | undefined;
  annotations: PillarDrilldownPayload["annotations"];
  unit: string | undefined;
  tone: TrendTone;
  statTiles: PillarDrilldownPayload["statTiles"];
  clientId: string;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, paddingBottom: 16 }}>
      {/* Range chips + comparison toggle */}
      <div
        style={{
          padding: "0 16px",
          display: "flex",
          gap: 6,
          flexWrap: "wrap",
          alignItems: "center"
        }}
      >
        {(["4w", "8w", "12w", "all"] as RangeId[]).map((r) => (
          <Chip key={r} active={range === r} onClick={() => setRange(r)}>
            {r === "all" ? "All" : r}
          </Chip>
        ))}
        {isCoach && (
          <div style={{ marginLeft: "auto" }}>
            <Chip active={compareOn} onClick={() => setCompareOn(!compareOn)}>
              Show comparison
            </Chip>
          </div>
        )}
      </div>

      {/* Chart card */}
      <div style={{ padding: "0 16px" }}>
        <div style={cardStyle()}>
          <InteractiveTrendChart
            data={rangeData}
            bands={bands}
            annotations={annotations}
            comparison={isCoach && compareOn && comparisonData ? comparisonData : undefined}
            unit={unit}
            tone={tone}
            height={220}
          />
        </div>
      </div>

      {/* Stat tiles grid */}
      {statTiles.length > 0 && (
        <div
          style={{
            padding: "0 16px",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
            gap: 8
          }}
        >
          {statTiles.map((s, i) => (
            <div key={i} className="stat-tile">
              <div className="label">{s.label}</div>
              <div className="value" style={{ color: toneColor(s.tone) }}>
                {s.value}
              </div>
              {s.sub && <div className="source">{s.sub}</div>}
            </div>
          ))}
        </div>
      )}

      {/* Coach-only action */}
      {isCoach && (
        <div style={{ padding: "0 16px" }}>
          <Link
            href={`/coach/clients/${clientId}/program`}
            className="btn btn-primary"
            style={{ width: "100%", padding: 14, textDecoration: "none" }}
          >
            Adjust this week&rsquo;s program
          </Link>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────── Sessions tab ───────────────────────────

function SessionsTab({ sessions }: { sessions: PillarDrilldownPayload["sessions"] }) {
  if (!sessions.length) {
    return (
      <div style={{ padding: "8px 16px 16px" }}>
        <div
          style={{
            ...cardStyle(),
            color: "var(--fg-tertiary)",
            fontSize: 13,
            textAlign: "center",
            padding: 28
          }}
        >
          No sessions logged in this period yet.
        </div>
      </div>
    );
  }
  return (
    <div style={{ padding: "0 16px 16px" }}>
      <div style={{ ...cardStyle(), padding: 0, overflow: "hidden" }}>
        {sessions.map((s, i) => {
          const row = (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "12px 14px",
                borderBottom:
                  i < sessions.length - 1 ? "1px solid var(--border-subtle)" : "none"
              }}
            >
              <div
                className="mono"
                style={{
                  fontSize: 11,
                  color: "var(--fg-tertiary)",
                  width: 56,
                  flexShrink: 0
                }}
              >
                {formatDate(s.date)}
              </div>
              <div style={{ flex: 1, fontSize: 14, fontWeight: 600 }}>{s.title}</div>
              <div
                className="mono"
                style={{
                  fontSize: 12,
                  color: "var(--fg-secondary)",
                  textAlign: "right"
                }}
              >
                {s.metric}
              </div>
            </div>
          );
          return s.href ? (
            <Link
              key={i}
              href={s.href}
              style={{ display: "block", textDecoration: "none", color: "inherit" }}
            >
              {row}
            </Link>
          ) : (
            row
          );
        })}
      </div>
    </div>
  );
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

// ─────────────────────────── Compare tab ───────────────────────────

function CompareTab({ comparison }: { comparison: PillarDrilldownPayload["comparison"] }) {
  if (!comparison.length) {
    return (
      <div style={{ padding: "8px 16px 16px" }}>
        <div
          style={{
            ...cardStyle(),
            color: "var(--fg-tertiary)",
            fontSize: 13,
            textAlign: "center",
            padding: 28
          }}
        >
          Not enough prior data yet.
        </div>
      </div>
    );
  }
  return (
    <div style={{ padding: "0 16px 16px" }}>
      <div style={{ ...cardStyle(), padding: 0, overflow: "hidden" }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            background: "var(--bg-inset)",
            padding: "8px 14px",
            fontSize: 10,
            textTransform: "none",
            letterSpacing: 0,
            fontWeight: 500,
            color: "var(--fg-secondary)"
          }}
        >
          <span>This 4 weeks</span>
          <span>Prior 4 weeks</span>
        </div>
        {comparison.map((c, i) => {
          const tone: Tone =
            c.deltaPct === null
              ? "muted"
              : c.deltaPct >= 0
                ? c.toneOnImprovement
                : c.toneOnImprovement === "good"
                  ? "risk"
                  : c.toneOnImprovement === "risk"
                    ? "good"
                    : c.toneOnImprovement;
          const up = (c.deltaPct ?? 0) >= 0;
          return (
            <div
              key={i}
              style={{
                padding: "12px 14px",
                borderBottom:
                  i < comparison.length - 1 ? "1px solid var(--border-subtle)" : "none"
              }}
            >
              <div
                style={{
                  fontSize: 11,
                  color: "var(--fg-secondary)",
                  fontWeight: 500,
                  marginBottom: 6
                }}
              >
                {c.label}
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr auto",
                  gap: 10,
                  alignItems: "baseline"
                }}
              >
                <div
                  className="mono"
                  style={{ fontSize: 16, fontWeight: 600, letterSpacing: "-0.01em" }}
                >
                  {c.current}
                </div>
                <div
                  className="mono"
                  style={{ fontSize: 16, fontWeight: 500, color: "var(--fg-tertiary)" }}
                >
                  {c.prior}
                </div>
                {c.deltaPct !== null && (
                  <div
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 2,
                      color: toneColor(tone),
                      fontSize: 12,
                      fontWeight: 600,
                      fontVariantNumeric: "tabular-nums"
                    }}
                  >
                    {up ? <IcArrowU size={12} /> : <IcArrowD size={12} />}
                    {Math.abs(c.deltaPct).toFixed(0)}%
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─────────────────────────── Insights tab ───────────────────────────

function InsightsTab({
  insights,
  isCoach,
  clientId,
  tone
}: {
  insights: PillarDrilldownPayload["insightsCoach"];
  isCoach: boolean;
  clientId: string;
  tone: Tone;
}) {
  return (
    <div style={{ padding: "0 16px 16px", display: "flex", flexDirection: "column", gap: 12 }}>
      {/* Headline card */}
      <div
        style={{
          background: toneBg(tone),
          border: "1px solid var(--border-subtle)",
          borderRadius: 12,
          padding: 16
        }}
      >
        <div
          style={{
            fontSize: 15,
            fontWeight: 600,
            color: toneColor(tone),
            lineHeight: 1.4,
            letterSpacing: "-0.01em"
          }}
        >
          {insights.headline}
        </div>
      </div>

      {/* Why */}
      {insights.why.length > 0 && (
        <div style={cardStyle()}>
          <SectionHeading>Why</SectionHeading>
          <BulletList items={insights.why} />
        </div>
      )}

      {/* What to do */}
      {insights.whatToDo.length > 0 && (
        <div style={cardStyle()}>
          <SectionHeading>{isCoach ? "What to do" : "What you can do"}</SectionHeading>
          <BulletList items={insights.whatToDo} />
        </div>
      )}

      {/* Coach actions */}
      {isCoach && (
        <div style={{ display: "flex", gap: 8 }}>
          <Link
            href={`/coach/clients/${clientId}/program`}
            className="btn btn-primary"
            style={{ flex: 1, padding: 12, textDecoration: "none" }}
          >
            Open program
          </Link>
          <Link
            href={`/coach/inbox/t-${clientId}`}
            className="btn btn-secondary"
            style={{ flex: 1, padding: 12, textDecoration: "none" }}
          >
            Open inbox
          </Link>
        </div>
      )}
    </div>
  );
}

function SectionHeading({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        fontSize: 11,
        fontWeight: 500,
        color: "var(--fg-secondary)",
        textTransform: "none",
        letterSpacing: 0,
        marginBottom: 8
      }}
    >
      {children}
    </div>
  );
}

function BulletList({ items }: { items: string[] }) {
  return (
    <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 8 }}>
      {items.map((t, i) => (
        <li
          key={i}
          style={{
            display: "flex",
            gap: 8,
            fontSize: 13,
            color: "var(--fg-primary)",
            lineHeight: 1.5
          }}
        >
          <span style={{ color: "var(--fg-tertiary)", flexShrink: 0 }}>•</span>
          <span>{t}</span>
        </li>
      ))}
    </ul>
  );
}
