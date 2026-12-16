#!/bin/bash
# Scores Clef-flash on the invented pattern messages, on a GPU machine you have created (OVHcloud or any Ubuntu machine with an NVIDIA card of 24 GB or more).
# Use: bash scripts/try-clef-ovh.sh ubuntu@ADDRESS "<examples.json>" [--patterns N]
# Needs only your SSH key: no OVH API key or password is asked for or stored. Sends invented messages only. The machine keeps billing until you DELETE it.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
[ $# -ge 2 ] || { sed -n 2,4p "$0"; exit 2; }
target="$1"; examples="$2"; shift 2
work="$(mktemp -d)"; trap 'rm -rf "$work"' EXIT
node "$here/export-pattern-test.mjs" "$examples" "$work/test.json" "$@"

ssh "$target" 'mkdir -p clef-test'
scp -q "$work/test.json" "$here/clef-remote.py" "$target:clef-test/"
results="$HOME/Downloads/Nenya (private)/clef-runs"; mkdir -p "$results"
out="$results/$(date +%Y-%m-%d-%H%M)-clef-flash.txt"
ssh "$target" 'bash -s' <<'REMOTE' | tee "$out"
set -euo pipefail
cd clef-test
if ! command -v nvidia-smi >/dev/null || ! nvidia-smi >/dev/null 2>&1; then
  echo "No working NVIDIA driver. On the machine run:  sudo apt-get update && sudo apt-get install -y ubuntu-drivers-common && sudo ubuntu-drivers install && sudo reboot"
  echo "Then run this script again."
  exit 1
fi
nvidia-smi --query-gpu=name,memory.total,driver_version --format=csv,noheader
if [ ! -x venv/bin/python ]; then
  sudo apt-get update -qq && sudo apt-get install -y -qq python3-venv >/dev/null
  python3 -m venv venv
fi
venv/bin/pip install -q torch==2.11.0 transformers==5.10.2 accelerate huggingface_hub safetensors pillow
venv/bin/python clef-remote.py test.json
REMOTE

echo
echo "Saved: $out"
echo "Now DELETE the machine in the OVH console (Public Cloud, Instances). Shutting it down is not enough to stop the bill."
