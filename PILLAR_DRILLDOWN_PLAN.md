# Per-Pillar Deep-Dive Plan

## What you asked for (locked)

| Axis | Decision |
|---|---|
| **Depth per pillar** | Tabbed sub-views inside each drilldown — Trend / Sessions / Compare / Insights |
| **Coverage** | One generic per-pillar template at `/coach/clients/[id]/analytics/[pillarKey]` — adapts content per pillar + per discipline |
| **Interactivity** | All four: time-range selector (4w/8w/12w/All), hover tooltips on data points, annotation markers (PRs/deloads/check-in flags), period comparison overlay |
| **Athlete view** | Athletes get a **simplified** version at `/c/progress/[pillarKey]` — same chart and trend, but no Decision Brief, no Compare tab, no "Adjust program" actions |

---

## What's there today

- **6 strength-pillar drilldown pages** exist (`perf, onerm, load, adapt, precision, body`) — basic, 49-81 lines each, just a single chart + a few stat tiles
- **4 cross-pillar pages** exist (`blocks, cohort, goals, radar`) — these are NOT per-pillar; they stay as today
- **`PillarTile`** is a plain `div` — not clickable
- **Non-strength pillars** (pace, ftp, splits, recovery, adherence, wods, availability, consistency, cardio, sleep, mood) have **no drilldown at all** — clicking them goes nowhere
- **`/c/progress`** shows the athlete's own pillar values but no per-pillar deep view

---

## Architecture

### New route (single, generic, handles every pillar key)

`app/coach/clients/[id]/analytics/[pillarKey]/page.tsx`

This is the **one route** that serves all 42 (discipline × pillar) combinations. It:
1. Loads client + discipline via `getClientWithDiscipline(id)`
2. Validates `pillarKey` matches one of the discipline's six pillars (else 404)
3. Loads analytics context (last 90d of workout logs + check-ins) via existing `lib/analytics/loaders`
4. Computes the full pillar payload via a new `lib/analytics/drilldowns/<pillarKey>.ts` module (or a generic fallback)
5. Renders `<PillarDrilldown>` with the payload

Next.js note: static segments win over dynamic ones, so the existing `perf/load/onerm/adapt/precision/body` folders would still match first. We'll **delete those static folders** and let the dynamic route serve them, so there's exactly one template. (Cross-pillar pages `radar/blocks/cohort/goals` stay as today — they're not per-pillar.)

### Same for the athlete

`app/c/progress/[pillarKey]/page.tsx` — uses the same `PillarDrilldown` component but with `audience="athlete"` so it hides:
- The Decision Brief panel (Insights tab still appears but shows interpretation only, not coach actions)
- The Compare tab (athletes see one period at a time)
- The "Adjust program" action buttons (athletes can't program-modify)

The athlete's `/c/progress` index page becomes a 6-tile grid (their pillars) where each tile is clickable.

---

## The `PillarDrilldown` component

`components/pillar-drilldown.tsx` — a client component (needs interactivity).

### Header
- Back arrow → previous page
- Breadcrumbs: `Clients / {clientName} / Analytics / {pillarLabel}`
- Title: pillar full name (e.g. "Load (ACWR)") + headline value with tone color
- Sub: the pillar's question (e.g. "Is volume safe to ramp?")

### Tab bar (4 tabs)
1. **Trend** — main view (default)
2. **Sessions** — per-session breakdown table
3. **Compare** — period vs period (coach only)
4. **Insights** — decision brief + factor breakdown (coach gets actions, athlete gets interpretation only)

### Trend tab
- **Time-range selector**: `4w · 8w · 12w · All` — segmented control at the top right of the chart card
- **Interactive trend chart** (new `<InteractiveTrendChart>` component):
  - SVG-based, like existing charts but with hover capture
  - **Hover tooltip**: floating pill above the hovered point showing `date · value · context` (e.g. "May 14 · ACWR 1.42 · 3 sessions logged that week")
  - **Annotation markers**: small pin icons on the chart at PR dates, deload weeks, check-in flag dates — hovering shows the event detail
  - **Period comparison overlay** (coach only, toggled by a chip): ghost line showing the equivalent prior period
- Below the chart: **4-6 stat tiles** (same as existing drilldowns) showing supporting numbers
- For coach only: a Decision Brief preview at the bottom + an "Adjust program" link to the program builder

### Sessions tab
- A list of the last ~15 sessions/check-ins that fed this pillar
- Each row: date · session name · the contributing metric value · sRPE/notes
- Tap a row → opens the underlying session/check-in detail (existing `/coach/clients/[id]/history` flow)

### Compare tab (coach only)
- Two-column layout (or stacked on mobile): "This 4 weeks" vs "Prior 4 weeks"
- Side-by-side stat tiles with delta arrows
- Mini sparkline per metric

### Insights tab
- **Coach**: full Decision Brief + "Why" panel (which sessions are pulling the metric up/down) + "What to do" actions
- **Athlete**: "What this means" plain-language interpretation + "What you can do" (e.g., "Prioritize sleep this week", "Don't add load on Friday")

---

## Pillar configuration registry

`lib/analytics/pillar-configs.ts` — single source of truth for what each pillar key shows.

```ts
type PillarConfig = {
  key: string;                          // 'load', 'pace', 'ftp', 'splits', etc.
  label: string;                        // 'Load (ACWR)'
  question: string;                     // 'Is volume safe to ramp?'
  unit: string;                         // '' for ratio, 'kg', 'min/km', 'W', etc.
  chartKind: 'trend' | 'bars' | 'heat'; // primary visualization
  bands?: { lo: number; hi: number; tone: 'good'|'warn'|'risk' }[]; // threshold bands
  formatValue: (n: number) => string;
  formatTooltip: (point: DataPoint, ctx: any) => string;
  derive: (ctx: AnalyticsContext) => PillarPayload;  // pulls + transforms
  insights: (payload: PillarPayload) => InsightCopy; // coach vs athlete strings
};
```

Each pillar key has one config entry. The Trend/Sessions/Compare/Insights tabs all read from this.

**Pillar keys to cover** (16 unique):
- Strength: `perf`, `onerm`, `load`, `adapt`, `precision`, `body`
- Running: `pace` (new), `recovery` (new), `adherence` (new)
- Cycling: `ftp` (new), `load` (TSS variant of existing), `recovery`, `adherence`
- HYROX: `splits` (new), `recovery`, `adherence`
- Functional: `wods` (new), `recovery`, `adherence`
- Team: `availability` (new), `recovery`, `adherence`
- General: `consistency` (new), `strength` (shared with strength pillar), `cardio` (new), `sleep` (new), `mood` (new)

Shared keys (`perf`, `load`, `body`, `recovery`, `adherence`) get one config that reads the right underlying metric per discipline.

---

## The InteractiveTrendChart

`components/interactive-trend-chart.tsx` — pure client component, no charting library.

Props:
- `data`: `{ x: Date; y: number; meta?: any }[]`
- `bands?`: threshold bands (e.g. ACWR green/amber/red zones)
- `annotations?`: `{ x: Date; kind: 'pr'|'deload'|'flag'; label: string }[]`
- `comparison?`: prior-period data as ghost line
- `formatTooltip`: `(point) => string`
- `unit?`: y-axis unit
- `tone?`: line color

Behavior:
- Renders SVG with viewBox so it scales with container
- Tracks `hoverIndex` in local state via mousemove; renders a vertical guide line + floating tooltip
- Annotations render as tiny pins on the X axis; clicking opens a small popover

---

## Pillar tiles become clickable

In `app/coach/clients/[id]/page.tsx`:

```tsx
{discipline.pillars.map((spec) => (
  <Link
    key={spec.key}
    href={`/coach/clients/${client.id}/analytics/${spec.key}`}
    style={{ textDecoration: 'none', color: 'inherit' }}
  >
    <PillarTile ... />
  </Link>
))}
```

Same for the analytics index page (`/coach/clients/[id]/analytics`) — each pillar list row already links, just verify the href targets the new dynamic route.

For the athlete on `/c/progress`, each tile links to `/c/progress/[pillarKey]`.

---

## What stays exactly the same

- `PillarTile` component itself (visual untouched)
- All design tokens, fonts, colors
- The 4 cross-pillar pages (radar, blocks, cohort, goals)
- The Pulse, Inbox, Calendar, Programs, Reports, Settings pages
- Mobile bottom-nav, desktop sidebar, role gates

---

## What gets deleted

The 6 existing static folders under `app/coach/clients/[id]/analytics/`:
- `perf/`, `onerm/`, `load/`, `adapt/`, `precision/`, `body/`

(They become served by the new `[pillarKey]/page.tsx` instead. No content lost — the new generic page renders strictly more than what those pages did.)

---

## File-level changes

**New files (~7):**
- `app/coach/clients/[id]/analytics/[pillarKey]/page.tsx`
- `app/c/progress/[pillarKey]/page.tsx`
- `components/pillar-drilldown.tsx`
- `components/interactive-trend-chart.tsx`
- `lib/analytics/pillar-configs.ts` — registry mapping pillar key → render config
- `lib/analytics/drilldown-loader.ts` — assembles the payload (trend data + sessions + annotations + comparison)
- `lib/analytics/insights.ts` — template-based copy generator (coach vs athlete)

**Updated files (~4):**
- `app/coach/clients/[id]/page.tsx` — wrap PillarTile in Link
- `app/coach/clients/[id]/analytics/page.tsx` — confirm tile links target new dynamic route
- `app/c/progress/page.tsx` — make tiles clickable, link to `/c/progress/[pillarKey]`
- `lib/analytics/types.ts` — add new types (DrilldownPayload, TimeRange, Annotation, etc.)

**Deleted (~6):**
- The 6 strength-pillar folders listed above

---

## Sequencing

1. Build `lib/analytics/pillar-configs.ts` + `drilldown-loader.ts` for all 16 unique keys.
2. Build the visual primitives: `InteractiveTrendChart`, then `PillarDrilldown` shell.
3. Wire the new dynamic route `app/coach/clients/[id]/analytics/[pillarKey]/page.tsx`.
4. Make the 6 pillar tiles on `[id]/page.tsx` clickable.
5. Delete the 6 obsolete static drilldown folders (only after the new route is verified for them).
6. Build the athlete variant: `app/c/progress/[pillarKey]/page.tsx` + make `/c/progress` tiles clickable.
7. Smoke-test every (discipline × pillar) cell to confirm the route returns 200 and the chart renders.

---

## Acceptance criteria

- [ ] Clicking any pillar tile on `/coach/clients/[id]` opens that pillar's deep-dive at `/coach/clients/[id]/analytics/<key>`.
- [ ] Same for every discipline — running clients link to `/analytics/pace`, cycling to `/analytics/ftp`, HYROX to `/analytics/splits`, etc.
- [ ] The deep-dive page has 4 tabs: Trend (default) · Sessions · Compare (coach) · Insights.
- [ ] Time-range selector (4w/8w/12w/All) re-renders the chart from the right slice of data.
- [ ] Hovering a data point shows a tooltip with date + value + a short context line.
- [ ] PR / deload / check-in flag annotations appear as pins on the chart for the time range.
- [ ] Coach-only comparison overlay can be toggled to show prior-period ghost line.
- [ ] Insights tab shows a discipline-and-tone-aware decision brief; coach sees actions, athlete sees interpretation.
- [ ] Athletes hitting `/c/progress/<pillarKey>` see the simplified version (no Decision Brief, no Compare tab, no actions).
- [ ] All 42 (discipline × pillar) cells return 200, none 404.
- [ ] Mobile (<768px) layout still works: tabs scroll horizontally if needed, charts stay readable.
- [ ] Design tokens, fonts, colors unchanged from current pages.
