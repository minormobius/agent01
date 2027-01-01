#!/bin/bash
# The four ways to lay the core where two fans meet (exact), then the sheets in the order with the clean core.   bash core.sh    two or three minutes
here=$(cd "$(dirname "$0")" && pwd); export SEVEN_LAB=$(cd "$here/../../../../../.." && pwd) OMP_NUM_THREADS=1
t=$(mktemp -d); cp "$here"/*.py "$here"/surfaces/*.json "$here"/patches/*.json "$t"; cd "$t"
PATCH=@ring_396.json python3 core.py base_6_1.json 1 7 60 x.json 1 | grep -E "^(arr|ways|low|   low)"
S="good_order_51 good_order_111 good_order_115 good_order_121 good_order_123 middle_50_flap"; for k in $S; do python3 certify.py "$here"/sheets/$k.json; done
python3 - $S <<'P'
import json,sys
F=sorted(json.load(open('ring_396.json'))['patch']);at={f:i for i,f in enumerate(F)};P=[at[f] for f in sorted(json.load(open('plan_124_good.json'))['patch'])];R=[{(at_[0],at_[1]) for at_ in map(tuple,o)} for o in json.load(open('orders_repeating_48.json'))]
B=sorted(json.load(open('plan_124_good.json'))['patch']);R=[{(at[B[a]],at[B[b]]) for a,b in o} for o in R]
for n in sys.argv[1:]:
    q=[at[f] for f in sorted(json.load(open(n+'.json'))['patch'])];o={(q[a],q[b]) for a,b in json.load(open(n+'_order.json'))['order']};print(n,len(q),'triangles; fits',sum(o<=z for z in R),'of the 48 orders of the 124 that repeat to 1,969; missing',sorted(set(P)-set(q)) if len(q)>100 else len(set(P)-set(q)))
P
