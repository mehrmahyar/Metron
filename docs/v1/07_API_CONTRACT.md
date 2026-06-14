# 07 — API contract

Status: Authoritative

Every implemented route lives under `/app/api/`. All routes set
`export const dynamic = "force-dynamic"` and return Prisma-shaped JSON.
No auth is enforced in the MVP — every request is treated as the
single seeded coach (Alex Chen). See [14 — Onboarding & auth](./14_ONBOARDING_AND_AUTH.md)
for the planned auth layer.

→ Previous: [06 — Data model](./06_DATA_MODEL.md) · Next: [08 — Six pillars](./08_SIX_PILLARS_ANALYTICS.md)

## Conventions

- Errors return `{ "error": "<message>" }` with `4xx` status.
- Success returns the resource shape directly (no envelope).
- `POST` returns the created entity with `201 Created` where appropriate.
- Time-series fields stored as CSV in the DB (`acwrTrendCsv`,
  `bodyweightSeriesCsv`, `squatSeriesCsv`, `volCsv`, `sparkCsv`) are
  normalised to `number[]` in JSON responses.
- `disciplinesCsv` on exercises is normalised to `string[]` on output.

---

## Clients

### `GET /api/clients[?discipline=<id>]`

Returns the roster. Optional `discipline` query filters to one discipline.

```jsonc
[
  {
    "id": "sarah-jones",
    "disciplineId": "strength",
    "name": "Sarah Jones",
    "programName": "Hypertrophy block",
    "programWeek": 4,
    "programWeeks": 8,
    "primaryFlag": "risk",
    "lastCheckin": "Sun",
    "squatE1RM": 183,
    "benchE1RM": 122.5,
    "deadliftE1RM": 210,
    "acwr": 1.52,
    "pei": 3.4,
    "bodyweight": 70.0,
    "bodyweightStart": 72.4,
    "bodyweightGoal": 68.5,
    "completion": 74,
    "goal": "Get stronger on the big three",
    "acwrTrend": [0.95, 1.02, 1.08, 1.12, 1.18, 1.34, 1.52],
    "bodyweightSeries": [72.4, 72.0, 71.6, 71.4, 71.0, 70.7, 70.3, 70.0],
    "squatSeries": [165, 167, 168, 170, 172, 174, 176, 178, 180, 181, 182, 183],
    "reflection": "Hit a heavy 3 on squat, felt good but woke up tight.",
    "painNote": "Left knee, twinge on the last squat set. 3/10.",
    "wellbeing": { "sleep": 4, "energy": 3, "stress": 3, "soreness": 2, "mood": 4 },
    "pillars": {
      "perf":      { "value": "+6%",  "tone": "good", "sub": "e1RM 8w" },
      "onerm":     { "value": "183kg","tone": "good", "sub": "Squat est." },
      "load":      { "value": "1.52", "tone": "risk", "sub": "ACWR" },
      "adapt":     { "value": "3.4",  "tone": "warn", "sub": "PEI -5%" },
      "precision": { "value": "74%",  "tone": "good", "sub": "On plan" },
      "body":      { "value": "-1.8kg","tone":"good", "sub": "7d avg" }
    }
  }
]
```

### `POST /api/clients`

Create a new client. Body:

```json
{
  "name": "Jane Doe",
  "disciplineId": "running",
  "goal": "Sub-4 marathon",
  "email": "jane@example.com"
}
```

- `name` required.
- `disciplineId` defaults to `"strength"` if omitted; rejected `400` if not
  found in `Discipline`.
- Coach is the first coach in the DB (the seeded `coach-alex`).
- Server slugifies the name into an id; if the slug is taken, appends a
  4-char suffix.
- Server seeds six muted pillar rows matching the discipline's pillar keys.

Response: `201` + the created `Client` row (Prisma shape).

### `GET /api/clients/[id]`

Returns one client, same shape as the list-item shape above, plus the same
`pillars` map (keys are discipline-specific).

`404` if not found.

---

## Disciplines

### `GET /api/disciplines`

Returns the discipline taxonomy in `position` order.

```jsonc
[
  {
    "id": "strength",
    "name": "Strength training",
    "short": "Strength",
    "description": "1RMs, hypertrophy blocks, powerlifting prep.",
    "color": "#1B4B49",
    "pillars": [
      { "key": "perf",      "label": "Performance", "question": "Is the work getting easier or harder?" },
      { "key": "onerm",     "label": "1RMs",        "question": "Are the lifts moving up?" },
      { "key": "load",      "label": "Load",        "question": "Is volume safe to ramp?" },
      { "key": "adapt",     "label": "Adaptation",  "question": "How is the body adapting?" },
      { "key": "precision", "label": "Precision",   "question": "Are we executing the plan?" },
      { "key": "body",      "label": "Body",        "question": "Is body composition trending?" }
    ],
    "metricKeys": ["e1rm", "acwr", "srpe", "monotony", "strain", "bodyweight"],
    "position": 0
  }
]
```

The route delegates to `lib/data.ts:getDisciplines()`.

---

## Programs

### `GET /api/programs[?discipline=<id>]`

Returns all programs visible to the coach. With `discipline=<id>`, returns
programs tagged for that discipline plus generic (`disciplineId: null`)
programs.

```jsonc
[
  {
    "id": "hypertrophy-block",
    "name": "Hypertrophy block — Sarah/Tom",
    "weeks": 8,
    "assigned": 4,
    "sessions": 24,
    "last": "Edited 2h ago",
    "draft": false,
    "builtIn": false,
    "disciplineId": "strength",
    "vol": [4, 6, 5, 7, 8, 6, 9, 8]
  }
]
```

### `POST /api/programs`

```json
{
  "name": "Marathon base",
  "weeks": 12,
  "sessionsPerWeek": 4,
  "blockType": "Block",
  "templateId": null,
  "disciplineId": "running"
}
```

Validates `disciplineId` against the `Discipline` table (rejected `400` if
unknown). Seeds a linear volume curve scaled to weeks. Returns the created
`Program` row with `draft: true, builtIn: false`.

### `GET /api/programs/[id]`

Returns the program's full tree (`weeks[] → blocks[] → exercises[]`) via
`lib/data.ts:getProgramDetail`. A coach reads their own programs; built-in
templates are readable by any signed-in coach (so they can be cloned).
`setsJson` is parsed out to a `prescribedSets[]` array on each exercise.

### `PUT /api/programs/[id]`

Full-tree write. The whole `weeks → blocks → exercises` sub-tree is rebuilt
inside one transaction (payload `id`s are ignored; assignments + logs are
untouched). The tree may arrive as `weeks` (preferred) or `tree`; program
metadata (`name`, `summary`, `goal`, `level`, `sessionsPerWeek`, `weeks`,
`draft`) may ride along in the same call.

```jsonc
{
  "weeks": [
    {
      "weekIndex": 1,
      "name": "Base",
      "blocks": [
        {
          "dayIndex": 0,
          "name": "Lower A",
          "order": 0,
          "focus": "Heavy squat, then accessory volume",   // optional
          "exercises": [
            {
              "name": "Back squat",
              "sets": 4,
              "reps": 3,
              "repsMax": 5,                 // optional — upper bound of a rep range
              "loadKg": 82.5,
              "loadMode": "pct1rm",         // kg | pct1rm | rpe | rir; pct1rm = % of e1RM
              "rpe": 8,
              "tempo": "30X1",              // optional
              "restSec": 180,
              "scheme": "per_set",          // straight | per_set | superset | amrap | emom
              "groupId": null,              // supersets: shared id across members
              "groupOrder": null,           // A1=0, A2=1, …
              "purpose": "Primary strength driver", // optional client-facing cue
              // Per-set detail (pyramid / top-set + back-off / drop). Sent as
              // `sets[]` (array) OR as a `setsJson` string. Omit for flat sets/reps.
              "sets": [
                { "reps": 5, "load": 70, "rpe": 7 },
                { "reps": 3, "load": 80, "rpe": 8 },
                { "reps": 1, "load": 90, "rpe": 9, "note": "top single" }
              ]
            }
          ]
        }
      ]
    }
  ]
}
```

- Auth: signed-in coach who owns the program (`401` / `403` / `404`).
- Structural validation is hand-rolled: each `week` needs `blocks[]`, each
  `block` a non-empty `name`, each `exercise` a non-empty `name`; otherwise
  `400`. Empty `weeks: []` is valid and clears the program.
- Enums are clamped to a safe default on bad input: `loadMode` → `kg`,
  `scheme` → `straight`. Numbers are range-clamped; strings are trimmed and
  length-capped (`tempo` ≤ 8, `notes`/`purpose` ≤ 500, `focus` ≤ 200).
- `setsJson` accepts either the `sets[]` array or a `setsJson` string; each
  entry requires `reps` and may carry `repsMax` / `load` / `rpe` / `note`.
  Empty/invalid → `null` (the flat `sets`/`reps`/`loadKg` path is used).
- Returns the saved tree (same shape as `GET /api/programs/[id]`).

> The client-facing "why this matters" copy is a deterministic, sourced
> lookup in `lib/content/adaptations.ts` — no schema or API surface. The
> `purpose` (exercise) and `focus` (block) fields above are the coach's own
> free-text cues.

---

## Exercises

### `GET /api/exercises[?discipline=<id>]`

Returns the library, alphabetised. With `discipline=<id>`, returns
exercises tagged for that discipline plus generic (empty
`disciplinesCsv`).

```jsonc
[
  {
    "id": "back-squat",
    "name": "Back squat",
    "muscle": "Quads · glutes",
    "equip": "Barbell",
    "pattern": "Squat",
    "usage": 32,
    "favorite": true,
    "disciplinesCsv": "strength,hyrox,functional,team,general"
  }
]
```

The output still carries `disciplinesCsv` raw; clients are expected to
split on `,`.

### `POST /api/exercises`

```json
{
  "name": "Walking lunge",
  "muscle": "Quads · glutes",
  "equip": "DB",
  "pattern": "Squat",
  "disciplines": ["strength", "running"]
}
```

`pattern` is constrained to `Squat / Hinge / Push / Pull / Carry / Core / Cardio`;
invalid values fall back to `Squat`. `disciplines` is joined into
`disciplinesCsv`.

---

## Priorities

### `GET /api/priorities`

The home-screen priority queue.

```jsonc
[
  {
    "id": "<cuid>",
    "clientId": "sarah-jones",
    "clientName": "Sarah Jones",
    "severity": "risk",
    "flag": "Load risk",
    "headline": "ACWR 1.52 — up 28% week-over-week",
    "detail": "Volume jumped on Tue + Thu. Squat sets hit RPE 9.5×3.",
    "spark": [1.05, 1.1, 1.2, 1.18, 1.3, 1.35, 1.52],
    "since": "2h"
  }
]
```

The MVP returns priorities in insertion order. Future versions will sort
by severity then age (see [13 — AI layer](./13_AI_LAYER.md) for the
intended scoring).

---

## Threads & messages

### `GET /api/threads`

```jsonc
[
  {
    "id": "t-sarah",
    "clientId": "sarah-jones",
    "clientName": "Sarah Jones",
    "lastMessage": "Knee felt a bit tight today, want me to push through?",
    "lastFromMe": false,
    "time": "2h",
    "unread": 2,
    "pinned": true,
    "checkin": true
  }
]
```

### `GET /api/threads/[id]/messages`

Returns messages in `time asc` order.

```jsonc
[
  { "id": "m1", "threadId": "t-sarah", "fromMe": true,  "text": "How'd squat day go?", "time": "Sun 9:12pm", "createdAt": "2026-05-12T..." },
  { "id": "m2", "threadId": "t-sarah", "fromMe": false, "text": "Hit a heavy 3 on squat. Felt good but woke up tight.", "time": "Sun 9:45pm", "createdAt": "2026-05-12T..." }
]
```

### `POST /api/threads/[id]/messages`

```json
{ "text": "Take Wednesday as a deload.", "fromMe": true }
```

- `text` required, `400` otherwise.
- `time` is set server-side to `weekday + hour:min am/pm` (`"Mon 4:32pm"`).
- Side-effect: updates the parent `Thread` row's `lastMessage`,
  `lastFromMe`, and `time`.

This is the route demonstrated by the README's "verify persistence" flow.

---

## Calendar

### `GET /api/calendar`

Returns all events for the seeded coach.

```jsonc
[
  {
    "id": "ev-1",
    "day": 0,
    "start": 8,
    "duration": 1,
    "title": "Sarah J.",
    "sub": "Strength · 60m",
    "color": "#8B5A2B",
    "clientId": "sarah-jones",
    "kind": "session",
    "status": "confirmed"
  }
]
```

- `day` is 0-indexed Monday-first.
- `kind` is `session | check-in | booking | block`.

---

## Services

### `GET /api/services`

Returns the coach's bookable services.

```jsonc
[
  {
    "id": "1on1",
    "name": "1-on-1 strength session",
    "duration": 60,
    "price": 80,
    "bookable": true,
    "approval": false,
    "weeklyCap": 12
  }
]
```

---

## Check-ins

### `POST /api/checkins`

Submit a weekly check-in.

```json
{
  "clientId": "sarah-jones",
  "sleep": 4,
  "energy": 3,
  "stress": 3,
  "soreness": 2,
  "mood": 4,
  "painFlag": true,
  "painNote": "Left knee, 3/10.",
  "reflection": "Heavy 3 on squat, felt good but woke up tight."
}
```

- `clientId` required, `400` otherwise.
- Sliders default to `0` if omitted; the UI sends 1–5.
- Side-effects in the MVP: writes a `Checkin` row only. A future job will
  also update the parent `Client`'s wellbeing snapshot fields and create a
  new "review check-in" priority. See [10 — Check-ins & messaging](./10_CHECK_INS_AND_MESSAGING.md).

---

## Workout logs

### `POST /api/workout-logs`

Log an exercise from the live workout logger.

```json
{
  "clientId": "sarah-jones",
  "exerciseName": "Back squat",
  "sets": 3,
  "reps": 5,
  "loadKg": 140,
  "rpe": 8,
  "notes": "Felt strong, no knee twinge"
}
```

- `clientId` and `exerciseName` required, `400` otherwise.

---

## Routes not yet implemented (Proposed)

The REVISION specs call for these — they are not in the MVP and would be
new files under `/app/api/`:

- `POST /api/auth/sign-in`, `POST /api/auth/sign-out`, `POST /api/invites/[token]/accept`.
- `GET /api/clients/[id]/checkins`, `GET /api/clients/[id]/workout-logs`,
  `GET /api/clients/[id]/metrics?key=acwr`.
- `POST /api/ai/runs` and the AI audit endpoints.
- `POST /api/reports/clients/[id]` to generate a PDF.
- `POST /api/exports/gdpr/[clientId]`.
- `POST /api/calendar/events` (write side of calendar).
- `POST /api/services/[id]/bookings`.

→ Next: [08 — Six pillars analytics](./08_SIX_PILLARS_ANALYTICS.md)
