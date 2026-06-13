---
description: Pre-flight gate — typecheck + build + Prisma client + key smoke. Run before declaring a piece of work done.
---

Run the Metron ship-check sequence. Stop at the first failure.

1. **Typecheck:** `npm run typecheck`. If it fails, surface the errors and stop.
2. **Lint:** `npm run lint`. Warnings are fine; errors block.
3. **Prisma client regen:** `npx prisma generate`. Ensures the client matches `prisma/schema.prisma`.
4. **Production build:** `npm run build`. Catches Next.js route + SSR issues that typecheck misses.
5. **Smoke imports:** confirm these key modules still import cleanly:
   ```
   node -e "require('./lib/db'); console.log('lib/db ok')"
   ```
   (Add more as the engine grows.)
6. **Canon drift quick-scan:** look for any obvious doc-update gap:
   - Any new file in `app/api/` since the last canon update of `docs/v1/07_API_CONTRACT.md`?
   - Any new field in `prisma/schema.prisma` vs `docs/v1/06_DATA_MODEL.md`?
   Report drift; don't auto-fix (use `canon-curator` for that).
7. **Report:** ✅ ready to ship  or  ❌ <which step failed and what to do>.

Note: the Stop hook also runs `tsc --noEmit` automatically. This command is the explicit, complete pre-flight when you've finished a sizable change set.
