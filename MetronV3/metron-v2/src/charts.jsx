/* Metron V2 — chart primitives. Hand-rolled SVG, no library.
   Modern: gradient area fills, animated draw, refined bands, radar, rings,
   bullet bars, heatmaps. All respond to currentColor / CSS vars. */

const cssv = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

// ── ChartCard: the Q → conclusion → source frame ──
function ChartCard({ q, conclusion, tone = "muted", source, children, style }) {
  const toneColor = tone === "muted" ? "var(--fg-secondary)" : `var(--${tone})`;
  return (
    <div style={{ background: "var(--bg-surface)", border: "1px solid var(--border-subtle)", borderRadius: "var(--r-md)", overflow: "hidden", boxShadow: "var(--sh-xs)", ...style }}>
      {q && <div style={{ fontSize: 13.5, fontWeight: 600, padding: "15px 16px 2px", letterSpacing: "-0.01em" }}>{q}</div>}
      <div style={{ padding: "10px 14px 6px" }}>{children}</div>
      {conclusion && (
        <div style={{ display: "flex", gap: 8, alignItems: "flex-start", padding: "2px 16px 4px" }}>
          <span style={{ width: 6, height: 6, borderRadius: 99, background: toneColor, marginTop: 6, flexShrink: 0 }} />
          <div style={{ fontSize: 12.5, color: "var(--fg-primary)", fontWeight: 500, lineHeight: 1.45 }}>{conclusion}</div>
        </div>
      )}
      {source && <div style={{ fontSize: 11, color: "var(--fg-tertiary)", padding: "2px 16px 14px 30px" }}>{source}</div>}
    </div>
  );
}

// ── AreaTrend: smooth area line with gradient + animated draw ──
function AreaTrend({ data, color = "var(--accent)", height = 150, showDots = true, labels, yfmt = (v) => v.toFixed(0), pad = { l: 28, r: 12, t: 14, b: 20 }, gridLines = 3 }) {
  const w = 340, h = height;
  const id = React.useMemo(() => "g" + Math.random().toString(36).slice(2, 8), []);
  const min = Math.min(...data) * 0.96, max = Math.max(...data) * 1.04;
  const xs = data.map((_, i) => pad.l + (i * (w - pad.l - pad.r)) / (data.length - 1));
  const y = (v) => pad.t + ((max - v) / (max - min || 1)) * (h - pad.t - pad.b);
  // Catmull-Rom → bezier for smoothness
  const pts = data.map((v, i) => [xs[i], y(v)]);
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  const area = `${d} L${xs[xs.length - 1]} ${h - pad.b} L${xs[0]} ${h - pad.b} Z`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={h} style={{ display: "block", overflow: "visible" }}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.38" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {Array.from({ length: gridLines }).map((_, i) => {
        const p = i / (gridLines - 1);
        const yp = pad.t + (1 - p) * (h - pad.t - pad.b);
        return <g key={i}>
          <line x1={pad.l} x2={w - pad.r} y1={yp} y2={yp} stroke="var(--data-grid)" strokeWidth="1" strokeDasharray="1 4" />
          <text x={pad.l - 6} y={yp + 3} fontSize="9" textAnchor="end" fill="var(--fg-tertiary)" fontFamily="var(--font-mono)">{yfmt(min + (max - min) * p)}</text>
        </g>;
      })}
      <path d={area} fill={`url(#${id})`} />
      <path d={d} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"
        strokeDasharray="1200" strokeDashoffset="1200" style={{ animation: "drawline 1100ms var(--ease-soft) forwards" }} />
      {showDots && data.map((v, i) => (i === data.length - 1 || i % Math.ceil(data.length / 6) === 0) ? (
        <circle key={i} cx={xs[i]} cy={y(v)} r={i === data.length - 1 ? 4.5 : 3} fill={i === data.length - 1 ? color : "var(--bg-surface)"} stroke={color} strokeWidth="2" className="fade" />
      ) : null)}
      {labels && labels.map((lb, i) => <text key={i} x={xs[Math.round(i * (data.length - 1) / (labels.length - 1))]} y={h - 5} fontSize="9" textAnchor="middle" fill="var(--fg-tertiary)" fontFamily="var(--font-mono)">{lb}</text>)}
    </svg>
  );
}

// ── ACWRBand: threshold-band line chart ──
function ACWRBand({ data, height = 160 }) {
  const w = 340, h = height, pad = { l: 26, r: 12, t: 10, b: 20 };
  const min = 0.5, max = 1.7;
  const xs = data.map((_, i) => pad.l + (i * (w - pad.l - pad.r)) / (data.length - 1));
  const y = (v) => pad.t + ((max - v) / (max - min)) * (h - pad.t - pad.b);
  const band = (lo, hi, c) => <rect x={pad.l} y={y(hi)} width={w - pad.l - pad.r} height={y(lo) - y(hi)} fill={c} opacity={0.5} />;
  const d = data.map((v, i) => `${i === 0 ? "M" : "L"}${xs[i].toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
  const last = data[data.length - 1];
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={h} style={{ display: "block", overflow: "visible" }}>
      {band(0.5, 0.8, "var(--warn-soft)")}{band(0.8, 1.3, "var(--good-soft)")}{band(1.3, 1.5, "var(--warn-soft)")}{band(1.5, 1.7, "var(--risk-soft)")}
      {[0.8, 1.0, 1.3, 1.5].map((v) => (
        <g key={v}>
          <line x1={pad.l} x2={w - pad.r} y1={y(v)} y2={y(v)} stroke="var(--border-default)" strokeWidth="0.6" strokeDasharray="2 3" />
          <text x={pad.l - 5} y={y(v) + 3} fontSize="9" textAnchor="end" fill="var(--fg-tertiary)" fontFamily="var(--font-mono)">{v.toFixed(1)}</text>
        </g>
      ))}
      {data.map((_, i) => <text key={i} x={xs[i]} y={h - 5} fontSize="8.5" textAnchor="middle" fill="var(--fg-tertiary)" fontFamily="var(--font-mono)">{`W${i + 1}`}</text>)}
      <path d={d} fill="none" stroke="var(--fg-primary)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="800" strokeDashoffset="800" style={{ animation: "drawline 1000ms var(--ease-soft) forwards" }} />
      {data.map((v, i) => {
        const tone = v > 1.5 ? "risk" : v > 1.3 ? "warn" : "good";
        return <circle key={i} cx={xs[i]} cy={y(v)} r={i === data.length - 1 ? 5 : 3} fill={`var(--${tone})`} stroke="var(--bg-surface)" strokeWidth="2" />;
      })}
      <g className="fade">
        <rect x={xs[xs.length - 1] - 24} y={y(last) - 26} width="48" height="18" rx="5" fill="var(--fg-primary)" />
        <text x={xs[xs.length - 1]} y={y(last) - 13.5} fontSize="10" textAnchor="middle" fill="var(--bg-surface)" fontWeight="700" fontFamily="var(--font-mono)">{last.toFixed(2)}</text>
      </g>
    </svg>
  );
}

// ── GroupedBars: planned vs actual ──
function GroupedBars({ planned, actual, labels, height = 150 }) {
  const w = 340, h = height, pad = { l: 26, r: 10, t: 12, b: 22 };
  const max = Math.max(...planned, ...actual) * 1.12;
  const gw = (w - pad.l - pad.r) / labels.length;
  const bw = Math.min(14, (gw - 6) / 2);
  const y = (v) => pad.t + ((max - v) / max) * (h - pad.t - pad.b);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={h} style={{ display: "block" }}>
      {[0, 0.5, 1].map((p) => { const yp = pad.t + (1 - p) * (h - pad.t - pad.b); return <line key={p} x1={pad.l} x2={w - pad.r} y1={yp} y2={yp} stroke="var(--data-grid)" strokeWidth="1" />; })}
      {labels.map((l, i) => {
        const gx = pad.l + i * gw + (gw - bw * 2 - 3) / 2;
        const pH = (h - pad.b) - y(planned[i]), aH = (h - pad.b) - y(actual[i]);
        return <g key={l} style={{ transformOrigin: `0 ${h - pad.b}px`, animation: `growBar 600ms ${i * 50}ms var(--ease-soft) both` }}>
          <rect x={gx} y={y(planned[i])} width={bw} height={pH} rx="2.5" fill="var(--data-planned)" opacity="0.45" />
          <rect x={gx + bw + 3} y={y(actual[i])} width={bw} height={aH} rx="2.5" fill="var(--data-actual)" />
          <text x={gx + bw + 1.5} y={h - 7} fontSize="9" textAnchor="middle" fill="var(--fg-tertiary)" fontFamily="var(--font-mono)">{l}</text>
        </g>;
      })}
    </svg>
  );
}

// ── PillarRadar: now vs prior ──
function PillarRadar({ now, prior, labels, size = 230 }) {
  const cx = size / 2, cy = size / 2, r = size / 2 - 30;
  const n = labels.length;
  const ang = (i) => (-Math.PI / 2) + (i / n) * Math.PI * 2;
  const pt = (i, v) => [cx + Math.cos(ang(i)) * r * v, cy + Math.sin(ang(i)) * r * v];
  const poly = (vals) => vals.map((v, i) => { const [x, y] = pt(i, v); return `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`; }).join(" ") + " Z";
  return (
    <svg viewBox={`0 0 ${size} ${size}`} width="100%" height={size} style={{ display: "block", overflow: "visible", maxWidth: 280, margin: "0 auto" }}>
      {[0.25, 0.5, 0.75, 1].map((p) => <circle key={p} cx={cx} cy={cy} r={r * p} fill="none" stroke="var(--data-grid)" strokeWidth="0.8" />)}
      {labels.map((_, i) => { const [x, y] = pt(i, 1); return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="var(--data-grid)" strokeWidth="0.8" />; })}
      <path d={poly(prior)} fill="var(--fg-tertiary)" opacity="0.12" stroke="var(--fg-tertiary)" strokeWidth="1" strokeDasharray="3 3" />
      <path d={poly(now)} fill="var(--accent)" opacity="0.16" stroke="var(--accent)" strokeWidth="2" className="scaleIn" style={{ transformOrigin: "center" }} />
      {now.map((v, i) => { const [x, y] = pt(i, v); return <circle key={i} cx={x} cy={y} r="3" fill="var(--accent)" stroke="var(--bg-surface)" strokeWidth="1.5" />; })}
      {labels.map((l, i) => { const [x, y] = pt(i, 1.22); return <text key={l} x={x} y={y} fontSize="9.5" fontWeight="600" textAnchor="middle" dominantBaseline="middle" fill="var(--fg-secondary)">{l}</text>; })}
    </svg>
  );
}

// ── Heatmap (adherence weeks × days) ──
function Heatmap({ rows = 7, cols = 12, data }) {
  const grid = data ?? Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => (r === 1 || r === 3 || r === 5) ? 0 : Math.max(0, Math.min(1, 0.6 + 0.4 * Math.sin((r + c) * 0.7)))));
  const cell = 17, gap = 4;
  const days = ["M", "T", "W", "T", "F", "S", "S"];
  const accent = cssv("--accent") || "#1C6E66";
  const rgb = hexToRgb(accent);
  return (
    <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
      <div style={{ display: "flex", flexDirection: "column", gap, paddingTop: 1 }}>
        {days.slice(0, rows).map((d, i) => <div key={i} style={{ height: cell, fontSize: 9.5, color: "var(--fg-tertiary)", fontFamily: "var(--font-mono)", display: "flex", alignItems: "center" }}>{d}</div>)}
      </div>
      <svg viewBox={`0 0 ${cols * (cell + gap)} ${rows * (cell + gap)}`} width="100%" height={rows * (cell + gap)} style={{ display: "block" }}>
        {grid.map((row, r) => row.map((v, c) => (
          <rect key={`${r}-${c}`} x={c * (cell + gap)} y={r * (cell + gap)} width={cell} height={cell} rx="4"
            fill={v === 0 ? "var(--bg-inset)" : rgb ? `rgba(${rgb},${0.22 + v * 0.6})` : "var(--accent)"} className="fade" style={{ animationDelay: `${(r + c) * 12}ms` }} />
        )))}
      </svg>
    </div>
  );
}

function hexToRgb(hex) {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return m ? `${parseInt(m[1], 16)},${parseInt(m[2], 16)},${parseInt(m[3], 16)}` : null;
}

// ── Sparkline ──
function Spark({ data, color = "var(--accent)", w = 90, h = 30, fill = false, strokeWidth = 1.8 }) {
  const max = Math.max(...data), min = Math.min(...data), pad = 3;
  const step = (w - pad * 2) / (data.length - 1);
  const pts = data.map((v, i) => [pad + i * step, pad + ((max - v) / (max - min || 1)) * (h - pad * 2)]);
  const d = pts.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const area = `${d} L${pts[pts.length - 1][0]} ${h} L${pts[0][0]} ${h} Z`;
  return (
    <svg width={w} height={h} style={{ display: "block" }}>
      {fill && <path d={area} fill={color} opacity="0.1" />}
      <path d={d} fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r="2.4" fill={color} />
    </svg>
  );
}

// ── Ring / gauge ──
function Ring({ value, size = 60, stroke = 6, color = "var(--accent)", track = "var(--bg-inset)", label, sub }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r, off = c * (1 - value / 100);
  return (
    <div style={{ position: "relative", width: size, height: size, display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={stroke} fill="none" />
        <circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none" strokeDasharray={c} strokeDashoffset={off} strokeLinecap="round" style={{ transition: "stroke-dashoffset 900ms var(--ease-soft)" }} />
      </svg>
      <div className="mono" style={{ position: "absolute", textAlign: "center" }}>
        <div style={{ fontSize: size / 4, fontWeight: 700, letterSpacing: "-0.02em", color: "var(--fg-primary)" }}>{label ?? `${value}%`}</div>
        {sub && <div style={{ fontSize: 8.5, color: "var(--fg-tertiary)", fontFamily: "var(--font-sans)" }}>{sub}</div>}
      </div>
    </div>
  );
}

// ── Bullet bar: progress toward target ──
function Bullet({ start, now, goal, fmt = (v) => v, color = "var(--accent)", labels = true }) {
  const lo = Math.min(start, goal), hi = Math.max(start, goal);
  const pct = Math.max(0, Math.min(100, ((now - lo) / (hi - lo || 1)) * 100));
  const goalAhead = goal > start;
  const fillPct = goalAhead ? pct : 100 - ((now - hi) / (lo - hi || 1)) * 100;
  const p = Math.max(4, Math.min(96, goalAhead ? pct : ((now - lo) / (hi - lo || 1)) * 100));
  return (
    <div>
      <div style={{ position: "relative", height: 26 }}>
        <div style={{ position: "absolute", inset: "10px 0", background: "var(--bg-inset)", borderRadius: 99 }} />
        <div style={{ position: "absolute", left: 0, top: 10, bottom: 10, width: `${p}%`, background: "var(--accent-grad)", borderRadius: 99, transition: "width 900ms var(--ease-soft)" }} />
        <div style={{ position: "absolute", left: `${p}%`, top: 0, bottom: 0, transform: "translateX(-50%)", display: "flex", alignItems: "center" }}>
          <div style={{ width: 14, height: 14, borderRadius: 99, background: "var(--bg-surface)", border: "2.5px solid var(--accent)", boxShadow: "var(--sh-sm)" }} />
        </div>
        <div style={{ position: "absolute", right: 0, top: 4, bottom: 4, width: 2, background: "var(--border-strong)", borderRadius: 2 }} />
      </div>
      {labels && <div className="tnum" style={{ display: "flex", justifyContent: "space-between", marginTop: 6, fontSize: 11, color: "var(--fg-tertiary)" }}>
        <span>Start {fmt(start)}</span><span style={{ color: "var(--fg-primary)", fontWeight: 600 }}>Now {fmt(now)}</span><span>Goal {fmt(goal)}</span>
      </div>}
    </div>
  );
}

// ── Distribution bar (segments) ──
function DistBar({ segments, height = 10 }) {
  const total = segments.reduce((a, s) => a + s.value, 0);
  return (
    <div style={{ display: "flex", height, borderRadius: 99, overflow: "hidden", gap: 2 }}>
      {segments.map((s, i) => s.value > 0 && <div key={i} title={s.label} style={{ width: `${(s.value / total) * 100}%`, background: s.color, transition: "width 700ms var(--ease-soft)" }} />)}
    </div>
  );
}

window.Charts = { ChartCard, AreaTrend, ACWRBand, GroupedBars, PillarRadar, Heatmap, Spark, Ring, Bullet, DistBar };
