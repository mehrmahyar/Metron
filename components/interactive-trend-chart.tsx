"use client";
// Self-contained interactive SVG trend chart with hover tooltip,
// threshold bands, annotations and optional ghost-line comparison.
// No charting library — uses raw SVG + a floating HTML tooltip overlay.

import { useMemo, useRef, useState, type CSSProperties } from "react";

export type TrendTone = "good" | "warn" | "risk" | "info" | "muted";

export type TrendPoint = { date: string; value: number; context?: string };
export type TrendBand = {
  lo: number;
  hi: number;
  tone: "good" | "warn" | "risk";
  label?: string;
};
export type TrendAnnotationKind = "pr" | "deload" | "flag" | "milestone" | "check-in";
export type TrendAnnotation = { date: string; kind: TrendAnnotationKind; label: string };

export interface InteractiveTrendChartProps {
  data: TrendPoint[];
  bands?: TrendBand[];
  annotations?: TrendAnnotation[];
  comparison?: { date: string; value: number }[];
  formatValue?: (v: number) => string;
  unit?: string;
  tone?: TrendTone;
  yMin?: number;
  yMax?: number;
  height?: number;
}

const VB_W = 800;
const PAD = { l: 40, r: 12, t: 14, b: 26 };

function lineColor(tone: TrendTone): string {
  if (tone === "warn") return "var(--status-warn)";
  if (tone === "risk") return "var(--status-risk)";
  return "var(--accent-primary)";
}

function annotationColor(kind: TrendAnnotationKind): string {
  switch (kind) {
    case "pr":
      return "var(--status-good)";
    case "deload":
      return "var(--accent-primary)";
    case "flag":
    case "check-in":
      return "var(--status-warn)";
    case "milestone":
      return "var(--status-info)";
  }
}

function formatDateShort(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function niceTicks(min: number, max: number, count = 5): number[] {
  if (min === max) return [min];
  const range = max - min;
  const rough = range / (count - 1);
  const mag = Math.pow(10, Math.floor(Math.log10(rough)));
  const norm = rough / mag;
  const step = (norm < 1.5 ? 1 : norm < 3 ? 2 : norm < 7 ? 5 : 10) * mag;
  const start = Math.floor(min / step) * step;
  const ticks: number[] = [];
  for (let v = start; v <= max + 1e-9; v += step) ticks.push(Number(v.toFixed(6)));
  return ticks;
}

export default function InteractiveTrendChart({
  data,
  bands,
  annotations,
  comparison,
  formatValue,
  unit,
  tone = "info",
  yMin,
  yMax,
  height = 200
}: InteractiveTrendChartProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [hoverAnnot, setHoverAnnot] = useState<number | null>(null);

  const fmt = formatValue ?? ((v: number) => v.toFixed(2));

  const empty = !data || data.length < 2;

  const { xs, y, ticks, vbH, lineD, compD } = useMemo(() => {
    const vbH = height;
    if (empty) {
      return {
        xs: [] as number[],
        y: (_: number) => 0,
        ticks: [] as number[],
        vbH,
        lineD: "",
        compD: ""
      };
    }
    const valuesForRange = [
      ...data.map((d) => d.value),
      ...(comparison ?? []).map((d) => d.value),
      ...(bands ?? []).flatMap((b) => [b.lo, b.hi])
    ];
    const dataMin = Math.min(...valuesForRange);
    const dataMax = Math.max(...valuesForRange);
    const pad = (dataMax - dataMin) * 0.08 || 1;
    const lo = yMin ?? dataMin - pad;
    const hi = yMax ?? dataMax + pad;

    const xs = data.map(
      (_, i) => PAD.l + (i * (VB_W - PAD.l - PAD.r)) / (data.length - 1)
    );
    const y = (v: number) =>
      PAD.t + ((hi - v) / (hi - lo || 1)) * (vbH - PAD.t - PAD.b);

    const ticks = niceTicks(lo, hi, 5);

    const lineD = data
      .map((d, i) => `${i === 0 ? "M" : "L"}${xs[i].toFixed(1)} ${y(d.value).toFixed(1)}`)
      .join(" ");

    let compD = "";
    if (comparison && comparison.length >= 2) {
      const compXs = comparison.map(
        (_, i) => PAD.l + (i * (VB_W - PAD.l - PAD.r)) / (comparison.length - 1)
      );
      compD = comparison
        .map(
          (d, i) => `${i === 0 ? "M" : "L"}${compXs[i].toFixed(1)} ${y(d.value).toFixed(1)}`
        )
        .join(" ");
    }
    return { xs, y, ticks, vbH, lineD, compD };
  }, [data, comparison, bands, yMin, yMax, height, empty]);

  // X-axis date label positions (5-7 evenly distributed)
  const xLabels = useMemo(() => {
    if (empty) return [];
    const n = data.length;
    const targetCount = Math.min(6, n);
    if (targetCount <= 1) return [{ i: 0, label: formatDateShort(data[0].date) }];
    const out: { i: number; label: string }[] = [];
    for (let k = 0; k < targetCount; k++) {
      const i = Math.round((k * (n - 1)) / (targetCount - 1));
      out.push({ i, label: formatDateShort(data[i].date) });
    }
    return out;
  }, [data, empty]);

  // Annotation pin x positions (only ones within range)
  const annotPins = useMemo(() => {
    if (empty || !annotations?.length) return [];
    const t0 = new Date(data[0].date).getTime();
    const tN = new Date(data[data.length - 1].date).getTime();
    const span = tN - t0 || 1;
    return annotations
      .map((a, idx) => {
        const t = new Date(a.date).getTime();
        if (Number.isNaN(t) || t < t0 || t > tN) return null;
        const x = PAD.l + ((t - t0) / span) * (VB_W - PAD.l - PAD.r);
        return { x, a, idx };
      })
      .filter((v): v is { x: number; a: TrendAnnotation; idx: number } => !!v);
  }, [annotations, data, empty]);

  function handleMove(e: React.MouseEvent<SVGSVGElement>) {
    if (empty) return;
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const xPx = e.clientX - rect.left;
    // Translate to viewBox space
    const xVB = (xPx / rect.width) * VB_W;
    // Find nearest data index
    let best = 0;
    let bestDist = Infinity;
    for (let i = 0; i < xs.length; i++) {
      const d = Math.abs(xs[i] - xVB);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    }
    setHoverIdx(best);
  }

  function handleLeave() {
    setHoverIdx(null);
  }

  if (empty) {
    return (
      <div
        style={{
          height,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "var(--fg-tertiary)",
          fontSize: 13,
          background: "var(--bg-surface)",
          border: "1px solid var(--border-subtle)",
          borderRadius: 12
        }}
      >
        We&apos;ll know more after a few more sessions.
      </div>
    );
  }

  const main = lineColor(tone);

  // Compute tooltip pixel position
  let tooltipStyle: CSSProperties | null = null;
  if (hoverIdx !== null && wrapRef.current) {
    const wrapW = wrapRef.current.clientWidth || 1;
    const xPct = (xs[hoverIdx] / VB_W) * 100;
    const yPct = (y(data[hoverIdx].value) / vbH) * 100;
    const leftPx = (xPct / 100) * wrapW;
    const topPx = (yPct / 100) * height;
    tooltipStyle = {
      position: "absolute",
      left: Math.max(8, Math.min(wrapW - 8, leftPx)),
      top: Math.max(0, topPx - 12),
      transform: "translate(-50%, -100%)",
      pointerEvents: "none",
      background: "var(--fg-primary)",
      color: "var(--bg-surface)",
      padding: "6px 9px",
      borderRadius: 6,
      fontSize: 11,
      lineHeight: 1.4,
      whiteSpace: "nowrap",
      boxShadow: "0 4px 12px rgba(0,0,0,0.18)",
      zIndex: 5
    };
  }

  return (
    <div ref={wrapRef} style={{ position: "relative", width: "100%" }}>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${VB_W} ${vbH}`}
        width="100%"
        height={height}
        style={{ display: "block", touchAction: "none" }}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
      >
        {/* Bands */}
        {bands?.map((b, i) => {
          const yHi = y(b.hi);
          const yLo = y(b.lo);
          return (
            <rect
              key={i}
              x={PAD.l}
              y={Math.min(yHi, yLo)}
              width={VB_W - PAD.l - PAD.r}
              height={Math.abs(yLo - yHi)}
              fill={`var(--status-${b.tone}-subtle)`}
              opacity={0.6}
            />
          );
        })}

        {/* Y grid + labels */}
        {ticks.map((t, i) => {
          const yt = y(t);
          if (yt < PAD.t - 1 || yt > vbH - PAD.b + 1) return null;
          return (
            <g key={i}>
              <line
                x1={PAD.l}
                x2={VB_W - PAD.r}
                y1={yt}
                y2={yt}
                stroke="var(--border-subtle)"
                strokeWidth={0.6}
                strokeDasharray="2 3"
              />
              <text
                x={PAD.l - 6}
                y={yt + 3}
                fontSize={9}
                textAnchor="end"
                fill="var(--fg-tertiary)"
                fontFamily="var(--font-mono)"
              >
                {fmt(t)}
              </text>
            </g>
          );
        })}

        {/* X labels */}
        {xLabels.map(({ i, label }) => (
          <text
            key={i}
            x={xs[i]}
            y={vbH - 8}
            fontSize={9}
            textAnchor="middle"
            fill="var(--fg-tertiary)"
            fontFamily="var(--font-mono)"
          >
            {label}
          </text>
        ))}

        {/* Comparison ghost line */}
        {compD && (
          <path
            d={compD}
            fill="none"
            stroke="var(--fg-tertiary)"
            strokeWidth={1.5}
            strokeDasharray="3 3"
            opacity={0.5}
            strokeLinecap="round"
          />
        )}

        {/* Hover guide */}
        {hoverIdx !== null && (
          <line
            x1={xs[hoverIdx]}
            x2={xs[hoverIdx]}
            y1={PAD.t}
            y2={vbH - PAD.b}
            stroke="var(--border-default)"
            strokeWidth={1}
          />
        )}

        {/* Main line */}
        <path
          d={lineD}
          fill="none"
          stroke={main}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Data circles */}
        {data.map((d, i) => (
          <circle
            key={i}
            cx={xs[i]}
            cy={y(d.value)}
            r={hoverIdx === i ? 4.5 : 2.5}
            fill={main}
            stroke="var(--bg-surface)"
            strokeWidth={1.5}
          />
        ))}

        {/* Annotation pins on the X axis */}
        {annotPins.map(({ x, a, idx }) => {
          const c = annotationColor(a.kind);
          const baseY = vbH - PAD.b;
          return (
            <g
              key={idx}
              onMouseEnter={() => setHoverAnnot(idx)}
              onMouseLeave={() => setHoverAnnot(null)}
              style={{ cursor: "pointer" }}
            >
              <rect x={x - 2} y={baseY - 8} width={4} height={8} fill={c} rx={1} />
              <circle cx={x} cy={baseY - 10} r={3} fill={c} stroke="var(--bg-surface)" strokeWidth={1} />
              {/* Wider hit area */}
              <rect x={x - 8} y={baseY - 14} width={16} height={18} fill="transparent" />
            </g>
          );
        })}
      </svg>

      {/* Hover tooltip */}
      {hoverIdx !== null && tooltipStyle && (
        <div style={tooltipStyle}>
          <div style={{ fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>
            {fmt(data[hoverIdx].value)}
            {unit ? ` ${unit}` : ""}
          </div>
          <div style={{ opacity: 0.75, fontFamily: "var(--font-mono)" }}>
            {formatDateShort(data[hoverIdx].date)}
          </div>
          {data[hoverIdx].context && (
            <div style={{ opacity: 0.7, marginTop: 2 }}>{data[hoverIdx].context}</div>
          )}
        </div>
      )}

      {/* Annotation tooltip */}
      {hoverAnnot !== null && annotPins[hoverAnnot] && wrapRef.current && (
        <div
          style={{
            position: "absolute",
            left: (annotPins[hoverAnnot].x / VB_W) * wrapRef.current.clientWidth,
            top: height - PAD.b - 28,
            transform: "translate(-50%, -100%)",
            pointerEvents: "none",
            background: "var(--fg-primary)",
            color: "var(--bg-surface)",
            padding: "4px 8px",
            borderRadius: 5,
            fontSize: 10,
            whiteSpace: "nowrap",
            boxShadow: "0 4px 12px rgba(0,0,0,0.18)",
            zIndex: 5
          }}
        >
          {annotPins[hoverAnnot].a.label}
        </div>
      )}
    </div>
  );
}
