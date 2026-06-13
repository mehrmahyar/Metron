/* Metron V2 — Coach Inbox, Reports, Settings, Business. */
const { useState: useStateMI } = React;

/* ───────────────── INBOX ───────────────── */
function CoachInbox({ go, params }) {
  const { UI, Icons, METRON } = window;
  const [active, setActive] = useStateMI(params.thread || METRON.threads[0].id);
  const [draft, setDraft] = useStateMI("");
  const [threads, setThreads] = useStateMI(METRON.threads.map((t) => ({ ...t, messages: [...t.messages] })));
  const thread = threads.find((t) => t.id === active) || threads[0];
  const c = METRON.byId(thread.client);
  const d = METRON.disciplines[c.discipline];

  const send = () => {
    if (!draft.trim()) return;
    setThreads((ts) => ts.map((t) => t.id === active ? { ...t, messages: [...t.messages, { me: true, text: draft, time: "now" }], last: draft } : t));
    setDraft("");
  };
  const quick = ["Great work this week 💪", "How's recovery feeling?", "Let's adjust your plan", "Deload week incoming"];

  return <div style={{ maxWidth: 1100, margin: "0 auto" }}>
    <h1 style={{ margin: "0 0 18px", fontSize: 26, fontWeight: 700, letterSpacing: "-0.03em" }}>Inbox</h1>
    <div style={{ display: "grid", gridTemplateColumns: "320px 1fr", gap: 0, height: 600, background: "var(--bg-surface)", border: "1px solid var(--border-subtle)", borderRadius: "var(--r-md)", overflow: "hidden", boxShadow: "var(--sh-sm)" }}>
      {/* list */}
      <div style={{ borderRight: "1px solid var(--border-subtle)", display: "flex", flexDirection: "column" }}>
        <div style={{ padding: 12, borderBottom: "1px solid var(--border-subtle)" }}><UI.SearchBar placeholder="Search messages…" /></div>
        <div style={{ flex: 1, overflowY: "auto" }}>
          {threads.map((t) => {
            const tc = METRON.byId(t.client); const td = METRON.disciplines[tc.discipline]; const on = t.id === active;
            return <button key={t.id} onClick={() => setActive(t.id)} style={{ width: "100%", textAlign: "left", border: "none", borderBottom: "1px solid var(--border-subtle)", background: on ? "var(--bg-inset)" : "transparent", padding: "13px 14px", cursor: "pointer", display: "flex", gap: 11, alignItems: "center", position: "relative" }}>
              {on && <span style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 3, background: "var(--accent)" }} />}
              <UI.Avatar name={tc.name} size={40} color={td.hue} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 13.5, fontWeight: 600 }}>{tc.name}</span>
                  <span style={{ fontSize: 10.5, color: "var(--fg-tertiary)" }}>{t.time}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginTop: 2 }}>
                  <span style={{ fontSize: 12, color: t.unread ? "var(--fg-primary)" : "var(--fg-tertiary)", fontWeight: t.unread ? 600 : 400, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{t.last}</span>
                  {t.unread > 0 && <span style={{ width: 18, height: 18, borderRadius: 99, background: "var(--accent)", color: "#fff", fontSize: 10, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{t.unread}</span>}
                </div>
              </div>
            </button>;
          })}
        </div>
      </div>
      {/* conversation */}
      <div style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
        <div style={{ padding: "12px 18px", borderBottom: "1px solid var(--border-subtle)", display: "flex", alignItems: "center", gap: 12 }}>
          <UI.Avatar name={c.name} size={36} color={d.hue} />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 14, fontWeight: 700 }}>{c.name}</div>
            <div style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>{d.name} · {c.program}</div>
          </div>
          <UI.Button variant="secondary" size="sm" onClick={() => go("client", { id: c.id })}>View profile</UI.Button>
        </div>
        <div style={{ flex: 1, overflowY: "auto", padding: "20px 18px", display: "flex", flexDirection: "column", gap: 10, background: "var(--bg-base)" }}>
          <div style={{ textAlign: "center", fontSize: 11, color: "var(--fg-tertiary)", margin: "4px 0" }}>Today</div>
          {thread.messages.map((m, i) => <div key={i} className="fade" style={{ alignSelf: m.me ? "flex-end" : "flex-start", maxWidth: "72%" }}>
            <div style={{ padding: "10px 14px", borderRadius: m.me ? "16px 16px 4px 16px" : "16px 16px 16px 4px", background: m.me ? "var(--accent)" : "var(--bg-surface)", color: m.me ? "#fff" : "var(--fg-primary)", fontSize: 13.5, lineHeight: 1.45, border: m.me ? "none" : "1px solid var(--border-subtle)", boxShadow: "var(--sh-xs)" }}>{m.text}</div>
            <div style={{ fontSize: 10, color: "var(--fg-tertiary)", marginTop: 4, textAlign: m.me ? "right" : "left" }}>{m.time}</div>
          </div>)}
        </div>
        <div style={{ padding: "10px 14px", borderTop: "1px solid var(--border-subtle)" }}>
          <div style={{ display: "flex", gap: 7, marginBottom: 9, overflowX: "auto" }}>
            {quick.map((qm) => <button key={qm} onClick={() => setDraft(qm)} style={{ flexShrink: 0, padding: "5px 11px", borderRadius: 99, border: "1px solid var(--border-default)", background: "var(--bg-surface)", fontSize: 11.5, color: "var(--fg-secondary)", cursor: "pointer", fontWeight: 500 }}>{qm}</button>)}
          </div>
          <div style={{ display: "flex", gap: 9, alignItems: "center" }}>
            <input value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder={`Message ${c.name.split(" ")[0]}…`} style={{ flex: 1, border: "1px solid var(--border-default)", borderRadius: 99, padding: "11px 16px", fontSize: 13.5, background: "var(--bg-inset)", outline: "none" }} />
            <UI.IconBtn size={42} onClick={send} active><Icons.Send size={18} /></UI.IconBtn>
          </div>
        </div>
      </div>
    </div>
  </div>;
}

/* ───────────────── REPORTS ───────────────── */
function CoachReports({ go }) {
  const { UI, Charts, Icons, METRON } = window;
  const [sel, setSel] = useStateMI(METRON.clients[0].id);
  const [sent, setSent] = useStateMI([]);
  const c = METRON.byId(sel);
  const d = METRON.disciplines[c.discipline];

  return <div style={{ maxWidth: 1100, margin: "0 auto" }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 20 }}>
      <div>
        <h1 style={{ margin: 0, fontSize: 26, fontWeight: 700, letterSpacing: "-0.03em" }}>Reports</h1>
        <div style={{ fontSize: 13.5, color: "var(--fg-secondary)", marginTop: 4 }}>Auto-generated weekly summaries · review before sending</div>
      </div>
      <UI.Button variant="dark" icon={<Icons.Send size={15} />} onClick={() => setSent(METRON.clients.map((x) => x.id))}>Send all ({METRON.clients.length})</UI.Button>
    </div>
    <div style={{ display: "grid", gridTemplateColumns: "280px 1fr", gap: 20, alignItems: "start" }}>
      <UI.Card pad={6}>
        {METRON.clients.map((x) => { const xd = METRON.disciplines[x.discipline]; const on = x.id === sel; const isSent = sent.includes(x.id); return <button key={x.id} onClick={() => setSel(x.id)} style={{ width: "100%", textAlign: "left", border: "none", borderRadius: "var(--r-sm)", background: on ? "var(--bg-inset)" : "transparent", padding: "11px 12px", cursor: "pointer", display: "flex", gap: 11, alignItems: "center" }}>
          <UI.Avatar name={x.name} size={34} color={xd.hue} />
          <div style={{ flex: 1, minWidth: 0 }}><div style={{ fontSize: 13, fontWeight: 600 }}>{x.name}</div><div style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>{xd.name}</div></div>
          {isSent ? <UI.Badge tone="good"><Icons.Check size={11} /> Sent</UI.Badge> : <span style={{ width: 7, height: 7, borderRadius: 99, background: "var(--warn)" }} />}
        </button>; })}
      </UI.Card>

      {/* report preview */}
      <UI.Card pad={0} style={{ overflow: "hidden" }}>
        <div style={{ padding: "20px 24px", background: "var(--accent-grad)", color: "#fff" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <div style={{ fontSize: 11, opacity: 0.85, fontWeight: 600, letterSpacing: "0.04em" }}>WEEKLY REPORT · WEEK {c.week}</div>
              <div style={{ fontSize: 22, fontWeight: 700, marginTop: 4, letterSpacing: "-0.02em" }}>{c.name}</div>
              <div style={{ fontSize: 12.5, opacity: 0.9, marginTop: 2 }}>{c.program} · {d.name}</div>
            </div>
            <Charts.Ring value={c.completion} size={64} stroke={6} color="#fff" track="rgba(255,255,255,0.25)" sub="done" />
          </div>
        </div>
        <div style={{ padding: 22 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
            <Icons.Sparkle size={15} style={{ color: "var(--accent)" }} />
            <span style={{ fontSize: 12.5, fontWeight: 700 }}>Coach's note</span>
            <span style={{ fontSize: 10.5, color: "var(--fg-tertiary)", fontWeight: 600 }}>AI draft · editable</span>
          </div>
          <div style={{ fontSize: 13.5, lineHeight: 1.6, color: "var(--fg-primary)", padding: "14px 16px", background: "var(--bg-inset)", borderRadius: "var(--r-sm)", marginBottom: 18 }}>
            Strong week, {c.name.split(" ")[0]}. {c.pillars.onerm.v}{c.pillars.onerm.u || ""} on your {d.pillars[1].toLowerCase()} — up {c.pillars.perf.v} over the block. {c.flag === "risk" ? "Load is running hot, so we'll take a lighter week to let you absorb it." : c.flag === "warn" ? "Watching your recovery — keep the check-ins coming." : "Everything's tracking beautifully. Keep it up."}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 18 }}>
            {[["Sessions", `${Math.round(c.completion / 100 * 5)}/5`, "good"], ["Adherence", `${c.completion}%`, "good"], ["Load", c.acwr.toFixed(2), c.acwr > 1.5 ? "risk" : c.acwr > 1.3 ? "warn" : "good"]].map(([k, v, t]) => <div key={k} style={{ padding: 12, border: "1px solid var(--border-subtle)", borderRadius: "var(--r-sm)" }}>
              <div style={{ fontSize: 11, color: "var(--fg-tertiary)", fontWeight: 600 }}>{k}</div>
              <div className="tnum" style={{ fontSize: 19, fontWeight: 700, color: `var(--${t})`, letterSpacing: "-0.02em", marginTop: 2 }}>{v}</div>
            </div>)}
          </div>
          <Charts.ChartCard q="Strength trend this block" tone="good" conclusion={`Up ${c.pillars.perf.v} — steady progression.`} source="Estimated 1RM · 12 weeks" style={{ border: "1px solid var(--border-subtle)" }}>
            <Charts.AreaTrend data={c.squatSeries} color="var(--accent)" height={130} showDots={false} />
          </Charts.ChartCard>
          <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
            <UI.Button full onClick={() => setSent((s) => [...new Set([...s, c.id])])} icon={<Icons.Send size={15} />}>{sent.includes(c.id) ? "Resend report" : "Send report"}</UI.Button>
            <UI.Button variant="secondary" icon={<Icons.Edit size={15} />}>Edit</UI.Button>
            <UI.Button variant="secondary" icon={<Icons.Download size={15} />}>{""}</UI.Button>
          </div>
        </div>
      </UI.Card>
    </div>
  </div>;
}

/* ───────────────── BUSINESS ───────────────── */
function CoachBusiness({ go }) {
  const { UI, Charts, Icons, METRON } = window;
  const revenue = [3.2, 3.6, 3.9, 4.1, 4.4, 4.2, 4.8, 5.1, 5.4, 5.2, 5.8, 6.1];
  return <div style={{ maxWidth: 1100, margin: "0 auto" }}>
    <h1 style={{ margin: "0 0 18px", fontSize: 26, fontWeight: 700, letterSpacing: "-0.03em" }}>Business</h1>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 22 }}>
      <UI.StatCard icon={<Icons.TrendUp size={17} />} tone="good" label="MRR" value="$6,140" sub="Monthly recurring" trend={{ tone: "up", text: "+12%" }} />
      <UI.StatCard icon={<Icons.Users size={17} />} tone="accent" label="Active clients" value={METRON.clients.length} sub="Paying" trend={{ tone: "up", text: "+1" }} />
      <UI.StatCard icon={<Icons.Refresh size={17} />} tone="info" label="Retention" value="94%" sub="90-day" />
      <UI.StatCard icon={<Icons.Heart size={17} />} tone="warn" label="Avg LTV" value="$2.4k" sub="Per client" />
    </div>
    <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: 20, alignItems: "start" }}>
      <Charts.ChartCard q="Is revenue growing?" tone="good" conclusion="MRR up 91% over 12 months — steady compounding." source="Monthly recurring revenue · $ thousands">
        <Charts.AreaTrend data={revenue} color="var(--good)" height={200} labels={["Jun", "Sep", "Dec", "Mar", "May"]} yfmt={(v) => `$${v.toFixed(0)}k`} />
      </Charts.ChartCard>
      <UI.Card pad={16}>
        <UI.SectionHead>Revenue by service</UI.SectionHead>
        {METRON.services.map((s, i) => <div key={s.name} style={{ marginBottom: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
            <span style={{ fontSize: 12.5, fontWeight: 600 }}>{s.name}</span>
            <span className="tnum" style={{ fontSize: 12.5, fontWeight: 700 }}>{s.price}</span>
          </div>
          <div style={{ height: 7, background: "var(--bg-inset)", borderRadius: 99 }}>
            <div style={{ width: `${[80, 55, 95, 30][i]}%`, height: "100%", background: s.color, borderRadius: 99 }} />
          </div>
        </div>)}
      </UI.Card>
    </div>
  </div>;
}

/* ───────────────── SETTINGS ───────────────── */
function CoachSettings({ go }) {
  const { UI, Icons, METRON } = window;
  const [section, setSection] = useStateMI("profile");
  const items = [["profile", "Profile", "User"], ["disciplines", "Disciplines", "Layers"], ["services", "Services & pricing", "Book"], ["notifications", "Notifications", "Bell"], ["billing", "Billing", "TrendUp"], ["branding", "Branding", "Sparkle"]];
  return <div style={{ maxWidth: 1000, margin: "0 auto" }}>
    <h1 style={{ margin: "0 0 18px", fontSize: 26, fontWeight: 700, letterSpacing: "-0.03em" }}>Settings</h1>
    <div style={{ display: "grid", gridTemplateColumns: "220px 1fr", gap: 24, alignItems: "start" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
        {items.map(([id, label, ic]) => { const I = Icons[ic]; const on = id === section; return <button key={id} onClick={() => setSection(id)} style={{ display: "flex", alignItems: "center", gap: 11, padding: "10px 12px", border: "none", borderRadius: "var(--r-sm)", background: on ? "var(--accent-soft)" : "transparent", color: on ? "var(--accent-ink)" : "var(--fg-secondary)", fontSize: 13.5, fontWeight: 600, cursor: "pointer", textAlign: "left" }}>
          <I size={16} />{label}
        </button>; })}
      </div>
      <div>
        {section === "profile" && <UI.Card pad={24}>
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 24 }}>
            <UI.Avatar name="Alex Rivera" size={64} color="var(--accent)" />
            <div><div style={{ fontSize: 18, fontWeight: 700 }}>Alex Rivera</div><div style={{ fontSize: 13, color: "var(--fg-secondary)" }}>Head Coach · Metron Performance</div></div>
            <UI.Button variant="secondary" size="sm" style={{ marginLeft: "auto" }}>Change photo</UI.Button>
          </div>
          {[["Full name", "Alex Rivera"], ["Email", "alex@metron.coach"], ["Business name", "Metron Performance"], ["Time zone", "GMT (London)"]].map(([k, v]) => <div key={k} style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: "var(--fg-secondary)", display: "block", marginBottom: 6 }}>{k}</label>
            <input defaultValue={v} style={{ width: "100%", border: "1px solid var(--border-default)", borderRadius: "var(--r-sm)", padding: "10px 13px", fontSize: 13.5, background: "var(--bg-inset)", outline: "none" }} />
          </div>)}
          <UI.Button style={{ marginTop: 4 }}>Save changes</UI.Button>
        </UI.Card>}
        {section === "disciplines" && <UI.Card pad={24}>
          <UI.SectionHead sub="Toggle the disciplines you coach">Disciplines</UI.SectionHead>
          {Object.values(METRON.disciplines).map((dd, i) => <div key={dd.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "13px 0", borderBottom: i < 6 ? "1px solid var(--border-subtle)" : "none" }}>
            <span style={{ width: 10, height: 10, borderRadius: 99, background: dd.hue }} />
            <div style={{ flex: 1 }}><div style={{ fontSize: 14, fontWeight: 600 }}>{dd.name}</div><div style={{ fontSize: 11.5, color: "var(--fg-tertiary)" }}>{dd.pillars.join(" · ")}</div></div>
            <UI.Toggle on={["strength", "running", "cycling", "hyrox", "functional", "general"].includes(dd.id)} onChange={() => {}} />
          </div>)}
        </UI.Card>}
        {section !== "profile" && section !== "disciplines" && <UI.Card pad={40} style={{ textAlign: "center" }}>
          <div style={{ fontSize: 14, color: "var(--fg-tertiary)" }}>{items.find((i) => i[0] === section)[1]} settings</div>
        </UI.Card>}
      </div>
    </div>
  </div>;
}

window.CoachInbox = CoachInbox;
window.CoachReports = CoachReports;
window.CoachBusiness = CoachBusiness;
window.CoachSettings = CoachSettings;
