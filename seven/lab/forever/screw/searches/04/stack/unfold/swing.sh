#!/bin/bash
# The 30 triangles that swing: pulled in with and without triangle 19 (number in ring_396), from the 98-triangle sheet.   bash swing.sh    about two minutes
here=$(cd "$(dirname "$0")" && pwd); export SEVEN_LAB=$(cd "$here/../../../../../.." && pwd) OMP_NUM_THREADS=1
t=$(mktemp -d); cp "$here"/*.py "$here"/surfaces/*.json "$here"/patches/*.json "$t"; cp "$here"/sheets/with_lock_11_98.json "$t"/s.json; cd "$t"
python3 -c "
import json
F=sorted(json.load(open('ring_396.json'))['patch']);q=sorted(json.load(open('swing_30.json'))['patch']);k=q.index(F[19]);o=json.load(open('swing_30_order.json'))['order'];r=[i for i in range(len(q)) if i!=k];m={i:n for n,i in enumerate(r)}
json.dump({'patch':[q[i] for i in r]},open('swing_29.json','w'));json.dump({'order':[[m[a],m[b]] for a,b in o if k not in (a,b)]},open('swing_29_order.json','w'))"
one(){ cp s.json $1.w; for g in 5e-3 2e-3 1e-3 3e-4; do NEAR=.3 TAU=$g SH=20 PREV=$1.w ORDER=$1_order.json PATCH=@$1.json python3 pull.py base_6_1.json 1 6 60 $1.w 1 2>&1 | grep -E "PULL|Error" | sed 's/, crossings.*//'; done; }
one swing_30 > a & one swing_29 > b & wait; cat a b
