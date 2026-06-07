#!/usr/bin/env bash
# Stop the stack. By default stops Vite (:3000) + FastAPI adapter (:8000) but leaves
# llama.cpp running (it is slow to reload). Pass --all to also stop llama.cpp (:8080).
set -uo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

API_PORT="${API_PORT:-8000}"
VITE_PORT="${VITE_PORT:-3000}"
LLAMA_PORT="${LLAMA_PORT:-8080}"

kill_pidfile() {
  local name="$1" pidf=".run/$1.pid"
  [ -f "$pidf" ] || return 0
  local pid; pid="$(cat "$pidf")"
  if [ -n "$pid" ] && kill -0 "$pid" 2>/dev/null; then
    echo "[$name] killing pid $pid"
    kill "$pid" 2>/dev/null || true
  fi
  rm -f "$pidf"
}

kill_port() {
  local port="$1"
  local pids
  pids="$( (ss -ltnp 2>/dev/null || true) | grep ":$port " | grep -oE 'pid=[0-9]+' | cut -d= -f2 | sort -u )"
  for p in $pids; do
    echo "  killing pid $p on :$port"
    kill "$p" 2>/dev/null || true
  done
}

echo "== Lost Yokai — stop-all =="
kill_pidfile vite
kill_pidfile api
kill_port "$VITE_PORT"   # fallback: npm spawns a child vite process
kill_port "$API_PORT"

if [ "${1:-}" = "--all" ]; then
  kill_pidfile llama
  kill_port "$LLAMA_PORT"
else
  echo "[llama] left running (use --all to stop it too)"
fi

echo "done."
