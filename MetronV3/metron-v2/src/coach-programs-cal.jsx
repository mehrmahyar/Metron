/* Metron V2 — Coach Programs / Exercises / Calendar. */
const { useState: useStatePC } = React;

function CoachPrograms({ go }) {
  const { UI, Charts, Icons, METRON } = window;
  const [q, setQ] = useStatePC("");
  const [disc, setDisc] = useStatePC("all");
  const [type, setType] = useStatePC("all"); // all | mine | templates
  const [level, setLevel] = useStatePC("all");

  const GOAL_TONE = { Hypertrophy: "var(--info)", Strength: "var(--accent)", Power: "var(--warn)", Endurance: "var(--good)", Conditioning: "var(--d-functional)", Mobility: "var(--d-team)", GPP: "var(--fg-secondary)" };

  const discList = ["all", ...Object.keys(METRON.disciplines).filter((id) => METRON.programs.some((p) => p.discipline === id))];
  const filtered = METRON.programs.filter((p) =>
    (q === "" || p.name.toLowerCase().includes(q.toLowerCase()) || p.goal.toLowerCase().includes(q.toLowerCase())) &&
    (disc === "all" || p.discipline === disc) &&
    (type === "all" || (type === "mine" ? !p.template : p.template)) &&
    (level === "all" || p.level === level)
  );
  const assignedTotal = METRON.programs.reduce((a, p) => a + p.assigned, 0);

  return <div style={{ maxWidth: 1100, margin: "0 auto" }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 20 }}>
      <div>
        <h1 className="display" style={{ margin: 0, fontSize: 26 }}>Programs</h1>
        <div style={{ fontSize: 13.5, color: "var(--fg-secondary)", marginTop: 4 }}>{METRON.programs.length} programs · {assignedTotal} active assignments</div>
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <UI.Button variant="secondary" icon={<Icons.Dumbbell size={15} />} onClick={() => go("exercises")}>Exercises</UI.Button>
        <UI.Button icon={<Icons.Plus size={16} />}>New program</UI.Button>
      </div>
    </div>

    {/* search */}
    <div style={{ marginBottom: 14 }}><UI.SearchBar value={q} onChange={setQ} placeholder="Search programs by name or goal…" /></div>

    {/* PRIMARY axis: discipline chips, color-coded */}
    <div style={{ display: "flex", gap: 7, marginBottom: 12, flexWrap: "wrap" }}>
      {discList.map((id) => <UI.Chip key={id} active={disc === id} onClick={() => setDisc(id)} color={id === "all" ? undefined : METRON.disciplines[id].hue}>
        {id === "all" ? "All disciplines" : METRON.disciplines[id].name}
        <span style={{ fontSize: 10.5, fontWeight: 700, opacity: 0.6, marginLeft: 2 }}>{id === "all" ? METRON.programs.length : METRON.programs.filter((p) => p.discipline === id).length}</span>
      </UI.Chip>)}
    </div>

    {/* SECONDARY filters: type + level (replaces Mine/Templates/Archived tabs) */}
    <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 18, flexWrap: "wrap" }}>
      <SelectChip value={type} onChange={setType} options={[{ id: "all", label: "All programs" }, { id: "mine", label: "My programs" }, { id: "templates", label: "Templates" }]} />
      <SelectChip value={level} onChange={setLevel} options={[{ id: "all", label: "Any level" }, { id: "Beginner", label: "Beginner" }, { id: "Intermediate", label: "Intermediate" }, { id: "Advanced", label: "Advanced" }]} />
      {(disc !== "all" || type !== "all" || level !== "all") && <button onClick={() => { setDisc("all"); setType("all"); setLevel("all"); }} style={{ border: "none", background: "none", color: "var(--accent)", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>Clear</button>}
      <span style={{ flex: 1 }} />
      <span style={{ fontSize: 12, color: "var(--fg-tertiary)" }}>{filtered.length} {filtered.length === 1 ? "program" : "programs"}</span>
    </div>

    {/* cards */}
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(330px, 1fr))", gap: 14 }}>
      {filtered.map((p) => {
        const d = METRON.disciplines[p.discipline];
        const gtone = GOAL_TONE[p.goal] || "var(--fg-secondary)";
        return <div key={p.id} style={{ background: "var(--bg-surface)", border: "1px solid var(--border-subtle)", borderLeft: `3px solid ${d.hue}`, borderRadius: "var(--r-md)", boxShadow: "var(--sh-xs)", padding: 16, display: "flex", flexDirection: "column" }}>
          {/* header */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
            <UI.DisciplineBadge id={p.discipline} size="sm" />
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              {p.template && <UI.Badge tone="neutral">Template</UI.Badge>}
              <UI.IconBtn size={28}><Icons.More size={15} /></UI.IconBtn>
            </div>
          </div>
          {/* title + goal */}
          <div style={{ display: "flex", alignItems: "center", gap: 7, flexWrap: "wrap", marginTop: 11 }}>
            <span style={{ fontSize: 16, fontWeight: 700, letterSpacing: "-0.02em" }}>{p.name}</span>
            <span style={{ fontSize: 10.5, fontWeight: 700, padding: "2px 8px", borderRadius: 99, background: `color-mix(in srgb, ${gtone} 14%, var(--bg-surface))`, color: gtone }}>{p.goal}</span>
            <span style={{ fontSize: 11, fontWeight: 600, color: "var(--fg-tertiary)" }}>{p.level}</span>
          </div>
          {/* summary */}
          <div style={{ fontSize: 12.5, color: "var(--fg-secondary)", lineHeight: 1.5, marginTop: 7, minHeight: 36 }}>{p.summary}</div>
          {/* key sessions */}
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 11 }}>
            {p.focus.map((f) => <span key={f} style={{ fontSize: 11, fontWeight: 600, color: "var(--fg-secondary)", background: "var(--bg-inset)", padding: "3px 9px", borderRadius: "var(--r-xs)" }}>{f}</span>)}
          </div>
          {/* meta stats */}
          <div style={{ display: "flex", gap: 0, marginTop: 14, paddingTop: 13, borderTop: "1px solid var(--border-subtle)" }}>
            {[[p.weeks, "weeks"], [`${p.perWeek}×`, "per week"], [p.assigned, p.assigned === 1 ? "athlete" : "athletes"]].map(([v, l], i) => <div key={l} style={{ flex: 1, textAlign: i === 0 ? "left" : "center", borderLeft: i > 0 ? "1px solid var(--border-subtle)" : "none" }}>
              <div className="tnum" style={{ fontSize: 17, fontWeight: 700, letterSpacing: "-0.02em" }}>{v}</div>
              <div style={{ fontSize: 10.5, color: "var(--fg-tertiary)", fontWeight: 600 }}>{l}</div>
            </div>)}
          </div>
          {/* actions */}
          <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
            <UI.Button full size="sm" onClick={() => go("program", { id: p.id })}>Open</UI.Button>
            <UI.Button full size="sm" variant="secondary">Assign</UI.Button>
          </div>
        </div>;
      })}
      {filtered.length === 0 && <div style={{ gridColumn: "1 / -1", textAlign: "center", padding: 48, color: "var(--fg-tertiary)", fontSize: 13 }}>No programs match these filters.</div>}
    </div>
  </div>;
}

/* compact select-chip — looks like a chip, behaves like a native select */
function SelectChip({ value, onChange, options }) {
  const isDefault = value === "all";
  return <div style={{ position: "relative", display: "inline-flex", alignItems: "center" }}>
    <select value={value} onChange={(e) => onChange(e.target.value)} style={{ appearance: "none", WebkitAppearance: "none", background: isDefault ? "var(--bg-surface)" : "var(--accent)", color: isDefault ? "var(--fg-secondary)" : "#fff", border: `1px solid ${isDefault ? "var(--border-default)" : "transparent"}`, borderRadius: 99, padding: "7px 28px 7px 13px", fontSize: 12.5, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
      {options.map((o) => <option key={o.id} value={o.id} style={{ color: "#000" }}>{o.label}</option>)}
    </select>
    <span aria-hidden style={{ position: "absolute", right: 11, pointerEvents: "none", fontSize: 8, color: isDefault ? "var(--fg-tertiary)" : "#fff" }}>▼</span>
  </div>;
}

function CoachExercises({ go }) {
  const { UI, Icons, METRON } = window;
  const [q, setQ] = useStatePC("");
  const [pat, setPat] = useStatePC("all");
  const patterns = ["all", ...Array.from(new Set(METRON.exercises.map((e) => e.pattern)))];
  const list = METRON.exercises.filter((e) => (q === "" || e.name.toLowerCase().includes(q.toLowerCase())) && (pat === "all" || e.pattern === pat));
  const favs = METRON.exercises.filter((e) => e.fav);
  return <div style={{ maxWidth: 1100, margin: "0 auto" }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 20 }}>
      <div>
        <h1 style={{ margin: 0, fontSize: 26, fontWeight: 700, letterSpacing: "-0.03em" }}>Exercise library</h1>
        <div style={{ fontSize: 13.5, color: "var(--fg-secondary)", marginTop: 4 }}>{METRON.exercises.length} exercises · tagged by discipline & pattern</div>
      </div>
      <UI.Button icon={<Icons.Plus size={16} />}>New exercise</UI.Button>
    </div>
    <div style={{ marginBottom: 18 }}>
      <div style={{ fontSize: 11, fontWeight: 700, color: "var(--fg-tertiary)", marginBottom: 10, letterSpacing: "0.03em" }}>FAVORITES</div>
      <div style={{ display: "flex", gap: 10, overflowX: "auto", paddingBottom: 4 }}>
        {favs.map((e) => <div key={e.name} style={{ flexShrink: 0, padding: "12px 16px", background: "var(--bg-surface)", border: "1px solid var(--border-subtle)", borderRadius: "var(--r-md)", boxShadow: "var(--sh-xs)", display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ width: 32, height: 32, borderRadius: "var(--r-xs)", background: "var(--accent-soft)", color: "var(--accent)", display: "flex", alignItems: "center", justifyContent: "center" }}><Icons.Dumbbell size={16} /></span>
          <div><div style={{ fontSize: 13, fontWeight: 600 }}>{e.name}</div><div style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>{e.pattern}</div></div>
        </div>)}
      </div>
    </div>
    <div style={{ display: "flex", gap: 12, marginBottom: 16, flexWrap: "wrap" }}>
      <div style={{ flex: 1, minWidth: 200, maxWidth: 320 }}><UI.SearchBar value={q} onChange={setQ} placeholder="Search exercises…" /></div>
      <div style={{ display: "flex", gap: 7, flexWrap: "wrap" }}>
        {patterns.map((p) => <UI.Chip key={p} active={pat === p} onClick={() => setPat(p)}>{p === "all" ? "All patterns" : p}</UI.Chip>)}
      </div>
    </div>
    <UI.Card pad={6}>
      {list.map((e, i) => <div key={e.name} style={{ display: "flex", alignItems: "center", gap: 14, padding: "13px 14px", borderBottom: i < list.length - 1 ? "1px solid var(--border-subtle)" : "none" }}>
        <span style={{ width: 36, height: 36, borderRadius: "var(--r-sm)", background: "var(--bg-inset)", color: "var(--fg-secondary)", display: "flex", alignItems: "center", justifyContent: "center" }}><Icons.Dumbbell size={17} /></span>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 14, fontWeight: 600 }}>{e.name}{e.fav && <span style={{ color: "var(--warn)", marginLeft: 7 }}>★</span>}</div>
          <div style={{ fontSize: 11.5, color: "var(--fg-tertiary)" }}>{e.pattern}</div>
        </div>
        <div style={{ display: "flex", gap: 5 }}>{e.tags.map((t) => <UI.DisciplineBadge key={t} id={t} size="sm" />)}</div>
      </div>)}
    </UI.Card>
  </div>;
}

function WeekGrid({ go }) {
  const { METRON } = window;
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const startHr = 6, endHr = 19, rowH = 40;
  const hours = []; for (let h = startHr; h <= endHr; h++) hours.push(h);
  const fmt = (h) => `${h % 12 === 0 ? 12 : h % 12}${h < 12 ? "a" : "p"}`;
  return <div style={{ display: "flex", background: "var(--bg-surface)", borderRadius: "var(--r-md)", border: "1px solid var(--border-subtle)", overflow: "hidden", boxShadow: "var(--sh-xs)" }}>
    <div style={{ width: 44, borderRight: "1px solid var(--border-subtle)", flexShrink: 0 }}>
      <div style={{ height: 36, borderBottom: "1px solid var(--border-subtle)" }} />
      {hours.map((h) => <div key={h} style={{ height: rowH, borderBottom: "1px solid var(--border-subtle)", padding: "3px 6px 0", textAlign: "right", fontSize: 9.5, color: "var(--fg-tertiary)", fontFamily: "var(--font-mono)" }}>{fmt(h)}</div>)}
    </div>
    <div style={{ flex: 1, display: "flex" }}>
      {days.map((dn, di) => <div key={di} style={{ flex: 1, position: "relative", borderRight: di < 6 ? "1px solid var(--border-subtle)" : "none", background: di === 0 ? "color-mix(in srgb, var(--accent) 3%, transparent)" : "transparent" }}>
        <div style={{ height: 36, padding: "5px 0", textAlign: "center", borderBottom: "1px solid var(--border-subtle)" }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: di === 0 ? "var(--accent)" : "var(--fg-secondary)" }}>{dn}</div>
          <div className="tnum" style={{ fontSize: 11, fontWeight: 700, color: di === 0 ? "var(--accent)" : "var(--fg-primary)" }}>{27 + di > 31 ? 27 + di - 31 : 27 + di}</div>
        </div>
        {hours.map((h) => <div key={h} style={{ height: rowH, borderBottom: "1px solid var(--border-subtle)" }} />)}
        {METRON.events.filter((e) => e.day === di).map((e, i) => {
          const c = e.client && METRON.byId(e.client);
          const hue = c ? METRON.disciplines[c.discipline].hue : "var(--fg-tertiary)";
          const top = 36 + (e.start - startHr) * rowH;
          const isToday = di === 0;
          return <button key={i} onClick={() => c && go("client", { id: c.id })} style={{ position: "absolute", top, left: 3, right: 3, height: e.dur * rowH - 4, background: isToday ? hue : `color-mix(in srgb, ${hue} 13%, var(--bg-surface))`, color: isToday ? "#fff" : hue, borderLeft: isToday ? "none" : `3px solid ${hue}`, borderRadius: "var(--r-xs)", padding: "4px 6px", textAlign: "left", cursor: c ? "pointer" : "default", border: "none", overflow: "hidden", boxShadow: isToday ? "var(--sh-sm)" : "none" }}>
            <div style={{ fontSize: 10.5, fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{e.title}</div>
            <div style={{ fontSize: 9, opacity: 0.85, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{e.sub}</div>
          </button>;
        })}
      </div>)}
    </div>
  </div>;
}

function CoachCalendar({ go }) {
  const { UI, Icons, METRON } = window;
  const [view, setView] = useStatePC("week");
  return <div style={{ maxWidth: 1180, margin: "0 auto" }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 20 }}>
      <div>
        <h1 style={{ margin: 0, fontSize: 26, fontWeight: 700, letterSpacing: "-0.03em" }}>Calendar</h1>
        <div style={{ fontSize: 13.5, color: "var(--fg-secondary)", marginTop: 4 }}>Week of May 27 – June 2</div>
      </div>
      <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
        <UI.Segmented active={view} onChange={setView} tabs={[{ id: "week", label: "Week" }, { id: "agenda", label: "Agenda" }]} />
        <UI.Button icon={<Icons.Plus size={16} />}>Add event</UI.Button>
      </div>
    </div>
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) 300px", gap: 20, alignItems: "start" }}>
      {view === "week" ? <WeekGrid go={go} /> : <AgendaView go={go} />}
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <UI.Card pad={16}>
          <UI.SectionHead action="Manage">Services</UI.SectionHead>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {METRON.services.map((s, i) => <div key={s.name} style={{ display: "flex", alignItems: "center", gap: 11, padding: "9px 0", borderBottom: i < METRON.services.length - 1 ? "1px solid var(--border-subtle)" : "none" }}>
              <span style={{ width: 4, height: 30, borderRadius: 2, background: s.color }} />
              <div style={{ flex: 1 }}><div style={{ fontSize: 13, fontWeight: 600 }}>{s.name}</div><div style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>{s.dur} · {s.price}</div></div>
              <UI.Badge tone="neutral">{s.bookings}</UI.Badge>
            </div>)}
          </div>
        </UI.Card>
        <UI.Card pad={16} style={{ background: "var(--bg-tint)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
            <span style={{ width: 26, height: 26, borderRadius: 99, background: "var(--warn-soft)", color: "var(--warn)", display: "flex", alignItems: "center", justifyContent: "center" }}><Icons.Clock size={14} /></span>
            <span style={{ fontSize: 13, fontWeight: 700 }}>Pending bookings</span>
          </div>
          <div style={{ fontSize: 12.5, color: "var(--fg-secondary)", lineHeight: 1.5 }}><b style={{ color: "var(--fg-primary)" }}>2 requests</b> awaiting confirmation for Discovery calls this week.</div>
          <UI.Button variant="soft" size="sm" full style={{ marginTop: 12 }}>Review requests</UI.Button>
        </UI.Card>
      </div>
    </div>
  </div>;
}

function AgendaView({ go }) {
  const { UI, Icons, METRON } = window;
  const days = ["Mon 27", "Tue 28", "Wed 29", "Thu 30", "Fri 31"];
  return <UI.Card pad={6}>
    {days.map((dn, di) => {
      const evs = METRON.events.filter((e) => e.day === di);
      return <div key={di} style={{ borderBottom: di < 4 ? "1px solid var(--border-subtle)" : "none", padding: "10px 12px" }}>
        <div style={{ fontSize: 11.5, fontWeight: 700, color: di === 0 ? "var(--accent)" : "var(--fg-tertiary)", marginBottom: 8, letterSpacing: "0.02em" }}>{dn.toUpperCase()}</div>
        {evs.length === 0 ? <div style={{ fontSize: 12, color: "var(--fg-tertiary)", paddingBottom: 4 }}>No sessions</div> :
          evs.map((e, i) => { const c = e.client && METRON.byId(e.client); const hue = c ? METRON.disciplines[c.discipline].hue : "var(--fg-tertiary)"; return <button key={i} onClick={() => c && go("client", { id: c.id })} style={{ width: "100%", textAlign: "left", border: "none", background: "none", display: "flex", alignItems: "center", gap: 12, padding: "7px 0", cursor: c ? "pointer" : "default" }}>
            <span className="mono" style={{ fontSize: 11, color: "var(--fg-tertiary)", width: 36 }}>{e.start > 12 ? `${e.start - 12}p` : `${e.start}a`}</span>
            <span style={{ width: 3, height: 24, borderRadius: 2, background: hue }} />
            <div style={{ flex: 1 }}><div style={{ fontSize: 13, fontWeight: 600 }}>{e.title}</div><div style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>{e.sub}</div></div>
          </button>; })}
      </div>;
    })}
  </UI.Card>;
}

window.CoachPrograms = CoachPrograms;
window.CoachExercises = CoachExercises;
window.CoachCalendar = CoachCalendar;
