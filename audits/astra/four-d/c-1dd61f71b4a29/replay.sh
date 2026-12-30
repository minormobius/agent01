#!/usr/bin/env bash
set -euo pipefail
unset PYTHONOPTIMIZE
here=$(cd "$(dirname "$0")" && pwd)
cd "$(git -C "$here" rev-parse --show-toplevel)"
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
pin=6c91837d09f0fda3da4cf45d63fe9f7fe8abd551
git archive "$pin:seven/lab/forever/screw/searches/04/stack/accordion" check_fcc.py fcc_surface.json order_only.py | tar -x -C "$tmp"
cd "$tmp"
unset CONTROL
python3 -BS check_fcc.py
for o in 0 1;do
  for r in 5 6;do
    python3 -B order_only.py fcc_surface.json "$o" "$r" 1 | sed -E 's/, edge error .*//;s/ +$//'
  done
  CONTROL=1 python3 -B order_only.py fcc_surface.json "$o" 6 1 | sed -E 's/, edge error .*//;s/ +$//'
done
python3 -B "$here/independent.py"
