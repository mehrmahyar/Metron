// Smart, reusable Metron UI components shared across screens.
// Keep these dumb + composable. State is owned by parents.

function TopHeader({ back = true, crumbs, title, sub, right }) {
  return (
    <div style={{ paddingTop: 50 }}>
      <div style={{ padding: "0 16px 10px", display: "flex", alignItems: "center", gap: 8 }}>
        {back && (
          <div style={{ width: 32, height: 32, borderRadius: 99, background: "var(--bg-inset)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <window.IcChevL size={18} />
          </div>
        )}
        {crumbs && <div style={{ flex: 1, fontSize: 11, color: "var(--fg-tertiary)" }}>{crumbs}</div>}
        {!crumbs && <div style={{ flex: 1 }} />}
        {right}
      </div>
      {title && (
        <div style={{ padding: "0 20px 12px" }}>
          <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: "-0.02em" }}>{title}</div>
          {sub && <div style={{ fontSize: 12, color: "var(--fg-secondary)", marginTop: 2 }}>{sub}</div>}
        </div>
      )}
    </div>
  );
}

function IconPill({ children }) {
  return (
    <div style={{ width: 32, height: 32, borderRadius: 99, background: "var(--bg-inset)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      {children}
    </div>
  );
}

function SectionLabel({ children, action, onAction }) {
  return (
    <div style={{
      fontSize: 11, fontWeight: 500, color: "var(--fg-secondary)",
      textTransform: "uppercase", letterSpacing: "0.08em",
      padding: "0 20px",
      marginBottom: 8,
      display: "flex", justifyContent: "space-between", alignItems: "center",
    }}>
      <span>{children}</span>
      {action && <span onClick={onAction} style={{ color: "var(--accent-primary)", textTransform: "none", letterSpacing: 0, fontWeight: 500, fontSize: 12 }}>{action}</span>}
    </div>
  );
}

function SegmentedTabs({ tabs, active, onChange, size = "md" }) {
  return (
    <div style={{
      display: "flex", gap: 0, padding: 3,
      background: "var(--bg-inset)",
      borderRadius: 8,
    }}>
      {tabs.map(t => {
        const isActive = (t.id || t) === active;
        return (
          <div key={t.id || t}
            onClick={() => onChange?.(t.id || t)}
            style={{
              flex: 1,
              padding: size === "sm" ? "5px 8px" : "8px 10px",
              fontSize: size === "sm" ? 11 : 13, fontWeight: 500,
              textAlign: "center", borderRadius: 6,
              background: isActive ? "var(--bg-surface)" : "transparent",
              color: isActive ? "var(--fg-primary)" : "var(--fg-secondary)",
              boxShadow: isActive ? "0 1px 2px rgba(0,0,0,0.06)" : "none",
              cursor: "pointer",
            }}>{t.label || t}</div>
        );
      })}
    </div>
  );
}

function ListRow({ leading, title, subtitle, trailing, onClick, dense, noBorder }) {
  return (
    <div onClick={onClick} style={{
      display: "flex", alignItems: "center", gap: 12,
      padding: dense ? "10px 14px" : "12px 14px",
      borderBottom: noBorder ? "none" : "1px solid var(--border-subtle)",
      cursor: onClick ? "pointer" : "default",
    }}>
      {leading}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 14, fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{title}</div>
        {subtitle && <div style={{ fontSize: 11, color: "var(--fg-tertiary)", marginTop: 2 }}>{subtitle}</div>}
      </div>
      {trailing}
    </div>
  );
}

function Tag({ children, tone = "neutral" }) {
  return <span className={`badge ${tone}`}>{children}</span>;
}

function SearchBar({ placeholder = "Search…", value, onChange }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 8,
      padding: "10px 12px",
      background: "var(--bg-inset)",
      borderRadius: 10,
    }}>
      <window.IcSearch size={16} style={{ color: "var(--fg-tertiary)" }} />
      <input
        value={value || ""}
        placeholder={placeholder}
        onChange={(e) => onChange?.(e.target.value)}
        style={{
          flex: 1, border: "none", background: "transparent",
          fontFamily: "inherit", fontSize: 14, color: "var(--fg-primary)",
          outline: "none",
        }}
      />
    </div>
  );
}

function FAB({ children, onClick }) {
  return (
    <button onClick={onClick} style={{
      position: "absolute", right: 20, bottom: 100,
      width: 52, height: 52, borderRadius: 99,
      background: "var(--fg-primary)", color: "white",
      display: "flex", alignItems: "center", justifyContent: "center",
      border: "none", boxShadow: "0 6px 18px rgba(0,0,0,0.22)",
      cursor: "pointer", zIndex: 10,
    }}>{children}</button>
  );
}

function MiniBar({ data, color = "var(--accent-primary)", height = 24 }) {
  const max = Math.max(...data);
  return (
    <div style={{ display: "flex", gap: 2, alignItems: "flex-end", height }}>
      {data.map((v, i) => (
        <div key={i} style={{
          width: 4,
          height: `${(v / max) * 100}%`,
          background: color, opacity: 0.4 + (v / max) * 0.6,
          borderRadius: 1,
        }} />
      ))}
    </div>
  );
}

function MessageBubble({ from, text, time, me }) {
  return (
    <div style={{ display: "flex", justifyContent: me ? "flex-end" : "flex-start" }}>
      <div style={{
        maxWidth: "78%",
        padding: "10px 14px",
        background: me ? "var(--accent-primary)" : "var(--bg-surface)",
        border: me ? "none" : "1px solid var(--border-subtle)",
        color: me ? "white" : "var(--fg-primary)",
        borderRadius: 16,
        borderBottomRightRadius: me ? 4 : 16,
        borderBottomLeftRadius: me ? 16 : 4,
        fontSize: 13, lineHeight: 1.5,
      }}>
        <div>{text}</div>
        <div style={{ fontSize: 10, color: me ? "rgba(255,255,255,0.6)" : "var(--fg-tertiary)", marginTop: 4, textAlign: me ? "right" : "left" }}>{time}</div>
      </div>
    </div>
  );
}

function ProgressRing({ value, size = 56, stroke = 5, color = "var(--accent-primary)", track = "var(--bg-inset)", label }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - value / 100);
  return (
    <div style={{ position: "relative", width: size, height: size, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={stroke} fill="none" />
        <circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none"
          strokeDasharray={c} strokeDashoffset={offset} strokeLinecap="round" />
      </svg>
      <div style={{ position: "absolute", fontSize: size / 4, fontWeight: 600, letterSpacing: "-0.02em", color }} className="tab-num mono">
        {label ?? `${value}%`}
      </div>
    </div>
  );
}

function HourGrid({ events = [], dayWidth = 50, startHr = 6, endHr = 20, days = ["M", "T", "W", "T", "F", "S", "S"] }) {
  const hours = [];
  for (let h = startHr; h <= endHr; h++) hours.push(h);
  const fmt = (h) => `${h % 12 === 0 ? 12 : h % 12}${h < 12 ? "a" : "p"}`;
  const rowH = 36;

  return (
    <div style={{ display: "flex", background: "var(--bg-surface)", borderRadius: 12, border: "1px solid var(--border-subtle)", overflow: "hidden" }}>
      {/* hour gutter */}
      <div style={{ width: 30, display: "flex", flexDirection: "column", borderRight: "1px solid var(--border-subtle)" }}>
        <div style={{ height: 28, borderBottom: "1px solid var(--border-subtle)" }} />
        {hours.map(h => (
          <div key={h} style={{ height: rowH, borderBottom: "1px solid var(--border-subtle)", padding: "2px 4px 0", textAlign: "right", fontSize: 9, color: "var(--fg-tertiary)", fontFamily: "var(--font-mono)" }}>
            {fmt(h)}
          </div>
        ))}
      </div>
      {/* day columns */}
      <div style={{ flex: 1, display: "flex", position: "relative" }}>
        {days.map((d, di) => (
          <div key={di} style={{ flex: 1, position: "relative", borderRight: di < days.length - 1 ? "1px solid var(--border-subtle)" : "none" }}>
            <div style={{ height: 28, padding: 4, textAlign: "center", fontSize: 10, fontWeight: 500, color: "var(--fg-secondary)", borderBottom: "1px solid var(--border-subtle)", fontFamily: "var(--font-mono)", letterSpacing: "0.04em" }}>
              {d}
            </div>
            {hours.map(h => <div key={h} style={{ height: rowH, borderBottom: "1px solid var(--border-subtle)" }} />)}
            {/* events in this day */}
            {events.filter(e => e.day === di).map((e, i) => {
              const top = 28 + (e.start - startHr) * rowH;
              const h = e.duration * rowH;
              return (
                <div key={i} style={{
                  position: "absolute", top, left: 2, right: 2,
                  height: h - 2,
                  background: e.color || "var(--accent-primary)",
                  color: "white",
                  borderRadius: 4,
                  padding: "3px 4px",
                  fontSize: 9, fontWeight: 500, overflow: "hidden", lineHeight: 1.2,
                }}>
                  <div style={{ fontWeight: 600 }}>{e.title}</div>
                  <div style={{ opacity: 0.8, fontFamily: "var(--font-mono)" }}>{e.sub}</div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

Object.assign(window, {
  TopHeader, IconPill, SectionLabel, SegmentedTabs, ListRow, Tag,
  SearchBar, FAB, MiniBar, MessageBubble, ProgressRing, HourGrid,
});
