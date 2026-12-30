#!/usr/bin/env bash
set -euo pipefail
unset PYTHONOPTIMIZE
here=$(cd "$(dirname "$0")" && pwd)
cd "$(git -C "$here" rev-parse --show-toplevel)"
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
pin=d8f71520e9dccdac8dc0a0950c87a50fb3ce318a
git archive "$pin:seven/lab/forever/screw/searches/07" check.py motion.py clearance.py | tar -x -C "$tmp"
python3 -BS "$tmp/motion.py"
python3 -BS "$tmp/clearance.py"
python3 -B "$here/independent.py"
