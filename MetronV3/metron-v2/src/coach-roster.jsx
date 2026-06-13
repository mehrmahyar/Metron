/* Metron V2 — Coach Roster (list / cards / pulse). window.CoachRoster */
const { useState: useStateRO, useMemo: useMemoRO } = React;

function ClientRow({ c, go }) {
  const { UI, Charts, METRON, Sig } = window;
  const d = METRON.disciplines[c.discipline];
  const [hov, setHov] = useStateRO(false);
  return <button onClick={() => go("client", { id: c.id })} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
    style={{ width: "100%", textAlign: "left", border: "none", background: hov ? "var(--bg-inset)" : "transparent", display: "grid", gridTemplateColumns: "minmax(180px,1.4fr) 1fr auto auto", alignItems: "center", gap: 16, padding: "12px 16px", cursor: "pointer", borderRadius: "var(--r-sm)", transition: "background var(--t-fast)" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
      <Sig.MiniScore score={c.score} size={42} stroke={4} />
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 14, fontWeight: 600, letterSpacing: "-0.01em" }}>{c.name}</div>
        <div style={{ fontSize: 11.5, color: "var(--fg-tertiary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{c.program} · W{c.week}/{c.weeks}</div>
      </div>
    </div>
    <div style={{ display: "flex", gap: 5 }}>
      {METRON.PK.map((k) => <UI.Dot key={k} tone={c.pillars[k].t} />)}
    </div>
    <UI.DisciplineBadge id={c.discipline} size="sm" />
    <div style={{ display: "flex", alignItems: "center", gap: 12, justifyContent: "flex-end", minWidth: 130 }}>
      <UI.Badge tone={UI.flagMeta(c.flag).tone}>{UI.flagMeta(c.flag).label}</UI.Badge>
      <span className="mono" style={{ fontSize: 11, color: c.checkin === "Sun" ? "var(--good)" : "var(--fg-tertiary)" }}>{c.checkin}</span>
    </div>
  </button>;
}

function ClientCard({ c, go }) {
  const { UI, Charts, METRON, Sig } = window;
  const d = METRON.disciplines[c.discipline];
  return <UI.Card hover onClick={() => go("client", { id: c.id })} pad={16}>
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <Sig.MiniScore score={c.score} size={48} stroke={4.5} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 15, fontWeight: 700, letterSpacing: "-0.02em" }}>{c.name}</div>
        <div style={{ marginTop: 4 }}><UI.DisciplineBadge id={c.discipline} size="sm" /></div>
      </div>
      <UI.Badge tone={UI.flagMeta(c.flag).tone}>{UI.flagMeta(c.flag).label}</UI.Badge>
    </div>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginTop: 16 }}>
      <div>
        <div style={{ fontSize: 11, color: "var(--fg-tertiary)", fontWeight: 600 }}>{d.pillars[1]}</div>
        <div className="tnum" style={{ fontSize: 20, fontWeight: 700, letterSpacing: "-0.02em" }}>{c.pillars.onerm.v}<span style={{ fontSize: 11, color: "var(--fg-tertiary)", marginLeft: 2 }}>{c.pillars.onerm.u || ""}</span></div>
      </div>
      <Charts.Spark data={c.squatSeries.slice(-8)} w={84} h={36} color={d.hue} fill />
    </div>
    <div style={{ height: 1, background: "var(--border-subtle)", margin: "14px 0 12px" }} />
    <div style={{ display: "flex", justifyContent: "space-between" }}>
      {METRON.PK.map((k, i) => <div key={k} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 5 }}>
        <UI.Dot tone={c.pillars[k].t} />
        <span style={{ fontSize: 9, color: "var(--fg-tertiary)", fontWeight: 600 }}>{d.pillars[i].slice(0, 4)}</span>
      </div>)}
    </div>
  </UI.Card>;
}

function PulseMatrix({ clients, go }) {
  const { UI, Charts, METRON, Sig } = window;
  const pillarLabels = ["Perf", "Key", "Load", "Recov", "Prec", "Body"];
  const cols = "minmax(150px,1fr) 50px repeat(6, 42px) 60px";
  return <UI.Card pad={0} style={{ overflow: "hidden" }}>
    <div style={{ display: "grid", gridTemplateColumns: cols, alignItems: "center", gap: 0, padding: "12px 18px", borderBottom: "1px solid var(--border-subtle)", background: "var(--bg-inset)" }}>
      <span style={{ fontSize: 11, fontWeight: 700, color: "var(--fg-tertiary)", letterSpacing: "0.03em", textTransform: "uppercase" }}>Athlete</span>
      <span style={{ fontSize: 10, fontWeight: 700, color: "var(--fg-tertiary)", textAlign: "center", letterSpacing: "0.02em" }}>SCORE</span>
      {pillarLabels.map((p, i) => <span key={p + i} style={{ fontSize: 10, fontWeight: 700, color: "var(--fg-tertiary)", textAlign: "center", letterSpacing: "0.02em" }}>{p}</span>)}
      <span style={{ fontSize: 10, fontWeight: 700, color: "var(--fg-tertiary)", textAlign: "right", letterSpacing: "0.02em" }}>CHK</span>
    </div>
    {clients.map((c, idx) => {
      const d = METRON.disciplines[c.discipline]; const g = Sig.grade(c.score);
      return <button key={c.id} onClick={() => go("client", { id: c.id })} className="pulse-row"
        style={{ width: "100%", border: "none", background: "transparent", display: "grid", gridTemplateColumns: cols, alignItems: "center", padding: "11px 18px", cursor: "pointer", borderBottom: idx < clients.length - 1 ? "1px solid var(--border-subtle)" : "none", transition: "background var(--t-fast)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
          <span style={{ width: 6, height: 26, borderRadius: 2, background: d.hue, flexShrink: 0 }} />
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{c.name}</div>
            <div style={{ fontSize: 10.5, color: "var(--fg-tertiary)" }}>{d.name}</div>
          </div>
        </div>
        <div className="tnum" style={{ textAlign: "center", fontSize: 15, fontWeight: 800, color: g.color }}>{c.score}</div>
        {METRON.PK.map((k) => <div key={k} style={{ display: "flex", justifyContent: "center" }}><UI.Dot tone={c.pillars[k].t} size={11} /></div>)}
        <span className="mono" style={{ fontSize: 11, color: c.checkin === "Sun" ? "var(--good)" : "var(--fg-tertiary)", textAlign: "right" }}>{c.checkin}</span>
      </button>;
    })}
  </UI.Card>;
}

function CoachRoster({ go }) {
  const { UI, Charts, METRON, Icons } = window;
  const [view, setView] = useStateRO("list");
  const [q, setQ] = useStateRO("");
  const [disc, setDisc] = useStateRO("all");
  const [flagOnly, setFlagOnly] = useStateRO(false);

  const filtered = useMemoRO(() => METRON.clients.filter((c) =>
    (q === "" || c.name.toLowerCase().includes(q.toLowerCase())) &&
    (disc === "all" || c.discipline === disc) &&
    (!flagOnly || c.flag === "warn" || c.flag === "risk")
  ).sort((a, b) => ({ risk: 0, warn: 1, info: 2, muted: 3, good: 4 }[a.flag] - { risk: 0, warn: 1, info: 2, muted: 3, good: 4 }[b.flag])), [q, disc, flagOnly]);

  const discList = ["all", ...Object.keys(METRON.disciplines).filter((id) => METRON.clients.some((c) => c.discipline === id))];

  return <div style={{ maxWidth: 1100, margin: "0 auto" }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 20 }}>
      <div>
        <h1 style={{ margin: 0, fontSize: 26, fontWeight: 700, letterSpacing: "-0.03em" }}>Roster</h1>
        <div style={{ fontSize: 13.5, color: "var(--fg-secondary)", marginTop: 4 }}>{METRON.clients.length} clients across {discList.length - 1} disciplines</div>
      </div>
      <UI.Segmented active={view} onChange={setView} tabs={[
        { id: "list", label: "List", icon: <Icons.List size={14} /> },
        { id: "cards", label: "Cards", icon: <Icons.Grid size={14} /> },
        { id: "pulse", label: "Pulse", icon: <Icons.Pulse size={14} /> },
      ]} />
    </div>

    <div style={{ display: "flex", gap: 12, marginBottom: 16, alignItems: "center", flexWrap: "wrap" }}>
      <SearchBarRO q={q} setQ={setQ} />
      <div style={{ display: "flex", gap: 7, flexWrap: "wrap" }}>
        {discList.map((id) => <UI.Chip key={id} active={disc === id} onClick={() => setDisc(id)} color={id === "all" ? undefined : METRON.disciplines[id].hue}>{id === "all" ? "All" : METRON.disciplines[id].name}</UI.Chip>)}
      </div>
      <UI.Chip active={flagOnly} onClick={() => setFlagOnly(!flagOnly)}><Icons.Alert size={13} /> Flagged</UI.Chip>
    </div>

    {view === "list" && <UI.Card pad={6}>
      {filtered.map((c) => <ClientRow key={c.id} c={c} go={go} />)}
      {filtered.length === 0 && <div style={{ padding: 40, textAlign: "center", color: "var(--fg-tertiary)", fontSize: 13 }}>No clients match.</div>}
    </UI.Card>}

    {view === "cards" && <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 14 }}>
      {filtered.map((c) => <ClientCard key={c.id} c={c} go={go} />)}
    </div>}

    {view === "pulse" && <div>
      <div style={{ marginBottom: 14 }}>
        <Charts.ChartCard q="How healthy is the roster right now?" tone="warn"
          conclusion={`${filtered.filter(c=>c.flag==="risk").length} at risk, ${filtered.filter(c=>c.flag==="warn").length} to watch, ${filtered.filter(c=>c.flag==="good"||c.flag==="info").length} on track.`}
          source="Aggregated from each client's six pillars · live">
          <Charts.DistBar height={12} segments={[
            { label: "On track", value: filtered.filter(c=>c.flag==="good"||c.flag==="info").length, color: "var(--good)" },
            { label: "Watch", value: filtered.filter(c=>c.flag==="warn").length, color: "var(--warn)" },
            { label: "Risk", value: filtered.filter(c=>c.flag==="risk").length, color: "var(--risk)" },
          ]} />
        </Charts.ChartCard>
      </div>
      <PulseMatrix clients={filtered} go={go} />
    </div>}
  </div>;
}

function SearchBarRO({ q, setQ }) {
  const { UI } = window;
  return <div style={{ flex: 1, minWidth: 200, maxWidth: 320 }}><UI.SearchBar value={q} onChange={setQ} placeholder="Search clients…" /></div>;
}

window.CoachRoster = CoachRoster;
