#!/bin/bash
# openall.sh IN OUT ROOM : open everything but the corners in $HOLD0 (0: the centre only), which stay exactly where they are. Repeated on its own result: in one run the step size can collapse for good, a fresh start resets it
rm -f k_$2.json; R=$(python3 -c "
from disks import *
import collections,json
c=collections.Counter(v for f in json.load(open('k_$1p.json'))['patch'] for v in tri[at[f]]);print(','.join(str(v) for v in c if c[v]<7))")
in=k_$1.json; log=; for k in 1 2 3 4; do rm -f k_$2_$k.json
g=$(STRICT=$([ -z "$NOORDER" ] && echo 1) TRY=1 ITS=200 GOAL=1e-2 RH=$3 DL=.005 WATCH=1 NEAR=.7 REFRESH=D CAP=.5 LOCAL=40 NEWT=$R HOLD=$HOLD0 PREV=$in ORDER=k_${1}o.json PATCH=@k_${1}p.json OMP_NUM_THREADS=1 EACH=420 timeout 600 python3 gstep_ease.py base_6_1.json 1 7 500 k_$2_$k.json 1 2>&1 | grep GROW | sed -E 's/.*margin ([^ ]*) .*moved ([^ ]*) .*/\1/')
[ -f k_$2_$k.json ] || break; cp k_$2_$k.json k_$2.json; in=k_$2.json; log="$log $g"; python3 -c "import sys;sys.exit(0 if float('$g')>=9.9e-3 else 1)" && break; done
rm -f k_$2_[1-4].json; echo "gaps:$log"; for x in p o; do cp k_$1$x.json k_$2$x.json; done; true
