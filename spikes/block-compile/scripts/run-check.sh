#!/bin/sh
# Starts the Worker on a fresh local database, runs the check, then stops it.
cd "$(dirname "$0")/.." || exit 1
export WRANGLER_HIDE_BANNER=true
DATA=$(mktemp -d)
npx wrangler d1 migrations apply DB --local --persist-to "$DATA" > /dev/null 2>&1 || exit 1
npx wrangler dev --port 8797 --inspector-port 9351 --persist-to "$DATA" > "$DATA/log" 2>&1 &
PID=$!
trap 'kill $PID' EXIT
for _ in $(seq 40); do curl -s -o /dev/null localhost:8797/ && break; sleep 0.5; done
node scripts/check.mjs
