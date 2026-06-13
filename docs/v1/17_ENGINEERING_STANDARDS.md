# 17 — Engineering standards

Status: Authoritative.

→ Previous: [16 — Go to market](./16_GO_TO_MARKET.md) · Next: [18 — Roadmap](./18_ROADMAP.md)

## Stack

| Layer | Choice | Why |
| --- | --- | --- |
| Framework | Next.js 14 App Router | Server components by default; one runtime for app + API; mature. |
| Language | TypeScript (strict) | Catches schema-shape drift between server and UI. |
| Database (dev) | SQLite via Prisma | Zero-config local dev; ships in repo. |
| Database (prod) | Postgres via Prisma | Production target; same schema. |
| Styling | Tailwind utility classes + CSS variables | Design tokens travel through CSS vars (light/dark, discipline tints); Tailwind covers utilities. |
| Charts | Hand-rolled SVG | No chart-lib dependency; every visualization is owned. |
| Icons | Local SVG components | No icon-lib runtime cost. |
| AI | Provider-agnostic via thin adapter | Swap models without app changes. |
| Auth (prod) | Auth.js + Prisma adapter | Magic-link primary; SSO add-on. |

## Conventions

### Server vs client components

**Server by default.** A page or component should opt into `"use client"`
only when it owns state or uses browser APIs.

The repo pattern when a route needs both:

```
app/coach/clients/page.tsx          ← server component, fetches data
app/coach/clients/clients-view.tsx  ← "use client", renders + filters
```

The server file calls a `lib/data.ts` loader and passes the data to the
client view. The client view handles search, tabs, filter state.

### Data loaders

All server-side database access goes through `lib/data.ts` (marked
`import "server-only"`). API routes also use these where shape conversion
matters. The Prisma client itself is a singleton in `lib/db.ts` to
prevent connection exhaustion in dev hot-reload.

### Design tokens via CSS variables

Never hardcode a color in a component. Use:

```ts
style={{ color: "var(--fg-primary)", background: "var(--bg-surface)" }}
```

The full token list is in `app/globals.css` and documented in
[05 — Design system](./05_DESIGN_SYSTEM.md). This is what powers dark
mode and discipline tinting.

### iOS frame everywhere

Every public route renders inside `<PhoneShell>` (in
`components/ios-frame.tsx`). On desktop the wrapper draws the iPhone
chrome; on mobile (<768 px) it collapses to full-screen. Layouts under
`app/coach/`, `app/c/`, `app/sign-in/`, `app/onboarding/`, and
`app/accept-invite/` all use `PhoneShell`.

### API route shape

```ts
// app/api/{resource}/route.ts
import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  // … parse query, hit db, return NextResponse.json(…)
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  // validate fields, return 400 on missing required
  // call db.{model}.create
  // return NextResponse.json(created, { status: 201 })
}
```

Validation is hand-rolled in v1 (small surface, predictable shapes). Move
to `zod` schemas when the API surface doubles.

### Mutation + revalidation

Forms that mutate server state follow one pattern:

```tsx
"use client";
import { useRouter } from "next/navigation";

const router = useRouter();
async function submit() {
  const res = await fetch("/api/…", { method: "POST", body: JSON.stringify(…) });
  if (!res.ok) { /* error state */ return; }
  router.push("/somewhere");
  router.refresh();   // re-runs the destination's server component
}
```

The combination of `router.push` + `router.refresh` is the cheapest way
to land on a fresh server-rendered destination after a mutation.

### Discipline awareness

Anywhere a UI surfaces client-specific copy or pillar labels, it reads
from the loaded `Discipline` (via `getClientWithDiscipline` or
`getDisciplines`). Never hardcode "Performance / 1RMs / Load /
Adaptation / Precision / Body" — those are strength-only labels.

## Commands

```bash
npm install          # postinstall runs `prisma generate`
npm run db:push      # apply schema to SQLite
npm run db:seed      # load the 7-discipline + 8-client demo dataset
npm run dev          # http://localhost:3000
npm run build        # production build, type-checks all routes
npm run lint         # eslint
npm run typecheck    # tsc --noEmit
```

Reset the local DB:

```bash
rm prisma/dev.db
npm run db:push && npm run db:seed
```

## File layout

```
app/                Routes (server + client components)
  api/              REST endpoints
  coach/            Coach surface (under iOS frame)
  c/                Client portal (under iOS frame)
  sign-in/          Auth screens
  onboarding/
  accept-invite/
components/         Reusable UI (PhoneShell, charts, badges, primitives)
lib/                Data layer + types + utils
  db.ts             Prisma singleton
  data.ts           Server-side loaders (marked "server-only")
  demo-data.ts      Legacy in-memory data — being phased out as routes adopt data.ts
  types.ts          Shared TypeScript types
  icons.tsx         Lucide-style SVG icons
prisma/
  schema.prisma     Source of truth for the data model
  seed.ts           Loads demo data into the DB
  dev.db            (gitignored) local SQLite file
docs/v1/            This documentation set
```

## Style

- 2-space indent, double quotes, trailing comma off, semicolons on.
  Prettier + ESLint enforced.
- Component file naming: `kebab-case.tsx` for files, `PascalCase` for the
  exported component.
- Type imports: `import type { Foo } from "@/lib/types"`.
- No default exports for non-page components.
- Comments are sparse but explain *why*, not *what*. Schema fields get a
  one-line comment when the name is ambiguous.

## Testing posture

- **Type-checking** is the first line of defence and runs on every build.
- **Smoke tests** via direct Prisma calls in a `tsx -e` snippet during
  development verifying CRUD round-trips.
- **End-to-end tests** with Playwright once the API surface stabilises
  (Proposed for v1.1).
- **Unit tests** for `lib/data.ts` shape converters and the pillar tone
  derivations (Proposed).

## Performance budget

- First-load JS shared bundle: < 100 KB gzip. (Current: 87.3 KB.)
- Per-route JS: < 5 KB gzip. (Current: largest is 3.88 KB for `/c/workout`.)
- Largest contentful paint: < 1.5s on a Moto G4 over a 4G connection.
- No client-side data fetches on the critical path — server components
  fetch and render in one round-trip.

## Security posture

- All API routes treat input as untrusted. No `eval`, no dynamic SQL
  (Prisma handles it).
- Cookies: `Secure`, `HttpOnly`, `SameSite=Lax`.
- CSP: strict default, no inline scripts (`unsafe-inline` only for
  styles, which are component-level only).
- Secrets: `.env` for dev, platform env vars for prod. No secrets in
  client bundles — TypeScript catches accidental imports via `server-only`.
- Audit log on every mutation that touches client-owned data.

See [14 — Onboarding and auth](./14_ONBOARDING_AND_AUTH.md) for the
role + permission model.

## Code review

- PRs require one review.
- New schema fields require a doc update in [06 — Data model](./06_DATA_MODEL.md).
- New API routes require an entry in [07 — API contract](./07_API_CONTRACT.md).
- New disciplines require updating
  [03 — Disciplines](./03_DISCIPLINES.md) and
  [20 — Glossary](./20_GLOSSARY.md).

## What we deliberately don't do

- We don't use a UI library (shadcn / Radix / MUI). The component
  surface is small enough to own.
- We don't use a state-management library. URL state + React state +
  server components cover the surface.
- We don't use a CSS-in-JS runtime. Inline `style` props are fine for
  this scale; tokens via CSS vars travel cleanly.
- We don't use GraphQL. REST is plenty for the data shapes we have.
- We don't use a chart library. The visualizations are bespoke and
  small.
