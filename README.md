# Metron — Multi-discipline Coaching Platform

A coach operating system for independent coaches with mixed rosters (strength · running · cycling · HYROX · functional · team · general). Per-client pillars, decision-loop home, weekly check-ins, live workout logger, calendar with bookings, printable reports, CSV exports.

Two surfaces:
- **Coach** (`/coach/*`) — priority queue, roster, programs, calendar, inbox, reports, settings.
- **Client portal** (`/c/*`) — today's session, live workout logger, weekly check-in, inbox with coach.

Every desktop view renders inside an iOS phone frame (390×844 nominal); full-screen on mobile.

---

## Run locally

You'll need Node 18.18+ (Node 20 LTS recommended).

```bash
# 1. Install (postinstall runs `prisma generate`)
npm install

# 2. Push schema + seed
cp .env.example .env
npm run db:push
npm run db:seed   # creates demo coach: alex@metron.app / demo1234

# 3. Run
npm run dev
```

Open <http://localhost:3000>.

### First-time flow (test users)

1. Visit `/sign-up`, create a coach account.
2. Finish the 3-step onboarding wizard. You'll get copyable invite links for any clients you added.
3. Open an invite link in an incognito window — set a password, complete client profile. You're now signed in as the client.
4. From the client portal: submit a check-in (`/c/check-in`), log a workout (`/c/workout`), reply to the coach (`/c/inbox/coach`).
5. Back in the coach surface: roster updates with the new check-in summary, pillar tiles refresh, inbox shows the new thread.

The demo coach (`alex@metron.app / demo1234`) ships with 8 clients across 6 disciplines so you can explore without inviting anyone.

---

## Test-user smoke checklist

- [ ] `/sign-up` creates a coach and lands on onboarding
- [ ] Onboarding step 1: profile + niches saved
- [ ] Onboarding step 2: invite links copyable
- [ ] Onboarding step 3: starter program cloned
- [ ] `/accept-invite?token=…` validates token and creates client account
- [ ] Coach roster shows real clients (scoped to session)
- [ ] Roster Pulse renders pillar matrix (dot per pillar per client)
- [ ] Client profile pillar tiles match discipline labels
- [ ] Analytics drilldowns: perf / load / onerm / adapt / precision / body each render
- [ ] Cross-pillar views: radar / blocks / cohort / goals each render
- [ ] Check-in form submits → coach sees summary in inbox thread
- [ ] Workout logger auto-persists set taps; "Finish session" closes
- [ ] Coach reply persists in inbox; client sees it
- [ ] Calendar week view renders sessions
- [ ] Program assign flow: select clients → assign → client home shows new program
- [ ] Coach notes: add → list → delete
- [ ] Settings: profile edit, notifications toggle, appearance light/dark, password change
- [ ] Billing + Integrations render blurred with "Under Construction" badge
- [ ] Reports: client print page renders + Cmd+P shows clean printable
- [ ] Reports: roster CSV downloads
- [ ] Sign-out clears session and redirects to /sign-in

---

## Deploy to Vercel + Postgres

1. **Switch the provider.** In `prisma/schema.prisma`, change:
   ```
   provider = "sqlite"
   ```
   to:
   ```
   provider = "postgresql"
   ```

2. **Provision a Postgres** (Vercel Postgres, Neon, Supabase, Railway, etc.). Copy the connection string.

3. **Env vars on Vercel:**
   - `DATABASE_URL` — your Postgres connection string
   - `SEED_DEMO=0` (production should not auto-seed)

4. **Deploy:** `vc deploy` or push to a Vercel-linked branch.

5. **Migrate:** Vercel build runs `prisma generate` via postinstall. Run `npx prisma db push` against the production DB once (locally with `DATABASE_URL` pointed at prod) or add a build step.

---

## Reset local DB

```bash
rm prisma/dev.db
npm run db:push && npm run db:seed
```

---

## Stack

- **Next.js 14** (App Router, TypeScript strict)
- **Prisma** + **SQLite** (dev) / **Postgres** (prod)
- **Tailwind** + CSS-variable design tokens (light + dark)
- **Auth**: scrypt password hashing, opaque session tokens in DB, HTTP-only cookies (30-day rolling)
- **Hand-rolled SVG charts** — no chart library

## Architecture

- `app/` — Next.js routes
- `app/api/auth/*` — sign-up · sign-in · sign-out · me · accept-invite
- `app/api/*` — REST: clients, programs, checkins, workout-logs, threads, services, calendar, bookings, notes, exports, onboarding
- `lib/auth.ts` — session + invite token primitives
- `lib/analytics/` — pillar computation, decision briefs, metric primitives (e1RM, ACWR, PEI, TSS, FTP, VDOT, etc.)
- `lib/data.ts` — Prisma data loaders for cross-page reads
- `components/` — shared UI primitives (Card, Avatar, BottomNav, charts)
- `prisma/schema.prisma` — full data model
- `prisma/seed.ts` — idempotent seed; gated on `SEED_DEMO` env

## Docs

Full product docs live in `docs/v1/` (vision, personas, disciplines, IA, design system, data model, API contract, six pillars, programs, check-ins, calendar, reports, AI, onboarding, business model, GTM, engineering standards, roadmap, risks, glossary). Source design canvas under `docs/v1/_design-canvas/Metron/`.
