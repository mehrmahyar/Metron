import type { ReactNode } from "react";
import Link from "next/link";

type Tone = "good" | "warn" | "risk" | "info" | "accent" | "neutral";

function toneVar(tone: Tone): string {
  if (tone === "neutral") return "var(--fg-primary)";
  if (tone === "accent") return "var(--accent)";
  return `var(--${tone})`;
}

/**
 * V2 metric card — icon chip + corner color-wash + big tabular value.
 * Becomes a link when `href` is set.
 */
export function StatCard({
  icon,
  label,
  value,
  unit,
  sub,
  tone = "accent",
  href,
  delay = 0
}: {
  icon: ReactNode;
  label: string;
  value: ReactNode;
  unit?: string;
  sub?: string;
  tone?: Tone;
  href?: string;
  delay?: number;
}) {
  const c = toneVar(tone);
  const inner = (
    <div className="rise statcard" style={{ animationDelay: `${delay}ms` }} data-link={href ? "" : undefined}>
      <span className="statcard-wash" style={{ background: c }} />
      <span
        className="statcard-icon"
        style={{ background: `color-mix(in srgb, ${c} 14%, var(--bg-surface))`, color: c }}
      >
        {icon}
      </span>
      <div className="statcard-label">{label}</div>
      <div className="statcard-value">
        <span className="tab-num">{value}</span>
        {unit && <span className="statcard-unit">{unit}</span>}
      </div>
      {sub && <div className="statcard-sub">{sub}</div>}
    </div>
  );
  return href ? (
    <Link href={href} style={{ textDecoration: "none", color: "inherit" }}>
      {inner}
    </Link>
  ) : (
    inner
  );
}

/** A side-rail card with a section header (title + optional action link). */
export function RailCard({
  title,
  action,
  href,
  tint,
  icon,
  children
}: {
  title: string;
  action?: string;
  href?: string;
  tint?: boolean;
  icon?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="card" style={tint ? { background: "var(--bg-tint)" } : undefined}>
      <div className="section-head">
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {icon && <span style={{ color: "var(--accent)", display: "inline-flex" }}>{icon}</span>}
          <h3>{title}</h3>
        </div>
        {action &&
          (href ? (
            <Link href={href} className="section-head-action" style={{ textDecoration: "none" }}>
              {action}
            </Link>
          ) : (
            <span className="section-head-action">{action}</span>
          ))}
      </div>
      {children}
    </div>
  );
}

/** Segmented distribution bar (roster health). */
export function DistBar({ segments }: { segments: { label: string; value: number; color: string }[] }) {
  const total = segments.reduce((a, s) => a + s.value, 0) || 1;
  return (
    <div style={{ display: "flex", height: 10, borderRadius: 99, overflow: "hidden", gap: 2 }}>
      {segments.map(
        (s, i) =>
          s.value > 0 && (
            <div
              key={i}
              title={s.label}
              style={{ width: `${(s.value / total) * 100}%`, background: s.color, transition: "width 700ms var(--ease-soft)" }}
            />
          )
      )}
    </div>
  );
}
