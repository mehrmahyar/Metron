# 18 — Roadmap

Status: Authoritative for "Now"; Proposed for everything else.

→ Previous: [17 — Engineering standards](./17_ENGINEERING_STANDARDS.md) · Next: [19 — Risks and open questions](./19_RISKS_AND_OPEN_QUESTIONS.md)

## Now (shipped)

What's in the MVP today, verified end-to-end with `npm run build` and
demo data smoke tests.

| Capability | Surface | Notes |
| --- | --- | --- |
| iOS phone frame on every route | Desktop + mobile | Ported from REVISION canvas |
| 7-discipline taxonomy | Schema + UI | `strength / running / cycling / hyrox / functional / team / general` |
| Per-discipline pillar labels | Client profile, Roster Pulse, priority items | Adapts to `client.disciplineId` |
| `DisciplineBadge` + icon | Roster, profile, priority items, Pulse | Tinted pill with line icon |
| Roster Pulse screen | `/coach/clients/pulse` | Pillar dot matrix + aggregate band |
| Discipline filter chips | Roster | Filter `/coach/clients` by discipline |
| Coach Home priority queue | `/coach` | Hand-curated demo priorities + discipline badges |
| Clients list + cards + Pulse view | `/coach/clients` | Search + flag filter + discipline filter |
| Client profile + 6 tabs | `/coach/clients/[id]` | Overview, Program, Analytics, Body, History, Notes |
| Programs CRUD | `/coach/programs` | List, new, edit (builder shell), assign (shell) |
| Exercise library CRUD | `/coach/exercises` | List, new, detail (shell) |
| Calendar week + agenda | `/coach/calendar` | HourGrid week + linear agenda |
| Services CRUD | `/coach/calendar/services` | List, new, edit |
| Coach inbox + thread | `/coach/inbox` | Live messaging persists to SQLite |
| Client portal home + check-in + workout logger | `/c` | Sliders + pain note + reflection |
| Onboarding (sign-in, coach setup, accept invite) | `/sign-in`, `/onboarding`, `/accept-invite` | Static, ready to wire to Auth.js |
| 13 REST API routes | `/api/*` | Clients, programs, exercises, calendar, services, threads, messages, check-ins, workout logs, disciplines, priorities |
| Server-side Prisma loaders | `lib/data.ts` | Single source of truth for UI data |
| SQLite + Prisma seed | `prisma/dev.db` | 7 disciplines, 8 clients, 48 pillars, 8 programs, 12 exercises |

**Outcome**: a friend can `git clone`, `npm install`, `npm run db:push && npm run db:seed && npm run dev`, and have a fully interactive MVP in under 90 seconds.

## Next (2–4 weeks)

The highest-ROI follow-ups before public launch.

| # | Item | Owner | Size | Why |
| --- | --- | --- | --- | --- |
| N1 | Per-discipline analytics drilldowns | UI + analytics | 2 wks | The pillar tiles show values; the drilldowns need real per-discipline charts (running mileage curve, cycling FTP trend, etc.). |
| N2 | AI decision-brief wiring | Backend + LLM adapter | 1 wk | The card is in the UI; route + prompt + AiRun audit row needed. |
| N3 | Auth.js magic-link | Backend | 1 wk | Replace the hardcoded coach with real sessions. |
| N4 | Multi-coach organisations | Schema + UI | 2 wks | `CoachMembership` + `ClientAssignment` enforcement; Studio tier requirement. |
| N5 | Stripe Checkout for subscriptions | Backend | 1 wk | Starter + Pro + Studio billing. |
| N6 | Per-client billing (Stripe Connect) | Backend | 1.5 wks | Pro-tier monetisation. |
| N7 | Postgres production deploy | Infra | 0.5 wk | Schema is already Prisma; swap datasource provider. |
| N8 | Program builder edit dialogs + version diff | UI | 2 wks | Closes the assignment loop. |

Total: ~11 person-weeks. Realistic with two engineers in two months.

## Later (3–6 months)

| # | Item | Size | Notes |
| --- | --- | --- | --- |
| L1 | Native push notifications | 2 wks | PWA web push first, then iOS app |
| L2 | iOS app (TestFlight) | 6 wks | Capacitor or native SwiftUI shell |
| L3 | External calendar sync (CalDAV/ICS) | 1 wk | Read-only feed |
| L4 | GDPR data exports pipeline | 1.5 wks | Worker + R2 storage |
| L5 | Marketplace coach directory | 4 wks | Conditional on >1,000 active coaches |
| L6 | White-label (Studio) | 2 wks | Logo, accent color, custom domain |
| L7 | Zapier integration | 1 wk | Webhook hooks for major events |
| L8 | Wearable integration (Garmin, Whoop, Strava) | 6 wks | Per-discipline metric ingest |
| L9 | Spanish + French translations | 2 wks | Manual review by certified coaches |
| L10 | AI insight cards on Coach Home | 1 wk | Roster-level patterns |
| L11 | AI suggested replies in inbox | 1 wk | Coach approves/rewrites |
| L12 | Eval suite + prompt versioning | 1 wk | Tooling for AI iteration |

## Out of scope (for v1)

- B2C coach-matching marketplace.
- A "fitness social network."
- Heart-rate-based training prescriptions (we ingest data, we don't
  prescribe HR zones in v1).
- Live video coaching inside the app.
- Generic content library (we're a tools company; coaches own content).

## Sequencing rationale

The Next column reflects a single principle: **what's the minimum that
moves the platform from a demo to a paid product**. That's Auth → AI
brief → Stripe → drill-downs, in that order, because:

- Auth unblocks real users.
- The AI brief is the most demonstrable differentiator vs incumbents.
- Stripe unblocks monetisation.
- Per-discipline drill-downs deepen the wedge.

Multi-coach orgs and Connect billing follow because Studio is the highest-ARPU tier.

The Later column reflects what the product **earns the right to do** by
shipping the Now column well — native, marketplace, white-label all
depend on coach density that doesn't exist yet.

## Versioning

- **v0.1** — current MVP (shipped).
- **v1.0** — Auth + AI brief + Stripe live. Public launch.
- **v1.5** — Studio + per-client billing.
- **v2.0** — iOS app + wearable ingest. Series A milestone.

See [16 — Go to market](./16_GO_TO_MARKET.md) for GTM alignment.
