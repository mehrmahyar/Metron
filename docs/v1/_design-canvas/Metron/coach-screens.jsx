// Metron — Coach mobile screens
// Tiny SVG sparkline helper

function Sparkline({ data, color = "var(--accent-primary)", height = 28, width = 80, fill = false }) {
  const max = Math.max(...data), min = Math.min(...data);
  const pad = 2;
  const step = (width - pad * 2) / (data.length - 1);
  const pts = data.map((v, i) => {
    const x = pad + i * step;
    const y = pad + ((max - v) / (max - min || 1)) * (height - pad * 2);
    return [x, y];
  });
  const d = pts.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const area = fill ? `${d} L${pts[pts.length - 1][0]} ${height} L${pts[0][0]} ${height} Z` : null;
  return (
    <svg width={width} height={height} style={{ display: "block" }}>
      {fill && <path d={area} fill={color} opacity="0.12" />}
      <path d={d} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r="2.5" fill={color} />
    </svg>
  );
}

// ─────────────────────────────────────────────────────────────
// Coach bottom nav
function CoachBottomNav({ active = "home", onChange }) {
  const tabs = [
    { id: "home", label: "Home", Icon: window.IcSun },
    { id: "clients", label: "Clients", Icon: window.IcUsers },
    { id: "calendar", label: "Calendar", Icon: window.IcCalendar },
    { id: "programs", label: "Programs", Icon: window.IcBookOpen },
    { id: "inbox", label: "Inbox", Icon: window.IcMessage },
    { id: "reports", label: "Reports", Icon: window.IcFileText },
  ];
  return (
    <nav className="bottomnav" style={{ "--tabs": 6 }}>
      {tabs.map(({ id, label, Icon }) => (
        <div key={id} className={`bottomnav-item ${active === id ? "active" : ""}`} onClick={() => onChange?.(id)}>
          <Icon size={20} />
          <span>{label}</span>
        </div>
      ))}
    </nav>
  );
}

// ─────────────────────────────────────────────────────────────
// Coach: Home / Priority Queue
function CoachHome() {
  const items = [
    {
      name: "Sarah Jones",
      meta: "Hypertrophy Block · Wk 4 of 8",
      severity: "risk",
      flag: "Load risk",
      headline: "ACWR 1.52 — up 28% week-over-week",
      detail: "Volume jumped on Tue + Thu. Squat sets hit RPE 9.5×3.",
      spark: [1.05, 1.1, 1.2, 1.18, 1.3, 1.35, 1.52],
      since: "2h",
    },
    {
      name: "Marcus Lee",
      meta: "Strength Block · Wk 6 of 8",
      severity: "warn",
      flag: "Adaptation",
      headline: "PEI down 8% over 3 weeks",
      detail: "Fatigue creeping. Same volume, more session RPE.",
      spark: [3.4, 3.3, 3.2, 3.1, 3.0, 2.9, 2.8],
      since: "5h",
    },
    {
      name: "Priya Shah",
      meta: "Off-season · Wk 2 of 12",
      severity: "warn",
      flag: "Check-in",
      headline: "Pain note: left knee, 3/10",
      detail: "First mention this block. Lower-body Wed is loaded.",
      since: "yesterday",
    },
    {
      name: "Dean Okafor",
      meta: "GPP · Wk 1 of 6",
      severity: "info",
      flag: "Review due",
      headline: "First check-in submitted",
      detail: "Wellbeing 4.2 · sleep 7h · 3 sessions logged.",
      since: "yesterday",
    },
  ];

  return (
    <div className="screen metron-app" style={{ paddingTop: 50 }}>
      {/* Header */}
      <div className="topbar">
        <div>
          <div style={{ fontSize: 11, color: "var(--fg-secondary)", letterSpacing: "0.06em", textTransform: "uppercase", fontWeight: 500 }}>Monday, May 18</div>
          <div className="topbar-title" style={{ marginTop: 2 }}>Good morning, Alex.</div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <div style={{ width: 36, height: 36, borderRadius: 99, background: "var(--bg-inset)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <window.IcSearch size={18} />
          </div>
          <div style={{ width: 36, height: 36, borderRadius: 99, background: "var(--bg-inset)", display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
            <window.IcBell size={18} />
            <span style={{ position: "absolute", top: 7, right: 9, width: 7, height: 7, background: "var(--status-risk)", borderRadius: 99, border: "1.5px solid var(--bg-inset)" }} />
          </div>
        </div>
      </div>

      {/* Pulse strip */}
      <div style={{ padding: "0 20px 16px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", padding: "12px 14px", background: "var(--bg-surface)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-lg)" }}>
          <PulseStat n="12" total="/15" l="Checked in" tone="good" />
          <Divider />
          <PulseStat n="4" l="Flagged" tone="warn" />
          <Divider />
          <PulseStat n="7" l="Reviews due" tone="info" />
        </div>
      </div>

      {/* Priority queue */}
      <div className="section-label" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span>Priority Queue · {items.length}</span>
        <span style={{ color: "var(--accent-primary)", textTransform: "none", letterSpacing: 0, fontWeight: 500, fontSize: 12 }}>Filter</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10, padding: "0 16px 12px" }}>
        {items.map((it, i) => <PriorityItem key={i} {...it} />)}
      </div>

      {/* Week pulse footer */}
      <div className="section-label" style={{ marginTop: 12 }}>This week</div>
      <div style={{ padding: "0 16px 20px" }}>
        <div className="card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontSize: 13, color: "var(--fg-secondary)" }}>Weekly reviewed</div>
            <div style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.02em", marginTop: 2 }} className="tab-num">8 <span style={{ color: "var(--fg-tertiary)", fontWeight: 500, fontSize: 18 }}>/ 15</span></div>
          </div>
          <Sparkline data={[3, 5, 7, 6, 9, 11, 8]} color="var(--accent-primary)" width={100} height={42} fill />
        </div>
      </div>

      <div style={{ height: 80 }} />
    </div>
  );
}

function Divider() {
  return <div style={{ width: 1, alignSelf: "stretch", background: "var(--border-subtle)" }} />;
}

function PulseStat({ n, total, l, tone }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", flex: 1, padding: "0 6px" }}>
      <div style={{ fontSize: 11, color: "var(--fg-secondary)", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 500 }}>{l}</div>
      <div style={{ marginTop: 4, display: "flex", alignItems: "baseline", gap: 2 }}>
        <span className={`dot ${tone}`} style={{ marginRight: 6, alignSelf: "center" }} />
        <span className="tab-num" style={{ fontSize: 18, fontWeight: 600, letterSpacing: "-0.02em" }}>{n}</span>
        {total && <span style={{ fontSize: 12, color: "var(--fg-tertiary)" }} className="tab-num">{total}</span>}
      </div>
    </div>
  );
}

function PriorityItem({ name, meta, severity, flag, headline, detail, spark, since }) {
  return (
    <div className="pri-item">
      <div className="pri-head">
        <div style={{ display: "flex", gap: 12, alignItems: "flex-start", minWidth: 0, flex: 1 }}>
          <Avatar name={name} />
          <div style={{ minWidth: 0 }}>
            <div className="pri-name">{name}</div>
            <div className="pri-meta">{meta}</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span className={`badge ${severity}`}>{flag}</span>
        </div>
      </div>
      <div className="pri-body">
        <b>{headline}</b>
        <div style={{ marginTop: 2, color: "var(--fg-secondary)" }}>{detail}</div>
      </div>
      {spark && (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          <Sparkline data={spark} color={severity === "risk" ? "var(--status-risk)" : severity === "warn" ? "var(--status-warn)" : "var(--accent-primary)"} width={120} height={28} />
          <span style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>{since} ago</span>
        </div>
      )}
      <div className="pri-actions">
        <button className="btn btn-primary">Open</button>
        <button className="btn btn-secondary"><window.IcClock size={14} /> Snooze</button>
        <button className="btn btn-secondary"><window.IcX size={14} /></button>
      </div>
    </div>
  );
}

function Avatar({ name, size = 36, color }) {
  const initials = name.split(" ").map(s => s[0]).slice(0, 2).join("");
  const palette = ["#2A6F6B", "#8B5A2B", "#5B5BB3", "#9A4A6B", "#4A6B9A", "#6B9A4A"];
  const idx = name.charCodeAt(0) % palette.length;
  const bg = color || palette[idx];
  return (
    <div style={{
      width: size, height: size, borderRadius: 99,
      background: bg, color: "white",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: size * 0.36, fontWeight: 600, letterSpacing: "-0.01em",
      flexShrink: 0,
    }}>{initials}</div>
  );
}

// ─────────────────────────────────────────────────────────────
// Coach: Pillar Scan (Clients tab)
function CoachPillarScan() {
  const pillars = [
    { id: "perf", label: "Performance", count: { red: 1, amber: 3, green: 11 }, active: false },
    { id: "load", label: "Load risk", count: { red: 2, amber: 4, green: 9 }, active: true },
    { id: "adapt", label: "Adaptation", count: { red: 0, amber: 3, green: 12 }, active: false },
    { id: "precision", label: "Precision", count: { red: 1, amber: 2, green: 12 }, active: false },
    { id: "body", label: "Body", count: { red: 0, amber: 1, green: 8 }, active: false },
  ];

  const rows = [
    { name: "Sarah Jones", status: "risk", evidence: "ACWR 1.52 — ramp too steep", value: "1.52", lastIn: "Sun" },
    { name: "Tom Reilly", status: "risk", evidence: "Volume +28% wow, monotony 2.6", value: "1.48", lastIn: "Sat" },
    { name: "Marcus Lee", status: "warn", evidence: "ACWR 1.38, second amber week", value: "1.38", lastIn: "Sun" },
    { name: "Naomi Park", status: "warn", evidence: "Strain trending up, 3w slope +", value: "1.34", lastIn: "Sun" },
    { name: "Priya Shah", status: "warn", evidence: "Volume ramp +18% on lowers", value: "1.31", lastIn: "Sun" },
    { name: "Jordan Reyes", status: "warn", evidence: "Monotony 2.3 — vary intensity", value: "1.22", lastIn: "Fri" },
    { name: "Dean Okafor", status: "good", evidence: "Safe zone — green this week", value: "1.05", lastIn: "Sun" },
    { name: "Mia Carter", status: "good", evidence: "Stable in 0.9–1.1 for 4w", value: "0.98", lastIn: "Sun" },
  ];

  return (
    <div className="screen metron-app" style={{ paddingTop: 50 }}>
      <div className="topbar">
        <div>
          <div style={{ fontSize: 11, color: "var(--fg-secondary)", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 500 }}>Clients · Pillar scan</div>
          <div className="topbar-title">Load Risk</div>
          <div className="topbar-sub">15 clients · sorted by severity</div>
        </div>
        <div style={{ width: 36, height: 36, borderRadius: 99, background: "var(--bg-inset)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <window.IcMore size={18} />
        </div>
      </div>

      {/* Pillar selector */}
      <div style={{ padding: "0 16px 14px", display: "flex", gap: 8, overflowX: "auto" }}>
        {pillars.map(p => (
          <div key={p.id} style={{
            padding: "8px 12px",
            borderRadius: 99,
            border: `1px solid ${p.active ? "var(--accent-primary)" : "var(--border-subtle)"}`,
            background: p.active ? "var(--accent-primary)" : "var(--bg-surface)",
            color: p.active ? "white" : "var(--fg-primary)",
            fontSize: 12, fontWeight: 500,
            whiteSpace: "nowrap",
            display: "flex", gap: 8, alignItems: "center",
            flexShrink: 0,
          }}>
            {p.label}
            <span style={{ fontSize: 11, opacity: 0.8, fontFamily: "var(--font-mono)" }} className="tab-num">{p.count.red}·{p.count.amber}·{p.count.green}</span>
          </div>
        ))}
      </div>

      {/* Filter chips */}
      <div style={{ padding: "0 16px 8px", display: "flex", gap: 8 }}>
        <Chip active>All <span className="tab-num" style={{ opacity: 0.7 }}>15</span></Chip>
        <Chip>Red <span className="tab-num" style={{ opacity: 0.7 }}>2</span></Chip>
        <Chip>Amber <span className="tab-num" style={{ opacity: 0.7 }}>4</span></Chip>
        <Chip>Green <span className="tab-num" style={{ opacity: 0.7 }}>9</span></Chip>
      </div>

      {/* Threshold strip */}
      <div style={{ padding: "0 16px 12px" }}>
        <div style={{ background: "var(--bg-surface)", border: "1px solid var(--border-subtle)", borderRadius: 8, padding: "10px 12px" }}>
          <div style={{ fontSize: 11, color: "var(--fg-secondary)", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 500 }}>ACWR threshold band</div>
          <div style={{ height: 8, borderRadius: 4, overflow: "hidden", display: "flex" }}>
            <div style={{ flex: 0.8, background: "var(--status-warn-subtle)" }} />
            <div style={{ flex: 0.5, background: "var(--status-good-subtle)" }} />
            <div style={{ flex: 0.5, background: "var(--status-warn-subtle)" }} />
            <div style={{ flex: 0.4, background: "var(--status-risk-subtle)" }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4, fontSize: 10, color: "var(--fg-tertiary)" }} className="tab-num mono">
            <span>0.5</span><span>0.8</span><span>1.3</span><span>1.5</span><span>2.0+</span>
          </div>
        </div>
      </div>

      <div style={{ padding: "0 16px 8px" }}>
        {rows.map((r, i) => (
          <div key={i} style={{
            display: "flex", alignItems: "center", gap: 12,
            padding: "12px 0",
            borderBottom: i < rows.length - 1 ? "1px solid var(--border-subtle)" : "none",
          }}>
            <span className={`dot ${r.status}`} style={{ width: 10, height: 10 }} />
            <Avatar name={r.name} size={32} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 14, fontWeight: 500 }}>{r.name}</div>
              <div style={{ fontSize: 11, color: "var(--fg-tertiary)", marginTop: 1 }}>{r.evidence}</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div className="tab-num mono" style={{ fontSize: 15, fontWeight: 600, letterSpacing: "-0.01em" }}>{r.value}</div>
              <div style={{ fontSize: 10, color: "var(--fg-tertiary)" }}>{r.lastIn}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ height: 80 }} />
    </div>
  );
}

function Chip({ children, active }) {
  return (
    <div style={{
      padding: "6px 10px",
      borderRadius: 99,
      border: `1px solid ${active ? "var(--fg-primary)" : "var(--border-subtle)"}`,
      background: active ? "var(--fg-primary)" : "var(--bg-surface)",
      color: active ? "white" : "var(--fg-secondary)",
      fontSize: 12, fontWeight: 500,
      display: "inline-flex", gap: 6, alignItems: "center",
    }}>{children}</div>
  );
}

// ─────────────────────────────────────────────────────────────
// Coach: Client Profile (Sarah Jones)
function CoachClientProfile() {
  return (
    <div className="screen metron-app" style={{ paddingTop: 50 }}>
      {/* Header */}
      <div style={{ padding: "0 16px 10px", display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{ width: 32, height: 32, borderRadius: 99, background: "var(--bg-inset)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <window.IcChevL size={18} />
        </div>
        <div style={{ flex: 1, fontSize: 11, color: "var(--fg-tertiary)" }}>Clients / Sarah Jones</div>
        <div style={{ width: 32, height: 32, borderRadius: 99, background: "var(--bg-inset)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <window.IcMore size={18} />
        </div>
      </div>

      {/* Hero */}
      <div style={{ padding: "8px 20px 16px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <Avatar name="Sarah Jones" size={56} color="#8B5A2B" />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: "-0.02em" }}>Sarah Jones</div>
            <div style={{ fontSize: 12, color: "var(--fg-secondary)", marginTop: 2 }}>Hypertrophy Block · Week 4 of 8</div>
            <div style={{ marginTop: 6, display: "flex", gap: 6 }}>
              <span className="badge risk">Load risk</span>
              <span className="badge neutral">Check-in Sun</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tab bar inline */}
      <div style={{ padding: "0 20px 6px", display: "flex", gap: 18, borderBottom: "1px solid var(--border-subtle)" }}>
        {["Overview", "Program", "Analytics", "Body", "History"].map((t, i) => (
          <div key={t} style={{
            padding: "10px 0",
            fontSize: 13, fontWeight: 500,
            color: i === 0 ? "var(--fg-primary)" : "var(--fg-tertiary)",
            borderBottom: i === 0 ? "2px solid var(--accent-primary)" : "2px solid transparent",
            marginBottom: -1,
          }}>{t}</div>
        ))}
      </div>

      {/* Six Pillars */}
      <div className="section-label" style={{ marginTop: 16 }}>Six pillars</div>
      <div style={{ padding: "0 16px 16px", display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
        <PillarTile name="Perf" Icon={window.IcTrendUp} val="+6%" tone="good" sub="e1RM 8w" />
        <PillarTile name="1RMs" Icon={window.IcDumbbell} val="183kg" tone="good" sub="Squat est." />
        <PillarTile name="Load" Icon={window.IcAlert} val="1.52" tone="risk" sub="ACWR" />
        <PillarTile name="Adapt" Icon={window.IcActivity} val="3.4" tone="warn" sub="PEI −5%" />
        <PillarTile name="Precision" Icon={window.IcTarget} val="74%" tone="good" sub="On plan" />
        <PillarTile name="Body" Icon={window.IcUser} val="−1.8kg" tone="good" sub="7d avg" />
      </div>

      {/* This week's check-in */}
      <div className="section-label">This week's check-in</div>
      <div style={{ padding: "0 16px 14px" }}>
        <div className="card" style={{ padding: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <span style={{ fontSize: 12, color: "var(--fg-secondary)" }}>Submitted Sun 8:42pm</span>
            <span className="badge warn">Pain note</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 6, marginBottom: 12 }}>
            {[
              ["Sleep", 4, "good"],
              ["Energy", 3, "warn"],
              ["Stress", 3, "warn"],
              ["Soreness", 2, "risk"],
              ["Mood", 4, "good"],
            ].map(([l, v, t], i) => (
              <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                <span style={{ fontSize: 10, color: "var(--fg-tertiary)", textTransform: "uppercase", letterSpacing: "0.04em" }}>{l}</span>
                <div style={{ display: "flex", gap: 2 }}>
                  {[1, 2, 3, 4, 5].map(n => (
                    <div key={n} style={{
                      width: 4, height: 12, borderRadius: 2,
                      background: n <= v ? `var(--status-${t})` : "var(--bg-inset)",
                    }} />
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div style={{ fontSize: 13, color: "var(--fg-primary)", lineHeight: 1.5, padding: "10px 12px", background: "var(--bg-inset)", borderRadius: 8, fontStyle: "italic" }}>
            "Hit a heavy 3 on squat, felt good but woke up tight. Some twinge in the left knee on the last set."
          </div>
          <div className="reply-box" style={{ marginTop: 10, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span>Reply to Sarah…</span>
            <window.IcSend size={16} />
          </div>
        </div>
      </div>

      {/* Decision brief */}
      <div className="section-label">Decision brief <span style={{ color: "var(--fg-tertiary)", textTransform: "none", letterSpacing: 0, fontWeight: 500, marginLeft: 6 }}>AI draft · review</span></div>
      <div style={{ padding: "0 16px 20px" }}>
        <div className="card" style={{ background: "var(--bg-inset)", borderColor: "var(--border-subtle)" }}>
          <div style={{ display: "flex", gap: 8, alignItems: "flex-start", marginBottom: 8 }}>
            <window.IcSparkle size={16} style={{ color: "var(--accent-primary)", marginTop: 2, flexShrink: 0 }} />
            <div style={{ fontSize: 13, lineHeight: 1.55, color: "var(--fg-primary)" }}>
              <b style={{ fontWeight: 600 }}>Sarah is ramping too quickly.</b> ACWR 1.52 with a knee twinge note. Suggest a deload on lower-body this week — drop top sets to ~70% and skip the third squat day. Reassess Sunday.
            </div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button className="btn btn-primary" style={{ flex: 1, padding: "8px 12px", fontSize: 12 }}>Approve & save</button>
            <button className="btn btn-secondary" style={{ padding: "8px 12px", fontSize: 12 }}><window.IcRefresh size={14} /></button>
          </div>
        </div>
      </div>

      <div style={{ height: 80 }} />
    </div>
  );
}

function PillarTile({ name, Icon, val, tone, sub }) {
  return (
    <div style={{
      background: "var(--bg-surface)",
      border: `1px solid var(--border-subtle)`,
      borderRadius: 10,
      padding: "10px 10px 11px",
      display: "flex", flexDirection: "column", gap: 4,
      position: "relative",
      overflow: "hidden",
    }}>
      <span style={{
        position: "absolute", top: 8, right: 8,
        width: 8, height: 8, borderRadius: 99,
        background: `var(--status-${tone})`,
      }} />
      <Icon size={14} style={{ color: "var(--fg-tertiary)" }} />
      <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--fg-secondary)", fontWeight: 500 }}>{name}</div>
      <div className="tab-num mono" style={{ fontSize: 16, fontWeight: 600, letterSpacing: "-0.02em", marginTop: 2 }}>{val}</div>
      <div style={{ fontSize: 10, color: "var(--fg-tertiary)" }}>{sub}</div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Coach: Pillar Detail (Load Risk / ACWR)
function CoachPillarDetail() {
  return (
    <div className="screen metron-app" style={{ paddingTop: 50 }}>
      {/* Header */}
      <div style={{ padding: "0 16px 10px", display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{ width: 32, height: 32, borderRadius: 99, background: "var(--bg-inset)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <window.IcChevL size={18} />
        </div>
        <div style={{ flex: 1, fontSize: 11, color: "var(--fg-tertiary)" }}>Sarah Jones / Analytics / Load Risk</div>
        <div style={{ width: 32, height: 32, borderRadius: 99, background: "var(--bg-inset)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <window.IcInfo size={18} />
        </div>
      </div>

      <div style={{ padding: "8px 20px 12px" }}>
        <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: "-0.02em" }}>Load risk</div>
        <div style={{ fontSize: 12, color: "var(--fg-secondary)", marginTop: 2 }}>Is volume safe to ramp?</div>
        <div style={{ marginTop: 8, display: "flex", gap: 6 }}>
          {["4w", "8w", "12w", "All"].map((r, i) => (
            <div key={r} style={{
              fontSize: 11, padding: "4px 10px",
              borderRadius: 99,
              background: i === 1 ? "var(--fg-primary)" : "var(--bg-inset)",
              color: i === 1 ? "white" : "var(--fg-secondary)",
              fontWeight: 500,
            }}>{r}</div>
          ))}
        </div>
      </div>

      {/* ACWR Chart */}
      <div style={{ padding: "0 16px 14px" }}>
        <div className="chart-card">
          <div className="q">Is Sarah's training load safe?</div>
          <div style={{ padding: "12px 14px 8px" }}>
            <ACWRChart />
          </div>
          <div className="conclusion">ACWR 1.52 — above safe band. Ramp is too steep.</div>
          <div className="source">From 18 sessions over 28 days. Last updated 2h ago · FULL confidence.</div>
        </div>
      </div>

      {/* Stat tiles */}
      <div style={{ padding: "0 16px 14px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        <StatTile label="Weekly volume ramp" value="+28%" trend="risk" trendText="↑ above 20% cap" source="vs last week" />
        <StatTile label="Monotony" value="2.4" trend="warn" trendText="↑ amber band" source="Foster 7d" />
        <StatTile label="Strain" value="14.2k" trend="warn" trendText="↑ 18% wow" source="load × monotony" />
        <StatTile label="sRPE load" value="5,920" trend="muted" trendText="AU · weekly" source="6 sessions" />
      </div>

      {/* Bottom action */}
      <div style={{ padding: "0 16px 20px" }}>
        <button className="btn btn-primary" style={{ width: "100%", padding: 14 }}>Adjust this week's program</button>
      </div>

      <div style={{ height: 80 }} />
    </div>
  );
}

function StatTile({ label, value, trend, trendText, source }) {
  return (
    <div className="stat-tile">
      <div className="label">{label}</div>
      <div className="value">{value}</div>
      <div className="trend" style={{ color: `var(--status-${trend === "muted" ? "info" : trend})` }}>{trendText}</div>
      <div className="source">{source}</div>
    </div>
  );
}

function ACWRChart() {
  const data = [0.95, 1.02, 1.08, 1.12, 1.18, 1.34, 1.52]; // weekly
  const w = 320, h = 140, pad = { l: 24, r: 10, t: 8, b: 18 };
  const min = 0.5, max = 1.7;
  const xs = data.map((_, i) => pad.l + (i * (w - pad.l - pad.r)) / (data.length - 1));
  const y = (v) => pad.t + ((max - v) / (max - min)) * (h - pad.t - pad.b);

  // band rects
  const bandRect = (lo, hi, color) => (
    <rect x={pad.l} y={y(hi)} width={w - pad.l - pad.r} height={y(lo) - y(hi)} fill={color} opacity={0.35} />
  );

  const lineD = data.map((v, i) => `${i === 0 ? "M" : "L"}${xs[i].toFixed(1)} ${y(v).toFixed(1)}`).join(" ");

  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={h} style={{ display: "block" }}>
      {/* threshold bands */}
      {bandRect(0.5, 0.8, "var(--status-warn-subtle)")}
      {bandRect(0.8, 1.3, "var(--status-good-subtle)")}
      {bandRect(1.3, 1.5, "var(--status-warn-subtle)")}
      {bandRect(1.5, 1.7, "var(--status-risk-subtle)")}
      {/* gridlines */}
      {[0.8, 1.0, 1.3, 1.5].map(v => (
        <g key={v}>
          <line x1={pad.l} x2={w - pad.r} y1={y(v)} y2={y(v)} stroke="var(--border-subtle)" strokeWidth="0.5" strokeDasharray="2 3" />
          <text x={pad.l - 4} y={y(v) + 3} fontSize="9" textAnchor="end" fill="var(--fg-tertiary)" fontFamily="var(--font-mono)">{v.toFixed(1)}</text>
        </g>
      ))}
      {/* x labels */}
      {["W1", "W2", "W3", "W4", "W5", "W6", "W7"].map((l, i) => (
        <text key={l} x={xs[i]} y={h - 4} fontSize="9" textAnchor="middle" fill="var(--fg-tertiary)" fontFamily="var(--font-mono)">{l}</text>
      ))}
      {/* line */}
      <path d={lineD} fill="none" stroke="var(--fg-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      {/* points */}
      {data.map((v, i) => {
        const tone = v > 1.5 ? "risk" : v > 1.3 ? "warn" : "good";
        return <circle key={i} cx={xs[i]} cy={y(v)} r={i === data.length - 1 ? 5 : 3} fill={`var(--status-${tone})`} stroke="var(--bg-surface)" strokeWidth="2" />;
      })}
      {/* current value label */}
      <g>
        <rect x={xs[6] - 22} y={y(1.52) - 24} width="44" height="18" rx="4" fill="var(--fg-primary)" />
        <text x={xs[6]} y={y(1.52) - 12} fontSize="10" textAnchor="middle" fill="white" fontWeight="600" fontFamily="var(--font-mono)">1.52</text>
      </g>
    </svg>
  );
}

Object.assign(window, {
  Sparkline, CoachBottomNav, CoachHome, CoachPillarScan, CoachClientProfile, CoachPillarDetail,
  Avatar, PillarTile, ACWRChart,
});
