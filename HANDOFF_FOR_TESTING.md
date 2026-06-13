# Metron — Testing Handoff

> A focused guide for a real coach + a real client to drive a hands-on testing session of the app. Updated 2026-06-06 after a full QA sweep.
>
> **What was verified:** 78/79 page routes return 200 (the only "non-200" is `/` which is a 307 redirect to sign-in — expected). 13/13 critical end-to-end mutation flows pass (check-in, workout log, message, calendar event, service CRUD, program/exercise create, settings save, sign-up + onboarding). All deterministic compute (Phase 0) is wired and produces real values from real logs.

---

## 1. Test credentials

Two pre-seeded accounts, both with the password `demo1234`.

| Role | Email | Password | Lands on |
| --- | --- | --- | --- |
| **Coach** | `alex@metron.app` | `demo1234` | `/coach` |
| **Client** | `sarah@metron.app` | `demo1234` | `/c` |

The client account is linked to the client record **Sarah Jones** — the lead demo persona. Sarah is intentionally seeded with an **ACWR spike (1.89), a pain flag, and dipped recovery**, so the priority queue shows real risk signal when the coach signs in.

> Anyone else (Jordan, Dean, Priya, Marcus, etc.) shows up in the coach's roster but has no login of their own — that's intentional for this round. To test "client logs in as someone else," sign up via the form on `/sign-up` (that flow creates a *coach* account; client invites are below).

---

## 2. How to run

```bash
# from the project root
npm install
npx prisma db push --skip-generate         # creates the SQLite dev db
npm run db:seed                             # writes the demo coach + 8 clients + 12 weeks of history
npm run dev                                 # http://localhost:3000
```

To reset to a clean state (e.g. before a fresh test session):

```bash
rm -f prisma/prisma/dev.db
npx prisma db push --skip-generate
npm run db:seed
```

The seed is **idempotent** — if `alex@metron.app` already exists, the demo-seed step is skipped. So always remove the `.db` file when you want to fully reset.

---

## 3. The Monday-morning coach flow (the headline)

The single most important thing to test. Sign in as `alex@metron.app`.

1. **Home (`/coach`)** — the priority queue should rank **Sarah Jones at the top (RISK · Load spike)**, then Jordan Reyes (RISK · Adherence), then Dean Okafor (warn · Review due, 21d no check-in), then Priya Shah (warn · Pain flagged). The big ring gauge at the top is the **roster MetronScore** — a deterministic mean of per-client health. Click any priority card → opens the client profile.
2. **Sarah's profile (`/coach/clients/sarah-jones`)** — the six pillar tiles are **computed from her real logged data** (not seeded strings). Expect to see Load tile in **risk red** with the computed ACWR; Performance in good green. The MetronScore ring around her avatar mirrors her per-client health.
3. **Click the Load tile** → opens `/coach/clients/sarah-jones/analytics/load`. There's a small **"ⓘ How to read this"** chip next to "Current" — click it. It shows the **ACWR formula**, the source, and an **honest caveat** that ACWR is contested in the literature. (This is the "evidence-led, no AI gimmicks" stance in practice.)
4. **Inbox → reply to Sarah** — open `/coach/inbox/t-sarah`, type a message, send. Sign in as Sarah (`sarah@metron.app`) in another browser/window → her inbox shows your reply.

If those four steps work, the core decision loop is alive.

---

## 4. What to test on the coach side

| Surface | What works | How to test |
| --- | --- | --- |
| Sign in / sign out | ✅ | sign in, click avatar → sign out from `/coach/settings` |
| Sign up new coach | ✅ | `/sign-up` → enters onboarding wizard |
| Onboarding | ✅ | `/onboarding` → enter name, niches, click Continue |
| Coach Home priority queue | ✅ Computed | `/coach` — ranked by real signals |
| Roster (`List · Cards · Pulse`) | ✅ | `/coach/clients` — search, flag filter, discipline chips |
| Roster Pulse | ✅ | `/coach/clients/pulse` — 6×N dot matrix |
| Roster Scan | ✅ | `/coach/clients/scan` — per-pillar drill |
| Client profile | ✅ Computed pillars | `/coach/clients/{id}` |
| Per-pillar drilldown (all 16 keys) | ✅ Computed | `/coach/clients/{id}/analytics/{pillarKey}` — Trend / Sessions / Compare / Insights tabs |
| Cross-pillar pages | ✅ | `/.../analytics/{radar, blocks, cohort, goals}` |
| Client history | ✅ Computed | `/coach/clients/{id}/history` — real PRs, sessions, check-ins, messages |
| Client body | ✅ DB-backed | `/coach/clients/{id}/body` |
| Client notes | ✅ CRUD | `/coach/clients/{id}/notes` — add, edit, delete |
| Client program (assignment) | ⚠ partial | `/coach/clients/{id}/program` reads from a static demo layout — visual is good, but the *active program* the coach sees here is the seeded layout, not the real assigned program. See "Known limitations" below. |
| New client / invite | ✅ | `/coach/clients/new` |
| Inbox listing | ✅ DB-backed | `/coach/inbox` — shows real DB threads |
| Inbox thread | ✅ Persists | `/coach/inbox/{id}` — send a message, refresh, it's there |
| Calendar week view | ✅ | `/coach/calendar` |
| **New event** | ✅ **NEW** | click `+` from `/coach/calendar` → fills form → creates a real event |
| Agenda | ✅ DB-backed | `/coach/calendar/agenda` |
| Event detail | ✅ DB-backed | `/coach/calendar/events/{id}` |
| Services list | ✅ DB-backed | `/coach/calendar/services` |
| **New service** | ✅ **NEW** | `/coach/calendar/services/new` — form persists |
| **Edit service** | ✅ **NEW** | `/coach/calendar/services/{id}` — PATCH works |
| Availability windows | ✅ | `/coach/calendar/availability` |
| Pending bookings | ✅ | `/coach/calendar/bookings/pending` |
| Programs list | ✅ | `/coach/programs` |
| New program | ✅ | `/coach/programs/new` |
| Program detail | ⚠ partial | `/coach/programs/{id}` shows a static program builder layout (heavy interactive UI; data layer not yet wired to DB) |
| Assign program | ✅ | `/coach/programs/{id}/assign` |
| Exercise library | ✅ | `/coach/exercises` |
| New exercise | ✅ | `/coach/exercises/new` |
| Exercise detail | ⚠ static | `/coach/exercises/{id}` — shows seeded fields |
| Reports | ✅ | `/coach/reports`, `/coach/reports/roster` (computed), `/coach/reports/exports` |
| Per-client report | ⚠ partial | reads from static layout — visual reference only |
| Printable views | ✅ | `/coach/reports/roster/print`, `/coach/reports/clients/{id}/print` |
| CSV exports | ✅ | `/api/exports/{roster,checkins,workouts}.csv` — all serve content |
| GDPR JSON export | ✅ | `/api/coach/export` |
| Settings · Profile | ✅ persists | `/coach/settings/profile` |
| Settings · Account | ✅ persists (password change, delete) | `/coach/settings/account` |
| Settings · Appearance | ✅ | `/coach/settings/appearance` |
| Settings · Billing | ✅ scaffold | `/coach/settings/billing` |
| Settings · Notifications | ✅ persists | `/coach/settings/notifications` |
| Settings · Integrations | "Manual-first by design" placeholder | `/coach/settings/integrations` — intentional, see strategy doc |

---

## 5. What to test on the client side (as Sarah)

| Surface | What works | How to test |
| --- | --- | --- |
| Sign in | ✅ | `sarah@metron.app / demo1234` |
| Home (`/c`) | ✅ DB-backed | greeting + today's session + readiness gauge from latest check-in |
| Workout (live logger) | ✅ Persists | `/c/workout` — tap rows, finish — POSTs to `/api/workout-logs/finish`, appears in Sarah's history immediately |
| Workout history | ✅ | `/c/workout/history` |
| Check-in | ✅ Persists | `/c/check-in` — 5 sliders + pain Y/N + reflection — POSTs to `/api/checkins` |
| Check-in history | ✅ | `/c/check-in/history` |
| Inbox | ✅ DB-backed | `/c/inbox` (and `/c/inbox/coach`) — receives coach replies |
| Progress overview | ✅ Computed | `/c/progress` — "you're getting stronger" chart from real logs + discipline-aware pillar tiles |
| Per-pillar progress drilldown | ✅ Computed | `/c/progress/{pillarKey}` — Trend / Sessions / Insights (no risk-tone shaming, no Compare tab — calm by design) |

**Tight loop to verify** (the most useful 2-minute test):
1. As Sarah, submit a check-in with `painFlag: true` and a note.
2. Sign in as Alex Chen (the coach) in another browser.
3. The Home priority queue should now show Sarah's flag move toward `pain` (the dominant signal changes deterministically).
4. As Alex, reply in the inbox.
5. Back to Sarah's `/c/inbox` — your message appears.

---

## 6. Known limitations (read before testing)

These were left intentionally for this round so a coach + client can exercise the **core decision loop**. Logging them so they aren't surprises:

- **`/coach/programs/{id}` (program builder detail)** and **`/coach/clients/{id}/program`** render a polished *static* layout (drag-handles, blocks, set rows). The list, create, and assign flows are DB-backed and persist; the *detail-view editing* surface is a UI scaffold that doesn't yet write back to `ProgramWeek`/`ProgramBlock`/`ProgramExercise`. Future work (Phase 2 T-08).
- **`/coach/exercises/{id}`** is a static layout — the list + create flow does persist.
- **`/coach/reports/clients/{id}`** uses a static layout for the visual; the *roster* report is computed.
- **Per-client billing (Stripe Connect)** and the **subscription Checkout** flow exist as scaffolds — UI present, the billing page renders, but no live Stripe sandbox is wired in this build.
- **Wearable integrations**, **nutrition tracking**, and **objective sleep tracking** are intentionally **not** in the product — this is a strategic focus call (see `METRON_STRATEGY_Competitive-Moat-and-Build-Roadmap.md`).
- **No LLM/AI calls anywhere.** The "Decision Brief," "Insights," and the priority "why" sentences are all built from **deterministic rules over real data**. Cost to run all of this: **$0**.

If a tester runs into a button that doesn't appear to do anything, those are the surfaces it'll most likely be on.

---

## 7. Demo data shape (what you'll see)

Seeded by `prisma/seed.ts` (deterministic — same numbers every reseed):

- **8 clients across 7 disciplines** on coach Alex's roster.
- **843 workout logs** spread over 12 weeks (~108 per client; Jordan deliberately fewer to fire the adherence flag; Sarah's current week deliberately spikes volume to drive ACWR).
- **93 check-ins** (~12 per client; Dean's gap is intentional to fire the review-due flag; Sarah & Priya have pain flags this week).
- **12 exercises**, **8 programs** (+ templates), **4 services**, **6 threads**, **8 calendar events**.

Expected priority queue immediately after a fresh seed:

```
RISK  Sarah Jones    Load — ACWR 1.89 (above the 1.3 safe band)
RISK  Jordan Reyes   Adherence — 25% of planned sessions completed
warn  Dean Okafor    Review due — no check-in for 21 days
warn  Priya Shah     Pain flagged this week
info  Marcus Lee     Recovery dipping
good  Tom Reilly
good  Naomi Park
good  Mia Carter
```

**Roster MetronScore ≈ 60/100** on a fresh seed.

---

## 8. If something breaks

1. **Stop the dev server.** (Ctrl-C in the terminal running `npm run dev`.)
2. **Delete the dev DB** and re-seed:
   ```bash
   rm -f prisma/prisma/dev.db
   npx prisma db push --skip-generate
   npm run db:seed
   ```
3. **Restart** `npm run dev`.

This recreates the entire `alex@metron.app` + `sarah@metron.app` state and all 12 weeks of history from scratch. Takes under 10 seconds.

If a specific page 500s, the dev server log (`npm run dev` stdout) will show the stack trace — it's almost always a missing seed row that the page assumes exists. Resetting fixes 99% of those.

---

## 9. What we want to learn

From the coach:
- Does the **priority queue** match how you'd actually triage your roster on a Monday? Are the four ranked signals (load / recovery / pain / review / adherence) the *right* signals?
- Does the **"how to read this"** disclosure on ACWR build trust or feel pedantic?
- The **deliberate exclusions** — no nutrition, no wearables, no AI workout generator — does the focus feel like a feature, or like missing features?
- Is the **multi-discipline** vocabulary (Pace/FTP/Splits/Availability/Consistency etc.) accurate and useful for the disciplines you coach?

From the client:
- Is the **MetronScore** motivating, or does it feel like a judgement?
- Is the **workout logger** fast enough to use during a real session?
- Is the **check-in** the right amount of friction (5 sliders + pain + reflection — too much? Too little?)?

Findings into Linear/Notion/whatever. We'll triage and feed into Phase 1.

---

Built and verified end-to-end on 2026-06-06.
