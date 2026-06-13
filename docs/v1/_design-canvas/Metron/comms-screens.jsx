// Metron — Communication & Reports (Coach)
// 4 screens: Inbox list · Thread detail (w/ check-in reply) · Reports list · Generated report

// ─────────────────────────────────────────────────────────────
// SCREEN — Inbox (threads)
function InboxThreads() {
  const [filter, setFilter] = React.useState("all");
  const threads = [
    { n: "Sarah Jones", last: "Got it — feeling much better this morning.", time: "2m", unread: 0, attachedCheckin: true, pri: "risk" },
    { n: "Marcus Lee", last: "Should I cut the third set if it feels heavy?", time: "1h", unread: 2 },
    { n: "Priya Shah", last: "[ Coach reply pending check-in ]", time: "3h", unread: 0, draft: true },
    { n: "Naomi Park", last: "Done with Wednesday — felt strong.", time: "yesterday", unread: 1, pri: "good" },
    { n: "Tom Reilly", last: "Quick question on grip width for bench…", time: "yesterday", unread: 0 },
    { n: "Dean Okafor", last: "Submitted my first check-in! 🙌", time: "2d", unread: 0 },
    { n: "Mia Carter", last: "Travel week — I'll catch up Sunday.", time: "3d", unread: 0 },
  ];

  return (
    <div className="screen metron-app">
      <window.TopHeader
        back={false}
        crumbs="Inbox"
        right={
          <div style={{ display: "flex", gap: 6 }}>
            <window.IconPill><window.IcSearch size={16} /></window.IconPill>
            <window.IconPill><window.IcPlus size={18} /></window.IconPill>
          </div>
        }
        title="Inbox"
        sub="3 unread · 2 check-in replies pending"
      />

      <div style={{ padding: "0 16px 14px" }}>
        <window.SegmentedTabs
          active={filter}
          onChange={setFilter}
          tabs={[{ id: "all", label: "All · 12" }, { id: "unread", label: "Unread · 3" }, { id: "checkin", label: "Check-ins · 2" }]}
          size="sm"
        />
      </div>

      <div style={{ padding: "0 16px 14px", background: "var(--bg-surface)", marginLeft: 16, marginRight: 16, borderRadius: 12, border: "1px solid var(--border-subtle)" }}>
        {threads.map((t, i, arr) => (
          <div key={i} style={{
            display: "flex", alignItems: "flex-start", gap: 12,
            padding: "12px 0",
            borderBottom: i < arr.length - 1 ? "1px solid var(--border-subtle)" : "none",
            cursor: "pointer",
          }}>
            <div style={{ position: "relative" }}>
              <window.Avatar name={t.n} size={40} />
              {t.pri && <span className={`dot ${t.pri}`} style={{ position: "absolute", bottom: -1, right: -1, width: 11, height: 11, border: "2px solid var(--bg-surface)", borderRadius: 99 }} />}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8 }}>
                <span style={{ fontSize: 14, fontWeight: t.unread ? 600 : 500 }}>{t.n}</span>
                <span style={{ fontSize: 11, color: "var(--fg-tertiary)", flexShrink: 0 }} className="tab-num">{t.time}</span>
              </div>
              <div style={{
                fontSize: 12, marginTop: 2,
                color: t.unread ? "var(--fg-primary)" : "var(--fg-tertiary)",
                fontWeight: t.unread ? 500 : 400,
                whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                fontStyle: t.draft ? "italic" : "normal",
              }}>{t.last}</div>
              {(t.attachedCheckin || t.draft || t.unread > 0) && (
                <div style={{ marginTop: 6, display: "flex", gap: 6 }}>
                  {t.attachedCheckin && <window.Tag tone="warn">Check-in pending</window.Tag>}
                  {t.draft && <window.Tag tone="info">Draft reply</window.Tag>}
                  {t.unread > 0 && (
                    <span style={{
                      padding: "2px 7px", borderRadius: 99,
                      background: "var(--accent-primary)", color: "white",
                      fontSize: 10, fontWeight: 600, fontVariantNumeric: "tabular-nums",
                    }}>{t.unread}</span>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <div style={{ height: 80 }} />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SCREEN — Thread Detail (with attached check-in to reply to)
function InboxThread() {
  return (
    <div className="screen metron-app">
      <window.TopHeader
        crumbs="Inbox / Sarah Jones"
        right={<window.IconPill><window.IcMore size={18} /></window.IconPill>}
      />

      {/* Mini client banner */}
      <div style={{ padding: "0 16px 12px" }}>
        <div style={{
          background: "var(--bg-surface)",
          border: "1px solid var(--border-subtle)",
          borderRadius: 12, padding: "10px 12px",
          display: "flex", alignItems: "center", gap: 10,
        }}>
          <window.Avatar name="Sarah Jones" size={36} color="#8B5A2B" />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 14, fontWeight: 600 }}>Sarah Jones</div>
            <div style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>Hypertrophy · Wk 4 · last check-in Sun</div>
          </div>
          <window.Tag tone="risk">Load risk</window.Tag>
        </div>
      </div>

      {/* Attached check-in summary */}
      <window.SectionLabel>Sunday's check-in</window.SectionLabel>
      <div style={{ padding: "0 16px 14px" }}>
        <div style={{
          background: "var(--bg-inset)",
          borderRadius: 12, padding: 12,
          display: "flex", flexDirection: "column", gap: 10,
        }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 6 }}>
            {[
              ["Sleep", 4, "good"], ["Energy", 3, "warn"], ["Stress", 3, "warn"],
              ["Soreness", 2, "risk"], ["Mood", 4, "good"],
            ].map(([l, v, t], i) => (
              <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                <span style={{ fontSize: 9, color: "var(--fg-tertiary)", textTransform: "uppercase", letterSpacing: "0.04em" }}>{l}</span>
                <div style={{ display: "flex", gap: 2 }}>
                  {[1, 2, 3, 4, 5].map(n => (
                    <div key={n} style={{ width: 3, height: 10, borderRadius: 1.5, background: n <= v ? `var(--status-${t})` : "var(--border-subtle)" }} />
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div style={{
            fontSize: 12, color: "var(--fg-primary)", lineHeight: 1.5,
            padding: "8px 10px", background: "var(--bg-surface)", borderRadius: 8,
          }}>"Hit a heavy 3 on squat, felt good but woke up tight. Some twinge in the left knee on the last set."</div>
        </div>
      </div>

      {/* Messages */}
      <div style={{ padding: "0 16px 14px", display: "flex", flexDirection: "column", gap: 10 }}>
        <div style={{ textAlign: "center", fontSize: 10, color: "var(--fg-tertiary)", letterSpacing: "0.04em" }}>Sunday · 8:42 pm</div>
        <window.MessageBubble text="Sent my check-in! Felt strong on squat but the knee was a bit cranky." time="Sun 8:42" />
        <div style={{ textAlign: "center", fontSize: 10, color: "var(--fg-tertiary)", letterSpacing: "0.04em" }}>Monday · 7:18 am</div>
        <window.MessageBubble me time="7:18 am" text="Got it — let's pull the third squat day this week and we'll let that knee settle. I'll update the program tonight." />
        <window.MessageBubble text="That sounds good. Should I still do upper on Wednesday?" time="7:21 am" />
        <window.MessageBubble me time="7:22 am" text="Yes — keep upper as-is. Easier squats Friday, then we'll reassess Sunday." />
        <window.MessageBubble text="Got it — feeling much better this morning." time="just now" />
      </div>

      {/* Quick-reply chips */}
      <div style={{ padding: "0 16px 10px", display: "flex", gap: 6, overflowX: "auto" }}>
        {["👍 Got it", "Great work", "Let's hop on a call", "Adjusting your program"].map((c, i) => (
          <div key={i} style={{
            flexShrink: 0, padding: "8px 12px",
            background: "var(--bg-surface)", border: "1px solid var(--border-subtle)",
            borderRadius: 99, fontSize: 12, color: "var(--fg-secondary)", fontWeight: 500,
          }}>{c}</div>
        ))}
      </div>

      {/* Composer */}
      <div style={{ padding: "0 16px 16px" }}>
        <div style={{
          background: "var(--bg-surface)", border: "1px solid var(--border-subtle)",
          borderRadius: 14, padding: "10px 12px",
          display: "flex", alignItems: "center", gap: 10,
        }}>
          <window.IcPlus size={20} style={{ color: "var(--fg-tertiary)" }} />
          <input placeholder="Message Sarah…" style={{
            flex: 1, border: "none", background: "transparent",
            fontFamily: "inherit", fontSize: 14, outline: "none",
          }} />
          <div style={{
            width: 32, height: 32, borderRadius: 99,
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
// SCREEN — Reports list
function ReportsList() {
  return (
    <div className="screen metron-app">
      <window.TopHeader
        back={false}
        crumbs="Reports"
        right={<window.IconPill><window.IcPlus size={18} /></window.IconPill>}
        title="Reports"
        sub="Client progress · roster · exports"
      />

      <window.SectionLabel>Generate new</window.SectionLabel>
      <div style={{ padding: "0 16px 14px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        <ReportCard I={window.IcUser} title="Client progress" sub="Per-client · 4–12 wk window" />
        <ReportCard I={window.IcUsers} title="Roster report" sub="Weekly · roll-up" />
        <ReportCard I={window.IcFileText} title="Data export" sub="CSV · GDPR" />
        <ReportCard I={window.IcSparkle} title="AI summary" sub="Coach reviewed" tag="Phase 3" />
      </div>

      <window.SectionLabel action="Sort">Recent exports</window.SectionLabel>
      <div style={{ padding: "0 16px 16px" }}>
        <div style={{ background: "var(--bg-surface)", border: "1px solid var(--border-subtle)", borderRadius: 12, overflow: "hidden" }}>
          {[
            { n: "Sarah Jones · 8-wk progress", d: "May 16", size: "1.2 MB · PDF", color: "#8B5A2B" },
            { n: "Roster weekly · May W20", d: "May 13", size: "284 KB · PDF", color: "var(--fg-tertiary)" },
            { n: "Tom Reilly · 12-wk progress", d: "May 11", size: "1.4 MB · PDF", color: "#4A6B9A" },
            { n: "GDPR export · Mia Carter", d: "May 9", size: "612 KB · ZIP", color: "var(--fg-tertiary)" },
          ].map((r, i, arr) => (
            <div key={i} style={{
              display: "flex", alignItems: "center", gap: 12,
              padding: "12px 14px",
              borderBottom: i < arr.length - 1 ? "1px solid var(--border-subtle)" : "none",
            }}>
              <div style={{ width: 36, height: 36, borderRadius: 8, background: "var(--bg-inset)", color: r.color, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <window.IcFileText size={16} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 500 }}>{r.n}</div>
                <div style={{ fontSize: 11, color: "var(--fg-tertiary)" }} className="tab-num">{r.d} · {r.size}</div>
              </div>
              <window.IconPill><window.IcMore size={16} /></window.IconPill>
            </div>
          ))}
        </div>
      </div>

      <div style={{ height: 80 }} />
    </div>
  );
}

function ReportCard({ I, title, sub, tag }) {
  return (
    <div style={{
      background: "var(--bg-surface)",
      border: "1px solid var(--border-subtle)",
      borderRadius: 12, padding: 12,
      display: "flex", flexDirection: "column", gap: 6,
      position: "relative",
    }}>
      {tag && <span style={{ position: "absolute", top: 8, right: 8, fontSize: 9, fontWeight: 500, color: "var(--fg-tertiary)", letterSpacing: "0.04em", textTransform: "uppercase" }}>{tag}</span>}
      <I size={18} style={{ color: "var(--accent-primary)" }} />
      <div style={{ fontSize: 13, fontWeight: 600, marginTop: 6 }}>{title}</div>
      <div style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>{sub}</div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SCREEN — Generated Client Progress Report
function ClientReport() {
  const sq = [170, 172, 174, 176, 178, 180, 182, 183];
  const w = 320, h = 100, pad = { l: 8, r: 8, t: 12, b: 12 };
  const min = 168, max = 186;
  const xs = sq.map((_, i) => pad.l + (i * (w - pad.l - pad.r)) / (sq.length - 1));
  const y = (v) => pad.t + ((max - v) / (max - min)) * (h - pad.t - pad.b);
  const d = sq.map((v, i) => `${i === 0 ? "M" : "L"}${xs[i].toFixed(1)} ${y(v).toFixed(1)}`).join(" ");

  return (
    <div className="screen metron-app">
      <window.TopHeader
        crumbs="Reports / Sarah · 8-wk"
        right={
          <div style={{ display: "flex", gap: 6 }}>
            <window.IconPill><window.IcSend size={16} /></window.IconPill>
            <window.IconPill><window.IcMore size={18} /></window.IconPill>
          </div>
        }
      />

      {/* Report cover-ish */}
      <div style={{ padding: "0 20px 14px" }}>
        <div style={{ fontSize: 11, color: "var(--fg-secondary)", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 500 }}>8-week progress · Mar 25 → May 18</div>
        <div style={{ fontSize: 26, fontWeight: 600, letterSpacing: "-0.02em", marginTop: 4 }}>Sarah Jones</div>
        <div style={{ fontSize: 12, color: "var(--fg-secondary)", marginTop: 4 }}>Hypertrophy block · Coach: Alex Chen</div>
      </div>

      {/* Headline tiles */}
      <div style={{ padding: "0 16px 14px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        <HeroTile label="Squat e1RM" v="183" unit="kg" delta="+12.5" tone="good" />
        <HeroTile label="Bodyweight" v="70.0" unit="kg" delta="−2.4" tone="good" />
        <HeroTile label="Adherence" v="92" unit="%" delta="14-streak" tone="good" />
        <HeroTile label="Volume" v="178" unit="t" delta="+22%" tone="good" />
      </div>

      {/* Headline narrative */}
      <div style={{ padding: "0 16px 14px" }}>
        <div className="card" style={{ padding: 14, background: "var(--bg-inset)" }}>
          <div style={{ fontSize: 11, color: "var(--accent-primary)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 6 }}>Summary</div>
          <div style={{ fontSize: 13, lineHeight: 1.55 }}>
            Sarah has had a strong eight weeks. Squat e1RM is up <b>12.5 kg (+7.3%)</b> with consistent progression and four PRs. Adherence held at <b>92%</b> with a 14-session streak. Load ramp pushed into the risk band in W7 — managed with a Friday deload.
          </div>
        </div>
      </div>

      {/* e1RM mini chart */}
      <window.SectionLabel>Squat trend</window.SectionLabel>
      <div style={{ padding: "0 16px 14px" }}>
        <div className="card" style={{ padding: 14 }}>
          <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={h} style={{ display: "block" }}>
            <path d={d} fill="none" stroke="var(--accent-primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            {sq.map((v, i) => <circle key={i} cx={xs[i]} cy={y(v)} r="2.5" fill="var(--accent-primary)" />)}
          </svg>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6, fontSize: 11, color: "var(--fg-tertiary)" }} className="tab-num">
            <span>170 kg · Mar 25</span><span>183 kg · May 18</span>
          </div>
        </div>
      </div>

      {/* Highlights & focus */}
      <window.SectionLabel>What went well</window.SectionLabel>
      <div style={{ padding: "0 16px 14px", display: "flex", flexDirection: "column", gap: 6 }}>
        {[
          "Squat technique cleaner — knees tracking through full ROM",
          "4 PRs across squat — strong progressive overload",
          "Bodyweight trending down without losing strength",
          "Check-in compliance: 8/8 weeks",
        ].map((p, i) => (
          <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: "8px 12px", background: "var(--bg-surface)", border: "1px solid var(--border-subtle)", borderRadius: 8 }}>
            <window.IcCheck size={14} style={{ color: "var(--status-good)", flexShrink: 0, marginTop: 2 }} />
            <span style={{ fontSize: 13, color: "var(--fg-primary)" }}>{p}</span>
          </div>
        ))}
      </div>

      <window.SectionLabel>Next block — focus</window.SectionLabel>
      <div style={{ padding: "0 16px 16px", display: "flex", flexDirection: "column", gap: 6 }}>
        {[
          "Manage volume ramp — keep ACWR in 0.8–1.3 band",
          "Continue squat progression — target 188 kg",
          "Add posterior chain accessory work (knee tracking)",
        ].map((p, i) => (
          <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: "8px 12px", background: "var(--bg-surface)", border: "1px solid var(--border-subtle)", borderRadius: 8 }}>
            <window.IcTarget size={14} style={{ color: "var(--accent-primary)", flexShrink: 0, marginTop: 2 }} />
            <span style={{ fontSize: 13, color: "var(--fg-primary)" }}>{p}</span>
          </div>
        ))}
      </div>

      <div style={{ padding: "0 16px 16px", display: "flex", gap: 8 }}>
        <button className="btn btn-secondary" style={{ flex: 1 }}><window.IcRefresh size={14} /> Regenerate</button>
        <button className="btn btn-primary" style={{ flex: 1.5 }}>Send to Sarah</button>
      </div>

      <div style={{ height: 80 }} />
    </div>
  );
}

function HeroTile({ label, v, unit, delta, tone }) {
  return (
    <div style={{
      background: "var(--bg-surface)",
      border: "1px solid var(--border-subtle)",
      borderRadius: 10, padding: "12px 14px",
    }}>
      <div style={{ fontSize: 10, color: "var(--fg-secondary)", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 500 }}>{label}</div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 3, marginTop: 4 }}>
        <span className="tab-num" style={{ fontSize: 22, fontWeight: 600, letterSpacing: "-0.02em" }}>{v}</span>
        <span style={{ fontSize: 10, color: "var(--fg-tertiary)" }}>{unit}</span>
      </div>
      <div style={{ marginTop: 2, fontSize: 11, fontWeight: 500, color: `var(--status-${tone})` }} className="tab-num">{delta}</div>
    </div>
  );
}

Object.assign(window, {
  InboxThreads, InboxThread, ReportsList, ClientReport,
});
