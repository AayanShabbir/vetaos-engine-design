#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
BRIDGE_HOST="127.0.0.1"
BRIDGE_PORT="8474"
WEB_HOST="${VETA_WEB_HOST:-127.0.0.1}"
WEB_PORT="${VETA_WEB_PORT:-4173}"
DIST_INDEX="$ROOT/web/dist/index.html"

if ! command -v python3 >/dev/null 2>&1; then
  echo "error: python3 not found in PATH" >&2
  exit 1
fi
if ! command -v node >/dev/null 2>&1; then
  echo "error: node not found in PATH" >&2
  exit 1
fi

if ! python3 -c 'import sys; sys.exit(0 if sys.version_info >= (3, 10) else 1)'; then
  echo "error: Python >= 3.10 required (found $(python3 --version 2>&1))" >&2
  exit 1
fi

NODE_MAJOR="$(node -p 'process.versions.node.split(".")[0]' 2>/dev/null || echo 0)"
if [ "$NODE_MAJOR" -ne 22 ]; then
  echo "error: Node 22 required (found $(node -v 2>&1))" >&2
  exit 1
fi

if [ ! -f "$DIST_INDEX" ] || [ -L "$DIST_INDEX" ]; then
  echo "error: missing built frontend at $DIST_INDEX (run: cd web && npm run build)" >&2
  exit 1
fi

check_port_free() {
  local host="$1"
  local port="$2"
  python3 - "$host" "$port" <<'PY'
import socket, sys
host, port = sys.argv[1], int(sys.argv[2])
s = socket.socket(socket.AF_INET6 if ":" in host else socket.AF_INET, socket.SOCK_STREAM)
try:
    s.settimeout(0.5)
    if s.connect_ex((host, port)) == 0:
        sys.exit(1)
finally:
    s.close()
PY
}

CONNECT_WEB_HOST="$WEB_HOST"
if [ "$CONNECT_WEB_HOST" = "localhost" ]; then
  CONNECT_WEB_HOST="127.0.0.1"
fi

if ! check_port_free "$BRIDGE_HOST" "$BRIDGE_PORT"; then
  echo "error: port $BRIDGE_HOST:$BRIDGE_PORT is already in use" >&2
  exit 1
fi
if ! check_port_free "$CONNECT_WEB_HOST" "$WEB_PORT"; then
  echo "error: port $CONNECT_WEB_HOST:$WEB_PORT is already in use" >&2
  exit 1
fi

BRIDGE_PID=""
WEB_PID=""
STOPPING=0

stop_children() {
  local pids=()
  if [ -n "$WEB_PID" ] && kill -0 "$WEB_PID" 2>/dev/null; then
    kill -TERM "$WEB_PID" 2>/dev/null || true
    pids+=("$WEB_PID")
  fi
  if [ -n "$BRIDGE_PID" ] && kill -0 "$BRIDGE_PID" 2>/dev/null; then
    kill -TERM "$BRIDGE_PID" 2>/dev/null || true
    pids+=("$BRIDGE_PID")
  fi

  local deadline=$((SECONDS + 7))
  while [ "${#pids[@]}" -gt 0 ] && [ "$SECONDS" -lt "$deadline" ]; do
    local alive=()
    local p
    for p in "${pids[@]}"; do
      if kill -0 "$p" 2>/dev/null; then
        alive+=("$p")
      fi
    done
    if [ "${#alive[@]}" -eq 0 ]; then
      break
    fi
    pids=("${alive[@]}")
    sleep 0.1
  done

  if [ "${#pids[@]}" -gt 0 ]; then
    local p
    for p in "${pids[@]}"; do
      if kill -0 "$p" 2>/dev/null; then
        kill -KILL "$p" 2>/dev/null || true
      fi
    done
  fi

  if [ -n "$WEB_PID" ]; then
    wait "$WEB_PID" 2>/dev/null || true
  fi
  if [ -n "$BRIDGE_PID" ]; then
    wait "$BRIDGE_PID" 2>/dev/null || true
  fi
}

on_signal() {
  if [ "$STOPPING" -eq 1 ]; then
    return
  fi
  STOPPING=1
  stop_children
  exit 0
}

trap on_signal INT TERM

python3 "$ROOT/server.py" --host "$BRIDGE_HOST" --port "$BRIDGE_PORT" &
BRIDGE_PID=$!

check_health_url() {
  local url="$1"
  python3 - "$url" <<'PY'
import json, sys, urllib.request
try:
    with urllib.request.urlopen(sys.argv[1], timeout=1.0) as resp:
        if resp.status != 200:
            sys.exit(1)
        data = json.loads(resp.read().decode("utf-8"))
        sys.exit(0 if data.get("status") == "ok" else 1)
except Exception:
    sys.exit(1)
PY
}

BRIDGE_READY=0
BRIDGE_DEADLINE=$((SECONDS + 8))
while [ "$SECONDS" -le "$BRIDGE_DEADLINE" ]; do
  if ! kill -0 "$BRIDGE_PID" 2>/dev/null; then
    echo "error: server.py exited unexpectedly before becoming healthy" >&2
    wait "$BRIDGE_PID" 2>/dev/null || true
    exit 1
  fi
  if check_health_url "http://${BRIDGE_HOST}:${BRIDGE_PORT}/api/health"; then
    BRIDGE_READY=1
    break
  fi
  sleep 0.2
done

if [ "$BRIDGE_READY" -ne 1 ]; then
  echo "error: server.py did not become healthy within 8s" >&2
  stop_children
  exit 1
fi

VETA_WEB_HOST="$WEB_HOST" VETA_WEB_PORT="$WEB_PORT" node "$ROOT/web/server/serve.mjs" &
WEB_PID=$!

PROXY_URL_HOST="$CONNECT_WEB_HOST"
if [ "$PROXY_URL_HOST" = "::1" ]; then
  PROXY_URL_HOST="[::1]"
fi

WEB_READY=0
WEB_DEADLINE=$((SECONDS + 8))
while [ "$SECONDS" -le "$WEB_DEADLINE" ]; do
  if ! kill -0 "$WEB_PID" 2>/dev/null; then
    echo "error: web/server/serve.mjs exited unexpectedly before becoming healthy" >&2
    stop_children
    exit 1
  fi
  if ! kill -0 "$BRIDGE_PID" 2>/dev/null; then
    echo "error: server.py exited unexpectedly during web startup" >&2
    stop_children
    exit 1
  fi
  if check_health_url "http://${PROXY_URL_HOST}:${WEB_PORT}/api/health"; then
    WEB_READY=1
    break
  fi
  sleep 0.2
done

if [ "$WEB_READY" -ne 1 ]; then
  echo "error: proxied /api/health did not become ready within 8s" >&2
  stop_children
  exit 1
fi

echo "VetaOS ready at http://${PROXY_URL_HOST}:${WEB_PORT}/ (bridge http://${BRIDGE_HOST}:${BRIDGE_PORT})"

while true; do
  if ! kill -0 "$BRIDGE_PID" 2>/dev/null; then
    echo "error: server.py exited unexpectedly" >&2
    stop_children
    exit 1
  fi
  if ! kill -0 "$WEB_PID" 2>/dev/null; then
    echo "error: web/server/serve.mjs exited unexpectedly" >&2
    stop_children
    exit 1
  fi
  sleep 1
done
