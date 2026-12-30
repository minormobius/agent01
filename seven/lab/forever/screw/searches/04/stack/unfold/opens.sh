#!/bin/bash
# The four patches that cannot open to first order, opened to second order and pulled back to the fold. About a minute and a half.   bash opens.sh [DIR for the sheets]
here=$(cd "$(dirname "$0")" && pwd); export SEVEN_LAB=$(cd "$here/../../../../../.." && pwd) OMP_NUM_THREADS=1
t=$(mktemp -d); cp "$here"/*.py "$here"/surfaces/*.json "$here"/patches/*.json "$t"; cd "$t"
one() { export PATCH=@blocked_$1.json
  ORDER=order_$1.json EPS=.1 python3 near.py base_$1.json $2 6 ${3:-15} $1.json 1 > o_$1.txt 2>&1
  PULL=open_0.1_$1.json python3 near.py base_$1.json $2 6 60 $1.json 1 > p_$1.txt 2>&1
  { echo "base_$1"; grep "gap kept" p_$1.txt; (cd "$SEVEN_LAB"; PYTHONPATH=. python3 -B "$t/certify.py" "$t/open_0.1_$1.json" "$t/pulled_$1.json"); } > r_$1.txt; }
one 6_1 1 & one 12_1 0 30 & one 12_2 3 & one 12_11 0 & wait; cat r_*.txt
if [ -n "$1" ]; then for b in 6_1 12_1 12_2 12_11; do cp open_0.1_$b.json "$1/patch_open_$b.json"; cp pulled_$b.json "$1/patch_near_$b.json"; done; fi
