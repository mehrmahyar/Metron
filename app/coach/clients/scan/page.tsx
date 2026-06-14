"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Chip, SegmentedTabs, TopHeader } from "@/components/ui";
import { clients } from "@/lib/demo-data";
import type { PillarKey, Severity } from "@/lib/types";

type ScanFilter = "all" | "risk" | "warn" | "good";
type SortKey = "value" | "name" | "checkin";

const pillarChoices: { key: PillarKey; label: string }[] = [
  { key: "load", label: "Load" },
  { key: "perf", label: "Performance" },
  { key: "adapt", label: "Adapt" },
  { key: "precision", label: "Precision" },
  { key: "body", label: "Body" }
];

function toneColor(t: Severity) {
  switch (t) {
    case "risk":
      return "var(--status-risk)";
    case "warn":
      return "var(--status-warn)";
    case "good":
      return "var(--status-good)";
    case "info":
      return "var(--status-info)";
    default:
      return "var(--fg-tertiary)";
  }
}

function evidenceFor(pillar: PillarKey, c: (typeof clients)[number]) {
  const p = c.pillars[pillar];
  switch (pillar) {
    case "load":
      return `ACWR ${c.acwr.toFixed(2)} · ${p.sub}`;
    case "perf":
      return `${p.value} · ${p.sub}`;
    case "adapt":
      return `PEI ${c.pei.toFixed(1)} · ${p.sub}`;
    case "precision":
      return `${p.value} · ${p.sub}`;
    case "body":
      return `${p.value} · ${p.sub}`;
    default:
      return p.sub;
  }
}

export default function ClientScanPage() {
  const [pillar, setPillar] = useState<PillarKey>("load");
  const [filter, setFilter] = useState<ScanFilter>("all");
  const [sort, setSort] = useState<SortKey>("value");

  const counts = useMemo(() => {
    const c = { risk: 0, warn: 0, good: 0 };
    for (const cl of clients) {
      const t = cl.pillars[pillar].tone;
      if (t === "risk") c.risk++;
      else if (t === "warn") c.warn++;
      else if (t === "good") c.good++;
    }
    return c;
  }, [pillar]);

  const rows = useMemo(() => {
    const filtered = clients.filter((c) => {
      const t = c.pillars[pillar].tone;
      if (filter === "all") return true;
      return t === filter;
    });
    const sorted = [...filtered];
    if (sort === "name") {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sort === "checkin") {
      sorted.sort((a, b) => a.lastCheckin.localeCompare(b.lastCheckin));
    } else if (pillar === "load") {
      sorted.sort((a, b) => b.acwr - a.acwr);
    } else if (pillar === "adapt") {
      sorted.sort((a, b) => a.pei - b.pei);
    } else {
      const order: Severity[] = ["risk", "warn", "info", "muted", "good"];
      sorted.sort(
        (a, b) =>
          order.indexOf(a.pillars[pillar].tone) -
          order.indexOf(b.pillars[pillar].tone)
      );
    }
    return sorted;
  }, [pillar, filter, sort]);

  return (
    <>
      <TopHeader
        back
        backHref="/coach/clients"
        crumbs={<span>Clients / Scan</span>}
        title="Pillar scan"
        sub="One pillar at a time"
      />

      <div
        style={{
          padding: "0 16px 12px",
          display: "flex",
          gap: 6,
          overflowX: "auto",
          scrollbarWidth: "none"
        }}
      >
        {pillarChoices.map((p) => {
          const active = pillar === p.key;
          const cc = { risk: 0, warn: 0, good: 0 };
          for (const cl of clients) {
            const t = cl.pillars[p.key].tone;
            if (t === "risk") cc.risk++;
            else if (t === "warn") cc.warn++;
            else if (t === "good") cc.good++;
          }
          return (
            <button
              key={p.key}
              onClick={() => setPillar(p.key)}
              style={{
                padding: "8px 12px",
                borderRadius: 99,
                border: `1px solid ${active ? "var(--fg-primary)" : "var(--border-subtle)"}`,
                background: active ? "var(--fg-primary)" : "var(--bg-surface)",
                color: active ? "white" : "var(--fg-primary)",
                fontSize: 12,
                fontWeight: 500,
                display: "inline-flex",
                gap: 8,
                alignItems: "center",
                whiteSpace: "nowrap",
                cursor: "pointer",
                fontFamily: "inherit"
              }}
            >
              <span>{p.label}</span>
              <span
                className="tab-num mono"
                style={{
                  fontSize: 10,
                  display: "inline-flex",
                  gap: 4,
                  color: active ? "rgba(255,255,255,0.85)" : "var(--fg-tertiary)"
                }}
              >
                <span style={{ color: "var(--status-risk)" }}>{cc.risk}</span>
                <span>·</span>
                <span style={{ color: "var(--status-warn)" }}>{cc.warn}</span>
                <span>·</span>
                <span style={{ color: "var(--status-good)" }}>{cc.good}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div style={{ padding: "0 16px 12px" }}>
        <SegmentedTabs<ScanFilter>
          tabs={[
            { id: "all", label: `All ${clients.length}` },
            { id: "risk", label: `Red ${counts.risk}` },
            { id: "warn", label: `Amber ${counts.warn}` },
            { id: "good", label: `Green ${counts.good}` }
          ]}
          active={filter}
          onChange={setFilter}
          size="sm"
        />
      </div>

      {pillar === "load" && (
        <div style={{ padding: "0 16px 14px" }}>
          <ThresholdBand clients={rows} />
        </div>
      )}

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 20px 8px"
        }}
      >
        <span
          style={{
            fontSize: 11,
            fontWeight: 500,
            color: "var(--fg-secondary)",
            textTransform: "none",
            letterSpacing: 0,
          }}
        >
          {rows.length} {rows.length === 1 ? "client" : "clients"}
        </span>
        <div style={{ display: "flex", gap: 6 }}>
          <Chip active={sort === "value"} onClick={() => setSort("value")}>
            By value
          </Chip>
          <Chip active={sort === "name"} onClick={() => setSort("name")}>
            A–Z
          </Chip>
          <Chip active={sort === "checkin"} onClick={() => setSort("checkin")}>
            Check-in
          </Chip>
        </div>
      </div>

      <div style={{ padding: "0 16px 20px" }}>
        <div
          style={{
            background: "var(--bg-surface)",
            border: "1px solid var(--border-subtle)",
            borderRadius: "var(--radius-lg)",
            overflow: "hidden"
          }}
        >
          {rows.length === 0 ? (
            <div
              style={{
                padding: 24,
                textAlign: "center",
                fontSize: 13,
                color: "var(--fg-tertiary)"
              }}
            >
              No clients in this band.
            </div>
          ) : (
            rows.map((c, i) => {
              const p = c.pillars[pillar];
              return (
                <Link
                  key={c.id}
                  href={`/coach/clients/${c.id}`}
                  style={{
                    textDecoration: "none",
                    color: "inherit",
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    padding: "12px 14px",
                    borderBottom:
                      i < rows.length - 1
                        ? "1px solid var(--border-subtle)"
                        : "none"
                  }}
                >
                  <span
                    className="dot"
                    style={{
                      background: toneColor(p.tone),
                      width: 10,
                      height: 10
                    }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 600,
                        letterSpacing: "-0.01em"
                      }}
                    >
                      {c.name}
                    </div>
                    <div
                      style={{
                        fontSize: 11,
                        color: "var(--fg-tertiary)",
                        marginTop: 2
                      }}
                    >
                      {evidenceFor(pillar, c)}
                    </div>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "flex-end",
                      gap: 2
                    }}
                  >
                    <span
                      className="tab-num mono"
                      style={{
                        fontSize: 14,
                        fontWeight: 600,
                        letterSpacing: "-0.02em",
                        color: toneColor(p.tone)
                      }}
                    >
                      {p.value}
                    </span>
                    <span
                      style={{
                        fontSize: 10,
                        color: "var(--fg-tertiary)"
                      }}
                    >
                      {c.lastCheckin}
                    </span>
                  </div>
                </Link>
              );
            })
          )}
        </div>
      </div>
    </>
  );
}

// ──────────────────────────── ACWR threshold band ────────────────────────────
function ThresholdBand({ clients: list }: { clients: typeof clients }) {
  // 0.8 – 1.3 is the typical band. Below 0.8 = under, above 1.3 = risky.
  const min = 0.6;
  const max = 1.7;
  const span = max - min;
  const safeLeft = ((0.8 - min) / span) * 100;
  const safeRight = ((1.3 - min) / span) * 100;
  return (
    <div
      style={{
        background: "var(--bg-surface)",
        border: "1px solid var(--border-subtle)",
        borderRadius: "var(--radius-lg)",
        padding: 14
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
        <div
          style={{
            fontSize: 13,
            fontWeight: 500,
            letterSpacing: "-0.01em"
          }}
        >
          ACWR distribution
        </div>
        <div
          className="tab-num mono"
          style={{ fontSize: 10, color: "var(--fg-tertiary)" }}
        >
          Typical band 0.80–1.30
        </div>
      </div>
      <div
        style={{
          position: "relative",
          height: 28,
          background: "var(--bg-inset)",
          borderRadius: 6,
          overflow: "hidden"
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: `${safeLeft}%`,
            width: `${safeRight - safeLeft}%`,
            background: "var(--status-good-subtle)"
          }}
        />
        {list.map((c) => {
          const pct = Math.min(
            100,
            Math.max(0, ((c.acwr - min) / span) * 100)
          );
          return (
            <div
              key={c.id}
              title={`${c.name} · ${c.acwr.toFixed(2)}`}
              style={{
                position: "absolute",
                top: 4,
                bottom: 4,
                left: `calc(${pct}% - 4px)`,
                width: 8,
                borderRadius: 99,
                background: toneColor(c.pillars.load.tone),
                border: "1.5px solid var(--bg-surface)"
              }}
            />
          );
        })}
      </div>
      <div
        className="tab-num mono"
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: 10,
          color: "var(--fg-tertiary)",
          marginTop: 6
        }}
      >
        <span>{min.toFixed(1)}</span>
        <span>0.8</span>
        <span>1.0</span>
        <span>1.3</span>
        <span>{max.toFixed(1)}</span>
      </div>
    </div>
  );
}
