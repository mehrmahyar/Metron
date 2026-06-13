# Metron — Responsive Web App Transformation Plan (REVISED)

## Core Constraint (locked)

**The UI elements and design system stay EXACTLY the same.**
- Every tile, card, button, chart, badge, slider, input, list row — pixel-identical to today.
- Every font size, color token, shadow, radius, spacing value — untouched.
- Every page's content layout (the screens inside the frame) — untouched.

**The ONLY thing that changes**: the outer shell that wraps the screens. Today it's a fake iOS phone bezel. Tomorrow it's a responsive web container.

---

## What "responsive web app" means here

The current `/coach`, `/c`, `/coach/clients/sarah-jones`, etc. all render correctly inside the 390px-wide phone frame. When you take that content out of the frame and let it stretch, on desktop it would either look stretched or get a too-much-whitespace problem.

**Solution**: keep the inner screen at its native ~390px column on mobile, and on larger screens place that exact column inside a responsive shell that adds **a sidebar nav alongside it** — never modifying the screen content itself.

Concretely:
- **Mobile (<768px)**: looks identical to today's mobile (full-bleed, bottom nav at viewport bottom). The phone bezel is gone, but everything inside is the same.
- **Tablet & Desktop (≥768px)**: same screen content (still rendered at its current width), but now sitting in a wider page with a **left sidebar nav** instead of the bottom nav. No content reflow inside the screen.

This is the safest, most conservative path: it removes the simulator skin without touching a single tile, card, or layout primitive on any page.

---

## Coach vs Client distinction

Both roles already have:
- Different routes (`/coach/*` vs `/c/*`)
- Different nav items (already in `coach-nav.tsx` and `client-nav.tsx`)
- Different page content per route

The new shell **inherits these existing differences automatically** — coach role sees coach-nav in the sidebar, client role sees client-nav. No new content, no new visual differentiation beyond what's already there. The sidebar shows the right user's name + email at the top (already known from session) plus a sign-out button at the bottom. That's the only role-aware addition.

**No font scaling per role. No density tweaks. No new components per role.** The existing screens already differ — that's the differentiation.

---

## What gets retired

- The iOS device frame chrome (status bar, dynamic island, home indicator).
- The fixed 402px×874px device dimensions on desktop.
- The light-grey "phone-shell stage" background that frames the simulator.
- The pixel-locked rounded-corner shadow that makes desktop feel like a phone mockup.

What's kept:
- The screen content (the 390px-ish column with all the tiles, cards, sliders, charts).
- The bottom-nav component (used as-is on mobile; same bar moved to a vertical orientation on desktop).
- All design tokens, fonts, colors, components.

---

## File-Level Changes (minimal)

### 1. `app/globals.css`

- Remove the `.phone-shell`, `.phone-shell-stage`, `.phone-shell-flat`, `.ios-device-scroll`, `.ios-device-nav` rules.
- Add a new `.app-shell` ruleset:
  - Mobile: identical to current `.phone-shell-flat` (full-bleed, content + bottom nav).
  - ≥768px: flex container with a fixed-width sidebar on the left (240px) and a `<main>` area that centers the screen content at its existing ~430px max-width column. Page background is the same `var(--bg-base)` already used.
- Add `.app-sidebar` styles — vertical column matching the current `BottomNav` visual treatment but rotated. Tokens & colors identical to the bottom nav.

### 2. `components/app-shell.tsx` (new)

A server component that takes `children` and `nav` (the nav items as React data, same shape as `NavTab[]`). Renders:
- Mobile: `<main>{children}</main>` + `<BottomNav tabs={tabs} />` (existing component, no changes).
- ≥768px: `<aside>{sidebar}</aside><main>{children}</main>` — the sidebar uses the same `tabs` data, just rendered vertically.

It does **not** change the screen content; `{children}` is what the route already renders today. The `<main>` simply caps the screen content at a max-width matching the current iOS frame inner width so layouts stay identical on all breakpoints.

### 3. `components/app-sidebar.tsx` (new)

The vertical-nav version of `BottomNav`. Uses identical icon set, identical labels, identical tokens. Just stacked vertically with the active-tab treatment matching the current active-tab style.

Header: user name + role label. Footer: sign-out link.

### 4. `app/coach/layout.tsx`

Replace `<PhoneShell nav={<CoachNav />}>` with `<AppShell role="coach" user={session.user}>` (reading session inline). The body of children stays the same — `<div className="screen">{children}</div>` is untouched.

### 5. `app/c/layout.tsx`

Same swap for the client side.

### 6. `app/page.tsx`

Today's landing is a long-scroll preview-canvas. Keep its hero + intro, but:
- Strip the embedded phone-mockup tiles (they're representative-only).
- Replace them with a simple **"Sign in"** + **"Create account"** pair of CTAs.
- If `getSession()` returns a user, server-side redirect to `/coach` or `/c`.
- Visual treatment of the landing card matches the existing sign-in page (same card, same fonts, same shadows).

### 7. `middleware.ts`

No change (already handles auth gating + cookie-presence check).

### 8. `lib/role-gate.ts` (new, tiny)

`requireCoachOrRedirect()` and `requireClientOrRedirect()` — server helpers that read `getSession()` and call `redirect()` from `next/navigation` if the role doesn't match. Called at the top of `app/coach/layout.tsx` and `app/c/layout.tsx`.

This means a coach hitting `/c` gets bounced to `/coach`, and vice versa. (Today they'd just see the wrong shell; the role gate adds the correct redirect.)

---

## What does NOT change

- `components/ui.tsx` — every primitive (Cell, IconPill, Sparkline, PillarTile, BottomNav, etc.) is untouched.
- `components/coach-nav.tsx` and `components/client-nav.tsx` — the data definitions are untouched. The same `NavTab[]` array drives both the mobile bottom nav and the desktop sidebar.
- Any of the 47+ pages we've tested. They keep their exact current content, just rendered without the phone bezel around them.
- All API routes, analytics, auth, data layer.
- Tokens, fonts, colors, dark mode.
- Tutorial, README — except a 2-line note explaining the simulator was retired.

---

## Acceptance checklist (post-implementation)

- [ ] At 375px width, every page looks **identical** to today's mobile view (same tiles, same fonts, same spacing). The only diff: no faux phone bezel.
- [ ] At 1440px width, every page renders with a left sidebar (240px) and the **same screen content** appearing in a centered column at its current width (no stretching, no reflow).
- [ ] Bottom nav appears only on mobile (<768px); sidebar appears only on tablet+ (≥768px).
- [ ] Sign in as coach → sidebar shows coach nav items (Home/Clients/Calendar/Programs/Inbox/Reports) — exactly as `coach-nav.tsx` defines today.
- [ ] Sign in as client → sidebar shows client nav items (Home/Workout/Progress/Check-In/Inbox).
- [ ] Coach hitting `/c` → redirect to `/coach`. Client hitting `/coach/*` → redirect to `/c`.
- [ ] Signed-in user hitting `/` → redirect to their role's home.
- [ ] All 12 smoke-test steps still pass.
- [ ] Dark mode works at both mobile and desktop breakpoints.
- [ ] No design-system file (`components/ui.tsx`, tokens in CSS, font imports) was modified.

---

## Sequencing

1. Create `lib/role-gate.ts`.
2. Create `components/app-shell.tsx` + `components/app-sidebar.tsx`.
3. Update `app/globals.css` — swap phone-shell rules for app-shell rules.
4. Swap `app/coach/layout.tsx` and `app/c/layout.tsx` to use `<AppShell>`.
5. Rewrite `app/page.tsx` as the new landing.
6. Add role-gate calls to coach + client layouts.
7. Test mobile (375), tablet (820), desktop (1440) — all should look correct.
8. Update README / TUTORIAL with the one-line note.

Estimated effort: ~2 hours. The work is isolated to the shell; no per-screen edits needed.
