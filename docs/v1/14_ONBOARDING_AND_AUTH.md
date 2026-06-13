# 14 — Onboarding and auth

Status: Mixed — the 3 onboarding screens are Authoritative; full RBAC + multi-coach orgs are Proposed.

→ Previous: [13 — AI layer](./13_AI_LAYER.md) · Next: [15 — Business model](./15_BUSINESS_MODEL.md)

## The first 60 seconds

The onboarding decisions reflect a deliberate bet: a coach should be
running their first decision loop within an hour of signing up; a client
should be able to set up their profile in under a minute.

### Coach (`/sign-in` → `/onboarding`)

```
Step 1  Profile           Name · short bio · optional photo
Step 2  First 3 clients   Name + email × 3 (skippable)
Step 3  Pick a starting   Built-in templates or "I'll build it later"
        program template
                          ↓
                          Lands on /coach Home with seeded data
```

Three steps, never more. The "first 3 clients" step front-loads the
multi-discipline experience — the coach is invited to add a strength
client, a runner, and a general-fitness client to demonstrate the breadth.

### Client (`/accept-invite`)

```
Avatar + "Alex Chen wants to coach you on Metron."
  ↓
Fields: Name · primary goal · height · weight
  ↓
"Accept invite → Open Metron"
  ↓
Lands on /c Home with their first check-in primed
```

One screen. Pre-fills name from the invite. No password — the invite link
is a 7-day single-use magic link that drops a session cookie.

## Authentication (Proposed)

The MVP runs without auth (single demo coach `coach-alex` is hard-coded).
Production model:

- **Email + magic link** — primary path. No passwords by default.
- **Apple / Google sign-in** — secondary, for friction reduction.
- **Password fallback** — for clients who prefer it. Argon2id, no expiry.
- **Sessions** — HTTP-only cookies, 30-day rolling, rotate on privilege change.
- **2FA** — optional TOTP for coach accounts, required for studio accounts.

Implementation lean: Auth.js (NextAuth) with Prisma adapter. Magic links
via Resend. Apple/Google via OAuth.

## User and role model (Proposed — already in the legacy schema)

```prisma
enum UserRole { COACH | CLIENT | ADMIN }

model User {
  id        String   @id @default(cuid())
  email     String   @unique
  name      String
  role      UserRole
  createdAt DateTime @default(now())
  coach     Coach?
  clientAccount Client? @relation("ClientUser")
}
```

A `User` is one human. A coach's `Coach` row holds business attributes
(business name, niche, dashboard mode); a client's `Client` row links back
via `userId`. A client without a `User` is invite-only (the coach sees
them but they haven't accepted the invite yet).

## Multi-coach organisations (Proposed)

For studios / small teams:

```prisma
model Organization {
  id   String @id @default(cuid())
  name String
  memberships     CoachMembership[]
  assignments     ClientAssignment[]
}

model CoachMembership {
  id             String @id @default(cuid())
  organizationId String
  coachId        String
  userId         String?
  role           String @default("coach")   // "owner" | "coach" | "viewer"
}

model ClientAssignment {
  id             String   @id @default(cuid())
  organizationId String?
  clientId       String
  coachId        String
  role           String   @default("owner") // "owner" | "secondary" | "viewer"
  startsAt       DateTime @default(now())
  endsAt         DateTime?
}
```

Visible affordances:

- Coach surface gains a "Coaches" tab listing teammates.
- Roster gains a "My clients" / "All clients" toggle.
- Reports gain a per-coach filter at the org level.

Out of scope for v1 — but the model is designed so the single-coach MVP
upgrades cleanly to multi-coach without a destructive migration.

## Permission rules (Proposed)

| Action | Coach (owner) | Coach (secondary) | Client | Admin |
| --- | --- | --- | --- | --- |
| View client profile | ✓ | ✓ | self only | ✓ |
| Edit client program | ✓ | ✓ | – | ✓ |
| Reassign client to another coach | ✓ | – | – | ✓ |
| Reply in thread | ✓ | ✓ | self only | – |
| Generate report | ✓ | ✓ | request | ✓ |
| Delete client | – | – | request | ✓ |
| Delete own account | n/a | n/a | ✓ | ✓ |

Enforced server-side in API route handlers via a small `assertCan(actor,
action, resource)` helper. The `RolePermission` table lets enterprise
customers override the defaults.

## Consent + ToS

`ConsentRecord` rows track every acceptance: ToS at signup, health-data
processing at first check-in, AI-assistance opt-in at first decision
brief. Each row carries the text version hash so we can prove which
revision the user accepted.

## Invite links

A coach generates an invite from `/coach/clients/new`. The link looks like:

```
https://metron.app/invite/<token>
```

Token is a 32-byte URL-safe random string, stored hashed, with:
- 7-day TTL
- single-use
- bound to the email (if provided) — accepting from a different email
  prompts a confirmation

On accept, the flow:
1. Drop a session cookie for the new `User`.
2. Create the `Client` row (or reconcile an invite-only existing one).
3. Redirect to `/accept-invite` to capture the remaining profile fields.

## Account deletion

- Coach delete: graceful 30-day soft-delete. During the window, clients see
  a "Your coach has stepped back — would you like to be reassigned, export
  your data, or close your account?" banner.
- Client delete: 30-day soft-delete. Coach gets a notice. After 30 days,
  cascading hard-delete via `DeletionRequest` flow (see
  [12 — Reports and exports](./12_REPORTS_AND_EXPORTS.md)).

## Open questions

- Should we offer SSO for studios on enterprise plans?
- Magic-link friction on shared inboxes — fall back to TOTP-by-default?
- The "coach left" reassignment flow needs design — see
  [19 — Risks and open questions](./19_RISKS_AND_OPEN_QUESTIONS.md).
