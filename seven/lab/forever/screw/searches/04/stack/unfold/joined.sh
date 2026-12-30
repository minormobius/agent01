#!/bin/bash
# The one place every remaining order shares: loose (sometimes opens) and joined into one sheet (never opened so far). About a minute.   bash joined.sh [SECONDS]
here=$(cd "$(dirname "$0")" && pwd); export SEVEN_LAB=$(cd "$here/../../../../../.." && pwd) OMP_NUM_THREADS=1
t=$(mktemp -d); cp "$here"/*.py "$here"/surfaces/*.json "$here"/patches/*.json "$t"; cd "$t"; python3 -c "
import json
z=json.load(open('locks_124.json'))['15 c'][0];q=sorted(z['triangles']);json.dump({'patch':q},open('loose_15.json','w'));json.dump({'order':[[q.index(a),q.index(b)] for a,b in z['order']]},open('loose_15_order.json','w'))"
for n in loose_15 joined_28 joined_29 joined_31; do echo "$n: $(ORDER=${n}_order.json EPS=.1 PATCH=@$n.json python3 near.py base_6_1.json 1 6 ${1:-45} b$n.json 1 2>&1 | grep -E "tried|Error" | cut -c1-60)" & done; wait
