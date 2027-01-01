#!/bin/bash
# Can the layer order of these sheets or plans go on to 964 and 1,969 triangles, and repeat?   bash goes_on.sh NAME...    a few minutes
here=$(cd "$(dirname "$0")" && pwd); export SEVEN_LAB=$(cd "$here/../../../../../.." && pwd) OMP_NUM_THREADS=1
t=$(mktemp -d); cp "$here"/*.py "$here"/surfaces/*.json "$here"/patches/*.json "$t"; cd "$t"; python3 bigger.py > /dev/null
for b in big2 big3; do NAMES="$*" PATCH=@$b.json python3 goes_on.py base_6_1.json 1 7 20 z.json 1 | grep "on to"; done
