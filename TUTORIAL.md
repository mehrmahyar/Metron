# Metron — Tester Tutorial

Welcome! You're trying Metron, a multi-discipline coaching platform. Two tracks below: one for **coaches**, one for **athletes (clients)**. Pick yours.

Metron is mobile-first. On desktop the app renders inside an iOS phone frame — that's the design intent, not a bug. Tap/click works in both.

---

# 🚀 Getting to the app

There are two ways to access Metron. Pick whichever matches what your team gave you.

## Option A — You were given a URL (easiest, ~30 seconds)

If the team sent you something like `https://metron-staging.vercel.app` or `https://metron.YOURTEAM.com`:

1. **Open the link** in your phone browser (Safari on iOS, Chrome on Android) or any laptop browser.
2. **Bookmark it** / add it to your home screen for easy return visits.
   - **iPhone / iPad**: Tap the Share button (square with up-arrow) → "Add to Home Screen" → Add. You'll get an app-like icon on your home screen.
   - **Android (Chrome)**: Tap the ⋮ menu → "Add to Home screen" → Add.
   - **Desktop (Chrome/Edge)**: Click the install icon in the address bar (looks like a monitor with a down-arrow), or ⋮ menu → "Install Metron".
3. **Skip straight to** the "Quickest possible start" section below.

That's it — no install, no terminal, no Node, no nothing.

> **If the URL doesn't open:** double-check you typed/pasted the full URL including `https://`. If you get "this site can't be reached", message the person who sent it to confirm the link is live.

## Option B — You're running it on your own laptop (~5 min, needs a terminal)

Only do this if you're a technical tester or want to run it offline.

### What you need first

- **A laptop** (Mac, Windows, or Linux).
- **Node.js 18.18 or newer** — get the LTS installer at <https://nodejs.org>. Run it, click through. Done.
- **A terminal**:
  - Mac: open **Terminal** (Cmd+Space, type "terminal").
  - Windows: open **PowerShell** or **Windows Terminal** (search in Start menu).
- **The Metron code** — either a `.zip` someone sent you (unzip it), or a Git URL (`git clone …`).

### Verify Node is installed

In your terminal, type:

```bash
node --version
```

You should see something like `v20.x.x` or `v18.x.x`. If you see "command not found", restart your terminal after installing Node, or reinstall from <https://nodejs.org>.

### Run Metron

In your terminal, navigate into the Metron folder. If the folder is on your Desktop:

```bash
cd ~/Desktop/Metron        # macOS / Linux
cd %USERPROFILE%\Desktop\Metron   # Windows PowerShell
```

Then run these four commands one at a time:

```bash
npm install          # installs dependencies. ~60 seconds, gives you a lot of output. Wait for the prompt to return.
cp .env.example .env # copies env config. On Windows PowerShell: copy .env.example .env
npm run db:push      # creates the local database file. ~5 seconds.
npm run db:seed      # adds the demo coach + 8 demo clients. ~3 seconds.
npm run dev          # starts the app. Leave this running.
```

When `npm run dev` is up, you'll see a line like:

```
▲ Next.js 14.2.x
- Local:        http://localhost:3000
✓ Ready in 2.1s
```

**Open <http://localhost:3000> in your browser.** That's Metron, running on your own laptop.

> **To stop the app:** in the terminal where `npm run dev` is running, press `Ctrl+C`.
> **To start it again later:** open the terminal, `cd` back into the Metron folder, and run `npm run dev`. (You only need to do `npm install`, `db:push`, `db:seed` once.)

### Common gotchas

- **"Port 3000 already in use"** — something else is on port 3000. In the terminal: `npm run dev -- -p 3001` and open `http://localhost:3001`.
- **"command not found: npm"** — Node isn't installed (or your terminal hasn't picked it up yet). Close and reopen the terminal. If still broken, reinstall Node.
- **"Permission denied" on the cp/copy line** — you're not inside the Metron folder. Run `pwd` (Mac/Linux) or `cd` (Windows) to see where you are; navigate into the right folder first.
- **You want to start over with fresh data** — stop the app (Ctrl+C), then run `rm prisma/dev.db && npm run db:push && npm run db:seed` (or on Windows: `del prisma\dev.db` then the two npm commands).

---

## Quickest possible start (once you're at the app)

We seeded a fully-populated demo coach so you can poke around immediately.

| Role | Email | Password |
| --- | --- | --- |
| **Demo Coach** (Alex Chen) | `alex@metron.app` | `demo1234` |

1. From the landing page or `/sign-in`, type the email + password above.
2. Tap **Sign in**.
3. You'll land on the coach home with 8 demo clients spread across 6 disciplines (strength, running, cycling, HYROX, functional, team, general).

> All paths below (like `/coach`, `/sign-up`, `/c/check-in`) are relative to wherever your app is running.
> - If hosted: `https://your-url.com/sign-in`
> - If local: `http://localhost:3000/sign-in`

To experience the **athlete side**, you need to invite a real client account — see Coach Track ▸ Step 2 below.

---

# 🏋️‍♂️ Coach Track

You're the coach. You'll set up your workspace, invite your athletes, run their training, and see what's happening across the roster every Monday morning.

## Step 1 — Create your coach account (3 min)

1. Go to `/sign-up`.
2. Enter your name, email, and a password (8+ characters).
3. Click **Create account → onboarding**.

You're now in a 3-step setup wizard.

### Onboarding step 1: Your profile
- **Display name** — what your clients see in their inbox.
- **Business name** (optional) — e.g. "North Bay S&C".
- **Short bio** — a sentence about you.
- **Disciplines you coach** — tap to toggle chips for the sports you work with. This filters the program library and the exercise picker.

Tap **Continue**.

### Onboarding step 2: Invite your first clients
You can skip this and add clients later, but adding one now lets you experience the invite flow.

For each client, fill in their **name**, **email** (optional), and pick their **discipline**.

Tap **Continue**.

### Onboarding step 3: Pick a starter program
Choose one of the six starter templates (or skip). The template is cloned into your Programs list so you can edit it later.

Tap **Finish setup → Open Metron**.

### After onboarding: your invite links
If you added clients in step 2, you'll see a list of **invite links** — one per client. Each is valid for 7 days, single-use.

**Copy each link** with the Copy button and send it to that client via WhatsApp / SMS / email / whatever. They'll set their own password when they accept.

Tap **Done → Open Metron** to land on your coach home.

## Step 2 — Invite more clients anytime

1. From the bottom nav, tap **Clients**.
2. Top-right, tap **Invite client**.
3. Fill in name, email (optional), discipline. Optionally pick a starting program.
4. Tap **Add client**.
5. The next screen shows a **copyable invite link** — share it.

If you ever need to re-issue an expired link, just invite the same person again — the previous token is replaced.

## Step 3 — Walk through the coach home

Tap **Home** (bottom-left nav).

You'll see:
- **Pulse stats** — checked-in / flagged / reviews due across your roster.
- **Priority Queue** — clients flagged by load risk, pain notes, or first check-ins. Tap any to drill into their profile.
- **This week** — weekly-reviewed count + sparkline.

Empty roster? You'll see a CTA card pointing you to "Invite a client".

## Step 4 — Read a client profile

Tap any priority item OR go to **Clients** → tap a client.

You'll see:
- **Hero** — name, discipline badge, current program week.
- **Six pillar tiles** — tuned to that client's discipline. Strength clients see Performance · 1RMs · Load · Adaptation · Precision · Body. Running clients see Performance · Pace · Load · Recovery · Adherence · Body. Each pillar's value, sub-label, and color come from live data.
- **This-week check-in card** — the latest wellbeing snapshot + pain note + decision-brief draft.

Tap the **Analytics** tab to see the six pillars as a list of drilldowns, plus four **cross-pillar views**:
- **Pillar Radar** — shape this week vs 4 weeks ago.
- **Block Comparison** — last four 4-week blocks side-by-side.
- **Cohort Position** — percentile vs others on the same discipline.
- **Goals & Projections** — bodyweight trend projected toward the goal.

## Step 5 — Run the weekly inbox

Tap **Inbox** (bottom nav).

Threads are one-per-client. Threads from clients who just submitted a check-in show a small badge. Tap a thread to read:
- The latest check-in summary banner.
- Last 5–10 messages.
- A composer pinned at the bottom — type, hit send, it persists to the DB. Refresh to verify.

## Step 6 — Assign a program

1. Tap **Programs** (bottom nav).
2. Tap any program (or create a new one).
3. Tap **Assign** in the top-right.
4. Select one or more clients (toggles).
5. Pick training days (Mon/Tue/Wed/etc.) and load reference (current e1RMs / lift test / manual).
6. Tap **Assign to N**.

The clients' Home will instantly show the new program week.

## Step 7 — Calendar + bookings

Tap **Calendar** (bottom nav).

- Top segmented control: **Day · Week · Month · Agenda** — switch views (URL state).
- Tap **Services** → create a bookable service (name, duration, price, requires approval?).
- Tap **Availability** → set your weekly recurring time blocks (e.g. Tue/Thu 17:00–19:00). Save persists to the DB.
- Tap **Pending bookings** → see and **Approve/Decline** any requests. Approved bookings create real events on your week view and post a confirmation message into the client's thread.

To test the public booking page yourself: copy any service ID from the URL of `/coach/calendar/services/{id}`, then in an incognito window visit `/book/{id}`. Pick a slot, enter a name, submit. Refresh your **Pending bookings** page — your request will be there.

## Step 8 — Print a client report

1. Tap **Reports** (bottom nav).
2. Find the client → tap **Print**.
3. The page renders with pillar tiles + 28-day wellbeing trend + recent check-ins + workout logs.
4. Tap **Print / Save as PDF** to export.

For CSV: tap the download icon next to a client (check-ins CSV), or use **Roster · CSV** / **Workout logs · CSV** at the bottom.

## Step 9 — Coach notes

On any client profile, tap the **Notes** tab.

- Type in the New note box → **Save note**.
- Notes are private to you.
- The client's goal shows pinned at the top.

## Step 10 — Settings

Tap **Reports** then go to **Settings** (or directly `/coach/settings`).

- **Profile** — edit name, business, timezone, niche disciplines.
- **Password & account** — change password, export everything as JSON, delete account.
- **Notifications** — toggle which events ping you.
- **Appearance** — Light / Dark / System (persists).
- **Billing** and **Integrations** — show under construction; not part of this beta.
- **Sign out** — top-right of the Settings page.

---

# 🏃 Athlete Track

You're the athlete (client). Your coach uses Metron to program your training and read your check-ins. You'll log workouts, submit weekly check-ins, message your coach, and watch your progress.

## Step 1 — Accept your invite

Your coach will send you an **invite link** that looks like:

```
https://YOUR-COACH-INSTANCE/accept-invite?token=…
```

1. Open the link in your phone browser (or laptop browser).
2. Confirm your name, set a password (8+ chars), optionally add your goal, height, and bodyweight.
3. Tap **Accept invite → Open Metron**.

You're signed in. From now on you can sign in at `/sign-in` with your email + the password you set.

> **Lost the link or it expired?** Ask your coach to re-invite you. They can resend in two clicks.

## Step 2 — Tour the home screen

You land on `/c` — your home.

You'll see:
- **Greeting + date** — top.
- **Today's session card** — your current program, week, day. Tap **Start session** to open the workout logger.
- **Weekly check-in card** — appears when you're due.
- **Latest coach message** — preview + Reply.
- **Block progress** — your current program block, week by week.

The bottom nav has four tabs: **Home · Workout · Progress · Inbox**.

## Step 3 — Submit a weekly check-in (2–3 min)

1. From Home, tap **Weekly check-in due** (or go to the **Workout** tab → Check-in).
2. Move five sliders (1–5):
   - **Sleep quality** — 1=Poor, 5=Great
   - **Energy** — 1=Wiped, 5=Buzzing
   - **Stress** — 1=Calm, 5=Tense
   - **Soreness** — 1=Fresh, 5=Sore
   - **Mood** — 1=Low, 5=High
3. Pain or discomfort: **None · A little · A lot**. If anything but None, add a quick note (where, when, how bad).
4. **Anything else?** — free text. What went well, what was hard, what your coach should know.
5. Tap **Submit check-in**.

You'll see a success state. Your coach immediately sees:
- The check-in summary in your thread.
- Updated pillar tiles on your profile (some pillars recompute on submit).
- An updated wellbeing block on their home screen.

## Step 4 — Log a workout (live, set by set)

1. From Home, tap **Start session** (or the **Workout** bottom tab).
2. The first exercise is at the top. **Tap the load or reps to edit** before checking off a set.
3. When you finish a set, **tap the circle on the right** of that row. It saves to the DB immediately.
4. The **rest timer** at the bottom starts counting down. Tap **+15** / **−15** to adjust, or the checkmark to skip.
5. Add a set by tapping **+ Add set** below the rows.
6. When you've finished all sets, tap **Finish session** at the bottom. This closes out the session and triggers your coach's analytics to refresh.

The workout logger auto-saves — if you refresh mid-workout your completed sets are still there.

## Step 5 — Check your progress

Tap **Progress** in the bottom nav.

You'll see:
- A hero chart of your main lift trend (or weekly mileage for runners).
- Sparklines for each lift / pace / FTP.
- Bodyweight + goal progress.
- Milestones unlocked.

This page is read-only — your coach sees the same numbers, but their view also includes pillar tones (good/warn/risk) and decision briefs.

## Step 6 — Message your coach

Tap **Inbox** in the bottom nav.

You have one thread — with your coach. Tap to open. Type a message in the composer at the bottom. Hit send. Refresh — it persists.

Check-in summaries you submit also land here automatically, so the thread is a full record of every week.

## Step 7 — Book a session (if your coach offers public bookings)

Your coach can give you a link like `/book/{serviceId}`. Open it:

1. Pick a day + time from the offered slots.
2. Confirm your name and email (auto-filled if you're signed in).
3. Add a quick note (optional).
4. Tap **Confirm booking** or **Request booking** (depending on whether the service requires approval).

If your coach approves, you'll see the confirmation in your thread.

## Step 8 — Account & sign-out

To sign out: there isn't a one-tap button in the client portal yet. Use these URLs:
- Sign out: POST to `/api/auth/sign-out` (or have the coach handle it).
- Sign back in: `/sign-in` with your email + password.

---

# 🧪 Smoke test (for both roles)

If you want to verify everything works end-to-end in one sitting (~15 minutes):

1. **Coach** signs up at `/sign-up`.
2. **Coach** finishes onboarding (add 1 client + 1 starter program).
3. **Coach** copies the invite link.
4. Open the invite link in an **incognito window** → set password → land on `/c` as the athlete.
5. **Athlete** submits a check-in (move all 5 sliders).
6. **Athlete** starts a workout → tap circles for 3 sets → Finish session.
7. **Athlete** replies to the coach's welcome message.
8. Back in the original window, **Coach** refreshes:
   - Home: priorities still shown, pulse stats updated.
   - Inbox: new thread has the check-in summary + the athlete's message.
   - Client profile: pillar tiles reflect the new wellbeing + log.
   - Analytics → drilldowns render with the new data.
9. **Coach** assigns a different program to the athlete.
10. **Athlete** refreshes `/c` → sees the new program.
11. **Coach** opens **Reports** → prints the client report.
12. **Coach** opens **Settings → Appearance** → toggles Dark. UI switches immediately.
13. **Coach** opens **Settings → Sign out** → lands on `/sign-in`.

All twelve steps should work without errors or 404s.

---

# 🚨 Known limitations in this beta

- **Billing and Integrations** show "Under Construction" — intentionally blurred.
- **Athlete sign-out** doesn't have a one-tap UI yet (it's a POST endpoint).
- **AI Decision Brief** is template-generated from your real metrics, not from a live LLM (zero ongoing cost, fully deterministic).
- **No magic-link emails** — invite links are shared manually by the coach.
- **Wearable sync (Strava, Garmin, Whoop, Apple Health)** isn't in scope; manual logging only.

---

# 🆘 Help & feedback

- Found a bug? Note the URL + what you clicked. Two-line bug reports are fine.
- Confused by something? That's a UX bug worth reporting too.
- App locks up? Open DevTools → Console, screenshot any red errors.

Thank you for testing — your feedback shapes the v1 launch.
