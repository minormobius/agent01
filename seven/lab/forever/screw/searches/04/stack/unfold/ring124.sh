#!/bin/bash
# The FCC patch with two more rings, 124 triangles, on three kept layer orders: stuck corner pairs, sliding, second order. About a minute.   bash ring124.sh
here=$(cd "$(dirname "$0")" && pwd); export SEVEN_LAB=$(cd "$here/../../../../../.." && pwd) OMP_NUM_THREADS=1 LEVEL=1 KMAX=2 FREE=8 S1=8
t=$(mktemp -d); cp "$here"/*.py "$here"/surfaces/*.json "$here"/patches/*.json "$t"; cd "$t"
one(){ for p in slide level; do FIX=$1.json PATCH=@$2.json python3 $p.py base_6_1.json 1 6 26 $1_$p.json 1 > $1_$p.log 2>&1; done; echo "== $1"; grep -hE "stuck pairs|rules stuck|pairs apart|Error" $1_slide.log $1_level.log | awk '!s[$0]++' | tail -n 4; }
one ring_69_order ring_69 & one ring_124_order_a ring_124 & one ring_124_order_b ring_124 & one ring_124_order_c ring_124 & wait
