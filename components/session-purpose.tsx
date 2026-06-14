"use client";

// Session purpose intro — a calm, motivating frame at the top of the logger,
// before the work begins. It answers "why am I doing today" once, instead of
// nagging per set.
//
//   • If the coach wrote a session `focus` cue, that LEADS (their voice).
//   • Otherwise we synthesize a short "what today builds" line from the
//     dominant exercises via the deterministic adaptation resolver.
//   • Either way we show up to three quiet "Today builds" chips — the distinct
//     adaptations across the session — so the shape of the work is legible.
//
// Restraint, matched to the receipt: one tint panel, no badges, no hype, no
// countdown. It motivates by explaining.

import { resolveAdaptation, type AdaptationNote } from "@/lib/content/adaptations";
import type { TodaysSessionExercise } from "@/lib/types";

export type SessionPurposeProps = {
  // Coach session-level cue (ProgramBlock.focus). When present, it leads.
  focus: string | null;
  disciplineId: string | null;
  exercises: TodaysSessionExercise[];
};

// Resolve one note per exercise (the resolver is total, never null).
function notesFor(
  exercises: TodaysSessionExercise[],
  disciplineId: string | null
): AdaptationNote[] {
  return exercises.map((ex) =>
    resolveAdaptation({
      exerciseName: ex.name,
      disciplineId,
      scheme: ex.scheme,
      reps: ex.reps,
      repsMax: ex.repsMax,
      loadMode: ex.loadMode
    })
  );
}

// The first clause of an adaptation noun phrase — keeps a chip to one or two words.
function chipLabel(note: AdaptationNote): string {
  return note.adaptation.split(/\s*[&/,(]\s*/)[0].trim();
}

// Distinct, specific adaptations across the session, most-frequent first, capped
// at three. We drop the generic fallback so chips only ever read as real intent.
function buildChips(notes: AdaptationNote[]): string[] {
  const counts = new Map<string, { label: string; n: number; firstSeen: number }>();
  notes.forEach((note, i) => {
    if (note.key === "general-effort") return;
    const existing = counts.get(note.key);
    if (existing) existing.n += 1;
    else counts.set(note.key, { label: chipLabel(note), n: 1, firstSeen: i });
  });
  return [...counts.values()]
    .sort((a, b) => b.n - a.n || a.firstSeen - b.firstSeen)
    .slice(0, 3)
    .map((c) => c.label);
}

// When the coach left no focus, synthesize a calm one-liner from the dominant
// (most-frequent specific) adaptation's client cue.
function synthesizedLine(notes: AdaptationNote[]): string | null {
  const counts = new Map<string, { note: AdaptationNote; n: number; firstSeen: number }>();
  notes.forEach((note, i) => {
    if (note.key === "general-effort") return;
    const existing = counts.get(note.key);
    if (existing) existing.n += 1;
    else counts.set(note.key, { note, n: 1, firstSeen: i });
  });
  const ranked = [...counts.values()].sort(
    (a, b) => b.n - a.n || a.firstSeen - b.firstSeen
  );
  return ranked[0]?.note.clientCue ?? null;
}

export function SessionPurpose({ focus, disciplineId, exercises }: SessionPurposeProps) {
  const coachFocus = focus?.trim() || null;
  const notes = notesFor(exercises, disciplineId);
  const chips = buildChips(notes);
  const synth = coachFocus ? null : synthesizedLine(notes);

  // Nothing earned to say → render nothing.
  if (!coachFocus && !synth) return null;

  const label = coachFocus ? "What today builds" : "Why today";
  const line = coachFocus ?? synth!;

  return (
    <div style={{ padding: "0 16px 14px" }}>
      <div
        style={{
          padding: "13px 15px 14px",
          borderRadius: "var(--r-lg)",
          background: "var(--bg-tint)",
          border: "1px solid var(--border-subtle)"
        }}
      >
        <div
          style={{
            fontSize: 10.5,
            fontWeight: 600,
            color: "var(--accent-ink)",
            letterSpacing: 0,
            marginBottom: 5
          }}
        >
          {label}
        </div>
        <div style={{ fontSize: 14.5, color: "var(--fg-primary)", lineHeight: 1.5, fontWeight: 500 }}>
          {line}
        </div>

        {chips.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 11 }}>
            {chips.map((c) => (
              <span
                key={c}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  padding: "3px 9px",
                  borderRadius: "var(--r-pill)",
                  background: "var(--bg-surface)",
                  border: "1px solid var(--border-subtle)",
                  color: "var(--fg-secondary)",
                  fontSize: 11,
                  fontWeight: 500,
                  letterSpacing: 0
                }}
              >
                {c}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
