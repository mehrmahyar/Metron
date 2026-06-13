---
description: Runtime-verify a route — start dev server, hit the URL, surface console + network errors.
argument-hint: <route path, e.g. "/coach/clients/sarah-jones/analytics/load">
---

Runtime-verify route: **$ARGUMENTS**

Procedure:

1. **Ensure DB seeded.** Confirm `prisma/dev.db` exists and has data. If not, run `npm run db:push && npm run db:seed`.

2. **Start dev server in background** (or reuse if already running). Use the preview tooling if available (`preview_start`) — otherwise `npm run dev` in the background.

3. **Hit the route.** Either via preview (`preview_eval: window.location.href = "$ARGUMENTS"`) or `curl -s -o /dev/null -w "%{http_code}\\n" http://localhost:3000$ARGUMENTS`.

4. **Capture diagnostics:**
   - HTTP status (expect 200 or 307 redirect)
   - Server console errors (`preview_logs` or tail of dev-server output)
   - Browser console errors (`preview_console_logs`)
   - Hydration warnings (look for "Hydration failed" / "Text content did not match" in the logs)
   - Network failures (`preview_network` if available)

5. **Snapshot the rendered content** (`preview_snapshot`) to confirm the page actually renders the expected content, not a fallback or error boundary.

6. **Report:**
   ```
   ## Verify-route — $ARGUMENTS

   - Status: <200 / 307 / 500 / other>
   - Server errors: <none | …>
   - Console errors: <none | …>
   - Hydration: <clean | warnings>
   - Rendered content: <what's actually visible>

   Verdict: ✅ works  |  ⚠ renders with warnings  |  ❌ broken (next step: …)
   ```

Don't kill the dev server unless you started it (so the next /verify-route is fast).
