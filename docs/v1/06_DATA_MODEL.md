# 06 — Data model

Status: Authoritative

The source of truth is `prisma/schema.prisma`. This doc walks each model
field by field, then sketches the relationships.

→ Previous: [05 — Design system](./05_DESIGN_SYSTEM.md) · Next: [07 — API contract](./07_API_CONTRACT.md)

## Storage

The MVP ships on SQLite (`prisma/dev.db`) for zero-friction local
development. Production-ready deployments swap the `datasource db` block
to `postgresql` without schema changes. Prisma migrations have not been
generated yet — the shipped flow is `prisma db push` against a fresh
database — see [17 — Engineering standards](./17_ENGINEERING_STANDARDS.md).

## ERD (mermaid)

```mermaid
erDiagram
  Coach ||--o{ Client : has
  Coach ||--o{ Program : owns
  Coach ||--o{ CalendarEvent : schedules
  Coach ||--o{ Service : offers
  Discipline ||--o{ Client : classifies
  Discipline ||--o{ Program : tags
  Client ||--o{ Pillar : has
  Client ||--o{ Priority : raises
  Client ||--o{ Thread : owns
  Client ||--o{ Checkin : submits
  Client ||--o{ WorkoutLog : logs
  Thread ||--o{ Message : contains
```

## Models

### Coach

The coach who owns a roster. The MVP seeds exactly one (`coach-alex`,
`alex@metron.app`).

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String @id @default(cuid())` | |
| `name` | `String` | Display name |
| `email` | `String @unique` | Login identifier |
| `bio` | `String?` | Free text |

Relations: `clients[]`, `programs[]`, `calendarEvents[]`, `services[]`.

### Discipline

The first-class taxonomy table. See [03 — Disciplines](./03_DISCIPLINES.md)
for what each field does.

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String @id` | `strength`, `running`, `cycling`, `hyrox`, `functional`, `team`, `general` |
| `name` | `String` | Long name |
| `short` | `String` | Short label for chips |
| `description` | `String` | One-line use case |
| `color` | `String` | Hex |
| `pillarsSpec` | `String` | Six `key|label|question` triples, `;`-joined |
| `metricKeys` | `String` | Comma-separated metric keys |
| `position` | `Int @default(0)` | Sort order in pickers |

> **Stale comment:** the schema comment on `Discipline.id` still lists
> `team-sport` and `general-fitness` — the seed uses `team` and `general`.
> See [19 — Risks](./19_RISKS_AND_OPEN_QUESTIONS.md).

### Client

The largest model. Holds the demo-ready snapshot of a client's training
state — designed to feed the analytics pages without joins in the MVP.
Future versions will move time-series fields (`acwrTrendCsv`, etc.) into a
dedicated `MetricObservation` table; for now they are CSV strings on the
row.

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String @id` | Slug (`sarah-jones`) |
| `coachId` | `String` | FK → `Coach.id`, cascade delete |
| `disciplineId` | `String @default("strength")` | FK → `Discipline.id` |
| `name` | `String` | Display name |
| `email` | `String?` | |
| `programName` | `String` | Current assigned program label |
| `programWeek` | `Int` | Current week in program |
| `programWeeks` | `Int` | Program total weeks |
| `primaryFlag` | `String` | Severity tone for roster dot |
| `lastCheckin` | `String` | Friendly "Sun" / "yesterday" string |
| `squatE1RM` | `Float` | Latest |
| `benchE1RM` | `Float` | Latest |
| `deadliftE1RM` | `Float` | Latest |
| `acwr` | `Float` | Latest |
| `pei` | `Float` | Latest |
| `bodyweight` | `Float` | Latest |
| `bodyweightStart` | `Float` | At program start |
| `bodyweightGoal` | `Float` | Goal weight |
| `completion` | `Int` | % of plan completed |
| `goal` | `String` | Free text |
| `acwrTrendCsv` | `String` | CSV time series |
| `bodyweightSeriesCsv` | `String` | CSV time series |
| `squatSeriesCsv` | `String` | CSV time series |
| `reflection` | `String?` | Last check-in reflection |
| `painNote` | `String?` | Last check-in pain note |
| `sleep` | `Int` | Last wellbeing slider 1–5 |
| `energy` | `Int` | Last wellbeing slider 1–5 |
| `stress` | `Int` | Last wellbeing slider 1–5 |
| `soreness` | `Int` | Last wellbeing slider 1–5 |
| `mood` | `Int` | Last wellbeing slider 1–5 |

Relations: `pillars[]`, `priorities[]`, `threads[]`, `checkins[]`,
`workoutLogs[]`, `coach`, `discipline`.

### Pillar

Per-client pillar snapshot, keyed by discipline-specific pillar key.

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String @id @default(cuid())` | |
| `clientId` | `String` | FK → `Client.id`, cascade |
| `key` | `String` | e.g. `perf`, `onerm`, `load`, `pace`, `ftp` |
| `value` | `String` | Display value (`"1.52"`, `"183kg"`, `"+6%"`) |
| `tone` | `String` | `good` / `warn` / `risk` / `info` / `muted` |
| `sub` | `String` | Sub-label (`"ACWR"`, `"Squat est."`) |

A client carries exactly six pillar rows, keys matched to their discipline.

### Priority

The home-screen priority queue. Each row is one flagged client + a
human-readable reason.

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String @id @default(cuid())` | |
| `clientId` | `String` | FK → `Client.id`, cascade |
| `severity` | `String` | `risk` / `warn` / `info` |
| `flag` | `String` | Short label (`"Load risk"`, `"Adaptation"`) |
| `headline` | `String` | One-sentence reason |
| `detail` | `String` | Two-line context |
| `sparkCsv` | `String?` | CSV time series for sparkline |
| `since` | `String` | Friendly age (`"2h"`, `"yesterday"`) |

### Program

A program is the unit a coach assigns to a client.

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String @id` | Slug |
| `coachId` | `String` | FK → `Coach.id`, cascade |
| `disciplineId` | `String?` | FK → `Discipline.id`. Null = generic. |
| `name` | `String` | |
| `weeks` | `Int` | |
| `assigned` | `Int` | Count of clients currently on it |
| `sessions` | `Int` | Total sessions in plan |
| `last` | `String` | Friendly last-edited string |
| `draft` | `Boolean @default(false)` | |
| `builtIn` | `Boolean @default(false)` | Templates ship as built-in |
| `volCsv` | `String` | Weekly volume curve |

The program-as-weeks-as-blocks-as-exercises hierarchy is presented in
[09 — Programs](./09_PROGRAMS_AND_EXERCISES.md). The header and volume curve
above live on `Program`; the session structure is stored in the
`ProgramWeek → ProgramBlock → ProgramExercise` sub-tree below.

### ProgramBlock

One training day inside a `ProgramWeek` (a week owns many blocks). Only the
prescription descriptors documented here are listed — see `prisma/schema.prisma`
for the full row (`id`, `weekId`, `dayIndex`, `name`, `order`).

| Field | Type | Notes |
| --- | --- | --- |
| `dayIndex` | `Int` | 0 = Monday … 6 = Sunday |
| `focus` | `String?` | Coach's session-level purpose cue ("what today is about"). Null = no cue. Surfaced to the client. |

### ProgramExercise

One prescribed exercise inside a `ProgramBlock`. The base prescription is the
flat `sets`/`reps`/`loadKg`/`rpe`/`restSec`/`notes` fast path. The descriptors
below were added additively — all nullable or defaulted, so pre-existing rows
and payloads stay valid.

| Field | Type | Notes |
| --- | --- | --- |
| `loadMode` | `String @default("kg")` | How the load value (`loadKg`, and per-set `load` in `setsJson`) is interpreted: `kg` \| `pct1rm` \| `rpe` \| `rir`. `pct1rm` means the stored load is a **percentage of e1RM, not kilograms**. |
| `repsMax` | `Int?` | Upper bound of a rep RANGE; `reps` holds the lower/fixed value. Null = fixed reps. |
| `tempo` | `String?` | Tempo string, e.g. `"30X1"` / `"3-1-1-0"`. Null = unspecified. |
| `scheme` | `String @default("straight")` | Rendering scheme: `straight` \| `per_set` \| `superset` \| `amrap` \| `emom`. |
| `groupId` | `String?` | Supersets: members of one group share a `groupId`. Null when ungrouped. |
| `groupOrder` | `Int?` | Order within the superset (A1 = 0, A2 = 1, …). Null when ungrouped. |
| `setsJson` | `String?` | Per-set detail when `scheme = "per_set"` — the primitive that expresses **pyramids / top-set + back-off / drop sets**. JSON array of `{ reps, repsMax?, load?, rpe?, note? }`, one entry per set in order. Null = use the flat `sets`/`reps`/`loadKg` path. |
| `purpose` | `String?` | Coach's client-facing "why this exercise" cue. Null = no cue. |

> The deterministic, client-facing "why this matters" content (the adaptation
> behind quiet work — a heavy single, an easy run, a tempo squat) is a curated,
> sourced lookup library in `lib/content/adaptations.ts`, not a schema field. It
> mirrors the ethos of `lib/analytics/disclosures.ts`. `purpose`/`focus` are the
> coach's own free-text overrides.

### ExerciseLib

The exercise library a coach browses when building a program.

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String @id` | Slug (`back-squat`) |
| `name` | `String` | |
| `muscle` | `String` | Free-text taxonomy |
| `equip` | `String` | Free-text taxonomy |
| `pattern` | `String` | One of `Squat / Hinge / Push / Pull / Carry / Core / Cardio` |
| `usage` | `Int` | Frequency counter |
| `favorite` | `Boolean @default(false)` | |
| `disciplinesCsv` | `String @default("")` | CSV of discipline ids (empty = generic) |

### CalendarEvent

A single calendar block — session, check-in slot, booking, or "block"
(unavailable).

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String @id` | |
| `coachId` | `String` | FK → `Coach.id`, cascade |
| `day` | `Int` | 0 = Monday |
| `start` | `Int` | Hour, 24h |
| `duration` | `Int` | Hours |
| `title` | `String` | |
| `sub` | `String?` | |
| `color` | `String?` | Hex |
| `clientId` | `String?` | |
| `kind` | `String` | `session` / `check-in` / `booking` / `block` |
| `status` | `String?` | `confirmed` / `pending` / `completed` |

### Service

A bookable service the coach offers — duration, price, approval mode.

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String @id` | |
| `coachId` | `String` | FK → `Coach.id`, cascade |
| `name` | `String` | |
| `duration` | `Int` | Minutes |
| `price` | `Float?` | Currency-less; UI shows the coach's chosen unit |
| `bookable` | `Boolean @default(true)` | |
| `approval` | `Boolean @default(false)` | If true, requests need coach approval |
| `weeklyCap` | `Int?` | Max bookings per week |

### Thread + Message

The inbox.

`Thread`:

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String @id` | (`t-sarah`, `t-marcus`) |
| `clientId` | `String` | FK → `Client.id`, cascade |
| `lastMessage` | `String` | Cached last message text |
| `lastFromMe` | `Boolean` | |
| `time` | `String` | Friendly time of last message |
| `unread` | `Int @default(0)` | |
| `pinned` | `Boolean @default(false)` | |
| `checkin` | `Boolean @default(false)` | True if this thread is the latest check-in thread |

`Message`:

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String @id @default(cuid())` | |
| `threadId` | `String` | FK → `Thread.id`, cascade |
| `fromMe` | `Boolean` | Coach perspective: `true` = coach sent |
| `text` | `String` | |
| `time` | `String` | Friendly "Sun 9:12pm" string |
| `createdAt` | `DateTime @default(now())` | Real timestamp |

### Checkin

Weekly check-in submissions, one row per submission.

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String @id @default(cuid())` | |
| `clientId` | `String` | FK → `Client.id`, cascade |
| `submittedAt` | `DateTime @default(now())` | |
| `sleep` | `Int` | 1–5 |
| `energy` | `Int` | 1–5 |
| `stress` | `Int` | 1–5 |
| `soreness` | `Int` | 1–5 |
| `mood` | `Int` | 1–5 |
| `painFlag` | `Boolean @default(false)` | |
| `painNote` | `String?` | |
| `reflection` | `String?` | |

### WorkoutLog

One row per logged set (or one row per session — the MVP currently writes
one row per logged exercise; a future refactor will split set rows out).

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String @id @default(cuid())` | |
| `clientId` | `String` | FK → `Client.id`, cascade |
| `completedAt` | `DateTime @default(now())` | |
| `exerciseName` | `String` | Denormalised; not an FK to `ExerciseLib` |
| `sets` | `Int` | |
| `reps` | `Int` | |
| `loadKg` | `Float` | |
| `rpe` | `Float?` | |
| `notes` | `String?` | |

## Where the discipline foreign keys live, and why

Two tables carry a `disciplineId`:

- **`Client.disciplineId`** — required (default `"strength"`). A client has
  exactly one discipline at any time. Changing discipline is a deliberate
  re-classification.
- **`Program.disciplineId`** — nullable. A program targets one discipline
  or is generic (null). Generic programs are surfaced for every discipline
  in the picker.

`ExerciseLib` carries discipline tags as a CSV (`disciplinesCsv`) rather
than a foreign-key array because exercises commonly apply to several
disciplines and SQLite lacks native arrays. The API normalises this to
`string[]` when serialised.

## Indexing strategy

The MVP relies on Prisma's default indexes (primary keys + foreign keys).
At production scale, the priority indexes are:

- `Client (coachId, disciplineId)` — roster filter by discipline.
- `Priority (clientId)` — already present via FK.
- `Message (threadId, createdAt)` — composite, for chat pagination.
- `Checkin (clientId, submittedAt desc)` — for "last check-in" lookups.
- `WorkoutLog (clientId, completedAt desc)` — for workout history.

These are Proposed; the SQLite MVP runs without them.

## Lifecycle

- **Create:** Coach signs up → Client invited → Client accepts → first
  check-in → first workout log. See [14 — Onboarding & auth](./14_ONBOARDING_AND_AUTH.md).
- **Update:** Client check-ins and workout logs are append-only. The
  `Client` row's denormalised wellbeing/e1RM fields are recomputed on
  each new submission (current MVP writes directly; the analytics engine
  will own this).
- **Delete:** Coach delete cascades to clients, programs, services,
  events, threads, messages. Client delete cascades to their pillars,
  priorities, threads, check-ins, and workout logs.
- **Export:** GDPR data-export request returns the client's `Client` row,
  all `Checkin` and `WorkoutLog` rows, all `Message` rows in their
  threads, as JSON. See [12 — Reports & exports](./12_REPORTS_AND_EXPORTS.md).

## Models not yet in the schema (Proposed)

The REVISION documents specify additional models that have not been
implemented:

- `User` (auth identity, distinct from Coach/Client profile rows).
- `Invite` (token, TTL, status).
- `Session` (auth session table).
- `CoachMembership` + `Organization` (multi-coach team scaffolding).
- `ClientAssignment` (which coaches can see which clients in a Studio).
- `MetricObservation`, `MetricDefinition`, `MetricThreshold` (the
  analytics engine's storage).
- `AiRun`, `AiPromptVersion`, `AiFeedback` (the AI audit trail — see
  [13 — AI layer](./13_AI_LAYER.md)).
- `Notification` (push and email queue).

→ Next: [07 — API contract](./07_API_CONTRACT.md)
