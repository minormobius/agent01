#!/bin/bash
# Grow a sheet in a repeating order towards 396 triangles, with the triangles of its locks never taken off, from the saved 98 (or another START).   bash onward.sh [SECONDS] [SEED] [ROOM] [START]    13 minutes gave 142
here=$(cd "$(dirname "$0")" && pwd); export SEVEN_LAB=$(cd "$here/../../../../../.." && pwd) OMP_NUM_THREADS=1; st=${4:-with_lock_11_98}
t=$(mktemp -d); cp "$here"/*.py "$here"/surfaces/*.json "$here"/patches/*.json "$t"; cp "$here"/sheets/$st.json "$t"/start.json; cd "$t"
CORE=core_98.json RING=ring_396.json TRI=ring_396_corners.json RAD=7 STRICT=1 TRY=2 ITS=30 GOAL=1.5e-2 RH=${3:-1.0} DL=.1 ORDER0=${st}_order.json python3 grow.py orders_396_repeating_382.json $st.json start.json g ${1:-400} ${2:-922} | tail -3
python3 certify.py gw_g_best.json; echo "sheet: $t/gw_g_best.json"
