#!/bin/bash
# Triangles 2, 3 and 19 laid on 80 triangles of the sheet within_025_82, in the good order and (control) triangle 19 on the 82 in the old order.   bash good.sh [SECONDS] [ROOM]    200 seconds shows both: done after about one minute, and still stuck
here=$(cd "$(dirname "$0")" && pwd); export SEVEN_LAB=$(cd "$here/../../../../../.." && pwd) OMP_NUM_THREADS=1 CLR=.0005 GOAL=1e-3 RH=${2:-.45}
t=$(mktemp -d); cp "$here"/*.py "$here"/surfaces/*.json "$here"/patches/*.json "$t"; cp "$here"/sheets/within_025_82.json "$t"/s.json; cd "$t"
python3 swap.py good_start_80 good_plan_83 s.json good ${1:-200} 2 > a & python3 swap.py within_025_82 old_plan_83 s.json old ${1:-200} 2 > b & wait
echo "good order:"; tail -4 a; echo "old order:"; tail -2 b; [ -f k_good.json ] && python3 certify.py k_good.json; echo "sheets in $t"
