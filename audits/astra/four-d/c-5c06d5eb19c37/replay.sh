#!/usr/bin/env bash
set -euo pipefail
unset PYTHONOPTIMIZE
here=$(cd "$(dirname "$0")" && pwd)
cd "$(git -C "$here" rev-parse --show-toplevel)"
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
pin=1027bf71f02c8e62b17ff2c54f1888b5d7dca872
git archive "$pin:seven/lab/forever/screw/searches/07" | tar -x -C "$tmp"
cd "$tmp"
for f in fourchain inner eight eight_open; do
  python3 -BS "$f.py"
done
export PYTHONPATH="$here/../c-82d3b4f2dd9b8${PYTHONPATH:+:$PYTHONPATH}"
python3 -B "$here/exclusion.py"
python3 -B "$here/deletions.py"
