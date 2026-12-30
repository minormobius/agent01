#!/usr/bin/env bash
set -euo pipefail
unset PYTHONOPTIMIZE
here=$(cd "$(dirname "$0")" && pwd)
cd "$(git -C "$here" rev-parse --show-toplevel)"
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
export OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1
export PYTHONPATH="$here/../c-ba279ce9c0d67:$here/../c-f377b7efc7151${PYTHONPATH:+:$PYTHONPATH}"
mkdir "$tmp/terrain"
git archive "020bb1589bb74383e984cc75c80bd002a45338d6:seven/lab/forever/slow" | tar -x -C "$tmp/terrain"
echo "terrain at 020bb1589bb74383e984cc75c80bd002a45338d6"
(cd "$tmp/terrain" && python3 -B shadow.py)
python3 -B "$here/proof.py"
