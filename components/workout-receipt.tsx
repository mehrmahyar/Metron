"use client";

// Post-session receipt. Calm by design: one discipline-aware hero line ONLY
// when something measurable was earned (a top set that beat the ghost),
// otherwise a neutral acknowledgement. A couple of quiet evidence rows, one
// way out. No badges, no confetti, no risk-red — restraint is the brand.

import { IcCheck } from "@/lib/icons";

export type LoggedSet = {
  reps: number;
  load: number;
  rpe: number | null;
};

export type ReceiptExercise = {
  name: string;
  // Sets the client actually logged this session.
  logged: LoggedSet[];
  // The ghost we compared against (most recent prior log), if any.
  ghost: { sets: number; reps: number; loadKg: number; rpe: number | null } | null;
};

// The session-noun varies by discipline so copy doesn't read strength-only.
const SESSION_NOUN: Record<string, string> = {
  strength: "Session",
  running: "Run",
  cycling: "Ride",
  hyrox: "Session",
  functional: "Session",
  team: "Session",
  general: "Session"
};

function topSet(sets: LoggedSet[]): LoggedSet | null {
  if (sets.length === 0) return null;
  return sets.reduce((best, s) => (s.load > best.load ? s : best), sets[0]);
}

function volume(sets: LoggedSet[]): number {
  return sets.reduce((sum, s) => sum + s.reps * s.load, 0);
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

export function WorkoutReceipt({
  exercises,
  disciplineId,
  blockName,
  onDone
}: {
  exercises: ReceiptExercise[];
  disciplineId: string | null;
  blockName: string;
  onDone: () => void;
}) {
  const noun = SESSION_NOUN[disciplineId ?? "general"] ?? "Session";

  const loggedSets = exercises.reduce((n, e) => n + e.logged.length, 0);

  // Earned hero: the single largest top-set improvement over a ghost, in kg.
  let bestGain = 0;
  let bestGainName = "";
  for (const e of exercises) {
    const ts = topSet(e.logged);
    if (!ts || !e.ghost) continue;
    const gain = ts.load - e.ghost.loadKg;
    if (gain > bestGain) {
      bestGain = gain;
      bestGainName = e.name;
    }
  }

  // Total volume vs last time — only when every logged exercise had a ghost,
  // so the comparison is honest (no partial-credit inflation).
  const allHaveGhost = exercises.length > 0 && exercises.every((e) => e.ghost != null);
  const totalVolume = exercises.reduce((sum, e) => sum + volume(e.logged), 0);
  const lastVolume = allHaveGhost
    ? exercises.reduce(
        (sum, e) => sum + (e.ghost ? e.ghost.sets * e.ghost.reps * e.ghost.loadKg : 0),
        0
      )
    : null;
  const volumeDelta = lastVolume != null ? totalVolume - lastVolume : null;

  const heroLine =
    bestGain > 0
      ? `Top set +${round1(bestGain)} kg over last time`
      : `${noun} logged`;
  const heroSub =
    bestGain > 0 ? bestGainName : "Your coach can see it now.";

  const rows: Array<{ label: string; value: string }> = [];
  rows.push({
    label: "Sets completed",
    value: `${loggedSets}`
  });
  if (totalVolume > 0) {
    rows.push({
      label: "Total volume",
      value:
        volumeDelta != null
          ? `${formatVol(totalVolume)} kg · ${volumeDelta >= 0 ? "+" : ""}${formatVol(
              volumeDelta
            )} vs last`
          : `${formatVol(totalVolume)} kg`
    });
  }

  return (
    <div
      className="fade"
      style={{
        // Fixed to the viewport (the shell sets no transform containing block),
        // so this full-screen takeover covers the visible area — not the tall,
        // scrollable logger content it's mounted inside. Above the bottom nav.
        position: "fixed",
        inset: 0,
        background: "var(--bg-base)",
        display: "flex",
        flexDirection: "column",
        zIndex: 1000
      }}
    >
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          padding: "0 28px",
          gap: 28
        }}
      >
        <div className="scaleIn" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: "var(--r-pill)",
              background: "var(--accent-soft)",
              color: "var(--accent)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }}
          >
            <IcCheck size={30} />
          </div>
          <div style={{ textAlign: "center" }}>
            <div
              style={{
                fontSize: 23,
                fontWeight: 700,
                letterSpacing: "-0.03em",
                lineHeight: 1.2
              }}
            >
              {heroLine}
            </div>
            <div style={{ fontSize: 13, color: "var(--fg-secondary)", marginTop: 6 }}>
              {heroSub}
            </div>
          </div>
        </div>

        <div
          style={{
            width: "100%",
            maxWidth: 320,
            background: "var(--bg-surface)",
            border: "1px solid var(--border-subtle)",
            borderRadius: "var(--r-md)",
            boxShadow: "var(--sh-xs)",
            overflow: "hidden"
          }}
        >
          <div
            style={{
              padding: "11px 14px",
              fontSize: 11,
              color: "var(--fg-tertiary)",
              fontWeight: 500,
              borderBottom: "1px solid var(--border-subtle)"
            }}
          >
            {blockName}
          </div>
          {rows.map((r, i) => (
            <div
              key={r.label}
              style={{
                display: "flex",
                alignItems: "baseline",
                justifyContent: "space-between",
                padding: "12px 14px",
                borderBottom: i < rows.length - 1 ? "1px solid var(--border-subtle)" : "none"
              }}
            >
              <span style={{ fontSize: 13, color: "var(--fg-secondary)" }}>{r.label}</span>
              <span
                className="tab-num mono"
                style={{ fontSize: 14, fontWeight: 600, color: "var(--fg-primary)" }}
              >
                {r.value}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div style={{ padding: "0 20px 28px" }}>
        <button
          type="button"
          onClick={onDone}
          className="btn btn-primary"
          style={{ width: "100%", padding: 14, justifyContent: "center" }}
        >
          Done
        </button>
      </div>
    </div>
  );
}

function formatVol(n: number): string {
  const rounded = Math.round(n);
  return rounded.toLocaleString();
}
