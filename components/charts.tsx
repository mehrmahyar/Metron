// Shared SVG chart primitives. Custom, no library.
import type { CSSProperties, ReactNode } from "react";

type CardTone = "good" | "warn" | "risk" | "info" | "accent" | "neutral";

const TONE_DOT: Record<CardTone, string> = {
  good: "var(--good)",
  warn: "var(--warn)",
  risk: "var(--risk)",
  info: "var(--info)",
  accent: "var(--accent)",
  neutral: "var(--fg-tertiary)"
};

export function ChartShell({
  question,
  conclusion,
  source,
  tone = "neutral",
  children,
  style
}: {
  question: ReactNode;
  conclusion?: ReactNode;
  source?: ReactNode;
  tone?: CardTone;
  children: ReactNode;
  style?: CSSProperties;
}) {
  return (
    <div className="chart-card" style={style}>
      <div className="q">{question}</div>
      <div style={{ padding: "10px 14px 4px" }}>{children}</div>
      {conclusion && (
        <div className="conclusion" style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: 999,
              background: TONE_DOT[tone],
              flexShrink: 0
            }}
          />
          <span>{conclusion}</span>
        </div>
      )}
      {source && <div className="source">{source}</div>}
    </div>
  );
}

// V2 alias — same component, new-philosophy naming
export const ChartCard = ChartShell;

// ACWR threshold line chart
export function ACWRChart({ data }: { data: number[] }) {
  const w = 320, h = 140, pad = { l: 24, r: 10, t: 8, b: 18 };
  const min = 0.5, max = 1.7;
  const xs = data.map((_, i) => pad.l + (i * (w - pad.l - pad.r)) / (data.length - 1));
  const y = (v: number) => pad.t + ((max - v) / (max - min)) * (h - pad.t - pad.b);

  const bandRect = (lo: number, hi: number, color: string) => (
    <rect x={pad.l} y={y(hi)} width={w - pad.l - pad.r} height={y(lo) - y(hi)} fill={color} opacity={0.35} />
  );

  const lineD = data.map((v, i) => `${i === 0 ? "M" : "L"}${xs[i].toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
  const last = data[data.length - 1];

  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={h} style={{ display: "block" }}>
      {bandRect(0.5, 0.8, "var(--status-warn-subtle)")}
      {bandRect(0.8, 1.3, "var(--status-good-subtle)")}
      {bandRect(1.3, 1.5, "var(--status-warn-subtle)")}
      {bandRect(1.5, 1.7, "var(--status-risk-subtle)")}
      {[0.8, 1.0, 1.3, 1.5].map((v) => (
        <g key={v}>
          <line x1={pad.l} x2={w - pad.r} y1={y(v)} y2={y(v)} stroke="var(--border-subtle)" strokeWidth="0.5" strokeDasharray="2 3" />
          <text x={pad.l - 4} y={y(v) + 3} fontSize="9" textAnchor="end" fill="var(--fg-tertiary)" fontFamily="var(--font-mono)">{v.toFixed(1)}</text>
        </g>
      ))}
      {data.map((_, i) => (
        <text key={i} x={xs[i]} y={h - 4} fontSize="9" textAnchor="middle" fill="var(--fg-tertiary)" fontFamily="var(--font-mono)">{`W${i + 1}`}</text>
      ))}
      <path d={lineD} fill="none" stroke="var(--fg-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      {data.map((v, i) => {
        const tone = v > 1.5 ? "risk" : v > 1.3 ? "warn" : "good";
        return (
          <circle
            key={i}
            cx={xs[i]}
            cy={y(v)}
            r={i === data.length - 1 ? 5 : 3}
            fill={`var(--status-${tone})`}
            stroke="var(--bg-surface)"
            strokeWidth="2"
          />
        );
      })}
      <g>
        <rect x={xs[xs.length - 1] - 22} y={y(last) - 24} width="44" height="18" rx="4" fill="var(--fg-primary)" />
        <text x={xs[xs.length - 1]} y={y(last) - 12} fontSize="10" textAnchor="middle" fill="white" fontWeight="600" fontFamily="var(--font-mono)">{last.toFixed(2)}</text>
      </g>
    </svg>
  );
}

// Smooth line with optional area fill — used for e1RM / bodyweight trends
export function TrendLine({
  data,
  color = "var(--accent-primary)",
  fill = true,
  showMarkers = true,
  height = 140
}: {
  data: number[];
  color?: string;
  fill?: boolean;
  showMarkers?: boolean;
  height?: number;
}) {
  const w = 320, h = height, pad = { l: 24, r: 10, t: 12, b: 18 };
  const min = Math.min(...data) * 0.96;
  const max = Math.max(...data) * 1.04;
  const xs = data.map((_, i) => pad.l + (i * (w - pad.l - pad.r)) / (data.length - 1));
  const y = (v: number) => pad.t + ((max - v) / (max - min)) * (h - pad.t - pad.b);

  const d = data.map((v, i) => `${i === 0 ? "M" : "L"}${xs[i].toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
  const area = `${d} L${xs[xs.length - 1]} ${h - pad.b} L${xs[0]} ${h - pad.b} Z`;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={h} style={{ display: "block" }}>
      {fill && (
        <defs>
          <linearGradient id="trendgrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.3" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
      )}
      {[0, 0.5, 1].map((p) => {
        const yp = pad.t + (1 - p) * (h - pad.t - pad.b);
        const val = min + (max - min) * p;
        return (
          <g key={p}>
            <line x1={pad.l} x2={w - pad.r} y1={yp} y2={yp} stroke="var(--border-subtle)" strokeWidth="0.5" strokeDasharray="2 3" />
            <text x={pad.l - 4} y={yp + 3} fontSize="9" textAnchor="end" fill="var(--fg-tertiary)" fontFamily="var(--font-mono)">{val.toFixed(0)}</text>
          </g>
        );
      })}
      {fill && <path d={area} fill="url(#trendgrad)" />}
      <path d={d} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {showMarkers &&
        data.map((v, i) =>
          i % Math.max(1, Math.floor(data.length / 6)) === 0 || i === data.length - 1 ? (
            <circle
              key={i}
              cx={xs[i]}
              cy={y(v)}
              r={i === data.length - 1 ? 5 : 3}
              fill={i === data.length - 1 ? color : "var(--bg-surface)"}
              stroke={color}
              strokeWidth="2"
            />
          ) : null
        )}
    </svg>
  );
}

// Grouped bar (planned vs actual)
export function GroupedBars({
  planned,
  actual,
  labels
}: {
  planned: number[];
  actual: number[];
  labels: string[];
}) {
  const w = 320, h = 140, pad = { l: 24, r: 10, t: 8, b: 22 };
  const max = Math.max(...planned, ...actual) * 1.1;
  const groupW = (w - pad.l - pad.r) / labels.length;
  const barW = (groupW - 4) / 2;
  const y = (v: number) => pad.t + ((max - v) / max) * (h - pad.t - pad.b);

  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={h} style={{ display: "block" }}>
      {[0, 0.5, 1].map((p) => {
        const yp = pad.t + (1 - p) * (h - pad.t - pad.b);
        return <line key={p} x1={pad.l} x2={w - pad.r} y1={yp} y2={yp} stroke="var(--border-subtle)" strokeWidth="0.5" />;
      })}
      {labels.map((l, i) => {
        const gx = pad.l + i * groupW + 2;
        const pH = (h - pad.b) - y(planned[i]);
        const aH = (h - pad.b) - y(actual[i]);
        return (
          <g key={l}>
            <rect x={gx} y={y(planned[i])} width={barW} height={pH} rx="1.5" fill="var(--data-planned)" opacity={0.85} />
            <rect x={gx + barW + 2} y={y(actual[i])} width={barW} height={aH} rx="1.5" fill="var(--data-actual)" opacity={0.85} />
            <text x={gx + groupW / 2} y={h - 6} fontSize="9" textAnchor="middle" fill="var(--fg-tertiary)" fontFamily="var(--font-mono)">{l}</text>
          </g>
        );
      })}
    </svg>
  );
}

// 12-wk heatmap (adherence)
export function AdherenceHeatmap({ rows = 7, cols = 12, data }: { rows?: number; cols?: number; data?: number[][] }) {
  // data[row][col] = 0..1 completion intensity. Generate plausible if not given.
  const grid = data ?? Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => {
      // some days "off", others 60-100%
      if (r === 1 || r === 3 || r === 5) return 0;
      const base = 0.6 + 0.4 * Math.sin((r + c) * 0.7);
      return Math.max(0, Math.min(1, base));
    })
  );
  const cell = 18, gap = 3;
  const w = cols * (cell + gap), h = rows * (cell + gap);
  const dayLabels = ["M", "T", "W", "T", "F", "S", "S"];

  return (
    <div style={{ display: "flex", gap: 6, alignItems: "flex-start" }}>
      <div style={{ display: "flex", flexDirection: "column", gap, paddingTop: 2 }}>
        {dayLabels.slice(0, rows).map((d, i) => (
          <div key={i} style={{ height: cell, fontSize: 10, color: "var(--fg-tertiary)", fontFamily: "var(--font-mono)", display: "flex", alignItems: "center" }}>{d}</div>
        ))}
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={h} style={{ display: "block" }}>
        {grid.map((row, r) =>
          row.map((v, c) => {
            const color = v === 0 ? "var(--bg-inset)" : `rgba(42,111,107,${0.25 + v * 0.65})`;
            return (
              <rect
                key={`${r}-${c}`}
                x={c * (cell + gap)}
                y={r * (cell + gap)}
                width={cell}
                height={cell}
                rx="3"
                fill={color}
              />
            );
          })
        )}
      </svg>
    </div>
  );
}

// 6-pillar radar (now vs prior period)
export function PillarRadar({
  now,
  prior,
  labels
}: {
  now: number[]; // 0..1
  prior: number[];
  labels: string[];
}) {
  const size = 240, cx = size / 2, cy = size / 2, r = size / 2 - 24;
  const n = labels.length;
  const angle = (i: number) => (-Math.PI / 2) + (i / n) * Math.PI * 2;
  const point = (i: number, v: number) => [cx + Math.cos(angle(i)) * r * v, cy + Math.sin(angle(i)) * r * v];

  const polyD = (vals: number[]) =>
    vals
      .map((v, i) => {
        const [x, y] = point(i, v);
        return `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(" ") + " Z";

  return (
    <svg viewBox={`0 0 ${size} ${size}`} width="100%" height={size} style={{ display: "block" }}>
      {[0.25, 0.5, 0.75, 1].map((p) => (
        <circle key={p} cx={cx} cy={cy} r={r * p} fill="none" stroke="var(--border-subtle)" strokeWidth="0.6" />
      ))}
      {labels.map((_, i) => {
        const [x, y] = point(i, 1);
        return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="var(--border-subtle)" strokeWidth="0.6" />;
      })}
      <path d={polyD(prior)} fill="var(--fg-tertiary)" opacity="0.15" stroke="var(--fg-tertiary)" strokeWidth="1" />
      <path d={polyD(now)} fill="var(--accent-primary)" opacity="0.18" stroke="var(--accent-primary)" strokeWidth="1.6" />
      {labels.map((l, i) => {
        const [x, y] = point(i, 1.18);
        return (
          <text
            key={l}
            x={x}
            y={y}
            fontSize="10"
            fontWeight="500"
            textAnchor="middle"
            dominantBaseline="middle"
            fill="var(--fg-secondary)"
          >
            {l}
          </text>
        );
      })}
      {now.map((v, i) => {
        const [x, y] = point(i, v);
        return <circle key={i} cx={x} cy={y} r="3" fill="var(--accent-primary)" stroke="var(--bg-surface)" strokeWidth="1.5" />;
      })}
    </svg>
  );
}

// ACWRBand — V2 alias for the threshold-banded ACWR chart.
export const ACWRBand = ACWRChart;

// Heatmap — V2 alias for AdherenceHeatmap.
export const Heatmap = AdherenceHeatmap;

// ──────────────────────────── AreaTrend ────────────────────────────
// Smooth Catmull-Rom spline with gradient area fill and animated stroke draw.
// Replaces TrendLine for any place the new bevel-clean look is wanted.
export function AreaTrend({
  data,
  color = "var(--accent)",
  height = 150,
  showDots = true,
  labels,
  yfmt = (v: number) => v.toFixed(0),
  pad = { l: 28, r: 12, t: 14, b: 20 },
  gridLines = 3
}: {
  data: number[];
  color?: string;
  height?: number;
  showDots?: boolean;
  labels?: string[];
  yfmt?: (v: number) => string;
  pad?: { l: number; r: number; t: number; b: number };
  gridLines?: number;
}) {
  if (!data || data.length === 0) return null;
  const w = 360;
  const h = height;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const innerMin = min - range * 0.06;
  const innerMax = max + range * 0.06;
  const xs = data.map((_, i) =>
    pad.l + (i * (w - pad.l - pad.r)) / Math.max(1, data.length - 1)
  );
  const y = (v: number) =>
    pad.t + ((innerMax - v) / (innerMax - innerMin)) * (h - pad.t - pad.b);

  // Catmull-Rom → cubic Bezier
  const pts = data.map((v, i) => [xs[i], y(v)] as [number, number]);
  let d = "";
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    if (i === 0) {
      d += `M ${p[0].toFixed(2)} ${p[1].toFixed(2)}`;
    } else {
      const p0 = pts[i - 2] || pts[i - 1];
      const p1 = pts[i - 1];
      const p2 = pts[i];
      const p3 = pts[i + 1] || pts[i];
      const c1x = p1[0] + (p2[0] - p0[0]) / 6;
      const c1y = p1[1] + (p2[1] - p0[1]) / 6;
      const c2x = p2[0] - (p3[0] - p1[0]) / 6;
      const c2y = p2[1] - (p3[1] - p1[1]) / 6;
      d += ` C ${c1x.toFixed(2)} ${c1y.toFixed(2)}, ${c2x.toFixed(2)} ${c2y.toFixed(2)}, ${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`;
    }
  }
  const area = `${d} L ${xs[xs.length - 1].toFixed(2)} ${(h - pad.b).toFixed(2)} L ${xs[0].toFixed(2)} ${(h - pad.b).toFixed(2)} Z`;

  const gridYs = Array.from({ length: gridLines }, (_, i) => {
    const v = innerMin + (i * (innerMax - innerMin)) / (gridLines - 1 || 1);
    return { v, yPx: y(v) };
  });

  const lineLen = 1200; // ample for stroke-dasharray draw animation
  const gradId = `areaTrend-${Math.random().toString(36).slice(2, 7)}`;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={h} style={{ display: "block" }}>
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.38} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      {/* grid */}
      {gridYs.map((g, i) => (
        <g key={i}>
          <line
            x1={pad.l}
            x2={w - pad.r}
            y1={g.yPx}
            y2={g.yPx}
            stroke="var(--border-subtle)"
            strokeWidth={0.7}
            strokeDasharray="1 4"
          />
          <text
            x={pad.l - 4}
            y={g.yPx + 3}
            fontSize={9}
            textAnchor="end"
            fill="var(--fg-tertiary)"
            fontFamily="var(--font-mono)"
          >
            {yfmt(g.v)}
          </text>
        </g>
      ))}
      <path d={area} fill={`url(#${gradId})`} />
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={lineLen}
        strokeDashoffset={lineLen}
        style={{ animation: "drawline 1100ms var(--ease-soft) forwards" }}
      />
      {showDots &&
        pts.map((p, i) => {
          const last = i === pts.length - 1;
          if (!last && i % Math.max(1, Math.floor(pts.length / 5)) !== 0) return null;
          return (
            <circle
              key={i}
              cx={p[0]}
              cy={p[1]}
              r={last ? 4.5 : 3}
              fill={last ? color : "var(--bg-surface)"}
              stroke={color}
              strokeWidth={last ? 0 : 1.6}
            />
          );
        })}
      {labels &&
        labels.map((l, i) => (
          <text
            key={i}
            x={xs[i]}
            y={h - 4}
            fontSize={9}
            textAnchor="middle"
            fill="var(--fg-tertiary)"
            fontFamily="var(--font-mono)"
          >
            {l}
          </text>
        ))}
    </svg>
  );
}

// ──────────────────────────── Ring ────────────────────────────
// Small circular progress gauge (non-MetronScore). 0..100.
export function Ring({
  value,
  size = 60,
  stroke = 6,
  color = "var(--accent)",
  label,
  sub
}: {
  value: number;
  size?: number;
  stroke?: number;
  color?: string;
  label?: ReactNode;
  sub?: ReactNode;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - Math.max(0, Math.min(100, value)) / 100);
  return (
    <div
      style={{
        position: "relative",
        width: size,
        height: size,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center"
      }}
    >
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="var(--bg-inset)" strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 900ms var(--ease-soft)" }}
        />
      </svg>
      <div style={{ position: "absolute", textAlign: "center" }}>
        {label != null && (
          <div
            className="tnum mono"
            style={{ fontSize: size * 0.28, fontWeight: 800, color, lineHeight: 1 }}
          >
            {label}
          </div>
        )}
        {sub != null && (
          <div style={{ fontSize: 9.5, color: "var(--fg-tertiary)", marginTop: 2 }}>{sub}</div>
        )}
      </div>
    </div>
  );
}

// ──────────────────────────── Bullet ────────────────────────────
// Progress-toward-goal bar with start / now / goal markers.
export function Bullet({
  start,
  now,
  goal,
  fmt = (v: number) => v.toFixed(0),
  color = "var(--accent)",
  labels = true,
  unit
}: {
  start: number;
  now: number;
  goal: number;
  fmt?: (v: number) => string;
  color?: string;
  labels?: boolean;
  unit?: string;
}) {
  const lo = Math.min(start, goal);
  const hi = Math.max(start, goal);
  const range = hi - lo || 1;
  const pct = ((now - lo) / range) * 100;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <div
        style={{
          position: "relative",
          height: 26,
          background: "var(--bg-inset)",
          borderRadius: 99,
          overflow: "hidden"
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: `${Math.max(0, Math.min(100, pct))}%`,
            background: color,
            opacity: 0.85,
            transition: "width 900ms var(--ease-soft)"
          }}
        />
        <span
          aria-hidden
          style={{
            position: "absolute",
            right: 0,
            top: 0,
            bottom: 0,
            width: 2,
            background: "var(--border-strong)",
            opacity: 0.55
          }}
        />
      </div>
      {labels && (
        <div
          className="tnum"
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 10.5,
            color: "var(--fg-tertiary)",
            fontWeight: 600
          }}
        >
          <span>Start {fmt(start)}{unit}</span>
          <span style={{ color: "var(--fg-primary)" }}>
            Now {fmt(now)}
            {unit}
          </span>
          <span>
            Goal {fmt(goal)}
            {unit}
          </span>
        </div>
      )}
    </div>
  );
}

// ──────────────────────────── DistBar ────────────────────────────
// Segmented horizontal distribution bar (proportional widths).
export function DistBar({
  segments,
  height = 10
}: {
  segments: Array<{ label?: string; value: number; color: string }>;
  height?: number;
}) {
  const total = segments.reduce((acc, s) => acc + s.value, 0) || 1;
  return (
    <div
      style={{
        display: "flex",
        gap: 2,
        height,
        borderRadius: 999,
        overflow: "hidden",
        background: "var(--bg-inset)"
      }}
    >
      {segments.map((s, i) => (
        <div
          key={i}
          title={s.label ? `${s.label}: ${s.value}` : String(s.value)}
          style={{
            flex: `${(s.value / total) * 100} 0 0`,
            background: s.color,
            transition: "flex 700ms var(--ease-soft)"
          }}
        />
      ))}
    </div>
  );
}
