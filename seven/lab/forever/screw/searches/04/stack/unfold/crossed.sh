#!/bin/bash
# Which repeating orders avoid the crossed strip?  Then the crossing is laid: 242 onto 112, 243 and 40.   bash crossed.sh    about two minutes
here=$(cd "$(dirname "$0")" && pwd); export SEVEN_LAB=$(cd "$here/../../../../../.." && pwd) OMP_NUM_THREADS=1
t=$(mktemp -d); cp "$here"/*.py "$here"/surfaces/*.json "$here"/patches/*.json "$t"; cp "$here"/sheets/crossing_18.json "$t"/s.json; cd "$t"
PATCH=@ring_396.json python3 crossed.py base_6_1.json 1 7 60 x.json 1 | grep -E "^(avoid|list|places)"
CORE= CLR=.0003 RH=.6 GOAL=1e-3 python3 swap.py crossing_18 crossing_19 s.json w 60 821 | tail -2; python3 certify.py k_w.json
for k in pile_28 pile_28_near both_clusters_47 both_clusters_44_with_242 crossing_other_19 repeating_94; do python3 certify.py "$here"/sheets/$k.json; done
python3 - <<'P'
import json
F=sorted(json.load(open('ring_396.json'))['patch']);at={f:i for i,f in enumerate(F)};O=[{tuple(p) for p in o} for o in json.load(open('orders_396_repeating_141.json'))]
for n in ('pile_28','both_clusters_47','both_clusters_44_with_242','repeating_94'):
    q=sorted(json.load(open(n+'.json'))['patch']);o={(at[q[a]],at[q[b]]) for a,b in json.load(open(n+'_order.json'))['order']};print(n,len(q),'fits',sum(o<=z for z in O),'of',len(O),'repeating orders')
P
