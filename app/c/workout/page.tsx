"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  IcCheck,
  IcChevL,
  IcClock,
  IcMessage,
  IcMinus,
  IcPause,
  IcPlay,
  IcPlus,
  IcRefresh,
  IcX
} from "@/lib/icons";

type SetData = {
  num: number;
  reps: number;
  load: number;
  rpe: number | "";
  done: boolean;
};

const DEFAULT_EXERCISE = "Walking lunge";

const INITIAL_SETS: SetData[] = [
  { num: 1, reps: 10, load: 20, rpe: 7, done: false },
  { num: 2, reps: 10, load: 20, rpe: 7, done: false },
  { num: 3, reps: 10, load: 20, rpe: "", done: false }
];

export default function ClientWorkout() {
  const router = useRouter();
  const [sets, setSets] = useState<SetData[]>(INITIAL_SETS);
  const [exerciseName, setExerciseName] = useState(DEFAULT_EXERCISE);
  const [restRunning, setRestRunning] = useState(true);
  const [restSeconds, setRestSeconds] = useState(78);
  const [savingIdx, setSavingIdx] = useState<number | null>(null);
  const [finishing, setFinishing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (restRunning) {
      tickRef.current = setInterval(() => {
        setRestSeconds((s) => (s > 0 ? s - 1 : 0));
      }, 1000);
    } else if (tickRef.current) {
      clearInterval(tickRef.current);
      tickRef.current = null;
    }
    return () => {
      if (tickRef.current) clearInterval(tickRef.current);
    };
  }, [restRunning]);

  async function persistSet(idx: number) {
    const s = sets[idx];
    setSavingIdx(idx);
    setError(null);
    try {
      const res = await fetch("/api/workout-logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          exerciseName,
          sets: 1,
          reps: Number(s.reps),
          loadKg: Number(s.load),
          rpe: s.rpe === "" ? null : Number(s.rpe)
        })
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Could not save set");
      }
    } catch {
      setError("Network error");
    } finally {
      setSavingIdx(null);
    }
  }

  function toggleDone(idx: number) {
    setSets((prev) => {
      const next = prev.map((s, i) =>
        i === idx
          ? { ...s, done: !s.done, rpe: !s.done && s.rpe === "" ? (7 as const) : s.rpe }
          : s
      );
      // Persist if newly marked done
      if (!prev[idx].done && next[idx].done) {
        // schedule write
        setTimeout(() => persistSet(idx), 0);
        setRestSeconds(90);
        setRestRunning(true);
      }
      return next;
    });
  }

  function updateSet(idx: number, patch: Partial<SetData>) {
    setSets((prev) => prev.map((s, i) => (i === idx ? { ...s, ...patch } : s)));
  }

  const activeIdx = sets.findIndex((s) => !s.done);
  const allDone = activeIdx === -1;

  async function finishSession() {
    setFinishing(true);
    setError(null);
    try {
      const res = await fetch("/api/workout-logs/finish", { method: "POST" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Could not close out the session");
        return;
      }
      router.push("/c");
      router.refresh();
    } catch {
      setError("Network error");
    } finally {
      setFinishing(false);
    }
  }

  return (
    <div style={{ paddingTop: 16 }}>
      <div style={{ padding: "0 16px 10px", display: "flex", alignItems: "center", gap: 8 }}>
        <Link
          href="/c"
          style={{
            width: 32, height: 32, borderRadius: 99,
            background: "var(--bg-inset)",
            display: "flex", alignItems: "center", justifyContent: "center",
            color: "inherit"
          }}
        >
          <IcChevL size={18} />
        </Link>
        <div style={{ flex: 1, textAlign: "center" }}>
          <div style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>Today&apos;s session</div>
          <div className="tab-num mono" style={{ fontSize: 14, fontWeight: 600 }}>
            {sets.filter((s) => s.done).length} / {sets.length} sets
          </div>
        </div>
        <div
          onClick={() => setRestRunning(!restRunning)}
          style={{
            width: 32, height: 32, borderRadius: 99,
            background: "var(--bg-inset)",
            display: "flex", alignItems: "center", justifyContent: "center",
            cursor: "pointer"
          }}
        >
          {restRunning ? <IcPause size={16} /> : <IcPlay size={16} />}
        </div>
      </div>

      <div style={{ padding: "0 20px 16px", display: "flex", gap: 4 }}>
        {sets.map((s, i) => (
          <div
            key={i}
            style={{
              flex: 1,
              height: 3,
              borderRadius: 99,
              background: s.done ? "var(--accent-primary)" : "var(--bg-inset)"
            }}
          />
        ))}
      </div>

      <div style={{ padding: "0 20px 16px" }}>
        <div style={{ fontSize: 11, color: "var(--fg-tertiary)", textTransform: "none", letterSpacing: 0, fontWeight: 500 }}>
          Exercise
        </div>
        <input
          value={exerciseName}
          onChange={(e) => setExerciseName(e.target.value)}
          style={{
            background: "transparent",
            border: "none",
            outline: "none",
            fontSize: 26,
            fontWeight: 600,
            letterSpacing: "-0.02em",
            marginTop: 4,
            color: "inherit",
            width: "100%",
            fontFamily: "inherit"
          }}
        />
        <div style={{ fontSize: 13, color: "var(--fg-secondary)" }}>
          Tap each set when done. We&apos;ll auto-save it.
        </div>
        <div style={{
          marginTop: 12, padding: "10px 12px",
          background: "var(--bg-inset)", borderRadius: 8,
          display: "flex", alignItems: "center", gap: 10,
          fontSize: 12, color: "var(--fg-secondary)"
        }}>
          <IcClock size={14} />
          <span>Tap the load or reps to edit before checking off.</span>
        </div>
      </div>

      <div style={{ padding: "0 16px 8px" }}>
        <div className="card" style={{ padding: "4px 14px" }}>
          {sets.map((s, i) => (
            <SetRow
              key={i}
              data={s}
              active={i === activeIdx}
              saving={savingIdx === i}
              onToggle={() => toggleDone(i)}
              onUpdate={(patch) => updateSet(i, patch)}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() =>
            setSets((prev) => [
              ...prev,
              { num: prev.length + 1, reps: prev[prev.length - 1]?.reps ?? 10, load: prev[prev.length - 1]?.load ?? 20, rpe: "", done: false }
            ])
          }
          style={{
            width: "100%",
            marginTop: 8,
            padding: 10,
            borderRadius: 10,
            background: "transparent",
            border: "1.5px dashed var(--border-default)",
            color: "var(--fg-secondary)",
            fontSize: 12,
            fontWeight: 500,
            cursor: "pointer"
          }}
        >
          + Add set
        </button>
      </div>

      <div style={{ padding: "10px 16px 12px" }}>
        <div style={{
          background: "var(--accent-primary)", color: "white",
          borderRadius: 12, padding: 14,
          display: "flex", alignItems: "center", justifyContent: "space-between"
        }}>
          <div>
            <div style={{ fontSize: 11, opacity: 0.7, textTransform: "none", letterSpacing: 0, fontWeight: 500 }}>
              {restRunning ? "Rest" : "Rest paused"}
            </div>
            <div className="tab-num mono" style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.02em", marginTop: 2 }}>
              {String(Math.floor(restSeconds / 60)).padStart(2, "0")}:{String(restSeconds % 60).padStart(2, "0")}
            </div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <CircleBtn onClick={() => setRestSeconds((s) => Math.max(0, s - 15))}><IcMinus size={14} /></CircleBtn>
            <CircleBtn onClick={() => setRestSeconds((s) => s + 15)}><IcPlus size={14} /></CircleBtn>
            <CircleBtn solid onClick={() => { setRestSeconds(0); setRestRunning(false); }}><IcCheck size={14} /></CircleBtn>
          </div>
        </div>
      </div>

      <div style={{ padding: "0 16px 14px", display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
        <SmallBtn icon={<IcRefresh size={16} />} onClick={() => setSets((prev) => prev.map((s) => ({ ...s, done: false })))}>Reset</SmallBtn>
        <SmallBtn icon={<IcX size={16} />} onClick={() => setSets((prev) => prev.slice(0, -1))}>Drop set</SmallBtn>
        <SmallBtn icon={<IcMessage size={16} />}>Note</SmallBtn>
      </div>

      {error && (
        <div style={{ padding: "0 16px 12px" }}>
          <div role="alert" style={{
            padding: "8px 12px",
            borderRadius: 8,
            background: "color-mix(in srgb, var(--status-risk) 14%, transparent)",
            color: "var(--status-risk)",
            fontSize: 12
          }}>{error}</div>
        </div>
      )}

      <div style={{ padding: "0 16px 16px" }}>
        <button
          type="button"
          onClick={finishSession}
          disabled={finishing}
          className="btn btn-primary"
          style={{
            width: "100%",
            padding: 14,
            justifyContent: "center",
            opacity: finishing ? 0.7 : 1,
            background: allDone ? undefined : "var(--bg-inset)",
            color: allDone ? undefined : "var(--fg-secondary)"
          }}
        >
          {finishing ? "Saving…" : allDone ? "Finish session" : `Finish session (${sets.filter((s) => s.done).length}/${sets.length} sets logged)`}
        </button>
      </div>

      <div style={{ padding: "0 16px 16px" }}>
        <Link
          href="/c/workout/history"
          style={{
            display: "block",
            textAlign: "center",
            fontSize: 12,
            color: "var(--accent-primary)",
            fontWeight: 500,
            textDecoration: "none"
          }}
        >
          View workout history →
        </Link>
      </div>

      <div style={{ height: 80 }} />
    </div>
  );
}

function SetRow({
  data,
  active,
  saving,
  onToggle,
  onUpdate
}: {
  data: SetData;
  active: boolean;
  saving: boolean;
  onToggle: () => void;
  onUpdate: (patch: Partial<SetData>) => void;
}) {
  const { num, reps, load, rpe, done } = data;
  return (
    <div
      className={`set-row ${done ? "done" : ""}`}
      style={
        active
          ? { background: "rgba(42,111,107,0.04)", borderRadius: 8, paddingLeft: 8, paddingRight: 8 }
          : {}
      }
    >
      <div className="num">{num}</div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <input
          type="number"
          value={reps}
          onChange={(e) => onUpdate({ reps: Number(e.target.value) || 0 })}
          disabled={done}
          className="field"
          style={{
            background: "transparent",
            border: "none",
            outline: "none",
            width: 36,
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
            value={load}
            onChange={(e) => onUpdate({ load: Number(e.target.value) || 0 })}
            disabled={done}
            style={{
              background: "transparent",
              border: "none",
              outline: "none",
              width: 44,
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
          value={rpe === "" ? "" : rpe}
          onChange={(e) => onUpdate({ rpe: e.target.value === "" ? "" : Number(e.target.value) })}
          disabled={done}
          placeholder="-"
          className="field"
          style={{
            background: "transparent",
            border: "none",
            outline: "none",
            width: 36,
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
          style={saving ? { opacity: 0.6 } : undefined}
        >
          {done && <IcCheck size={16} />}
        </div>
      </div>
    </div>
  );
}

function CircleBtn({ children, solid, onClick }: { children: ReactNode; solid?: boolean; onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        width: 34, height: 34, borderRadius: 99,
        background: solid ? "white" : "rgba(255,255,255,0.15)",
        color: solid ? "var(--accent-primary)" : "white",
        display: "flex", alignItems: "center", justifyContent: "center",
        cursor: "pointer", border: "none"
      }}
    >
      {children}
    </button>
  );
}

function SmallBtn({ icon, children, onClick }: { icon: ReactNode; children: ReactNode; onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        padding: "10px 8px",
        background: "var(--bg-surface)",
        border: "1px solid var(--border-subtle)",
        borderRadius: 8,
        display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
        fontSize: 11, color: "var(--fg-secondary)", fontWeight: 500,
        cursor: "pointer"
      }}
    >
      {icon}
      {children}
    </button>
  );
}
