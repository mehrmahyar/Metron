// Metron — Calendar & Smart Scheduling (Coach)
// 4 screens: Week view · Agenda (mobile) · Services · Event detail

// ─────────────────────────────────────────────────────────────
// SCREEN — Calendar Week
function CalendarWeek() {
  const events = [
    { day: 0, start: 8,   duration: 1,    title: "Sarah", sub: "In-person", color: "#2A6F6B" },
    { day: 0, start: 13,  duration: 0.5,  title: "Block", sub: "Lunch",     color: "var(--fg-tertiary)" },
    { day: 1, start: 7.5, duration: 1,    title: "Marcus", sub: "Call",     color: "#8B5A2B" },
    { day: 1, start: 15,  duration: 1,    title: "Sarah", sub: "Session",   color: "#2A6F6B" },
    { day: 2, start: 8,   duration: 1,    title: "Priya", sub: "In-person", color: "#5B5BB3" },
    { day: 2, start: 17,  duration: 1,    title: "Naomi", sub: "Check-in",  color: "#9A4A6B" },
    { day: 3, start: 9,   duration: 1,    title: "Tom",   sub: "Session",   color: "#4A6B9A" },
    { day: 3, start: 14,  duration: 1.5,  title: "Block", sub: "Plan",      color: "var(--fg-tertiary)" },
    { day: 4, start: 7,   duration: 1,    title: "Sarah", sub: "In-person", color: "#2A6F6B" },
    { day: 4, start: 11,  duration: 0.5,  title: "Mia",   sub: "Intro",     color: "#6B9A4A" },
    { day: 4, start: 16,  duration: 1,    title: "Dean",  sub: "Session",   color: "#B07000" },
    { day: 5, start: 9,   duration: 2,    title: "Group", sub: "Sat AM",    color: "#5B5BB3" },
  ];

  return (
    <div className="screen metron-app">
      <window.TopHeader
        back={false}
        crumbs="Calendar"
        right={
          <div style={{ display: "flex", gap: 6 }}>
            <window.IconPill><window.IcSearch size={16} /></window.IconPill>
            <window.IconPill><window.IcPlus size={18} /></window.IconPill>
          </div>
        }
        title="May 18 — 24"
        sub="Week 21 · 14 events · 2 pending bookings"
      />

      {/* View toggle + period nav */}
      <div style={{ padding: "0 16px 12px", display: "flex", alignItems: "center", gap: 8 }}>
        <window.SegmentedTabs
          active="week"
          tabs={[{ id: "day", label: "Day" }, { id: "week", label: "Week" }, { id: "month", label: "Mo" }, { id: "agenda", label: "List" }]}
          size="sm"
        />
        <button style={{
          padding: "6px 10px", borderRadius: 8,
          background: "var(--bg-inset)", border: "none",
          fontSize: 12, fontWeight: 500, color: "var(--fg-secondary)",
          display: "flex", gap: 6, alignItems: "center", fontFamily: "inherit",
        }}>
          <window.IcCalendar size={14} /> Today
        </button>
      </div>

      {/* Day strip with workload bars */}
      <div style={{ padding: "0 16px 14px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4 }}>
          {[
            { d: "Mon", n: "18", count: 2, today: true },
            { d: "Tue", n: "19", count: 2 },
            { d: "Wed", n: "20", count: 2 },
            { d: "Thu", n: "21", count: 2 },
            { d: "Fri", n: "22", count: 3 },
            { d: "Sat", n: "23", count: 1 },
            { d: "Sun", n: "24", count: 0 },
          ].map((d, i) => (
            <div key={i} style={{
              padding: "8px 4px",
              background: d.today ? "var(--fg-primary)" : "var(--bg-surface)",
              color: d.today ? "white" : "var(--fg-primary)",
              border: d.today ? "1px solid var(--fg-primary)" : "1px solid var(--border-subtle)",
              borderRadius: 8, textAlign: "center",
            }}>
              <div style={{ fontSize: 9, opacity: 0.7, letterSpacing: "0.06em", fontWeight: 500 }}>{d.d.toUpperCase()}</div>
              <div className="tab-num" style={{ fontSize: 16, fontWeight: 600, letterSpacing: "-0.02em" }}>{d.n}</div>
              <div style={{ marginTop: 4, display: "flex", gap: 1, justifyContent: "center" }}>
                {Array.from({ length: Math.max(1, d.count) }).map((_, j) => (
                  <div key={j} style={{
                    width: 4, height: 4, borderRadius: 99,
                    background: d.count === 0 ? "transparent" : d.today ? "white" : "var(--accent-primary)",
                    opacity: d.count === 0 ? 0 : 0.8,
                  }} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Hour grid */}
      <div style={{ padding: "0 16px 14px" }}>
        <window.HourGrid events={events} startHr={6} endHr={19} />
      </div>

      {/* Pending bookings */}
      <window.SectionLabel action="See all">Pending bookings · 2</window.SectionLabel>
      <div style={{ padding: "0 16px 14px", display: "flex", flexDirection: "column", gap: 6 }}>
        <window.ListRow
          leading={<window.Avatar name="Anna B" size={32} />}
          title="Anna B — Intro consultation"
          subtitle="Requested Thu 11:00 · 30 min · video"
          trailing={
            <div style={{ display: "flex", gap: 6 }}>
              <div style={{ width: 26, height: 26, borderRadius: 6, background: "var(--status-good-subtle)", color: "var(--status-good)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <window.IcCheck size={14} />
              </div>
              <div style={{ width: 26, height: 26, borderRadius: 6, background: "var(--bg-inset)", color: "var(--fg-tertiary)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <window.IcX size={14} />
              </div>
            </div>
          }
        />
        <window.ListRow
          noBorder
          leading={<window.Avatar name="Liam K" size={32} />}
          title="Liam K — 60-min in-person"
          subtitle="Requested Fri 09:00 · gym A"
          trailing={
            <div style={{ display: "flex", gap: 6 }}>
              <div style={{ width: 26, height: 26, borderRadius: 6, background: "var(--status-good-subtle)", color: "var(--status-good)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <window.IcCheck size={14} />
              </div>
              <div style={{ width: 26, height: 26, borderRadius: 6, background: "var(--bg-inset)", color: "var(--fg-tertiary)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <window.IcX size={14} />
              </div>
            </div>
          }
        />
      </div>

      <div style={{ height: 80 }} />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SCREEN — Agenda (mobile-friendly list)
function CalendarAgenda() {
  const days = [
    {
      title: "Today · Mon May 18", today: true,
      events: [
        { h: "08:00", n: "Sarah Jones", sub: "In-person · 60 min · gym A", color: "#2A6F6B", status: "Confirmed" },
        { h: "11:00", n: "Marcus Lee", sub: "Check-in call · 20 min · video", color: "#8B5A2B" },
        { h: "13:00", n: "Coach block", sub: "Lunch", color: "var(--fg-tertiary)" },
        { h: "16:00", n: "Mike scheduled session", sub: "Wk3 D1 Lower · not in-person", color: "#5B5BB3" },
      ],
    },
    {
      title: "Tomorrow · Tue May 19",
      events: [
        { h: "07:30", n: "Marcus Lee", sub: "In-person · 60 min · gym A", color: "#8B5A2B" },
        { h: "15:00", n: "Sarah Jones", sub: "Session · 60 min", color: "#2A6F6B" },
      ],
    },
    {
      title: "Wed May 20",
      events: [
        { h: "08:00", n: "Priya Shah", sub: "In-person · 60 min · gym A", color: "#5B5BB3" },
        { h: "17:00", n: "Naomi Park", sub: "Check-in call · 20 min", color: "#9A4A6B" },
      ],
    },
  ];

  return (
    <div className="screen metron-app">
      <window.TopHeader
        back={false}
        crumbs="Calendar / Agenda"
        right={
          <div style={{ display: "flex", gap: 6 }}>
            <window.IconPill><window.IcCalendar size={16} /></window.IconPill>
            <window.IconPill><window.IcPlus size={18} /></window.IconPill>
          </div>
        }
        title="What's next"
        sub="Today + 5 days · 14 events"
      />

      <div style={{ padding: "0 16px 14px" }}>
        <window.SegmentedTabs
          active="agenda"
          tabs={[{ id: "day", label: "Day" }, { id: "week", label: "Week" }, { id: "month", label: "Mo" }, { id: "agenda", label: "List" }]}
          size="sm"
        />
      </div>

      <div style={{ padding: "0 16px 16px", display: "flex", flexDirection: "column", gap: 14 }}>
        {days.map((d, i) => (
          <div key={i}>
            <div style={{
              padding: "6px 4px 8px",
              display: "flex", alignItems: "center", gap: 8,
              fontSize: 12, color: d.today ? "var(--accent-primary)" : "var(--fg-secondary)",
              fontWeight: 500, letterSpacing: "0.02em",
            }}>
              {d.today && <span className="dot" style={{ background: "var(--accent-primary)" }} />}
              {d.title}
            </div>
            <div style={{
              background: "var(--bg-surface)",
              border: "1px solid var(--border-subtle)",
              borderRadius: 12, overflow: "hidden",
            }}>
              {d.events.map((e, j) => (
                <div key={j} style={{
                  display: "flex", gap: 12, padding: "12px 14px",
                  borderBottom: j < d.events.length - 1 ? "1px solid var(--border-subtle)" : "none",
                }}>
                  <div style={{ width: 4, alignSelf: "stretch", background: e.color, borderRadius: 99, flexShrink: 0 }} />
                  <div style={{ width: 50 }}>
                    <div className="tab-num mono" style={{ fontSize: 13, fontWeight: 600 }}>{e.h}</div>
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{e.n}</div>
                    <div style={{ fontSize: 11, color: "var(--fg-tertiary)", marginTop: 1 }}>{e.sub}</div>
                  </div>
                  {e.status && <span className="badge good">{e.status}</span>}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div style={{ height: 80 }} />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SCREEN — Services management
function CalendarServices() {
  const services = [
    { name: "60-min in-person", price: "$80", duration: 60, color: "#2A6F6B", booked: 18, capacity: 24, mode: "in-person" },
    { name: "30-min Zoom consult", price: "$45", duration: 30, color: "#5B5BB3", booked: 12, capacity: 20, mode: "video" },
    { name: "Weekly check-in call", price: "Included", duration: 20, color: "#8B5A2B", booked: 22, capacity: 30, mode: "video" },
    { name: "Free intro call", price: "Free", duration: 20, color: "#6B9A4A", booked: 4, capacity: 8, mode: "video" },
  ];

  return (
    <div className="screen metron-app">
      <window.TopHeader
        crumbs="Calendar / Services"
        right={<window.IconPill><window.IcPlus size={18} /></window.IconPill>}
        title="Services"
        sub="4 active · public booking page"
      />

      {/* Snapshot */}
      <div style={{ padding: "0 16px 14px" }}>
        <div style={{ background: "var(--bg-surface)", border: "1px solid var(--border-subtle)", borderRadius: 12, padding: 14, display: "flex", alignItems: "center", gap: 16 }}>
          <window.ProgressRing value={73} size={64} stroke={6} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 12, color: "var(--fg-tertiary)" }}>This week</div>
            <div className="tab-num" style={{ fontSize: 20, fontWeight: 600, letterSpacing: "-0.02em" }}>56 / 82 slots</div>
            <div style={{ fontSize: 11, color: "var(--fg-tertiary)", marginTop: 2 }}>across all services</div>
          </div>
        </div>
      </div>

      <window.SectionLabel action="Reorder">Active services</window.SectionLabel>
      <div style={{ padding: "0 16px 14px", display: "flex", flexDirection: "column", gap: 8 }}>
        {services.map((s, i) => (
          <div key={i} style={{
            background: "var(--bg-surface)",
            border: "1px solid var(--border-subtle)",
            borderRadius: 12, padding: 14,
            display: "flex", flexDirection: "column", gap: 10,
          }}>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
              <div style={{ width: 4, height: 36, background: s.color, borderRadius: 99 }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 600 }}>{s.name}</div>
                <div style={{ fontSize: 11, color: "var(--fg-tertiary)", marginTop: 2 }} className="tab-num">{s.duration} min · {s.mode} · {s.price}</div>
              </div>
              <window.IcMore size={16} style={{ color: "var(--fg-tertiary)" }} />
            </div>
            {/* Utilization bar */}
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--fg-tertiary)", marginBottom: 4 }} className="tab-num">
                <span>{s.booked} booked this month</span>
                <span>{Math.round((s.booked / s.capacity) * 100)}% capacity</span>
              </div>
              <div style={{ height: 4, borderRadius: 99, background: "var(--bg-inset)", overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${(s.booked / s.capacity) * 100}%`, background: s.color }} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Availability windows */}
      <window.SectionLabel action="Edit">Availability windows</window.SectionLabel>
      <div style={{ padding: "0 16px 14px" }}>
        <div className="card" style={{ padding: 14 }}>
          {[
            { d: "Mon · Wed · Fri", h: "07:00 — 12:00", s: "Gym A" },
            { d: "Tue · Thu", h: "15:00 — 19:00", s: "Video calls only" },
            { d: "Sat", h: "08:00 — 11:00", s: "Group sessions" },
          ].map((a, i, arr) => (
            <div key={i} style={{
              padding: "10px 0",
              borderBottom: i < arr.length - 1 ? "1px solid var(--border-subtle)" : "none",
              display: "flex", justifyContent: "space-between", alignItems: "center",
            }}>
              <div>
                <div style={{ fontSize: 12, fontWeight: 500 }}>{a.d}</div>
                <div className="tab-num" style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>{a.h} · {a.s}</div>
              </div>
              <span className="dot good" />
            </div>
          ))}
        </div>
      </div>

      {/* Share link */}
      <div style={{ padding: "0 16px 16px" }}>
        <div style={{
          padding: 14, borderRadius: 12,
          background: "var(--fg-primary)", color: "white",
          display: "flex", alignItems: "center", gap: 12,
        }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 11, opacity: 0.6, textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 500 }}>Public booking page</div>
            <div className="tab-num" style={{ fontSize: 13, marginTop: 2, fontFamily: "var(--font-mono)" }}>metron.app/book/alex-chen</div>
          </div>
          <button style={{
            padding: "8px 12px", borderRadius: 8,
            background: "rgba(255,255,255,0.16)", color: "white",
            border: "none", fontSize: 12, fontWeight: 500, fontFamily: "inherit",
            display: "flex", gap: 4, alignItems: "center",
          }}>
            <window.IcSend size={12} /> Share
          </button>
        </div>
      </div>

      <div style={{ height: 80 }} />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SCREEN — Event Detail
function CalendarEventDetail() {
  return (
    <div className="screen metron-app">
      <window.TopHeader
        crumbs="Calendar / Mon May 18"
        right={<window.IconPill><window.IcMore size={18} /></window.IconPill>}
      />

      <div style={{ padding: "0 20px 14px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 4, height: 28, background: "#2A6F6B", borderRadius: 99 }} />
          <span style={{ fontSize: 11, color: "var(--fg-secondary)", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 500 }}>In-person training</span>
        </div>
        <div style={{ fontSize: 24, fontWeight: 600, letterSpacing: "-0.02em", marginTop: 6 }}>Sarah Jones</div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 6, fontSize: 13, color: "var(--fg-secondary)" }}>
          <window.IcClock size={14} />
          <span className="tab-num">Mon 08:00 — 09:00</span>
          <span>·</span>
          <span>Gym A</span>
        </div>
        <div style={{ marginTop: 10, display: "flex", gap: 6, flexWrap: "wrap" }}>
          <window.Tag tone="good">Confirmed</window.Tag>
          <window.Tag tone="info">60-min · $80</window.Tag>
          <window.Tag tone="neutral">Wk4 D1 Lower</window.Tag>
        </div>
      </div>

      {/* Quick actions */}
      <div style={{ padding: "0 16px 14px", display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 8 }}>
        {[
          { I: window.IcUser, l: "Profile" },
          { I: window.IcMessage, l: "Message" },
          { I: window.IcCalendar, l: "Reschedule" },
          { I: window.IcCheck, l: "Complete" },
        ].map((a, i) => (
          <div key={i} style={{
            padding: "12px 6px",
            background: "var(--bg-surface)",
            border: "1px solid var(--border-subtle)",
            borderRadius: 10,
            display: "flex", flexDirection: "column", alignItems: "center", gap: 6,
            fontSize: 11, color: "var(--fg-secondary)", fontWeight: 500,
          }}>
            <a.I size={18} style={{ color: "var(--fg-primary)" }} />
            {a.l}
          </div>
        ))}
      </div>

      {/* Linked session preview */}
      <window.SectionLabel action="Open">Linked session</window.SectionLabel>
      <div style={{ padding: "0 16px 14px" }}>
        <div className="card" style={{ padding: 14 }}>
          <div style={{ fontSize: 12, color: "var(--fg-tertiary)", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 500 }}>Hypertrophy block · Wk 4 D1</div>
          <div style={{ fontSize: 14, fontWeight: 600, marginTop: 4 }}>Monday Lower</div>
          <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 4 }}>
            {[
              "Back squat · 4×6 @ 144 kg",
              "Romanian deadlift · 3×8 @ RPE 7",
              "Walking lunge · 3×10 each",
              "Hanging leg raise · 3×12",
            ].map((e, i) => (
              <div key={i} className="tab-num" style={{ fontSize: 12, color: "var(--fg-secondary)" }}>{e}</div>
            ))}
          </div>
        </div>
      </div>

      {/* Coach notes */}
      <window.SectionLabel>Coach notes (private)</window.SectionLabel>
      <div style={{ padding: "0 16px 14px" }}>
        <div style={{
          padding: 12,
          background: "var(--bg-surface)",
          border: "1px solid var(--border-subtle)",
          borderRadius: 10,
          fontSize: 13, color: "var(--fg-secondary)",
          fontStyle: "italic", minHeight: 60,
        }}>
          "Watch left knee on the descent. Drop bottom set if anything sharp."
        </div>
      </div>

      <div style={{ padding: "0 16px 16px", display: "flex", gap: 8 }}>
        <button className="btn btn-secondary" style={{ flex: 1 }}>Cancel</button>
        <button className="btn btn-primary" style={{ flex: 1.5 }}>Start session</button>
      </div>

      <div style={{ height: 80 }} />
    </div>
  );
}

Object.assign(window, {
  CalendarWeek, CalendarAgenda, CalendarServices, CalendarEventDetail,
});
