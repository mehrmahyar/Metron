// Metron — Client portal mobile screens
// Focus: motivational progress framing per Doc 13. No risk language, no pillars.

function ClientBottomNav({ active = "home", onChange }) {
  const tabs = [
    { id: "home", label: "Home", Icon: window.IcHome },
    { id: "workout", label: "Workout", Icon: window.IcDumbbell },
    { id: "progress", label: "Progress", Icon: window.IcTrendUp },
    { id: "checkin", label: "Check-In", Icon: window.IcClipboard },
    { id: "inbox", label: "Inbox", Icon: window.IcMessage },
  ];
  return (
    <nav className="bottomnav" style={{ "--tabs": 5 }}>
      {tabs.map(({ id, label, Icon }) => (
        <div key={id} className={`bottomnav-item ${active === id ? "active" : ""}`} onClick={() => onChange?.(id)}>
          <Icon size={22} />
          <span>{label}</span>
        </div>
      ))}
    </nav>
  );
}

// ─────────────────────────────────────────────────────────────
// SCREEN — Client Home
function ClientHome() {
  return (
    <div className="screen metron-app" style={{ paddingTop: 50 }}>
      {/* Header */}
      <div className="topbar">
        <div>
          <div style={{ fontSize: 11, color: "var(--fg-secondary)", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 500 }}>Monday, May 18</div>
          <div style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.025em", marginTop: 2 }}>Good morning, Sarah.</div>
        </div>
        <div style={{ width: 36, height: 36, borderRadius: 99, background: "var(--bg-inset)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <window.IcMenu size={18} />
        </div>
      </div>

      {/* Today's workout card */}
      <div style={{ padding: "0 16px 14px" }}>
        <div style={{
          background: "var(--fg-primary)",
          color: "white",
          borderRadius: 16,
          padding: 18,
          position: "relative",
          overflow: "hidden",
        }}>
          <div style={{
            position: "absolute", top: -40, right: -40,
            width: 180, height: 180,
            borderRadius: 99,
            background: "radial-gradient(circle, var(--accent-primary) 0%, transparent 65%)",
            opacity: 0.55,
          }} />
          <div style={{ position: "relative" }}>
            <div style={{ fontSize: 11, opacity: 0.6, textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 500 }}>Today · Lower body</div>
            <div style={{ fontSize: 24, fontWeight: 600, letterSpacing: "-0.02em", marginTop: 6 }}>Squat day</div>
            <div style={{ fontSize: 13, opacity: 0.7, marginTop: 4 }}>5 exercises · ~55 minutes</div>

            {/* Exercise preview */}
            <div style={{ marginTop: 18, display: "flex", flexDirection: "column", gap: 8 }}>
              {[
                { n: "Back squat", s: "4 × 5 @ 78%", note: "144 kg" },
                { n: "Romanian deadlift", s: "3 × 8", note: "RPE 7" },
                { n: "Walking lunge", s: "3 × 10/side", note: "DB 20kg" },
                { n: "Hanging leg raise", s: "3 × 12", note: "" },
                { n: "Calf raise", s: "3 × 15", note: "" },
              ].map((e, i) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: i < 4 ? "1px solid rgba(255,255,255,0.08)" : "none" }}>
                  <div style={{ display: "flex", flexDirection: "column" }}>
                    <span style={{ fontSize: 14, fontWeight: 500 }}>{e.n}</span>
                    <span style={{ fontSize: 11, opacity: 0.55, marginTop: 1 }} className="tab-num">{e.s}</span>
                  </div>
                  <span style={{ fontSize: 12, opacity: 0.7, fontFamily: "var(--font-mono)" }}>{e.note}</span>
                </div>
              ))}
            </div>

            <button className="btn" style={{ marginTop: 16, width: "100%", background: "var(--accent-primary)", color: "white", padding: 14, fontSize: 15, fontWeight: 500 }}>
              <window.IcPlay size={16} /> Start session
            </button>
          </div>
        </div>
      </div>

      {/* Check-in due */}
      <div style={{ padding: "0 16px 14px" }}>
        <div style={{
          background: "var(--bg-surface)",
          border: "1px solid var(--border-subtle)",
          borderRadius: 12, padding: 14,
          display: "flex", alignItems: "center", gap: 12,
        }}>
          <div style={{ width: 40, height: 40, borderRadius: 10, background: "rgba(42,111,107,0.1)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--accent-primary)" }}>
            <window.IcClipboard size={20} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 14, fontWeight: 500 }}>Weekly check-in due</div>
            <div style={{ fontSize: 12, color: "var(--fg-tertiary)", marginTop: 1 }}>Takes about 3 minutes</div>
          </div>
          <window.IcChevR size={18} style={{ color: "var(--fg-tertiary)" }} />
        </div>
      </div>

      {/* Coach message */}
      <div className="section-label">From Alex</div>
      <div style={{ padding: "0 16px 14px" }}>
        <div className="card" style={{ padding: 14 }}>
          <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
            <window.Avatar name="Alex Chen" size={32} color="#5B5BB3" />
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
                <span style={{ fontSize: 13, fontWeight: 500 }}>Alex Chen</span>
                <span style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>· Coach · 2h</span>
              </div>
              <div style={{ fontSize: 13, color: "var(--fg-secondary)", marginTop: 4, lineHeight: 1.55 }}>
                Great work on Friday — that 180 felt clean. Let's take it easier today and let the knee settle. Looking forward to your check-in.
              </div>
              <div style={{ marginTop: 10, display: "flex", gap: 6 }}>
                <span style={{ padding: "4px 10px", borderRadius: 99, background: "var(--bg-inset)", fontSize: 11, fontWeight: 500 }}>Reply</span>
                <span style={{ padding: "4px 10px", borderRadius: 99, background: "var(--bg-inset)", fontSize: 11, fontWeight: 500, color: "var(--fg-secondary)" }}>👍 Thanks</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Block progress */}
      <div className="section-label">Block progress</div>
      <div style={{ padding: "0 16px 16px" }}>
        <div className="card" style={{ padding: 14 }}>
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
            <span style={{ fontSize: 13, fontWeight: 500 }}>Hypertrophy block</span>
            <span style={{ fontSize: 12, color: "var(--fg-tertiary)" }} className="tab-num">Week 4 of 8</span>
          </div>
          <div style={{ marginTop: 12, display: "grid", gridTemplateColumns: "repeat(8, 1fr)", gap: 4 }}>
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} style={{
                height: 6, borderRadius: 99,
                background: i < 4 ? "var(--accent-primary)" : "var(--bg-inset)",
              }} />
            ))}
          </div>
          <div style={{ fontSize: 11, color: "var(--fg-tertiary)", marginTop: 10 }}>Halfway there — keep going.</div>
        </div>
      </div>

      <div style={{ height: 80 }} />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SCREEN — Client Progress (4 visuals)
function ClientProgress() {
  // Stronger squat 12-wk trend
  const sq = [165, 167, 168, 170, 172, 174, 176, 178, 180, 181, 182, 183];
  const w = 320, h = 100, pad = { l: 8, r: 8, t: 12, b: 8 };
  const min = 160, max = 188;
  const xs = sq.map((_, i) => pad.l + (i * (w - pad.l - pad.r)) / (sq.length - 1));
  const y = (v) => pad.t + ((max - v) / (max - min)) * (h - pad.t - pad.b);
  const d = sq.map((v, i) => `${i === 0 ? "M" : "L"}${xs[i].toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
  const areaD = `${d} L${xs[xs.length - 1]} ${h - pad.b} L${xs[0]} ${h - pad.b} Z`;

  return (
    <div className="screen metron-app" style={{ paddingTop: 50 }}>
      <div className="topbar">
        <div>
          <div style={{ fontSize: 11, color: "var(--fg-secondary)", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 500 }}>Your progress</div>
          <div className="topbar-title">Eight strong weeks.</div>
        </div>
        <div style={{ width: 36, height: 36, borderRadius: 99, background: "var(--bg-inset)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <window.IcMore size={18} />
        </div>
      </div>

      {/* Hero: getting stronger */}
      <div style={{ padding: "0 16px 14px" }}>
        <div style={{
          background: "var(--bg-surface)",
          border: "1px solid var(--border-subtle)",
          borderRadius: 16, padding: "18px 18px 12px",
          overflow: "hidden",
        }}>
          <div style={{ fontSize: 12, color: "var(--accent-primary)", fontWeight: 600, letterSpacing: "0.02em", textTransform: "uppercase" }}>You're getting stronger</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginTop: 6 }}>
            <span className="tab-num" style={{ fontSize: 36, fontWeight: 600, letterSpacing: "-0.02em", lineHeight: 1 }}>+8%</span>
            <span style={{ fontSize: 13, color: "var(--fg-secondary)" }}>on squat · 8 weeks</span>
          </div>
          <div style={{ marginTop: 14, marginLeft: -10, marginRight: -10 }}>
            <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={h} style={{ display: "block" }}>
              <defs>
                <linearGradient id="strongerGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--accent-primary)" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="var(--accent-primary)" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d={areaD} fill="url(#strongerGrad)" />
              <path d={d} fill="none" stroke="var(--accent-primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              {/* PR markers */}
              {[1, 3, 5, 7, 9, 11].map(i => (
                <g key={i}>
                  <circle cx={xs[i]} cy={y(sq[i])} r="3" fill="var(--bg-surface)" stroke="var(--accent-primary)" strokeWidth="2" />
                </g>
              ))}
              {/* last point pulse */}
              <circle cx={xs[xs.length - 1]} cy={y(sq[sq.length - 1])} r="5" fill="var(--accent-primary)" stroke="var(--bg-surface)" strokeWidth="2.5" />
            </svg>
          </div>
          <div style={{ fontSize: 13, color: "var(--fg-primary)", fontWeight: 500, lineHeight: 1.5, marginTop: 6 }}>
            Squat went from 170 to 183 kg. Strong work.
          </div>
        </div>
      </div>

      {/* Lift cards */}
      <div className="section-label">Lifts</div>
      <div style={{ padding: "0 16px 14px", display: "flex", flexDirection: "column", gap: 8 }}>
        {[
          { n: "Back squat", v: "183", b: "170", color: "var(--accent-primary)", d: [170, 172, 174, 176, 178, 180, 182, 183] },
          { n: "Bench press", v: "122.5", b: "117", color: "#8B5A2B", d: [117, 118, 119, 120, 121, 121, 122, 122.5] },
          { n: "Deadlift", v: "210", b: "200", color: "#5B5BB3", d: [200, 202, 204, 206, 208, 209, 210, 210] },
        ].map((lift, i) => (
          <div key={i} style={{
            background: "var(--bg-surface)",
            border: "1px solid var(--border-subtle)",
            borderRadius: 12, padding: 14,
            display: "flex", alignItems: "center", gap: 12,
          }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 500 }}>{lift.n}</div>
              <div style={{ marginTop: 4, display: "flex", alignItems: "baseline", gap: 6 }}>
                <span className="tab-num" style={{ fontSize: 22, fontWeight: 600, letterSpacing: "-0.02em" }}>{lift.v}<span style={{ fontSize: 11, color: "var(--fg-tertiary)", fontWeight: 500, marginLeft: 2 }}>kg</span></span>
                <span style={{ fontSize: 11, color: "var(--status-good)", fontWeight: 600 }} className="tab-num">+{(parseFloat(lift.v) - parseFloat(lift.b)).toFixed(1)}</span>
              </div>
            </div>
            <window.Sparkline data={lift.d} color={lift.color} width={80} height={40} fill />
          </div>
        ))}
      </div>

      {/* Body weight */}
      <div className="section-label">Bodyweight</div>
      <div style={{ padding: "0 16px 14px" }}>
        <div className="card" style={{ padding: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <div>
              <div style={{ fontSize: 12, color: "var(--fg-tertiary)" }}>7-day average</div>
              <div className="tab-num" style={{ fontSize: 22, fontWeight: 600, letterSpacing: "-0.02em", marginTop: 2 }}>70.0 kg</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 11, color: "var(--status-good)", fontWeight: 600 }} className="tab-num">−2.4 kg</div>
              <div style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>over 8 weeks</div>
            </div>
          </div>
          {/* Goal progress bar */}
          <div style={{ marginTop: 14, position: "relative", height: 28 }}>
            <div style={{ position: "absolute", inset: "11px 0", background: "var(--bg-inset)", borderRadius: 99 }} />
            <div style={{ position: "absolute", inset: "11px 0", width: "62%", background: "linear-gradient(90deg, var(--accent-primary), var(--accent-primary-hover))", borderRadius: 99 }} />
            <div style={{ position: "absolute", left: "62%", top: 0, bottom: 0, width: 12, height: 28, transform: "translateX(-50%)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ width: 14, height: 14, borderRadius: 99, background: "var(--bg-surface)", border: "2.5px solid var(--accent-primary)", boxShadow: "0 1px 3px rgba(0,0,0,0.2)" }} />
            </div>
            <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: 2, background: "var(--border-strong)" }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6, fontSize: 11, color: "var(--fg-tertiary)" }} className="tab-num">
            <span>Start 72.4</span><span>Now 70.0</span><span>Goal 68.5</span>
          </div>
          <div style={{ fontSize: 13, fontWeight: 500, marginTop: 10 }}>Down 2.4 kg — on pace for your goal.</div>
        </div>
      </div>

      {/* Milestones */}
      <div className="section-label">Milestones</div>
      <div style={{ padding: "0 16px 20px", display: "flex", flexDirection: "column", gap: 8 }}>
        {[
          { icon: "trophy", title: "New squat best: 183 kg", sub: "May 16 · 13kg over your starting set" },
          { icon: "flame", title: "14-session streak", sub: "Longest streak yet" },
          { icon: "target", title: "Halfway through Hypertrophy", sub: "4 weeks done · 4 to go" },
          { icon: "check", title: "Four weeks of consistent check-ins", sub: "Apr 21 → May 12" },
        ].map((m, i) => {
          const iconMap = {
            trophy: { c: "#C99A2B", bg: "rgba(201, 154, 43, 0.14)", I: window.IcTrophy },
            flame: { c: "#D45530", bg: "rgba(212, 85, 48, 0.12)", I: window.IcFlame },
            target: { c: "var(--accent-primary)", bg: "rgba(42,111,107,0.12)", I: window.IcTarget },
            check: { c: "var(--status-good)", bg: "var(--status-good-subtle)", I: window.IcCheck },
          }[m.icon];
          const I = iconMap.I;
          return (
            <div key={i} style={{
              background: "var(--bg-surface)",
              border: "1px solid var(--border-subtle)",
              borderRadius: 12, padding: 12,
              display: "flex", alignItems: "center", gap: 12,
            }}>
              <div style={{ width: 36, height: 36, borderRadius: 8, background: iconMap.bg, color: iconMap.c, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <I size={18} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 500 }}>{m.title}</div>
                <div style={{ fontSize: 11, color: "var(--fg-tertiary)", marginTop: 1 }}>{m.sub}</div>
              </div>
              <window.IcChevR size={16} style={{ color: "var(--fg-tertiary)" }} />
            </div>
          );
        })}
      </div>

      <div style={{ height: 80 }} />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SCREEN — Client Workout (active logger)
function ClientWorkout() {
  return (
    <div className="screen metron-app" style={{ paddingTop: 50 }}>
      {/* Header */}
      <div style={{ padding: "0 16px 10px", display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{ width: 32, height: 32, borderRadius: 99, background: "var(--bg-inset)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <window.IcChevL size={18} />
        </div>
        <div style={{ flex: 1, textAlign: "center" }}>
          <div style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>Lower · Squat day</div>
          <div className="tab-num mono" style={{ fontSize: 14, fontWeight: 600, letterSpacing: "-0.01em" }}>00:18:42</div>
        </div>
        <div style={{ width: 32, height: 32, borderRadius: 99, background: "var(--bg-inset)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <window.IcPause size={16} />
        </div>
      </div>

      {/* Progress dots */}
      <div style={{ padding: "0 20px 16px", display: "flex", gap: 4 }}>
        {[1, 1, 0, 0, 0].map((d, i) => (
          <div key={i} style={{ flex: 1, height: 3, borderRadius: 99, background: d ? "var(--accent-primary)" : "var(--bg-inset)" }} />
        ))}
      </div>

      {/* Current exercise hero */}
      <div style={{ padding: "0 20px 16px" }}>
        <div style={{ fontSize: 11, color: "var(--fg-tertiary)", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 500 }}>Exercise 3 of 5</div>
        <div style={{ fontSize: 26, fontWeight: 600, letterSpacing: "-0.02em", marginTop: 4 }}>Walking lunge</div>
        <div style={{ fontSize: 13, color: "var(--fg-secondary)", marginTop: 2 }}>3 sets × 10 reps per side · RPE 7</div>

        {/* Last-time hint */}
        <div style={{
          marginTop: 12, padding: "10px 12px",
          background: "var(--bg-inset)", borderRadius: 8,
          display: "flex", alignItems: "center", gap: 10,
          fontSize: 12, color: "var(--fg-secondary)",
        }}>
          <window.IcClock size={14} />
          <span>Last time: <span style={{ color: "var(--fg-primary)", fontWeight: 500 }} className="tab-num">3 × 10 @ 18 kg</span> · felt RPE 7</span>
        </div>
      </div>

      {/* Set rows */}
      <div style={{ padding: "0 16px 8px" }}>
        <div className="card" style={{ padding: "4px 14px" }}>
          <SetRow num={1} reps={10} load={20} rpe={7} done />
          <SetRow num={2} reps={10} load={20} rpe={7} done active />
          <SetRow num={3} reps={10} load={20} rpe="-" done={false} />
        </div>
      </div>

      {/* Rest timer */}
      <div style={{ padding: "10px 16px 12px" }}>
        <div style={{
          background: "var(--accent-primary)", color: "white",
          borderRadius: 12, padding: 14,
          display: "flex", alignItems: "center", justifyContent: "space-between",
        }}>
          <div>
            <div style={{ fontSize: 11, opacity: 0.7, textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 500 }}>Rest</div>
            <div className="tab-num mono" style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.02em", marginTop: 2 }}>01:18</div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <CircleBtn><window.IcMinus size={14} /></CircleBtn>
            <CircleBtn><window.IcPlus size={14} /></CircleBtn>
            <CircleBtn solid><window.IcCheck size={14} /></CircleBtn>
          </div>
        </div>
      </div>

      {/* Substitute / Skip / Note */}
      <div style={{ padding: "0 16px 14px", display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
        <SmallBtn icon={window.IcRefresh}>Sub</SmallBtn>
        <SmallBtn icon={window.IcX}>Skip</SmallBtn>
        <SmallBtn icon={window.IcMessage}>Note</SmallBtn>
      </div>

      {/* Up next */}
      <div className="section-label">Up next</div>
      <div style={{ padding: "0 16px 16px", display: "flex", flexDirection: "column", gap: 6 }}>
        {[
          { n: "Hanging leg raise", s: "3 × 12" },
          { n: "Calf raise", s: "3 × 15" },
        ].map((e, i) => (
          <div key={i} style={{
            display: "flex", justifyContent: "space-between", alignItems: "center",
            padding: "12px 14px",
            background: "var(--bg-surface)",
            border: "1px solid var(--border-subtle)",
            borderRadius: 8,
          }}>
            <span style={{ fontSize: 13, color: "var(--fg-secondary)" }}>{e.n}</span>
            <span className="tab-num" style={{ fontSize: 12, color: "var(--fg-tertiary)" }}>{e.s}</span>
          </div>
        ))}
      </div>

      <div style={{ height: 80 }} />
    </div>
  );
}

function SetRow({ num, reps, load, rpe, done, active }) {
  return (
    <div className={`set-row ${done ? "done" : ""}`} style={active ? { background: "rgba(42,111,107,0.04)", borderRadius: 8, paddingLeft: 8, paddingRight: 8 } : {}}>
      <div className="num">{num}</div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <span className="field">{reps}</span>
        <span className="field-sub">reps</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <span className="field">{load}<span style={{ fontSize: 10, color: "var(--fg-tertiary)", marginLeft: 2 }}>kg</span></span>
        <span className="field-sub">load</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <span className="field" style={{ color: rpe === "-" ? "var(--fg-tertiary)" : undefined }}>{rpe}</span>
        <span className="field-sub">rpe</span>
      </div>
      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <div className={`tap-circle ${done ? "done" : ""}`}>
          {done && <window.IcCheck size={16} />}
        </div>
      </div>
    </div>
  );
}

function CircleBtn({ children, solid }) {
  return (
    <div style={{
      width: 34, height: 34, borderRadius: 99,
      background: solid ? "white" : "rgba(255,255,255,0.15)",
      color: solid ? "var(--accent-primary)" : "white",
      display: "flex", alignItems: "center", justifyContent: "center",
    }}>{children}</div>
  );
}

function SmallBtn({ icon: Icon, children }) {
  return (
    <div style={{
      padding: "10px 8px",
      background: "var(--bg-surface)",
      border: "1px solid var(--border-subtle)",
      borderRadius: 8,
      display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
      fontSize: 11, color: "var(--fg-secondary)", fontWeight: 500,
    }}>
      <Icon size={16} />
      {children}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SCREEN — Client Check-in
function ClientCheckin() {
  const [vals, setVals] = React.useState({ sleep: 4, energy: 3, stress: 3, soreness: 2, mood: 4 });

  return (
    <div className="screen metron-app" style={{ paddingTop: 50 }}>
      <div className="topbar">
        <div>
          <div style={{ fontSize: 11, color: "var(--fg-secondary)", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 500 }}>Weekly check-in</div>
          <div className="topbar-title">How's the week been?</div>
          <div className="topbar-sub">Auto-saved · 14:32</div>
        </div>
        <div style={{ width: 36, height: 36, borderRadius: 99, background: "var(--bg-inset)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <window.IcX size={18} />
        </div>
      </div>

      {/* Progress */}
      <div style={{ padding: "0 20px 14px", display: "flex", gap: 4 }}>
        {[1, 1, 1, 0, 0].map((d, i) => (
          <div key={i} style={{ flex: 1, height: 3, borderRadius: 99, background: d ? "var(--accent-primary)" : "var(--bg-inset)" }} />
        ))}
      </div>

      <div className="section-label">Wellbeing</div>
      <div style={{ padding: "0 16px 14px" }}>
        <div className="card" style={{ padding: 16 }}>
          {[
            ["sleep", "Sleep quality", "Poor", "Great"],
            ["energy", "Energy", "Wiped", "Buzzing"],
            ["stress", "Stress", "Calm", "Tense"],
            ["soreness", "Soreness", "Fresh", "Sore"],
            ["mood", "Mood", "Low", "High"],
          ].map(([k, label, lo, hi], i) => (
            <div key={k} style={{ marginBottom: i < 4 ? 18 : 0 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 8 }}>
                <span style={{ fontSize: 13, fontWeight: 500 }}>{label}</span>
                <span className="tab-num mono" style={{ fontSize: 14, fontWeight: 600, color: "var(--accent-primary)" }}>{vals[k]}/5</span>
              </div>
              {/* 5-segment slider */}
              <div style={{ display: "flex", gap: 4 }}>
                {[1, 2, 3, 4, 5].map(n => (
                  <div key={n}
                    onClick={() => setVals({ ...vals, [k]: n })}
                    style={{
                      flex: 1, height: 32, borderRadius: 6,
                      background: n <= vals[k] ? "var(--accent-primary)" : "var(--bg-inset)",
                      opacity: n <= vals[k] ? 0.4 + (n / 10) : 1,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 11, fontWeight: 600,
                      color: n <= vals[k] ? "white" : "var(--fg-tertiary)",
                      cursor: "pointer",
                    }}>{n}</div>
                ))}
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4, fontSize: 10, color: "var(--fg-tertiary)" }}>
                <span>{lo}</span><span>{hi}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Pain Y/N */}
      <div className="section-label">Pain or discomfort</div>
      <div style={{ padding: "0 16px 14px" }}>
        <div className="card" style={{ padding: 14 }}>
          <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
            <div style={{ flex: 1, padding: 12, borderRadius: 8, background: "var(--bg-inset)", textAlign: "center", fontSize: 13, color: "var(--fg-tertiary)", fontWeight: 500 }}>None</div>
            <div style={{ flex: 1, padding: 12, borderRadius: 8, background: "var(--status-warn-subtle)", textAlign: "center", fontSize: 13, color: "var(--status-warn)", fontWeight: 600, border: "1.5px solid var(--status-warn)" }}>A little</div>
            <div style={{ flex: 1, padding: 12, borderRadius: 8, background: "var(--bg-inset)", textAlign: "center", fontSize: 13, color: "var(--fg-tertiary)", fontWeight: 500 }}>A lot</div>
          </div>
          <div style={{
            padding: "12px 14px",
            background: "var(--bg-inset)",
            borderRadius: 8,
            fontSize: 13, color: "var(--fg-secondary)",
            fontStyle: "italic",
          }}>"Left knee, twinge on the last squat set. 3/10."</div>
        </div>
      </div>

      <div style={{ padding: "0 16px 20px" }}>
        <button className="btn btn-primary" style={{ width: "100%", padding: 14 }}>Continue → Training summary</button>
      </div>

      <div style={{ height: 80 }} />
    </div>
  );
}

Object.assign(window, {
  ClientBottomNav, ClientHome, ClientProgress, ClientWorkout, ClientCheckin,
});
