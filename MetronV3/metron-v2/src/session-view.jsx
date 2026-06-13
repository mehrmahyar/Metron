/* METRON — SessionDetail: renders a block-structured session the way pro
   coaching platforms do. Warm-up → Main → Accessory → Conditioning → Cool-down,
   each exercise with a set table (reps / load / RPE), tempo, rest, coaching
   note, demo thumb; supersets bracketed; endurance steps as interval cards. */
const { useState: useStateSV } = React;

function DemoThumb({ name, size = 38, onClick }) {
  const { Icons } = window;
  return <button onClick={onClick} title="Play demo" style={{ width: size, height: size, borderRadius: "var(--r-xs)", background: "var(--bg-inset)", border: "1px solid var(--border-subtle)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0, color: "var(--fg-secondary)", position: "relative" }}>
    <Icons.Dumbbell size={size * 0.45} />
    <span style={{ position: "absolute", bottom: -3, right: -3, width: 16, height: 16, borderRadius: 99, background: "var(--accent)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", border: "2px solid var(--bg-surface)" }}><Icons.Play size={7} /></span>
  </button>;
}

const SET_KIND = { warmup: { label: "W", tone: "var(--info)" }, work: { label: "", tone: "var(--fg-primary)" }, drop: { label: "D", tone: "var(--warn)" }, amrap: { label: "A", tone: "var(--accent)" } };

/* one strength exercise: header + set table + tempo/rest + note */
function ExerciseItem({ item, onExercise, dense }) {
  const { Icons, TRAINING } = window;
  const ex = item.ex ? TRAINING.EX[item.ex] : null;
  const name = item.custom || (ex && ex.name) || "Exercise";
  const isStrength = Array.isArray(item.sets) && item.sets.length > 0;
  return <div style={{ padding: dense ? "10px 0" : "12px 0" }}>
    <div style={{ display: "flex", gap: 11, alignItems: "flex-start" }}>
      <DemoThumb name={name} onClick={() => ex && onExercise && onExercise(item.ex)} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <button onClick={() => ex && onExercise && onExercise(item.ex)} style={{ border: "none", background: "none", padding: 0, cursor: ex ? "pointer" : "default", fontSize: 14, fontWeight: 700, letterSpacing: "-0.01em", color: "var(--fg-primary)" }}>{name}</button>
          {ex && <span style={{ fontSize: 10.5, fontWeight: 600, color: "var(--fg-tertiary)" }}>{ex.pattern} · {ex.equipment}</span>}
        </div>
        {/* prescription for non-set items (endurance / generic) */}
        {!isStrength && item.prescription && <div style={{ fontSize: 12.5, color: "var(--fg-secondary)", marginTop: 3 }}>{item.prescription}{item.target ? ` · ${item.target}` : ""}</div>}

        {/* set table */}
        {isStrength && <div style={{ marginTop: 8, border: "1px solid var(--border-subtle)", borderRadius: "var(--r-sm)", overflow: "hidden" }}>
          <div style={{ display: "grid", gridTemplateColumns: "34px 1fr 1fr 54px", background: "var(--bg-inset)", padding: "5px 10px", fontSize: 10, fontWeight: 700, color: "var(--fg-tertiary)", letterSpacing: "0.04em" }}>
            <span>SET</span><span>REPS</span><span>LOAD</span><span style={{ textAlign: "right" }}>RPE</span>
          </div>
          {item.sets.map((s, i) => { const meta = SET_KIND[s.kind] || SET_KIND.work; return <div key={i} style={{ display: "grid", gridTemplateColumns: "34px 1fr 1fr 54px", padding: "7px 10px", fontSize: 12.5, borderTop: i ? "1px solid var(--border-subtle)" : "none", alignItems: "center" }}>
            <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 20, height: 20, borderRadius: 6, background: s.kind === "work" ? "var(--bg-inset)" : `color-mix(in srgb, ${meta.tone} 16%, var(--bg-surface))`, color: s.kind === "work" ? "var(--fg-secondary)" : meta.tone, fontSize: 10.5, fontWeight: 700 }}>{meta.label || (i + 1)}</span>
            <span className="tnum" style={{ fontWeight: 600 }}>{s.reps}</span>
            <span className="tnum" style={{ color: "var(--fg-secondary)" }}>{s.load}</span>
            <span className="tnum" style={{ textAlign: "right", fontWeight: 700, color: s.rpe ? "var(--accent)" : "var(--fg-tertiary)" }}>{s.rpe || "—"}</span>
          </div>; })}
        </div>}

        {/* tempo / rest chips */}
        {(item.tempo || item.rest) && <div style={{ display: "flex", gap: 7, marginTop: 8 }}>
          {item.tempo && <span style={{ fontSize: 11, fontWeight: 600, color: "var(--fg-secondary)", background: "var(--bg-inset)", padding: "3px 8px", borderRadius: 6 }}>Tempo {item.tempo}</span>}
          {item.rest && <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 11, fontWeight: 600, color: "var(--fg-secondary)", background: "var(--bg-inset)", padding: "3px 8px", borderRadius: 6 }}><Icons.Clock size={11} /> Rest {item.rest}</span>}
        </div>}

        {/* coaching note */}
        {item.note && <div style={{ display: "flex", gap: 7, marginTop: 8, alignItems: "flex-start" }}>
          <Icons.Sparkle size={12} style={{ color: "var(--accent)", marginTop: 2, flexShrink: 0 }} />
          <span style={{ fontSize: 12, color: "var(--fg-secondary)", lineHeight: 1.45, fontStyle: "italic" }}>{item.note}</span>
        </div>}
      </div>
    </div>
  </div>;
}

/* an interval step (endurance): big duration + target + reps + recovery */
function IntervalItem({ item, onExercise }) {
  const { Icons, TRAINING } = window;
  const ex = item.ex ? TRAINING.EX[item.ex] : null;
  const name = item.custom || (ex && ex.name) || "Step";
  return <div style={{ display: "flex", gap: 12, alignItems: "center", padding: "11px 0" }}>
    <div style={{ width: 46, height: 46, borderRadius: "var(--r-sm)", background: "var(--accent-soft)", color: "var(--accent-ink)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
      <span className="tnum" style={{ fontSize: 14, fontWeight: 800, lineHeight: 1 }}>{item.reps && item.reps > 1 ? `${item.reps}×` : "1×"}</span>
    </div>
    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <button onClick={() => ex && onExercise && onExercise(item.ex)} style={{ border: "none", background: "none", padding: 0, cursor: ex ? "pointer" : "default", fontSize: 14, fontWeight: 700, color: "var(--fg-primary)" }}>{name}</button>
        <span className="tnum" style={{ fontSize: 12.5, fontWeight: 700, color: "var(--accent)" }}>{item.prescription}</span>
      </div>
      {item.target && <div style={{ fontSize: 12, color: "var(--fg-secondary)", marginTop: 2 }}>Target: {item.target}</div>}
      {item.recovery && <div style={{ fontSize: 11.5, color: "var(--fg-tertiary)", marginTop: 2 }}>Recovery: {item.recovery}</div>}
      {item.note && <div style={{ fontSize: 12, color: "var(--fg-secondary)", marginTop: 4, fontStyle: "italic" }}>{item.note}</div>}
    </div>
  </div>;
}

function Block({ block, onExercise }) {
  const { Icons, UI, TRAINING } = window;
  const meta = TRAINING.blockMeta[block.kind] || TRAINING.blockMeta.main;
  const Ic = Icons[meta.icon] || Icons.Dumbbell;
  const tone = meta.tone === "neutral" ? "var(--fg-secondary)" : `var(--${meta.tone})`;
  const isInterval = !!block.interval || block.kind === "conditioning";
  return <div style={{ marginBottom: 14 }}>
    {/* block header */}
    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
      <span style={{ width: 26, height: 26, borderRadius: 8, background: `color-mix(in srgb, ${tone} 14%, var(--bg-surface))`, color: tone, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><Ic size={15} /></span>
      <span style={{ fontSize: 13, fontWeight: 800, letterSpacing: "-0.01em" }}>{block.label}</span>
      {block.superset && <span style={{ fontSize: 10.5, fontWeight: 700, color: "var(--accent)", background: "var(--accent-soft)", padding: "2px 8px", borderRadius: 99 }}>{block.superset.format}</span>}
      {block.interval && <span style={{ fontSize: 10.5, fontWeight: 700, color: tone, background: `color-mix(in srgb, ${tone} 12%, var(--bg-surface))`, padding: "2px 8px", borderRadius: 99 }}>{block.interval.format}</span>}
      <span style={{ flex: 1 }} />
      {block.duration && <span style={{ fontSize: 11, color: "var(--fg-tertiary)", fontWeight: 600 }}>{block.duration}</span>}
    </div>
    {block.note && <div style={{ fontSize: 12, color: "var(--fg-tertiary)", margin: "0 0 6px 36px" }}>{block.note}</div>}

    {/* items — supersets get a bracket */}
    <div style={{ marginLeft: 36, paddingLeft: block.superset ? 12 : 0, borderLeft: block.superset ? `2px solid var(--accent-soft)` : "none", position: "relative" }}>
      <div style={{ background: "var(--bg-surface)", border: "1px solid var(--border-subtle)", borderRadius: "var(--r-sm)", padding: "2px 14px", boxShadow: "var(--sh-xs)" }}>
        {block.items.map((item, i) => <div key={i} style={{ borderTop: i ? "1px solid var(--border-subtle)" : "none" }}>
          {isInterval ? <IntervalItem item={item} onExercise={onExercise} /> : <ExerciseItem item={item} onExercise={onExercise} />}
        </div>)}
      </div>
      {block.interval && block.interval.recovery && !block.items.some((it) => it.recovery) && <div style={{ fontSize: 11.5, color: "var(--fg-tertiary)", marginTop: 6 }}>Recovery between rounds: {block.interval.recovery}</div>}
    </div>
  </div>;
}

function SessionDetail({ sessionId, variant, onExercise, compact }) {
  const { UI, Icons, TRAINING } = window;
  const s = TRAINING.sessions[sessionId];
  if (!s) return <div style={{ padding: 24, color: "var(--fg-tertiary)" }}>Session not found.</div>;
  const exCount = s.blocks.reduce((a, b) => a + b.items.length, 0);
  return <div>
    {/* session summary header */}
    <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 16 }}>
      {[[Icons.Clock, `${s.durationMin} min`, "Duration"], [Icons.Layers, `${s.blocks.length} blocks`, "Structure"], [Icons.Activity, s.intensity, "Intensity"], [Icons.TrendUp, s.volume, "Volume"]].map(([Ic, v, l], i) => <div key={i} style={{ flex: "1 1 110px", display: "flex", alignItems: "center", gap: 9, padding: "10px 12px", background: "var(--bg-surface)", border: "1px solid var(--border-subtle)", borderRadius: "var(--r-sm)" }}>
        <Ic size={16} style={{ color: "var(--accent)", flexShrink: 0 }} />
        <div style={{ minWidth: 0 }}><div style={{ fontSize: 13, fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{v}</div><div style={{ fontSize: 10, color: "var(--fg-tertiary)", fontWeight: 600 }}>{l}</div></div>
      </div>)}
    </div>
    {s.blocks.map((b, i) => <Block key={i} block={b} onExercise={onExercise} />)}
  </div>;
}

/* Exercise detail drawer — cues, faults, muscles, default Rx */
function ExerciseDrawer({ exId, onClose }) {
  const { UI, Icons, TRAINING } = window;
  const ex = TRAINING.EX[exId];
  if (!ex) return null;
  const diff = ["", "Beginner", "Intermediate", "Advanced"][ex.difficulty];
  return <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 80, background: "rgba(20,18,14,0.4)", display: "flex", justifyContent: "flex-end", animation: "fade 200ms ease" }}>
    <div onClick={(e) => e.stopPropagation()} style={{ width: 440, maxWidth: "92vw", height: "100%", background: "var(--bg-base)", boxShadow: "var(--sh-lg)", overflowY: "auto", animation: "slideIn 300ms var(--ease-soft)" }}>
      {/* demo header */}
      <div style={{ position: "relative", height: 200, background: "var(--bg-inset)", display: "flex", alignItems: "center", justifyContent: "center", borderBottom: "1px solid var(--border-subtle)" }}>
        <div style={{ width: 64, height: 64, borderRadius: 99, background: "var(--accent)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "var(--accent-glow)" }}><Icons.Play size={26} /></div>
        <span style={{ position: "absolute", bottom: 12, left: 16, fontSize: 11, color: "var(--fg-tertiary)", fontWeight: 600 }}>Demo video</span>
        <button onClick={onClose} style={{ position: "absolute", top: 14, right: 14, width: 32, height: 32, borderRadius: 99, border: "none", background: "var(--bg-surface)", boxShadow: "var(--sh-sm)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}><Icons.X size={16} /></button>
      </div>
      <div style={{ padding: 22 }}>
        <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, letterSpacing: "-0.03em" }}>{ex.name}</h2>
        <div style={{ display: "flex", gap: 7, marginTop: 10, flexWrap: "wrap" }}>
          <UI.Badge tone="accent">{ex.pattern}</UI.Badge>
          <UI.Badge tone="neutral">{ex.equipment}</UI.Badge>
          <UI.Badge tone="neutral">{diff}</UI.Badge>
        </div>

        {/* muscles */}
        <div style={{ marginTop: 20 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: "var(--fg-tertiary)", letterSpacing: "0.04em", marginBottom: 8 }}>MUSCLES WORKED</div>
          <div style={{ display: "flex", gap: 7, flexWrap: "wrap" }}>
            {ex.primary.map((m) => <span key={m} style={{ fontSize: 12, fontWeight: 600, padding: "5px 11px", borderRadius: 99, background: "var(--accent-soft)", color: "var(--accent-ink)" }}>{m}</span>)}
            {ex.secondary.map((m) => <span key={m} style={{ fontSize: 12, fontWeight: 500, padding: "5px 11px", borderRadius: 99, background: "var(--bg-inset)", color: "var(--fg-secondary)" }}>{m}</span>)}
          </div>
        </div>

        {/* default Rx */}
        <div style={{ marginTop: 18, padding: "12px 14px", background: "var(--bg-tint)", borderRadius: "var(--r-sm)", display: "flex", alignItems: "center", gap: 10 }}>
          <Icons.Target size={17} style={{ color: "var(--accent)" }} />
          <div><div style={{ fontSize: 10.5, color: "var(--fg-tertiary)", fontWeight: 700 }}>DEFAULT PRESCRIPTION</div><div style={{ fontSize: 14, fontWeight: 700 }}>{ex.rx}</div></div>
        </div>

        {/* cues */}
        <div style={{ marginTop: 20 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: "var(--fg-tertiary)", letterSpacing: "0.04em", marginBottom: 10 }}>COACHING CUES</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
            {ex.cues.map((c, i) => <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
              <span style={{ width: 20, height: 20, borderRadius: 99, background: "var(--good-soft)", color: "var(--good)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 1 }}><Icons.Check size={12} /></span>
              <span style={{ fontSize: 13, color: "var(--fg-primary)", lineHeight: 1.45 }}>{c}</span>
            </div>)}
          </div>
        </div>

        {/* faults */}
        <div style={{ marginTop: 20 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: "var(--fg-tertiary)", letterSpacing: "0.04em", marginBottom: 10 }}>COMMON FAULTS</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
            {ex.faults.map((c, i) => <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
              <span style={{ width: 20, height: 20, borderRadius: 99, background: "var(--risk-soft)", color: "var(--risk)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 1 }}><Icons.X size={11} /></span>
              <span style={{ fontSize: 13, color: "var(--fg-primary)", lineHeight: 1.45 }}>{c}</span>
            </div>)}
          </div>
        </div>

        <UI.Button full style={{ marginTop: 24 }} icon={<Icons.Plus size={15} />}>Add to session</UI.Button>
      </div>
    </div>
  </div>;
}

window.SessionUI = { SessionDetail, ExerciseDrawer, DemoThumb };
