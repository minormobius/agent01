#!/bin/bash
# The FCC patch with one more ring, 69 triangles: fewest shut gaps, then the sheet, from the order and motion kept in patches/ring_69_order.json. About a minute and a half.   bash ring69.sh [OUT.json]
here=$(cd "$(dirname "$0")" && pwd); export SEVEN_LAB=$(cd "$here/../../../../../.." && pwd) OMP_NUM_THREADS=1
t=$(mktemp -d); cp "$here"/*.py "$here"/surfaces/*.json "$here"/patches/*.json "$t"; cd "$t"
LEVEL=1 FREE=2 PATCH=@blocked_6_1.json python3 fewest.py base_6_1.json 1 6 30 f34.json 1 2>&1 | grep -E "MINIMUM|time up"
LEVEL=1 FREE=4 PATCH=@ring_69.json python3 fewest.py base_6_1.json 1 6 90 f69.json 1 2>&1 | grep -E "MINIMUM|time up"
WATCH=1 DL=.05 ITS=60 MOTION=ring_69_order.json ORDER=ring_69_order.json EPS=.03 PATCH=@ring_69.json python3 near.py base_6_1.json 1 6 30 s.json 1 2>&1 | grep -E "tried|Error"
(cd "$SEVEN_LAB"; PYTHONPATH=. python3 -B "$t/certify.py" "$t/open_0.03_s.json")
[ -n "$1" ] && cp open_0.03_s.json "$1"
