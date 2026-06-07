#!/usr/bin/env bash
# Forge Portal launch script for "The Creator Through Human History".
# Local-first Next.js app. Installs deps on first run, then starts the dev server.
set -euo pipefail

cd "$(dirname "$0")"

PORT="${PORT:-3023}"

# Phase 0 guard: the Next.js app is scaffolded in Phase 1. Until package.json
# exists, fail loudly with a clear message instead of a confusing crash.
if [[ ! -f package.json ]]; then
  echo "[start.sh] No package.json yet — the app is scaffolded in Phase 1."
  echo "[start.sh] Project is currently at Phase 0 (Audit & Plan). Nothing to run."
  exit 1
fi

# Prefer pnpm; fall back to npm.
if command -v pnpm >/dev/null 2>&1; then
  PM=pnpm
else
  PM=npm
fi

if [[ ! -d node_modules ]]; then
  echo "[start.sh] Installing dependencies with $PM…"
  "$PM" install
fi

if [[ ! -f .env ]]; then
  echo "[start.sh] Creating .env from .env.example…"
  cp .env.example .env
fi

echo "[start.sh] Starting dev server on http://localhost:$PORT"
# The dev script already binds the port (next dev -p 3023); no extra args needed.
exec "$PM" run dev
