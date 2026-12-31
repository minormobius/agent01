#!/bin/bash
# The pile of two shuffled fans (40 to 44 and 112; 243 to 246) in the order that repeats with lock 11 at place 19.  About two minutes. The 107-triangle sheet can be measured with samegap.sh repeating_107 (slow).
here=$(cd "$(dirname "$0")" && pwd); export SEVEN_LAB=$(cd "$here/../../../../../.." && pwd) OMP_NUM_THREADS=1
t=$(mktemp -d); cp "$here"/*.py "$here"/surfaces/*.json "$here"/patches/*.json "$t"; cp "$here"/sheets/fan_18.json "$t"/s.json; cd "$t"
CORE= CLR=.0003 RH=.6 GOAL=1e-3 python3 swap.py fan_18 plan_pile_23 s.json w ${1:-40} 654 | tail -5; python3 certify.py k_w.json; bash "$here"/samegap.sh pile_22
python3 - <<'P'
import json
F=sorted(json.load(open('ring_396.json'))['patch']);at={f:i for i,f in enumerate(F)};O=[{tuple(p) for p in o} for o in json.load(open('orders_396_repeating_141.json'))]
for n in ('pile_22','repeating_107'):
    q=sorted(json.load(open(n+'.json'))['patch']);o={(at[q[a]],at[q[b]]) for a,b in json.load(open(n+'_order.json'))['order']};print(n,'fits',sum(o<=z for z in O),'of',len(O),'repeating orders')
P
