"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  IconPill,
  MiniBar,
  SearchBar,
  Tag,
  TopHeader
} from "@/components/ui";
import { IcDumbbell, IcMore, IcPlus } from "@/lib/icons";
import type { Program, ProgramGoal, ProgramLevel } from "@/lib/types";

// "type" replaces the old Mine/Templates/Archived tabs — a single calm filter
// that lives in the same secondary-filter row as level + duration.
const TYPES: { id: "all" | "mine" | "templates"; label: string }[] = [
  { id: "all", label: "All programs" },
  { id: "mine", label: "My programs" },
  { id: "templates", label: "Templates" }
];

// Goal taxonomy + visual treatment. Color tokens mirror existing status palette
// so the chips stay inside the existing design system.
const GOALS: { id: ProgramGoal | "all"; label: string; tone?: string }[] = [
  { id: "all", label: "All" },
  { id: "hypertrophy", label: "Hypertrophy", tone: "var(--status-info)" },
  { id: "strength", label: "Strength", tone: "var(--accent-primary)" },
  { id: "power", label: "Power", tone: "var(--status-warn)" },
  { id: "endurance", label: "Endurance", tone: "var(--status-good)" },
  { id: "conditioning", label: "Conditioning", tone: "#A4528C" },
  { id: "mobility", label: "Mobility", tone: "#7B8F5A" },
  { id: "gpp", label: "GPP", tone: "var(--fg-secondary)" }
];

const LEVELS: { id: ProgramLevel | "all"; label: string }[] = [
  { id: "all", label: "All levels" },
  { id: "beginner", label: "Beginner" },
  { id: "intermediate", label: "Intermediate" },
  { id: "advanced", label: "Advanced" }
];

const DURATIONS: { id: "all" | "short" | "medium" | "long"; label: string; min: number; max: number }[] = [
  { id: "all", label: "Any length", min: 0, max: 999 },
  { id: "short", label: "Short · 4–6 wks", min: 4, max: 6 },
  { id: "medium", label: "Medium · 8–12 wks", min: 7, max: 12 },
  { id: "long", label: "Long · 16+ wks", min: 13, max: 999 }
];

function goalLabel(g?: ProgramGoal | null): string {
  return GOALS.find((x) => x.id === g)?.label ?? "—";
}
function goalTone(g?: ProgramGoal | null): string {
  return GOALS.find((x) => x.id === g)?.tone ?? "var(--fg-tertiary)";
}

export function ProgramsView({
  mine,
  templates
}: {
  mine: Program[];
  templates: Program[];
}) {
  const [type, setType] = useState<"all" | "mine" | "templates">("all");
  const [query, setQuery] = useState("");
  const [goal, setGoal] = useState<ProgramGoal | "all">("all");
  const [level, setLevel] = useState<ProgramLevel | "all">("all");
  const [duration, setDuration] = useState<"all" | "short" | "medium" | "long">("all");

  // One unified list. The old tabs become a single "type" filter chip so the
  // page reads top-to-bottom without modal context switches.
  const all = useMemo(() => [...mine, ...templates], [mine, templates]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const dur = DURATIONS.find((d) => d.id === duration)!;
    const pool =
      type === "mine" ? mine : type === "templates" ? templates : all;
    return pool.filter((p) => {
      if (q && !p.name.toLowerCase().includes(q)) return false;
      if (goal !== "all" && p.goal !== goal) return false;
      if (level !== "all" && p.level !== level) return false;
      if (p.weeks < dur.min || p.weeks > dur.max) return false;
      return true;
    });
  }, [all, mine, templates, type, query, goal, level, duration]);

  return (
    <>
      <TopHeader
        crumbs="Programs"
        title="Programs"
        sub={`${mine.length + templates.length} programs`}
        right={
          <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
            <IconPill href="/coach/exercises">
              <IcDumbbell size={18} />
            </IconPill>
            <IconPill href="/coach/programs/new">
              <IcPlus size={18} />
            </IconPill>
          </div>
        }
      />

      {/* Quick link to the exercise library */}
      <div style={{ padding: "0 16px 12px" }}>
        <Link
          href="/coach/exercises"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "10px 12px",
            background: "var(--bg-surface)",
            border: "1px solid var(--border-subtle)",
            borderRadius: 10,
            textDecoration: "none",
            color: "var(--fg-primary)",
            fontSize: 13,
            fontWeight: 500
          }}
        >
          <IcDumbbell size={18} />
          <div style={{ flex: 1, fontWeight: 600 }}>Exercise library</div>
          <div style={{ fontSize: 16, color: "var(--fg-tertiary)" }}>›</div>
        </Link>
      </div>

      <div style={{ padding: "0 16px 12px" }}>
        <SearchBar
          placeholder="Search"
          value={query}
          onChange={setQuery}
        />
      </div>

      {/* Goal filter chips — the primary axis. Color-coded to mirror each
          goal's accent so the eye can scan by intent at a glance. */}
      <div
        style={{
          display: "flex",
          gap: 6,
          padding: "0 16px 8px",
          overflowX: "auto",
          scrollbarWidth: "none"
        }}
      >
        {GOALS.map((g) => {
          const active = goal === g.id;
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => setGoal(g.id)}
              style={{
                flexShrink: 0,
                padding: "6px 12px",
                borderRadius: 99,
                background: active ? (g.tone ?? "var(--fg-primary)") : "var(--bg-surface)",
                border: `1px solid ${active ? "transparent" : "var(--border-subtle)"}`,
                color: active ? "white" : "var(--fg-secondary)",
                fontSize: 12,
                fontWeight: 500,
                cursor: "pointer",
                transition:
                  "background var(--transition-fast, 120ms ease), color var(--transition-fast, 120ms ease)"
              }}
            >
              {g.label}
            </button>
          );
        })}
      </div>

      {/* Secondary filter row — level + duration. Compact native selects. */}
      <div
        style={{
          display: "flex",
          gap: 8,
          padding: "0 16px 12px",
          alignItems: "center"
        }}
      >
        <SelectChip
          value={type}
          onChange={(v) => setType(v as "all" | "mine" | "templates")}
          options={TYPES}
        />
        <SelectChip
          value={level}
          onChange={(v) => setLevel(v as ProgramLevel | "all")}
          options={LEVELS}
        />
        <SelectChip
          value={duration}
          onChange={(v) => setDuration(v as "all" | "short" | "medium" | "long")}
          options={DURATIONS}
        />
        {(goal !== "all" || level !== "all" || duration !== "all" || type !== "all") && (
          <button
            type="button"
            onClick={() => {
              setGoal("all");
              setLevel("all");
              setDuration("all");
              setType("all");
            }}
            style={{
              fontSize: 11,
              color: "var(--accent-primary)",
              background: "none",
              border: "none",
              cursor: "pointer",
              fontWeight: 500,
              fontFamily: "inherit"
            }}
          >
            Clear
          </button>
        )}
        <span style={{ flex: 1 }} />
        <span style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>
          {filtered.length} {filtered.length === 1 ? "program" : "programs"}
        </span>
      </div>

      <div style={{ padding: "0 16px", display: "flex", flexDirection: "column", gap: 10 }}>
        {filtered.map((p) => (
          <div
            key={p.id}
            style={{
              background: "var(--bg-surface)",
              border: "1px solid var(--border-subtle)",
              borderLeft: `3px solid ${goalTone(p.goal)}`,
              borderRadius: 12,
              boxShadow: "var(--shadow-xs)",
              padding: 14,
              display: "flex",
              flexDirection: "column",
              gap: 10
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
              <div style={{ minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                  <span style={{ fontSize: 15, fontWeight: 600, letterSpacing: "-0.01em" }}>
                    {p.name}
                  </span>
                  {/* Goal chip — quick visual classifier */}
                  {p.goal && (
                    <span
                      style={{
                        fontSize: 10,
                        fontWeight: 600,
                        padding: "2px 7px",
                        borderRadius: 99,
                        background: `color-mix(in srgb, ${goalTone(p.goal)} 14%, transparent)`,
                        color: goalTone(p.goal)
                      }}
                    >
                      {goalLabel(p.goal)}
                    </span>
                  )}
                  {p.level && p.level !== "intermediate" && (
                    <Tag tone="neutral">
                      {p.level === "beginner" ? "Beginner" : "Advanced"}
                    </Tag>
                  )}
                  {p.draft && <Tag tone="warn">Draft</Tag>}
                  {p.builtIn && <Tag tone="neutral">Template</Tag>}
                </div>
                {p.summary && (
                  <div style={{ fontSize: 12, color: "var(--fg-secondary)", marginTop: 4, lineHeight: 1.4 }}>
                    {p.summary}
                  </div>
                )}
                <div
                  className="tab-num"
                  style={{ fontSize: 11, color: "var(--fg-tertiary)", marginTop: 4 }}
                >
                  {p.weeks} wks · {p.sessionsPerWeek ?? 3}×/wk · {p.assigned} client
                  {p.assigned === 1 ? "" : "s"}
                </div>
              </div>
              <MiniBar data={p.vol} color={goalTone(p.goal)} height={28} />
            </div>
            {/* Balanced action row: Open + Assign are equal-flex (primary + secondary
                differentiation comes from background colour, not size); the overflow
                kebab keeps a small fixed footprint. */}
            <div style={{ display: "flex", gap: 8 }}>
              <Link
                href={`/coach/programs/${p.id}`}
                className="btn btn-primary"
                style={{ flex: 1, padding: "9px 12px", fontSize: 13, textDecoration: "none" }}
              >
                Open
              </Link>
              <Link
                href={`/coach/programs/${p.id}/assign`}
                className="btn btn-secondary"
                style={{ flex: 1, padding: "9px 12px", fontSize: 13, textDecoration: "none" }}
              >
                Assign
              </Link>
              <ProgramMenu program={p} />
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div
            style={{
              textAlign: "center",
              padding: 40,
              color: "var(--fg-tertiary)",
              fontSize: 13
            }}
          >
            {type === "templates" ? "No templates yet." : "No programs found."}
          </div>
        )}
      </div>

      <div style={{ height: 80 }} />
    </>
  );
}

/**
 * Per-card overflow menu. Lets a coach turn a working program into a reusable
 * template (or back), archive it, or delete it. Built-in system templates are
 * read-only, so those actions are hidden for them.
 */
function ProgramMenu({ program }: { program: Program }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const isCoachTemplate = !!program.isTemplate;
  const readOnly = !!program.builtIn;

  async function patch(body: Record<string, unknown>) {
    setBusy(true);
    try {
      await fetch(`/api/programs/${program.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      router.refresh();
    } finally {
      setBusy(false);
      setOpen(false);
    }
  }

  async function remove() {
    if (!confirm(`Delete “${program.name}”? This can't be undone.`)) return;
    setBusy(true);
    try {
      await fetch(`/api/programs/${program.id}`, { method: "DELETE" });
      router.refresh();
    } finally {
      setBusy(false);
      setOpen(false);
    }
  }

  return (
    <div style={{ position: "relative", flex: "0 0 40px" }}>
      <button
        className="btn btn-secondary"
        aria-label="More"
        onClick={() => setOpen((o) => !o)}
        style={{ width: "100%", padding: "9px 0", fontSize: 13 }}
      >
        <IcMore size={14} />
      </button>
      {open && (
        <>
          {/* click-away backdrop */}
          <div
            onClick={() => setOpen(false)}
            style={{ position: "fixed", inset: 0, zIndex: 40 }}
          />
          <div
            style={{
              position: "absolute",
              right: 0,
              top: "calc(100% + 6px)",
              zIndex: 41,
              minWidth: 184,
              background: "var(--bg-surface)",
              border: "1px solid var(--border-subtle)",
              borderRadius: 10,
              boxShadow: "0 8px 24px rgba(0,0,0,0.18)",
              padding: 4,
              display: "flex",
              flexDirection: "column"
            }}
          >
            {readOnly ? (
              <MenuItem disabled>Built-in template · read-only</MenuItem>
            ) : (
              <>
                <MenuItem
                  onClick={() => patch({ isTemplate: !isCoachTemplate })}
                  disabled={busy}
                >
                  {isCoachTemplate ? "Remove from templates" : "Save as template"}
                </MenuItem>
                <MenuItem onClick={() => patch({ archived: true })} disabled={busy}>
                  Archive
                </MenuItem>
                <MenuItem onClick={remove} disabled={busy} danger>
                  Delete
                </MenuItem>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function MenuItem({
  children,
  onClick,
  disabled,
  danger
}: {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      style={{
        textAlign: "left",
        padding: "9px 10px",
        borderRadius: 7,
        border: "none",
        background: "transparent",
        color: danger ? "var(--status-risk)" : "var(--fg-primary)",
        fontSize: 13,
        fontWeight: 500,
        fontFamily: "inherit",
        cursor: disabled ? "default" : "pointer",
        opacity: disabled && !danger ? 0.55 : 1
      }}
    >
      {children}
    </button>
  );
}

/**
 * Compact select chip — looks like a chip, behaves like a native <select>.
 * Used on the programs/exercises list pages for the secondary filter rows.
 */
function SelectChip({
  value,
  onChange,
  options
}: {
  value: string;
  onChange: (v: string) => void;
  options: { id: string; label: string }[];
}) {
  const selected = options.find((o) => o.id === value);
  const isDefault = value === "all";
  return (
    <div
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center"
      }}
    >
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{
          appearance: "none",
          WebkitAppearance: "none",
          background: isDefault ? "var(--bg-surface)" : "var(--accent-primary)",
          color: isDefault ? "var(--fg-secondary)" : "white",
          border: `1px solid ${isDefault ? "var(--border-subtle)" : "transparent"}`,
          borderRadius: 99,
          padding: "6px 28px 6px 12px",
          fontSize: 12,
          fontWeight: 500,
          cursor: "pointer",
          fontFamily: "inherit",
          transition: "background var(--transition-fast, 120ms ease)"
        }}
      >
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.label}
          </option>
        ))}
      </select>
      <span
        aria-hidden
        style={{
          position: "absolute",
          right: 10,
          pointerEvents: "none",
          fontSize: 9,
          color: isDefault ? "var(--fg-tertiary)" : "white"
        }}
      >
        ▼
      </span>
    </div>
  );
}
