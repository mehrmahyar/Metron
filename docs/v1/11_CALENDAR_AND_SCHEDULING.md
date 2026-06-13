# 11 — Calendar & scheduling

Status: Mixed — week view, agenda, services list, and event detail are
Authoritative read-paths; booking acceptance, availability editor, and
external sync are Proposed.

The Calendar is Metron's replacement for the Calendly + Google + Stripe
stitched chain. It exists so a coach can show "what's next this week,"
let a client book a session, and avoid context-switching to four other
tools.

→ Previous: [10 — Check-ins](./10_CHECK_INS_AND_MESSAGING.md) · Next: [12 — Reports](./12_REPORTS_AND_EXPORTS.md)

## Surfaces

| Route | What |
| --- | --- |
| `/coach/calendar` | Week view (vertical timeline, 7 day columns) |
| `/coach/calendar/agenda` | Agenda — next events in chronological list |
| `/coach/calendar/services` | Bookable services (1-on-1, form check, intro) |
| `/coach/calendar/services/new` | Create service |
| `/coach/calendar/services/[id]` | Edit service |
| `/coach/calendar/availability` | Weekly availability editor (Proposed) |
| `/coach/calendar/bookings/pending` | Pending bookings approval queue |
| `/coach/calendar/events/[id]` | Event detail |

## The week view

A 7-day grid showing the coach's events. Each event is a colored block
with the client's first name, duration, and a status dot. Layout:

```
   Mon       Tue       Wed       Thu       Fri      Sat      Sun
 ┌──────┐ ┌──────┐
 │Sarah │ │Naomi │   ┌──────┐                  ┌──────┐
 │08:00 │ │07:00 │   │Priya │                  │Tom R.│
 └──────┘ └──────┘   │09:00 │                  │12:00 │
                     │pend. │                  └──────┘
                     └──────┘
 ┌──────┐
 │Marcus│   ┌──────┐
 │10:00 │   │Sarah │
 └──────┘   │08:00 │
            └──────┘
```

The shipped MVP seeds 8 events spanning Mon–Fri. The week is fixed-Monday
start; week navigation (next / prev) is Proposed.

## Event shape

See `CalendarEvent` in [06 — Data model](./06_DATA_MODEL.md). The
discriminator is `kind`:

| Kind | Use | Status states |
| --- | --- | --- |
| `session` | 1-on-1 coaching session | `confirmed` / `completed` |
| `check-in` | Recurring client check-in slot | `confirmed` |
| `booking` | Client-requested booking awaiting / past approval | `pending` / `confirmed` / `completed` |
| `block` | Coach-blocked time (admin, lunch, family) | `confirmed` |

Events without a `clientId` are coach-internal (typically `kind: "block"`).

## Bookable services

A `Service` is what a client can request. The shipped seed:

| Service | Duration | Price | Approval | Cap |
| --- | --- | --- | --- | --- |
| 1-on-1 strength session | 60 min | 80 | auto | 12/wk |
| Form check (video) | 30 min | — | requires approval | — |
| Weekly check-in call | 20 min | — | auto | 6/wk |
| Free intro consult | 30 min | 0 | auto | 2/wk |

Fields:

- `bookable: true` — surfaced to clients.
- `approval: true` — request creates a pending booking; coach must
  approve. `approval: false` auto-confirms within availability.
- `weeklyCap` — guards against runaway bookings.

## The booking flow (Proposed)

```
1. Client opens /c (eventually a "Book a session" entry point)
2. Picks a service; sees available slots (from coach's availability)
3. Picks a slot; submits
4. If service.approval = true:
     - CalendarEvent created with kind = "booking", status = "pending"
     - Coach sees it in /coach/calendar/bookings/pending
     - Coach approves → status flips to "confirmed"
     - Coach declines → event deleted, client notified
   Else:
     - CalendarEvent created with status = "confirmed" directly
```

The shipped MVP has the pending-bookings list view but no write path; the
write happens through a future `POST /api/calendar/events`.

## Availability editor (Proposed)

`/coach/calendar/availability` is the coach's weekly recurring window —
"I take bookings Mon–Fri, 7am–11am and 2pm–6pm." Stored as recurring
intervals; bookings are restricted to those slots.

## Event detail

`/coach/calendar/events/[id]` shows:

- Date, time, duration.
- Client (link to profile) if applicable.
- Service type (if it was a booking).
- Status (`confirmed` / `pending` / `completed`).
- Notes (free text — Proposed).
- Actions: mark complete, reschedule, cancel (Proposed).

## Agenda view

`/coach/calendar/agenda` is the linear list — useful on a phone where the
grid is dense:

```
TODAY · Tue
  07:00  Naomi Park · HYROX form check (45m)        confirmed
TOMORROW · Wed
  09:00  Priya Shah · cycling form check (45m)      pending
FRI
  08:00  Sarah Jones · strength (60m)               confirmed
  12:00  Tom Reilly · functional (60m)              confirmed
```

## Bookable services as the Calendly + Google replacement

The strategic point: a coach should not need three tools to take a
session booking. The shipped service model + planned booking flow + the
calendar week view replace the typical "Calendly link in bio → Google
Calendar invite → Stripe payment link" workflow with one in-app loop.

The unbundling is gradual:

- **MVP:** services are defined and listed; bookings are read-only.
- **Phase 2:** client can request a booking; coach approves in app.
- **Phase 3:** Stripe-backed payment at request time, auto-confirm on
  successful charge.
- **Phase 4:** two-way Google Calendar sync so the coach's personal
  calendar shows Metron events without manual entry.

## External sync (Proposed)

- **Read-only iCal feed** — every coach gets a private `.ics` URL their
  Google / Apple Calendar subscribes to. One-way only.
- **Two-way Google Calendar sync** — Phase 4. Two-way is operationally
  expensive; we ship one-way iCal first.

## What the calendar is *not*

- Not a meeting scheduler with attendees. Each event has one client max.
- Not a recurring-event editor in v1. Recurring is achievable via
  recurring `Service` availability; recurring custom events are Phase 2.
- Not a video conferencing tool. Sessions in person, on Zoom, or on
  WhatsApp video are the coach's choice; Metron only schedules.

→ Next: [12 — Reports & exports](./12_REPORTS_AND_EXPORTS.md)
