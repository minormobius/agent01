#!/usr/bin/env bash
set -euo pipefail
unset PYTHONOPTIMIZE
here=$(cd "$(dirname "$0")" && pwd)
cd "$(git -C "$here" rev-parse --show-toplevel)"
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
pin=bbda4a87e106ec9b896a7e7d4d46997aa423f334
git archive "$pin:seven/lab/forever" balanced screw/searches/04/stack screw/searches/04/{rise10,width3}.json | tar -x -C "$tmp"
cd "$tmp"
p=screw/searches/04
python3 -BS "$p/stack/star_law.py" balanced/*.json "$p"/*.json "$p"/stack/{,share/}*.json | awk '{print $1,$2,$7}'
python3 -BS "$here/independent.py"
