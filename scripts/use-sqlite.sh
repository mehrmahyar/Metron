#!/usr/bin/env bash
# Switch prisma/schema.prisma back to the sqlite provider (for local dev).
# Usage: ./scripts/use-sqlite.sh
set -euo pipefail

SCHEMA="prisma/schema.prisma"
if [ ! -f "$SCHEMA" ]; then
  echo "✗ $SCHEMA not found. Run from repo root."
  exit 1
fi

if grep -q 'provider = "sqlite"' "$SCHEMA"; then
  echo "✓ Schema already on sqlite."
else
  if [[ "$OSTYPE" == "darwin"* ]]; then
    sed -i '' 's/provider = "postgresql"/provider = "sqlite"/' "$SCHEMA"
  else
    sed -i 's/provider = "postgresql"/provider = "sqlite"/' "$SCHEMA"
  fi
  echo "✓ Switched provider → sqlite."
fi

echo "→ Make sure DATABASE_URL points at a local SQLite file:"
echo "  DATABASE_URL=\"file:./prisma/dev.db\""
echo "→ Then run: npx prisma generate && npx prisma db push && npm run db:seed"
