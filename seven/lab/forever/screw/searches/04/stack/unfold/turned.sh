#!/bin/bash
# The spot where the repeating order parts from the other one, opened straight from the fold: 27 triangles, three sizes. A minute or two.   bash turned.sh [PATCH] [SECONDS]
here=$(cd "$(dirname "$0")" && pwd); export SEVEN_LAB=$(cd "$here/../../../../../.." && pwd) OMP_NUM_THREADS=1 LEVEL=1 KMAX=2 FREE=12
n=${1:-turned_27}; t=$(mktemp -d); cp "$here"/*.py "$here"/surfaces/*.json "$here"/patches/$n*.json "$t"; cd "$t"
ORDER=${n}_order.json EPS=.1,.03,.01 PATCH=@$n.json python3 near.py base_6_1.json 1 7 ${2:-60} o.json 1 2>&1 | grep -E "opened|open at|Error" | cut -c1-420
