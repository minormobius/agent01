#!/bin/bash
# Pool search over laying orders towards the 51 middle triangles of the 124.   bash climb.sh [minutes, 5] [workers, 3]
here=$(cd "$(dirname "$0")" && pwd); export SEVEN_LAB=$(cd "$here/../../../../../.." && pwd) OMP_NUM_THREADS=1
t=$(mktemp -d); cp "$here"/*.py "$here"/surfaces/*.json "$here"/patches/*.json "$t"; S="middle_43_fan middle_37_fan pile_28"; for k in $S; do cp "$here"/sheets/$k.json "$t"/${k}_s.json; done; cd "$t"
python3 climb.py plan_middle_51 ${S// /,} c $(python3 -c "print(${1:-5}/60)") ${2:-3} 60 5 41,42,112,242; echo "sheets in $t"
