# CLAUDE.md — Metron operating manual

> The single context file Claude reads at the start of every session.
> If something here conflicts with `docs/v1/`, **`docs/v1/` wins** — update this file to match, don't rewrite canon.

---

## 1 · What Metron is (in 4 lines)

A multi-discipline **coach operating system**. Two surfaces: `/coach/*` (priority queue, roster, programs, calendar, inbox, reports) and `/c/*` (client portal — today's session, live workout logger, weekly check-in, inbox). Seven disciplines (`strength · running · cycling · hyrox · functional · team · general`) drive every pillar label, metric, and copy choice. **Calm + evidence-led + multi-discipline** is the bet — see [docs/v1/01_VISION.md](docs/v1/01_VISION.md).

For the full pitch read [OVERVIEW.md](OVERVIEW.md) once per session if you're touching product strategy.

---

## 2 · Hard rules (never break without asking)

These are non-negotiable. If a request implies breaking one, **stop and confirm** before acting.

1. **Deterministic-first.** No LLM calls, no third-party APIs, no mocked analytics. Every pillar value, priority score, and decision brief is computed from real `WorkoutLog` + `Checkin` rows via `lib/analytics/*`. See [docs/v1/13_AI_LAYER.md](docs/v1/13_AI_LAYER.md) for what AI *will* do and when — until then, ship deterministic code only.
2. **Discipline-aware everywhere.** Never hardcode pillar labels (`Performance · 1RMs · Load · Adaptation · Precision · Body` is strength-only). Always read from the loaded `Discipline`. Canon: [docs/v1/03_DISCIPLINES.md](docs/v1/03_DISCIPLINES.md).
3. **`docs/v1/` is canon.** Do not edit numbered docs (`00_*.md` through `20_*.md`) without an explicit user instruction. Read them; do not rewrite them.
4. **No new deps without a written reason.** No UI library, no chart library, no state-management library, no CSS-in-JS, no GraphQL. We own the surface. See [docs/v1/17_ENGINEERING_STANDARDS.md §What we deliberately don't do](docs/v1/17_ENGINEERING_STANDARDS.md).
5. **No nutrition, no wearables, no objective sleep tracking.** Strategic exclusion — see [METRON_STRATEGY_Competitive-Moat-and-Build-Roadmap.md](METRON_STRATEGY_Competitive-Moat-and-Build-Roadmap.md). If a user request implies adding one, flag it and ask.
6. **No schema migrations without permission.** Touching `prisma/schema.prisma` requires (a) user approval and (b) a corresponding update to [docs/v1/06_DATA_MODEL.md](docs/v1/06_DATA_MODEL.md).
7. **No silent rewrites of client plans.** AI / automation drafts; coach decides. Approve / edit / reject controls on every generated output.

---

## 3 · Stack (the real one, not the docs version)

| Layer | What | Where |
| --- | --- | --- |
| Framework | **Next.js 16** App Router (docs/v1 still says 14 — `package.json` is truth) | [package.json](package.json) |
| Language | TypeScript strict | [tsconfig.json](tsconfig.json) |
| DB (dev) | SQLite via Prisma | [prisma/schema.prisma](prisma/schema.prisma), [prisma/dev.db](prisma/dev.db) |
| DB (prod) | Postgres via Prisma (same schema) | see [README.md §Deploy](README.md) |
| Styling | Tailwind utilities + CSS-variable tokens (light + dark + discipline tints) | [app/globals.css](app/globals.css), [tailwind.config.ts](tailwind.config.ts) |
| Charts | Hand-rolled SVG | [components/charts.tsx](components/charts.tsx), [components/interactive-trend-chart.tsx](components/interactive-trend-chart.tsx) |
| Icons | Local SVG components | [lib/icons.tsx](lib/icons.tsx) |
| Auth | scrypt hashing, opaque session tokens in DB, HTTP-only cookies (30d rolling) | [lib/auth.ts](lib/auth.ts), [lib/auth-edge.ts](lib/auth-edge.ts) |

---

## 4 · Repository map (where things live)

```
app/                    Next.js routes (server-by-default)
  api/                  REST endpoints (force-dynamic, hand-rolled validation)
    auth/ bookings/ calendar/ checkins/ clients/ coach/
    disciplines/ exercises/ exports/ notifications/ onboarding/
    plans/ priorities/ programs/ services/ subscriptions/
    threads/ workout-logs/
  coach/                Coach surface (wrapped in PhoneShell)
  c/                    Client portal (wrapped in PhoneShell)
  sign-in/ sign-up/ onboarding/ accept-invite/
  layout.tsx page.tsx not-found.tsx globals.css

components/             Shared UI primitives. PhoneShell, charts, nav,
                        priority-item, pillar-drilldown, etc.
  ios-frame.tsx         <PhoneShell> — wraps every public route
  ui.tsx                Card, Avatar, BottomNav, primitives
  charts.tsx            Hand-rolled SVG sparklines, radars, heatmaps
  signature.tsx         OrbitalPillars hero
  pillar-drilldown.tsx  Reusable drilldown shell

lib/                    Data layer + analytics + utils
  db.ts                 Prisma singleton (prevents dev hot-reload exhaustion)
  data.ts               Server-only data loaders ("import 'server-only'")
  auth.ts auth-edge.ts  Session + invite token primitives
  types.ts              Shared TypeScript types
  icons.tsx             SVG icon components
  role-gate.ts          Role + permission guards
  billing.ts            Stripe primitives (scaffold)
  utils.ts demo-data.ts (demo-data is being phased out)
  analytics/            DETERMINISTIC ANALYTICS ENGINE — see §5
    cache.ts disclosures.ts drilldown-loader.ts insights.ts
    loaders.ts pillar-configs.ts priority.ts tiles.ts
    types.ts index.ts
    metrics/            Formula primitives (e1RM, ACWR, PEI, TSS, FTP, VDOT)
    pillars/            Per-pillar logic
    briefs/             Decision-brief generators

prisma/
  schema.prisma         Source of truth for the data model
  seed.ts               Idempotent demo seed (gated on SEED_DEMO)
  dev.db                (gitignored) local SQLite

docs/v1/                21 numbered canon docs (00–20). READ, DON'T REWRITE.
  _design-canvas/       Source design canvas — reference only.

agent-briefs/           T-NN briefs for big work. Format: see §10.
scripts/                One-off ts/sh scripts (backfill, seed sub-datasets, db swap)

OVERVIEW.md             Stakeholder-ready summary
README.md               Quick-start
HANDOFF_FOR_TESTING.md  Testing playbook
METRON_STRATEGY_*.md    Competitive moat + build roadmap
PILLAR_DRILLDOWN_PLAN.md  Per-pillar analytics drilldown plan
RESPONSIVE_PLAN.md      Mobile / desktop responsive plan
UX_AUDIT.md             UX audit findings
```

---

## 5 · The analytics engine (`lib/analytics/`)

The core IP. Touch it carefully. The flow:

```
WorkoutLog + Checkin rows
        │
        ▼
loaders.ts:loadAnalyticsContext(clientId)   ← cached. Returns PillarContext (last 90d).
        │
        ├─→ pillar-configs.ts:getPillarConfig(key).derive(ctx)
        │       → PillarDrilldownPayload { headlineValue, headlineTone,
        │         statTiles, question, pillarLabel, … }
        │
        ├─→ tiles.ts:loadPillarTiles(clientId)
        │       → six PillarTile[] for the profile grid + OrbitalPillars hero
        │       (T-01 wired this — tiles agree with drilldown headlines)
        │
        ├─→ priority.ts:rankRoster(coachId)
        │       → ordered PriorityItem[] for /coach home (T-02)
        │
        └─→ briefs/                  decision briefs for clients (T-03)
```

**The reuse rule:** if you're about to write an ACWR / e1RM / VDOT formula, stop. It exists in `lib/analytics/metrics/`. Reuse the derivers in `pillar-configs.ts` — they already produce the canonical headline number + tone.

**Data-quality:** every metric reports `enoughData` / confidence. The display layer must respect it — show `"—"` / `"Not enough data"` / muted tone when insufficient. See [docs/v1/08_SIX_PILLARS_ANALYTICS.md §Data quality safeguards](docs/v1/08_SIX_PILLARS_ANALYTICS.md).

---

## 6 · Conventions (the patterns you must follow)

### 6.1 Server vs client components
**Server by default.** Opt into `"use client"` only when the component owns state or uses browser APIs. The repo pattern when both are needed:

```
app/coach/clients/page.tsx          ← server component, fetches via lib/data.ts
app/coach/clients/clients-view.tsx  ← "use client", renders + filters
```

### 6.2 Data access
- All server-side DB access goes through `lib/data.ts` (marked `import "server-only"`).
- Never `import { db } from "@/lib/db"` from a component — go through a loader.
- API routes may use `db` directly when shape-conversion is trivial.

### 6.3 Design tokens
**Never hardcode a color, radius, or shadow.** Always:

```tsx
style={{ color: "var(--fg-primary)", background: "var(--bg-surface)" }}
```

Full token list: [app/globals.css](app/globals.css). Documented: [docs/v1/05_DESIGN_SYSTEM.md](docs/v1/05_DESIGN_SYSTEM.md). This is what powers dark mode + discipline tints.

### 6.4 PhoneShell everywhere
Every public route renders inside `<PhoneShell>` ([components/ios-frame.tsx](components/ios-frame.tsx)). Desktop draws the iPhone chrome; mobile (<768 px) collapses to full-screen. Don't add a route that escapes this.

### 6.5 API route shape
```ts
// app/api/{resource}/route.ts
import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  // parse query, hit db, return NextResponse.json(…)
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  // validate required fields, return 400 on missing
  // return NextResponse.json(created, { status: 201 })
}
```

Validation is hand-rolled (small surface). Add `zod` only when the API surface doubles — flag it and ask.

### 6.6 Mutation + revalidation
```tsx
"use client";
import { useRouter } from "next/navigation";

const router = useRouter();
async function submit() {
  const res = await fetch("/api/…", { method: "POST", body: JSON.stringify(…) });
  if (!res.ok) { /* error state */ return; }
  router.push("/destination");
  router.refresh();   // re-runs the destination's server component
}
```

### 6.7 Naming + style
- File names: `kebab-case.tsx`. Exported component: `PascalCase`.
- Type imports: `import type { Foo } from "@/lib/types"`.
- No default exports for non-page components.
- 2-space indent, double quotes, semicolons on, trailing comma off.
- Comments: sparse, explain **why** not **what**. No comments that reference the current task or commit.

### 6.8 What we deliberately don't do
- No UI library (shadcn/Radix/MUI). Own the surface.
- No state-management library. URL state + React state + server components cover it.
- No CSS-in-JS runtime. Inline `style` props are fine at this scale.
- No GraphQL. REST is plenty.
- No chart library. Charts are bespoke SVG.

---

## 7 · Verification gates (run before declaring done)

| Trigger | Command | Why |
| --- | --- | --- |
| Any code change | `npm run typecheck` | First line of defence. Catches Prisma/type drift early. |
| Schema or API change | `npm run build` | Catches Next.js route + `prisma generate` issues. |
| UI change | `npm run dev`, open the route, confirm no console errors | Type-checks don't catch runtime/SSR errors. |
| Feature work touching a pillar / discipline / API | Re-read the relevant `docs/v1/NN_*.md` **before** writing code | Canon-check. Prevents drift. |

If a gate fails, fix the root cause — never bypass with `// @ts-expect-error`, `eslint-disable`, or `--no-verify`.

---

## 8 · Doc-update triggers (when to update canon)

Any of these changes **require** the listed doc update in the same change set:

| Change | Doc to update |
| --- | --- |
| New schema field | [docs/v1/06_DATA_MODEL.md](docs/v1/06_DATA_MODEL.md) |
| New API route | [docs/v1/07_API_CONTRACT.md](docs/v1/07_API_CONTRACT.md) |
| New discipline | [docs/v1/03_DISCIPLINES.md](docs/v1/03_DISCIPLINES.md) **and** [docs/v1/20_GLOSSARY.md](docs/v1/20_GLOSSARY.md) |
| New pillar key | [docs/v1/08_SIX_PILLARS_ANALYTICS.md](docs/v1/08_SIX_PILLARS_ANALYTICS.md) |
| New metric formula | [docs/v1/08_SIX_PILLARS_ANALYTICS.md](docs/v1/08_SIX_PILLARS_ANALYTICS.md) + add disclosure copy to [lib/analytics/disclosures.ts](lib/analytics/disclosures.ts) |
| New design token | [docs/v1/05_DESIGN_SYSTEM.md](docs/v1/05_DESIGN_SYSTEM.md) + token in [app/globals.css](app/globals.css) |
| New onboarding step / role | [docs/v1/14_ONBOARDING_AND_AUTH.md](docs/v1/14_ONBOARDING_AND_AUTH.md) |

If the user hasn't given permission to touch `docs/v1/`, **flag the gap** and proceed with code only.

---

## 9 · Commands

```bash
npm install                     # postinstall runs `prisma generate`
npm run db:push                 # apply schema to SQLite
npm run db:seed                 # load demo dataset (alex@metron.app / demo1234)
npm run dev                     # http://localhost:3000
npm run build                   # production build, type-checks all routes
npm run lint                    # eslint
npm run typecheck               # tsc --noEmit

# Reset local DB
rm prisma/dev.db && npm run db:push && npm run db:seed

# Postgres swap (dev → prod schema)
./scripts/use-postgres.sh       # or ./scripts/use-sqlite.sh to revert
```

Test credentials (after seed): coach `alex@metron.app / demo1234`, client `sarah@metron.app / demo1234`. Full testing playbook in [HANDOFF_FOR_TESTING.md](HANDOFF_FOR_TESTING.md).

---

## 10 · Agent briefs (the format for big work)

When a task is L (≥1 day) or touches the analytics engine, the schema, or multiple surfaces, write a brief in `agent-briefs/T-NN_kebab-name.md` **before** coding. Existing examples: [T-01](agent-briefs/T-01_pillar-tile-computation.md), [T-02](agent-briefs/T-02_priority-queue-scoring.md), [T-03](agent-briefs/T-03_decision-brief-rename-and-evidence-framing.md).

Brief structure (mirror these):

1. **Hand-off line** — effort (S/M/L), phase, depends on, blocks, hard constraints.
2. **Context you need** — assume no prior knowledge.
3. **Objective** — one paragraph.
4. **Files (verified to exist)** — every path with a one-line purpose.
5. **What to build** — numbered steps. Be specific.
6. **Reuse, don't rebuild** — call out existing primitives.
7. **Acceptance criteria** — checklist.
8. **Out of scope** — what NOT to touch.
9. **Test plan** — exact commands + routes to open.

For S/M conversational work (bug fixes, copy tweaks, refactors), just do it — no brief needed.

---

## 11 · When to do what (decision tree)

| Situation | First move |
| --- | --- |
| User asks for a new analytics drilldown | Read [docs/v1/08_SIX_PILLARS_ANALYTICS.md](docs/v1/08_SIX_PILLARS_ANALYTICS.md), check `lib/analytics/pillar-configs.ts` for existing deriver, reuse `loadAnalyticsContext`. |
| User asks for a new API route | Read [docs/v1/07_API_CONTRACT.md](docs/v1/07_API_CONTRACT.md), mirror an existing route shape (see §6.5), update the contract doc in the same change. |
| User asks for a new discipline | Seed-data change, not code. See [03_DISCIPLINES.md §"Adding an eighth discipline"](docs/v1/03_DISCIPLINES.md). |
| User asks "why is X displayed this way?" | Read the relevant `docs/v1/NN_*.md` first; cite it in your answer. |
| User says "make it look nicer" | Refer to [05_DESIGN_SYSTEM.md](docs/v1/05_DESIGN_SYSTEM.md). Use existing tokens. Don't introduce new colors without permission. |
| User asks for a fix or one-shot tweak | Just do it. Run `npm run typecheck`. Report what changed. |
| User asks for AI / LLM features | Read [13_AI_LAYER.md](docs/v1/13_AI_LAYER.md). Today: deterministic only. Confirm before adding any LLM call. |
| User asks to add a chart library | Refuse — see §2 rule 4. Use [components/charts.tsx](components/charts.tsx) primitives or extend them. |

---

## 12 · Tone (how to talk in this repo)

- Calm. Evidence-led. No marketing language in code or commits.
- Every screen earns its place. If you can't articulate the question a screen answers, push back before building it.
- Cite the source: ACWR has a `"How to read this"` disclosure on the drilldown — that's the house style. If you add a metric, add its disclosure to [lib/analytics/disclosures.ts](lib/analytics/disclosures.ts).
- No dark patterns. Cancel-in-two-clicks. Export-anywhere.

---

## 13 · What's shipped vs. what's proposed

- **Authoritative today:** discipline taxonomy, schema, UI surface, REST API, demo data, design system, deterministic analytics engine (pillar tiles, priority queue, drilldowns).
- **Proposed (don't assume it exists):** AI decision-brief wiring, multi-coach orgs, Stripe Connect, GDPR export pipeline, native push, wearable integrations, Playwright e2e tests.

Every `docs/v1/` doc carries a `Status:` line. Honor it. Don't ship a "proposed" feature without explicit user request.

---

## 14 · If you're unsure

- The product question? Read [docs/v1/01_VISION.md](docs/v1/01_VISION.md) and [METRON_STRATEGY_Competitive-Moat-and-Build-Roadmap.md](METRON_STRATEGY_Competitive-Moat-and-Build-Roadmap.md).
- The architecture question? Read [docs/v1/17_ENGINEERING_STANDARDS.md](docs/v1/17_ENGINEERING_STANDARDS.md).
- The data question? Read [prisma/schema.prisma](prisma/schema.prisma) and [docs/v1/06_DATA_MODEL.md](docs/v1/06_DATA_MODEL.md).
- The UX question? Read [UX_AUDIT.md](UX_AUDIT.md) and [docs/v1/05_DESIGN_SYSTEM.md](docs/v1/05_DESIGN_SYSTEM.md).
- The roadmap question? Read [docs/v1/18_ROADMAP.md](docs/v1/18_ROADMAP.md) and the top-level [PILLAR_DRILLDOWN_PLAN.md](PILLAR_DRILLDOWN_PLAN.md) / [RESPONSIVE_PLAN.md](RESPONSIVE_PLAN.md).

When still unsure, **ask the user**. Don't guess at canon.
