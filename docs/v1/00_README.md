# Metron — v1 documentation set

Status: Authoritative

## What Metron is

Metron is a coach operating system for independent and small-team strength,
endurance, hybrid, and general-fitness coaches. One coach runs a mixed roster
— a 55-year-old picking up barbells, a marathoner, a HYROX athlete, a cyclist,
a basketball player, a midlife general-fitness client — and the platform
adapts the pillar labels, the key metrics, the program suggestions, and the
priority-queue wording to each client's discipline. The coach surface answers
one question every Monday morning: *who needs attention, why, what to do
next.* The client surface answers a different question every day: *what
should I do today, and am I getting better.*

The bet is that calm, evidence-led weekly decisions beat dashboards-as-noise,
and that a multi-discipline taxonomy is the right wedge against single-sport
incumbents (TrueCoach, Trainerize, TrainingPeaks). The MVP ships as a Next.js
app with SQLite + Prisma persistence, an iOS phone frame on desktop, and a
hand-rolled SVG chart set — no third-party chart libraries, no ML services,
no AI dependency in the critical path. AI is a Phase 3 draft layer that the
coach always approves before anything reaches a client.

## Table of contents

| # | Doc | One-line |
| --- | --- | --- |
| 01 | [Vision](./01_VISION.md) | Why Metron exists, the bet, the calm-decision-loop thesis. |
| 02 | [Personas & JTBD](./02_PERSONAS_AND_JTBD.md) | Coach + client personas and jobs-to-be-done. |
| 03 | [Disciplines](./03_DISCIPLINES.md) | The seven-discipline taxonomy and how it shapes the product. |
| 04 | [Information architecture](./04_INFORMATION_ARCHITECTURE.md) | Site map of both surfaces, tabs, bottom-nav. |
| 05 | [Design system](./05_DESIGN_SYSTEM.md) | Tokens, type, status dots, discipline colors, iOS chrome. |
| 06 | [Data model](./06_DATA_MODEL.md) | Every Prisma model with field semantics and ERD. |
| 07 | [API contract](./07_API_CONTRACT.md) | Every implemented API route, request and response shape. |
| 08 | [Six pillars analytics](./08_SIX_PILLARS_ANALYTICS.md) | Pillar computation, per discipline. The Q→conclusion→source chart pattern. |
| 09 | [Programs & exercises](./09_PROGRAMS_AND_EXERCISES.md) | Program builder mental model, exercise library taxonomy. |
| 10 | [Check-ins & messaging](./10_CHECK_INS_AND_MESSAGING.md) | Weekly check-in shape, thread model, coach reply workflow. |
| 11 | [Calendar & scheduling](./11_CALENDAR_AND_SCHEDULING.md) | Week, agenda, services, availability, pending bookings. |
| 12 | [Reports & exports](./12_REPORTS_AND_EXPORTS.md) | Client and roster reports, exports, GDPR data access. |
| 13 | [AI layer](./13_AI_LAYER.md) | Draft-and-approve AI pattern. Five Phase-3 jobs. Audit trail. |
| 14 | [Onboarding & auth](./14_ONBOARDING_AND_AUTH.md) | Sign-in, three-step coach setup, client accept-invite, RBAC. |
| 15 | [Business model](./15_BUSINESS_MODEL.md) | Starter / Pro / Studio pricing and Stripe outline. |
| 16 | [Go-to-market](./16_GO_TO_MARKET.md) | Beachhead, channels, content engine, partnerships. |
| 17 | [Engineering standards](./17_ENGINEERING_STANDARDS.md) | Stack, conventions, lint/test/build. |
| 18 | [Roadmap](./18_ROADMAP.md) | Now / Next / Later with sizing. |
| 19 | [Risks & open questions](./19_RISKS_AND_OPEN_QUESTIONS.md) | Honest risk register with mitigation. |
| 20 | [Glossary](./20_GLOSSARY.md) | Every domain term defined. |

Each doc carries a Status indicator at the top: **Authoritative** for sections
that match the shipped implementation, **Proposed** for forward-looking
sections that the schema or code does not yet support.

## Run the app locally

See the [root README](../../README.md). One-line summary: `npm install && npm
run db:push && npm run db:seed && npm run dev` then open
<http://localhost:3000>.
