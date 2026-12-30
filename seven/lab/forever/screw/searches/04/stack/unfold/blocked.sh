#!/bin/bash
# The four NOs and their controls, about ten seconds.   bash blocked.sh
here=$(cd "$(dirname "$0")" && pwd); export SEVEN_LAB=$(cd "$here/../../../../../.." && pwd) OMP_NUM_THREADS=1
t=$(mktemp -d); cp "$here"/*.py "$here"/surfaces/*.json "$t"; cp "$here"/patches/*.json "$t"; cd "$t"
one() { echo "$1: $(PATCH=@$2 NEST=$5 python3 whole.py base_$3.json $4 6 45 out_$2 1 2>&1 | grep -E '^IMPOSS|^FIRST|agrees|BUILT|time up|Error' | cut -c1-100 | tr '\n' ';')"; }
one "FCC surface" blocked_6_1.json 6_1 1 & one "12-corner surface 1" blocked_12_1.json 12_1 0 & one "12-corner surface 2" blocked_12_2.json 12_2 3 & one "12-corner surface 11" blocked_12_11.json 12_11 0 & wait
one "control, two bare folds nested" two_folds_bare.json 6_1 1 1 & one "same folds with the rest of their stars" two_folds_star.json 6_1 1 1 & one "control, 37 joined triangles with nested folds" nested_6_1.json 6_1 2 & wait
