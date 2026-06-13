// Metron — Client profile extras + Client portal extras + Onboarding
// Screens: Profile Program tab · History timeline · Notes · Invite Client
//          Client Inbox · Workout History · Sign-in · Coach onboarding · Accept invite

// ─────────────────────────────────────────────────────────────
// COACH — Client Profile · Program tab (planned vs actual session list)
function ProfileProgram() {
  const sessions = [
    { d: "Mon 5/18", n: "Lower 1", status: "today", sub: "Today · Sarah's session @ 08:00" },
    { d: "Sun 5/17", n: "Lower 2", status: "complete", sub: "Logged · 47 min · sRPE 8" },
    { d: "Fri 5/15", n: "Upper", status: "complete", sub: "Logged · 52 min · sRPE 7.5" },
    { d: "Wed 5/13", n: "Lower 1", status: "complete", pr: true, sub: "Logged · PR squat 183 kg" },
    { d: "Mon 5/11", n: "Lower 2", status: "skipped", sub: "Skipped · 'travel'" },
    { d: "Fri 5/8", n: "Upper", status: "complete", sub: "Logged · 50 min · sRPE 8" },
  ];

  return (
    <div className="screen metron-app">
      <window.TopHeader
        crumbs="Clients / Sarah Jones"
        right={<window.IconPill><window.IcMore size={18} /></window.IconPill>}
      />

      <div style={{ padding: "0 20px 12px" }}>
        <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: "-0.02em" }}>Hypertrophy block</div>
        <div style={{ fontSize: 12, color: "var(--fg-secondary)", marginTop: 2 }}>Wk 4 of 8 · started Apr 22 · v2 assigned</div>
      </div>

      {/* Profile tabs */}
      <div style={{ padding: "0 20px 6px", display: "flex", gap: 18, borderBottom: "1px solid var(--border-subtle)" }}>
        {["Overview", "Program", "Analytics", "Body", "History"].map((t, i) => (
          <div key={t} style={{
            padding: "10px 0",
            fontSize: 13, fontWeight: 500,
            color: i === 1 ? "var(--fg-primary)" : "var(--fg-tertiary)",
            borderBottom: i === 1 ? "2px solid var(--accent-primary)" : "2px solid transparent",
            marginBottom: -1,
          }}>{t}</div>
        ))}
      </div>

      {/* Block progress */}
      <window.SectionLabel>Block progress</window.SectionLabel>
      <div style={{ padding: "0 16px 14px" }}>
        <div className="card" style={{ padding: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <span style={{ fontSize: 13, fontWeight: 500 }}>11 of 24 sessions complete</span>
            <span className="tab-num" style={{ fontSize: 12, color: "var(--fg-tertiary)" }}>46%</span>
          </div>
          <div style={{ marginTop: 10, display: "grid", gridTemplateColumns: "repeat(24, 1fr)", gap: 2 }}>
            {Array.from({ length: 24 }).map((_, i) => {
              const state = i < 11 ? (i === 4 ? "skip" : (i === 9 ? "pr" : "ok")) : i === 11 ? "today" : "future";
              const color = {
                ok: "var(--accent-primary)",
                pr: "#C99A2B",
                skip: "var(--status-risk-subtle)",
                today: "var(--fg-primary)",
                future: "var(--bg-inset)",
              }[state];
              return <div key={i} style={{ height: 14, borderRadius: 2, background: color }} />;
            })}
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 10, fontSize: 10, color: "var(--fg-tertiary)" }}>
            <span><span className="dot" style={{ background: "var(--accent-primary)" }} /> Done</span>
            <span><span className="dot" style={{ background: "#C99A2B" }} /> PR</span>
            <span><span className="dot" style={{ background: "var(--status-risk-subtle)" }} /> Skipped</span>
            <span><span className="dot" style={{ background: "var(--fg-primary)" }} /> Today</span>
          </div>
        </div>
      </div>

      {/* Sessions list */}
      <window.SectionLabel action="Filter">Recent sessions</window.SectionLabel>
      <div style={{ padding: "0 16px 14px", display: "flex", flexDirection: "column", gap: 6 }}>
        {sessions.map((s, i) => {
          const map = {
            today: { c: "var(--fg-primary)", icon: window.IcClock, label: "Today" },
            complete: { c: "var(--status-good)", icon: window.IcCheck, label: "Done" },
            skipped: { c: "var(--status-risk)", icon: window.IcX, label: "Skip" },
          }[s.status];
          return (
            <div key={i} style={{
              background: "var(--bg-surface)", border: "1px solid var(--border-subtle)",
              borderRadius: 10, padding: "12px 14px",
              display: "flex", alignItems: "center", gap: 12,
            }}>
              <div style={{
                width: 36, height: 36, borderRadius: 8,
                background: s.status === "today" ? "var(--fg-primary)" : "var(--bg-inset)",
                color: s.status === "today" ? "white" : map.c,
                display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
              }}>
                <map.icon size={16} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ fontSize: 13, fontWeight: 500 }}>{s.n}</span>
                  {s.pr && <span className="badge" style={{ background: "rgba(201,154,43,0.14)", color: "#C99A2B" }}>PR</span>}
                </div>
                <div style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>{s.d} · {s.sub}</div>
              </div>
              <window.IcChevR size={16} style={{ color: "var(--fg-tertiary)" }} />
            </div>
          );
        })}
      </div>

      <div style={{ padding: "0 16px 16px" }}>
        <button className="btn btn-secondary" style={{ width: "100%" }}>View planned vs actual volume →</button>
      </div>

      <div style={{ height: 80 }} />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// COACH — Client Profile · History (timeline)
function ProfileHistory() {
  const events = [
    { date: "May 16", icon: "trophy", color: "#C99A2B", title: "PR · 183 kg back squat", sub: "+2.5 kg over previous best · RPE 9" },
    { date: "May 13", icon: "check", color: "var(--status-good)", title: "Check-in submitted", sub: "Wellbeing 3.6 · pain note (knee)" },
    { date: "May 11", icon: "alert", color: "var(--status-risk)", title: "ACWR pushed to 1.52", sub: "Auto-flag · added to queue" },
    { date: "May 9", icon: "calendar", color: "var(--accent-primary)", title: "Session rescheduled", sub: "Lower 2 moved to Sat · travel" },
    { date: "May 6", icon: "message", color: "var(--fg-tertiary)", title: "Coach reply sent", sub: '"Strong week — keep going."' },
    { date: "Apr 28", icon: "sparkle", color: "var(--accent-primary)", title: "AI decision brief approved", sub: "Volume held, intensity tweaked" },
    { date: "Apr 22", icon: "book", color: "var(--accent-primary)", title: "Hypertrophy block assigned", sub: "v2 · 8 weeks · 3 days/wk" },
    { date: "Apr 18", icon: "trophy", color: "#C99A2B", title: "PR · 178 kg back squat", sub: "+3 kg" },
    { date: "Apr 8", icon: "user", color: "var(--accent-primary)", title: "Joined Metron", sub: "Invite accepted" },
  ];
  const ic = { trophy: window.IcTrophy, check: window.IcCheck, alert: window.IcAlert, calendar: window.IcCalendar, message: window.IcMessage, sparkle: window.IcSparkle, book: window.IcBookOpen, user: window.IcUser };

  return (
    <div className="screen metron-app">
      <window.TopHeader
        crumbs="Clients / Sarah Jones"
        right={<window.IconPill><window.IcSearch size={16} /></window.IconPill>}
      />

      <div style={{ padding: "0 20px 12px" }}>
        <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: "-0.02em" }}>History</div>
        <div style={{ fontSize: 12, color: "var(--fg-secondary)", marginTop: 2 }}>Every change, log, and message · Sarah Jones</div>
      </div>

      {/* Filter chips */}
      <div style={{ padding: "0 16px 14px", display: "flex", gap: 6, overflowX: "auto" }}>
        {["All · 142", "PRs · 6", "Check-ins · 8", "Coach actions · 24", "Sessions · 48"].map((c, i) => (
          <div key={c} style={{
            flexShrink: 0, padding: "6px 12px", borderRadius: 99,
            background: i === 0 ? "var(--fg-primary)" : "var(--bg-surface)",
            color: i === 0 ? "white" : "var(--fg-secondary)",
            border: "1px solid " + (i === 0 ? "var(--fg-primary)" : "var(--border-subtle)"),
            fontSize: 12, fontWeight: 500,
          }}>{c}</div>
        ))}
      </div>

      <div style={{ padding: "0 16px 14px", position: "relative" }}>
        {/* timeline rail */}
        <div style={{ position: "absolute", left: 35, top: 12, bottom: 12, width: 1, background: "var(--border-subtle)" }} />
        {events.map((e, i) => {
          const I = ic[e.icon];
          return (
            <div key={i} style={{ display: "flex", gap: 14, paddingBottom: 16, position: "relative" }}>
              <div style={{ width: 40, textAlign: "right", fontSize: 11, color: "var(--fg-tertiary)", flexShrink: 0, marginTop: 8 }} className="tab-num">{e.date}</div>
              <div style={{
                width: 28, height: 28, borderRadius: 99,
                background: "var(--bg-surface)", border: "2px solid var(--border-subtle)",
                display: "flex", alignItems: "center", justifyContent: "center",
                color: e.color, flexShrink: 0, marginTop: 4, position: "relative", zIndex: 1,
              }}>
                <I size={13} />
              </div>
              <div style={{ flex: 1, padding: "6px 12px", background: "var(--bg-surface)", border: "1px solid var(--border-subtle)", borderRadius: 10 }}>
                <div style={{ fontSize: 13, fontWeight: 500 }}>{e.title}</div>
                <div style={{ fontSize: 11, color: "var(--fg-tertiary)", marginTop: 1 }}>{e.sub}</div>
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ height: 80 }} />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// COACH — Client Profile · Notes
function ProfileNotes() {
  return (
    <div className="screen metron-app">
      <window.TopHeader
        crumbs="Clients / Sarah Jones"
        right={<window.IconPill><window.IcPlus size={18} /></window.IconPill>}
      />

      <div style={{ padding: "0 20px 12px" }}>
        <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: "-0.02em" }}>Coach notes</div>
        <div style={{ fontSize: 12, color: "var(--fg-secondary)", marginTop: 2 }}>Private · only you see these</div>
      </div>

      {/* Pinned note */}
      <window.SectionLabel>Pinned</window.SectionLabel>
      <div style={{ padding: "0 16px 14px" }}>
        <div style={{
          background: "rgba(201,154,43,0.08)",
          border: "1px solid rgba(201,154,43,0.4)",
          borderRadius: 12, padding: 14,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
            <window.IcAlert size={14} style={{ color: "#C99A2B" }} />
            <span style={{ fontSize: 11, fontWeight: 600, color: "#C99A2B", textTransform: "uppercase", letterSpacing: "0.06em" }}>Goals & context</span>
          </div>
          <div style={{ fontSize: 13, color: "var(--fg-primary)", lineHeight: 1.55 }}>
            Wants to hit 200 kg squat before summer wedding (Aug 14). Old ACL on left side — keep eye on knee tracking. Travels Q3 for work — plan deload weeks around June 10, July 15.
          </div>
        </div>
      </div>

      <window.SectionLabel>All notes · 12</window.SectionLabel>
      <div style={{ padding: "0 16px 14px", display: "flex", flexDirection: "column", gap: 8 }}>
        {[
          { d: "May 11", t: "Form note", b: "Knee caved on rep 4 of last set. Cue 'spread the floor' on cool-downs this week." },
          { d: "May 4", t: "Comp prep", b: "Considering pushing meet to fall — gives more time for technique work." },
          { d: "Apr 28", t: "Recovery", b: "Sleeping 7+ hrs since switching back to morning sessions. Worth keeping." },
          { d: "Apr 14", t: "Diet", b: "Cutting 200 kcal — checking in monthly with body comp. No reweigh until May 1." },
        ].map((n, i) => (
          <div key={i} style={{
            background: "var(--bg-surface)",
            border: "1px solid var(--border-subtle)",
            borderRadius: 10, padding: "10px 12px",
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
              <span style={{ fontSize: 11, color: "var(--accent-primary)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em" }}>{n.t}</span>
              <span style={{ fontSize: 11, color: "var(--fg-tertiary)" }} className="tab-num">{n.d}</span>
            </div>
            <div style={{ fontSize: 13, color: "var(--fg-primary)", lineHeight: 1.5 }}>{n.b}</div>
          </div>
        ))}
      </div>

      <div style={{ padding: "0 16px 16px" }}>
        <div style={{
          background: "var(--bg-surface)", border: "1px solid var(--border-subtle)",
          borderRadius: 12, padding: "10px 12px",
          display: "flex", alignItems: "center", gap: 10,
        }}>
          <window.IcPlus size={18} style={{ color: "var(--fg-tertiary)" }} />
          <input placeholder="New note about Sarah…" style={{
            flex: 1, border: "none", background: "transparent",
            fontFamily: "inherit", fontSize: 14, outline: "none",
          }} />
        </div>
      </div>

      <div style={{ height: 80 }} />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// COACH — Invite client (new client flow)
function InviteClient() {
  return (
    <div className="screen metron-app">
      <window.TopHeader
        crumbs="Clients / Invite"
        right={<window.IconPill><window.IcX size={18} /></window.IconPill>}
      />

      <div style={{ padding: "0 20px 16px" }}>
        <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: "-0.02em" }}>Invite a client</div>
        <div style={{ fontSize: 12, color: "var(--fg-secondary)", marginTop: 4 }}>Send an email or share a link · they'll set up their portal in under a minute.</div>
      </div>

      {/* Method tabs */}
      <div style={{ padding: "0 16px 16px" }}>
        <window.SegmentedTabs
          active="email"
          tabs={[{ id: "email", label: "Email invite" }, { id: "link", label: "Share link" }, { id: "bulk", label: "Bulk import" }]}
          size="sm"
        />
      </div>

      <window.SectionLabel>Client details</window.SectionLabel>
      <div style={{ padding: "0 16px 14px" }}>
        <div className="card" style={{ padding: 14, display: "flex", flexDirection: "column", gap: 12 }}>
          <Field label="Name">Anna Bergstrom</Field>
          <Field label="Email">anna.bergstrom@example.com</Field>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Field label="Sex" sub="optional">Female</Field>
            <Field label="Height" sub="optional">168 cm</Field>
          </div>
        </div>
      </div>

      <window.SectionLabel>Starting context</window.SectionLabel>
      <div style={{ padding: "0 16px 14px", display: "flex", flexDirection: "column", gap: 8 }}>
        <CheckboxRow on label="Send weekly check-in reminders" sub="Sundays 5pm in client TZ" />
        <CheckboxRow on label="Track body composition" sub="Bodyweight, optional InBody" />
        <CheckboxRow label="Schedule intro consultation" sub="Books a free 20-min slot" />
        <CheckboxRow label="Assign starter program" sub='"Intro to barbell" · 6 wks' />
      </div>

      <window.SectionLabel>Welcome message</window.SectionLabel>
      <div style={{ padding: "0 16px 16px" }}>
        <div style={{
          padding: 12, background: "var(--bg-surface)",
          border: "1px solid var(--border-subtle)", borderRadius: 12,
          fontSize: 13, color: "var(--fg-secondary)", lineHeight: 1.55,
          minHeight: 80, fontStyle: "italic",
        }}>
          "Hi Anna — excited to start working together. The link below will set you up in the Metron app. Look forward to our first session Friday."
        </div>
      </div>

      <div style={{ padding: "0 16px 16px", display: "flex", gap: 8 }}>
        <button className="btn btn-secondary" style={{ flex: 1 }}>Save draft</button>
        <button className="btn btn-primary" style={{ flex: 1.5 }}><window.IcSend size={14} /> Send invite</button>
      </div>

      <div style={{ height: 80 }} />
    </div>
  );
}

function Field({ label, sub, children }) {
  return (
    <div>
      <div style={{ fontSize: 10, color: "var(--fg-tertiary)", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 500 }}>
        {label}{sub && <span style={{ fontWeight: 400, marginLeft: 4, textTransform: "none", letterSpacing: 0 }}>· {sub}</span>}
      </div>
      <div style={{ marginTop: 4, fontSize: 14, fontWeight: 500, paddingBottom: 6, borderBottom: "1px solid var(--border-subtle)" }}>{children}</div>
    </div>
  );
}

function CheckboxRow({ label, sub, on }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 12,
      padding: "10px 12px",
      background: "var(--bg-surface)",
      border: "1px solid var(--border-subtle)",
      borderRadius: 10,
    }}>
      <div style={{
        width: 22, height: 22, borderRadius: 6,
        background: on ? "var(--accent-primary)" : "transparent",
        border: on ? "1.5px solid var(--accent-primary)" : "1.5px solid var(--border-default)",
        display: "flex", alignItems: "center", justifyContent: "center",
        color: "white",
      }}>{on && <window.IcCheck size={14} />}</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 13, fontWeight: 500 }}>{label}</div>
        <div style={{ fontSize: 11, color: "var(--fg-tertiary)", marginTop: 1 }}>{sub}</div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// CLIENT — Inbox (single thread w/ coach)
function ClientInbox() {
  return (
    <div className="screen metron-app">
      <window.TopHeader
        back={false}
        crumbs={null}
        right={<window.IconPill><window.IcMore size={18} /></window.IconPill>}
      />

      {/* Coach banner */}
      <div style={{ padding: "0 16px 14px" }}>
        <div style={{
          background: "var(--bg-surface)",
          border: "1px solid var(--border-subtle)",
          borderRadius: 12, padding: 14,
          display: "flex", alignItems: "center", gap: 12,
        }}>
          <window.Avatar name="Alex Chen" size={44} color="#5B5BB3" />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 15, fontWeight: 600 }}>Alex Chen</div>
            <div style={{ fontSize: 11, color: "var(--fg-secondary)" }}>Your coach · usually replies within 4h</div>
          </div>
          <div style={{ width: 36, height: 36, borderRadius: 99, background: "var(--bg-inset)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <window.IcCalendar size={16} />
          </div>
        </div>
      </div>

      <div style={{ padding: "0 16px 14px", display: "flex", flexDirection: "column", gap: 10 }}>
        <div style={{ textAlign: "center", fontSize: 10, color: "var(--fg-tertiary)" }}>Sunday</div>
        <window.MessageBubble me time="8:42 pm" text="Sent my check-in! Felt strong on squat but the knee was a bit cranky." />
        <div style={{ textAlign: "center", fontSize: 10, color: "var(--fg-tertiary)" }}>Today</div>
        <window.MessageBubble time="7:18 am" text="Got it — let's pull the third squat day this week and we'll let that knee settle. I'll update the program tonight." />
        <window.MessageBubble me time="7:21 am" text="That sounds good. Should I still do upper on Wednesday?" />
        <window.MessageBubble time="7:22 am" text="Yes — keep upper as-is. Easier squats Friday, then we'll reassess Sunday." />
      </div>

      {/* Suggested replies */}
      <div style={{ padding: "0 16px 12px", display: "flex", gap: 6, overflowX: "auto" }}>
        {["👍 Got it", "Thanks!", "Sounds good"].map((c, i) => (
          <div key={i} style={{
            flexShrink: 0, padding: "8px 14px",
            background: "var(--bg-surface)", border: "1px solid var(--border-subtle)",
            borderRadius: 99, fontSize: 13, color: "var(--fg-secondary)", fontWeight: 500,
          }}>{c}</div>
        ))}
      </div>

      {/* Composer */}
      <div style={{ padding: "0 16px 16px" }}>
        <div style={{
          background: "var(--bg-surface)", border: "1px solid var(--border-subtle)",
          borderRadius: 24, padding: "8px 8px 8px 14px",
          display: "flex", alignItems: "center", gap: 8,
        }}>
          <input placeholder="Message Alex…" style={{
            flex: 1, border: "none", background: "transparent",
            fontFamily: "inherit", fontSize: 14, outline: "none", padding: "8px 0",
          }} />
          <div style={{
            width: 36, height: 36, borderRadius: 99,
            background: "var(--accent-primary)", color: "white",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <window.IcSend size={14} />
          </div>
        </div>
      </div>

      <div style={{ height: 80 }} />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// CLIENT — Workout History
function ClientWorkoutHistory() {
  const days = [
    { date: "May 16", n: "Lower 1 · PR day", sub: "5 ex · 47 min · sRPE 8.5", pr: true, vol: 8.4 },
    { date: "May 13", n: "Upper", sub: "5 ex · 52 min · sRPE 7.5", vol: 6.2 },
    { date: "May 11", n: "Lower 2", sub: "4 ex · 44 min · sRPE 8", vol: 7.1 },
    { date: "May 9", n: "Upper", sub: "5 ex · 50 min · sRPE 8", vol: 6.8 },
    { date: "May 6", n: "Lower 1", sub: "5 ex · 45 min · sRPE 7", vol: 7.4 },
    { date: "May 4", n: "Skipped", sub: "Travel · rest day", skip: true },
    { date: "May 2", n: "Lower 2", sub: "4 ex · 42 min · sRPE 7.5", vol: 6.9 },
  ];
  const maxVol = 8.5;
  return (
    <div className="screen metron-app">
      <window.TopHeader
        back={false}
        crumbs="Workout"
        right={<window.IconPill><window.IcCalendar size={16} /></window.IconPill>}
        title="Your sessions"
        sub="Last 4 weeks · 14 completed"
      />

      {/* Volume per session sparkbar */}
      <div style={{ padding: "0 16px 16px" }}>
        <div className="card" style={{ padding: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 8 }}>
            <span style={{ fontSize: 12, color: "var(--fg-tertiary)" }}>Volume per session</span>
            <span className="tab-num" style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>tonnes</span>
          </div>
          <div style={{ display: "flex", gap: 4, alignItems: "flex-end", height: 60 }}>
            {[7.2, 6.8, 7.5, 6.4, 7.8, 6.9, 7.4, 0, 6.8, 7.1, 6.2, 8.4].map((v, i) => (
              <div key={i} style={{
                flex: 1,
                height: v ? `${(v / maxVol) * 100}%` : "8%",
                background: v === 0 ? "var(--status-risk-subtle)" : i === 11 ? "#C99A2B" : "var(--accent-primary)",
                borderRadius: 2,
                opacity: v === 0 ? 1 : 0.5 + (v / maxVol) * 0.5,
              }} />
            ))}
          </div>
        </div>
      </div>

      <window.SectionLabel>Sessions</window.SectionLabel>
      <div style={{ padding: "0 16px 16px", display: "flex", flexDirection: "column", gap: 6 }}>
        {days.map((s, i) => (
          <div key={i} style={{
            background: "var(--bg-surface)", border: "1px solid var(--border-subtle)",
            borderRadius: 10, padding: "12px 14px",
            display: "flex", alignItems: "center", gap: 12,
          }}>
            <div style={{ width: 44 }}>
              <div style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>{s.date.split(" ")[0]}</div>
              <div className="tab-num" style={{ fontSize: 15, fontWeight: 600, letterSpacing: "-0.02em" }}>{s.date.split(" ")[1]}</div>
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ fontSize: 13, fontWeight: 500, color: s.skip ? "var(--fg-tertiary)" : undefined }}>{s.n}</span>
                {s.pr && <span className="badge" style={{ background: "rgba(201,154,43,0.14)", color: "#C99A2B" }}>PR</span>}
              </div>
              <div style={{ fontSize: 11, color: "var(--fg-tertiary)", marginTop: 1 }}>{s.sub}</div>
            </div>
            {!s.skip && <window.IcChevR size={16} style={{ color: "var(--fg-tertiary)" }} />}
          </div>
        ))}
      </div>

      <div style={{ height: 80 }} />
    </div>
  );
}

Object.assign(window, {
  ProfileProgram, ProfileHistory, ProfileNotes, InviteClient,
  ClientInbox, ClientWorkoutHistory,
});
