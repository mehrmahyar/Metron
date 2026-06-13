/* Metron V2 — UI primitives. Exported to window. */
const { useState } = React;

const HUES = ["var(--d-strength)", "var(--d-running)", "var(--d-cycling)", "var(--d-hyrox)", "var(--d-functional)", "var(--d-team)", "var(--d-general)"];
function initials(name) { const p = name.trim().split(/\s+/); return ((p[0]?.[0] || "") + (p[1]?.[0] || "")).toUpperCase(); }
function hashHue(name) { let h = 0; for (const c of name) h = (h * 31 + c.charCodeAt(0)) % 9973; return HUES[h % HUES.length]; }

function Avatar({ name, size = 38, color, ring }) {
  const bg = color || hashHue(name);
  return (
    <div style={{ width: size, height: size, borderRadius: 99, background: `color-mix(in srgb, ${bg} 16%, var(--bg-surface))`, color: bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: size * 0.37, fontWeight: 700, letterSpacing: "-0.02em", flexShrink: 0, border: ring ? `2px solid ${bg}` : "none" }}>
      {initials(name)}
    </div>
  );
}

function Badge({ children, tone = "neutral", soft = true, style }) {
  const map = {
    good: ["var(--good-soft)", "var(--good-ink)"], warn: ["var(--warn-soft)", "var(--warn-ink)"],
    risk: ["var(--risk-soft)", "var(--risk-ink)"], info: ["var(--info-soft)", "var(--info-ink)"],
    accent: ["var(--accent-soft)", "var(--accent-ink)"], neutral: ["var(--bg-inset)", "var(--fg-secondary)"],
    muted: ["var(--bg-inset)", "var(--fg-tertiary)"],
  };
  const [bg, fg] = map[tone] || map.neutral;
  return <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 11, fontWeight: 600, padding: "3px 9px", borderRadius: 99, background: bg, color: fg, letterSpacing: "0.01em", whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums", ...style }}>{children}</span>;
}

function Dot({ tone = "muted", size = 8 }) {
  const c = tone === "muted" ? "var(--fg-tertiary)" : `var(--${tone})`;
  return <span style={{ width: size, height: size, borderRadius: 99, background: c, display: "inline-block", flexShrink: 0 }} />;
}

function DisciplineBadge({ id, size = "md" }) {
  const d = window.METRON.disciplines[id]; if (!d) return null;
  const sm = size === "sm";
  return <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: sm ? 10 : 11, fontWeight: 600, padding: sm ? "2px 7px" : "3px 9px", borderRadius: 99, background: `color-mix(in srgb, ${d.hue} 14%, var(--bg-surface))`, color: d.hue, letterSpacing: "0.02em" }}>
    <span style={{ width: 6, height: 6, borderRadius: 99, background: d.hue }} />{d.name}
  </span>;
}

function Button({ children, variant = "primary", size = "md", onClick, full, style, type, icon }) {
  const base = { fontFamily: "inherit", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 7, border: "1px solid transparent", cursor: "pointer", fontWeight: 600, borderRadius: "var(--r-sm)", transition: "all var(--t-fast)", whiteSpace: "nowrap", width: full ? "100%" : undefined, letterSpacing: "-0.01em" };
  const sizes = { sm: { fontSize: 12.5, padding: "7px 12px" }, md: { fontSize: 13.5, padding: "9px 16px" }, lg: { fontSize: 15, padding: "12px 20px" } };
  const variants = {
    primary: { background: "var(--accent)", color: "var(--fg-inverse)", boxShadow: "var(--sh-xs)" },
    secondary: { background: "var(--bg-surface)", color: "var(--fg-primary)", borderColor: "var(--border-default)" },
    ghost: { background: "transparent", color: "var(--fg-secondary)" },
    soft: { background: "var(--accent-soft)", color: "var(--accent-ink)" },
    danger: { background: "var(--risk)", color: "#fff" },
    dark: { background: "var(--fg-primary)", color: "var(--bg-surface)" },
  };
  const [hov, setHov] = useState(false);
  const hovStyle = hov ? (variant === "primary" ? { background: "var(--accent-hover)" } : variant === "secondary" ? { background: "var(--bg-inset)" } : variant === "ghost" ? { background: "var(--bg-inset)", color: "var(--fg-primary)" } : variant === "soft" ? { background: "color-mix(in srgb, var(--accent) 18%, var(--bg-surface))" } : {}) : {};
  return <button type={type} onClick={onClick} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
    style={{ ...base, ...sizes[size], ...variants[variant], ...hovStyle, transform: hov ? "translateY(-1px)" : "none", ...style }}>
    {icon}{children}
  </button>;
}

function IconBtn({ children, onClick, badge, active, size = 36, title }) {
  const [hov, setHov] = useState(false);
  return <button title={title} onClick={onClick} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
    style={{ width: size, height: size, borderRadius: 99, background: active ? "var(--accent-soft)" : hov ? "var(--bg-inset)" : "transparent", color: active ? "var(--accent)" : "var(--fg-secondary)", border: "none", display: "inline-flex", alignItems: "center", justifyContent: "center", cursor: "pointer", position: "relative", transition: "all var(--t-fast)", flexShrink: 0 }}>
    {children}{badge}
  </button>;
}

function Card({ children, pad = 16, style, hover, onClick, className = "" }) {
  const [hov, setHov] = useState(false);
  return <div onClick={onClick} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)} className={className}
    style={{ background: "var(--bg-surface)", border: "1px solid var(--border-subtle)", borderRadius: "var(--r-md)", padding: pad, boxShadow: hover && hov ? "var(--sh-md)" : "var(--sh-xs)", transition: "all var(--t-fast) var(--ease-soft)", transform: hover && hov ? "translateY(-2px)" : "none", borderColor: hover && hov ? "var(--border-default)" : "var(--border-subtle)", cursor: onClick ? "pointer" : "default", ...style }}>
    {children}
  </div>;
}

function Segmented({ tabs, active, onChange, size = "md" }) {
  return <div style={{ display: "inline-flex", padding: 3, background: "var(--bg-inset)", borderRadius: "var(--r-sm)", gap: 2 }}>
    {tabs.map((t) => {
      const on = t.id === active;
      return <button key={String(t.id)} onClick={() => onChange(t.id)}
        style={{ border: "none", padding: size === "sm" ? "5px 11px" : "7px 14px", fontSize: size === "sm" ? 12 : 13, fontWeight: 600, borderRadius: "calc(var(--r-sm) - 3px)", background: on ? "var(--bg-surface)" : "transparent", color: on ? "var(--fg-primary)" : "var(--fg-secondary)", boxShadow: on ? "var(--sh-sm)" : "none", cursor: "pointer", transition: "all var(--t-fast)", display: "inline-flex", alignItems: "center", gap: 6 }}>
        {t.icon}{t.label}
      </button>;
    })}
  </div>;
}

function SearchBar({ value, onChange, placeholder = "Search…", style }) {
  const I = window.Icons;
  return <div style={{ display: "flex", alignItems: "center", gap: 9, padding: "9px 13px", background: "var(--bg-inset)", borderRadius: "var(--r-sm)", ...style }}>
    <I.Search size={16} style={{ color: "var(--fg-tertiary)", flexShrink: 0 }} />
    <input value={value ?? ""} placeholder={placeholder} onChange={(e) => onChange?.(e.target.value)}
      style={{ flex: 1, border: "none", background: "transparent", fontSize: 13.5, color: "var(--fg-primary)", outline: "none", minWidth: 0 }} />
  </div>;
}

function Chip({ children, active, onClick, color }) {
  const [hov, setHov] = useState(false);
  return <button onClick={onClick} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
    style={{ padding: "6px 12px", borderRadius: 99, border: `1px solid ${active ? "var(--fg-primary)" : "var(--border-default)"}`, background: active ? "var(--fg-primary)" : hov ? "var(--bg-inset)" : "var(--bg-surface)", color: active ? "var(--bg-surface)" : "var(--fg-secondary)", fontSize: 12.5, fontWeight: 600, display: "inline-flex", gap: 6, alignItems: "center", cursor: "pointer", transition: "all var(--t-fast)", whiteSpace: "nowrap" }}>
    {color && <span style={{ width: 7, height: 7, borderRadius: 99, background: color }} />}{children}
  </button>;
}

function SectionHead({ children, action, onAction, sub }) {
  return <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 12 }}>
    <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
      <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, letterSpacing: "-0.02em" }}>{children}</h3>
      {sub && <span style={{ fontSize: 12, color: "var(--fg-tertiary)", fontWeight: 500 }}>{sub}</span>}
    </div>
    {action && <button onClick={onAction} style={{ border: "none", background: "transparent", color: "var(--accent)", fontSize: 12.5, fontWeight: 600, cursor: "pointer", padding: 0 }}>{action}</button>}
  </div>;
}

// big metric card
function StatCard({ icon, label, value, unit, sub, tone = "accent", trend, onClick, delay = 0 }) {
  const [hov, setHov] = useState(false);
  const toneVar = tone === "neutral" ? "var(--fg-primary)" : `var(--${tone})`;
  return <div className="rise" onClick={onClick} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
    style={{ position: "relative", overflow: "hidden", background: "var(--bg-surface)", border: "1px solid var(--border-subtle)", borderRadius: "var(--r-md)", padding: "15px 16px", boxShadow: onClick && hov ? "var(--sh-md)" : "var(--sh-xs)", transform: onClick && hov ? "translateY(-2px)" : "none", transition: "all var(--t-fast) var(--ease-soft)", cursor: onClick ? "pointer" : "default", animationDelay: `${delay}ms` }}>
    <div style={{ position: "absolute", top: -30, right: -30, width: 90, height: 90, borderRadius: 99, background: toneVar, opacity: 0.07 }} />
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
      <div style={{ width: 30, height: 30, borderRadius: "var(--r-xs)", background: `color-mix(in srgb, ${toneVar} 14%, var(--bg-surface))`, color: toneVar, display: "flex", alignItems: "center", justifyContent: "center" }}>{icon}</div>
      {trend && <span style={{ fontSize: 11.5, fontWeight: 700, color: trend.tone === "up" ? "var(--good)" : trend.tone === "down" ? "var(--risk)" : "var(--fg-tertiary)" }} className="tnum">{trend.text}</span>}
    </div>
    <div style={{ fontSize: 12, color: "var(--fg-secondary)", fontWeight: 600, marginTop: 14 }}>{label}</div>
    <div style={{ display: "flex", alignItems: "baseline", gap: 3, marginTop: 3 }}>
      <span className="tnum" style={{ fontSize: 27, fontWeight: 700, letterSpacing: "-0.03em" }}>{value}</span>
      {unit && <span style={{ fontSize: 13, color: "var(--fg-tertiary)", fontWeight: 600 }}>{unit}</span>}
    </div>
    {sub && <div style={{ fontSize: 11.5, color: "var(--fg-tertiary)", marginTop: 3 }}>{sub}</div>}
  </div>;
}

function PillarTile({ name, icon, value, unit, tone, sub, onClick }) {
  const [hov, setHov] = useState(false);
  return <button onClick={onClick} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
    style={{ textAlign: "left", background: "var(--bg-surface)", border: "1px solid var(--border-subtle)", borderRadius: "var(--r-sm)", padding: "11px 12px 12px", display: "flex", flexDirection: "column", gap: 3, position: "relative", cursor: onClick ? "pointer" : "default", transition: "all var(--t-fast)", boxShadow: hov ? "var(--sh-sm)" : "none", transform: hov ? "translateY(-1px)" : "none", borderColor: hov ? "var(--border-default)" : "var(--border-subtle)" }}>
    <Dot tone={tone} />
    <div style={{ position: "absolute", top: 11, right: 11, color: "var(--fg-tertiary)" }}>{icon}</div>
    <div style={{ fontSize: 11.5, color: "var(--fg-secondary)", fontWeight: 600, marginTop: 6 }}>{name}</div>
    <div className="tnum" style={{ fontSize: 21, fontWeight: 700, letterSpacing: "-0.03em", display: "flex", alignItems: "baseline", gap: 2 }}>
      {value}{unit && <span style={{ fontSize: 11, color: "var(--fg-tertiary)", fontWeight: 600 }}>{unit}</span>}
    </div>
    <div style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>{sub}</div>
  </button>;
}

function Toggle({ on, onChange }) {
  return <button onClick={() => onChange(!on)} style={{ width: 42, height: 25, borderRadius: 99, border: "none", background: on ? "var(--accent)" : "var(--border-default)", position: "relative", cursor: "pointer", transition: "background var(--t-mid)", flexShrink: 0 }}>
    <span style={{ position: "absolute", top: 3, left: on ? 20 : 3, width: 19, height: 19, borderRadius: 99, background: "#fff", boxShadow: "var(--sh-sm)", transition: "left var(--t-mid) var(--ease-spring)" }} />
  </button>;
}

function flagMeta(flag) {
  return { risk: { tone: "risk", label: "Load risk" }, warn: { tone: "warn", label: "Watch" }, good: { tone: "good", label: "On track" }, info: { tone: "info", label: "Review" }, muted: { tone: "muted", label: "No data" } }[flag] || { tone: "muted", label: "—" };
}

function Avatar2() {}

window.UI = { Avatar, Badge, Dot, DisciplineBadge, Button, IconBtn, Card, Segmented, SearchBar, Chip, SectionHead, StatCard, PillarTile, Toggle, flagMeta, initials, hashHue };
