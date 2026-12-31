#!/bin/bash
# Both locks (11 at place 14, 16 at place 1) with all known trouble triangles, then on towards the 124.   bash both.sh [SECONDS] [ROOM]    in 150 seconds: triangle 158 at once, then about six more triangles
here=$(cd "$(dirname "$0")" && pwd); export SEVEN_LAB=$(cd "$here/../../../../../.." && pwd) OMP_NUM_THREADS=1 CLR=.0003 CORE=core_both_locks.json
t=$(mktemp -d); cp "$here"/*.py "$here"/surfaces/*.json "$here"/patches/*.json "$t"; cp "$here"/sheets/one_short_68.json "$t"/a.json; cp "$here"/sheets/both_locks_69_near.json "$t"/b.json; cd "$t"
RH=.5 GOAL=5e-4 python3 swap.py one_short_68 plan_one_short_69 a.json a 60 95 | tail -2
RH=${2:-.65} GOAL=1e-3 python3 swap.py both_locks_69_near plan_124_good b.json b ${1:-150} 113 | grep -E "\+|END" | tail -2
python3 certify.py k_a.json k_b.json; echo "sheets in $t"
