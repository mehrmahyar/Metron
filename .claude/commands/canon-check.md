---
description: Verify that the code in a given area matches docs/v1 canon. Flags drift; does NOT auto-fix.
argument-hint: <area | path | "all"> (e.g. "pillar tiles", "API routes", "lib/analytics", "design tokens")
---

Audit the codebase against `docs/v1/` canon for: **$ARGUMENTS**

Procedure:

1. Identify the canon source. Common mappings:
   - "API routes" / "REST" → [docs/v1/07_API_CONTRACT.md](docs/v1/07_API_CONTRACT.md)
   - "schema" / "data model" → [docs/v1/06_DATA_MODEL.md](docs/v1/06_DATA_MODEL.md) + [prisma/schema.prisma](prisma/schema.prisma)
   - "pillar tiles" / "drilldowns" / "analytics" → [docs/v1/08_SIX_PILLARS_ANALYTICS.md](docs/v1/08_SIX_PILLARS_ANALYTICS.md)
   - "disciplines" / "pillar labels" → [docs/v1/03_DISCIPLINES.md](docs/v1/03_DISCIPLINES.md)
   - "design tokens" / "colors" / "shadows" → [docs/v1/05_DESIGN_SYSTEM.md](docs/v1/05_DESIGN_SYSTEM.md) + [app/globals.css](app/globals.css)
   - "auth" / "roles" → [docs/v1/14_ONBOARDING_AND_AUTH.md](docs/v1/14_ONBOARDING_AND_AUTH.md)
   - "AI layer" → [docs/v1/13_AI_LAYER.md](docs/v1/13_AI_LAYER.md)
   - "roadmap" / "what's shipped" → [docs/v1/18_ROADMAP.md](docs/v1/18_ROADMAP.md)
   - "all" → walk all 20 numbered docs and report drift across the board

2. Read the canon doc fully.

3. For each claim/rule in the doc, search the code for matches and mismatches:
   - Use Grep / Read aggressively.
   - For API routes: cross-check every route in `app/api/` against the contract.
   - For schema: cross-check every model in `prisma/schema.prisma` against the data-model doc.
   - For tokens: cross-check hardcoded hex colors against the token list.

4. **Output format:**
   ```
   ## Canon-check report — <area>

   ### In sync
   - <claim from canon> ↔ <code location>

   ### Drift (canon says X, code does Y)
   - **Issue:** <one-line>
     - Canon: <quote from doc>
     - Code: <file:line>
     - Suggested fix: <one-line>

   ### Doc-only (in canon, not in code) — possibly "Proposed"
   - <claim> — Status in doc: <Authoritative|Proposed|Draft>

   ### Code-only (in code, not in canon)
   - <code feature> — Recommend doc update.
   ```

5. **Do NOT auto-fix.** Report only. If the user wants fixes, hand off to the right engineer agent (and `canon-curator` for doc updates).
