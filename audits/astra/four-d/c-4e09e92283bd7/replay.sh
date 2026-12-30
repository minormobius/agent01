#!/usr/bin/env bash
set -euo pipefail
unset PYTHONOPTIMIZE
here=$(cd "$(dirname "$0")" && pwd)
cd "$(git -C "$here" rev-parse --show-toplevel)"
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
pin=1f5773e88a99e238e4b717a90dfa1b1ca621546a
git archive "$pin:seven/lab/forever/holes" check.py piece.json | tar -x -C "$tmp"
python3 -BS "$tmp/check.py"
python3 -B "$here/independent.py" "$tmp/piece.json"
