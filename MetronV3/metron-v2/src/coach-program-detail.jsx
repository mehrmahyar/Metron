/* METRON — Program detail: week selector → day grid → expanded session
   (full block structure). Opened from the Programs list "Open" button. */
const { useState: useStatePD } = React;

function CoachProgramDetail({ go, params }) {
  const { UI, Icons, METRON, TRAINING, SessionUI } = window;
  const prog = METRON.programs.find((p) => p.id === params.id) || METRON.programs[0];
  const d = METRON.disciplines[prog.discipline];
  const week = TRAINING.weekPlan[prog.id] || TRAINING.weekPlan["hypertrophy-block"];
  const GOAL_TONE = { Hypertrophy: "var(--info)", Strength: "var(--accent)", Power: "var(--warn)", Endurance: "var(--good)", Conditioning: "var(--d-functional)", Mobility: "var(--d-team)", GPP: "var(--fg-secondary)" };
  const gtone = GOAL_TONE[prog.goal] || "var(--fg-secondary)";

  const trainingDays = week.filter((x) => !x.rest);
  const firstOpen = trainingDays[0]?.day;
  const [selWeek, setSelWeek] = useStatePD(1);
  const [openDay, setOpenDay] = useStatePD(firstOpen);
  const [exId, setExId] = useStatePD(null);

  const sessionsThisWeek = trainingDays.length;

  return <div style={{ maxWidth: 1080, margin: "0 auto" }}>
    {/* breadcrumb */}
    <button onClick={() => go("programs")} style={{ border: "none", background: "none", color: "var(--fg-tertiary)", fontSize: 12.5, fontWeight: 600, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 4, padding: 0, marginBottom: 14 }}>
      <Icons.ChevL size={14} /> Programs
    </button>

    {/* program header */}
    <div style={{ display: "flex", gap: 18, alignItems: "flex-start", flexWrap: "wrap", marginBottom: 20 }}>
      <div style={{ flex: 1, minWidth: 280 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8, flexWrap: "wrap" }}>
          <UI.DisciplineBadge id={prog.discipline} size="sm" />
          <span style={{ fontSize: 10.5, fontWeight: 700, padding: "2px 8px", borderRadius: 99, background: `color-mix(in srgb, ${gtone} 14%, var(--bg-surface))`, color: gtone }}>{prog.goal}</span>
          <span style={{ fontSize: 11, fontWeight: 600, color: "var(--fg-tertiary)" }}>{prog.level}</span>
          {prog.template && <UI.Badge tone="neutral">Template</UI.Badge>}
        </div>
        <h1 className="display" style={{ margin: 0, fontSize: 27 }}>{prog.name}</h1>
        <div style={{ fontSize: 13.5, color: "var(--fg-secondary)", marginTop: 6, lineHeight: 1.5, maxWidth: 560 }}>{prog.summary}</div>
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <UI.Button variant="secondary" icon={<Icons.Edit size={15} />}>Edit</UI.Button>
        <UI.Button icon={<Icons.Plus size={15} />}>Assign</UI.Button>
      </div>
    </div>

    {/* meta strip */}
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 22 }}>
      {[[prog.weeks, "weeks"], [`${prog.perWeek}×`, "per week"], [sessionsThisWeek, "sessions / wk"], [prog.assigned, prog.assigned === 1 ? "athlete" : "athletes"]].map(([v, l]) => <div key={l} style={{ padding: "13px 15px", background: "var(--bg-surface)", border: "1px solid var(--border-subtle)", borderRadius: "var(--r-md)", boxShadow: "var(--sh-xs)" }}>
        <div className="display tnum" style={{ fontSize: 22 }}>{v}</div>
        <div style={{ fontSize: 11, color: "var(--fg-tertiary)", fontWeight: 600, marginTop: 2 }}>{l}</div>
      </div>)}
    </div>

    {/* week selector */}
    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
      <span style={{ fontSize: 12, fontWeight: 700, color: "var(--fg-tertiary)", letterSpacing: "0.03em" }}>WEEK</span>
      <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 2 }}>
        {Array.from({ length: prog.weeks }).map((_, i) => { const w = i + 1; const on = w === selWeek; const deload = w % 4 === 0; return <button key={w} onClick={() => setSelWeek(w)} style={{ flexShrink: 0, minWidth: 38, padding: "7px 10px", borderRadius: "var(--r-sm)", border: `1px solid ${on ? "transparent" : "var(--border-default)"}`, background: on ? "var(--accent)" : "var(--bg-surface)", color: on ? "#fff" : deload ? "var(--warn)" : "var(--fg-secondary)", fontSize: 12.5, fontWeight: 700, cursor: "pointer" }}>
          {w}{deload && <div style={{ fontSize: 8, fontWeight: 700, opacity: 0.8 }}>DL</div>}
        </button>; })}
      </div>
    </div>

    {/* day grid + expanded session */}
    <div style={{ display: "grid", gridTemplateColumns: "260px minmax(0,1fr)", gap: 20, alignItems: "start" }}>
      {/* days */}
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {week.map((dy, i) => {
          const sess = dy.session && TRAINING.sessions[dy.session];
          const isRest = dy.rest;
          const on = dy.day === openDay && !isRest;
          const title = dy.variant || (sess && sess.name) || "Rest";
          return <button key={i} disabled={isRest} onClick={() => setOpenDay(dy.day)} style={{ textAlign: "left", border: `1px solid ${on ? d.hue : "var(--border-subtle)"}`, borderLeft: `3px solid ${isRest ? "var(--border-default)" : d.hue}`, background: on ? `color-mix(in srgb, ${d.hue} 7%, var(--bg-surface))` : "var(--bg-surface)", borderRadius: "var(--r-sm)", padding: "11px 13px", cursor: isRest ? "default" : "pointer", opacity: isRest ? 0.55 : 1, boxShadow: on ? "var(--sh-sm)" : "var(--sh-xs)", transition: "all var(--t-fast)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span className="mono" style={{ fontSize: 11, fontWeight: 700, color: "var(--fg-tertiary)" }}>{dy.day.toUpperCase()}</span>
              {sess && <span style={{ fontSize: 10.5, color: "var(--fg-tertiary)", fontWeight: 600 }}>{sess.durationMin}m</span>}
            </div>
            <div style={{ fontSize: 13.5, fontWeight: 700, marginTop: 3, color: isRest ? "var(--fg-tertiary)" : "var(--fg-primary)" }}>{title}</div>
            {sess && <div style={{ fontSize: 11, color: "var(--fg-secondary)", marginTop: 2 }}>{sess.focus} · {sess.intensity}</div>}
          </button>;
        })}
      </div>

      {/* session detail */}
      <div className="fade" key={openDay}>
        {(() => {
          const dy = week.find((x) => x.day === openDay) || trainingDays[0];
          if (!dy || dy.rest) return <UI.Card pad={40} style={{ textAlign: "center", color: "var(--fg-tertiary)" }}>Rest day.</UI.Card>;
          const sess = TRAINING.sessions[dy.session];
          return <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <div>
                <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800, letterSpacing: "-0.02em" }}>{dy.variant || sess.name}</h2>
                <div style={{ fontSize: 12.5, color: "var(--fg-secondary)", marginTop: 2 }}>{dy.day} · Week {selWeek} · {sess.focus}</div>
              </div>
              <UI.Button size="sm" variant="secondary" icon={<Icons.Edit size={14} />}>Edit session</UI.Button>
            </div>
            <SessionUI.SessionDetail sessionId={dy.session} variant={dy.variant} onExercise={setExId} />
          </div>;
        })()}
      </div>
    </div>

    {exId && <SessionUI.ExerciseDrawer exId={exId} onClose={() => setExId(null)} />}
  </div>;
}

window.CoachProgramDetail = CoachProgramDetail;
