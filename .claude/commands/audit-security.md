---
description: Security audit of a code path or area via the security-engineer agent.
argument-hint: <area, file, or "all api routes" / "auth" / "exports">
---

Delegate to the `security-engineer` subagent. Audit:

**$ARGUMENTS**

Procedure the security-engineer should follow:

1. Read [docs/v1/14_ONBOARDING_AND_AUTH.md](docs/v1/14_ONBOARDING_AND_AUTH.md) and [docs/v1/17_ENGINEERING_STANDARDS.md §Security posture](docs/v1/17_ENGINEERING_STANDARDS.md).
2. For every mutation in the area: confirm the role gate. Find it by `grep -rn "role-gate\\|requireCoach\\|requireClient" app/api/`.
3. For every input read: confirm validation. Required fields, type checks, size bounds.
4. For session / cookie code: confirm `Secure`, `HttpOnly`, `SameSite=Lax`, opaque token, no JSON.stringify of session.
5. For exports / GDPR paths: confirm the user can only access their own data; deletion is hard-delete or anonymize transactionally.
6. Confirm no `process.env.<SECRET>` is reachable from a client component.
7. Output:
   ```
   ## Security audit — <area>

   ### Pass
   - <control> ✅

   ### Findings (severity ranked)
   - **[HIGH|MED|LOW] <one-line title>**
     - Where: `file:line`
     - Threat: <what attack does this enable>
     - Fix: <concrete change>

   ### Recommendations (no finding, but worth doing)
   - …
   ```

Do not auto-fix high-severity findings; surface them and hand off to `backend-engineer` after user confirmation. Low-severity nits can be fixed in place.
