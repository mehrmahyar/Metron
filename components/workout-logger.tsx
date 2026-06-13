"use client";

// Client workout logger. Renders the session the coach actually assigned for
// today (resolved server-side via getTodaysSession), or — when there's no
// active program — a freeform single-exercise log so data still flows on day
// one. Calm + fast: each set is prefilled from the prescription; the client
// edits what changed and taps done. On finish we POST every logged exercise
// to /api/workout-logs WITH the program linkage so the log attributes to the
// program and feeds the analytics engine, then show a quiet receipt.

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { IcCheck, IcChevL, IcClock, IcRefresh } from "@/lib/icons";
import type { TodaysSession, TodaysSessionExercise } from "@/lib/types";
import { WorkoutReceipt, type ReceiptExercise } from "@/components/workout-receipt";

type SetEntry = {
  reps: number;
  load: number;
  rpe: number | "";
  done: boolean;
};

type ExerciseState = {
  sets: SetEntry[];
};

const WEEKDAY = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function seedSets(ex: TodaysSessionExercise): SetEntry[] {
  const count = Math.max(1, ex.sets);
  return Array.from({ length: count }, () => ({
    reps: ex.reps ?? 0,
    load: ex.loadKg ?? 0,
    rpe: ex.rpe ?? "",
    done: false
  }));
}

function fmtGhostDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric" });
  } catch {
    return "";
  }
}

export function WorkoutLogger({ session }: { session: TodaysSession | null }) {
  if (!session) return <FreeformLogger />;
  return <PrescribedLogger session={session} />;
}

// ──────────────────────────── Prescribed session ────────────────────────────

function PrescribedLogger({ session }: { session: TodaysSession }) {
  const router = useRouter();
  const [state, setState] = useState<ExerciseState[]>(() =>
    session.exercises.map((ex) => ({ sets: seedSets(ex) }))
  );
  const [finishing, setFinishing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<ReceiptExercise[] | null>(null);

  function updateSet(exIdx: number, setIdx: number, patch: Partial<SetEntry>) {
    setState((prev) =>
      prev.map((ex, i) =>
        i === exIdx
          ? { sets: ex.sets.map((s, j) => (j === setIdx ? { ...s, ...patch } : s)) }
          : ex
      )
    );
  }

  function toggleDone(exIdx: number, setIdx: number) {
    setState((prev) =>
      prev.map((ex, i) =>
        i === exIdx
          ? {
              sets: ex.sets.map((s, j) =>
                j === setIdx ? { ...s, done: !s.done } : s
              )
            }
          : ex
      )
    );
  }

  function addSet(exIdx: number) {
    setState((prev) =>
      prev.map((ex, i) => {
        if (i !== exIdx) return ex;
        const last = ex.sets[ex.sets.length - 1];
        return {
          sets: [
            ...ex.sets,
            { reps: last?.reps ?? 0, load: last?.load ?? 0, rpe: "", done: false }
          ]
        };
      })
    );
  }

  // Prefill every set of an exercise from its last-performance ghost.
  function useLast(exIdx: number, ex: TodaysSessionExercise) {
    const g = ex.lastPerformance;
    if (!g) return;
    setState((prev) =>
      prev.map((row, i) =>
        i === exIdx
          ? {
              sets: row.sets.map((s) =>
                s.done ? s : { reps: g.reps, load: g.loadKg, rpe: g.rpe ?? "", done: false }
              )
            }
          : row
      )
    );
  }

  const totalSets = state.reduce((n, ex) => n + ex.sets.length, 0);
  const doneSets = state.reduce(
    (n, ex) => n + ex.sets.filter((s) => s.done).length,
    0
  );

  async function finishSession() {
    setFinishing(true);
    setError(null);

    // Collect the sets the client actually marked done, per exercise.
    const toLog: { ex: TodaysSessionExercise; sets: SetEntry[] }[] = session.exercises
      .map((ex, i) => ({ ex, sets: state[i].sets.filter((s) => s.done) }))
      .filter((row) => row.sets.length > 0);

    try {
      // One WorkoutLog per logged exercise. Aggregate the done sets into a
      // single row (sets = count, reps/load = the top set) and carry the
      // program linkage so the engine can attribute it.
      for (const { ex, sets } of toLog) {
        const top = sets.reduce((b, s) => (s.load > b.load ? s : b), sets[0]);
        const res = await fetch("/api/workout-logs", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            exerciseName: ex.name,
            sets: sets.length,
            reps: Number(top.reps),
            loadKg: Number(top.load),
            rpe: top.rpe === "" ? null : Number(top.rpe),
            programAssignmentId: session.assignmentId,
            weekIndex: session.weekIndex,
            dayIndex: session.dayIndex,
            blockIndex: 0
          })
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          setError(data.error || "Could not save the session");
          setFinishing(false);
          return;
        }
      }

      // Close out the session: bumps completion + triggers pillar recompute.
      await fetch("/api/workout-logs/finish", { method: "POST" }).catch(() => {});

      // Build the receipt from the just-logged sets.
      const receiptData: ReceiptExercise[] = toLog.map(({ ex, sets }) => ({
        name: ex.name,
        logged: sets.map((s) => ({
          reps: Number(s.reps),
          load: Number(s.load),
          rpe: s.rpe === "" ? null : Number(s.rpe)
        })),
        ghost: ex.lastPerformance
          ? {
              sets: ex.lastPerformance.sets,
              reps: ex.lastPerformance.reps,
              loadKg: ex.lastPerformance.loadKg,
              rpe: ex.lastPerformance.rpe
            }
          : null
      }));
      setReceipt(receiptData);
    } catch {
      setError("Network error — your last sets are still here, try again.");
      setFinishing(false);
    }
  }

  function closeReceipt() {
    router.push("/c");
    router.refresh();
  }

  const upcomingLabel = session.isToday
    ? "Today"
    : `Upcoming · ${WEEKDAY[session.dayIndex] ?? ""}`;

  return (
    <div style={{ position: "relative", minHeight: "100%", paddingTop: 16 }}>
      <div style={{ padding: "0 16px 10px", display: "flex", alignItems: "center", gap: 8 }}>
        <Link
          href="/c"
          aria-label="Back"
          style={{
            width: 32,
            height: 32,
            borderRadius: 99,
            background: "var(--bg-inset)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "inherit"
          }}
        >
          <IcChevL size={18} />
        </Link>
        <div style={{ flex: 1, textAlign: "center" }}>
          <div style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>{session.programName}</div>
          <div className="tab-num mono" style={{ fontSize: 14, fontWeight: 600 }}>
            {doneSets} / {totalSets} sets
          </div>
        </div>
        <div style={{ width: 32 }} />
      </div>

      {/* Block header */}
      <div style={{ padding: "0 20px 14px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              padding: "3px 9px",
              borderRadius: "var(--r-pill)",
              background: session.isToday ? "var(--accent-soft)" : "var(--bg-inset)",
              color: session.isToday ? "var(--accent-ink)" : "var(--fg-secondary)",
              fontSize: 11,
              fontWeight: 600,
              letterSpacing: 0
            }}
          >
            {upcomingLabel}
          </span>
          <span style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>{session.weekName}</span>
        </div>
        <div style={{ fontSize: 26, fontWeight: 700, letterSpacing: "-0.03em" }}>
          {session.blockName}
        </div>
        {!session.isToday && (
          <div style={{ fontSize: 12.5, color: "var(--fg-secondary)", marginTop: 4 }}>
            Today is a rest day — this is your next session. Log it early if you like.
          </div>
        )}
      </div>

      {/* Exercise cards */}
      <div style={{ padding: "0 16px", display: "flex", flexDirection: "column", gap: 12 }}>
        {session.exercises.map((ex, i) => (
          <ExerciseCard
            key={ex.id}
            exercise={ex}
            sets={state[i].sets}
            onUpdateSet={(setIdx, patch) => updateSet(i, setIdx, patch)}
            onToggle={(setIdx) => toggleDone(i, setIdx)}
            onAddSet={() => addSet(i)}
            onUseLast={() => useLast(i, ex)}
          />
        ))}
      </div>

      {error && (
        <div style={{ padding: "14px 16px 0" }}>
          <div
            role="alert"
            style={{
              padding: "9px 12px",
              borderRadius: "var(--r-sm)",
              background: "var(--warn-soft)",
              color: "var(--warn-ink)",
              fontSize: 12.5
            }}
          >
            {error}
          </div>
        </div>
      )}

      <div style={{ padding: "16px 16px 0" }}>
        <button
          type="button"
          onClick={finishSession}
          disabled={finishing || doneSets === 0}
          className="btn btn-primary"
          style={{
            width: "100%",
            padding: 14,
            justifyContent: "center",
            opacity: finishing ? 0.7 : 1,
            background: doneSets === 0 ? "var(--bg-inset)" : undefined,
            color: doneSets === 0 ? "var(--fg-tertiary)" : undefined,
            boxShadow: doneSets === 0 ? "none" : undefined
          }}
        >
          {finishing
            ? "Saving…"
            : doneSets === 0
            ? "Mark a set done to finish"
            : `Finish session (${doneSets} ${doneSets === 1 ? "set" : "sets"})`}
        </button>
      </div>

      <div style={{ padding: "14px 16px 0" }}>
        <Link
          href="/c/workout/history"
          style={{
            display: "block",
            textAlign: "center",
            fontSize: 12,
            color: "var(--accent)",
            fontWeight: 500,
            textDecoration: "none"
          }}
        >
          View workout history →
        </Link>
      </div>

      <div style={{ height: 80 }} />

      {receipt && (
        <WorkoutReceipt
          exercises={receipt}
          disciplineId={session.disciplineId}
          blockName={session.blockName}
          onDone={closeReceipt}
        />
      )}
    </div>
  );
}

// ──────────────────────────── Exercise card ────────────────────────────

function ExerciseCard({
  exercise,
  sets,
  onUpdateSet,
  onToggle,
  onAddSet,
  onUseLast
}: {
  exercise: TodaysSessionExercise;
  sets: SetEntry[];
  onUpdateSet: (setIdx: number, patch: Partial<SetEntry>) => void;
  onToggle: (setIdx: number) => void;
  onAddSet: () => void;
  onUseLast: () => void;
}) {
  const prescription = useMemo(() => {
    const parts: string[] = [`${exercise.sets} × ${exercise.reps}`];
    if (exercise.loadKg != null) parts.push(`@ ${exercise.loadKg} kg`);
    if (exercise.rpe != null) parts.push(`RPE ${exercise.rpe}`);
    return parts.join(" · ");
  }, [exercise.sets, exercise.reps, exercise.loadKg, exercise.rpe]);

  const g = exercise.lastPerformance;
  const ghostLine = g
    ? `Last time: ${g.loadKg} kg × ${g.reps}${g.rpe != null ? ` @RPE ${g.rpe}` : ""} · ${fmtGhostDate(
        g.completedAt
      )}`
    : null;

  return (
    <div
      style={{
        background: "var(--bg-surface)",
        border: "1px solid var(--border-subtle)",
        borderRadius: "var(--r-lg)",
        boxShadow: "var(--sh-xs)",
        overflow: "hidden"
      }}
    >
      <div style={{ padding: "14px 14px 10px" }}>
        <div style={{ fontSize: 17, fontWeight: 600, letterSpacing: "-0.02em" }}>
          {exercise.name}
        </div>
        <div style={{ fontSize: 12.5, color: "var(--fg-secondary)", marginTop: 3 }}>
          {prescription}
        </div>

        {exercise.notes && (
          <div
            style={{
              marginTop: 10,
              padding: "9px 11px",
              background: "var(--accent-soft)",
              color: "var(--accent-ink)",
              borderRadius: "var(--r-sm)",
              fontSize: 12.5,
              lineHeight: 1.5
            }}
          >
            {exercise.notes}
          </div>
        )}

        {ghostLine && (
          <div
            style={{
              marginTop: 10,
              display: "flex",
              alignItems: "center",
              gap: 8,
              flexWrap: "wrap"
            }}
          >
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                fontSize: 11.5,
                color: "var(--fg-tertiary)"
              }}
            >
              <IcClock size={13} />
              {ghostLine}
            </span>
            <button
              type="button"
              onClick={onUseLast}
              style={{
                border: "none",
                background: "var(--bg-inset)",
                color: "var(--accent)",
                fontSize: 11.5,
                fontWeight: 600,
                padding: "4px 10px",
                borderRadius: "var(--r-pill)",
                cursor: "pointer",
                fontFamily: "inherit",
                display: "inline-flex",
                alignItems: "center",
                gap: 4
              }}
            >
              <IcRefresh size={12} />
              Use last
            </button>
          </div>
        )}
      </div>

      <div style={{ padding: "0 14px 4px" }}>
        {sets.map((s, j) => (
          <SetRow
            key={j}
            num={j + 1}
            data={s}
            onUpdate={(patch) => onUpdateSet(j, patch)}
            onToggle={() => onToggle(j)}
          />
        ))}
      </div>

      <div style={{ padding: "4px 14px 14px" }}>
        <button
          type="button"
          onClick={onAddSet}
          style={{
            width: "100%",
            padding: 9,
            borderRadius: "var(--r-sm)",
            background: "transparent",
            border: "1.5px dashed var(--border-default)",
            color: "var(--fg-secondary)",
            fontSize: 12,
            fontWeight: 500,
            cursor: "pointer",
            fontFamily: "inherit"
          }}
        >
          + Add set
        </button>
      </div>
    </div>
  );
}

// ──────────────────────────── Set row ────────────────────────────

function SetRow({
  num,
  data,
  onUpdate,
  onToggle
}: {
  num: number;
  data: SetEntry;
  onUpdate: (patch: Partial<SetEntry>) => void;
  onToggle: () => void;
}) {
  const { reps, load, rpe, done } = data;
  return (
    <div className={`set-row ${done ? "done" : ""}`}>
      <div className="num">{num}</div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <input
          type="number"
          inputMode="numeric"
          value={reps}
          onChange={(e) => onUpdate({ reps: Number(e.target.value) || 0 })}
          disabled={done}
          className="field"
          style={{
            background: "transparent",
            border: "none",
            outline: "none",
            width: 40,
            color: "inherit",
            fontFamily: "inherit"
          }}
        />
        <span className="field-sub">reps</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div className="field" style={{ display: "flex", alignItems: "baseline" }}>
          <input
            type="number"
            inputMode="decimal"
            value={load}
            onChange={(e) => onUpdate({ load: Number(e.target.value) || 0 })}
            disabled={done}
            style={{
              background: "transparent",
              border: "none",
              outline: "none",
              width: 46,
              color: "inherit",
              fontFamily: "inherit",
              fontSize: "inherit",
              fontWeight: "inherit"
            }}
          />
          <span style={{ fontSize: 10, color: "var(--fg-tertiary)", marginLeft: 2 }}>kg</span>
        </div>
        <span className="field-sub">load</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <input
          type="number"
          inputMode="numeric"
          value={rpe === "" ? "" : rpe}
          onChange={(e) => onUpdate({ rpe: e.target.value === "" ? "" : Number(e.target.value) })}
          disabled={done}
          placeholder="–"
          className="field"
          style={{
            background: "transparent",
            border: "none",
            outline: "none",
            width: 38,
            color: rpe === "" ? "var(--fg-tertiary)" : "inherit",
            fontFamily: "inherit"
          }}
        />
        <span className="field-sub">rpe</span>
      </div>
      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <div
          className={`tap-circle ${done ? "done" : ""}`}
          onClick={onToggle}
          role="checkbox"
          aria-checked={done}
          aria-label={`Mark set ${num} done`}
        >
          {done && <IcCheck size={16} />}
        </div>
      </div>
    </div>
  );
}

// ──────────────────────────── Freeform (no program) ────────────────────────────

// Day-one fallback: no active assignment yet. We still let the client log a
// single exercise so data flows immediately and the engine has something to
// work with the moment a program lands.

function FreeformLogger() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [sets, setSets] = useState<SetEntry[]>([
    { reps: 8, load: 0, rpe: "", done: false }
  ]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function updateSet(idx: number, patch: Partial<SetEntry>) {
    setSets((prev) => prev.map((s, i) => (i === idx ? { ...s, ...patch } : s)));
  }
  function toggleDone(idx: number) {
    setSets((prev) => prev.map((s, i) => (i === idx ? { ...s, done: !s.done } : s)));
  }

  const doneSets = sets.filter((s) => s.done);

  async function save() {
    if (!name.trim()) {
      setError("Give the exercise a name first.");
      return;
    }
    if (doneSets.length === 0) {
      setError("Mark at least one set done.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const top = doneSets.reduce((b, s) => (s.load > b.load ? s : b), doneSets[0]);
      const res = await fetch("/api/workout-logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          exerciseName: name.trim(),
          sets: doneSets.length,
          reps: Number(top.reps),
          loadKg: Number(top.load),
          rpe: top.rpe === "" ? null : Number(top.rpe)
        })
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Could not save");
        setSaving(false);
        return;
      }
      router.push("/c");
      router.refresh();
    } catch {
      setError("Network error");
      setSaving(false);
    }
  }

  return (
    <div style={{ paddingTop: 16 }}>
      <div style={{ padding: "0 16px 10px", display: "flex", alignItems: "center", gap: 8 }}>
        <Link
          href="/c"
          aria-label="Back"
          style={{
            width: 32,
            height: 32,
            borderRadius: 99,
            background: "var(--bg-inset)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "inherit"
          }}
        >
          <IcChevL size={18} />
        </Link>
        <div style={{ flex: 1, textAlign: "center", fontSize: 11, color: "var(--fg-tertiary)" }}>
          Log a session
        </div>
        <div style={{ width: 32 }} />
      </div>

      <div style={{ padding: "0 20px 16px" }}>
        <div
          style={{
            padding: "16px 16px 18px",
            borderRadius: "var(--r-lg)",
            border: "1px solid var(--border-subtle)",
            background: "var(--bg-tint)"
          }}
        >
          <div style={{ fontSize: 17, fontWeight: 700, letterSpacing: "-0.02em" }}>
            No program assigned yet
          </div>
          <div style={{ fontSize: 13, color: "var(--fg-secondary)", marginTop: 5, lineHeight: 1.5 }}>
            Your coach is building it. You can still log anything you train today — it
            will be waiting for them.
          </div>
        </div>
      </div>

      <div style={{ padding: "0 16px 12px" }}>
        <div
          style={{
            background: "var(--bg-surface)",
            border: "1px solid var(--border-subtle)",
            borderRadius: "var(--r-lg)",
            boxShadow: "var(--sh-xs)",
            overflow: "hidden"
          }}
        >
          <div style={{ padding: "14px 14px 8px" }}>
            <div style={{ fontSize: 11, color: "var(--fg-tertiary)", fontWeight: 500 }}>Exercise</div>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Back squat"
              style={{
                background: "transparent",
                border: "none",
                outline: "none",
                fontSize: 20,
                fontWeight: 600,
                letterSpacing: "-0.02em",
                marginTop: 4,
                color: "inherit",
                width: "100%",
                fontFamily: "inherit"
              }}
            />
          </div>
          <div style={{ padding: "0 14px 4px" }}>
            {sets.map((s, j) => (
              <SetRow
                key={j}
                num={j + 1}
                data={s}
                onUpdate={(patch) => updateSet(j, patch)}
                onToggle={() => toggleDone(j)}
              />
            ))}
          </div>
          <div style={{ padding: "4px 14px 14px" }}>
            <button
              type="button"
              onClick={() =>
                setSets((prev) => [
                  ...prev,
                  {
                    reps: prev[prev.length - 1]?.reps ?? 8,
                    load: prev[prev.length - 1]?.load ?? 0,
                    rpe: "",
                    done: false
                  }
                ])
              }
              style={{
                width: "100%",
                padding: 9,
                borderRadius: "var(--r-sm)",
                background: "transparent",
                border: "1.5px dashed var(--border-default)",
                color: "var(--fg-secondary)",
                fontSize: 12,
                fontWeight: 500,
                cursor: "pointer",
                fontFamily: "inherit"
              }}
            >
              + Add set
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div style={{ padding: "0 16px 12px" }}>
          <div
            role="alert"
            style={{
              padding: "9px 12px",
              borderRadius: "var(--r-sm)",
              background: "var(--warn-soft)",
              color: "var(--warn-ink)",
              fontSize: 12.5
            }}
          >
            {error}
          </div>
        </div>
      )}

      <div style={{ padding: "0 16px 16px" }}>
        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="btn btn-primary"
          style={{ width: "100%", padding: 14, justifyContent: "center", opacity: saving ? 0.7 : 1 }}
        >
          {saving ? "Saving…" : "Log session"}
        </button>
      </div>

      <div style={{ height: 80 }} />
    </div>
  );
}
