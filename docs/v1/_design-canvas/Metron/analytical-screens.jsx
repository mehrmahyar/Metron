// Metron — Analytical drilldowns: smart, multi-metric, comparison-driven screens
// Pillar radar · 1RM dashboard · Block-over-block · Body measurements ·
// Body comp multi-metric · V×I scatter · Goals & projections · Cohort · Recovery×Perf

const TONE = (s) => `var(--status-${s})`;

// ─────────────────────────────────────────────────────────────
// SCREEN — Six Pillar Radar (this week vs 4w ago)
function PillarRadarScreen() {
  const pillars = [
    { name: "Perf",      now: 78, then: 68, delta: "+10" },
    { name: "1RMs",      now: 82, then: 74, delta: "+8" },
    { name: "Load",      now: 42, then: 68, delta: "−26", warn: true },
    { name: "Adapt",     now: 64, then: 70, delta: "−6", warn: true },
    { name: "Precision", now: 88, then: 82, delta: "+6" },
    { name: "Body",      now: 76, then: 70, delta: "+6" },
  ];
  const cx = 160, cy = 160, R = 110;
  const angle = (i) => -Math.PI / 2 + (i / 6) * 2 * Math.PI;
  const pt = (i, r) => [cx + Math.cos(angle(i)) * r, cy + Math.sin(angle(i)) * r];
  const poly = (vals) => vals.map((v, i) => pt(i, R * (v / 100)).join(",")).join(" ");
  const labelPt = (i) => pt(i, R + 18);

  return (
    <div className="screen metron-app">
      <window.TopHeader
        crumbs="Sarah Jones / Analytics / Pillar overview"
        right={<window.IconPill><window.IcInfo size={18} /></window.IconPill>}
      />

      <div style={{ padding: "0 20px 12px" }}>
        <div style={{ fontSize: 11, color: "var(--fg-secondary)", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 500 }}>Six pillars · comparison</div>
        <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: "-0.02em", marginTop: 4 }}>This week vs 4 weeks ago</div>
        <div style={{ marginTop: 8, display: "flex", gap: 12, alignItems: "center" }}>
          <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11 }}>
            <span style={{ width: 12, height: 4, background: "var(--accent-primary)", borderRadius: 2 }} /> Now
          </span>
          <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11 }}>
            <span style={{ width: 12, height: 4, background: "var(--fg-tertiary)", borderRadius: 2, opacity: 0.6 }} /> 4 wks ago
          </span>
        </div>
      </div>

      {/* Radar */}
      <div style={{ padding: "0 16px 14px", display: "flex", justifyContent: "center" }}>
        <svg viewBox="0 0 320 320" width="100%" style={{ maxWidth: 320 }}>
          {/* concentric rings */}
          {[0.25, 0.5, 0.75, 1].map(p => (
            <polygon key={p}
              points={Array.from({ length: 6 }).map((_, i) => pt(i, R * p).join(",")).join(" ")}
              fill="none" stroke="var(--border-subtle)" strokeWidth="0.6"
            />
          ))}
          {/* axes */}
          {Array.from({ length: 6 }).map((_, i) => {
            const [x, y] = pt(i, R);
            return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="var(--border-subtle)" strokeWidth="0.6" />;
          })}
          {/* then */}
          <polygon points={poly(pillars.map(p => p.then))} fill="var(--fg-tertiary)" fillOpacity="0.12" stroke="var(--fg-tertiary)" strokeWidth="1.2" strokeDasharray="3 3" />
          {/* now */}
          <polygon points={poly(pillars.map(p => p.now))} fill="var(--accent-primary)" fillOpacity="0.22" stroke="var(--accent-primary)" strokeWidth="2" />
          {/* now points */}
          {pillars.map((p, i) => {
            const [x, y] = pt(i, R * (p.now / 100));
            return <circle key={i} cx={x} cy={y} r="3.5" fill="var(--accent-primary)" stroke="white" strokeWidth="1.5" />;
          })}
          {/* labels */}
          {pillars.map((p, i) => {
            const [x, y] = labelPt(i);
            return (
              <g key={i}>
                <text x={x} y={y - 3} fontSize="11" fill="var(--fg-primary)" textAnchor="middle" fontWeight="500">{p.name}</text>
                <text x={x} y={y + 9} fontSize="10" fill={p.warn ? TONE("warn") : TONE("good")} textAnchor="middle" fontFamily="var(--font-mono)" fontWeight="600">{p.delta}</text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Per-pillar deltas */}
      <window.SectionLabel>Per-pillar change</window.SectionLabel>
      <div style={{ padding: "0 16px 16px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        {pillars.map((p, i) => (
          <div key={i} style={{
            background: "var(--bg-surface)", border: "1px solid var(--border-subtle)",
            borderRadius: 10, padding: "10px 12px",
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <span style={{ fontSize: 11, color: "var(--fg-secondary)", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 500 }}>{p.name}</span>
              <span className="tab-num" style={{ fontSize: 12, fontWeight: 600, color: p.warn ? TONE("warn") : TONE("good") }}>{p.delta}</span>
            </div>
            <div style={{ marginTop: 6, position: "relative", height: 6, background: "var(--bg-inset)", borderRadius: 99 }}>
              <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${p.then}%`, background: "var(--fg-tertiary)", borderRadius: 99, opacity: 0.4 }} />
              <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${p.now}%`, background: p.warn ? TONE("warn") : "var(--accent-primary)", borderRadius: 99 }} />
            </div>
            <div className="tab-num mono" style={{ fontSize: 10, color: "var(--fg-tertiary)", marginTop: 4 }}>{p.then} → {p.now}</div>
          </div>
        ))}
      </div>

      <div style={{ height: 80 }} />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SCREEN — 1RM Dashboard (3 lifts overlay, balance, Wilks)
function OneRMDashboard() {
  const wks = ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8"];
  // normalized to start = 100
  const sq  = [100.0, 101.1, 102.4, 103.5, 104.5, 105.8, 106.9, 107.6];
  const bp  = [100.0, 100.7, 101.5, 102.2, 102.6, 103.2, 103.7, 104.0];
  const dl  = [100.0, 101.0, 101.9, 102.8, 103.7, 104.4, 104.9, 105.0];
  const w = 350, h = 170, pad = { l: 26, r: 8, t: 12, b: 22 };
  const min = 99, max = 108;
  const xs = sq.map((_, i) => pad.l + (i * (w - pad.l - pad.r)) / (sq.length - 1));
  const y = (v) => pad.t + ((max - v) / (max - min)) * (h - pad.t - pad.b);
  const d = (vals) => vals.map((v, i) => `${i === 0 ? "M" : "L"}${xs[i].toFixed(1)} ${y(v).toFixed(1)}`).join(" ");

  // balance
  const cur = { sq: 183, bp: 122.5, dl: 210 };
  const total = cur.sq + cur.bp + cur.dl;
  const pct = { sq: (cur.sq / total) * 100, bp: (cur.bp / total) * 100, dl: (cur.dl / total) * 100 };
  // Ideal classical ratio: squat=1, bench=0.75, dl=1.25 → 3 total
  const ideal = { sq: 33.3, bp: 25, dl: 41.7 };

  return (
    <div className="screen metron-app">
      <window.TopHeader
        crumbs="Sarah / Analytics / 1RMs"
        right={<window.IconPill><window.IcInfo size={18} /></window.IconPill>}
      />

      <div style={{ padding: "0 20px 14px" }}>
        <div style={{ fontSize: 11, color: "var(--fg-secondary)", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 500 }}>1RM dashboard</div>
        <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: "-0.02em", marginTop: 4 }}>Strength snapshot</div>
        <div style={{ fontSize: 12, color: "var(--fg-secondary)", marginTop: 2 }}>Total 515.5 kg · Wilks 327 · 70 kg BW</div>
      </div>

      {/* 3 lift overlay */}
      <div style={{ padding: "0 16px 14px" }}>
        <div className="chart-card">
          <div className="q">All three lifts, normalized — who's leading?</div>
          <div style={{ padding: "8px 6px 0" }}>
            <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={h} style={{ display: "block" }}>
              {[100, 103, 106].map(v => (
                <g key={v}>
                  <line x1={pad.l} x2={w - pad.r} y1={y(v)} y2={y(v)} stroke="var(--border-subtle)" strokeWidth="0.5" />
                  <text x={pad.l - 4} y={y(v) + 3} fontSize="9" textAnchor="end" fill="var(--fg-tertiary)" fontFamily="var(--font-mono)">{v === 100 ? "0%" : `+${v - 100}%`}</text>
                </g>
              ))}
              <path d={d(sq)} fill="none" stroke="var(--accent-primary)" strokeWidth="2.2" strokeLinecap="round" />
              <path d={d(bp)} fill="none" stroke="#8B5A2B" strokeWidth="2.2" strokeLinecap="round" />
              <path d={d(dl)} fill="none" stroke="#5B5BB3" strokeWidth="2.2" strokeLinecap="round" />
              {/* end labels */}
              <text x={xs[xs.length - 1] + 2} y={y(sq[sq.length - 1]) + 3} fontSize="10" fontFamily="var(--font-mono)" fill="var(--accent-primary)" fontWeight="600">SQ</text>
              <text x={xs[xs.length - 1] + 2} y={y(dl[dl.length - 1]) + 3} fontSize="10" fontFamily="var(--font-mono)" fill="#5B5BB3" fontWeight="600">DL</text>
              <text x={xs[xs.length - 1] + 2} y={y(bp[bp.length - 1]) + 3} fontSize="10" fontFamily="var(--font-mono)" fill="#8B5A2B" fontWeight="600">BP</text>
              {wks.map((w, i) => (
                <text key={w} x={xs[i]} y={h - 6} fontSize="9" textAnchor="middle" fill="var(--fg-tertiary)" fontFamily="var(--font-mono)">{w}</text>
              ))}
            </svg>
          </div>
          <div className="conclusion">Squat is leading the block — bench is the lagging lift.</div>
          <div className="source">8 weeks · Epley e1RM · normalized to W1 baseline.</div>
        </div>
      </div>

      {/* Strength balance */}
      <window.SectionLabel>Lift balance · classical S/B/D</window.SectionLabel>
      <div style={{ padding: "0 16px 14px" }}>
        <div className="card" style={{ padding: 14 }}>
          {[
            ["Squat", cur.sq, pct.sq, ideal.sq, "var(--accent-primary)"],
            ["Bench", cur.bp, pct.bp, ideal.bp, "#8B5A2B"],
            ["DL",    cur.dl, pct.dl, ideal.dl, "#5B5BB3"],
          ].map(([n, kg, p, ip, c], i) => (
            <div key={n} style={{ marginBottom: i < 2 ? 10 : 0 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                <span style={{ fontSize: 12, fontWeight: 500 }}>{n}</span>
                <span className="tab-num mono" style={{ fontSize: 12, color: "var(--fg-secondary)" }}>{kg}kg · {p.toFixed(0)}%</span>
              </div>
              <div style={{ height: 8, background: "var(--bg-inset)", borderRadius: 99, position: "relative", overflow: "hidden" }}>
                {/* ideal indicator */}
                <div style={{ position: "absolute", left: `${ip}%`, top: 0, bottom: 0, width: 2, background: "var(--fg-tertiary)" }} />
                <div style={{ height: "100%", width: `${p}%`, background: c, borderRadius: 99 }} />
              </div>
            </div>
          ))}
          <div style={{ marginTop: 10, fontSize: 11, color: "var(--fg-tertiary)", lineHeight: 1.5 }}>
            Bench is 1.7% below classical ratio. Consider a bench-focus mini-block.
          </div>
        </div>
      </div>

      {/* Strength scores */}
      <div style={{ padding: "0 16px 14px", display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
        <ScoreTile l="Total" v="515.5" u="kg" delta="+33" tone="good" />
        <ScoreTile l="Wilks" v="327.4" u="" delta="+18" tone="good" />
        <ScoreTile l="RSQ" v="7.36" u="× BW" delta="+0.42" tone="good" />
      </div>

      <window.SectionLabel>Tested vs estimated</window.SectionLabel>
      <div style={{ padding: "0 16px 16px" }}>
        <div className="card" style={{ padding: "10px 14px" }}>
          {[
            { n: "Squat", v: "183 kg", src: "Estimated", date: "May 16" },
            { n: "Bench", v: "122.5 kg", src: "Tested", date: "Apr 30", tested: true },
            { n: "Deadlift", v: "210 kg", src: "Estimated", date: "May 10" },
          ].map((r, i, arr) => (
            <div key={i} style={{
              display: "flex", alignItems: "center", padding: "10px 0",
              borderBottom: i < arr.length - 1 ? "1px solid var(--border-subtle)" : "none",
            }}>
              <div style={{ flex: 1, fontSize: 13, fontWeight: 500 }}>{r.n}</div>
              <div className="tab-num mono" style={{ fontSize: 13, fontWeight: 600, width: 80, textAlign: "right" }}>{r.v}</div>
              <span className={`badge ${r.tested ? "good" : "neutral"}`} style={{ marginLeft: 10 }}>{r.src}</span>
              <span style={{ fontSize: 10, color: "var(--fg-tertiary)", marginLeft: 8, fontFamily: "var(--font-mono)", width: 44 }}>{r.date}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={{ height: 80 }} />
    </div>
  );
}

function ScoreTile({ l, v, u, delta, tone }) {
  return (
    <div style={{
      background: "var(--bg-surface)", border: "1px solid var(--border-subtle)",
      borderRadius: 10, padding: "12px 12px",
    }}>
      <div style={{ fontSize: 10, color: "var(--fg-secondary)", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 500 }}>{l}</div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 3, marginTop: 4 }}>
        <span className="tab-num mono" style={{ fontSize: 18, fontWeight: 600, letterSpacing: "-0.02em" }}>{v}</span>
        <span style={{ fontSize: 10, color: "var(--fg-tertiary)" }}>{u}</span>
      </div>
      <div style={{ fontSize: 10, color: TONE(tone), fontWeight: 600, marginTop: 1 }} className="tab-num">{delta}</div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SCREEN — Block over Block comparison
function BlockComparison() {
  const metrics = [
    { l: "Avg weekly volume", prev: 17600, cur: 21800, unit: "kg", up: true, diff: "+24%" },
    { l: "Sessions logged", prev: 22, cur: 24, unit: "/24", up: true, diff: "+2" },
    { l: "Adherence", prev: 92, cur: 92, unit: "%", flat: true, diff: "—" },
    { l: "PRs", prev: 2, cur: 4, unit: "", up: true, diff: "+2" },
    { l: "Avg sRPE", prev: 8.0, cur: 8.4, unit: "AU", up: true, diff: "+5%", warn: true },
    { l: "Pain notes", prev: 0, cur: 1, unit: "", warn: true, diff: "+1" },
    { l: "Avg ACWR", prev: 1.05, cur: 1.31, unit: "", warn: true, diff: "+0.26" },
  ];

  return (
    <div className="screen metron-app">
      <window.TopHeader
        crumbs="Sarah / Block vs block"
        right={<window.IconPill><window.IcSparkle size={16} /></window.IconPill>}
      />

      <div style={{ padding: "0 20px 14px" }}>
        <div style={{ fontSize: 11, color: "var(--fg-secondary)", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 500 }}>Block comparison</div>
        <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: "-0.02em", marginTop: 4 }}>This block vs last</div>
      </div>

      {/* Block headers */}
      <div style={{ padding: "0 16px 12px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        <BlockCard
          label="Strength block"
          dates="Feb 25 — Apr 21"
          weeks="8 wks · 24 sessions"
          tone="muted"
        />
        <BlockCard
          label="Hypertrophy block"
          dates="Apr 22 — Jun 16"
          weeks="8 wks · current Wk 4"
          tone="primary"
          current
        />
      </div>

      {/* Diff table */}
      <window.SectionLabel>Key metrics</window.SectionLabel>
      <div style={{ padding: "0 16px 14px" }}>
        <div style={{
          background: "var(--bg-surface)", border: "1px solid var(--border-subtle)",
          borderRadius: 12, overflow: "hidden",
        }}>
          {metrics.map((m, i) => (
            <div key={i} style={{
              display: "grid", gridTemplateColumns: "1fr 70px 70px 56px",
              alignItems: "center", padding: "12px 14px",
              borderBottom: i < metrics.length - 1 ? "1px solid var(--border-subtle)" : "none",
            }}>
              <div style={{ fontSize: 12, color: "var(--fg-secondary)" }}>{m.l}</div>
              <div className="tab-num mono" style={{ fontSize: 13, color: "var(--fg-tertiary)", textAlign: "right" }}>{m.prev}{m.unit && (m.unit.length === 1 || !m.unit.startsWith("/")) ? "" : ""}</div>
              <div className="tab-num mono" style={{ fontSize: 14, fontWeight: 600, color: "var(--fg-primary)", textAlign: "right" }}>{m.cur}{m.unit ? ` ${m.unit}` : ""}</div>
              <div style={{ textAlign: "right" }}>
                <span style={{
                  display: "inline-flex", alignItems: "center", gap: 2,
                  padding: "2px 6px", borderRadius: 4,
                  background: m.flat ? "var(--bg-inset)" : m.warn ? "var(--status-warn-subtle)" : "var(--status-good-subtle)",
                  color: m.flat ? "var(--fg-tertiary)" : m.warn ? TONE("warn") : TONE("good"),
                  fontSize: 10, fontWeight: 600, fontVariantNumeric: "tabular-nums",
                }}>{m.diff}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Insight */}
      <div style={{ padding: "0 16px 14px" }}>
        <div style={{
          padding: 12,
          background: "rgba(176,112,0,0.08)",
          border: "1px solid rgba(176,112,0,0.3)",
          borderRadius: 10,
          display: "flex", gap: 10, alignItems: "flex-start",
        }}>
          <window.IcAlert size={16} style={{ color: TONE("warn"), flexShrink: 0, marginTop: 2 }} />
          <div style={{ fontSize: 12, lineHeight: 1.55, color: "var(--fg-primary)" }}>
            <b>Volume is up 24% but ACWR is 0.26 higher.</b> Same adherence, more PRs — productive — but the pain note + sRPE bump suggest you're at the upper edge of tolerable ramp. Consider a deload at W6.
          </div>
        </div>
      </div>

      {/* Block totals visual */}
      <window.SectionLabel>Weekly volume — overlay</window.SectionLabel>
      <div style={{ padding: "0 16px 16px" }}>
        <div className="card" style={{ padding: 14 }}>
          <BlockVolumeOverlay
            prev={[17000, 17400, 17800, 18000, 17200, 18100, 17900, 18200]}
            cur={[18200, 19500, 20800, 22100, 19500, 21200, 22500, 28100]}
          />
        </div>
      </div>

      <div style={{ height: 80 }} />
    </div>
  );
}

function BlockCard({ label, dates, weeks, tone, current }) {
  return (
    <div style={{
      background: "var(--bg-surface)",
      border: `1.5px solid ${current ? "var(--accent-primary)" : "var(--border-subtle)"}`,
      borderRadius: 12, padding: 12,
    }}>
      {current && <div style={{ fontSize: 9, color: "var(--accent-primary)", fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 4 }}>Current</div>}
      <div style={{ fontSize: 13, fontWeight: 600 }}>{label}</div>
      <div className="tab-num mono" style={{ fontSize: 10, color: "var(--fg-tertiary)", marginTop: 2 }}>{dates}</div>
      <div style={{ fontSize: 11, color: "var(--fg-secondary)", marginTop: 4 }}>{weeks}</div>
    </div>
  );
}

function BlockVolumeOverlay({ prev, cur }) {
  const w = 320, h = 140, pad = { l: 24, r: 8, t: 8, b: 20 };
  const max = Math.max(...prev, ...cur) * 1.1;
  const xs = prev.map((_, i) => pad.l + (i * (w - pad.l - pad.r)) / (prev.length - 1));
  const y = (v) => pad.t + (1 - v / max) * (h - pad.t - pad.b);
  const d = (vals) => vals.map((v, i) => `${i === 0 ? "M" : "L"}${xs[i].toFixed(1)} ${y(v).toFixed(1)}`).join(" ");

  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={h} style={{ display: "block" }}>
      {[max * 0.5, max].map(v => (
        <line key={v} x1={pad.l} x2={w - pad.r} y1={y(v)} y2={y(v)} stroke="var(--border-subtle)" strokeWidth="0.5" />
      ))}
      <defs>
        <linearGradient id="cg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--accent-primary)" stopOpacity="0.18" />
          <stop offset="100%" stopColor="var(--accent-primary)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${d(cur)} L${xs[xs.length - 1]} ${h - pad.b} L${xs[0]} ${h - pad.b} Z`} fill="url(#cg)" />
      <path d={d(prev)} fill="none" stroke="var(--fg-tertiary)" strokeWidth="1.6" strokeDasharray="4 3" opacity="0.7" />
      <path d={d(cur)} fill="none" stroke="var(--accent-primary)" strokeWidth="2.2" strokeLinecap="round" />
      {cur.map((v, i) => <circle key={i} cx={xs[i]} cy={y(v)} r="2.5" fill="var(--accent-primary)" />)}
      {["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8"].map((l, i) => (
        <text key={l} x={xs[i]} y={h - 6} fontSize="9" textAnchor="middle" fill="var(--fg-tertiary)" fontFamily="var(--font-mono)">{l}</text>
      ))}
    </svg>
  );
}

// ─────────────────────────────────────────────────────────────
// SCREEN — Body Measurements (silhouette + circumferences)
function BodyMeasurements() {
  const meas = [
    { l: "Chest",     v: 94.2,  delta: "+0.4", sp: [93.8, 94.0, 94.1, 94.0, 94.2], y: 110, side: "L" },
    { l: "Waist",     v: 71.2,  delta: "−2.3", sp: [73.5, 72.8, 72.4, 71.8, 71.2], y: 175, side: "R" },
    { l: "Hip",       v: 96.4,  delta: "−1.1", sp: [97.5, 97.2, 96.9, 96.6, 96.4], y: 220, side: "L" },
    { l: "Thigh L",   v: 56.8,  delta: "+0.6", sp: [56.2, 56.4, 56.5, 56.7, 56.8], y: 280, side: "L" },
    { l: "Thigh R",   v: 56.2,  delta: "+0.4", sp: [55.8, 55.9, 56.0, 56.1, 56.2], y: 280, side: "R" },
    { l: "Arm",       v: 30.4,  delta: "+0.7", sp: [29.7, 29.9, 30.1, 30.3, 30.4], y: 145, side: "R" },
  ];

  return (
    <div className="screen metron-app">
      <window.TopHeader
        crumbs="Sarah / Body / Measurements"
        right={<window.IconPill><window.IcPlus size={18} /></window.IconPill>}
      />

      <div style={{ padding: "0 20px 14px" }}>
        <div style={{ fontSize: 11, color: "var(--fg-secondary)", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 500 }}>Measurements · May 11 entry</div>
        <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: "-0.02em", marginTop: 4 }}>Body measurements</div>
        <div style={{ fontSize: 12, color: "var(--fg-secondary)", marginTop: 2 }}>6 sites · monthly cadence · cm</div>
      </div>

      {/* Body silhouette + annotated measurements */}
      <div style={{ padding: "0 16px 14px" }}>
        <div className="card" style={{ padding: 14, display: "flex", gap: 16 }}>
          {/* Silhouette */}
          <div style={{ width: 110, height: 320, position: "relative", flexShrink: 0 }}>
            <svg viewBox="0 0 110 320" width="110" height="320" style={{ display: "block" }}>
              {/* head */}
              <circle cx="55" cy="22" r="14" fill="var(--bg-inset)" />
              {/* neck */}
              <rect x="50" y="34" width="10" height="8" fill="var(--bg-inset)" />
              {/* torso */}
              <path d="M 30 50 Q 30 42 38 42 L 72 42 Q 80 42 80 50 L 84 110 Q 86 140 82 165 L 78 200 L 32 200 L 28 165 Q 24 140 26 110 Z" fill="var(--bg-inset)" />
              {/* arms */}
              <path d="M 28 55 Q 18 65 16 90 L 14 130 Q 14 140 18 150 L 22 165 L 26 165 L 24 145 L 26 95 Z" fill="var(--bg-inset)" />
              <path d="M 82 55 Q 92 65 94 90 L 96 130 Q 96 140 92 150 L 88 165 L 84 165 L 86 145 L 84 95 Z" fill="var(--bg-inset)" />
              {/* hips */}
              <path d="M 32 200 L 78 200 L 80 215 L 76 230 L 34 230 L 30 215 Z" fill="var(--bg-inset)" />
              {/* legs */}
              <path d="M 34 230 L 38 295 L 50 295 L 52 230 Z" fill="var(--bg-inset)" />
              <path d="M 58 230 L 60 295 L 72 295 L 76 230 Z" fill="var(--bg-inset)" />

              {/* measurement points */}
              {[
                [55, 110, "chest"],
                [55, 175, "waist"],
                [55, 215, "hip"],
                [45, 265, "thigh L"],
                [65, 265, "thigh R"],
                [16, 110, "arm"],
              ].map(([x, y, l], i) => (
                <g key={i}>
                  <circle cx={x} cy={y} r="3" fill="var(--accent-primary)" stroke="white" strokeWidth="1.5" />
                </g>
              ))}
            </svg>
          </div>

          {/* Measurement rows */}
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
            {meas.map((m, i) => (
              <div key={i} style={{
                display: "flex", alignItems: "center", gap: 10,
                padding: "6px 8px",
                background: "var(--bg-inset)", borderRadius: 8,
              }}>
                <div style={{ width: 4, height: 24, background: "var(--accent-primary)", borderRadius: 99 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 10, color: "var(--fg-tertiary)", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 500 }}>{m.l}</div>
                  <div style={{ display: "flex", alignItems: "baseline", gap: 4 }}>
                    <span className="tab-num mono" style={{ fontSize: 14, fontWeight: 600 }}>{m.v}</span>
                    <span style={{ fontSize: 9, color: "var(--fg-tertiary)" }}>cm</span>
                    <span className="tab-num" style={{ fontSize: 10, fontWeight: 600, color: m.delta.startsWith("−") ? TONE("good") : TONE("good"), marginLeft: 4 }}>{m.delta}</span>
                  </div>
                </div>
                <window.Sparkline data={m.sp} color="var(--accent-primary)" width={36} height={16} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Ratios */}
      <window.SectionLabel>Ratios</window.SectionLabel>
      <div style={{ padding: "0 16px 14px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        <RatioTile l="Waist : Hip" v="0.74" sub="Healthy band" tone="good" />
        <RatioTile l="Shoulder : Waist" v="1.32" sub="V-taper trending up" tone="good" />
      </div>

      {/* Comparison entries */}
      <window.SectionLabel action="View all">Recent entries</window.SectionLabel>
      <div style={{ padding: "0 16px 16px" }}>
        <div className="card" style={{ padding: "10px 14px" }}>
          {[
            { d: "May 11", waist: 71.2, delta: "−0.6" },
            { d: "Apr 14", waist: 71.8, delta: "−0.6" },
            { d: "Mar 17", waist: 72.4, delta: "−1.1" },
            { d: "Feb 17", waist: 73.5, delta: "—" },
          ].map((e, i, arr) => (
            <div key={i} style={{
              display: "flex", justifyContent: "space-between", alignItems: "center",
              padding: "8px 0",
              borderBottom: i < arr.length - 1 ? "1px solid var(--border-subtle)" : "none",
            }}>
              <span className="tab-num" style={{ fontSize: 12, color: "var(--fg-secondary)" }}>{e.d}</span>
              <span className="tab-num mono" style={{ fontSize: 13, fontWeight: 600 }}>{e.waist} cm waist</span>
              <span style={{ fontSize: 11, color: TONE("good"), fontWeight: 600 }} className="tab-num">{e.delta}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={{ height: 80 }} />
    </div>
  );
}

function RatioTile({ l, v, sub, tone }) {
  return (
    <div style={{
      background: "var(--bg-surface)", border: "1px solid var(--border-subtle)",
      borderRadius: 10, padding: "12px 14px",
    }}>
      <div style={{ fontSize: 10, color: "var(--fg-secondary)", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 500 }}>{l}</div>
      <div className="tab-num mono" style={{ fontSize: 22, fontWeight: 600, letterSpacing: "-0.02em", marginTop: 4 }}>{v}</div>
      <div style={{ fontSize: 10, color: TONE(tone) }}>{sub}</div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SCREEN — Body Comp multi-metric overlay (BW + BF% + LBM)
function BodyCompMulti() {
  const N = 40;
  // bodyweight in kg, going down
  const bw = [], bf = [], lbm = [];
  let cw = 72.4, cb = 22.0;
  for (let i = 0; i < N; i++) {
    cw += (Math.random() - 0.55) * 0.18;
    cb += (Math.random() - 0.58) * 0.08;
    bw.push(parseFloat(cw.toFixed(1)));
    bf.push(parseFloat(cb.toFixed(1)));
    lbm.push(parseFloat((cw * (1 - cb / 100)).toFixed(1)));
  }

  const w = 350, h = 200, pad = { l: 30, r: 30, t: 18, b: 24 };
  const bwMin = 68, bwMax = 73, bfMin = 17, bfMax = 23;
  const xs = bw.map((_, i) => pad.l + (i * (w - pad.l - pad.r)) / (bw.length - 1));
  const yL = (v) => pad.t + ((bwMax - v) / (bwMax - bwMin)) * (h - pad.t - pad.b);
  const yR = (v) => pad.t + ((bfMax - v) / (bfMax - bfMin)) * (h - pad.t - pad.b);
  const bwD = bw.map((v, i) => `${i === 0 ? "M" : "L"}${xs[i].toFixed(1)} ${yL(v).toFixed(1)}`).join(" ");
  const bfD = bf.map((v, i) => `${i === 0 ? "M" : "L"}${xs[i].toFixed(1)} ${yR(v).toFixed(1)}`).join(" ");

  const [range, setRange] = React.useState("12w");

  return (
    <div className="screen metron-app">
      <window.TopHeader
        crumbs="Sarah / Body / Composition"
        right={<window.IconPill><window.IcInfo size={18} /></window.IconPill>}
      />

      <div style={{ padding: "0 20px 14px" }}>
        <div style={{ fontSize: 11, color: "var(--fg-secondary)", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 500 }}>Composition · multi-metric</div>
        <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: "-0.02em", marginTop: 4 }}>Cutting clean</div>
        <div style={{ fontSize: 12, color: "var(--fg-secondary)", marginTop: 2 }}>Bodyweight down · LBM held · BF% dropping</div>
      </div>

      <div style={{ padding: "0 16px 12px" }}>
        <window.SegmentedTabs active={range} onChange={setRange} size="sm"
          tabs={[{ id: "4w", label: "4w" }, { id: "8w", label: "8w" }, { id: "12w", label: "12w" }, { id: "all", label: "All" }]}
        />
      </div>

      {/* Chart */}
      <div style={{ padding: "0 16px 14px" }}>
        <div className="chart-card">
          <div className="q">Are weight loss and lean mass moving the right way?</div>
          <div style={{ padding: "8px 6px 0" }}>
            <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={h} style={{ display: "block" }}>
              {/* gridlines (BW) */}
              {[bwMin, (bwMin + bwMax) / 2, bwMax].map((v) => (
                <g key={v}>
                  <line x1={pad.l} x2={w - pad.r} y1={yL(v)} y2={yL(v)} stroke="var(--border-subtle)" strokeWidth="0.5" />
                  <text x={pad.l - 4} y={yL(v) + 3} fontSize="9" textAnchor="end" fill="var(--accent-primary)" fontFamily="var(--font-mono)">{v.toFixed(1)}</text>
                </g>
              ))}
              {/* right axis labels for BF% */}
              {[bfMin, (bfMin + bfMax) / 2, bfMax].map(v => (
                <text key={v} x={w - pad.r + 4} y={yR(v) + 3} fontSize="9" textAnchor="start" fill="#8B5A2B" fontFamily="var(--font-mono)">{v.toFixed(0)}%</text>
              ))}

              {/* BW area */}
              <defs>
                <linearGradient id="bwGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--accent-primary)" stopOpacity="0.16" />
                  <stop offset="100%" stopColor="var(--accent-primary)" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d={`${bwD} L${xs[xs.length - 1]} ${h - pad.b} L${xs[0]} ${h - pad.b} Z`} fill="url(#bwGrad)" />

              <path d={bwD} fill="none" stroke="var(--accent-primary)" strokeWidth="2" strokeLinecap="round" />
              <path d={bfD} fill="none" stroke="#8B5A2B" strokeWidth="2" strokeLinecap="round" strokeDasharray="0" />

              {/* Last dots */}
              <circle cx={xs[xs.length - 1]} cy={yL(bw[bw.length - 1])} r="4" fill="var(--accent-primary)" stroke="white" strokeWidth="2" />
              <circle cx={xs[xs.length - 1]} cy={yR(bf[bf.length - 1])} r="4" fill="#8B5A2B" stroke="white" strokeWidth="2" />

              {/* legend */}
              <g transform="translate(35, 8)">
                <rect x="0" y="0" width="10" height="3" fill="var(--accent-primary)" />
                <text x="14" y="5" fontSize="9" fill="var(--fg-secondary)">Bodyweight kg</text>
                <rect x="92" y="0" width="10" height="3" fill="#8B5A2B" />
                <text x="106" y="5" fontSize="9" fill="var(--fg-secondary)">Body fat %</text>
              </g>
            </svg>
          </div>
          <div className="conclusion">Down 2.4 kg with LBM held — recomposition is working.</div>
          <div className="source">60 days of data · 7-day rolling · InBody for BF% (5 readings).</div>
        </div>
      </div>

      {/* Mini metrics */}
      <div style={{ padding: "0 16px 16px", display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
        <ScoreTile l="BW now" v={bw[bw.length - 1].toFixed(1)} u="kg" delta="−2.4" tone="good" />
        <ScoreTile l="BF% now" v={bf[bf.length - 1].toFixed(1)} u="%" delta="−2.7" tone="good" />
        <ScoreTile l="LBM" v={lbm[lbm.length - 1].toFixed(1)} u="kg" delta="+0.4" tone="good" />
      </div>

      {/* Source breakdown */}
      <window.SectionLabel>Sources</window.SectionLabel>
      <div style={{ padding: "0 16px 16px" }}>
        <div className="card" style={{ padding: 14 }}>
          {[
            { l: "Bodyweight scale", n: 47, conf: "FULL", tone: "good" },
            { l: "InBody (gym)", n: 5, conf: "FULL", tone: "good" },
            { l: "Caliper (self)", n: 3, conf: "LOW", tone: "warn" },
            { l: "Withings sync", n: 12, conf: "FULL", tone: "good" },
          ].map((s, i, arr) => (
            <div key={i} style={{
              display: "flex", alignItems: "center", padding: "8px 0",
              borderBottom: i < arr.length - 1 ? "1px solid var(--border-subtle)" : "none",
            }}>
              <span style={{ flex: 1, fontSize: 12, color: "var(--fg-primary)" }}>{s.l}</span>
              <span className="tab-num mono" style={{ fontSize: 11, color: "var(--fg-tertiary)", marginRight: 10 }}>{s.n} readings</span>
              <span className={`badge ${s.tone}`}>{s.conf}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={{ height: 80 }} />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SCREEN — Volume × Intensity scatter (per session)
function VolumeIntensityScatter() {
  // Each session: { volume kg, avgRPE, rec, label }
  const sessions = [
    { v: 4200, r: 7.0, recency: 9, l: "M 4/22" },
    { v: 4800, r: 7.5, recency: 8, l: "W 4/24" },
    { v: 3900, r: 7.0, recency: 7, l: "F 4/26" },
    { v: 5100, r: 7.5, recency: 6, l: "M 4/29" },
    { v: 5400, r: 8.0, recency: 5, l: "W 5/1" },
    { v: 4800, r: 7.5, recency: 4, l: "F 5/3" },
    { v: 5800, r: 8.0, recency: 3, l: "M 5/6" },
    { v: 6100, r: 8.5, recency: 2, l: "W 5/8" },
    { v: 5900, r: 8.5, recency: 1, l: "F 5/10" },
    { v: 6400, r: 9.0, recency: 0, l: "M 5/13", outlier: true },
    { v: 4500, r: 7.0, recency: 0, l: "W 5/15" },
    { v: 6800, r: 9.5, recency: 0, l: "F 5/17", outlier: true },
  ];

  const w = 350, h = 240, pad = { l: 36, r: 18, t: 18, b: 30 };
  const xMin = 3500, xMax = 7200;
  const yMin = 6.5, yMax = 10;
  const x = (v) => pad.l + ((v - xMin) / (xMax - xMin)) * (w - pad.l - pad.r);
  const y = (v) => pad.t + ((yMax - v) / (yMax - yMin)) * (h - pad.t - pad.b);

  const midX = (xMin + xMax) / 2;
  const midY = (yMin + yMax) / 2;

  return (
    <div className="screen metron-app">
      <window.TopHeader
        crumbs="Sarah / Sessions / Volume × Intensity"
        right={<window.IconPill><window.IcInfo size={18} /></window.IconPill>}
      />

      <div style={{ padding: "0 20px 14px" }}>
        <div style={{ fontSize: 11, color: "var(--fg-secondary)", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 500 }}>Session profile · 12 sessions</div>
        <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: "-0.02em", marginTop: 4 }}>Volume × Intensity</div>
        <div style={{ fontSize: 12, color: "var(--fg-secondary)", marginTop: 2 }}>Each dot is one session. Recent sessions are darker.</div>
      </div>

      <div style={{ padding: "0 16px 14px" }}>
        <div className="chart-card">
          <div className="q">Where is Sarah drifting on the V×I plane?</div>
          <div style={{ padding: "8px 6px 0" }}>
            <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={h} style={{ display: "block" }}>
              {/* quadrant shading */}
              <rect x={pad.l} y={pad.t} width={x(midX) - pad.l} height={y(midY) - pad.t} fill="var(--status-warn-subtle)" opacity="0.35" />
              <rect x={x(midX)} y={pad.t} width={(w - pad.r) - x(midX)} height={y(midY) - pad.t} fill="var(--status-risk-subtle)" opacity="0.35" />
              <rect x={pad.l} y={y(midY)} width={x(midX) - pad.l} height={(h - pad.b) - y(midY)} fill="var(--status-good-subtle)" opacity="0.35" />
              <rect x={x(midX)} y={y(midY)} width={(w - pad.r) - x(midX)} height={(h - pad.b) - y(midY)} fill="var(--status-warn-subtle)" opacity="0.35" />

              {/* midlines */}
              <line x1={x(midX)} y1={pad.t} x2={x(midX)} y2={h - pad.b} stroke="var(--border-default)" strokeWidth="0.5" strokeDasharray="3 3" />
              <line x1={pad.l} x2={w - pad.r} y1={y(midY)} y2={y(midY)} stroke="var(--border-default)" strokeWidth="0.5" strokeDasharray="3 3" />

              {/* quadrant labels */}
              <text x={pad.l + 8} y={pad.t + 14} fontSize="9" fill="var(--fg-tertiary)">Light · hard</text>
              <text x={w - pad.r - 6} y={pad.t + 14} fontSize="9" textAnchor="end" fill="var(--fg-tertiary)">Heavy · hard</text>
              <text x={pad.l + 8} y={h - pad.b - 6} fontSize="9" fill="var(--fg-tertiary)">Light · easy</text>
              <text x={w - pad.r - 6} y={h - pad.b - 6} fontSize="9" textAnchor="end" fill="var(--fg-tertiary)">Heavy · easy</text>

              {/* x-axis labels */}
              {[4000, 5000, 6000, 7000].map(v => (
                <text key={v} x={x(v)} y={h - 14} fontSize="9" textAnchor="middle" fill="var(--fg-tertiary)" fontFamily="var(--font-mono)">{v / 1000}t</text>
              ))}
              <text x={(pad.l + (w - pad.r)) / 2} y={h - 4} fontSize="9" textAnchor="middle" fill="var(--fg-secondary)">Session volume</text>

              {/* y-axis labels */}
              {[7, 8, 9, 10].map(v => (
                <text key={v} x={pad.l - 6} y={y(v) + 3} fontSize="9" textAnchor="end" fill="var(--fg-tertiary)" fontFamily="var(--font-mono)">{v}</text>
              ))}
              <text x={10} y={(pad.t + h - pad.b) / 2} fontSize="9" textAnchor="middle" fill="var(--fg-secondary)" transform={`rotate(-90, 10, ${(pad.t + h - pad.b) / 2})`}>Avg RPE</text>

              {/* points */}
              {sessions.map((s, i) => {
                const opacity = 0.35 + 0.65 * (1 - s.recency / 9);
                return (
                  <g key={i}>
                    <circle cx={x(s.v)} cy={y(s.r)} r={s.outlier ? 6 : 4} fill="var(--accent-primary)" opacity={opacity} stroke={s.outlier ? "var(--status-risk)" : "transparent"} strokeWidth="2" />
                    {s.outlier && (
                      <text x={x(s.v) + 9} y={y(s.r) + 3} fontSize="9" fill="var(--status-risk)" fontWeight="600" fontFamily="var(--font-mono)">{s.l}</text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
          <div className="conclusion">Drift toward heavy · hard — last two sessions hit RPE 9+.</div>
          <div className="source">12 sessions · Σ reps×load (kg) × average RPE.</div>
        </div>
      </div>

      {/* Quadrant tally */}
      <window.SectionLabel>Quadrant distribution</window.SectionLabel>
      <div style={{ padding: "0 16px 16px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        <Quadrant l="Heavy · easy" v="5" tone="good" />
        <Quadrant l="Heavy · hard" v="4" tone="warn" />
        <Quadrant l="Light · easy" v="2" tone="muted" />
        <Quadrant l="Light · hard" v="1" tone="muted" />
      </div>

      <div style={{ height: 80 }} />
    </div>
  );
}

function Quadrant({ l, v, tone }) {
  return (
    <div style={{
      padding: "10px 12px",
      background: "var(--bg-surface)", border: "1px solid var(--border-subtle)",
      borderRadius: 8, display: "flex", justifyContent: "space-between", alignItems: "center",
    }}>
      <span style={{ fontSize: 11, color: "var(--fg-secondary)" }}>{l}</span>
      <span className={`badge ${tone === "muted" ? "neutral" : tone}`}>{v}</span>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SCREEN — Goals & Projections (bullet charts)
function GoalsProjections() {
  const goals = [
    {
      l: "Back squat",
      start: 165,
      cur: 183,
      goal: 200,
      proj: 196,
      sub: "Goal: 200 kg by Aug 14 (wedding)",
      eta: "Aug 28 · 14d late",
      tone: "warn",
    },
    {
      l: "Bench press",
      start: 115,
      cur: 122.5,
      goal: 130,
      proj: 128,
      sub: "Goal: 130 kg by Aug 14",
      eta: "Aug 10 · on track",
      tone: "good",
    },
    {
      l: "Deadlift",
      start: 195,
      cur: 210,
      goal: 240,
      proj: 235,
      sub: "Goal: 240 kg by Aug 14",
      eta: "Aug 22 · 8d late",
      tone: "warn",
    },
    {
      l: "Bodyweight",
      start: 72.4,
      cur: 70.0,
      goal: 68.5,
      proj: 68.7,
      sub: "Goal: 68.5 kg by Jul 30",
      eta: "Aug 4 · 5d late",
      tone: "warn",
      reverse: true,
    },
  ];

  return (
    <div className="screen metron-app">
      <window.TopHeader
        crumbs="Sarah / Goals"
        right={<window.IconPill><window.IcPlus size={18} /></window.IconPill>}
      />

      <div style={{ padding: "0 20px 14px" }}>
        <div style={{ fontSize: 11, color: "var(--fg-secondary)", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 500 }}>Goals · 4 active</div>
        <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: "-0.02em", marginTop: 4 }}>Wedding Aug 14</div>
        <div style={{ fontSize: 12, color: "var(--fg-secondary)", marginTop: 2 }}>87 days out · 2 on track · 2 nudging late</div>
      </div>

      {/* Goal bullets */}
      <div style={{ padding: "0 16px 14px", display: "flex", flexDirection: "column", gap: 10 }}>
        {goals.map((g, i) => (
          <GoalBullet key={i} {...g} />
        ))}
      </div>

      {/* AI insight */}
      <div style={{ padding: "0 16px 16px" }}>
        <div style={{
          padding: 12,
          background: "rgba(42,111,107,0.06)",
          border: "1px solid rgba(42,111,107,0.25)",
          borderRadius: 10,
          display: "flex", gap: 10, alignItems: "flex-start",
        }}>
          <window.IcSparkle size={16} style={{ color: "var(--accent-primary)", flexShrink: 0, marginTop: 2 }} />
          <div style={{ fontSize: 12, lineHeight: 1.55 }}>
            <b>Squat will fall short by ~2 weeks at current slope.</b> Bench is on track. Recommend a 2-week intensification on squat + DL after the next deload. Body comp pace is fine — pulling 2 kg in 13 weeks is realistic.
          </div>
        </div>
      </div>

      <div style={{ height: 80 }} />
    </div>
  );
}

function GoalBullet({ l, start, cur, goal, proj, sub, eta, tone, reverse }) {
  // bar range: start to goal (or goal to start if reversed)
  const lo = Math.min(start, goal);
  const hi = Math.max(start, goal);
  const pct = (v) => ((v - lo) / (hi - lo)) * 100;
  const curPct = reverse ? 100 - pct(cur) : pct(cur);
  const projPct = reverse ? 100 - pct(proj) : pct(proj);

  return (
    <div style={{
      background: "var(--bg-surface)", border: "1px solid var(--border-subtle)",
      borderRadius: 12, padding: 14,
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 2 }}>
        <span style={{ fontSize: 13, fontWeight: 600 }}>{l}</span>
        <span className="tab-num mono" style={{ fontSize: 12, fontWeight: 600 }}>{cur} <span style={{ color: "var(--fg-tertiary)", fontWeight: 400 }}>→ {goal}</span></span>
      </div>
      <div style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>{sub}</div>

      {/* Bullet bar */}
      <div style={{ marginTop: 12, position: "relative", height: 14 }}>
        {/* track */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 5, height: 4, background: "var(--bg-inset)", borderRadius: 99 }} />
        {/* fill to current */}
        <div style={{ position: "absolute", left: 0, top: 5, height: 4, width: `${Math.min(curPct, 100)}%`, background: `var(--status-${tone})`, borderRadius: 99 }} />
        {/* projection tick */}
        <div style={{ position: "absolute", left: `${Math.min(projPct, 100)}%`, top: 0, bottom: 0, width: 2, background: "var(--fg-primary)", opacity: 0.5, transform: "translateX(-50%)" }} />
        {/* current marker */}
        <div style={{ position: "absolute", left: `${Math.min(curPct, 100)}%`, top: 3, width: 8, height: 8, borderRadius: 99, background: `var(--status-${tone})`, border: "2px solid var(--bg-surface)", transform: "translateX(-50%)" }} />
        {/* goal marker */}
        <div style={{ position: "absolute", right: 0, top: 1, bottom: 1, width: 2, background: "var(--fg-primary)", transform: "translateX(50%)" }} />
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, fontSize: 10, color: "var(--fg-tertiary)" }} className="tab-num">
        <span>Start {start}</span>
        <span style={{ color: TONE(tone), fontWeight: 600 }}>Projected · {eta}</span>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SCREEN — Cohort positioning (Sarah's percentile within the roster)
function CohortPosition() {
  const rows = [
    { l: "Squat e1RM / BW", v: "2.61", pctile: 82, peer: 1.95 },
    { l: "8-wk strength gain", v: "+7.3%", pctile: 88, peer: 3.6 },
    { l: "Volume / week", v: "21.8 t", pctile: 76, peer: 16.5 },
    { l: "Adherence", v: "92%", pctile: 70, peer: 85 },
    { l: "Sleep quality", v: "3.9/5", pctile: 55, peer: 3.8 },
    { l: "Pain notes / mo", v: "1", pctile: 35, peer: 0.4, reverse: true },
  ];

  return (
    <div className="screen metron-app">
      <window.TopHeader
        crumbs="Sarah / Analytics / Cohort"
        right={<window.IconPill><window.IcInfo size={18} /></window.IconPill>}
      />

      <div style={{ padding: "0 20px 14px" }}>
        <div style={{ fontSize: 11, color: "var(--fg-secondary)", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 500 }}>Cohort positioning</div>
        <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: "-0.02em", marginTop: 4 }}>Where Sarah sits</div>
        <div style={{ fontSize: 12, color: "var(--fg-secondary)", marginTop: 2 }}>Among your 15 clients · anonymized peer averages</div>
      </div>

      <window.SectionLabel>Percentile · roster</window.SectionLabel>
      <div style={{ padding: "0 16px 14px", display: "flex", flexDirection: "column", gap: 10 }}>
        {rows.map((r, i) => (
          <CohortRow key={i} {...r} />
        ))}
      </div>

      {/* Summary insight */}
      <div style={{ padding: "0 16px 16px" }}>
        <div style={{
          padding: 12,
          background: "var(--bg-inset)",
          borderRadius: 10,
          display: "flex", gap: 10, alignItems: "flex-start",
        }}>
          <window.IcSparkle size={16} style={{ color: "var(--accent-primary)", flexShrink: 0, marginTop: 2 }} />
          <div style={{ fontSize: 12, lineHeight: 1.55 }}>
            Sarah's a <b>top quartile</b> client on strength and gain rate. Pain notes are above average — worth a check on knee tracking.
          </div>
        </div>
      </div>

      <div style={{ height: 80 }} />
    </div>
  );
}

function CohortRow({ l, v, pctile, peer, reverse }) {
  const good = reverse ? pctile < 50 : pctile > 50;
  const accent = good ? TONE("good") : TONE("warn");
  return (
    <div style={{
      background: "var(--bg-surface)", border: "1px solid var(--border-subtle)",
      borderRadius: 10, padding: 12,
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <span style={{ fontSize: 12, color: "var(--fg-secondary)" }}>{l}</span>
        <span className="tab-num mono" style={{ fontSize: 14, fontWeight: 600 }}>{v}</span>
      </div>

      {/* Distribution placeholder */}
      <div style={{ marginTop: 8, position: "relative", height: 22 }}>
        {/* Bell-ish shape via segments */}
        <svg viewBox="0 0 200 22" width="100%" height="22" preserveAspectRatio="none" style={{ position: "absolute", inset: 0 }}>
          <path d="M0 22 Q 30 22 50 14 Q 70 6 100 4 Q 130 6 150 14 Q 170 22 200 22 Z" fill="var(--bg-inset)" />
        </svg>
        {/* peer marker */}
        <div style={{ position: "absolute", left: "50%", top: 2, bottom: 2, width: 1, background: "var(--fg-tertiary)" }} />
        {/* sarah marker */}
        <div style={{
          position: "absolute", left: `${pctile}%`, top: 0, bottom: 0, width: 3,
          background: accent, borderRadius: 99, transform: "translateX(-50%)",
        }} />
        <div style={{
          position: "absolute", left: `${pctile}%`, top: -6, width: 24, transform: "translateX(-50%)",
          textAlign: "center", fontSize: 9, fontWeight: 600, color: accent,
          background: "var(--bg-surface)", padding: "0 2px", letterSpacing: "0.02em",
        }} className="mono">
          p{pctile}
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4, fontSize: 10, color: "var(--fg-tertiary)" }} className="tab-num">
        <span>Bottom</span>
        <span>Peer avg {peer}</span>
        <span>Top</span>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SCREEN — Recovery × Performance scatter w/ regression
function RecoveryPerformance() {
  // points: sleep score (last night, 0-100), next-day session RPE (6-10)
  const pts = [
    [82, 7.2], [76, 7.5], [88, 7.0], [90, 7.2], [65, 8.0], [70, 7.5], [55, 8.5],
    [78, 7.5], [85, 7.4], [60, 8.5], [72, 7.8], [80, 7.5], [50, 9.0], [88, 7.0],
    [92, 7.0], [68, 8.0], [74, 7.6], [82, 7.4], [58, 8.8], [78, 7.4],
  ];

  // linear regression
  const n = pts.length;
  const sumX = pts.reduce((s, p) => s + p[0], 0);
  const sumY = pts.reduce((s, p) => s + p[1], 0);
  const sumXY = pts.reduce((s, p) => s + p[0] * p[1], 0);
  const sumXX = pts.reduce((s, p) => s + p[0] * p[0], 0);
  const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;

  const w = 350, h = 220, pad = { l: 32, r: 16, t: 16, b: 30 };
  const xMin = 40, xMax = 100, yMin = 6.5, yMax = 9.5;
  const x = (v) => pad.l + ((v - xMin) / (xMax - xMin)) * (w - pad.l - pad.r);
  const y = (v) => pad.t + ((yMax - v) / (yMax - yMin)) * (h - pad.t - pad.b);

  // Compute r²
  const meanY = sumY / n;
  const ssTot = pts.reduce((s, p) => s + Math.pow(p[1] - meanY, 2), 0);
  const ssRes = pts.reduce((s, p) => s + Math.pow(p[1] - (slope * p[0] + intercept), 2), 0);
  const r2 = 1 - ssRes / ssTot;

  return (
    <div className="screen metron-app">
      <window.TopHeader
        crumbs="Sarah / Patterns / Recovery × Performance"
        right={<window.IconPill><window.IcInfo size={18} /></window.IconPill>}
      />

      <div style={{ padding: "0 20px 14px" }}>
        <div style={{ fontSize: 11, color: "var(--fg-secondary)", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 500 }}>Pattern · 20 sessions</div>
        <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: "-0.02em", marginTop: 4 }}>Sleep predicts session difficulty</div>
        <div style={{ fontSize: 12, color: "var(--fg-secondary)", marginTop: 2 }} className="tab-num">r² {r2.toFixed(2)} · n=20 · last 60d</div>
      </div>

      <div style={{ padding: "0 16px 14px" }}>
        <div className="chart-card">
          <div className="q">Does poor sleep cost Sarah RPE the next day?</div>
          <div style={{ padding: "8px 6px 0" }}>
            <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={h} style={{ display: "block" }}>
              {/* gridlines */}
              {[7, 8, 9].map(v => (
                <g key={v}>
                  <line x1={pad.l} x2={w - pad.r} y1={y(v)} y2={y(v)} stroke="var(--border-subtle)" strokeWidth="0.5" />
                  <text x={pad.l - 4} y={y(v) + 3} fontSize="9" textAnchor="end" fill="var(--fg-tertiary)" fontFamily="var(--font-mono)">RPE {v}</text>
                </g>
              ))}
              {/* x labels */}
              {[50, 70, 90].map(v => (
                <text key={v} x={x(v)} y={h - 14} fontSize="9" textAnchor="middle" fill="var(--fg-tertiary)" fontFamily="var(--font-mono)">{v}</text>
              ))}
              <text x={(pad.l + w - pad.r) / 2} y={h - 2} fontSize="10" textAnchor="middle" fill="var(--fg-secondary)">Sleep score · prev night</text>

              {/* regression line */}
              <line
                x1={x(xMin)} y1={y(slope * xMin + intercept)}
                x2={x(xMax)} y2={y(slope * xMax + intercept)}
                stroke="var(--accent-primary)" strokeWidth="1.5" opacity="0.6"
              />

              {/* points */}
              {pts.map(([px, py], i) => (
                <circle key={i} cx={x(px)} cy={y(py)} r="4" fill="var(--accent-primary)" stroke="white" strokeWidth="1.5" opacity="0.75" />
              ))}

              {/* equation label */}
              <text x={w - pad.r - 4} y={pad.t + 12} fontSize="9" textAnchor="end" fill="var(--fg-tertiary)" fontFamily="var(--font-mono)">
                RPE ≈ {(intercept).toFixed(1)} − {Math.abs(slope * 10).toFixed(2)}·sleep/10
              </text>
            </svg>
          </div>
          <div className="conclusion">Every 10-pt sleep drop costs ~0.5 RPE the next day.</div>
          <div className="source">20 paired check-in + session points · 60d · regression slope.</div>
        </div>
      </div>

      {/* Recommendations */}
      <window.SectionLabel>Levers</window.SectionLabel>
      <div style={{ padding: "0 16px 16px", display: "flex", flexDirection: "column", gap: 6 }}>
        {[
          { I: window.IcAlert, t: "Flag any session after <60 sleep", s: "Auto-suggest deload on the next program day", tone: "warn" },
          { I: window.IcMessage, t: "Suggest a 9pm wind-down", s: "Sarah's higher RPE days follow late nights", tone: "info" },
          { I: window.IcRefresh, t: "Allow sub on low-sleep days", s: "Drop top set, keep technique work", tone: "muted" },
        ].map((r, i) => (
          <div key={i} style={{
            background: "var(--bg-surface)", border: "1px solid var(--border-subtle)",
            borderRadius: 10, padding: "10px 12px",
            display: "flex", alignItems: "center", gap: 12,
          }}>
            <div style={{
              width: 28, height: 28, borderRadius: 8,
              background: r.tone === "warn" ? "var(--status-warn-subtle)" : r.tone === "info" ? "var(--status-info-subtle)" : "var(--bg-inset)",
              color: r.tone === "warn" ? TONE("warn") : r.tone === "info" ? TONE("info") : "var(--fg-tertiary)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <r.I size={14} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 12, fontWeight: 500 }}>{r.t}</div>
              <div style={{ fontSize: 11, color: "var(--fg-tertiary)", marginTop: 1 }}>{r.s}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ height: 80 }} />
    </div>
  );
}

Object.assign(window, {
  PillarRadarScreen, OneRMDashboard, BlockComparison, BodyMeasurements,
  BodyCompMulti, VolumeIntensityScatter, GoalsProjections, CohortPosition, RecoveryPerformance,
});
