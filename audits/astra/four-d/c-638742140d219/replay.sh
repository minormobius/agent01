#!/usr/bin/env bash
set -euo pipefail
unset PYTHONOPTIMIZE
here=$(cd "$(dirname "$0")" && pwd)
cd "$(git -C "$here" rev-parse --show-toplevel)"
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
export OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1
export PYTHONPATH="$here/../c-ba279ce9c0d67${PYTHONPATH:+:$PYTHONPATH}"
mkdir "$tmp/antiprism"
git archive "945cd91460a95d4b8928737f5bfafce20ef3e3bd:seven/lab/forever/screw/searches/01" | tar -x -C "$tmp/antiprism"
echo "antiprism at 945cd91460a95d4b8928737f5bfafce20ef3e3bd"
(cd "$tmp/antiprism" && python3 -BS antiprism.py)
python3 -B "$here/check.py"
