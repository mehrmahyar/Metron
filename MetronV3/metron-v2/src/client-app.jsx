/* Metron V2 — Client portal (phone). window.ClientApp */
const { useState: useStateCA } = React;

function ClientHome({ go }) {
  const { UI, Charts, Icons, METRON, Sig } = window;
  const me = METRON.me;
  const s = METRON.todaySession;
  const g = Sig.grade(me.readiness);
  return <div style={{ padding: "0 0 16px" }}>
    {/* header */}
    <div style={{ padding: "8px 20px 14px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 12, color: "var(--fg-tertiary)", fontWeight: 700, letterSpacing: "0.03em" }}>TUESDAY, JUNE 2</div>
          <div className="display" style={{ fontSize: 23, marginTop: 2, whiteSpace: "nowrap" }}>Hey, Sarah</div>
        </div>
        <UI.Avatar name="Sarah Jones" size={42} color="var(--d-strength)" />
      </div>
    </div>

    {/* ── READINESS HERO ── */}
    <div style={{ padding: "0 20px" }}>
      <div className="grid-texture" style={{ position: "relative", overflow: "hidden", borderRadius: "var(--r-lg)", border: "1px solid var(--border-default)", background: "var(--bg-raised)", boxShadow: "var(--sh-md)", padding: "20px 18px 18px" }}>
        <div style={{ position: "absolute", top: -60, left: "50%", transform: "translateX(-50%)", width: 240, height: 240, borderRadius: "50%", background: `radial-gradient(circle, color-mix(in srgb, ${g.color} 20%, transparent), transparent 70%)`, pointerEvents: "none" }} />
        <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <Sig.MetronScore score={me.readiness} size={184} stroke={13} label="TODAY'S READINESS" delta={-4} />
          <div style={{ fontSize: 12.5, color: "var(--fg-secondary)", textAlign: "center", marginTop: 8, lineHeight: 1.5, maxWidth: 280 }}>
            Load's been high this week. Coach Alex eased your volume — <b style={{ color: "var(--fg-primary)" }}>take today steady.</b>
          </div>
        </div>
        {/* sub gauges */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginTop: 18 }}>
          {[["Recovery", me.recovery, "%", "good"], ["Strain", me.strain, "", "warn"], ["Sleep", 7.2, "h", "info"]].map(([l, v, u, tone]) => <div key={l} style={{ textAlign: "center", padding: "11px 6px", background: "var(--bg-surface)", border: "1px solid var(--border-subtle)", borderRadius: "var(--r-sm)" }}>
            <div className="display tnum" style={{ fontSize: 20, color: `var(--${tone})` }}><Sig.CountUp value={v} decimals={u === "h" ? 1 : 0} />{u}</div>
            <div style={{ fontSize: 10, color: "var(--fg-tertiary)", fontWeight: 700, letterSpacing: "0.06em", marginTop: 2 }}>{l.toUpperCase()}</div>
          </div>)}
        </div>
      </div>
    </div>

    {/* today's session */}
    <div style={{ padding: "16px 20px 0" }}>
      <UI.SectionHead>Today's session</UI.SectionHead>
      <div onClick={() => go("workout")} style={{ cursor: "pointer", borderRadius: "var(--r-md)", overflow: "hidden", boxShadow: "var(--accent-glow)", background: "var(--accent-grad)", color: "var(--fg-inverse)", position: "relative" }}>
        <div style={{ position: "absolute", top: -20, right: -20, width: 110, height: 110, borderRadius: 99, background: "rgba(255,255,255,0.14)" }} />
        <div style={{ padding: "16px 18px", position: "relative" }}>
          <div style={{ fontSize: 10.5, opacity: 0.8, fontWeight: 800, letterSpacing: "0.06em" }}>{s.program.toUpperCase()}</div>
          <div style={{ fontSize: 19, fontWeight: 800, marginTop: 4, letterSpacing: "-0.02em" }}>{s.name}</div>
          <div style={{ display: "flex", gap: 18, marginTop: 12, alignItems: "center" }}>
            {[["4", "exercises"], ["~45", "min"]].map(([v, l]) => <div key={l}><div className="tnum" style={{ fontSize: 17, fontWeight: 800 }}>{v}</div><div style={{ fontSize: 10, opacity: 0.8 }}>{l}</div></div>)}
            <span style={{ flex: 1 }} />
            <span style={{ display: "inline-flex", alignItems: "center", gap: 7, padding: "10px 16px", borderRadius: 99, background: "var(--fg-inverse)", color: "var(--accent)", fontSize: 13.5, fontWeight: 800 }}><Icons.Play size={15} /> Start</span>
          </div>
        </div>
      </div>
    </div>

    {/* streak + check-in row */}
    <div style={{ padding: "16px 20px 0", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
      <UI.Card pad={15}>
        <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
          <span style={{ width: 32, height: 32, borderRadius: 99, background: "var(--warn-soft)", color: "var(--warn)", display: "flex", alignItems: "center", justifyContent: "center" }}><Icons.Flame size={17} /></span>
          <div><div className="display tnum" style={{ fontSize: 21 }}>12</div><div style={{ fontSize: 10.5, color: "var(--fg-tertiary)", marginTop: -2 }}>day streak</div></div>
        </div>
      </UI.Card>
      <UI.Card pad={15} onClick={() => go("checkin")} hover>
        <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
          <span style={{ width: 32, height: 32, borderRadius: 99, background: "var(--accent-soft)", color: "var(--accent)", display: "flex", alignItems: "center", justifyContent: "center" }}><Icons.Heart size={17} /></span>
          <div><div style={{ fontSize: 13, fontWeight: 700 }}>Check-in</div><div style={{ fontSize: 10.5, color: "var(--warn)", marginTop: -1, fontWeight: 700 }}>Due Sunday</div></div>
        </div>
      </UI.Card>
    </div>

    {/* this week */}
    <div style={{ padding: "16px 20px 0" }}>
      <UI.SectionHead action="Progress →" onAction={() => go("progress")}>This week</UI.SectionHead>
      <UI.Card pad={16}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14 }}>
          {[["M", true], ["T", false, true], ["W", false], ["T", true], ["F", false], ["S", false], ["S", false]].map(([d, done, today], i) => <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
            <span style={{ fontSize: 10.5, color: today ? "var(--accent)" : "var(--fg-tertiary)", fontWeight: today ? 800 : 600 }}>{d}</span>
            <span style={{ width: 28, height: 28, borderRadius: 99, background: done ? "var(--accent)" : "var(--bg-inset)", color: done ? "var(--fg-inverse)" : "var(--accent)", display: "flex", alignItems: "center", justifyContent: "center", border: today ? "2px solid var(--accent)" : "1px solid var(--border-subtle)", boxShadow: done ? "var(--accent-glow)" : "none" }}>{done ? <Icons.Check size={14} /> : today ? <span style={{ width: 6, height: 6, borderRadius: 99, background: "var(--accent)" }} /> : ""}</span>
          </div>)}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 12, borderTop: "1px solid var(--border-subtle)" }}>
          <span style={{ fontSize: 12.5, color: "var(--fg-secondary)" }}>2 of 4 sessions done</span>
          <UI.Badge tone="good">On track</UI.Badge>
        </div>
      </UI.Card>
    </div>

    {/* coach note */}
    <div style={{ padding: "16px 20px 0" }}>
      <UI.Card pad={15} onClick={() => go("c-inbox")} hover>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <UI.Avatar name="Alex Rivera" size={40} color="var(--accent)" />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 700 }}>Coach Alex</div>
            <div style={{ fontSize: 12, color: "var(--fg-secondary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>Cut your Tuesday volume ~20% this week 👍</div>
          </div>
          <Sig.LiveDot tone="accent" />
        </div>
      </UI.Card>
    </div>
  </div>;
}

function ClientWorkout({ go }) {
  const { UI, Icons, METRON } = window;
  const s = METRON.todaySession;
  const [done, setDone] = useStateCA({ "0-0": true, "0-1": true });
  const totalSets = s.exercises.reduce((a, e) => a + e.sets, 0);
  const doneSets = Object.keys(done).length;

  return <div style={{ paddingBottom: 90 }}>
    <div style={{ padding: "8px 20px 14px", position: "sticky", top: 0, background: "var(--bg-base)", zIndex: 5 }}>
      <button onClick={() => go("home")} style={{ border: "none", background: "none", color: "var(--fg-tertiary)", fontSize: 12.5, fontWeight: 600, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 4, padding: 0, marginBottom: 10 }}><Icons.ChevL size={14} /> Home</button>
      <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: "-0.02em" }}>{s.name}</div>
      <div style={{ fontSize: 12, color: "var(--fg-tertiary)", marginTop: 2 }}>{s.program}</div>
      <div style={{ marginTop: 12, height: 8, background: "var(--bg-inset)", borderRadius: 99 }}>
        <div style={{ width: `${(doneSets / totalSets) * 100}%`, height: "100%", background: "var(--accent-grad)", borderRadius: 99, transition: "width 400ms var(--ease-soft)" }} />
      </div>
      <div style={{ fontSize: 11, color: "var(--fg-tertiary)", marginTop: 6, fontWeight: 600 }}>{doneSets} of {totalSets} sets complete</div>
    </div>

    <div style={{ padding: "4px 20px 0", display: "flex", flexDirection: "column", gap: 14 }}>
      {s.exercises.map((ex, ei) => <UI.Card key={ei} pad={0} style={{ overflow: "hidden" }}>
        <div style={{ padding: "14px 16px", display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid var(--border-subtle)" }}>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, letterSpacing: "-0.01em" }}>{ex.name}</div>
            <div style={{ fontSize: 11.5, color: "var(--fg-tertiary)", marginTop: 2 }}>{ex.scheme} · {ex.last}</div>
          </div>
          <UI.Badge tone="accent">{ex.scheme}</UI.Badge>
        </div>
        <div style={{ padding: "6px 10px 10px" }}>
          {Array.from({ length: ex.sets }).map((_, si) => { const key = `${ei}-${si}`; const isDone = done[key]; return <div key={si} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 6px", borderBottom: si < ex.sets - 1 ? "1px solid var(--border-subtle)" : "none" }}>
            <span className="mono" style={{ fontSize: 11, color: "var(--fg-tertiary)", width: 20 }}>{si + 1}</span>
            <div style={{ flex: 1, display: "flex", gap: 8 }}>
              <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 6, padding: "8px 11px", background: "var(--bg-inset)", borderRadius: "var(--r-xs)" }}>
                <span className="tnum" style={{ fontSize: 14, fontWeight: 700 }}>{ex.weight.split(" ")[0]}</span><span style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>kg</span>
              </div>
              <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 6, padding: "8px 11px", background: "var(--bg-inset)", borderRadius: "var(--r-xs)" }}>
                <span className="tnum" style={{ fontSize: 14, fontWeight: 700 }}>{ex.scheme.split("× ")[1]}</span><span style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>reps</span>
              </div>
            </div>
            <button onClick={() => setDone((d) => { const n = { ...d }; if (n[key]) delete n[key]; else n[key] = true; return n; })} style={{ width: 34, height: 34, borderRadius: 99, border: isDone ? "none" : "2px solid var(--border-default)", background: isDone ? "var(--accent)" : "transparent", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0, transition: "all var(--t-fast)" }}>
              {isDone && <Icons.Check size={17} />}
            </button>
          </div>; })}
        </div>
      </UI.Card>)}
    </div>

    <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, padding: "12px 20px 20px", background: "linear-gradient(to top, var(--bg-base) 60%, transparent)" }}>
      <UI.Button full size="lg" onClick={() => go("home")} icon={<Icons.Check size={18} />}>Finish & log session</UI.Button>
    </div>
  </div>;
}

function ClientCheckin({ go }) {
  const { UI, Icons } = window;
  const [step, setStep] = useStateCA(0);
  const [wb, setWb] = useStateCA({ sleep: 4, energy: 3, stress: 3, soreness: 2, mood: 4 });
  const [note, setNote] = useStateCA("");
  const [pain, setPain] = useStateCA(false);
  const fields = [["sleep", "Sleep quality", "😴"], ["energy", "Energy", "⚡"], ["stress", "Stress", "🧠"], ["soreness", "Soreness", "💪"], ["mood", "Mood", "🙂"]];

  if (step === 2) return <div style={{ padding: "40px 24px", textAlign: "center" }}>
    <div className="scaleIn" style={{ width: 80, height: 80, borderRadius: 99, background: "var(--good-soft)", color: "var(--good)", display: "flex", alignItems: "center", justifyContent: "center", margin: "40px auto 0" }}><Icons.Check size={40} /></div>
    <div style={{ fontSize: 22, fontWeight: 700, marginTop: 24, letterSpacing: "-0.02em" }}>Check-in sent!</div>
    <div style={{ fontSize: 13.5, color: "var(--fg-secondary)", marginTop: 8, lineHeight: 1.5, maxWidth: 280, margin: "8px auto 0" }}>Coach Alex will review this and adjust your plan if needed.</div>
    <UI.Button full size="lg" style={{ marginTop: 32 }} onClick={() => go("home")}>Back home</UI.Button>
  </div>;

  return <div style={{ padding: "8px 20px 24px" }}>
    <button onClick={() => go("home")} style={{ border: "none", background: "none", color: "var(--fg-tertiary)", fontSize: 12.5, fontWeight: 600, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 4, padding: 0, marginBottom: 12 }}><Icons.ChevL size={14} /> Home</button>
    <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: "-0.02em" }}>Weekly check-in</div>
    <div style={{ fontSize: 13, color: "var(--fg-secondary)", marginTop: 4, marginBottom: 22 }}>Takes about 60 seconds. Helps Alex coach you better.</div>

    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      {fields.map(([k, label, emoji]) => <div key={k}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
          <span style={{ fontSize: 14, fontWeight: 600 }}>{emoji} {label}</span>
          <span className="tnum" style={{ fontSize: 14, fontWeight: 700, color: "var(--accent)" }}>{wb[k]}/5</span>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {[1, 2, 3, 4, 5].map((n) => <button key={n} onClick={() => setWb((w) => ({ ...w, [k]: n }))} style={{ flex: 1, height: 44, borderRadius: "var(--r-sm)", border: n <= wb[k] ? "none" : "1.5px solid var(--border-default)", background: n <= wb[k] ? "var(--accent)" : "var(--bg-surface)", color: n <= wb[k] ? "#fff" : "var(--fg-tertiary)", fontSize: 14, fontWeight: 700, cursor: "pointer", transition: "all var(--t-fast)" }}>{n}</button>)}
        </div>
      </div>)}

      <div>
        <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 10 }}>Anything hurting?</div>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={() => setPain(false)} style={{ flex: 1, padding: "12px", borderRadius: "var(--r-sm)", border: !pain ? "none" : "1.5px solid var(--border-default)", background: !pain ? "var(--good)" : "var(--bg-surface)", color: !pain ? "#fff" : "var(--fg-secondary)", fontSize: 13.5, fontWeight: 600, cursor: "pointer" }}>All good</button>
          <button onClick={() => setPain(true)} style={{ flex: 1, padding: "12px", borderRadius: "var(--r-sm)", border: pain ? "none" : "1.5px solid var(--border-default)", background: pain ? "var(--warn)" : "var(--bg-surface)", color: pain ? "#fff" : "var(--fg-secondary)", fontSize: 13.5, fontWeight: 600, cursor: "pointer" }}>Something hurts</button>
        </div>
      </div>

      <div>
        <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 10 }}>Note to your coach <span style={{ color: "var(--fg-tertiary)", fontWeight: 400 }}>(optional)</span></div>
        <textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="How did this week feel?" rows={3} style={{ width: "100%", border: "1.5px solid var(--border-default)", borderRadius: "var(--r-sm)", padding: "12px 14px", fontSize: 13.5, background: "var(--bg-surface)", outline: "none", resize: "none", fontFamily: "inherit" }} />
      </div>

      <UI.Button full size="lg" onClick={() => setStep(2)}>Submit check-in</UI.Button>
    </div>
  </div>;
}

function ClientProgress({ go }) {
  const { UI, Charts, Icons, METRON } = window;
  const me = METRON.me;
  const [metric, setMetric] = useStateCA("squat");
  const series = { squat: me.squatSeries, bench: me.benchSeries, dead: me.deadSeries, bw: me.bwSeries }[metric];
  const unit = metric === "bw" ? "kg" : "kg";

  return <div style={{ padding: "8px 20px 24px" }}>
    <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: "-0.02em", marginBottom: 4 }}>Your progress</div>
    <div style={{ fontSize: 13, color: "var(--fg-secondary)", marginBottom: 18 }}>8 weeks in · Hypertrophy block</div>

    {/* PR cards */}
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 20 }}>
      {[["Squat", "183", "+11%", "var(--d-strength)"], ["Bench", "122", "+5%", "var(--d-running)"], ["Deadlift", "210", "+5%", "var(--d-functional)"]].map(([n, v, g, c]) => <div key={n} style={{ padding: "14px 12px", background: "var(--bg-surface)", border: "1px solid var(--border-subtle)", borderRadius: "var(--r-md)", boxShadow: "var(--sh-xs)" }}>
        <div style={{ fontSize: 11, color: "var(--fg-tertiary)", fontWeight: 600 }}>{n}</div>
        <div className="tnum" style={{ fontSize: 22, fontWeight: 700, letterSpacing: "-0.03em", marginTop: 2 }}>{v}<span style={{ fontSize: 10, color: "var(--fg-tertiary)", marginLeft: 1 }}>kg</span></div>
        <div style={{ fontSize: 11, color: "var(--good)", fontWeight: 700, marginTop: 2 }}>↑ {g}</div>
      </div>)}
    </div>

    {/* metric chart */}
    <div style={{ marginBottom: 18 }}>
      <div style={{ display: "flex", gap: 6, marginBottom: 12, overflowX: "auto" }}>
        {[["squat", "Squat"], ["bench", "Bench"], ["dead", "Deadlift"], ["bw", "Bodyweight"]].map(([id, l]) => <UI.Chip key={id} active={metric === id} onClick={() => setMetric(id)}>{l}</UI.Chip>)}
      </div>
      <Charts.ChartCard q={`${metric === "bw" ? "Bodyweight" : { squat: "Squat", bench: "Bench", dead: "Deadlift" }[metric]} over time`} tone="good"
        conclusion={`${metric === "bw" ? "Down 2.4kg" : `Up ${(((series[series.length - 1] - series[0]) / series[0]) * 100).toFixed(0)}%`} over the block — nice work.`}
        source="From your logged sessions">
        <Charts.AreaTrend data={series} color={metric === "bw" ? "var(--d-strength)" : "var(--accent)"} height={170} labels={["W1", "W4", "W8"]} yfmt={(v) => v.toFixed(0)} />
      </Charts.ChartCard>
    </div>

    {/* goal */}
    <UI.Card pad={16} style={{ marginBottom: 16 }}>
      <UI.SectionHead>Goal: Squat 150kg</UI.SectionHead>
      <Charts.Bullet start={165} now={183} goal={200} fmt={(v) => `${v}kg`} />
      <div style={{ fontSize: 12, color: "var(--fg-secondary)", marginTop: 14, textAlign: "center" }}>You're <b style={{ color: "var(--accent)" }}>92%</b> of the way to your next milestone 🎯</div>
    </UI.Card>

    {/* achievements */}
    <UI.SectionHead>Recent achievements</UI.SectionHead>
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {[["Squat PR", "183kg estimated 1RM", "Trophy", "var(--warn)"], ["12-day streak", "Longest yet!", "Flame", "var(--d-strength)"], ["8 weeks consistent", "96% adherence", "CheckCircle", "var(--good)"]].map(([t, d, ic, col]) => { const I = Icons[ic]; return <UI.Card key={t} pad={14}>
        <div style={{ display: "flex", alignItems: "center", gap: 13 }}>
          <span style={{ width: 40, height: 40, borderRadius: 99, background: `color-mix(in srgb, ${col} 15%, var(--bg-surface))`, color: col, display: "flex", alignItems: "center", justifyContent: "center" }}><I size={20} /></span>
          <div style={{ flex: 1 }}><div style={{ fontSize: 14, fontWeight: 700 }}>{t}</div><div style={{ fontSize: 12, color: "var(--fg-tertiary)" }}>{d}</div></div>
        </div>
      </UI.Card>; })}
    </div>
  </div>;
}

function ClientInbox({ go }) {
  const { UI, Icons, METRON } = window;
  const [draft, setDraft] = useStateCA("");
  const [msgs, setMsgs] = useStateCA([
    { me: false, text: "Morning! How did the squats feel after the deload note?", time: "8:02am" },
    { me: true, text: "Much better — knee felt fine today, thanks!", time: "9:15am" },
    { me: false, text: "Great. Let's keep Tuesday lighter this week 👍", time: "9:20am" },
  ]);
  const send = () => { if (!draft.trim()) return; setMsgs((m) => [...m, { me: true, text: draft, time: "now" }]); setDraft(""); };
  return <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
    <div style={{ padding: "10px 20px 14px", borderBottom: "1px solid var(--border-subtle)", display: "flex", alignItems: "center", gap: 12 }}>
      <UI.Avatar name="Alex Rivera" size={40} color="var(--accent)" />
      <div><div style={{ fontSize: 15, fontWeight: 700 }}>Coach Alex</div><div style={{ fontSize: 11.5, color: "var(--good)", fontWeight: 600 }}>● Online</div></div>
    </div>
    <div style={{ flex: 1, overflowY: "auto", padding: "18px 20px", display: "flex", flexDirection: "column", gap: 10 }}>
      {msgs.map((m, i) => <div key={i} className="fade" style={{ alignSelf: m.me ? "flex-end" : "flex-start", maxWidth: "78%" }}>
        <div style={{ padding: "10px 14px", borderRadius: m.me ? "16px 16px 4px 16px" : "16px 16px 16px 4px", background: m.me ? "var(--accent)" : "var(--bg-surface)", color: m.me ? "#fff" : "var(--fg-primary)", fontSize: 13.5, lineHeight: 1.45, border: m.me ? "none" : "1px solid var(--border-subtle)", boxShadow: "var(--sh-xs)" }}>{m.text}</div>
        <div style={{ fontSize: 10, color: "var(--fg-tertiary)", marginTop: 4, textAlign: m.me ? "right" : "left" }}>{m.time}</div>
      </div>)}
    </div>
    <div style={{ padding: "10px 16px 16px", borderTop: "1px solid var(--border-subtle)", display: "flex", gap: 9, alignItems: "center" }}>
      <input value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="Message Alex…" style={{ flex: 1, border: "1px solid var(--border-default)", borderRadius: 99, padding: "11px 16px", fontSize: 13.5, background: "var(--bg-inset)", outline: "none" }} />
      <UI.IconBtn size={42} onClick={send} active><Icons.Send size={18} /></UI.IconBtn>
    </div>
  </div>;
}

window.ClientScreens = { ClientHome, ClientWorkout, ClientCheckin, ClientProgress, ClientInbox };
