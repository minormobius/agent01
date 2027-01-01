#!/bin/bash
# Grow a sheet with every finished corner frozen for good.   bash frozen.sh [START, near_fold_124_open] [PLAN, plan_396_near] [ROOM, 0.9] [SECONDS, 240] [SEED]
here=$(cd "$(dirname "$0")" && pwd); export SEVEN_LAB=$(cd "$here/../../../../../.." && pwd) OMP_NUM_THREADS=1; s=${1:-near_fold_124_open}; p=${2:-plan_396_near}
t=$(mktemp -d); cp "$here"/*.py "$here"/surfaces/*.json "$here"/patches/*.json "$t"; cp "$here"/sheets/$s.json "$t"/start.json; cd "$t"
FREEZE=1 CORE= CLR=.0003 RH=${3:-.9} GOAL=1e-3 python3 swap.py $s $p start.json w ${4:-240} ${5:-1} | grep -v "not at once" | cut -c1-120
python3 frozen_check.py start.json k_w.json; python3 certify.py k_w.json; python3 check_plain.py k_w.json; echo "sheet: $t/k_w.json"
