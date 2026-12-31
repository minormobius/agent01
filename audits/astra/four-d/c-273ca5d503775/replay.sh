#!/usr/bin/env bash
set -euo pipefail
unset PYTHONOPTIMIZE
here=$(cd "$(dirname "$0")" && pwd)
cd "$(git -C "$here" rev-parse --show-toplevel)"
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
export OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1
echo "tworing_check at e0b7a80312b6c11028b112c7c52ec959046240b7"
mkdir "$tmp/tworing_check"
git archive "e0b7a80312b6c11028b112c7c52ec959046240b7:seven/lab/forever/screw/searches/08" | tar -x -C "$tmp/tworing_check"
(cd "$tmp/tworing_check" && python3 -B tworing_check.py)
echo "Independent checks"
export PYTHONPATH="$tmp/tworing_check"
python3 -B "$here/verify.py"
