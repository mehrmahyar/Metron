"use client";

import { useMemo, useState, use } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Tag, TopHeader } from "@/components/ui";
import {
  IcActivity,
  IcChevD,
  IcChevR,
  IcGrip,
  IcInfo,
  IcPlus,
  IcRefresh,
  IcMore,
  IcClock,
  IcTarget,
  IcFlame,
  IcDumbbell
} from "@/lib/icons";
import { programById } from "@/lib/demo-data";

// ───────────────────────── session model ─────────────────────────
// A session is organised by high-level BLOCKS first (warm-up → main → … →
// cooldown). Exercises live inside a block. Days are numbered (Day 1, Day 2…)
// and never tied to a weekday — the calendar day is chosen later, when the
// program is assigned/scheduled, not here.

type SetRow = { reps: number; load: string; rpe: number; rest: number };
type ExerciseSpec = {
  name: string;
  muscle?: string;
  pattern?: string;
  note?: string;
  // Set-based work (main/accessory) carries a per-set breakdown; warm-ups,
  // mobility and conditioning often just carry a single prescription string.
  sets?: SetRow[];
  prescription?: string;
};

type SectionType =
  | "warmup"
  | "main"
  | "accessory"
  | "core"
  | "finisher"
  | "conditioning"
  | "cooldown"
  | "mobility"
  | "rehab";

const SECTION_DEFS: Record<
  SectionType,
  { label: string; tone: string; icon: React.ComponentType<{ size?: number }> }
> = {
  warmup: { label: "Warm-up", tone: "var(--status-warn)", icon: IcFlame },
  main: { label: "Main workout", tone: "var(--accent-primary)", icon: IcDumbbell },
  accessory: { label: "Accessory", tone: "var(--status-info)", icon: IcTarget },
  core: { label: "Core", tone: "#A4528C", icon: IcTarget },
  finisher: { label: "Finisher", tone: "var(--status-risk)", icon: IcFlame },
  conditioning: { label: "Conditioning", tone: "#A4528C", icon: IcActivity },
  cooldown: { label: "Cooldown", tone: "var(--status-good)", icon: IcRefresh },
  mobility: { label: "Mobility", tone: "#7B8F5A", icon: IcRefresh },
  rehab: { label: "Rehab", tone: "var(--status-info)", icon: IcInfo }
};

type SectionSpec = { type: SectionType; exercises: ExerciseSpec[] };
type DaySpec = { focus: string; sections: SectionSpec[] };

const A = "var(--accent-primary)";
const WARN = "var(--status-warn)";

const DAYS: DaySpec[] = [
  {
    focus: "Lower · Squat focus",
    sections: [
      {
        type: "warmup",
        exercises: [
          { name: "Assault bike — easy", prescription: "5:00", note: "Conversational pace" },
          { name: "Leg swings", prescription: "2 × 10 / side" },
          { name: "Goblet squat — light", prescription: "2 × 8" }
        ]
      },
      {
        type: "main",
        exercises: [
          {
            name: "Back squat",
            muscle: "Quads · Glutes",
            pattern: "Squat",
            note: "Stay 2 RIR. Belt OK from set 3.",
            sets: [
              { reps: 6, load: "78%", rpe: 7, rest: 180 },
              { reps: 6, load: "78%", rpe: 7, rest: 180 },
              { reps: 6, load: "80%", rpe: 8, rest: 180 },
              { reps: 6, load: "80%", rpe: 8, rest: 180 }
            ]
          },
          {
            name: "Romanian deadlift",
            muscle: "Hamstrings",
            pattern: "Hinge",
            sets: [
              { reps: 8, load: "RPE 7", rpe: 7, rest: 120 },
              { reps: 8, load: "RPE 7", rpe: 7, rest: 120 },
              { reps: 8, load: "RPE 8", rpe: 8, rest: 120 }
            ]
          }
        ]
      },
      {
        type: "accessory",
        exercises: [
          {
            name: "Walking lunge",
            muscle: "Quads · Unilateral",
            pattern: "Squat",
            sets: [
              { reps: 10, load: "DB 20", rpe: 7, rest: 90 },
              { reps: 10, load: "DB 20", rpe: 7, rest: 90 },
              { reps: 10, load: "DB 22", rpe: 7, rest: 90 }
            ]
          },
          {
            name: "Seated leg curl",
            muscle: "Hamstrings",
            sets: [
              { reps: 12, load: "Stack 7", rpe: 8, rest: 75 },
              { reps: 12, load: "Stack 7", rpe: 8, rest: 75 },
              { reps: 12, load: "Stack 7", rpe: 9, rest: 75 }
            ]
          }
        ]
      },
      {
        type: "core",
        exercises: [
          {
            name: "Hanging leg raise",
            muscle: "Core",
            sets: [
              { reps: 12, load: "BW", rpe: 8, rest: 60 },
              { reps: 12, load: "BW", rpe: 8, rest: 60 },
              { reps: 12, load: "BW", rpe: 9, rest: 60 }
            ]
          },
          { name: "Front plank", prescription: "3 × 45s" }
        ]
      },
      {
        type: "cooldown",
        exercises: [
          { name: "Couch stretch", prescription: "2 × 60s / side" },
          { name: "Foam roll — quads + glutes", prescription: "3:00" }
        ]
      }
    ]
  },
  {
    focus: "Upper · Press focus",
    sections: [
      {
        type: "warmup",
        exercises: [
          { name: "Row erg — easy", prescription: "5:00" },
          { name: "Band pull-apart", prescription: "2 × 15" },
          { name: "Push-up", prescription: "2 × 10" }
        ]
      },
      {
        type: "main",
        exercises: [
          {
            name: "Bench press",
            muscle: "Chest · Triceps",
            pattern: "Push",
            note: "Pause on chest. Controlled eccentric.",
            sets: [
              { reps: 5, load: "80%", rpe: 8, rest: 150 },
              { reps: 5, load: "80%", rpe: 8, rest: 150 },
              { reps: 5, load: "82%", rpe: 9, rest: 150 }
            ]
          },
          {
            name: "Weighted pull-up",
            muscle: "Back · Biceps",
            pattern: "Pull",
            sets: [
              { reps: 8, load: "BW", rpe: 7, rest: 120 },
              { reps: 8, load: "BW+5", rpe: 8, rest: 120 },
              { reps: 8, load: "BW+5", rpe: 8, rest: 120 }
            ]
          }
        ]
      },
      {
        type: "accessory",
        exercises: [
          {
            name: "Incline DB press",
            muscle: "Upper chest",
            pattern: "Push",
            sets: [
              { reps: 10, load: "DB 24", rpe: 8, rest: 90 },
              { reps: 10, load: "DB 24", rpe: 8, rest: 90 }
            ]
          },
          {
            name: "Chest-supported row",
            muscle: "Mid-back",
            pattern: "Pull",
            sets: [
              { reps: 12, load: "DB 20", rpe: 8, rest: 90 },
              { reps: 12, load: "DB 20", rpe: 8, rest: 90 }
            ]
          },
          { name: "Lateral raise", muscle: "Side delts", prescription: "3 × 15" }
        ]
      },
      {
        type: "finisher",
        exercises: [
          { name: "DB curl / triceps — superset", prescription: "3 × 12", note: "No rest between the pair" }
        ]
      },
      {
        type: "cooldown",
        exercises: [{ name: "Doorway pec stretch", prescription: "2 × 45s / side" }]
      }
    ]
  },
  {
    focus: "Full body + engine",
    sections: [
      {
        type: "warmup",
        exercises: [
          { name: "Jump rope", prescription: "3:00" },
          { name: "World's greatest stretch", prescription: "2 × 5 / side" }
        ]
      },
      {
        type: "main",
        exercises: [
          {
            name: "Deadlift",
            muscle: "Posterior chain",
            pattern: "Hinge",
            note: "Reset every rep. No touch-and-go.",
            sets: [
              { reps: 4, load: "82%", rpe: 8, rest: 210 },
              { reps: 4, load: "82%", rpe: 8, rest: 210 },
              { reps: 4, load: "85%", rpe: 9, rest: 210 }
            ]
          },
          {
            name: "Front squat",
            muscle: "Quads",
            pattern: "Squat",
            sets: [
              { reps: 6, load: "70%", rpe: 7, rest: 150 },
              { reps: 6, load: "70%", rpe: 7, rest: 150 },
              { reps: 6, load: "72%", rpe: 8, rest: 150 }
            ]
          }
        ]
      },
      {
        type: "conditioning",
        exercises: [
          { name: "Assault bike intervals", prescription: "6 × 30s", note: "30s hard / 90s easy" },
          { name: "Kettlebell swing", prescription: "5 × 15", note: "24 kg" }
        ]
      },
      {
        type: "mobility",
        exercises: [
          { name: "Hip flexor stretch", prescription: "2 × 60s / side" },
          { name: "T-spine rotations", prescription: "2 × 8 / side" }
        ]
      }
    ]
  }
];

// ── helpers ──
function allExercises(day: DaySpec): ExerciseSpec[] {
  return day.sections.flatMap((s) => s.exercises);
}
function setCountOf(ex: ExerciseSpec): number {
  if (ex.sets?.length) return ex.sets.length;
  const m = ex.prescription?.match(/^(\d+)\s*×/);
  return m ? Number(m[1]) : 1;
}
function sessionSets(day: DaySpec): number {
  return allExercises(day).reduce((n, e) => n + setCountOf(e), 0);
}

// Derive a phase label/colour per week from the volume curve so the timeline
// reads as a story (build → overload → deload → peak), not just bars.
function computePhases(vol: number[]): { label: string; tone: string }[] {
  const max = Math.max(...vol, 1);
  return vol.map((v, i) => {
    const prev = vol[i - 1] ?? v;
    const next = vol[i + 1] ?? v;
    if (i === vol.length - 1) return { label: "Peak", tone: WARN };
    if (v < prev && v <= next) return { label: "Deload", tone: "var(--status-info)" };
    if (v === max) return { label: "Overload", tone: WARN };
    return { label: "Build", tone: A };
  });
}

export default function ProgramBuilderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const program = programById(id);
  if (!program) notFound();
  const p = program!;

  const phases = useMemo(() => computePhases(p.vol), [p.vol]);
  const [activeWeek, setActiveWeek] = useState(Math.min(2, p.weeks - 1));
  const [activeDay, setActiveDay] = useState(0);

  const day = DAYS[activeDay];
  const exCount = allExercises(day).length;
  const totalSets = sessionSets(day);
  const estMin = Math.round(totalSets * 3 + day.sections.length * 4);
  const phase = phases[activeWeek] ?? { label: "Build", tone: A };

  const avgPerWeek = (p.sessions / p.weeks).toFixed(1);
  const peakWeek = p.vol.indexOf(Math.max(...p.vol)) + 1;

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
            {` / ${p.name}`}
          </>
        }
        title=""
        sub=""
        right={
          <span style={{ fontSize: 11, color: "var(--fg-tertiary)", display: "inline-flex", alignItems: "center", gap: 4 }}>
            <span className="dot good" /> Saved
          </span>
        }
      />

      {/* ── Program hero ───────────────────────────────────── */}
      <div style={{ padding: "0 16px 14px" }}>
        <div className="animate-rise" style={heroCard}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: "-0.02em", lineHeight: 1.15 }}>
                {p.name}
              </div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 8 }}>
                <Tag tone="info">Strength</Tag>
                <Tag tone="neutral">Intermediate</Tag>
                {p.draft && <Tag tone="warn">Draft</Tag>}
              </div>
            </div>
            <span
              className="metric-icon"
              style={{ width: 40, height: 40, background: `color-mix(in srgb, ${A} 14%, transparent)`, color: A, flexShrink: 0 }}
            >
              <IcDumbbell size={20} />
            </span>
          </div>

          {/* quick stats */}
          <div style={{ display: "flex", gap: 18, marginTop: 14 }}>
            <Stat value={`${p.weeks}`} label="weeks" />
            <Stat value={`${DAYS.length}`} label="days / wk" />
            <Stat value={`${p.sessions}`} label="sessions" />
            <Stat value={`W${peakWeek}`} label="peak load" tone={WARN} />
          </div>

          {/* actions */}
          <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
            <Link href={`/coach/programs/${p.id}/assign`} className="btn btn-primary" style={primaryBtn}>
              Assign to client
            </Link>
            <button className="btn btn-secondary" style={iconBtn} aria-label="Preview">
              <IcRefresh size={15} />
            </button>
            <button className="btn btn-secondary" style={iconBtn} aria-label="More">
              <IcMore size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* ── Week timeline ──────────────────────────────────── */}
      <Label>
        Program timeline
        <span style={{ color: phase.tone, fontWeight: 600 }}>{` Week ${activeWeek + 1} · ${phase.label}`}</span>
      </Label>
      <div style={weekRail}>
        {Array.from({ length: p.weeks }, (_, i) => {
          const v = p.vol[i] ?? 0;
          const max = Math.max(...p.vol, 1);
          const ph = phases[i];
          const active = i === activeWeek;
          return (
            <button
              key={i}
              type="button"
              onClick={() => setActiveWeek(i)}
              style={{
                flex: "0 0 auto",
                width: 46,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 6,
                padding: "8px 0 6px",
                borderRadius: 12,
                border: `1px solid ${active ? ph.tone : "var(--border-subtle)"}`,
                background: active ? `color-mix(in srgb, ${ph.tone} 10%, var(--bg-surface))` : "var(--bg-surface)",
                cursor: "pointer",
                fontFamily: "inherit",
                boxShadow: active ? "var(--shadow-sm)" : "var(--shadow-xs)",
                transition: "border-color var(--transition-fast), background var(--transition-fast)"
              }}
            >
              <span style={{ fontSize: 10, color: "var(--fg-tertiary)", fontWeight: 500 }}>W{i + 1}</span>
              {/* load bar */}
              <span style={{ height: 40, display: "flex", alignItems: "flex-end" }}>
                <span
                  style={{
                    width: 8,
                    height: `${Math.max(12, (v / max) * 40)}px`,
                    borderRadius: 99,
                    background: active ? ph.tone : `color-mix(in srgb, ${ph.tone} 45%, var(--bg-inset))`,
                    transition: "height var(--transition-slow)"
                  }}
                />
              </span>
              <span style={{ width: 5, height: 5, borderRadius: 99, background: ph.tone, opacity: active ? 1 : 0.4 }} />
            </button>
          );
        })}
      </div>

      {/* ── Day selector — numbered sessions, not weekdays ──── */}
      <div style={{ padding: "4px 16px 12px", display: "flex", gap: 8, overflowX: "auto", scrollbarWidth: "none" }}>
        {DAYS.map((d, i) => {
          const active = i === activeDay;
          return (
            <button
              key={i}
              type="button"
              onClick={() => setActiveDay(i)}
              style={{
                flex: "1 1 0",
                minWidth: 92,
                padding: "10px 12px",
                borderRadius: 12,
                textAlign: "left",
                border: `1.5px solid ${active ? "var(--accent-primary)" : "var(--border-subtle)"}`,
                background: active ? "color-mix(in srgb, var(--accent-primary) 12%, var(--bg-surface))" : "var(--bg-surface)",
                cursor: "pointer",
                fontFamily: "inherit",
                boxShadow: active ? "var(--shadow-sm)" : "var(--shadow-xs)",
                transition: "background var(--transition-fast), border-color var(--transition-fast)"
              }}
            >
              <div style={{ fontSize: 13, fontWeight: 600, color: active ? "var(--accent-primary)" : "var(--fg-primary)" }}>
                Day {i + 1}
              </div>
              <div style={{ fontSize: 10, color: "var(--fg-tertiary)", marginTop: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {d.focus}
              </div>
            </button>
          );
        })}
        <button
          type="button"
          aria-label="Add day"
          style={{
            flex: "0 0 44px",
            borderRadius: 12,
            background: "var(--bg-inset)",
            border: "1.5px dashed var(--border-default)",
            color: "var(--fg-secondary)",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
          }}
        >
          <IcPlus size={16} />
        </button>
      </div>

      {/* ── Session summary ────────────────────────────────── */}
      <div style={{ padding: "0 16px 12px" }}>
        <div style={sessionBar}>
          <div>
            <div style={{ fontSize: 15, fontWeight: 600, letterSpacing: "-0.01em" }}>
              Day {activeDay + 1} · {day.focus}
            </div>
            <div style={{ display: "flex", gap: 14, marginTop: 4, flexWrap: "wrap" }}>
              <Meta icon={<IcActivity size={13} />}>{day.sections.length} blocks</Meta>
              <Meta icon={<IcDumbbell size={13} />}>{exCount} exercises</Meta>
              <Meta icon={<IcTarget size={13} />}>{totalSets} sets</Meta>
              <Meta icon={<IcClock size={13} />}>~{estMin} min</Meta>
            </div>
          </div>
          <span
            className="metric-icon"
            style={{ width: 36, height: 36, background: `color-mix(in srgb, ${WARN} 14%, transparent)`, color: WARN }}
          >
            <IcFlame size={17} />
          </span>
        </div>
      </div>

      {/* ── Section blocks ─────────────────────────────────── */}
      <div style={{ padding: "0 16px", display: "flex", flexDirection: "column", gap: 10 }}>
        {day.sections.map((section, i) => (
          <SectionBlock key={`${activeDay}-${i}`} section={section} index={i} />
        ))}

        <button style={addBtn}>
          <IcPlus size={16} /> Add block
        </button>
      </div>

      <div style={{ height: 88 }} />
    </>
  );
}

// ───────────────────────── section block ─────────────────────────
function SectionBlock({ section, index }: { section: SectionSpec; index: number }) {
  const def = SECTION_DEFS[section.type];
  const Icon = def.icon;
  const [open, setOpen] = useState(true);
  // Exercises are editable client-side: "Add exercise" appends to this list.
  const [exercises, setExercises] = useState<ExerciseSpec[]>(section.exercises);
  const [adding, setAdding] = useState(false);
  const [draftName, setDraftName] = useState("");
  const [draftPres, setDraftPres] = useState("3 × 10");
  const sets = exercises.reduce((n, e) => n + setCountOf(e), 0);

  function addExercise() {
    const name = draftName.trim();
    if (!name) return;
    setExercises((prev) => [...prev, { name, prescription: draftPres.trim() || "3 × 10" }]);
    setDraftName("");
    setDraftPres("3 × 10");
    setAdding(false);
  }

  return (
    <div
      className="animate-rise"
      style={{
        animationDelay: `${index * 40}ms`,
        background: "var(--bg-surface)",
        border: "1px solid var(--border-subtle)",
        borderLeft: `3px solid ${def.tone}`,
        borderRadius: 14,
        boxShadow: "var(--shadow-sm)",
        overflow: "hidden"
      }}
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        style={{
          width: "100%",
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "12px 14px",
          background: "transparent",
          border: "none",
          cursor: "pointer",
          fontFamily: "inherit",
          textAlign: "left"
        }}
      >
        <span
          className="metric-icon"
          style={{ background: `color-mix(in srgb, ${def.tone} 15%, transparent)`, color: def.tone }}
        >
          <Icon size={15} />
        </span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 14, fontWeight: 600, letterSpacing: "-0.01em" }}>{def.label}</div>
          <div className="tab-num" style={{ fontSize: 11, color: "var(--fg-tertiary)", marginTop: 1 }}>
            {exercises.length} {exercises.length === 1 ? "exercise" : "exercises"} · {sets} sets
          </div>
        </div>
        <span
          style={{
            color: "var(--fg-tertiary)",
            display: "inline-flex",
            transform: open ? "rotate(180deg)" : "none",
            transition: "transform var(--transition-fast)"
          }}
        >
          <IcChevD size={16} />
        </span>
      </button>

      {open && (
        <div style={{ padding: "0 10px 10px", display: "flex", flexDirection: "column", gap: 6 }}>
          {exercises.map((ex, i) => (
            <ExerciseCard key={i} ex={ex} tone={def.tone} />
          ))}

          {adding ? (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 8,
                padding: 10,
                background: "var(--bg-inset)",
                borderRadius: 10,
                border: `1px solid ${def.tone}`
              }}
            >
              <input
                autoFocus
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") addExercise();
                  if (e.key === "Escape") setAdding(false);
                }}
                placeholder="Exercise name"
                style={builderInput}
              />
              <div style={{ display: "flex", gap: 8 }}>
                <input
                  value={draftPres}
                  onChange={(e) => setDraftPres(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && addExercise()}
                  placeholder="3 × 10"
                  style={{ ...builderInput, flex: "0 0 110px" }}
                />
                <button
                  type="button"
                  onClick={addExercise}
                  disabled={!draftName.trim()}
                  className="btn btn-primary"
                  style={{ flex: 1, fontSize: 13, opacity: draftName.trim() ? 1 : 0.6 }}
                >
                  Add
                </button>
                <button type="button" onClick={() => setAdding(false)} className="btn btn-secondary" style={{ fontSize: 13 }}>
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button type="button" style={addExBtn} onClick={() => setAdding(true)}>
              <IcPlus size={13} /> Add exercise
            </button>
          )}
        </div>
      )}
    </div>
  );
}

const builderInput: React.CSSProperties = {
  width: "100%",
  padding: "9px 11px",
  background: "var(--bg-surface)",
  border: "1px solid var(--border-default)",
  borderRadius: 8,
  fontSize: 13.5,
  color: "var(--fg-primary)",
  outline: "none",
  fontFamily: "inherit"
};

// ───────────────────────── exercise card ─────────────────────────
function ExerciseCard({ ex, tone }: { ex: ExerciseSpec; tone: string }) {
  const expandable = !!ex.sets?.length;
  const [open, setOpen] = useState(false);

  // compact right-side prescription summary
  let summaryTop = ex.prescription ?? "";
  let summaryBottom = "";
  if (ex.sets?.length) {
    summaryTop = `${ex.sets.length} × ${ex.sets[0].reps}`;
    const loads = ex.sets.map((s) => s.load);
    const same = loads.every((l) => l === loads[0]);
    summaryBottom = same ? loads[0] : `${loads[0]}–${loads[loads.length - 1]}`;
  }

  return (
    <div
      style={{
        background: "var(--bg-inset)",
        borderRadius: 10,
        overflow: "hidden"
      }}
    >
      <button
        type="button"
        onClick={() => expandable && setOpen((o) => !o)}
        style={{
          width: "100%",
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "10px 12px",
          background: "transparent",
          border: "none",
          cursor: expandable ? "pointer" : "default",
          fontFamily: "inherit",
          textAlign: "left"
        }}
      >
        <IcGrip size={15} style={{ color: "var(--fg-tertiary)", flexShrink: 0 }} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13.5, fontWeight: 500, letterSpacing: "-0.01em" }}>{ex.name}</div>
          {(ex.muscle || ex.pattern || ex.note) && (
            <div style={{ fontSize: 11, color: "var(--fg-tertiary)", marginTop: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {ex.note ? (
                <span style={{ fontStyle: "italic" }}>&ldquo;{ex.note}&rdquo;</span>
              ) : (
                <>
                  {ex.muscle}
                  {ex.pattern && (
                    <>
                      {ex.muscle ? " · " : ""}
                      <span
                        style={{
                          color: tone,
                          fontWeight: 500,
                          background: `color-mix(in srgb, ${tone} 12%, transparent)`,
                          padding: "1px 6px",
                          borderRadius: 99
                        }}
                      >
                        {ex.pattern}
                      </span>
                    </>
                  )}
                </>
              )}
            </div>
          )}
        </div>
        <div style={{ textAlign: "right", flexShrink: 0 }}>
          <div className="tab-num" style={{ fontSize: 13, fontWeight: 600, letterSpacing: "-0.01em", color: tone }}>
            {summaryTop}
          </div>
          {summaryBottom && (
            <div className="tab-num" style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>{summaryBottom}</div>
          )}
        </div>
        {expandable && (
          <span style={{ color: "var(--fg-tertiary)", flexShrink: 0, display: "inline-flex" }}>
            {open ? <IcChevD size={15} /> : <IcChevR size={15} />}
          </span>
        )}
      </button>

      {/* progressive disclosure — per-set breakdown only when asked for */}
      {open && expandable && (
        <div className="animate-rise" style={{ padding: "0 12px 12px 37px" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <div style={{ display: "flex", padding: "0 4px", fontSize: 10, color: "var(--fg-tertiary)", fontWeight: 500 }}>
              <span style={{ width: 24 }}>Set</span>
              <span style={{ flex: 1 }}>Load</span>
              <span style={{ width: 50, textAlign: "center" }}>Reps</span>
              <span style={{ width: 44, textAlign: "center" }}>RPE</span>
              <span style={{ width: 48, textAlign: "right" }}>Rest</span>
            </div>
            {ex.sets!.map((s, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  padding: "8px 4px",
                  borderTop: "1px solid var(--border-subtle)",
                  fontSize: 13
                }}
              >
                <span className="tab-num" style={{ width: 24, color: "var(--fg-tertiary)" }}>{i + 1}</span>
                <span className="tab-num" style={{ flex: 1, fontWeight: 500 }}>{s.load}</span>
                <span className="tab-num" style={{ width: 50, textAlign: "center" }}>{s.reps}</span>
                <span className="tab-num" style={{ width: 44, textAlign: "center", color: s.rpe >= 9 ? WARN : "var(--fg-secondary)" }}>{s.rpe}</span>
                <span className="tab-num" style={{ width: 48, textAlign: "right", color: "var(--fg-tertiary)", fontSize: 12 }}>{s.rest}s</span>
              </div>
            ))}
          </div>

          <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
            <button className="btn btn-secondary" style={{ flex: 1, height: 34, padding: "0 10px", fontSize: 12, gap: 6 }}>
              <IcPlus size={13} /> Add set
            </button>
            <button className="btn btn-secondary" style={{ flex: 1, height: 34, padding: "0 10px", fontSize: 12, gap: 6 }}>
              <IcRefresh size={13} /> Swap
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ───────────────────────── small bits ─────────────────────────
function Stat({ value, label, tone }: { value: string; label: string; tone?: string }) {
  return (
    <div>
      <div className="tab-num" style={{ fontSize: 20, fontWeight: 600, letterSpacing: "-0.02em", color: tone ?? "var(--fg-primary)" }}>
        {value}
      </div>
      <div style={{ fontSize: 11, color: "var(--fg-tertiary)", marginTop: 1 }}>{label}</div>
    </div>
  );
}

function Meta({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 11, color: "var(--fg-tertiary)" }}>
      <span style={{ display: "inline-flex", color: "var(--fg-tertiary)" }}>{icon}</span>
      {children}
    </span>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <div className="section-label" style={{ display: "flex", gap: 6, alignItems: "baseline" }}>
      {children}
    </div>
  );
}

// shared styles
const heroCard: React.CSSProperties = {
  background: "var(--bg-surface)",
  border: "1px solid var(--border-subtle)",
  borderRadius: "var(--radius-lg)",
  boxShadow: "var(--shadow-sm)",
  padding: 16
};
const weekRail: React.CSSProperties = {
  padding: "0 16px 14px",
  display: "flex",
  gap: 8,
  overflowX: "auto",
  scrollbarWidth: "none"
};
const sessionBar: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  gap: 12,
  background: "var(--bg-surface)",
  border: "1px solid var(--border-subtle)",
  borderRadius: 12,
  boxShadow: "var(--shadow-xs)",
  padding: 14
};
const primaryBtn: React.CSSProperties = {
  flex: 1,
  height: 38,
  fontSize: 13,
  textDecoration: "none"
};
const iconBtn: React.CSSProperties = {
  flex: "0 0 38px",
  width: 38,
  height: 38,
  padding: 0
};
const addBtn: React.CSSProperties = {
  padding: 14,
  borderRadius: 12,
  background: "var(--bg-inset)",
  border: "1.5px dashed var(--border-default)",
  color: "var(--fg-secondary)",
  fontSize: 13,
  fontWeight: 500,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 6,
  cursor: "pointer",
  fontFamily: "inherit"
};
const addExBtn: React.CSSProperties = {
  padding: "9px 12px",
  borderRadius: 10,
  background: "transparent",
  border: "1px dashed var(--border-default)",
  color: "var(--fg-secondary)",
  fontSize: 12,
  fontWeight: 500,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 6,
  cursor: "pointer",
  fontFamily: "inherit",
  marginTop: 2
};
