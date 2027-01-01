#!/bin/bash
# Ease a whole sheet back towards the fold in short pieces.   bash pullback.sh SHEET [PIECES, 10] [SECONDS a piece, 100]     NOORDER=1: the layer order may slip on the way
here=$(cd "$(dirname "$0")" && pwd); export SEVEN_LAB=$(cd "$here/../../../../../.." && pwd) OMP_NUM_THREADS=1; s=${1:-closed_136}; p=${5:-plan_396_near}
t=$(mktemp -d); cp "$here"/*.py "$here"/pullback_core.sh "$here"/surfaces/*.json "$here"/patches/*.json "$t"; mkdir "$t/sheets" "$t/patches"; cp "$here"/sheets/*.json "$t/sheets/"; cp "$here"/patches/*.json "$t/patches/"; cd "$t"
cp sheets/$s.json k_a.json; cp $s.json k_ap.json; cp ${s}_order.json k_ao.json
bash pullback_core.sh a w ${2:-10} ${3:-100}
python3 certify.py k_w.json; echo "sheet: $t/k_w.json (patch k_wp.json, order k_wo.json)"
