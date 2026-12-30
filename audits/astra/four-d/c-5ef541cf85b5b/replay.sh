#!/usr/bin/env bash
set -euo pipefail
unset PYTHONOPTIMIZE
here=$(cd "$(dirname "$0")" && pwd)
cd "$(git -C "$here" rev-parse --show-toplevel)"
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
pin=2174f5488c2e8c12bffb21c32e01066a0c380458
git archive "$pin:seven/lab" forever/pressure/check.py sheets/outward_{4,5,6}.json | tar -x -C "$tmp"
python3 -B "$tmp/forever/pressure/check.py" | sed -E 's/angles right to [^,]+, sum equals boundary terms to [^,]+,/angles and boundary within replay tolerance,/'
python3 -B "$here/independent.py" "$tmp/sheets"
