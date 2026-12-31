#!/bin/bash
# Which costly places can a repeating order avoid? Half a minute. Then the two knots in the other order, from scratch near the fold (add seconds, default 60 each).
here=$(cd "$(dirname "$0")" && pwd); export SEVEN_LAB=$(cd "$here/../../../../../.." && pwd) OMP_NUM_THREADS=1
t=$(mktemp -d); cp "$here"/*.py "$here"/surfaces/*.json "$here"/patches/*.json "$t"; cd "$t"
PATCH=@ring_396.json python3 spots.py base_6_1.json 1 7 60 x.json 1 | grep avoid
for k in knot_21 knot_21_place_8 knot_28 knot_28_place_8; do echo "$k, room 0.15: $(ORDER=${k}_order.json EPS=.15 PATCH=@$k.json python3 near.py base_6_1.json 1 6 ${1:-60} out_$k.json 5 2>&1 | grep tried)"; done
