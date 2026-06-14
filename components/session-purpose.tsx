"use client";

// Session purpose intro — a calm "what today builds" frame at the top of the
// logger, before the work begins. It answers "why am I doing today" once, at a
// glance, instead of nagging per set.
//
//   • Eyebrow is always "What today builds" — the chips read as "builds"
//     regardless of source.
//   • If the coach wrote a session `focus` cue, it LEADS as one short line
//     (their voice), verbatim.
//   • Then a row of the top 2-4 DISTINCT benefit chips for the session — derived
//     by resolving each exercise and mapping its note to a benefit category
//     (deduped by category, ranked by frequency then first appearance).
//   • If there's no focus AND no specific chips (everything resolved to the
//     fallback), one fixed reassurance line stands in — the only place the
//     general "it counts" sentence survives.
//
// Restraint, matched to the receipt: one tint panel, no badges, no hype, no
// countdown. It motivates by explaining. The prose sentence is gone — the
// categories are the message (six of the ten are invisible-by-nature, so an
// injury/engine day reassures at a glance).

import { resolveAdaptation, type AdaptationNote } from "@/lib/content/adaptations";
import {
  categoryForKey,
  type BenefitCategory,
} from "@/lib/content/benefit-categories";
import { BenefitChip } from "@/components/benefit-chip";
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

// The session's top 2-4 DISTINCT benefit categories. Two different hypertrophy
// notes collapse to one "Muscle size" chip — dedupe is by category, not note
// key, which is the whole point. Ranked by frequency, then first appearance.
// The generic fallback is suppressed (its key maps to null).
function buildCategories(notes: AdaptationNote[]): BenefitCategory[] {
  const counts = new Map<
    string,
    { category: BenefitCategory; n: number; firstSeen: number }
  >();
  notes.forEach((note, i) => {
    const category = categoryForKey(note.key);
    if (!category) return;
    const existing = counts.get(category.id);
    if (existing) existing.n += 1;
    else counts.set(category.id, { category, n: 1, firstSeen: i });
  });
  return [...counts.values()]
    .sort((a, b) => b.n - a.n || a.firstSeen - b.firstSeen)
    .slice(0, 4)
    .map((c) => c.category);
}

export function SessionPurpose({ focus, disciplineId, exercises }: SessionPurposeProps) {
  const coachFocus = focus?.trim() || null;
  const notes = notesFor(exercises, disciplineId);
  const categories = buildCategories(notes);

  // The fixed reassurance only stands in when there's no coach voice AND no
  // specific chips to carry the message. Otherwise the chips do the work.
  const reassurance =
    !coachFocus && categories.length === 0
      ? "Every honest session adds up — the work counts even when you can't see it yet."
      : null;

  // Nothing earned to say → render nothing.
  if (!coachFocus && categories.length === 0 && !reassurance) return null;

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
            marginBottom: coachFocus || reassurance ? 5 : 0
          }}
        >
          What today builds
        </div>

        {coachFocus && (
          <div
            style={{
              fontSize: 13.5,
              color: "var(--fg-primary)",
              lineHeight: 1.45,
              fontWeight: 500
            }}
          >
            {coachFocus}
          </div>
        )}

        {reassurance && (
          <div
            style={{
              fontSize: 13.5,
              color: "var(--fg-primary)",
              lineHeight: 1.45,
              fontWeight: 500
            }}
          >
            {reassurance}
          </div>
        )}

        {categories.length > 0 && (
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 6,
              marginTop: coachFocus ? 11 : 8
            }}
          >
            {categories.map((c) => (
              <BenefitChip key={c.id} category={c} size="md" />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
