# Design proposal — Richer program builder + Client "purpose" surface

Status: Proposal (design only). No app code in this doc. Hand-off target: `frontend-engineer` for build; `canon-curator` for any `docs/v1/05` token + `docs/v1/06`/`08` data-model/library entries.

Author: product designer (UX/UI/visual).
Scope: two features, both inside the AppShell, mobile-first, design-tokens-only, no new UI/chart/state libraries.

---

## 0 · Grounding (what exists today)

Read before changing anything:

- `components/program-builder.tsx` — coach builder. Local-state tree (Week → Block → `ExNode`), debounce-autosave to `PUT /api/programs/[id]`. `ExNode` is flat today: `{ sets, reps, loadKg, rpe, restSec, notes }`. The exercise row collapses to a one-line `summarize()` (`3 × 8 · 60 kg · RPE 8 · 90s rest · note`) and expands to a wrap of `NumField`s + a "Note to client" textarea. Week rail already exists (`weekRail`), day cards are `BlockCard` with a left accent rule (`borderLeft: 3px solid var(--accent)`), exercise rows are `ExerciseCard` in `var(--bg-inset)`.
- `components/workout-logger.tsx` — client logger. Seeds `SetEntry[]` from the prescription (`seedSets`), renders one `SetRow` per set (the `.set-row` 5-col grid: num / reps / load / rpe / done-circle), "Use last" ghost prefill, finish → receipt.
- `components/workout-receipt.tsx` — **the restraint benchmark.** One discipline-aware hero line *only when earned*, two quiet evidence rows, one way out. No badges, no confetti, no risk-red. This is the calm bar the "purpose" surface must clear.
- `components/ui.tsx` — primitives: `Card`, `Badge` (tone-mapped soft pills), `Button`, `SegmentedTabs`, `Chip`, `DisciplineBadge`, `SectionHead`, `Toggle`. Reuse these; don't invent parallel ones.
- `lib/analytics/disclosures.ts` — **the "shows its work" house style.** `{ title, formula, caveat }`, keyed, copy-only to extend, rendered as a quiet disclosure. The adaptation library (Feature 2) mirrors this exact shape and tone.
- `app/globals.css` — token set. Confirmed available and used below: surfaces (`--bg-base/surface/raised/inset/subtle/tint`), fg (`--fg-primary/secondary/tertiary/inverse`), borders (`--border-subtle/default/strong`), accent (`--accent`, `--accent-soft`, `--accent-ink`, `--accent-hover`), status (`--good/warn/risk/info` + `-soft`/`-ink`), data series (`--data-planned/actual/target/grid`), radii (`--r-xs…xl`, `--r-pill`), shadows (`--sh-xs…lg`, `--sh-glow`), motion (`--t-fast/mid`, `--ease-soft/spring`). Light-only, warm-white canvas, deepened teal accent.

### Data-model reality (flag for canon-curator)

`prisma/schema.prisma → ProgramExercise` and `lib/types.ts → ProgramExerciseNode / TodaysSessionExercise` are **flat** today (`sets/reps/loadKg/rpe/restSec/notes`). Both features need richer prescription data and a curated library:

- **Feature 1** needs per-set rows + a scheme tag + tempo + load-mode. That is a schema change (new fields and/or a `ProgramSet` child) → requires user approval + `docs/v1/06_DATA_MODEL.md` update. **This doc designs the surface only and assumes a deterministic payload.** It deliberately does not write migrations.
- **Feature 2** needs a curated, deterministic **adaptation library** (string → `{ purpose, mechanism, timescale, citation }`), analogous to `disclosures.ts`. That is a new content module (deterministic, no LLM — satisfies Hard rule 1) → flag for `docs/v1` (new library doc + possibly `08`).

Everything below is buildable against a deterministic payload once that data exists. The phased plan (§3) sequences the data work first.

---

# FEATURE 1 — Richer, more engaging program builder

## 1.1 Design principles for this surface

1. **Flat stays the 2-tap default.** Today: add exercise → it's `3 × 8`, done. That must not regress. Every richer scheme is *opt-in progressive disclosure*, never a tax on the common case.
2. **The collapsed row is a glanceable sentence.** A coach scans a day in 2 seconds. The collapsed exercise row must read the scheme without expanding — extend `summarize()`, don't bury it.
3. **One scheme owns the body.** When you pick a scheme (pyramid, drop-set, superset, AMRAP, EMOM), the expanded editor *reshapes* to that scheme's natural form. No mode renders fields that don't apply.
4. **Per-set is a table, not a form.** When loads/reps differ across sets, show a compact per-set grid (the same mental model the client logger already uses), not five copies of the flat field-wrap.
5. **Tokens only, calm tones.** Scheme tags are `Badge tone="neutral"`/`accent` — never status colors. Status colors stay reserved for health. (Honors `docs/v1/05` "disciplines are identity; statuses are health"; here scheme is *neither* — it's structural, so it's neutral/accent ink.)

## 1.2 Component structure (additive — wraps existing pieces)

```
ProgramBuilder (existing)
  WeekRail (existing, restyled §1.7)
  WeekEditor (existing)
    BlockCard (existing, restyled §1.7)
      ExerciseGroup            ← NEW. Wraps 1 exercise OR a superset of N.
        SupersetHeader         ← NEW (only when grouped): "Superset" + shared rest
        ExerciseCard (existing, extended)
          SchemeChip           ← NEW. Collapsed: shows scheme. Tap → SchemePicker.
          SchemePicker         ← NEW. Bottom-sheet (mirrors AssignSheet pattern).
          ── expanded body renders ONE of: ──
          FlatEditor           ← existing field-wrap (default)
          PerSetEditor         ← NEW. Per-set table (pyramid / drop-set / custom).
          IntervalEditor       ← NEW. AMRAP / EMOM compact form.
          LoadModeControl      ← NEW. kg / %1RM / RPE / RIR segmented + unit echo.
          TempoField           ← NEW. 4-box tempo entry (ecc-pause-con-pause).
```

All NEW components are client subcomponents inside `program-builder.tsx` (or split to `components/program-builder/*` if the file grows past ~700 lines — engineer's call). No new top-level routes. No new libraries.

## 1.3 Picking a scheme without clutter — the `SchemeChip` → `SchemePicker`

**Collapsed exercise row** gains a single small chip at the right of the summary line:

- Default (flat): no chip, or a faint `Sets` affordance. The summary line stays `3 × 8 · 60 kg · RPE 8`. **Zero new clutter for the 90% case.**
- Non-flat: a `Badge tone="accent"` reading the scheme name — `Pyramid`, `Drop set`, `AMRAP`, `EMOM 10`, or `A1` (when in a superset). This *replaces* nothing; it sits before the chevron.

**Tapping the chip** (or a "Scheme" affordance in the expanded header) opens `SchemePicker` — a bottom-sheet that reuses the exact `AssignSheet` shell (`position: fixed`, `justify-content: flex-end`, `--bg-base` sheet, `borderTopLeftRadius/Right: var(--r-lg)`, `animate-rise`, scrim `color-mix(in srgb, var(--fg-primary) 32%, transparent)`).

`SchemePicker` content — a single-select list, calm, each row = name + one-line plain-language description so the coach is never guessing:

```
Scheme
─────────────────────────────
( • ) Straight sets        Same load every set            ← default, preselected
( ○ ) Pyramid              Load climbs (or drops) per set
( ○ ) Drop set             One working set, then drops to failure
( ○ ) AMRAP                As many reps as possible in a window
( ○ ) EMOM                 A fixed set every minute
─────────────────────────────
Group with previous as a superset            [ Toggle ]   ← separate control, §1.5
```

Selecting a scheme:
- **Smart-defaults the body so nothing is empty.** Pyramid → seeds N per-set rows from the current flat values (e.g. `3 × 8 @ 60` becomes three rows `8 @ 60`, ready to edit into `10/8/6`). Drop-set → seeds the top set + 2 drop rows at −15% (a *suggested* default, fully editable — honors "AI/automation drafts; coach decides"). AMRAP → seeds a time/cap field. This means picking a scheme never dumps the coach into a blank grid.
- Closes the sheet, expands the card to the matching editor.
- Schedules the existing debounce-autosave (no new save path).

Switching *back* to Straight sets collapses per-set rows to a single flat triple, keeping set 1's values (with a quiet inline "Per-set values cleared" — undgenerous data loss gets one calm line, no modal).

## 1.4 Per-set rows (pyramid / drop-set / custom) — the `PerSetEditor`

When loads/reps differ across sets, the expanded body becomes a **compact per-set table** that deliberately echoes the client logger's `.set-row` mental model (coach builds in the same shape the client will log in — a quiet consistency win):

```
┌ Pyramid ─────────────────────────────── [ Scheme ] ┐
│  #   Reps    Load        ·  per set                 │
│  1    10     55 kg        ◦  ↑ climbing             │
│  2     8     65 kg        ◦                          │
│  3     6     75 kg        ◦                          │
│  + Add set                          Even out  ⋯     │
│  Rest 120s        RPE (last set) 9                   │
└─────────────────────────────────────────────────────┘
```

Spec:
- **Grid:** `grid-template-columns: 22px 1fr 1.4fr 28px` — set#, reps input, load input (+ unit echo from load-mode), per-row drop-handle (×). Inputs are the existing `fieldInput` style; numbers are `tab-num`. Row height ≥44px target (token spacing 12).
- **Pyramid affordance:** a tiny ascending/descending glyph + "climbing/dropping" auto-label derived from the entered loads (read-only, computed — not a control). Calm, `--fg-tertiary`.
- **Drop-set framing:** same grid, but row 1 is labelled `Top set` and subsequent rows render a left `↳` indent glyph + a faint `−15%` delta chip (`Badge tone="neutral"`) so the *intent* (drops to failure) reads at a glance. Per-set rows for a drop set share one rest value (rest is *after* the cluster, not between drops) — surfaced as a single "Rest after" field, not per row.
- **Quick tools (the `⋯` / "Even out"):** "Even out" copies set 1 across all rows (escape hatch back toward flat). "Add set" appends a row seeded from the last (mirrors logger `addSet`). These are `Button size="sm" variant="ghost"`.
- **Shared fields below the grid:** `Rest` and a single `RPE` (or RIR — see load-mode) that applies to the working/last set. Keeping rest+RPE out of the per-row grid keeps the grid narrow enough for a phone.
- **Collapsed summary** for a pyramid reads: `3 sets · 10→6 reps · 55→75 kg · ↑`. For a drop set: `Top 75 kg → 2 drops · 6 reps`. (Extend `summarize()` to branch on scheme.)

This table is the answer to "how do per-set rows look when loads/reps differ": **one narrow, tabular, logger-shaped grid**, with the scheme's intent expressed by a label/indent/delta-chip rather than extra columns.

## 1.5 Supersets / grouping — `ExerciseGroup` + `SupersetHeader`

A superset is a **visual grouping of 2+ existing `ExerciseCard`s inside one bordered container**, with `A1/A2/A3` labels and a shared rest. It must read as "do these back-to-back" at a glance.

```
┌━ Superset ━━━━━━━━━━━━━━━ shared rest 90s ━┐   ← SupersetHeader, accent-soft band
┃ ┌ A1 ───────────────────────────────────┐ ┃
┃ │ Bench press        4 × 8 · 60 kg    ▾ │ ┃
┃ └────────────────────────────────────────┘ ┃
┃ ┌ A2 ───────────────────────────────────┐ ┃
┃ │ Bent-over row      4 × 8 · 55 kg    ▾ │ ┃
┃ └────────────────────────────────────────┘ ┃
┃ + Add to superset           Ungroup        ┃
└━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
```

Spec:
- **Container:** `ExerciseGroup` wraps the member cards. Border `1px solid var(--border-default)` (one step stronger than a lone exercise's `--border-subtle` so the group reads as a unit), `borderRadius: var(--r-md)`, a 2px left rule in `var(--accent)` (echoes the day card's left rule, one level down the hierarchy), `background: var(--bg-base)` so the inner white `ExerciseCard`s nest with contrast.
- **`SupersetHeader`:** a slim band, `background: var(--accent-soft)`, `color: var(--accent-ink)`, `var(--r-md)` top corners. Left: `Superset` (or `Giant set` for 3+, auto-labelled). Right: shared rest as one editable inline field — **rest lives on the group, removed from member cards** (a member card in a group hides its own rest field; this is the single most important "reads as one unit" cue).
- **A1/A2 labels:** each member card gets a leading position pill — `A1`, `A2`, … — `Badge tone="neutral"`, mono, replacing the standalone reorder column's visual weight. Reordering within the group relabels automatically.
- **Member collapsed summary** drops rest (it's shared): `Bench press · 4 × 8 · 60 kg`.
- **Forming a group:** the `SchemePicker`'s "Group with previous as a superset" toggle (or a per-card "Group up" in the `⋯` menu). Forming wraps the current + previous sibling into an `ExerciseGroup`. **Ungroup** dissolves it back to siblings, restoring per-card rest from the shared value.
- **Letter scheme:** groups are A/B/C across the day (first superset = A1/A2, second = B1/B2). Standalone exercises between groups stay unlettered to avoid false grouping signals.

Accessibility: the group is a labelled region (`role="group"`, `aria-label="Superset: Bench press, Bent-over row"`); A1/A2 pills are not the only grouping cue (the container border + header carry it too — satisfies "no color-only state").

## 1.6 Tempo & load-mode — compact entry

### TempoField (4-box)

Tempo (e.g. `30X1`) is four phases: eccentric / bottom-pause / concentric / top-pause, where `X` = explosive. Enter as **four tiny adjacent boxes**, not one free-text string a coach can fat-finger:

```
Tempo   [3][0][X][1]   ecc · pause · con · pause
```

- Four `fieldInput`-style boxes, width ~30px each, `tab-num`, joined visually (shared rounded container, hairline dividers `--border-subtle`). Each accepts `0–9` or `X`.
- A faint caption under it (`--fg-tertiary`, 10.5px) labels the phases on first focus, then fades to save space.
- Lives in the expanded body, after the per-set grid / flat fields. Optional — empty by default, no tempo shown when unset.
- **Collapsed summary** appends ` · 30X1` only when set. Client logger surfaces it read-only on the exercise card (see Feature 2 note — tempo is also a *why* hook: "slow eccentric" is exactly the kind of effort whose payoff is invisible).

### LoadModeControl (kg / %1RM / RPE / RIR)

Load can be prescribed four ways. A coach picks the *mode* once per exercise; every load input then echoes that unit:

```
Load as   [ kg ][ %1RM ][ RPE ][ RIR ]      ← SegmentedTabs size="sm"
                  ▲ active
```

- Reuse `SegmentedTabs` (already in `ui.tsx`) — no new control. Sits at the top of the expanded body so it frames every load field beneath it.
- Switching mode changes the **unit echo** on every load input (`kg` → `%` → `RPE` → `RIR`) and the input's clamp/placeholder. It does **not** convert values (converting %1RM↔kg needs a 1RM source and would be a silent rewrite — out of scope; show a one-line "values keep their numbers, unit relabeled").
- Default mode = `kg` (matches today's `loadKg`). RPE/RIR modes hide the separate RPE field (it'd be redundant) and the per-set "load" column header reads `RPE`/`RIR`.
- This is the cleanest answer to "compact load-mode entry": one segmented control governs the whole card; nothing else on the card has to change shape.

## 1.7 Making programs/exercises more scannable & impressive

The goal: a coach opens a program and the **week → day → exercise hierarchy is legible in one glance**, and it feels like a crafted instrument, not a form. Three levels, each with a distinct visual weight:

**Week rail (top, horizontal).** Keep the existing pill rail but enrich each pill:
- Add a 2-row mini "density" cue under `W1` — a tiny inline bar (reuse `MiniBar` from `ui.tsx`, fed by per-day set counts) so the coach *sees* the week's shape (which days are heavy) before tapping in. Active pill: accent ring (existing). This turns the rail from a tab strip into a **week-at-a-glance**.
- Add a quiet phase label slot (e.g. "Build", "Deload") — `Badge tone="neutral"` under the pill when the week is named a phase. Optional; empty by default.

**Day card (`BlockCard`).** Strengthen the existing card:
- Keep the left accent rule. Add a **day-summary line** in the header that's always visible even when collapsed: `4 exercises · 18 sets · ~52 min` (est. time = Σ sets × (work+rest), deterministic). Today the count line only shows when open — promote it to the always-visible header so a collapsed week of days is still scannable.
- Header gets the weekday as a **solid day chip** (`Mon`) using the existing `DaySelect` but styled as a filled `--accent-soft` pill when set, so days read like a calendar strip down the page.
- Collapsed day shows a 1-line **exercise rail**: small muscle-pattern dots or first-letter chips for each exercise (from `ExerciseLib.pattern`/`muscle`) — a faint "what's in here" preview. Calm, `--fg-tertiary`.

**Exercise row (`ExerciseCard`).** This is where richness shows without clutter:
- Collapsed: `[A1] Bench press` (name, 13.5/500) + the glanceable summary line + `SchemeChip` (only if non-flat) + chevron. Add a faint **pattern tag** (`Push`/`Hinge`) as `Badge tone="muted"` when known — helps a coach balance a day visually.
- The summary line is the workhorse — it must express every scheme compactly (see §1.4 collapsed examples). This is the single highest-leverage scannability change: **a coach reads the whole day's prescription without expanding a single card.**

**Hierarchy summary (visual weight, high → low):**
1. Day card — white surface, `--sh-sm`, 3px accent left rule, always-visible summary.
2. Exercise group (superset) — `--bg-base`, `--border-default`, 2px accent left rule.
3. Exercise card — white inside group / `--bg-inset` standalone, no rule.
4. Scheme chip / pattern tag — neutral/accent pills, smallest weight.

This keeps the *information* dense but the *ink* calm — the impressive-ness comes from legibility and the week-shape mini-bars, not from decoration.

## 1.8 New tokens — Feature 1 (each flagged for approval)

The existing palette covers almost everything (accent for structure, neutral badges for schemes, `--bg-base/inset` for nesting). I propose **two** new tokens, both small and justified. New tokens require `docs/v1/05_DESIGN_SYSTEM.md` updates → flag for `canon-curator`.

1. `--scheme-band: var(--accent-soft);` — *alias token for the superset header band + scheme-chip backgrounds.*
   Justification: I want one named hook for "structural grouping" surfaces so that if we later decide superset bands shouldn't read identically to accent-soft CTA washes, we change it in one place. Today it **points at an existing token** (`--accent-soft`), so it ships zero new color and is purely a semantic alias — the safest kind of new token. Adopt in: `SupersetHeader`, `SchemeChip`.
   *If canon-curator prefers no alias:* drop it and inline `var(--accent-soft)`. Acceptable.

2. `--grid-line-strong: var(--border-default);` — *alias for the per-set table's interior column/row dividers.*
   Justification: the per-set grid needs dividers slightly stronger than `--border-subtle` to read as a table on a busy card, but I don't want to reach for `--border-strong` (too heavy). This names the in-table divider role; today it aliases `--border-default`. Adopt in: `PerSetEditor` grid.
   *If canon-curator prefers no alias:* inline `var(--border-default)`. Acceptable.

**Net: no new raw colors.** Both proposals are semantic aliases over existing tokens — the lowest-risk way to introduce naming. If the reviewer wants zero new tokens, both collapse to inline existing tokens with no visual change.

---

# FEATURE 2 — Client "purpose / why this matters" surface

## 2.1 Design principles

1. **Clear the receipt's restraint bar.** The receipt earns one hero line and shows it *only when deserved*. The purpose surface must be equally quiet: no hype, no badges, no streaks, no shame, no risk-red. It motivates by *explaining*, not by cheering.
2. **Deterministic + sourced — "shows its work."** Every curated claim comes from the adaptation library (string → `{ purpose, mechanism, timescale, citation }`), mirroring `disclosures.ts`. The claim is shown with a quiet citation, exactly like ACWR's `formula`/`caveat`. No LLM (Hard rule 1).
3. **Coach voice > curated default.** If the coach wrote a cue (`ProgramExercise.notes` today), *that leads*; the curated "why" is the calm backdrop beneath it. The athlete should feel their coach is talking to them, with science quietly backing it.
4. **Payoff-not-obvious is the whole point.** Surface purpose most prominently for work whose benefit is invisible in the moment: slow eccentrics (tendon), tempo/positional work (motor learning), low-load prehab (injury prevention), strides (speed), circuits (work capacity). For obvious work, stay quiet.

## 2.2 Where the "why" appears — recommended hierarchy

Three tiers, descending prominence. **Recommendation: lead with per-session, support with per-exercise, keep per-program lightweight.**

### Tier A (primary) — Session purpose intro (`SessionPurposeIntro`)

A **one-screen calm intro the client sees at the start of a session**, before the set grid. This is the highest-leverage moment: it frames the *whole* effort with meaning before the work begins.

- Trigger: shown above the exercise cards in `PrescribedLogger`, as a dismissible intro card — OR (stronger) as a brief full-bleed "moment" on session open that the client taps through into the logger (see §2.5).
- Content: session goal in one sentence (curated from the block's dominant adaptation, or coach-written if present) + 1–3 "today builds…" chips.
- Tone: like the block header today (`var(--bg-tint)` panel already used for the freeform "No program" card — reuse that exact calm wash).

### Tier B (support) — Per-exercise "why" (in the logger card)

A **collapsible "Why this" line inside each `ExerciseCard`**, sitting where `exercise.notes` renders today (the `--accent-soft` note block).

- Default state: **collapsed to a single quiet line** — `Why this · builds tendon resilience` with a small chevron. Does not push the set grid down much; respects the fast-logging flow.
- Expanded: the mechanism sentence + timescale + citation (the "shows its work" block). The coach cue, if any, sits *above* the curated line.
- Only renders the chevron/expansion when there's a curated entry OR a coach note. Plain exercises stay exactly as today.

### Tier C (lightweight) — Program goal banner

A **single calm banner at the top of the client home / program view** stating the program's through-line: `12 weeks · building durable strength and tendon resilience`.

- Not on every session — it's the "where am I headed" backdrop. One line, `--bg-tint` panel, no chevron, no metrics.
- Sourced from the program's `goal`/`summary` (exists on `ProgramDetail`) plus optional coach framing.

**Why this hierarchy:** the session intro (A) is the motivational moment — it answers "why am I doing *today*"; the per-exercise line (B) answers "why *this* movement" exactly when the client is looking at it; the program banner (C) is rare-glance orientation. Putting the heaviest treatment on B would nag (a "why" on every row, every set); putting it on A respects that motivation is a *framing* act, done once per session.

## 2.3 Visual treatment (calm, on-brand with the receipt)

The shared visual language across all three tiers — call it the **Purpose panel**:

- **Surface:** `var(--bg-tint)` (the faint teal wash already used for hero/decision-brief panels and the freeform logger card). This is the one place the client surface is allowed a tint — it reads "meaningful context", not "alert".
- **No icon chrome / no badge.** At most a single hairline accent mark (a 2px `var(--accent)` left rule on the per-exercise expanded block, echoing coach surfaces one level down). No emoji, no trophy, no "+XP".
- **Typography:** purpose sentence at body (14/1.5, `--fg-primary`); mechanism + timescale at 12.5/1.5 `--fg-secondary`; citation at 11/500 `--fg-tertiary` — *identical* to the receipt's evidence-row hierarchy and the chart `source` line. This visual rhyme is deliberate: the client already reads `--fg-tertiary` 11px as "here's where this came from."
- **Tone of copy:** explanatory, never imperative or hype. "Slow eccentrics load the tendon under tension — it adapts over months, not days." NOT "Crush these eccentrics! 💪". The timescale phrase ("adapts over months") is the motivational core: it reframes invisible progress as *expected*, which is the antidote to "this isn't working."
- **Motion:** the per-exercise expand uses the existing chevron-rotate + height reveal already in `ExerciseCard`/`BlockCard` (`transform var(--t-fast)`). No new motion.

## 2.4 Sourced claim + coach cue coexistence ("shows its work")

The adaptation library entry (deterministic, copy-only to extend — mirrors `disclosures.ts`):

```
AdaptationNote {
  purpose:    "Builds tendon resilience"            // the headline "why" (chip + collapsed line)
  mechanism:  "Slow eccentrics load the tendon under high tension, the
               stimulus for collagen remodeling."   // the explanation
  timescale:  "Adapts over months, not days"        // the motivational reframe
  citation:   "Tendon adaptation to load — Bohm et al., 2015"  // the quiet source
}
```

**Rendering, when expanded, per exercise:**

```
┌ (2px accent left rule) ─────────────────────────────┐
│  Coach · Alex                          ← if note     │
│  "Keep the 3-sec lower honest — that's the point."   │  ← coach cue, --fg-primary
│                                                       │
│  Why this · Builds tendon resilience                  │  ← curated headline
│  Slow eccentrics load the tendon under high tension,  │  ← mechanism, --fg-secondary
│  the stimulus for collagen remodeling.                │
│  Adapts over months, not days.                        │  ← timescale, --fg-secondary italic-weight
│  — Tendon adaptation to load · Bohm et al., 2015      │  ← citation, --fg-tertiary 11px
└───────────────────────────────────────────────────────┘
```

Rules (mirroring the disclosures trust pattern):
- **Coach cue always leads** when present, labelled `Coach · <name>` so the athlete knows it's their person speaking, not the system. If no coach note, the block opens straight to "Why this".
- **The citation is always there** for a curated claim — same discipline as the chart `source` line and the ACWR `caveat`. It's the credibility tax that makes the claim trustworthy and keeps Metron honest ("evidence-led", not motivational fluff).
- **Curated entry is optional too.** If neither a coach note nor a library match exists, no purpose UI renders — the exercise card is exactly as today. (Respects "every screen earns its place".)
- The collapsed line shows **only `purpose`** ("Why this · Builds tendon resilience"). The mechanism/timescale/citation are the reward for tapping — keeping the logger fast.

## 2.5 The "session purpose" intro moment

A brief, optional **"why today" moment** at session start — the calmest possible motivation, modeled on the receipt's full-screen restraint but *opening* the session instead of closing it.

Two viable forms (recommend B1 for v1):

- **B1 (inline intro card, ship first):** a `SessionPurposeIntro` card above the exercise list in `PrescribedLogger`, in a `--bg-tint` panel:
  ```
  ┌ (bg-tint) ───────────────────────────────┐
  │  Today · Lower body strength              │  ← block name, small
  │  Building the tendon + joint resilience   │  ← session purpose, 17/600
  │  that lets you load heavier, safely.      │
  │                                            │
  │  Today builds   [ Tendon ] [ Strength ]   │  ← 1–3 neutral chips, the day's adaptations
  └────────────────────────────────────────────┘
  ```
  Dismissible (a quiet `×` or just scrolls away). Sourced from the block's dominant `AdaptationNote.purpose`(s) across its exercises + optional coach session note. No badges, no countdown.

- **B2 (full-screen open moment, defer):** mirror the receipt's full-bleed takeover (`position: fixed`, `--bg-base`, centered, `scaleIn`) shown once when the client opens today's session — one purpose sentence + "Start session" button → fades into the logger. This is the most *impressive* version (book-ends the session: purpose at open, receipt at close) but it adds an interruption; ship it only after B1 proves the copy lands. **Defer to v2.**

Accessibility for both: text-first (no meaning carried by the tint alone), dismiss control ≥44px, focus moves to the first set field on dismiss.

## 2.6 New tokens — Feature 2 (flagged)

**None required.** Feature 2 is fully expressible with existing tokens:
- `--bg-tint` — the Purpose panel surface (already used for hero/decision-brief/freeform-logger).
- `--accent` — the 2px left rule on the expanded per-exercise block.
- `--fg-primary/secondary/tertiary` — the purpose / mechanism / citation type hierarchy (identical to receipt + chart-source).
- `Badge tone="neutral"` — the "Today builds" chips.

This is intentional: the calm bar is *easier* to clear by reusing the receipt's exact tokens than by introducing anything new. **No new color, no new radius/shadow.** If the engineer finds a genuine gap during build, flag it then — but the design assumes zero.

(Content-model note for `canon-curator`: the adaptation library is new *content/data*, not a token — it needs a `docs/v1` home, analogous to how `disclosures.ts` is referenced. Flag a new doc or an `08_SIX_PILLARS_ANALYTICS.md` neighbor. The schema needs no change for Tier C — `goal`/`summary` exist — but Tier B's curated lookup keys off exercise identity, which is fine deterministically; a coach *session* note (Tier A) would be a new `ProgramBlock.notes`-style field → schema change → approval + `06_DATA_MODEL.md`.)

---

# 3 · What to build first / what to defer

## Feature 1 — program builder

**Build first (highest value, lowest risk):**
1. **Scannability pass on existing structure** — *no schema change.* Promote the day-summary line to the always-visible `BlockCard` header (count · sets · est. time); enrich week-rail pills with `MiniBar` density + optional phase badge; add pattern tags + filled day chips. This alone makes the builder feel crafted and ships against today's flat data.
2. **`SchemeChip` + `SchemePicker` shell** with **Straight sets only wired**, plus the bottom-sheet and the extended `summarize()`. Establishes the progressive-disclosure spine.
3. **`PerSetEditor`** (Pyramid + Drop set) — the single most-requested expressiveness, and the per-set table is reusable for everything else. *Requires the schema decision (per-set rows).*
4. **`LoadModeControl`** (SegmentedTabs, unit-echo only, no conversion) and **`TempoField`** (4-box) — both small, both purely additive to the expanded body.
5. **Supersets** (`ExerciseGroup` + `SupersetHeader`, A1/A2, shared rest, group/ungroup).

**Defer:**
- **AMRAP / EMOM `IntervalEditor`** — valuable but a distinct editor shape; ship after per-set + supersets land, since those cover the strength-heavy majority.
- **%1RM↔kg conversion** (needs a 1RM source; risk of silent rewrite) — out of scope until there's an explicit 1RM model decision.
- **Drag-to-reorder** within/between groups — current up/down arrows are fine for v1; DnD is a separate interaction investment.
- Any new top-level "scheme templates" library.

## Feature 2 — client purpose

**Build first:**
1. **The adaptation library module** (deterministic, `disclosures.ts`-shaped) seeded with ~10–15 high-value entries (eccentrics/tendon, tempo/motor-learning, prehab/injury-prevention, strides/speed, circuits/work-capacity). *This is the dependency for everything else — do it first.* Flag the `docs/v1` home for canon-curator.
2. **Tier B — per-exercise "Why this"** collapsed line + expand, with **coach-cue-leads** rendering reusing the existing `notes` slot. Highest "right place, right time" value, zero schema change (keys off exercise identity + existing `notes`).
3. **Tier A (B1 form) — inline `SessionPurposeIntro`** card above the logger, sourced from the block's dominant adaptations. The motivational framing moment.
4. **Tier C — program goal banner** (one line, `--bg-tint`, from existing `goal`/`summary`).

**Defer:**
- **B2 full-screen "why today" open moment** — ship after B1 proves the copy motivates without nagging.
- **Coach-authored session-level note** (Tier A custom copy) — needs a new block-level field → schema change → approval. Until then, Tier A draws purely from the curated library + per-exercise coach notes.
- **Per-set / in-progress encouragement** — explicitly *not* doing this; it would breach the no-nag/no-hype principle. The purpose surface frames; it does not cheer mid-set.

---

# 4 · Hand-off checklist

- **`frontend-engineer`:** builds against tokens listed per-section; reuses `Card/Badge/Button/SegmentedTabs/MiniBar/AssignSheet-shell/Chip`; no new libraries; respects ≥44px targets, visible focus rings, no color-only state (every scheme/group cue has a text or shape cue too). Start with the no-schema items (F1 #1, F2 #1–2 design shells) to ship value while the data model is decided.
- **`canon-curator`:** (a) decide on the two F1 alias tokens (`--scheme-band`, `--grid-line-strong`) — accept as aliases or instruct inline; update `docs/v1/05` if accepted. (b) Give the adaptation library a `docs/v1` home (new doc or `08` neighbor), mirroring how `disclosures.ts` is canonized. (c) Note the proposed schema work (per-set rows / load-mode / tempo for F1; block-level session note for F2 Tier A) as **pending user approval + `06_DATA_MODEL.md`** — do not treat as shipped.
- **Open product decision (needs user):** the per-set/scheme/tempo data model is a schema migration (Hard rule 6). This doc designs the surface; the migration is a separate approved change. Flagged, not assumed.
