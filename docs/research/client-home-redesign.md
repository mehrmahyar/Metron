# Client home redesign — card/grid overview with an all-pillars read

Status: Proposal (design spec for `frontend-engineer`). Not canon. No app code here.

Owner: Product design · Target route: `app/c/page.tsx` · Surface: client portal (`/c/*`)

---

## 0 · The brief in one line

Turn the client home from a vertical stack of full-width strips into a **calm card/grid overview** that (a) still leads with today's session, (b) adds a glanceable **all-pillars read** so the athlete understands "where am I strong / what needs a look" without a wall of numbers, and (c) routes into `/c/progress` and `/c/progress/[pillarKey]` for depth. Home is the **lobby**, progress is the **museum** — home never duplicates the progress page.

Two hard rules carried straight from the current build:

1. **Today's session leads.** It is the athlete's one primary action; it stays at the top, full-width, visually heaviest (inverted dark card with accent glow). Nothing outranks it.
2. **The client surface never shames.** No risk-red, no alarm-amber, no badges, no streaks, no traffic lights. We reuse the existing athlete softening (`warn`/`risk` → `info`/blue) so a flagged pillar reads as *informational*, never as a failing grade.

---

## 1 · What exists today (baseline)

Current `app/c/page.tsx` order (all full-width strips):

1. Topbar greeting (date + "Good morning, {first}.") + inbox pill
2. **Today's session** — inverted dark card, program name + week, "Start session" (LEADS) ✅ keep
3. **What this program builds** — `PurposeBar` (program benefit modules) ✅ keep
4. **How you're tracking** — readiness `MetronScore` (mode="client") + sentence, or empty state
5. **Weekly check-in due** — conditional CTA row
6. **From {coach}** — latest coach message (conditional)
7. **Block progress** — program week pips (conditional)

What's missing: the home shows **one** computed signal (readiness). The athlete has six discipline-aware pillars already computed by `loadPillarTiles` and surfaced on `/c/progress`, but the home never hints at them. The home answers "what do I do now?" but not "how am I doing overall?" — and the answer to the second question is the engaging, motivating part.

What's good and stays: the inverted session card, the readiness `MetronScore` ring, `PurposeBar`, the conditional secondary cards.

---

## 2 · Information architecture: home vs progress (no duplication)

| Question the athlete asks | Where it's answered | Depth |
| --- | --- | --- |
| What do I do **right now**? | **Home** — Today's session (leads) | Tap → `/c/workout` |
| What is this training **for**? | **Home** — PurposeBar | static modules |
| **How am I doing overall**, at a glance? | **Home** — NEW pillar overview (hero + 6 tiles) | Tap any tile → `/c/progress/[pillarKey]` |
| Where am I strong / what needs a look, **across all pillars**? | **Home** overview is the *read*; `/c/progress` is the *full grid + lifts + bodyweight + milestones* | Tap "See full progress" → `/c/progress` |
| What's my squat/lift trend, bodyweight, milestones? | **Progress only** — NOT on home | `/c/progress` |
| Anything from my coach? | **Home** — coach message card | Tap → `/c/inbox/coach` |

**The rule:** home shows the *headline* of each pillar (label + value + softened tone) and one *overall* read. The progress page owns the charts, lifts, bodyweight, and milestones. The pillar overview block on home is intentionally the same `loadPillarTiles` data the progress page leads with — that's not duplication, it's the *summary* linking into the detail (same pattern as the coach pillar tiles → drilldown). Home's pillar block is shorter (read + 6 tiles) and ends in a "See full progress →" link; progress is the long scroll.

---

## 3 · The new home — card inventory, hierarchy, grid

Mobile-first inside `AppShell` (`.app-shell-screen`, ~375–420px content width; on desktop the same column is centered, max ~1100px — **no reflow of the column needed**, mobile layout is the source of truth). Horizontal padding stays at the established **16px** the client surface uses (note: client routes use 16px gutters, not the 20px `.screen` default — keep 16px to match the existing session card and PurposeBar).

### Card order + hierarchy

| # | Card | Width | Priority | State |
| --- | --- | --- | --- | --- |
| — | Topbar (greeting + date + inbox pill) | full | chrome | always |
| 1 | **Today's session** | **full** | PRIMARY | always (handles "no program" empty state) |
| 2 | **What this program builds** (`PurposeBar`) | full | context | only when `programWeeks > 0` and benefits exist |
| 3 | **Pillar overview** (NEW — hero constellation + read) | **full** | SECONDARY-HERO | only when ≥1 pillar has data; else compact empty-state card |
| 4 | **Pillar tiles** (NEW — six discipline-aware tiles, 2-up grid) | full block / 2-col grid | SECONDARY | same gate as #3 |
| 5 | **Readiness** (`MetronScore` client mode) | **half on wide / full on mobile** | SECONDARY | always (handles "no check-in" empty state) |
| 6 | **Weekly check-in** | **half on wide / full on mobile** | SECONDARY | only when `checkinNeeded` |
| 7 | **From {coach}** (latest message) | full | TERTIARY | only when a coach message exists |
| 8 | **Block progress** (week pips) | full | TERTIARY | only when `programWeeks > 0` |

Rationale for the order: **act (session) → understand the why (purpose) → understand the how (pillar overview + tiles) → reflect (readiness + check-in) → connect (coach) → orient (block).** The eye lands on the dark session card, then a calm scroll of progressively quieter cards. The pillar overview sits *third* — high enough to be the engaging "how am I doing" beat right after the action, low enough that it never competes with the session for the first glance.

### The responsive grid

The page is a single vertical flow of cards with **one paired row** introduced at wider widths:

- **Mobile (`< 600px` content):** everything is full-width, stacked, vertical-rhythm gap of **14px** between cards (matches today's `padding-bottom: 14px` cadence). The pillar tiles are a **2-column grid** (`1fr 1fr`, 8px gap) exactly as `/c/progress` already renders them.
- **Wider (`≥ 600px`, i.e. desktop AppShell column):** cards #5 Readiness and #6 Check-in **pair into a 2-up row** (`1fr 1fr`) when both are present; if only one is present it spans full width. The pillar-tile grid widens to **3 columns** so the six tiles form a clean 3×2 (use `repeat(auto-fit, minmax(150px, 1fr))` — there is already a `.pillar-grid` utility doing exactly this on desktop). Everything else stays full-width.

No card escapes `AppShell`/`PhoneShell`. No horizontal scroll. The "2-up" pairing is the only place the single column splits, and it splits the two lightest reflection cards — never the session, never the pillar hero.

---

## 4 · The all-pillars overview (the centerpiece)

**Recommendation: BOTH, in one block — a constellation hero *and* the six tiles, stacked, under one section.** Not one or the other. Here is why and exactly how each reads.

The constellation alone is *evocative but not legible*: a calm athlete can feel the shape but can't read "my Load is the one drifting." The six tiles alone are *legible but flat*: they read but don't give the single "I'm in good shape overall" gestalt that motivates. Together: the constellation gives the **gestalt** ("am I broadly balanced and trending up?"), the tiles give the **specifics + the tap targets** ("Load → tap to see why"). This is the discipline-aware signature (`OrbitalPillars`) doing what it's for, with the tiles as the interpretable legend beneath it. It is calmer than it sounds because it is *one* section, *one* card-cluster, not two competing dashboards.

### 4a · Section header

```
Your training            See full progress →   ← SectionLabel with action, href="/c/progress"
```

Use the existing `SectionLabel` (sentence-case, `--fg-tertiary`, with the teal action link on the right). The action takes the athlete to the full progress page — this is the explicit "home is the overview, progress is the depth" handoff.

### 4b · The hero — `OrbitalPillars` constellation card

A single full-width card (`Card`, `--bg-surface`, `--border-subtle`, `--r-md`, `--sh-xs`) containing:

- **`OrbitalPillars`** centered, `size = 200` on mobile (it auto-centers, `maxWidth: size`), `interactive` on. It is the discipline-aware constellation: six labelled nodes, each colored by **softened** tone, connected into a polygon whose reach reads as "fuller = better balanced."
- Above the constellation, a one-line **overall read** in the calm voice — the single motivating sentence. Examples (computed, see §6): *"You're tracking well across the board."* / *"Strong in most areas — a couple worth a look."* / *"Building back — steady wins this."* Style: 13/500, `--fg-primary`, line-height 1.5. This is the "morning brief hero" pattern from `UX_AUDIT.md` Move 7, applied calmly to the athlete.
- Beneath/around the nodes, the discipline pillar **labels** come straight from the loaded discipline (`OrbitalPillars` `labels` prop). Never hardcoded strength labels.

**How tone feeds the constellation (critical):** `OrbitalPillars` colors each node by `pillar.tone` and sizes the polygon by `pillar.value` (a 0–1 magnitude) — and when `value` is omitted it derives a sane magnitude from tone (`good → 0.9`, `info → 0.5`, etc., see `signature.tsx` `valOf`). `loadPillarTiles` returns a **display string** value ("+6%", "1.12") plus a `tone`, not a 0–1 number. So we **pass the softened tone and omit `value`** — the constellation draws its shape from tone alone, which is exactly the calm, non-quantified read we want. (If we later want the polygon to reflect magnitude, that's a follow-up that needs a normalized 0–1 per pillar; out of scope here.)

**The softening (reuse, do not reinvent):** map each tile's engine tone through the **same** athlete softener already used on `/c/progress` and the drilldown route:

```
good   → good   (var(--good), the only "win" color)
muted  → muted  (var(--fg-tertiary), "not enough data")
warn   → info   (var(--info)/blue — informational, never amber)
risk   → info   (var(--info)/blue — informational, never red)
info   → info
```

This is `clientToneColor` (progress page) and `calmTone` (drilldown route) — identical intent. Factor it into one shared helper (see §8) so all three surfaces agree and there is one place to change it. The constellation must receive **already-softened** tones; it must never see `warn`/`risk`.

### 4c · The six tiles — discipline-aware, tappable

Directly below the hero card, the six `loadPillarTiles` rendered as a grid of tappable tiles — **the same data and the same softened tone the constellation uses**, but now legible and each a tap target into its drilldown. This is the existing `/c/progress` "Your pillars" grid, reused verbatim:

Each tile (`Link` → `/c/progress/${t.key}`):
- `t.label` — discipline pillar label (11/500, `--fg-secondary`)
- `t.value` — headline (18/600, `tab-num`, colored by **softened** tone via the shared helper)
- `t.sub` — caption / "Not enough data" (10.5/`--fg-tertiary`)
- Background `--bg-surface`, border `--border-subtle`, `--r-md` (use `--r-md` for consistency with the hero card; progress currently uses `12`/`--r-lg`-ish — align both to `--r-md`), padding 12, ≥44px tall (they are, with the three lines).

Grid: `1fr 1fr` (2-up) on mobile, widening to `repeat(auto-fit, minmax(150px, 1fr))` (3-up) on the desktop column via the `.pillar-grid` utility. Gap 8px.

**Why tiles + hero is still calm:** no dots on the tiles (the value's color carries tone — `UX_AUDIT.md` Move 4: "drop the dot AND keep the value color"); no icons (Move 11: "drop the icon"); no risk-red anywhere; the hero gives one sentence + one shape, the tiles give six quiet numbers. Total new color sources in the block = the softened tone palette only (green / blue / grey). That is three calm hues, never four arguing ones.

### 4d · Empty / low-data state (the overview must talk)

When **no** pillar has data yet (new athlete, nothing logged), do **not** render an empty constellation or six "—" tiles — that's a void. Instead render a single soft card in place of the whole overview block (`UX_AUDIT.md` Move 9 / Move 12, "empty states that talk"):

```
Your training
┌─────────────────────────────────────────────┐
│  Your pillars fill in as you train.          │  13/500 --fg-primary
│  Log a couple of sessions and check in —     │  12/--fg-tertiary, lh 1.5
│  this is where you'll see how you're          │
│  tracking across the board.                   │
└─────────────────────────────────────────────┘
```

Optionally a faint dotted ascending line or a ghosted, low-opacity constellation outline (no nodes) as the soft illustration. Calm, not blank.

When **some** pillars have data and some don't: render the hero + all six tiles; the data-less tiles show `t.value = "—"` and `t.sub = "Not enough data"` in `muted` (this is already what `loadPillarTiles` returns), and those nodes on the constellation read `muted` grey. No shame, just honest gaps.

---

## 5 · Card-by-card spec (the rest)

### Card 1 — Today's session (UNCHANGED, still leads)

Keep exactly as built: inverted card (`--fg-primary` bg, `--fg-inverse` text), radial accent glow top-right, "Today · {discipline.short}", program name (24/600), "Week X of Y", full-width "Start session" button (`--accent-primary`, `IcPlay`). Empty state ("No program assigned yet" / "Ask your coach for a program") stays. **This card is the page's single focal point — do not lighten it, do not move it.**

### Card 2 — What this program builds (UNCHANGED)

Keep `PurposeBar title="What this program builds" categoryIds={programBenefits}`. Renders nothing when empty (its own guard). `--bg-tint` wash, benefit modules. No change.

### Card 5 — Readiness (KEEP, may pair 2-up on wide)

Keep the readiness `MetronScore` (size 96, stroke 9, `label="READINESS"`, `mode="client"`) + the calm sentence + "From your last check-in", and the "No check-in yet" empty state. `mode="client"` already routes through `clientGrade` (Primed / Steady / Rebuilding / Recharging — never "LOW", never red). On the wide column it becomes a half-width tile paired with the check-in card; on mobile it's full-width.

One copy note: the readiness card and the pillar **Recovery/Sleep** tile can feel redundant (both speak to recovery). They are *not* duplicates — readiness is the **last-check-in subjective** read (sleep/energy/mood/stress), the pillar tile is the **trend** read. Keep both, but ensure the readiness sentence stays about *today* ("settle into today's session") and the pillar tile stays about *trend*. If testers find it redundant, the cut-candidate is the standalone readiness sentence, not the ring.

### Card 6 — Weekly check-in (KEEP, may pair 2-up on wide)

Keep the conditional CTA row (`checkinNeeded`): soft accent icon chip (`IcClipboard`), "Weekly check-in due", "Takes about 3 minutes", chevron, → `/c/check-in`. On the wide column, pairs with readiness.

### Card 7 — From {coach} (KEEP)

Keep the latest-coach-message card (avatar, name · Coach · time, message text, "Reply →" → `/c/inbox/coach`). Full-width, tertiary. No change.

### Card 8 — Block progress (KEEP)

Keep the week-pip progress bar (`programName`, "Week X of Y", filled/unfilled pips). Full-width, tertiary, bottom of page. No change. (It overlaps conceptually with the session card's "Week X of Y" — acceptable as the *visual* progress vs the *textual* note; if we ever trim, this is a low-stakes cut, but keep for v1.)

---

## 6 · Data each card needs (so the engineer knows what to load)

All of this is **already loadable**; no new API, no new metric, no schema change.

| Card | Data | Source (existing) |
| --- | --- | --- |
| Topbar | first name, date, greeting | `client.name`, `new Date()` (as today) |
| 1 Session | `programName`, `programWeek`, `programWeeks`, `discipline.short` | `loadClient` (as today) |
| 2 Purpose | benefit category ids | `getAssignedProgramBenefits(client.id)` (as today) |
| 3 Hero + 4 Tiles | **six `PillarTile { key, label, value, sub, tone }`** | **`loadPillarTiles(client.id)`** (already used on `/c/progress`) |
| 3 Hero labels | discipline pillar labels | the `label` on each tile (discipline-derived) — pass as `OrbitalPillars` `labels` |
| 3 Overall read | one sentence | **derive from the softened tiles** (see below) |
| 5 Readiness | sleep/energy/stress/mood OR null | latest `Checkin` → `readinessScore(...)` (as today) |
| 6 Check-in | `checkinNeeded` | `latestCheckin` age ≥ 5d (as today) |
| 7 Coach msg | latest coach message | `latestThread` → latest `fromMe` message (as today) |
| 8 Block | `programName`, week counts | `loadClient` (as today) |

**The overall-read sentence (deterministic, no LLM).** Compute from the six **softened** tiles — count how many are `good`, how many are `info` (the softened warn/risk), how many `muted`:

```
goods = tiles where softened tone == good
infos = tiles where softened tone == info
withData = tiles where tone != muted   (value != "—")

if withData == 0          → (render empty-state card instead, §4d)
else if infos == 0        → "You're tracking well across the board."
else if goods >= infos    → "Strong in most areas — a couple worth a look."
else                      → "Building back — steady wins this."
```

Tune the exact copy with the team, but the shape is: **lead with the strength, name the attention calmly, never alarm.** This is the Decision-Brief "one sentence" pattern (`UX_AUDIT.md` Move 7) translated to the athlete's calm register. It is computed, deterministic, and discipline-agnostic (it counts tones, it doesn't name strength-specific metrics).

---

## 7 · Reuse, don't reinvent

| Need | Reuse | Do NOT |
| --- | --- | --- |
| The constellation | `OrbitalPillars` (`components/signature.tsx`) — discipline-aware, tone-colored | build a new radar |
| Readiness ring | `MetronScore` `mode="client"` (already on home) | change to coach mode |
| Pillar data | `loadPillarTiles(clientId)` (`lib/analytics/tiles.ts`) | recompute pillar values |
| Pillar tiles markup | the `/c/progress` "Your pillars" grid (lift it into a small `PillarOverview` view or shared tile) | invent a new tile |
| Tile / card chrome | `Card` (`components/ui.tsx`), `--bg-surface` + `--border-subtle` + `--r-md` + `--sh-xs` | hardcode hex/radius |
| Section header + link | `SectionLabel` with `action` + `href` | new header component |
| Purpose | `PurposeBar` (`components/purpose-bar.tsx`) | touch it |
| Tone softening | the existing `clientToneColor` / `calmTone` logic → factor into one shared helper | write a third copy |

**Tokens only.** Colors come from `--good` / `--info` / `--fg-tertiary` (softened palette), surfaces from `--bg-surface` / `--bg-tint`, radii from `--r-md`, shadow `--sh-xs`, accent from `--accent`. Discipline labels from the loaded discipline via the tiles. **No hardcoded hex** anywhere in the new block.

---

## 8 · New token / shared-helper flags

**No new design token required.** The block is fully expressible in the existing palette (`--good`, `--info`, `--fg-tertiary`, `--bg-surface`, `--bg-tint`, `--r-md`, `--sh-xs`, `--accent`). I deliberately did **not** introduce a new token — the softened three-hue read is the whole point, and it's already tokenized.

**One shared helper to add (code, not a token, so no canon doc change):** the athlete tone-softener currently exists twice — `clientToneColor` in `app/c/progress/page.tsx` and `calmTone`/`softenForAthlete` in `app/c/progress/[pillarKey]/page.tsx`. Adding a third copy on the home page is the wrong move. Factor a single helper, e.g. `lib/analytics/athlete-tone.ts` exporting:

- `softenTone(tone: Tone): Tone` — `warn|risk → info`, else passthrough (the `calmTone` logic).
- `athleteToneColor(tone: Tone): string` — returns the CSS var (`good → var(--good)`, `muted → var(--fg-tertiary)`, else `var(--info)`), matching `clientToneColor`.

Then the home, the progress grid, and the drilldown route all import the same thing. This is a small refactor for the engineer; flag to `canon-curator` **only** that the "client never shames / warn→info" rule now has a single named home (no token, no IA change — the rule itself is already documented in `05_DESIGN_SYSTEM.md` §"Surface-specific language"). Not blocking.

---

## 9 · Accessibility notes

- **Contrast:** softened tones on `--bg-surface` — `--good` (#18A05A) and `--info` (#2E6BE6) both clear 4.5:1 for the 18px tile values; `--fg-tertiary` is for non-essential captions only (sub-lines), never for the value or the read sentence (those use `--fg-primary`/tone). Good.
- **No color-only state:** every pillar's state is also carried by its **value text** and **sub-line** ("Not enough data"), and on the constellation by node **position/label**. A monochrome render is still readable. The overall-read **sentence** is the non-color summary of the whole block.
- **Targets:** tiles are full `Link`s, three lines tall (≥44px). The constellation nodes are interactive on hover (desktop) but are **not** the primary tap target — the tiles are; ensure constellation nodes don't trap touch on mobile (they're decorative-interactive, the tiles do the navigation).
- **Focus:** tiles get the global `:focus-visible` ring (`2px var(--accent-primary)`). The "See full progress" link and "Start session" button likewise.
- **Reduced motion:** `OrbitalPillars` and `MetronScore` already honor `prefers-reduced-motion` (via `useReducedMotion`); the count-up and polygon scale-in self-disable. No new motion introduced.
- **Discipline correctness:** labels MUST come from the tile `label` (discipline spec), never a hardcoded strength array. A runner sees "Pace / Recovery / Adherence"; a general client sees "Consistency / Strength / Cardio / Sleep / Mood / Body." Verify against `docs/v1/03_DISCIPLINES.md` §"Pillar specs per discipline."

---

## 10 · Build now / cut / defer

### Build now (v1 of this redesign)
- [ ] Restructure `app/c/page.tsx` to the card order in §3 (session still #1).
- [ ] Add the **Pillar overview** block (§4): `SectionLabel` ("Your training" + "See full progress →"), the `OrbitalPillars` hero card with the computed overall-read sentence, and the six tappable tiles below it. Load via `loadPillarTiles(client.id)`.
- [ ] Factor the shared athlete tone-softener (§8) and use it on home + progress + drilldown.
- [ ] Pass **softened** tones to `OrbitalPillars` (omit `value`, let tone drive shape); pass discipline `labels`.
- [ ] Compute the deterministic overall-read sentence (§6).
- [ ] Empty / low-data state card (§4d) when no pillar has data.
- [ ] 2-up pairing of Readiness + Check-in on the wide column; 2-up→3-up tile grid (§3).
- [ ] Keep PurposeBar, readiness ring, coach message, block progress unchanged.

### Cut (do not add)
- ✗ No streaks, no "days in a row," no badges, no trophies on home (milestones live on `/c/progress` only).
- ✗ No risk-red / amber anywhere on the client surface.
- ✗ No lift charts, bodyweight, or milestones on home (those are progress-page only — avoid duplication).
- ✗ No new chart library, no icon library, no new token.
- ✗ No status **dots** on the tiles (value color carries tone — keeps it calm per UX audit Move 4).

### Defer (nice, later, needs more than this brief)
- ◦ Magnitude-driven constellation polygon (needs a normalized 0–1 per pillar from the engine; today tone drives the shape).
- ◦ Per-pillar week-over-week delta on the tiles (the engine has trend; surfacing a calm "▲" without it reading as a grade needs its own copy pass).
- ◦ Tapping a constellation node (vs the tile) to navigate — keep nodes decorative-interactive for now; tiles are the tap targets.
- ◦ A subtle 200ms tone-transition when a new check-in changes a pillar (UX audit Move 12) — polish, not v1.

---

## 11 · Build order for the frontend engineer

1. **Shared helper first.** Create `lib/analytics/athlete-tone.ts` (`softenTone`, `athleteToneColor`) from the existing `calmTone`/`clientToneColor` logic. Swap `/c/progress/page.tsx` and `/c/progress/[pillarKey]/page.tsx` to import it (behavior identical — pure refactor, run `npm run typecheck`).
2. **Pillar overview as a small view.** Extract the `/c/progress` "Your pillars" tile grid into a reusable piece (e.g. `components/pillar-overview.tsx` or a local view) that takes `tiles: PillarTile[]` and renders the tile grid using `athleteToneColor`. Progress page adopts it too (kills the duplication).
3. **Home restructure.** In `app/c/page.tsx`: load `loadPillarTiles(client.id)` alongside the existing loads. Insert the overview block at position #3 (after PurposeBar): `SectionLabel` → `OrbitalPillars` hero card (softened tones, discipline labels, computed read sentence) → the extracted tile grid. Wire the empty-state card for the no-data case.
4. **Overall-read sentence.** Implement the deterministic tone-count → sentence (§6) as a small pure function in the page (or beside the helper).
5. **Responsive pairing.** Wrap Readiness + Check-in in a 2-up grid that collapses to 1-up under ~600px (mirror the existing `.coach-home-grid` / `.pillar-grid` media-query approach; reuse `.pillar-grid` for the tile grid's desktop reflow).
6. **Verify:** `npm run typecheck`; `npm run dev` → open `/c` as `sarah@metron.app` (strength) and confirm: session still leads; constellation + tiles render with discipline labels; no red/amber; tiles tap into `/c/progress/[pillarKey]`; "See full progress" → `/c/progress`. Then seed/inspect a non-strength client if available to confirm labels adapt (runner → Pace/Recovery/Adherence). Confirm no console errors and reduced-motion behaves.
7. **Canon flag (non-blocking):** none required (no token, no IA, no schema). Optionally note to `canon-curator` that the athlete tone-softening rule now has a single named helper.

---

## Appendix · ASCII wireframe (mobile, ~390px)

```
  Mon, Jun 15                              ☰        ← topbar
  Good morning, Sarah.

  ┌───────────────────────────────────────────┐
  │ Today · Strength                  (glow)   │   ← Card 1: SESSION (leads)
  │ Hypertrophy Block                          │      inverted, accent glow
  │ Week 3 of 8                                │
  │ [ ▶  Start session ]                       │
  └───────────────────────────────────────────┘

  ┌───────────────────────────────────────────┐
  │ What this program builds                   │   ← Card 2: PurposeBar
  │ [▢ Strength] [▢ Muscle] [▢ Engine] …       │      (--bg-tint)
  └───────────────────────────────────────────┘

  Your training                See full progress →   ← SectionLabel + link

  ┌───────────────────────────────────────────┐
  │  Strong in most areas — a couple worth     │   ← Card 3: PILLAR HERO
  │  a look.                                   │      one calm sentence
  │                                            │
  │            ·  Perf  ·                      │
  │        1RMs ·      · Load                  │      OrbitalPillars
  │            ╲  (poly)  ╱                     │      tone-colored nodes
  │        Body ·      · Adapt                 │      (softened: green/blue/grey)
  │            ·  Precision  ·                 │
  └───────────────────────────────────────────┘

  ┌──────────────────┐  ┌──────────────────┐         ← Card 4: TILES (2-up
  │ Performance      │  │ 1RMs             │            mobile / 3-up wide)
  │ +6%   (green)    │  │ 412 kg  (green)  │            value color = tone
  │ vs 8 weeks ago   │  │ total est.       │            tap → /c/progress/[key]
  ├──────────────────┤  ├──────────────────┤
  │ Load             │  │ Adaptation       │
  │ 1.12  (blue)     │  │ Steady  (green)  │
  │ ACWR             │  │ PEI              │
  ├──────────────────┤  ├──────────────────┤
  │ Precision        │  │ Body             │
  │ 92%   (green)    │  │ 71.2 kg (green)  │
  │ planned vs done  │  │ 7-day avg        │
  └──────────────────┘  └──────────────────┘

  How you're tracking
  ┌──────────────────┐  ┌──────────────────┐         ← Cards 5 + 6 pair on wide,
  │   (96px ring)    │  │ [▢] Check-in due │            stack on mobile
  │   READINESS  78  │  │ Takes ~3 min   › │
  │   Recovery looks │  └──────────────────┘
  │   good. Settle…  │
  └──────────────────┘

  From Alex
  ┌───────────────────────────────────────────┐         ← Card 7: coach msg
  │ (A) Alex · Coach · 2h                      │
  │ Great work on the squat PR — let's…        │
  │ Reply →                                    │
  └───────────────────────────────────────────┘

  Block progress
  ┌───────────────────────────────────────────┐         ← Card 8: week pips
  │ Hypertrophy Block        Week 3 of 8       │
  │ ████████░░░░░░░░░░░░░░░░░░░░░░░             │
  └───────────────────────────────────────────┘
```
