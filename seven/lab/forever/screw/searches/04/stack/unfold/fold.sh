#!/bin/bash
# Grow a sheet that stays near the fold with every layer in the asked order, then pull it to the fold.   bash fold.sh [SECONDS] [SEED] [ROOM]    10 minutes with seed 32 gave 92 triangles
here=$(cd "$(dirname "$0")" && pwd); export SEVEN_LAB=$(cd "$here/../../../../../.." && pwd) OMP_NUM_THREADS=1; sec=${1:-60} sd=${2:-32}
t=$(mktemp -d); cp "$here"/*.py "$here"/surfaces/*.json "$here"/patches/*.json "$t"; cd "$t"
KINDS="9,10,17,15 a,15 b,15 c,26,14,15 d,13" SAVE=orders.json LOCKS=locks_124.json PATCH=@ring_124.json python3 orders.py base_6_1.json 1 6 25 z.json 1 | grep "orders left"
python3 start.py orders.json g $sd 14 .3
STRICT=1 TRY=2 ITS=30 GOAL=5e-3 RH=${3:-.4} DL=.08 ORDER0=st_g_o.json python3 grow.py orders.json st_g_p.json st_g_s.json g $sec $sd | tail -2
cp gw_g_best.json p.json; for g in 3e-3 1e-3 3e-4 3e-4; do NEAR=.2 TAU=$g SH=20 PREV=p.json ORDER=gw_g_besto.json PATCH=@gw_g_bestp.json python3 pull.py base_6_1.json 1 6 60 p.json 1 | grep PULL; done
python3 certify.py p.json; echo "sheet: $PWD/p.json"
