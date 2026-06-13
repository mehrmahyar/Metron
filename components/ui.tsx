"use client";
// Metron UI primitives — mirrors REVISION/Metron/smart-components.jsx + tokens.
// Components are dumb + composable; state owned by parents.

import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import { IcChevL, IcSearch } from "@/lib/icons";
import { avatarColor, initials, type Tone } from "@/lib/utils";

// ──────────────────────────── Avatar ────────────────────────────
export function Avatar({
  name,
  size = 36,
  color
}: {
  name: string;
  size?: number;
  color?: string;
}) {
  const bg = color || avatarColor(name);
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: 99,
        background: bg,
        color: "white",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: size * 0.36,
        fontWeight: 600,
        letterSpacing: "-0.01em",
        flexShrink: 0
      }}
    >
      {initials(name)}
    </div>
  );
}

// ──────────────────────────── Top header ────────────────────────────
export function TopHeader({
  back,
  backHref,
  crumbs,
  title,
  sub,
  right
}: {
  back?: boolean;
  backHref?: string;
  crumbs?: ReactNode;
  title?: ReactNode;
  sub?: ReactNode;
  right?: ReactNode;
}) {
  const BackEl = back ? (
    <Link
      href={backHref ?? "#"}
      style={{
        width: 32,
        height: 32,
        borderRadius: 99,
        background: "var(--bg-inset)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "inherit"
      }}
    >
      <IcChevL size={18} />
    </Link>
  ) : null;

  return (
    <div style={{ paddingTop: 16 }}>
      <div style={{ padding: "0 16px 10px", display: "flex", alignItems: "center", gap: 8 }}>
        {BackEl}
        {crumbs ? (
          <div style={{ flex: 1, fontSize: 11, color: "var(--fg-tertiary)" }}>{crumbs}</div>
        ) : (
          <div style={{ flex: 1 }} />
        )}
        {right}
      </div>
      {title && (
        <div style={{ padding: "0 20px 12px" }}>
          <div style={{ fontSize: 26, fontWeight: 700, letterSpacing: "-0.03em" }}>{title}</div>
          {sub && <div style={{ fontSize: 13, color: "var(--fg-secondary)", marginTop: 3 }}>{sub}</div>}
        </div>
      )}
    </div>
  );
}

// ──────────────────────────── IconPill ────────────────────────────
export function IconPill({
  children,
  onClick,
  href,
  badge
}: {
  children: ReactNode;
  onClick?: () => void;
  href?: string;
  badge?: ReactNode;
}) {
  const inner = (
    <div
      onClick={onClick}
      style={{
        width: 32,
        height: 32,
        borderRadius: 99,
        background: "var(--bg-inset)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: onClick || href ? "pointer" : "default",
        position: "relative",
        color: "inherit"
      }}
    >
      {children}
      {badge}
    </div>
  );
  return href ? <Link href={href} style={{ textDecoration: "none", color: "inherit" }}>{inner}</Link> : inner;
}

// ──────────────────────────── Section label ────────────────────────────
export function SectionLabel({
  children,
  action,
  onAction,
  href
}: {
  children: ReactNode;
  action?: ReactNode;
  onAction?: () => void;
  href?: string;
}) {
  const right = action ? (
    href ? (
      <Link
        href={href}
        style={{
          color: "var(--accent-primary)",
          textTransform: "none",
          letterSpacing: 0,
          fontWeight: 500,
          fontSize: 12,
          textDecoration: "none"
        }}
      >
        {action}
      </Link>
    ) : (
      <span
        onClick={onAction}
        style={{
          color: "var(--accent-primary)",
          textTransform: "none",
          letterSpacing: 0,
          fontWeight: 500,
          fontSize: 12,
          cursor: "pointer"
        }}
      >
        {action}
      </span>
    )
  ) : null;
  return (
    <div
      style={{
        fontSize: 12,
        fontWeight: 500,
        color: "var(--fg-tertiary)",
        textTransform: "none",
        letterSpacing: 0,
        padding: "0 20px",
        marginTop: 16,
        marginBottom: 10,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center"
      }}
    >
      <span>{children}</span>
      {right}
    </div>
  );
}

// ──────────────────────────── SegmentedTabs ────────────────────────────
export function SegmentedTabs<T extends string | number>({
  tabs,
  active,
  onChange,
  size = "md"
}: {
  tabs: Array<{ id: T; label: ReactNode }>;
  active: T;
  onChange: (id: T) => void;
  size?: "sm" | "md";
}) {
  return (
    <div
      style={{
        display: "flex",
        gap: 0,
        padding: 3,
        background: "var(--bg-inset)",
        borderRadius: 8
      }}
    >
      {tabs.map((t) => {
        const isActive = t.id === active;
        return (
          <div
            key={String(t.id)}
            onClick={() => onChange(t.id)}
            style={{
              flex: 1,
              padding: size === "sm" ? "5px 8px" : "8px 10px",
              fontSize: size === "sm" ? 11 : 13,
              fontWeight: 500,
              textAlign: "center",
              borderRadius: 6,
              background: isActive ? "var(--bg-surface)" : "transparent",
              color: isActive ? "var(--fg-primary)" : "var(--fg-secondary)",
              boxShadow: isActive ? "0 1px 2px rgba(0,0,0,0.06)" : "none",
              cursor: "pointer"
            }}
          >
            {t.label}
          </div>
        );
      })}
    </div>
  );
}

// ──────────────────────────── ListRow ────────────────────────────
export function ListRow({
  leading,
  title,
  subtitle,
  trailing,
  href,
  onClick,
  dense,
  noBorder
}: {
  leading?: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  trailing?: ReactNode;
  href?: string;
  onClick?: () => void;
  dense?: boolean;
  noBorder?: boolean;
}) {
  const inner = (
    <div
      onClick={onClick}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: dense ? "10px 14px" : "12px 14px",
        borderBottom: noBorder ? "none" : "1px solid var(--border-subtle)",
        cursor: onClick || href ? "pointer" : "default",
        color: "inherit"
      }}
    >
      {leading}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontSize: 14,
            fontWeight: 500,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis"
          }}
        >
          {title}
        </div>
        {subtitle && (
          <div style={{ fontSize: 11, color: "var(--fg-tertiary)", marginTop: 2 }}>{subtitle}</div>
        )}
      </div>
      {trailing}
    </div>
  );
  return href ? (
    <Link href={href} style={{ textDecoration: "none", color: "inherit", display: "block" }}>
      {inner}
    </Link>
  ) : (
    inner
  );
}

// ──────────────────────────── Tag (badge wrapper) ────────────────────────────
export function Tag({ children, tone = "neutral" }: { children: ReactNode; tone?: Tone | "neutral" }) {
  return <span className={`badge ${tone}`}>{children}</span>;
}

// ──────────────────────────── SearchBar ────────────────────────────
export function SearchBar({
  placeholder = "Search…",
  value,
  onChange
}: {
  placeholder?: string;
  value?: string;
  onChange?: (v: string) => void;
}) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        padding: "10px 12px",
        background: "var(--bg-inset)",
        borderRadius: 10
      }}
    >
      <IcSearch size={16} style={{ color: "var(--fg-tertiary)" }} />
      <input
        value={value ?? ""}
        placeholder={placeholder}
        onChange={(e) => onChange?.(e.target.value)}
        style={{
          flex: 1,
          border: "none",
          background: "transparent",
          fontFamily: "inherit",
          fontSize: 14,
          color: "var(--fg-primary)",
          outline: "none"
        }}
      />
    </div>
  );
}

// ──────────────────────────── FAB ────────────────────────────
export function FAB({ children, onClick }: { children: ReactNode; onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      style={{
        position: "fixed",
        right: 20,
        bottom: 100,
        width: 52,
        height: 52,
        borderRadius: 99,
        background: "var(--fg-primary)",
        color: "var(--bg-surface)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        border: "none",
        boxShadow: "0 6px 18px rgba(0,0,0,0.22)",
        cursor: "pointer",
        zIndex: 30
      }}
    >
      {children}
    </button>
  );
}

// ──────────────────────────── MiniBar ────────────────────────────
export function MiniBar({
  data,
  color = "var(--accent-primary)",
  height = 24
}: {
  data: number[];
  color?: string;
  height?: number;
}) {
  const max = Math.max(...data);
  return (
    <div style={{ display: "flex", gap: 2, alignItems: "flex-end", height }}>
      {data.map((v, i) => (
        <div
          key={i}
          style={{
            width: 4,
            height: `${(v / max) * 100}%`,
            background: color,
            opacity: 0.4 + (v / max) * 0.6,
            borderRadius: 1
          }}
        />
      ))}
    </div>
  );
}

// ──────────────────────────── Sparkline ────────────────────────────
export function Sparkline({
  data,
  color = "var(--accent-primary)",
  height = 28,
  width = 80,
  fill = false
}: {
  data: number[];
  color?: string;
  height?: number;
  width?: number;
  fill?: boolean;
}) {
  const max = Math.max(...data),
    min = Math.min(...data);
  const pad = 2;
  const step = (width - pad * 2) / (data.length - 1);
  const pts = data.map((v, i) => {
    const x = pad + i * step;
    const y = pad + ((max - v) / (max - min || 1)) * (height - pad * 2);
    return [x, y] as const;
  });
  const d = pts.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const area = fill ? `${d} L${pts[pts.length - 1][0]} ${height} L${pts[0][0]} ${height} Z` : null;
  return (
    <svg width={width} height={height} style={{ display: "block" }}>
      {fill && area && <path d={area} fill={color} opacity="0.12" />}
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r="2.5" fill={color} />
    </svg>
  );
}

// ──────────────────────────── MessageBubble ────────────────────────────
export function MessageBubble({
  text,
  time,
  me
}: {
  text: ReactNode;
  time?: string;
  me?: boolean;
}) {
  return (
    <div style={{ display: "flex", justifyContent: me ? "flex-end" : "flex-start" }}>
      <div
        style={{
          maxWidth: "78%",
          padding: "10px 14px",
          background: me ? "var(--accent-primary)" : "var(--bg-surface)",
          border: me ? "none" : "1px solid var(--border-subtle)",
          color: me ? "white" : "var(--fg-primary)",
          borderRadius: 16,
          borderBottomRightRadius: me ? 4 : 16,
          borderBottomLeftRadius: me ? 16 : 4,
          fontSize: 13,
          lineHeight: 1.5
        }}
      >
        <div>{text}</div>
        {time && (
          <div
            style={{
              fontSize: 10,
              color: me ? "rgba(255,255,255,0.6)" : "var(--fg-tertiary)",
              marginTop: 4,
              textAlign: me ? "right" : "left"
            }}
          >
            {time}
          </div>
        )}
      </div>
    </div>
  );
}

// ──────────────────────────── ProgressRing ────────────────────────────
export function ProgressRing({
  value,
  size = 56,
  stroke = 5,
  color = "var(--accent-primary)",
  track = "var(--bg-inset)",
  label
}: {
  value: number;
  size?: number;
  stroke?: number;
  color?: string;
  track?: string;
  label?: ReactNode;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - value / 100);
  return (
    <div
      style={{
        position: "relative",
        width: size,
        height: size,
        display: "flex",
        alignItems: "center",
        justifyContent: "center"
      }}
    >
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={c}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <div
        className="tab-num mono"
        style={{
          position: "absolute",
          fontSize: size / 4,
          fontWeight: 600,
          letterSpacing: "-0.02em",
          color
        }}
      >
        {label ?? `${value}%`}
      </div>
    </div>
  );
}

// ──────────────────────────── HourGrid (Calendar week) ────────────────────────────
export type HourGridEvent = {
  day: number;
  start: number;
  duration: number;
  title: string;
  sub?: string;
  color?: string;
};
export function HourGrid({
  events = [],
  startHr = 6,
  endHr = 20,
  days = ["M", "T", "W", "T", "F", "S", "S"],
  todayIndex
}: {
  events?: HourGridEvent[];
  startHr?: number;
  endHr?: number;
  days?: string[];
  /** 0-6 (Mon..Sun). Events on this day stay saturated; others get a tinted
   * background + left accent for a calmer week view. */
  todayIndex?: number;
}) {
  const hours: number[] = [];
  for (let h = startHr; h <= endHr; h++) hours.push(h);
  const fmt = (h: number) => `${h % 12 === 0 ? 12 : h % 12}${h < 12 ? "a" : "p"}`;
  const rowH = 36;

  return (
    <div
      style={{
        display: "flex",
        background: "var(--bg-surface)",
        borderRadius: 12,
        border: "1px solid var(--border-subtle)",
        overflow: "hidden"
      }}
    >
      <div
        style={{
          width: 30,
          display: "flex",
          flexDirection: "column",
          borderRight: "1px solid var(--border-subtle)"
        }}
      >
        <div style={{ height: 28, borderBottom: "1px solid var(--border-subtle)" }} />
        {hours.map((h) => (
          <div
            key={h}
            style={{
              height: rowH,
              borderBottom: "1px solid var(--border-subtle)",
              padding: "2px 4px 0",
              textAlign: "right",
              fontSize: 9,
              color: "var(--fg-tertiary)",
              fontFamily: "var(--font-mono)"
            }}
          >
            {fmt(h)}
          </div>
        ))}
      </div>
      <div style={{ flex: 1, display: "flex", position: "relative" }}>
        {days.map((d, di) => (
          <div
            key={di}
            style={{
              flex: 1,
              position: "relative",
              borderRight: di < days.length - 1 ? "1px solid var(--border-subtle)" : "none"
            }}
          >
            <div
              style={{
                height: 28,
                padding: 4,
                textAlign: "center",
                fontSize: 10,
                fontWeight: 500,
                color: "var(--fg-secondary)",
                borderBottom: "1px solid var(--border-subtle)",
                fontFamily: "var(--font-mono)",
                letterSpacing: 0,
              }}
            >
              {d}
            </div>
            {hours.map((h) => (
              <div
                key={h}
                style={{ height: rowH, borderBottom: "1px solid var(--border-subtle)" }}
              />
            ))}
            {events
              .filter((e) => e.day === di)
              .map((e, i) => {
                const top = 28 + (e.start - startHr) * rowH;
                const h = e.duration * rowH;
                const eventColor = e.color || "var(--accent-primary)";
                const isToday = typeof todayIndex === "number" ? di === todayIndex : false;
                // Today's events stay saturated; others get a tinted background
                // + colored text + left accent so the eye focuses on "now".
                const blockStyle = isToday
                  ? {
                      background: eventColor,
                      color: "white",
                      borderLeft: "none"
                    }
                  : {
                      background: `color-mix(in srgb, ${eventColor} 14%, var(--bg-surface))`,
                      color: eventColor,
                      borderLeft: `3px solid ${eventColor}`
                    };
                return (
                  <div
                    key={i}
                    style={{
                      position: "absolute",
                      top,
                      left: 2,
                      right: 2,
                      height: h - 2,
                      ...blockStyle,
                      borderRadius: 4,
                      padding: "3px 4px",
                      fontSize: 9,
                      fontWeight: 500,
                      overflow: "hidden",
                      lineHeight: 1.2,
                      transition: "background var(--transition-fast, 120ms ease)"
                    }}
                  >
                    <div style={{ fontWeight: 600 }}>{e.title}</div>
                    {e.sub && <div style={{ opacity: isToday ? 0.8 : 0.9, fontFamily: "var(--font-mono)" }}>{e.sub}</div>}
                  </div>
                );
              })}
          </div>
        ))}
      </div>
    </div>
  );
}

// ──────────────────────────── StatTile ────────────────────────────
export function StatTile({
  label,
  value,
  trend = "muted",
  trendText,
  source
}: {
  label: ReactNode;
  value: ReactNode;
  trend?: Tone;
  trendText?: ReactNode;
  source?: ReactNode;
}) {
  return (
    <div className="stat-tile">
      <div className="label">{label}</div>
      <div className="value">{value}</div>
      {trendText && (
        <div
          className="trend"
          style={{ color: trend === "muted" ? "var(--status-info)" : `var(--status-${trend})` }}
        >
          {trendText}
        </div>
      )}
      {source && <div className="source">{source}</div>}
    </div>
  );
}

// ──────────────────────────── Chip / Pill ────────────────────────────
export function Chip({
  children,
  active,
  onClick,
  href
}: {
  children: ReactNode;
  active?: boolean;
  onClick?: () => void;
  href?: string;
}) {
  const inner = (
    <div
      onClick={onClick}
      style={{
        padding: "6px 10px",
        borderRadius: 99,
        border: `1px solid ${active ? "var(--fg-primary)" : "var(--border-subtle)"}`,
        background: active ? "var(--fg-primary)" : "var(--bg-surface)",
        color: active ? "white" : "var(--fg-secondary)",
        fontSize: 12,
        fontWeight: 500,
        display: "inline-flex",
        gap: 6,
        alignItems: "center",
        whiteSpace: "nowrap",
        cursor: onClick || href ? "pointer" : "default"
      }}
    >
      {children}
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

// ──────────────────────────── PillarTile (six-pillar grid item) ────────────────────────────
// `icon` accepts a pre-rendered ReactNode so server components can pass
// <IcFoo size={14}/> across the server→client boundary without trying to
// serialize the icon component function.
export function PillarTile({
  name,
  icon,
  value,
  tone,
  sub
}: {
  name: string;
  icon: ReactNode;
  value: ReactNode;
  tone: Tone;
  sub: ReactNode;
}) {
  return (
    <div
      style={{
        background: "var(--bg-surface)",
        border: "1px solid var(--border-subtle)",
        borderRadius: 10,
        padding: "10px 10px 11px",
        display: "flex",
        flexDirection: "column",
        gap: 4,
        position: "relative",
        overflow: "hidden"
      }}
    >
      <span
        style={{
          position: "absolute",
          top: 8,
          right: 8,
          width: 8,
          height: 8,
          borderRadius: 99,
          background: tone === "muted" ? "var(--fg-tertiary)" : `var(--status-${tone})`
        }}
      />
      {icon ? <span style={{ color: "var(--fg-tertiary)", display: "inline-flex", marginBottom: 2 }}>{icon}</span> : null}
      <div
        style={{
          fontSize: 12,
          textTransform: "none",
          letterSpacing: 0,
          color: "var(--fg-tertiary)",
          fontWeight: 500
        }}
      >
        {name}
      </div>
      <div
        className="tab-num mono"
        style={{ fontSize: 19, fontWeight: 600, letterSpacing: "-0.02em", marginTop: 4 }}
      >
        {value}
      </div>
      <div style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>{sub}</div>
    </div>
  );
}

// ──────────────────────────── Cell / ActionChip (program builder) ────────────────────────────
export function Cell({
  children,
  center,
  right,
  small
}: {
  children: ReactNode;
  center?: boolean;
  right?: boolean;
  small?: boolean;
}) {
  return (
    <div
      style={{
        padding: "6px 8px",
        background: "var(--bg-inset)",
        borderRadius: 6,
        fontSize: small ? 11 : 13,
        fontWeight: 500,
        fontVariantNumeric: "tabular-nums",
        textAlign: center ? "center" : right ? "right" : "left",
        color: "var(--fg-primary)"
      }}
    >
      {children}
    </div>
  );
}

export function ActionChip({ children }: { children: ReactNode }) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 4,
        padding: "5px 9px",
        background: "var(--bg-inset)",
        borderRadius: 6,
        fontSize: 11,
        color: "var(--fg-secondary)",
        fontWeight: 500
      }}
    >
      {children}
    </span>
  );
}

// ──────────────────────────── PulseStat ────────────────────────────
export function PulseStat({
  n,
  total,
  label,
  tone = "good"
}: {
  n: ReactNode;
  total?: ReactNode;
  label: ReactNode;
  tone?: Tone;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", flex: 1, padding: "0 6px" }}>
      <div
        style={{
          fontSize: 12,
          color: "var(--fg-tertiary)",
          textTransform: "none",
          letterSpacing: 0,
          fontWeight: 500
        }}
      >
        {label}
      </div>
      <div style={{ marginTop: 4, display: "flex", alignItems: "baseline", gap: 2 }}>
        <span className={`dot ${tone}`} style={{ marginRight: 6, alignSelf: "center" }} />
        <span className="tab-num" style={{ fontSize: 18, fontWeight: 600, letterSpacing: "-0.02em" }}>
          {n}
        </span>
        {total && (
          <span style={{ fontSize: 12, color: "var(--fg-tertiary)" }} className="tab-num">
            {total}
          </span>
        )}
      </div>
    </div>
  );
}

export function Divider() {
  return <div style={{ width: 1, alignSelf: "stretch", background: "var(--border-subtle)" }} />;
}

// ──────────────────────────── Bottom nav (shared) ────────────────────────────
export type NavTab = {
  id: string;
  label: string;
  href: string;
  icon: React.ComponentType<{ size?: number; style?: CSSProperties }>;
};

export function BottomNav({
  tabs,
  active
}: {
  tabs: NavTab[];
  active: string;
}) {
  return (
    <nav className="bottomnav" style={{ ["--tabs" as string]: tabs.length } as CSSProperties}>
      {tabs.map(({ id, label, href, icon: Icon }) => (
        <Link key={id} href={href} className={`bottomnav-item ${active === id ? "active" : ""}`}>
          <Icon size={22} />
          <span>{label}</span>
        </Link>
      ))}
    </nav>
  );
}

// ──────────────────────────── V2 — Button ────────────────────────────
// Canonical button. Existing .btn CSS classes still work; this is the
// preferred wrapper for new code.
export type ButtonVariant = "primary" | "secondary" | "ghost" | "soft" | "danger" | "dark";
export type ButtonSize = "sm" | "md" | "lg";

const BTN_SIZE: Record<ButtonSize, CSSProperties> = {
  sm: { fontSize: 12.5, padding: "7px 12px", borderRadius: "var(--r-sm)" },
  md: { fontSize: 13.5, padding: "9px 16px", borderRadius: "var(--r-sm)" },
  lg: { fontSize: 15, padding: "12px 20px", borderRadius: "var(--r-md)" }
};
const BTN_VARIANT: Record<ButtonVariant, CSSProperties> = {
  primary: { background: "var(--accent)", color: "var(--fg-inverse)", boxShadow: "var(--sh-xs)" },
  secondary: { background: "var(--bg-surface)", color: "var(--fg-primary)", border: "1px solid var(--border-default)" },
  ghost: { background: "transparent", color: "var(--fg-secondary)" },
  soft: { background: "var(--accent-soft)", color: "var(--accent-ink)" },
  danger: { background: "var(--risk)", color: "#fff" },
  dark: { background: "var(--fg-primary)", color: "var(--bg-surface)" }
};

export function Button({
  children,
  variant = "secondary",
  size = "md",
  full,
  icon,
  onClick,
  href,
  type,
  disabled,
  style,
  title,
  ariaLabel
}: {
  children?: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  full?: boolean;
  icon?: ReactNode;
  onClick?: () => void;
  href?: string;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  style?: CSSProperties;
  title?: string;
  ariaLabel?: string;
}) {
  const base: CSSProperties = {
    display: full ? "flex" : "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    fontFamily: "inherit",
    fontWeight: 600,
    letterSpacing: "-0.01em",
    border: "1px solid transparent",
    cursor: disabled ? "not-allowed" : "pointer",
    width: full ? "100%" : undefined,
    transition: "background var(--t-fast), transform var(--t-fast), box-shadow var(--t-fast)",
    opacity: disabled ? 0.55 : 1,
    textDecoration: "none",
    ...BTN_SIZE[size],
    ...BTN_VARIANT[variant],
    ...style
  };
  const inner = (
    <>
      {icon}
      {children}
    </>
  );
  if (href) {
    return (
      <Link href={href} style={base} title={title} aria-label={ariaLabel}>
        {inner}
      </Link>
    );
  }
  return (
    <button
      type={type || "button"}
      onClick={onClick}
      disabled={disabled}
      style={base}
      title={title}
      aria-label={ariaLabel}
    >
      {inner}
    </button>
  );
}

// ──────────────────────────── V2 — Badge ────────────────────────────
// Tone-mapped pill. Always rounded fully. `soft` is the default (subtle
// bg + ink color); set soft={false} for the solid version.
export type BadgeTone = "good" | "warn" | "risk" | "info" | "accent" | "neutral" | "muted";

const BADGE_PAIRS: Record<BadgeTone, [string, string]> = {
  good: ["var(--good-soft)", "var(--good-ink)"],
  warn: ["var(--warn-soft)", "var(--warn-ink)"],
  risk: ["var(--risk-soft)", "var(--risk-ink)"],
  info: ["var(--info-soft)", "var(--info-ink)"],
  accent: ["var(--accent-soft)", "var(--accent-ink)"],
  neutral: ["var(--bg-inset)", "var(--fg-secondary)"],
  muted: ["var(--bg-inset)", "var(--fg-tertiary)"]
};

export function Badge({
  children,
  tone = "neutral",
  soft = true,
  style
}: {
  children: ReactNode;
  tone?: BadgeTone;
  soft?: boolean;
  style?: CSSProperties;
}) {
  const [bg, fg] = BADGE_PAIRS[tone];
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 4,
        padding: "3px 8px",
        borderRadius: 999,
        fontSize: 11,
        fontWeight: 600,
        letterSpacing: 0,
        fontVariantNumeric: "tabular-nums",
        background: soft ? bg : fg,
        color: soft ? fg : "#fff",
        ...style
      }}
    >
      {children}
    </span>
  );
}

// ──────────────────────────── V2 — Dot ────────────────────────────
export function Dot({ tone = "muted", size = 8 }: { tone?: BadgeTone | "muted"; size?: number }) {
  const colors: Record<string, string> = {
    good: "var(--good)",
    warn: "var(--warn)",
    risk: "var(--risk)",
    info: "var(--info)",
    accent: "var(--accent)",
    neutral: "var(--fg-secondary)",
    muted: "var(--fg-tertiary)"
  };
  return (
    <span
      style={{
        display: "inline-block",
        width: size,
        height: size,
        borderRadius: 999,
        background: colors[tone] || colors.muted,
        flexShrink: 0
      }}
    />
  );
}

// ──────────────────────────── V2 — DisciplineBadge ────────────────────────────
// Reads the discipline's color from `--d-<id>` and renders a soft pill with
// a colored leading dot + label.
const DISCIPLINE_NAMES: Record<string, string> = {
  strength: "Strength",
  running: "Running",
  cycling: "Cycling",
  hyrox: "HYROX",
  functional: "Functional",
  team: "Team",
  general: "General"
};

export function DisciplineBadge({
  id,
  size = "md",
  label
}: {
  id: string;
  size?: "sm" | "md";
  label?: string;
}) {
  const hue = `var(--d-${id})`;
  const text = label || DISCIPLINE_NAMES[id] || id;
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        padding: size === "sm" ? "2px 8px" : "3px 9px",
        borderRadius: 999,
        background: `color-mix(in srgb, ${hue} 14%, var(--bg-surface))`,
        color: hue,
        fontSize: size === "sm" ? 10.5 : 11.5,
        fontWeight: 600,
        letterSpacing: 0,
        whiteSpace: "nowrap"
      }}
    >
      <span style={{ width: 6, height: 6, borderRadius: 999, background: hue }} />
      {text}
    </span>
  );
}

// flagMeta moved to lib/utils so server components can import it. Re-export
// here so any client component that imported from "@/components/ui" still works.
export { flagMeta } from "@/lib/utils";

// ──────────────────────────── V2 — SectionHead ────────────────────────────
// Tighter sibling of SectionLabel, with right-aligned action support.
export function SectionHead({
  children,
  sub,
  action,
  onAction,
  href,
  style
}: {
  children: ReactNode;
  sub?: ReactNode;
  action?: ReactNode;
  onAction?: () => void;
  href?: string;
  style?: CSSProperties;
}) {
  const actionEl = action ? (
    href ? (
      <Link
        href={href}
        style={{
          color: "var(--accent)",
          fontSize: 12.5,
          fontWeight: 600,
          textDecoration: "none"
        }}
      >
        {action}
      </Link>
    ) : (
      <button
        onClick={onAction}
        style={{
          border: "none",
          background: "transparent",
          color: "var(--accent)",
          fontSize: 12.5,
          fontWeight: 600,
          cursor: "pointer",
          padding: 0,
          fontFamily: "inherit"
        }}
      >
        {action}
      </button>
    )
  ) : null;
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "baseline",
        marginBottom: 12,
        ...style
      }}
    >
      <div>
        <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, letterSpacing: "-0.02em" }}>{children}</h3>
        {sub && (
          <div style={{ fontSize: 12, color: "var(--fg-tertiary)", fontWeight: 500, marginTop: 2 }}>{sub}</div>
        )}
      </div>
      {actionEl}
    </div>
  );
}

// ──────────────────────────── V2 — StatCard ────────────────────────────
// The metric card pattern used on coach home + client home. Tone drives the
// icon-chip wash; trend.tone drives the trend-pill color.
export function StatCard({
  icon,
  label,
  value,
  unit,
  sub,
  tone = "neutral",
  trend,
  onClick,
  href,
  delay
}: {
  icon?: ReactNode;
  label: ReactNode;
  value: ReactNode;
  unit?: ReactNode;
  sub?: ReactNode;
  tone?: BadgeTone;
  trend?: { tone: "up" | "down" | "flat"; text: ReactNode };
  onClick?: () => void;
  href?: string;
  delay?: number;
}) {
  const [washBg] = BADGE_PAIRS[tone] || BADGE_PAIRS.neutral;
  const link = !!(onClick || href);
  const inner = (
    <div
      onClick={onClick}
      className="rise"
      data-link={link ? "" : undefined}
      style={{
        position: "relative",
        overflow: "hidden",
        background: "var(--bg-surface)",
        border: "1px solid var(--border-subtle)",
        borderRadius: "var(--r-md)",
        padding: "15px 16px",
        boxShadow: "var(--sh-xs)",
        cursor: link ? "pointer" : "default",
        transition: "transform var(--t-fast), box-shadow var(--t-fast), border-color var(--t-fast)",
        animationDelay: delay ? `${delay}ms` : undefined,
        color: "inherit",
        textDecoration: "none",
        display: "block"
      }}
    >
      {/* Top-right corner wash */}
      <span
        aria-hidden
        style={{
          position: "absolute",
          top: -30,
          right: -30,
          width: 90,
          height: 90,
          borderRadius: 99,
          background: washBg,
          opacity: 0.85,
          pointerEvents: "none"
        }}
      />
      <div style={{ position: "relative", display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
        {icon && (
          <span
            style={{
              width: 30,
              height: 30,
              borderRadius: "var(--r-xs)",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              background: washBg,
              color: BADGE_PAIRS[tone][1]
            }}
          >
            {icon}
          </span>
        )}
        {trend && (
          <span
            style={{
              fontSize: 11.5,
              fontWeight: 700,
              color:
                trend.tone === "up"
                  ? "var(--good)"
                  : trend.tone === "down"
                  ? "var(--risk)"
                  : "var(--fg-tertiary)"
            }}
          >
            {trend.text}
          </span>
        )}
      </div>
      <div style={{ position: "relative", fontSize: 12, color: "var(--fg-secondary)", fontWeight: 600, marginTop: 14 }}>
        {label}
      </div>
      <div style={{ position: "relative", display: "flex", alignItems: "baseline", gap: 3, marginTop: 3 }}>
        <span className="tab-num" style={{ fontSize: 27, fontWeight: 700, letterSpacing: "-0.03em" }}>
          {value}
        </span>
        {unit && (
          <span style={{ fontSize: 13, color: "var(--fg-tertiary)", fontWeight: 600 }}>{unit}</span>
        )}
      </div>
      {sub && (
        <div style={{ position: "relative", fontSize: 11.5, color: "var(--fg-tertiary)", marginTop: 3 }}>
          {sub}
        </div>
      )}
    </div>
  );
  if (href) {
    return (
      <Link href={href} style={{ textDecoration: "none", color: "inherit", display: "block" }}>
        {inner}
      </Link>
    );
  }
  return inner;
}

// ──────────────────────────── V2 — Toggle ────────────────────────────
export function Toggle({ on, onChange }: { on: boolean; onChange?: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => onChange?.(!on)}
      style={{
        position: "relative",
        width: 42,
        height: 25,
        borderRadius: 99,
        border: "none",
        background: on ? "var(--accent)" : "var(--border-default)",
        cursor: "pointer",
        padding: 0,
        transition: "background var(--t-mid)"
      }}
    >
      <span
        style={{
          position: "absolute",
          top: 3,
          left: on ? 20 : 3,
          width: 19,
          height: 19,
          borderRadius: 99,
          background: "#fff",
          boxShadow: "0 1px 3px rgba(0,0,0,0.18)",
          transition: "left var(--t-mid) var(--ease-spring)"
        }}
      />
    </button>
  );
}

// ──────────────────────────── V2 — Card ────────────────────────────
// Plain semantic Card wrapper. Use this instead of raw `.card` markup.
export function Card({
  children,
  pad = 16,
  hover,
  onClick,
  href,
  className,
  style
}: {
  children: ReactNode;
  pad?: number;
  hover?: boolean;
  onClick?: () => void;
  href?: string;
  className?: string;
  style?: CSSProperties;
}) {
  const base: CSSProperties = {
    background: "var(--bg-surface)",
    border: "1px solid var(--border-subtle)",
    borderRadius: "var(--r-md)",
    padding: pad,
    boxShadow: "var(--sh-xs)",
    transition: hover
      ? "transform var(--t-fast), box-shadow var(--t-fast), border-color var(--t-fast)"
      : undefined,
    cursor: onClick || href ? "pointer" : "default",
    color: "inherit",
    textDecoration: "none",
    display: "block",
    ...style
  };
  if (href) {
    return (
      <Link href={href} className={className} style={base}>
        {children}
      </Link>
    );
  }
  return (
    <div onClick={onClick} className={className} style={base}>
      {children}
    </div>
  );
}

// ──────────────────────────── V2 — LiveDot inline ────────────────────────────
// Lightweight pulsing dot + label. Sig.LiveDot is more elaborate; this is the
// inline version used in dense rows.
export function LiveDotInline({
  tone = "good",
  size = 8,
  label
}: {
  tone?: BadgeTone | "muted";
  size?: number;
  label?: ReactNode;
}) {
  const colors: Record<string, string> = {
    good: "var(--good)",
    warn: "var(--warn)",
    risk: "var(--risk)",
    info: "var(--info)",
    accent: "var(--accent)",
    neutral: "var(--fg-secondary)",
    muted: "var(--fg-tertiary)"
  };
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>
      <span
        className="live-dot"
        style={{
          width: size,
          height: size,
          borderRadius: 999,
          background: colors[tone] || colors.muted
        }}
      />
      {label && (
        <span style={{ fontSize: 11, fontWeight: 600, color: "var(--fg-secondary)", letterSpacing: 0 }}>
          {label}
        </span>
      )}
    </span>
  );
}
