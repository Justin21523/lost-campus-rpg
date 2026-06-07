#!/usr/bin/env bash
# Smoke-test the LLM adapter (:8000) end to end against whatever model is running
# (real llama.cpp or LLM_MOCK_MODE). Verifies health, then exercises the dialogue,
# campaign-director and yokai-designer endpoints and prints a snippet of each result
# so you can eyeball real (Chinese) output and confirm JSON parses cleanly.
#
# Usage:  scripts/llm-smoke.sh            # hits http://localhost:8000
#         API_PORT=8000 scripts/llm-smoke.sh
set -uo pipefail

API_PORT="${API_PORT:-8000}"
BASE="http://localhost:${API_PORT}/api/llm"

# POST <endpoint> <json-body> <python-summary-expr over the parsed dict `d`>
post() {
  local ep="$1" body="$2" summary="$3"
  local resp code
  resp="$(curl -s -w $'\n%{http_code}' -X POST "${BASE}${ep}" \
    -H 'Content-Type: application/json' -d "$body")"
  code="$(printf '%s' "$resp" | tail -n1)"
  body="$(printf '%s' "$resp" | sed '$d')"
  printf '\n▶ POST %s  → HTTP %s\n' "$ep" "$code"
  if [ "$code" != "200" ]; then
    printf '  ✗ %s\n' "$(printf '%s' "$body" | head -c 300)"
    return 1
  fi
  printf '%s' "$body" | python3 -c "import sys,json; d=json.load(sys.stdin); print('  ✓', $summary)" \
    || { printf '  ✗ response was not valid JSON\n'; return 1; }
}

echo "=== LLM adapter smoke test @ ${BASE} ==="

# Health
h="$(curl -s "${BASE}/health" -X POST -H 'Content-Type: application/json' -d '{}')"
echo "health: $(printf '%s' "$h" | python3 -c 'import sys,json;d=json.load(sys.stdin);print("available=%s model=%s" % (d.get("available"), d.get("modelName")))' 2>/dev/null || echo "$h")"

fails=0

post /generate-dialogue \
  '{"speakerName":"美奈","speakerRole":"researcher","areaName":"舊圖書館","tone":"mysterious"}' \
  'd["lines"][0][:80]' || fails=$((fails+1))

post /suggest-campaign-plan \
  '{"playerLevel":5,"progressSummary":"已清空校園初期任務"}' \
  '"%s / %s" % (d.get("success"), (d.get("parsedPlan") or {}).get("suggestedQuestTheme"))' || fails=$((fails+1))

post /design-yokai \
  '{"nameHint":"霧狐","biome":"forest","recommendedLevel":7,"allowedSkillIds":["skill_strike"],"modelAssetIds":["cat_warrior","cat_fantasy"]}' \
  '"%s  name=%s  model=%s" % (d.get("success"), (d.get("parsedYokai") or {}).get("name"), (d.get("parsedYokai") or {}).get("modelAssetId"))' || fails=$((fails+1))

echo
if [ "$fails" -eq 0 ]; then
  echo "✅ all endpoints OK"
else
  echo "❌ ${fails} endpoint(s) failed — see above"
  exit 1
fi
