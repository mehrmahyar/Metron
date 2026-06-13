# 09 — Programs & exercises

Status: Mixed — the program header CRUD and exercise library are
Authoritative; the full week / block / session hierarchy and the
versioning + diff workflow are Proposed.

→ Previous: [08 — Six pillars](./08_SIX_PILLARS_ANALYTICS.md) · Next: [10 — Check-ins](./10_CHECK_INS_AND_MESSAGING.md)

## The mental model

```
Program
  └─ Week (× weeks)
      └─ Block (e.g. "Strength", "Accessories", "Conditioning")
          └─ Exercise prescription (sets × reps × load/intensity, notes)
```

A program is a plan, not a log. The plan is what the coach delivers; the
log is what the client records. Both are tied back to the same
exercises in `ExerciseLib` so the analytics engine can compute planned vs
actual.

## What ships today

The MVP's `Program` row carries only the header — name, weeks, total
sessions, draft state, a CSV volume curve, and discipline tag. The full
weeks/blocks/exercises structure is not yet in the schema. The shipped UI
shows:

- A list view (`/coach/programs`) with the header fields.
- A builder placeholder (`/coach/programs/[id]`) that renders the program
  metadata. The session-by-session builder is Proposed.
- An assign view (`/coach/programs/[id]/assign`) that lets a coach pick a
  client.

The planned full structure adds (Proposed):

- `ProgramVersion` — each save creates a new version.
- `ProgramWeek` — one row per week, ordered.
- `ProgramBlock` — within a week, one block per session-day.
- `ProgramExercisePrescription` — `(blockId, exerciseId, sets, reps,
  loadScheme, intensityScheme, restSec, notes)`.

## Versioning + diff before commit (Proposed)

The product principle is "no silent edit." When a coach is on
`/coach/programs/[id]` and saves a change, the system creates a new
`ProgramVersion` row and shows a diff against the previous version:

```
Week 3 · Block A
  + Add accessory: Hanging leg raise 3×12
  ~ Back squat 4×5 @ 75%   →   Back squat 4×5 @ 78%
  − Remove: Bulgarian split squat 3×8
```

The coach reviews the diff, optionally writes a 1-line change note, and
clicks "Commit version." Clients with this program assigned see the
update on their next session, with a "Plan updated" pill on the affected
session.

This is Proposed; the shipped MVP edits the program header in place
without versioning.

## Discipline tagging

`Program.disciplineId` is a nullable FK to `Discipline`. Two states:

- **Tagged** (`disciplineId = "running"`): surfaced for running clients
  only.
- **Generic** (`disciplineId = null`): surfaced for every discipline.

The `GET /api/programs?discipline=running` endpoint returns the union:
programs tagged `running` plus all generic programs. This is the rule
the assign-picker uses.

In the seed, eight of the eight programs are tagged `strength`. Adding
running, cycling, and HYROX templates is the next obvious seed
improvement.

## Templates vs drafts

A program carries two boolean flags:

- `builtIn: true` — ships with the platform. Read-only; coaches clone
  rather than edit. The seeded templates are: `novice-5x5`, `ppl-hyp`,
  `upper-lower`, `squat-focus`.
- `draft: true` — coach-owned, not yet assigned. Drafts can be edited
  freely until first assignment, after which versioning kicks in (when
  implemented).

Both flags can be false (an active coach-owned program) but they are
mutually exclusive (a template is never a draft).

## The "Create from template" flow

```
1. Coach hits /coach/programs/new
2. Form: name, weeks, sessions/week, block type, optional templateId
3. POST /api/programs with { name, weeks, sessionsPerWeek, templateId }
4. Server creates program with draft: true, builtIn: false
5. If templateId set, server (Proposed) deep-copies the template's
   weeks/blocks/exercises into the new program
6. Coach lands on the builder, ready to customise
```

The shipped MVP does not yet deep-copy the template body (because the
body is not yet modelled). It only records `last: "Created from
${templateId}"`.

## Exercise library

`ExerciseLib` is the authoritative catalogue. Fields:

- `name` — display name.
- `muscle` — free-text taxonomy ("Quads · glutes").
- `equip` — free-text taxonomy ("Barbell", "DB · bench").
- `pattern` — one of `Squat / Hinge / Push / Pull / Carry / Core / Cardio`.
- `usage` — counter; lets the library sort by "most used."
- `favorite` — coach pin.
- `disciplinesCsv` — comma-separated discipline ids; empty = generic.

The library is shared across all the coach's programs. There is no
per-program private library in the MVP. Seeded exercises:

```
back-squat · front-squat · bulgarian · rdl · conv-dl · bench-press
ohp · pull-up · barbell-row · walking-lunge · hanging-lr · calf-raise
```

Twelve exercises is deliberately a starter set — enough for the demo
roster to log real workouts; small enough that the picker UX stays
readable. A real coach will add 30–60 in their first week.

## Exercise × discipline tagging

The seed maps exercises to disciplines explicitly:

| Exercise | Tags |
| --- | --- |
| `back-squat` | strength, hyrox, functional, team, general |
| `front-squat` | strength, functional |
| `bulgarian` | strength, team, running, general |
| `rdl` | strength, hyrox, functional, team |
| `conv-dl` | strength, functional |
| `bench-press` | strength, team, general |
| `ohp` | strength, functional, general |
| `pull-up` | strength, functional, hyrox, general |
| `barbell-row` | strength, team, general |
| `walking-lunge` | strength, running, hyrox, team |
| `hanging-lr` | strength, functional, general |
| `calf-raise` | strength, running, team |

An exercise with empty `disciplinesCsv` is universally available.

## Movement-pattern × discipline matrix (Proposed)

For the analytics engine to compute discipline-appropriate metrics, the
shipped pattern field needs to be combined with the discipline tag at
query time. The product rule:

| Discipline | Patterns that "count" toward the load pillar |
| --- | --- |
| `strength` | Squat / Hinge / Push / Pull / Carry / Core |
| `running` | Cardio (run sessions) + Squat / Hinge / Push (lifts as supplementary) |
| `cycling` | Cardio (rides) + Squat / Hinge (lifts as supplementary) |
| `hyrox` | All patterns equally |
| `functional` | All patterns equally |
| `team` | Squat / Hinge / Push / Pull (lifts) + sprint/jump (logged separately) |
| `general` | Cardio + any strength pattern |

This is Proposed; the shipped analytics use uniform weights.

## The builder UX (Proposed)

```
┌ Header ─────────────────────────────────┐
│ Hypertrophy block · 8 weeks · v3 draft  │
├─ Week strip ────────────────────────────┤
│ [W1][W2][W3][W4][W5][W6][W7][W8]        │
├─ Selected week (W3) ────────────────────┤
│ Block A · Lower                         │
│   1. Back squat 4×5 @ 78%               │
│   2. RDL 3×8 @ 70%                      │
│   3. Walking lunge 3×12                 │
│ Block B · Upper                         │
│   1. Bench press 4×6 @ 75%              │
│   ...                                   │
├─────────────────────────────────────────┤
│  [+ Add block]   [Diff vs v2]   [Save]  │
└─────────────────────────────────────────┘
```

Volume curve (`Program.volCsv`) is computed from the weekly sets total
once the body model exists. In the MVP, it's a synthetic ramp the seed
creates.

## Assigning a program

`POST /api/programs/[id]/assign` (Proposed) sets the `Client.programName`,
`programWeek`, and `programWeeks` and bumps `Program.assigned`. The
shipped MVP does this through the UI without a dedicated route.

→ Next: [10 — Check-ins & messaging](./10_CHECK_INS_AND_MESSAGING.md)
