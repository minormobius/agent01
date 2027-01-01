#!/bin/bash
# Open a sheet wide, then lay more triangles of the repeating order on it.   bash wide.sh [START, whole_124] [PLAN, plan_396_good] [ROOM, 2.0] [SECONDS, 150] [HOW MANY, 8] [GAP, 0.01] [SEED]
# The opening takes small steps and is kept only if every layer pair stays as it was.
here=$(cd "$(dirname "$0")" && pwd); export SEVEN_LAB=$(cd "$here/../../../../../.." && pwd) OMP_NUM_THREADS=1; s=${1:-whole_124}; p=${2:-plan_396_good}; r=${3:-2.0}
t=$(mktemp -d); cp "$here"/*.py "$here"/surfaces/*.json "$here"/patches/*.json "$t"; cp "$here"/sheets/$s.json "$t"/start.json; cd "$t"
STRICT=1 TRY=1 ITS=800 GOAL=${6:-1e-2} RH=$r DL=.02 WATCH=1 CAP=.5 PREV=start.json ORDER=${s}_order.json PATCH=@$s.json timeout 200 python3 gstep.py base_6_1.json 1 7 190 wide.json 1 | grep GROW; [ -f wide.json ] || cp start.json wide.json
CORE= CLR=.0003 RH=$r GOAL=1e-3 ADD=${5:-8} python3 swap.py $s $p wide.json w ${4:-150} ${7:-71201} | grep -v "not at once" | cut -c1-120
python3 certify.py k_w.json; python3 check_plain.py k_w.json; echo "sheet: $t/k_w.json"
