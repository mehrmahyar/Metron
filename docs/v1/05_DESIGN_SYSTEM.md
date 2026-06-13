# 05 — Design system

Status: Authoritative

The token palette lives in `app/globals.css`. The component primitives live
in `/components/`. The iOS device frame lives in `components/ios-frame.tsx`.
This doc enumerates each.

→ Previous: [04 — IA](./04_INFORMATION_ARCHITECTURE.md) · Next: [06 — Data model](./06_DATA_MODEL.md)

## Tokens

CSS custom properties are the only way to consume tokens. **Do not** use
Tailwind color classes — every design decision is one variable so dark mode
and theme variants flip atomically.

### Surface / foreground

| Token | Light | Dark |
| --- | --- | --- |
| `--bg-base` | `#FAFAF9` | `#0F0F0E` |
| `--bg-surface` | `#FFFFFF` | `#1A1A19` |
| `--bg-raised` | `#FFFFFF` | `#232321` |
| `--bg-inset` | `#F4F4F2` | `#131312` |
| `--fg-primary` | `#1A1A1A` | `#F5F5F4` |
| `--fg-secondary` | `#6B6B6B` | `#B3B3B0` |
| `--fg-tertiary` | `#A0A0A0` | `#6F6F6C` |
| `--fg-inverse` | `#FFFFFF` | `#1A1A19` |

### Borders

| Token | Light | Dark |
| --- | --- | --- |
| `--border-subtle` | `#ECEAE6` | `#2A2A28` |
| `--border-default` | `#DCD9D3` | `#3A3A37` |
| `--border-strong` | `#C2BEB6` | `#5A5A56` |

### Accent (Metron teal)

| Token | Light | Dark |
| --- | --- | --- |
| `--accent-primary` | `#2A6F6B` | `#4FB3AC` |
| `--accent-primary-hover` | `#235D5A` | `#5EC1BA` |
| `--accent-primary-active` | `#1B4B49` | `#3D9892` |

### Status palette

The four-tone vocabulary the entire pillar / queue system is built on.

| Tone | Token (fg) | Token (bg subtle) | Light | Dark |
| --- | --- | --- | --- | --- |
| Good | `--status-good` / `--status-good-subtle` | `#2E7D32` / `#E6F4E6` | `#4FB069` / `#1E3A22` |
| Warn | `--status-warn` / `--status-warn-subtle` | `#B07000` / `#FBF1DC` | `#DDA94A` / `#3A2E13` |
| Risk | `--status-risk` / `--status-risk-subtle` | `#B3261E` / `#FBE9E7` | `#E0746B` / `#3A1F1C` |
| Info | `--status-info` / `--status-info-subtle` | `#1565C0` / `#E3EEFB` | `#5BA8E8` / `#18283F` |

The fifth tone `muted` (`--fg-tertiary`) is the "insufficient data" state.

### Data series

For charts, the three roles are explicit so a chart in one place reads the
same as a chart in another:

| Token | Use |
| --- | --- |
| `--data-planned` | Planned / target series |
| `--data-actual` | Actual / observed series |
| `--data-target` | Reference lines, thresholds |

### Radius

| Token | Value |
| --- | --- |
| `--radius-sm` | `6px` |
| `--radius-md` | `10px` |
| `--radius-lg` | `12px` |
| `--radius-xl` | `16px` |

### Typography

| Token | Value |
| --- | --- |
| `--font-sans` | Geist, Inter, system-ui |
| `--font-mono` | Geist Mono, ui-monospace |

Numeric content uses `font-variant-numeric: tabular-nums` via the `.mono`
or `.tab-num` utility classes; this is mandatory for any column of numbers
(set logs, calendar times, e1RMs).

## Type scale (effective)

| Use | Size / weight |
| --- | --- |
| Screen title | 22 / 600, `letter-spacing: -0.02em` |
| Section label | 11 / 500, `text-transform: uppercase`, `letter-spacing: 0.06em` |
| Pillar value | 18 / 600 |
| Stat tile value | 22 / 600 |
| Body | 14 / 400, line-height 1.5 |
| Caption / source line | 11 / 500, `--fg-tertiary` |
| Set field | 16 / 600, tabular nums |

## Spacing scale

- 4 / 8 / 12 / 16 / 20 / 28 — the only allowed spacing values.
- The `.screen` container uses 20px horizontal padding by default.
- Bottom nav reserves 28px bottom padding for the iOS home indicator.

## Six-pillar dot vocabulary

The status dot (`.dot`) is the primary information-density device. One
8 × 8 px circle communicates the pillar state at a glance:

- `good` — pillar value is in range and trending right.
- `warn` — pillar is drifting; coach should be aware.
- `risk` — threshold breach; coach should act.
- `info` — informational nudge (first check-in, milestone).
- `muted` — insufficient data to colour.

Every pillar tile shows a dot in row 1 next to the pillar label; every
priority queue row shows a dot in row 1; every roster card shows a dot.
The whole product can be parsed in dots-only by a coach who has learnt the
vocabulary.

## Discipline color system

The seven disciplines each carry one hex (see [03 — Disciplines](./03_DISCIPLINES.md)).
Discipline color is used in two places only:

1. The discipline badge pill (`components/discipline-badge.tsx`).
2. The thin colored edge on calendar event blocks.

It is **never** used for status, never for charts, never as a tint over a
status color. Disciplines are identity; statuses are health. The two
palettes are kept independent.

## iOS frame chrome

Every page renders inside `components/ios-frame.tsx`. The frame supplies:

- Outer rounded rectangle (radius 48 on desktop) with a 1.5px border.
- Status bar (time, signal, battery) at top — purely decorative.
- Dynamic island (rounded pill at top-center, decorative).
- Home indicator bar at bottom.
- 390 × 844 nominal size on desktop; fills viewport on mobile.

The frame's job is to keep designers, stakeholders, and prospective users
in the right perceptual frame — this is a mobile product, even when
demoed in a desktop browser.

## Component primitives

The shipped primitives in `/components/`:

| Component | File | Used for |
| --- | --- | --- |
| `IOSDevice` | `ios-frame.tsx` | Outer phone chrome |
| `BottomNav` | `ui.tsx` | Coach & client bottom nav |
| `CoachNav` / `ClientNav` | `coach-nav.tsx` / `client-nav.tsx` | Surface-specific nav wrappers |
| `DisciplineBadge` | `discipline-badge.tsx` | Discipline color pill |
| `PriorityItem` | `priority-item.tsx` | Priority queue row |
| `ProfileTabs` | `profile-tabs.tsx` | Tab strip on client profile |
| `MessageComposer` | `message-composer.tsx` | Inbox text input + send |
| Chart primitives | `charts.tsx` | All SVG chart components |

Charts are hand-rolled SVG — there is no chart library dependency.

## Card / tile / chip vocabulary

| Element | Look |
| --- | --- |
| `.card` | White surface, `--border-subtle`, radius 12, padding 16 |
| `.pillar-card` | White surface, radius 10, padding 12, vertical stack |
| `.stat-tile` | White surface, radius 10, padding 12 × 14, value 22 / 600 |
| `.badge` | Color-tinted pill, 11px, radius 4 |
| `.dot` | 8×8 circle, status-coloured |

## The Q → conclusion → source chart pattern

Every chart in Metron is wrapped by a three-line frame that forces the
chart to answer something. This is the most opinionated piece of the
design system.

```
┌──────────────────────────────────────────┐
│ Q  Is Sarah ramping volume safely?       │  ← Q line (14 / 500)
├──────────────────────────────────────────┤
│                                          │
│              [ ACWR chart ]              │  ← Chart
│                                          │
├──────────────────────────────────────────┤
│ ▲  ACWR 1.52 — above the 1.3 safe band.  │  ← Conclusion (13 / 500)
│ —  From 23 strength sets, last 28d.      │  ← Source (11, --fg-tertiary)
└──────────────────────────────────────────┘
```

The implementation lives in `.chart-card` (see `globals.css` line ~250).
Every chart in `/coach/clients/[id]/analytics/*` uses this frame.

Three rules govern adoption:

1. **A chart that cannot state a one-sentence conclusion does not ship.**
   If the team cannot agree on the conclusion, the chart is not ready.
2. **The conclusion is the data, not a recommendation.** "ACWR 1.52,
   above the 1.3 safe band" — not "Reduce volume next week."
3. **The source line is always there.** "From 23 strength sets, last
   28d." Coaches trust numbers when they know where they came from.

## Surface-specific language

The coach surface uses the full risk vocabulary: ACWR, monotony, strain,
PEI. The client portal speaks gently: no risk language, no pillar
dashboards, no thresholds. The motivational-mirror principle is enforced
by component selection — `PillarTile` is coach-only, `WorkoutCard` is
client-only.

## Motion

- 120 ms ease for interactive transitions (button hover, tab change).
- 80 ms ease + `transform: scale(0.98)` for button active.
- No spring animations; no parallax; no scroll-driven effects.
- The list pages animate route transitions only via Next's built-in
  RSC streaming, not via custom animation.

→ Next: [06 — Data model](./06_DATA_MODEL.md)
