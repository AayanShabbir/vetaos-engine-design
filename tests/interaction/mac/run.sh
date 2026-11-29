#!/usr/bin/env bash
# Usage: mac_journey.sh <repo> <outDir> <journey.json-inside-repo> [viewports]
# Runs the interaction harness locally on this Mac with Google Chrome (Metal GPU). No rig.
set -uo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
SRC="$(cd "$1" && pwd)" || exit 2
[ -f "$SRC/index.html" ] || { echo "not the repo: $1" >&2; exit 2; }
OUT="$(mkdir -p "$2" && cd "$2" && pwd)"
J="${3#"$SRC"/}"
VP="${4:-1440x900,1920x1080}"
PORT=$((20000 + RANDOM % 20000))
cd "$SRC"
python3 -m http.server $PORT --bind 127.0.0.1 >/dev/null 2>&1 &
SRV=$!
trap 'kill $SRV 2>/dev/null' EXIT
sleep 1
export PLAYWRIGHT_CORE=/Users/aayan/.hermes/cache/scratch/macpw/node_modules/playwright-core
export CHROMIUM_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
export NODE_OPTIONS="--require $HERE/shim.cjs"
node tests/interaction/run.cjs "http://127.0.0.1:$PORT/" "$J" "$OUT" --viewports "$VP"
