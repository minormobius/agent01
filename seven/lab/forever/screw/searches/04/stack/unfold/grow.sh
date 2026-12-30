#!/bin/bash
# Grow one connected open sheet in the 4416 orders whose only known locks are patterns 11 and 16, which both open.   bash grow.sh [SECONDS] [SEED] [ROOM]     room = how far corners may be from the fold
here=$(cd "$(dirname "$0")" && pwd); export SEVEN_LAB=$(cd "$here/../../../../../.." && pwd) OMP_NUM_THREADS=1; sec=${1:-90} sd=${2:-32}
t=$(mktemp -d); cp "$here"/*.py "$here"/surfaces/*.json "$here"/patches/*.json "$t"; cd "$t"
KINDS="9,10,17,15 a,15 b,15 c,26,14,15 d,13" SAVE=orders.json LOCKS=locks_124.json PATCH=@ring_124.json python3 orders.py base_6_1.json 1 6 25 z.json 1 | grep "orders left"
python3 start.py orders.json g $sd 14 .3
TRY=1 ITS=30 GOAL=.08 RH=${3:-3} DL=.03 ORDER0=st_g_o.json python3 grow.py orders.json st_g_p.json st_g_s.json g $sec $sd
python3 certify.py gw_g_best.json; echo "sheet: $t/gw_g_best.json"
