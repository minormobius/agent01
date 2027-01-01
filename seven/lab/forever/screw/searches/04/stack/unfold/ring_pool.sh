#!/bin/bash
# Shut the ring round the 124, four workers on one sheet.   bash ring_pool.sh [START, closed_136] [ROOM, 0.9] [SECONDS, 3600] [SEED] [PLAN, plan_396_near]
here=$(cd "$(dirname "$0")" && pwd); export SEVEN_LAB=$(cd "$here/../../../../../.." && pwd) OMP_NUM_THREADS=1; s=${1:-closed_136}; p=${5:-plan_396_near}
t=$(mktemp -d); cp "$here"/*.py "$here"/openall.sh "$here"/surfaces/*.json "$here"/patches/*.json "$t"; mkdir "$t/sheets" "$t/patches"; cp "$here"/sheets/*.json "$t/sheets/"; cp "$here"/patches/*.json "$t/patches/"; cd "$t"
cp sheets/$s.json k_a.json; cp $s.json k_ap.json; cp ${s}_order.json k_ao.json; cp $p.json k_bp.json; cp ${p}_order.json k_bo.json; cp near_fold_124.json k_ringp.json
RING=ring SLACK=.35 ELOC=4 HOLD0=${HOLD0:-0} CORE= CLR=.0003 GOAL=8e-3 TURNS=3 python3 ring_pool.py a b w ${2:-.9} ${3:-3600} ${4:-1}
python3 frozen_check.py k_a.json k_w.json; python3 certify.py k_w.json; echo "sheet: $t/k_w.json (patch k_wp.json, order k_wo.json)"
