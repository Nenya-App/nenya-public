#!/bin/bash
# Sets GREENPT_API_KEY on one Netlify site, through a hidden prompt: the key is not echoed, not written to a file, not in the command line and not in shell history.
# Usage:  bash scripts/set-greenpt-key.sh staging      (nenyastaging, the dev branch's site)
#         bash scripts/set-greenpt-key.sh production   (nenya; do this only when the owner has said so, and use production's own key)
# Uses the Netlify CLI if installed, otherwise npx netlify-cli; either needs you logged in (`netlify login`).
set -euo pipefail
case "${1:-}" in
  staging) SITE=97904664-55f7-489a-8d5d-8fefcbba44f0; CTX=all ;;
  production) SITE=f9765260-cdc6-4ec4-8960-3fb6684a2df0; CTX=production ;;
  *) echo "Usage: bash scripts/set-greenpt-key.sh staging|production"; exit 2 ;;
esac
if command -v netlify >/dev/null; then NF=(netlify); else NF=(npx --yes netlify-cli); echo "Using npx netlify-cli (not installed globally). If it asks you to log in, run: ${NF[*]} login"; fi
read -rsp "GreenPT API key for $1 (hidden): " K; echo
[ -n "$K" ] || { echo "Nothing entered."; exit 1; }
trap 'unset K' EXIT
"${NF[@]}" env:set GREENPT_API_KEY "$K" --secret --context "$CTX" --scope functions --site "$SITE" >/dev/null
echo "GREENPT_API_KEY set on $1 (secret, Functions scope). Redeploy for it to take effect."
