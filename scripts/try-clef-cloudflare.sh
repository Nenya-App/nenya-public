#!/bin/bash
# Scores Clef-flash on Cloudflare Workers AI with invented messages. The token is typed at a hidden prompt: not echoed, not saved, not in the command line or shell history.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
read -rp "Cloudflare account ID: " ACCOUNT
read -rsp "Cloudflare Workers AI API token (hidden): " T; echo
[ -n "$ACCOUNT" ] && [ -n "$T" ] || { echo "Nothing entered."; exit 1; }
results="$HOME/Downloads/Nenya (private)/clef-runs"; mkdir -p "$results"
out="$results/$(date +%Y-%m-%d-%H%M)-clef-flash-cloudflare.txt"
CLOUDFLARE_ACCOUNT_ID="$ACCOUNT" CLOUDFLARE_API_TOKEN="$T" node "$here/try-clef-cloudflare.mjs" "$@" | tee "$out"
echo "Saved: $out"
