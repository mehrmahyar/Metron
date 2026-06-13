/* Metron V2 — Coach Client profile + analytics. window.CoachClient */
const { useState: useStateCL } = React;

const PILLAR_ICONS = ["TrendUp", "Target", "Alert", "Activity", "CheckCircle", "User"];

function WellbeingDots({ wb }) {
  const keys = [["sleep", "Sleep"], ["energy", "Energy"], ["stress", "Stress"], ["soreness", "Soreness"], ["mood", "Mood"]];
  const tone = (v) => v >= 4 ? "good" : v >= 3 ? "warn" : "risk";
  return <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 8 }}>
    {keys.map(([k, label]) => <div key={k} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
      <span style={{ fontSize: 10.5, color: "var(--fg-tertiary)", fontWeight: 600 }}>{label}</span>
      <div style={{ display: "flex", gap: 3 }}>
        {[1, 2, 3, 4, 5].map((n) => <div key={n} style={{ width: 5, height: 14, borderRadius: 2, background: n <= wb[k] ? `var(--${tone(wb[k])})` : "var(--bg-inset)" }} />)}
      </div>
    </div>)}
  </div>;
}

function OverviewTab({ c, go }) {
  const { UI, Charts, Icons, METRON } = window;
  const d = METRON.disciplines[c.discipline];
  const [briefState, setBriefState] = useStateCL(null);
  const fm = UI.flagMeta(c.flag);

  return <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1.5fr) minmax(0,1fr)", gap: 20, alignItems: "start" }}>
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* ── score + orbital hero ── */}
      <div className="grid-texture" style={{ position: "relative", overflow: "hidden", borderRadius: "var(--r-lg)", border: "1px solid var(--border-default)", background: "var(--bg-raised)", boxShadow: "var(--sh-md)", padding: "20px 22px", display: "flex", alignItems: "center", gap: 18, flexWrap: "wrap" }}>
        <div style={{ position: "absolute", top: -60, right: -30, width: 240, height: 240, borderRadius: "50%", background: `radial-gradient(circle, color-mix(in srgb, ${window.Sig.grade(c.score).color} 16%, transparent), transparent 70%)`, pointerEvents: "none" }} />
        <div style={{ position: "relative" }}><window.Sig.MetronScore score={c.score} size={156} stroke={12} label="METRON SCORE" delta={c.flag === "risk" ? -6 : 3} /></div>
        <div style={{ flex: 1, minWidth: 200, position: "relative" }}>
          <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.1em", color: "var(--fg-tertiary)", marginBottom: 2 }}>SIX PILLARS</div>
          <window.Sig.OrbitalPillars
            pillars={METRON.PK.map((k, i) => ({ tone: c.pillars[k].t, value: c.radar.now[i] }))}
            labels={d.pillars.map((p) => p.slice(0, 5))}
            size={210} />
        </div>
      </div>

      {/* pillar detail tiles */}
      <div>
        <UI.SectionHead sub={`${d.name} · tap to drill in`}>Pillar detail</UI.SectionHead>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
          {METRON.PK.map((k, i) => {
            const Pi = Icons[PILLAR_ICONS[i]];
            return <UI.PillarTile key={k} name={d.pillars[i]} icon={<Pi size={14} />} value={c.pillars[k].v} unit={c.pillars[k].u} tone={c.pillars[k].t} sub={c.pillars[k].s} onClick={() => go("client", { id: c.id, tab: "analytics" })} />;
          })}
        </div>
      </div>

      {/* this week check-in */}
      <div>
        <UI.SectionHead>This week's check-in</UI.SectionHead>
        <UI.Card pad={16}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <span style={{ fontSize: 12, color: "var(--fg-secondary)" }}>Submitted {c.checkin} · 8:42pm</span>
            {c.pain && <UI.Badge tone="warn"><Icons.Alert size={11} /> Pain note</UI.Badge>}
          </div>
          <WellbeingDots wb={c.wellbeing} />
          {c.reflection && <div style={{ fontSize: 13, color: "var(--fg-primary)", lineHeight: 1.55, padding: "12px 14px", background: "var(--bg-inset)", borderRadius: "var(--r-sm)", marginTop: 14, fontStyle: "italic" }}>“{c.reflection}”</div>}
          <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
            <UI.Button size="sm" variant="secondary" full onClick={() => go("inbox", { thread: "t-" + c.id.split("-")[0] })} icon={<Icons.Send size={13} />}>Reply to {c.name.split(" ")[0]}</UI.Button>
          </div>
        </UI.Card>
      </div>
    </div>

    {/* right rail */}
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {/* decision brief */}
      <UI.Card pad={16} style={{ background: "var(--bg-tint)", borderColor: "var(--border-subtle)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
          <Icons.Sparkle size={15} style={{ color: "var(--accent)" }} />
          <span style={{ fontSize: 13, fontWeight: 700 }}>Decision brief</span>
          <span style={{ fontSize: 10.5, color: "var(--fg-tertiary)", fontWeight: 600 }}>AI draft</span>
        </div>
        <div style={{ fontSize: 13, lineHeight: 1.55 }}>
          <b style={{ fontWeight: 700 }}>{c.flag === "risk" ? `Ramp too fast (ACWR ${c.acwr.toFixed(2)}).` : c.flag === "warn" ? `Early fatigue (load ${c.acwr.toFixed(2)}).` : "Tracking well."}</b>{" "}
          {c.flag === "risk" ? "Recommend a deload this week — cut volume ~20%, hold intensity." : c.flag === "warn" ? "Hold volume. Light week if it persists." : "Maintain plan; consider a small progression next week."}
        </div>
        {briefState ? <div className="fade" style={{ marginTop: 12, fontSize: 12, color: "var(--good)", fontWeight: 600, display: "flex", alignItems: "center", gap: 6 }}><Icons.Check size={14} /> Approved & saved to plan</div>
          : <div style={{ display: "flex", gap: 8, marginTop: 13 }}>
            <UI.Button size="sm" full onClick={() => setBriefState("ok")}>Approve & save</UI.Button>
            <UI.Button size="sm" variant="secondary" icon={<Icons.Refresh size={14} />}>{""}</UI.Button>
          </div>}
      </UI.Card>

      {/* snapshot */}
      <UI.Card pad={16}>
        <UI.SectionHead>Snapshot</UI.SectionHead>
        {[["Goal", c.goal], ["Program", `${c.program}`], ["Phase", `Week ${c.week} of ${c.weeks}`], ["Coaching since", c.since], ["Age", `${c.age}`]].map(([k, v], i) => (
          <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "9px 0", borderBottom: i < 4 ? "1px solid var(--border-subtle)" : "none" }}>
            <span style={{ fontSize: 12.5, color: "var(--fg-tertiary)", fontWeight: 600 }}>{k}</span>
            <span style={{ fontSize: 12.5, fontWeight: 600, textAlign: "right", maxWidth: 160 }}>{v}</span>
          </div>
        ))}
        <div style={{ marginTop: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11.5, marginBottom: 7 }}>
            <span style={{ color: "var(--fg-tertiary)", fontWeight: 600 }}>Block progress</span>
            <span className="tnum" style={{ fontWeight: 700 }}>{Math.round((c.week / c.weeks) * 100)}%</span>
          </div>
          <div style={{ height: 8, background: "var(--bg-inset)", borderRadius: 99 }}>
            <div style={{ width: `${(c.week / c.weeks) * 100}%`, height: "100%", background: "var(--accent-grad)", borderRadius: 99, transition: "width 800ms var(--ease-soft)" }} />
          </div>
        </div>
      </UI.Card>
    </div>
  </div>;
}

function AnalyticsTab({ c }) {
  const { UI, Charts, METRON } = window;
  const d = METRON.disciplines[c.discipline];
  const [lift, setLift] = useStateCL("squat");
  const liftData = { squat: c.squatSeries, bench: c.benchSeries, dead: c.deadSeries }[lift];
  const liftName = { squat: "Squat", bench: "Bench", dead: "Deadlift" }[lift];
  const gain = (((liftData[liftData.length - 1] - liftData[0]) / liftData[0]) * 100).toFixed(0);

  return <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 16 }}>
    {/* e1RM trend - spans 2 */}
    <div style={{ gridColumn: "1 / -1" }}>
      <Charts.ChartCard q={`Is ${c.name.split(" ")[0]}'s ${liftName.toLowerCase()} progressing?`} tone="good"
        conclusion={`Estimated 1RM up ${gain}% over 12 weeks — steady, no plateau.`}
        source={`From logged top sets · last 12 weeks`}>
        <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 4 }}>
          <UI.Segmented size="sm" active={lift} onChange={setLift} tabs={[{ id: "squat", label: "Squat" }, { id: "bench", label: "Bench" }, { id: "dead", label: "Deadlift" }]} />
        </div>
        <Charts.AreaTrend data={liftData} color="var(--accent)" height={170} labels={["W1", "W4", "W8", "W12"]} yfmt={(v) => v.toFixed(0)} />
      </Charts.ChartCard>
    </div>

    <Charts.ChartCard q="Is training load in the safe band?" tone={c.acwr > 1.5 ? "risk" : c.acwr > 1.3 ? "warn" : "good"}
      conclusion={`ACWR ${c.acwr.toFixed(2)} — ${c.acwr > 1.5 ? "above the 1.3 safe band." : c.acwr > 1.3 ? "drifting toward the upper band." : "comfortably in range."}`}
      source="Acute:chronic workload ratio · 7d vs 28d">
      <Charts.ACWRBand data={c.acwrTrend} height={170} />
    </Charts.ChartCard>

    <Charts.ChartCard q="Planned vs actual volume" tone="info"
      conclusion={`${c.actual[c.actual.length - 1] > c.planned[c.planned.length - 1] ? "Overshooting plan" : "On plan"} — latest week ${c.actual[c.actual.length - 1]} vs ${c.planned[c.planned.length - 1]} planned.`}
      source="Weekly working sets · planned vs logged">
      <Charts.GroupedBars planned={c.planned} actual={c.actual} labels={c.planned.map((_, i) => `W${i + 1}`)} height={170} />
    </Charts.ChartCard>

    <Charts.ChartCard q="How do the pillars compare to last block?" tone="good"
      conclusion="Performance & precision up; load the area to watch."
      source="Six pillars now vs prior 8 weeks (0–1 normalized)">
      <Charts.PillarRadar now={c.radar.now} prior={c.radar.prior} labels={d.pillars.map((p) => p.slice(0, 5))} size={220} />
      <div style={{ display: "flex", gap: 16, justifyContent: "center", marginTop: 4 }}>
        <span style={{ fontSize: 11, color: "var(--fg-secondary)", display: "flex", alignItems: "center", gap: 6 }}><span style={{ width: 12, height: 3, background: "var(--accent)", borderRadius: 2 }} /> Now</span>
        <span style={{ fontSize: 11, color: "var(--fg-secondary)", display: "flex", alignItems: "center", gap: 6 }}><span style={{ width: 12, height: 3, background: "var(--fg-tertiary)", borderRadius: 2 }} /> Prior</span>
      </div>
    </Charts.ChartCard>

    <Charts.ChartCard q="Is bodyweight tracking the goal?" tone="good"
      conclusion={`${(c.bw - c.bwStart).toFixed(1)}kg in 8 weeks — ${c.bwGoal < c.bwStart ? "on pace for the cut." : "building as planned."}`}
      source="7-day rolling average">
      <Charts.AreaTrend data={c.bwSeries} color="var(--d-strength)" height={120} showDots={false} yfmt={(v) => v.toFixed(0)} />
      <div style={{ marginTop: 8 }}><Charts.Bullet start={c.bwStart} now={c.bw} goal={c.bwGoal} fmt={(v) => v.toFixed(1)} /></div>
    </Charts.ChartCard>

    <div style={{ gridColumn: "1 / -1" }}>
      <Charts.ChartCard q="Is the work getting done?" tone="good"
        conclusion={`${c.completion}% session completion over the block — consistent week to week.`}
        source="Sessions logged vs scheduled · 12 weeks">
        <Charts.Heatmap rows={7} cols={12} />
      </Charts.ChartCard>
    </div>
  </div>;
}

function ProgramTab({ c }) {
  const { UI, Charts, METRON, Icons } = window;
  const prog = METRON.programs.find((p) => p.discipline === c.discipline) || METRON.programs[0];
  const sessions = [
    { day: "Mon", name: "Lower A — Squat focus", tag: "Strength", done: true },
    { day: "Tue", name: "Upper A — Bench focus", tag: "Strength", done: true },
    { day: "Thu", name: "Lower B — Hinge focus", tag: "Strength", done: false },
    { day: "Fri", name: "Upper B — Press & pull", tag: "Strength", done: false },
    { day: "Sat", name: "Conditioning", tag: "Engine", done: false },
  ];
  // generate a periodized weekly volume curve (build → peak → deload)
  const vol = Array.from({ length: c.weeks }, (_, i) => {
    const p = i / Math.max(1, c.weeks - 1);
    const deload = (i + 1) % 4 === 0 ? 0.6 : 1;
    return Math.round((5 + p * 5) * deload * 10) / 10;
  });
  return <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) minmax(0,1.4fr)", gap: 20, alignItems: "start" }}>
    <UI.Card pad={16}>
      <UI.SectionHead sub={`${c.weeks} weeks`}>{c.program}</UI.SectionHead>
      <div style={{ fontSize: 12.5, color: "var(--fg-secondary)", lineHeight: 1.5, marginBottom: 16 }}>Week {c.week} of {c.weeks} · {prog.sessions} sessions total. Volume builds to a peak then deloads.</div>
      <div style={{ fontSize: 11, fontWeight: 700, color: "var(--fg-tertiary)", marginBottom: 8, letterSpacing: "0.03em" }}>WEEKLY VOLUME</div>
      <div style={{ display: "flex", gap: 4, alignItems: "flex-end", height: 70 }}>
        {vol.map((v, i) => <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
          <div style={{ width: "100%", height: `${(v / Math.max(...vol)) * 56}px`, background: i + 1 === c.week ? "var(--accent)" : "var(--accent-soft)", borderRadius: 3, transformOrigin: "bottom", animation: `growBar 500ms ${i * 40}ms var(--ease-soft) both` }} />
          <span className="mono" style={{ fontSize: 8.5, color: i + 1 === c.week ? "var(--accent)" : "var(--fg-tertiary)", fontWeight: i + 1 === c.week ? 700 : 500 }}>{i + 1}</span>
        </div>)}
      </div>
      <UI.Button variant="secondary" full size="sm" style={{ marginTop: 16 }} icon={<Icons.Edit size={15} />}>Edit program</UI.Button>
    </UI.Card>
    <div>
      <UI.SectionHead sub="This week">Sessions</UI.SectionHead>
      <UI.Card pad={6}>
        {sessions.map((s, i) => <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", borderBottom: i < sessions.length - 1 ? "1px solid var(--border-subtle)" : "none" }}>
          <span className="mono" style={{ fontSize: 11, fontWeight: 700, color: "var(--fg-tertiary)", width: 32 }}>{s.day}</span>
          <span style={{ width: 22, height: 22, borderRadius: 99, background: s.done ? "var(--good-soft)" : "var(--bg-inset)", color: s.done ? "var(--good)" : "var(--fg-tertiary)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{s.done ? <Icons.Check size={13} /> : <span style={{ width: 6, height: 6, borderRadius: 99, background: "var(--fg-tertiary)" }} />}</span>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, fontWeight: 600 }}>{s.name}</div>
            <div style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>{s.tag}</div>
          </div>
          <Icons.ChevR size={15} style={{ color: "var(--fg-tertiary)" }} />
        </div>)}
      </UI.Card>
    </div>
  </div>;
}

function HistoryTab({ c }) {
  const { UI } = window;
  const items = [
    { t: "Today", title: "Check-in submitted", desc: c.reflection, tone: c.pain ? "warn" : "good", tag: "Check-in" },
    { t: "2 days ago", title: "Logged Lower A — Squat focus", desc: "4×5 @ 120kg · RPE 8 · all sets complete", tone: "good", tag: "Workout" },
    { t: "3 days ago", title: "New squat PR", desc: `Estimated 1RM ${c.squat}kg`, tone: "info", tag: "Milestone" },
    { t: "5 days ago", title: "Logged Upper A — Bench focus", desc: "4×6 @ 80kg · RPE 7", tone: "good", tag: "Workout" },
    { t: "1 week ago", title: "Program assigned", desc: `${c.program} · ${c.weeks} weeks`, tone: "muted", tag: "Program" },
  ];
  return <div style={{ maxWidth: 720 }}>
    <UI.SectionHead>Timeline</UI.SectionHead>
    <div style={{ position: "relative", paddingLeft: 8 }}>
      <div style={{ position: "absolute", left: 14, top: 8, bottom: 8, width: 2, background: "var(--border-subtle)" }} />
      {items.map((it, i) => <div key={i} style={{ display: "flex", gap: 16, marginBottom: 4 }}>
        <span style={{ width: 14, height: 14, borderRadius: 99, background: `var(--${it.tone === "muted" ? "fg-tertiary" : it.tone})`, border: "3px solid var(--bg-base)", marginTop: 14, flexShrink: 0, zIndex: 1 }} />
        <UI.Card pad={14} style={{ flex: 1, marginBottom: 10 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
            <span style={{ fontSize: 13.5, fontWeight: 600 }}>{it.title}</span>
            <UI.Badge tone="neutral">{it.tag}</UI.Badge>
          </div>
          <div style={{ fontSize: 12, color: "var(--fg-secondary)", lineHeight: 1.5 }}>{it.desc}</div>
          <div style={{ fontSize: 11, color: "var(--fg-tertiary)", marginTop: 6 }}>{it.t}</div>
        </UI.Card>
      </div>)}
    </div>
  </div>;
}

function CoachClient({ go, params }) {
  const { UI, Icons, METRON } = window;
  const c = METRON.byId(params.id) || METRON.clients[0];
  const d = METRON.disciplines[c.discipline];
  const [tab, setTab] = useStateCL(params.tab || "overview");
  const fm = UI.flagMeta(c.flag);

  return <div style={{ maxWidth: 1100, margin: "0 auto" }}>
    {/* breadcrumb */}
    <button onClick={() => go("roster")} style={{ border: "none", background: "none", color: "var(--fg-tertiary)", fontSize: 12.5, fontWeight: 600, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 4, padding: 0, marginBottom: 14 }}>
      <Icons.ChevL size={14} /> Roster
    </button>

    {/* hero */}
    <div style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 22 }}>
      <UI.Avatar name={c.name} size={62} color={d.hue} />
      <div style={{ flex: 1 }}>
        <h1 style={{ margin: 0, fontSize: 26, fontWeight: 700, letterSpacing: "-0.03em" }}>{c.name}</h1>
        <div style={{ fontSize: 13, color: "var(--fg-secondary)", marginTop: 3 }}>{c.program} · Week {c.week} of {c.weeks}</div>
        <div style={{ display: "flex", gap: 7, marginTop: 9, flexWrap: "wrap" }}>
          <UI.DisciplineBadge id={c.discipline} />
          <UI.Badge tone={fm.tone}>{fm.label}</UI.Badge>
          <UI.Badge tone="neutral">Check-in · {c.checkin}</UI.Badge>
        </div>
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <UI.Button variant="secondary" icon={<Icons.Send size={15} />} onClick={() => go("inbox", { thread: "t-" + c.id.split("-")[0] })}>Message</UI.Button>
        <UI.Button variant="secondary" icon={<Icons.Report size={15} />} onClick={() => go("reports")}>Report</UI.Button>
      </div>
    </div>

    {/* tabs */}
    <div style={{ display: "flex", gap: 4, borderBottom: "1px solid var(--border-subtle)", marginBottom: 22 }}>
      {[["overview", "Overview"], ["analytics", "Analytics"], ["program", "Program"], ["history", "History"]].map(([id, label]) => (
        <button key={id} onClick={() => setTab(id)} style={{ border: "none", background: "none", padding: "10px 14px", fontSize: 13.5, fontWeight: 600, color: tab === id ? "var(--fg-primary)" : "var(--fg-tertiary)", cursor: "pointer", position: "relative", letterSpacing: "-0.01em" }}>
          {label}
          {tab === id && <span style={{ position: "absolute", left: 8, right: 8, bottom: -1, height: 2.5, background: "var(--accent)", borderRadius: 2 }} />}
        </button>
      ))}
    </div>

    <div className="fade" key={tab}>
      {tab === "overview" && <OverviewTab c={c} go={go} />}
      {tab === "analytics" && <AnalyticsTab c={c} />}
      {tab === "program" && <ProgramTab c={c} />}
      {tab === "history" && <HistoryTab c={c} />}
    </div>
  </div>;
}

window.CoachClient = CoachClient;
