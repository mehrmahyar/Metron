# Metron — Platform Overview

A stakeholder-ready summary of what Metron is, what's shipped in the MVP, and where it's going.

---

## In one paragraph

Metron is a **coach operating system** for independent and small-team coaches who work with mixed rosters — a 55-year-old picking up barbells, a marathoner, a HYROX athlete, a cyclist, a basketball player, a midlife general-fitness client. One coach, seven disciplines, one workflow. The platform adapts the metrics that matter, the language used, and the program templates surfaced — all based on what each client is training for. Coaches open Metron Monday morning to one screen that answers a single question: *who needs attention, why, what to do next.* Clients open it daily to a different one: *what should I do today, and am I getting better.*

## The problem we're solving

Today, a coach with 25 clients across three sports juggles four to six tools:

- A program delivery app (TrueCoach / Trainerize)
- A spreadsheet for analytics they wish their delivery app had
- Calendly for booking
- Google Calendar for the actual schedule
- Email or DMs for check-ins
- A Notion doc for client notes

Every Monday they spend two hours stitching together a picture of who needs attention. Every Friday they spend another two writing weekly summaries. The information that should be one click away is scattered across six surfaces with no shared concept of a "client."

Worse, every tool in the stack assumes one sport. A coach with both strength and endurance clients sees "Performance / 1RMs / Load / Adaptation / Precision / Body" for everyone — fields that are right for the powerlifter and wrong for the marathoner.

## The bet

**Calm + evidence-led + multi-discipline beats dashboard-as-noise.**

Three product principles drop out of that bet:

1. **A weekly decision loop, not a dashboard.** The priority queue ranks clients by urgency and asks the coach to make one decision per item. No empty cells, no "drill in to see more" — every screen earns its existence by answering a question.
2. **Discipline as a first-class concept.** Every client belongs to one of seven disciplines (`strength · running · cycling · hyrox · functional · team · general`). Pillar labels, key metrics, check-in prompts, program suggestions, and the wording of priority items all adapt automatically.
3. **Coach-in-the-loop, always.** AI drafts; coach decides. Decision briefs, suggested replies, insight cards — every AI output is a draft that lands in front of the coach with approve / edit / reject controls. No silent rewrites of a client's plan.

## What's in the MVP today

Verified end-to-end (`npm run build` green; SQLite seed loads the full demo dataset; all routes render under an iOS device frame on desktop and full-screen on mobile).

**Coach surface — `/coach/*`**

- **Home** — date + greeting, pulse stats (checked-in / flagged / reviews due), priority queue of four flagged clients with discipline badges, weekly-reviewed footer.
- **Roster** — `List · Cards · Pulse` views. Search, flag filter, discipline filter chips, color-coded discipline badges on every card.
- **Roster Pulse** — single-screen pillar dot matrix: 6 pillars × N clients, aggregate distribution bar (X green / Y amber / Z risk), sorted worst-first. Each client's pillar labels come from their discipline.
- **Client profile** — hero with discipline badge, six pillar tiles labeled for that client's discipline, this-week check-in card with wellbeing dots + pain note + AI draft decision brief.
- **Programs** — list (Mine / Templates / Archived), search, new program form with discipline picker, builder shell, assign flow shell.
- **Exercise library** — search, pattern filter, favorites carousel, new exercise form with discipline tags.
- **Calendar** — week view (HourGrid with 7 days × hours 6 AM–8 PM), agenda, services list + create/edit, availability shell, pending bookings shell.
- **Inbox** — thread list with unread badges; thread detail with check-in summary banner, persistent message composer that posts to SQLite.
- **Reports + Settings** — shells ready to wire to generation pipeline.

**Client portal — `/c/*`**

- **Home** — today's session card, check-in due prompt, coach message preview, block progress.
- **Live workout logger** — exercise hero, last-time hint, set rows with tap-circles, rest timer.
- **Weekly check-in** — 5 wellbeing sliders, pain Y/N + note, free-text reflection.
- **Progress** — "you're getting stronger" hero chart, lifts with sparklines, bodyweight + goal progress, milestones.
- **Inbox** — single-thread chat with the coach, persistent composer.

**Onboarding**

- Sign-in (email + password + SSO buttons), coach 3-step setup wizard, client accept-invite.

**Backend**

- **Schema** — 13 Prisma models covering Coach, Discipline, Client, Pillar, Priority, Program, ExerciseLib, CalendarEvent, Service, Thread, Message, Checkin, WorkoutLog.
- **API** — 13 REST endpoints under `/api/*`. CRUD shipped for clients, programs, exercises, services, threads, messages, check-ins, workout logs, disciplines, priorities, calendar.
- **Seed** — 7 disciplines × 8 clients × 48 pillars × 8 programs × 12 exercises × 8 calendar events × 4 services × 6 threads × 3 messages.
- **Persistence** — SQLite via Prisma for local dev (zero-config); the same schema runs on Postgres in production.

**Polish**

- iOS device frame (status bar, dynamic island, home indicator) on every desktop route.
- Custom design system with CSS-variable tokens (light + dark ready), no third-party UI library.
- Hand-rolled SVG charts (sparklines, ACWR threshold-band line, heatmaps, pillar radar) — no chart library.

## The seven disciplines

| ID | For | Pillars (each client's profile shows these 6 tiles) |
| --- | --- | --- |
| `strength` | Lifters, powerlifting, hypertrophy | Performance · 1RMs · Load · Adaptation · Precision · Body |
| `running` | Road / trail / track | Performance · Pace · Load (ACWR) · Recovery · Adherence · Body |
| `cycling` | Road / gravel / indoor | Performance · FTP · Load (TSS) · Recovery · Adherence · Body |
| `hyrox` | Hybrid race prep | Performance · Splits · Load · Recovery · Adherence · Body |
| `functional` | CrossFit-style | Performance · WODs · Load · Recovery · Adherence · Body |
| `team` | Basketball, soccer, hockey | Performance · Availability · Load · Recovery · Adherence · Body |
| `general` | Beginners, midlife, longevity | Consistency · Strength · Cardio · Sleep · Mood · Body |

Adding an eighth (swimming, triathlon, climbing) is a seed-data change — no code edits required.

## What's next

The 11-person-week sequence between today's MVP and a public launch (full detail in `docs/v1/18_ROADMAP.md`):

| # | Item | Effort | Unlocks |
| --- | --- | --- | --- |
| N1 | Per-discipline analytics drilldowns | 2 wks | Real depth behind every pillar tile |
| N2 | AI decision-brief wiring (real LLM + AiRun audit) | 1 wk | Headline differentiator vs incumbents |
| N3 | Auth.js magic-link sessions | 1 wk | Real users |
| N4 | Multi-coach organisations | 2 wks | Studio tier |
| N5 | Stripe Checkout for subscriptions | 1 wk | Revenue |
| N6 | Per-client billing (Stripe Connect) | 1.5 wks | Pro-tier monetisation |
| N7 | Postgres deploy | 0.5 wk | Scale |
| N8 | Program builder edits + version diff | 2 wks | Closes the assignment loop |

## The business

**Three tiers** (full details in `docs/v1/15_BUSINESS_MODEL.md`):

| Tier | Price | Cap | Differentiators |
| --- | --- | --- | --- |
| Starter | $29 / coach / month | 15 clients | All disciplines, CRUD, calendar, inbox |
| Pro | $79 / coach / month | 60 clients | + AI decision brief, PDF reports, exports, Stripe payment-on-book |
| Studio | from $249 / month | 5 coaches, 250 clients | + multi-coach org, white-label, per-coach reports, dedicated CS |

**Beachhead**: independent strength & conditioning coaches with 10–30 clients on TrueCoach or Trainerize who want stronger analytics. Expand from there to hybrid coaches, then endurance-only, then small gyms and studios.

**Distribution**: a content engine — weekly newsletter (*The Coach OS*), technical blog, podcast guest spots — backed by partnerships with certifying bodies (NSCA / CSCS) and hybrid event organisers (HYROX). No paid acquisition at launch.

## The team's promise to the user

- Every screen earns its place. If we can't articulate the question a screen answers, it doesn't ship.
- No dark patterns. Cancel from the settings page in two clicks.
- Your data is yours. Export anywhere, anytime. Delete on request.
- AI drafts, coach decides. No silent rewrites of any client's plan.
- Calm by default. We optimise for the Monday morning coach, not for "engagement."

## How to evaluate this

1. **Run the app** (`npm install && npm run db:push && npm run db:seed && npm run dev` — under 90 seconds on a fresh machine). Open `http://localhost:3000`.
2. **Walk the three core flows**:
   - Coach Home → click Sarah Jones (strength) → see strength pillars
   - Back to roster → switch to Pulse view → click Marcus Lee (running) → see running pillars (different labels, same shape)
   - Inbox → t-sarah thread → send a message → refresh → confirms persistence to SQLite
3. **Read the docs in this order**: this Overview → `docs/v1/01_VISION.md` → `docs/v1/03_DISCIPLINES.md` → `docs/v1/18_ROADMAP.md`.

## Files in this folder

- `OVERVIEW.md` — this document.
- `README.md` — quick-start commands and architecture summary.
- `docs/v1/` — the complete documentation set (21 files: vision, personas, disciplines, IA, design system, data model, API contract, six pillars, programs, check-ins, calendar, reports, AI, onboarding, business model, GTM, engineering standards, roadmap, risks, glossary, plus a README index).
- `docs/v1/_design-canvas/` — the source design canvas (REVISION + new design folders) preserved for reference.
- `app/`, `components/`, `lib/`, `prisma/`, `public/` — the source code.
- `package.json`, `tsconfig.json`, `tailwind.config.ts`, etc. — standard Next.js + Prisma project files.

## Status, honestly

- **Authoritative** for: the discipline taxonomy, the schema, the UI shipped, the API surface, the demo data, the design system, the engineering conventions.
- **Proposed** for: AI decision brief wiring, multi-coach orgs, Stripe billing, GDPR export pipeline, native push, wearable integrations.

Every doc carries its own status indicator. The "Now" column in the roadmap is verifiable against the build today. Everything else is honestly labelled forward-looking.
