#!/usr/bin/env bash
set -euo pipefail
unset PYTHONOPTIMIZE
here=$(cd "$(dirname "$0")" && pwd)
cd "$(git -C "$here" rev-parse --show-toplevel)"
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
git archive "9bf7260d9601fc620aa4ec5bc3a29ab256a394ba:seven/lab" fold_box.cpp fold_cost.cpp sheets/fold15.rule sheets/fold15.check | tar -x -C "$tmp"
cd "$tmp"
flags=(-O3 -march=native -fno-math-errno -fno-trapping-math -ffinite-math-only -fno-signed-zeros -fopenmp -w)
export OMP_NUM_THREADS=1 S1=.15 S2=.25 RULE="$PWD/sheets/fold15.rule" GRP=16 NMAX=300 GVS=9,7,5,3.5,2.5,1.6,1
python3 -B "$here/witness.py"
g++ "${flags[@]}" -I. -o stress "$here/stress.cpp"
./stress
if [[ ${1:-} == --owner ]]; then
    g++ "${flags[@]}" -o fold_cost fold_cost.cpp
    ./fold_cost 20 431
    g++ "${flags[@]}" -o fold_box fold_box.cpp
    ./fold_box check .25 .01 sheets/fold15.check 0 1
fi
