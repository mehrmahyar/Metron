"use client";

// Program builder — the real, working editor for a Program's week→block→
// exercise tree. Unlike the rest of the repo (which favours fetch → router
// .refresh), this surface holds the FULL tree in local React state and
// debounce-autosaves it to PUT /api/programs/[id]. That divergence is
// deliberate: a builder needs instant, lossless local editing; round-tripping
// through the server on every keystroke would feel broken. No new library —
// just raw React state + a debounce timer. The server rebuilds the whole tree
// from each PUT, so we always send our current local snapshot.
//
// Richer prescriptions are opt-in progressive disclosure: the straight-set
// fast path stays 2-tap and the collapsed exercise row stays a calm one-liner.
// Load-mode / rep-range / tempo / per-set table / coach cue all live inside the
// expanded card; supersets group sibling cards into one visual unit.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Avatar, Badge, DisciplineBadge, MiniBar, SegmentedTabs, TopHeader } from "@/components/ui";
import {
  IcArrowD,
  IcArrowU,
  IcCheck,
  IcChevD,
  IcCopy,
  IcDumbbell,
  IcPlus,
  IcRefresh,
  IcX
} from "@/lib/icons";
import type { LoadMode, PrescribedSet, PrescriptionScheme, ProgramDetail } from "@/lib/types";

// Local trash glyph — lib/icons.tsx has no IcTrash and that file is out of this
// task's edit scope, so the delete affordance ships its own on-token SVG
// (matches the lucide stroke/viewBox of the shared icon set).
function IcTrash({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="lucide"
    >
      <path d="M3 6h18M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6" />
    </svg>
  );
}

// Local link glyph for the "group" affordance — same stroke language as the set.
function IcLink({ size = 14 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="lucide"
    >
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </svg>
  );
}

// ── local tree types (id is a client-only key; the server ignores ids) ──────

type ExNode = {
  id: string;
  exerciseLibId: string | null;
  name: string;
  sets: number;
  reps: number;
  loadKg: number | null;
  rpe: number | null;
  restSec: number | null;
  notes: string | null;
  // richer prescription
  loadMode: LoadMode;
  repsMax: number | null;
  tempo: string | null;
  scheme: PrescriptionScheme;
  groupId: string | null;
  groupOrder: number | null;
  purpose: string | null;
  prescribedSets: PrescribedSet[] | null;
};
type BlockNode = {
  id: string;
  dayIndex: number;
  name: string;
  focus: string | null;
  exercises: ExNode[];
};
type WeekNode = { id: string; weekIndex: number; name: string; blocks: BlockNode[] };

type ClientRow = { id: string; name: string; disciplineId: string; programName: string };
type LibRow = { id: string; name: string; muscle: string };

type SaveState =
  | { kind: "idle" }
  | { kind: "saving" }
  | { kind: "saved"; at: number }
  | { kind: "error" };

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

// Scheme metadata: label + one-line plain-language description for the picker.
// AMRAP / EMOM are selectable but use the standard fields (their dedicated
// editors are deferred) — flagged with `deferred` so the body shows a calm note.
const SCHEMES: { id: PrescriptionScheme; label: string; blurb: string; deferred?: boolean }[] = [
  { id: "straight", label: "Straight sets", blurb: "Same load every set" },
  { id: "per_set", label: "Per set", blurb: "Different reps/load per set — pyramids, drop sets, top-set + back-off" },
  { id: "amrap", label: "AMRAP", blurb: "As many reps as possible in a window", deferred: true },
  { id: "emom", label: "EMOM", blurb: "A fixed set every minute", deferred: true }
];

const LOAD_MODE_UNIT: Record<LoadMode, string> = { kg: "kg", pct1rm: "%", rpe: "RPE", rir: "RIR" };
const LOAD_MODE_TABS: { id: LoadMode; label: string }[] = [
  { id: "kg", label: "kg" },
  { id: "pct1rm", label: "%1RM" },
  { id: "rpe", label: "RPE" },
  { id: "rir", label: "RIR" }
];

let uidSeq = 0;
const uid = (p: string) => `${p}-${Date.now().toString(36)}-${(uidSeq++).toString(36)}`;

// Seed local state from the loader payload. Each level gets a stable client key.
function seedWeeks(detail: ProgramDetail): WeekNode[] {
  return detail.weeks
    .slice()
    .sort((a, b) => a.weekIndex - b.weekIndex)
    .map((w) => ({
      id: uid("w"),
      weekIndex: w.weekIndex,
      name: w.name,
      blocks: w.blocks
        .slice()
        .sort((a, b) => a.dayIndex - b.dayIndex || a.order - b.order)
        .map((b) => ({
          id: uid("b"),
          dayIndex: b.dayIndex,
          name: b.name,
          focus: b.focus,
          exercises: b.exercises
            .slice()
            .sort((a, b2) => a.order - b2.order)
            .map((e) => ({
              id: uid("e"),
              exerciseLibId: e.exerciseLibId,
              name: e.name,
              sets: e.sets,
              reps: e.reps,
              loadKg: e.loadKg,
              rpe: e.rpe,
              restSec: e.restSec,
              notes: e.notes,
              loadMode: e.loadMode,
              repsMax: e.repsMax,
              tempo: e.tempo,
              scheme: e.scheme,
              groupId: e.groupId,
              groupOrder: e.groupOrder,
              purpose: e.purpose,
              prescribedSets: e.prescribedSets
            }))
        }))
    }));
}

// Serialize local state → the WeekInput[] wire shape. order is derived from
// array position; blocks sorted so dayIndex drives the persisted order. Per-set
// detail goes out as `sets` (array) for scheme="per_set" (server stores
// setsJson); for every other scheme `sets` stays the scalar count.
function toPayload(weeks: WeekNode[]) {
  return weeks.map((w) => ({
    weekIndex: w.weekIndex,
    name: w.name,
    blocks: w.blocks
      .slice()
      .sort((a, b) => a.dayIndex - b.dayIndex)
      .map((b, bi) => ({
        dayIndex: b.dayIndex,
        name: b.name.trim() || `Day ${b.dayIndex + 1}`,
        order: bi,
        focus: b.focus && b.focus.trim() ? b.focus.trim() : null,
        exercises: b.exercises.map((e, ei) => {
          const usePerSet = e.scheme === "per_set" && e.prescribedSets && e.prescribedSets.length > 0;
          return {
            name: e.name.trim() || "Exercise",
            exerciseLibId: e.exerciseLibId,
            // For per-set the count is implied by the rows; otherwise scalar.
            sets: usePerSet
              ? e.prescribedSets!.map((s) => ({
                  reps: s.reps,
                  repsMax: s.repsMax,
                  load: s.load,
                  rpe: s.rpe,
                  note: s.note
                }))
              : e.sets,
            reps: e.reps,
            loadKg: e.loadKg,
            rpe: e.rpe,
            restSec: e.restSec,
            notes: e.notes && e.notes.trim() ? e.notes.trim() : null,
            order: ei,
            loadMode: e.loadMode,
            repsMax: e.repsMax,
            tempo: e.tempo && e.tempo.trim() ? e.tempo.trim() : null,
            scheme: e.scheme,
            groupId: e.groupId,
            groupOrder: e.groupOrder,
            purpose: e.purpose && e.purpose.trim() ? e.purpose.trim() : null
          };
        })
      }))
  }));
}

function clampOpt(v: string, lo: number, hi: number): number | null {
  if (v.trim() === "") return null;
  const n = Number(v);
  if (!Number.isFinite(n)) return null;
  return Math.max(lo, Math.min(hi, n));
}
function clampInt(v: string, lo: number, hi: number, fallback: number): number {
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(lo, Math.min(hi, Math.round(n)));
}

// Upper clamp for the load input given the active mode (RPE/RIR are small).
function loadClamp(mode: LoadMode): number {
  if (mode === "rpe") return 10;
  if (mode === "rir") return 20;
  if (mode === "pct1rm") return 200;
  return 1000;
}

// Deterministic per-day estimate: Σ sets × (≈ work + rest). Work defaults to
// 40s/set when no rest is set; rest uses the exercise's restSec or 75s. Used
// for the always-visible day-summary line (scannability, not a stored value).
function estMinutes(exs: ExNode[]): number {
  let sec = 0;
  for (const e of exs) {
    const n = e.scheme === "per_set" && e.prescribedSets ? e.prescribedSets.length : e.sets;
    const rest = e.restSec ?? 75;
    sec += n * (40 + rest);
  }
  return Math.max(1, Math.round(sec / 60));
}
function blockSetCount(b: BlockNode): number {
  return b.exercises.reduce(
    (n, e) => n + (e.scheme === "per_set" && e.prescribedSets ? e.prescribedSets.length : e.sets),
    0
  );
}

export function ProgramBuilder({
  program,
  clients,
  exerciseLib,
  disciplineLabel
}: {
  program: ProgramDetail;
  clients: ClientRow[];
  exerciseLib: LibRow[];
  disciplineLabel: string | null;
}) {
  const [weeks, setWeeks] = useState<WeekNode[]>(() => seedWeeks(program));
  // Seed the selected week from the same initial tree (read once, lazily) so
  // the id matches an actual week without re-seeding new uids.
  const [activeWeekId, setActiveWeekId] = useState<string | null>(() => weeks[0]?.id ?? null);
  const [save, setSave] = useState<SaveState>({ kind: "idle" });
  const [assignOpen, setAssignOpen] = useState(false);

  // The active week falls back to the first when the current one is removed.
  const activeWeek = useMemo(
    () => weeks.find((w) => w.id === activeWeekId) ?? weeks[0] ?? null,
    [weeks, activeWeekId]
  );
  useEffect(() => {
    if (weeks.length && !weeks.some((w) => w.id === activeWeekId)) {
      setActiveWeekId(weeks[0].id);
    }
  }, [weeks, activeWeekId]);

  // ── debounced autosave ───────────────────────────────────────────────────
  // We debounce ~800ms after the last edit, PUT, and reflect the *real* request
  // outcome in the status pill. `latestRef` always holds the freshest tree so a
  // Retry (or a save that fires mid-edit) sends current state, not a stale
  // capture. The full tree goes every time — the server rebuilds from it.
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latestRef = useRef<WeekNode[]>(weeks);
  const firstRender = useRef(true);
  latestRef.current = weeks;

  const runSave = useCallback(async () => {
    setSave({ kind: "saving" });
    try {
      const res = await fetch(`/api/programs/${program.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ weeks: toPayload(latestRef.current) })
      });
      if (!res.ok) {
        setSave({ kind: "error" });
        return;
      }
      setSave({ kind: "saved", at: Date.now() });
    } catch {
      setSave({ kind: "error" });
    }
  }, [program.id]);

  // Schedule a save on every tree edit (skip the very first mount).
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(runSave, 800);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [weeks, runSave]);

  // ── tree mutations (all immutable; each one schedules an autosave) ─────────

  const patchWeek = (weekId: string, fn: (w: WeekNode) => WeekNode) =>
    setWeeks((prev) => prev.map((w) => (w.id === weekId ? fn(w) : w)));

  const patchBlock = (weekId: string, blockId: string, fn: (b: BlockNode) => BlockNode) =>
    patchWeek(weekId, (w) => ({
      ...w,
      blocks: w.blocks.map((b) => (b.id === blockId ? fn(b) : b))
    }));

  const nextWeekIndex = () =>
    (weeks.length ? Math.max(...weeks.map((w) => w.weekIndex)) : 0) + 1;

  function addWeek() {
    const idx = nextWeekIndex();
    const w: WeekNode = { id: uid("w"), weekIndex: idx, name: `Week ${idx}`, blocks: [] };
    setWeeks((prev) => [...prev, w]);
    setActiveWeekId(w.id);
  }

  function duplicateWeek(weekId: string) {
    const src = weeks.find((w) => w.id === weekId);
    if (!src) return;
    const idx = nextWeekIndex();
    const copy: WeekNode = {
      id: uid("w"),
      weekIndex: idx,
      name: `${src.name || `Week ${src.weekIndex}`} (copy)`,
      blocks: src.blocks.map((b) => ({
        id: uid("b"),
        dayIndex: b.dayIndex,
        name: b.name,
        focus: b.focus,
        // Re-key exercises AND remap any superset groupIds so duplicated groups
        // stay internally consistent without colliding with the source week.
        exercises: remapGroupIds(b.exercises).map((e) => ({ ...e, id: uid("e") }))
      }))
    };
    // Insert right after the source so the duplicate reads next to its origin.
    setWeeks((prev) => {
      const at = prev.findIndex((w) => w.id === weekId);
      const next = prev.slice();
      next.splice(at + 1, 0, copy);
      return next;
    });
    setActiveWeekId(copy.id);
  }

  function removeWeek(weekId: string) {
    setWeeks((prev) => prev.filter((w) => w.id !== weekId));
  }

  function renameWeek(weekId: string, name: string) {
    patchWeek(weekId, (w) => ({ ...w, name }));
  }

  function addBlock(weekId: string) {
    const w = weeks.find((x) => x.id === weekId);
    if (!w) return;
    // Default the new block to the first weekday not already used; fall back to
    // Monday once the week is full.
    const used = new Set(w.blocks.map((b) => b.dayIndex));
    const day = [0, 1, 2, 3, 4, 5, 6].find((d) => !used.has(d)) ?? 0;
    const block: BlockNode = {
      id: uid("b"),
      dayIndex: day,
      name: `${DAY_LABELS[day]} session`,
      focus: null,
      exercises: []
    };
    patchWeek(weekId, (x) => ({ ...x, blocks: [...x.blocks, block] }));
  }

  function removeBlock(weekId: string, blockId: string) {
    patchWeek(weekId, (w) => ({ ...w, blocks: w.blocks.filter((b) => b.id !== blockId) }));
  }

  function setBlockDay(weekId: string, blockId: string, dayIndex: number) {
    patchBlock(weekId, blockId, (b) => ({ ...b, dayIndex }));
  }
  function renameBlock(weekId: string, blockId: string, name: string) {
    patchBlock(weekId, blockId, (b) => ({ ...b, name }));
  }
  function setBlockFocus(weekId: string, blockId: string, focus: string) {
    patchBlock(weekId, blockId, (b) => ({ ...b, focus: focus === "" ? null : focus }));
  }

  function addExercise(weekId: string, blockId: string, name: string, libId: string | null) {
    const ex: ExNode = {
      id: uid("e"),
      exerciseLibId: libId,
      name,
      sets: 3,
      reps: 8,
      loadKg: null,
      rpe: null,
      restSec: null,
      notes: null,
      loadMode: "kg",
      repsMax: null,
      tempo: null,
      scheme: "straight",
      groupId: null,
      groupOrder: null,
      purpose: null,
      prescribedSets: null
    };
    patchBlock(weekId, blockId, (b) => ({ ...b, exercises: [...b.exercises, ex] }));
  }
  function removeExercise(weekId: string, blockId: string, exId: string) {
    patchBlock(weekId, blockId, (b) => ({
      ...b,
      // Removing a grouped exercise may leave a lone member — dissolve any group
      // that drops below 2 members so a stray "A1" never lingers.
      exercises: pruneSoloGroups(b.exercises.filter((e) => e.id !== exId))
    }));
  }
  function moveExercise(weekId: string, blockId: string, exId: string, dir: -1 | 1) {
    patchBlock(weekId, blockId, (b) => {
      const i = b.exercises.findIndex((e) => e.id === exId);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= b.exercises.length) return b;
      const next = b.exercises.slice();
      [next[i], next[j]] = [next[j], next[i]];
      return { ...b, exercises: resequenceGroups(next) };
    });
  }
  function patchExercise(weekId: string, blockId: string, exId: string, patch: Partial<ExNode>) {
    patchBlock(weekId, blockId, (b) => ({
      ...b,
      exercises: b.exercises.map((e) => (e.id === exId ? { ...e, ...patch } : e))
    }));
  }
  // Group the exercise at `exId` with the immediately-preceding sibling into a
  // superset. If the previous already belongs to a group, join it.
  function groupWithPrev(weekId: string, blockId: string, exId: string) {
    patchBlock(weekId, blockId, (b) => {
      const i = b.exercises.findIndex((e) => e.id === exId);
      if (i <= 0) return b;
      const prev = b.exercises[i - 1];
      const gid = prev.groupId ?? uid("g");
      // Adopt the previous member's rest as the group's shared rest if unset.
      const sharedRest = prev.restSec ?? b.exercises[i].restSec ?? null;
      const next = b.exercises.map((e, idx) => {
        if (idx === i - 1) return { ...e, groupId: gid, restSec: sharedRest };
        if (idx === i) return { ...e, groupId: gid, restSec: sharedRest };
        return e;
      });
      return { ...b, exercises: resequenceGroups(next) };
    });
  }
  function ungroup(weekId: string, blockId: string, groupId: string) {
    patchBlock(weekId, blockId, (b) => ({
      ...b,
      exercises: resequenceGroups(
        b.exercises.map((e) => (e.groupId === groupId ? { ...e, groupId: null, groupOrder: null } : e))
      )
    }));
  }
  // Shared rest edit hits every member of a group at once.
  function setGroupRest(weekId: string, blockId: string, groupId: string, restSec: number | null) {
    patchBlock(weekId, blockId, (b) => ({
      ...b,
      exercises: b.exercises.map((e) => (e.groupId === groupId ? { ...e, restSec } : e))
    }));
  }

  // ── derived header counts ─────────────────────────────────────────────────
  const totalBlocks = weeks.reduce((n, w) => n + w.blocks.length, 0);
  const totalExercises = weeks.reduce(
    (n, w) => n + w.blocks.reduce((m, b) => m + b.exercises.length, 0),
    0
  );

  return (
    <>
      {/* Shared autocomplete source for every block's add-exercise input
          (referenced via list="program-builder-exercises"). */}
      <datalist id="program-builder-exercises">
        {exerciseLib.map((e) => (
          <option key={e.id} value={e.name}>
            {e.muscle}
          </option>
        ))}
      </datalist>

      <TopHeader
        back
        backHref="/coach/programs"
        crumbs={
          <>
            <Link href="/coach/programs" style={{ color: "inherit", textDecoration: "none" }}>
              Programs
            </Link>
            {` / ${program.name}`}
          </>
        }
        right={<SaveIndicator state={save} onRetry={runSave} />}
      />

      {/* ── hero ─────────────────────────────────────────────── */}
      <div style={{ padding: "0 16px 14px" }}>
        <div style={heroCard}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: "-0.02em", lineHeight: 1.15 }}>
                {program.name}
              </div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 8 }}>
                {program.disciplineId && (
                  <DisciplineBadge id={program.disciplineId} size="sm" label={disciplineLabel ?? undefined} />
                )}
                {program.draft && <Badge tone="warn">Draft</Badge>}
                {program.builtIn && <Badge tone="info">Template</Badge>}
              </div>
            </div>
            <span
              className="metric-icon"
              style={{
                width: 40,
                height: 40,
                background: "color-mix(in srgb, var(--accent) 14%, transparent)",
                color: "var(--accent)",
                flexShrink: 0
              }}
            >
              <IcDumbbell size={20} />
            </span>
          </div>

          <div style={{ display: "flex", gap: 18, marginTop: 14 }}>
            <Stat value={`${weeks.length}`} label={weeks.length === 1 ? "week" : "weeks"} />
            <Stat value={`${totalBlocks}`} label="sessions" />
            <Stat value={`${totalExercises}`} label="exercises" />
          </div>

          <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
            <button
              type="button"
              className="btn btn-primary"
              style={{ flex: 1, height: 38, fontSize: 13 }}
              onClick={() => setAssignOpen(true)}
            >
              Assign to client
            </button>
          </div>
        </div>
      </div>

      {/* ── week rail ────────────────────────────────────────── */}
      {weeks.length > 0 && (
        <>
          <Label>Weeks</Label>
          <div style={weekRail}>
            {weeks.map((w) => (
              <WeekPill
                key={w.id}
                week={w}
                active={w.id === activeWeek?.id}
                onSelect={() => setActiveWeekId(w.id)}
              />
            ))}
            <button
              type="button"
              onClick={addWeek}
              aria-label="Add week"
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
        </>
      )}

      {/* ── empty program ────────────────────────────────────── */}
      {weeks.length === 0 ? (
        <div style={{ padding: "0 16px" }}>
          <div style={emptyCard}>
            <span
              className="metric-icon"
              style={{
                width: 44,
                height: 44,
                background: "color-mix(in srgb, var(--accent) 12%, transparent)",
                color: "var(--accent)"
              }}
            >
              <IcDumbbell size={20} />
            </span>
            <div style={{ fontSize: 15, fontWeight: 600 }}>No weeks yet</div>
            <div style={{ fontSize: 12.5, color: "var(--fg-secondary)", maxWidth: 260, lineHeight: 1.5 }}>
              Start by adding your first week, then build out the training days inside it.
            </div>
            <button
              type="button"
              className="btn btn-primary"
              style={{ marginTop: 4, fontSize: 13, gap: 6 }}
              onClick={addWeek}
            >
              <IcPlus size={15} /> Add your first week
            </button>
          </div>
        </div>
      ) : activeWeek ? (
        <WeekEditor
          key={activeWeek.id}
          week={activeWeek}
          exerciseLib={exerciseLib}
          onRenameWeek={(name) => renameWeek(activeWeek.id, name)}
          onDuplicateWeek={() => duplicateWeek(activeWeek.id)}
          onRemoveWeek={() => removeWeek(activeWeek.id)}
          onAddBlock={() => addBlock(activeWeek.id)}
          onRemoveBlock={(bid) => removeBlock(activeWeek.id, bid)}
          onSetBlockDay={(bid, d) => setBlockDay(activeWeek.id, bid, d)}
          onRenameBlock={(bid, name) => renameBlock(activeWeek.id, bid, name)}
          onSetBlockFocus={(bid, f) => setBlockFocus(activeWeek.id, bid, f)}
          onAddExercise={(bid, name, libId) => addExercise(activeWeek.id, bid, name, libId)}
          onRemoveExercise={(bid, eid) => removeExercise(activeWeek.id, bid, eid)}
          onMoveExercise={(bid, eid, dir) => moveExercise(activeWeek.id, bid, eid, dir)}
          onPatchExercise={(bid, eid, patch) => patchExercise(activeWeek.id, bid, eid, patch)}
          onGroupWithPrev={(bid, eid) => groupWithPrev(activeWeek.id, bid, eid)}
          onUngroup={(bid, gid) => ungroup(activeWeek.id, bid, gid)}
          onSetGroupRest={(bid, gid, r) => setGroupRest(activeWeek.id, bid, gid, r)}
        />
      ) : null}

      <div style={{ height: 96 }} />

      {assignOpen && (
        <AssignSheet
          programId={program.id}
          programName={program.name}
          clients={clients}
          disciplineLabel={disciplineLabel}
          onClose={() => setAssignOpen(false)}
        />
      )}
    </>
  );
}

// ── superset bookkeeping helpers (pure) ──────────────────────────────────────

// Reassign groupOrder (0,1,2…) per group in array order; drop groupOrder on
// ungrouped exercises. Call after any move/group/ungroup so A1/A2 stay correct.
function resequenceGroups(exs: ExNode[]): ExNode[] {
  const counters = new Map<string, number>();
  return exs.map((e) => {
    if (!e.groupId) return e.groupOrder == null ? e : { ...e, groupOrder: null };
    const n = counters.get(e.groupId) ?? 0;
    counters.set(e.groupId, n + 1);
    return e.groupOrder === n ? e : { ...e, groupOrder: n };
  });
}

// Dissolve any group that has fewer than 2 members left (a lone "A1" is noise).
function pruneSoloGroups(exs: ExNode[]): ExNode[] {
  const counts = new Map<string, number>();
  for (const e of exs) if (e.groupId) counts.set(e.groupId, (counts.get(e.groupId) ?? 0) + 1);
  const next = exs.map((e) =>
    e.groupId && (counts.get(e.groupId) ?? 0) < 2 ? { ...e, groupId: null, groupOrder: null } : e
  );
  return resequenceGroups(next);
}

// Remap groupIds to fresh ids (preserving membership) — used when duplicating a
// week so the copy's supersets don't share ids with the source.
function remapGroupIds(exs: ExNode[]): ExNode[] {
  const map = new Map<string, string>();
  return exs.map((e) => {
    if (!e.groupId) return e;
    let gid = map.get(e.groupId);
    if (!gid) {
      gid = uid("g");
      map.set(e.groupId, gid);
    }
    return { ...e, groupId: gid };
  });
}

// Compute the A/B/C letter for each group, in first-appearance order, so the
// first superset reads A1/A2, the second B1/B2, etc. Standalone exercises get
// no letter. Returns a map groupId → letter.
function groupLetters(exs: ExNode[]): Map<string, string> {
  const order: string[] = [];
  for (const e of exs) if (e.groupId && !order.includes(e.groupId)) order.push(e.groupId);
  const map = new Map<string, string>();
  order.forEach((gid, i) => map.set(gid, String.fromCharCode(65 + (i % 26))));
  return map;
}

// ───────────────────────── week pill (rail) ─────────────────────────

function WeekPill({
  week,
  active,
  onSelect
}: {
  week: WeekNode;
  active: boolean;
  onSelect: () => void;
}) {
  // Per-day set counts drive a tiny density bar so a coach sees the week's shape
  // (which days are heavy) before tapping in. Empty weeks skip the bar.
  const dayCounts = week.blocks
    .slice()
    .sort((a, b) => a.dayIndex - b.dayIndex)
    .map((b) => blockSetCount(b));
  const hasShape = dayCounts.some((c) => c > 0);

  return (
    <button
      type="button"
      onClick={onSelect}
      style={{
        flex: "0 0 auto",
        minWidth: 62,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 4,
        padding: "8px 12px",
        borderRadius: 12,
        border: `1px solid ${active ? "var(--accent)" : "var(--border-subtle)"}`,
        background: active
          ? "color-mix(in srgb, var(--accent) 10%, var(--bg-surface))"
          : "var(--bg-surface)",
        cursor: "pointer",
        fontFamily: "inherit",
        boxShadow: active ? "var(--shadow-sm)" : "var(--shadow-xs)",
        transition: "border-color var(--t-fast), background var(--t-fast)"
      }}
    >
      <span
        className="tab-num"
        style={{ fontSize: 14, fontWeight: 600, color: active ? "var(--accent)" : "var(--fg-primary)" }}
      >
        W{week.weekIndex}
      </span>
      {hasShape ? (
        <MiniBar data={dayCounts} height={14} color={active ? "var(--accent)" : "var(--fg-tertiary)"} />
      ) : (
        <span style={{ height: 14, display: "flex", alignItems: "center", fontSize: 9.5, color: "var(--fg-tertiary)" }}>
          empty
        </span>
      )}
      <span style={{ fontSize: 10, color: "var(--fg-tertiary)" }}>
        {week.blocks.length} {week.blocks.length === 1 ? "day" : "days"}
      </span>
    </button>
  );
}

// ───────────────────────── week editor ─────────────────────────

function WeekEditor({
  week,
  exerciseLib,
  onRenameWeek,
  onDuplicateWeek,
  onRemoveWeek,
  onAddBlock,
  onRemoveBlock,
  onSetBlockDay,
  onRenameBlock,
  onSetBlockFocus,
  onAddExercise,
  onRemoveExercise,
  onMoveExercise,
  onPatchExercise,
  onGroupWithPrev,
  onUngroup,
  onSetGroupRest
}: {
  week: WeekNode;
  exerciseLib: LibRow[];
  onRenameWeek: (name: string) => void;
  onDuplicateWeek: () => void;
  onRemoveWeek: () => void;
  onAddBlock: () => void;
  onRemoveBlock: (blockId: string) => void;
  onSetBlockDay: (blockId: string, dayIndex: number) => void;
  onRenameBlock: (blockId: string, name: string) => void;
  onSetBlockFocus: (blockId: string, focus: string) => void;
  onAddExercise: (blockId: string, name: string, libId: string | null) => void;
  onRemoveExercise: (blockId: string, exId: string) => void;
  onMoveExercise: (blockId: string, exId: string, dir: -1 | 1) => void;
  onPatchExercise: (blockId: string, exId: string, patch: Partial<ExNode>) => void;
  onGroupWithPrev: (blockId: string, exId: string) => void;
  onUngroup: (blockId: string, groupId: string) => void;
  onSetGroupRest: (blockId: string, groupId: string, restSec: number | null) => void;
}) {
  const sortedBlocks = useMemo(
    () => week.blocks.slice().sort((a, b) => a.dayIndex - b.dayIndex),
    [week.blocks]
  );

  return (
    <div style={{ padding: "0 16px", display: "flex", flexDirection: "column", gap: 12 }}>
      {/* week meta row */}
      <div style={weekMetaBar}>
        <input
          value={week.name}
          onChange={(e) => onRenameWeek(e.target.value)}
          placeholder={`Week ${week.weekIndex}`}
          aria-label="Week name"
          style={{
            flex: 1,
            minWidth: 0,
            border: "none",
            background: "transparent",
            fontFamily: "inherit",
            fontSize: 15,
            fontWeight: 600,
            letterSpacing: "-0.01em",
            color: "var(--fg-primary)",
            outline: "none"
          }}
        />
        <button
          type="button"
          onClick={onDuplicateWeek}
          className="btn btn-secondary"
          style={smallBtn}
          title="Duplicate this week"
        >
          <IcCopy size={14} /> Duplicate
        </button>
        <button
          type="button"
          onClick={onRemoveWeek}
          aria-label="Delete week"
          title="Delete this week"
          className="btn btn-secondary"
          style={{ ...smallBtn, padding: "0 10px", color: "var(--risk)" }}
        >
          <IcTrash size={14} />
        </button>
      </div>

      {sortedBlocks.length === 0 ? (
        <div style={{ ...emptyCard, padding: "22px 16px" }}>
          <div style={{ fontSize: 13.5, fontWeight: 600 }}>No training days in this week</div>
          <div style={{ fontSize: 12, color: "var(--fg-secondary)", maxWidth: 240, lineHeight: 1.5 }}>
            Add a day-block, then drop exercises into it.
          </div>
        </div>
      ) : (
        sortedBlocks.map((b) => (
          <BlockCard
            key={b.id}
            block={b}
            exerciseLib={exerciseLib}
            onRemove={() => onRemoveBlock(b.id)}
            onSetDay={(d) => onSetBlockDay(b.id, d)}
            onRename={(name) => onRenameBlock(b.id, name)}
            onSetFocus={(f) => onSetBlockFocus(b.id, f)}
            onAddExercise={(name, libId) => onAddExercise(b.id, name, libId)}
            onRemoveExercise={(eid) => onRemoveExercise(b.id, eid)}
            onMoveExercise={(eid, dir) => onMoveExercise(b.id, eid, dir)}
            onPatchExercise={(eid, patch) => onPatchExercise(b.id, eid, patch)}
            onGroupWithPrev={(eid) => onGroupWithPrev(b.id, eid)}
            onUngroup={(gid) => onUngroup(b.id, gid)}
            onSetGroupRest={(gid, r) => onSetGroupRest(b.id, gid, r)}
          />
        ))
      )}

      <button type="button" style={addBtn} onClick={onAddBlock}>
        <IcPlus size={16} /> Add day
      </button>
    </div>
  );
}

// ───────────────────────── block card ─────────────────────────

function BlockCard({
  block,
  exerciseLib,
  onRemove,
  onSetDay,
  onRename,
  onSetFocus,
  onAddExercise,
  onRemoveExercise,
  onMoveExercise,
  onPatchExercise,
  onGroupWithPrev,
  onUngroup,
  onSetGroupRest
}: {
  block: BlockNode;
  exerciseLib: LibRow[];
  onRemove: () => void;
  onSetDay: (dayIndex: number) => void;
  onRename: (name: string) => void;
  onSetFocus: (focus: string) => void;
  onAddExercise: (name: string, libId: string | null) => void;
  onRemoveExercise: (exId: string) => void;
  onMoveExercise: (exId: string, dir: -1 | 1) => void;
  onPatchExercise: (exId: string, patch: Partial<ExNode>) => void;
  onGroupWithPrev: (exId: string) => void;
  onUngroup: (groupId: string) => void;
  onSetGroupRest: (groupId: string, restSec: number | null) => void;
}) {
  const [open, setOpen] = useState(true);
  const [adding, setAdding] = useState(false);
  const [showFocus, setShowFocus] = useState(false);
  const [draft, setDraft] = useState("");
  const setCount = blockSetCount(block);
  const exCount = block.exercises.length;
  const mins = estMinutes(block.exercises);
  const letters = useMemo(() => groupLetters(block.exercises), [block.exercises]);

  function commitAdd() {
    const name = draft.trim();
    if (!name) return;
    const match = exerciseLib.find((x) => x.name.toLowerCase() === name.toLowerCase());
    onAddExercise(match ? match.name : name, match ? match.id : null);
    setDraft("");
    setAdding(false);
  }

  // Render the exercise list, wrapping consecutive same-group members in one
  // ExerciseGroup container. Standalone exercises render bare.
  function renderExercises() {
    const out: React.ReactNode[] = [];
    let i = 0;
    while (i < block.exercises.length) {
      const ex = block.exercises[i];
      if (ex.groupId) {
        // Gather the consecutive run sharing this groupId.
        const gid = ex.groupId;
        const members: { ex: ExNode; idx: number }[] = [];
        while (i < block.exercises.length && block.exercises[i].groupId === gid) {
          members.push({ ex: block.exercises[i], idx: i });
          i++;
        }
        out.push(
          <ExerciseGroup
            key={gid}
            letter={letters.get(gid) ?? "A"}
            members={members}
            total={block.exercises.length}
            onUngroup={() => onUngroup(gid)}
            onSetGroupRest={(r) => onSetGroupRest(gid, r)}
            onRemoveExercise={onRemoveExercise}
            onMoveExercise={onMoveExercise}
            onPatchExercise={onPatchExercise}
          />
        );
      } else {
        const idx = i;
        out.push(
          <ExerciseCard
            key={ex.id}
            ex={ex}
            first={idx === 0}
            last={idx === block.exercises.length - 1}
            inGroup={false}
            onRemove={() => onRemoveExercise(ex.id)}
            onMove={(dir) => onMoveExercise(ex.id, dir)}
            onPatch={(patch) => onPatchExercise(ex.id, patch)}
            onGroupWithPrev={idx > 0 ? () => onGroupWithPrev(ex.id) : undefined}
          />
        );
        i++;
      }
    }
    return out;
  }

  return (
    <div
      style={{
        background: "var(--bg-surface)",
        border: "1px solid var(--border-subtle)",
        borderLeft: "3px solid var(--accent)",
        borderRadius: 14,
        boxShadow: "var(--shadow-sm)",
        overflow: "hidden"
      }}
    >
      {/* header */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 12px" }}>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Collapse" : "Expand"}
          style={{
            border: "none",
            background: "transparent",
            color: "var(--fg-tertiary)",
            cursor: "pointer",
            display: "inline-flex",
            padding: 2,
            transform: open ? "none" : "rotate(-90deg)",
            transition: "transform var(--t-fast)"
          }}
        >
          <IcChevD size={16} />
        </button>
        <DaySelect value={block.dayIndex} onChange={onSetDay} />
        <input
          value={block.name}
          onChange={(e) => onRename(e.target.value)}
          placeholder="Block name"
          aria-label="Block name"
          style={{
            flex: 1,
            minWidth: 0,
            border: "none",
            background: "transparent",
            fontFamily: "inherit",
            fontSize: 14,
            fontWeight: 600,
            letterSpacing: "-0.01em",
            color: "var(--fg-primary)",
            outline: "none"
          }}
        />
        <button
          type="button"
          onClick={onRemove}
          aria-label="Remove day"
          style={iconGhostBtn}
        >
          <IcTrash size={15} />
        </button>
      </div>

      {/* always-visible day summary (scannable even when collapsed) */}
      <div
        className="tab-num"
        style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          fontSize: 11,
          color: "var(--fg-tertiary)",
          padding: "0 14px 10px 38px"
        }}
      >
        {exCount === 0 ? (
          <span>No exercises yet</span>
        ) : (
          <span>
            {exCount} {exCount === 1 ? "exercise" : "exercises"} · {setCount} sets · ~{mins} min
          </span>
        )}
        {!open && exCount > 0 && (
          <span style={{ display: "inline-flex", gap: 3, marginLeft: 2, flexWrap: "wrap" }}>
            {block.exercises.slice(0, 6).map((e) => (
              <span
                key={e.id}
                title={e.name}
                style={{
                  width: 16,
                  height: 16,
                  borderRadius: 5,
                  background: "var(--bg-inset)",
                  color: "var(--fg-secondary)",
                  fontSize: 9,
                  fontWeight: 700,
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: "var(--font-sans, inherit)"
                }}
              >
                {(e.name.trim()[0] ?? "?").toUpperCase()}
              </span>
            ))}
          </span>
        )}
      </div>

      {open && (
        <div style={{ padding: "0 10px 10px" }}>
          {/* session focus — coach's day-level cue, opt-in */}
          {block.focus || showFocus ? (
            <div style={{ padding: "0 4px 8px" }}>
              <div style={fieldLabel}>Session focus · shown to your athlete</div>
              <input
                value={block.focus ?? ""}
                onChange={(e) => onSetFocus(e.target.value)}
                placeholder="e.g. Build lower-body strength; keep bar speed crisp."
                autoFocus={showFocus && !block.focus}
                style={{ ...fieldInput, width: "100%" }}
              />
            </div>
          ) : (
            <button type="button" style={cueGhostBtn} onClick={() => setShowFocus(true)}>
              <IcPlus size={12} /> Add session focus
            </button>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>{renderExercises()}</div>

          {adding ? (
            <div
              style={{
                display: "flex",
                gap: 8,
                marginTop: 8,
                padding: 10,
                background: "var(--bg-inset)",
                borderRadius: 10,
                border: "1px solid var(--accent)"
              }}
            >
              <input
                autoFocus
                list="program-builder-exercises"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") commitAdd();
                  if (e.key === "Escape") {
                    setDraft("");
                    setAdding(false);
                  }
                }}
                placeholder="Search or type an exercise…"
                style={{ ...fieldInput, flex: 1 }}
              />
              <button
                type="button"
                onClick={commitAdd}
                disabled={!draft.trim()}
                className="btn btn-primary"
                style={{ fontSize: 13, opacity: draft.trim() ? 1 : 0.6 }}
              >
                Add
              </button>
              <button
                type="button"
                onClick={() => {
                  setDraft("");
                  setAdding(false);
                }}
                className="btn btn-secondary"
                style={{ fontSize: 13 }}
              >
                Cancel
              </button>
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

// ───────────────────────── exercise group (superset) ─────────────────────────

function ExerciseGroup({
  letter,
  members,
  total,
  onUngroup,
  onSetGroupRest,
  onRemoveExercise,
  onMoveExercise,
  onPatchExercise
}: {
  letter: string;
  members: { ex: ExNode; idx: number }[];
  total: number;
  onUngroup: () => void;
  onSetGroupRest: (restSec: number | null) => void;
  onRemoveExercise: (exId: string) => void;
  onMoveExercise: (exId: string, dir: -1 | 1) => void;
  onPatchExercise: (exId: string, patch: Partial<ExNode>) => void;
}) {
  // Rest is shared across the group — read it from the first member.
  const sharedRest = members[0]?.ex.restSec ?? null;
  const count = members.length;
  const heading = count >= 3 ? "Giant set" : "Superset";
  const names = members.map((m) => m.ex.name).join(", ");

  return (
    <div
      role="group"
      aria-label={`${heading}: ${names}`}
      style={{
        border: "1px solid var(--border-default)",
        borderLeft: "2px solid var(--accent)",
        borderRadius: "var(--r-md)",
        background: "var(--bg-base)",
        overflow: "hidden"
      }}
    >
      {/* superset header band — inline var(--accent-soft) (design's --scheme-band alias) */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
          padding: "6px 10px",
          background: "var(--accent-soft)",
          color: "var(--accent-ink)"
        }}
      >
        <span style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: "-0.01em" }}>{heading}</span>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <label style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 11 }}>
            <span style={{ opacity: 0.85 }}>shared rest</span>
            <input
              value={sharedRest == null ? "" : String(sharedRest)}
              inputMode="numeric"
              placeholder="—"
              aria-label="Shared rest (seconds)"
              onChange={(e) => {
                const r = clampOpt(e.target.value, 0, 7200);
                onSetGroupRest(r == null ? null : Math.round(r));
              }}
              className="tab-num"
              style={{
                width: 42,
                textAlign: "center",
                padding: "3px 4px",
                fontSize: 12,
                borderRadius: 7,
                border: "1px solid var(--border-default)",
                background: "var(--bg-surface)",
                color: "var(--fg-primary)",
                outline: "none",
                fontFamily: "inherit"
              }}
            />
            <span style={{ opacity: 0.85 }}>s</span>
          </label>
          <button
            type="button"
            onClick={onUngroup}
            style={{
              border: "none",
              background: "transparent",
              color: "var(--accent-ink)",
              fontSize: 11,
              fontWeight: 600,
              cursor: "pointer",
              fontFamily: "inherit",
              padding: "2px 4px"
            }}
          >
            Ungroup
          </button>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 6, padding: 6 }}>
        {members.map((m, mi) => (
          <ExerciseCard
            key={m.ex.id}
            ex={m.ex}
            first={m.idx === 0}
            last={m.idx === total - 1}
            inGroup
            positionLabel={`${letter}${mi + 1}`}
            onRemove={() => onRemoveExercise(m.ex.id)}
            onMove={(dir) => onMoveExercise(m.ex.id, dir)}
            onPatch={(patch) => onPatchExercise(m.ex.id, patch)}
          />
        ))}
      </div>
      <div style={{ fontSize: 10.5, color: "var(--fg-tertiary)", padding: "0 8px 8px" }}>
        Add an exercise below this group, then “Superset with above” to extend it.
      </div>
    </div>
  );
}

// ───────────────────────── exercise card ─────────────────────────

function ExerciseCard({
  ex,
  first,
  last,
  inGroup,
  positionLabel,
  onRemove,
  onMove,
  onPatch,
  onGroupWithPrev
}: {
  ex: ExNode;
  first: boolean;
  last: boolean;
  inGroup: boolean;
  positionLabel?: string;
  onRemove: () => void;
  onMove: (dir: -1 | 1) => void;
  onPatch: (patch: Partial<ExNode>) => void;
  onGroupWithPrev?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [showRange, setShowRange] = useState(ex.repsMax != null);
  const [showTempo, setShowTempo] = useState(Boolean(ex.tempo));
  const [showPurpose, setShowPurpose] = useState(Boolean(ex.purpose));
  const [schemeOpen, setSchemeOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const isPerSet = ex.scheme === "per_set";
  const schemeMeta = SCHEMES.find((s) => s.id === ex.scheme);
  const showSchemeChip = ex.scheme !== "straight";

  // Switch scheme. Seeds per-set rows from the current flat values so the coach
  // never lands in a blank grid; switching back to straight keeps set 1's values.
  function pickScheme(next: PrescriptionScheme) {
    setSchemeOpen(false);
    if (next === ex.scheme) return;
    if (next === "per_set") {
      const rows: PrescribedSet[] =
        ex.prescribedSets && ex.prescribedSets.length > 0
          ? ex.prescribedSets
          : Array.from({ length: Math.max(1, ex.sets) }, () => ({
              reps: ex.reps,
              ...(ex.repsMax != null ? { repsMax: ex.repsMax } : {}),
              ...(ex.loadKg != null ? { load: ex.loadKg } : {}),
              ...(ex.rpe != null ? { rpe: ex.rpe } : {})
            }));
      onPatch({ scheme: "per_set", prescribedSets: rows, sets: rows.length });
      setNotice(null);
    } else if (ex.scheme === "per_set") {
      // Leaving per-set: collapse rows back to a single flat triple from set 1.
      const head = ex.prescribedSets?.[0];
      onPatch({
        scheme: next,
        prescribedSets: null,
        ...(head
          ? {
              reps: head.reps,
              repsMax: head.repsMax ?? null,
              loadKg: head.load ?? ex.loadKg,
              rpe: head.rpe ?? ex.rpe
            }
          : {})
      });
      if ((ex.prescribedSets?.length ?? 0) > 1) setNotice("Per-set values cleared — kept set 1.");
    } else {
      onPatch({ scheme: next });
      setNotice(null);
    }
  }

  const unit = LOAD_MODE_UNIT[ex.loadMode];

  return (
    <div
      style={{
        background: inGroup ? "var(--bg-surface)" : "var(--bg-inset)",
        border: inGroup ? "1px solid var(--border-subtle)" : "none",
        borderRadius: 10,
        overflow: "hidden"
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 10px" }}>
        {/* position pill (in group) OR reorder arrows (standalone) */}
        {positionLabel ? (
          <span
            className="tab-num"
            style={{
              flexShrink: 0,
              minWidth: 24,
              textAlign: "center",
              padding: "2px 5px",
              borderRadius: 6,
              background: "var(--bg-inset)",
              color: "var(--fg-secondary)",
              fontSize: 11,
              fontWeight: 700
            }}
          >
            {positionLabel}
          </span>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <button
              type="button"
              onClick={() => onMove(-1)}
              disabled={first}
              aria-label="Move up"
              style={{ ...reorderBtn, opacity: first ? 0.3 : 1, cursor: first ? "default" : "pointer" }}
            >
              <IcArrowU size={13} />
            </button>
            <button
              type="button"
              onClick={() => onMove(1)}
              disabled={last}
              aria-label="Move down"
              style={{ ...reorderBtn, opacity: last ? 0.3 : 1, cursor: last ? "default" : "pointer" }}
            >
              <IcArrowD size={13} />
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          style={{
            flex: 1,
            minWidth: 0,
            display: "flex",
            alignItems: "center",
            gap: 8,
            border: "none",
            background: "transparent",
            cursor: "pointer",
            fontFamily: "inherit",
            textAlign: "left",
            padding: 0
          }}
        >
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13.5, fontWeight: 500, letterSpacing: "-0.01em" }}>{ex.name}</div>
            <div className="tab-num" style={{ fontSize: 11, color: "var(--fg-tertiary)", marginTop: 1 }}>
              {summarize(ex, inGroup)}
            </div>
          </div>
          {showSchemeChip && (
            <Badge tone="accent" style={{ flexShrink: 0 }}>
              {schemeMeta?.label ?? ex.scheme}
            </Badge>
          )}
          <span
            style={{
              color: "var(--fg-tertiary)",
              display: "inline-flex",
              transform: open ? "rotate(180deg)" : "none",
              transition: "transform var(--t-fast)"
            }}
          >
            <IcChevD size={15} />
          </span>
        </button>

        <button type="button" onClick={onRemove} aria-label="Remove exercise" style={iconGhostBtn}>
          <IcX size={15} />
        </button>
      </div>

      {open && (
        <div style={{ padding: "0 10px 12px 10px" }}>
          {/* scheme + group affordance row */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10, flexWrap: "wrap" }}>
            <button type="button" onClick={() => setSchemeOpen(true)} style={schemePickBtn}>
              <span style={{ color: "var(--fg-tertiary)", fontWeight: 500 }}>Scheme</span>
              <span style={{ fontWeight: 600 }}>{schemeMeta?.label ?? "Straight sets"}</span>
              <IcChevD size={13} />
            </button>
            {!inGroup && onGroupWithPrev && (
              <button type="button" onClick={onGroupWithPrev} style={cueGhostBtnInline} title="Group with the exercise above into a superset">
                <IcLink size={13} /> Superset with above
              </button>
            )}
          </div>

          {/* load mode — frames every load field below it */}
          <div style={{ marginBottom: 10 }}>
            <div style={fieldLabel}>Load as</div>
            <SegmentedTabs
              size="sm"
              tabs={LOAD_MODE_TABS}
              active={ex.loadMode}
              onChange={(m) => onPatch({ loadMode: m })}
            />
          </div>

          {isPerSet ? (
            <PerSetEditor ex={ex} unit={unit} onPatch={onPatch} />
          ) : schemeMeta?.deferred ? (
            <>
              <FlatFields ex={ex} unit={unit} showRange={showRange} onPatch={onPatch} />
              <div style={deferNote}>
                {schemeMeta.label} uses the fields above for now — its dedicated timing editor is coming.
              </div>
            </>
          ) : (
            <FlatFields ex={ex} unit={unit} showRange={showRange} onPatch={onPatch} />
          )}

          {/* rep-range affordance (flat path only) */}
          {!isPerSet && (
            <div style={{ marginTop: 8 }}>
              {showRange ? (
                <button
                  type="button"
                  style={cueGhostBtnInline}
                  onClick={() => {
                    setShowRange(false);
                    onPatch({ repsMax: null });
                  }}
                >
                  <IcX size={12} /> Single rep target
                </button>
              ) : (
                <button type="button" style={cueGhostBtnInline} onClick={() => setShowRange(true)}>
                  <IcPlus size={12} /> Rep range
                </button>
              )}
            </div>
          )}

          {/* tempo — opt-in 4-box */}
          <div style={{ marginTop: 10 }}>
            {showTempo || ex.tempo ? (
              <TempoField
                value={ex.tempo ?? ""}
                onChange={(t) => onPatch({ tempo: t === "" ? null : t })}
                onClear={() => {
                  setShowTempo(false);
                  onPatch({ tempo: null });
                }}
              />
            ) : (
              <button type="button" style={cueGhostBtnInline} onClick={() => setShowTempo(true)}>
                <IcPlus size={12} /> Tempo
              </button>
            )}
          </div>

          {notice && (
            <div style={{ fontSize: 11, color: "var(--fg-tertiary)", marginTop: 8 }}>{notice}</div>
          )}

          {/* coach cue — why this, shown to the athlete */}
          <div style={{ marginTop: 12 }}>
            {showPurpose || ex.purpose ? (
              <>
                <div style={fieldLabel}>Why this · shown to your athlete</div>
                <textarea
                  value={ex.purpose ?? ""}
                  onChange={(e) => onPatch({ purpose: e.target.value })}
                  placeholder="The point of this movement — e.g. slow eccentric builds tendon resilience."
                  rows={2}
                  style={{ ...fieldInput, width: "100%", resize: "vertical", minHeight: 36, lineHeight: 1.45 }}
                />
              </>
            ) : (
              <button type="button" style={cueGhostBtn} onClick={() => setShowPurpose(true)}>
                <IcPlus size={12} /> Add coach cue (why this)
              </button>
            )}
          </div>

          {/* note to client (logger-facing) */}
          <div style={{ marginTop: 10 }}>
            <div style={fieldLabel}>Note to client</div>
            <textarea
              value={ex.notes ?? ""}
              onChange={(e) => onPatch({ notes: e.target.value })}
              placeholder="Cue, substitution… shown on the client's logger."
              rows={2}
              style={{ ...fieldInput, width: "100%", resize: "vertical", minHeight: 36, lineHeight: 1.45 }}
            />
          </div>
        </div>
      )}

      {schemeOpen && (
        <SchemePicker current={ex.scheme} onPick={pickScheme} onClose={() => setSchemeOpen(false)} />
      )}
    </div>
  );
}

// ───────────────────────── flat fields ─────────────────────────

function FlatFields({
  ex,
  unit,
  showRange,
  onPatch
}: {
  ex: ExNode;
  unit: string;
  showRange: boolean;
  onPatch: (patch: Partial<ExNode>) => void;
}) {
  // RPE / RIR modes fold effort into the load field — the separate RPE field
  // would be redundant, so it's hidden in those modes.
  const effortInLoad = ex.loadMode === "rpe" || ex.loadMode === "rir";
  return (
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
      <NumField
        label="Sets"
        value={String(ex.sets)}
        width={52}
        onChange={(v) => onPatch({ sets: clampInt(v, 1, 50, ex.sets) })}
      />
      <NumField
        label="Reps"
        value={String(ex.reps)}
        width={52}
        onChange={(v) => onPatch({ reps: clampInt(v, 1, 1000, ex.reps) })}
      />
      {showRange && (
        <NumField
          label="to"
          value={ex.repsMax == null ? "" : String(ex.repsMax)}
          width={52}
          placeholder="max"
          onChange={(v) => onPatch({ repsMax: clampOpt(v, 1, 1000) })}
        />
      )}
      <NumField
        label={`Load (${unit})`}
        value={ex.loadKg == null ? "" : String(ex.loadKg)}
        width={76}
        placeholder="—"
        onChange={(v) => onPatch({ loadKg: clampOpt(v, 0, loadClamp(ex.loadMode)) })}
      />
      {!effortInLoad && (
        <NumField
          label="RPE"
          value={ex.rpe == null ? "" : String(ex.rpe)}
          width={52}
          placeholder="—"
          onChange={(v) => onPatch({ rpe: clampOpt(v, 1, 10) })}
        />
      )}
      <NumField
        label="Rest (s)"
        value={ex.restSec == null ? "" : String(ex.restSec)}
        width={64}
        placeholder="—"
        onChange={(v) => {
          const r = clampOpt(v, 0, 7200);
          onPatch({ restSec: r == null ? null : Math.round(r) });
        }}
      />
    </div>
  );
}

// ───────────────────────── per-set editor ─────────────────────────

function PerSetEditor({
  ex,
  unit,
  onPatch
}: {
  ex: ExNode;
  unit: string;
  onPatch: (patch: Partial<ExNode>) => void;
}) {
  const rows = ex.prescribedSets ?? [];
  const effortInLoad = ex.loadMode === "rpe" || ex.loadMode === "rir";

  function commit(next: PrescribedSet[]) {
    onPatch({ prescribedSets: next, sets: next.length });
  }
  function patchRow(i: number, patch: Partial<PrescribedSet>) {
    commit(rows.map((r, idx) => (idx === i ? cleanSet({ ...r, ...patch }) : r)));
  }
  function addRow() {
    const last = rows[rows.length - 1] ?? { reps: ex.reps };
    commit([...rows, cleanSet({ ...last })]);
  }
  function removeRow(i: number) {
    if (rows.length <= 1) return;
    commit(rows.filter((_, idx) => idx !== i));
  }
  function evenOut() {
    if (rows.length === 0) return;
    commit(rows.map(() => cleanSet({ ...rows[0] })));
  }

  // Read-only trend label derived from the entered loads.
  const loads = rows.map((r) => r.load).filter((l): l is number => l != null);
  let trend: string | null = null;
  if (loads.length >= 2) {
    if (loads[loads.length - 1] > loads[0]) trend = "climbing";
    else if (loads[loads.length - 1] < loads[0]) trend = "dropping";
  }

  return (
    <div
      style={{
        border: "1px solid var(--border-default)",
        borderRadius: "var(--r-sm)",
        overflow: "hidden",
        background: "var(--bg-surface)"
      }}
    >
      {/* header row — inline var(--border-default) as the in-table divider
          (design's --grid-line-strong alias) */}
      <div style={{ ...perSetGrid, borderBottom: "1px solid var(--border-default)", padding: "6px 8px" }}>
        <span style={perSetHead}>#</span>
        <span style={perSetHead}>Reps</span>
        <span style={perSetHead}>Load ({unit})</span>
        <span style={perSetHead}>{effortInLoad ? "" : "RPE"}</span>
        <span />
      </div>

      {rows.map((r, i) => (
        <div
          key={i}
          style={{
            ...perSetGrid,
            padding: "5px 8px",
            borderBottom: i < rows.length - 1 ? "1px solid var(--border-subtle)" : "none",
            alignItems: "center"
          }}
        >
          <span className="tab-num" style={{ fontSize: 11, color: "var(--fg-tertiary)", textAlign: "center" }}>
            {i + 1}
          </span>
          <input
            value={String(r.reps ?? "")}
            inputMode="numeric"
            aria-label={`Set ${i + 1} reps`}
            onChange={(e) => patchRow(i, { reps: clampInt(e.target.value, 0, 1000, r.reps ?? 0) })}
            style={miniInput}
            className="tab-num"
          />
          <input
            value={r.load == null ? "" : String(r.load)}
            inputMode="decimal"
            placeholder="—"
            aria-label={`Set ${i + 1} load`}
            onChange={(e) => {
              const v = clampOpt(e.target.value, 0, loadClamp(ex.loadMode));
              patchRow(i, { load: v == null ? undefined : v });
            }}
            style={miniInput}
            className="tab-num"
          />
          {effortInLoad ? (
            <span />
          ) : (
            <input
              value={r.rpe == null ? "" : String(r.rpe)}
              inputMode="decimal"
              placeholder="—"
              aria-label={`Set ${i + 1} RPE`}
              onChange={(e) => {
                const v = clampOpt(e.target.value, 1, 10);
                patchRow(i, { rpe: v == null ? undefined : v });
              }}
              style={miniInput}
              className="tab-num"
            />
          )}
          <button
            type="button"
            onClick={() => removeRow(i)}
            disabled={rows.length <= 1}
            aria-label={`Remove set ${i + 1}`}
            style={{ ...iconGhostBtn, padding: 2, opacity: rows.length <= 1 ? 0.3 : 1 }}
          >
            <IcX size={13} />
          </button>
        </div>
      ))}

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
          padding: "7px 8px",
          borderTop: "1px solid var(--border-default)"
        }}
      >
        <div style={{ display: "flex", gap: 6 }}>
          <button type="button" onClick={addRow} className="btn btn-ghost" style={perSetToolBtn}>
            <IcPlus size={12} /> Add set
          </button>
          {rows.length > 1 && (
            <button type="button" onClick={evenOut} className="btn btn-ghost" style={perSetToolBtn}>
              Even out
            </button>
          )}
        </div>
        {trend && (
          <span style={{ fontSize: 10.5, color: "var(--fg-tertiary)", fontWeight: 600 }}>{trend}</span>
        )}
      </div>

      {/* shared rest (per-set keeps rest out of the row grid) */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "0 8px 8px" }}>
        <span style={fieldLabel}>Rest after (s)</span>
        <input
          value={ex.restSec == null ? "" : String(ex.restSec)}
          inputMode="numeric"
          placeholder="—"
          aria-label="Rest seconds"
          onChange={(e) => {
            const r = clampOpt(e.target.value, 0, 7200);
            onPatch({ restSec: r == null ? null : Math.round(r) });
          }}
          className="tab-num"
          style={{ ...miniInput, width: 60 }}
        />
      </div>
    </div>
  );
}

// Drop undefined optional keys so the stored shape stays clean.
function cleanSet(s: PrescribedSet): PrescribedSet {
  const out: PrescribedSet = { reps: s.reps };
  if (s.repsMax != null) out.repsMax = s.repsMax;
  if (s.load != null) out.load = s.load;
  if (s.rpe != null) out.rpe = s.rpe;
  if (s.note != null && s.note !== "") out.note = s.note;
  return out;
}

// ───────────────────────── tempo field ─────────────────────────

function TempoField({
  value,
  onChange,
  onClear
}: {
  value: string;
  onChange: (v: string) => void;
  onClear: () => void;
}) {
  // Four phases: eccentric / bottom-pause / concentric / top-pause. Each box
  // accepts one char (0–9 or X). We store the joined string (e.g. "30X1").
  const chars = value.split("").slice(0, 4);
  const boxes = [0, 1, 2, 3].map((i) => chars[i] ?? "");

  function setBox(i: number, raw: string) {
    const ch = raw.toUpperCase().replace(/[^0-9X]/g, "").slice(-1);
    const next = [...boxes];
    next[i] = ch;
    onChange(next.join("").replace(/\s+$/, ""));
  }

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ ...fieldLabel, marginBottom: 0 }}>Tempo</span>
        <div
          style={{
            display: "inline-flex",
            border: "1px solid var(--border-default)",
            borderRadius: 8,
            overflow: "hidden",
            background: "var(--bg-surface)"
          }}
        >
          {boxes.map((b, i) => (
            <input
              key={i}
              value={b}
              maxLength={1}
              aria-label={["Eccentric", "Bottom pause", "Concentric", "Top pause"][i]}
              onChange={(e) => setBox(i, e.target.value)}
              className="tab-num"
              style={{
                width: 28,
                textAlign: "center",
                padding: "6px 0",
                fontSize: 13,
                border: "none",
                borderLeft: i === 0 ? "none" : "1px solid var(--border-subtle)",
                background: "transparent",
                color: "var(--fg-primary)",
                outline: "none",
                fontFamily: "inherit"
              }}
            />
          ))}
        </div>
        <span style={{ fontSize: 10.5, color: "var(--fg-tertiary)" }}>e.g. 30X1</span>
        <button
          type="button"
          onClick={onClear}
          aria-label="Clear tempo"
          style={{ ...iconGhostBtn, marginLeft: "auto" }}
        >
          <IcX size={13} />
        </button>
      </div>
      <div style={{ fontSize: 10, color: "var(--fg-tertiary)", marginTop: 3, paddingLeft: 2 }}>
        ecc · pause · con · pause
      </div>
    </div>
  );
}

// ───────────────────────── scheme picker (bottom-sheet) ─────────────────────────

function SchemePicker({
  current,
  onPick,
  onClose
}: {
  current: PrescriptionScheme;
  onPick: (s: PrescriptionScheme) => void;
  onClose: () => void;
}) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Choose a set scheme"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 80,
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-end",
        background: "color-mix(in srgb, var(--fg-primary) 32%, transparent)"
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-rise"
        style={{
          background: "var(--bg-base)",
          borderTopLeftRadius: "var(--r-lg)",
          borderTopRightRadius: "var(--r-lg)",
          maxHeight: "80%",
          overflowY: "auto",
          boxShadow: "var(--shadow-lg)",
          padding: "16px 16px 24px"
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
          <div style={{ fontSize: 17, fontWeight: 600, letterSpacing: "-0.02em" }}>Set scheme</div>
          <button type="button" onClick={onClose} aria-label="Close" style={iconGhostBtn}>
            <IcX size={18} />
          </button>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {SCHEMES.map((s) => {
            const active = s.id === current;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => onPick(s.id)}
                style={{
                  all: "unset",
                  boxSizing: "border-box",
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  padding: "11px 12px",
                  borderRadius: 10,
                  cursor: "pointer",
                  background: active ? "color-mix(in srgb, var(--accent) 8%, var(--bg-surface))" : "var(--bg-surface)",
                  border: active ? "1.5px solid var(--accent)" : "1px solid var(--border-subtle)"
                }}
              >
                <span
                  style={{
                    width: 18,
                    height: 18,
                    borderRadius: 99,
                    flexShrink: 0,
                    border: active ? "5px solid var(--accent)" : "1.5px solid var(--border-default)",
                    background: "var(--bg-base)"
                  }}
                />
                <span style={{ flex: 1, minWidth: 0 }}>
                  <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{ fontSize: 13.5, fontWeight: 600 }}>{s.label}</span>
                    {s.deferred && <Badge tone="muted">soon</Badge>}
                  </span>
                  <span style={{ display: "block", fontSize: 11.5, color: "var(--fg-tertiary)", marginTop: 2, lineHeight: 1.4 }}>
                    {s.blurb}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ───────────────────────── assign sheet ─────────────────────────

function AssignSheet({
  programId,
  programName,
  clients,
  disciplineLabel,
  onClose
}: {
  programId: string;
  programName: string;
  clients: ClientRow[];
  disciplineLabel: string | null;
  onClose: () => void;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const [days, setDays] = useState<Set<number>>(new Set([0, 2, 4]));
  const [state, setState] = useState<"idle" | "saving" | "done" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  function toggleDay(i: number) {
    setDays((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  }

  async function submit() {
    if (!selected) {
      setError("Pick a client first.");
      return;
    }
    setState("saving");
    setError(null);
    try {
      const res = await fetch(`/api/programs/${programId}/assign`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientIds: [selected],
          trainingDays: Array.from(days).sort((a, b) => a - b)
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Could not assign program.");
        setState("error");
        return;
      }
      setState("done");
    } catch {
      setError("Network error.");
      setState("error");
    }
  }

  const picked = clients.find((c) => c.id === selected);

  return (
    <div
      role="dialog"
      aria-modal="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 80,
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-end",
        background: "color-mix(in srgb, var(--fg-primary) 32%, transparent)"
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-rise"
        style={{
          background: "var(--bg-base)",
          borderTopLeftRadius: "var(--r-lg)",
          borderTopRightRadius: "var(--r-lg)",
          maxHeight: "86%",
          overflowY: "auto",
          boxShadow: "var(--shadow-lg)",
          padding: "16px 16px 24px"
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
          <div>
            <div style={{ fontSize: 17, fontWeight: 600, letterSpacing: "-0.02em" }}>Assign program</div>
            <div style={{ fontSize: 12, color: "var(--fg-tertiary)", marginTop: 2 }}>
              {programName}
              {disciplineLabel ? ` · ${disciplineLabel}` : ""}
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" style={iconGhostBtn}>
            <IcX size={18} />
          </button>
        </div>

        {state === "done" ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, padding: "24px 8px 12px" }}>
            <span
              style={{
                width: 52,
                height: 52,
                borderRadius: 99,
                background: "color-mix(in srgb, var(--good) 18%, transparent)",
                color: "var(--good)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}
            >
              <IcCheck size={26} />
            </span>
            <div style={{ fontSize: 14, fontWeight: 600 }}>
              Assigned to {picked?.name ?? "client"}
            </div>
            <div style={{ fontSize: 12, color: "var(--fg-secondary)", textAlign: "center", maxWidth: 240 }}>
              {picked?.name?.split(" ")[0] ?? "They"} will see this program on their next session.
            </div>
            <button type="button" className="btn btn-primary" style={{ marginTop: 4, fontSize: 13 }} onClick={onClose}>
              Done
            </button>
          </div>
        ) : (
          <>
            <div style={fieldLabel}>Client</div>
            {clients.length === 0 ? (
              <div style={{ fontSize: 12.5, color: "var(--fg-tertiary)", padding: "10px 2px 14px", lineHeight: 1.5 }}>
                No matching clients for this discipline yet. Add a client first, or change the
                program&apos;s discipline.
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 14 }}>
                {clients.map((c) => {
                  const active = c.id === selected;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setSelected(c.id)}
                      style={{
                        all: "unset",
                        boxSizing: "border-box",
                        background: "var(--bg-surface)",
                        border: active ? "1.5px solid var(--accent)" : "1px solid var(--border-subtle)",
                        borderRadius: 10,
                        padding: "10px 12px",
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                        cursor: "pointer"
                      }}
                    >
                      <Avatar name={c.name} size={32} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 13, fontWeight: 500 }}>{c.name}</div>
                        <div style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>
                          {c.programName ? `Current: ${c.programName}` : "No active program"}
                        </div>
                      </div>
                      <span
                        style={{
                          width: 22,
                          height: 22,
                          borderRadius: 99,
                          background: active ? "var(--accent)" : "transparent",
                          border: active ? "none" : "1.5px solid var(--border-default)",
                          color: "var(--fg-inverse)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0
                        }}
                      >
                        {active && <IcCheck size={12} />}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            <div style={fieldLabel}>Training days · {days.size} / week</div>
            <div style={{ display: "flex", gap: 6, marginBottom: 16 }}>
              {DAY_LABELS.map((d, i) => {
                const on = days.has(i);
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => toggleDay(i)}
                    style={{
                      all: "unset",
                      flex: 1,
                      textAlign: "center",
                      padding: "9px 0",
                      borderRadius: 8,
                      background: on ? "var(--accent)" : "var(--bg-inset)",
                      color: on ? "var(--fg-inverse)" : "var(--fg-tertiary)",
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: "pointer"
                    }}
                  >
                    {d[0]}
                  </button>
                );
              })}
            </div>

            {error && (
              <div
                role="alert"
                style={{
                  padding: "10px 12px",
                  borderRadius: 10,
                  background: "color-mix(in srgb, var(--risk) 14%, transparent)",
                  color: "var(--risk)",
                  fontSize: 12,
                  marginBottom: 12
                }}
              >
                {error}
              </div>
            )}

            <div style={{ display: "flex", gap: 8 }}>
              <button type="button" onClick={onClose} className="btn btn-secondary" style={{ flex: 1, fontSize: 13 }}>
                Cancel
              </button>
              <button
                type="button"
                onClick={submit}
                disabled={state === "saving" || !selected}
                className="btn btn-primary"
                style={{ flex: 1.4, fontSize: 13, opacity: state === "saving" || !selected ? 0.6 : 1 }}
              >
                {state === "saving" ? "Assigning…" : "Assign"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ───────────────────────── small bits ─────────────────────────

function SaveIndicator({ state, onRetry }: { state: SaveState; onRetry: () => void }) {
  if (state.kind === "error") {
    return (
      <button
        type="button"
        onClick={onRetry}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 5,
          border: "none",
          background: "transparent",
          color: "var(--risk)",
          fontSize: 11,
          fontWeight: 600,
          cursor: "pointer",
          fontFamily: "inherit"
        }}
      >
        <IcRefresh size={13} /> Couldn&apos;t save — Retry
      </button>
    );
  }
  if (state.kind === "saving") {
    return (
      <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 11, color: "var(--fg-tertiary)" }}>
        <span className="live-dot" style={{ width: 7, height: 7, borderRadius: 99, background: "var(--accent)" }} />
        Saving…
      </span>
    );
  }
  if (state.kind === "saved") {
    return (
      <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 11, color: "var(--fg-tertiary)" }}>
        <span className="dot good" /> Saved · {fmtTime(state.at)}
      </span>
    );
  }
  return (
    <span style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>Up to date</span>
  );
}

function DaySelect({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      aria-label="Training day"
      style={{
        appearance: "none",
        WebkitAppearance: "none",
        border: "1px solid var(--border-default)",
        background: "var(--accent-soft)",
        color: "var(--accent-ink)",
        fontFamily: "inherit",
        fontSize: 11.5,
        fontWeight: 700,
        borderRadius: 99,
        padding: "4px 12px",
        cursor: "pointer",
        flexShrink: 0
      }}
    >
      {DAY_LABELS.map((d, i) => (
        <option key={i} value={i}>
          {d}
        </option>
      ))}
    </select>
  );
}

function NumField({
  label,
  value,
  onChange,
  width,
  placeholder
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  width: number;
  placeholder?: string;
}) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: 3 }}>
      <span style={fieldLabel}>{label}</span>
      <input
        value={value}
        inputMode="decimal"
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="tab-num"
        style={{ ...fieldInput, width, textAlign: "center" }}
      />
    </label>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <div className="tab-num" style={{ fontSize: 20, fontWeight: 600, letterSpacing: "-0.02em" }}>
        {value}
      </div>
      <div style={{ fontSize: 11, color: "var(--fg-tertiary)", marginTop: 1 }}>{label}</div>
    </div>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        fontSize: 12,
        fontWeight: 500,
        color: "var(--fg-tertiary)",
        padding: "0 20px",
        marginTop: 4,
        marginBottom: 10
      }}
    >
      {children}
    </div>
  );
}

// Format a load value with its mode-appropriate unit (mirrors the logger).
function fmtLoad(load: number, mode: LoadMode): string {
  if (mode === "pct1rm") return `${load}%`;
  if (mode === "rpe") return `RPE ${load}`;
  if (mode === "rir") return `${load} RIR`;
  return `${load} kg`;
}
function fmtReps(reps: number, repsMax: number | null | undefined): string {
  return repsMax != null ? `${reps}–${repsMax}` : `${reps}`;
}

// One calm sentence per exercise — branches on scheme so a coach reads the whole
// day without expanding. In a group, rest is omitted (it's shared).
function summarize(ex: ExNode, inGroup: boolean): string {
  if (ex.scheme === "per_set" && ex.prescribedSets && ex.prescribedSets.length > 0) {
    const rows = ex.prescribedSets;
    const reps = rows.map((r) => r.reps);
    const repPart =
      reps[0] === reps[reps.length - 1] ? `${reps[0]} reps` : `${reps[0]}→${reps[reps.length - 1]} reps`;
    const loads = rows.map((r) => r.load).filter((l): l is number => l != null);
    const parts = [`${rows.length} sets`, repPart];
    if (loads.length) {
      const lo = loads[0];
      const hi = loads[loads.length - 1];
      parts.push(lo === hi ? fmtLoad(lo, ex.loadMode) : `${lo}→${hi}${ex.loadMode === "kg" ? " kg" : unitSuffix(ex.loadMode)}`);
    }
    if (ex.tempo) parts.push(ex.tempo);
    if (!inGroup && ex.restSec != null) parts.push(`${ex.restSec}s rest`);
    if (ex.purpose && ex.purpose.trim()) parts.push("why");
    return parts.join(" · ");
  }

  const parts = [`${ex.sets} × ${fmtReps(ex.reps, ex.repsMax)}`];
  if (ex.loadKg != null) parts.push(fmtLoad(ex.loadKg, ex.loadMode));
  // For RPE/RIR modes the target lives in `rpe` (loadKg is null); surface it so
  // the effort cue is never dropped — mirrors the logger's flatPrescription.
  else if ((ex.loadMode === "rpe" || ex.loadMode === "rir") && ex.rpe != null)
    parts.push(ex.loadMode === "rpe" ? `RPE ${ex.rpe}` : `${ex.rpe} RIR`);
  // Show a separate RPE only when load is an absolute / %1RM target.
  if (ex.rpe != null && (ex.loadMode === "kg" || ex.loadMode === "pct1rm")) parts.push(`RPE ${ex.rpe}`);
  if (ex.tempo) parts.push(ex.tempo);
  if (!inGroup && ex.restSec != null) parts.push(`${ex.restSec}s rest`);
  if (ex.purpose && ex.purpose.trim()) parts.push("why");
  if (ex.notes && ex.notes.trim()) parts.push("note");
  return parts.join(" · ");
}

// Short unit suffix for range summaries (kg handled inline with a space).
function unitSuffix(mode: LoadMode): string {
  if (mode === "pct1rm") return "%";
  if (mode === "rpe") return " RPE";
  if (mode === "rir") return " RIR";
  return " kg";
}

function fmtTime(ts: number): string {
  const d = new Date(ts);
  let h = d.getHours();
  const m = d.getMinutes().toString().padStart(2, "0");
  const ampm = h >= 12 ? "pm" : "am";
  h = h % 12 || 12;
  return `${h}:${m}${ampm}`;
}

// ── styles ──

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
const weekMetaBar: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: 8,
  padding: "8px 10px 8px 14px",
  background: "var(--bg-surface)",
  border: "1px solid var(--border-subtle)",
  borderRadius: 12,
  boxShadow: "var(--shadow-xs)"
};
const emptyCard: React.CSSProperties = {
  background: "var(--bg-surface)",
  border: "1px solid var(--border-subtle)",
  borderRadius: "var(--radius-lg)",
  boxShadow: "var(--shadow-xs)",
  padding: "28px 20px",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: 8,
  textAlign: "center"
};
const fieldInput: React.CSSProperties = {
  padding: "8px 10px",
  background: "var(--bg-surface)",
  border: "1px solid var(--border-default)",
  borderRadius: 8,
  fontSize: 13,
  color: "var(--fg-primary)",
  outline: "none",
  fontFamily: "inherit"
};
const miniInput: React.CSSProperties = {
  width: "100%",
  textAlign: "center",
  padding: "5px 4px",
  background: "var(--bg-surface)",
  border: "1px solid var(--border-default)",
  borderRadius: 7,
  fontSize: 12.5,
  color: "var(--fg-primary)",
  outline: "none",
  fontFamily: "inherit"
};
const fieldLabel: React.CSSProperties = {
  fontSize: 10.5,
  fontWeight: 600,
  color: "var(--fg-tertiary)",
  letterSpacing: 0,
  marginBottom: 4
};
const perSetGrid: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "22px 1fr 1.3fr 1fr 24px",
  gap: 6,
  alignItems: "center"
};
const perSetHead: React.CSSProperties = {
  fontSize: 10,
  fontWeight: 600,
  color: "var(--fg-tertiary)",
  textAlign: "center"
};
const perSetToolBtn: React.CSSProperties = {
  height: 28,
  padding: "0 10px",
  fontSize: 11.5,
  gap: 4,
  color: "var(--fg-secondary)"
};
const deferNote: React.CSSProperties = {
  fontSize: 11,
  color: "var(--fg-tertiary)",
  marginTop: 8,
  lineHeight: 1.45
};
const smallBtn: React.CSSProperties = {
  height: 32,
  padding: "0 12px",
  fontSize: 12,
  gap: 5,
  flexShrink: 0
};
const iconGhostBtn: React.CSSProperties = {
  border: "none",
  background: "transparent",
  color: "var(--fg-tertiary)",
  cursor: "pointer",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  padding: 4,
  flexShrink: 0
};
const reorderBtn: React.CSSProperties = {
  border: "none",
  background: "transparent",
  color: "var(--fg-tertiary)",
  display: "inline-flex",
  padding: 0
};
const schemePickBtn: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: 6,
  height: 30,
  padding: "0 10px",
  borderRadius: 8,
  border: "1px solid var(--border-default)",
  background: "var(--bg-surface)",
  color: "var(--fg-primary)",
  fontSize: 12,
  cursor: "pointer",
  fontFamily: "inherit"
};
const cueGhostBtn: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: 5,
  padding: "6px 4px",
  marginBottom: 2,
  border: "none",
  background: "transparent",
  color: "var(--accent)",
  fontSize: 12,
  fontWeight: 500,
  cursor: "pointer",
  fontFamily: "inherit"
};
const cueGhostBtnInline: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: 5,
  height: 28,
  padding: "0 8px",
  borderRadius: 8,
  border: "1px dashed var(--border-default)",
  background: "transparent",
  color: "var(--fg-secondary)",
  fontSize: 11.5,
  fontWeight: 500,
  cursor: "pointer",
  fontFamily: "inherit"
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
  width: "100%",
  marginTop: 8,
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
  fontFamily: "inherit"
};
