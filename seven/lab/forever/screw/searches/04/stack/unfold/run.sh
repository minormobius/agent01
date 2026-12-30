#!/bin/bash
# Fold the {3,7} disk onto the FCC surface, pry it apart, pull the edges back to 1, and check it.   bash run.sh CENTRE LAYERS [OUT.json]
# Needs numpy, scipy, python-sat, highspy. 4 layers take about a second from centre 1, 5 layers about ten.
set -e
here=$(cd "$(dirname "$0")" && pwd); export SEVEN_LAB=$(cd "$here/../../../../../.." && pwd) OMP_NUM_THREADS=1
t=$(mktemp -d); cp "$here"/*.py "$t"; cp "$here/../accordion/fcc_surface.json" "$t/base.json"; cd "$t"
python3 nest.py base.json $1 $2 20 | tail -1
python3 flip.py base.json $1 $2 ${SECS:-90} built.json ${SEED:-1} ${SIZE:-900} | grep -E "DONE|BUILT|time up|crossing"
python3 relabel.py built.json sheet.json
python3 -B certify.py sheet.json
(cd "$SEVEN_LAB" && python3 -B verify.py "$t/sheet.json" | sed "s#$t/##")
if [ -n "$3" ]; then cp sheet.json "$3"; fi
