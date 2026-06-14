"use client";

// Session purpose — the "What today builds" module bar at the top of the logger.
// Bigger benefit tiles, NO prose: it answers "why today" at a glance. Each
// exercise resolves to one adaptation; we map those to benefit categories,
// dedupe + rank, and show the top few as tiles. The per-exercise "why" was
// removed deliberately — the message lives once, here at the session level.

import { resolveAdaptation } from "@/lib/content/adaptations";
import { topCategoryIds } from "@/lib/content/benefit-categories";
import { PurposeBar } from "@/components/purpose-bar";
import type { TodaysSessionExercise } from "@/lib/types";

export type SessionPurposeProps = {
  disciplineId: string | null;
  exercises: TodaysSessionExercise[];
};

export function SessionPurpose({ disciplineId, exercises }: SessionPurposeProps) {
  const noteKeys = exercises.map(
    (ex) =>
      resolveAdaptation({
        exerciseName: ex.name,
        disciplineId,
        scheme: ex.scheme,
        reps: ex.reps,
        repsMax: ex.repsMax,
        loadMode: ex.loadMode
      }).key
  );
  const categoryIds = topCategoryIds(noteKeys, 4);
  return <PurposeBar title="What today builds" categoryIds={categoryIds} />;
}
