// Metron — Metric & progress visualization screens (Coach side)
// Each screen is a deep dive into a single class of evidence.

const tone = (s) => `var(--status-${s})`;

// ─────────────────────────────────────────────────────────────
// Reusable: tooltip-aware InteractiveChart wrapper
function ChartHover({ children, label, x, y }) {
  if (!label) return null;
  return (
    <g style={{ pointerEvents: "none" }}>
      <line x1={x} x2={x} y1={20} y2={y} stroke="var(--fg-tertiary)" strokeWidth="1" strokeDasharray="2 3" opacity="0.5" />
      <g transform={`translate(${x}, ${Math.max(y - 38, 10)})`}>
        <rect x="-44" y="0" width="88" height="32" rx="6" fill="var(--fg-primary)" />
        <text x="0" y="14" fontSize="10" textAnchor="middle" fill="white" fontFamily="var(--font-mono)" fontWeight="500">{label.t}</text>
        <text x="0" y="26" fontSize="9" textAnchor="middle" fill="rgba(255,255,255,0.7)">{label.s}</text>
      </g>
    </g>
  );
}

// ─────────────────────────────────────────────────────────────
// SCREEN — Performance / e1RM trend with PR markers
function PerformanceScreen() {
  const [hover, setHover] = React.useState(null);
  // 8 weeks of squat e1RM (kg)
  const sessions = [
    { d: "Mar 25", v: 170.5, rpe: 8, isPR: false },
    { d: "Mar 28", v: 172.0, rpe: 8.5, isPR: true },
    { d: "Apr 1", v: 171.2, rpe: 7.5, isPR: false },
    { d: "Apr 4", v: 174.0, rpe: 8, isPR: true },
    { d: "Apr 8", v: 173.5, rpe: 8, isPR: false },
    { d: "Apr 11", v: 176.4, rpe: 8.5, isPR: true },
    { d: "Apr 15", v: 175.0, rpe: 8, isPR: false },
    { d: "Apr 18", v: 178.2, rpe: 9, isPR: true },
    { d: "Apr 22", v: 177.5, rpe: 8.5, isPR: false },
    { d: "Apr 25", v: 180.0, rpe: 8.5, isPR: true },
    { d: "Apr 29", v: 179.4, rpe: 8, isPR: false },
    { d: "May 2", v: 181.6, rpe: 8.5, isPR: false },
    { d: "May 6", v: 182.0, rpe: 8.5, isPR: false },
    { d: "May 9", v: 180.5, rpe: 9.5, isPR: false },
    { d: "May 13", v: 182.8, rpe: 9, isPR: false },
    { d: "May 16", v: 183.0, rpe: 9, isPR: true },
  ];
  const lifts = [
    { name: "Squat", current: 183.0, baseline: 170.5, color: "var(--accent-primary)", trend: [170, 172, 174, 176, 178, 180, 182, 183], active: true },
    { name: "Bench", current: 122.5, baseline: 117.0, color: "#8B5A2B", trend: [117, 118, 119, 120, 121, 121, 122, 122.5], active: false },
    { name: "Deadlift", current: 210.0, baseline: 200.0, color: "#5B5BB3", trend: [200, 202, 204, 206, 208, 209, 210, 210], active: false },
  ];

  const w = 350, h = 200, pad = { l: 32, r: 16, t: 16, b: 22 };
  const vals = sessions.map(s => s.v);
  const min = Math.floor(Math.min(...vals) - 4);
  const max = Math.ceil(Math.max(...vals) + 4);
  const xs = sessions.map((_, i) => pad.l + (i * (w - pad.l - pad.r)) / (sessions.length - 1));
  const y = (v) => pad.t + ((max - v) / (max - min)) * (h - pad.t - pad.b);

  // Smoothed (3-point moving average)
  const smooth = sessions.map((_, i) => {
    const a = sessions[Math.max(0, i - 1)].v;
    const b = sessions[i].v;
    const c = sessions[Math.min(sessions.length - 1, i + 1)].v;
    return (a + b + c) / 3;
  });

  // Trend line (linear regression for projection)
  const n = sessions.length;
  const sumX = sessions.reduce((s, _, i) => s + i, 0);
  const sumY = vals.reduce((s, v) => s + v, 0);
  const sumXY = sessions.reduce((s, _, i) => s + i * vals[i], 0);
  const sumXX = sessions.reduce((s, _, i) => s + i * i, 0);
  const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;
  const trendStart = intercept;
  const trendEnd = intercept + slope * (n - 1);

  const smoothD = smooth.map((v, i) => `${i === 0 ? "M" : "L"}${xs[i].toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
  const areaD = `${smoothD} L${xs[xs.length - 1]} ${h - pad.b} L${xs[0]} ${h - pad.b} Z`;

  return (
    <div className="screen metron-app" style={{ paddingTop: 50 }}>
      <div style={{ padding: "0 16px 10px", display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{ width: 32, height: 32, borderRadius: 99, background: "var(--bg-inset)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <window.IcChevL size={18} />
        </div>
        <div style={{ flex: 1, fontSize: 11, color: "var(--fg-tertiary)" }}>Sarah Jones / Analytics / Performance</div>
        <div style={{ width: 32, height: 32, borderRadius: 99, background: "var(--bg-inset)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <window.IcInfo size={18} />
        </div>
      </div>

      <div style={{ padding: "8px 20px 16px" }}>
        <div style={{ fontSize: 11, color: "var(--fg-secondary)", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 500 }}>Performance — Squat</div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginTop: 4 }}>
          <span className="tab-num" style={{ fontSize: 40, fontWeight: 600, letterSpacing: "-0.03em", lineHeight: 1 }}>183<span style={{ fontSize: 18, color: "var(--fg-tertiary)", fontWeight: 500, marginLeft: 4 }}>kg e1RM</span></span>
        </div>
        <div style={{ marginTop: 10, display: "flex", gap: 14, alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ color: tone("good"), fontWeight: 600, fontSize: 14 }} className="tab-num">+12.5 kg</span>
            <span style={{ fontSize: 12, color: "var(--fg-tertiary)" }}>vs 8 wk ago</span>
          </div>
          <div style={{ width: 1, height: 14, background: "var(--border-default)" }} />
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ color: tone("good"), fontWeight: 600, fontSize: 14 }} className="tab-num">+7.3%</span>
            <span style={{ fontSize: 12, color: "var(--fg-tertiary)" }}>slope · FULL conf</span>
          </div>
        </div>
      </div>

      {/* Lift toggles */}
      <div style={{ padding: "0 16px 12px", display: "flex", gap: 8 }}>
        {lifts.map(l => (
          <div key={l.name} style={{
            flex: 1, padding: "10px 12px", borderRadius: 10,
            background: l.active ? "var(--bg-surface)" : "transparent",
            border: `1px solid ${l.active ? l.color : "var(--border-subtle)"}`,
            display: "flex", flexDirection: "column", gap: 2,
            position: "relative",
          }}>
            {l.active && <span style={{ position: "absolute", top: 8, right: 8, width: 6, height: 6, borderRadius: 99, background: l.color }} />}
            <span style={{ fontSize: 10, color: "var(--fg-tertiary)", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 500 }}>{l.name}</span>
            <span className="tab-num" style={{ fontSize: 16, fontWeight: 600, letterSpacing: "-0.02em" }}>{l.current}<span style={{ fontSize: 10, color: "var(--fg-tertiary)", marginLeft: 2 }}>kg</span></span>
            <span style={{ fontSize: 10, color: tone("good"), fontWeight: 500 }} className="tab-num">+{(l.current - l.baseline).toFixed(1)}</span>
          </div>
        ))}
      </div>

      {/* Main chart */}
      <div style={{ padding: "0 16px 14px" }}>
        <div className="chart-card">
          <div className="q">Is Sarah getting stronger on squat?</div>
          <div style={{ padding: "8px 6px 8px" }}>
            <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={h} style={{ display: "block", overflow: "visible" }}>
              {/* y gridlines */}
              {[min, min + Math.round((max - min) / 4), min + Math.round((max - min) / 2), min + Math.round((max - min) * 3 / 4), max].map((v) => (
                <g key={v}>
                  <line x1={pad.l} x2={w - pad.r} y1={y(v)} y2={y(v)} stroke="var(--border-subtle)" strokeWidth="0.5" />
                  <text x={pad.l - 6} y={y(v) + 3} fontSize="9" textAnchor="end" fill="var(--fg-tertiary)" fontFamily="var(--font-mono)">{v}</text>
                </g>
              ))}

              {/* trend line (regression) */}
              <line x1={xs[0]} y1={y(trendStart)} x2={xs[xs.length - 1]} y2={y(trendEnd)} stroke="var(--accent-primary)" strokeWidth="1" strokeDasharray="3 3" opacity="0.45" />

              {/* area + smoothed line */}
              <defs>
                <linearGradient id="perfGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--accent-primary)" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="var(--accent-primary)" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d={areaD} fill="url(#perfGrad)" />
              <path d={smoothD} fill="none" stroke="var(--accent-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

              {/* raw dots */}
              {sessions.map((s, i) => (
                <g key={i}
                  onMouseEnter={() => setHover(i)}
                  onMouseLeave={() => setHover(null)}
                  style={{ cursor: "pointer" }}
                >
                  <circle cx={xs[i]} cy={y(s.v)} r={hover === i ? 6 : 3}
                    fill={s.isPR ? "#C99A2B" : "var(--bg-surface)"}
                    stroke={s.isPR ? "#C99A2B" : "var(--accent-primary)"}
                    strokeWidth="1.5"
                  />
                  {s.isPR && (
                    <g transform={`translate(${xs[i]}, ${y(s.v) - 12})`}>
                      <window.IcTrophy size={10} />
                    </g>
                  )}
                  <circle cx={xs[i]} cy={y(s.v)} r="14" fill="transparent" />
                </g>
              ))}

              {/* x-axis: months */}
              <text x={xs[0]} y={h - 4} fontSize="9" textAnchor="start" fill="var(--fg-tertiary)" fontFamily="var(--font-mono)">Mar 25</text>
              <text x={xs[Math.floor(xs.length / 2)]} y={h - 4} fontSize="9" textAnchor="middle" fill="var(--fg-tertiary)" fontFamily="var(--font-mono)">Apr 18</text>
              <text x={xs[xs.length - 1]} y={h - 4} fontSize="9" textAnchor="end" fill="var(--fg-tertiary)" fontFamily="var(--font-mono)">May 16</text>

              {/* hover tooltip */}
              {hover !== null && (
                <ChartHover x={xs[hover]} y={y(sessions[hover].v)} label={{ t: `${sessions[hover].v} kg`, s: `${sessions[hover].d} · RPE ${sessions[hover].rpe}` }} />
              )}
            </svg>
          </div>
          <div className="conclusion">Up 7.3% in 8 weeks — progressing on schedule.</div>
          <div className="source">From 16 logged sets, Epley formula · 4 PRs · last updated 2h ago.</div>
        </div>
      </div>

      {/* PR Timeline */}
      <div className="section-label">PRs this block</div>
      <div style={{ padding: "0 16px 14px", display: "flex", flexDirection: "column", gap: 6 }}>
        {sessions.filter(s => s.isPR).reverse().map((s, i) => (
          <div key={i} style={{
            display: "flex", alignItems: "center", gap: 10,
            padding: "10px 12px",
            background: "var(--bg-surface)",
            border: "1px solid var(--border-subtle)",
            borderRadius: 8,
          }}>
            <div style={{ width: 28, height: 28, borderRadius: 6, background: "rgba(201, 154, 43, 0.12)", color: "#C99A2B", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <window.IcTrophy size={14} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 500 }}>{s.v} kg <span style={{ color: "var(--fg-tertiary)", fontWeight: 400, fontSize: 11 }}>new e1RM</span></div>
              <div style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>{s.d} · top set @ RPE {s.rpe}</div>
            </div>
            <window.IcChevR size={16} style={{ color: "var(--fg-tertiary)" }} />
          </div>
        ))}
      </div>

      <div style={{ height: 80 }} />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SCREEN — Planned vs Actual Volume (8 weeks)
function VolumeScreen() {
  const [activeWeek, setActiveWeek] = React.useState(7);
  const weeks = [
    { w: "W1", planned: 18200, actual: 17800, label: "Apr 8" },
    { w: "W2", planned: 19500, actual: 19100, label: "Apr 15" },
    { w: "W3", planned: 20800, actual: 21200, label: "Apr 22" },
    { w: "W4", planned: 22100, actual: 22800, label: "Apr 29" },
    { w: "W5", planned: 19500, actual: 19200, label: "May 6", deload: true },
    { w: "W6", planned: 21200, actual: 22100, label: "May 13" },
    { w: "W7", planned: 22500, actual: 24800, label: "May 20", over: true },
    { w: "W8", planned: 23800, actual: 28100, label: "May 27", over: true, current: true },
  ];

  const w = 350, h = 200, pad = { l: 30, r: 12, t: 20, b: 28 };
  const max = Math.max(...weeks.flatMap(w => [w.planned, w.actual])) * 1.05;
  const groupW = (w - pad.l - pad.r) / weeks.length;
  const barW = (groupW - 6) / 2;

  const planned = weeks.reduce((s, w) => s + w.planned, 0);
  const actual = weeks.reduce((s, w) => s + w.actual, 0);
  const adherence = ((actual / planned) * 100).toFixed(0);

  return (
    <div className="screen metron-app" style={{ paddingTop: 50 }}>
      <div style={{ padding: "0 16px 10px", display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{ width: 32, height: 32, borderRadius: 99, background: "var(--bg-inset)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <window.IcChevL size={18} />
        </div>
        <div style={{ flex: 1, fontSize: 11, color: "var(--fg-tertiary)" }}>Sarah Jones / Program / Planned vs actual</div>
        <div style={{ width: 32, height: 32, borderRadius: 99, background: "var(--bg-inset)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <window.IcInfo size={18} />
        </div>
      </div>

      <div style={{ padding: "8px 20px 16px" }}>
        <div style={{ fontSize: 11, color: "var(--fg-secondary)", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 500 }}>Volume — Hypertrophy block</div>
        <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: "-0.02em", marginTop: 4 }}>Planned vs actual</div>
      </div>

      {/* Summary band */}
      <div style={{ padding: "0 16px 12px" }}>
        <div style={{ background: "var(--bg-surface)", border: "1px solid var(--border-subtle)", borderRadius: 12, padding: 14, display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 0 }}>
          <SumStat label="Planned" v={(planned / 1000).toFixed(1)} unit="t" color="var(--data-planned)" />
          <SumStat label="Actual" v={(actual / 1000).toFixed(1)} unit="t" color="var(--fg-primary)" border />
          <SumStat label="Adherence" v={adherence} unit="%" color={adherence > 110 ? tone("warn") : tone("good")} />
        </div>
      </div>

      {/* Chart */}
      <div style={{ padding: "0 16px 14px" }}>
        <div className="chart-card">
          <div className="q">Did Sarah hit the planned weekly volume?</div>
          <div style={{ padding: "10px 6px 6px" }}>
            <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={h} style={{ display: "block" }}>
              {/* y ticks */}
              {[0, 0.25, 0.5, 0.75, 1].map((p, i) => {
                const v = max * p;
                const yp = pad.t + (1 - p) * (h - pad.t - pad.b);
                return (
                  <g key={i}>
                    <line x1={pad.l} x2={w - pad.r} y1={yp} y2={yp} stroke="var(--border-subtle)" strokeWidth="0.5" />
                    <text x={pad.l - 4} y={yp + 3} fontSize="9" textAnchor="end" fill="var(--fg-tertiary)" fontFamily="var(--font-mono)">{(v / 1000).toFixed(0)}t</text>
                  </g>
                );
              })}

              {weeks.map((wk, i) => {
                const gx = pad.l + i * groupW + 3;
                const ph = (wk.planned / max) * (h - pad.t - pad.b);
                const ah = (wk.actual / max) * (h - pad.t - pad.b);
                const py = h - pad.b - ph;
                const ay = h - pad.b - ah;
                const isActive = activeWeek === i;
                return (
                  <g key={i} onClick={() => setActiveWeek(i)} style={{ cursor: "pointer" }}>
                    {/* Active week highlight */}
                    {isActive && <rect x={gx - 2} y={pad.t} width={barW * 2 + 2} height={h - pad.t - pad.b + 4} fill="var(--bg-inset)" rx="4" />}
                    {/* Planned (blue) */}
                    <rect x={gx} y={py} width={barW} height={ph} rx="2" fill="var(--data-planned)" opacity={isActive ? 1 : 0.85} />
                    {/* Actual (gray or status if over) */}
                    <rect x={gx + barW} y={ay} width={barW} height={ah} rx="2"
                      fill={wk.over ? tone("warn") : "var(--fg-secondary)"}
                      opacity={isActive ? 1 : 0.85}
                    />
                    {/* Week label */}
                    <text x={gx + barW} y={h - pad.b + 12} fontSize="9" textAnchor="middle"
                      fill={isActive ? "var(--fg-primary)" : "var(--fg-tertiary)"}
                      fontFamily="var(--font-mono)" fontWeight={isActive ? 600 : 400}
                    >{wk.w}</text>
                    {wk.over && (
                      <circle cx={gx + barW + barW / 2} cy={ay - 6} r="2" fill={tone("warn")} />
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
          {/* Legend */}
          <div style={{ display: "flex", gap: 16, padding: "0 14px 8px", fontSize: 11, color: "var(--fg-secondary)" }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}><span style={{ width: 10, height: 10, borderRadius: 2, background: "var(--data-planned)" }} />Planned</span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}><span style={{ width: 10, height: 10, borderRadius: 2, background: "var(--fg-secondary)" }} />Actual</span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}><span className="dot warn" />Over plan</span>
          </div>
          <div className="conclusion">Two weeks 10%+ above plan — ACWR pushed into the risk band.</div>
          <div className="source">Across 38 strength sessions · auto-computed nightly · Σ reps × loadKg.</div>
        </div>
      </div>

      {/* Selected week detail */}
      <div className="section-label">{weeks[activeWeek].w} · {weeks[activeWeek].label}</div>
      <div style={{ padding: "0 16px 14px" }}>
        <div className="card">
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
            <div>
              <div style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>Planned</div>
              <div className="tab-num mono" style={{ fontSize: 16, fontWeight: 600 }}>{weeks[activeWeek].planned.toLocaleString()} kg</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>Actual</div>
              <div className="tab-num mono" style={{ fontSize: 16, fontWeight: 600, color: weeks[activeWeek].over ? tone("warn") : "var(--fg-primary)" }}>{weeks[activeWeek].actual.toLocaleString()} kg</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>Δ</div>
              <div className="tab-num mono" style={{ fontSize: 16, fontWeight: 600, color: weeks[activeWeek].over ? tone("warn") : tone("good") }}>
                {weeks[activeWeek].actual > weeks[activeWeek].planned ? "+" : ""}{(((weeks[activeWeek].actual - weeks[activeWeek].planned) / weeks[activeWeek].planned) * 100).toFixed(0)}%
              </div>
            </div>
          </div>
          <div style={{ height: 4, background: "var(--bg-inset)", borderRadius: 99, position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${Math.min(100, (weeks[activeWeek].actual / weeks[activeWeek].planned) * 100)}%`,
              background: weeks[activeWeek].over ? tone("warn") : tone("good") }} />
          </div>
        </div>
      </div>

      <div style={{ height: 80 }} />
    </div>
  );
}

function SumStat({ label, v, unit, color, border }) {
  return (
    <div style={{
      display: "flex", flexDirection: "column", gap: 2,
      padding: "0 12px",
      borderLeft: border ? "1px solid var(--border-subtle)" : "none",
      borderRight: border ? "1px solid var(--border-subtle)" : "none",
    }}>
      <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--fg-secondary)", fontWeight: 500 }}>{label}</span>
      <div style={{ display: "flex", alignItems: "baseline", gap: 2, marginTop: 2 }}>
        <span className="tab-num mono" style={{ fontSize: 20, fontWeight: 600, letterSpacing: "-0.02em", color }}>{v}</span>
        <span style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>{unit}</span>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SCREEN — Adherence heatmap (12 weeks × 7 days)
function AdherenceScreen() {
  // 12 weeks × 7 days. Value: 0=missed, 1=light, 2=medium, 3=hard, -1=rest day, -2=future
  const today = { wk: 11, day: 0 }; // Monday W12
  const heat = [];
  const seed = [
    "3030200", "0300300", "2030302", "3020030", "3030200",
    "0300300", "2030302", "3020030", "3030200", "0300300",
    "2030300", "0000000",
  ];
  for (let w = 0; w < 12; w++) {
    const row = [];
    for (let d = 0; d < 7; d++) {
      if (w === 11 && d > 0) row.push(-2);
      else row.push(parseInt(seed[w][d]));
    }
    heat.push(row);
  }

  const colorFor = (v) => {
    if (v === -2) return "var(--bg-inset)";
    if (v === -1) return "var(--bg-inset)";
    if (v === 0) return "var(--status-risk-subtle)";
    if (v === 1) return "#D5E3D6";
    if (v === 2) return "#8DBE92";
    if (v === 3) return "var(--status-good)";
    return "var(--bg-inset)";
  };

  // count completed
  const planned = heat.flat().filter(v => v > -2).length;
  const done = heat.flat().filter(v => v > 0).length;
  const missed = heat.flat().filter(v => v === 0).length;

  return (
    <div className="screen metron-app" style={{ paddingTop: 50 }}>
      <div style={{ padding: "0 16px 10px", display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{ width: 32, height: 32, borderRadius: 99, background: "var(--bg-inset)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <window.IcChevL size={18} />
        </div>
        <div style={{ flex: 1, fontSize: 11, color: "var(--fg-tertiary)" }}>Sarah Jones / Analytics / Compliance</div>
        <div style={{ width: 32, height: 32, borderRadius: 99, background: "var(--bg-inset)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <window.IcInfo size={18} />
        </div>
      </div>

      <div style={{ padding: "8px 20px 16px" }}>
        <div style={{ fontSize: 11, color: "var(--fg-secondary)", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 500 }}>Adherence — 12 weeks</div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 4 }}>
          <span className="tab-num" style={{ fontSize: 40, fontWeight: 600, letterSpacing: "-0.03em", lineHeight: 1 }}>92<span style={{ fontSize: 20, color: "var(--fg-tertiary)", fontWeight: 500 }}>%</span></span>
          <span className="badge good">Green band</span>
        </div>
        <div style={{ marginTop: 6, fontSize: 12, color: "var(--fg-secondary)" }}>{done} of {planned} sessions completed · 14-session streak</div>
      </div>

      {/* Heatmap card */}
      <div style={{ padding: "0 16px 14px" }}>
        <div className="chart-card">
          <div className="q">Is Sarah training on schedule?</div>
          <div style={{ padding: "12px 14px 12px" }}>
            <div style={{ display: "flex", gap: 4, marginBottom: 4 }}>
              <div style={{ width: 14 }} />
              {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
                <div key={i} style={{ flex: 1, textAlign: "center", fontSize: 9, color: "var(--fg-tertiary)", fontFamily: "var(--font-mono)" }}>{d}</div>
              ))}
            </div>
            {heat.map((row, w) => (
              <div key={w} style={{ display: "flex", gap: 4, marginBottom: 4, alignItems: "center" }}>
                <div style={{ width: 14, fontSize: 8, color: "var(--fg-tertiary)", fontFamily: "var(--font-mono)", textAlign: "right" }}>
                  {w === 0 || w === 4 || w === 8 ? `W${w + 1}` : ""}
                </div>
                {row.map((v, d) => {
                  const isToday = w === today.wk && d === today.day;
                  return (
                    <div key={d} style={{
                      flex: 1, aspectRatio: 1,
                      background: colorFor(v),
                      borderRadius: 3,
                      border: isToday ? "1.5px solid var(--accent-primary)" : v === 0 ? "1px dashed var(--status-risk)" : "none",
                      position: "relative",
                    }}>
                      {v === 0 && <span style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 8, color: "var(--status-risk)", fontWeight: 700 }}>✕</span>}
                    </div>
                  );
                })}
              </div>
            ))}
            {/* Legend */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 12, fontSize: 10, color: "var(--fg-tertiary)" }}>
              <span>Less</span>
              <div style={{ display: "flex", gap: 3 }}>
                {[0, 1, 2, 3].map(v => (
                  <div key={v} style={{ width: 12, height: 12, borderRadius: 2, background: colorFor(v), border: v === 0 ? "1px dashed var(--status-risk)" : "none" }} />
                ))}
              </div>
              <span>More volume</span>
            </div>
          </div>
          <div className="conclusion">92% compliance — strong consistency, 2 missed sessions in W2.</div>
          <div className="source">Completed/scheduled across 12 weeks · auto-recomputed on log.</div>
        </div>
      </div>

      {/* Streak + summary */}
      <div style={{ padding: "0 16px 14px", display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
        <Mini icon={window.IcFlame} v="14" l="Current streak" tone="good" />
        <Mini icon={window.IcCheck} v={done} l="Completed" />
        <Mini icon={window.IcX} v={missed} l="Missed" tone={missed > 2 ? "warn" : "muted"} />
      </div>

      <div style={{ height: 80 }} />
    </div>
  );
}

function Mini({ icon: Icon, v, l, tone }) {
  return (
    <div style={{ background: "var(--bg-surface)", border: "1px solid var(--border-subtle)", borderRadius: 10, padding: "12px 12px" }}>
      <Icon size={14} style={{ color: tone ? `var(--status-${tone})` : "var(--fg-tertiary)" }} />
      <div className="tab-num mono" style={{ fontSize: 22, fontWeight: 600, letterSpacing: "-0.02em", marginTop: 6 }}>{v}</div>
      <div style={{ fontSize: 10, color: "var(--fg-tertiary)", textTransform: "uppercase", letterSpacing: "0.04em", marginTop: 2 }}>{l}</div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SCREEN — Body Composition (smoothed + raw + goal band)
function BodyScreen() {
  // 90 days of bodyweight (kg)
  const N = 60;
  const start = 72.4;
  const raw = [];
  let v = start;
  for (let i = 0; i < N; i++) {
    v += (Math.sin(i * 0.3) * 0.15) - 0.04 + (Math.random() - 0.5) * 0.3;
    raw.push(parseFloat(v.toFixed(1)));
  }
  // 7-day rolling avg
  const smooth = raw.map((_, i) => {
    const win = raw.slice(Math.max(0, i - 6), i + 1);
    return win.reduce((s, v) => s + v, 0) / win.length;
  });

  const goal = 68.5;
  const w = 350, h = 180, pad = { l: 30, r: 12, t: 12, b: 22 };
  const allVals = [...raw, goal];
  const min = Math.floor(Math.min(...allVals) - 0.4);
  const max = Math.ceil(Math.max(...allVals) + 0.4);
  const xs = raw.map((_, i) => pad.l + (i * (w - pad.l - pad.r)) / (raw.length - 1));
  const y = (vv) => pad.t + ((max - vv) / (max - min)) * (h - pad.t - pad.b);

  const smoothD = smooth.map((vv, i) => `${i === 0 ? "M" : "L"}${xs[i].toFixed(1)} ${y(vv).toFixed(1)}`).join(" ");
  const areaD = `${smoothD} L${xs[xs.length - 1]} ${h - pad.b} L${xs[0]} ${h - pad.b} Z`;

  const current = smooth[smooth.length - 1];
  const delta = current - smooth[0];

  return (
    <div className="screen metron-app" style={{ paddingTop: 50 }}>
      <div style={{ padding: "0 16px 10px", display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{ width: 32, height: 32, borderRadius: 99, background: "var(--bg-inset)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <window.IcChevL size={18} />
        </div>
        <div style={{ flex: 1, fontSize: 11, color: "var(--fg-tertiary)" }}>Sarah Jones / Body</div>
        <div style={{ width: 32, height: 32, borderRadius: 99, background: "var(--bg-inset)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <window.IcInfo size={18} />
        </div>
      </div>

      <div style={{ padding: "8px 20px 16px" }}>
        <div style={{ fontSize: 11, color: "var(--fg-secondary)", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 500 }}>Bodyweight · 7-day rolling</div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 4 }}>
          <span className="tab-num" style={{ fontSize: 40, fontWeight: 600, letterSpacing: "-0.03em", lineHeight: 1 }}>{current.toFixed(1)}<span style={{ fontSize: 20, color: "var(--fg-tertiary)", fontWeight: 500, marginLeft: 4 }}>kg</span></span>
        </div>
        <div style={{ marginTop: 10, display: "flex", gap: 14, alignItems: "center" }}>
          <span style={{ color: tone("good"), fontWeight: 600, fontSize: 14 }} className="tab-num">{delta.toFixed(1)} kg</span>
          <span style={{ fontSize: 12, color: "var(--fg-tertiary)" }}>vs 60d ago · Goal {goal}</span>
        </div>
      </div>

      {/* Chart */}
      <div style={{ padding: "0 16px 14px" }}>
        <div className="chart-card">
          <div className="q">Is Sarah's bodyweight on track?</div>
          <div style={{ padding: "8px 6px 4px" }}>
            <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={h} style={{ display: "block" }}>
              {/* y gridlines */}
              {[min, (min + max) / 2, max].map((vv) => (
                <g key={vv}>
                  <line x1={pad.l} x2={w - pad.r} y1={y(vv)} y2={y(vv)} stroke="var(--border-subtle)" strokeWidth="0.5" />
                  <text x={pad.l - 4} y={y(vv) + 3} fontSize="9" textAnchor="end" fill="var(--fg-tertiary)" fontFamily="var(--font-mono)">{vv.toFixed(1)}</text>
                </g>
              ))}

              {/* goal band */}
              <rect x={pad.l} y={y(goal + 0.3)} width={w - pad.l - pad.r} height={y(goal - 0.3) - y(goal + 0.3)} fill="var(--accent-primary)" opacity="0.08" />
              <line x1={pad.l} x2={w - pad.r} y1={y(goal)} y2={y(goal)} stroke="var(--accent-primary)" strokeWidth="1" strokeDasharray="3 3" opacity="0.5" />
              <text x={w - pad.r - 2} y={y(goal) - 4} fontSize="9" textAnchor="end" fill="var(--accent-primary)" fontFamily="var(--font-mono)">goal {goal}</text>

              {/* area */}
              <defs>
                <linearGradient id="bodyGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--accent-primary)" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="var(--accent-primary)" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d={areaD} fill="url(#bodyGrad)" />

              {/* raw dots */}
              {raw.map((vv, i) => (
                <circle key={i} cx={xs[i]} cy={y(vv)} r="1.2" fill="var(--fg-tertiary)" opacity="0.4" />
              ))}

              {/* smoothed line */}
              <path d={smoothD} fill="none" stroke="var(--accent-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

              {/* last point */}
              <circle cx={xs[xs.length - 1]} cy={y(current)} r="4" fill="var(--accent-primary)" stroke="var(--bg-surface)" strokeWidth="2" />
            </svg>
          </div>
          <div className="conclusion">Down 2.4 kg over 8 weeks — on pace.</div>
          <div className="source">60 daily entries (47 raw + 13 imputed) · 7-day MA · Withings sync.</div>
        </div>
      </div>

      {/* Body comp tiles */}
      <div className="section-label">Composition</div>
      <div style={{ padding: "0 16px 14px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        <BodyStat label="Body fat %" v="18.4" unit="%" delta="−1.2" tone="good" sub="InBody · May 12" />
        <BodyStat label="Lean mass" v="55.9" unit="kg" delta="+0.4" tone="good" sub="kg LBM" />
        <BodyStat label="FFMI" v="20.1" unit="" delta="+0.2" tone="good" sub="fat-free mass idx" />
        <BodyStat label="BMR" v="1,577" unit="kcal" delta="" tone="muted" sub="Katch-McArdle" />
      </div>

      <div style={{ height: 80 }} />
    </div>
  );
}

function BodyStat({ label, v, unit, delta, tone, sub }) {
  return (
    <div className="stat-tile" style={{ padding: "12px 14px" }}>
      <div className="label">{label}</div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 4 }}>
        <span className="tab-num mono" style={{ fontSize: 22, fontWeight: 600, letterSpacing: "-0.02em" }}>{v}</span>
        <span style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>{unit}</span>
      </div>
      {delta && <div style={{ fontSize: 11, fontWeight: 500, color: `var(--status-${tone})` }} className="tab-num">{delta}</div>}
      <div className="source">{sub}</div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SCREEN — Roster Pulse: clients × 6 pillars matrix
function RosterPulseScreen() {
  const pillars = ["Perf", "1RM", "Load", "Adapt", "Prec", "Body"];
  const clients = [
    { name: "Sarah Jones", row: ["good", "good", "risk", "warn", "good", "good"], wk: "+3.1%", spark: [170, 174, 178, 180, 183] },
    { name: "Tom Reilly", row: ["good", "good", "risk", "warn", "warn", "good"], wk: "+1.8%", spark: [185, 187, 189, 191, 192] },
    { name: "Marcus Lee", row: ["good", "good", "warn", "warn", "good", "good"], wk: "−0.4%", spark: [142, 141, 140, 139, 140] },
    { name: "Naomi Park", row: ["good", "warn", "warn", "good", "good", "good"], wk: "+2.2%", spark: [98, 99, 100, 101, 102] },
    { name: "Priya Shah", row: ["warn", "good", "warn", "good", "good", "good"], wk: "0%", spark: [120, 120, 121, 120, 120] },
    { name: "Jordan Reyes", row: ["good", "good", "warn", "good", "warn", "good"], wk: "+1.1%", spark: [165, 166, 167, 168, 168] },
    { name: "Dean Okafor", row: ["good", "good", "good", "good", "good", "good"], wk: "+2.5%", spark: [110, 112, 114, 115, 117] },
    { name: "Mia Carter", row: ["good", "good", "good", "good", "warn", "muted"], wk: "+0.8%", spark: [78, 79, 80, 80, 81] },
  ];

  return (
    <div className="screen metron-app" style={{ paddingTop: 50 }}>
      <div className="topbar">
        <div>
          <div style={{ fontSize: 11, color: "var(--fg-secondary)", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 500 }}>Clients · Pulse</div>
          <div className="topbar-title">Roster pulse</div>
          <div className="topbar-sub">15 clients · this week</div>
        </div>
        <div style={{ width: 36, height: 36, borderRadius: 99, background: "var(--bg-inset)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <window.IcMore size={18} />
        </div>
      </div>

      {/* Aggregate band */}
      <div style={{ padding: "0 16px 14px" }}>
        <div style={{ background: "var(--bg-surface)", border: "1px solid var(--border-subtle)", borderRadius: 12, padding: "14px 14px" }}>
          <div style={{ fontSize: 11, color: "var(--fg-secondary)", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 500, marginBottom: 8 }}>Pillar distribution</div>
          {/* Stacked horizontal bar of all (clients × pillars) status */}
          {(() => {
            const total = clients.length * 6;
            const reds = clients.flatMap(c => c.row).filter(s => s === "risk").length;
            const ambers = clients.flatMap(c => c.row).filter(s => s === "warn").length;
            const greens = clients.flatMap(c => c.row).filter(s => s === "good").length;
            const mutes = total - reds - ambers - greens;
            return (
              <>
                <div style={{ display: "flex", height: 10, borderRadius: 4, overflow: "hidden", gap: 2 }}>
                  <div style={{ background: "var(--status-good)", width: `${(greens / total) * 100}%` }} />
                  <div style={{ background: "var(--status-warn)", width: `${(ambers / total) * 100}%` }} />
                  <div style={{ background: "var(--status-risk)", width: `${(reds / total) * 100}%` }} />
                  {mutes > 0 && <div style={{ background: "var(--bg-inset)", width: `${(mutes / total) * 100}%` }} />}
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, fontSize: 11, color: "var(--fg-secondary)" }}>
                  <span><span className="dot good" /> {greens} green</span>
                  <span><span className="dot warn" /> {ambers} amber</span>
                  <span><span className="dot risk" /> {reds} risk</span>
                </div>
              </>
            );
          })()}
        </div>
      </div>

      {/* Matrix */}
      <div style={{ padding: "0 8px 14px" }}>
        <div style={{ background: "var(--bg-surface)", border: "1px solid var(--border-subtle)", borderRadius: 12, padding: "10px 4px", overflow: "hidden" }}>
          {/* Column headers */}
          <div style={{ display: "grid", gridTemplateColumns: "120px repeat(6, 1fr) 50px", padding: "0 8px 8px", borderBottom: "1px solid var(--border-subtle)", marginBottom: 4 }}>
            <span></span>
            {pillars.map(p => (
              <span key={p} style={{ fontSize: 9, color: "var(--fg-tertiary)", textTransform: "uppercase", letterSpacing: "0.04em", fontWeight: 500, textAlign: "center" }}>{p}</span>
            ))}
            <span style={{ fontSize: 9, color: "var(--fg-tertiary)", textTransform: "uppercase", letterSpacing: "0.04em", fontWeight: 500, textAlign: "right" }}>Wk</span>
          </div>
          {clients.map((c, i) => (
            <div key={i} style={{
              display: "grid", gridTemplateColumns: "120px repeat(6, 1fr) 50px",
              padding: "8px 8px",
              borderBottom: i < clients.length - 1 ? "1px solid var(--border-subtle)" : "none",
              alignItems: "center",
              gap: 0,
            }}>
              <div style={{ display: "flex", gap: 8, alignItems: "center", minWidth: 0 }}>
                <window.Avatar name={c.name} size={24} />
                <span style={{ fontSize: 12, fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{c.name.split(" ")[0]}</span>
              </div>
              {c.row.map((s, j) => (
                <div key={j} style={{ display: "flex", justifyContent: "center" }}>
                  <span className={`dot ${s}`} style={{ width: 12, height: 12 }} />
                </div>
              ))}
              <span className="tab-num" style={{ fontSize: 11, fontWeight: 500, textAlign: "right",
                color: c.wk.startsWith("+") ? tone("good") : c.wk.startsWith("−") ? tone("warn") : "var(--fg-tertiary)" }}>{c.wk}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={{ padding: "0 16px 14px" }}>
        <div style={{ fontSize: 11, color: "var(--fg-tertiary)", lineHeight: 1.5, textAlign: "center" }}>
          Tap any row to drill in · Pillar status = worst metric · refreshed nightly + on log.
        </div>
      </div>

      <div style={{ height: 80 }} />
    </div>
  );
}

Object.assign(window, {
  PerformanceScreen, VolumeScreen, AdherenceScreen, BodyScreen, RosterPulseScreen,
});
