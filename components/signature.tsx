"use client";
// Metron V2 — signature components.
// Ported from MetronV2-redesign-philosophy/metron-v2/src/signature.jsx.
// Pure SVG + CSS, no chart-library dependencies.

import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type Tone = "good" | "warn" | "risk" | "info" | "muted";

export function grade(score: number): { label: string; color: string; tone: Tone } {
  if (score >= 85) return { label: "PEAK", color: "var(--good)", tone: "good" };
  if (score >= 70) return { label: "STRONG", color: "var(--good)", tone: "good" };
  if (score >= 55) return { label: "MODERATE", color: "var(--warn)", tone: "warn" };
  return { label: "LOW", color: "var(--risk)", tone: "risk" };
}

// Client-facing grade. Calm, non-judgemental vocabulary that never renders
// risk-red or the word "LOW" — the athlete surface must never shame. Lower
// readiness reads as "Rebuilding" / "Recharging" (informational, not a failure
// grade). Coach surfaces keep `grade()` above for triage; clients get this.
export function clientGrade(score: number): { label: string; color: string; tone: Tone } {
  if (score >= 85) return { label: "Primed", color: "var(--good)", tone: "good" };
  if (score >= 70) return { label: "Steady", color: "var(--good)", tone: "good" };
  if (score >= 55) return { label: "Rebuilding", color: "var(--info)", tone: "info" };
  return { label: "Recharging", color: "var(--info)", tone: "info" };
}

const TONE_COLOR: Record<Tone, string> = {
  good: "var(--good)",
  warn: "var(--warn)",
  risk: "var(--risk)",
  info: "var(--info)",
  muted: "var(--fg-tertiary)"
};

/* ── count-up hook (robust: always lands on target even if rAF is throttled) ── */
export function useCountUp(target: number, duration = 1100, start = 0) {
  const [val, setVal] = useState<number>(target);
  useEffect(() => {
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setVal(target);
      return;
    }
    setVal(start);
    let raf = 0;
    let done = false;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      setVal(start + (target - start) * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
      else done = true;
    };
    raf = requestAnimationFrame(tick);
    const fb = setTimeout(() => {
      if (!done) setVal(target);
    }, duration + 250);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(fb);
    };
  }, [target, duration, start]);
  return val;
}

/* ── prefers-reduced-motion hook (same matchMedia pattern as useCountUp) ── */
export function useReducedMotion(): boolean {
  const [reduce, setReduce] = useState<boolean>(false);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduce(mq.matches);
    const onChange = () => setReduce(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduce;
}

export function CountUp({
  value,
  decimals = 0,
  suffix = "",
  prefix = "",
  duration = 1100,
  className,
  style
}: {
  value: number;
  decimals?: number;
  suffix?: string;
  prefix?: string;
  duration?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const v = useCountUp(value, duration);
  return (
    <span className={className} style={style}>
      {prefix}
      {v.toFixed(decimals)}
      {suffix}
    </span>
  );
}

/* ── Metron Score: hero ring gauge ── */
export function MetronScore({
  score,
  size = 200,
  stroke = 14,
  label = "METRON SCORE",
  sublabel,
  delta,
  showGrade = true,
  mode = "coach"
}: {
  score: number;
  size?: number;
  stroke?: number;
  label?: string;
  sublabel?: ReactNode;
  delta?: number | null;
  showGrade?: boolean;
  mode?: "coach" | "client";
}) {
  const g = mode === "client" ? clientGrade(score) : grade(score);
  const reduce = useReducedMotion();
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const target = c * (1 - score / 100);
  const [off, setOff] = useState<number>(reduce ? target : c);
  const reactId = useId();
  const id = useRef<string>(`ms-${reactId.replace(/[:]/g, "")}`).current;
  useEffect(() => {
    if (reduce) {
      setOff(target);
      return;
    }
    const t = setTimeout(() => setOff(target), 80);
    return () => clearTimeout(t);
  }, [target, reduce]);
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
      <svg
        width={size}
        height={size}
        style={{
          transform: "rotate(-90deg)",
          filter: `drop-shadow(0 5px 12px color-mix(in srgb, ${g.color} 28%, transparent))`
        }}
      >
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={g.color} stopOpacity="0.7" />
            <stop offset="100%" stopColor={g.color} />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="var(--bg-inset)" strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="var(--border-subtle)"
          strokeWidth={stroke}
          fill="none"
          strokeDasharray="2 6"
          opacity={0.6}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={`url(#${id})`}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={off}
          style={{ transition: reduce ? "none" : "stroke-dashoffset 1300ms var(--ease-soft)" }}
        />
      </svg>
      <div style={{ position: "absolute", textAlign: "center" }}>
        <div style={{ fontSize: 9.5, fontWeight: 800, letterSpacing: "0.14em", color: "var(--fg-tertiary)" }}>
          {label}
        </div>
        <div
          className="display tnum"
          style={{ fontSize: size * 0.32, lineHeight: 1, color: g.color, margin: "2px 0" }}
        >
          <CountUp value={score} />
        </div>
        {showGrade && (
          <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.12em", color: g.color }}>{g.label}</div>
        )}
        {sublabel && <div style={{ fontSize: 10.5, color: "var(--fg-tertiary)", marginTop: 3 }}>{sublabel}</div>}
        {delta != null && (
          <div
            className="tnum"
            style={{
              fontSize: 11,
              fontWeight: 700,
              color: delta >= 0 ? "var(--good)" : "var(--risk)",
              marginTop: 4
            }}
          >
            {delta >= 0 ? "▲" : "▼"} {Math.abs(delta)} this week
          </div>
        )}
      </div>
    </div>
  );
}

/* ── compact score ring ── */
export function MiniScore({
  score,
  size = 44,
  stroke = 4,
  mode = "coach"
}: {
  score: number;
  size?: number;
  stroke?: number;
  mode?: "coach" | "client";
}) {
  const g = mode === "client" ? clientGrade(score) : grade(score);
  const reduce = useReducedMotion();
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const target = c * (1 - score / 100);
  const [off, setOff] = useState<number>(reduce ? target : c);
  useEffect(() => {
    if (reduce) {
      setOff(target);
      return;
    }
    const t = setTimeout(() => setOff(target), 60);
    return () => clearTimeout(t);
  }, [target, reduce]);
  return (
    <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="var(--bg-inset)" strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={g.color}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={off}
          style={{ transition: reduce ? "none" : "stroke-dashoffset 1000ms var(--ease-soft)" }}
        />
      </svg>
      <div
        className="tnum"
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: size * 0.32,
          fontWeight: 800,
          color: g.color
        }}
      >
        {Math.round(score)}
      </div>
    </div>
  );
}

/* ── Orbital pillars (constellation) ── */
type Pillar = { tone: Tone; label?: string; value?: number };

export function OrbitalPillars({
  pillars,
  labels,
  size = 240,
  interactive = true
}: {
  pillars: Pillar[];
  labels: string[];
  values?: number[];
  size?: number;
  interactive?: boolean;
}) {
  const cx = size / 2;
  const cy = size / 2;
  const R = size / 2 - 38;
  const n = pillars.length;
  const ang = (i: number) => -Math.PI / 2 + (i / n) * Math.PI * 2;
  const pt = (i: number, rad = R): [number, number] => [
    cx + Math.cos(ang(i)) * rad,
    cy + Math.sin(ang(i)) * rad
  ];
  const [hov, setHov] = useState<number | null>(null);

  const valOf = (p: Pillar) =>
    p.value ?? (p.tone === "good" ? 0.9 : p.tone === "warn" ? 0.6 : p.tone === "risk" ? 0.4 : 0.5);

  const poly =
    pillars
      .map((p, i) => {
        const rad = R * (0.45 + 0.55 * valOf(p));
        const [x, y] = pt(i, rad);
        return `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(" ") + " Z";

  const gradId = useId();
  const gid = `orbGlow-${gradId.replace(/[:]/g, "")}`;

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      width="100%"
      height={size}
      style={{ display: "block", overflow: "visible", maxWidth: size, margin: "0 auto" }}
    >
      <defs>
        <radialGradient id={gid}>
          <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.12" />
          <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx={cx} cy={cy} r={R + 10} fill={`url(#${gid})`} />
      {[0.5, 0.75, 1].map((p) => (
        <circle key={p} cx={cx} cy={cy} r={R * p} fill="none" stroke="var(--border-subtle)" strokeWidth={1} />
      ))}
      {pillars.map((_, i) => {
        const [x, y] = pt(i);
        return (
          <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="var(--border-subtle)" strokeWidth={0.7} />
        );
      })}
      <path
        d={poly}
        fill="color-mix(in srgb, var(--accent) 12%, transparent)"
        stroke="var(--accent)"
        strokeWidth={1.6}
        strokeLinejoin="round"
        className="scaleIn"
        style={{ transformOrigin: "center" }}
      />
      {pillars.map((p, i) => {
        const rad = R * (0.45 + 0.55 * valOf(p));
        const [x, y] = pt(i, rad);
        const col = TONE_COLOR[p.tone] || TONE_COLOR.muted;
        const [lx, ly] = pt(i, R + 22);
        return (
          <g
            key={i}
            onMouseEnter={() => interactive && setHov(i)}
            onMouseLeave={() => setHov(null)}
            style={{ cursor: interactive ? "pointer" : "default" }}
          >
            <circle
              cx={x}
              cy={y}
              r={hov === i ? 8 : 6}
              fill={col}
              style={{
                filter: `drop-shadow(0 2px 4px color-mix(in srgb, ${col} 45%, transparent))`,
                transition: "r var(--t-fast)"
              }}
              className="fade"
            />
            <text
              x={lx}
              y={ly}
              fontSize={9.5}
              fontWeight={700}
              textAnchor="middle"
              dominantBaseline="middle"
              fill={hov === i ? col : "var(--fg-secondary)"}
            >
              {labels[i]}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/* ── live status dot with pulse ring ── */
export function LiveDot({
  tone = "good",
  size = 8,
  label
}: {
  tone?: Tone;
  size?: number;
  label?: ReactNode;
}) {
  const col = TONE_COLOR[tone];
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>
      <span style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
        <span
          className="live-dot"
          style={{ position: "absolute", inset: 0, borderRadius: 99, background: col }}
        />
      </span>
      {label && (
        <span style={{ fontSize: 11, fontWeight: 600, color: "var(--fg-secondary)" }}>{label}</span>
      )}
    </span>
  );
}

/* ── graded horizontal score bar ── */
export function ScoreBar({ value, height = 8 }: { value: number; height?: number }) {
  const g = grade(value);
  const reduce = useReducedMotion();
  return (
    <div
      style={{
        position: "relative",
        height,
        background: "var(--bg-inset)",
        borderRadius: 99,
        overflow: "hidden"
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(90deg, var(--risk) 0%, var(--warn) 50%, var(--good) 100%)",
          opacity: 0.22
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          bottom: 0,
          width: `${Math.max(0, Math.min(100, value))}%`,
          background: g.color,
          borderRadius: 99,
          transition: reduce ? "none" : "width 1100ms var(--ease-soft)"
        }}
      />
    </div>
  );
}

/* ── semicircle gauge (strain / recovery / sleep) ── */
export function HalfGauge({
  value,
  max = 100,
  size = 120,
  color = "var(--accent)",
  label,
  unit
}: {
  value: number;
  max?: number;
  size?: number;
  color?: string;
  label?: ReactNode;
  unit?: string;
}) {
  const r = size / 2 - 10;
  const cx = size / 2;
  const cy = size / 2;
  const circ = Math.PI * r;
  const reduce = useReducedMotion();
  const target = circ * (1 - value / max);
  const [off, setOff] = useState<number>(reduce ? target : circ);
  useEffect(() => {
    if (reduce) {
      setOff(target);
      return;
    }
    const t = setTimeout(() => setOff(target), 60);
    return () => clearTimeout(t);
  }, [target, reduce]);
  return (
    <div style={{ position: "relative", width: size, height: size / 2 + 14 }}>
      <svg width={size} height={size / 2 + 14} viewBox={`0 0 ${size} ${size / 2 + 14}`}>
        <path
          d={`M10 ${cy} A ${r} ${r} 0 0 1 ${size - 10} ${cy}`}
          fill="none"
          stroke="var(--bg-inset)"
          strokeWidth={9}
          strokeLinecap="round"
        />
        <path
          d={`M10 ${cy} A ${r} ${r} 0 0 1 ${size - 10} ${cy}`}
          fill="none"
          stroke={color}
          strokeWidth={9}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={off}
          style={{ transition: reduce ? "none" : "stroke-dashoffset 1100ms var(--ease-soft)" }}
        />
      </svg>
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, textAlign: "center" }}>
        <div className="tnum" style={{ fontSize: size * 0.2, fontWeight: 800, color, lineHeight: 1 }}>
          <CountUp value={value} decimals={unit === "x" ? 1 : 0} />
          {unit && unit !== "x" ? unit : ""}
        </div>
        <div
          style={{
            fontSize: 9.5,
            fontWeight: 700,
            letterSpacing: "0.1em",
            color: "var(--fg-tertiary)",
            marginTop: 2
          }}
        >
          {label}
        </div>
      </div>
    </div>
  );
}
