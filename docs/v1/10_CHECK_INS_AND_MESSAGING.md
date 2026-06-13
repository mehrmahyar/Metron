# 10 — Check-ins & messaging

Status: Authoritative — the shipped check-in and inbox flows are
end-to-end working. Per-discipline check-in adaptations and the coach
quick-reply library are Proposed.

→ Previous: [09 — Programs](./09_PROGRAMS_AND_EXERCISES.md) · Next: [11 — Calendar](./11_CALENDAR_AND_SCHEDULING.md)

## The weekly check-in

Every client submits a weekly check-in. It is deliberately small — five
wellbeing sliders, one pain Y/N + note, one free-text reflection. The
small form is the design — coaches tell us long forms get skipped.

### The form

```
WELLBEING (1 = poor · 5 = excellent)
  Sleep      [○─○─●─○─○]  3
  Energy     [○─○─○─●─○]  4
  Stress     [●─○─○─○─○]  1   ← inverted: 1 = relaxed
  Soreness   [○─●─○─○─○]  2
  Mood       [○─○─○─●─○]  4

PAIN
  Any pain or niggles this week?  ◯ No   ●  Yes
  Where / how bad (1-10)?    [Left knee, 3/10                  ]

REFLECTION
  What went well, what didn't?
  [Hit a heavy 3 on squat, felt good but woke up tight.        ]
                                                       [Submit]
```

Backed by `POST /api/checkins` (see [07 — API contract](./07_API_CONTRACT.md)).
The shipped form lives at `/c/check-in`.

### Why these five sliders

- **Sleep** — leading indicator of recovery quality.
- **Energy** — composite proxy for systemic readiness.
- **Stress** — pulls in life load that the workout doesn't see.
- **Soreness** — local recovery, lags load by 24–48h.
- **Mood** — psychological readiness; predicts adherence.

The five-slider shape is the consistent baseline across every discipline.

### What happens on submit

In the shipped MVP, the `POST /api/checkins` route writes one `Checkin`
row. That's it.

The Proposed downstream flow (handled by the analytics engine and the AI
draft layer):

1. Write `Checkin` row.
2. Update parent `Client` row's wellbeing snapshot fields
   (`sleep / energy / stress / soreness / mood`).
3. If `painFlag = true`, create a `Priority` row with severity `warn` or
   `risk` (severity escalates if it's the second consecutive pain
   mention).
4. Update the corresponding `Thread.checkin = true` and bump it to the
   top of the inbox.
5. Trigger an `AiRun` of type `CHECKIN_SUMMARY` for the coach to review
   (see [13 — AI layer](./13_AI_LAYER.md)).

## Per-discipline check-in adaptations

The shared five-slider form is universal. Disciplines add one optional
question or two when the data adds signal (all Proposed; not in the
shipped form yet):

| Discipline | Extra question |
| --- | --- |
| `running` | "Did you hit a target race-pace effort this week?" toggle. |
| `cycling` | "Indoor / outdoor split (rough %)." |
| `hyrox` | "Run-feel (1–5) and station-feel (1–5)." |
| `functional` | "Did you attempt a benchmark WOD? Result?" |
| `team` | "Game / scrimmage count and your felt availability." |
| `general` | (No extras — the simple form is the value here.) |
| `strength` | (No extras — the baseline shape stays.) |

## The coach review flow

The check-in lands in two places:

1. **Inbox** — the thread with that client gets a "Check-in submitted"
   badge and bumps to the top. Coach can read the reflection inline.
2. **Priority queue** — if the check-in surfaces a flag (pain mention,
   wellbeing drop, ACWR breach from logged work), a `Priority` row
   appears on `/coach`.

The Sarah Jones demo illustrates the coupling: her last check-in mentions
left-knee twinge, which generates the priority "ACWR 1.52 — up 28%
week-over-week" via the analytics engine (Proposed). Her check-in thread
(`t-sarah`) is pinned with the message "Knee felt a bit tight today, want
me to push through?"

## Thread model

`Thread` is one row per (client × coach) pair — the MVP supports one
coach per client, so it's one row per client.

Fields (see [06 — Data model](./06_DATA_MODEL.md)):

- `lastMessage`, `lastFromMe`, `time` — cached so the inbox list does not
  need a per-thread query.
- `unread` — count of messages since the coach last opened the thread.
- `pinned` — coach can pin a thread to the top of the inbox.
- `checkin` — set when the latest activity is a check-in submission.

The `Message` table is append-only. Editing or deleting a sent message
is not supported in the MVP.

## Sending a message

`POST /api/threads/[id]/messages` with `{ text, fromMe }`. The route:

1. Validates `text` is non-empty.
2. Computes a friendly `time` string server-side
   (`"Mon 4:32pm"`).
3. Creates the `Message` row.
4. Updates the parent `Thread.lastMessage / lastFromMe / time`.

The coach composer is `components/message-composer.tsx`. On the coach
side `fromMe = true` means "the coach sent this"; on the client side
`fromMe = true` means "the client sent this." (The Boolean is named
relative to the sender's viewpoint.)

## Message persistence

The README's verification flow is the source-of-truth check:

```
1. Open /coach/inbox/t-sarah
2. Type "Take Wednesday as a deload" in the composer, hit Send
3. Refresh — the message is still there
```

Persisted to `prisma/dev.db`. The thread's `lastMessage` and `time`
update too.

## Coach reply workflow

A coach's job inside a thread is, in order:

1. **Read the latest message** (and the check-in if the badge is set).
2. **Scan the discipline-aware priority** (the analytics engine surfaced
   it; the coach decides).
3. **Reply with intent.** One paragraph, decisive, no hedge.

The Proposed quick-reply library (`/coach/settings/quick-replies`) lets
the coach save 5–10 short templates ("Take Wednesday as a deload, Friday
back to normal"; "Replace the second squat session with a 30-min Zone-2
walk"; "Send me a video of the working set, we'll regress to 80%").

## Scheduled send (Proposed)

A coach can schedule a message to land at a specific time — useful for
"Sunday 8pm check-in nudge" or "Friday morning encouragement." Stored as
a `ScheduledMessage` row with `sendAt` timestamp; a background job picks
it up. Not in the MVP.

## What the inbox is *not*

- Not a social feed. There's no public profile, no comments, no likes.
- Not a group chat. One client, one coach, one thread.
- Not a notification firehose. Push notifications are limited to
  check-ins, pain flags, and direct messages — not "Sarah liked your
  workout."
- Not multimedia-heavy. The MVP supports text only; image / video
  attachments are Proposed for Phase 2.

## Client-side messaging

The client's inbox (`/c/inbox`) is symmetric — same `Thread`, same
`Message`. The compose row is the same component. The client cannot pin
or archive threads — those are coach affordances.

The client can attach a check-in to the thread inline, so the coach
sees "Sarah submitted her check-in" in the chat with a one-tap "Open
check-in" link.

→ Next: [11 — Calendar & scheduling](./11_CALENDAR_AND_SCHEDULING.md)
