"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { TopHeader } from "@/components/ui";
import type { Discipline, Program, ProgramGoal, ProgramLevel } from "@/lib/types";

// ───────────────────────── taxonomy ─────────────────────────

const GOALS: {
  id: ProgramGoal;
  label: string;
  tone: string;
  blurb: string;
  // Sensible defaults so the form fills itself when a goal is picked.
  defaults: { weeks: number; sessionsPerWeek: number; level: ProgramLevel; name: string; summary: string };
}[] = [
  {
    id: "hypertrophy",
    label: "Hypertrophy",
    tone: "var(--status-info)",
    blurb: "Build size. Moderate intensity, higher reps, more volume.",
    defaults: {
      weeks: 8,
      sessionsPerWeek: 4,
      level: "intermediate",
      name: "Hypertrophy block",
      summary: "8-week accumulation block. Sets in the 8–12 range, RPE 7–8."
    }
  },
  {
    id: "strength",
    label: "Strength",
    tone: "var(--accent-primary)",
    blurb: "Get stronger on the big lifts. Heavy sets of 3–5.",
    defaults: {
      weeks: 8,
      sessionsPerWeek: 3,
      level: "intermediate",
      name: "Strength block",
      summary: "8 weeks of progressive overload on the main lifts."
    }
  },
  {
    id: "power",
    label: "Power",
    tone: "var(--status-warn)",
    blurb: "Speed + strength expression. Olympic lifts, jumps, low reps.",
    defaults: {
      weeks: 6,
      sessionsPerWeek: 4,
      level: "advanced",
      name: "Power block",
      summary: "6-week peaking phase. Low volume, high intensity, fast bar speed."
    }
  },
  {
    id: "endurance",
    label: "Endurance",
    tone: "var(--status-good)",
    blurb: "Build aerobic + muscular endurance. Long sets, steady state.",
    defaults: {
      weeks: 12,
      sessionsPerWeek: 5,
      level: "intermediate",
      name: "Endurance build",
      summary: "12 weeks of mileage + tempo work."
    }
  },
  {
    id: "conditioning",
    label: "Conditioning",
    tone: "#A4528C",
    blurb: "Capacity + work tolerance. HIIT, circuits, mixed modal.",
    defaults: {
      weeks: 6,
      sessionsPerWeek: 4,
      level: "intermediate",
      name: "Conditioning block",
      summary: "6 weeks of metabolic conditioning."
    }
  },
  {
    id: "mobility",
    label: "Mobility",
    tone: "#7B8F5A",
    blurb: "Restore range, joint health, recovery.",
    defaults: {
      weeks: 4,
      sessionsPerWeek: 5,
      level: "beginner",
      name: "Mobility block",
      summary: "Short daily sessions: hips, T-spine, ankles, shoulders."
    }
  },
  {
    id: "gpp",
    label: "GPP",
    tone: "var(--fg-secondary)",
    blurb: "General physical preparation. Broad fitness, no specialty.",
    defaults: {
      weeks: 6,
      sessionsPerWeek: 3,
      level: "beginner",
      name: "GPP block",
      summary: "Foundation phase. Mix of strength, conditioning, and mobility."
    }
  }
];

const LEVELS: { id: ProgramLevel; label: string; blurb: string }[] = [
  { id: "beginner", label: "Beginner", blurb: "< 1 year training" },
  { id: "intermediate", label: "Intermediate", blurb: "1–3 years" },
  { id: "advanced", label: "Advanced", blurb: "3+ years" }
];

// Mode = the visual progression. Goal-first quickstart vs blank canvas.
type Mode = "starter" | "templates" | "blank";

export function NewProgramForm({
  disciplines,
  templates
}: {
  disciplines: Discipline[];
  templates: Program[];
}) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("starter");
  const [goal, setGoal] = useState<ProgramGoal | null>(null);
  const [level, setLevel] = useState<ProgramLevel>("intermediate");
  const [weeks, setWeeks] = useState(8);
  const [sessionsPerWeek, setSessionsPerWeek] = useState(3);
  const [name, setName] = useState("");
  const [summary, setSummary] = useState("");
  const [disciplineId, setDisciplineId] = useState<string | null>(
    disciplines.find((d) => d.id === "strength")?.id ?? disciplines[0]?.id ?? null
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Apply goal defaults when picked — but only if the coach hasn't overridden
  // the dependent fields already.
  function pickGoal(g: ProgramGoal) {
    setGoal(g);
    const d = GOALS.find((x) => x.id === g)!.defaults;
    setWeeks(d.weeks);
    setSessionsPerWeek(d.sessionsPerWeek);
    setLevel(d.level);
    if (!name.trim()) setName(d.name);
    if (!summary.trim()) setSummary(d.summary);
  }

  const filteredTemplates = useMemo(() => {
    if (!goal) return templates;
    return templates.filter((t) => t.goal === goal);
  }, [goal, templates]);

  async function postProgram(payload: Record<string, unknown>) {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/programs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body?.error ?? `Save failed (${res.status})`);
      }
      const created = await res.json();
      router.push(`/coach/programs/${created.id}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save program");
      setSaving(false);
    }
  }

  async function create() {
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Give the program a name.");
      return;
    }
    if (!goal) {
      setError("Pick a goal so we can set sensible defaults.");
      return;
    }
    await postProgram({
      name: trimmed,
      weeks,
      sessionsPerWeek,
      disciplineId,
      goal,
      level,
      summary: summary.trim()
    });
  }

  // Custom / blank: minimal payload, no goal questions. The coach names it and
  // lands straight in the builder with an empty 4-week shell.
  async function createBlank() {
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Give the program a name.");
      return;
    }
    await postProgram({
      name: trimmed,
      weeks,
      sessionsPerWeek,
      disciplineId,
      goal: "strength",
      level,
      summary: summary.trim()
    });
  }

  return (
    <>
      <TopHeader
        back
        backHref="/coach/programs"
        crumbs={
          <>
            <Link href="/coach/programs" style={{ color: "inherit", textDecoration: "none" }}>
              Programs
            </Link>
            {" / New"}
          </>
        }
        title="New program"
        sub=""
      />

      {/* Mode switcher — three clear paths: smart starter / template / blank.
          Each is a card with a one-line description so the coach knows what
          they're choosing before they commit. */}
      <div
        style={{
          padding: "0 16px 16px",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
          gap: 8
        }}
      >
        {(
          [
            {
              id: "starter",
              label: "Smart starter",
              blurb: "Answer a few questions — we build the skeleton."
            },
            {
              id: "templates",
              label: "From template",
              blurb: "Start from a saved or built-in template."
            },
            {
              id: "blank",
              label: "Custom · blank",
              blurb: "Empty canvas. Full control, build it your way."
            }
          ] as { id: Mode; label: string; blurb: string }[]
        ).map((m) => {
          const active = mode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              style={{
                padding: "12px 14px",
                borderRadius: 12,
                border: `1.5px solid ${active ? "var(--accent-primary)" : "var(--border-subtle)"}`,
                background: active
                  ? "color-mix(in srgb, var(--accent-primary) 12%, var(--bg-surface))"
                  : "var(--bg-surface)",
                color: active ? "var(--accent-primary)" : "var(--fg-primary)",
                textAlign: "left",
                cursor: "pointer",
                fontFamily: "inherit",
                display: "flex",
                flexDirection: "column",
                gap: 4,
                transition: "background var(--transition-fast, 120ms ease), border-color var(--transition-fast, 120ms ease)"
              }}
            >
              <span style={{ fontSize: 14, fontWeight: 600 }}>{m.label}</span>
              <span
                style={{
                  fontSize: 11,
                  color: active ? "var(--accent-primary)" : "var(--fg-tertiary)",
                  lineHeight: 1.35
                }}
              >
                {m.blurb}
              </span>
            </button>
          );
        })}
      </div>

      {mode === "starter" && (
        <StarterMode
          goal={goal}
          onPickGoal={pickGoal}
          level={level}
          setLevel={setLevel}
          weeks={weeks}
          setWeeks={setWeeks}
          sessionsPerWeek={sessionsPerWeek}
          setSessionsPerWeek={setSessionsPerWeek}
          name={name}
          setName={setName}
          summary={summary}
          setSummary={setSummary}
          disciplines={disciplines}
          disciplineId={disciplineId}
          setDisciplineId={setDisciplineId}
        />
      )}

      {mode === "templates" && (
        <TemplateGallery
          templates={filteredTemplates}
          goal={goal}
          onPickGoal={(g) => setGoal(g)}
        />
      )}

      {mode === "blank" && (
        <>
          <Step n={1} title="Name your program" />
          <div style={{ padding: "0 16px 12px", display: "flex", flexDirection: "column", gap: 10 }}>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Program name"
              style={fieldStyle}
            />
            <textarea
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Short summary (optional)"
              rows={2}
              style={{ ...fieldStyle, resize: "vertical", fontFamily: "inherit" }}
            />
          </div>

          <Step n={2} title="Shell size" />
          <div style={{ padding: "0 16px 8px", display: "flex", gap: 12 }}>
            <div style={{ flex: 1 }}>
              <FieldLabel>Weeks</FieldLabel>
              <NumberStepper value={weeks} setValue={setWeeks} min={1} max={24} />
            </div>
            <div style={{ flex: 1 }}>
              <FieldLabel>Sessions/week</FieldLabel>
              <NumberStepper value={sessionsPerWeek} setValue={setSessionsPerWeek} min={1} max={7} />
            </div>
          </div>

          <div style={{ padding: "8px 16px 16px" }}>
            <FieldLabel>Discipline</FieldLabel>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              <DiscChip onClick={() => setDisciplineId(null)} active={disciplineId === null} color="var(--fg-tertiary)">
                Any
              </DiscChip>
              {disciplines.map((d) => (
                <DiscChip
                  key={d.id}
                  onClick={() => setDisciplineId(d.id)}
                  active={disciplineId === d.id}
                  color={d.color}
                >
                  {d.short}
                </DiscChip>
              ))}
            </div>
          </div>
        </>
      )}

      {error && (
        <div
          style={{
            margin: "0 16px 12px",
            padding: "10px 12px",
            borderRadius: 10,
            background: "var(--status-risk-subtle)",
            color: "var(--status-risk)",
            fontSize: 13
          }}
        >
          {error}
        </div>
      )}

      {(mode === "starter" || mode === "blank") && (
        <div style={{ padding: "0 16px 16px", display: "flex", gap: 8 }}>
          <Link
            href="/coach/programs"
            className="btn btn-secondary"
            style={{ flex: 1, textDecoration: "none" }}
          >
            Cancel
          </Link>
          <button
            onClick={mode === "blank" ? createBlank : create}
            disabled={saving || !name.trim() || (mode === "starter" && !goal)}
            className="btn btn-primary"
            style={{
              flex: 1.5,
              opacity: saving || !name.trim() || (mode === "starter" && !goal) ? 0.6 : 1
            }}
          >
            {saving
              ? "Saving…"
              : mode === "blank"
                ? "Create blank program"
                : "Create program"}
          </button>
        </div>
      )}

      <div style={{ height: 80 }} />
    </>
  );
}

// ───────────────────────── Starter mode ─────────────────────────

function StarterMode({
  goal,
  onPickGoal,
  level,
  setLevel,
  weeks,
  setWeeks,
  sessionsPerWeek,
  setSessionsPerWeek,
  name,
  setName,
  summary,
  setSummary,
  disciplines,
  disciplineId,
  setDisciplineId
}: {
  goal: ProgramGoal | null;
  onPickGoal: (g: ProgramGoal) => void;
  level: ProgramLevel;
  setLevel: (l: ProgramLevel) => void;
  weeks: number;
  setWeeks: (n: number) => void;
  sessionsPerWeek: number;
  setSessionsPerWeek: (n: number) => void;
  name: string;
  setName: (s: string) => void;
  summary: string;
  setSummary: (s: string) => void;
  disciplines: Discipline[];
  disciplineId: string | null;
  setDisciplineId: (id: string | null) => void;
}) {
  return (
    <>
      {/* Step 1 — Goal */}
      <Step n={1} title="What's the goal?" />
      <div
        style={{
          padding: "0 16px 16px",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
          gap: 8
        }}
      >
        {GOALS.map((g) => {
          const active = goal === g.id;
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => onPickGoal(g.id)}
              style={{
                padding: "14px 12px",
                borderRadius: 12,
                background: active ? `color-mix(in srgb, ${g.tone} 14%, var(--bg-surface))` : "var(--bg-surface)",
                border: `1.5px solid ${active ? g.tone : "var(--border-subtle)"}`,
                color: active ? g.tone : "var(--fg-primary)",
                textAlign: "left",
                cursor: "pointer",
                fontFamily: "inherit",
                display: "flex",
                flexDirection: "column",
                gap: 4,
                transition: "background var(--transition-fast, 120ms ease), border-color var(--transition-fast, 120ms ease)"
              }}
            >
              <div style={{ fontSize: 14, fontWeight: 600 }}>{g.label}</div>
              <div style={{ fontSize: 11, color: active ? g.tone : "var(--fg-tertiary)", lineHeight: 1.35 }}>
                {g.blurb}
              </div>
            </button>
          );
        })}
      </div>

      {goal && (
        <>
          {/* Step 2 — Level + Discipline */}
          <Step n={2} title="Who's it for?" />
          <div style={{ padding: "0 16px 8px" }}>
            <FieldLabel>Experience level</FieldLabel>
            <div style={{ display: "flex", gap: 6 }}>
              {LEVELS.map((l) => {
                const active = level === l.id;
                return (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => setLevel(l.id)}
                    style={{
                      flex: 1,
                      padding: "10px",
                      borderRadius: 10,
                      background: active ? "var(--accent-primary)" : "var(--bg-surface)",
                      border: `1px solid ${active ? "transparent" : "var(--border-subtle)"}`,
                      color: active ? "white" : "var(--fg-primary)",
                      cursor: "pointer",
                      fontFamily: "inherit",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 2,
                      transition: "background var(--transition-fast, 120ms ease)"
                    }}
                  >
                    <span style={{ fontSize: 13, fontWeight: 500 }}>{l.label}</span>
                    <span style={{ fontSize: 10, opacity: 0.85 }}>{l.blurb}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ padding: "8px 16px 16px" }}>
            <FieldLabel>Discipline</FieldLabel>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              <DiscChip onClick={() => setDisciplineId(null)} active={disciplineId === null} color="var(--fg-tertiary)">
                Any
              </DiscChip>
              {disciplines.map((d) => (
                <DiscChip
                  key={d.id}
                  onClick={() => setDisciplineId(d.id)}
                  active={disciplineId === d.id}
                  color={d.color}
                >
                  {d.short}
                </DiscChip>
              ))}
            </div>
          </div>

          {/* Step 3 — Length + frequency */}
          <Step n={3} title="How much?" />
          <div style={{ padding: "0 16px 16px", display: "flex", gap: 12 }}>
            <div style={{ flex: 1 }}>
              <FieldLabel>Weeks</FieldLabel>
              <NumberStepper value={weeks} setValue={setWeeks} min={1} max={24} />
            </div>
            <div style={{ flex: 1 }}>
              <FieldLabel>Sessions/week</FieldLabel>
              <NumberStepper value={sessionsPerWeek} setValue={setSessionsPerWeek} min={1} max={7} />
            </div>
          </div>

          {/* Step 4 — Name + summary */}
          <Step n={4} title="Name it" />
          <div style={{ padding: "0 16px 16px", display: "flex", flexDirection: "column", gap: 10 }}>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Program name"
              style={fieldStyle}
            />
            <textarea
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Short summary (optional)"
              rows={2}
              style={{ ...fieldStyle, resize: "vertical", fontFamily: "inherit" }}
            />
          </div>
        </>
      )}
    </>
  );
}

// ───────────────────────── Template gallery ─────────────────────────

function TemplateGallery({
  templates,
  goal,
  onPickGoal
}: {
  templates: Program[];
  goal: ProgramGoal | null;
  onPickGoal: (g: ProgramGoal | null) => void;
}) {
  return (
    <>
      <div style={{ padding: "0 16px 12px", display: "flex", gap: 6, overflowX: "auto" }}>
        <button
          type="button"
          onClick={() => onPickGoal(null)}
          style={chipStyle(goal === null, "var(--fg-primary)")}
        >
          All
        </button>
        {GOALS.map((g) => (
          <button
            key={g.id}
            type="button"
            onClick={() => onPickGoal(g.id)}
            style={chipStyle(goal === g.id, g.tone)}
          >
            {g.label}
          </button>
        ))}
      </div>

      {templates.length === 0 ? (
        <div
          style={{
            margin: "0 16px 16px",
            padding: 32,
            textAlign: "center",
            color: "var(--fg-tertiary)",
            fontSize: 13,
            background: "var(--bg-surface)",
            border: "1px solid var(--border-subtle)",
            borderRadius: 12
          }}
        >
          No templates match. Try a different goal or use Smart starter.
        </div>
      ) : (
        <div
          style={{
            padding: "0 16px 16px",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: 10
          }}
        >
          {templates.map((t) => {
            const tone = GOALS.find((g) => g.id === t.goal)?.tone ?? "var(--accent-primary)";
            return (
              <Link
                key={t.id}
                href={`/coach/programs/${t.id}`}
                style={{
                  textDecoration: "none",
                  color: "inherit",
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                  padding: 14,
                  background: "var(--bg-surface)",
                  border: "1px solid var(--border-subtle)",
                  borderLeft: `3px solid ${tone}`,
                  borderRadius: 12
                }}
              >
                <div style={{ fontSize: 14, fontWeight: 600 }}>{t.name}</div>
                {t.summary && (
                  <div style={{ fontSize: 12, color: "var(--fg-secondary)", lineHeight: 1.4 }}>
                    {t.summary}
                  </div>
                )}
                <div className="tab-num" style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>
                  {t.weeks} wks · {t.sessionsPerWeek ?? 3}×/wk · {t.level ?? "intermediate"}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </>
  );
}

// ───────────────────────── tiny shared components ─────────────────────────

function Step({ n, title }: { n: number; title: string }) {
  return (
    <div
      style={{
        padding: "4px 20px 8px",
        display: "flex",
        alignItems: "center",
        gap: 8
      }}
    >
      <span
        style={{
          width: 22,
          height: 22,
          borderRadius: 99,
          background: "var(--bg-inset)",
          color: "var(--fg-secondary)",
          fontSize: 11,
          fontWeight: 600,
          display: "flex",
          alignItems: "center",
          justifyContent: "center"
        }}
      >
        {n}
      </span>
      <span style={{ fontSize: 14, fontWeight: 600, letterSpacing: "-0.01em" }}>{title}</span>
    </div>
  );
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        fontSize: 11,
        color: "var(--fg-tertiary)",
        fontWeight: 500,
        marginBottom: 6
      }}
    >
      {children}
    </div>
  );
}

function NumberStepper({
  value,
  setValue,
  min,
  max
}: {
  value: number;
  setValue: (n: number) => void;
  min: number;
  max: number;
}) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        background: "var(--bg-surface)",
        border: "1px solid var(--border-subtle)",
        borderRadius: 10,
        overflow: "hidden"
      }}
    >
      <button
        type="button"
        onClick={() => setValue(Math.max(min, value - 1))}
        style={stepBtnStyle}
        aria-label="Decrease"
      >
        −
      </button>
      <input
        type="number"
        value={value}
        onChange={(e) => {
          const n = Number(e.target.value);
          if (Number.isFinite(n)) setValue(Math.max(min, Math.min(max, n)));
        }}
        style={{
          flex: 1,
          textAlign: "center",
          border: "none",
          background: "transparent",
          fontFamily: "var(--font-mono)",
          fontSize: 16,
          fontWeight: 600,
          outline: "none"
        }}
      />
      <button
        type="button"
        onClick={() => setValue(Math.min(max, value + 1))}
        style={stepBtnStyle}
        aria-label="Increase"
      >
        +
      </button>
    </div>
  );
}

const stepBtnStyle: React.CSSProperties = {
  width: 40,
  height: 40,
  background: "var(--bg-inset)",
  border: "none",
  cursor: "pointer",
  fontSize: 18,
  fontWeight: 500,
  color: "var(--fg-secondary)",
  fontFamily: "inherit"
};

function DiscChip({
  onClick,
  active,
  color,
  children
}: {
  onClick: () => void;
  active: boolean;
  color: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        padding: "8px 12px",
        borderRadius: 99,
        border: `1.5px solid ${active ? color : "var(--border-subtle)"}`,
        background: active ? `color-mix(in srgb, ${color} 14%, transparent)` : "var(--bg-surface)",
        color: active ? color : "var(--fg-secondary)",
        fontSize: 12,
        fontWeight: 500,
        cursor: "pointer",
        fontFamily: "inherit"
      }}
    >
      <span style={{ width: 7, height: 7, borderRadius: 99, background: color }} />
      {children}
    </button>
  );
}

function chipStyle(active: boolean, tone: string): React.CSSProperties {
  return {
    flexShrink: 0,
    padding: "6px 12px",
    borderRadius: 99,
    background: active ? tone : "var(--bg-surface)",
    border: `1px solid ${active ? "transparent" : "var(--border-subtle)"}`,
    color: active ? "white" : "var(--fg-secondary)",
    fontSize: 12,
    fontWeight: 500,
    cursor: "pointer",
    fontFamily: "inherit"
  };
}

const fieldStyle: React.CSSProperties = {
  width: "100%",
  padding: "10px 12px",
  background: "var(--bg-surface)",
  border: "1px solid var(--border-subtle)",
  borderRadius: 10,
  fontSize: 14,
  color: "var(--fg-primary)",
  outline: "none"
};
