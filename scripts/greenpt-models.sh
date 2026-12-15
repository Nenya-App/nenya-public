#!/bin/bash
# Lists the models a GreenPT key can use. The key is typed at a hidden prompt: it is not echoed, not written to a file and not passed as an argument.
# Usage: bash scripts/greenpt-models.sh
set -euo pipefail
read -rsp 'GreenPT API key (hidden): ' GREENPT_KEY; echo
trap 'unset GREENPT_KEY' EXIT
body="$(curl -sS --max-time 30 https://api.greenpt.ai/v1/models -H @<(printf 'Authorization: Bearer %s' "$GREENPT_KEY"))"
printf '%s' "$body" | python3 -I -c '
import json,sys
try:
    d=json.load(sys.stdin)
except Exception:
    print("The answer was not JSON. First 300 characters:"); sys.exit(1)
items=d.get("data",d) if isinstance(d,dict) else d
if not isinstance(items,list):
    print(json.dumps(d)[:600]); sys.exit(1)
for m in items:
    if isinstance(m,dict):
        print(m.get("id"), "|", {k:m[k] for k in m if k not in ("id","object")} if len(str(m))<400 else "")
    else:
        print(m)
'
