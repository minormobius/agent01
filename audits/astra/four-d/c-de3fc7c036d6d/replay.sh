#!/usr/bin/env bash
set -euo pipefail
unset PYTHONOPTIMIZE
here=$(cd "$(dirname "$0")" && pwd)
cd "$(git -C "$here" rev-parse --show-toplevel)"
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
pin=9a81790ec87988435d1afeb2eab87c0e7cdb6079
git archive "$pin:seven/lab/forever/screw/searches/08" rule_check.py rule.json | tar -x -C "$tmp"
cd "$tmp"
python3 -B rule_check.py
python3 -B "$here/check.py"
