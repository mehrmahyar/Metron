#!/usr/bin/env bash
# Switch prisma/schema.prisma to the postgresql provider.
# Usage: ./scripts/use-postgres.sh
set -euo pipefail

SCHEMA="prisma/schema.prisma"
if [ ! -f "$SCHEMA" ]; then
  echo "✗ $SCHEMA not found. Run from repo root."
  exit 1
fi

# Replace `provider = "sqlite"` with `provider = "postgresql"`
if grep -q 'provider = "postgresql"' "$SCHEMA"; then
  echo "✓ Schema already on postgresql."
else
  # macOS uses -i '' for in-place; Linux uses -i. Detect both.
  if [[ "$OSTYPE" == "darwin"* ]]; then
    sed -i '' 's/provider = "sqlite"/provider = "postgresql"/' "$SCHEMA"
  else
    sed -i 's/provider = "sqlite"/provider = "postgresql"/' "$SCHEMA"
  fi
  echo "✓ Switched provider → postgresql."
fi

echo "→ Make sure DATABASE_URL points at a Postgres instance:"
echo "  DATABASE_URL=\"postgresql://USER:PASS@HOST:5432/metron?schema=public\""
echo "→ Then run: npx prisma generate && npx prisma db push"
