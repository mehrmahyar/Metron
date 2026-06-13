// Metron — Programs domain (Coach)
// 5 screens: Programs list · Program builder · Exercise library · Exercise detail · Assign flow

// ─────────────────────────────────────────────────────────────
// SCREEN — Programs list
function ProgramsList() {
  const [tab, setTab] = React.useState("mine");
  const programs = {
    mine: [
      { name: "Hypertrophy block — Sarah/Tom", weeks: 8, assigned: 4, sessions: 24, last: "Edited 2h ago", active: true, vol: [4, 6, 5, 7, 8, 6, 9, 8] },
      { name: "Off-season strength", weeks: 12, assigned: 2, sessions: 36, last: "Edited yesterday", vol: [3, 4, 5, 6, 7, 7, 6, 8, 9, 8, 7, 9] },
      { name: "Intro to barbell", weeks: 6, assigned: 1, sessions: 18, last: "Edited Mon", vol: [2, 3, 3, 4, 5, 5] },
      { name: "Bench specialization", weeks: 6, assigned: 0, sessions: 18, last: "Draft · never assigned", draft: true, vol: [3, 4, 5, 6, 7, 8] },
    ],
    templates: [
      { name: "Novice 5×5 Linear", weeks: 8, sessions: 24, tag: "Built-in", vol: [3, 4, 5, 6, 7, 8, 9, 10] },
      { name: "Push/Pull/Legs Hypertrophy", weeks: 12, sessions: 72, tag: "Built-in", vol: [5, 6, 7, 8, 9, 10, 11, 10, 9, 10, 11, 12] },
      { name: "Upper/Lower Split", weeks: 8, sessions: 32, tag: "Built-in", vol: [4, 5, 6, 7, 8, 8, 9, 10] },
      { name: "Strength — Squat focus", weeks: 6, sessions: 24, tag: "Built-in", vol: [4, 5, 6, 7, 8, 9] },
    ],
    archived: [],
  };
  const list = programs[tab] || [];
  return (
    <div className="screen metron-app">
      <window.TopHeader back={false} crumbs="Programs" right={<window.IconPill><window.IcPlus size={18} /></window.IconPill>} title="Programs" sub="Templates · drafts · in-progress" />

      <div style={{ padding: "0 16px 12px" }}>
        <window.SearchBar placeholder="Search programs or exercises…" />
      </div>

      <div style={{ padding: "0 16px 12px" }}>
        <window.SegmentedTabs
          active={tab}
          onChange={setTab}
          tabs={[{ id: "mine", label: "Mine · 4" }, { id: "templates", label: "Templates · 8" }, { id: "archived", label: "Archived" }]}
        />
      </div>

      <div style={{ padding: "0 16px", display: "flex", flexDirection: "column", gap: 10 }}>
        {list.map((p, i) => (
          <div key={i} style={{
            background: "var(--bg-surface)",
            border: "1px solid var(--border-subtle)",
            borderRadius: 12, padding: 14,
            display: "flex", flexDirection: "column", gap: 10,
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
              <div style={{ minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ fontSize: 15, fontWeight: 600, letterSpacing: "-0.01em" }}>{p.name}</span>
                  {p.draft && <window.Tag tone="warn">Draft</window.Tag>}
                  {p.tag && <window.Tag tone="neutral">{p.tag}</window.Tag>}
                </div>
                <div style={{ fontSize: 11, color: "var(--fg-tertiary)", marginTop: 4 }} className="tab-num">
                  {p.weeks} wks · {p.sessions} sessions{p.assigned !== undefined ? ` · ${p.assigned} client${p.assigned === 1 ? "" : "s"}` : ""} · {p.last || ""}
                </div>
              </div>
              <window.MiniBar data={p.vol} color="var(--accent-primary)" height={28} />
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button className="btn btn-primary" style={{ flex: 1, padding: "8px 12px", fontSize: 12 }}>Open</button>
              <button className="btn btn-secondary" style={{ padding: "8px 12px", fontSize: 12 }}>Assign</button>
              <button className="btn btn-secondary" style={{ padding: "8px 10px", fontSize: 12 }}><window.IcMore size={14} /></button>
            </div>
          </div>
        ))}
        {list.length === 0 && (
          <div style={{ textAlign: "center", padding: 40, color: "var(--fg-tertiary)", fontSize: 13 }}>
            Nothing archived yet.
          </div>
        )}
      </div>

      <div style={{ height: 80 }} />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SCREEN — Program Builder (Hypertrophy block · Wk 4 · Mon Lower)
function ProgramBuilder() {
  const [activeWeek, setActiveWeek] = React.useState(3); // W4 = index 3
  const [activeDay, setActiveDay] = React.useState(0);

  const weeks = [1, 2, 3, 4, 5, 6, 7, 8];
  const days = ["Mon · Lower", "Wed · Upper", "Fri · Lower 2"];

  const exercises = [
    {
      name: "Back squat", note: "Stay 2 RIR. Belt OK from set 3.",
      sets: [
        { reps: 6, load: "78%", rpe: 7, rest: 180 },
        { reps: 6, load: "78%", rpe: 7, rest: 180 },
        { reps: 6, load: "80%", rpe: 8, rest: 180 },
        { reps: 6, load: "80%", rpe: 8, rest: 180 },
      ],
      tags: ["Compound", "Free weight"],
    },
    {
      name: "Romanian deadlift", note: "",
      sets: [
        { reps: 8, load: "RPE 7", rpe: 7, rest: 120 },
        { reps: 8, load: "RPE 7", rpe: 7, rest: 120 },
        { reps: 8, load: "RPE 8", rpe: 8, rest: 120 },
      ],
      tags: ["Posterior chain"],
    },
    {
      name: "Walking lunge", note: "",
      sets: [
        { reps: 10, load: "DB 20", rpe: 7, rest: 90 },
        { reps: 10, load: "DB 20", rpe: 7, rest: 90 },
        { reps: 10, load: "DB 22", rpe: 7, rest: 90 },
      ],
      tags: ["Unilateral"],
    },
  ];

  return (
    <div className="screen metron-app">
      <window.TopHeader
        crumbs="Programs / Hypertrophy block"
        right={
          <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
            <span style={{ fontSize: 11, color: "var(--fg-tertiary)" }}><span className="dot good" /> Saved 14:32</span>
            <window.IconPill><window.IcMore size={18} /></window.IconPill>
          </div>
        }
      />
      <div style={{ padding: "0 20px 14px" }}>
        <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: "-0.02em" }}>Hypertrophy block</div>
        <div style={{ fontSize: 12, color: "var(--fg-secondary)", marginTop: 2 }}>8 weeks · 24 sessions · v3 draft</div>
      </div>

      {/* Week selector — horizontal scroll */}
      <window.SectionLabel>Weeks</window.SectionLabel>
      <div style={{ padding: "0 16px 12px", display: "flex", gap: 6, overflowX: "auto" }}>
        {weeks.map((w, i) => (
          <div key={w} onClick={() => setActiveWeek(i)} style={{
            flex: "0 0 auto",
            padding: "8px 14px",
            borderRadius: 8,
            background: activeWeek === i ? "var(--fg-primary)" : "var(--bg-surface)",
            border: activeWeek === i ? "1px solid var(--fg-primary)" : "1px solid var(--border-subtle)",
            color: activeWeek === i ? "white" : "var(--fg-secondary)",
            fontSize: 12, fontWeight: 500,
            display: "flex", flexDirection: "column", alignItems: "center", gap: 2, minWidth: 50,
          }}>
            <span style={{ fontSize: 10, opacity: 0.7, letterSpacing: "0.04em", textTransform: "uppercase" }}>WK</span>
            <span className="tab-num" style={{ fontSize: 15, fontWeight: 600, letterSpacing: "-0.01em" }}>{w}</span>
          </div>
        ))}
      </div>

      {/* Day selector */}
      <div style={{ padding: "0 16px 14px" }}>
        <window.SegmentedTabs
          active={activeDay}
          onChange={setActiveDay}
          tabs={days.map((d, i) => ({ id: i, label: d }))}
          size="sm"
        />
      </div>

      {/* Session header */}
      <div style={{ padding: "0 20px 14px", display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
        <div>
          <div style={{ fontSize: 17, fontWeight: 600, letterSpacing: "-0.02em" }}>{days[activeDay]}</div>
          <div style={{ fontSize: 12, color: "var(--fg-tertiary)" }} className="tab-num">
            {exercises.length} exercises · ~55 min · target sRPE 480
          </div>
        </div>
      </div>

      {/* Exercises */}
      <div style={{ padding: "0 16px 14px", display: "flex", flexDirection: "column", gap: 10 }}>
        {exercises.map((ex, i) => (
          <ExerciseBlock key={i} ex={ex} idx={i} />
        ))}

        <button style={{
          padding: 14, borderRadius: 12,
          background: "var(--bg-inset)",
          border: "1.5px dashed var(--border-default)",
          color: "var(--fg-secondary)", fontSize: 13, fontWeight: 500,
          display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
          cursor: "pointer",
        }}>
          <window.IcPlus size={16} /> Add exercise
        </button>
      </div>

      {/* Sticky bottom action */}
      <div style={{ padding: "0 16px 16px", display: "flex", gap: 8 }}>
        <button className="btn btn-secondary" style={{ flex: 1 }}><window.IcRefresh size={14} /> Preview</button>
        <button className="btn btn-primary" style={{ flex: 1.5 }}>Save new version → assign</button>
      </div>

      <div style={{ height: 80 }} />
    </div>
  );
}

function ExerciseBlock({ ex, idx }) {
  return (
    <div style={{
      background: "var(--bg-surface)",
      border: "1px solid var(--border-subtle)",
      borderRadius: 12, padding: "12px 14px",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <window.IcGrip size={16} style={{ color: "var(--fg-tertiary)" }} />
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ fontSize: 14, fontWeight: 600, letterSpacing: "-0.01em" }}>{ex.name}</span>
            <span style={{ fontSize: 11, color: "var(--fg-tertiary)" }} className="tab-num">{ex.sets.length} × {ex.sets[0].reps}</span>
          </div>
          {ex.note && <div style={{ fontSize: 11, color: "var(--fg-tertiary)", marginTop: 2, fontStyle: "italic" }}>"{ex.note}"</div>}
        </div>
        <window.IcMore size={16} style={{ color: "var(--fg-tertiary)" }} />
      </div>

      {/* Set rows */}
      <div style={{ marginTop: 10, display: "grid", gridTemplateColumns: "24px 1fr 1fr 56px 50px", gap: 4, alignItems: "center" }}>
        <div></div>
        <div style={{ fontSize: 9, color: "var(--fg-tertiary)", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 500 }}>Reps</div>
        <div style={{ fontSize: 9, color: "var(--fg-tertiary)", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 500 }}>Load</div>
        <div style={{ fontSize: 9, color: "var(--fg-tertiary)", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 500, textAlign: "center" }}>RPE</div>
        <div style={{ fontSize: 9, color: "var(--fg-tertiary)", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 500, textAlign: "right" }}>Rest</div>

        {ex.sets.map((s, i) => (
          <React.Fragment key={i}>
            <div className="tab-num" style={{ fontSize: 12, color: "var(--fg-tertiary)" }}>{i + 1}</div>
            <Cell>{s.reps}</Cell>
            <Cell>{s.load}</Cell>
            <Cell center>{s.rpe}</Cell>
            <Cell right small>{s.rest}s</Cell>
          </React.Fragment>
        ))}
      </div>

      {/* Action chips */}
      <div style={{ marginTop: 10, display: "flex", gap: 6, flexWrap: "wrap" }}>
        <ActionChip><window.IcPlus size={12} /> Set</ActionChip>
        <ActionChip><window.IcRefresh size={12} /> Allow subs</ActionChip>
        <ActionChip><window.IcMessage size={12} /> Note</ActionChip>
        <ActionChip><window.IcClock size={12} /> History</ActionChip>
      </div>
    </div>
  );
}

function Cell({ children, center, right, small }) {
  return (
    <div style={{
      padding: "6px 8px",
      background: "var(--bg-inset)",
      borderRadius: 6,
      fontSize: small ? 11 : 13,
      fontWeight: 500,
      fontVariantNumeric: "tabular-nums",
      textAlign: center ? "center" : right ? "right" : "left",
      color: "var(--fg-primary)",
    }}>{children}</div>
  );
}

function ActionChip({ children }) {
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 4,
      padding: "5px 9px",
      background: "var(--bg-inset)",
      borderRadius: 6,
      fontSize: 11, color: "var(--fg-secondary)",
      fontWeight: 500,
    }}>{children}</span>
  );
}

// ─────────────────────────────────────────────────────────────
// SCREEN — Exercise Library
function ExerciseLibrary() {
  const patterns = ["All", "Squat", "Hinge", "Push", "Pull", "Carry", "Core", "Cardio"];
  const [pattern, setPattern] = React.useState("All");

  const exercises = [
    { name: "Back squat", muscle: "Quads · glutes", equip: "Barbell", n: 32, fav: true, pattern: "Squat" },
    { name: "Front squat", muscle: "Quads · core", equip: "Barbell", n: 12, pattern: "Squat" },
    { name: "Bulgarian split squat", muscle: "Quads · glutes", equip: "DB · bench", n: 18, pattern: "Squat" },
    { name: "Romanian deadlift", muscle: "Hams · glutes", equip: "Barbell", n: 24, fav: true, pattern: "Hinge" },
    { name: "Conventional deadlift", muscle: "Posterior chain", equip: "Barbell", n: 19, pattern: "Hinge" },
    { name: "Bench press", muscle: "Chest · triceps", equip: "Barbell", n: 27, fav: true, pattern: "Push" },
    { name: "Overhead press", muscle: "Shoulders · triceps", equip: "Barbell", n: 14, pattern: "Push" },
    { name: "Pull-up", muscle: "Lats · biceps", equip: "Bodyweight", n: 22, pattern: "Pull" },
    { name: "Barbell row", muscle: "Lats · mid back", equip: "Barbell", n: 15, pattern: "Pull" },
  ];

  return (
    <div className="screen metron-app">
      <window.TopHeader
        crumbs="Programs / Exercise library"
        title="Exercise library"
        sub="412 exercises · 9 custom"
        right={<window.IconPill><window.IcPlus size={18} /></window.IconPill>}
      />

      <div style={{ padding: "0 16px 12px" }}>
        <window.SearchBar placeholder="Search by name, muscle, equipment…" />
      </div>

      {/* Movement pattern pills */}
      <div style={{ padding: "0 16px 14px", display: "flex", gap: 6, overflowX: "auto" }}>
        {patterns.map(p => (
          <div key={p} onClick={() => setPattern(p)} style={{
            flexShrink: 0,
            padding: "6px 12px",
            borderRadius: 99,
            background: pattern === p ? "var(--fg-primary)" : "var(--bg-surface)",
            border: pattern === p ? "1px solid var(--fg-primary)" : "1px solid var(--border-subtle)",
            color: pattern === p ? "white" : "var(--fg-secondary)",
            fontSize: 12, fontWeight: 500,
          }}>{p}</div>
        ))}
      </div>

      {/* Favorites strip */}
      <window.SectionLabel>Favorites</window.SectionLabel>
      <div style={{ padding: "0 16px 14px", display: "flex", gap: 8, overflowX: "auto" }}>
        {exercises.filter(e => e.fav).map((e, i) => (
          <div key={i} style={{
            flexShrink: 0,
            width: 140,
            padding: 12,
            background: "var(--bg-surface)",
            border: "1px solid var(--border-subtle)",
            borderRadius: 10,
            display: "flex", flexDirection: "column", gap: 4,
          }}>
            {/* Placeholder demo bar */}
            <div style={{ height: 36, marginBottom: 4, background: "var(--bg-inset)", borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--fg-tertiary)" }}>
              <window.IcDumbbell size={18} />
            </div>
            <div style={{ fontSize: 12, fontWeight: 500 }}>{e.name}</div>
            <div style={{ fontSize: 10, color: "var(--fg-tertiary)" }}>{e.muscle}</div>
            <div style={{ fontSize: 10, color: "var(--fg-tertiary)" }} className="tab-num">{e.n} clients · 4w</div>
          </div>
        ))}
      </div>

      {/* All exercises list */}
      <window.SectionLabel action="Sort">All exercises</window.SectionLabel>
      <div style={{ padding: "0 16px 14px", background: "var(--bg-surface)", marginLeft: 16, marginRight: 16, borderRadius: 12, border: "1px solid var(--border-subtle)" }}>
        {exercises.filter(e => pattern === "All" || e.pattern === pattern).map((e, i, arr) => (
          <window.ListRow key={i}
            noBorder={i === arr.length - 1}
            leading={
              <div style={{ width: 36, height: 36, borderRadius: 8, background: "var(--bg-inset)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--fg-tertiary)" }}>
                <window.IcDumbbell size={16} />
              </div>
            }
            title={e.name}
            subtitle={<span><span style={{ color: "var(--fg-secondary)" }}>{e.muscle}</span> · <span>{e.equip}</span></span>}
            trailing={
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span className="tab-num" style={{ fontSize: 10, color: "var(--fg-tertiary)" }}>{e.n}</span>
                <window.IcChevR size={16} style={{ color: "var(--fg-tertiary)" }} />
              </div>
            }
          />
        ))}
      </div>

      <div style={{ height: 80 }} />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SCREEN — Exercise Detail (Back squat, with per-client history)
function ExerciseDetail() {
  // mini distribution: how many clients use this exercise at each rep range
  const dist = [3, 5, 8, 12, 18, 14, 9, 4, 2, 1]; // 1-3, 4-5, 6-7, 8-10, etc
  const w = 320, h = 110, pad = { l: 24, r: 8, t: 14, b: 20 };
  const max = Math.max(...dist);
  const bw = (w - pad.l - pad.r) / dist.length;

  return (
    <div className="screen metron-app">
      <window.TopHeader
        crumbs="Library / Back squat"
        right={
          <div style={{ display: "flex", gap: 6 }}>
            <window.IconPill><window.IcSparkle size={16} /></window.IconPill>
            <window.IconPill><window.IcMore size={18} /></window.IconPill>
          </div>
        }
      />
      <div style={{ padding: "0 20px 14px" }}>
        <div style={{ fontSize: 11, color: "var(--fg-secondary)", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 500 }}>Squat pattern · barbell</div>
        <div style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.025em", marginTop: 4 }}>Back squat</div>
        <div style={{ marginTop: 8, display: "flex", gap: 6, flexWrap: "wrap" }}>
          <window.Tag tone="neutral">Quads</window.Tag>
          <window.Tag tone="neutral">Glutes</window.Tag>
          <window.Tag tone="neutral">Posterior chain</window.Tag>
          <window.Tag tone="info">Compound</window.Tag>
        </div>
      </div>

      {/* Image placeholder */}
      <div style={{ padding: "0 16px 14px" }}>
        <div style={{
          aspectRatio: "16 / 9",
          background: "var(--bg-inset)",
          borderRadius: 12,
          display: "flex", alignItems: "center", justifyContent: "center",
          color: "var(--fg-tertiary)", fontSize: 12, fontFamily: "var(--font-mono)",
          backgroundImage: "repeating-linear-gradient(45deg, var(--bg-inset) 0 10px, var(--border-subtle) 10px 11px)",
        }}>
          [ demo loop · drop video ]
        </div>
      </div>

      {/* Usage across roster */}
      <window.SectionLabel>Usage across roster</window.SectionLabel>
      <div style={{ padding: "0 16px 14px" }}>
        <div className="chart-card">
          <div className="q">How are your clients training this lift?</div>
          <div style={{ padding: "10px 6px 0" }}>
            <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={h} style={{ display: "block" }}>
              {[0, 0.5, 1].map(p => {
                const v = max * p;
                const yp = pad.t + (1 - p) * (h - pad.t - pad.b);
                return (
                  <g key={p}>
                    <line x1={pad.l} x2={w - pad.r} y1={yp} y2={yp} stroke="var(--border-subtle)" strokeWidth="0.5" />
                    <text x={pad.l - 4} y={yp + 3} fontSize="8" textAnchor="end" fill="var(--fg-tertiary)" fontFamily="var(--font-mono)">{Math.round(v)}</text>
                  </g>
                );
              })}
              {dist.map((v, i) => {
                const x = pad.l + i * bw + 2;
                const bh = (v / max) * (h - pad.t - pad.b);
                return <rect key={i} x={x} y={h - pad.b - bh} width={bw - 4} height={bh} rx="1.5" fill="var(--accent-primary)" opacity={0.7 + (v / max) * 0.3} />;
              })}
              {["1-3", "", "6-7", "", "10-12", "", "15+", "", "", ""].map((l, i) => (
                <text key={i} x={pad.l + i * bw + bw / 2} y={h - 6} fontSize="8" textAnchor="middle" fill="var(--fg-tertiary)" fontFamily="var(--font-mono)">{l}</text>
              ))}
            </svg>
          </div>
          <div className="conclusion">Most clients train in 6–10 rep range — hypertrophy block territory.</div>
          <div className="source">Across 76 prescriptions in last 12 weeks.</div>
        </div>
      </div>

      {/* History sidebar (per-client) */}
      <window.SectionLabel action="View all">Recent — Sarah Jones</window.SectionLabel>
      <div style={{ padding: "0 16px 14px", display: "flex", flexDirection: "column", gap: 6 }}>
        {[
          { d: "May 16", pres: "4×6 @ 80%", actual: "4×6 @ 144kg", delta: "+2 kg", tone: "good", rpe: 8.5 },
          { d: "May 13", pres: "4×6 @ 78%", actual: "4×6 @ 142kg", delta: "PR", tone: "good", rpe: 8.5 },
          { d: "May 9", pres: "4×6 @ 75%", actual: "4×6 @ 137kg", delta: "On plan", tone: "muted", rpe: 8 },
          { d: "May 6", pres: "3×8 @ 70%", actual: "3×8 @ 128kg", delta: "On plan", tone: "muted", rpe: 7.5 },
        ].map((s, i) => (
          <div key={i} style={{
            background: "var(--bg-surface)",
            border: "1px solid var(--border-subtle)",
            borderRadius: 10, padding: "10px 12px",
            display: "flex", alignItems: "center", gap: 12,
          }}>
            <div style={{ width: 38 }}>
              <div style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>{s.d.split(" ")[0]}</div>
              <div className="tab-num" style={{ fontSize: 15, fontWeight: 600, letterSpacing: "-0.02em" }}>{s.d.split(" ")[1]}</div>
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="tab-num" style={{ fontSize: 13, fontWeight: 500 }}>{s.actual}</div>
              <div style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>Planned {s.pres} · RPE {s.rpe}</div>
            </div>
            <window.Tag tone={s.tone === "muted" ? "neutral" : s.tone}>{s.delta}</window.Tag>
          </div>
        ))}
      </div>

      <div style={{ height: 80 }} />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SCREEN — Assign Program flow
function AssignProgram() {
  return (
    <div className="screen metron-app">
      <window.TopHeader
        crumbs="Hypertrophy block / Assign"
        right={<window.IconPill><window.IcX size={18} /></window.IconPill>}
      />

      <div style={{ padding: "0 20px 14px" }}>
        <div style={{ fontSize: 11, color: "var(--fg-secondary)", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 500 }}>Step 2 of 3</div>
        <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: "-0.02em", marginTop: 4 }}>Assign Hypertrophy block</div>
        <div style={{ fontSize: 12, color: "var(--fg-secondary)", marginTop: 4 }}>Pick the clients, the start date, and load reference.</div>
      </div>

      {/* Progress dots */}
      <div style={{ padding: "0 20px 14px", display: "flex", gap: 4 }}>
        {[1, 1, 0].map((d, i) => (
          <div key={i} style={{ flex: 1, height: 3, borderRadius: 99, background: d ? "var(--accent-primary)" : "var(--bg-inset)" }} />
        ))}
      </div>

      {/* Clients */}
      <window.SectionLabel action="Search">Selected clients · 2</window.SectionLabel>
      <div style={{ padding: "0 16px 14px", display: "flex", flexDirection: "column", gap: 6 }}>
        {[
          { n: "Sarah Jones", e1rm: "183 kg", note: "Current squat baseline" },
          { n: "Tom Reilly", e1rm: "192 kg", note: "Current squat baseline" },
        ].map((c, i) => (
          <div key={i} style={{
            background: "var(--bg-surface)", border: "1px solid var(--border-subtle)",
            borderRadius: 10, padding: "10px 12px",
            display: "flex", alignItems: "center", gap: 10,
          }}>
            <window.Avatar name={c.n} size={32} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 500 }}>{c.n}</div>
              <div style={{ fontSize: 11, color: "var(--fg-tertiary)" }} className="tab-num">{c.note} · {c.e1rm}</div>
            </div>
            <div style={{ width: 22, height: 22, borderRadius: 99, background: "var(--accent-primary)", color: "white", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <window.IcCheck size={12} />
            </div>
          </div>
        ))}
        <button style={{
          padding: 10, borderRadius: 10,
          background: "var(--bg-inset)", border: "1.5px dashed var(--border-default)",
          color: "var(--fg-secondary)", fontSize: 13, fontWeight: 500,
          display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
        }}>
          <window.IcPlus size={14} /> Add another client
        </button>
      </div>

      {/* Start date + training days */}
      <window.SectionLabel>Schedule</window.SectionLabel>
      <div style={{ padding: "0 16px 14px" }}>
        <div className="card" style={{ padding: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <div>
              <div style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>Starts</div>
              <div style={{ fontSize: 15, fontWeight: 600, marginTop: 2 }}>Mon · May 25</div>
            </div>
            <window.IconPill><window.IcCalendar size={16} /></window.IconPill>
          </div>
          <div style={{ fontSize: 11, color: "var(--fg-tertiary)", marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 500 }}>Training days · 3 / week</div>
          <div style={{ display: "flex", gap: 6 }}>
            {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => {
              const on = [0, 2, 4].includes(i);
              return (
                <div key={i} style={{
                  flex: 1, aspectRatio: 1,
                  borderRadius: 8,
                  background: on ? "var(--accent-primary)" : "var(--bg-inset)",
                  color: on ? "white" : "var(--fg-tertiary)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 13, fontWeight: 600,
                }}>{d}</div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Load reference */}
      <window.SectionLabel>Load reference</window.SectionLabel>
      <div style={{ padding: "0 16px 16px", display: "flex", flexDirection: "column", gap: 8 }}>
        {[
          { id: "current", t: "Use current e1RMs", s: "Pulls latest from each client's logs", on: true },
          { id: "test", t: "Schedule a lift test", s: "Adds test day before block starts" },
          { id: "manual", t: "Set manually per client", s: "Override starting weights" },
        ].map(o => (
          <div key={o.id} style={{
            background: "var(--bg-surface)",
            border: o.on ? "1.5px solid var(--accent-primary)" : "1px solid var(--border-subtle)",
            borderRadius: 10, padding: 12,
            display: "flex", alignItems: "center", gap: 10,
          }}>
            <div style={{
              width: 18, height: 18, borderRadius: 99,
              border: `1.5px solid ${o.on ? "var(--accent-primary)" : "var(--border-default)"}`,
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              {o.on && <div style={{ width: 8, height: 8, borderRadius: 99, background: "var(--accent-primary)" }} />}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 500 }}>{o.t}</div>
              <div style={{ fontSize: 11, color: "var(--fg-tertiary)", marginTop: 1 }}>{o.s}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Preview first week */}
      <window.SectionLabel>First week preview · Sarah</window.SectionLabel>
      <div style={{ padding: "0 16px 16px" }}>
        <div className="card" style={{ padding: 14 }}>
          {[
            { d: "Mon", n: "Lower 1", ex: ["Squat 4×6 @ 144 kg", "RDL 3×8 @ RPE 7"] },
            { d: "Wed", n: "Upper", ex: ["Bench 4×6 @ 96 kg", "Pull-up 3×8"] },
            { d: "Fri", n: "Lower 2", ex: ["Front sq 3×8 @ 110", "Lunge 3×10"] },
          ].map((s, i) => (
            <div key={i} style={{
              display: "flex", gap: 10, paddingBottom: i < 2 ? 12 : 0,
              marginBottom: i < 2 ? 12 : 0,
              borderBottom: i < 2 ? "1px solid var(--border-subtle)" : "none",
            }}>
              <div style={{ width: 38 }}>
                <div className="tab-num" style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>{s.d}</div>
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12, fontWeight: 500 }}>{s.n}</div>
                {s.ex.map((e, j) => (
                  <div key={j} className="tab-num" style={{ fontSize: 11, color: "var(--fg-secondary)", marginTop: 2 }}>{e}</div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom CTA */}
      <div style={{ padding: "0 16px 16px", display: "flex", gap: 8 }}>
        <button className="btn btn-secondary" style={{ flex: 1 }}>Back</button>
        <button className="btn btn-primary" style={{ flex: 1.5 }}>Continue → Visibility</button>
      </div>

      <div style={{ height: 80 }} />
    </div>
  );
}

Object.assign(window, {
  ProgramsList, ProgramBuilder, ExerciseLibrary, ExerciseDetail, AssignProgram,
});
