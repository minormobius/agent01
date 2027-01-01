#!/bin/bash
# Shut the twelve corners of the 124 that lack only their last triangle.   bash close_corners.sh [START, near_fold_124_open] [PLAN, plan_396_near] [ROOM, 0.75] [SECONDS, 900] [CORNERS] [SEED]
here=$(cd "$(dirname "$0")" && pwd); export SEVEN_LAB=$(cd "$here/../../../../../.." && pwd) OMP_NUM_THREADS=1; s=${1:-near_fold_124_open}; p=${2:-plan_396_near}
t=$(mktemp -d); cp "$here"/*.py "$here"/surfaces/*.json "$here"/patches/*.json "$t"; cd "$t"; cp "$here"/sheets/$s.json k_a.json; cp $s.json k_ap.json; cp ${s}_order.json k_ao.json; cp $p.json k_bp.json; cp ${p}_order.json k_bo.json
HOLD0=${HOLD0:-0} ONLY=${5:-6,11,16,32,34,53,68,95,97,153,155,191} CORE= CLR=.0003 GOAL=4e-3 RH=${3:-.75} python3 close_corners.py a b w ${4:-900} ${6:-1}
python3 frozen_check.py k_a.json k_w.json; python3 certify.py k_w.json; python3 check_plain.py k_w.json; echo "sheet: $t/k_w.json"
