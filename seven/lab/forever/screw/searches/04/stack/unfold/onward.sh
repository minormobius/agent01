#!/bin/bash
# Grow a sheet in a repeating order towards 396 triangles, corners first, the triangles of its locks never taken off.   bash onward.sh [SECONDS] [SEED] [ROOM] [START]    from the 142, 100 seconds add about ten triangles and five finished corners
here=$(cd "$(dirname "$0")" && pwd); export SEVEN_LAB=$(cd "$here/../../../../../.." && pwd) OMP_NUM_THREADS=1; st=${4:-with_locks_142}
t=$(mktemp -d); cp "$here"/*.py "$here"/surfaces/*.json "$here"/patches/*.json "$t"; cp "$here"/sheets/$st.json "$t"/start.json; cd "$t"
CORE=core_98.json RING=ring_396.json TRI=ring_396_corners.json RAD=7 STRICT=1 GOAL=5e-3 RH=${3:-1.2} ORDER0=${st}_order.json python3 corners.py orders_396_repeating_382.json $st.json start.json g ${1:-100} ${2:-21} | grep -E "BEST|END" | tail -3
python3 certify.py gw_g_best.json; echo "sheet: $t/gw_g_best.json"
