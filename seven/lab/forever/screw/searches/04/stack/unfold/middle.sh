#!/bin/bash
# The middle of the 124 in the place 19 order: 66, 67 and 149 are laid again on a small piece, then the saved sheets are certified and their orders checked.   bash middle.sh    about half a minute
here=$(cd "$(dirname "$0")" && pwd); export SEVEN_LAB=$(cd "$here/../../../../../.." && pwd) OMP_NUM_THREADS=1
t=$(mktemp -d); cp "$here"/*.py "$here"/surfaces/*.json "$here"/patches/*.json "$t"; cp "$here"/sheets/with_67_start_19.json "$t"/s.json; cd "$t"
CORE= CLR=.0003 RH=.8 GOAL=1e-3 python3 swap.py with_67_start_19 plan_67_22 s.json w 60 901 | tail -4; python3 certify.py k_w.json
S="with_67_22 middle_47 middle_47_with_242 middle_76 middle_83 repeating_108 middle_37_fan middle_43_fan middle_48_with_41 middle_49_with_242 middle_50 middle_46_corners middle_48_closed middle_49_closed middle_49_fans middle_81_with_242 repeating_116"; for k in $S; do python3 certify.py "$here"/sheets/$k.json; done
python3 - $S <<'P'
import json,sys
F=sorted(json.load(open('ring_396.json'))['patch']);at={f:i for i,f in enumerate(F)};O=[{tuple(p) for p in o} for o in json.load(open('orders_396_repeating_141.json'))]
H=(40,41,42,43,44,66,67,68,112,116,149,242,243,244,245,246,288,289,290,291)
for n in sys.argv[1:]:
    q=[at[f] for f in sorted(json.load(open(n+'.json'))['patch'])];o={(q[a],q[b]) for a,b in json.load(open(n+'_order.json'))['order']};print(n,len(q),'fits',sum(o<=z for z in O),'of',len(O),'repeating orders; hard triangles missing',[i for i in H if i not in q])
P
