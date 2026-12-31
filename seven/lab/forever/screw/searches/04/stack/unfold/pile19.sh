#!/bin/bash
# Triangle 19 with both ends of its pile: from 23 triangles (19, 40, 67, 112, 289) to 32 with lock 11, 149 as well. About a minute.
# The 23 came from scratch, five and a half minutes, 8 of 662 orders opened:
#   ORDER=pile_19_23_order.json EPS=.5 PATCH=@pile_19_23.json python3 near.py base_6_1.json 1 6 280 out.json 5
here=$(cd "$(dirname "$0")" && pwd); export SEVEN_LAB=$(cd "$here/../../../../../.." && pwd) OMP_NUM_THREADS=1
t=$(mktemp -d); cp "$here"/*.py "$here"/surfaces/*.json "$here"/patches/*.json "$t"; cp "$here"/sheets/pile_19_23.json "$t"/s.json; cd "$t"
CORE= CLR=.0003 RH=.5 GOAL=1e-3 python3 swap.py pile_19_23 plan_pile_19_32 s.json w 120 201 | tail -2; python3 certify.py k_w.json; echo "sheet in $t"
