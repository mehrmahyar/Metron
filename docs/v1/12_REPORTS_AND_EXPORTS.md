# 12 — Reports and exports

Status: Proposed — report and export UIs exist; persistence + generation pipeline are next.

→ Previous: [11 — Calendar and scheduling](./11_CALENDAR_AND_SCHEDULING.md) · Next: [13 — AI layer](./13_AI_LAYER.md)

## Why reports matter

Coaches send PDF progress updates to two audiences:

1. **The client themselves** — proof the work is paying off, reinforces the
   coaching relationship, justifies renewal.
2. **A third party** — physio, sport psych, parent, sponsor, federation —
   when the client needs to show structured progress over a defined window.

A report is a snapshot. Today the coach assembles it manually (screenshots,
Notion docs, Word templates). Metron generates a discipline-aware,
data-backed PDF in two clicks.

## Report types

### Client progress report

Time-windowed view of a single client. Default window is the current
program block (e.g. 8-week hypertrophy block). Sections:

- **Hero** — name, discipline, block name, date range, primary outcome.
- **Pillar snapshot** — six tiles at start vs end of window.
- **Top lifts / metrics** — discipline-appropriate. Strength: squat /
  bench / deadlift e1RM trends. Running: weekly mileage + VDOT.
  Cycling: FTP delta + weekly TSS curve. Etc.
- **Body composition** — bodyweight trend, optional measurements.
- **Adherence** — sessions completed vs planned, with a heatmap.
- **Check-in highlights** — pain notes, wellbeing average.
- **Coach narrative** — coach-written paragraph at the end.

Route: `/coach/reports/clients/[id]`. PDF rendered via headless Chromium
(Playwright) against a print-optimised version of the same React shell.

### Roster report

Cohort view across the coach's whole book of business or a discipline
slice. Sections:

- Roster size + churn for the window.
- Pillar distribution heatmap (worst pillar per client).
- At-risk clients list (clients with any red pillar).
- Adherence average + outliers.
- Program coverage (which programs were running).

Route: `/coach/reports/roster`. Useful for end-of-quarter reflections and
for studio owners reviewing per-coach performance.

### Exports list

Past generated reports + downloadable artifacts. Route:
`/coach/reports/exports`. Each entry is a `DataExportRequest` row with the
file URL, generation status, requesting user, and timestamps.

## Schema (Proposed)

```prisma
model Report {
  id        String   @id @default(cuid())
  clientId  String
  title     String
  rangeFrom DateTime
  rangeTo   DateTime
  summary   String
  approved  Boolean  @default(false)
  createdAt DateTime @default(now())
  client    Client   @relation(fields: [clientId], references: [id])
}

model DataExportRequest {
  id          String              @id @default(cuid())
  clientId    String?
  requestedBy String?
  status      DataRequestStatus   // REQUESTED | PROCESSING | COMPLETED | REJECTED
  exportTypes String              // CSV — "progress,workouts,checkins"
  fileUrl     String?
  createdAt   DateTime            @default(now())
  completedAt DateTime?
  client      Client?             @relation(fields: [clientId], references: [id])
}

model DeletionRequest {
  id          String              @id @default(cuid())
  clientId    String
  requestedBy String?
  status      DataRequestStatus
  reason      String?
  createdAt   DateTime            @default(now())
  completedAt DateTime?
  client      Client              @relation(fields: [clientId], references: [id])
}
```

The MVP ships with the routes but without persistence — generation happens
client-side as a print stylesheet for now. The full pipeline:

```
Coach clicks "Export"
  → POST /api/exports { clientId, exportTypes: ["progress"], window }
  → DataExportRequest row created with status REQUESTED
  → Background job picks it up, renders HTML, prints to PDF
  → Uploads PDF to object storage, sets fileUrl + status COMPLETED
  → Sends notification + email link
```

## Generation pipeline (Proposed)

Two options under evaluation:

1. **Playwright headless print** — render the React report route at a
   stable URL, print to PDF, upload. Pros: reuses the UI components. Cons:
   needs a worker process and a print stylesheet.
2. **Server-rendered PDF (e.g. `@react-pdf/renderer`)** — fully programmatic.
   Pros: no browser runtime. Cons: duplicates layout code.

Lean toward option 1 — the design system already has a print stylesheet
(`docs/v1/05_DESIGN_SYSTEM.md` covers the print breakpoints) and the
reports are static enough that reusing the same components is the right
trade.

## GDPR exports and deletions

Beyond coach-driven reports, clients have a right to:

- **Access** — download a CSV bundle of every check-in, workout log, body
  metric, message, and program assignment. Implemented as a
  `DataExportRequest` with `exportTypes: "all"`.
- **Delete** — `DeletionRequest` row. Triggers a 30-day cooling window
  (during which the client can cancel), then a cascading hard-delete with
  an AuditLog row preserving the request itself for compliance.

Both surface in the client portal at `/c/settings/data` (Proposed route).

## Permissions

| Role | Generate report | View report | Export raw data | Delete data |
| --- | --- | --- | --- | --- |
| Coach (owner of client) | ✓ | ✓ | ✓ | request only |
| Coach (other) | ✗ | ✗ | ✗ | ✗ |
| Client | request only | ✓ (own) | ✓ (own) | ✓ (own) |
| Admin | ✓ | ✓ | ✓ | ✓ |

See [14 — Onboarding and auth](./14_ONBOARDING_AND_AUTH.md) for the
role model.

## Tying it together

- Report generation reads the same `lib/data.ts` loaders the app uses, so
  numbers in a PDF always match numbers on screen.
- The `Report.summary` field is the coach-written narrative. The AI layer
  ([13 — AI layer](./13_AI_LAYER.md)) drafts it; the coach edits and
  approves before generation.
- Generated PDFs are immutable. Edits create a new `Report` row, not an
  overwrite — supports the "evidence trail" promise.
