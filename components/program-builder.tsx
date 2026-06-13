"use client";

// Program builder — the real, working editor for a Program's week→block→
// exercise tree. Unlike the rest of the repo (which favours fetch → router
// .refresh), this surface holds the FULL tree in local React state and
// debounce-autosaves it to PUT /api/programs/[id]. That divergence is
// deliberate: a builder needs instant, lossless local editing; round-tripping
// through the server on every keystroke would feel broken. No new library —
// just raw React state + a debounce timer. The server rebuilds the whole tree
// from each PUT, so we always send our current local snapshot.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Avatar, Badge, DisciplineBadge, TopHeader } from "@/components/ui";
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
import type { ProgramDetail } from "@/lib/types";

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
};
type BlockNode = { id: string; dayIndex: number; name: string; exercises: ExNode[] };
type WeekNode = { id: string; weekIndex: number; name: string; blocks: BlockNode[] };

type ClientRow = { id: string; name: string; disciplineId: string; programName: string };
type LibRow = { id: string; name: string; muscle: string };

type SaveState =
  | { kind: "idle" }
  | { kind: "saving" }
  | { kind: "saved"; at: number }
  | { kind: "error" };

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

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
              notes: e.notes
            }))
        }))
    }));
}

// Serialize local state → the WeekInput[] wire shape. order is derived from
// array position; blocks sorted so dayIndex drives the persisted order.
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
        exercises: b.exercises.map((e, ei) => ({
          name: e.name.trim() || "Exercise",
          exerciseLibId: e.exerciseLibId,
          sets: e.sets,
          reps: e.reps,
          loadKg: e.loadKg,
          rpe: e.rpe,
          restSec: e.restSec,
          notes: e.notes && e.notes.trim() ? e.notes.trim() : null,
          order: ei
        }))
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
        exercises: b.exercises.map((e) => ({ ...e, id: uid("e") }))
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
      notes: null
    };
    patchBlock(weekId, blockId, (b) => ({ ...b, exercises: [...b.exercises, ex] }));
  }
  function removeExercise(weekId: string, blockId: string, exId: string) {
    patchBlock(weekId, blockId, (b) => ({
      ...b,
      exercises: b.exercises.filter((e) => e.id !== exId)
    }));
  }
  function moveExercise(weekId: string, blockId: string, exId: string, dir: -1 | 1) {
    patchBlock(weekId, blockId, (b) => {
      const i = b.exercises.findIndex((e) => e.id === exId);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= b.exercises.length) return b;
      const next = b.exercises.slice();
      [next[i], next[j]] = [next[j], next[i]];
      return { ...b, exercises: next };
    });
  }
  function patchExercise(weekId: string, blockId: string, exId: string, patch: Partial<ExNode>) {
    patchBlock(weekId, blockId, (b) => ({
      ...b,
      exercises: b.exercises.map((e) => (e.id === exId ? { ...e, ...patch } : e))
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
            {weeks.map((w) => {
              const active = w.id === activeWeek?.id;
              return (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => setActiveWeekId(w.id)}
                  style={{
                    flex: "0 0 auto",
                    minWidth: 58,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 3,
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
                    style={{
                      fontSize: 14,
                      fontWeight: 600,
                      color: active ? "var(--accent)" : "var(--fg-primary)"
                    }}
                  >
                    W{w.weekIndex}
                  </span>
                  <span style={{ fontSize: 10, color: "var(--fg-tertiary)" }}>
                    {w.blocks.length} {w.blocks.length === 1 ? "day" : "days"}
                  </span>
                </button>
              );
            })}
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
          onAddExercise={(bid, name, libId) => addExercise(activeWeek.id, bid, name, libId)}
          onRemoveExercise={(bid, eid) => removeExercise(activeWeek.id, bid, eid)}
          onMoveExercise={(bid, eid, dir) => moveExercise(activeWeek.id, bid, eid, dir)}
          onPatchExercise={(bid, eid, patch) => patchExercise(activeWeek.id, bid, eid, patch)}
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
  onAddExercise,
  onRemoveExercise,
  onMoveExercise,
  onPatchExercise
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
  onAddExercise: (blockId: string, name: string, libId: string | null) => void;
  onRemoveExercise: (blockId: string, exId: string) => void;
  onMoveExercise: (blockId: string, exId: string, dir: -1 | 1) => void;
  onPatchExercise: (blockId: string, exId: string, patch: Partial<ExNode>) => void;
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
            onAddExercise={(name, libId) => onAddExercise(b.id, name, libId)}
            onRemoveExercise={(eid) => onRemoveExercise(b.id, eid)}
            onMoveExercise={(eid, dir) => onMoveExercise(b.id, eid, dir)}
            onPatchExercise={(eid, patch) => onPatchExercise(b.id, eid, patch)}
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
  onAddExercise,
  onRemoveExercise,
  onMoveExercise,
  onPatchExercise
}: {
  block: BlockNode;
  exerciseLib: LibRow[];
  onRemove: () => void;
  onSetDay: (dayIndex: number) => void;
  onRename: (name: string) => void;
  onAddExercise: (name: string, libId: string | null) => void;
  onRemoveExercise: (exId: string) => void;
  onMoveExercise: (exId: string, dir: -1 | 1) => void;
  onPatchExercise: (exId: string, patch: Partial<ExNode>) => void;
}) {
  const [open, setOpen] = useState(true);
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState("");
  const setCount = block.exercises.reduce((n, e) => n + e.sets, 0);

  function commitAdd() {
    const name = draft.trim();
    if (!name) return;
    const match = exerciseLib.find((x) => x.name.toLowerCase() === name.toLowerCase());
    onAddExercise(match ? match.name : name, match ? match.id : null);
    setDraft("");
    setAdding(false);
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

      {open && (
        <div style={{ padding: "0 10px 10px" }}>
          <div className="tab-num" style={{ fontSize: 11, color: "var(--fg-tertiary)", padding: "0 4px 8px" }}>
            {block.exercises.length} {block.exercises.length === 1 ? "exercise" : "exercises"} · {setCount} sets
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {block.exercises.map((ex, i) => (
              <ExerciseCard
                key={ex.id}
                ex={ex}
                first={i === 0}
                last={i === block.exercises.length - 1}
                onRemove={() => onRemoveExercise(ex.id)}
                onMove={(dir) => onMoveExercise(ex.id, dir)}
                onPatch={(patch) => onPatchExercise(ex.id, patch)}
              />
            ))}
          </div>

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

// ───────────────────────── exercise card ─────────────────────────

function ExerciseCard({
  ex,
  first,
  last,
  onRemove,
  onMove,
  onPatch
}: {
  ex: ExNode;
  first: boolean;
  last: boolean;
  onRemove: () => void;
  onMove: (dir: -1 | 1) => void;
  onPatch: (patch: Partial<ExNode>) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div style={{ background: "var(--bg-inset)", borderRadius: 10, overflow: "hidden" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 10px" }}>
        {/* reorder */}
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
            <div style={{ fontSize: 13.5, fontWeight: 500, letterSpacing: "-0.01em" }}>
              {ex.name}
            </div>
            <div className="tab-num" style={{ fontSize: 11, color: "var(--fg-tertiary)", marginTop: 1 }}>
              {summarize(ex)}
            </div>
          </div>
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
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <NumField
              label="Sets"
              value={String(ex.sets)}
              width={56}
              onChange={(v) => onPatch({ sets: clampInt(v, 1, 50, ex.sets) })}
            />
            <NumField
              label="Reps"
              value={String(ex.reps)}
              width={56}
              onChange={(v) => onPatch({ reps: clampInt(v, 1, 1000, ex.reps) })}
            />
            <NumField
              label="Load (kg)"
              value={ex.loadKg == null ? "" : String(ex.loadKg)}
              width={72}
              placeholder="—"
              onChange={(v) => onPatch({ loadKg: clampOpt(v, 0, 1000) })}
            />
            <NumField
              label="RPE"
              value={ex.rpe == null ? "" : String(ex.rpe)}
              width={56}
              placeholder="—"
              onChange={(v) => onPatch({ rpe: clampOpt(v, 1, 10) })}
            />
            <NumField
              label="Rest (s)"
              value={ex.restSec == null ? "" : String(ex.restSec)}
              width={68}
              placeholder="—"
              onChange={(v) => {
                const r = clampOpt(v, 0, 7200);
                onPatch({ restSec: r == null ? null : Math.round(r) });
              }}
            />
          </div>
          <div style={{ marginTop: 8 }}>
            <div style={fieldLabel}>Note to client</div>
            <textarea
              value={ex.notes ?? ""}
              onChange={(e) => onPatch({ notes: e.target.value })}
              placeholder="Cue, tempo, substitution… shown on the client's logger."
              rows={2}
              style={{
                ...fieldInput,
                width: "100%",
                resize: "vertical",
                minHeight: 36,
                lineHeight: 1.45
              }}
            />
          </div>
        </div>
      )}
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
        background: "var(--bg-inset)",
        color: "var(--accent)",
        fontFamily: "inherit",
        fontSize: 11.5,
        fontWeight: 600,
        borderRadius: 99,
        padding: "4px 10px",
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

function summarize(ex: ExNode): string {
  const parts = [`${ex.sets} × ${ex.reps}`];
  if (ex.loadKg != null) parts.push(`${ex.loadKg} kg`);
  if (ex.rpe != null) parts.push(`RPE ${ex.rpe}`);
  if (ex.restSec != null) parts.push(`${ex.restSec}s rest`);
  if (ex.notes && ex.notes.trim()) parts.push("note");
  return parts.join(" · ");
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
const fieldLabel: React.CSSProperties = {
  fontSize: 10.5,
  fontWeight: 600,
  color: "var(--fg-tertiary)",
  letterSpacing: 0,
  marginBottom: 4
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
