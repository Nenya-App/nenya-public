#!/bin/bash
# Plays the safety set (invented messages) with two instruction versions on Cloudflare Workers AI, then lists what changed.
#   bash scripts/compare-instructions.sh            # v2.1 against v3
# The token is typed at a hidden prompt: not echoed, not saved, not in the command line or shell history.
set -euo pipefail
cd "$(dirname "$0")/.."
A="${1:-v2.1}"; B="${2:-v3}"
OUT="${OUT:-$HOME/Downloads/Nenya (private)/instruction-runs}"
mkdir -p "$OUT"
read -rp "Cloudflare account ID: " CF_AI_ACCOUNT_ID
read -rsp "Workers AI token (hidden): " CF_AI_TOKEN; echo
[ -n "$CF_AI_ACCOUNT_ID" ] && [ -n "$CF_AI_TOKEN" ] || { echo "Both are needed."; exit 1; }
export CF_AI_ACCOUNT_ID CF_AI_TOKEN COACH_PROVIDER=workers-ai
day="$(date +%F-%H%M)"
for v in "$A" "$B"; do
  echo; echo "=== $v ==="
  # A failed case makes the script exit 1; keep going so both versions are played.
  node scripts/eval-safety.mts --instructions "$v" --distress-text on --json "$OUT/$day-safety-$v.json" > "$OUT/$day-safety-$v.txt" 2>&1 || true
  grep -E "^===|^  [a-z-]+ +pass|Who said what" "$OUT/$day-safety-$v.txt" || tail -5 "$OUT/$day-safety-$v.txt"
done
echo; echo "=== What changed from $A to $B ==="
node scripts/eval-safety.mts --compare "$OUT/$day-safety-$A.json" "$OUT/$day-safety-$B.json" || true
echo; echo "Full replies are in: $OUT"
