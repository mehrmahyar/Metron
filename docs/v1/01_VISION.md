# 01 — Vision

Status: Authoritative

## The problem

Independent coaches who manage 10–40 clients across mixed disciplines all
hit the same wall. Their stack is a stitched chain of single-purpose tools —
Google Sheets for programming, WhatsApp for check-ins, Calendly for booking,
Stripe for payment, a Notion page per client for notes, a fitness platform
(TrueCoach, Trainerize) for whichever subset the platform supports. Every
Monday they pull the threads together by hand: scroll five conversations,
open three spreadsheets, eyeball who looks tired, who skipped Friday, who
moved up. By the time a coach has surveyed a roster of 20, they have spent
two hours doing pattern-matching that the data already knows.

The available "coach platforms" each fail in one of two ways. The strength
incumbents (TrueCoach, Trainerize) are built for one sport — try to run a
hybrid client through them and the metrics, the program structure, and the
check-in vocabulary all fight you. The endurance incumbents (TrainingPeaks,
Final Surge) are the same story in reverse. None of them turn the data into
a weekly decision queue. They show you charts; you still have to interpret.

## The bet

Two convictions drive Metron's design:

**Multi-discipline first.** A modern coach's roster is mixed. The taxonomy
that lets one app serve a strength lifter, a marathon runner, a HYROX
competitor, a cyclist, a CrossFit regular, a basketball player, and a
midlife general-fitness client side by side — with the right pillar labels,
metrics, and program shapes for each — is a moat that the single-sport
incumbents cannot copy without a ground-up rewrite. The taxonomy lives in
data (the `Discipline` table), not in code branches.

**A weekly decision loop, not a dashboard.** Charts are not the product;
decisions are. Metron's home screen is a priority queue with four to six
flagged clients, each carrying a one-sentence "why" and one-tap "what next."
The chart pattern below the queue is consistent: every chart is framed by
a question, answered by a one-sentence conclusion, and footed by a source
caveat. The cognitive load on a Monday morning drops from "scan everything"
to "review what changed."

## The product, in one sentence

Metron is a calm, evidence-backed weekly decision loop for coaches running
mixed-discipline rosters. See [03 — Disciplines](./03_DISCIPLINES.md) for
the taxonomy that powers it, [08 — Six pillars analytics](./08_SIX_PILLARS_ANALYTICS.md)
for how the evidence is computed, and [04 — Information architecture](./04_INFORMATION_ARCHITECTURE.md)
for how the surface is laid out.

## Two surfaces, one app

| Surface | Path | Who | Job |
| --- | --- | --- | --- |
| Coach | `/coach` | The coach | "Who needs attention. Why. What next." |
| Client portal | `/c` | The client | "What should I do today. Am I improving." |

The coach surface is analytics-rich and uses the full pillar vocabulary
(ACWR, PEI, e1RM, monotony). The client portal is the same data spoken
gently — no risk language, no pillar dashboards, no thresholds. The same
underlying records (`Client`, `Checkin`, `WorkoutLog`, `Thread`) feed both.

Every route in the MVP renders inside an [iOS phone frame](./05_DESIGN_SYSTEM.md)
on desktop and full-screen on mobile. The shipped MVP persists everything to
local SQLite via Prisma — no Docker, no cloud dependency to run the demo.

## What we are not

- Not a programming AI. Programs are human-authored; AI drafts message
  replies and decision briefs, never workouts. See [13 — AI layer](./13_AI_LAYER.md).
- Not a marketplace. Clients are invited by the coach, not discovered.
- Not a billing platform. Stripe handles payment; the coach owns the
  client relationship.
- Not a wearable ingest pipeline (yet). Strava, Garmin, and Whoop hooks
  are on the roadmap but Phase 2+. See [18 — Roadmap](./18_ROADMAP.md).

## Why now

Three trends converge. Independent online coaching is growing —
post-pandemic, the "S&C coach with a personal client roster" segment has
roughly doubled by most industry estimates. Hybrid training (HYROX, the
DEKA series, marathon-with-strength) has normalized a multi-discipline
client. And no incumbent has shipped a true multi-discipline data model;
they all assume you pick a lane.

The opening is small but real. Metron is the wedge.

→ Next: [02 — Personas & JTBD](./02_PERSONAS_AND_JTBD.md)
