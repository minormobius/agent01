#!/usr/bin/env bash
set -euo pipefail
unset PYTHONOPTIMIZE
here=$(cd "$(dirname "$0")" && pwd)
cd "$(git -C "$here" rev-parse --show-toplevel)"
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
export OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1
echo "tetra244 at 42bac290cc072415dde6cc4c69d481d532c69085"
mkdir "$tmp/tetra244"
git archive "42bac290cc072415dde6cc4c69d481d532c69085:seven/lab/forever/screw/searches/07" | tar -x -C "$tmp/tetra244"
(cd "$tmp/tetra244" && python3 -BS tetra244.py)
echo "uniform244 at 7d525a6d141eaf01f2500dcb1475fac3ce3b4bd1"
mkdir "$tmp/uniform244"
git archive "7d525a6d141eaf01f2500dcb1475fac3ce3b4bd1:seven/lab/forever/screw/searches/07" | tar -x -C "$tmp/uniform244"
(cd "$tmp/uniform244" && python3 -BS uniform244.py && python3 -BS motion.py && python3 -BS clearance.py)
echo "Independent checks"

python3 -BS "$here/verify.py"
