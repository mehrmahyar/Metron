/* Metron V2 — Coach Home (decision loop). window.CoachHome */
const { useState: useStateCH } = React;

function PriorityCard({ p, go }) {
  const { UI, Charts, Icons, METRON } = window;
  const c = METRON.byId(p.clientId);
  const d = METRON.disciplines[c.discipline];
  const [open, setOpen] = useStateCH(false);
  const [state, setState] = useStateCH(null); // null | 'applied' | 'dismissed'
  const tone = p.severity;
  const toneVar = `var(--${tone})`;

  if (state) {
    return <div className="fade" style={{ display: "flex", alignItems: "center", gap: 10, padding: "16px 18px", background: "var(--bg-surface)", border: "1px solid var(--border-subtle)", borderRadius: "var(--r-md)", boxShadow: "var(--sh-xs)" }}>
      <span style={{ width: 30, height: 30, borderRadius: 99, background: state === "applied" ? "var(--good-soft)" : "var(--bg-inset)", color: state === "applied" ? "var(--good)" : "var(--fg-tertiary)", display: "flex", alignItems: "center", justifyContent: "center" }}>
        {state === "applied" ? <Icons.Check size={16} /> : <Icons.X size={15} />}
      </span>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 13.5, fontWeight: 600 }}>{c.name} — {state === "applied" ? p.action.toLowerCase() : "dismissed"}</div>
        <div style={{ fontSize: 11.5, color: "var(--fg-tertiary)" }}>{state === "applied" ? "Change queued · client notified" : "Cleared from the queue"}</div>
      </div>
      <UI.Button variant="ghost" size="sm" onClick={() => setState(null)}>Undo</UI.Button>
    </div>;
  }

  return (
    <div style={{ position: "relative", background: "var(--bg-surface)", border: "1px solid var(--border-subtle)", borderRadius: "var(--r-md)", boxShadow: "var(--sh-xs)", overflow: "hidden", transition: "box-shadow var(--t-fast)" }}>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 3, background: toneVar }} />
      <div style={{ padding: "15px 18px 14px 20px" }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
          <button onClick={() => go("client", { id: c.id })} style={{ border: "none", background: "none", cursor: "pointer", padding: 0 }}><UI.Avatar name={c.name} size={42} color={d.hue} /></button>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <button onClick={() => go("client", { id: c.id })} style={{ border: "none", background: "none", padding: 0, cursor: "pointer", fontSize: 15, fontWeight: 700, letterSpacing: "-0.02em", color: "var(--fg-primary)" }}>{c.name}</button>
              <UI.DisciplineBadge id={c.discipline} size="sm" />
              <UI.Badge tone={tone}>{p.flag}</UI.Badge>
            </div>
            <div style={{ fontSize: 14, fontWeight: 600, marginTop: 8, letterSpacing: "-0.01em", lineHeight: 1.35 }}>{p.headline}</div>
            <div style={{ fontSize: 12.5, color: "var(--fg-secondary)", marginTop: 4, lineHeight: 1.5 }}>{p.detail}</div>
          </div>
          {p.spark && <div style={{ flexShrink: 0, paddingTop: 4 }}><Charts.Spark data={p.spark} w={84} h={40} color={toneVar} fill /></div>}
          <span style={{ fontSize: 11, color: "var(--fg-tertiary)", flexShrink: 0, paddingTop: 4 }}>{p.since}</span>
        </div>

        {/* AI decision brief */}
        <div style={{ marginTop: 13, background: open ? "var(--bg-tint)" : "var(--bg-inset)", border: "1px solid var(--border-subtle)", borderRadius: "var(--r-sm)", padding: open ? "13px 14px" : "10px 14px", transition: "all var(--t-mid)" }}>
          <button onClick={() => setOpen(!open)} style={{ width: "100%", border: "none", background: "none", padding: 0, cursor: "pointer", display: "flex", alignItems: "center", gap: 8, color: "var(--fg-primary)" }}>
            <Icons.Sparkle size={15} style={{ color: "var(--accent)", flexShrink: 0 }} />
            <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: "-0.01em" }}>Decision brief</span>
            <span style={{ fontSize: 10.5, color: "var(--fg-tertiary)", fontWeight: 600 }}>AI draft · you decide</span>
            <span style={{ flex: 1 }} />
            <Icons.ChevD size={15} style={{ color: "var(--fg-tertiary)", transform: open ? "rotate(180deg)" : "none", transition: "transform var(--t-fast)" }} />
          </button>
          {open && <div className="fade">
            <div style={{ fontSize: 12.5, lineHeight: 1.55, color: "var(--fg-primary)", margin: "10px 0 12px" }}>{p.brief}</div>
            <div style={{ display: "flex", gap: 8 }}>
              <UI.Button size="sm" onClick={() => setState("applied")} icon={<Icons.Check size={14} />}>{p.action}</UI.Button>
              <UI.Button size="sm" variant="secondary" onClick={() => go("inbox", { thread: "t-" + c.id.split("-")[0] })} icon={<Icons.Send size={13} />}>Message</UI.Button>
              <UI.Button size="sm" variant="ghost" onClick={() => setState("dismissed")}>Dismiss</UI.Button>
            </div>
          </div>}
        </div>
      </div>
    </div>
  );
}

function CoachHome({ go }) {
  const { UI, Charts, Icons, METRON, Sig } = window;
  const today = new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
  const clients = METRON.clients;
  const flagged = clients.filter((c) => c.flag === "warn" || c.flag === "risk").length;
  const reviewsDue = clients.filter((c) => c.checkin !== "Sun").length;
  const checkedIn = clients.length - reviewsDue;
  const dist = [
    { label: "On track", value: clients.filter((c) => c.flag === "good" || c.flag === "info").length, color: "var(--good)" },
    { label: "Watch", value: clients.filter((c) => c.flag === "warn").length, color: "var(--warn)" },
    { label: "Risk", value: clients.filter((c) => c.flag === "risk").length, color: "var(--risk)" },
  ];
  const stats = [
    { icon: <Icons.CheckCircle size={18} />, tone: "good", label: "Checked in", value: checkedIn, suffix: `/${clients.length}` },
    { icon: <Icons.Alert size={18} />, tone: "warn", label: "Flagged", value: flagged, suffix: "" },
    { icon: <Icons.Clock size={18} />, tone: "info", label: "Reviews due", value: reviewsDue, suffix: "" },
    { icon: <Icons.Trophy size={18} />, tone: "accent", label: "PRs this week", value: 5, suffix: "" },
  ];

  return (
    <div style={{ maxWidth: 1160, margin: "0 auto" }}>
      {/* ── COMMAND HERO ── */}
      <div className="grid-texture rise" style={{ position: "relative", overflow: "hidden", borderRadius: "var(--r-lg)", border: "1px solid var(--border-default)", background: "var(--bg-raised)", boxShadow: "var(--sh-md)", padding: "26px 28px", marginBottom: 22 }}>
        <div style={{ position: "absolute", top: -80, right: -40, width: 320, height: 320, borderRadius: "50%", background: "radial-gradient(circle, color-mix(in srgb, var(--accent) 18%, transparent), transparent 70%)", pointerEvents: "none" }} />
        <div style={{ position: "relative", display: "flex", gap: 28, alignItems: "center", flexWrap: "wrap" }}>
          {/* roster score gauge */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
            <Sig.MetronScore score={METRON.rosterScore} size={172} stroke={13} label="ROSTER SCORE" sublabel={`${clients.length} athletes`} delta={3} />
            <Sig.LiveDot tone="good" label="Live · synced 2m ago" />
          </div>
          {/* greeting + stats */}
          <div style={{ flex: 1, minWidth: 300 }}>
            <div style={{ fontSize: 12.5, color: "var(--fg-tertiary)", fontWeight: 700, letterSpacing: "0.04em" }}>{today.toUpperCase()}</div>
            <h1 className="display" style={{ margin: "5px 0 3px", fontSize: 30 }}>Good morning, Alex.</h1>
            <div style={{ fontSize: 14, color: "var(--fg-secondary)", marginBottom: 18 }}>{flagged} {flagged === 1 ? "athlete needs" : "athletes need"} a decision today — here's the read.</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10 }}>
              {stats.map((s, i) => <button key={s.label} onClick={() => s.label === "Flagged" ? go("roster") : null} style={{ textAlign: "left", border: "1px solid var(--border-subtle)", background: "var(--bg-surface)", borderRadius: "var(--r-sm)", padding: "12px 13px", cursor: s.label === "Flagged" ? "pointer" : "default", boxShadow: "var(--inner-hairline)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 7, color: `var(--${s.tone === "accent" ? "accent" : s.tone})`, marginBottom: 8 }}>{s.icon}</div>
                <div className="display tnum" style={{ fontSize: 26 }}><Sig.CountUp value={s.value} duration={900 + i * 120} />{s.suffix && <span style={{ fontSize: 14, color: "var(--fg-tertiary)", fontWeight: 600 }}>{s.suffix}</span>}</div>
                <div style={{ fontSize: 11, color: "var(--fg-secondary)", fontWeight: 600, marginTop: 2 }}>{s.label}</div>
              </button>)}
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.65fr) minmax(0, 1fr)", gap: 22, alignItems: "start" }}>
        {/* priority queue */}
        <div>
          <UI.SectionHead sub={`${METRON.priorities.length} items · ranked by urgency`} action="Filter">Priority queue</UI.SectionHead>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {METRON.priorities.map((p) => <PriorityCard key={p.clientId} p={p} go={go} />)}
          </div>
        </div>

        {/* side rail */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <UI.Card pad={16} hover onClick={() => go("roster")}>
            <UI.SectionHead action="Pulse →" onAction={() => go("roster")}>Roster health</UI.SectionHead>
            <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
              <span className="display tnum" style={{ fontSize: 34, color: "var(--good)" }}>{Math.round((dist[0].value / clients.length) * 100)}%</span>
              <span style={{ fontSize: 12.5, color: "var(--fg-secondary)" }}>on track</span>
            </div>
            <div style={{ marginTop: 12 }}><Charts.DistBar segments={dist} height={10} /></div>
            <div style={{ display: "flex", gap: 14, marginTop: 12 }}>
              {dist.map((s) => <div key={s.label} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ width: 8, height: 8, borderRadius: 99, background: s.color }} />
                <span style={{ fontSize: 11.5, color: "var(--fg-secondary)", fontWeight: 600 }}>{s.label}</span>
                <span className="tnum" style={{ fontSize: 11.5, color: "var(--fg-tertiary)" }}>{s.value}</span>
              </div>)}
            </div>
          </UI.Card>

          <UI.Card pad={16}>
            <UI.SectionHead action="Calendar →" onAction={() => go("calendar")}>Today</UI.SectionHead>
            <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              {METRON.events.filter((e) => e.day === 0).map((e, i) => {
                const c = e.client && METRON.byId(e.client);
                return <button key={i} onClick={() => c && go("client", { id: c.id })} style={{ border: "none", background: "none", textAlign: "left", display: "flex", alignItems: "center", gap: 11, padding: "9px 4px", cursor: c ? "pointer" : "default", borderBottom: i < 2 ? "1px solid var(--border-subtle)" : "none" }}>
                  <span className="mono" style={{ fontSize: 11.5, color: "var(--fg-tertiary)", width: 38 }}>{e.start > 12 ? `${e.start - 12}p` : `${e.start}a`}</span>
                  <span style={{ width: 3, height: 26, borderRadius: 2, background: c ? METRON.disciplines[c.discipline].hue : "var(--fg-tertiary)" }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{e.title}</div>
                    <div style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>{e.sub}</div>
                  </div>
                  {c && <Icons.ChevR size={15} style={{ color: "var(--fg-tertiary)" }} />}
                </button>;
              })}
            </div>
          </UI.Card>

          <div style={{ position: "relative", overflow: "hidden", borderRadius: "var(--r-md)", border: "1px solid var(--border-default)", background: "var(--bg-tint)", padding: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <Icons.Sparkle size={15} style={{ color: "var(--accent)" }} />
              <span style={{ fontSize: 13, fontWeight: 700 }}>Weekly intelligence</span>
            </div>
            <div style={{ fontSize: 12.5, color: "var(--fg-secondary)", lineHeight: 1.55 }}>Roster trending up — 2 load flags clearing after deloads. <b style={{ color: "var(--fg-primary)" }}>5 PRs</b>, 88% adherence. Friday reports ready.</div>
            <UI.Button variant="soft" size="sm" full style={{ marginTop: 12 }} onClick={() => go("reports")}>Review &amp; send reports</UI.Button>
          </div>
        </div>
      </div>
    </div>
  );
}

window.CoachHome = CoachHome;
