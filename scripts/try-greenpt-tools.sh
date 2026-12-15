#!/bin/bash
# Runs the GreenPT trial on invented messages. The key is typed at a hidden prompt: not echoed, not saved, not in the command line or shell history.
set -euo pipefail
cd "$(dirname "$0")/.."
read -rsp "GreenPT API key (hidden): " K; echo
[ -n "$K" ] || { echo "Nothing entered."; exit 1; }
GREENPT_API_KEY="$K" node scripts/try-greenpt-tools.mjs
