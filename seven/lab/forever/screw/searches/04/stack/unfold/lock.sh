#!/bin/bash
# Two copies of a 16-triangle piece and 2 more triangles: locked in one layer order (exact), free in another. About half a minute.   bash lock.sh
here=$(cd "$(dirname "$0")" && pwd); export SEVEN_LAB=$(cd "$here/../../../../../.." && pwd) OMP_NUM_THREADS=1 LEVEL=1 KMAX=2 FREE=8
t=$(mktemp -d); cp "$here"/*.py "$here"/surfaces/*.json "$here"/patches/*.json "$t"; cd "$t"
ex(){ echo "$4: $(FIX=$2.json PATCH=@$1.json STUCK=lock_34.json SLIDE=$3 python3 exact.py base_6_1.json 1 6 60 e$2.json 1 2>&1 | grep -E "largest|farthest|Error" | sed 's/^ *[0-9]*s //' | tr '\n' ';')"; }
nr(){ echo "$2: $(ORDER=$1.json EPS=.1 PATCH=@lock_34.json python3 near.py base_6_1.json 1 6 20 n$1.json 1 2>&1 | grep -E "tried|Error" | cut -c1-70)"; }
ex lock_34 lock_34_locked 1 "34 triangles, locked order" & ex lock_34 lock_34_free "" "34 triangles, free order" & ex lock_copies lock_copies_locked "" "the two copies only, locked order" & wait
nr lock_34_locked "builds, locked order" & nr lock_34_free "builds, free order" & wait
