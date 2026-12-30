#!/bin/bash
# Which orders of the 124-triangle patch are left when small locks are forbidden, by the plain stacking rules alone. Under a minute.   bash orders.sh
here=$(cd "$(dirname "$0")" && pwd); export SEVEN_LAB=$(cd "$here/../../../../../.." && pwd) OMP_NUM_THREADS=1
t=$(mktemp -d); cp "$here"/*.py "$here"/surfaces/*.json "$here"/patches/*.json "$t"; cd "$t"
export LOCKS=locks_124.json CONTROL=ring_124_order_a.json PATCH=@ring_124.json
for k in all "9,10,11,17,13,14,15 d,26" "9,10,11,17"; do echo "forbidden: $k"; KINDS="$k" python3 orders.py base_6_1.json 1 6 25 z.json 1 2>&1 | grep -E "exists|left|contain|control|Error"; done
