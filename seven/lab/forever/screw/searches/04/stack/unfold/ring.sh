#!/bin/bash
# The trapped ring: 41 triangles that will not come closer than 0.38, though the same 41 in the same order can lie at 0.09. About five minutes.
here=$(cd "$(dirname "$0")" && pwd); export SEVEN_LAB=$(cd "$here/../../../../../.." && pwd) OMP_NUM_THREADS=1
t=$(mktemp -d); cp "$here"/*.py "$here"/surfaces/*.json "$here"/patches/*.json "$t"; cp "$here"/sheets/ring_40.json "$t"/s.json
echo "the two saved sheets, pulled in the same way:"; bash "$here"/samegap.sh ring_41_trapped ring_41_near
cd "$here"; echo "the trapped one without triangle 159:"; python3 cut.py ring_41_trapped "$t"/w drop 159; cd "$t"
for g in 5e-4 5e-4; do NEAR=.3 TAU=$g SH=25 PREV=w.json ORDER=w_order.json PATCH=@w_patch.json python3 pull.py base_6_1.json 1 7 60 o.json 1 2>&1 | grep PULL | cut -c1-105; [ -f o.json ] && mv o.json w.json; done
echo "159 put back near the fold:"; CORE= CLR=.0003 RH=.3 GOAL=1e-3 python3 swap.py ring_40 ring_41_near s.json r 200 391 | tail -2; python3 certify.py k_r.json; echo "sheets in $t"
