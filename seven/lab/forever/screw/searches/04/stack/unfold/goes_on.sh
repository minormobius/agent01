#!/bin/bash
# Can the layer order of these sheets or plans go on to the next two complete rings, 1,066 and 2,816 triangles, and repeat?   bash goes_on.sh NAME...    about two minutes
# (big2 and big3 of bigger.py, 964 and 1,969 triangles, are cut off by the edge of their disk: an order that repeats there need not repeat on the whole ring.)
here=$(cd "$(dirname "$0")" && pwd); export SEVEN_LAB=$(cd "$here/../../../../../.." && pwd) OMP_NUM_THREADS=1
t=$(mktemp -d); cp "$here"/*.py "$here"/surfaces/*.json "$here"/patches/*.json "$t"; cd "$t"; sed "s/'7','5'/'9','5'/; s/big{n+1}/whole{n+1}/" bigger.py > bigger9.py; python3 bigger9.py > /dev/null
NAMES="$*" PATCH=@whole2.json python3 goes_on.py base_6_1.json 1 8 20 z.json 1 | grep "on to"
NAMES="$*" PATCH=@whole3.json python3 goes_on.py base_6_1.json 1 9 20 z.json 1 | grep "on to"
