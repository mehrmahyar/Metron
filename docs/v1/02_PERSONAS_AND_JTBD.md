# 02 — Personas & Jobs-To-Be-Done

Status: Authoritative

This doc names the coaches and clients Metron is built for, and the jobs
each is hiring the product to do. Personas are derived from the
discovery work in `/docs/REVISION/02_Customer_Personas_And_JTBD.md` and
refined against the implemented schema (`Coach`, `Client`, `Discipline`).

→ Previous: [01 — Vision](./01_VISION.md) · Next: [03 — Disciplines](./03_DISCIPLINES.md)

## Coach personas

### C1 — The independent strength coach

- Roster: 12–25 clients. Mostly online. Some hybrid (online + 1–2 in-person
  sessions/week).
- Tools today: Google Sheets for programming, TrueCoach for delivery,
  WhatsApp for check-ins, Stripe for billing.
- Disciplines on the roster: `strength`, occasional `hyrox` or `functional`.
- Pain: programming is fine. The Monday review is the bottleneck — three
  hours of scrolling and pattern-matching that the data already implies.
- JTBD: *When it's Monday morning and my clients have just finished a
  training week, I want to know which three or four need a decision from
  me today, so I can spend the next hour replying with intent instead of
  scrolling.*

### C2 — The hybrid coach

- Roster: 10–20 clients. Mixed disciplines deliberately — they market
  themselves as "I coach the lifter who runs and the runner who lifts."
- Tools today: Two platforms (one for strength, one for endurance), plus
  spreadsheets to reconcile.
- Disciplines on the roster: `strength`, `running`, `hyrox`, sometimes
  `cycling`.
- Pain: no platform models a hybrid client well. Every chart speaks one
  sport's vocabulary.
- JTBD: *When a client is training for a HYROX, I want one place that
  shows their strength e1RMs and their run splits and their combined load
  trend, so I don't have to context-switch between two apps to give one
  piece of advice.*

### C3 — The endurance coach

- Roster: 8–18 athletes. Runners, triathletes, gravel cyclists.
- Tools today: TrainingPeaks or Final Surge for plans, Strava/Garmin for
  data, Sheets for the business side.
- Disciplines on the roster: `running`, `cycling`, occasional `hyrox`.
- Pain: existing tools are powerful but dense. Hard to onboard non-elite
  athletes; hard to communicate weekly priorities simply.
- JTBD: *When I review a runner's week, I want a flag if their mileage
  ramp is unsafe before they tell me their knee hurts, so I can prescribe
  a deload rather than react to an injury.*

### C4 — The gym-based coach with a mixed roster

- Roster: 20–40 clients. Mix of in-person personal training, semi-private
  small-group, and online.
- Disciplines on the roster: heavy `general` and `strength`, some `team`
  (high-school and adult-league athletes), occasional `functional`.
- Pain: cannot afford four different apps for four kinds of client. Wants
  one mental model.
- JTBD: *When a new high-school basketball player joins, I want to start
  them in the right pillar vocabulary without having to invent a system,
  so I can serve them as professionally as I serve my strength clients.*

## Client personas

The same `Client` model carries every persona — the `disciplineId` selects
the pillar set, the metric vocabulary, and the program suggestions. All
client-facing surfaces speak gently; the risk vocabulary (ACWR, monotony,
strain) is coach-side only.

### CL1 — Sarah, the strength lifter

- 32, intermediate lifter, four-day split. Squat e1RM 183 kg.
- Discipline: `strength`.
- JTBD: *I want to know my lifts are moving up and my body is changing,
  without having to interpret charts.*
- Current frictions: feels guilty messaging the coach with small things;
  loses motivation when a heavy session doesn't produce a PR.

(Sarah is the canonical demo client. Her ACWR of 1.52 drives the priority
queue's top row, the load-risk chart, and the "spike" check-in thread.)

### CL2 — Marcus, the runner

- 41, training for a sub-3 marathon. Logs runs in Strava.
- Discipline: `running`.
- JTBD: *I want a coach who tells me when to push and when to back off, and
  I want a place to see the plan for the week without a 15-tab spreadsheet.*
- Current frictions: TrainingPeaks is overkill for him; WhatsApp threads
  with the coach get lost.

### CL3 — Naomi, the HYROX athlete

- 28, doubles partner. Trains six days a week mixing run, ski, sled,
  and barbell.
- Discipline: `hyrox`.
- JTBD: *I want one place to track all my training, not three.*
- Current frictions: strength tools ignore her runs; running tools ignore
  her wall balls.

### CL4 — Priya, the cyclist

- 35, road and gravel. FTP-led training. Knee niggle this block.
- Discipline: `cycling`.
- JTBD: *Tell me whether my training is building me or breaking me before
  the knee makes the call for me.*

### CL5 — Tom, the functional regular

- 39, six years of CrossFit-style training. Benchmark WODs every block.
- Discipline: `functional`.
- JTBD: *I want a clear PR history and a sense of where my conditioning
  vs strength balance is.*

### CL6 — Jordan, the team-sport player

- 22, semi-pro basketball. Pre-season is conditioning-heavy; in-season is
  availability-first.
- Discipline: `team`.
- JTBD: *Keep me available for every game; tell my coach when I'm
  cooked.*

### CL7 — Dean, the general-fitness midlife client

- 55, returning to training after a decade off. Wants longevity and to
  keep up with his kids.
- Discipline: `general`.
- JTBD: *I want a coach who treats me like an athlete, not a chore, and
  shows me I'm making progress without scaring me with sport-coach jargon.*

## The mixed-roster coach, illustrated

The implemented demo seed (`prisma/seed.ts`) places eight clients across
six disciplines on Coach Alex Chen's roster, deliberately to surface the
mixed-roster problem:

| Client id | Discipline | Why on the roster |
| --- | --- | --- |
| `sarah-jones` | `strength` | Lead demo persona; ACWR spike drives priority #1. |
| `marcus-lee` | `running` | Shows endurance pillar vocabulary. |
| `priya-shah` | `cycling` | Shows FTP/TSS pillar vocabulary. |
| `dean-okafor` | `general` | Shows the gentler general-fitness pillar set. |
| `tom-reilly` | `functional` | Shows WOD pillar vocabulary. |
| `naomi-park` | `hyrox` | Shows hybrid-event pillar vocabulary. |
| `jordan-reyes` | `team` | Shows availability-first vocabulary. |
| `mia-carter` | `strength` | Second strength client, for filter-by-discipline UX. |

A coach with this exact roster today would need four apps. With Metron,
the home screen ranks all eight, the roster filters by discipline chips,
and the priority queue speaks each client's vocabulary.

## Anti-personas

We are *not* building for:

- **Powerlifting-only meet preppers** with a single annual focus — TrueCoach
  serves them adequately and they don't value the multi-discipline model.
- **Bodybuilding posedown clients** — the pillar system doesn't speak to
  their training reality (carb manipulation, posing practice, peak week).
- **Pure programming-as-a-product sellers** — coaches who sell a $99 PDF and
  don't run a relationship. Metron's pricing and feature set assume a
  one-to-one relationship.
- **Studios over 20 coaches** — the Studio tier is built for 2–5 coaches.
  Larger gyms are an Enterprise conversation.

→ Next: [03 — Disciplines](./03_DISCIPLINES.md)
