#!/bin/bash
# Grow near the fold from the joined lock 11 at place 8, in repeating orders that hold no other known lock.   bash place8.sh [SECONDS] [ROOM] [SEED]    90 seconds: 22 -> about 27 triangles
here=$(cd "$(dirname "$0")" && pwd); export SEVEN_LAB=$(cd "$here/../../../../../.." && pwd) OMP_NUM_THREADS=1; st=lock_11_place_8_22
t=$(mktemp -d); cp "$here"/*.py "$here"/surfaces/*.json "$here"/patches/*.json "$t"; cp "$here"/sheets/$st.json "$t"/start.json; cd "$t"
CORE=core_place_8.json RING=ring_396.json TRI=ring_396_corners.json RAD=7 STRICT=1 CLR=.0005 GOAL=2e-3 DL=.05 RH=${2:-.45} ORDER0=${st}_order.json python3 corners.py orders_396_lock_11_place_8.json $st.json start.json g ${1:-90} ${3:-61} | grep -E "BEST|END" | tail -3
python3 certify.py gw_g_best.json; echo "sheet: $t/gw_g_best.json"
