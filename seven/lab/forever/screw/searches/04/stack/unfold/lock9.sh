#!/bin/bash
# The two locks cut down: 9 and 16 triangles, proved, and builds of the 9 in the locked and in another order. About half a minute.   bash lock9.sh
here=$(cd "$(dirname "$0")" && pwd); export SEVEN_LAB=$(cd "$here/../../../../../.." && pwd) OMP_NUM_THREADS=1 LEVEL=1 KMAX=2 FREE=12
t=$(mktemp -d); cp "$here"/*.py "$here"/surfaces/*.json "$here"/patches/*.json "$t"; cd "$t"
for n in 9 16; do echo "$n triangles: $(FIX=lock_${n}_order.json PATCH=@lock_$n.json python3 locked.py base_6_1.json 1 6 60 l$n.json 1 2>&1 | grep -E "locked|Error" | cut -c1-200)" & done
for o in order free; do echo "builds of the 9, $o: $(ORDER=lock_9_$o.json EPS=.1 PATCH=@lock_9.json python3 near.py base_6_1.json 1 6 15 b$o.json 1 2>&1 | grep -E "tried|Error" | cut -c1-60)" & done; wait
