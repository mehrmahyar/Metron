# 04 — Information architecture

Status: Authoritative

This doc maps the routes that ship in the MVP. The implemented surface is
two Next.js App-Router trees under `/coach` and `/c`, plus an API tree
under `/api`. Every page renders inside an [iOS phone frame](./05_DESIGN_SYSTEM.md).

→ Previous: [03 — Disciplines](./03_DISCIPLINES.md) · Next: [05 — Design system](./05_DESIGN_SYSTEM.md)

## Two surfaces

| Surface | Root | Bottom nav |
| --- | --- | --- |
| Coach | `/coach` | Home · Clients · Calendar · Programs · Inbox · Reports |
| Client portal | `/c` | Home · Workout · Progress · Check-In · Inbox |

The bottom-nav definitions live in `components/coach-nav.tsx` and
`components/client-nav.tsx`.

## Coach surface site map

```
/coach                            — Home (priority queue, 4 flagged clients)
/coach/clients                    — Roster with discipline filter chips
/coach/clients/new                — Invite a new client (name + discipline + goal)
/coach/clients/scan               — Pillar scan (load risk, adaptation, etc.)
/coach/clients/[id]               — Client profile (6 pillar tiles)
/coach/clients/[id]/program       — Profile tab: assigned program + sessions
/coach/clients/[id]/history       — Profile tab: history (per-pillar in roadmap)
/coach/clients/[id]/notes         — Profile tab: private notes
/coach/clients/[id]/body          — Profile tab: body composition
/coach/clients/[id]/analytics     — Drilldown index
/coach/clients/[id]/analytics/perf       — Performance (e1RM + PRs)
/coach/clients/[id]/analytics/onerm      — 1RMs dashboard
/coach/clients/[id]/analytics/load       — ACWR + load risk bands
/coach/clients/[id]/analytics/adapt      — Adaptation (PEI, monotony)
/coach/clients/[id]/analytics/precision  — Precision (planned vs actual)
/coach/clients/[id]/analytics/body       — Body comp (BW + BF%)
/coach/calendar                   — Week view
/coach/calendar/agenda            — Agenda (what's next)
/coach/calendar/availability      — Set weekly availability
/coach/calendar/bookings/pending  — Pending bookings approval queue
/coach/calendar/events/[id]       — Event detail
/coach/calendar/services          — Bookable services list
/coach/calendar/services/new      — Create service
/coach/calendar/services/[id]     — Edit service
/coach/programs                   — Programs list
/coach/programs/new               — Program builder (new)
/coach/programs/[id]              — Program detail / builder
/coach/programs/[id]/assign       — Assign program to clients
/coach/exercises                  — Exercise library
/coach/exercises/new              — New exercise
/coach/exercises/[id]             — Exercise detail
/coach/inbox                      — Threads list
/coach/inbox/[threadId]           — Thread (with persistent compose)
/coach/reports                    — Reports landing
/coach/reports/clients/[id]       — Generated client report
/coach/reports/roster             — Roster report
/coach/reports/exports            — Exports / GDPR data requests
/coach/settings                   — Coach settings
```

## Client portal site map

```
/c                       — Home (today's session)
/c/workout               — Live workout logger (rest timer + set marker)
/c/workout/history       — Workout history
/c/progress              — Getting stronger / fitter (gentle progress view)
/c/check-in              — Weekly check-in (5 sliders + pain + reflection)
/c/check-in/history      — Past check-ins
/c/inbox                 — Inbox (chat with coach)
/c/inbox/coach           — Specific coach thread
```

## API site map

See [07 — API contract](./07_API_CONTRACT.md) for full request and response
shapes. The implemented routes are:

```
GET    /api/clients[?discipline=…]
POST   /api/clients
GET    /api/clients/[id]
GET    /api/disciplines
GET    /api/programs[?discipline=…]
POST   /api/programs
GET    /api/exercises[?discipline=…]
POST   /api/exercises
GET    /api/priorities
GET    /api/threads
GET    /api/threads/[id]/messages
POST   /api/threads/[id]/messages
GET    /api/calendar
POST   /api/checkins
POST   /api/workout-logs
GET    /api/services
```

## The nine product sections (from the design canvas)

The design canvas (`Metron(new design)/app.jsx`) organises every artboard
into nine sections. They map cleanly onto the implemented routes:

| # | Section | Implemented routes |
| --- | --- | --- |
| 1 | Decision loop | `/coach`, `/coach/clients/scan` |
| 2 | Clients | `/coach/clients`, `/coach/clients/new` |
| 3 | Client profile | `/coach/clients/[id]` and its tabs |
| 4 | Evidence drilldowns | `/coach/clients/[id]/analytics/*` |
| 5 | Analytical drilldowns | (Proposed — radar, scatter, cohort) |
| 6 | Programs & exercises | `/coach/programs/*`, `/coach/exercises/*` |
| 7 | Calendar | `/coach/calendar/*` |
| 8 | Comms (inbox + reports) | `/coach/inbox/*`, `/coach/reports/*` |
| 9 | Client portal + onboarding | `/c/*`, sign-in (Proposed) |

Sections 1, 2, 3, 4, 6, 7, 8, and 9 are Authoritative (shipped). Section 5
(analytical drilldowns: pillar radar, 1RM dashboard, block-vs-block
comparison, volume × intensity scatter, cohort positioning) is Proposed.

## Client-profile tab structure

The profile is a tabbed view over a single `Client` record:

```
/coach/clients/[id]                     Overview (6 pillar tiles + check-in card)
                          ├─ Program   Assigned program + sessions
                          ├─ History   Per-pillar history
                          ├─ Notes     Private coach notes
                          ├─ Body      Body composition detail
                          └─ Analytics Drilldown index → 6 charts
```

The tab strip is rendered by `components/profile-tabs.tsx`. Tab vocabulary
adapts to discipline (e.g. for `general` clients the "Analytics" tab is
relabeled "Trends" in the design canvas; this is Proposed in the
implementation).

## Bottom-nav definitions

```ts
// Coach
[home, clients, calendar, programs, inbox, reports]

// Client portal
[home, workout, progress, checkin, inbox]
```

Six tabs on coach is one over the iOS guideline; the design accepts this
because Reports is a low-frequency destination and the icon strip
visually de-emphasises it. The client portal stays at five.

## Routing rules

- Server components by default; `"use client"` only on interactive leaves
  (composer, sliders, builder forms).
- All API routes set `export const dynamic = "force-dynamic"` to avoid
  Next's RSC caching of fresh DB reads in development.
- Slug-style ids: clients, programs, and exercises use slugified ids
  (`sarah-jones`, `hypertrophy-block`, `back-squat`). Threads use a `t-`
  prefix (`t-sarah`). Calendar events use `ev-` numeric ids.

→ Next: [05 — Design system](./05_DESIGN_SYSTEM.md)
