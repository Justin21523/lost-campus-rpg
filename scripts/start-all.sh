#!/usr/bin/env bash
# Start the whole stack: llama.cpp server (:8080) → FastAPI LLM adapter (:8000) → Vite dev (:3000).
# Idempotent: a service already listening on its port is left alone.
# Override paths/ports via env vars (see defaults below).
set -uo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
mkdir -p .run logs

LLAMA_BIN="${LLAMA_BIN:-/mnt/c/ai_tools/llama.cpp-cuda/build/bin/llama-server}"
LLAMA_MODEL="${LLAMA_MODEL:-/mnt/c/ai_models/language/llm/Qwen2.5-14B-Instruct-GGUF/Qwen2.5-14B-Instruct-Q4_K_M.gguf}"
LLAMA_LD="${LLAMA_LD:-/usr/local/lib/ollama/cuda_v13}"
LLAMA_PORT="${LLAMA_PORT:-8080}"
API_PORT="${API_PORT:-8000}"
VITE_PORT="${VITE_PORT:-3000}"
LLM_MOCK_MODE="${LLM_MOCK_MODE:-false}"

port_in_use() { (ss -ltn 2>/dev/null || netstat -ltn 2>/dev/null) | grep -q ":$1 "; }

echo "== Lost Yokai — start-all =="

# 1) llama.cpp (real LLM). Skipped if the binary is missing or LLM_MOCK_MODE=true.
if [ "$LLM_MOCK_MODE" = "true" ]; then
  echo "[llama] LLM_MOCK_MODE=true → skipping real model server"
elif port_in_use "$LLAMA_PORT"; then
  echo "[llama] already listening on :$LLAMA_PORT — skip"
elif [ -x "$LLAMA_BIN" ]; then
  echo "[llama] starting → logs/llama.log"
  LD_LIBRARY_PATH="$LLAMA_LD" nohup "$LLAMA_BIN" \
    --model "$LLAMA_MODEL" --host 127.0.0.1 --port "$LLAMA_PORT" \
    --ctx-size 4096 --n-gpu-layers 48 >logs/llama.log 2>&1 &
  echo $! >.run/llama.pid
else
  echo "[llama] binary not found at $LLAMA_BIN — skip (set LLAMA_BIN, or LLM_MOCK_MODE=true)"
fi

# 2) FastAPI adapter
if port_in_use "$API_PORT"; then
  echo "[api] already listening on :$API_PORT — skip"
else
  echo "[api] starting → logs/api.log"
  nohup bash -c "cd '$ROOT/server' && LLM_MOCK_MODE='$LLM_MOCK_MODE' exec python3 main.py" >logs/api.log 2>&1 &
  echo $! >.run/api.pid
fi

# 3) Vite dev server
if port_in_use "$VITE_PORT"; then
  echo "[vite] already listening on :$VITE_PORT — skip"
else
  echo "[vite] starting → logs/vite.log"
  nohup bash -c "cd '$ROOT' && exec npm run dev" >logs/vite.log 2>&1 &
  echo $! >.run/vite.pid
fi

echo
echo "Started. Tail logs with:  tail -f logs/*.log"
echo "App: http://localhost:$VITE_PORT   API: http://localhost:$API_PORT/api/llm/health   LLM: http://127.0.0.1:$LLAMA_PORT"
echo "Stop with: ./scripts/stop-all.sh   (add --all to also stop llama.cpp)"
