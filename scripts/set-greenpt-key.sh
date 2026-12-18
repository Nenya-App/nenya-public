#!/bin/bash
# Sets GREENPT_API_KEY on one Netlify site, through a hidden prompt: the key is not echoed, not written to a file, not in the command line and not in shell history.
# Usage:  bash scripts/set-greenpt-key.sh staging      (nenyastaging, the dev branch's site)
#         bash scripts/set-greenpt-key.sh production   (nenya; do this only when the owner has said so, and use production's own key)
# Uses the Netlify CLI if installed, otherwise npx netlify-cli; either needs you logged in (`netlify login`).
set -euo pipefail
case "${1:-}" in
  staging) SITE=97904664-55f7-489a-8d5d-8fefcbba44f0; CTX=(production deploy-preview branch-deploy) ;;
  production) SITE=f9765260-cdc6-4ec4-8960-3fb6684a2df0; CTX=(production) ;;
  *) echo "Usage: bash scripts/set-greenpt-key.sh staging|production"; exit 2 ;;
esac
if command -v netlify >/dev/null; then NF=(netlify); else NF=(npx --yes netlify-cli); echo "Using npx netlify-cli (not installed globally). If it asks you to log in, run: ${NF[*]} login"; fi
read -rsp "GreenPT API key for $1 (hidden): " K; echo
[ -n "$K" ] || { echo "Nothing entered."; exit 1; }
trap 'unset K' EXIT
# Names only: values go through the pipe and are never printed. The list must name a context: it defaults to dev, where a secret has no value and is left out.
has_key() { "${NF[@]}" env:list --json --context production --site "$SITE" </dev/null 2>/dev/null | grep -q '"GREENPT_API_KEY"'; }
# A secret must name its deploy contexts (not "all" or "dev"). The CLI refuses context and scope together on a variable that already exists.
if has_key; then SCOPE=(); else SCOPE=(--scope functions); fi
if ! "${NF[@]}" env:set GREENPT_API_KEY "$K" --secret --force --context "${CTX[@]}" ${SCOPE[@]+"${SCOPE[@]}"} --site "$SITE" >/dev/null; then
  echo "Netlify did not accept it; the message above says why. Nothing was set."; exit 1
fi
if has_key; then echo "Checked: GREENPT_API_KEY is on $1 (secret). Redeploy for it to take effect."
else echo "The command finished, but GREENPT_API_KEY is not in $1's list. Do not rely on it."; exit 1; fi
