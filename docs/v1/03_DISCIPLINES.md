# 03 — Disciplines

Status: Authoritative

Supersedes the legacy `/docs/DISCIPLINES.md`. The shipped seed
(`prisma/seed.ts`) and the design canvas
(`Metron(new design)/disciplines.jsx`) are the source of truth — this doc
documents what they encode.

→ Previous: [02 — Personas](./02_PERSONAS_AND_JTBD.md) · Next: [04 — IA](./04_INFORMATION_ARCHITECTURE.md)

## The first-class concept

A **discipline** is "what is this client training for." Every `Client` row
carries a `disciplineId` foreign key into the `Discipline` table; that
single field changes the pillar tile labels, the key metric vocabulary, the
check-in prompts, the priority-queue flag wording, and the default program
suggestions when a coach assigns a program.

The `Discipline` row drives behavior through three columns:

| Column | Purpose |
| --- | --- |
| `pillarsSpec` | Semicolon-delimited `key|label|question` triples. Six exactly. Defines the tile labels rendered on the client profile. |
| `metricKeys` | Comma-separated ordered list of metric keys the analytics engine prioritises for this discipline. |
| `color` | Hex used for the discipline pill (`DisciplineBadge`). |

Adding a discipline is a seed-data change, not a code change.

## The seven disciplines

The canonical IDs match the design canvas and seed:

| ID | Name | Short | Who it's for | Key metrics |
| --- | --- | --- | --- | --- |
| `strength` | Strength training | Strength | Lifters chasing 1RMs, hypertrophy, powerlifting | e1RM, ACWR, sRPE, monotony, strain, bodyweight |
| `running` | Running & endurance | Running | Road, trail, track runners | Weekly mileage, ACWR, easy/hard split, VDOT, longest run, bodyweight |
| `cycling` | Cycling | Cycling | Road, gravel, indoor | FTP, weekly TSS, IF, NP, longest ride, bodyweight |
| `hyrox` | HYROX & hybrid | HYROX | Hybrid athletes balancing running and functional | Event time, run splits, station times, ACWR, wall balls, bodyweight |
| `functional` | Functional fitness | Functional | CrossFit-style training | Fran time, Grace time, AMRAP score, ACWR, squat e1RM, bodyweight |
| `team` | Team sports | Team sport | Basketball, soccer, hockey, etc. | Availability, sprint count, jump count, GPS load, squat e1RM, bodyweight |
| `general` | General fitness | General | Beginners, longevity, midlife clients | Sessions per week, steps, sleep hours, RHR, squat e1RM, bodyweight |

> **Vocabulary contradiction:** The Prisma schema comment on `Discipline.id`
> still lists `team-sport` and `general-fitness`. The shipped seed and
> design canvas use `team` and `general`. The legacy `/docs/DISCIPLINES.md`
> uses `team-sport` / `general-fitness`. Source of truth is the seed
> (`team`, `general`); the schema comment is stale and should be updated
> in the next refactor (see [19 — Risks](./19_RISKS_AND_OPEN_QUESTIONS.md)).

## Pillar specs per discipline

The six tiles always answer six questions in this layout: `[1] [2] [3]` /
`[4] [5] [6]`. The labels change per discipline.

| Discipline | P1 | P2 | P3 | P4 | P5 | P6 |
| --- | --- | --- | --- | --- | --- | --- |
| `strength` | Performance | 1RMs | Load | Adaptation | Precision | Body |
| `running` | Performance | Pace | Load (ACWR) | Recovery | Adherence | Body |
| `cycling` | Performance | FTP | Load (TSS) | Recovery | Adherence | Body |
| `hyrox` | Performance | Splits | Load | Recovery | Adherence | Body |
| `functional` | Performance | WODs | Load | Recovery | Adherence | Body |
| `team` | Performance | Availability | Load | Recovery | Adherence | Body |
| `general` | Consistency | Strength | Cardio | Sleep | Mood | Body |

The `general` discipline is deliberately not athlete-coded — the third
pillar is "Cardio," not "Load"; the fourth is "Sleep," not "Recovery." It
is the safe-default discipline for new clients who have not declared a
goal.

## Pillar spec syntax

`pillarsSpec` packs the per-discipline tiles into one string column.

```
key|label|question;key|label|question;...
```

For example, `running` ships as:

```
perf|Performance|Are race paces coming down?;
pace|Pace|Easy/hard split healthy?;
load|Load|Is weekly mileage ramping safely?;
recovery|Recovery|Resting well between sessions?;
adherence|Adherence|Hitting the planned runs?;
body|Body|Composition supporting performance?
```

The client profile page parses this into six tiles, falling back to the
strength shape if the discipline row is missing.

## Discipline color tokens

Used by `DisciplineBadge` and discipline-aware UI accents.

| Discipline | Hex |
| --- | --- |
| `strength` | `#1B4B49` |
| `running` | `#7A3E15` |
| `cycling` | `#1F3D8B` |
| `hyrox` | `#5A1A6B` |
| `functional` | `#7A4D00` |
| `team` | `#7A1E3F` |
| `general` | `#3A3A37` |

See [05 — Design system](./05_DESIGN_SYSTEM.md) for how these compose with
the status palette.

## The product affordances that make a mixed roster tractable

The discipline taxonomy only matters if the surface uses it. Five
affordances are shipped:

1. **Roster filter chips.** The top of `/coach/clients` carries one chip per
   discipline with a count (e.g. "Strength · 3", "Running · 1"). Tap to
   focus the roster on one discipline.
2. **Discipline badge on every client card.** Small color-coded pill from
   `components/discipline-badge.tsx`; shown on roster cards, priority
   items, and the profile header.
3. **Discipline-aware priority queue.** A strength client's ACWR spike
   reads "Volume jumped 28% week-over-week"; a runner's equivalent reads
   "Weekly mileage spike"; a cyclist's reads "TSS jump." The flag
   vocabulary is per-discipline.
4. **Program library filtered by discipline.** Programs carry a nullable
   `disciplineId`. When assigning a program to a client, the
   `/api/programs?discipline=running` endpoint returns programs tagged
   `running` or untagged (general). See [09 — Programs](./09_PROGRAMS_AND_EXERCISES.md).
5. **New-client wizard asks discipline first.** Sets the right default
   pillar tiles, default check-in prompts, and reasonable starter program
   recommendations on day one.

## Worked example: Coach Alex's mixed roster

The MVP demo data places eight clients on Alex Chen's roster, deliberately
across six of the seven disciplines:

```
strength   · Sarah Jones, Mia Carter
running    · Marcus Lee
cycling    · Priya Shah
hyrox      · Naomi Park
functional · Tom Reilly
team       · Jordan Reyes
general    · Dean Okafor
```

- Alex's `/coach` home screen surfaces four priority items: Sarah (load
  risk, ACWR 1.52), Marcus (adaptation, PEI down 8%), Priya (pain note),
  Dean (first check-in review).
- The roster (`/coach/clients`) shows seven discipline chips and a "Show
  all" tab; tapping "Running · 1" filters to Marcus only.
- Opening Sarah's profile shows the strength pillar tiles
  (`Performance / 1RMs / Load / Adaptation / Precision / Body`). Opening
  Marcus's shows the running tiles
  (`Performance / Pace / Load (ACWR) / Recovery / Adherence / Body`).
- When Alex hits "Assign program" on Marcus, the picker filters to
  programs tagged `running` plus generic programs.

This is the entire model in one screen-grab: same coach, same product,
seven vocabularies.

## Extending Metron with a new discipline

1. Add a row to the `disciplines` array in `prisma/seed.ts`.
2. Choose an id (lowercase, single-word preferred — e.g. `triathlon`).
3. Pick six pillar keys/labels/questions for the `pillarsSpec` string.
4. List the key metric keys in order of priority for analytics ranking.
5. Pick a hex color that fits the existing palette (avoid duplicating
   strength's teal or running's burnt orange).
6. Tag any starter programs and exercises with the new discipline id.
7. Re-run `npm run db:seed`.

No code change is required for the basics. Charts and advanced metrics
become discipline-specific over time as a new audience grows — each new
discipline starts with the shared six-pillar dashboard and check-in flow
and graduates to custom views when the metric volume justifies it.

## Per-discipline check-in adaptations

The shared check-in is five wellbeing sliders + pain flag + reflection (see
[10 — Check-ins & messaging](./10_CHECK_INS_AND_MESSAGING.md)). Disciplines
add an optional question or two when the data adds signal:

| Discipline | Extra check-in question (Proposed) |
| --- | --- |
| `running` | "Easy or hard week?" toggle. |
| `cycling` | "Indoor / outdoor split this week." |
| `hyrox` | "Run-feel vs station-feel (1–5 each)." |
| `functional` | "Benchmark WOD attempted this week?" |
| `team` | "Game / scrimmage count and feel." |
| `general` | (No extras; the slim form is the point.) |
| `strength` | (No extras; the strength baseline shape stays.) |

These additions are Proposed — the implemented form is currently the
shared five-slider shape across all disciplines.

→ Next: [04 — Information architecture](./04_INFORMATION_ARCHITECTURE.md)
