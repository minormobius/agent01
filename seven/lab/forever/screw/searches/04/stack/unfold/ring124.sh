#!/bin/bash
# The FCC patch with two more rings, 124 triangles: the large pieces, the orders with all of them above or below, and the locked corner pairs of five kept orders. About a minute and a half.   bash ring124.sh
here=$(cd "$(dirname "$0")" && pwd); export SEVEN_LAB=$(cd "$here/../../../../../.." && pwd) OMP_NUM_THREADS=1 LEVEL=1 KMAX=2 FREE=12
t=$(mktemp -d); cp "$here"/*.py "$here"/surfaces/*.json "$here"/patches/*.json "$t"; cd "$t"
one(){ echo "$1: $(FIX=$1.json PATCH=@$2.json python3 lockset.py base_6_1.json 1 6 75 $1.json 1 2>&1 | grep -E "LOCKED|Error" | cut -d'[' -f1)"; }
one ring_69_order ring_69 & one ring_124_order_a ring_124 & one ring_124_order_b ring_124 & one ring_124_order_c ring_124 & wait
one ring_124_order_v ring_124 & one ring_124_order_w ring_124 & PATCH=@ring_124.json python3 pieces.py base_6_1.json 1 6 30 p.json 1 2>&1 | grep -E "large|nested" | cut -c1-200 & wait
