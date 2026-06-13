"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  IconPill,
  ListRow,
  SearchBar,
  SectionLabel,
  TopHeader
} from "@/components/ui";
import { IcChevR, IcDumbbell, IcPlus } from "@/lib/icons";
import type { Exercise, ExerciseEquipment, ExerciseMuscle, ExercisePattern } from "@/lib/types";

// ───────────────────────── taxonomy ─────────────────────────

// Movement pattern is the primary filter — it's how coaches think about
// program construction ("I need a squat pattern here, then a hinge…").
const PATTERNS: { id: ExercisePattern | "all"; label: string; tone: string }[] = [
  { id: "all", label: "All", tone: "var(--fg-primary)" },
  { id: "Squat", label: "Squat", tone: "var(--accent-primary)" },
  { id: "Hinge", label: "Hinge", tone: "var(--status-info)" },
  { id: "Push", label: "Push", tone: "var(--status-warn)" },
  { id: "Pull", label: "Pull", tone: "var(--status-good)" },
  { id: "Carry", label: "Carry", tone: "#7B8F5A" },
  { id: "Core", label: "Core", tone: "#A4528C" },
  { id: "Cardio", label: "Cardio", tone: "var(--status-risk)" }
];

const EQUIPMENT: { id: ExerciseEquipment | "all"; label: string }[] = [
  { id: "all", label: "Any equipment" },
  { id: "barbell", label: "Barbell" },
  { id: "dumbbell", label: "Dumbbell" },
  { id: "kettlebell", label: "Kettlebell" },
  { id: "machine", label: "Machine" },
  { id: "cable", label: "Cable" },
  { id: "bodyweight", label: "Bodyweight" },
  { id: "band", label: "Band" },
  { id: "other", label: "Other" }
];

const MUSCLES: { id: ExerciseMuscle | "all"; label: string }[] = [
  { id: "all", label: "Any muscle" },
  { id: "quads", label: "Quads" },
  { id: "hamstrings", label: "Hamstrings" },
  { id: "glutes", label: "Glutes" },
  { id: "chest", label: "Chest" },
  { id: "back", label: "Back" },
  { id: "shoulders", label: "Shoulders" },
  { id: "arms", label: "Arms" },
  { id: "core", label: "Core" },
  { id: "full-body", label: "Full body" }
];

const COMPOUND: { id: "all" | "compound" | "isolation"; label: string }[] = [
  { id: "all", label: "All types" },
  { id: "compound", label: "Compound" },
  { id: "isolation", label: "Isolation" }
];

function patternTone(p: string): string {
  return PATTERNS.find((x) => x.id === p)?.tone ?? "var(--fg-tertiary)";
}

export function ExercisesView({ exercises }: { exercises: Exercise[] }) {
  const [pattern, setPattern] = useState<ExercisePattern | "all">("all");
  const [equipment, setEquipment] = useState<ExerciseEquipment | "all">("all");
  const [muscle, setMuscle] = useState<ExerciseMuscle | "all">("all");
  const [compound, setCompound] = useState<"all" | "compound" | "isolation">("all");
  const [query, setQuery] = useState("");

  const favorites = exercises.filter((e) => e.favorite);
  const customCount = exercises.filter((e) => !e.favorite && e.usage === 0).length;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return exercises.filter((e) => {
      if (pattern !== "all" && e.pattern !== pattern) return false;
      if (equipment !== "all" && e.equipment !== equipment) return false;
      if (muscle !== "all" && e.primaryMuscle !== muscle) return false;
      if (compound !== "all") {
        const isCompound = e.compound !== false;
        if (compound === "compound" && !isCompound) return false;
        if (compound === "isolation" && isCompound) return false;
      }
      if (q && !e.name.toLowerCase().includes(q) && !e.muscle.toLowerCase().includes(q) && !e.equip.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [exercises, pattern, equipment, muscle, compound, query]);

  const hasSecondaryFilter =
    equipment !== "all" || muscle !== "all" || compound !== "all";

  return (
    <>
      <TopHeader
        crumbs={
          <>
            <Link href="/coach/programs" style={{ color: "inherit", textDecoration: "none" }}>
              Programs
            </Link>
            {" / Exercise library"}
          </>
        }
        title="Exercise library"
        sub={`${exercises.length} exercises · ${customCount} custom`}
        right={
          <IconPill href="/coach/exercises/new">
            <IcPlus size={18} />
          </IconPill>
        }
      />

      <div style={{ padding: "0 16px 12px" }}>
        <SearchBar placeholder="Search" value={query} onChange={setQuery} />
      </div>

      {/* Movement pattern chips — primary axis, color-coded */}
      <div
        style={{
          padding: "0 16px 8px",
          display: "flex",
          gap: 6,
          overflowX: "auto",
          scrollbarWidth: "none"
        }}
      >
        {PATTERNS.map((p) => {
          const active = pattern === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setPattern(p.id)}
              style={{
                flexShrink: 0,
                padding: "6px 12px",
                borderRadius: 99,
                background: active ? p.tone : "var(--bg-surface)",
                border: `1px solid ${active ? "transparent" : "var(--border-subtle)"}`,
                color: active ? "white" : "var(--fg-secondary)",
                fontSize: 12,
                fontWeight: 500,
                cursor: "pointer",
                fontFamily: "inherit",
                transition: "background var(--transition-fast, 120ms ease), color var(--transition-fast, 120ms ease)"
              }}
            >
              {p.label}
            </button>
          );
        })}
      </div>

      {/* Secondary filter row */}
      <div
        style={{
          padding: "0 16px 12px",
          display: "flex",
          gap: 8,
          alignItems: "center",
          flexWrap: "wrap"
        }}
      >
        <SelectChip value={equipment} onChange={(v) => setEquipment(v as ExerciseEquipment | "all")} options={EQUIPMENT} />
        <SelectChip value={muscle} onChange={(v) => setMuscle(v as ExerciseMuscle | "all")} options={MUSCLES} />
        <SelectChip value={compound} onChange={(v) => setCompound(v as typeof compound)} options={COMPOUND} />
        {(pattern !== "all" || hasSecondaryFilter) && (
          <button
            type="button"
            onClick={() => {
              setPattern("all");
              setEquipment("all");
              setMuscle("all");
              setCompound("all");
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
          {filtered.length} {filtered.length === 1 ? "exercise" : "exercises"}
        </span>
      </div>

      {favorites.length > 0 && pattern === "all" && !hasSecondaryFilter && (
        <>
          <SectionLabel>Favorites</SectionLabel>
          <div style={{ padding: "0 16px 14px", display: "flex", gap: 8, overflowX: "auto", scrollbarWidth: "none" }}>
            {favorites.map((e) => (
              <Link
                key={e.id}
                href={`/coach/exercises/${e.id}`}
                style={{ textDecoration: "none", color: "inherit", flexShrink: 0 }}
              >
                <div
                  className="lift-card"
                  style={{
                    width: 150,
                    padding: 12,
                    background: "var(--bg-surface)",
                    border: "1px solid var(--border-subtle)",
                    borderLeft: `3px solid ${patternTone(e.pattern)}`,
                    borderRadius: 12,
                    boxShadow: "var(--shadow-sm)",
                    display: "flex",
                    flexDirection: "column",
                    gap: 4
                  }}
                >
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{e.name}</div>
                  <div style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>{e.muscle}</div>
                  <div className="tab-num" style={{ fontSize: 10, color: "var(--fg-tertiary)" }}>
                    {e.usage} clients · 4w
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </>
      )}

      <SectionLabel>All exercises</SectionLabel>
      <div
        style={{
          margin: "0 16px",
          background: "var(--bg-surface)",
          borderRadius: 12,
          border: "1px solid var(--border-subtle)",
          boxShadow: "var(--shadow-xs)",
          overflow: "hidden"
        }}
      >
        {filtered.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: 32,
              color: "var(--fg-tertiary)",
              fontSize: 13
            }}
          >
            No exercises match these filters.
          </div>
        ) : (
          filtered.map((e, i) => (
            <ListRow
              key={e.id}
              href={`/coach/exercises/${e.id}`}
              noBorder={i === filtered.length - 1}
              leading={
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 8,
                    background: `color-mix(in srgb, ${patternTone(e.pattern)} 12%, transparent)`,
                    color: patternTone(e.pattern),
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center"
                  }}
                  title={e.pattern}
                >
                  <IcDumbbell size={16} />
                </div>
              }
              title={
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                  {e.name}
                  {e.compound === false && (
                    <span
                      style={{
                        fontSize: 9,
                        fontWeight: 600,
                        padding: "1px 6px",
                        borderRadius: 99,
                        background: "var(--bg-inset)",
                        color: "var(--fg-tertiary)"
                      }}
                    >
                      iso
                    </span>
                  )}
                </span>
              }
              subtitle={
                <span>
                  <span style={{ color: patternTone(e.pattern), fontWeight: 500 }}>{e.pattern}</span>
                  {" · "}
                  <span style={{ color: "var(--fg-secondary)" }}>{e.muscle}</span>
                  {" · "}
                  <span style={{ color: "var(--fg-tertiary)" }}>{e.equip}</span>
                </span>
              }
              trailing={
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span className="tab-num" style={{ fontSize: 10, color: "var(--fg-tertiary)" }}>
                    {e.usage}
                  </span>
                  <IcChevR size={16} style={{ color: "var(--fg-tertiary)" }} />
                </div>
              }
            />
          ))
        )}
      </div>

      <div style={{ height: 80 }} />
    </>
  );
}

// Compact select chip — mirrors the same component in programs-view.tsx.
function SelectChip({
  value,
  onChange,
  options
}: {
  value: string;
  onChange: (v: string) => void;
  options: { id: string; label: string }[];
}) {
  const isDefault = value === "all";
  return (
    <div style={{ position: "relative", display: "inline-flex", alignItems: "center" }}>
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
