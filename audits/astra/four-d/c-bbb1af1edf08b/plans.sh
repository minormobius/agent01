#!/usr/bin/env bash
# Run from an audit copy alongside the pin's ana/ folder. Writes under work/ only.
set -euo pipefail
export OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 MKL_NUM_THREADS=1
mkdir -p work
node grid.mjs >work/grid.txt
node reference.mjs >work/ref.log
python3 growth.py >work/solver.log
node pairs.mjs init
g++ -std=c++17 -O3 -march=native -fopenmp-simd -ffp-contract=off -shared -fPIC -o work/pairs.so pairs.cpp
python3 pairs.py >work/pairs.log
node pairs.mjs >>work/pairs.log
