#!/bin/bash
# The 21-triangle knot (1, 19, 289, 290, 291 and what joins them): where it lies, what one triangle less does, and a search from scratch.  bash knot.sh [SECONDS] [ROOM]
here=$(cd "$(dirname "$0")" && pwd); export SEVEN_LAB=$(cd "$here/../../../../../.." && pwd) OMP_NUM_THREADS=1
bash "$here"/samegap.sh knot_21; t=$(mktemp -d); cp "$here"/*.py "$here"/surfaces/*.json "$here"/patches/*.json "$t"; cd "$here"
for d in 288 68 289,288; do python3 cut.py knot_21 "$t"/w drop $d; (cd "$t"; NEAR=.3 TAU=5e-4 SH=25 PREV=w.json ORDER=w_order.json PATCH=@w_patch.json python3 pull.py base_6_1.json 1 7 60 o.json 1 2>&1 | grep PULL | cut -c1-105); done
cd "$t"; ORDER=knot_21_order.json EPS=${2:-.3} PATCH=@knot_21.json python3 near.py base_6_1.json 1 6 ${1:-120} out.json 5 2>&1 | grep tried
