#!/usr/bin/env bash
set -euo pipefail
unset PYTHONOPTIMIZE
here=$(cd "$(dirname "$0")" && pwd)
cd "$(git -C "$here" rev-parse --show-toplevel)"
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
pin=63126f5d2ae76933f670e04ad334fe8f73477d1c
git archive "$pin:seven/lab/forever" pressure/lattice.py screw/searches/02/patch.json | tar -x -C "$tmp"
echo 'Owner search and controls'
python3 -B "$tmp/pressure/lattice.py" control
python3 -B "$tmp/pressure/lattice.py" all | sed -E 's/, [0-9]+ s$//'
echo 'Independent disk search'
python3 -B "$here/independent.py"
