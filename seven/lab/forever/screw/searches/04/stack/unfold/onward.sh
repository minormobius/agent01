#!/bin/bash
# Grow a sheet in a repeating order, past the 124 triangles, from the saved 114 (or another START).   bash onward.sh [SECONDS] [SEED] [ROOM] [START]    half an hour gave 164
here=$(cd "$(dirname "$0")" && pwd); export SEVEN_LAB=$(cd "$here/../../../../../.." && pwd) OMP_NUM_THREADS=1; st=${4:-repeating_114}
t=$(mktemp -d); cp "$here"/*.py "$here"/surfaces/*.json "$here"/patches/*.json "$t"; cp "$here"/sheets/$st.json "$t"/start.json; cd "$t"
RING=ring_396.json TRI=ring_396_corners.json RAD=7 STRICT=1 TRY=2 ITS=30 GOAL=1e-2 RH=${3:-1.0} DL=.1 ORDER0=${st}_order.json python3 grow.py orders_396_repeating_141.json $st.json start.json g ${1:-400} ${2:-903} | tail -3
python3 certify.py gw_g_best.json; echo "sheet: $t/gw_g_best.json"
