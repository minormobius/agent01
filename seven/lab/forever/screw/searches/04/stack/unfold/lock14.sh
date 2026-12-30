#!/bin/bash
# The last triangle (240) of lock 11 at place 14, laid on a piece that already holds the trouble triangles.   bash lock14.sh [SECONDS] [ROOM]    a few seconds at room 0.6
here=$(cd "$(dirname "$0")" && pwd); export SEVEN_LAB=$(cd "$here/../../../../../.." && pwd) OMP_NUM_THREADS=1 CLR=.0003 GOAL=2e-3 RH=${2:-.6}
t=$(mktemp -d); cp "$here"/*.py "$here"/surfaces/*.json "$here"/patches/*.json "$t"; cp "$here"/sheets/lock_and_trouble_29.json "$t"/s.json; cd "$t"
python3 swap.py lock_and_trouble_29 lock_and_trouble_30 s.json g ${1:-60} 42 | tail -2; python3 certify.py k_g.json; echo "sheet: $t/k_g.json"
